// The QWENgine runner: picks Digger tickets, lets the local Qwen model implement them, opens pull requests.
// Usage: node runner/qwengine.mjs setup | doctor | status | run [--once]       See runner/README.md.
import net from 'node:net';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { chat, TOOLS } from './agent.mjs';
import { loadConfig, loadToken, paths, saveConfig, saveToken } from './config.mjs';
import { GitHub } from './github.mjs';
import { Worker } from './worker.mjs';
import { run, Workspace } from './workspace.mjs';

async function setup() {
  let hidden = false;
  const output = new Writable({
    write(chunk, _enc, cb) {
      if (!hidden) process.stdout.write(chunk);
      cb();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
  const lines = rl[Symbol.asyncIterator](); // keeps lines that arrive between two questions
  const ask = async (question) => {
    rl.setPrompt(question);
    rl.prompt();
    const { value, done } = await lines.next();
    if (done) throw new Error('Setup was cancelled.');
    return value.trim();
  };
  try {
    const cfg = loadConfig();
    cfg.llmUrl = (await ask(`Address of the model server [${cfg.llmUrl}]: `)) || cfg.llmUrl;
    try {
      const res = await fetch(`${cfg.llmUrl.replace(/\/$/, '')}/models`, { signal: AbortSignal.timeout(10000) });
      console.log('Models there:', (await res.json()).data.map((m) => m.id).join(', '));
    } catch (e) {
      console.log(`Could not list the models (${e.message}). You can still type the name.`);
    }
    cfg.model = (await ask(`Model name [${cfg.model || 'none'}]: `)) || cfg.model;
    saveConfig(cfg);
    process.stdout.write(`GitHub token of ${cfg.worker} (nothing is shown while you paste; Enter keeps the saved one): `);
    hidden = true;
    const token = await ask('');
    hidden = false;
    console.log();
    if (token) {
      await new GitHub(cfg, token).checkIdentity();
      saveToken(token);
    }
    console.log(`Saved in ${paths.config}. Next: node runner/qwengine.mjs doctor`);
  } finally {
    rl.close();
  }
}

async function doctor() {
  const cfg = loadConfig();
  let bad = false;
  const check = async (name, fn) => {
    try {
      const detail = await fn();
      console.log(`ok    ${name}${detail ? `: ${detail}` : ''}`);
    } catch (e) {
      bad = true;
      console.log(`FAIL  ${name}: ${e.message}`);
    }
  };
  await check('Node 22 or newer', () => {
    if (Number(process.versions.node.split('.')[0]) < 22) throw new Error(`this is ${process.version}`);
    return process.version;
  });
  await check('git', async () => (await run('git', ['--version'])).out.trim());
  await check('GitHub token and access', async () => `${(await new GitHub(cfg, loadToken()).checkIdentity()).login}, Write only`);
  await check('Model can call tools', async () => {
    const started = Date.now();
    const r = await chat(cfg, { messages: [{ role: 'user', content: 'Call the list_files tool with the path src/core.' }], tools: TOOLS });
    if (r.choices[0].message.tool_calls?.[0]?.function?.name !== 'list_files') {
      throw new Error('it answered without a tool call; turn on tool calling in the model server');
    }
    return `${cfg.model}, ${Math.round((Date.now() - started) / 1000)} s`;
  });
  await check('Model context is large enough', async () => {
    // Some servers silently drop the start of a long prompt. Put a word there and ask for it.
    const filler = 'The dwarves dig down for copper, silver and gold.\n'.repeat(Math.floor(cfg.contextChars / 50));
    const question = `The password is GRANITE-4417.\n${filler}\nWhat is the password from the very first line? Answer with the password only.`;
    const r = await chat(cfg, { messages: [{ role: 'user', content: question }] });
    if (!/GRANITE-4417/.test(r.choices[0].message.content || '')) {
      throw new Error('the start of a long prompt was lost; raise the context length in the model server (see runner/README.md)');
    }
  });
  process.exitCode = bad ? 1 : 0;
  console.log(bad ? '\nFix the failures above, then run doctor again.' : '\nAll good. Start with: node runner/qwengine.mjs run --once');
}

async function start() {
  const cfg = loadConfig();
  if (!cfg.model) throw new Error('No model chosen. Run: node runner/qwengine.mjs setup');
  const token = loadToken();
  const gh = new GitHub(cfg, token);
  const user = await gh.checkIdentity();
  return new Worker({ cfg, gh, ws: new Workspace(cfg, paths.work, token), user, logDir: paths.logs });
}

const lock = (port) =>
  new Promise((done, fail) => {
    const server = net.createServer();
    server.once('error', (e) => fail(e.code === 'EADDRINUSE' ? new Error('The runner is already running on this computer.') : e));
    server.listen(port, '127.0.0.1', () => done(server));
  });

async function main([command, ...flags]) {
  if (command === 'setup') return setup();
  if (command === 'doctor') return doctor();
  if (command !== 'status' && command !== 'run') {
    console.log('Usage: node runner/qwengine.mjs setup | doctor | status | run [--once]');
    process.exitCode = 2;
    return;
  }
  const { lockPort, pollMinutes, ciPollSeconds } = loadConfig();
  const held = await lock(lockPort);
  try {
    if (command === 'status') {
      const p = await (await start()).plan();
      if (p.type === 'paused') console.log('Paused.');
      else if (p.type === 'idle') console.log(`Nothing to do: ${p.why}.`);
      else if (p.type === 'wait') console.log(`Waiting: ${p.why}.`);
      else if (p.type === 'ticket') console.log(`Next: ${p.ticket.id} ${p.ticket.title} (built on ${p.base.branch})`);
      else console.log(`Next: revise pull request #${p.pr.number} (${p.feedback.kind})`);
    } else if (flags.includes('--once')) {
      if ((await (await start()).cycle()) === 'wait') console.log('Waiting for CI. Try again in a minute.');
    } else {
      let failures = 0;
      for (;;) {
        let busy = false;
        try {
          // Start afresh every time: this re-checks the token and the account's rights before each ticket.
          busy = await (await start()).cycle();
          failures = 0;
        } catch (e) {
          failures++;
          console.error(`${new Date().toISOString()} problem, will try again: ${e.message}`);
        }
        if (busy === 'wait') await new Promise((r) => setTimeout(r, ciPollSeconds * 1000));
        else if (!busy) await new Promise((r) => setTimeout(r, pollMinutes * 60000 * Math.min(2 ** failures, 12)));
      }
    }
  } finally {
    held.close();
  }
}

main(process.argv.slice(2)).catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});

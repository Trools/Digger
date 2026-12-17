// The model's working loop. The model has no shell: it can read the repository,
// write the files its ticket allows, and ask for the checks to be run.
import http from 'node:http';
import https from 'node:https';

/** One chat request. Uses node:http because fetch gives up after 5 minutes, and local models can be slower. */
export function chat(cfg, body) {
  const url = new URL(cfg.llmUrl.replace(/\/$/, '') + '/chat/completions');
  const data = JSON.stringify({ model: cfg.model, stream: false, max_tokens: cfg.maxTokens, temperature: 0.2, ...body });
  return new Promise((done, fail) => {
    const broken = (e) =>
      /abort|timeout/i.test(e.name)
        ? fail(new Error('the model took too long to answer'))
        : fail(Object.assign(new Error(`cannot reach the model server: ${e.message || e.code}`), { offline: true }));
    const req = (url.protocol === 'https:' ? https : http).request(
      url,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) },
        signal: AbortSignal.timeout(cfg.llmTimeoutMinutes * 60000),
      },
      (res) => {
        const parts = [];
        res.on('data', (d) => parts.push(d));
        res.on('error', broken);
        res.on('end', () => {
          const text = Buffer.concat(parts).toString('utf8');
          if (res.statusCode !== 200) return fail(new Error(`the model server answered ${res.statusCode}: ${text.slice(0, 500)}`));
          try {
            const json = JSON.parse(text);
            if (!json.choices?.[0]?.message) throw new Error('no message');
            done(json);
          } catch {
            fail(new Error(`the model server sent an unreadable answer: ${text.slice(0, 300)}`));
          }
        });
      },
    );
    req.on('error', broken);
    req.end(data);
  });
}

const tool = (name, description, properties = {}, required = Object.keys(properties)) => ({
  type: 'function',
  function: { name, description, parameters: { type: 'object', properties, required } },
});
const str = (description) => ({ type: 'string', description });
export const TOOLS = [
  tool('list_files', 'List a directory.', { path: str('Directory, for example src/core') }),
  tool(
    'read_file',
    'Read a file. Long files come in parts: pass start_line to continue.',
    { path: str('File path from the repository root'), start_line: { type: 'integer', description: 'First line, default 1' } },
    ['path'],
  ),
  tool('write_file', 'Replace a whole file, or create it. Only the files your ticket allows.', {
    path: str('File path'),
    content: str('The complete new content'),
  }),
  tool('edit_file', 'Replace one piece of text in a file. old_text must occur exactly once.', {
    path: str('File path'),
    old_text: str('Exact text to replace'),
    new_text: str('New text'),
  }),
  tool('run_gate', 'Run lint, type check, tests and the scope check.'),
  tool('finish', 'Call when the ticket is complete. Runs the gate and the build; if they fail you get the output and continue.', {
    summary: str('Two or three plain sentences about what you did'),
  }),
  tool('blocked', 'Call if the ticket is impossible or contradicts its tests.', { reason: str('One paragraph') }),
];

const clip = (s, n) => (s.length <= n ? s : `[... ${s.length - n} characters cut ...]\n${s.slice(-n)}`);

/** Shorten the oldest tool calls and results when the conversation gets too long for the model. */
export function trim(messages, limit) {
  let size = JSON.stringify(messages).length;
  for (const m of messages.slice(2, -6)) {
    if (size <= limit) return;
    for (const call of m.tool_calls ?? []) {
      const old = call.function.arguments;
      if (old.length > 500) {
        call.function.arguments = JSON.stringify({ path: JSON.parse(old).path, note: 'old call, content removed to save space' });
        size -= old.length;
      }
    }
    if (m.role === 'tool' && m.content.length > 500) {
      size -= m.content.length;
      m.content = '[old result removed to save space; read the file again if you need it]';
    }
  }
}

/**
 * Work until the model finishes, is blocked, or runs out of turns.
 * verify(files) runs the final checks and resolves with { ok, out }.
 * Returns { status: 'done' | 'blocked' | 'gaveup', text }.
 */
export async function runAgent({ cfg, ws, allowed, system, task, verify, log, beforeTurn = async () => {} }) {
  const messages = [
    { role: 'system', content: system },
    { role: 'user', content: task },
  ];
  const files = new Set();
  let idle = 0;

  const tools = {
    list_files: ({ path }) => ws.list(path),
    read_file: ({ path, start_line }) => {
      const lines = ws.read(path).split('\n');
      const from = Math.max(1, Number(start_line) || 1);
      let end = from - 1;
      for (let n = 0; end < lines.length && n + lines[end].length < 24000; end++) n += lines[end].length + 1;
      if (end === from - 1 && end < lines.length) return `Line ${from} is too long to show.`;
      const rest = end < lines.length ? `\n[lines ${from}-${end} of ${lines.length}; continue with start_line ${end + 1}]` : '';
      return lines.slice(from - 1, end).join('\n') + rest;
    },
    write_file: ({ path, content }) => {
      if (typeof content !== 'string') throw new Error('content must be text');
      files.add(ws.write(path, content, allowed));
      return 'Saved.';
    },
    edit_file: ({ path, old_text, new_text }) => {
      if (typeof old_text !== 'string' || !old_text || typeof new_text !== 'string') throw new Error('old_text and new_text must be text');
      const parts = ws.read(path).split(old_text);
      if (parts.length !== 2) throw new Error(`old_text occurs ${parts.length - 1} times; it must occur exactly once`);
      files.add(ws.write(path, parts.join(new_text), allowed));
      return 'Saved.';
    },
    run_gate: async () => {
      const r = await ws.npm('gate');
      return `${r.code === 0 ? 'PASSED' : 'FAILED'}\n${clip(r.out, 8000)}`;
    },
  };

  for (let turn = 1; turn <= cfg.maxTurns; turn++) {
    await beforeTurn();
    trim(messages, cfg.contextChars);
    let choice;
    for (let attempt = 1; !choice; attempt++) {
      try {
        choice = (await chat(cfg, { messages, tools: TOOLS })).choices[0];
      } catch (e) {
        if (e.offline) throw e;
        log(`turn ${turn}: ${e.message}`);
        if (attempt === 3) return { status: 'gaveup', text: 'The model server kept returning errors.' };
      }
    }
    const calls = choice.message.tool_calls ?? [];
    const text = (choice.message.content || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim();
    if (text) log(`turn ${turn}: ${text}`);

    if (!calls.length) {
      const blocked = text.search(/^BLOCKED:/m);
      if (blocked >= 0) return { status: 'blocked', text: text.slice(blocked + 8).trim() };
      if (++idle >= 4) return { status: 'gaveup', text: 'The model stopped using its tools.' };
      const why =
        choice.finish_reason === 'length'
          ? 'Your answer was cut off because it was too long. Work in smaller steps.'
          : 'Nothing happened: you did not call a tool.';
      messages.push(
        { role: 'assistant', content: text || '(no answer)' },
        { role: 'user', content: `${why} Use the tools to continue, call finish when done, or call blocked.` },
      );
      continue;
    }
    idle = 0;

    // Rebuild the calls, so that a malformed one cannot break every later request.
    const parsed = calls.map((call, i) => {
      const raw = call.function?.arguments;
      let args = null;
      try {
        const value = typeof raw === 'string' ? JSON.parse(raw || '{}') : raw;
        if (value && typeof value === 'object') args = value;
      } catch {
        // reported to the model below
      }
      return { id: call.id || `call_${turn}_${i}`, name: String(call.function?.name ?? ''), args };
    });
    messages.push({
      role: 'assistant',
      content: text,
      tool_calls: parsed.map((c) => ({ id: c.id, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.args ?? {}) } })),
    });

    for (const { id, name, args } of parsed) {
      log(`turn ${turn}: ${name} ${args?.path ?? ''}`);
      let result;
      try {
        if (!args) throw new Error('the tool arguments were not valid JSON');
        if (name === 'blocked') return { status: 'blocked', text: String(args.reason ?? '') };
        if (name === 'finish') {
          const v = files.size ? await verify([...files]) : { ok: false, out: 'You have not changed any file yet.' };
          if (v.ok) return { status: 'done', text: String(args.summary ?? '') };
          result = `Not finished, the final checks failed:\n${clip(v.out, 8000)}`;
        } else if (Object.hasOwn(tools, name)) result = await tools[name](args);
        else result = `There is no tool called ${name}.`;
      } catch (e) {
        result = `Error: ${e.message.replaceAll(ws.dir, '')}`;
      }
      if (name === 'run_gate' || name === 'finish' || result.startsWith('Error:')) log(clip(result, 1500));
      messages.push({ role: 'tool', tool_call_id: id, content: result || '(empty)' });
    }
  }
  return { status: 'gaveup', text: `Not finished after ${cfg.maxTurns} turns.` };
}

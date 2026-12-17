// End-to-end test: real git and the real Digger checks, with stand-ins for GitHub and the model.
// Run from the repository root: npm run test:runner      (takes about a minute; installs packages in a temp folder)
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { trim } from './agent.mjs';
import { DEFAULTS } from './config.mjs';
import { GitHub, publicText } from './github.mjs';
import { branchFor, pickTicket, solid, Worker } from './worker.mjs';
import { run, Workspace } from './workspace.mjs';

const RNG = `import type { Rng } from './types';

export function createRng(seed: number): Rng {
  let s = Math.trunc(seed) | 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int(min, max) {
      if (!Number.isInteger(min) || !Number.isInteger(max) || min > max) throw new RangeError('bad range');
      return min + Math.floor(next() * (max - min + 1));
    },
    chance: (p) => next() < p,
  };
}
`;
const RNG2 = RNG.replace("'bad range'", "'min and max must be integers, min <= max'");

const start = process.cwd();
const root = mkdtempSync(join(tmpdir(), 'qwengine-test-'));
const bare = join(root, 'remote.git');
const git = (...args) => execFileSync('git', ['-C', bare, ...args], { encoding: 'utf8' }).trim();

const script = []; // what the fake model answers, in order
const asked = []; // what it was asked
let hub; // fake GitHub state
const resetHub = () => {
  hub = {
    login: 'QWENgine',
    scopes: 'repo',
    permissions: { push: true, admin: false, maintain: false },
    issues: [{ number: 1, title: 'T01: Seeded random numbers', labels: [{ name: 'qwen-ticket' }] }],
    prs: [],
    reviews: [],
    inline: [],
    commits: [],
    checks: [],
    posts: [],
  };
};
resetHub();

const json = (req) =>
  new Promise((done) => {
    let s = '';
    req.on('data', (d) => (s += d));
    req.on('end', () => done(s ? JSON.parse(s) : null));
  });

const server = http.createServer(async (req, res) => {
  const body = await json(req);
  const send = (data, status = 200) => {
    res.writeHead(status, { 'content-type': 'application/json', 'x-oauth-scopes': hub.scopes });
    res.end(JSON.stringify(data));
  };
  const url = new URL(req.url, 'http://x');
  const path = url.pathname.replace('/repos/Trools/Digger', '');
  if (path === '/v1/chat/completions') {
    asked.push(body);
    const next = script.shift();
    if (!next) return send({ error: 'script is empty' }, 500);
    const message = typeof next === 'string' ? { content: next } : {
      content: '',
      tool_calls: next.map(([name, args], i) => ({ id: `c${i}`, type: 'function', function: { name, arguments: typeof args === 'string' ? args : JSON.stringify(args) } })),
    };
    return send({ choices: [{ message, finish_reason: 'stop' }] });
  }
  if (path === '/user') return send({ login: hub.login, id: 77 });
  if (req.method !== 'GET') {
    hub.posts.push({ method: req.method, path, body });
    const issue = hub.issues.find((i) => path.startsWith(`/issues/${i.number}/labels`));
    if (issue && req.method === 'POST') issue.labels.push(...body.labels.map((name) => ({ name })));
    if (issue && req.method === 'DELETE') issue.labels = issue.labels.filter((l) => !path.endsWith(`/${l.name}`));
    return send({ number: 50 }, 201);
  }
  if (path === '') return send({ permissions: hub.permissions });
  if (path === '/issues') return send(hub.issues.filter((i) => i.labels.some((l) => l.name === url.searchParams.get('labels'))));
  if (path === '/pulls') {
    hub.beforeList?.();
    return send(hub.prs);
  }
  if (path.endsWith('/commits')) return send(hub.commits);
  if (path.endsWith('/comments')) return send(hub.inline);
  if (path.endsWith('/reviews')) return send(hub.reviews);
  if (path.endsWith('/check-runs')) return send({ check_runs: hub.checks });
  send({}, 404);
});

let cfg;
let worker;
const labels = () => hub.issues[0].labels.map((l) => l.name);
const branch = 'qwen/T01-seeded-random-numbers';

before(async () => {
  execFileSync('git', ['clone', '--quiet', '--bare', start, bare]);
  // The fake remote starts with no finished tickets, however far the real project is.
  const seed = join(root, 'seed');
  const inSeed = (...args) => execFileSync('git', ['-C', seed, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args]);
  execFileSync('git', ['clone', '--quiet', '-c', 'core.autocrlf=false', bare, seed]);
  for (const d of readdirSync(join(seed, 'tests')).filter((name) => /^T\d+$/.test(name))) rmSync(join(seed, 'tests', d), { recursive: true });
  inSeed('add', '-A');
  inSeed('commit', '--quiet', '--allow-empty', '-m', 'no finished tickets');
  inSeed('push', '--quiet', '--force', 'origin', 'HEAD:refs/heads/main');
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  cfg = { ...DEFAULTS, apiUrl: base, llmUrl: `${base}/v1`, gitUrl: bare, model: 'fake', maxTurns: 12, attempts: 1 };
  const gh = new GitHub(cfg, 'secret-token');
  worker = new Worker({ cfg, gh, ws: new Workspace(cfg, join(root, 'work'), 'secret-token'), user: { login: 'QWENgine', id: 77 }, logDir: join(root, 'logs') });
});

after(() => {
  process.chdir(start);
  server.close();
  rmSync(root, { recursive: true, force: true, maxRetries: 5 });
});

const green = DEFAULTS.requiredChecks.map((name) => ({ name, conclusion: 'success', app: { slug: 'github-actions' } }));
let minute = 0;
const now = () => new Date(Date.now() + ++minute).toISOString(); // different every time, as on GitHub when something changes
const openPr = (overrides = {}) => {
  hub.prs = [{ number: 50, updated_at: now(), user: { login: 'QWENgine' }, base: { ref: 'main' }, head: { ref: branch, sha: git('rev-parse', branch), repo: { full_name: 'Trools/Digger' } } }];
  hub.commits = [{ commit: { message: 'T01', committer: { date: '2026-01-01T00:00:00Z' } } }];
  hub.checks = green;
  Object.assign(hub, overrides);
};

test('refuses tokens that the rulesets would not stop', async () => {
  const id = (change) => {
    resetHub();
    Object.assign(hub, change);
    return worker.gh.checkIdentity();
  };
  await assert.rejects(id({ login: 'Trools' }), /belongs to Trools/);
  await assert.rejects(id({ scopes: 'repo, workflow' }), /exactly the scope/);
  await assert.rejects(id({ scopes: '' }), /exactly the scope/);
  await assert.rejects(id({ permissions: { push: true, admin: true } }), /not Admin/);
  assert.equal((await id({})).login, 'QWENgine');
});

test('picks the lowest ready ticket', () => {
  const tickets = [
    { id: 'T01', depends_on: [] },
    { id: 'T02', depends_on: ['T01'] },
    { id: 'T03', depends_on: [] },
    { id: 'T04', depends_on: [] },
  ];
  const issues = new Map(['T01', 'T02', 'T03', 'T04'].map((id) => [id, { labels: [] }]));
  const pick = (merged, inReview) => pickTicket({ tickets, issues, merged: new Set(merged), inReview: new Set(inReview) })?.id;
  assert.equal(pick([], []), 'T01');
  assert.equal(pick([], ['T01']), 'T03');
  assert.equal(pick(['T01'], []), 'T02');
  issues.get('T03').labels.push('qwen-stuck');
  assert.equal(pick([], ['T01']), 'T04');
  issues.delete('T04');
  assert.equal(pick([], ['T01']), undefined);
  assert.equal(branchFor({ id: 'T09', title: 'Shop: upgrades and refills' }), 'qwen/T09-shop-upgrades-and-refills');
});

test('takes a ticket to a pull request, and keeps the model inside its files', { timeout: 400000 }, async () => {
  resetHub();
  asked.length = 0;
  script.push(
    'I will start now.',
    [['write_file', { path: 'src/core/types.ts', content: 'x' }], ['write_file', { path: '../evil.txt', content: 'x' }], ['write_file', { path: '.git/config', content: 'x' }]],
    [['read_file', { path: '../../token' }], ['write_file', '{broken'], ['no_such_tool', {}]],
    [['finish', { summary: 'too early' }]],
    [['write_file', { path: 'src/core/rng.ts', content: RNG.replace('min + Math.floor', 'Math.floor') }], ['finish', { summary: 'wrong' }]],
    [['write_file', { path: 'src/core/rng.ts', content: RNG }], ['run_gate', {}]],
    [['finish', { summary: 'Done. Thanks @Trools, fixes #9' }]],
  );
  assert.equal(await worker.cycle(), true);
  assert.equal(script.length, 0);

  const results = asked.at(-1).messages.filter((m) => m.role === 'tool').map((m) => m.content);
  assert.match(results[0], /You may only change: src\/core\/rng\.ts/);
  assert.match(results[1], /outside the repository/);
  assert.match(results[2], /outside the repository/);
  assert.match(results[3], /outside the repository/);
  assert.match(results[4], /not valid JSON/);
  assert.match(results[5], /no tool called/);
  assert.match(results[6], /not changed any file/);
  assert.match(results[8], /final checks failed/);
  assert.match(results[10], /^PASSED/);

  assert.deepEqual(git('diff', '--name-only', 'main', branch).split('\n'), ['src/core/rng.ts', 'tests/T01/rng.test.ts']);
  assert.equal(git('log', '--format=%s|%an|%ae', `main..${branch}`), 'T01: Seeded random numbers|QWENgine|77+QWENgine@users.noreply.github.com');
  const pr = hub.posts.find((p) => p.path === '/pulls').body;
  assert.equal(pr.head, branch);
  assert.equal(pr.base, 'main');
  assert.doesNotMatch(pr.body, /Built on/);
  assert.match(pr.body, /Closes #1$/);
  assert.doesNotMatch(pr.body, /@Trools|#9/);
  assert.deepEqual(labels(), ['qwen-ticket']);
});

test('ignores reviews from strangers, and acts on the owner’s', { timeout: 200000 }, async () => {
  resetHub();
  const review = (login) => ({ id: 1, user: { login }, state: 'CHANGES_REQUESTED', submitted_at: '2026-01-02T00:00:00Z', body: `note from ${login}` });
  openPr({ reviews: [review('stranger')] });
  assert.equal((await worker.plan()).type, 'idle');

  hub.reviews = [review('Trools'), review('stranger')];
  hub.prs[0].updated_at = now();
  hub.inline = [{ user: { login: 'Trools' }, path: 'src/core/rng.ts', line: 16, body: 'Better message, please.' }];
  asked.length = 0;
  script.push([['write_file', { path: 'src/core/rng.ts', content: RNG2 }], ['finish', { summary: 'Better message.' }]]);
  await worker.cycle();
  const task = asked[0].messages[1].content;
  assert.match(task, /note from Trools/);
  assert.match(task, /rng\.ts:16: Better message/);
  assert.doesNotMatch(task, /stranger/);
  assert.equal(git('log', '--format=%s', `main..${branch}`), 'T01: changes from review\nT01: Seeded random numbers');
  assert.deepEqual(labels(), ['qwen-ticket']);
});

test('builds the next ticket on work that is green but not merged yet', { timeout: 200000 }, async () => {
  resetHub();
  const digging = readFileSync(join(start, 'src/core/digging.ts'), 'utf8').replaceAll('\r\n', '\n');
  hub.issues.push({ number: 4, title: 'T04: Dig duration', labels: [{ name: 'qwen-ticket' }] });

  openPr({ checks: [] });
  assert.equal(await worker.cycle(), 'wait');
  openPr({ checks: green.slice(0, 1) });
  assert.equal((await worker.plan()).type, 'wait');
  openPr({ checks: [] });
  hub.prs[0].updated_at = '2026-01-01T00:00:00Z'; // CI never answered: do not wait forever, and do not build on it
  assert.equal((await worker.plan()).base.branch, 'main');
  openPr();
  hub.issues[0].labels.push({ name: 'qwen-stuck' });
  assert.equal((await worker.plan()).base.branch, 'main');
  hub.issues[0].labels.pop();

  script.push([['write_file', { path: 'src/core/digging.ts', content: `${digging}\n// second version\n` }], ['finish', { summary: 'Done.' }]]);
  assert.equal(await worker.cycle(), true);
  const pr = hub.posts.find((p) => p.path === '/pulls').body;
  assert.equal(pr.base, branch);
  assert.match(pr.body, /Built on pull request #50/);
  assert.deepEqual(git('diff', '--name-only', branch, pr.head).split('\n'), ['src/core/digging.ts', 'tests/T04/digging.test.ts']);
  assert.ok(git('ls-tree', '--name-only', pr.head, 'tests/').includes('tests/T01'));
});

test('does not repeat a ticket that is merged while it is looking', { timeout: 100000 }, async () => {
  resetHub();
  openPr();
  const before = git('rev-parse', 'main');
  hub.beforeList = () => {
    git('branch', '-f', 'main', branch);
    hub.prs = [];
  };
  const plan = await worker.plan();
  git('branch', '-f', 'main', before);
  assert.equal(plan.type, 'idle');
});

test('only builds on a chain that is green all the way down', () => {
  const a = { branch: 'a', base: 'main' };
  const b = { branch: 'b', base: 'a' };
  const c = { branch: 'c', base: 'b' };
  assert.deepEqual(solid([a, b, c]), [a, b, c]);
  assert.deepEqual(solid([a, c]), [a]);
  assert.deepEqual(solid([b, c]), []);
});

test('marks the ticket stuck when CI stays red or the model is blocked', { timeout: 200000 }, async () => {
  resetHub();
  openPr({ checks: [{ name: 'Hidden acceptance tests', conclusion: 'failure', app: { slug: 'github-actions' } }] });
  assert.equal((await worker.plan()).feedback.kind, 'hidden');
  hub.commits.push({ commit: { message: 'T01: fix after red CI', committer: { date: '2026-01-01T00:00:00Z' } } });
  await worker.cycle();
  assert.deepEqual(labels(), ['qwen-ticket', 'hidden-fail', 'qwen-stuck']);
  assert.equal((await worker.plan()).type, 'idle');

  resetHub();
  script.push('<think>hm</think>BLOCKED: the test contradicts the ticket');
  await worker.cycle();
  assert.deepEqual(labels(), ['qwen-ticket', 'qwen-stuck']);
  assert.match(hub.posts.at(-1).body.body, /^BLOCKED: the test contradicts/);
});

test('stops for the pause label, and leaves the ticket alone when the model server is down', { timeout: 200000 }, async () => {
  resetHub();
  hub.issues.push({ number: 2, title: 'stop', labels: [{ name: 'pause' }] });
  assert.equal((await worker.plan()).type, 'paused');

  resetHub();
  worker.cfg.llmUrl = 'http://127.0.0.1:9/v1';
  await assert.rejects(worker.cycle(), /cannot reach the model server/);
  assert.ok(!labels().includes('qwen-stuck'));
});

test('protects the token and stops endless loops', async () => {
  process.env.QWENGINE_TOKEN = 'secret-token';
  const shown = await run(process.execPath, ['-p', 'JSON.stringify(process.env)']);
  delete process.env.QWENGINE_TOKEN;
  assert.doesNotMatch(shown.out, /secret-token/);
  const looped = await run(`"${process.execPath}" -e "for(;;);"`, [], { shell: true, minutes: 0.03 });
  assert.equal(looped.code, 124);
  await assert.rejects(worker.ws.push('main', true), /refusing/);
  assert.equal(publicText('@a #1'), '@\u200ba #\u200b1');
});

test('keeps long conversations within the limit', () => {
  const messages = [{ role: 'system', content: 's' }, { role: 'user', content: 'u' }];
  for (let i = 0; i < 20; i++) {
    messages.push({ role: 'assistant', content: '', tool_calls: [{ id: `${i}`, function: { name: 'write_file', arguments: JSON.stringify({ path: 'a', content: 'y'.repeat(2000) }) } }] });
    messages.push({ role: 'tool', tool_call_id: `${i}`, content: 'x'.repeat(2000) });
  }
  trim(messages, 30000);
  assert.ok(JSON.stringify(messages).length < 33000);
  assert.equal(messages.at(-1).content.length, 2000);
  for (const m of messages) for (const c of m.tool_calls ?? []) JSON.parse(c.function.arguments);
});

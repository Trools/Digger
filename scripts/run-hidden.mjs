// Runs hidden tests for every ticket present in tests/ and prints ONLY a per-ticket summary.
// Never prints test names, assertions or code: the repository and its CI logs are public.
// Usage (CI): node scripts/run-hidden.mjs <path-to-hidden-tests-checkout>   Owner: Opus.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const src = process.argv[2];
if (!src || !existsSync(src)) {
  console.error('hidden: no hidden-tests checkout given');
  process.exit(2);
}
rmSync('tests-hidden', { recursive: true, force: true });
const tickets = existsSync('tests') ? readdirSync('tests').filter((d) => /^T\d+$/.test(d)).sort() : [];
const missing = [];
for (const id of tickets) {
  const dir = join(src, id);
  if (!existsSync(dir)) {
    missing.push(id);
    continue;
  }
  mkdirSync(join('tests-hidden', id), { recursive: true });
  cpSync(dir, join('tests-hidden', id), { recursive: true });
}
if (tickets.length === 0) {
  console.log('hidden: no tickets in tests/ yet; nothing to run.');
  process.exit(0);
}

const run = spawnSync(
  'npx',
  ['vitest', 'run', '--config', 'vitest.hidden.config.ts', '--reporter=json', '--outputFile=hidden-results.json', '--silent'],
  { stdio: 'ignore' },
);

if (!existsSync('hidden-results.json')) {
  console.error('hidden: the test run produced no results (compile error or crash).');
  process.exit(1);
}
const results = JSON.parse(readFileSync('hidden-results.json', 'utf8'));
const perTicket = new Map(tickets.map((id) => [id, { passed: 0, failed: 0, crashed: false }]));
for (const file of results.testResults ?? []) {
  const id = (file.name.match(/tests-hidden[\\/](T\d+)[\\/]/) || [])[1];
  if (!id || !perTicket.has(id)) continue;
  const t = perTicket.get(id);
  const asserts = file.assertionResults ?? [];
  if (asserts.length === 0 && file.status === 'failed') t.crashed = true;
  for (const a of asserts) {
    if (a.status === 'passed') t.passed++;
    else t.failed++;
  }
}

let bad = false;
console.log('Hidden acceptance tests (summary only):');
for (const [id, t] of perTicket) {
  const status = t.crashed ? 'CRASHED' : t.failed ? 'FAILED' : 'ok';
  if (t.crashed || t.failed) bad = true;
  console.log(`  ${id}: ${status}  (${t.passed} passed, ${t.failed} failed)`);
}
for (const id of missing) console.log(`  ${id}: no hidden tests found (warning)`);
rmSync('tests-hidden', { recursive: true, force: true });
rmSync('hidden-results.json', { force: true });
process.exit(bad || run.status === null ? 1 : 0);

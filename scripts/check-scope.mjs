// Fails if a qwen/* branch changes files outside its ticket's allowed_paths,
// or if its visible tests differ from the spec copies. Owner: Opus.
// Branch comes from $BRANCH (CI) or the current git branch. Base from $BASE_REF (default origin/main).
import { execSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { minimatch } from 'minimatch';
import { readTicket, ticketFromBranch, visibleTestFiles } from './lib.mjs';

const sh = (cmd) => execSync(cmd, { encoding: 'utf8' }).trim();
const branch = process.env.BRANCH || sh('git rev-parse --abbrev-ref HEAD');
const id = ticketFromBranch(branch);
if (!id) {
  console.log(`scope: branch '${branch}' is not a qwen/TNN branch; nothing to check.`);
  process.exit(0);
}

const ticket = readTicket(id);
const base = process.env.BASE_REF || 'origin/main';
const changed = sh(`git diff --name-only ${base}...HEAD`).split('\n').filter(Boolean);
const testFiles = visibleTestFiles(id).map((f) => `tests/${id}/${f}`);
const problems = [];

for (const file of changed) {
  if (testFiles.includes(file)) continue;
  if (ticket.allowed_paths.some((p) => minimatch(file, p))) continue;
  problems.push(`${file} is outside the allowed paths for ${id}`);
}

for (const f of visibleTestFiles(id)) {
  const spec = join('spec/tickets', id, f);
  const test = join('tests', id, f);
  if (!existsSync(test)) problems.push(`${test} is missing (run: node scripts/prepare-ticket.mjs ${id})`);
  else if (readFileSync(spec, 'utf8') !== readFileSync(test, 'utf8')) problems.push(`${test} differs from ${spec}; tests may not be edited`);
}

if (problems.length) {
  console.error(`scope check FAILED for ${id}:`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`scope check passed for ${id} (${changed.length} changed files).`);

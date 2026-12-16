// Copy a ticket's visible tests from spec/ into tests/ so they run. Owner: Opus.
// Usage: node scripts/prepare-ticket.mjs T05
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { readTicket, visibleTestFiles } from './lib.mjs';

const id = process.argv[2];
if (!id) {
  console.error('Usage: node scripts/prepare-ticket.mjs TNN');
  process.exit(2);
}
readTicket(id);
mkdirSync(join('tests', id), { recursive: true });
for (const f of visibleTestFiles(id)) {
  copyFileSync(join('spec/tickets', id, f), join('tests', id, f));
  console.log(`copied tests/${id}/${f}`);
}

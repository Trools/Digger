// Create one GitHub issue per ticket, plus the labels the pipeline uses. Owner: Opus.
// Needs the GitHub CLI (`gh`) logged in as the repo owner. Run once from the repo root:
//   node scripts/create-issues.mjs            (dry run: prints what it would do)
//   node scripts/create-issues.mjs --apply
import { execFileSync } from 'node:child_process';
import { allTicketIds, readTicket } from './lib.mjs';

const apply = process.argv.includes('--apply');
const gh = (...args) => (apply ? execFileSync('gh', args, { encoding: 'utf8' }) : console.log('gh', args.join(' ')));

const LABELS = [
  ['qwen-ticket', '1d76db', 'A ticket for the local Qwen worker'],
  ['needs-owner', 'd93f0b', 'Owner checks the product on the preview before merge'],
  ['low-risk', '0e8a16', 'Opus may merge after green CI and review'],
  ['qwen-working', 'fbca04', 'The worker has claimed this ticket'],
  ['qwen-stuck', 'b60205', 'The worker gave up; Opus must look'],
  ['hidden-fail', '5319e7', 'Visible tests passed but hidden tests failed'],
  ['pause', '000000', 'Put on any open issue to stop the worker'],
];
for (const [name, color, description] of LABELS) {
  try {
    gh('label', 'create', name, '--color', color, '--description', description, '--force');
  } catch (e) {
    console.error(`label ${name}: ${e.message}`);
  }
}

for (const id of allTicketIds()) {
  const t = readTicket(id);
  const risk = t.risk === 'needs-owner' ? 'needs-owner' : 'low-risk';
  const deps = t.depends_on.length ? `\n\n**Depends on:** ${t.depends_on.join(', ')}` : '';
  const body = `${t.body}${deps}\n\n_Spec: \`spec/tickets/${id}/ticket.md\`_`;
  gh('issue', 'create', '--title', `${id}: ${t.title}`, '--body', body, '--label', 'qwen-ticket', '--label', risk);
}
if (!apply) console.log('\nDry run. Re-run with --apply to create the labels and issues.');

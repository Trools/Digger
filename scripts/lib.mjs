// Shared helpers for repository scripts. Owner: Opus.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const TICKETS_DIR = 'spec/tickets';

/** Parse the small YAML frontmatter used in spec/tickets/TNN/ticket.md. */
export function readTicket(id) {
  const file = join(TICKETS_DIR, id, 'ticket.md');
  if (!existsSync(file)) throw new Error(`No ticket ${id} (${file} missing)`);
  const text = readFileSync(file, 'utf8');
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) throw new Error(`${file} has no frontmatter`);
  const meta = { id, depends_on: [], allowed_paths: [], body: text.slice(m[0].length).trim() };
  let listKey = null;
  for (const line of m[1].split('\n')) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      meta[listKey].push(item[1].trim());
      continue;
    }
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, value] = kv;
    if (value === '') {
      listKey = key;
      meta[key] = [];
    } else if (value.startsWith('[')) {
      listKey = null;
      meta[key] = value.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
    } else {
      listKey = null;
      meta[key] = value;
    }
  }
  return meta;
}

export function allTicketIds() {
  return readdirSync(TICKETS_DIR).filter((d) => /^T\d+$/.test(d)).sort();
}

export function visibleTestFiles(id) {
  return readdirSync(join(TICKETS_DIR, id)).filter((f) => f.endsWith('.test.ts')).sort();
}

/** Ticket id from a branch name like qwen/T05-cargo, or null. */
export function ticketFromBranch(branch) {
  const m = (branch || '').match(/^qwen\/(T\d+)\b/);
  return m ? m[1] : null;
}

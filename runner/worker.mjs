// Decides what to do next, and takes one ticket or one revision from start to pushed branch.
import { appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { allTicketIds, readTicket, visibleTestFiles } from '../scripts/lib.mjs';
import { runAgent } from './agent.mjs';
import { publicText } from './github.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * The lowest-numbered ticket that is open, not stuck, not merged or in review, and can be built on this branch:
 * the branch has the written ticket (specs) and the finished work of every dependency (done).
 */
export function pickTicket({ tickets, merged, issues, inReview, done = merged, specs }) {
  return (
    tickets.find(
      (t) =>
        !merged.has(t.id) &&
        !done.has(t.id) &&
        (!specs || specs.has(t.id)) &&
        !inReview.has(t.id) &&
        issues.has(t.id) &&
        !issues.get(t.id).labels.includes('qwen-stuck') &&
        t.depends_on.every((d) => done.has(d)),
    ) ?? null
  );
}

/** The green pull requests whose whole chain down to main is green too. Only these may be built on. */
export function solid(passed) {
  const byBranch = new Map(passed.map((p) => [p.branch, p]));
  return passed.filter((pr) => {
    const seen = new Set();
    for (let p = pr; p && !seen.has(p); p = byBranch.get(p.base)) {
      if (p.base === 'main') return true;
      seen.add(p);
    }
    return false;
  });
}

export function branchFor(t) {
  const slug = t.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-+|-+$/g, '');
  return `qwen/${t.id}-${slug}`;
}

export class Worker {
  constructor({ cfg, gh, ws, user, logDir }) {
    Object.assign(this, { cfg, gh, ws, user, logDir });
  }

  log(id, text) {
    const line = `${new Date().toISOString()} ${id} ${text}`;
    console.log(line.length > 300 ? `${line.slice(0, 300)}...` : line);
    mkdirSync(this.logDir, { recursive: true });
    appendFileSync(join(this.logDir, `${id}.log`), line + '\n');
  }

  /** What the runner would do now: { type: 'paused' | 'revise' | 'ticket' | 'wait' | 'idle', ... } */
  async plan() {
    if (await this.gh.paused()) return { type: 'paused' };
    // Ask GitHub first and fetch main after that. The other way around, a pull request merged in between
    // is in neither of them, and its ticket would be done twice.
    const issues = await this.gh.ticketIssues();
    const prs = await this.gh.openPrs();
    await this.ws.reset('main');
    process.chdir(this.ws.dir); // scripts/lib.mjs reads tickets relative to the repository root
    const passed = [];
    let running = null;
    for (const pr of prs) {
      const issue = issues.get(pr.id);
      if (!issue || issue.labels.includes('qwen-stuck')) continue;
      const { ci, feedback } = await this.gh.inspect(pr);
      if (feedback) return { type: 'revise', pr, issue, feedback };
      if (ci === 'passed') passed.push(pr);
      if (ci === 'running') running = pr;
    }
    if (prs.length >= this.cfg.maxOpenPrs) return { type: 'idle', why: `${prs.length} pull requests are waiting for review` };
    // The next ticket usually builds on the newest pull request, so wait until that one is known to be good.
    if (running) return { type: 'wait', why: `CI is running on pull request #${running.number}` };

    const tickets = allTicketIds().map(readTicket);
    const main = await this.ws.ticketsOn('main');
    const inReview = new Set(prs.map((p) => p.id));
    // Build on the branch that already contains the most finished tickets; main itself comes last.
    const bases = [];
    for (const pr of solid(passed)) bases.push({ branch: pr.branch, pr, ...(await this.ws.ticketsOn(pr.branch)) });
    bases.sort((a, b) => b.done.size - a.done.size || b.pr.number - a.pr.number);
    bases.push({ branch: 'main', pr: null, ...main });
    for (const base of bases) {
      const ticket = pickTicket({ tickets, merged: main.done, issues, inReview, done: base.done, specs: base.specs });
      if (ticket) return { type: 'ticket', ticket, issue: issues.get(ticket.id), base };
    }
    return {
      type: 'idle',
      why: tickets.every((t) => main.done.has(t.id)) ? 'all tickets are merged' : 'no ticket is ready; waiting for a review or a stuck ticket',
    };
  }

  /** Do one piece of work. Returns true when something was done, 'wait' while CI runs, false when there was nothing to do. */
  async cycle() {
    const plan = await this.plan();
    if (plan.type === 'ticket') await this.doTicket(plan);
    else if (plan.type === 'revise') await this.doRevision(plan);
    else if (plan.type === 'wait') return 'wait';
    else {
      this.log('runner', plan.type === 'paused' ? 'paused: an open issue has the label "pause"' : `nothing to do: ${plan.why}`);
      return false;
    }
    return true;
  }

  async doTicket({ ticket: t, issue, base }) {
    const branch = branchFor(t);
    await this.gh.addLabel(issue.number, 'qwen-working');
    let result;
    for (let attempt = 1; attempt <= this.cfg.attempts; attempt++) {
      this.log(t.id, `attempt ${attempt} on ${branch}, built on ${base.branch}`);
      await this.ws.reset(branch, `origin/${base.branch}`);
      await this.ws.prepareTicket(t.id);
      result = await this.agent(t, `${t.id}: ${t.title}`);
      if (result.status !== 'gaveup') break;
    }
    if (result.status !== 'done') return this.stuck(t, issue, issue.number, result);
    await this.waitWhilePaused(t.id);
    await this.ws.push(branch, true);
    const pr = await this.gh.createPr({
      title: `${t.id}: ${t.title}`,
      branch,
      base: base.branch,
      body: `${publicText(result.text)}\n\nWritten by the model ${this.cfg.model} on QWENgine. The gate and the build pass there.${base.pr ? `\n\nBuilt on pull request #${base.pr.number}. Merge that one first.` : ''}\n\nCloses #${issue.number}`,
    });
    await this.gh.removeLabel(issue.number, 'qwen-working');
    this.log(t.id, `opened pull request #${pr.number}`);
  }

  async doRevision({ pr, issue, feedback }) {
    const t = readTicket(pr.id);
    const review = feedback.kind === 'review';
    if (feedback.kind === 'hidden') await this.gh.addLabel(issue.number, 'hidden-fail');
    if (!review && feedback.retries >= this.cfg.maxCiRetries) {
      return this.stuck(t, issue, pr.number, { status: 'gaveup', text: 'CI is still red after an automatic fix.' });
    }
    this.log(t.id, `revising pull request #${pr.number}: ${feedback.kind}`);
    await this.gh.addLabel(issue.number, 'qwen-working');
    await this.ws.reset(pr.branch, `origin/${pr.branch}`, `origin/${pr.base}`);
    const result = await this.agent(t, `${t.id}: ${review ? 'changes from review' : 'fix after red CI'}`, feedback.text);
    if (result.status !== 'done') return this.stuck(t, issue, pr.number, result);
    await this.waitWhilePaused(t.id);
    await this.ws.push(pr.branch, false);
    await this.gh.comment(pr.number, `${review ? 'Review changes' : 'Fix after red CI'} pushed. ${publicText(result.text)}`);
    await this.gh.removeLabel(issue.number, 'qwen-working');
    this.log(t.id, `updated pull request #${pr.number}`);
  }

  async stuck(t, issue, where, result) {
    this.log(t.id, `stuck (${result.status}): ${result.text}`);
    await this.gh.addLabel(issue.number, 'qwen-stuck');
    await this.gh.removeLabel(issue.number, 'qwen-working');
    const what = result.status === 'blocked' ? 'BLOCKED' : 'Gave up';
    await this.gh.comment(where, `${what}: ${publicText(result.text)}\n\nRemove the label \`qwen-stuck\` from issue #${issue.number} to let the worker try again.`);
  }

  async waitWhilePaused(id) {
    for (let first = true; ; first = false) {
      try {
        if (!(await this.gh.paused())) return;
        if (first) this.log(id, 'paused in the middle of this ticket');
      } catch (e) {
        this.log(id, `could not check the pause label: ${e.message}`);
        if (first) return;
      }
      await sleep(this.cfg.pollMinutes * 60000);
    }
  }

  agent(t, message, feedback) {
    const { ws } = this;
    const show = (path) => {
      let text;
      try {
        text = ws.read(path);
      } catch {
        return `### ${path}\n(does not exist yet; create it)`;
      }
      return `### ${path}\n\`\`\`\n${text}\n\`\`\``;
    };
    const tests = visibleTestFiles(t.id).map((f) => `tests/${t.id}/${f}`);
    const system = `${ws.read('AGENTS.md')}

## Your tools
You work through tools only; there is no shell. The runner does all git work: never try to commit or push.
Read what you need, write the code, call run_gate, fix what fails, then call finish.
If you are stuck for the reasons above, call blocked.`;
    const task = [
      `Implement ${t.id}.`,
      t.body,
      show('docs/ARCHITECTURE.md'),
      ...['src/core/types.ts', 'src/core/balance.ts', ...t.allowed_paths, ...tests].map(show),
      feedback ? `## This is a revision\nYour earlier work is already in the files above.\n\n${feedback}` : '',
    ].join('\n\n');

    // The scope check compares commits, so commit first, and take the commit back if a check fails.
    const verify = async (files) => {
      try {
        await ws.commit([...new Set([...files, ...tests])], message, this.user);
      } catch (e) {
        return { ok: false, out: /nothing to commit|nothing added|no changes added/.test(e.message) ? 'The files are the same as before: nothing was changed.' : e.message };
      }
      for (const script of ['gate', 'build']) {
        const r = await ws.npm(script);
        if (r.code !== 0) {
          await ws.git(['reset', '--soft', 'HEAD~1']);
          return { ok: false, out: r.out };
        }
      }
      return { ok: true };
    };
    return runAgent({
      cfg: this.cfg,
      ws,
      allowed: t.allowed_paths,
      system,
      task,
      verify,
      log: (text) => this.log(t.id, text),
      beforeTurn: () => this.waitWhilePaused(t.id),
    });
  }
}

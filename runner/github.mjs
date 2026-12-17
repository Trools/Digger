// The few GitHub calls the runner needs, made as the worker account.

const settled = new Set(); // pull requests that are green and need nothing, so they are not looked up again until they change

export class GitHub {
  constructor(cfg, token) {
    this.cfg = cfg;
    this.token = token;
  }

  async request(method, path, body) {
    const res = await fetch(this.cfg.apiUrl + path, {
      method,
      headers: {
        authorization: `Bearer ${this.token}`,
        accept: 'application/vnd.github+json',
        'user-agent': 'qwengine-runner',
        ...(body ? { 'content-type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(30000),
    });
    const text = await res.text();
    if (!res.ok) {
      const err = new Error(`GitHub ${method} ${path}: ${res.status} ${text.slice(0, 300)}`);
      err.status = res.status;
      throw err;
    }
    return { data: text ? JSON.parse(text) : null, headers: res.headers };
  }

  async repo(method, path, body) {
    return (await this.request(method, `/repos/${this.cfg.repo}${path}`, body)).data;
  }

  async list(path) {
    const all = [];
    for (let page = 1; ; page++) {
      const items = await this.repo('GET', `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
      all.push(...items);
      if (items.length < 100) return all;
    }
  }

  /** Refuse to run with a token that the rulesets would not stop. */
  async checkIdentity() {
    const { data: user, headers } = await this.request('GET', '/user');
    if (user.login !== this.cfg.worker) {
      throw new Error(`This token belongs to ${user.login}, not ${this.cfg.worker}. Create it while signed in as ${this.cfg.worker}.`);
    }
    const scopes = (headers.get('x-oauth-scopes') || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (scopes.length !== 1 || scopes[0] !== 'repo') {
      throw new Error(`The token must have exactly the scope "repo"; it has: ${scopes.join(', ') || 'none'}.`);
    }
    const { permissions: p } = await this.repo('GET', '');
    if (!p?.push) throw new Error(`${user.login} has no Write access to ${this.cfg.repo}.`);
    if (p.admin || p.maintain) throw new Error(`${user.login} must have Write access only, not Admin or Maintain.`);
    return user;
  }

  async paused() {
    return (await this.list('/issues?state=open&labels=pause')).length > 0;
  }

  async ticketIssues() {
    const map = new Map();
    for (const i of await this.list('/issues?state=open&labels=qwen-ticket')) {
      const id = i.title.match(/^(T\d+):/)?.[1];
      if (id && !i.pull_request) map.set(id, { number: i.number, labels: i.labels.map((l) => l.name) });
    }
    return map;
  }

  async openPrs() {
    const mine = (p) =>
      p.user.login === this.cfg.worker && p.head.repo?.full_name === this.cfg.repo && /^qwen\/T\d+-/.test(p.head.ref);
    return (await this.list('/pulls?state=open')).filter(mine).map((p) => ({
      number: p.number,
      branch: p.head.ref,
      base: p.base.ref,
      sha: p.head.sha,
      updated: p.updated_at,
      id: p.head.ref.match(/^qwen\/(T\d+)-/)[1],
    }));
  }

  /**
   * Where a pull request stands: { ci, feedback }. Derived from GitHub, so a restart loses nothing.
   * ci is 'passed' (every required check is green), 'failed', 'running', or 'missing' when a result never came.
   * feedback is what the worker has to fix, or null.
   */
  async inspect(pr) {
    const key = `${this.cfg.repo} ${pr.number} ${pr.sha} ${pr.updated}`;
    if (settled.has(key)) return { ci: 'passed', feedback: null };
    const runs = (await this.repo('GET', `/commits/${pr.sha}/check-runs?per_page=100`)).check_runs.filter(
      (r) => r.app?.slug === 'github-actions',
    );
    const failed = runs.filter((r) => ['failure', 'timed_out'].includes(r.conclusion));
    const green = this.cfg.requiredChecks.every((name) => runs.some((r) => r.name === name && r.conclusion === 'success'));
    const late = Date.now() - Date.parse(pr.updated) > this.cfg.ciWaitMinutes * 60000;
    const ci = failed.length ? 'failed' : green ? 'passed' : late ? 'missing' : 'running';
    const feedback = await this.feedback(pr, failed);
    if (ci === 'passed' && !feedback) settled.add(key);
    return { ci, feedback };
  }

  async feedback(pr, runs) {
    const commits = await this.list(`/pulls/${pr.number}/commits`);
    const lastPush = Date.parse(commits.at(-1).commit.committer.date);
    const reviews = (await this.list(`/pulls/${pr.number}/reviews`)).filter(
      (r) => this.cfg.reviewers.includes(r.user?.login) && ['APPROVED', 'CHANGES_REQUESTED', 'DISMISSED'].includes(r.state),
    );
    const latest = reviews.at(-1);
    if (latest?.state === 'CHANGES_REQUESTED' && Date.parse(latest.submitted_at) > lastPush) {
      const inline = await this.list(`/pulls/${pr.number}/reviews/${latest.id}/comments`);
      const notes = inline
        .filter((c) => this.cfg.reviewers.includes(c.user?.login))
        .map((c) => `- ${c.path}${c.line ? `:${c.line}` : ''}: ${c.body}`);
      return { kind: 'review', text: ['The reviewer asked for changes:', latest.body, ...notes].filter(Boolean).join('\n') };
    }
    if (!runs.length) return null;
    const hidden = runs.every((r) => r.name === 'Hidden acceptance tests');
    return {
      kind: hidden ? 'hidden' : 'ci',
      retries: commits.filter((c) => c.commit.message.includes('fix after red CI')).length,
      text: hidden
        ? 'The visible tests pass, but hidden acceptance tests failed. They check the same written rules with other values. Re-read every rule in the comments, one by one, and compare it with your code: edge cases, order of operations, errors, rounding, mutation of inputs. Fix every difference.'
        : `CI failed in: ${runs.map((r) => r.name).join(', ')}. Run the gate, find the cause and fix it.`,
    };
  }

  addLabel(issue, label) {
    return this.repo('POST', `/issues/${issue}/labels`, { labels: [label] });
  }

  async removeLabel(issue, label) {
    try {
      await this.repo('DELETE', `/issues/${issue}/labels/${encodeURIComponent(label)}`);
    } catch (e) {
      if (e.status !== 404) throw e;
    }
  }

  comment(number, text) {
    return this.repo('POST', `/issues/${number}/comments`, { body: text });
  }

  createPr({ title, branch, base, body }) {
    return this.repo('POST', '/pulls', { title, head: branch, base, body });
  }
}

/** Text from the model is posted in public: stop it from notifying people, closing issues or running long. */
export function publicText(text) {
  return text.slice(0, 4000).replace(/([@#])(?=\w)/g, '$1\u200b').replace(/(github\.com)(?=\/)/gi, '$1\u200b');
}

// The runner's own clone of Digger, and everything that runs inside it.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

// Code written by the model runs during the tests, so programs never get the token or other secrets from our environment.
const SAFE_ENV = /^(path|pathext|home|userprofile|systemroot|systemdrive|comspec|windir|temp|tmp|tmpdir|appdata|localappdata|programfiles.*|programdata|lang|lc_.*|number_of_processors|os)$/i;
export const cleanEnv = () => ({
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) => SAFE_ENV.test(k))),
  CI: 'true',
  NO_COLOR: '1',
  GIT_TERMINAL_PROMPT: '0',
});

/** Run a program. Resolves with { code, out }; kills the whole process tree on timeout. */
export function run(cmd, args, { cwd, env = cleanEnv(), minutes = 5, shell = false } = {}) {
  return new Promise((done, fail) => {
    const win = process.platform === 'win32';
    const child = spawn(cmd, args, { cwd, env, shell, detached: !win, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let timedOut = false;
    const add = (d) => {
      out = (out + d).slice(-200000);
    };
    child.stdout.on('data', add);
    child.stderr.on('data', add);
    const timer = setTimeout(() => {
      timedOut = true;
      if (win) spawn('taskkill', ['/T', '/F', '/PID', String(child.pid)], { windowsHide: true });
      else {
        try {
          process.kill(-child.pid, 'SIGKILL');
        } catch {
          // already gone
        }
      }
    }, minutes * 60000);
    child.on('error', (e) => {
      clearTimeout(timer);
      fail(e);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      done(timedOut ? { code: 124, out: `${out}\nStopped after ${minutes} minutes: probably an endless loop.` } : { code, out });
    });
  });
}

export class Workspace {
  constructor(cfg, dir, token) {
    this.cfg = cfg;
    this.dir = resolve(dir);
    this.token = token;
  }

  async git(args, { auth = false } = {}) {
    const env = cleanEnv();
    const settings = [
      ['credential.helper', ''],
      ['core.hooksPath', join(this.dir, '.git', 'no-hooks')],
      ['core.autocrlf', 'false'], // the ticket files must keep their line endings, also on Windows
    ];
    if (auth) {
      const basic = Buffer.from(`x-access-token:${this.token}`).toString('base64');
      settings.push([`http.${this.cfg.gitUrl}.extraHeader`, `Authorization: Basic ${basic}`]);
    }
    env.GIT_CONFIG_COUNT = String(settings.length);
    settings.forEach(([k, v], i) => {
      env[`GIT_CONFIG_KEY_${i}`] = k;
      env[`GIT_CONFIG_VALUE_${i}`] = v;
    });
    const r = await run('git', args, { cwd: existsSync(this.dir) ? this.dir : undefined, env });
    if (r.code !== 0) throw new Error(`git ${args.find((a) => /^[a-z]+$/.test(a))} failed: ${r.out.trim().slice(-500)}`);
    return r.out.trim();
  }

  /**
   * Clean checkout of origin/main or of one of our own branches. Drops all local changes.
   * base is what the scope check compares with: the branch this work is built on.
   */
  async reset(branch, from = 'origin/main', base = from) {
    this.base = base;
    if (!existsSync(join(this.dir, '.git'))) {
      mkdirSync(dirname(this.dir), { recursive: true });
      await this.git(['clone', this.cfg.gitUrl, this.dir]);
    }
    await this.git(['fetch', '--prune', this.cfg.gitUrl, '+refs/heads/*:refs/remotes/origin/*']);
    await this.git(['checkout', '--force', '--no-track', '-B', branch, from]);
    await this.git(['clean', '-fd']);
    const hash = createHash('sha256').update(readFileSync(join(this.dir, 'package-lock.json'))).digest('hex');
    const stamp = join(this.dir, 'node_modules', '.qwengine-lock');
    if (!existsSync(stamp) || readFileSync(stamp, 'utf8') !== hash) {
      const r = await run('npm ci --no-audit --no-fund', [], { cwd: this.dir, shell: true, minutes: 15 });
      if (r.code !== 0) throw new Error(`npm ci failed: ${r.out.slice(-1000)}`);
      writeFileSync(stamp, hash);
    }
  }

  /** Which tickets a branch contains: { done: ids with tests in place, specs: ids with a written ticket }. */
  async ticketsOn(branch) {
    const paths = (await this.git(['ls-tree', '-d', '--name-only', `origin/${branch}`, 'tests/', 'spec/tickets/'])).split('\n');
    const ids = (dir) => new Set(paths.filter((p) => p.startsWith(dir)).map((p) => p.slice(dir.length)).filter((id) => /^T\d+$/.test(id)));
    return { done: ids('tests/'), specs: ids('spec/tickets/') };
  }

  npm(script) {
    if (!/^[\w:]+$/.test(script)) throw new Error('bad script name');
    return run(`npm run ${script}`, [], { cwd: this.dir, env: { ...cleanEnv(), BASE_REF: this.base }, shell: true, minutes: 10 });
  }

  async prepareTicket(id) {
    const r = await run(process.execPath, ['scripts/prepare-ticket.mjs', id], { cwd: this.dir });
    if (r.code !== 0) throw new Error(`prepare-ticket failed: ${r.out}`);
  }

  async commit(files, message, user) {
    await this.git(['add', '-A', '--', ...files]);
    // GitHub's private address links the commit to the worker account without showing a real email.
    const who = ['-c', `user.name=${user.login}`, '-c', `user.email=${user.id}+${user.login}@users.noreply.github.com`];
    await this.git([...who, '-c', 'commit.gpgsign=false', 'commit', '-m', message]);
  }

  async push(branch, force) {
    if (!/^qwen\/T\d+-[a-z0-9-]+$/.test(branch)) throw new Error(`refusing to push ${branch}`);
    await this.git(['push', ...(force ? ['--force'] : []), this.cfg.gitUrl, `HEAD:refs/heads/${branch}`], { auth: true });
  }

  /** Full path of a repository file, or an error. Nothing outside the clone, nothing inside .git. */
  resolve(path) {
    const full = resolve(this.dir, String(path));
    const inside = (p, root) => p === root || p.startsWith(root + sep);
    const rel = relative(this.dir, full);
    const isGit = /(^|[\\/])\.git([\\/]|$)/i.test(rel);
    if (!inside(full, this.dir) || isGit || (existsSync(full) && !inside(realpathSync(full), realpathSync(this.dir)))) {
      throw new Error(`${path} is outside the repository`);
    }
    return { full, rel: rel.split(sep).join('/') };
  }

  read(path) {
    return readFileSync(this.resolve(path).full, 'utf8');
  }

  list(path = '.') {
    const { full } = this.resolve(path);
    return readdirSync(full)
      .filter((f) => f !== '.git' && f !== 'node_modules')
      .map((f) => (statSync(join(full, f)).isDirectory() ? `${f}/` : f))
      .join('\n');
  }

  write(path, content, allowed) {
    const { full, rel } = this.resolve(path);
    if (!allowed.includes(rel)) throw new Error(`You may only change: ${allowed.join(', ')}`);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
    return rel;
  }
}

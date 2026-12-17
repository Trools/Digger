// Settings for the QWENgine runner. Everything private lives outside the repository, in ~/.qwengine.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const HOME = process.env.QWENGINE_HOME || join(homedir(), '.qwengine');
export const paths = {
  config: join(HOME, 'config.json'),
  token: join(HOME, 'token'),
  work: join(HOME, 'work'),
  logs: join(HOME, 'logs'),
};

export const DEFAULTS = {
  repo: 'Trools/Digger',
  worker: 'QWENgine',
  reviewers: ['Trools'], // only these accounts' reviews are ever shown to the model
  apiUrl: 'https://api.github.com',
  gitUrl: 'https://github.com/Trools/Digger.git',
  llmUrl: 'http://localhost:11434/v1', // any OpenAI-compatible server
  model: '',
  llmTimeoutMinutes: 20,
  maxTokens: 16384, // longest single answer
  contextChars: 120000, // older tool results are trimmed above this (about 30-40k tokens)
  maxTurns: 60, // model turns per attempt
  attempts: 2, // fresh attempts per ticket before it is marked qwen-stuck
  maxCiRetries: 1, // automatic fixes after red CI, per pull request
  maxOpenPrs: 40, // stop starting tickets when this many wait for review
  requiredChecks: ['Lint, types, tests, build, scope', 'Hidden acceptance tests'], // must be green before new work builds on a pull request
  ciPollSeconds: 30, // how often to look while CI is running
  ciWaitMinutes: 30, // after this, stop waiting for CI and work on something else
  pollMinutes: 5,
  lockPort: 47615, // held while running, so two runners cannot run at once
};

export function loadConfig() {
  const own = existsSync(paths.config) ? JSON.parse(readFileSync(paths.config, 'utf8')) : {};
  return { ...DEFAULTS, ...own };
}

/** Saves only what differs from the defaults, so later changes to the defaults still apply. */
export function saveConfig(values) {
  const own = Object.fromEntries(
    Object.entries(values).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(DEFAULTS[k])),
  );
  mkdirSync(HOME, { recursive: true, mode: 0o700 });
  writeFileSync(paths.config, JSON.stringify(own, null, 2) + '\n');
}

export function loadToken() {
  const token = process.env.QWENGINE_TOKEN || (existsSync(paths.token) ? readFileSync(paths.token, 'utf8') : '');
  if (!token.trim()) throw new Error('No GitHub token. Run: node runner/qwengine.mjs setup');
  return token.trim();
}

export function saveToken(token) {
  mkdirSync(HOME, { recursive: true, mode: 0o700 });
  writeFileSync(paths.token, token + '\n', { mode: 0o600 });
}

# The QWENgine runner

QWENgine is the server that runs the local Qwen model. This runner works there around the clock: it picks the next Digger ticket, lets the model write the code, and opens a pull request from the GitHub account `QWENgine`.

## Install it on QWENgine

You need **git**, **Node 22+ with npm** (on Ubuntu, npm is a separate package) and a running model server with an OpenAI-compatible address (Ollama, LM Studio, llama.cpp and vLLM all have one).

**Never sign in to GitHub as Trools on this machine.** The rulesets only hold for an account that isn't an admin.

1. Get the runner:
   ```
   git clone https://github.com/Trools/Digger.git digger-runner
   cd digger-runner
   ```
2. Enter the model server, the model name and the `digger-worker` token. The token isn't shown while you paste it:
   ```
   node runner/qwengine.mjs setup
   ```
3. Check everything:
   ```
   node runner/qwengine.mjs doctor
   ```
   If it says the start of a long prompt was lost, give the model a context of at least **65536** tokens. In Ollama, set the environment variable `OLLAMA_CONTEXT_LENGTH=65536` and restart Ollama.
4. See which ticket is next, then do just that one and look at the pull request:
   ```
   node runner/qwengine.mjs status
   node runner/qwengine.mjs run --once
   ```
5. Happy with it? Let it run:
   ```
   node runner/qwengine.mjs run
   ```

### Start it automatically

**Windows:** Task Scheduler → Create Task → trigger **At log on** → action: program `node`, arguments `runner/qwengine.mjs run`, start in: the `digger-runner` folder. Under Settings, untick **Stop the task if it runs longer than**. Under Conditions, untick the power options.

**Linux:** save this as `~/.config/systemd/user/qwengine.service`, then run `systemctl --user enable --now qwengine` and `loginctl enable-linger`:
```ini
[Service]
WorkingDirectory=%h/digger-runner
ExecStart=/usr/bin/env node runner/qwengine.mjs run
Restart=always
RestartSec=60

[Install]
WantedBy=default.target
```

To update the runner: stop it, run `git pull` in `digger-runner`, start it again.

## How it keeps going without a review

The runner does not wait for a review before it starts the next ticket. It builds on its newest pull request, as long as every required check on it is green, including the hidden tests, and the same is true for everything below it. Each pull request shows only its own ticket's changes, because its base is the branch it was built on.

If a ticket fails its checks, the runner tries one fix. If that fails too, the ticket gets `qwen-stuck`, and the runner carries on with tickets that don't need it.

**Merging these pull requests:** oldest first, with a **merge commit** (not squash or rebase, which would make the next pull request show old changes again). Before merging one, change the base of the pull request built on it to `main`.

## Control it from GitHub

| You do | The runner does |
|---|---|
| Put the label `pause` on any open issue | Waits before its next step. Remove the label to continue. |
| Review with **Request changes** (as Trools) | Changes the code and pushes to the same pull request |
| Merge a pull request | Starts the tickets that depended on it |
| Close a pull request without merging | Starts that ticket again from scratch |
| Close a ticket's issue | Skips that ticket |
| Remove `qwen-stuck` from an issue | Tries again. If a pull request is open, first leave a **Request changes** review that says what to fix. |

It sets these labels itself: `qwen-working` (busy with it), `qwen-stuck` (blocked or gave up; the reason is in a comment) and `hidden-fail` (hidden tests failed; it tries one fix by itself).

It stops starting new tickets while 40 pull requests are open (`maxOpenPrs`).

## What keeps it safe

- The model has no shell. It can read the repository, write only the files its ticket allows, and ask for the checks to run.
- Only reviews from `Trools` reach the model. The repository is public, so anyone can write comments there.
- The runner won't start unless the token belongs to `QWENgine`, has only the `repo` scope, and the account has Write access but isn't an admin.
- The token isn't passed to the tests, the build or the model.
- **What's left:** the tests run code the model wrote, under the same user account that stores the token. Use an account on QWENgine that holds nothing private.

## Files on QWENgine

Everything is in `.qwengine` in the home folder: `config.json` (settings), `token`, `logs` (one file per ticket) and `work` (the runner's own copy of Digger; don't edit it).

The other settings and their defaults are in [`config.mjs`](config.mjs). To change one, add it to `config.json`.

Renewing the token: run `setup` again and press Enter at the first two questions.

Testing the runner itself: `npm ci`, then `npm run test:runner`.

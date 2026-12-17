# Setting up Digger on GitHub (one time, about 30 minutes)

Do this on the Legion. You need **git**, **Node 22+** and the **GitHub CLI** (`winget install GitHub.cli`, then `gh auth login`).

## 1. Push the main repository

The zip already contains a git repository with one commit.

```powershell
cd digger
git remote add origin https://github.com/Trools/Digger.git
git push -u origin main
```

## 2. Create the private hidden-tests repository

1. On GitHub: **New repository** → name `digger-hidden-tests` → **Private** → no README.
2. Then:
   ```powershell
   cd ..\digger-hidden-tests
   git remote add origin https://github.com/Trools/digger-hidden-tests.git
   git push -u origin main
   ```

## 3. Let CI read the hidden tests

1. GitHub → your profile picture → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
   - Name: `digger-ci-hidden-tests`
   - Repository access: **Only select repositories → `digger-hidden-tests`**
   - Permissions: **Contents: Read-only** (nothing else)
2. Copy the token. In the **Digger** repo: **Settings → Secrets and variables → Actions → New repository secret**:
   - Name: `HIDDEN_TESTS_TOKEN`, value: the token.

## 4. Protect main and fence in Qwen (rulesets)

In the Digger repo: **Settings → Rules → Rulesets → New ruleset → New branch ruleset**.

**Ruleset A: "protect main"**
- Enforcement: **Active**. Target: **Include default branch**.
- Bypass list: **Repository admin** (you).
- Rules: **Restrict deletions**, **Block force pushes**, **Require a pull request before merging** (1 approval; the worker can't approve its own pull requests), **Require status checks to pass**: add `Lint, types, tests, build, scope` and `Hidden acceptance tests`.

**Ruleset B: "only qwen/** for the worker"**
- Enforcement: **Active**. Target: **Include all branches**, then **Exclude by pattern** `qwen/**` and `main`. (Ruleset A protects `main`. Without this second exclusion, nobody can merge without an admin override.)
- Bypass list: **Repository admin** (you).
- Rules: **Restrict creations**, **Restrict updates**, **Restrict deletions**.

Together: the worker can only create and push `qwen/...` branches, and nothing reaches `main` without a pull request with green checks.

## 5. A separate GitHub account for the worker

A token from **your** account acts as you. You're an admin and on the bypass list, so the rulesets would not stop it, and you couldn't approve "your own" pull requests. So the worker gets its own account:

1. Sign out of GitHub (or use a private browser window) and create a new account: **`QWENgine`**. GitHub allows one extra "machine account" per person; use a separate email address (a `+qwen` alias of your own email often works).
2. As **you**, in the Digger repo: **Settings → Collaborators → Add people → `QWENgine`**, role **Write** (not Maintain, not Admin). Accept the invite as `QWENgine`.
3. As **`QWENgine`**: **Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token (classic)**:
   - Note: `digger-worker`, expiry: 90 days
   - Scopes: tick **`repo`** only. **Do NOT tick `workflow`**: that's what stops the worker from changing CI.
   - (A classic token is needed because fine-grained tokens can't be used on another person's repository. The account only has access to Digger, so `repo` only reaches Digger.)
4. Keep the token somewhere safe; you enter it on the server (also called QWENgine) when you install the runner.

Result: the worker is not an admin and not on the bypass list, so it can only push `qwen/...` branches and open pull requests, and you (or the Opus reviewer acting for you) approve and merge.

## 6. Preview links (so you can play each change)

1. Go to **netlify.com**, sign in with GitHub, **Add new site → Import an existing project → Digger**.
2. The settings come from `netlify.toml`; just click **Deploy**.
3. Every pull request now gets a comment with its own preview link. Open it on your phone.

## 7. Create the tickets as issues

```powershell
cd digger
npm ci
node scripts/create-issues.mjs           # dry run: shows what it will do
node scripts/create-issues.mjs --apply   # creates 7 labels and 19 issues
```

## 8. Check it worked

- The **Actions** tab shows a green CI run on `main`.
- **Issues** shows T01–T19 with labels.
- **Settings → Rules** shows both rulesets as Active.

Next step: install the worker on QWENgine, see [`runner/README.md`](runner/README.md). After that: the Opus review agent.

# Rules for coding agents working on Digger

You are implementing ONE ticket. The ticket is in `spec/tickets/TNN/ticket.md` and in the GitHub issue.

## Always
- Read the ticket, `docs/ARCHITECTURE.md`, and the comments on every function you implement. The comments are the specification. Follow them exactly, including the order of operations and edge cases.
- Only change the files listed under "Files you may change" in the ticket.
- Keep `src/core/` and `src/ui/` pure: no Phaser, no DOM, no `Math.random`, no `Date.now`. Never mutate inputs; return new objects.
- Use the constants in `src/core/balance.ts`. Never hard-code numbers that exist there.
- Run `npm run gate` before you finish. It must pass.
- Make small, focused commits with messages like `T05: add cargo capacity`.

## Never
- Never edit tests, `spec/`, `.github/`, `scripts/`, `src/core/types.ts`, `src/core/balance.ts`, `package.json`, the lock file or config files.
- Never special-case test inputs. Hidden tests check the same rules with different values.
- Never add dependencies.
- Never weaken a check to make it pass.

## If you are stuck
- If a visible test seems to contradict the ticket, or the ticket seems impossible within the allowed files: stop, and write `BLOCKED: <one-paragraph explanation>` as your final message. Do not work around it.

## Learned rules
<!-- Opus adds short "Do X, not Y" rules here from code reviews. Keep this list under 40 items. -->
- Use the helpers from earlier tickets (map lookups, `refillCost`, `upgradeCost`, `cargoValue`), not your own version of the same formula. Look for one in `src/core/` before you calculate something.
- Check that health is above zero when a rule says "alive", not only that the entry is still in the list.

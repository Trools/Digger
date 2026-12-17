# Digger: Review guide

For the Opus reviewer. The scheduled review reads this file from `main`, so changing how reviews work means changing this file. Qwen may not edit it.

## What Digger is, in short

A small browser game for phone and PC. By day the player digs for ore under time and oil pressure; then the horns sound and they hold the gate against goblins. Qwen writes the code ticket by ticket, Opus reviews, and the owner plays the result at the end of a milestone. The owner does not read code, so **nobody catches a mistake after the reviewer.**

What matters, in this order:
1. The rules of the game are exactly as written. Later tickets build on them.
2. The parts fit together: what one ticket returns is what the next one expects.
3. The game is clear and pleasant to play on a phone.
4. The code is simple enough for the next ticket to build on.

## What to read for one ticket

Read from `origin/main`:
- `AGENTS.md` and `spec/tickets/TNN/ticket.md`
- `docs/GAME_DESIGN.md`: the whole file, it is short. Ask yourself what the player notices if this ticket is wrong.
- `docs/ARCHITECTURE.md`: the principles, the layers, and the part this ticket belongs to
- `src/core/types.ts`, `src/core/balance.ts`, and the files the ticket may change. **The comments on the functions are the specification.**
- **The neighbours:** the files this code calls, and the files that call it or will call it (search for the function names, and look in `docs/PLAN.md` for tickets that depend on this one). Read the comments there, not only the code.

You don't need the rest of the codebase.

## What to check

- Go through the specification rule by rule: edge cases, order of operations, which errors are thrown, rounding, zero, negative and very large values.
- Inputs are never changed; new values are returned.
- Numbers come from `balance.ts`.
- No `Math.random`, `Date.now`, Phaser or DOM in `src/core` and `src/ui`.
- No special treatment of values that appear in the tests.
- Neighbours agree: same units (milliseconds, tiles, lane units), same meaning of `null`, 0 and "full", same order of events.
- Passing tests are not proof. If you suspect a mistake, prove it with a throwaway script that you don't commit.

**Screen tickets (T16 to T19):** also build the game and open it in Chromium at 390×844 with touch and at 1280×800. Take screenshots and look at them. Try every control. Check the browser console. Is the text readable on a phone, are buttons easy to hit, does anything overlap or jump? The label `needs-owner` does not stop you; the owner checks the whole milestone at the end.

## What to do with it

| Finding | Action |
|---|---|
| Right | Approve and merge |
| Small problem: the approach is right and the fix is short | Fix it yourself on the same branch, only in files the ticket allows. Run the gate, push, wait for green checks, then merge |
| Wrong approach, or mostly missing | Request changes: which rules are broken, and what correct behaviour is. Only once per pull request; after that, fix it yourself |
| `qwen-stuck` with an open pull request | Finish the work yourself, then remove the label |
| The ticket, a visible test or the architecture is wrong | Don't merge and don't work around it. Put it in the log under "Needs a decision" |

Don't change names, style or wording that is only a matter of taste.

## Review of the whole milestone

When the last ticket of a milestone is merged, one fresh reviewer looks at everything together, once:
1. Read `docs/GAME_DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/PLAN.md` ("What done means") and all of `src/`.
2. Play it in Chromium in both sizes, from start to game over: dig, sell, upgrade, refill, run out of oil, be underground when the raid starts, survive a raid, reach day 2, lose.
3. Look for what no single ticket shows: rules that contradict each other, code that is never used, steps the player can't understand, a game that is far too easy or too hard.
4. Change nothing. Write the result in the review log under "Milestone review": whether it is ready for the owner, what to try, and what you would put in new tickets, most important first.

## Learned from earlier reviews

Add short lines here when the review log shows a pattern. Keep it under 20.

- T01: Qwen added a special case "to be safe" that broke a written rule. Question every special case that the ticket doesn't ask for.

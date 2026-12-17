# Digger: Milestone 1 plan (core loop)

Written by Opus. 19 tickets: 15 pure-logic tickets that Opus can review and merge on its own, then 4 screen tickets that the owner checks on the preview link.

## Order

The worker always picks the **lowest-numbered open ticket whose dependencies are merged**. A ticket counts as merged once its tests are in `tests/TNN/` on `main`.

- **Wave 1, no dependencies:** T01, T03, T04, T05, T10, T11
- **Wave 2:** T02, T06, T07, T08, T12, T13
- **Wave 3:** T09, then T14 (the big integration ticket), then T15
- **Wave 4, screens (owner checks):** T16 → T17 → T18 → T19

After T19, the core loop is playable on the preview link from start to game over.

## Tickets

| Ticket | What | Depends on | Merge rule |
|---|---|---|---|
| T01 | Seeded random numbers | — | Opus merges |
| T02 | World generation | T01 | Opus merges |
| T03 | Grid queries | — | Opus merges |
| T04 | Dig duration | — | Opus merges |
| T05 | Cargo bag | — | Opus merges |
| T06 | Move or dig | T03 | Opus merges |
| T07 | Lamp oil | T04 | Opus merges |
| T08 | Selling cargo | T05 | Opus merges |
| T09 | Shop: upgrades and refills | T07 | Opus merges |
| T10 | Day and raid timer | — | Opus merges |
| T11 | Goblin wave | — | Opus merges |
| T12 | Hero auto-attack | T11 | Opus merges |
| T13 | Raid outcome | T11 | Opus merges |
| T14 | Game step: dig phase | T02, T05, T06, T07, T08, T09, T10 | Opus merges |
| T15 | Game step: raid phase | T11, T12, T13, T14 | Opus merges |
| T16 | Mine screen | T14 | **Owner checks preview** |
| T17 | HUD and shop | T16 | **Owner checks preview** |
| T18 | Raid screen | T15, T17 | **Owner checks preview** |
| T19 | Wire up the game | T16, T17, T18 | **Owner checks preview** |

## After milestone 1

| Ticket | What | Depends on | Merge rule |
|---|---|---|---|
| T20 | Message when the bag is full | T17 | Opus merges |

## Test coverage

| | Visible (Qwen sees) | Hidden (CI only) |
|---|---|---|
| Tests | 83 | 137 |

Every test has been run by Opus against a private reference solution: all pass. Every visible test fails against the empty stubs, so no ticket starts green.

## What "done" means for the milestone

- All 19 tickets merged; CI green on `main`.
- The owner can play on phone and PC: dig, sell, upgrade, refill, survive a raid, reach day 2+, and lose to a game-over screen.
- Opus writes a short milestone review: what Qwen did well, the hidden-fail rate, rules added to `AGENTS.md`, and a proposal for milestone 2 (passive diggers, defences, underground hazards, saving).

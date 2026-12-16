---
id: T14
title: Game step: dig phase
depends_on: [T02, T05, T06, T07, T08, T09, T10]
risk: low
allowed_paths:
  - src/core/game.ts
---

# T14: Game step: dig phase

## Goal

Tie the dig-phase rules together in one `step()` function: shop actions, walking, digging, collecting ore, oil rescue and the timer.

## What to do

Implement the functions in `src/core/game.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/game.ts`

Changing anything else fails CI.

## Tests

- `tests/T14/game-dig.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- Running out of oil underground drags you to the surface and you lose your cargo.
- Implement `newGame` and the dig phase of `step`. Leave `beginRaid` and the raid phase for T15 (raid phase may return the state unchanged for now).

## Done when

`npm run gate` passes locally and CI is green.

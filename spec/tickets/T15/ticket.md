---
id: T15
title: Game step: raid phase
depends_on: [T11, T12, T13, T14]
risk: low
allowed_paths:
  - src/core/game.ts
---

# T15: Game step: raid phase

## Goal

Start the raid when the timer runs out, run the fight each frame, and end it with a new day or game over.

## What to do

Implement the functions in `src/core/game.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/game.ts`

Changing anything else fails CI.

## Tests

- `tests/T15/game-raid.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- Being underground when the raid starts costs your cargo.
- Winning starts the next day; losing the gate ends the game.

## Done when

`npm run gate` passes locally and CI is green.

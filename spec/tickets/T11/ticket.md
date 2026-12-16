---
id: T11
title: Goblin wave
depends_on: []
risk: low
allowed_paths:
  - src/core/raid.ts
---

# T11: Goblin wave

## Goal

Goblins spawn one by one at the far end of the road and march to the gate; each one that reaches it damages the gate.

## What to do

Implement the functions in `src/core/raid.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/raid.ts`

Changing anything else fails CI.

## Tests

- `tests/T11/raid.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- Later days bring bigger waves.

## Done when

`npm run gate` passes locally and CI is green.

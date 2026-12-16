---
id: T12
title: Hero auto-attack
depends_on: [T11]
risk: low
allowed_paths:
  - src/core/combat.ts
---

# T12: Hero auto-attack

## Goal

The hero automatically hits the nearest goblin in range, with a short cooldown between hits.

## What to do

Implement the functions in `src/core/combat.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/combat.ts`

Changing anything else fails CI.

## Tests

- `tests/T12/combat.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- Killing a goblin pays a bounty.

## Done when

`npm run gate` passes locally and CI is green.

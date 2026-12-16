---
id: T10
title: Day and raid timer
depends_on: []
risk: low
allowed_paths:
  - src/core/cycle.ts
---

# T10: Day and raid timer

## Goal

The 3-minute dig timer, the raid warning at 30 seconds, and the switch to the raid.

## What to do

Implement the functions in `src/core/cycle.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/cycle.ts`

Changing anything else fails CI.

## Tests

- `tests/T10/cycle.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- The warning fires once per day, and the raid starts exactly when the timer hits zero.

## Done when

`npm run gate` passes locally and CI is green.

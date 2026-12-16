---
id: T13
title: Raid outcome
depends_on: [T11]
risk: low
allowed_paths:
  - src/core/outcome.ts
---

# T13: Raid outcome

## Goal

Decide whether the raid is still going, won or lost.

## What to do

Implement the functions in `src/core/outcome.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/outcome.ts`

Changing anything else fails CI.

## Tests

- `tests/T13/outcome.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- A destroyed gate always means the raid is lost.

## Done when

`npm run gate` passes locally and CI is green.

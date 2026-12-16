---
id: T04
title: Dig duration
depends_on: []
risk: low
allowed_paths:
  - src/core/digging.ts
---

# T04: Dig duration

## Goal

How long a tile takes to dig, based on how hard it is and how good your drill is.

## What to do

Implement the functions in `src/core/digging.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/digging.ts`

Changing anything else fails CI.

## Tests

- `tests/T04/digging.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- Harder rock takes longer; a better drill is faster.

## Done when

`npm run gate` passes locally and CI is green.

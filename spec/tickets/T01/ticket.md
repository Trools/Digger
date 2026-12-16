---
id: T01
title: Seeded random numbers
depends_on: []
risk: low
allowed_paths:
  - src/core/rng.ts
---

# T01: Seeded random numbers

## Goal

A random number generator that always gives the same numbers for the same seed, so a world can be rebuilt from its seed.

## What to do

Implement the functions in `src/core/rng.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/rng.ts`

Changing anything else fails CI.

## Tests

- `tests/T01/rng.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- The same seed always produces the same world (checked later in T02).
- No use of `Math.random` anywhere.

## Done when

`npm run gate` passes locally and CI is green.

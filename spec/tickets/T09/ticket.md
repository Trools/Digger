---
id: T09
title: Shop: upgrades and refills
depends_on: [T07]
risk: low
allowed_paths:
  - src/core/shop.ts
---

# T09: Shop: upgrades and refills

## Goal

Buy drill and bag upgrades and refill lamp oil, including partial refills when you're short of coins.

## What to do

Implement the functions in `src/core/shop.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/shop.ts`

Changing anything else fails CI.

## Tests

- `tests/T09/shop.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- You can't buy what you can't afford, and maxed upgrades can't be bought again.

## Done when

`npm run gate` passes locally and CI is green.

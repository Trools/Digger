---
id: T08
title: Selling cargo
depends_on: [T05]
risk: low
allowed_paths:
  - src/core/economy.ts
---

# T08: Selling cargo

## Goal

Turn the bag's contents into coins.

## What to do

Implement the functions in `src/core/economy.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/economy.ts`

Changing anything else fails CI.

## Tests

- `tests/T08/economy.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- Selling empties the bag and adds its value to your coins.

## Done when

`npm run gate` passes locally and CI is green.

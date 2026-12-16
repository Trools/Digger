---
id: T05
title: Cargo bag
depends_on: []
risk: low
allowed_paths:
  - src/core/cargo.ts
---

# T05: Cargo bag

## Goal

The bag that holds ore: add ore, refuse when full, count items and work out what it's worth.

## What to do

Implement the functions in `src/core/cargo.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/cargo.ts`

Changing anything else fails CI.

## Tests

- `tests/T05/cargo.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- When the bag is full, new ore is refused.

## Done when

`npm run gate` passes locally and CI is green.

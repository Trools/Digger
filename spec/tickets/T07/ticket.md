---
id: T07
title: Lamp oil
depends_on: [T04]
risk: low
allowed_paths:
  - src/core/oil.ts
---

# T07: Lamp oil

## Goal

Oil costs for walking and digging, spending oil, and the price of a refill.

## What to do

Implement the functions in `src/core/oil.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/oil.ts`

Changing anything else fails CI.

## Tests

- `tests/T07/oil.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- Oil never goes below zero.

## Done when

`npm run gate` passes locally and CI is green.

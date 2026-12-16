---
id: T03
title: Grid queries
depends_on: []
risk: low
allowed_paths:
  - src/core/grid.ts
---

# T03: Grid queries

## Goal

Small helpers to read and change tiles in the world without ever modifying the old world.

## What to do

Implement the functions in `src/core/grid.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/grid.ts`

Changing anything else fails CI.

## Tests

- `tests/T03/grid.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- Out-of-bounds always behaves like solid bedrock.

## Done when

`npm run gate` passes locally and CI is green.

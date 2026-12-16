---
id: T02
title: World generation
depends_on: [T01]
risk: low
allowed_paths:
  - src/core/worldgen.ts
---

# T02: World generation

## Goal

Build the mountain: air at the surface, dirt, then stone, with copper, silver and gold at the right depths, and bedrock at the bottom.

## What to do

Implement the functions in `src/core/worldgen.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/worldgen.ts`

Changing anything else fails CI.

## Tests

- `tests/T02/worldgen.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- Shallow ground has copper; silver appears in the middle; gold only deep down.
- The bottom row can never be dug through.

## Done when

`npm run gate` passes locally and CI is green.

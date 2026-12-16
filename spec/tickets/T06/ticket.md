---
id: T06
title: Move or dig
depends_on: [T03]
risk: low
allowed_paths:
  - src/core/movement.ts
---

# T06: Move or dig

## Goal

Decide what pressing a direction does: walk, dig, or nothing.

## What to do

Implement the functions in `src/core/movement.ts`. The rules are written as comments on each function in that file. Read them carefully: they are the specification.

## Files you may change

- `src/core/movement.ts`

Changing anything else fails CI.

## Tests

- `tests/T06/movement.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.

## Acceptance (plain language)

- You can climb up through shafts you dug, but you can't dig upward.
- Bedrock and world edges stop you.

## Done when

`npm run gate` passes locally and CI is green.

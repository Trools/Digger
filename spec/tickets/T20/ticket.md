---
id: T20
title: Message when the bag is full
depends_on: [T17]
risk: low
allowed_paths:
  - src/ui/hud.ts
  - src/scenes/HudScene.ts
---

# T20: Message when the bag is full

## Goal

When the bag is full, new ore is lost, but the game never says so. Show a clear message, so the player knows to go up and sell.

## What to do

1. Implement `bagFullMessage` in `src/ui/hud.ts`. The rules are in the comment on the function; they are the specification.
2. In `HudScene`, show the text from `bagFullMessage(state)` while it is not `null`, and hide it when it is `null`. Update it in `refresh()`, like the other HUD text.

How the message looks:
- One line, centred horizontally, just below the HUD text (top of the message at about y = 116).
- Font `monospace`, 22px, dark text (`#1b1410`) on a bright yellow background (`#f2c14e`) with some padding. A Phaser text object can do this by itself with `backgroundColor` and `padding`.
- Same depth as the other HUD text. It must not cover the depth, oil, cargo, coins or timer text, or the shop buttons, and it must not react to taps.

## Scene conventions

Follow the *Scenes* section in `docs/ARCHITECTURE.md`. `HudScene` only reads the state. No game rules in scenes: the scene decides nothing about when the bag is full, it only shows what `bagFullMessage` returns.

## Files you may change

- `src/ui/hud.ts`
- `src/scenes/HudScene.ts`

Changing anything else fails CI. In `src/ui/hud.ts`, change only `bagFullMessage` and the imports.

## Tests

- `tests/T20/bag-full.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comment exactly, not just the visible tests.

## Acceptance (plain language)

- Fill the bag underground: a yellow message says that the bag is full and that you should go up to sell.
- Walk up to the surface with a full bag: the message tells you to sell your cargo.
- Sell, or buy a bigger bag: the message disappears.
- There is no message during a raid or on the game-over screen.
- The message is easy to read on a phone and covers nothing important.

## Done when

`npm run gate` and `npm run build` pass locally and CI is green.

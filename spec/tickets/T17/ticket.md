---
id: T17
title: HUD and shop
depends_on: [T16]
risk: needs-owner
allowed_paths:
  - src/ui/hud.ts
  - src/scenes/HudScene.ts
  - src/scenes/MineScene.ts
  - src/main.ts
---

# T17: HUD and shop

## Goal

Show depth, oil, cargo, coins and the raid timer, and a shop at the surface.

## What to do

Implement `formatHud` and `shopView` in `src/ui/hud.ts` (rules are in the comments). Create `HudScene` (key `'hud'`) that runs on top of the mine: it reads the state from the registry, shows the HUD text and, when the shop is open, four buttons from `shopView`. Button presses write the action to `'pendingAction'`. In `MineScene`, launch the HUD (`this.scene.launch('hud')`), read `'pendingAction'` into `input.action`, and map keys with `keyToAction`. Register `HudScene` in `src/main.ts`.

## Scene conventions

Follow the *Scenes* section in `docs/ARCHITECTURE.md`:
- The current `GameState` lives in `this.registry` under the key `'state'`.
- Exactly one scene runs the game loop at a time: in `update(time, delta)` it builds an `Input`, calls `step()`, and writes the new state back to the registry.
- Shop buttons and other UI write a one-off action to the registry key `'pendingAction'`; the loop scene reads it, passes it as `input.action`, and clears it.
- Use simple coloured rectangles and text only. No image or sound assets yet.
- No game rules in scenes. If you need a calculation, it belongs in a pure helper in `src/ui/` (and it should have been in your ticket; if not, stop and flag it).

## Files you may change

- `src/ui/hud.ts`
- `src/scenes/HudScene.ts`
- `src/scenes/MineScene.ts`
- `src/main.ts`

Changing anything else fails CI.

## Tests

- `tests/T17/hud.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.
- The owner also checks the acceptance points below on the preview link before this is merged.

## Acceptance (plain language)

- On the preview: the HUD is readable on a phone screen.
- The raid timer turns red or flashes in the last 30 seconds.
- At the surface the shop shows Sell, Drill, Bag and Refill with prices; disabled buttons look disabled; tapping works on phone and E, 1, 2 and R work on PC.
- Selling, upgrading and refilling visibly change the HUD numbers.

## Done when

`npm run gate` and `npm run build` pass locally and CI is green.

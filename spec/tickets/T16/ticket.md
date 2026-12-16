---
id: T16
title: Mine screen
depends_on: [T14]
risk: needs-owner
allowed_paths:
  - src/ui/input.ts
  - src/ui/camera.ts
  - src/scenes/MineScene.ts
  - src/main.ts
---

# T16: Mine screen

## Goal

Draw the mine and let the player move and dig with keyboard or touch.

## What to do

Implement the pure helpers in `src/ui/input.ts` and `src/ui/camera.ts` (rules are in the comments; they are the specification). Create `MineScene` (key `'mine'`): it starts a game with `newGame(seed)` (any seed is fine for now), runs the game loop, and draws the visible part of the world, the player, and a progress bar on a tile being dug. Change `src/main.ts` so the game starts in `MineScene` instead of the placeholder.

## Scene conventions

Follow the *Scenes* section in `docs/ARCHITECTURE.md`:
- The current `GameState` lives in `this.registry` under the key `'state'`.
- Exactly one scene runs the game loop at a time: in `update(time, delta)` it builds an `Input`, calls `step()`, and writes the new state back to the registry.
- Shop buttons and other UI write a one-off action to the registry key `'pendingAction'`; the loop scene reads it, passes it as `input.action`, and clears it.
- Use simple coloured rectangles and text only. No image or sound assets yet.
- No game rules in scenes. If you need a calculation, it belongs in a pure helper in `src/ui/` (and it should have been in your ticket; if not, stop and flag it).

## Files you may change

- `src/ui/input.ts`
- `src/ui/camera.ts`
- `src/scenes/MineScene.ts`
- `src/main.ts`

Changing anything else fails CI.

## Tests

- `tests/T16/mine-input.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.
- The owner also checks the acceptance points below on the preview link before this is merged.

## Acceptance (plain language)

- On the preview: you can walk at the surface, dig down, left and right, and climb back up shafts, on PC (arrows/WASD) and phone (tap top/bottom/left/right part of the screen).
- Copper, silver and gold look clearly different from dirt and stone, and from each other.
- The camera follows you down and never shows above the surface.
- A dig in progress is visible.

## Done when

`npm run gate` and `npm run build` pass locally and CI is green.

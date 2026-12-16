---
id: T18
title: Raid screen
depends_on: [T15, T17]
risk: needs-owner
allowed_paths:
  - src/ui/raidView.ts
  - src/scenes/RaidScene.ts
  - src/scenes/MineScene.ts
  - src/main.ts
---

# T18: Raid screen

## Goal

Draw the road, the gate with its health bar, the goblins and the hero; move the hero with keys or touch.

## What to do

Implement the helpers in `src/ui/raidView.ts` (rules are in the comments). Create `RaidScene` (key `'raid'`). When the state's phase becomes `'raid'`, `MineScene` starts `RaidScene`, which takes over the game loop (input: left/right keys or `touchToHeroMove`). When the raid is won and the phase is `'dig'` again, `RaidScene` goes back to `MineScene`. For now, on game over, just show 'GAME OVER' text in `RaidScene`. Register `RaidScene` in `src/main.ts`.

## Scene conventions

Follow the *Scenes* section in `docs/ARCHITECTURE.md`:
- The current `GameState` lives in `this.registry` under the key `'state'`.
- Exactly one scene runs the game loop at a time: in `update(time, delta)` it builds an `Input`, calls `step()`, and writes the new state back to the registry.
- Shop buttons and other UI write a one-off action to the registry key `'pendingAction'`; the loop scene reads it, passes it as `input.action`, and clears it.
- Use simple coloured rectangles and text only. No image or sound assets yet.
- No game rules in scenes. If you need a calculation, it belongs in a pure helper in `src/ui/` (and it should have been in your ticket; if not, stop and flag it).

## Files you may change

- `src/ui/raidView.ts`
- `src/scenes/RaidScene.ts`
- `src/scenes/MineScene.ts`
- `src/main.ts`

Changing anything else fails CI.

## Tests

- `tests/T18/raid-view.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.
- The owner also checks the acceptance points below on the preview link before this is merged.

## Acceptance (plain language)

- On the preview (the dig timer is 3 minutes): the raid screen appears when the timer runs out.
- Goblins visibly walk toward the gate and disappear when killed.
- The gate health bar drops when goblins reach it.
- Holding left/right (keys, or touching the left/right half of the screen) moves the hero.
- After a won raid you're back in the mine for day 2.

## Done when

`npm run gate` and `npm run build` pass locally and CI is green.

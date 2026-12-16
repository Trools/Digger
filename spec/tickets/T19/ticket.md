---
id: T19
title: Wire up the game
depends_on: [T16, T17, T18]
risk: needs-owner
allowed_paths:
  - src/ui/flow.ts
  - src/main.ts
  - src/scenes/GameOverScene.ts
  - src/scenes/MineScene.ts
  - src/scenes/RaidScene.ts
---

# T19: Wire up the game

## Goal

Finish the loop: clean scene switching with `sceneForState`, a game-over screen with 'Play again', and no time jumps after switching tabs.

## What to do

Implement `sceneForState` and `clampDt` in `src/ui/flow.ts` (rules are in the comments). Use `sceneForState` for every scene switch and `clampDt(delta)` for every `step()` call. Create `GameOverScene` (key `'gameover'`) showing the day reached and a 'Play again' button that starts a new game with a new seed. Remove the placeholder `BootScene` from the scene list in `src/main.ts` (leave the file).

## Scene conventions

Follow the *Scenes* section in `docs/ARCHITECTURE.md`:
- The current `GameState` lives in `this.registry` under the key `'state'`.
- Exactly one scene runs the game loop at a time: in `update(time, delta)` it builds an `Input`, calls `step()`, and writes the new state back to the registry.
- Shop buttons and other UI write a one-off action to the registry key `'pendingAction'`; the loop scene reads it, passes it as `input.action`, and clears it.
- Use simple coloured rectangles and text only. No image or sound assets yet.
- No game rules in scenes. If you need a calculation, it belongs in a pure helper in `src/ui/` (and it should have been in your ticket; if not, stop and flag it).

## Files you may change

- `src/ui/flow.ts`
- `src/main.ts`
- `src/scenes/GameOverScene.ts`
- `src/scenes/MineScene.ts`
- `src/scenes/RaidScene.ts`

Changing anything else fails CI.

## Tests

- `tests/T19/flow.test.ts` (visible; you may not edit it)
- Hidden acceptance tests run in CI. Make the code follow the rules in the comments exactly, not just the visible tests.
- The owner also checks the acceptance points below on the preview link before this is merged.

## Acceptance (plain language)

- On the preview: a full day works: dig, sell, upgrade, survive the raid, and the next day starts.
- Losing the gate shows the game-over screen; 'Play again' starts a fresh game.
- Switching browser tabs for a minute and coming back does not make the game jump ahead.

## Done when

`npm run gate` and `npm run build` pass locally and CI is green.

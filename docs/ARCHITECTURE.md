# Digger: Architecture

## Principles

1. **All game rules are pure TypeScript in `src/core/`.** No Phaser, no DOM, no `Math.random`, no `Date.now`. Every function takes its inputs and returns new values. Nothing is mutated. This makes the rules fully testable and deterministic.
2. **Display helpers are pure TypeScript in `src/ui/`.** Text formatting, input mapping, camera maths. No Phaser imports here either, so they can be tested.
3. **Phaser lives only in `src/scenes/` and `src/main.ts`.** Scenes read the game state, draw it, collect input, and call `step()`. Scenes contain no game rules.
4. **One clock.** The Phaser `update(time, delta)` loop calls `step(state, input, dtMs)` once per frame. All timing (digging, raid timer, spawning, attacks) is driven by `dtMs`.
5. **Randomness only through the seeded RNG** (`createRng(seed)`), so every world can be reproduced from its seed.

## Layers

```
src/
  core/            pure game rules (Vitest-tested)
    types.ts       shared types              (owner: Opus, read-only for Qwen)
    balance.ts     all tuning numbers        (owner: Opus, read-only for Qwen)
    rng.ts         T01  seeded random numbers
    worldgen.ts    T02  world generation
    grid.ts        T03  tile queries and immutable updates
    digging.ts     T04  tile hardness and dig duration
    cargo.ts       T05  cargo bag
    movement.ts    T06  move / dig / blocked resolution
    oil.ts         T07  lamp oil
    economy.ts     T08  selling cargo
    shop.ts        T09  upgrades and oil refills
    cycle.ts       T10  day / raid phase timer
    raid.ts        T11  goblin wave and gate
    combat.ts      T12  hero auto-attack
    outcome.ts     T13  raid won / lost
    game.ts        T14+T15  GameState, newGame(), step()
  ui/              pure display helpers (Vitest-tested)
    input.ts       T16  keys and touch zones -> directions and actions
    camera.ts      T16  camera scroll maths
    hud.ts         T17  HUD text and shop options
    raidView.ts    T18  raid lane -> screen maths
    flow.ts        T19  which scene to show, frame-time clamp
  scenes/          Phaser only (checked by the owner on the preview)
    BootScene.ts   placeholder until T19
    MineScene.ts   T16
    HudScene.ts    T17
    RaidScene.ts   T18
  main.ts          T19  Phaser game config and main loop wiring
```

`src/core` and `src/ui` must never import from `src/scenes`, `phaser` or the DOM. ESLint enforces this.

## Scenes

- The current `GameState` lives in the Phaser registry: `this.registry.get('state')` / `this.registry.set('state', next)`.
- Exactly **one** scene runs the game loop at a time (`MineScene` in the dig phase, `RaidScene` in the raid phase). In `update(time, delta)` it builds an `Input`, calls `step(state, input, clampDt(delta))`, writes the new state back, and reacts to the returned events.
- `HudScene` runs on top and only **reads** the state. UI buttons write a one-off shop action to the registry key `'pendingAction'`; the loop scene passes it as `input.action` and clears it.
- Scene switching uses `sceneForState(state)` (from T19 on).
- Graphics in milestone 1: coloured rectangles and text only.

## Coordinate system

- The world is a grid of `width × height` tiles, stored row by row in `World.tiles` (index `y * width + x`).
- `y = 0` is the **surface** row (always air). `y` grows **downward**. The last row is **bedrock**.
- The player stands on one tile at a time: `player = { x, y }`.
- The raid happens on a separate 1D **lane** from `x = 0` (the gate) to `x = RAID.laneLength` (where goblins spawn).

## The step function

`step(state, input, dtMs)` returns `{ state, events }`:
- `state` is a **new** `GameState`. The old one is untouched.
- `events` is a list of things that happened this frame (`'collected'`, `'rescued'`, `'raid-start'`, and so on). Scenes use events for effects and messages.

See `src/core/game.ts` for the full order of operations.

## Testing

- **Visible tests** live in `spec/tickets/TNN/*.test.ts`. When a ticket starts, the runner copies them to `tests/TNN/` on Qwen's branch. Qwen may not change them; CI checks they're identical to the spec copies.
- **Hidden tests** live in a separate private repository (`digger-hidden-tests`). CI runs them on every pull request for every ticket present in `tests/`. Only a pass/fail summary is printed.
- **Owner checks** (`needs-owner` tickets) happen on the preview link for each pull request.

## Out of bounds for Qwen

Qwen may only change the files listed under `allowed_paths` in its ticket. Never: `src/core/types.ts`, `src/core/balance.ts`, `spec/`, `tests/`, `.github/`, `scripts/`, `package.json`, `package-lock.json`, config files, `AGENTS.md`. CI enforces this (`scripts/check-scope.mjs`).

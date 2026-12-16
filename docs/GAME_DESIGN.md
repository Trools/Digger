# Digger: Game Design (milestone 1: core loop)

## The pitch

You are the last mining dwarf of **Karak Dunhold**, a small mountain hold. By day you dig down through the mountain for ore. When the horns sound, goblins come up the valley road and you must be back at the gate to hold it.

The game mixes two genres:
- **Mining (classic "drill on Mars" games):** dig down through a 2D grid, collect ore, manage lamp oil and cargo space, and get back up in time.
- **Survivors-style defence (Vampire Survivors and similar):** during a raid the hero attacks automatically; you only move. You decide where to stand.

The setting is our own: dwarves, goblins and a deep mountain. It uses no names, places or characters from any existing fantasy work.

## Core loop (one "day")

1. **Dig phase (3 minutes).** Start at the surface in front of the hold. Dig down, left and right. Ore you dig goes into your **cargo bag**. Every step and every dig burns **lamp oil**.
2. **Return.** Climb back up through the shafts you dug. At the surface you can:
   - **Sell** your cargo for coins
   - **Upgrade** your drill (dig faster) or bag (carry more)
   - **Refill** your lamp oil
3. **Raid warning** at 30 seconds left: the HUD starts flashing.
4. **Raid phase.** Goblins march along the road toward the gate. Your hero auto-attacks the nearest goblin in range. You move left and right to choose the fight. Each kill gives a small bounty.
   - **All goblins defeated:** a new day starts, with a bigger raid next time.
   - **Gate destroyed:** game over.

## Risks and pressure

| Situation | Consequence |
|---|---|
| Lamp oil runs out underground | You're dragged back to the surface and **lose all cargo**. Your lamp gets a small emergency refill. |
| Raid starts while you're underground | You're rushed to the gate and **lose all cargo**. |
| Cargo bag is full | New ore you dig is lost. |
| Digging deeper | Better ore, but harder rock (slower, more oil) and a longer way back. |

## Ore

| Ore | Value | Found |
|---|---|---|
| Copper | 5 | Shallow (depth 3–60) |
| Silver | 18 | Middle (depth 25–100) |
| Gold | 50 | Deep (depth 60+) |

All numbers live in `src/core/balance.ts` and will be tuned after play-testing.

## Out of scope for milestone 1

Passive diggers, buildable defences, underground enemies and hazards, saving and loading, sound, art beyond simple shapes and colours. These come in milestone 2, once the core loop feels right.

## How the owner judges "done"

Each ticket has **plain-language acceptance criteria**. For tickets marked `needs-owner`, the owner plays the preview link on phone or PC and checks those points. The owner checks the product, not the code.

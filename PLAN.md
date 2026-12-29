# First playable version: plan

**Goal:** find out whether digging against the raid timer is fun, before building anything more.
**Status:** planned, not started. Written 2026-12-29. The design is in GAME_DESIGN.md.

## What you can play

One short run of about 25–30 minutes: dig through one layer and reach a sealed door at the bottom before the gate falls.

**Included**
- One mine, different every run, about 17 tiles wide and 45 deep
- Dirt and harder stone
- Two materials: copper near the top, iron further down
- Lamp oil and a bag with limited space
- A raid every 4 minutes, with a horn 45 seconds before
- A shop at the top
- Winning, losing and starting again in a new mine
- Saving, so a run can be continued later
- Touch controls, and keyboard for testing on a PC

**Left out for now:** ore lift, trinkets, artifacts, lava and other dangers, layers 2 and 3, ladder upgrade, dwarf crew, sound, final art.

## Rules to try

- **Ore pays for things directly.** No coins. Copper and iron are both used for gear and for defence.
- **Lamp oil is free at home.** It refills when you get back.
- **The timer stops while the shop is open**, so there is no stress while reading.
- **You can start the raid early** when you are home and ready, so there is no waiting.
- **The raid shows in a small strip at the top** while you keep playing. No separate raid screen.
- **If the lamp goes out**, you lose the bag and wake up after the next raid.

### Shop

| Item | Effect | Paid with |
|---|---|---|
| Pickaxe | Dig faster; needed for stone at a fair speed | Copper, later iron |
| Bag | Carry more | Copper |
| Lamp | More oil | Copper, later iron |
| Archer | More gate defence | Copper and iron |
| Gate repair | Restores gate health | Copper |

### Starting numbers (guesses, to be tuned)

| Thing | Value |
|---|---|
| Walk one tile | 0.25 s |
| Climb one tile | 0.6 s |
| Dig dirt / stone with the first pickaxe | 0.5 s / 1.5 s |
| Bag at the start | 6 ore |
| Gate health | 20 |
| Gate defence | 3, plus 2 per archer |
| Raid strength, day 1–8 | 3, 5, 8, 11, 15, 19, 24, 29 |

All numbers go in one file, so they can be changed without touching the rest of the game.

## What we take from the test game

Checked 2026-12-29: it still runs, and its 86 tests pass.

| Part | Plan |
|---|---|
| Tools (TypeScript, Phaser, Vite) and the split between rules and drawing | Keep |
| Seeded random numbers, grid, dig rules, bag, key input | Reuse with small changes |
| Mine generation | Rewrite: ore in veins instead of single tiles, and a door |
| Movement | Rewrite: walking and climbing took no time, so going home was almost instant |
| Shop and day timer | Rewrite for paying with ore, and for raids that run while you dig |
| Goblin lane, hero fighting, raid screen, coins | Leave out |
| Ticket and Qwen files | Leave out |

## Placeholder art

Drawn by Claude as simple picture files. No Gemini or other image service.

- Dwarf (standing, digging, climbing), dirt, stone, copper, iron, sealed door
- Gate, archer, goblin
- Icons for the shop, bag, lamp and timer

Each picture is its own file with a fixed name and size, so final art can replace it later without changing the game.

## Steps

1. **Rules for digging:** mine, timed movement, digging, lamp, bag. With tests.
2. **Rules for the day:** timer, raids, shop, winning, losing. With tests.
3. **Test players:** simple automatic players run hundreds of mines, to fix the worst numbers before a person plays.
4. **Screen:** mine, raid strip, shop, touch controls, placeholder art.
5. **Saving and phone check:** continue a run, and check that everything fits and can be read on a phone-sized screen.
6. **You play.** The game runs on the PC and opens on a phone on the same Wi-Fi. Nothing is published.

### Targets for step 3

| Automatic player | Should happen |
|---|---|
| Buys only gear | Usually loses the gate |
| Buys only archers | Rarely reaches the door in time |
| Mixes both | Wins about 6 of 10 runs |

## What we decide after you have played

- Did you stay for one more block, and sometimes regret it?
- Was choosing between gear and archers hard?
- Did you want to start again after losing?

**Mostly yes:** add the ore lift, then trinkets and artifacts, then the other layers.
**Mostly no:** change the basic loop first. More content won't fix it.

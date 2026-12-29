# Digger (working title): Game Design Document

**Current phase:** 3 – testing the direction with a first playable version (see PLAN.md)
**Active lenses:** digging/exploration, roguelite runs, light survival, single-player
**Last updated:** 2026-12-29

Legend: 💡 Idea · 📝 Proposed · 🔒 Locked · 🔁 Revisit

The foundation is locked; details stay proposed until the first playable version has been tested. This replaces the design of the first Digger test game, which stays in the `Trools/Digger` repository.

---

## Status overview

| Phase | Status | Most important open question |
|---|---|---|
| 0 Game profile | 🔒 | – |
| 1 Vision and pillars | 📝 | Are these the right pillars? |
| 2 Core loop | 📝 | Is digging against the raid timer fun? (first playable) |
| 3 Progression, challenge and economy | 📝 | How much should the lift be able to save? |
| 4 Systems and balance architecture | 💡 | |
| 5 Content | 💡 | |

---

## Phase 0: Game profile

- 🔒 **Base genre:** digging game with upgrades
- 🔒 **Secondary genres:** roguelite (each run is a new mine), light survival (raids as a clock). No tower defence.
- 🔒 **Player mode:** single-player
- 💡 **Reference games and what's borrowed:**
  - Dome Keeper: raids that pull you home, and one stock of materials for digging and defence
  - Motherload (assumed to be the Mars digger): going deeper in stages, with better gear opening harder ground
- 🔒 **Platform and input:** phone, held upright, touch
- 🔒 **Session length:** one day is about 4 minutes; a full game is about an hour, saved between days
- 📝 **Scope:** small. One main screen plus a shop.
- 📝 **Presentation:** 2D side view, painted dwarven style, built from repeating tiles so all of the mine can be dug

## Phase 1: Vision and pillars

- 📝 **Core fantasy:** you are the dwarf who digs down to the lost hold while the gate above still stands.
- 📝 **Pitch:** dig deeper for better ore, and get home in time to spend it on your gear or on the gate.
- 📝 **Pillars:**
  1. **One more block, or go home?** Rejects: anything that removes the risk of staying down.
  2. **Every material has two uses.** Rejects: ore that only helps digging or only helps defence.
  3. **Raids are a clock, not a second game.** Rejects: tower placement, enemy types with special rules, raid controls.
  4. **Finds change how you play.** Rejects: artifacts that are only a bigger percentage.
- 📝 **Non-goals:** tower defence; tap-to-boost clicking; many currencies; multiplayer.

## Phase 2: Core loop

- 📝 **Moment-to-moment:** real-time digging with limited lamp oil and bag space
- 📝 **One day:**
  1. Dig and explore while the raid timer runs
  2. Hear the horn, and decide whether to turn back
  3. Deliver ore at the top; spend it on gear, archers or gate repairs
  4. The raid plays out by itself, whether or not you are home (🔒 raids are automatic)
- 📝 **Why hurry home:** ore only counts once delivered. Ore still in the bag can't pay for archers.
- 📝 **Raid rule:** raid strength is compared with gate defence. Any shortfall damages the gate. Both numbers are shown in advance.
- 🔒 **Win:** reach the lost hold at the bottom. **Lose:** the gate falls.

## Phase 3: Progression, challenge and economy

- 🔒 **World:** one complete game with an end, instead of an endless hold
- 🔒 **Difficulty:** raids grow each day, so waiting and playing safe doesn't work forever
- 🔒 **The dwarf can't die in the mine.** Only the gate falling loses the run.
- 🔒 **Lamp goes out:** you lose all the ore you are carrying. Ore already sent up is safe.
- 📝 **Also when the lamp goes out:** you wake up at home after the next raid, so you can't buy anything before it. Trinkets are kept. A carried artifact stays where you dropped it.
- 🔒 **Sending ore up:** tools can save part of your haul: a small lift you can buy, and some artifacts
- 📝 **How the lift works:** see Phase 5
- 🔒 **After a loss:** start again in a new mine with a different layout
- 🔒 **Trinkets and artifacts:** found in the mine; their effect lasts for the rest of the run
- 📝 **Between runs:** no power carries over, so every run is balanced the same way
- 📝 **Economy:** 3–4 materials

## Phase 4: Systems and balance architecture

(Not started.) Known needs so far:
- Tunable numbers live in data files, not in code
- Two main curves: rock hardness against ore value, and raid strength by day
- A way to simulate full games, to check that neither "all gear" nor "all archers" always wins
- Artifact and trinket effects defined as data, and tested in every pair of artifacts
- Mines built from a seed, so a layout can be replayed when testing; each layer is guaranteed its vault

## Phase 5: Content

(Not started.) Proposed first version: 3 layers, 3–4 materials, 5 upgrades (pickaxe, bag, lamp, ladder, ore lift), 1 danger per layer, archers and gate repair, 8 trinkets, 6 artifacts.

### Ore lift (📝)

- Bought in the shop, not available from the start
- Carries ore only, not the dwarf
- Runs in the main shaft, down to a fixed depth. More rope makes it reach deeper.
- Takes a small load, one trip at a time; deeper trips take longer
- Ore that arrives is safe, but you must be home to spend it

### Trinkets and artifacts (📝)

| | Trinkets | Artifacts |
|---|---|---|
| Found in | Caves and odd-looking rock | One sealed vault per layer |
| Per run | About 5 | 3 |
| Works | At once | After you carry it home |
| Effect | Small bonus | Changes a rule, often with a downside |
| Choice | None | The vault holds two; you can take one |

- Artifacts fill part of the bag, so taking one means leaving ore behind.
- Every layer always has its vault, so luck decides which artifacts you see, not how many.
- Vaults give a hint from a distance, such as a glow or a hum, so finding one is a choice to make a detour.

**First trinkets**

| Trinket | Effect |
|---|---|
| Copper Tooth | Dig a little faster |
| Waxed Wick | Lamp oil lasts a little longer |
| Worn Boots | Climb a little faster |
| Extra Pocket | A bit more bag space |
| Stitched Lining | You keep a little ore when the lamp goes out |
| Mole Whisker | Shows caves close to you |
| Old Rivet | The gate takes a little less damage |
| Grey Feather | A little more gate defence |

**First artifacts**

| Artifact | Effect | Downside |
|---|---|---|
| Greedy Sack | Much more bag space | You climb slower the fuller it is |
| Echo Stone | Once a day, return home at once | Half of your bag stays behind |
| Ember Heart | Lava refills your lamp instead of hurting you | Water drains it faster |
| Stone Guardian | Large boost to gate defence | Only while you are at home |
| Twin Pick | Veins give double ore | Plain rock takes longer to dig |
| Loyal Mole | Carries a small load home from anywhere, once a day | It is slow, and drops the load if a raid starts first |

---

## Parking Lot

| Item | State | Depends on | Notes |
|---|---|---|---|
| Lava, water, gas, cave-ins, sleeping creatures | 📝 | Phase 2 | Local dangers in a layer, not a second clock |
| Rising lava in the last layer | 💡 | Phase 5 | Possible finale |
| Dwarf crew: "you find it, they mine it" | 💡 | First version is fun | Idle income needs its own balancing |
| Hero fights in raids, Hammer Strike | 💡 | First version is fun | Conflicts with pillar 3 for now |
| Torch, rope ladder, inventory | 💡 | Phase 2 | From concept picture 2 |
| Collection page of artifacts found; new ones join the pool over time | 💡 | First version is fun | A reason to replay without giving power |
| Lucky Pebble (trinket), War Horn (artifact) | 💡 | First version is fun | Made room for finds that help bring ore home |
| New name for mithril | 📝 | – | The name comes from Tolkien; use our own |

---

## Decision log

| Date | Change | Reason |
|---|---|---|
| 2026-12-28 | New design started | The first Digger was a pipeline test; the real game starts fresh |
| 2026-12-28 | Tower defence removed; simple automatic raids proposed instead | The owner worried about workload and balancing, but wants a reason to hurry home |
| 2026-12-28 | Locked: a loss starts a new run in a new mine | The owner's choice; makes each raid matter |
| 2026-12-28 | Locked: trinkets and artifacts last for the rest of the run | The owner's idea; makes each run different (pillar 4) |
| 2026-12-29 | Locked: no death in the mine; when the lamp goes out you lose the ore you carry; a lift and artifacts can save some | The owner's choice; keeps the risk without ending the run (pillar 1) |
| 2026-12-29 | Locked: digging game without tower defence; single-player on an upright phone; runs of about an hour with days of about 4 minutes; automatic raids that grow; win at the lost hold | The owner confirmed all five |
| 2026-12-29 | Placeholder art is drawn by Claude; Gemini is not used | The owner uses Gemini for something else |

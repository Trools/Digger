# Digger

A small 2D game: by day you dig deep into the mountain for ore; when the horns sound, you race back up and hold the gate against a goblin raid. Mining game meets survivors-style defence, in an original dwarven world.

Built as an experiment in AI-assisted development: **Opus** (Claude) writes the architecture, tickets and tests, a local **Qwen** model implements the tickets, and Opus reviews.

- Game design: [`docs/GAME_DESIGN.md`](docs/GAME_DESIGN.md)
- Architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Plan and tickets: [`docs/PLAN.md`](docs/PLAN.md), [`spec/tickets/`](spec/tickets)
- Rules for coding agents: [`AGENTS.md`](AGENTS.md)

## Run it

```bash
npm ci
npm run dev        # open the printed URL on PC or phone (same network)
npm run gate       # lint, type check, tests and scope check
npm run build      # production build in dist/
```

## How a ticket flows

1. `node scripts/prepare-ticket.mjs TNN` copies the ticket's visible tests into `tests/TNN/` on a `qwen/TNN-...` branch.
2. Qwen implements the ticket and runs `npm run gate`.
3. A pull request runs CI: lint, types, tests, build, a scope check (only allowed files changed, tests untouched) and hidden acceptance tests.
4. Opus reviews. Low-risk tickets are merged by Opus; `needs-owner` tickets wait for the owner to try the preview.

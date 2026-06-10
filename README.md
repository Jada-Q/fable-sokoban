# fable-sokoban

> Watch Claude Fable 5 play Sokoban from raw screenshots — a tiny agent-eval lab.

An experiment in three of Fable 5's signature capabilities: **vision** (plays from
pixels only, no game state), **agentic loops** (screenshot → decide → act), and
**file-based memory** (writes strategy notes between episodes, reads them next run).

## Layout

- `game/` — self-contained Sokoban (5 levels, BFS-verified solvable: 1/2/3/6/17 moves)
- `harness/run.mjs` — the agent loop (puppeteer-core + `claude -p`, uses Max subscription)
- `harness/solver.js` — BFS solver, verifies every level is solvable
- `memory/strategy.md` — the agent's own cross-episode notes
- `runs/` — per-run screenshots + decision logs (gitignored)

## Run

```bash
npm install
node harness/solver.js              # sanity: all levels solvable
node harness/run.mjs --level 1      # one level, no memory
node harness/run.mjs --all          # all 5 levels
node harness/run.mjs --all --memory # with cross-episode strategy notes
```

The experiment: run `--all` (baseline), then `--all --memory` twice — compare
clear rate and steps once strategy notes exist. Requires Claude Code CLI logged
in (Max plan) and system Google Chrome.

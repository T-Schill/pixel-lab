# Making and running a game

**Area:** lab\
**ID prefix:** NEWGAME\
**Governs:** `scripts/new-game.mjs`, `scripts/dev.mjs`, `templates/new-game/`\
**Governing ADRs:** harness/decisions/0001-phaser-4-typescript-vite.md, harness/decisions/0002-pnpm-monorepo-grown-on-demand.md\
**Last verified:** 2026-12-21 @ 471d6ed

## Purpose

How a new game comes to exist and how one is started: `pnpm new-game <name>` copies the starter game into `games/`, and `pnpm dev <name>` runs a game from the repo root.

## Behavior

- **NEWGAME-001** WHEN a person runs `pnpm new-game <name>` with a valid name that no folder in `games/` or `examples/` uses, the lab SHALL create `games/<name>/` as a copy of `templates/new-game/` with the game's name filled in.
- **NEWGAME-002** WHEN `pnpm new-game <name>` creates a game, the lab SHALL update `pnpm-lock.yaml` so that `pnpm install --frozen-lockfile` succeeds with the new game present.
- **NEWGAME-003** WHEN a game has just been created by `pnpm new-game`, `pnpm typecheck`, `pnpm test` and `pnpm build` SHALL pass for it with no edit.
- **NEWGAME-004** IF the name is missing, breaks the naming rule, or is already used in `games/` or `examples/`, THEN the lab SHALL create nothing, change no file, print the reason with an example of a valid name, and exit with a failure code.
- **NEWGAME-005** WHEN creation succeeds, the lab SHALL print how to run the game and the two paths to commit together.
- **NEWGAME-006** WHEN a person runs `pnpm dev <name>` at the repo root for an existing game, the lab SHALL start that game's dev server.
- **NEWGAME-007** IF `pnpm dev` is run at the repo root with no name or an unknown name, THEN the lab SHALL list the games in `games/` and `examples/` and start nothing.

## Invariants

- **NEWGAME-INV-1** The lab SHALL NOT change an existing game when `templates/new-game/` changes.

## Key entities

- **Game** — a folder directly inside `games/` or `examples/` that holds a `package.json`. Its folder name is its name, and no two games share one, across both folders.

## Verified-by table

| ID | Sensor | Notes |
|----|--------|-------|
| NEWGAME-001 | `scripts/new-game.test.mjs` | "a copy of the template has its name and title filled in and no placeholder left" and "making a game copies the template, installs once and prints the next steps". |
| NEWGAME-002 | `.github/workflows/ci.yml` | The "Probe game" step makes a game and then installs with the frozen lockfile, on every pull request. |
| NEWGAME-003 | `.github/workflows/ci.yml` | The typecheck, test and build steps run with the unedited probe game present. |
| NEWGAME-004 | `scripts/new-game.test.mjs` | "a refused name creates nothing, installs nothing and shows a good name" and "a name already in use is refused, in games/ and in examples/". |
| NEWGAME-005 | `scripts/new-game.test.mjs` | "making a game copies the template, installs once and prints the next steps". |
| NEWGAME-006 | `scripts/dev.test.mjs` | "with the name of a game it starts that game, in the game's own folder". The test checks the command that would run, not a live server. |
| NEWGAME-007 | `scripts/dev.test.mjs` | "with no name it lists the games, shows the command and starts nothing" and "with an unknown name it says so, lists the games and starts nothing". |
| NEWGAME-INV-1 | `judgment` | No script reads the template after a game is made, so nothing carries a template change into a game. Re-read this if a tool that updates games is ever added. |

# Investigation: Repository shape and collaboration flow

**Date:** 2026-12-18
**Status:** Draft
**Author(s):** Claude (for Tim)
**Parent dossier:** `plans/draft/game-lab-foundation/dossier.md`
**Feeds Initiative:** game-lab-foundation (TBD)

## Problem Statement & Constraints

How the lab's code is laid out, and how Tim and the learner work on it together from two computers. There are two linked questions: the **layout** (where games, shared code and plans live) and the **flow** (how her work reaches the shared copy, given she's under 13 and GitHub requires users to be 13+).

### Constraints
- GitHub ToS: "A User must be at least 13 years of age" (sections A.11 and B.3). The learner can't have her own github.com account yet.
- Tim wants the plans in a repo quickly so they can work from different computers.
- What she touches day to day must stay simple: one folder, one command to run her game.
- The layout should teach real engineering (branches, review, CI) without burying her in config.
- Modular and swappable, per the lab vision.

### Out of Scope
- Backend services. Package publishing to npm.

## Options Considered

### Option A: pnpm workspace monorepo, grown on demand
**Description:** One private repo, `game-lab`:
```
game-lab/
  plans/                # Formwork dossiers, initiatives (Tim)
  docs/decisions/       # ADRs
  games/<game-name>/    # one Vite+Phaser app per game (the learner's space)
  packages/kit/         # shared helpers; created when game #2 needs something from game #1
  templates/new-game/   # copied by `pnpm new-game <name>`
  playground/           # scratch scenes for experiments and lessons
  quests/               # challenge cards (see learning-path research)
  .github/workflows/    # CI: typecheck, test, build, deploy
```
Start with **one game and no kit**. Extract `packages/kit` only when the second game duplicates code. That extraction is itself a great lesson for her.
**Pros:** One clone, one CI, one place for plans. Shared code without publishing. Mirrors how real studios and teams organize. Each game stays an independent app, so it's swappable.
**Cons:** Workspace config is something Tim must own and hide. pnpm is one more tool to learn.
**Risks:** Over-building the kit before it's needed. Mitigated by the rule of three ("extract on the second copy, generalize on the third").
**Cost / Effort:** Low for Tim. Nearly invisible to her (`cd games/x && pnpm dev`).

### Option B: One repo per game
**Pros:** The simplest mental model per game.
**Cons:** Shared code means copy-paste or publishing packages. Plans and CI get duplicated. Multi-computer sync multiplies.
**Cost / Effort:** Low at first, growing with every game.

### Option C: One app with every game as a scene
**Pros:** A single build and a "game launcher" menu for free.
**Cons:** Games aren't independent. One broken game breaks all of them. Can't ship a single game to itch.io cleanly. Teaches poor boundaries.

## Collaboration flow (sub-choice, her account)

| Flow | How it works | Fit |
|---|---|---|
| **F1. Local git on her laptop, Tim syncs** | She commits locally with her name as author. Tim pulls her branch over the home network (or from a USB or shared folder remote) and pushes it to GitHub. | Simple, ToS-clean. Sync is manual. |
| **F2. Self-hosted Forgejo or Gitea at home** | Tim runs a small Forgejo instance (Docker on a home server or NAS, or a tiny VM). She gets her own account, branches and pull requests, reviewed by Tim. It mirrors to a private GitHub repo for CI and hosting. | The real PR workflow from day one, under family control. Uses Tim's infra skills. Adds one service to keep running. |
| **F3. Her own GitHub account at 13** | Move her to GitHub proper when she turns 13. Tim invites her to the repo, with branch protection on `main` and Tim as required reviewer (CODEOWNERS). | The end state either way. |
| ~~F4. Her laptop pushing as Tim~~ | Sharing Tim's credentials or token. | Ruled out: it puts a minor on an adult account, and she loses authorship. |

## Comparison Matrix

| Axis | A: monorepo | B: repo per game | C: single app |
|---|---|---|---|
| Simplicity for her day to day | **High** (one folder) | High | Medium |
| Code reuse | **High** | Low | High |
| Plans and CI in one place | **Yes** | No | Yes |
| Games independently shippable | **Yes** | Yes | No |
| Teaches real-world structure | **High** | Medium | Low |
| Tim's setup cost | Low | Low, then growing | Low |

## What Was Ruled Out & Why
- **Turborepo or Nx up front:** Build orchestration earns its keep at much larger scale. pnpm workspaces suffice. Revisit if CI gets slow.
- **Sharing Tim's GitHub identity (F4):** See the table above.

## Readers of what this changes
none — no signal changed (greenfield).

## Recommendation
**Chosen Option:** A (pnpm monorepo, grown on demand), with flow **F2 (home Forgejo mirrored to GitHub)** if Tim is happy to run a small service. Otherwise use **F1** until she's 13, then **F3**.

**Reasoning:** One repo keeps plans, games and CI together and teaches real structure, while her daily surface stays a single folder. F2 gives her genuine pull requests and code review now, which is the core engineering habit the lab exists to teach, without any age-rule problems.

**Trade-offs Accepted:** Tim owns the workspace config and, under F2, a home service.

## ADR Section

### ADR-002: The game lab is a pnpm monorepo, grown on demand
**Date:** 2026-12-18
**Status:** Proposed
**Deciders:** Tim

#### Context
Tim and the learner (under 13) will build several small browser games together from two computers, using Formwork plans. GitHub requires users to be at least 13, so the learner can't have a github.com account yet. Options were a monorepo, a repo per game, or one app containing all games.

#### Decision
Use one private `game-lab` repository as a pnpm workspace. Each game is an independent Vite + Phaser app under `games/`. Shared code moves into `packages/kit` only once a second game needs it. Plans live in `plans/`, decisions in `docs/decisions/`. Until the learner is 13 her work reaches the repo through a family-controlled path (home Forgejo mirror, or Tim syncing her local branches), never through Tim's credentials.

#### Consequences
##### Positive
- A single clone and CI. Plans sit next to code. Games stay independently shippable.
- Extracting shared code becomes a planned lesson, not premature architecture.
##### Negative
- Tim maintains workspace config (and possibly a Forgejo instance).
##### Neutral
- Moving to GitHub-native PRs at 13 changes only the remote, not the layout.

#### Alternatives Considered
Repo per game (duplication), single app with scenes (coupled, can't ship one game), Turborepo or Nx (premature).

#### Review Trigger
The learner turns 13. Or CI time exceeds about 5 minutes. Or more than ~5 games exist.

#### References
- GitHub Terms of Service, age requirement: https://docs.github.com/en/site-policy/github-terms/github-terms-of-service

## Next Step
**Next action:** Tim picks F1 or F2. Planning creates the repo skeleton.

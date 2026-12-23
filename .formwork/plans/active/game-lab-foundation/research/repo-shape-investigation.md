# Investigation: Repository shape and collaboration flow

**Date:** 2026-12-18
**Status:** Approved
**Author(s):** Claude (for Tim)
**Parent dossier:** `.formwork/plans/active/game-lab-foundation/dossier.md`
**Feeds Initiative:** LAB (`../initiative.md`)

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
**Description:** One repo, `pixel-lab` (first drafted as a private `game-lab`):
```
pixel-lab/
  .formwork/plans/      # Formwork dossiers, initiatives (Tim)
  harness/decisions/    # ADRs
  games/<game-name>/    # one Vite+Phaser app per game (the learner's space)
  packages/kit/         # shared helpers; created when game #2 needs something from game #1
  templates/new-game/   # copied by `pnpm new-game <name>`
  playground/           # scratch scenes for experiments and lessons
  quests/               # challenge cards (see learning-path research)
  .github/workflows/    # CI: typecheck, test, build, deploy
```
> **Superseded by plan:** `playground/` is not built; the parent's games live in `examples/` — [milestone-1.md](../milestone-1.md)
> § Milestone Constraints › Supersedes research, item 1.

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
| **F5. Deploy key and branch PRs** (added 2026-12-19) | Her laptop holds an SSH deploy key that can write to this one repo and nothing else. She commits under a handle with no GitHub account and pushes branches. Tim opens and merges the pull requests, since a deploy key can push but can't open a PR. | Real branches, PRs and CI from day one with no extra service. The key is repo-scoped and Tim can revoke it at any time. It is not F4: no account credentials are shared and her authorship is kept. Her laptop does push to github.com, see the trade-offs below. |

## Repo home and visibility (added 2026-12-19)

The repo is **public** at `T-Schill/pixel-lab`, on Tim's personal GitHub account, on GitHub Free.

It started private. On a private repo both rulesets and GitHub Pages need a paid plan: creating a ruleset returned `403 Upgrade to GitHub Pro or make this repository public to enable this feature` (tried 2026-12-19). Tim chose public over paying for Pro on a hobby repo. What follows from that:

- **`main` is protected by a ruleset** (`protect-main`): no deletion, no force-push, changes land by pull request once the `check` CI job passes. Required approvals are 0, because Tim can't approve his own PR. The repo admin role can bypass in an emergency. A deploy key is not a bypass actor, so her laptop can't write to `main`.
- **GitHub Pages is available** for previews.
- **Nothing personal goes in the repo.** The plans refer to "the learner" with no name or exact age, and her commits use a handle. Anything pushed is public for good, including her art.
- **Strangers can open issues and pull requests.** Tim can limit interactions or turn issues off if that becomes a nuisance.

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
**Chosen Option:** A (pnpm monorepo, grown on demand), with flow **F5 (deploy key and branch PRs)** until she's 13, then **F3**. Tim decided this on 2026-12-19. The original recommendation was F2, or F1 if Tim didn't want to run a service.

**Reasoning:** One repo keeps plans, games and CI together and teaches real structure, while her daily surface stays a single folder. F5 gives her genuine branches, pull requests and CI now, which is the core engineering habit the lab exists to teach, without a home Forgejo to keep running (F2) or manual syncing (F1). With the repo public, GitHub enforces the rule that nothing reaches `main` except through a PR.

**Trade-offs Accepted:**
- Tim owns the workspace config and the deploy key.
- The repo is public, so it carries no personal details and everything she pushes is visible to anyone.
- She has no github.com account, but her laptop pushes to GitHub through the key. Whether that sits inside GitHub's 13+ rule is a judgement call. F1 stays the fallback if Tim wants no ambiguity.

## ADR Section

### ADR-002: The game lab is a pnpm monorepo, grown on demand
**Date:** 2026-12-18
**Status:** Accepted (Tim, 2026-12-19)
**Deciders:** Tim

#### Context
Tim and the learner (under 13) will build several small browser games together from two computers, using Formwork plans. GitHub requires users to be at least 13, so the learner can't have a github.com account yet. Options were a monorepo, a repo per game, or one app containing all games.

#### Decision
Use one public `pixel-lab` repository (`T-Schill/pixel-lab`) as a pnpm workspace. Each game is an independent Vite + Phaser app under `games/`. Shared code moves into `packages/kit` only once a second game needs it. Plans live in `.formwork/plans/`, decisions in `harness/decisions/` (the Formwork defaults). Until the learner is 13 her work reaches the repo through a repo-scoped deploy key on her laptop: she pushes branches, and Tim opens and merges the pull requests. It never goes through Tim's account credentials. A ruleset on `main` requires a pull request and passing CI. Because the repo is public, nothing personal is committed.

> **Superseded by plan:** the extracted record adds `examples/` for the parent's games, and carries the relaxed rule on personal details (her first name on her own work is fine; her school, the home address, contact details and photos stay out) — [milestone-1.md](../milestone-1.md)
> § Milestone Constraints › Supersedes research, items 1 and 6.

#### Consequences
##### Positive
- A single clone and CI. Plans sit next to code. Games stay independently shippable.
- Extracting shared code becomes a planned lesson, not premature architecture.
##### Negative
- Tim maintains workspace config and the deploy key.
- Tim opens every PR for her until she has her own account.
- Everything pushed is public, including her art. Names, ages and photos stay out.
##### Neutral
- Moving to her own GitHub account at 13 swaps the deploy key for a collaborator invite. The layout and the branch-and-PR habit stay the same.

#### Alternatives Considered
Repo per game (duplication), single app with scenes (coupled, can't ship one game), Turborepo or Nx (premature). For the flow: a home Forgejo mirror (one more service to run) and Tim syncing her local branches (manual, kept as the fallback). For the repo home: staying private on GitHub Free (no rulesets or Pages) and paying for GitHub Pro (not worth it for a hobby repo).

#### Review Trigger
The learner turns 13. Or CI time exceeds about 5 minutes. Or more than ~5 games exist. Or the family wants the repo private again, which would drop the ruleset and Pages unless the account moves to a paid plan.

#### References
- GitHub Terms of Service, age requirement: https://docs.github.com/en/site-policy/github-terms/github-terms-of-service

## Next Step
**Next action:** None for the flow: Tim picked F5. The repo exists at `T-Schill/pixel-lab` with the starter scaffold, green CI and the `main` ruleset. Planning covers the rest of the skeleton, including the deploy key and toolchain on her laptop.

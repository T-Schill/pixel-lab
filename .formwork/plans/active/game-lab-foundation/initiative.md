# Initiative LAB: Game lab foundation

**Status:** Planning
**Research Dossier:** `dossier.md` (graduated into this Initiative folder with its sub-artifacts under `research/`)
**Active Milestone:** None yet. LAB.1 is planned next.

---

## Overview

pixel-lab is a family game lab: a parent (Tim) and a learner under 13 build browser games together with Phaser 4, TypeScript and Vite. The learner writes her own game code and draws her own art. The parent builds everything around that: the tooling, the checks, the lesson material, and the path from her tablet drawings to a released game.

Today the repo holds a starter scaffold and nothing else. There is one game (`games/hello-world/`), one CI job (`.github/workflows/ci.yml:9`), and a ruleset on `main`. There is no way to start a second game without copying a folder by hand, no preview site, no lesson material, no art pipeline, and no release path. There are no written rules telling an AI assistant what it must never do in this repo, which matters because the central rule of the lab is that the learner's code is hers.

This Initiative builds the parent's side of the lab, far enough that the learner can go from her first text-code session to a game released on itch.io. It does not write her games. Her progress through the learning modules is tracked by quest cards, at her pace, and is never a gate on a Phase or a Milestone here.

Without this work each new game and each lesson is improvised, the habits the lab exists to teach (branches, review, tests, shipping) have nothing to run on, and AI help risks sliding from "helps the parent prepare" into "writes the child's code".

## Grounding

| Question | Answer | Firmness | Source | Last confirmed |
|---|---|---|---|---|
| The learner's starting point | Lots of Scratch and CodeMonkey. Solid concepts, little text coding | decided | Tim | 2026-12-18 |
| Her computer | Her own light laptop with her own login, running VS Code | decided | Tim | 2026-12-18 |
| Supervision | Tim supervises most sessions | decided | Tim | 2026-12-18 |
| Time budget | 1–2 sessions a week together plus some solo time | preference | Default, unanswered | 2026-12-18 |
| Repo home | Public `T-Schill/pixel-lab` on Tim's personal GitHub account, GitHub Free. Nothing personal goes in it | decided | Tim | 2026-12-19 |
| Collaboration flow until 13 | A repo-scoped deploy key on her laptop. She pushes branches; Tim opens and merges the pull requests. The ruleset on `main` requires a pull request and a passing `check` job, with zero required approvals | decided | Tim | 2026-12-19 |
| Engine, repo shape, AI role | The three decisions in `research/` are accepted: Phaser 4 + TypeScript + Vite (ADR-001), a pnpm monorepo grown on demand (ADR-002), Claude is the parent's teaching assistant and the learner's loop is AI-free (ADR-003) | decided | Tim | 2026-12-19 |
| What the plans cover | The parent's side only: tooling, CI, the game template, the art pipeline, quest cards, the Claude setup. Her progress is tracked by quest cards, not Phases | decided | Tim | 2026-12-19 |
| Done when | Everything she needs to ship game one is in place, and the release path is proved end to end with a test game. Her real release is her milestone and does not gate this plan. Modules 8–11 are a backlog outside this Initiative | decided | Tim | 2026-12-19 |
| Steps on her laptop | Tim does them by hand as manual checks. Claude never runs there, and no Phase waits on Claude verifying them | decided | Tim | 2026-12-19 |
| Who commits the parent-side work | Claude's commits, pushes and pull requests in this repo use the `formwork-bot` account (write access). Tim merges | decided | Tim | 2026-12-19 |
| Quest decks | Each Milestone delivers a starter deck per module. Tim revises and adds cards between sessions with the quest commands, outside any plan | decided | Tim (approved the breakdown) | 2026-12-19 |
| Preview hosting | GitHub Pages. Cloudflare Pages is the equivalent alternative | preference | Default, unanswered | 2026-12-19 |
| How a change is proved | `pnpm typecheck`, `pnpm test`, `pnpm build` at the root (`package.json` scripts; the same three run in `.github/workflows/ci.yml:19-21`). On Tim's PC pnpm is reached through corepack (`corepack pnpm -r …`) until `corepack enable` is run | decided | Repo files; observed 2026-12-19 | 2026-12-19 |
| Art style for game one (pixel art or painterly) | Not chosen. It is the learner's call. Sets `pixelArt` and frame sizes | open | Dossier | 2026-12-19 |
| Animation tool | FlipaClip premium (PNG export) or Krita. Not chosen | open | Dossier | 2026-12-19 |
| Where the Santa sleigh game lives | Unknown. It is the module 0 material | open | Dossier | 2026-12-19 |
| itch.io page visibility | Public or family-only at first. Not chosen | open | Dossier | 2026-12-19 |

The dossier's question about EU or UK residency is dropped: it only mattered to an option that was not chosen (ADR-003, alternatives).

**Research list:** none outstanding. The facts above were read from the repo on 2026-12-19.

## Goals

- **Primary:** Build the parent's side of the lab so the learner can go from her first session to a game released on itch.io: a game template, a preview site, quest cards, an art pipeline and a release path.
- **Secondary:** Give Claude written rules for this repo, so AI help stays on the parent's side and the learner's code stays hers (ADR-003).
- **Secondary:** Start the living harness: the three decisions as records, and a spec for each lab capability once it exists.
- **Secondary:** Make starting a new game one command, with CI, preview and release picking it up without hand wiring.
- **Out of scope:** The learner's game code and art. No Phase owns a file under a game she is building, other than the template she starts from.
- **Out of scope:** Learning modules 8–11 (debugging, second game and shared kit, planning her own game, stretch topics). They stay a backlog her interests reorder.
- **Out of scope:** `packages/kit`. It is extracted when a second game repeats code from the first (ADR-002).
- **Out of scope:** Any backend, accounts, leaderboards or monetization.
- **Out of scope:** An AI assistant in the learner's loop. Revisited at 13 (ADR-003).

## Architecture Impact

```
Before:
  games/hello-world/              one starter game
  .github/workflows/ci.yml        typecheck, test, build on every pull request
  .formwork/                      Formwork config and plans
  README.md

After:
  games/<name>/                   one independent app per game; hers once created
  templates/new-game/             what `pnpm new-game <name>` copies             (LAB.1)
  quests/                         quest cards, grouped by module                 (LAB.1 format, LAB.2–3 decks)
  art/raw/<character>/<anim>/     her exported frames                            (LAB.2)
  scripts/                        new-game and art pipeline scripts              (LAB.1, LAB.2)
  harness/decisions/              ADR-001 to ADR-003 as records                  (LAB.1)
  harness/specs/                  one spec per lab capability                    (each Milestone)
  harness/guides/                 quest-card and art conventions                 (LAB.1, LAB.2)
  AGENTS.md, CLAUDE.md, .claude/  teaching rules and the parent's commands       (LAB.1)
  .github/workflows/              ci.yml, plus preview (LAB.1) and release (LAB.3)
```

Every game stays an independent Vite app, as `pnpm-workspace.yaml:3-4` already sets up. A game is created by copying the template, so a game made early does not change when the template later grows. That is deliberate: her game folder stays hers.

## Dependencies

### Initiative-Level Dependencies

- [x] The repo exists, is public, and `main` is protected by the `protect-main` ruleset
- [x] CI is green on `main` (`check` job)
- [x] Formwork is configured (`.formwork/config.json`)
- [x] The three decisions are accepted by Tim (2026-12-19)
- [x] `formwork-bot` has write access to the repo

### Milestone-Specific Dependencies

- **Milestone LAB.1:** GitHub Pages turned on for the repo (an admin setting, so Tim's account). The learner's laptop available to Tim for the manual checks.
- **Milestone LAB.2:** LAB.1 complete. Answers to three open questions: art style (hers to choose), animation tool, and where the Santa game lives. Tim confirms the Santa game holds nothing personal before it enters a public repo.
- **Milestone LAB.3:** LAB.2 complete. An itch.io account under Tim's name and a butler API key stored as a repo secret, both set up by Tim. An answer on page visibility.

## Branching Strategy

- [x] **Simple:** each `milestone/lab-{N}` branches from `main` and merges to `main`
      independently (Milestones are independently deployable).
- [ ] **Complex:** `initiative/{slug}` branches from `main`; each
      `milestone/{id}` branches from `initiative/{slug}` and merges back to it;
      `initiative/{slug}` merges to `main` once all Milestones are complete
      (Milestones are not independently deployable).

Each Milestone leaves `main` working, so no long-lived Initiative branch is needed. Phase pull requests stack under the Milestone branch, and CI runs on all of them because the workflow triggers on every pull request (`.github/workflows/ci.yml:6`). The ruleset applies to `main` only, so it gates the integration pull request of each Milestone.

## Milestone Breakdown

### Milestone LAB.1: Lab skeleton

**Goal:** The lab is ready for the learner to start, and ready for Claude to help Tim prepare lessons.

**Key Deliverables:**
- `templates/new-game/` and `pnpm new-game <name>`, which creates `games/<name>/` with a dev server that runs.
- A GitHub Pages preview: every merge to `main` publishes each game.
- The harness started: ADR-001, ADR-002 and ADR-003 extracted into `harness/decisions/`, first specs for new-game, the CI checks and the preview, and an `AGENTS.md` holding the teaching rules and how to verify a change.
- Tim's Claude setup: the Phaser agent skills and four commands (quest draft, hint tiers, branch review prep, explain for kids).
- `quests/` with the card format (three hint tiers) and one real card, so she has a first quest when this Milestone closes.
- Manual checks Tim ticks off: her laptop toolchain, the deploy key, a rejected push to `main`, and one branch-to-pull-request round trip.

**Why This Order:** Everything later runs on it, and none of the open questions block it.

**Estimated Scope:** 4–5 Phases

---

### Milestone LAB.2: First steps (modules 0–2)

**Goal:** The learner has the materials to read and change real code, use the toolbelt, and move a character she drew.

**Key Deliverables:**
- The Santa game brought in as module 0 material, with its predict-then-modify cards.
- Starter quest decks for module 1 (toolbelt) and module 2 (first scene), plus the first debugging checklist.
- The core of `pnpm art`: PNG frames in, a Phaser atlas out, proved with placeholder frames for one character and one walk cycle.
- The naming and frame-size convention she draws to, written as a guide.
- The template updated to load an atlas the way the pipeline writes it.

**Why This Order:** Its plan cannot be written today. It needs the art style, the animation tool and the Santa game's location, and it should reflect how setup on her laptop went in LAB.1.

**Estimated Scope:** 3–4 Phases

---

### Milestone LAB.3: First shipped game (modules 3–7)

**Goal:** The learner has the materials and tooling to finish game one and release it.

**Key Deliverables:**
- Starter quest decks for modules 3–7.
- Worked examples for game rules in plain TypeScript with tests, and for typed JSON data.
- The art pipeline grown to a whole game: several characters and animations, tiles, and checks on naming and frame size.
- Release: a tag builds one game and pushes it to itch.io under Tim's account, proved end to end with a test game on a draft page.
- A changelog convention for released games.

**Why This Order:** The research says not to plan modules 5 and later in detail until she has lived the early ones (`research/learning-path-research.md`, Handoff Note). It is also the only Milestone that touches an outside service.

**Estimated Scope:** 5–6 Phases

---

## Spec Documents Affected

No spec exists yet, so every row is a create. The capability names and ID prefixes are the Milestone planner's to fix. The dossier's `LAB-new-*` lines (`dossier.md`, Candidate behavior) are candidates to adopt, not IDs.

| Spec | Action | Milestone |
|---|---|---|
| `harness/decisions/0001-phaser-4-typescript-vite.md` | Create (extracted from `research/engine-choice-investigation.md`, ADR-001) | LAB.1 |
| `harness/decisions/0002-pnpm-monorepo-grown-on-demand.md` | Create (extracted from `research/repo-shape-investigation.md`, ADR-002) | LAB.1 |
| `harness/decisions/0003-ai-is-the-parents-teaching-assistant.md` | Create (extracted from `research/ai-tutor-setup-investigation.md`, ADR-003) | LAB.1 |
| `harness/specs/lab/new-game.md` | Create | LAB.1 |
| `harness/specs/lab/checks.md` (the CI job) | Create | LAB.1 |
| `harness/specs/lab/preview.md` | Create | LAB.1 |
| `harness/guides/quest-cards.md` | Create | LAB.1 |
| `AGENTS.md` (teaching rules, how to verify) | Create | LAB.1 |
| `harness/specs/lab/art-pipeline.md` | Create | LAB.2 |
| `harness/guides/art-conventions.md` | Create | LAB.2 |
| `harness/specs/lab/art-pipeline.md` | Update | LAB.3 |
| `harness/specs/lab/release.md` | Create | LAB.3 |

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Agent drift during implementation — Milestone documents or Phase scope drift away from the Initiative's stated goals | Medium | Medium | `formwork-plan-milestone` human approval gate before each Milestone document is written; per-Phase scope guard in `formwork-implement-next-phase`; surface conflicts to the user instead of amending silently. |
| An agent writes or completes the learner's code, so it is no longer hers | Medium | High | No Phase owns files inside a game she is building. `AGENTS.md` (LAB.1) states the rule: never complete a quest's TODO, hints are words and never code. Tim reviews every pull request. |
| Personal details reach the public repo (her name, exact age, a photo) | Medium | High | Plans and commits say "the learner". A local check on Tim's PC reads the pattern from an untracked file and runs before every push, since a check stored in the repo would have to contain the name. Her commits use a handle. |
| Her art becomes public for good once pushed | High | Medium | Stated in the art conventions guide (LAB.2). Tim confirms with her before the first art push. Pipeline proofs use placeholder frames. |
| Tooling is built too far ahead of her and has to be rewritten | Medium | Low | Milestone documents are written one at a time, each after the previous one closes. Quest decks are starter decks that Tim revises between sessions. |
| The Phaser 4 atlas format differs from what the packer writes | Low | Medium | LAB.2 proves the first atlas in a running game before anything else builds on it (`research/phaser-starter-research.md`, Approximate / Uncertain Areas). |
| The deploy-key flow is later judged to sit outside GitHub's 13+ rule | Low | Medium | Fallback already chosen: she commits locally and Tim syncs her branches (flow F1 in `research/repo-shape-investigation.md`). Nothing in the tooling depends on which flow is used. |
| A fast-moving toolchain breaks the template (TypeScript 7, Vite 8, Phaser minor releases) | Medium | Low | Phaser is pinned exactly (`games/hello-world/package.json:13`). The lockfile is committed and CI installs with `--frozen-lockfile` (`.github/workflows/ci.yml:18`). |
| Tim becomes the bottleneck between sessions | Medium | Medium | Three-tier hint cards and the debugging checklist let her get unstuck alone. Accepted trade-off of ADR-003. |

---

## Definition of Done

### Methodology-Required

- [ ] All Milestones complete and merged according to the declared branching strategy
- [ ] Every spec listed in "Spec Documents Affected" is updated and merged
- [ ] Every ADR derived from the feeding Investigations is extracted into `harness/decisions/`
- [ ] Initiative folder moved atomically from `.formwork/plans/active/game-lab-foundation/` to `.formwork/plans/completed/game-lab-foundation/`
- [ ] Milestone Document Index reflects every Milestone as Complete with a link to its archived Milestone document

### Initiative-Specific

- [ ] `pnpm new-game <name>` creates a game that runs, passes CI, appears on the preview site and can be released, with no hand wiring
- [ ] The release path is proved end to end with a test game: a tag produces a playable build on a draft itch.io page
- [ ] `pnpm art` turns a folder of PNG frames into an atlas that a game loads and animates
- [ ] Starter quest decks exist for modules 0–7, each card with a goal, a "done when" list and three hint tiers
- [ ] `AGENTS.md` states the teaching rules, and no file inside a game the learner is building was written by an agent
- [ ] Tim has ticked the manual checks on her laptop: toolchain, deploy key, a rejected push to `main`, a branch-to-pull-request round trip
- [ ] The repo contains no personal details about the learner

The learner releasing her own game is the point of all this, and it is not on this list on purpose. It happens at her pace.

---

## Milestone Document Index

| Milestone | Document | Status |
|---|---|---|
| LAB.1 | *(generated when this Initiative is approved)* | Pending |
| LAB.2 | *(generated when Milestone LAB.1 is complete)* | Pending |
| LAB.3 | *(generated when Milestone LAB.2 is complete)* | Pending |

---

## Notes for Future Sessions

- **Open questions and who asks them.** Art style, animation tool and the Santa game's location are asked when LAB.2 is planned. itch.io page visibility is asked when LAB.3 is planned. None is assumed anywhere in this document.
- **Milestone 3 could split.** Modules 3–5 (decks and examples) and modules 6–7 (full art pipeline and release) are separable. They were kept as one to avoid a fourth plan document, verify script and integration pull request. If LAB.3 planning shows the release work should wait for her, split it then as an explicit amendment.
- **The template is a copy.** Games created before a template change do not receive it. Do not add a sync mechanism without asking.
- **Tim's PC.** `corepack enable` has not been run there, so a bare `pnpm` is not on the path. Use `corepack pnpm …` or run the enable step first.
- **Who does what.** Claude commits and opens pull requests as `formwork-bot`. Admin actions (Pages, secrets, rulesets, collaborators) need Tim's own account.

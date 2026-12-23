# Initiative LAB: Game lab foundation

**Status:** In progress. LAB.1 (2026-12-21) and LAB.2 (2026-12-23) are complete.
**Research Dossier:** `dossier.md` (graduated into this Initiative folder with its sub-artifacts under `research/`)
**Active Milestone:** none. LAB.1 ([`milestone-1.md`](./milestone-1.md)) closed on 2026-12-21. LAB.2 ([`milestone-2.md`](./milestone-2.md)) closed on 2026-12-23. LAB.3 is planned when Tim says the learner is far enough along.

---

## Overview

pixel-lab is a family game lab: a parent (Tim) and a learner under 13 build browser games together with Phaser 4, TypeScript and Vite. The learner writes her own game code and draws her own art. The parent builds everything around that: the tooling, the checks, the lesson material, and the path from her tablet drawings to a released game.

Today the repo holds a starter scaffold and nothing else. There is one game (`games/hello-world/`), one CI job (`.github/workflows/ci.yml:9`), and a ruleset on `main`. There is no way to start a second game without copying a folder by hand, no preview site, no lesson material, no art pipeline, and no release path. There are no written rules telling an AI assistant what it must never do in this repo, which matters because the central rule of the lab is that the learner's code is hers.

This Initiative builds the parent's side of the lab, far enough that the learner can go from her first text-code session to a game released on itch.io. It does not write her games. Her progress through the learning modules is tracked by quest cards, at her pace.

How her pace and this plan meet: no Phase waits on her. Every Phase can be built and proved without her code or her art. What she has reached decides only when the next Milestone is planned, and that is Tim's call (see Dependencies).

Without this work each new game and each lesson is improvised, the habits the lab exists to teach (branches, review, tests, shipping) have nothing to run on, and AI help risks sliding from "helps the parent prepare" into "writes the child's code".

## Grounding

| Question | Answer | Firmness | Source | Last confirmed |
|---|---|---|---|---|
| The learner's starting point | Lots of Scratch and CodeMonkey. Solid concepts, little text coding | decided | Tim | 2026-12-18 |
| Her computer | Her own light laptop with her own login, running VS Code | decided | Tim | 2026-12-18 |
| Supervision | Tim supervises most sessions | decided | Tim | 2026-12-18 |
| Time budget | 1–2 sessions a week together plus some solo time | preference | Default, unanswered | 2026-12-18 |
| Repo home | Public `T-Schill/pixel-lab` on Tim's personal GitHub account, GitHub Free | decided | Tim | 2026-12-19 |
| What stays out of the repo | The learner's first name on her own work is acceptable. Her school, home address and similar identifying details stay out. She picks a handle for her commits. Tim teaches this as a habit; there is no automated guard, so it stays light for her | decided | Tim | 2026-12-20 |
| Collaboration flow | The learner works from a starter GitHub account that is added to the repo as a collaborator. She pushes branches, and Tim merges the pull requests. The ruleset on `main` requires a pull request and a passing `check` job, with zero required approvals. (Amended 2026-12-22: this replaced a deploy key on her laptop, which took more setup than it was worth) | decided | Tim | 2026-12-22 |
| Engine, repo shape, AI role | The three decisions in `research/` are accepted: Phaser 4 + TypeScript + Vite (ADR-001), a pnpm monorepo grown on demand (ADR-002), Claude is the parent's tool and the learner writes her own code by default (ADR-003, amended 2026-12-21: a teaching default that nothing enforces; Tim may use Claude on her games when they work together in his session) | decided | Tim | 2026-12-19 |
| What the plans cover | The parent's side only: tooling, CI, the game template, the art pipeline, quest cards, the Claude setup. Her progress is tracked by quest cards, not Phases | decided | Tim | 2026-12-19 |
| Done when | Everything she needs to ship game one is in place, and the release path is proved end to end with a test game. Her real release is her milestone and does not gate this plan. Modules 8–11 are a backlog outside this Initiative | decided | Tim | 2026-12-19 |
| Steps on her laptop | Tim does them by hand as manual checks. Claude never runs there, and no Phase waits on Claude verifying them | decided | Tim | 2026-12-19 |
| Who commits the parent-side work | Claude's commits, pushes and pull requests in this repo use the `formwork-bot` account (write access). Tim merges | decided | Tim | 2026-12-19 |
| Quest decks | Each Milestone delivers a starter deck per module. Tim revises and adds cards between sessions with the quest commands, outside any plan | decided | Tim (approved the breakdown) | 2026-12-19 |
| When later Milestones are planned | Planning LAB.2 and LAB.3 each starts when Tim says she is far enough along, not the moment the previous Milestone closes | preference | Review default, not objected to | 2026-12-20 |
| Whose games are whose | `games/` is the learner's. `examples/` is the parent's: `hello-world`, the example game Deck the Roofs, and the test games that prove the pipeline and the release | preference | Review default, not objected to | 2026-12-20 |
| Kid-facing helper module | Deferred. ADR-001 names one; none is built until she hits real friction, because a helper written ahead of that is a guess | preference | Review default, not objected to | 2026-12-20 |
| Preview hosting | GitHub Pages, public at `https://t-schill.github.io/pixel-lab/`. Proved locally and by the CI build; no pull-request preview sites (see `milestone-1.md`, Grounding) | decided | Tim | 2026-12-20 |
| How a change is proved | `pnpm typecheck`, `pnpm test`, `pnpm build` at the root (`package.json` scripts; the same three run in `.github/workflows/ci.yml:19-21`). On Tim's PC pnpm is reached through corepack (`corepack pnpm -r …`) until `corepack enable` is run | decided | Repo files; observed 2026-12-19 | 2026-12-19 |
| Art style for game one (pixel art or painterly) | Not chosen. It is the learner's call. The pipeline takes it as a per-character setting, so it blocks nothing | open | Dossier | 2026-12-20 |
| Animation tool | She tries both FlipaClip premium and Krita. The drawing guide covers both, and `pnpm art` accepts either one's file names | decided | Tim | 2026-12-22 |
| How frames get from her tablet to her laptop | A cloud folder on both devices | decided | Tim | 2026-12-22 |
| Where her frames live in the repo | Inside the game they belong to, `<game>/art/<character>/<animation>/`, not in a top-level `art/` folder | decided | Tim (approved the LAB.2 breakdown) | 2026-12-22 |
| The Santa sleigh game | It is not ported. Its source stays outside this repo as reference, and the lab gets a new run-and-jump game in its spirit, called Deck the Roofs: one player, a grump who undoes decorations, built in two slices across LAB.2 and LAB.3. Its 14 sounds and its ornament and sleigh drawings are Tim's to publish, and its photos stay out (`research/example-game-adaptation-research.md`, `research/example-game-design.md`) | decided | Tim | 2026-12-22 |
| itch.io page visibility | Public or family-only at first. Not chosen | open | Dossier | 2026-12-19 |
| A co-creator (a friend) later | Not planned for. It would change accounts and repo access, so it gets its own plan if it comes up | open | `research/learning-path-research.md`, Open Questions | 2026-12-20 |

The dossier's question about EU or UK residency is dropped: it only mattered to an option that was not chosen (ADR-003, alternatives).

**Research list:** none outstanding. The facts above were read from the repo on 2026-12-19 and re-checked by a fresh-context review on 2026-12-20.

## Goals

- **Primary:** Build the parent's side of the lab so the learner can go from her first session to a game released on itch.io: a game template, a preview site, quest cards, an art pipeline and a release path.
- **Secondary:** Give Claude written rules for this repo, so AI help stays mainly on the parent's side and the learner's code stays hers by default (ADR-003, amended 2026-12-21: the rules are defaults and nothing enforces them).
- **Secondary:** Start the living harness: the three decisions as records, and a spec for each lab capability once it exists.
- **Secondary:** Make starting a new game one command plus one commit, with CI and the preview picking it up on their own.
- **Out of scope:** The learner's game code and art. No agent commit touches `games/`.
- **Out of scope:** Learning modules 8–11 (debugging, second game and shared kit, planning her own game, stretch topics). They stay a backlog her interests reorder.
- **Out of scope:** `packages/kit` and the kid-facing helper module. Shared code is extracted when a second game repeats code from the first (ADR-002). The helper waits for real friction.
- **Out of scope:** Any backend, accounts, leaderboards or monetization.
- **Out of scope:** An AI assistant of the learner's own. Revisited at 13 (ADR-003). Tim using Claude on her games in a shared session is his call and needs no plan.
- **Out of scope:** Automated scanning for names or personal details (Tim, 2026-12-20).

## Architecture Impact

```
Before:
  games/hello-world/              one starter game
  .github/workflows/ci.yml        typecheck, test, build on every pull request
  .formwork/                      Formwork config and plans
  README.md

After:
  games/<name>/                   the learner's games, one independent app each; no agent commit here
  examples/                       the parent's games: hello-world (moved), the example game Deck the Roofs,
                                  and the test games that prove the art pipeline and the release
  templates/new-game/             what `pnpm new-game <name>` copies             (LAB.1)
  quests/                         quest cards, grouped by module                 (LAB.1 format, LAB.2–3 decks)
  <game>/art/<character>/<anim>/  exported frames, inside each game (amended 2026-12-22, was art/raw/)   (LAB.2)
  scripts/                        new-game and art pipeline scripts              (LAB.1, LAB.2)
  harness/decisions/              ADR-001 to ADR-003 as records                  (LAB.1)
  harness/specs/                  one spec per lab capability                    (each Milestone)
  harness/guides/                 quest-card and art conventions                 (LAB.1, LAB.2)
  AGENTS.md                       teaching rules and how to verify; CLAUDE.md imports it   (LAB.1)
  .claude/                        the parent's four commands                     (LAB.1)
  .github/workflows/              ci.yml, plus preview (LAB.1) and release (LAB.3)
```

Every game stays an independent Vite app. Today the workspace covers `games/*` only (`pnpm-workspace.yaml:3-4`); LAB.1 widens it to `examples/*` and makes sure the template is checked too.

A game is created by copying the template, so a game made early does not change when the template later grows. That is deliberate: her game folder stays hers.

## Dependencies

### Initiative-Level Dependencies

- [x] The repo exists, is public, and `main` is protected by the `protect-main` ruleset
- [x] CI is green on `main` (`check` job)
- [x] Formwork is configured (`.formwork/config.json`)
- [x] The three decisions are accepted by Tim (2026-12-19)
- [x] `formwork-bot` has write access to the repo

### Milestone-Specific Dependencies

- **Milestone LAB.1:** GitHub Pages turned on for the repo (an admin setting, so Tim's account). The learner's laptop available to Tim for the manual checks.
- **Milestone LAB.2:** LAB.1 complete, and Tim says she is set up and ready for module 0. (Amended 2026-12-22: all of this is met. Tim says she is ready, and the three open questions are answered: the animation tool, how frames travel from tablet to laptop, and the Santa game, which is not ported. See Grounding.)
- **Milestone LAB.3:** LAB.2 complete, and Tim says she is far enough through modules 0–2 for modules 3–7 to be planned with what was learned. An itch.io account under Tim's name and a butler API key, both set up by Tim. An answer on page visibility.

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
- `templates/new-game/` and `pnpm new-game <name>`, which creates `games/<name>/` with a dev server that runs and updates the lockfile so CI accepts it. CI builds a game from the template on every run, so a broken template is caught before she uses it.
- `examples/` for the parent's games, with `hello-world` moved there, and a check in the `check` job that fails when an agent commit touches `games/`.
- A GitHub Pages preview: every merge to `main` publishes each game.
- The harness started: ADR-001, ADR-002 and ADR-003 extracted into `harness/decisions/`, first specs for new-game, the CI checks and the preview, and an `AGENTS.md` holding the teaching rules and how to verify a change.
- Tim's Claude setup: four commands in the repo (quest draft, hint tiers, branch review prep, explain for kids).
- `quests/` with the card format (three hint tiers), one real card so she has a first quest when this Milestone closes, and a format check in the `check` job.
- A manual checklist that Tim ticks, and that LAB.1 close-out waits for (see Notes for its items).

**Why This Order:** Everything later runs on it, and none of the open questions block it.

**Estimated Scope:** 5–6 Phases

---

### Milestone LAB.2: First steps (modules 0–2)

**Goal:** The learner has the materials to read and change real code, use the toolbelt, and move a character she drew.

**Key Deliverables:**
- The first slice of a new example game in the spirit of the Santa game, in `examples/`, as module 0 material, with its predict-then-modify cards. (Amended 2026-12-22: this replaced "the Santa game brought into `examples/`". The brief is `research/example-game-design.md`.)
- Starter quest decks for module 1 (toolbelt) and module 2 (first scene), plus the first debugging checklist.
- The core of `pnpm art`: PNG frames in, a Phaser atlas out, with frame size and pixel-art scaling set per character. Proved by an example game that loads and animates placeholder frames for one character and one walk cycle.
- The naming and frame-size convention she draws to, written as a guide, including that art is public once pushed and what stays out of the repo.
- Atlas loading as a worked example in `examples/` and a quest card she types in herself. The template is not changed for this, because her game already exists by then.

**Why This Order:** Its plan cannot be written today. It needs the animation tool, the transfer route and the Santa game's location, and it should reflect how setup on her laptop went in LAB.1. (2026-12-22: all three questions are answered.)

**Estimated Scope:** 3 Phases (as planned in `milestone-2.md`, 2026-12-22; estimated at 3–4, then 4–5)

---

### Milestone LAB.3: First shipped game (modules 3–7)

**Goal:** The learner has the materials and tooling to finish game one and release it.

**Key Deliverables:**
- Starter quest decks for modules 3–7.
- Worked examples for game rules in plain TypeScript with tests, and for typed JSON data. (Amended 2026-12-22: these are the example game's second slice, which also adds bombs, lives, winning and losing, and the grump's attacks.)
- The art pipeline grown to a whole game: several characters and animations, tiles, and checks on naming and frame size.
- Release: a tag builds one game and pushes it to itch.io under Tim's account. The butler key sits in a protected GitHub environment, release tags are restricted by a ruleset, and the job confirms the tagged commit is on `main`. Proved end to end with a test game on a draft page, which Tim checks by hand.
- A changelog convention for released games, and a stated rule for sounds and other third-party assets in a public repo.

**Why This Order:** The research says not to plan modules 5 and later in detail yet (`research/learning-path-research.md`, Handoff Note), so this Milestone is planned only once Tim says she is far enough along. It is also the only Milestone that touches an outside service.

**Estimated Scope:** 5–6 Phases

---

## Spec Documents Affected

No spec exists yet, so every harness row is a create. The capability names and ID prefixes are the Milestone planner's to fix. The dossier's `LAB-new-*` lines (`dossier.md`, Candidate behavior) are candidates to adopt, not IDs.

| Spec | Action | Milestone |
|---|---|---|
| `harness/decisions/0001-phaser-4-typescript-vite.md` | Create (extracted from `research/engine-choice-investigation.md`, ADR-001, amended as described in Notes) | LAB.1 |
| `harness/decisions/0002-pnpm-monorepo-grown-on-demand.md` | Create (extracted from `research/repo-shape-investigation.md`, ADR-002) | LAB.1 |
| `harness/decisions/0003-ai-is-the-parents-teaching-assistant.md` | Create (extracted from `research/ai-tutor-setup-investigation.md`, ADR-003) | LAB.1 |
| `harness/specs/lab/new-game.md` | Create | LAB.1 |
| `harness/specs/lab/checks.md` (the CI job, the quest-card format check) | Create | LAB.1 |
| `harness/specs/lab/preview.md` | Create | LAB.1 |
| `harness/guides/quest-cards.md` | Create | LAB.1 |
| `AGENTS.md` (teaching rules, how to verify), with `CLAUDE.md` importing it | Create | LAB.1 |
| `harness/specs/lab/art-pipeline.md` | Create | LAB.2 |
| `harness/guides/art-conventions.md` | Create | LAB.2 |
| `harness/specs/lab/art-pipeline.md` | Update | LAB.3 |
| `harness/specs/lab/release.md` | Create | LAB.3 |
| `README.md` ("Where it's at", the folder tree, the run instructions) | Update | LAB.1, LAB.2, LAB.3 |
| `README.md` (links into `.formwork/plans/active/game-lab-foundation/`, which break when the folder moves to `completed/`) | Update | LAB.3 close-out |

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Agent drift during implementation — Milestone documents or Phase scope drift away from the Initiative's stated goals | Medium | Medium | `formwork-plan-milestone` human approval gate before each Milestone document is written; per-Phase scope guard in `formwork-implement-next-phase`; surface conflicts to the user instead of amending silently. |
| An agent writes or completes the learner's code when nobody asked it to | Medium | Medium | `games/` is hers and `examples/` is the parent's. `AGENTS.md` states the default: leave her code and a quest's TODO alone unless the parent asks, and hints are words, not code. Nothing enforces it (amended 2026-12-21: the CI check LAB.1 built was removed). Tim reviews every pull request. |
| Identifying details reach the public repo (her school, the home address, contact details) | Low | High | Tim teaches what stays out as a habit, and she picks a handle for her commits. Her first name on her own work is accepted. Plans keep saying "the learner". Tim sees each branch when he opens its pull request, which is after it is public; that gap is accepted in exchange for keeping her workflow light (Tim, 2026-12-20). |
| A collaborator account can do more than push the learner's branches: it can push tags, change workflow files on a branch, and delete or overwrite other branches | Low | High | Until LAB.3 there is no secret in the repo and nothing releases on a tag, so the exposure is a deleted branch. LAB.3 must not store the butler key as a plain repo secret: it sits in a protected environment with a required reviewer, a ruleset restricts release tags, and the release job confirms the tagged commit is on `main`. Tim can remove a collaborator at any time. |
| Her art becomes public for good once pushed | High | Medium | Stated in the art conventions guide (LAB.2). Tim confirms with her before the first art push. Pipeline proofs use placeholder frames. |
| Tooling is built too far ahead of her and has to be rewritten | Medium | Low | Each later Milestone is planned only when Tim says she is far enough along. Quest decks are starter decks that Tim revises between sessions. |
| The Phaser 4 atlas format differs from what the packer writes | Low | Medium | LAB.2 proves the first atlas in a running example game before anything else builds on it (`research/phaser-starter-research.md`, Approximate / Uncertain Areas). |
| The learner loses the use of her GitHub account | Low | Medium | Fallback already chosen: she commits locally and Tim syncs her branches (flow F1 in `research/repo-shape-investigation.md`). The scripts and CI do not depend on which flow is used; the laptop checklist would be rewritten. |
| A fast-moving toolchain breaks the template (TypeScript 7, Vite 8, Phaser minor releases) | Medium | Low | Phaser is pinned exactly (`games/hello-world/package.json:13`). The lockfile is committed and CI installs with `--frozen-lockfile` (`.github/workflows/ci.yml:18`). CI builds a game from the template on every run. |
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

- [ ] `pnpm new-game <name>` creates a game that runs, and that passes CI once its lockfile change is committed. It appears on the preview site with no further wiring. Releasing it needs only the one-time itch.io page setup
- [ ] The release path is proved end to end with a test game: a tag produces a playable build on a draft itch.io page, confirmed by Tim by hand
- [ ] `pnpm art` turns a folder of PNG frames into an atlas that an example game loads and animates
- [ ] Starter quest decks exist for modules 0–7: at least one card for each "What she builds" entry in the module table (`research/learning-path-research.md`, Module sequence), and every card passes the format check
- [ ] `AGENTS.md` states the teaching rules
- [x] Tim has ticked the LAB.1 manual checklist (2026-12-22)

The learner releasing her own game is the point of all this, and it is not on this list on purpose. It happens at her pace.

---

## Milestone Document Index

| Milestone | Document | Status |
|---|---|---|
| LAB.1 | [`milestone-1.md`](./milestone-1.md) | Complete (2026-12-21) |
| LAB.2 | [`milestone-2.md`](./milestone-2.md) | Complete (2026-12-23) |
| LAB.3 | *(generated when Milestone LAB.2 is complete and Tim says she is far enough along)* | Pending |

> **Amended 2026-12-21 at Milestone LAB.1 close-out:** LAB.1 closed with its six manual laptop checks still unticked (Tim ticks them in the integration pull request), without the `games/` ownership check that its Key Deliverables above still list (removed 2026-12-21, see Notes for Future Sessions), and with one root dependency, Vite, where its plan had allowed none — affects Milestone LAB.2: its "Why This Order" expects the plan to "reflect how setup on her laptop went in LAB.1", so confirm with Tim that the checks are done and ask how setup went before planning; plan no check that polices `games/`; and the "standard library only" rule for `scripts/` was LAB.1's own constraint, so `pnpm art` may ask for a dependency if it needs one. Re-plan at planning time; nothing below is rewritten. (2026-12-22: Tim ticked all six checks before the merge. Setup on her laptop needed three changes from the plan: pnpm installed under her own login, PowerShell's script policy relaxed for her account, and a collaborator account in place of the deploy key.)

> **Amended 2026-12-22, before LAB.2 planning (Tim):** the Santa game is not brought into `examples/`. It is too large to be first reading and was built as a layer over a web page, so the lab gets a new run-and-jump game in its spirit instead, built in two slices — affects Milestone LAB.2: its first Key Deliverable is now the first slice, its estimate is 4–5 Phases, and the first slice's hero can double as the `pnpm art` proof character; affects Milestone LAB.3: its worked examples are the second slice. The planner reads `research/example-game-adaptation-research.md` first and gives `research/example-game-design.md` to the Phases that build the game. The Key Deliverables and Dependencies above carry dated amendments.

> **Amended 2026-12-23 at Milestone LAB.2 close-out:** two things came out differently from what LAB.3's description expects. `pnpm art` already handles several characters and several animations each, and already refuses bad names and frame sizes (`harness/specs/lab/art-pipeline.md`, ART-001 and ART-006). And Tim played the first slice of Deck the Roofs and found the grump far too easy: one light sends him off for at least four seconds. Tim left him as he is for now — affects Milestone LAB.3: of "the art pipeline grown to a whole game", only tiles is still missing; and the second slice has to make the grump a real opponent, not only add his attacks. Before planning it, ask Tim whether the learner has ideas for the grump after playing. Also ask how exporting frames from FlipaClip and Krita went, because nobody had tried the drawing guide's steps in either app when LAB.2 closed. Re-plan at planning time; nothing below is rewritten.

---

## Notes for Future Sessions

- **The `games/` rule was relaxed (Tim, 2026-12-21).** LAB.1 first built a CI check and a Claude settings rule that kept AI agents out of the learner's games. Tim removed both before LAB.1 merged: this is a hobby project for fun, and he may use Claude on her games when the two of them work together in his session. The rule is now a teaching default written in `AGENTS.md` and ADR-003. Do not plan a check, hook or permission rule that polices it, in LAB.2, LAB.3 or after.

- **The collaboration flow changed (Tim, 2026-12-22).** A learner now works from a GitHub account added to the repo as a collaborator, not through a deploy key. ADR-002 carries the change. Plan nothing around deploy keys or SSH setup on her laptop.

- **The example game is new, not a port (Tim, 2026-12-22).** The original Santa game's source, its handover documents and its photos stay outside this repo. Read them for a number or a behaviour; write new code. The grump is the lab's own character, not one from a book or a film. Do not plan a port, a second player, or mouse control.

- **Open questions and who asks them.** The animation tool, the tablet-to-laptop route and the Santa game's location were answered on 2026-12-22, when LAB.2 was planned. itch.io page visibility is asked when LAB.3 is planned. Art style is hers and blocks nothing. None is assumed anywhere in this document.
- **Facts the LAB.1 planner needs** (found by review, 2026-12-20):
  - CI installs with `--frozen-lockfile` (`.github/workflows/ci.yml:18`), so a new game folder fails CI until `pnpm-lock.yaml` lists it. `new-game` has to update the lockfile, and she commits that root file along with her game.
  - The root `dev` script is wired to one game (`package.json`, `"dev": "pnpm --filter hello-world dev"`) and the README tells readers to run it. It needs a game name, or to go.
  - `templates/` is outside the workspace, so nothing checks it today.
  - CI runs on pull requests and on pushes to `main` (`.github/workflows/ci.yml:3-6`). A branch she pushes gets no result until its pull request is open. The checks spec should describe that as it is.
- **The LAB.1 manual checklist.** It lives in the LAB.1 Milestone document, and close-out waits for Tim's ticks:
  - her laptop toolchain runs a game;
  - her GitHub account is a collaborator on the repo, and her commits show her handle and no personal email (reworded 2026-12-22);
  - a push to `main` from her laptop is rejected;
  - one branch-to-pull-request round trip works;
  - Tim's GitHub account keeps its email private, so merges made on the website use the noreply address;
  - Tim has read and installed the Phaser agent skills on his own PC. They are third-party instructions and are not committed here.
  If the fallback flow (F1) is ever used, this checklist is rewritten.
- **ADR-001 is amended when extracted.** Its Decision says kid-facing simplification "lives in a lab-owned helper module" (`research/engine-choice-investigation.md`, ADR-001). The record should say the helper is deferred until real friction shows up, and what softens the first weeks instead: read-before-write lessons, the template and the quest cards. Its line about scaffolding from the official template should match what `hello-world` actually is.
- **Per-game release setup is manual.** An itch.io page has to be set to HTML by its owner once per game. That belongs on a LAB.3 checklist, not in a script.
- **An option left for LAB.1 planning.** The review suggested deny rules for `games/` in a committed Claude settings file, as a second layer under the CI check. It is Tim's decision whether to add it. (Settled 2026-12-21: no. See the first note in this section.)
- **Milestone 3 could split.** Modules 3–5 (decks and examples) and modules 6–7 (full art pipeline and release) are separable. They were kept as one to avoid a fourth plan document, verify script and integration pull request. If LAB.3 planning shows the release work should wait for her, split it then as an explicit amendment.
- **The template is a copy.** Games created before a template change do not receive it. Do not add a sync mechanism without asking.
- **Tim's PC.** `corepack enable` has not been run there, so a bare `pnpm` is not on the path. Use `corepack pnpm …` or run the enable step first.
- **Who does what.** Claude commits and opens pull requests as `formwork-bot`. Admin actions (Pages, secrets, environments, rulesets, collaborators) need Tim's own account.
- **Review record.** Reviewed with `formwork-review-plan` in a fresh context on 2026-12-19; its findings were applied on 2026-12-20. The Milestone shape did not change.

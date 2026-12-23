# Milestone LAB.1: Lab skeleton

**Initiative:** LAB, Game lab foundation ([`initiative.md`](./initiative.md))
**Status:** Complete (2026-12-21). Closed in place: the plan folder stays in `active/` until the Initiative finishes.

## Overview

The repo today is a starter scaffold: one game in `games/hello-world/`, one CI job, and a ruleset on `main`. This Milestone turns it into a lab the learner can start in and that Claude can help the parent prepare lessons in.

When it is complete:

- An AI agent working here reads written rules (`AGENTS.md`).
- `games/` is the learner's and starts empty. The parent's games live in `examples/`.
- `pnpm new-game <name>` creates a working game of her own, and CI proves on every run that the template still works.
- Every merge to `main` publishes all games to a preview site on GitHub Pages.
- `quests/` holds the quest-card format, a check for it, and her first card.
- The parent has four Claude commands for preparing lessons.
- The three accepted decisions are records in `harness/decisions/`.

It comes first because everything later runs on it, and none of the Initiative's open questions block it. No Phase waits on the learner.

Two differences from the Initiative, both settled with Tim on 2026-12-20. The Initiative estimated five or six Phases; this plan has four, because the written rules land with the check that enforces them, and the Claude commands land with the card format two of them write. Preview hosting was a default there and is decided here; the Initiative's Grounding row is updated in the same commit as this plan's review fixes.

**Amended 2026-12-21 (Tim).** The `games/` rule is a teaching default, not an enforced rule. The CI ownership check that LAB.1.1 built is removed, and the Claude settings deny rule is no longer a deliverable. Tim may use Claude on the learner's games when the two of them work together in his session. ADR-003 carries the relaxed rule. The lines of this plan that described the check and the deny rule were removed or reworded in the same commit, and the three verification blocks that tested them carry declared amendments (LAB.1.1, LAB.1.1.1, LAB.1.1.2).

**Amended 2026-12-21 (Tim), second change.** `pnpm site:serve` runs Vite's preview server, not a hand-written one. LAB.1.3 first built `scripts/serve-site.mjs` (about 450 lines with its tests) because this plan allowed no root dependency. The blind review of pull request 8 found it duplicated Vite's server, and Tim chose to switch. The no-root-dependency rule is lifted for Vite alone, which every game already depends on. The script and its tests are deleted, a root `vite.config.mjs` holds the settings, and two verification blocks carry declared amendments (LAB.1.3, LAB.1.3.1).

**Amended 2026-12-21 (Tim), review decisions.** Three more questions from the blind review were settled. The `check` job keeps uploading the `site` artifact. The "Commands for the parent" section of `AGENTS.md` is folded into the `.claude/skills/` layout row, which brings the file back under 100 lines. The first quest card stays one card, and the guide names it as the one exception to "one concept per card". No verification block changes for these.

**Amended 2026-12-22 (Tim).** The learner works from a starter GitHub account added to the repo as a collaborator, in place of a deploy key on her laptop. The second and fourth manual checks in the Definition of Done are reworded to match. ADR-002 carries the change.

**Branch:** `milestone/lab-1`
**Base:** `main`

## Prerequisites

- [ ] The Initiative is on `main` (`.formwork/plans/active/game-lab-foundation/initiative.md`)
- [ ] `main` is green: install with the frozen lockfile, then typecheck
- [ ] Node 22 or newer and pnpm are available (`pnpm`, or `corepack pnpm` where the bare command is missing)
- [ ] The GitHub toolchain is ready: `gh`, the `gh-stack` extension, and Stacks enabled on `T-Schill/pixel-lab`
- [ ] The session commits and pushes as `formwork-bot` (agent sessions on Tim's PC do this through their environment)
- [ ] The `formwork-bot` login is available to `gh`, for opening pull requests as the bot

## Starting State Verification

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

ERROR_COUNT=0

test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then
        echo "  PASS: $name"
    else
        echo "  FAIL: $name"
        ERROR_COUNT=$((ERROR_COUNT + 1))
    fi
}

pnpm_run() { if command -v pnpm > /dev/null 2>&1; then pnpm "$@"; else corepack pnpm "$@"; fi; }

echo "=== Milestone LAB.1 Starting State Verification ==="

echo ""
echo "Prerequisites"
test_condition "the Initiative document exists" test -f .formwork/plans/active/game-lab-foundation/initiative.md
test_condition "hello-world exists, in games/ or examples/" bash -c 'test -f games/hello-world/package.json || test -f examples/hello-world/package.json'
test_condition "Node is 22 or newer" node -e "process.exit(+process.versions.node.split('.')[0] >= 22 ? 0 : 1)"
test_condition "pnpm is reachable" pnpm_run --version
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "typecheck passes" pnpm_run typecheck
test_condition "the GitHub toolchain is ready" node "$HOME/.formwork/scripts/gh-preconditions.mjs" --owner T-Schill --repo pixel-lab
test_condition "commits will be authored by formwork-bot" bash -c 'git var GIT_AUTHOR_IDENT | grep -q formwork-bot'
test_condition "the formwork-bot gh login is available" bash -c 'test -n "$(gh auth token --hostname github.com --user formwork-bot)"'

if [ "$ERROR_COUNT" -eq 0 ]; then
    echo ""
    echo "All prerequisites verified. Ready to begin Milestone LAB.1."
else
    echo ""
    echo "$ERROR_COUNT prerequisite(s) missing. Resolve before starting."
    exit 1
fi
```

The commit-author check fails in a terminal Tim opens himself, because his own commits are his. It is there for agent sessions. The login check reads the bot's token only to see that one exists; its output is discarded.

## Architecture

```
Before                                After LAB.1

games/hello-world/                    games/README.md            "this folder is yours" (the learner's)
.github/workflows/ci.yml              examples/hello-world/      moved here; the parent's example
package.json                          templates/new-game/        what `pnpm new-game` copies       (LAB.1.2)
pnpm-workspace.yaml  (games/*)        quests/README.md           how cards work                    (LAB.1.4)
README.md                             quests/module-1/           her first card                    (LAB.1.4)
.formwork/                            scripts/
                                        new-game.mjs, dev.mjs    create a game, run a game         (LAB.1.2)
                                        build-site.mjs           assemble the preview site         (LAB.1.3)
                                        check-quests.mjs         card format check                 (LAB.1.4)
                                        *.test.mjs               tests for each, run by `pnpm test`
                                      harness/decisions/         0001, 0002, 0003                  (LAB.1.1)
                                      harness/guides/quest-cards.md                                (LAB.1.4)
                                      harness/specs/lab/         new-game, checks, preview         (born at close-out)
                                      AGENTS.md, CLAUDE.md       rules for agents                  (LAB.1.1)
                                      .claude/skills/            four commands                     (LAB.1.4)
                                      .github/workflows/ci.yml   + probe game, site, quests
                                      .github/workflows/preview.yml   publish site on merge to main (LAB.1.3)
                                      pnpm-workspace.yaml        games/* and examples/*
                                      vite.config.mjs            settings for `pnpm site:serve`    (LAB.1.3)
```

How the pieces connect:

```
pnpm new-game <name> ──copies──> templates/new-game/ ──into──> games/<name>/ ──updates──> pnpm-lock.yaml

pull request ──> ci.yml `check` job:
    install (frozen) -> probe game from template -> typecheck -> test -> build
    -> assemble site -> quest format check

merge to main ──> preview.yml: build every game -> assemble site/ -> GitHub Pages
```

## Milestone Constraints

**Milestone-scoped overrides:**
- LAB.1.1 is the only Phase whose commits may touch `games/`: it moves `hello-world` out and adds `games/README.md`. After LAB.1.1 no Phase of this Milestone changes that folder. (Amended 2026-12-21: outside this Milestone's Phases, the rule in `AGENTS.md` is a default the parent can set aside.)

**Milestone-scoped invariants:**
- No Phase commits a game under `games/`. Probe games made to prove `new-game` are created in the working tree or in CI and removed; they are never committed.
- No Phase adds a dependency to the root `package.json`, with one exception: Vite as a dev dependency, for `pnpm site:serve` (amended 2026-12-21; every game already depends on the same version). The lab's own scripts are plain Node (`.mjs`, standard library only) and their tests use `node --test`.
- No Phase adds a secret, and no workflow in this Milestone reads one.
- The preview is not proved live in this Milestone (Tim, 2026-12-20). It is proved locally and by the CI build. No Phase adds a pull-request preview site.

**Cross-phase coordination:**
- `.github/workflows/ci.yml`, `package.json`, `README.md` and `AGENTS.md` are edited by more than one Phase. The Phases stack in order, and each Phase adds its own lines without rewriting an earlier Phase's.
- LAB.1.3 reads the layout LAB.1.1 creates (`games/*` and `examples/*`), and its name-collision rule relies on LAB.1.2 (`new-game` refuses a name already used in either folder).
- LAB.1.3 needs GitHub Pages turned on before this Milestone merges to `main`, or the first publish fails. Whoever is talking to Tim asks him, then runs one command with the T-Schill login: the Phase's executor when it runs interactively, or the orchestrating session before LAB.1.3 starts when the Phases run unattended (see LAB.1.3).
- (Amended 2026-12-21.) The Claude settings deny rule for `games/` is no longer part of this plan. Tim took the rule out of `.claude/settings.json` himself on 2026-12-21, because an agent does not loosen its own permission settings.
- The Milestone verification script already exists at `verify/verify-milestone-lab-1.sh`, written with this plan. Phases do not edit it; a needed change is raised with Tim.

**Supersedes research:**
1. `research/repo-shape-investigation.md` (Option A layout) puts lesson and experiment code in `playground/` → this plan uses `examples/` for all of the parent's games, because the Initiative split the repo by owner: `games/` is the learner's, `examples/` is the parent's.
2. `dossier.md` (Candidate behavior, LAB-new-ci) and `research/phaser-starter-research.md` (Recommended conventions, CI) say CI runs when a branch is pushed and builds each changed game → CI runs on pull requests and on pushes to `main`, and checks every game each run, because that is what the workflow already does (`.github/workflows/ci.yml:3-6`) and working out which games changed is not worth it at this size. ADR-002's review trigger (CI over about five minutes) is when to revisit.
3. `research/phaser-starter-research.md` (Scaffold, Generated layout) and ADR-001 describe scaffolding from the official `@phaserjs/game` template → the lab's template is a copy of `hello-world`'s layout (`src/main.ts`, `src/scenes/`, `src/rules/`, one Vite config), because that is the code the lessons already read.
4. `research/engine-choice-investigation.md` (ADR-001, Decision) says kid-facing simplification lives in a lab-owned helper module → the record extracted in LAB.1.1 says the helper is deferred until real friction shows up (Initiative, Notes for Future Sessions).
5. `research/ai-tutor-setup-investigation.md` (What Tim's Claude setup looks like) names a repo `CLAUDE.md` written for Tim → the rules live in `AGENTS.md`, which other tools also read, and `CLAUDE.md` is one line that imports it.
6. `research/repo-shape-investigation.md` (ADR-002) says nothing personal is committed and names stay out → the record extracted in LAB.1.1 carries the rule Tim relaxed on 2026-12-20: her first name on her own work is fine; her school, the home address, contact details and photos stay out.
7. `research/learning-path-research.md` (Quest cards) shows a card as loose `Goal:` and `Done when:` lines → cards use fixed headings (see LAB.1.4), because a format check needs something it can test.
8. `research/ai-tutor-setup-investigation.md` (ADR-003, Decision) says Claude Code is used only for Tim's preparation and the learner's loop is AI-free → the record in `harness/decisions/` was amended on 2026-12-21: her writing her own code is a default, Tim may use Claude on her games when they work together in his session, and nothing enforces the rule.

## Grounding

| Question | Answer | Firmness | Source | Last confirmed |
|---|---|---|---|---|
| Preview hosting | GitHub Pages. The site is public at `https://t-schill.github.io/pixel-lab/` | decided | Tim | 2026-12-20 |
| Who turns GitHub Pages on | Claude, after asking Tim in the session, with the T-Schill `gh` login. It is a repository setting only that account can change | decided | Tim | 2026-12-20 |
| Build order | Safest order. The learner uses nothing from LAB.1 before it closes: agent rules and checks first, then the template, the preview, the quest cards | decided | Tim | 2026-12-20 |
| How the preview is proved | Locally (build the site, serve it on localhost, load each game) and by the CI build on every pull request. The live site is not a gate. No pull-request preview sites | decided | Tim | 2026-12-20 |
| The local preview server | Vite's preview server (`vite preview`, with settings in a root `vite.config.mjs`), not a hand-written one. The blind review of pull request 8 raised it, and Tim chose to switch | decided | Tim | 2026-12-21 |
| The `site` artifact on every CI run | Kept. Nothing reads it automatically, but it lets Tim download the built site of any run for 7 days without checking the branch out | decided | Tim | 2026-12-21 |
| The commands list in `AGENTS.md` | Folded into the `.claude/skills/` layout row: the four names, and a pointer to each skill's own description. The separate section repeated those descriptions | decided | Tim | 2026-12-21 |
| The first card and "one concept per card" | One card for her first day, covering run, change and save. The guide names it as the one exception to the rule | decided | Tim | 2026-12-21 |
| A Claude settings deny rule for `games/` | Withdrawn. LAB.1.1 built it as a second layer under the CI check. Tim relaxed the rule, and neither layer is part of the plan now | decided | Tim | 2026-12-21 |
| How strictly the `games/` rule is held | As a teaching default, not an enforced rule. No CI check, guard or permission rule polices it. Tim may use Claude on her games when the two of them work together in his session (ADR-003, amended) | decided | Tim | 2026-12-21 |
| The template and the first card | The template is the `hello-world` game. The first card is "Start your first game" (module 1) | preference | Proposed with the breakdown; Tim approved the breakdown | 2026-12-20 |
| How a change is proved | `pnpm typecheck`, `pnpm test`, `pnpm build` at the root (`package.json:10-12`; the same three run in `.github/workflows/ci.yml:19-21`). Where a bare `pnpm` is missing, `corepack pnpm …` | decided | Repo files | 2026-12-20 |
| When CI gives a result | On a pull request and on a push to `main` (`.github/workflows/ci.yml:3-6`). A pushed branch has no result until its pull request is opened | decided | Repo file | 2026-12-20 |
| Who commits | Claude commits, pushes and opens pull requests as `formwork-bot`. Tim merges. Admin actions (Pages, rulesets, collaborators) need Tim's own account | decided | Tim | 2026-12-19 |
| How an agent acts as `formwork-bot` | Commits and pushes: the session's environment sets the git author, committer and push credentials. `gh` commands that should come from the bot (opening a pull request, replying to a review) set `GH_TOKEN` for that one command from `gh auth token --hostname github.com --user formwork-bot`. The active `gh` account stays T-Schill. The token is never printed or stored | decided | Set up 2026-12-19; pull request 4 was opened this way | 2026-12-20 |
| Steps on her laptop | Tim does them by hand. Claude never runs there, and no Phase waits on Claude verifying them | decided | Tim | 2026-12-19 |
| What stays out of the repo | Her first name on her own work is fine. Her school, the home address and similar details stay out. Plans and lab documents say "the learner". No automated guard | decided | Tim | 2026-12-20 |
| Whose folders are whose | `games/` is the learner's. `examples/` is the parent's | preference | Initiative Grounding | 2026-12-20 |
| Browser check when the agent has no browser | The executor says so in the pull request, and Tim looks at the local site himself (`pnpm site`, then `pnpm site:serve`) | preference | Planner default | 2026-12-20 |
| GitHub toolchain | `gh` 2.96.0, `gh-stack` 0.2.0, Stacks enabled on the repo, ruleset sane | decided | `gh-preconditions.mjs`, run 2026-12-20 | 2026-12-20 |
| GitHub Pages today | Not turned on (`gh api repos/T-Schill/pixel-lab/pages` returns 404) | decided | Observed | 2026-12-20 |

**Research list:** answered during planning; nothing outstanding. Facts an executor must look up at the time, because they move: the current major version of each GitHub Action it adds (LAB.1.3), and the frontmatter fields Claude Code accepts in a skill file (LAB.1.4).

## Phases

### Phase LAB.1.1: Rules and ownership

**Deliverables:**
- [x] `AGENTS.md` with the teaching rules, the layout, what stays out of the repo, and how to verify a change; `CLAUDE.md` importing it
- [x] `harness/decisions/` holding ADR-001, ADR-002 and ADR-003
- [x] `examples/hello-world/` (moved from `games/`), `games/README.md`, and a workspace that covers both folders
- [x] Root `pnpm test` also runs the lab's script tests
- Removed by the 2026-12-21 amendment: the `games/` ownership check (`scripts/check-ownership.mjs`, its tests and its CI step) and the Claude settings deny rule. This Phase built both. Both were taken out again before the Milestone merged. Tim removed the deny rule himself.

**Implementation Details:**
- This Phase has two Tasks with no shared files. They can run in either order.
- Existing patterns: the CI job is `.github/workflows/ci.yml:9-21`; the workspace list is `pnpm-workspace.yaml:3-4`; the root scripts are `package.json:8-13`.
- Details for each file are in the Task blocks below.

**Spec Updates:**
- `harness/specs/lab/checks.md` (no spec exists yet; born from these lines at close-out):
  - `ADDS CHECKS-new-ci-runs` — WHEN a pull request is opened or updated, or a commit lands on `main`, the `check` job SHALL install with the frozen lockfile and then typecheck, test and build every game in `games/` and `examples/`.
  - `ADDS CHECKS-new-no-result-without-pr` — WHILE a pushed branch has no open pull request, the lab SHALL report no check result for it.
  - `ADDS CHECKS-new-scripts-tested` — WHEN `pnpm test` runs at the repo root, the lab SHALL run the tests of its own scripts as well as every game's tests.
  - Amended 2026-12-21: the three `CHECKS-new-ownership-*` lines were removed with the check itself. `checks.md` is born without them.

**Review Tool Updates:**
- N/A — project does not use automated review tools

**Phase Verification:**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
ERROR_COUNT=0
test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then echo "  PASS: $name"; else echo "  FAIL: $name"; ERROR_COUNT=$((ERROR_COUNT + 1)); fi
}
pnpm_run() { if command -v pnpm > /dev/null 2>&1; then pnpm "$@"; else corepack pnpm "$@"; fi; }

echo "=== Phase Verification: LAB.1.1 ==="
test_condition "three decision records exist" bash -c 'test -f harness/decisions/0001-phaser-4-typescript-vite.md && test -f harness/decisions/0002-pnpm-monorepo-grown-on-demand.md && test -f harness/decisions/0003-ai-is-the-parents-teaching-assistant.md'
test_condition "AGENTS.md exists and CLAUDE.md imports it" bash -c 'test -f AGENTS.md && grep -qx "@AGENTS.md" CLAUDE.md'
test_condition "hello-world lives in examples/ and not in games/" bash -c 'test -f examples/hello-world/package.json && test ! -e games/hello-world'
test_condition "games/README.md exists" test -f games/README.md
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass, the script tests included" pnpm_run test
test_condition "build passes" pnpm_run build

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Commit Message Template:**
```
feat(lab): agent rules, decision records and the games/ ownership check

- AGENTS.md with the teaching rules; CLAUDE.md imports it
- ADR-001 to ADR-003 extracted into harness/decisions/
- hello-world moved to examples/; games/ is the learner's
- check job fails when an agent commit touches games/
Phase LAB.1.1 complete
```

**Success Criteria:**
- [x] The three decisions are records in `harness/decisions/`, each marked Accepted
- [x] `AGENTS.md` states the teaching rules, and `CLAUDE.md` imports it
- [x] `hello-world` runs from `examples/`, and `games/` holds only its README
- [x] `pnpm typecheck`, `pnpm test` and `pnpm build` pass at the root

#### Task LAB.1.1.1: Agent rules and decision records

Writes the rules an agent reads before doing anything here, and files the three accepted decisions where the harness looks for them.

**Deliverables:**
- [x] `harness/decisions/0001-phaser-4-typescript-vite.md`
- [x] `harness/decisions/0002-pnpm-monorepo-grown-on-demand.md`
- [x] `harness/decisions/0003-ai-is-the-parents-teaching-assistant.md`
- [x] `AGENTS.md`
- [x] `CLAUDE.md`

Implementation notes:
- **Decision records.** Copy each ADR section from its research file: ADR-001 from `research/engine-choice-investigation.md` (ADR Section), ADR-002 from `research/repo-shape-investigation.md` (ADR Section), ADR-003 from `research/ai-tutor-setup-investigation.md` (ADR Section). Keep the Context, Decision, Consequences, Alternatives Considered, Review Trigger and References headings. Put a `**Status:** Accepted (Tim, 2026-12-19)` line and a `**Source:**` line naming the research file at the top of each.
- **ADR-001 is amended at extraction** (Supersedes research, items 3 and 4). The Decision says the kid-facing helper module is deferred until real friction shows up, and that read-before-write lessons, the template and the quest cards soften the first weeks instead. Its line on scaffolding says the lab's template follows `hello-world`'s layout. Add an "Amended at extraction (2026-12-20)" note saying what changed and why.
- **ADR-002 is amended at extraction** (Supersedes research, items 1 and 6). The Decision names `examples/` for the parent's games beside `games/` for the learner's. The lines on personal details carry the relaxed rule. Add the same kind of note.
- **ADR-003** is extracted as written. (Amended 2026-12-21: the record was then amended in place. Its own "Amended 2026-12-21" section says what changed.)
- **`AGENTS.md`**, at most about 80 lines, written for any AI agent working for the parent. Sections:
  1. *What this is*: two lines, and that the learner has no AI tool of her own (ADR-003).
  2. *Teaching rules*, numbered, and stated as defaults the parent can set aside (amended 2026-12-21): (1) Her code is hers: nothing under `games/` is created, edited, completed or fixed unless the parent asks. (2) A quest's TODO is left for the learner unless the parent asks. (3) Hints come in three tiers and are words, never code. (4) Review her code for understanding, not style, one improvement at a time, as notes for the parent and never as edits. (5) Explanations are written for the parent to relay in his own words.
  3. *What stays out of this public repo*: her school, the home address, contact details, photos. Documents say "the learner". Her art is public once pushed.
  4. *Layout*: `games/` (hers), `examples/` (the parent's), `scripts/`, `harness/`, `.formwork/plans/`.
  5. *How to verify a change*: `pnpm typecheck`, `pnpm test`, `pnpm build`; `corepack pnpm …` where the bare command is missing; CI runs on pull requests and on `main`.
  6. *How changes land*: a branch and a pull request, `main` is protected, commits are made as `formwork-bot`, admin actions need the parent.
  7. *Phaser*: version 4, not 3, with a pointer to `harness/decisions/0001-phaser-4-typescript-vite.md`.
  Later Phases add lines for what they build. Do not describe things that do not exist yet.
- **`CLAUDE.md`** is one line, `@AGENTS.md`. Claude Code imports a file named this way and shows no approval prompt for a file inside the repo (Claude Code docs, memory page, "Import additional files": https://code.claude.com/docs/en/memory.md).
- **`.claude/settings.json`** (dropped from the plan, 2026-12-21). LAB.1.1 created it with a deny rule for `games/`. The rule is no longer wanted, and Tim removed it himself on 2026-12-21. The file stays, with no rules in it. `.claude/settings.local.json` stays untracked and personal.

**Loop:** `generate-test-repair`

**Trace:** n/a

**Files Owned:**
- `harness/decisions/0001-phaser-4-typescript-vite.md` — ADR-001 record
- `harness/decisions/0002-pnpm-monorepo-grown-on-demand.md` — ADR-002 record
- `harness/decisions/0003-ai-is-the-parents-teaching-assistant.md` — ADR-003 record
- `AGENTS.md` — the rules for agents
- `CLAUDE.md` — imports `AGENTS.md`

**Task Verification:**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
ERROR_COUNT=0
test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then echo "  PASS: $name"; else echo "  FAIL: $name"; ERROR_COUNT=$((ERROR_COUNT + 1)); fi
}

echo "=== Task Verification: LAB.1.1.1 ==="
for adr in 0001-phaser-4-typescript-vite 0002-pnpm-monorepo-grown-on-demand 0003-ai-is-the-parents-teaching-assistant; do
    test_condition "$adr exists and is marked Accepted" grep -q "Accepted" "harness/decisions/$adr.md"
done
test_condition "ADR-001 says the helper module is deferred" grep -qi "deferred" harness/decisions/0001-phaser-4-typescript-vite.md
test_condition "ADR-002 names examples/" grep -q "examples/" harness/decisions/0002-pnpm-monorepo-grown-on-demand.md
test_condition "AGENTS.md names games/ and examples/" bash -c 'grep -q "games/" AGENTS.md && grep -q "examples/" AGENTS.md'
test_condition "AGENTS.md says how to verify a change" bash -c 'grep -q "pnpm typecheck" AGENTS.md && grep -q "corepack pnpm" AGENTS.md'
test_condition "AGENTS.md is short (100 lines or fewer)" bash -c 'test "$(wc -l < AGENTS.md)" -le 100'
test_condition "CLAUDE.md imports AGENTS.md" grep -qx "@AGENTS.md" CLAUDE.md
test_condition "the personal Claude settings file is not tracked" bash -c '! git ls-files --error-unmatch .claude/settings.local.json'

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- Each amended record has its "Amended at extraction" note
- Nothing in these files names the learner, her school or an address

---

#### Task LAB.1.1.2: examples/ and the ownership check

Moves the parent's example out of the learner's folder. (It also added a CI check that kept agent commits out of that folder. The 2026-12-21 amendment removed the check.)

**Deliverables:**
- [x] `examples/hello-world/` moved with `git mv`, history kept
- [x] `games/README.md`
- [x] `pnpm-workspace.yaml` covering `games/*` and `examples/*`, and a lockfile that matches
- [x] Root `test` script runs the script tests first
- [x] `README.md` shows the new layout

Implementation notes:
- **The move.** `git mv games/hello-world examples/hello-world`. Add `"examples/*"` to `pnpm-workspace.yaml` and keep `"games/*"`. Run `pnpm install` so `pnpm-lock.yaml` lists the new path, and commit the lockfile.
- **`games/README.md`**, a few lines for the learner, written once in its final form: this folder is hers, each game is its own folder, and a new game is made with `pnpm new-game <name>` from the top folder. (Its last line was reworded on 2026-12-21 to match the relaxed rule: the code is hers, and she can always ask for help.) The command itself arrives in LAB.1.2; both reach `main` in the same pull request, so the README is never ahead of the command there. Create it through the shell, not with an edit tool (see Cross-phase coordination). No later Phase edits it.
- **The ownership check (removed, 2026-12-21).** This Task also built `scripts/check-ownership.mjs`, its tests, and a step in the `check` job that failed any agent commit under `games/`. Tim relaxed the rule before the Milestone merged, and all three were removed. The notes that described them are gone from this plan. The commits on `phase/lab-1.1` and the review of pull request 5 hold the history.
- **Root `package.json`:** `"test": "node --test \"scripts/**/*.test.mjs\" && pnpm -r test"`.
- **`README.md`:** the folder tree shows `examples/hello-world/`, `games/` as the learner's, and `harness/decisions/`. Every `games/hello-world` mention becomes `examples/hello-world`. Leave the run instructions for LAB.1.2.

**Loop:** `generate-test-repair`

**Model:** standard

**Trace:** n/a

**Files Owned:**
- `examples/hello-world/` — the moved example game
- `games/README.md` — the learner's folder signpost
- `pnpm-workspace.yaml` — workspace list
- `pnpm-lock.yaml` — follows the move
- `package.json` — root `test` script
- `README.md` — layout

**Task Verification:**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
ERROR_COUNT=0
test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then echo "  PASS: $name"; else echo "  FAIL: $name"; ERROR_COUNT=$((ERROR_COUNT + 1)); fi
}
pnpm_run() { if command -v pnpm > /dev/null 2>&1; then pnpm "$@"; else corepack pnpm "$@"; fi; }

echo "=== Task Verification: LAB.1.1.2 ==="
test_condition "hello-world is in examples/" test -f examples/hello-world/package.json
test_condition "hello-world is gone from games/" test ! -e games/hello-world
test_condition "games/README.md exists and names the new-game command" grep -q "pnpm new-game" games/README.md
test_condition "the workspace covers games/* and examples/*" bash -c 'grep -q "games/\*" pnpm-workspace.yaml && grep -q "examples/\*" pnpm-workspace.yaml'
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "the script tests pass" node --test "scripts/**/*.test.mjs"
test_condition "README no longer points at games/hello-world" bash -c '! grep -q "games/hello-world" README.md'
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass" pnpm_run test
test_condition "build passes" pnpm_run build

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- `git log --follow examples/hello-world/src/main.ts` still shows the file's history from before the move

---

### Phase LAB.1.2: New-game template

**Deliverables:**
- [x] `templates/new-game/`, a copy of the `hello-world` game with its name left as a placeholder
- [x] `pnpm new-game <name>`, which creates `games/<name>/` and updates the lockfile
- [x] `pnpm dev <name>`, which runs one game from the repo root
- [x] The `check` job creates a probe game from the template on every run and checks it with the rest
- [x] `README.md` and `AGENTS.md` describe the command

**Implementation Details:**
- **`templates/new-game/`** is not in the workspace, so nothing installs or builds it in place; the probe game is what checks it. Files: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `README.md`, `src/main.ts`, `src/scenes/GameScene.ts`, `src/rules/score.ts`, `src/rules/score.test.ts`, `public/assets/.gitkeep`. Copy all but the README from `examples/hello-world/` and keep the dependency versions identical to `examples/hello-world/package.json:12-19`, so a new game adds no new package to the lockfile. The scene is the same code as `HelloScene`, named `GameScene` because "hello" is the example's name. `README.md` is new, because `hello-world` has none. It is a few lines for the learner: this is your game, `__GAME_TITLE__`; run it with `pnpm dev` from this folder; screens live in `src/scenes/`, rules and their tests in `src/rules/`, pictures and sounds in `public/assets/`. It names nobody.
- **Placeholders:** `__GAME_NAME__` (the folder and package name) in `package.json`; `__GAME_TITLE__` (the name in title case, `my-first-game` becomes `My First Game`) in `index.html`, the scene's greeting text and the template `README.md`.
- **`scripts/new-game.mjs`**, wired as root script `"new-game": "node scripts/new-game.mjs"`:
  - a valid name is 2 to 30 characters, lowercase letters, digits and hyphens, starting with a letter;
  - it refuses a name already used by a folder in `games/` or `examples/`;
  - on a refusal it creates nothing, changes nothing, says what was wrong in one plain sentence, shows an example of a good name, and exits 1;
  - otherwise it copies the template to `games/<name>/`, fills the placeholders, then runs `pnpm install --prefer-offline --no-frozen-lockfile` so the lockfile gains the new game (pnpm defaults to a frozen lockfile in CI, so the flag is needed there);
  - it starts pnpm through `process.env.npm_execpath` when that is set and falls back to `pnpm`. If that path ends in `.js`, `.cjs` or `.mjs`, run it with `process.execPath`; otherwise run it directly. On Tim's PC it is a native `pnpm` executable. What it is on CI's Linux machine was not observed, so handle both;
  - on success it prints the next steps for the learner: go into the folder, run `pnpm dev`, and commit two things together, the new folder and `pnpm-lock.yaml`.
  Export the name check and the copy-and-fill step as functions so they can be tested without installing.
- **`scripts/dev.mjs`**, wired as root script `"dev": "node scripts/dev.mjs"` (replacing `package.json:9`): `pnpm dev <name>` starts that game's dev server with `pnpm --filter <name> dev`, starting pnpm the same way `new-game.mjs` does. With no name or an unknown one, it lists the games in `games/` and `examples/` and shows the command.
- **Tests** (`scripts/new-game.test.mjs`, `scripts/dev.test.mjs`, `node:test`): good and bad names; a copy into a temp folder has no placeholder left and has the right package name and title; a name already in use is refused; the list of games is read correctly from a temp layout.
- **`ci.yml`:** after install and before typecheck, add `pnpm new-game ci-probe` followed by `pnpm install --frozen-lockfile`. The second command proves the lockfile the script wrote is complete. Typecheck, test and build then cover the probe game with everything else. The probe is never committed.
- **Docs:** `README.md` run instructions use `pnpm dev hello-world`, add `pnpm new-game <name>`, and move "Things to try" to a game of your own. `games/README.md` is not touched: LAB.1.1 already wrote the command into it. `AGENTS.md` gains a layout line for `templates/` and a rule: agents do not run `new-game` to commit a game.
- The template is a copy. Games made before a template change do not get the change, and no sync is added (Initiative, Notes for Future Sessions).
- **Amended in the review of pull request 6.** The `dev.mjs` note above describes the command as first built. It now starts a game by running `pnpm dev` in the game's own folder, because `pnpm --filter <name>` matches the name in `package.json`, and a folder whose package had another name was listed and then not started. The example name a refusal shows is one that is free: `space-cats`, then `space-cats-2` once that is taken.

**Spec Updates:**
- `harness/specs/lab/new-game.md` (no spec exists yet; born from these lines at close-out):
  - `ADDS NEWGAME-new-create` — WHEN a person runs `pnpm new-game <name>` with a valid name that no folder in `games/` or `examples/` uses, the lab SHALL create `games/<name>/` as a copy of `templates/new-game/` with the game's name filled in.
  - `ADDS NEWGAME-new-lockfile` — WHEN `pnpm new-game <name>` creates a game, the lab SHALL update `pnpm-lock.yaml` so that `pnpm install --frozen-lockfile` succeeds with the new game present.
  - `ADDS NEWGAME-new-works-unedited` — WHEN a game has just been created by `pnpm new-game`, `pnpm typecheck`, `pnpm test` and `pnpm build` SHALL pass for it with no edit.
  - `ADDS NEWGAME-new-refuse` — IF the name is missing, breaks the naming rule, or is already used in `games/` or `examples/`, THEN the lab SHALL create nothing, change no file, print the reason with an example of a valid name, and exit with a failure code.
  - `ADDS NEWGAME-new-next-steps` — WHEN creation succeeds, the lab SHALL print how to run the game and the two paths to commit together.
  - `ADDS NEWGAME-new-dev` — WHEN a person runs `pnpm dev <name>` at the repo root for an existing game, the lab SHALL start that game's dev server.
  - `ADDS NEWGAME-new-dev-list` — IF `pnpm dev` is run at the repo root with no name or an unknown name, THEN the lab SHALL list the games in `games/` and `examples/` and start nothing.
  - `ADDS NEWGAME-new-inv-copy` (invariant) — The lab SHALL NOT change an existing game when `templates/new-game/` changes.
- `harness/specs/lab/checks.md`:
  - `ADDS CHECKS-new-template-probe` — WHEN the `check` job runs, it SHALL create a game from `templates/new-game/` with `pnpm new-game`, confirm a frozen install succeeds, and typecheck, test and build that game with the rest.

**Review Tool Updates:**
- N/A — project does not use automated review tools

**Phase Verification:**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
ERROR_COUNT=0
test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then echo "  PASS: $name"; else echo "  FAIL: $name"; ERROR_COUNT=$((ERROR_COUNT + 1)); fi
}
pnpm_run() { if command -v pnpm > /dev/null 2>&1; then pnpm "$@"; else corepack pnpm "$@"; fi; }
probe_new_game() {
    local name="zz-verify-probe" backup ok=0
    backup="$(mktemp)"
    cp pnpm-lock.yaml "$backup"
    pnpm_run new-game "$name" \
        && test -f "games/$name/package.json" \
        && pnpm_run install --frozen-lockfile \
        && pnpm_run --filter "$name" typecheck \
        && pnpm_run --filter "$name" test \
        && pnpm_run --filter "$name" build \
        || ok=1
    rm -rf "games/$name"
    cp "$backup" pnpm-lock.yaml
    rm -f "$backup"
    pnpm_run install --frozen-lockfile > /dev/null 2>&1 || ok=1
    return "$ok"
}

echo "=== Phase Verification: LAB.1.2 ==="
test_condition "the template exists" bash -c 'test -f templates/new-game/package.json && test -f templates/new-game/src/main.ts && test -f templates/new-game/src/rules/score.test.ts'
test_condition "the script tests pass" node --test "scripts/**/*.test.mjs"
test_condition "a probe game is created, installs frozen, and passes typecheck, test and build" probe_new_game
test_condition "the probe left nothing behind" bash -c 'test ! -e games/zz-verify-probe && test -z "$(git status --porcelain games/zz-verify-probe pnpm-lock.yaml)"'
test_condition "a bad name is refused" bash -c 'test -f scripts/new-game.mjs && ! node scripts/new-game.mjs "Bad Name"'
test_condition "a name already in use is refused" bash -c 'test -f scripts/new-game.mjs && ! node scripts/new-game.mjs hello-world'
test_condition "the check job creates a probe game" grep -q "new-game ci-probe" .github/workflows/ci.yml
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass" pnpm_run test
test_condition "build passes" pnpm_run build

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Commit Message Template:**
```
feat(lab): new-game template and command

- templates/new-game/ copied from hello-world
- pnpm new-game <name> creates games/<name>/ and updates the lockfile
- pnpm dev <name> runs one game from the root
- check job builds a probe game from the template on every run
Phase LAB.1.2 complete
```

**Success Criteria:**
- [x] `pnpm new-game <name>` creates a game that passes typecheck, test and build with no edit
- [x] After `new-game`, `pnpm install --frozen-lockfile` succeeds
- [x] A bad name or a name already in use is refused and nothing changes
- [x] The `check` job creates and checks a probe game from the template
- [x] No game is committed under `games/`
- [x] `pnpm typecheck`, `pnpm test` and `pnpm build` pass at the root

#### Task LAB.1.2.1: Template, new-game and dev commands

The whole Phase is one Task: the template, the two scripts, their tests, the CI step and the docs change together.

**Deliverables:**
- [x] `templates/new-game/` with the files listed in the Phase's Implementation Details
- [x] `scripts/new-game.mjs` and `scripts/new-game.test.mjs`
- [x] `scripts/dev.mjs` and `scripts/dev.test.mjs`
- [x] Root scripts `new-game` and `dev`
- [x] The probe step in `.github/workflows/ci.yml`
- [x] `README.md` and `AGENTS.md` updated

**Loop:** `generate-test-repair`

**Trace:**
1. `pnpm new-game my-game` — starts on a clean tree where `games/` holds only `README.md` and `templates/new-game/` exists.
2. The script checks the name — starts with the argument `my-game`; no folder of that name is in `games/` or `examples/`.
3. The script copies the template and fills the placeholders — starts with no `games/my-game/`; ends with it holding a `package.json` named `my-game`.
4. The script runs `pnpm install --prefer-offline --no-frozen-lockfile` — starts with a lockfile that has no `games/my-game` entry and a store that already holds every package (same versions as `hello-world`); ends with the entry added.
5. The script prints the next steps — the folder exists and the lockfile has changed; both are uncommitted.
6. `cd games/my-game`, then `pnpm dev` — starts in a game folder with its packages linked; Vite serves on port 8000 or the next free one.

**Task Verification:**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
ERROR_COUNT=0
test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then echo "  PASS: $name"; else echo "  FAIL: $name"; ERROR_COUNT=$((ERROR_COUNT + 1)); fi
}
pnpm_run() { if command -v pnpm > /dev/null 2>&1; then pnpm "$@"; else corepack pnpm "$@"; fi; }
probe_new_game() {
    local name="zz-verify-probe" backup ok=0
    backup="$(mktemp)"
    cp pnpm-lock.yaml "$backup"
    pnpm_run new-game "$name" \
        && test -f "games/$name/package.json" \
        && grep -q "\"name\": \"$name\"" "games/$name/package.json" \
        && ! grep -rq "__GAME_" "games/$name/src" "games/$name/index.html" "games/$name/package.json" \
        && pnpm_run install --frozen-lockfile \
        && pnpm_run --filter "$name" typecheck \
        && pnpm_run --filter "$name" test \
        && pnpm_run --filter "$name" build \
        || ok=1
    rm -rf "games/$name"
    cp "$backup" pnpm-lock.yaml
    rm -f "$backup"
    pnpm_run install --frozen-lockfile > /dev/null 2>&1 || ok=1
    return "$ok"
}

echo "=== Task Verification: LAB.1.2.1 ==="
for f in package.json index.html vite.config.ts tsconfig.json README.md src/main.ts src/scenes/GameScene.ts src/rules/score.ts src/rules/score.test.ts; do
    test_condition "templates/new-game/$f exists" test -f "templates/new-game/$f"
done
test_condition "the template is not in the workspace" bash -c '! grep -q "templates" pnpm-workspace.yaml'
test_condition "the template pins the same Phaser version as hello-world" bash -c 'test -n "$(grep "\"phaser\"" templates/new-game/package.json)" && test "$(grep "\"phaser\"" templates/new-game/package.json)" = "$(grep "\"phaser\"" examples/hello-world/package.json)"'
test_condition "root scripts new-game and dev exist" node -e "const s=require('./package.json').scripts;process.exit(s['new-game']&&s.dev&&s.dev.includes('scripts/dev.mjs')?0:1)"
test_condition "new-game and dev have tests" bash -c 'test -f scripts/new-game.test.mjs && test -f scripts/dev.test.mjs'
test_condition "the script tests pass" node --test "scripts/**/*.test.mjs"
test_condition "a probe game is created with its name filled in and passes every check" probe_new_game
test_condition "the probe left nothing behind" bash -c 'test ! -e games/zz-verify-probe && test -z "$(git status --porcelain games/zz-verify-probe pnpm-lock.yaml)"'
test_condition "no name is refused" bash -c 'test -f scripts/new-game.mjs && ! node scripts/new-game.mjs'
test_condition "a bad name is refused" bash -c 'test -f scripts/new-game.mjs && ! node scripts/new-game.mjs "Bad Name"'
test_condition "a name already in use is refused" bash -c 'test -f scripts/new-game.mjs && ! node scripts/new-game.mjs hello-world'
test_condition "pnpm dev with no name lists the games and starts nothing" bash -c 'node scripts/dev.mjs | grep -q hello-world'
test_condition "the check job creates a probe game and reinstalls frozen" bash -c 'grep -q "new-game ci-probe" .github/workflows/ci.yml && test "$(grep -c "install --frozen-lockfile" .github/workflows/ci.yml)" -ge 2'
test_condition "README shows the new-game command" grep -q "pnpm new-game" README.md
test_condition "AGENTS.md mentions the template" grep -q "templates/" AGENTS.md

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- The messages the script prints (refusal and next steps) are short and plain enough for the learner to read on her own
- `git status` shows no file under `games/` other than `README.md`

---

### Phase LAB.1.3: Preview site

**Deliverables:**
- [x] `pnpm site` builds every game and assembles `site/` with an index page
- [x] `pnpm site:serve` shows that folder on localhost
- [x] The `check` job assembles the site on every pull request and attaches it to the run
- [x] `.github/workflows/preview.yml` publishes the site on every merge to `main`
- [x] GitHub Pages is turned on for the repo, set to deploy from a workflow
- [x] `README.md` and `AGENTS.md` describe the preview

**Implementation Details:**
- **`scripts/build-site.mjs`**, wired as root script `"site": "pnpm -r build && node scripts/build-site.mjs"`:
  - finds every folder in `games/` and `examples/` that has a `package.json`;
  - expects each to have a `dist/index.html` from the build, and fails naming the game if one is missing;
  - fails if two games share a folder name;
  - empties `site/`, copies each `dist/` to `site/<name>/`, and writes `site/index.html` with two headed lists, games first and examples second, each entry a relative link (`./<name>/`). When `games/` holds no game, the index says so in one line.
  Games already build with a relative base (`examples/hello-world/vite.config.ts:5`), so they run from a subfolder as they are.
- **`pnpm site:serve`** (amended 2026-12-21) is wired as `"site:serve": "vite preview"` and runs Vite's preview server on `site/`. A root `vite.config.mjs` holds the settings: `appType: "mpa"` so a wrong address is a 404 and not the home page, `build.outDir: "site"`, and a preview server on `127.0.0.1`, port 4173, with `strictPort`. `pnpm site:serve --port <n>` uses another port, and `http://localhost:<port>/` works as well. Vite is a dev dependency of the root package at the version the games use. This replaces `scripts/serve-site.mjs`, the hand-written server this Phase first built. Two differences from it: Vite allows one preview server per project at a time (the verification blocks pass `--bypass-lock`), and it answers `/<name>` without the closing slash with a 404, where the old server and GitHub Pages redirect.
- **Tests** (`scripts/build-site.test.mjs`): against a temp layout with fake built games, the site has one folder per game and an index linking each; a game without `dist/` fails by name; a duplicate name fails. The server is Vite's and has no tests of its own here; the verification blocks fetch the index, each game page and each game script through it.
- **`.gitignore`:** add `site/`.
- **`ci.yml`:** after build, run `node scripts/build-site.mjs`, then upload `site/` as a run artifact with `actions/upload-artifact` (7 days' retention). The site then includes the CI probe game, which is fine for an artifact.
- **`.github/workflows/preview.yml`:** triggers `push` to `main` and `workflow_dispatch`. A build job installs with the frozen lockfile, runs `pnpm site`, and uploads `site/` with `actions/upload-pages-artifact`. A deploy job needs the build job, runs only when `github.ref == 'refs/heads/main'`, uses the `github-pages` environment, has `pages: write` and `id-token: write`, and calls `actions/deploy-pages`. A `concurrency` group keeps one publish at a time. The permissions and environment name are from GitHub's docs ("Using custom workflows with GitHub Pages": https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). It does not create a probe game.
- **Action versions.** Do not guess. For each action added (`actions/upload-artifact`, `actions/configure-pages` if used, `actions/upload-pages-artifact`, `actions/deploy-pages`), read the latest release tag (`gh api repos/actions/<name>/releases/latest --jq .tag_name`) and use its major version. The existing steps show the style (`.github/workflows/ci.yml:12-14`).
- **Turning Pages on.** This step needs Tim in the conversation. When the Phases run unattended (`formwork-implement-milestone`), the session Tim is talking to asks him and runs the command before LAB.1.3 starts; the Phase's executor then finds Pages already on and only confirms it. An executor that cannot ask stops and reports. Otherwise: stop and ask Tim in the session first. On his yes, run with the active T-Schill login and no `GH_TOKEN` override: `gh api -X POST repos/T-Schill/pixel-lab/pages -f build_type=workflow`. The endpoint takes `build_type` of `legacy` or `workflow` and needs a repository admin (GitHub REST docs, "Create a GitHub Pages site": https://docs.github.com/en/rest/pages/pages). Confirm with `gh api repos/T-Schill/pixel-lab/pages --jq .build_type`. If Tim says no, stop the Phase and report; do not work around it.
- **Local proof.** Run `pnpm site`, then `pnpm site:serve`, and open `http://localhost:4173/` in a browser. The index lists every game, each link opens, and each game shows its first scene and answers the arrow keys. Write what was seen in the pull request body. If the session has no browser, say so there, and Tim looks himself.
- **Docs:** `README.md` gains the preview address (`https://t-schill.github.io/pixel-lab/`) and the two commands. `AGENTS.md` gains the two commands under how to verify, and the fact that the live site updates only from `main`.

**Spec Updates:**
- `harness/specs/lab/preview.md` (no spec exists yet; born from these lines at close-out):
  - `ADDS PREVIEW-new-site` — WHEN `pnpm site` runs, the lab SHALL build every game in `games/` and `examples/` and assemble `site/` with each game at `site/<name>/` and an index page that links to every game.
  - `ADDS PREVIEW-new-subfolder` — WHEN a game is opened from `site/<name>/` through any static file server, the game SHALL load its own files without needing to sit at the server's root.
  - `ADDS PREVIEW-new-missing-build` — IF a game has no built output, or two games share a name, THEN `pnpm site` SHALL fail and name the game.
  - `ADDS PREVIEW-new-empty-games` — WHILE `games/` holds no game, `pnpm site` SHALL still succeed and the index SHALL list the examples.
  - `ADDS PREVIEW-new-serve` — WHEN `pnpm site:serve` runs, the lab SHALL serve `site/` on localhost and SHALL NOT serve any file outside it.
  - `ADDS PREVIEW-new-publish` — WHEN a commit lands on `main`, the preview workflow SHALL publish `site/` to GitHub Pages.
  - `ADDS PREVIEW-new-main-only` — The preview workflow SHALL NOT publish from a pull request or from any branch other than `main`.
  - Note for the spec: `PREVIEW-new-publish` is not observed inside this Milestone, so its Verified-by row is `judgment` (the look at the live site after the merge). If that look shows different behaviour, the follow-up fix corrects the spec line as well as the workflow.
- `harness/specs/lab/checks.md`:
  - `ADDS CHECKS-new-site-builds` — WHEN the `check` job runs, it SHALL assemble the preview site and fail if a game is missing from it.

**Review Tool Updates:**
- N/A — project does not use automated review tools

**Phase Verification:**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
ERROR_COUNT=0
test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then echo "  PASS: $name"; else echo "  FAIL: $name"; ERROR_COUNT=$((ERROR_COUNT + 1)); fi
}
pnpm_run() { if command -v pnpm > /dev/null 2>&1; then pnpm "$@"; else corepack pnpm "$@"; fi; }
serve_and_fetch() {
    local port=8123 pid ok=1 dir name asset
    node node_modules/vite/bin/vite.js preview --port "$port" --bypass-lock > /dev/null 2>&1 &
    pid=$!
    for _ in $(seq 1 40); do
        if curl -fsS "http://localhost:$port/" > /dev/null 2>&1; then ok=0; break; fi
        sleep 0.25
    done
    if [ "$ok" -eq 0 ]; then
        for dir in site/*/; do
            name="$(basename "$dir")"
            curl -fsS "http://localhost:$port/$name/" > /dev/null 2>&1 || ok=1
            asset="$(grep -o 'src="\./[^"]*\.js"' "$dir/index.html" | head -1 | sed 's/^src="\.\///; s/"$//')"
            if [ -n "$asset" ]; then curl -fsS "http://localhost:$port/$name/$asset" > /dev/null 2>&1 || ok=1; else ok=1; fi
        done
    fi
    kill "$pid" > /dev/null 2>&1 || true
    return "$ok"
}

echo "=== Phase Verification: LAB.1.3 ==="
test_condition "the script tests pass" node --test "scripts/**/*.test.mjs"
test_condition "pnpm site builds and assembles the site" pnpm_run site
test_condition "the site has an index and the hello-world game" bash -c 'test -f site/index.html && test -f site/hello-world/index.html'
test_condition "the local server returns the index, each game page and each game script" serve_and_fetch
test_condition "site/ is ignored by git" git check-ignore -q site
test_condition "the preview workflow publishes from main only" bash -c 'grep -q "branches: \[main\]" .github/workflows/preview.yml && ! grep -q "pull_request" .github/workflows/preview.yml && grep -q "refs/heads/main" .github/workflows/preview.yml'
test_condition "the check job assembles the site" grep -q "build-site.mjs" .github/workflows/ci.yml
test_condition "GitHub Pages is on and deploys from a workflow" bash -c 'test "$(gh api repos/T-Schill/pixel-lab/pages --jq .build_type)" = "workflow"'
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass" pnpm_run test

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Commit Message Template:**
```
feat(lab): preview site for every game

- pnpm site builds all games and assembles site/ with an index
- pnpm site:serve shows it on localhost
- check job assembles the site and attaches it to the run
- preview workflow publishes to GitHub Pages on merge to main
Phase LAB.1.3 complete
```

**Success Criteria:**
- [x] `pnpm site` produces `site/index.html` and one folder per game
- [x] Served from localhost, the index and every game load
- [x] A missing build or a duplicate name fails by name (proved by the script's tests)
- [x] The `check` job assembles the site on every pull request
- [x] The preview workflow publishes only from `main`
- [x] GitHub Pages is on, set to deploy from a workflow
- [x] `pnpm typecheck`, `pnpm test` and `pnpm build` pass at the root

#### Task LAB.1.3.1: Site build, local server and publish workflow

The whole Phase is one Task.

**Deliverables:**
- [x] `scripts/build-site.mjs` and `scripts/build-site.test.mjs`
- [x] `vite.config.mjs` at the root, and Vite as a root dev dependency (amended 2026-12-21; they replace `scripts/serve-site.mjs` and its tests)
- [x] Root scripts `site` and `site:serve`; `site/` in `.gitignore`
- [x] The site step and artifact upload in `.github/workflows/ci.yml`
- [x] `.github/workflows/preview.yml`
- [x] GitHub Pages turned on, after asking Tim
- [x] `README.md` and `AGENTS.md` updated

**Loop:** `generate-test-repair`

**Trace:**
1. `pnpm site` — starts on the Phase branch with `examples/hello-world/` present and `games/` holding only `README.md`; `pnpm -r build` leaves `examples/hello-world/dist/`.
2. `build-site.mjs` assembles — starts with that `dist/` and no `site/` (or an old one, which it empties); ends with `site/index.html` and `site/hello-world/`.
3. `pnpm site:serve` — starts with `site/` present; serves it on port 4173.
4. The executor opens `http://localhost:4173/` — the server is running; the index lists `hello-world` under examples and says there are no games yet.
5. The executor asks Tim to approve turning Pages on, or finds it already on because the orchestrating session asked before this Phase started — Pages is off (the API returns 404) or reports `workflow`; nothing else has been changed on GitHub.
6. `gh api -X POST repos/T-Schill/pixel-lab/pages -f build_type=workflow` — starts with Tim's yes and the T-Schill login active; ends with the API reporting `build_type` `workflow`. No site is published yet, because `preview.yml` is not on `main`.
7. After this Milestone merges to `main` (outside this Task) — `preview.yml` runs on that push and publishes for the first time.

**Task Verification:**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
ERROR_COUNT=0
test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then echo "  PASS: $name"; else echo "  FAIL: $name"; ERROR_COUNT=$((ERROR_COUNT + 1)); fi
}
pnpm_run() { if command -v pnpm > /dev/null 2>&1; then pnpm "$@"; else corepack pnpm "$@"; fi; }
serve_and_fetch() {
    local port=8123 pid ok=1 dir name asset
    node node_modules/vite/bin/vite.js preview --port "$port" --bypass-lock > /dev/null 2>&1 &
    pid=$!
    for _ in $(seq 1 40); do
        if curl -fsS "http://localhost:$port/" > /dev/null 2>&1; then ok=0; break; fi
        sleep 0.25
    done
    if [ "$ok" -eq 0 ]; then
        for dir in site/*/; do
            name="$(basename "$dir")"
            curl -fsS "http://localhost:$port/$name/" > /dev/null 2>&1 || ok=1
            asset="$(grep -o 'src="\./[^"]*\.js"' "$dir/index.html" | head -1 | sed 's/^src="\.\///; s/"$//')"
            if [ -n "$asset" ]; then curl -fsS "http://localhost:$port/$name/$asset" > /dev/null 2>&1 || ok=1; else ok=1; fi
        done
    fi
    kill "$pid" > /dev/null 2>&1 || true
    return "$ok"
}

echo "=== Task Verification: LAB.1.3.1 ==="
test_condition "root scripts site and site:serve exist" node -e "const s=require('./package.json').scripts;process.exit(s.site&&s['site:serve']?0:1)"
test_condition "the site build has tests" test -f scripts/build-site.test.mjs
test_condition "site:serve runs Vite's preview server with the lab's settings" bash -c 'grep -q "\"site:serve\": \"vite preview\"" package.json && test -f vite.config.mjs'
test_condition "the script tests pass" node --test "scripts/**/*.test.mjs"
test_condition "pnpm site builds and assembles the site" pnpm_run site
test_condition "the site has an index and the hello-world game" bash -c 'test -f site/index.html && test -f site/hello-world/index.html'
test_condition "the index links to hello-world with a relative link" grep -q 'href="./hello-world/"' site/index.html
test_condition "the game page uses no root-absolute file paths" bash -c 'test -f site/hello-world/index.html && ! grep -Eq "(src|href)=\"/" site/hello-world/index.html'
test_condition "the local server returns the index, each game page and each game script" serve_and_fetch
test_condition "site/ is ignored by git" git check-ignore -q site
test_condition "the preview workflow triggers on main only" bash -c 'grep -q "branches: \[main\]" .github/workflows/preview.yml && ! grep -q "pull_request" .github/workflows/preview.yml'
test_condition "the deploy job is limited to main and has the Pages permissions" bash -c 'grep -q "refs/heads/main" .github/workflows/preview.yml && grep -q "pages: write" .github/workflows/preview.yml && grep -q "id-token: write" .github/workflows/preview.yml'
test_condition "the preview workflow creates no probe game" bash -c 'test -f .github/workflows/preview.yml && ! grep -q "new-game" .github/workflows/preview.yml'
test_condition "the check job assembles the site and uploads it" bash -c 'grep -q "build-site.mjs" .github/workflows/ci.yml && grep -q "upload-artifact" .github/workflows/ci.yml'
test_condition "GitHub Pages is on and deploys from a workflow" bash -c 'test "$(gh api repos/T-Schill/pixel-lab/pages --jq .build_type)" = "workflow"'
test_condition "README gives the preview address" grep -q "t-schill.github.io/pixel-lab" README.md
test_condition "AGENTS.md mentions the site command" grep -q "pnpm site" AGENTS.md

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- The pull request body says what the browser showed for the index and for each game, or says no browser was available
- Tim's approval to turn Pages on was given in the session before the command ran
- Each action version in the two workflows was read from that action's latest release

---

### Phase LAB.1.4: Quest cards and Claude commands

**Deliverables:**
- [x] `quests/` with a README for the learner and her first card
- [x] `harness/guides/quest-cards.md`, the format and the writing rules
- [x] `scripts/check-quests.mjs` with tests, run by the `check` job
- [x] Four Claude commands as project skills: `quest-draft`, `hint-tiers`, `review-her-branch`, `explain-for-kids`
- [x] `README.md` and `AGENTS.md` describe them

**Implementation Details:**
- This Phase has two Tasks. LAB.1.4.2 depends on LAB.1.4.1, because two commands write cards in the format the first Task fixes.
- **The card format.** A card is a Markdown file at `quests/module-<N>/<slug>.md`, where N is the module number from `research/learning-path-research.md` (Module sequence). In order:
  1. a title line, `# Quest: <name>`;
  2. a line starting `**Goal:**`, one sentence in her words ("When I press SPACE, the cat jumps");
  3. `## Done when`, with at least one `- [ ]` item;
  4. `## Predict first`, with at least one line: a question she answers before touching code;
  5. `## Hints`, with exactly three `<details>` blocks whose summaries are `Hint 1`, `Hint 2`, `Hint 3`, in that order. Hint 1 is a question, Hint 2 points to where to look, Hint 3 is a near-solution in words. No hint contains a fenced code block;
  6. `## Stretch`, optional.
  `<details>` blocks fold closed in VS Code's Markdown preview and on GitHub, so she opens a hint only when she chooses to.
- Details for each file are in the Task blocks below.

**Spec Updates:**
- `harness/specs/lab/checks.md`:
  - `ADDS CHECKS-new-quest-format` — IF a Markdown file under `quests/`, other than a `README.md`, does not follow the card format in `harness/guides/quest-cards.md`, THEN the `check` job SHALL fail and name the file and the rule it breaks.
  - `ADDS CHECKS-new-quest-hints-are-words` — IF a hint in a quest card contains a fenced code block, THEN the `check` job SHALL fail and name the file and the hint.

**Review Tool Updates:**
- N/A — project does not use automated review tools

**Phase Verification:**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
ERROR_COUNT=0
test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then echo "  PASS: $name"; else echo "  FAIL: $name"; ERROR_COUNT=$((ERROR_COUNT + 1)); fi
}
pnpm_run() { if command -v pnpm > /dev/null 2>&1; then pnpm "$@"; else corepack pnpm "$@"; fi; }

echo "=== Phase Verification: LAB.1.4 ==="
test_condition "the first card and the quests README exist" bash -c 'test -f quests/README.md && test -f quests/module-1/start-your-first-game.md'
test_condition "the quest-card guide exists" test -f harness/guides/quest-cards.md
test_condition "every card passes the format check" node scripts/check-quests.mjs
test_condition "the script tests pass" node --test "scripts/**/*.test.mjs"
test_condition "the check job runs the format check" grep -q "check-quests.mjs" .github/workflows/ci.yml
for skill in quest-draft hint-tiers review-her-branch explain-for-kids; do
    test_condition "the $skill command exists" test -f ".claude/skills/$skill/SKILL.md"
done
test_condition "AGENTS.md lists the four commands" bash -c 'for s in quest-draft hint-tiers review-her-branch explain-for-kids; do grep -q "$s" AGENTS.md || exit 1; done'
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass" pnpm_run test
test_condition "build passes" pnpm_run build

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Commit Message Template:**
```
feat(lab): quest cards and the parent's Claude commands

- quests/ with the card format, a README and the first card
- quest-card guide and a format check in the check job
- four project skills: quest-draft, hint-tiers, review-her-branch, explain-for-kids
Phase LAB.1.4 complete
```

**Success Criteria:**
- [x] The first card exists and passes the format check
- [x] A card that breaks the format, or puts code in a hint, fails the check by file and rule (proved by the script's tests)
- [x] The `check` job runs the format check
- [x] The four commands exist and point at `AGENTS.md` for the teaching rules
- [x] `pnpm typecheck`, `pnpm test` and `pnpm build` pass at the root

#### Task LAB.1.4.1: Card format, format check and the first card

Fixes what a quest card looks like, checks it in CI, and gives the learner her first quest.

**Deliverables:**
- [x] `harness/guides/quest-cards.md`
- [x] `quests/README.md`
- [x] `quests/module-1/start-your-first-game.md`
- [x] `scripts/check-quests.mjs` and `scripts/check-quests.test.mjs`
- [x] Root script `check-quests`; a step in the `check` job
- [x] `README.md` shows `quests/`, links to the first card, and says where things stand

Implementation notes:
- **`harness/guides/quest-cards.md`**, for the parent and for agents: the format above with one complete example; the three hint tiers and what each is for (`research/learning-path-research.md`, Supporting practices); one concept per card, with the first card of module 1 named as the one exception (amended 2026-12-21); "done when" items she can tick herself; the predict-first question comes before any change; the card speaks to her as "you" and names nobody; how to run the check.
- **`quests/README.md`**, for the learner, short: what a quest is, tick the boxes as you go, answer the predict question first, try for ten to fifteen minutes and use the debugging steps before opening Hint 1, open hints one at a time.
- **The first card** is module 1 ("Runs a game from the terminal, changes a value, commits it"). Goal: your own game runs, and you changed how it plays. Done-when items: made a game with `pnpm new-game`, ran it with `pnpm dev`, changed `speed` in `src/scenes/GameScene.ts` and saw the difference, made a branch, committed the game folder together with `pnpm-lock.yaml`, pushed the branch. Predict first: what will happen to the square if `speed` is doubled? Hints follow the three tiers. Stretch: change `POINTS_PER_STAR` in `src/rules/score.ts`, run `pnpm test`, and explain why a test still passes.
- **`scripts/check-quests.mjs`**, called as `node scripts/check-quests.mjs [folder]` with `quests` as the default folder: checks every `.md` file below the folder except files named `README.md`, against the six format rules and the path rule (`module-<N>/<slug>.md`, slug in lowercase letters, digits and hyphens). Prints one line per problem, giving the file and the rule in plain words, and exits 1 if there is any; otherwise prints how many cards passed and exits 0. A folder with no cards passes. Files with Windows line endings (CRLF) are read the same as files with Unix ones; git on Tim's PC checks text files out with CRLF.
- **`scripts/check-quests.test.mjs`** (`node:test`), with cards written to a temp folder: a good card passes; each broken rule fails with the rule named (no title, no goal, no done-when item, no predict line, two hints, hints out of order, a code block inside a hint, a file outside a `module-<N>` folder); a `README.md` is skipped; a card without `## Stretch` passes; a good card saved with CRLF line endings passes.
- **Root `package.json`:** `"check-quests": "node scripts/check-quests.mjs"`.
- **`ci.yml`:** add a step that runs `node scripts/check-quests.mjs`.
- **`README.md`:** the folder tree gains `quests/`, `templates/`, `scripts/` and `harness/`; a line links to the first card (`quests/module-1/start-your-first-game.md`); "Where it's at" says what LAB.1 built; the line saying more folders come later is brought up to date.

**Loop:** `generate-test-repair`

**Trace:** n/a

**Files Owned:**
- `harness/guides/quest-cards.md` — the format and writing rules
- `quests/README.md` — how cards work, for the learner
- `quests/module-1/start-your-first-game.md` — the first card
- `scripts/check-quests.mjs` — the format check
- `scripts/check-quests.test.mjs` — its tests
- `package.json` — root `check-quests` script
- `.github/workflows/ci.yml` — runs the check
- `README.md` — layout and status

**Task Verification:**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
ERROR_COUNT=0
test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then echo "  PASS: $name"; else echo "  FAIL: $name"; ERROR_COUNT=$((ERROR_COUNT + 1)); fi
}
bad_card_fails() {
    local dir ok=0
    dir="$(mktemp -d)"
    mkdir -p "$dir/module-1"
    printf '# Quest: Broken\n\n**Goal:** It has only two hints.\n\n## Done when\n- [ ] Something\n\n## Predict first\nWhat happens?\n\n## Hints\n<details><summary>Hint 1</summary>A question?</details>\n<details><summary>Hint 2</summary>Look here.</details>\n' > "$dir/module-1/broken.md"
    if [ ! -f scripts/check-quests.mjs ] || node scripts/check-quests.mjs "$dir"; then ok=1; fi
    rm -rf "$dir"
    return "$ok"
}

echo "=== Task Verification: LAB.1.4.1 ==="
test_condition "the guide exists and describes the three hints" bash -c 'test -f harness/guides/quest-cards.md && grep -q "Hint 3" harness/guides/quest-cards.md'
test_condition "the quests README exists" test -f quests/README.md
test_condition "the first card exists" test -f quests/module-1/start-your-first-game.md
test_condition "the first card uses the new-game command" grep -q "pnpm new-game" quests/module-1/start-your-first-game.md
test_condition "every card passes the format check" node scripts/check-quests.mjs
test_condition "a card with two hints fails the check" bad_card_fails
test_condition "the format check has tests" test -f scripts/check-quests.test.mjs
test_condition "the script tests pass" node --test "scripts/**/*.test.mjs"
test_condition "the root check-quests script exists" node -e "process.exit(require('./package.json').scripts['check-quests']?0:1)"
test_condition "the check job runs the format check" grep -q "check-quests.mjs" .github/workflows/ci.yml
test_condition "README links to the first card" grep -q "quests/module-1/start-your-first-game.md" README.md

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- The script's tests cover every broken-rule case listed above
- Every hint on the first card is words, and Hint 3 stops short of giving code
- The first card and the quests README name nobody

---

#### Task LAB.1.4.2: The parent's four Claude commands

Gives Tim the commands he uses to prepare lessons, each bound to the teaching rules.

**Deliverables:**
- [x] `.claude/skills/quest-draft/SKILL.md`
- [x] `.claude/skills/hint-tiers/SKILL.md`
- [x] `.claude/skills/review-her-branch/SKILL.md`
- [x] `.claude/skills/explain-for-kids/SKILL.md`
- [x] `AGENTS.md` lists the commands and the quest check

Implementation notes:
- **Format.** Claude Code recommends project skills at `.claude/skills/<name>/SKILL.md` for new custom commands; the folder name is the command name (Claude Code docs, skills page: https://code.claude.com/docs/en/skills.md). Open that page's frontmatter reference before writing and use only fields it lists. Each file needs at least `name` and `description`, and takes what Tim types through `$ARGUMENTS`.
- Every command starts by telling Claude to follow the teaching rules in `AGENTS.md`. It does not restate them.
- **`quest-draft <module> <topic>`**: drafts one card in `quests/module-<N>/` following `harness/guides/quest-cards.md`, runs `node scripts/check-quests.mjs`, and shows Tim the card. It writes the card file only.
- **`hint-tiers <where she is stuck>`**: writes three hints for the situation Tim describes (a question, where to look, a near-solution in words) as text for Tim. It follows the same guide and writes no file unless Tim asks for the hints to go on a card.
- **`review-her-branch <branch>`**: reads the difference between `main` and the branch under `games/`, and writes notes for Tim: what she did, two or three questions to ask her that test understanding, and one improvement to suggest. It changes no file and writes no corrected code.
- **`explain-for-kids <concept>`**: explains one concept for Tim to relay, with a comparison to the Scratch idea she already knows (`research/learning-path-research.md`, Skills map) and one question he can ask her to check it landed.
- **`AGENTS.md`:** a layout line for `quests/`, a layout line for `.claude/skills/` that names the four commands and points at each skill's own description, and the quest check under how to verify. (Amended 2026-12-21: this was first a separate "Commands for the parent" list with one line each. It repeated the skills' descriptions, so it was folded into the layout line.)
- **Dry run.** Follow `quest-draft`'s steps by hand once to write a throwaway card into a temp folder, run `node scripts/check-quests.mjs <that folder>`, confirm it passes, and delete it. Do not commit it.

**Loop:** `generate-test-repair`

**Depends-on:** LAB.1.4.1

**Trace:**
1. Tim types `/quest-draft 2 move with arrow keys` — starts in a Claude Code session at the repo root on a branch; `harness/guides/quest-cards.md` and `scripts/check-quests.mjs` exist (LAB.1.4.1).
2. Claude reads `AGENTS.md` and the guide — both files exist; the rules load.
3. Claude writes `quests/module-2/<slug>.md` — `quests/module-2/` may not exist yet and is created; nothing under `games/` is touched.
4. Claude runs `node scripts/check-quests.mjs` — the new card is on disk; the check passes or names the rule to fix.
5. Claude shows Tim the card — the file is uncommitted; Tim edits or commits it.

**Files Owned:**
- `.claude/skills/quest-draft/SKILL.md` — the quest-draft command
- `.claude/skills/hint-tiers/SKILL.md` — the hint-tiers command
- `.claude/skills/review-her-branch/SKILL.md` — the review-her-branch command
- `.claude/skills/explain-for-kids/SKILL.md` — the explain-for-kids command
- `AGENTS.md` — lists the commands

**Task Verification:**

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
ERROR_COUNT=0
test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then echo "  PASS: $name"; else echo "  FAIL: $name"; ERROR_COUNT=$((ERROR_COUNT + 1)); fi
}

echo "=== Task Verification: LAB.1.4.2 ==="
for skill in quest-draft hint-tiers review-her-branch explain-for-kids; do
    file=".claude/skills/$skill/SKILL.md"
    test_condition "$skill exists" test -f "$file"
    test_condition "$skill starts with frontmatter" bash -c "test \"\$(head -1 '$file' | tr -d '\r')\" = '---'"
    test_condition "$skill has a matching name and a description" bash -c "grep -q '^name: $skill' '$file' && grep -q '^description: ' '$file'"
    test_condition "$skill points at AGENTS.md" grep -q "AGENTS.md" "$file"
    test_condition "AGENTS.md lists $skill" grep -q "$skill" AGENTS.md
done
test_condition "quest-draft follows the guide and runs the check" bash -c 'grep -q "harness/guides/quest-cards.md" .claude/skills/quest-draft/SKILL.md && grep -q "check-quests.mjs" .claude/skills/quest-draft/SKILL.md'
test_condition "hint-tiers follows the guide" grep -q "harness/guides/quest-cards.md" .claude/skills/hint-tiers/SKILL.md
test_condition "AGENTS.md mentions the quest check" grep -q "check-quests" AGENTS.md
test_condition "the skills are not ignored by git, and the personal settings file is not tracked" bash -c '! git check-ignore -q .claude/skills/quest-draft/SKILL.md && ! git ls-files --error-unmatch .claude/settings.local.json'

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- The dry run produced a card that passed the format check, and the card was deleted
- No command tells Claude to write or change anything under `games/`
- The pull request body suggests Tim try each command once before merging

---

## Milestone Verification Script

The script lives at `.formwork/plans/active/game-lab-foundation/verify/verify-milestone-lab-1.sh`, written with this plan. It moves with the plan folder when the Initiative completes. Because LAB.2 and LAB.3 follow, LAB.1 closes in place: close-out runs it with `--pre-move`, and the moved-state check is proved when the Initiative's folder finally moves.

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

ERROR_COUNT=0
PRE_MOVE=0
for arg in "$@"; do
    case "$arg" in
        --pre-move) PRE_MOVE=1 ;;
        *) echo "FATAL: unrecognized argument $arg" >&2; exit 1 ;;
    esac
done

test_condition() {
    local name="$1"; shift
    if "$@" > /dev/null 2>&1; then
        echo "  PASS: $name"
    else
        echo "  FAIL: $name"
        ERROR_COUNT=$((ERROR_COUNT + 1))
    fi
}

pending() {
    echo "  PENDING: $1"
}

pnpm_run() { if command -v pnpm > /dev/null 2>&1; then pnpm "$@"; else corepack pnpm "$@"; fi; }

probe_new_game() {
    local name="zz-verify-probe" backup ok=0
    backup="$(mktemp)"
    cp pnpm-lock.yaml "$backup"
    pnpm_run new-game "$name" \
        && test -f "games/$name/package.json" \
        && pnpm_run install --frozen-lockfile \
        && pnpm_run --filter "$name" typecheck \
        && pnpm_run --filter "$name" test \
        && pnpm_run --filter "$name" build \
        || ok=1
    rm -rf "games/$name"
    cp "$backup" pnpm-lock.yaml
    rm -f "$backup"
    pnpm_run install --frozen-lockfile > /dev/null 2>&1 || ok=1
    return "$ok"
}

serve_and_fetch() {
    local port=8123 pid ok=1 dir name asset
    node node_modules/vite/bin/vite.js preview --port "$port" --bypass-lock > /dev/null 2>&1 &
    pid=$!
    for _ in $(seq 1 40); do
        if curl -fsS "http://localhost:$port/" > /dev/null 2>&1; then ok=0; break; fi
        sleep 0.25
    done
    if [ "$ok" -eq 0 ]; then
        for dir in site/*/; do
            name="$(basename "$dir")"
            curl -fsS "http://localhost:$port/$name/" > /dev/null 2>&1 || ok=1
            asset="$(grep -o 'src="\./[^"]*\.js"' "$dir/index.html" | head -1 | sed 's/^src="\.\///; s/"$//')"
            if [ -n "$asset" ]; then curl -fsS "http://localhost:$port/$name/$asset" > /dev/null 2>&1 || ok=1; else ok=1; fi
        done
    fi
    kill "$pid" > /dev/null 2>&1 || true
    return "$ok"
}

echo "=== Milestone LAB.1 Verification ==="

echo ""
echo "Whole lab"
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass, the script tests included" pnpm_run test
test_condition "build passes" pnpm_run build

echo ""
echo "Phase LAB.1.1: Rules and ownership"
test_condition "three decision records exist, each marked Accepted" bash -c 'for f in harness/decisions/0001-phaser-4-typescript-vite.md harness/decisions/0002-pnpm-monorepo-grown-on-demand.md harness/decisions/0003-ai-is-the-parents-teaching-assistant.md; do grep -q "Accepted" "$f" || exit 1; done'
test_condition "AGENTS.md exists and CLAUDE.md imports it" bash -c 'test -f AGENTS.md && grep -qx "@AGENTS.md" CLAUDE.md'
test_condition "hello-world lives in examples/ and not in games/" bash -c 'test -f examples/hello-world/package.json && test ! -e games/hello-world'
test_condition "games/README.md exists" test -f games/README.md

echo ""
echo "Phase LAB.1.2: New-game template"
test_condition "the template exists" test -f templates/new-game/package.json
test_condition "a probe game is created, installs frozen, and passes typecheck, test and build" probe_new_game
test_condition "a bad name is refused" bash -c 'test -f scripts/new-game.mjs && ! node scripts/new-game.mjs "Bad Name"'
test_condition "a name already in use is refused" bash -c 'test -f scripts/new-game.mjs && ! node scripts/new-game.mjs hello-world'
test_condition "the check job creates a probe game" grep -q "new-game ci-probe" .github/workflows/ci.yml
test_condition "no probe game is left in games/" bash -c 'test ! -e games/zz-verify-probe && test ! -e games/ci-probe'

echo ""
echo "Phase LAB.1.3: Preview site"
test_condition "pnpm site builds and assembles the site" pnpm_run site
test_condition "the site has an index and the hello-world game" bash -c 'test -f site/index.html && test -f site/hello-world/index.html'
test_condition "the local server returns the index, each game page and each game script" serve_and_fetch
test_condition "the check job assembles the site" grep -q "build-site.mjs" .github/workflows/ci.yml
test_condition "the preview workflow publishes from main only" bash -c 'grep -q "branches: \[main\]" .github/workflows/preview.yml && ! grep -q "pull_request" .github/workflows/preview.yml && grep -q "refs/heads/main" .github/workflows/preview.yml'
test_condition "GitHub Pages is on and deploys from a workflow" bash -c 'test "$(gh api repos/T-Schill/pixel-lab/pages --jq .build_type)" = "workflow"'

echo ""
echo "Phase LAB.1.4: Quest cards and Claude commands"
test_condition "the first card exists" test -f quests/module-1/start-your-first-game.md
test_condition "every card passes the format check" node scripts/check-quests.mjs
test_condition "the check job runs the format check" grep -q "check-quests.mjs" .github/workflows/ci.yml
test_condition "the quest-card guide exists" test -f harness/guides/quest-cards.md
test_condition "the four commands exist and point at AGENTS.md" bash -c 'for s in quest-draft hint-tiers review-her-branch explain-for-kids; do grep -q "AGENTS.md" ".claude/skills/$s/SKILL.md" || exit 1; done'

echo ""
echo "Specs"
if [ "$PRE_MOVE" -eq 1 ] && [ ! -e harness/specs/lab ]; then
    pending "the three lab specs exist (close-out creates them from the Spec Updates lines)"
else
    test_condition "the three lab specs exist" bash -c 'test -f harness/specs/lab/new-game.md && test -f harness/specs/lab/checks.md && test -f harness/specs/lab/preview.md'
fi

echo ""
echo "Close-out: verify-asserts-moved"
if [ "$PRE_MOVE" -eq 1 ]; then
    pending "plan folder moved to .formwork/plans/completed/game-lab-foundation/"
else
    test_condition "plan folder moved to .formwork/plans/completed/game-lab-foundation/" bash -c 'test -f .formwork/plans/completed/game-lab-foundation/milestone-1.md && test -d .formwork/plans/completed/game-lab-foundation/research && test -d .formwork/plans/completed/game-lab-foundation/verify && test ! -e .formwork/plans/active/game-lab-foundation'
fi

if [ "$ERROR_COUNT" -eq 0 ]; then
    echo ""
    echo "All checks passed."
else
    echo ""
    echo "$ERROR_COUNT check(s) failed."
    exit 1
fi
```

Close-out runs this script twice. The first run comes before the spec files exist, so with `--pre-move` the specs check reports PENDING while `harness/specs/lab/` is absent. Close-out then creates the specs from the Spec Updates lines, and the second run tests them for real.

## Files to Create/Modify

| File | Action | Phase | Purpose |
|------|--------|-------|---------|
| `harness/decisions/0001-phaser-4-typescript-vite.md` | Create | LAB.1.1 | ADR-001, amended at extraction |
| `harness/decisions/0002-pnpm-monorepo-grown-on-demand.md` | Create | LAB.1.1 | ADR-002, amended at extraction |
| `harness/decisions/0003-ai-is-the-parents-teaching-assistant.md` | Create | LAB.1.1 | ADR-003 |
| `AGENTS.md` | Create | LAB.1.1 | Rules for agents; later Phases add lines |
| `CLAUDE.md` | Create | LAB.1.1 | Imports `AGENTS.md` |
| `examples/hello-world/` | Move | LAB.1.1 | From `games/hello-world/` |
| `games/README.md` | Create | LAB.1.1 | The learner's folder signpost, written once in its final form |
| `pnpm-workspace.yaml` | Modify | LAB.1.1 | Add `examples/*` |
| `pnpm-lock.yaml` | Modify | LAB.1.1, LAB.1.3 | Follows the move; gains the root's Vite entry |
| `package.json` | Modify | LAB.1.1, LAB.1.2, LAB.1.3, LAB.1.4 | Root scripts: `test`, `new-game`, `dev`, `site`, `site:serve`, `check-quests`; Vite as a dev dependency |
| `.github/workflows/ci.yml` | Modify | LAB.1.1, LAB.1.2, LAB.1.3, LAB.1.4 | Probe game, site, quest check |
| `README.md` | Modify | LAB.1.1, LAB.1.2, LAB.1.3, LAB.1.4 | Layout, run instructions, preview address, status |
| `templates/new-game/` | Create | LAB.1.2 | What `new-game` copies |
| `scripts/new-game.mjs`, `.test.mjs` | Create | LAB.1.2 | Create a game |
| `scripts/dev.mjs`, `.test.mjs` | Create | LAB.1.2 | Run one game from the root |
| `scripts/build-site.mjs`, `.test.mjs` | Create | LAB.1.3 | Assemble the preview site |
| `vite.config.mjs` | Create | LAB.1.3 | Settings for `pnpm site:serve` (Vite's preview server) |
| `.gitignore` | Modify | LAB.1.3 | Ignore `site/` |
| `.github/workflows/preview.yml` | Create | LAB.1.3 | Publish on merge to `main` |
| `harness/guides/quest-cards.md` | Create | LAB.1.4 | Card format and writing rules |
| `quests/README.md` | Create | LAB.1.4 | How cards work, for the learner |
| `quests/module-1/start-your-first-game.md` | Create | LAB.1.4 | Her first card |
| `scripts/check-quests.mjs`, `.test.mjs` | Create | LAB.1.4 | Card format check |
| `.claude/skills/{quest-draft,hint-tiers,review-her-branch,explain-for-kids}/SKILL.md` | Create | LAB.1.4 | The parent's four commands |
| `harness/specs/lab/new-game.md`, `checks.md`, `preview.md` | Create | Close-out | Born from the Spec Updates lines |
| `.formwork/plans/active/game-lab-foundation/verify/verify-milestone-lab-1.sh` | Create | Planning | Milestone verification (co-located with the plan) |
| `.gitattributes` | Create | Planning | Keep `.sh` files with Unix line endings on Windows |

## Risk & Mitigation

| Risk | Mitigation |
|------|------------|
| Agent modifies files outside Phase scope | Explicit file lists in each Task; `Files Owned` on the two-Task Phases |
| An agent commit lands under `games/` during this Milestone | No Phase's file list includes `games/` after the move in LAB.1.1, and `AGENTS.md` tells an agent to leave the folder alone unless the parent asks. Nothing enforces it (amended 2026-12-21). Tim reviews every pull request |
| `new-game` leaves the lockfile in a state CI rejects | The script updates the lockfile itself; the `check` job repeats a frozen install after creating the probe game; the template pins the same versions as `hello-world` so no new package is resolved |
| The first publish fails after merge because Pages is off or an action version is wrong | Pages is turned on in LAB.1.3 and checked by the verification script. Action versions are read from each action's latest release. The live site is not a gate (Tim, 2026-12-20); a failure is fixed in a small follow-up |
| A verification run leaves a probe game or a changed lockfile behind | The probe function always removes the folder and restores the lockfile, and a separate check confirms nothing is left |
| Shell scripts break on Windows because of line endings | `.gitattributes` keeps `.sh` files with Unix line endings |
| The quest format turns out too strict once Tim writes real cards | The format lives in one guide and one script. Changing it later is a small change with its own spec line; LAB.2 writes the first full decks and will show it |
| Claude Code's skill or settings format has changed since planning | The Tasks name the doc page to open before writing, and say not to rely on this plan's wording for field names |

## Definition of Done

**In-PR bookkeeping (staged in the integration PR before merge):**
- [x] All Phases complete and committed (pull requests 5, 6, 8 and 9, merged into `milestone/lab-1` on 2026-12-21)
- [x] The plan was reviewed with formwork-review-plan before Phase 1, or the review was explicitly declined (reviewed in a fresh context on 2026-12-20; its eleven findings were applied the same day, before any Phase started)
- [x] `.formwork/plans/active/game-lab-foundation/verify/verify-milestone-lab-1.sh --pre-move` passes with zero failures, and on the run after the specs are created the specs check is a PASS, not PENDING (the moved-state check stays PENDING until the Initiative's folder moves)
- [x] All spec files listed across Phase Spec Updates sections are updated: `harness/specs/lab/new-game.md`, `checks.md` and `preview.md` exist
- [x] All deltas authored in Phase Spec Updates sections are merged — no unexecuted deltas remain
- [x] Review tool configs: not applicable
- [x] Project build checks pass (`pnpm typecheck`, `pnpm test`, `pnpm build`)
- [x] Every manual check below is ticked by Tim (all six, 2026-12-22)
- [x] This Milestone is marked complete in place. The plan folder stays in `.formwork/plans/active/` because LAB.2 and LAB.3 remain; it moves when the Initiative finishes
- [x] The Initiative's Milestone Document Index shows LAB.1 as Complete

**Manual checks (Tim does these by hand and ticks them; close-out waits for them):**

None of these needs code from this Milestone, so they can be done at any time.

- [x] Her laptop's toolchain runs a game (`hello-world` starts with `pnpm dev`) (Tim, 2026-12-22)
- [x] Her GitHub account is a collaborator on the repo, and her commits show her handle and no personal email (confirmed 2026-12-22)
- [x] A push to `main` from her laptop is rejected (Tim, 2026-12-22)
- [x] One branch-to-pull-request round trip works: she pushes a branch, a pull request is opened for it, the `check` job runs (confirmed 2026-12-22 on pull request 11)
- [x] Tim's GitHub account keeps its email private (confirmed 2026-12-20: the merge commit of pull request 4 carries the noreply address; tick after one more look) (Tim, 2026-12-22)
- [x] Tim has read and installed the Phaser agent skills on his own PC. They are third-party instructions and are not committed here (Tim, 2026-12-22)

If the fallback flow is ever used (Tim syncs her branches by hand), this list is rewritten.

**Post-merge (operational — not a DoD gate):** after the integration PR merges into `main`, the preview workflow publishes for the first time. Open `https://t-schill.github.io/pixel-lab/` and look. If it failed, fix it in a small follow-up; this does not reopen the Milestone. There is no skill or methodology build to redeploy in this repo.

**Close-out record (2026-12-21):**

- **Manual checks.** The six manual checks above were not ticked when close-out was staged. Tim ticks them, and the "Every manual check" item, in the integration pull request before he merges it. Done 2026-12-22: all six are ticked, and so is that item.
- **Specs born from the Spec Updates lines**, with the IDs each line was given:
  - `harness/specs/lab/checks.md`: `CHECKS-new-ci-runs` → CHECKS-001, `CHECKS-new-no-result-without-pr` → CHECKS-002, `CHECKS-new-scripts-tested` → CHECKS-003, `CHECKS-new-template-probe` → CHECKS-004, `CHECKS-new-site-builds` → CHECKS-005, `CHECKS-new-quest-format` → CHECKS-006, `CHECKS-new-quest-hints-are-words` → CHECKS-007.
  - `harness/specs/lab/new-game.md`: `NEWGAME-new-create` → NEWGAME-001, `NEWGAME-new-lockfile` → NEWGAME-002, `NEWGAME-new-works-unedited` → NEWGAME-003, `NEWGAME-new-refuse` → NEWGAME-004, `NEWGAME-new-next-steps` → NEWGAME-005, `NEWGAME-new-dev` → NEWGAME-006, `NEWGAME-new-dev-list` → NEWGAME-007, `NEWGAME-new-inv-copy` → NEWGAME-INV-1.
  - `harness/specs/lab/preview.md`: `PREVIEW-new-site` → PREVIEW-001, `PREVIEW-new-subfolder` → PREVIEW-002, `PREVIEW-new-missing-build` → PREVIEW-003, `PREVIEW-new-empty-games` → PREVIEW-004, `PREVIEW-new-serve` → PREVIEW-005, `PREVIEW-new-publish` → PREVIEW-006, `PREVIEW-new-main-only` → PREVIEW-007.
  - All 22 lines are merged. None is left unexecuted.
- **Checks that outlive this plan.** None was added. Everything in the verify script that guards against a real regression already runs for good: the script tests under `scripts/`, and the probe game, site and quest steps of the `check` job. The rest of the verify script proves facts about this Milestone (a file exists, a setting is on) and retires with the plan. This follows Tim's choice on 2026-12-21 to keep enforcement light.
- **For the LAB.2 planner:** one note under the Initiative's Milestone Document Index.

## Agent Instructions

At the start of each session working on this Milestone:

1. Run the Starting State Verification to confirm prerequisites.
2. Check `git log` to identify the last completed Phase commit.
3. Begin at the next incomplete Phase. The order is LAB.1.1, LAB.1.2, LAB.1.3, LAB.1.4.
4. Work one Phase at a time. Do not start the next until Phase verification passes. Commit at each Phase boundary with the Phase's commit message template.
5. Do not modify files outside the current Phase's Implementation Details and Task file lists.
6. If you find a conflict with the Initiative document, stop and surface it in that turn. A conflict is not approval to proceed on your own reading.
7. After the final Phase, run the Milestone Verification Script with `--pre-move`, then stage close-out (mark the Milestone complete in place, tick the Definition of Done, update the Initiative index) in the integration PR before opening it. Only that PR carries close-out.

Rules particular to this repo:

- Read the Milestone Constraints and Grounding sections before the first edit.
- Commits, pushes and pull requests are made as `formwork-bot`. The Grounding table says how: the session's environment covers git, and a `gh` command made as the bot sets `GH_TOKEN` for that one command. Do not switch the active `gh` account, and never print or store a token. Admin calls need Tim: ask in the session first.
- After LAB.1.1, change nothing under `games/`. Never commit a game there.
- Use `corepack pnpm …` where a bare `pnpm` is missing.
- The learner is "the learner" in everything you write. Her school, an address, contact details and photos never go in this repo.
- Verification blocks in this document are frozen. Changing one needs a declared amendment in the commit body.

## Phase Sequence

| Order | Phase | Key Deliverables |
|-------|-------|-----------------|
| 1 | LAB.1.1: Rules and ownership | `AGENTS.md`, decision records, `examples/` |
| 2 | LAB.1.2: New-game template | `templates/new-game/`, `pnpm new-game`, `pnpm dev <name>`, the CI probe game |
| 3 | LAB.1.3: Preview site | `pnpm site`, `pnpm site:serve`, the site in CI, the publish workflow, Pages on |
| 4 | LAB.1.4: Quest cards and Claude commands | Card format, guide, format check, first card, four commands |

What each boundary after the first buys: LAB.1.2 is a pull request of its own because the template is the code the learner will type into, and it deserves a line-by-line read; LAB.1.3 is the only Phase that changes a setting outside the repo, so it gets its own merge commit and cannot hold up the template; LAB.1.4 is teaching text, read with a different eye from infrastructure, in a fresh context.

Commit at each Phase boundary. Do not batch multiple Phases into one commit.

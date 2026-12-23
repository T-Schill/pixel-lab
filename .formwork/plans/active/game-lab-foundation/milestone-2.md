# Milestone LAB.2: First steps (modules 0–2)

**Initiative:** LAB, Game lab foundation ([`initiative.md`](./initiative.md))
**Status:** Complete (2026-12-23). Closed in place: the plan folder stays in `active/` until the Initiative finishes.

## Overview

LAB.1 gave the learner a place to work: a starter game, a preview site and one quest card. This Milestone gives her something to do there. It builds the materials for modules 0 to 2, so that she can read and change real code, use the everyday tools, and move a character she drew.

When it is complete:

- `examples/deck-the-roofs/` is a small, playable run-and-jump game. She reads it in module 0, and later cards point at it.
- `pnpm art <game>` turns numbered PNG frames into one picture and one data file that Phaser can animate. The elf in Deck the Roofs walks with a cycle made this way.
- A drawing guide says how to set up a canvas, where frames go, and what never goes in a picture.
- `quests/` holds nine new cards across modules 0, 1 and 2, a quest list in order, and a fuller debugging checklist.

It comes now because LAB.1 is done, Tim says she is ready for module 0 (2026-12-22), and the open questions that held it up are answered. No Phase waits on the learner.

The Initiative estimated four or five Phases. This plan has three: the drawing guide lands with the tool it describes, and the worked example of loading an atlas lands inside the example game. Tim approved the breakdown on 2026-12-22.

**Branch:** `milestone/lab-2`
**Base:** `main`

## Prerequisites

- [ ] Milestone LAB.1 is complete and on `main`
- [ ] This plan is committed on `milestone/lab-2`, and the branch is pushed
- [ ] `main` is green: install with the frozen lockfile, then typecheck and test
- [ ] The original game's asset folder is beside the repo on this PC (`../sleigh-ride-phaser-handover/assets/`). LAB.2.1 copies from it, so LAB.2.1 runs on Tim's PC
- [ ] The GitHub toolchain is ready, and the session commits as `formwork-bot`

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

echo "=== Milestone LAB.2 Starting State Verification ==="

echo ""
echo "Prerequisites"
test_condition "LAB.1 is marked complete" grep -q "| LAB.1 .*| Complete" .formwork/plans/active/game-lab-foundation/initiative.md
test_condition "this plan is on the pushed milestone branch" bash -c 'git ls-tree --name-only origin/milestone/lab-2 -- .formwork/plans/active/game-lab-foundation/milestone-2.md | grep -q milestone-2.md'
test_condition "Node is 22 or newer" node -e "process.exit(+process.versions.node.split('.')[0] >= 22 ? 0 : 1)"
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass" pnpm_run test
test_condition "the original's sounds are reachable, or already copied" bash -c 'test -f ../sleigh-ride-phaser-handover/assets/sounds/christmas_cannon.mp3 || test -f examples/deck-the-roofs/public/assets/sounds/christmas_cannon.mp3'
test_condition "the GitHub toolchain is ready" node "$HOME/.formwork/scripts/gh-preconditions.mjs" --owner T-Schill --repo pixel-lab
test_condition "commits will be authored by formwork-bot" bash -c 'git var GIT_AUTHOR_IDENT | grep -q formwork-bot'
test_condition "the formwork-bot gh login is available" bash -c 'test -n "$(gh auth token --hostname github.com --user formwork-bot)"'

if [ "$ERROR_COUNT" -eq 0 ]; then
    echo ""
    echo "All prerequisites verified. Ready to begin Milestone LAB.2."
else
    echo ""
    echo "$ERROR_COUNT prerequisite(s) missing. Resolve before starting."
    exit 1
fi
```

## Architecture

```
What is new                                                          Phase

examples/deck-the-roofs/                                             LAB.2.1
  package.json, index.html, vite.config.ts, tsconfig.json
  ASSETS.md                      where each sound and drawing came from
  public/assets/
    sounds/  ornaments/  sleigh.svg     copied from outside the repo
    atlas/elf.png, elf.json      made by the art tool, never by hand  LAB.2.2
  art/elf/                       what the art tool reads              LAB.2.2
    character.json               frame size, pixel art or not
    walk/*.png                   numbered frames
  src/
    main.ts                      starts the game
    tuning.ts                    every number she might change
    level.ts                     where the ground, roofs and houses are
    sfx.ts                       plays a sound within its limits
    scenes/PlayScene.ts          builds the level and runs the round
    scenes/HudScene.ts           the score bar
    objects/Elf.ts, House.ts, Grump.ts

scripts/art.mjs, art.test.mjs    `pnpm art <game>`                    LAB.2.2
package.json                     the `art` script; `sharp`            LAB.2.2
harness/guides/art-conventions.md   how to draw for the lab           LAB.2.2
harness/specs/lab/art-pipeline.md   born at close-out
quests/module-0/, module-1/, module-2/, README.md                     LAB.2.3
```

How a drawing becomes a moving character, the same way in her games and in the example:

```
tablet ──export──> cloud folder ──copy on her laptop──> games/<game>/art/<character>/<animation>/*.png
                                                               │
                                                     pnpm art <game>
                                                               ▼
              games/<game>/public/assets/atlas/<character>.png + <character>.json
                                                               │
                                       this.load.atlas(...) in the game's scene
```

The frames and the atlas are both committed. CI and the preview site build the game and never run `pnpm art`.

## Milestone Constraints

**Milestone-scoped overrides:**
- The lab's scripts use only Node's standard library (`AGENTS.md`, Layout). `scripts/art.mjs` is the one exception: it uses `sharp`, a root dev dependency, to read, crop, resize and combine pictures. LAB.2.2 updates the `AGENTS.md` line. No other dependency is added at the root.

**Milestone-scoped invariants:**
- No Phase changes anything under `games/` or `templates/`. A probe game made to try a card is deleted, and `pnpm-lock.yaml` put back, before any commit.
- Only the cleared sounds and drawings come in from outside the repo: the six first-slice sounds, the ornaments the game shows, and the sleigh. No original source file, no handover document, no photo, and nothing that names the page the original sat on.
- The grump and the elf are the lab's own characters, not characters from a book or a film.
- One player, keyboard only. Bombs, lives, losing, the grump's attacks, particles and the level as a JSON file are slice 2 (LAB.3), even where they look easy to add.

**Cross-phase coordination:**
- **The setting names are a contract.** LAB.2.1 exports these names from `src/tuning.ts`, and the module 0 cards in LAB.2.3 use them: `gravity`, `elfRunSpeed`, `elfJumpSpeed`, `lightSpeed`, `secondsBetweenLights`, `pointsPerHit`, `pointsPerHouse`, `hitsToDecorate`, `grumpWalkSpeed`, `grumpUndoPerSecond`, `grumpSecondsAway`. Rename one only by changing both Phases' work.
- **Cards name a setting and never give its value.** Tim plays the finished game before the Milestone merges and may change any number. A card that quoted one would then be wrong.
- **LAB.2.1 ships a plain shape for the elf**, drawn in code. LAB.2.2 swaps it for the walking atlas. LAB.2.1 keeps everything about how the elf looks inside `objects/Elf.ts`, so that swap touches few files.
- **The tool owns `public/assets/atlas/`.** Nothing else is put there. A still picture the learner adds by hand goes straight into `public/assets/`, so the tool never overwrites it.
- `README.md` and `AGENTS.md` are edited by more than one Phase. Each Phase adds its own lines and leaves the others alone.
- The Milestone verification script already exists at `verify/verify-milestone-lab-2.sh`, written with this plan. Phases do not edit it. A needed change is raised with Tim.

**Supersedes research:**
1. `research/art-pipeline-research.md` (Recommended pipeline) puts raw frames in a top-level `art/raw/<character>/<animation>/` → they live in the game they belong to, `<game>/art/<character>/<animation>/`, because the tool then needs only the game's name and her art stays in her folder.
2. `research/art-pipeline-research.md` (Recommended pipeline) packs with free-tex-packer → the tool lays frames out in a plain grid with `sharp`, because every frame of a character is the same size and there is nothing to pack.
3. `research/art-pipeline-research.md` (Recommended pipeline) makes `<character>_<animation>_000.png` file names the contract → the folder names are the contract, and a frame's file may have any name with a number in it, because each drawing app numbers its frames its own way.
4. `research/art-pipeline-research.md` (Recommended pipeline) trims each frame's transparent edges → all frames of a character are cropped to one shared box, because trimming each one by itself makes the character jump about as it walks.
5. `research/example-game-adaptation-research.md` (What this changes in the plan) expects four or five Phases → three, for the reasons in the Overview.
6. `research/learning-path-research.md` (Module sequence, module 0) has her modify the Santa game's "speed, gifts, score" → she modifies Deck the Roofs: speed and jump, score, and the grump.

## Grounding

| Question | Answer | Firmness | Source | Last confirmed |
|---|---|---|---|---|
| Animation tool | She tries both FlipaClip (premium) and Krita. The guide covers both, and the art tool accepts either one's file names | decided | Tim | 2026-12-22 |
| How frames get from her tablet to her laptop | A cloud folder on both devices. She exports into it, then copies the frames into the game's `art/` folder on her laptop | decided | Tim | 2026-12-22 |
| Is she ready for module 0 | Yes. She uses the existing first card meanwhile | decided | Tim | 2026-12-22 |
| Who judges whether the game feels right | Tim, once, on the integration pull request before it merges. The Phases do not stop for it | decided | Tim | 2026-12-22 |
| Three Phases, frames inside each game's folder, `sharp` as a root dev dependency | Approved with the breakdown | decided | Tim | 2026-12-22 |
| What the example game is | Deck the Roofs, new code in the spirit of an older game, first of two slices. Full brief in `research/example-game-design.md` | decided | Tim | 2026-12-22 |
| Which outside assets may be published | The 14 sounds, the 81 ornament drawings and the sleigh. Not the photos | decided | Tim | 2026-12-22 |
| Art style (pixel art or painterly) | Not chosen, and hers to choose. It is a per-character setting, so it blocks nothing | open | Initiative Grounding | 2026-12-22 |
| The grump's name and look | Not chosen. The learner may want to design him. A plain shape until then | open | `research/example-game-adaptation-research.md` | 2026-12-22 |
| Can Krita on an Android tablet export frames | Unsure. One version of Krita's manual says frames rendered on Android are kept inside the app and deleted afterwards (https://docs.krita.org/ja/reference_manual/render_animation.html). The guide says so, and Tim tries one export from each app | open | Planner's search | 2026-12-22 |
| FlipaClip's PNG export | Transparent PNG sequences are a premium feature (https://support.flipaclip.com/article/62-saving-animations-as-a-movie). How it names the files is not documented, which is why the tool accepts any numbered name | decided | FlipaClip help page | 2026-12-22 |
| How a change is proved | `pnpm typecheck`, `pnpm test`, `pnpm build` at the root, and `pnpm site` when games change. Where a bare `pnpm` is missing, `corepack pnpm …` | decided | `AGENTS.md` | 2026-12-22 |
| Browser check when the agent has no browser, or its browser pane is hidden | Phaser stops while its page is hidden. The executor says in the pull request what it could not check, and Tim looks | preference | Carried from LAB.1 | 2026-12-22 |
| Who commits | Claude commits, pushes and opens pull requests as `formwork-bot`; Tim merges to `main`. The session's environment covers git. A `gh` command made as the bot sets `GH_TOKEN` for that one command from `gh auth token --hostname github.com --user formwork-bot`. The token is never printed or stored, and the active `gh` account is not switched | decided | Tim | 2026-12-22 |
| What stays out of the repo | Her school, the home address, contact details, photos. Documents say "the learner". No automated guard | decided | Tim | 2026-12-20 |
| Steps on her laptop | Tim does them by hand. Claude never runs there | decided | Tim | 2026-12-19 |

**Research list:** answered during planning. Checked on Tim's PC on 2026-12-22 in a scratch folder: `sharp` 0.35.6 installs with pnpm 12.30.1 with no build-script approval, needs Node 20.9 or newer, reads SVG, crops, resizes, and writes the same bytes for the same input. A fully transparent frame comes back from its trim step uncropped rather than as an error, and so does a frame drawn edge to edge, so the tool has to spot empty frames by their alpha.

## Phases

### Phase LAB.2.1: Deck the Roofs, first slice

**Deliverables:**
- [x] `examples/deck-the-roofs/`, playable from start to "all three houses decorated"
- [x] The first-slice sounds and drawings, copied in and recorded in `ASSETS.md`
- [x] Every number she might change in `src/tuning.ts`, each with a comment
- [x] `README.md` and `AGENTS.md` mention the game

**Implementation Details:**
- **Read first:** `research/example-game-design.md` in full. It is the brief for this Phase: controls, world, elf, lights, houses, grump, score, starting numbers, colours, the sound table, and how assets come in. Then the "Phaser notes that still apply" in `research/example-game-adaptation-research.md`. This plan does not repeat them.
- **Phaser is version 4.** If the local Phaser skills are present (`.claude/skills/phaser4-core`), start there, then `physics-arcade`, `scenes`, `loading-assets` and `audio-and-sound`. They also ship in the installed package, under `examples/hello-world/node_modules/phaser/skills/`.
- **Pattern to follow:** `examples/hello-world/`, for the package files, the 800 × 600 window, the comment style and the relative build base (`vite.config.ts`).
- **Where this plan adds to the brief:**
  - `src/level.ts` holds where the ground, rooftops and houses are, as typed plain data. Slice 2 moves it into a JSON file.
  - `package.json` has no `test` script and no `vitest`. Slice 1 has no rules to test outside the scenes; slice 2 adds both. `pnpm -r test` skips a package without the script.
  - Ornaments: all nine kinds in three colour pairs each (27 files).
  - The setting names are fixed (Milestone Constraints, Cross-phase coordination).
- Three Tasks, in order. Details are in the Task blocks.

**Spec Updates:**
- No requirement changes. The game is content, and the behaviour that covers it already exists (CHECKS-001, NEWGAME-006, PREVIEW-001).
- `harness/specs/lab/preview.md`: correct the Verified-by note of PREVIEW-006, which still says "Not seen yet". The first publish was seen on 2026-12-22, when LAB.1 merged: the front page and `/hello-world/` both answered 200. No requirement line changes.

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

echo "=== Phase Verification: LAB.2.1 ==="
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass" pnpm_run test
test_condition "pnpm site builds every game" pnpm_run site
test_condition "the site holds the game" test -f site/deck-the-roofs/index.html
test_condition "the site holds its sounds and drawings" bash -c 'test -f site/deck-the-roofs/assets/sounds/christmas_cannon.mp3 && test -f site/deck-the-roofs/assets/sleigh.svg && ls site/deck-the-roofs/assets/ornaments/*.svg'
test_condition "pnpm dev lists the game" bash -c 'node scripts/dev.mjs | grep -q deck-the-roofs'
test_condition "README.md and AGENTS.md mention the game" bash -c 'grep -q "deck-the-roofs" README.md && grep -q "deck-the-roofs" AGENTS.md'
test_condition "the preview spec no longer says the first publish was not seen" bash -c '! grep -q "Not seen yet" harness/specs/lab/preview.md'
test_condition "nothing under games/ or templates/ changed" bash -c 'git diff --quiet origin/main...HEAD -- games templates && test -z "$(git status --porcelain -- games templates)"'

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Commit Message Template:**
```
feat(examples): add Deck the Roofs, first slice

- an elf runs, jumps and throws lights at three houses
- a grump undoes them; decorate all three at once to finish
- first-slice sounds and drawings, recorded in ASSETS.md
Phase LAB.2.1 complete
```

**Success Criteria:**
- [x] The game can be played from start to finish with the keyboard, and R starts it again
- [x] Every setting in the contract is in `tuning.ts`, and changing one changes the game
- [x] The game builds, and appears on the assembled preview site with its sounds and drawings
- [x] `hello-world` still builds and passes its tests

#### Task LAB.2.1.1: The package and its assets

Sets up an empty game that runs, and brings the cleared files in.

**Deliverables:**
- [x] `examples/deck-the-roofs/` with its package files and an empty scene that runs
- [x] `public/assets/sounds/` (six files), `public/assets/ornaments/` (27 files), `public/assets/sleigh.svg`
- [x] `ASSETS.md`
- [x] `pnpm-lock.yaml` updated

Implementation notes:
- Copy the package files' shape from `examples/hello-world/`, keeping the same dependency versions so no new package enters the lockfile. Leave out `vitest` and the `test` script. The title is "Deck the Roofs". Run `pnpm install` and commit the lockfile.
- Copy assets from `../sleigh-ride-phaser-handover/assets/` as the brief's "Bringing the assets in" says. The six sounds: `christmas_cannon`, `decorate_stage_1`, `decorate_stage_2`, `decorate_stage_3`, `fully_decorated`, `boss_damage_light`. The ornaments: the files numbered 0, 1 and 2 of each of the nine kinds.
- Copy only by naming files. Never copy the outside folder, or a whole subfolder of it, into the repo and delete the rest afterwards.
- In `sleigh.svg`, remove every `class` attribute, and every `style` attribute that only sets an animation. They come from the original's stylesheet and do nothing in a picture. Look at the result in a browser: it must look the same.
- `ASSETS.md` is a few lines: one for the sounds (made by Tim with an AI tool for an earlier game, no third-party licence), one for the drawings (Tim's own, from the same game), each "cleared by Tim, 2026-12-22". It does not say where that game ran.
- Before committing, list the added files and look: no photo, no source file.

**Loop:** `generate-test-repair`

**Model:** standard

**Trace:** n/a

**Files Owned:**
- `examples/deck-the-roofs/package.json` — the package
- `examples/deck-the-roofs/index.html` — the page
- `examples/deck-the-roofs/vite.config.ts` — build settings
- `examples/deck-the-roofs/tsconfig.json` — TypeScript settings
- `examples/deck-the-roofs/ASSETS.md` — where the assets came from
- `examples/deck-the-roofs/src/main.ts` — a stub with an empty scene; the next Task fills it in
- `examples/deck-the-roofs/public/assets/` — sounds, ornaments, sleigh
- `pnpm-lock.yaml` — gains the new package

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
A=examples/deck-the-roofs/public/assets

echo "=== Task Verification: LAB.2.1.1 ==="
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "the game typechecks" pnpm_run --filter deck-the-roofs typecheck
test_condition "the game builds" pnpm_run --filter deck-the-roofs build
for s in christmas_cannon decorate_stage_1 decorate_stage_2 decorate_stage_3 fully_decorated boss_damage_light; do
    test_condition "sound: $s" test -s "$A/sounds/$s.mp3"
done
test_condition "six sounds and no more" bash -c "test \"\$(ls $A/sounds | wc -l)\" -eq 6"
test_condition "27 ornaments" bash -c "test \"\$(ls $A/ornaments/*.svg | wc -l)\" -eq 27"
test_condition "the sleigh has no leftover class or animation" bash -c "test -s $A/sleigh.svg && ! grep -qE 'class=|animation' $A/sleigh.svg"
test_condition "no photo-type file came in" bash -c "test -z \"\$(find $A -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.webp' \) -not -path '*/atlas/*')\""
test_condition "ASSETS.md records the clearance" grep -q "2026-12-22" examples/deck-the-roofs/ASSETS.md

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- The list of added files was read before committing, and holds only what this Task names

---

#### Task LAB.2.1.2: The elf, the lights and the houses

Makes the decorating half of the game work, with nobody undoing it yet.

**Deliverables:**
- [x] `src/main.ts`, `src/tuning.ts`, `src/level.ts`, `src/sfx.ts`
- [x] `src/scenes/PlayScene.ts`
- [x] `src/objects/Elf.ts`, `src/objects/House.ts`

Implementation notes:
- `tuning.ts` exports each setting as its own `const` with a one-line comment in plain words that says what it is and its unit. Use the contract's names. `hitsToDecorate` is a list of three numbers, one per house. Start from the brief's "Starting numbers".
- Numbers the learner has no reason to touch (ornament sizes, sound gaps, body sizes) stay in the file that uses them, named, so that `tuning.ts` is short enough to read in one go.
- With the starting gravity and jump speed, a jump rises about 123 pixels. Keep every step from ground to roof, and roof to roof, at or under about 100. Low houses, or a crate to climb, both work. Rooftops are one-way: she jumps up through them.
- `secondsBetweenLights` limits the throwing. A held Space throws a steady stream.
- Lights come from a pool (an Arcade group), and one that leaves the view or hits a house goes back to it.
- A house's meter, ornaments and stamp live in `House.ts`, behind two methods the rest of the game calls: one to decorate it, one to undo some of it. The grump uses the second in the next Task.
- `sfx.ts` holds the shortest gap and the most copies at once for each sound, from the brief's table.
- The elf is a simple shape drawn in code, not a picture file. Everything about how he looks is in `Elf.ts`.
- In development only, make the running game reachable from the browser console as `game` (`import.meta.env.DEV`), with a comment. The browser check below uses it, and so will module 8.
- Look at the ornaments against snow and pale walls. Glowing (additive) blending disappears there.

**Loop:** `generate-test-repair`

**Depends-on:** LAB.2.1.1

**Trace:** n/a

**Files Owned:**
- `examples/deck-the-roofs/src/main.ts` — starts the game
- `examples/deck-the-roofs/src/tuning.ts` — the settings
- `examples/deck-the-roofs/src/level.ts` — where things are
- `examples/deck-the-roofs/src/sfx.ts` — sounds within limits
- `examples/deck-the-roofs/src/scenes/PlayScene.ts` — the round
- `examples/deck-the-roofs/src/objects/Elf.ts` — the hero
- `examples/deck-the-roofs/src/objects/House.ts` — a house and its decorations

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
S=examples/deck-the-roofs/src

echo "=== Task Verification: LAB.2.1.2 ==="
test_condition "the game typechecks" pnpm_run --filter deck-the-roofs typecheck
test_condition "the game builds" pnpm_run --filter deck-the-roofs build
for name in gravity elfRunSpeed elfJumpSpeed lightSpeed secondsBetweenLights pointsPerHit pointsPerHouse hitsToDecorate; do
    test_condition "tuning.ts exports $name" grep -q "export const $name\b" "$S/tuning.ts"
    test_condition "$name is used by the game" bash -c "grep -rlw $name $S --include=*.ts | grep -qv tuning.ts"
done
test_condition "the elf jumps only from something solid" bash -c "grep -qE 'blocked\.down|onFloor' $S/objects/Elf.ts"
test_condition "no Phaser 3 leftovers" bash -c "! grep -rnE 'preFX|postFX|setTintFill|Geom\.Point|setPipeline' $S"
test_condition "no Ctrl or Shift key" bash -c "! grep -rniE 'KeyCodes\.(CTRL|SHIFT)|keys?\.shift|cursors\.shift' $S"

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- Seen in a browser: the elf runs, jumps onto a roof and cannot jump again in the air; lights hit a house, ornaments appear where they landed, the meter fills, the milestone sounds play, and the DECORATED stamp appears; the camera follows and stops at both ends

---

#### Task LAB.2.1.3: The grump, the score and the end of a round

Adds the trouble, and a reason to finish.

**Deliverables:**
- [x] `src/objects/Grump.ts`
- [x] `src/scenes/HudScene.ts`
- [x] A round that ends when all three houses are decorated at once, and restarts with R
- [x] `README.md` and `AGENTS.md` lines, and the preview spec note

Implementation notes:
- The grump is a plain shape for now, clearly a different character from the elf, and a different colour. He is drawn in code. Behaviour is in the brief.
- `tuning.ts` gains `grumpWalkSpeed`, `grumpUndoPerSecond` and `grumpSecondsAway`. This is the one file from the Task before that this Task adds to, with `PlayScene.ts` and `main.ts`.
- His undoing is timed in seconds, and one frame never counts for more than 0.05 s, so a stutter does not strip a house.
- A house he has taken below full loses its stamp, and counts as undecorated for finishing.
- The score reaches the score bar without the two scenes reaching into each other: use the game registry or an event, and remove listeners when the scene shuts down (`phaser4-core`, rule 5). Restarting with R must not double anything.
- The best score is kept in the browser's `localStorage` under `deck-the-roofs-best`. The game still runs if storage is not available.
- When the round ends the grump stops, a banner says so and tells her to press R.
- `README.md`: add the game to "Where it's at", the folder tree, and the run table. `AGENTS.md`: name it in the `examples/` row. Correct the PREVIEW-006 note in `harness/specs/lab/preview.md` (Spec Updates).

**Loop:** `generate-test-repair`

**Depends-on:** LAB.2.1.2

**Trace:** n/a

**Files Owned:**
- `examples/deck-the-roofs/src/objects/Grump.ts` — the grump
- `examples/deck-the-roofs/src/scenes/HudScene.ts` — the score bar
- `examples/deck-the-roofs/src/scenes/PlayScene.ts` — adds the grump, the score and the ending
- `examples/deck-the-roofs/src/main.ts` — adds the second scene
- `examples/deck-the-roofs/src/tuning.ts` — adds the grump's settings
- `README.md` — mentions the game
- `AGENTS.md` — mentions the game
- `harness/specs/lab/preview.md` — corrects one note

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
S=examples/deck-the-roofs/src

echo "=== Task Verification: LAB.2.1.3 ==="
test_condition "the game typechecks" pnpm_run --filter deck-the-roofs typecheck
test_condition "the game builds" pnpm_run --filter deck-the-roofs build
for name in grumpWalkSpeed grumpUndoPerSecond grumpSecondsAway; do
    test_condition "tuning.ts exports $name" grep -q "export const $name\b" "$S/tuning.ts"
    test_condition "$name is used by the game" bash -c "grep -rlw $name $S --include=*.ts | grep -qv tuning.ts"
done
test_condition "the score bar is its own scene, and main.ts lists it" bash -c "test -f $S/scenes/HudScene.ts && grep -q HudScene $S/main.ts"
test_condition "the best score is kept" grep -rq "deck-the-roofs-best" "$S"
test_condition "no source file is longer than 150 lines" bash -c "for f in \$(find $S -name '*.ts'); do test \"\$(wc -l < \$f)\" -le 150 || exit 1; done"
test_condition "README.md and AGENTS.md mention the game" bash -c 'grep -q "deck-the-roofs" README.md && grep -q "deck-the-roofs" AGENTS.md'

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- Played in a browser from start to finish, with the keyboard: the grump walks to a decorated house and strips it; a light sends him off and he comes back; all three houses full at once ends the round; R restarts with the score at zero, the best score kept, and no doubled sounds or score after three restarts
- Changing `elfRunSpeed`, `pointsPerHit` and `grumpWalkSpeed` one at a time each visibly changes the game (then put back)
- The browser console shows no errors
- The pull request says what was seen, and names anything that could not be checked

---

### Phase LAB.2.2: `pnpm art`

**Deliverables:**
- [x] `pnpm art <game>`, which turns each character's numbered PNG frames into an atlas, with tests
- [x] The elf's placeholder walk cycle, made with the tool and walking in Deck the Roofs
- [x] `harness/guides/art-conventions.md`, the drawing guide
- [x] `README.md` and `AGENTS.md` describe the tool

**Implementation Details:**
- Two Tasks, in order: the tool with its tests, then its first real use and the guide.
- Existing patterns: `scripts/dev.mjs` for finding a game by name, listing games, plain-sentence errors, a `main` that takes `root`, `print` and `printError` so tests can run it in a throwaway lab; `scripts/build-site.test.mjs` for how such a test makes one.
- The atlas is Phaser's "JSON hash" form. Phaser reads `frames.<name>.frame` with `x`, `y`, `w`, `h`, and uses `sourceSize` and `spriteSourceSize` only when `trimmed` is true (`phaser/src/textures/parsers/JSONHash.js`).
- Details are in the Task blocks.

**Spec Updates:**
- `harness/specs/lab/art-pipeline.md` (no spec exists yet; born from these lines at close-out, ID prefix `ART`):
  - `ADDS ART-new-build` — WHEN a person runs `pnpm art <game>` for an existing game, the lab SHALL write `public/assets/atlas/<character>.png` and `public/assets/atlas/<character>.json` in that game for every character folder in the game's `art/` folder.
  - `ADDS ART-new-frame-names` — WHEN the lab builds an atlas, it SHALL name each frame `<animation>_<number>`, with a three-digit number that starts at `000` in each animation.
  - `ADDS ART-new-any-numbering` — WHEN an animation's files have different names, the lab SHALL put them in order by the last number in each file name.
  - `ADDS ART-new-steady` — WHEN a character is not pixel art, the lab SHALL crop all of that character's frames to one shared box, scale them by one shared amount to fit the frame size without enlarging them, and stand them on the bottom edge of the frame, centred.
  - `ADDS ART-new-pixel` — WHEN a character is marked as pixel art, the lab SHALL keep hard pixel edges and scale only by a whole number.
  - `ADDS ART-new-refuse` — IF a character's settings or frames cannot be used, THEN the lab SHALL name the file or folder and the problem in plain words, write nothing for any character, and exit with a failure code.
  - `ADDS ART-new-list` — IF `pnpm art` is run with no name or an unknown name, THEN the lab SHALL list the games and write nothing.
  - `ADDS ART-new-repeatable` — WHEN `pnpm art` runs twice on the same frames and settings, the lab SHALL write identical files.
  - `ADDS ART-new-inv-originals` (invariant) — The lab SHALL NOT change, move or delete anything in a game's `art/` folder.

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

echo "=== Phase Verification: LAB.2.2 ==="
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass, the art tool's included" pnpm_run test
test_condition "pnpm site builds every game" pnpm_run site
test_condition "the site holds the elf's atlas" bash -c 'test -f site/deck-the-roofs/assets/atlas/elf.png && test -f site/deck-the-roofs/assets/atlas/elf.json'
test_condition "the site does not hold the raw frames" bash -c 'test -z "$(find site/deck-the-roofs -path "*art/elf*")"'
test_condition "the drawing guide exists" test -f harness/guides/art-conventions.md
test_condition "README.md and AGENTS.md describe pnpm art" bash -c 'grep -q "pnpm art" README.md && grep -q "sharp" AGENTS.md'
test_condition "nothing under games/ or templates/ changed" bash -c 'git diff --quiet origin/main...HEAD -- games templates && test -z "$(git status --porcelain -- games templates)"'

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Commit Message Template:**
```
feat(art): turn numbered PNG frames into a Phaser atlas

- pnpm art <game> builds one atlas per character
- the elf in Deck the Roofs walks with a cycle made by it
- a guide says how to draw for the lab
Phase LAB.2.2 complete
```

**Success Criteria:**
- [x] A folder of numbered PNG frames becomes an atlas with one command
- [x] The elf walks in the game, from the atlas, without sliding or jumping about inside his frame
- [x] A mistake in the frames or settings gets a plain sentence that names the file, and nothing is written
- [x] The guide covers the canvas, both drawing apps, the cloud folder, and what stays out of a picture

#### Task LAB.2.2.1: The art tool

**Deliverables:**
- [x] `scripts/art.mjs` and `scripts/art.test.mjs`
- [x] Root `package.json`: the `art` script, and `sharp` as a dev dependency; `pnpm-lock.yaml` updated

Implementation notes:
- **What it reads.** `<game>/art/<character>/character.json` and `<game>/art/<character>/<animation>/*.png`. The settings file has three keys: `frameWidth` and `frameHeight` (whole numbers from 8 to 512) and `pixelArt` (true or false, false when left out). Character and animation names use small letters, numbers and dashes. Other files, such as `.DS_Store` or a drawing app's own project file, are ignored.
- **Order.** By the last number in the file name, compared as a number: `frame2.png` comes before `frame10.png`. If an animation has more than one frame, every file needs a number, and no two may share one.
- **Canvas.** Every frame of one character has the same canvas size. A different one is refused by name, because the shared crop depends on it.
- **Painterly (`pixelArt: false`).** Find the box around everything drawn in any of the character's frames. Crop every frame to it, scale every frame by the same amount to fit inside the frame size, and place it at the bottom, centred. Never enlarge past the drawing's own size. Pass a transparent background to `sharp`'s trim step yourself; its default is the colour of the corner pixel. A frame is empty when no pixel in it has any alpha. That the trim step changed nothing does not mean empty: a frame drawn edge to edge looks the same there. A frame with nothing drawn on it is skipped when finding the box and kept as an empty frame, because a blink is a fair thing to draw. If every frame is empty, refuse. If a frame has no transparent pixel at all, say so in a warning: the background was probably exported with it.
- **Pixel art (`pixelArt: true`).** No crop. The canvas is the frame size or a whole-number multiple of it, the same in both directions, and is scaled down with the `nearest` kernel. Anything else is refused, saying which canvas sizes would work.
- **Layout.** A grid, animations in name order, with two transparent pixels between frames so that neighbours do not bleed. Refuse an atlas over 4096 pixels on a side.
- **Output.** `<game>/public/assets/atlas/<character>.png` and `.json`. Everything is worked out in memory first, and files are written only when every character is good. The JSON ends with a newline and carries no date or path, so the same input gives the same file.
- **What it says.** For each character: the two files it wrote, and each animation with its first and last frame number, since the game code needs them (`walk: walk_000 to walk_005`). A game with no `art/` folder gets one sentence that names the folder to put frames in (`examples/hello-world/art/…`, with forward slashes), and exit 1. With no name it lists the games and exits 0, like `pnpm dev`; with an unknown name it lists them and exits 1.
- **Messages are for the learner.** One plain sentence each, naming the file, saying what to do. No stack traces for a mistake in the frames. When `character.json` is missing, the message also shows what to put in it, because that is the likeliest first mistake.
- Load `sharp` only when the tool runs on a game, and turn its cache off (`sharp.cache(false)`), or Windows keeps test files locked.
- Tests make their own small frames with `sharp` in a temp folder. Cover: names and order (including 2 before 10), two animations in one atlas, the shared crop (two frames with the figure in different places keep their distance), feet on the bottom edge, pixel art keeping exact colours, each refusal (a missing `character.json` among them) and that nothing was written, an atlas from before left as it was after a refusal, the same bytes on a second run, the `art/` folder unchanged, and the no-name and unknown-name lists.

**Loop:** `generate-test-repair`

**Trace:** starting from a lab with `examples/deck-the-roofs/` and `sharp` installed:
1. `pnpm art deck-the-roofs` starts in the repo root → the name is found with `listGames` (`scripts/dev.mjs`), in `examples/`.
2. The game folder is known → every folder in its `art/` is a character; each `character.json` and frame list is read and checked. Problems are collected.
3. If there are problems: they are printed and the exit code is 1. Nothing has been written yet.
4. Frames are good → each character's box and scale are worked out, frames are cropped, scaled and placed, all in memory.
5. Every atlas exists in memory → `public/assets/atlas/` is made if missing, and the files are written.
6. Files are on disk → the summary is printed, exit code 0.

**Files Owned:**
- `scripts/art.mjs` — the tool
- `scripts/art.test.mjs` — its tests
- `package.json` — the `art` script and `sharp`
- `pnpm-lock.yaml` — gains `sharp`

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

echo "=== Task Verification: LAB.2.2.1 ==="
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "the root has an art script" bash -c 'node -e "process.exit(require(\"./package.json\").scripts.art ? 0 : 1)"'
test_condition "sharp is the only root dependency added" bash -c 'test "$(node -p "Object.keys({...require(\"./package.json\").dependencies, ...require(\"./package.json\").devDependencies}).sort().join()")" = "sharp,vite"'
test_condition "the art tool's tests pass" bash -c 'test -f scripts/art.test.mjs && node --test scripts/art.test.mjs'
test_condition "all script tests pass" node --test "scripts/**/*.test.mjs"
test_condition "with no name it lists the games and succeeds" bash -c 'node scripts/art.mjs | grep -q hello-world'
test_condition "an unknown game is refused" bash -c '! node scripts/art.mjs no-such-game && node scripts/art.mjs no-such-game 2>&1 | grep -q hello-world'
test_condition "a game with no art folder is told where frames go" bash -c '! node scripts/art.mjs hello-world && node scripts/art.mjs hello-world 2>&1 | grep -q "hello-world/art"'

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- There is at least one test for each ART line in this Phase's Spec Updates

---

#### Task LAB.2.2.2: The elf walks, and the drawing guide

**Deliverables:**
- [x] `examples/deck-the-roofs/art/elf/` with `character.json` and one walk cycle of placeholder frames
- [x] The atlas made from it, and the game using it
- [x] `harness/guides/art-conventions.md`
- [x] `ASSETS.md`, `README.md` and `AGENTS.md` lines

Implementation notes:
- **The frames.** Four to eight simple frames of an elf walking to the right, clearly a placeholder, on a transparent canvas larger than the frame size, as a drawing app would export them. Draw them with a throwaway script (SVG through `sharp` works) that is not committed. Name them the way an app might, such as `frame_0001.png`, so the tool's ordering is used for real. Painterly, 128 × 128 unless the game needs another size.
- **The game.** `Elf.ts` loads the atlas (`this.load.atlas`), makes one `walk` animation with `generateFrameNames` (`prefix`, `start`, `end`, `zeroPad: 3`), plays it while he runs on the ground, shows one still frame while he stands or is in the air, and flips for left. Set the physics body to the drawn figure, not the whole frame. This is the worked example a quest card points at, so it is the clearest code in the game.
- Check that the jump, the roofs and where the lights leave his hand still work with the new size.
- **The guide** (`harness/guides/art-conventions.md`), about two pages, in words the learner can read herself, since she draws to it. In this order:
  1. *Before you draw*: one canvas size for every frame of a character, square, with a suggested size; a transparent background; feet on the same line in every frame; walking on the spot in the middle of the canvas, because the game does the moving, and a figure drawn across the canvas comes out small and slides about; facing right, because the game flips the picture; how many frames a walk needs. The frame size in the game is agreed per character before drawing.
  2. *Pixel art or painterly*: what changes, and that it is one setting per character.
  3. *Getting frames out*: FlipaClip (PNG sequence with a transparent background, a paid feature) and Krita. Say plainly that exporting frames from Krita on a tablet may not work, and that it does on a laptop. Check both apps' current help pages while writing and link them.
  4. *Getting them to the laptop*: export into the shared cloud folder, then copy, not move, into `games/<game>/art/<character>/<animation>/`. Then make `character.json` in the character's folder, beside the animation folders. The guide shows a complete one to copy and says what each line means.
  5. *Running the tool*: `pnpm art <game>`, what it writes, and that `public/assets/atlas/` is the tool's folder.
  6. *What stays out of a picture*: her school, the address, contact details, photos of people. Once a picture is pushed it is public for good, even if it is deleted later.
- **Docs.** `README.md`: `pnpm art <game>` in the command table, the guide in the tree. `AGENTS.md`: the `scripts/` row says standard library only except `art.mjs`, which uses `sharp`; name the art guide in the `harness/` row; add that `art/` inside a game holds the original drawings, and `public/assets/atlas/` is made by the tool and never edited by hand. `ASSETS.md`: the elf's frames are placeholders made for the lab.

**Loop:** `generate-test-repair`

**Depends-on:** LAB.2.2.1

**Trace:** n/a

**Files Owned:**
- `examples/deck-the-roofs/art/elf/` — the elf's frames and settings
- `examples/deck-the-roofs/public/assets/atlas/` — made by the tool
- `examples/deck-the-roofs/src/objects/Elf.ts` — uses the atlas
- `examples/deck-the-roofs/src/scenes/PlayScene.ts` — loads it, if loading is not in `Elf.ts`
- `examples/deck-the-roofs/ASSETS.md` — records the placeholder
- `harness/guides/art-conventions.md` — the drawing guide
- `README.md` — the command and the guide
- `AGENTS.md` — the tool's rules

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
G=examples/deck-the-roofs
rebuild_changes_nothing() {
    local before after
    before="$(node -e 'const c=require("node:crypto"),f=require("node:fs");for(const p of process.argv.slice(1))console.log(c.createHash("sha256").update(f.readFileSync(p)).digest("hex"))' "$G/public/assets/atlas/elf.png")" || return 1
    pnpm_run art deck-the-roofs || return 1
    after="$(node -e 'const c=require("node:crypto"),f=require("node:fs");for(const p of process.argv.slice(1))console.log(c.createHash("sha256").update(f.readFileSync(p)).digest("hex"))' "$G/public/assets/atlas/elf.png")"
    test "$before" = "$after"
}

echo "=== Task Verification: LAB.2.2.2 ==="
test_condition "the elf has settings and at least four walk frames" bash -c "test -f $G/art/elf/character.json && test \"\$(ls $G/art/elf/walk/*.png | wc -l)\" -ge 4"
test_condition "building the atlas again changes nothing" rebuild_changes_nothing
test_condition "the atlas has walk_000" grep -q '"walk_000"' "$G/public/assets/atlas/elf.json"
test_condition "the game loads the atlas and builds a walk from it" bash -c "grep -rq 'load.atlas' $G/src && grep -rq 'generateFrameNames' $G/src"
test_condition "the game typechecks" pnpm_run --filter deck-the-roofs typecheck
test_condition "the game builds" pnpm_run --filter deck-the-roofs build
test_condition "the guide names both apps, the cloud folder and the command" bash -c 'for w in FlipaClip Krita cloud "pnpm art" transparent public; do grep -qi "$w" harness/guides/art-conventions.md || exit 1; done'
test_condition "the frame-making script was not left in scripts/" bash -c 'test "$(ls scripts/*.mjs | grep -v "\.test\.mjs$" | wc -l)" -eq 5'

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- Seen in a browser: the elf walks both ways, stands still, jumps onto a roof, and his feet stay on the ground line; the console shows no missing-frame warning
- The guide's app instructions were checked against each app's current help page, and anything not confirmed is marked as such

---

### Phase LAB.2.3: Quest cards for modules 0 to 2

**Deliverables:**
- [x] Three module 0 cards, two module 1 cards, four module 2 cards
- [x] `quests/README.md` with every quest in order and a fuller debugging checklist
- [x] `README.md` brought up to date

**Implementation Details:**
- One Task. The cards share a voice and build on each other, so one author writes them all.
- Existing patterns: `harness/guides/quest-cards.md` for the format and the writing rules, `quests/module-1/start-your-first-game.md` for the tone.

**Spec Updates:**
- No spec changes required for this Phase. CHECKS-006 and CHECKS-007 already govern the cards.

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

echo "=== Phase Verification: LAB.2.3 ==="
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "every card passes the format check" pnpm_run check-quests
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass" pnpm_run test
test_condition "build passes" pnpm_run build
test_condition "no probe game is left behind" bash -c 'test -z "$(git status --porcelain -- games pnpm-lock.yaml)"'
test_condition "nothing under games/ or templates/ changed" bash -c 'git diff --quiet origin/main...HEAD -- games templates && test -z "$(git status --porcelain -- games templates)"'
test_condition "every link in quests/README.md leads to a card" bash -c 'for l in $(grep -oE "\(module-[0-9]+/[a-z0-9-]+\.md\)" quests/README.md | tr -d "()"); do test -f "quests/$l" || exit 1; done'

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Commit Message Template:**
```
docs(quests): add starter cards for modules 0 to 2

- module 0 reads and changes Deck the Roofs
- module 1 covers error messages and small saves
- module 2 goes from coordinates to a drawing that walks
- quests/README.md lists every quest and has a debugging checklist
Phase LAB.2.3 complete
```

**Success Criteria:**
- [x] Nine new cards pass the format check, and each teaches one new idea
- [x] Each card can be done with what is in the repo, by following it
- [x] The learner can find her next quest from `quests/README.md`

#### Task LAB.2.3.1: The cards, the quest list and the checklist

**Deliverables:**
- [x] `quests/module-0/run-faster-jump-higher.md`, `change-the-score.md`, `tame-the-grump.md`
- [x] `quests/module-1/read-the-red-message.md`, `save-small-steps.md`
- [x] `quests/module-2/put-things-in-their-place.md`, `make-it-move-by-itself.md`, `your-drawing-in-the-game.md`, `make-your-drawing-walk.md`
- [x] `quests/README.md`: the quest list and the debugging checklist
- [x] `README.md`

Implementation notes:
- **What each card teaches.** One idea each:

  | Card | She does this | The new idea |
  |---|---|---|
  | `module-0/run-faster-jump-higher` | Changes how the elf moves in Deck the Roofs | A named number in one file controls something she can see |
  | `module-0/change-the-score` | Changes what a hit and a finished house are worth, after finding where the number is used | Following a name from one file to another |
  | `module-0/tame-the-grump` | Makes the grump easier, then unfair | Several numbers together set how hard a game is |
  | `module-1/read-the-red-message` | Breaks her own game on purpose, reads the message, fixes it | An error says which file and which line |
  | `module-1/save-small-steps` | Makes two small changes and commits each one by itself | `git status`, and one commit for one idea |
  | `module-2/put-things-in-their-place` | Moves the star and the words in her game to places she chose | x and y, and that y counts downward |
  | `module-2/make-it-move-by-itself` | Makes the star drift without a key pressed | `update()` runs again and again |
  | `module-2/your-drawing-in-the-game` | Replaces the square with a picture she drew | Loading a picture in `preload()` and showing it |
  | `module-2/make-your-drawing-walk` | Runs `pnpm art` on her frames and plays the walk | An animation is a list of frames |

- **Module 0 cards** are done in `examples/deck-the-roofs/`, run with `pnpm dev deck-the-roofs`. They name settings and never give their values. The last "Done when" item is that she has put the numbers back, because the example is not her game. Module 1 and 2 cards are done in her own game.
- **Say which folder to be in.** `pnpm new-game` leaves her in her own game's folder. From there `pnpm dev deck-the-roofs` opens an empty page with no error, and `pnpm art` is not found. Every card that uses a command from the top folder says to run it in the top `pixel-lab` folder, and how to get there.
- **The third module 2 card** needs a change she has not met: the square is a shape and her picture is not, so the type written beside `player` changes too. Hint 2 and Hint 3 cover it in words, and lead her to a `Sprite`, not an `Image`. Both work for this card, but an `Image` cannot play an animation, and the next card needs one. Her picture goes in `public/assets/`, not in `atlas/`. If it is very big on screen, the card says how to look up making it smaller.
- **The fourth** points at the drawing guide for how to draw and export, says to draw the walk on the spot, sends her to the guide's step for `character.json`, and at `examples/deck-the-roofs/src/objects/Elf.ts` as the worked example. It says to run `pnpm install` first if `pnpm art` cannot find something.
- **Try the module 1 and 2 cards.** Make a probe game with `pnpm new-game`, follow each card in it as written, with stand-in pictures, and check that the hints lead to something that works and typechecks. Then delete the probe and put `pnpm-lock.yaml` back. Do the module 0 cards in the example and put the numbers back.
- **`quests/README.md`.** Keep how a quest works as it is. Add "Your quests, in order": the existing first card, then module 0, the rest of module 1, then module 2, one line each. Grow the debugging steps into a checklist she can use on her own: is the terminal showing a red message, is the browser console (F12) showing one, which file and line does it name, is the file saved, what did I change last, what did I expect and what happened, can I put it back and try one change at a time. Keep the ten-to-fifteen-minute rule and the hint order after it. It stays in this file; a separate Markdown file under `quests/` would have to be a card (CHECKS-006).
- **`README.md`.** "Where it's at" says what the lab has now. The tree shows the new quest folders.
- The commands for the parent (`quest-draft`, `hint-tiers`) may be used while drafting. The guide's writing rules decide.

**Loop:** `generate-test-repair`

**Trace:** n/a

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
SETTINGS='gravity|elfRunSpeed|elfJumpSpeed|lightSpeed|secondsBetweenLights|pointsPerHit|pointsPerHouse|hitsToDecorate|grumpWalkSpeed|grumpUndoPerSecond|grumpSecondsAway'

echo "=== Task Verification: LAB.2.3.1 ==="
for card in module-0/run-faster-jump-higher module-0/change-the-score module-0/tame-the-grump module-1/read-the-red-message module-1/save-small-steps module-2/put-things-in-their-place module-2/make-it-move-by-itself module-2/your-drawing-in-the-game module-2/make-your-drawing-walk; do
    test_condition "$card exists and is in the quest list" bash -c "test -f quests/$card.md && grep -q '($card.md)' quests/README.md"
done
test_condition "every card passes the format check" node scripts/check-quests.mjs
test_condition "each module 0 card names a real setting" bash -c "for f in quests/module-0/*.md; do grep -qE '$SETTINGS' \$f || exit 1; done"
test_condition "no card quotes the value of a setting" bash -c "! grep -REn '($SETTINGS)\`? *(=|is|:) *[0-9]' quests"
test_condition "the module 0 cards run the example" bash -c 'for f in quests/module-0/*.md; do grep -q "pnpm dev deck-the-roofs" "$f" || exit 1; done'
test_condition "the walk card points at the guide and the command" bash -c 'grep -q "art-conventions.md" quests/module-2/make-your-drawing-walk.md && grep -q "pnpm art" quests/module-2/make-your-drawing-walk.md'
test_condition "the checklist sends her to the console and the terminal" bash -c 'grep -qi "console" quests/README.md && grep -qi "terminal" quests/README.md'
test_condition "no probe game is left behind" bash -c 'test -z "$(git status --porcelain -- games pnpm-lock.yaml)"'

if [ "$ERROR_COUNT" -eq 0 ]; then echo -e "\nAll checks passed."; else echo -e "\n$ERROR_COUNT check(s) failed."; exit 1; fi
```

**Definition of Done:**
- All task verification checks pass
- Every card was followed once as written, and the pull request says so
- Every file, setting and command a card names exists
- Every card was read against the guide's writing rules: Hint 1 is a question, no hint holds the answer in code, one new idea, no names
- No card gives a setting's value, in any wording. The check catches only the plainest ones

---

## Milestone Verification Script

The script is written: [`verify/verify-milestone-lab-2.sh`](./verify/verify-milestone-lab-2.sh). It is the definition of done in runnable form.

```bash
bash .formwork/plans/active/game-lab-foundation/verify/verify-milestone-lab-2.sh --pre-move
```

| Section | What it checks |
|---|---|
| Whole lab | Frozen install, typecheck, tests, the assembled site, and that this Milestone changed nothing under `games/` or `templates/` |
| LAB.2.1 | The package, every setting name, exactly the six sounds, the cleaned sleigh, the ornaments, no stray picture files, `ASSETS.md`, file length, the game on the site |
| LAB.2.2 | The tool and its tests, the elf's frames, that the committed atlas is what the tool makes, a walk of at least four frames, the game loading it, the atlas on the site, a refusal, the guide |
| LAB.2.3 | All nine cards present and listed, the format check, no quoted setting values, the checklist, `README.md` |
| Specs | `harness/specs/lab/art-pipeline.md` exists (PENDING before close-out creates it) |
| Close-out | The plan folder moved to `completed/`. With `--pre-move` this reports PENDING. It stays PENDING at this Milestone's close-out, because the folder moves only when the Initiative finishes |

It cannot check that the game is fun, that a card is kind and clear, or that the elf's walk looks right. Those are the browser checks in the Tasks and Tim's manual checks below.

## Files to Create/Modify

| File | Action | Phase | Purpose |
|------|--------|-------|---------|
| `examples/deck-the-roofs/` (package files, `ASSETS.md`, `src/`, `public/assets/`) | Create | LAB.2.1 | The example game |
| `pnpm-lock.yaml` | Modify | LAB.2.1, LAB.2.2 | The new package; `sharp` |
| `harness/specs/lab/preview.md` | Modify | LAB.2.1 | Correct one out-of-date note |
| `README.md` | Modify | LAB.2.1, LAB.2.2, LAB.2.3 | The game, the art tool, where the lab is at |
| `AGENTS.md` | Modify | LAB.2.1, LAB.2.2 | The game; the art tool's rules |
| `scripts/art.mjs`, `scripts/art.test.mjs` | Create | LAB.2.2 | `pnpm art` |
| `package.json` | Modify | LAB.2.2 | The `art` script; `sharp` as a dev dependency |
| `examples/deck-the-roofs/art/elf/` | Create | LAB.2.2 | The elf's placeholder frames and settings |
| `examples/deck-the-roofs/public/assets/atlas/` | Create | LAB.2.2 | Made by the tool |
| `examples/deck-the-roofs/src/objects/Elf.ts`, `src/scenes/PlayScene.ts` | Modify | LAB.2.2 | The elf uses the atlas |
| `harness/guides/art-conventions.md` | Create | LAB.2.2 | The drawing guide |
| `quests/module-0/` (3), `quests/module-1/` (2), `quests/module-2/` (4) | Create | LAB.2.3 | The cards |
| `quests/README.md` | Modify | LAB.2.3 | The quest list and the debugging checklist |
| `harness/specs/lab/art-pipeline.md` | Create | Close-out | Born from the Spec Updates lines |
| `.formwork/plans/active/game-lab-foundation/verify/verify-milestone-lab-2.sh` | Create | Planning | Milestone verification (co-located with the plan) |

## Risk & Mitigation

| Risk | Mitigation |
|------|------------|
| Agent modifies files outside Phase scope | `Files Owned` on every multi-Task Phase; a check that nothing under `games/` or `templates/` changed |
| The first slice grows past what a beginner can read | The slice 2 list is an invariant, no source file may pass 150 lines, and the brief's rule stands: a feature that pushes it well past a few hundred lines belongs in slice 2 |
| Something from the original that must stay out gets copied in | Files are copied by name only, the added list is read before committing, and checks refuse photo-type files outside the atlas folder |
| The game works but is not fun | The numbers are first guesses. Tim plays it once before the merge, and they all sit in one file. Cards never quote them, so changing them breaks nothing |
| Her drawing app exports frames the tool does not expect | The tool goes by the last number in any file name, ignores other files, and explains a refusal in one sentence. Tim tries one export from each app early |
| Krita cannot export frames from the tablet | The guide says so. FlipaClip, or Krita on the laptop, still works |
| `sharp` does not install on the learner's laptop | It installed on Tim's Windows PC with the same pnpm and no extra step. The atlas is committed, so games run without it; only `pnpm art` would stop working, and Tim can run it for her |
| An agent's browser pane is hidden, so the game never runs in it | The executor says what it could not see, and Tim's playtest covers it |
| Slice 2 later changes the code these cards point at | The setting names and scene names stay steady. A card that drifts is fixed in LAB.3 |

## Definition of Done

**In-PR bookkeeping (staged in the integration PR before merge):**
- [x] All Phases complete and committed
- [x] The plan was reviewed with formwork-review-plan before Phase 1, or the review was explicitly declined (reviewed in a fresh context on 2026-12-22; its ten findings were applied the same day)
- [x] `.formwork/plans/active/game-lab-foundation/verify/verify-milestone-lab-2.sh --pre-move` passes with zero failures, and on the run after the spec is created the spec check is a PASS, not PENDING (the moved-state check stays PENDING until the Initiative's folder moves)
- [x] All spec files listed across Phase Spec Updates sections are updated: `harness/specs/lab/art-pipeline.md` exists, and the PREVIEW-006 note is corrected
- [x] All deltas authored in Phase Spec Updates sections are merged — no unexecuted deltas remain
- [x] Review tool configs: not applicable
- [x] Project build checks pass (`pnpm typecheck`, `pnpm test`, `pnpm build`)
- [x] Every manual check below is ticked by Tim
- [x] This Milestone is marked complete in place. The plan folder stays in `.formwork/plans/active/` because LAB.3 remains
- [x] The Initiative's Milestone Document Index shows LAB.2 as Complete

**Manual checks (Tim, on the integration pull request before he merges it):**

- [x] Tim has played Deck the Roofs (`pnpm dev deck-the-roofs`), and the numbers in `tuning.ts` are ones he is happy with (played 2026-12-23: the grump is too easy, and Tim chose to leave him as he is until the second slice)
- [x] Tim has read the nine cards as she would read them (2026-12-23)

**For Tim, whenever it suits. Nothing waits on these:**

- Export one short test animation from FlipaClip, and one from Krita on the tablet, and see whether transparent PNG frames come out. If Krita's do not, take the tablet route out of the guide.
- Before her first drawing is pushed, talk with her about art being public for good (Initiative, Risk Register).

**Post-merge (operational — not a DoD gate):** the preview workflow publishes on the merge. Open `https://t-schill.github.io/pixel-lab/deck-the-roofs/` and look. On her laptop: switch to `main`, pull, and run `pnpm install` once, which brings in the new game and `sharp`. There is no skill or methodology build to redeploy in this repo.

## Agent Instructions

At the start of each session working on this Milestone:

1. Run the Starting State Verification to confirm prerequisites.
2. Check `git log` to identify the last completed Phase commit.
3. Begin at the next incomplete Phase. The order is LAB.2.1, LAB.2.2, LAB.2.3.
4. Work one Phase at a time. Do not start the next until Phase verification passes. Commit at each Phase boundary with the Phase's commit message template.
5. Do not modify files outside the current Phase's Implementation Details and Task file lists.
6. If you find a conflict with the Initiative document, stop and surface it in that turn. A conflict is not approval to proceed on your own reading.
7. After the final Phase, run the Milestone Verification Script with `--pre-move`, then stage close-out (mark the Milestone complete in place, tick the Definition of Done, update the Initiative index) in the integration PR before opening it. Only that PR carries close-out.

Rules particular to this repo:

- Read the Milestone Constraints and Grounding sections before the first edit. Read `AGENTS.md`.
- LAB.2.1 also reads `research/example-game-design.md` in full before writing code.
- Commits, pushes and pull requests are made as `formwork-bot`, as the Grounding table says. Never print or store a token, and do not switch the active `gh` account.
- The local Phaser skills under `.claude/skills/` are third-party files that git ignores. Never add them.
- Start only the dev or preview server you need, and stop only the ones you started.
- The learner is "the learner" in everything you write. On a card she is "you".
- Verification blocks in this document are frozen once it is approved. Changing one needs a declared amendment in the commit body.

## Phase Sequence

| Order | Phase | Key Deliverables |
|-------|-------|-----------------|
| 1 | LAB.2.1: Deck the Roofs, first slice | The playable example game, its sounds and drawings |
| 2 | LAB.2.2: `pnpm art` | The art tool and its tests, the elf's walk, the drawing guide |
| 3 | LAB.2.3: Quest cards for modules 0 to 2 | Nine cards, the quest list, the debugging checklist |

What each boundary after the first buys: LAB.2.2 is a pull request of its own because it is a tool with its own tests and spec, reviewed with a different eye from a game; LAB.2.3 is teaching text that describes finished code, written in a fresh context and read by Tim the way she would read it.

Commit at each Phase boundary. Do not batch multiple Phases into one commit.

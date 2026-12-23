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

GAME=examples/deck-the-roofs

settings_exist() {
    local s
    for s in gravity elfRunSpeed elfJumpSpeed lightSpeed secondsBetweenLights pointsPerHit pointsPerHouse hitsToDecorate grumpWalkSpeed grumpUndoPerSecond grumpSecondsAway; do
        grep -q "export const $s\b" "$GAME/src/tuning.ts" || return 1
    done
}

sounds_match() {
    local want have
    want="christmas_cannon.mp3 decorate_stage_1.mp3 decorate_stage_2.mp3 decorate_stage_3.mp3 fully_decorated.mp3 boss_damage_light.mp3"
    have="$(ls "$GAME/public/assets/sounds")"
    test "$(printf '%s\n' $want | sort)" = "$(printf '%s\n' "$have" | sort)"
}

files_are_short() {
    local f
    while read -r f; do
        test "$(wc -l < "$f")" -le 150 || return 1
    done < <(find "$GAME/src" -name '*.ts')
}

only_atlas_pictures() {
    test -z "$(find "$GAME/public" -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.webp' -o -iname '*.gif' \) -not -path '*/assets/atlas/*')"
}

# Runs the art tool again and checks that the committed atlas is what it makes.
atlas_is_current() {
    local files ok=0 backup
    backup="$(mktemp -d)"
    files="$GAME/public/assets/atlas"
    cp "$files/elf.png" "$files/elf.json" "$backup/" || return 1
    pnpm_run art deck-the-roofs || ok=1
    cmp -s "$files/elf.png" "$backup/elf.png" || ok=1
    diff --strip-trailing-cr "$files/elf.json" "$backup/elf.json" || ok=1
    cp "$backup/elf.png" "$backup/elf.json" "$files/"
    rm -rf "$backup"
    return "$ok"
}

atlas_has_a_walk() {
    node -e '
      const a = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8"));
      const names = Object.keys(a.frames).filter((n) => /^walk_\d{3}$/.test(n));
      const ok = names.length >= 4 && names.every((n) => ["x", "y", "w", "h"].every((k) => Number.isInteger(a.frames[n].frame[k])));
      process.exit(ok ? 0 : 1);
    ' "$GAME/public/assets/atlas/elf.json"
}

CARDS="module-0/run-faster-jump-higher module-0/change-the-score module-0/tame-the-grump module-1/read-the-red-message module-1/save-small-steps module-2/put-things-in-their-place module-2/make-it-move-by-itself module-2/your-drawing-in-the-game module-2/make-your-drawing-walk"

cards_exist_and_are_listed() {
    local c
    for c in $CARDS; do
        test -f "quests/$c.md" || return 1
        grep -q "($c.md)" quests/README.md || return 1
    done
}

# A module 0 card may name a setting. It may not say what the setting is set to.
cards_quote_no_setting() {
    ! grep -REn '(gravity|elfRunSpeed|elfJumpSpeed|lightSpeed|secondsBetweenLights|pointsPerHit|pointsPerHouse|hitsToDecorate|grumpWalkSpeed|grumpUndoPerSecond|grumpSecondsAway)`? *(=|is|:) *[0-9]' quests
}

echo "=== Milestone LAB.2 Verification ==="

echo ""
echo "Whole lab"
test_condition "install works with the frozen lockfile" pnpm_run install --frozen-lockfile
test_condition "typecheck passes" pnpm_run typecheck
test_condition "tests pass, the script tests included" pnpm_run test
test_condition "pnpm site builds every game and assembles the site" pnpm_run site
# Compared with where this branch left main, so her own games reaching main do not count.
test_condition "this Milestone changed nothing under games/ or templates/" git diff --quiet origin/main...HEAD -- games templates

echo ""
echo "Phase LAB.2.1: Deck the Roofs, first slice"
test_condition "the game is a workspace package" test -f "$GAME/package.json"
test_condition "every setting the cards name is in tuning.ts" settings_exist
test_condition "the six first-slice sounds are there, and no others" sounds_match
test_condition "the sleigh is there without its leftover attributes" bash -c "test -f $GAME/public/assets/sleigh.svg && ! grep -qE 'class=|animation' $GAME/public/assets/sleigh.svg"
test_condition "ornaments are there" bash -c "ls $GAME/public/assets/ornaments/*.svg"
test_condition "the only pictures that are not drawings are the atlases" only_atlas_pictures
test_condition "ASSETS.md says where the assets came from" grep -q "2026-12-22" "$GAME/ASSETS.md"
test_condition "no source file is longer than 150 lines" files_are_short
test_condition "the built site holds the game, its sounds and its drawings" bash -c 'test -f site/deck-the-roofs/index.html && test -f site/deck-the-roofs/assets/sounds/christmas_cannon.mp3 && test -f site/deck-the-roofs/assets/sleigh.svg'

echo ""
echo "Phase LAB.2.2: pnpm art"
test_condition "the art tool and its tests exist" bash -c 'test -f scripts/art.mjs && test -f scripts/art.test.mjs'
test_condition "the elf's frames and settings are in the game's art folder" bash -c "test -f $GAME/art/elf/character.json && ls $GAME/art/elf/walk/*.png"
test_condition "the committed atlas is what the tool makes" atlas_is_current
test_condition "the atlas holds a walk of four frames or more" atlas_has_a_walk
test_condition "the game loads the atlas" grep -rq "load.atlas" "$GAME/src"
test_condition "the built site holds the atlas" bash -c 'test -f site/deck-the-roofs/assets/atlas/elf.png && test -f site/deck-the-roofs/assets/atlas/elf.json'
test_condition "a game that does not exist is refused" bash -c 'test -f scripts/art.mjs && ! node scripts/art.mjs no-such-game'
test_condition "the drawing guide exists and says art is public" grep -qi "public" harness/guides/art-conventions.md

echo ""
echo "Phase LAB.2.3: Quest cards"
test_condition "all nine cards exist and quests/README.md lists them" cards_exist_and_are_listed
test_condition "every card passes the format check" node scripts/check-quests.mjs
test_condition "no card quotes the value of a setting" cards_quote_no_setting
test_condition "the debugging checklist mentions the browser console" grep -qi "console" quests/README.md
test_condition "README.md describes the game and the art tool" bash -c 'grep -q "deck-the-roofs" README.md && grep -q "pnpm art" README.md'

echo ""
echo "Specs"
if [ "$PRE_MOVE" -eq 1 ] && [ ! -e harness/specs/lab/art-pipeline.md ]; then
    pending "the art-pipeline spec exists (close-out creates it from the Spec Updates lines)"
else
    test_condition "the art-pipeline spec exists" test -f harness/specs/lab/art-pipeline.md
fi

echo ""
echo "Close-out: verify-asserts-moved"
if [ "$PRE_MOVE" -eq 1 ]; then
    pending "plan folder moved to .formwork/plans/completed/game-lab-foundation/"
else
    test_condition "plan folder moved to .formwork/plans/completed/game-lab-foundation/" bash -c 'test -f .formwork/plans/completed/game-lab-foundation/milestone-2.md && test -d .formwork/plans/completed/game-lab-foundation/research && test -d .formwork/plans/completed/game-lab-foundation/verify && test ! -e .formwork/plans/active/game-lab-foundation'
fi

if [ "$ERROR_COUNT" -eq 0 ]; then
    echo ""
    echo "All checks passed."
else
    echo ""
    echo "$ERROR_COUNT check(s) failed."
    exit 1
fi

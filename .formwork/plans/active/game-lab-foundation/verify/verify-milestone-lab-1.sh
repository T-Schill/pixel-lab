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
    node scripts/serve-site.mjs --port "$port" > /dev/null 2>&1 &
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
test_condition "the ownership check has tests and runs in the check job" bash -c 'test -f scripts/check-ownership.test.mjs && grep -q "check-ownership.mjs" .github/workflows/ci.yml'
test_condition "the ownership check passes against main" node scripts/check-ownership.mjs origin/main HEAD
test_condition "Claude settings deny edits under games/" node -e "const s=JSON.parse(require('fs').readFileSync('.claude/settings.json','utf8'));process.exit(s.permissions.deny.includes('Edit(/games/**)')?0:1)"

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

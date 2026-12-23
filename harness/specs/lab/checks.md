# The lab's checks

**Area:** lab\
**ID prefix:** CHECKS\
**Governs:** `.github/workflows/ci.yml`, `package.json`, `scripts/check-quests.mjs`\
**Governing ADRs:** harness/decisions/0002-pnpm-monorepo-grown-on-demand.md\
**Last verified:** 2026-12-21 @ 471d6ed

## Purpose

The checks that every change to the lab goes through: what the `check` job in CI runs, when it gives a result, and what `pnpm test` covers at the repo root.

## Behavior

- **CHECKS-001** WHEN a pull request is opened or updated, or a commit lands on `main`, the `check` job SHALL install with the frozen lockfile and then typecheck, test and build every game in `games/` and `examples/`.
- **CHECKS-002** WHILE a pushed branch has no open pull request, the lab SHALL report no check result for it.
- **CHECKS-003** WHEN `pnpm test` runs at the repo root, the lab SHALL run the tests of its own scripts as well as every game's tests.
- **CHECKS-004** WHEN the `check` job runs, it SHALL create a game from `templates/new-game/` with `pnpm new-game`, confirm a frozen install succeeds, and typecheck, test and build that game with the rest.
- **CHECKS-005** WHEN the `check` job runs, it SHALL assemble the preview site and fail if a game is missing from it.
- **CHECKS-006** IF a Markdown file under `quests/`, other than a `README.md`, does not follow the card format in `harness/guides/quest-cards.md`, THEN the `check` job SHALL fail and name the file and the rule it breaks.
- **CHECKS-007** IF a hint in a quest card contains a fenced code block, THEN the `check` job SHALL fail and name the file and the hint.

## Verified-by table

| ID | Sensor | Notes |
|----|--------|-------|
| CHECKS-001 | `judgment` | The behavior is the workflow file itself (`.github/workflows/ci.yml`). Nothing tests the workflow; read it when it changes. |
| CHECKS-002 | `judgment` | Follows from the workflow's triggers (`pull_request`, and `push` to `main` only). Seen on GitHub: a pushed branch shows no result until its pull request is open. |
| CHECKS-003 | `judgment` | The root `test` script in `package.json` runs `node --test "scripts/**/*.test.mjs"` and then `pnpm -r test`. Nothing tests that line. |
| CHECKS-004 | `.github/workflows/ci.yml` | The "Probe game" step runs on every pull request, and the typecheck, test and build steps after it include the probe. |
| CHECKS-005 | `scripts/build-site.test.mjs` | "a game that has not been built fails by name" and "two games with the same name fail by name". That the job runs the script is read from the workflow file. |
| CHECKS-006 | `scripts/check-quests.test.mjs` | One test per format rule, each checking that the rule is named. "every problem is printed on a line of its own, with the file and the rule". |
| CHECKS-007 | `scripts/check-quests.test.mjs` | "a code block inside a hint fails, and the hint is named". |

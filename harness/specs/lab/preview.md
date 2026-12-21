# The preview site

**Area:** lab\
**ID prefix:** PREVIEW\
**Governs:** `scripts/build-site.mjs`, `vite.config.mjs`, `.github/workflows/preview.yml`\
**Governing ADRs:** harness/decisions/0002-pnpm-monorepo-grown-on-demand.md\
**Last verified:** 2026-12-21 @ 471d6ed

## Purpose

One site that holds every built game, with a front page that links to each: how it is assembled, how it is looked at on one's own computer, and when it is published to <https://t-schill.github.io/pixel-lab/>.

## Behavior

- **PREVIEW-001** WHEN `pnpm site` runs, the lab SHALL build every game in `games/` and `examples/` and assemble `site/` with each game at `site/<name>/` and an index page that links to every game.
- **PREVIEW-002** WHEN a game is opened from `site/<name>/` through any static file server, the game SHALL load its own files without needing to sit at the server's root.
- **PREVIEW-003** IF a game has no built output, or two games share a name, THEN `pnpm site` SHALL fail and name the game.
- **PREVIEW-004** WHILE `games/` holds no game, `pnpm site` SHALL still succeed and the index SHALL list the examples.
- **PREVIEW-005** WHEN `pnpm site:serve` runs, the lab SHALL serve `site/` on localhost and SHALL NOT serve any file outside it.
- **PREVIEW-006** WHEN a commit lands on `main`, the preview workflow SHALL publish `site/` to GitHub Pages.
- **PREVIEW-007** The preview workflow SHALL NOT publish from a pull request or from any branch other than `main`.

## Verified-by table

| ID | Sensor | Notes |
|----|--------|-------|
| PREVIEW-001 | `scripts/build-site.test.mjs` | "the site has one folder per game and an index that links to each". The build half is the root `site` script in `package.json`. |
| PREVIEW-002 | `judgment` | Each game builds with a relative base (`base: "./"` in its `vite.config.ts`). Checked by hand on 2026-12-21: the game page and its script load from `/hello-world/`. |
| PREVIEW-003 | `scripts/build-site.test.mjs` | "a game that has not been built fails by name and leaves the old site alone" and "two games with the same name fail by name". |
| PREVIEW-004 | `scripts/build-site.test.mjs` | "with no games yet it still works, and the index says so". |
| PREVIEW-005 | `judgment` | The server is Vite's preview server, set up in `vite.config.mjs`, and has no test here. Checked by hand on 2026-12-21: the index, a game page and its script answer 200, and three ways of asking for a file outside `site/` answer 404. |
| PREVIEW-006 | `judgment` | Not seen yet. The first publish happens when Milestone LAB.1 merges to `main`. Look at the live site then, and correct this line and the workflow together if it behaves differently. |
| PREVIEW-007 | `judgment` | Read from `.github/workflows/preview.yml`: it runs on a `push` to `main` or when started by hand, never on a pull request, and the deploy job runs only when the ref is `refs/heads/main`. |

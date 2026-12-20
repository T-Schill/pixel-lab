# Research Supplement: Phaser 4 starter, toolchain and shipping

**Status:** Stable-enough-to-hand-off
**Parent dossier:** `.formwork/plans/active/game-lab-foundation/dossier.md`
**Related Investigation:** `engine-choice-investigation.md`
**Author:** Claude (for Tim)
**Date:** 2026-12-18

## Scope of This Research
Facts needed to stand up the first game app and its deploy path. This covers scaffolding, structure, the rules-vs-engine split, testing, and hosting.

## Validated Facts (worth not re-fetching)
- **Current version:** Phaser v4.3.0 "Arrakis", 2026-12-10. 4.0 shipped April 2026. Phaser says: "if you're starting a new project, there's no reason to start on Phaser 3." *High* (phaser.io).
- **v3→v4 differences that matter:** Sprites, text, tilemaps, input, Arcade physics, audio and tweens are largely unchanged. Changed: preFX/postFX and masks became one Filter system. `setPipeline('Light2D')` became `setLighting(true)`. `setTintFill()` became `setTint()` + `setTintMode()`. Pipelines became render nodes. `Geom.Point` became `Vector2`. Mesh and Plane were removed. *High* (Phaser "3 vs 4" post, migration guide).
- **Scaffold:** `npm create @phaserjs/game@latest` → Web Bundler → vite → Minimal → TypeScript. `npm run dev` serves on :8000, `npm run build` produces `dist/`. *High* (walkthrough of the official tool, Apr 2026).
- **Generated layout:** `src/main.ts` (boot), `src/game/main.ts` (game config), `src/game/scenes/Game.ts`, `public/assets/`, `vite/config.dev.mjs` + `vite/config.prod.mjs`. *High.*
  > **Superseded by plan:** the lab's template copies `hello-world`'s layout, not the official scaffold's — [milestone-1.md](../milestone-1.md)
  > § Milestone Constraints › Supersedes research, item 3.
- **Telemetry:** The template includes `log.js`, which sends project info to a remote server. Delete it, along with its call in the npm scripts. *High.*
- **Agent skills:** `npx skills add phaser.io` installs official Phaser agent skills (including `v3-to-v4-migration` and `v4-new-features`). Install them in *Tim's* Claude Code setup so generated prep code is v4-correct. *High.*
- **itch.io:** HTML5 games upload as a zip (or a folder via butler) with `index.html` at the root. `butler push <dir> user/game:html5` works from CI with a `BUTLER_API_KEY` secret. *High* (itch.io butler docs).

## Recommended conventions (for planning; not decisions yet)
- **Convert to pnpm** inside the workspace (`games/<name>`). Pin `phaser` to an exact minor.
- **Relative base path** (`base: './'` in the Vite prod config) so the same build works on itch.io (served from a subpath/iframe) and on GitHub or Cloudflare Pages.
- **Rules outside Phaser:** `src/rules/` is plain TS (score, health, combat math, level data validation). It has no Phaser imports and is tested with **Vitest**. Scenes call into rules. This is the "pure-TS rules" idea from the project chat, and it's the main testability lever.
- **Data:** `src/data/*.json` for stats and levels. Type them with a TS interface (and later a schema check in tests).
- **CI (GitHub Actions):** On PR, typecheck + Vitest + build. On `main`, build each changed game → deploy to Pages (a family preview) → optional butler push to itch.io on a tag.
  > **Superseded by plan:** CI and the preview build every game each run, not only changed ones — [milestone-1.md](../milestone-1.md)
  > § Milestone Constraints › Supersedes research, item 2.
- **Hosting:** GitHub Pages or Cloudflare Pages for private-ish previews. itch.io for public releases (it handles a page, comments and analytics, and can be set to "restricted" or "draft" until she's ready).

## Approximate / Uncertain Areas
- The exact v4 atlas JSON format is assumed to match v3's JSON-hash/array formats (the loader API is listed as unchanged). *Medium.* Verify with the first atlas.
- Whether the official template's Vite config needs changes beyond `base` for itch.io. *Medium.*

## Open Questions
- GitHub Pages vs Cloudflare Pages for previews: no meaningful difference at this scale. The default is GitHub Pages, which is available because the repo is public (2026-12-19). Tim can still pick Cloudflare.

## Sources
- https://phaser.io/download/stable
- https://phaser.io/news/2026/05/phaser-3-vs-phaser-4
- https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/MIGRATION-GUIDE.md
- https://emanueleferonato.com/2026/04/17/getting-started-with-phaser-4-vite-typescript-setup-using-the-official-create-game-app/
- https://itch.io/docs/butler/pushing

## Handoff Note
The first Phase of planning can scaffold `games/<first-game>` straight from these facts.

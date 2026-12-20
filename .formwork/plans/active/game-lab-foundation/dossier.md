# Research Dossier: Game lab foundation

**Date:** 2026-12-18
**Status:** Ready to hand off (graduated into Initiative LAB, [`initiative.md`](./initiative.md), 2026-12-19)
**Slug:** `game-lab-foundation`

## Identity
- **Topic:** The technical, collaboration and learning foundation for a family "game lab" where Tim and the learner (under 13) build browser games together, and she learns real engineering on the way to independence.
- **Target tier:** Initiative
- **Slug:** `game-lab-foundation`

## Intent
Give planning everything it needs to stand up the lab without re-deciding the basics: the engine, the repo shape and how her work flows into it, where AI sits (and doesn't) given age rules and the learning evidence, the art pipeline, and a module-by-module learning path that says where Tim leads, pairs or steps back. Start with a strong, conventional foundation that can grow as they both learn.

## Constraints
- **Age rules (verified 2026-12-18):** Claude's consumer terms require users to be 18+ and forbid making an account available to anyone else. GitHub (and so Copilot) requires users to be 13+. The learner can't use Claude, and can't have a github.com account yet.
- Browser-first, static hosting (itch.io, Pages). A light student laptop.
- Her hand draws everything shipped. Code and AI only tidy and move it.
- Learning over output: no vibe coding. Her code is hers.

## Grounding

| Question | Answer | Firmness | Source | Last confirmed |
|---|---|---|---|---|
| Slug | `game-lab-foundation` | preference | Default, not objected to | 2026-12-18 |
| The learner's starting point | Lots of Scratch and CodeMonkey. Solid concepts, little formal (text) coding | decided | Tim | 2026-12-18 |
| Her computer | Her own light laptop with her own login. VS Code should be fine | decided | Tim | 2026-12-18 |
| Supervision | Tim supervises most sessions | decided | Tim | 2026-12-18 |
| Time budget | 1–2 sessions/week together plus some solo time | preference (default, unanswered) | Claude default | 2026-12-18 |
| Where plans live | Project files now, then a GitHub repo ASAP for multi-computer work | decided | Tim | 2026-12-18 |
| Her own GitHub account | Considering it. Blocked by the 13+ rule | open | Tim and the GitHub ToS | 2026-12-18 |
| Repo home | Public `T-Schill/pixel-lab` on Tim's personal GitHub account, on GitHub Free. Public so rulesets and GitHub Pages work without a paid plan. Nothing personal goes in it | decided | Tim | 2026-12-19 |
| Collaboration flow until 13 | Deploy key on her laptop plus branch PRs that Tim opens and merges. A ruleset on `main` requires a PR and passing CI | decided | Tim | 2026-12-19 |
| Preview hosting | GitHub Pages, available now the repo is public. Cloudflare Pages is the equivalent alternative | preference (default, unanswered) | Claude default | 2026-12-19 |

**Research list:** None (greenfield, no codebase yet).

## References & Inputs
- Project chat recommendations (the coordinator's candidate stack, art tools). Validated and challenged in the sub-artifacts below.
- The existing JS/CSS Santa sleigh game (location TBD). Used as module 0 PRIMM material.

## Investigation index
- [Game engine](./research/engine-choice-investigation.md): **Phaser 4 + TS + Vite** over Phaser 3, KAPLAY, Excalibur and Godot. Carries ADR-001.
- [Repo shape and collaboration flow](./research/repo-shape-investigation.md): **pnpm monorepo grown on demand**, in a public repo. Her work flows through a repo-scoped deploy key and branch PRs that Tim opens and merges until she's 13 (decided 2026-12-19, over a home Forgejo mirror or Tim syncing). Carries ADR-002.
- [AI's role in her learning](./research/ai-tutor-setup-investigation.md): **Claude is Tim's teaching assistant. Her loop is AI-free**, with Copilot reconsidered at 13. Carries ADR-003. *This changes the original vision.*

## Supplement index
- [Learning path, skills and where Tim guides](./research/learning-path-research.md): PRIMM and Use-Modify-Create, a Scratch→TS concept map, 11 modules (module 8 is debugging and troubleshooting with Chrome DevTools, added 2026-12-19), a lead/pair/step-back table, quest cards with tiered hints.
- [Phaser 4 starter and shipping](./research/phaser-starter-research.md): v4.3.0 facts, the official scaffold, the telemetry file to delete, the rules-outside-Phaser + Vitest pattern, CI and itch.io via butler.
- [Art pipeline](./research/art-pipeline-research.md): tablet → PNG frames → `pnpm art` → atlas. FlipaClip PNG export is premium. Krita is the free alternative.

## Implementation shaping
Likely a multi-Milestone Initiative, sequenced so she's coding by the end of the first one:
1. **Lab skeleton (Tim-led):** repo, workspace, first game from the template, CI, Pages preview, quest-card format, Tim's Claude setup (CLAUDE.md teaching rules, Phaser agent skills, quest and hint commands), her laptop toolchain and deploy key. The repo, workspace, first game, CI and the `main` ruleset already exist from the starter scaffold (2026-12-19).
2. **First steps (learning modules 0–2):** the Santa-game PRIMM bridge, toolbelt, first scene with her drawn character (minimal art pipeline).
3. **First shipped game (modules 3–7):** game feel, rules in TS with tests, data-driven content, the full art pipeline, an itch.io release.
Later modules (8–11, starting with debugging) stay a backlog her interests reorder. Bounded contexts: tooling/CI (Tim), kit (Tim, later shared), games (the learner), art pipeline (shared), learning materials (Tim). Shaping only; the planner decomposes.

## Candidate behavior
- **LAB-new-new-game** (proposed): When Tim or the learner runs `pnpm new-game <name>`, the lab shall create `games/<name>` from the template with a runnable dev server.
- **LAB-new-ci** (proposed): When a branch is pushed, CI shall typecheck, run tests and build every changed game, and report the result on the PR.
  > **Superseded by plan:** CI runs on pull requests and on pushes to `main`, and checks every game each run — [milestone-1.md](./milestone-1.md)
  > § Milestone Constraints › Supersedes research, item 2.
- **LAB-new-art** (proposed): When `pnpm art` runs, the pipeline shall pack every `art/raw/<char>/<anim>/` frame set into a Phaser atlas without changing her pixels beyond trimming.

## Inline decision record
- **Vitest** for tests. Same toolchain as Vite, so nothing extra to learn.
- **Game rules in plain TS outside Phaser.** Testable, and teaches separation of concerns (module 4).
- **Data-driven stats and levels in JSON**, typed by TS interfaces. Introduced in module 5, not day one.
- **Quest cards with 3-tier hints** in `quests/` replace the earlier `/hint` command idea, since she won't run Claude.
- **Hosting:** GitHub Pages for previews by default (Cloudflare Pages is equivalent), itch.io (under Tim's account) for releases, deployed by CI with butler.
- **Public repo, nothing personal in it.** The plans say "the learner" with no name or exact age, her commits use a handle, and anything pushed, including her art, is public for good. *Relaxed 2026-12-20:* her first name on her own work is fine; her school, the home address and similar details stay out. See the Initiative's Grounding.
- **Turborepo and Nx deferred.** pnpm workspaces are enough at this scale.
- **Backend (e.g. Supabase) and monetization out of scope** for this Initiative.

## Open Questions
- [x] Collaboration flow until she's 13: home Forgejo mirror (real PRs now) or Tim syncing her local branches? **Neither: a deploy key and branch PRs.** See the repo-shape Investigation (decided 2026-12-19).
- [x] Are they in the EU or UK? Dropped 2026-12-19: it only mattered to the Gemini option, which was not chosen.
- [ ] FlipaClip premium (PNG export) vs the Krita route for animation.
- [ ] Pixel art or painterly style for game #1? This sets `pixelArt` and frame sizes.
- [ ] Public itch.io page or family-only at first?

## Next Step
**Handed off:** `formwork-plan` routed this to `formwork-plan-initiative` on 2026-12-19. The plan is [`initiative.md`](./initiative.md). The open questions above are asked when the Milestone that needs them is planned.
- [x] Tim reviews the three Investigations, especially the AI-role change (ADR-003). All three accepted 2026-12-19.
- [x] Optional: `formwork-review-plan` in a fresh context. Done 2026-12-19 on the Initiative; its findings were applied on 2026-12-20.
- [x] Move this folder into the new repo. Done 2026-12-19: the repo is `T-Schill/pixel-lab` (first drafted as `game-lab`). The folder then graduated from `.formwork/plans/draft/` to `.formwork/plans/active/` with the Initiative.
- [x] Run `formwork-plan` on this folder. Done 2026-12-19.

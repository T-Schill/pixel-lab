# Investigation: Game engine for the game lab

**Date:** 2026-12-18
**Status:** Approved
**Author(s):** Claude (for Tim)
**Parent dossier:** `.formwork/plans/active/game-lab-foundation/dossier.md`
**Feeds Initiative:** LAB (`../initiative.md`)

## Problem Statement & Constraints

Pick the 2D game engine/framework the lab standardizes on. It's the surface the learner will write most of her code against for the next year or two. Tim owns the infrastructure around it.

### Constraints
- Runs in the browser, so games ship as static files (itch.io and Pages hosting).
- Text-based language, ideally TypeScript, so she gets the "real engineering" path Tim wants and Tim can apply his web/infra strength.
- Must work on her light laptop. That rules out heavy editors and needs no GPU-class requirements.
- Gentle bridge from Scratch and CodeMonkey: sprites, events, positions and loops should map onto concepts she already has.
- Good docs and examples, and well represented in AI training data (Tim's AI-assisted prep depends on it).

### Out of Scope
- 3D. Native, mobile store or console export.

## Options Considered

### Option A: Phaser 4 (TypeScript, Vite)
**Description:** The current major version of the most widely used HTML5 2D framework. 4.0 shipped in April 2026. The latest is v4.3.0 "Arrakis" (10 Dec 2026). The official scaffolder `npm create @phaserjs/game@latest` offers a Vite + TypeScript template.
**Pros:** Phaser's own guidance says "if you're starting a new project, there's no reason to start on Phaser 3." Most everyday APIs (sprites, text, tilemaps, input, Arcade physics, audio, tweens) are unchanged from v3, so the huge v3 tutorial base mostly still applies. It has a new rewritten WebGL renderer and a unified Filter system. It ships official agent "skills" (`npx skills add phaser.io`) including a v3→v4 migration skill. That's useful for keeping Claude's suggestions v4-correct during Tim's prep. It has a scene system, loader, Arcade physics, tilemaps (Tiled), and texture atlases built in.
**Cons:** A larger API surface than a beginner library. It's object-oriented (classes, `this`), so it's heavier for a child under 13 at first. A minority of older tutorials use v3-only APIs (preFX/postFX, pipelines, `setTintFill`, `Geom.Point`).
**Risks:** Some AI and blog code will be v3-flavoured. Mitigate with the official migration skill/guide and by pinning the version.
**Cost / Effort:** Low for Tim to stand up. Medium ramp for the learner. Use a thin "kid kit" API to soften it (see repo investigation).
**Open Questions:** Does the scaffolder's optional telemetry file (`log.js`) need removing? (Yes, delete it, per the template notes.)

### Option B: Phaser 3
**Description:** The previous major version, with the most tutorials ever written for it.
**Pros:** The largest pool of examples.
**Cons:** Starting new on the superseded major contradicts Phaser's own advice. A later migration would be a forced chore.
**Risks:** Diminishing support.
**Cost / Effort:** Same as A now, plus a migration later.
**Open Questions:** None.

### Option C: KAPLAY (formerly Kaboom.js)
**Description:** A "fun-first" JS/TS game library with a component model (`add([sprite("bean"), pos(80,40), area(), body()])`). It has an online playground (KAPLAYGROUND) and 90+ examples. MIT licensed, ~1.8k GitHub stars.
**Pros:** The friendliest first contact. Very short programs, feels close to Scratch's "sprite + behaviours", and has an instant browser playground.
**Cons:** Much smaller community and ecosystem. Thinner AI training coverage. Fewer production-grade features (scene tooling, atlas workflows, large-game patterns). Its global-function style teaches less transferable structure.
**Risks:** Bus factor and project continuity, given its smaller maintainer base.
**Cost / Effort:** Lowest ramp for the learner. Higher chance of outgrowing it within a year.
**Open Questions:** None needed for the decision.

### Option D: Excalibur.js
**Description:** A TypeScript-first 2D engine.
**Pros:** Clean TS design and good typing.
**Cons:** A small community and few kid-oriented resources.
**Risks:** Same as C.
**Cost / Effort:** Medium.

### Option E (outside check): Godot 4
**Description:** A free, open-source editor-based engine using GDScript. It exports to the web.
**Pros:** A visual editor (scene tree, inspector) is very approachable for artistic kids. A strong kid and education community. Transferable to "real" engines.
**Cons:** Not TypeScript or web-native, so it sidesteps Tim's strengths and the web toolchain he wants to teach. A heavier editor on a light laptop. Web exports are larger and slower to load. Git diffs of scene files are less readable for review.
**Risks:** Splits the lab across two ecosystems if web work also happens.
**Cost / Effort:** Medium-high to set up a review and CI flow comparable to the TS path.

## Comparison Matrix

| Axis | Phaser 4 | Phaser 3 | KAPLAY | Excalibur | Godot 4 |
|---|---|---|---|---|---|
| Learnability under 13 (first week) | Medium | Medium | **High** | Medium | High (editor) |
| Room to grow (year 2+) | **High** | Medium (superseded) | Low-Med | Medium | **High** |
| Docs, examples, community | **High** | **High** | Medium | Low-Med | **High** |
| TypeScript and web-native | **Yes** | Yes | Yes | **Yes** | No |
| AI familiarity (Tim's prep) | High (+ official skills) | **Highest** | Medium | Low | High |
| Fits Tim's strengths | **High** | High | High | High | Low |
| Light-laptop friendly | **High** | High | **High** | High | Medium |

## What Was Ruled Out & Why
- **Unity, Unreal:** Heavy installs, C#/C++, and not browser-first. Overkill for 2D and a light laptop.
- **Raw canvas, or JS/CSS like the Santa game:** Great as a one-off "how engines work" lesson (and the Santa game already did this). As a foundation it means re-inventing loops, physics and loaders instead of learning game design.
- **Three.js, Babylon:** 3D-first.
- **PixiJS:** A renderer, not a game framework. It lacks scenes, physics and input conventions.

## Readers of what this changes
none — no signal changed (greenfield; no existing code).

## Recommendation

**Chosen Option:** A, Phaser 4 (TypeScript, Vite), with an optional 1–2 session KAPLAY "warm-up" if the first Phaser week feels heavy.

**Reasoning:** Phaser 4 wins the long-horizon axes (room to grow, community, AI familiarity, Tim's strengths) and Phaser explicitly recommends it for new projects. The learnability gap against KAPLAY is real. It's better closed with a small kid-facing helper module and the Use→Modify→Create progression than by picking a library she'll outgrow.

**Trade-offs Accepted:** A steeper first week. Some v3-era tutorial code will need translating (Tim catches it during review).

## ADR Section

### ADR-001: Phaser 4 + TypeScript is the lab's game engine
**Date:** 2026-12-18
**Status:** Accepted (Tim, 2026-12-19)
**Deciders:** Tim

#### Context
The family game lab needs one 2D engine that the learner (under 13, strong Scratch/CodeMonkey background, new to text code) can start on and grow with for years. Tim, an experienced web/infra engineer, builds the tooling around it. Games ship to the browser (itch.io, static hosting). Candidates were Phaser 4, Phaser 3, KAPLAY, Excalibur, and Godot 4 as an outside check.

#### Decision
Standardize on Phaser 4 (pinned minor version) with TypeScript and Vite, scaffolded from the official `@phaserjs/game` Vite+TS template. Kid-facing simplification lives in a lab-owned helper module, not in a different engine.

> **Superseded by plan:** the extracted record says the lab's template follows `hello-world`'s layout, and that the helper module is deferred until real friction shows up — [milestone-1.md](../milestone-1.md)
> § Milestone Constraints › Supersedes research, items 3 and 4.

#### Consequences
##### Positive
- The biggest 2D web community and example base. The everyday API is largely shared with v3.
- The TypeScript and Vite toolchain matches Tim's skills and transfers to general web work.
- Official agent skills help keep AI-assisted prep correct for v4.
##### Negative
- A steeper first contact than KAPLAY or Godot's editor.
- Some v3-only tutorial code (FX, pipelines, tint fill, Geom.Point) needs translating.
##### Neutral
- Godot remains a possible later "second engine" lesson.

#### Alternatives Considered
Phaser 3 (superseded), KAPLAY (friendlier but smaller and outgrown sooner), Excalibur (small community), Godot 4 (not web/TS-native).

#### Review Trigger
Revisit if, after about 6 weeks, the learner's motivation is dropping because of engine friction, not design difficulty. Also revisit if she asks for 3D or console/mobile export.

#### References
- Phaser downloads/stable (v4.3.0, 2026-12-10): https://phaser.io/download/stable
- "Phaser 3 vs Phaser 4": https://phaser.io/news/2026/05/phaser-3-vs-phaser-4
- v3→v4 migration guide: https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/MIGRATION-GUIDE.md
- KAPLAY: https://github.com/kaplayjs/kaplay

## Next Step
**Next action:** None. Tim confirmed Phaser 4 on 2026-12-19. Milestone LAB.1 extracts the ADR into `harness/decisions/`.

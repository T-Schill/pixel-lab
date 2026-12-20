# ADR-001: Phaser 4 + TypeScript is the lab's game engine

**Status:** Accepted (Tim, 2026-12-19)

**Source:** `.formwork/plans/active/game-lab-foundation/research/engine-choice-investigation.md` (ADR Section)

**Date:** 2026-12-18

**Deciders:** Tim

> **Amended at extraction (2026-12-20).** Two lines of the Decision differ from the research file.
>
> 1. The research said games are scaffolded from the official `@phaserjs/game` Vite + TypeScript template. This record says the lab's template follows the layout of `hello-world`, because that is the code the lessons already read.
> 2. The research said kid-facing simplification lives in a lab-owned helper module. This record says the helper is deferred until real friction shows up, because a helper written ahead of that is a guess. Read-before-write lessons, the template and the quest cards soften the first weeks instead.
>
> Both changes come from the Milestone LAB.1 plan (Milestone Constraints, Supersedes research, items 3 and 4) and the Initiative (Notes for Future Sessions). Nothing else in the record changed.

## Context

The family game lab needs one 2D engine that the learner (under 13, strong Scratch/CodeMonkey background, new to text code) can start on and grow with for years. Tim, an experienced web/infra engineer, builds the tooling around it. Games ship to the browser (itch.io, static hosting). Candidates were Phaser 4, Phaser 3, KAPLAY, Excalibur, and Godot 4 as an outside check.

## Decision

Standardize on Phaser 4 (pinned minor version) with TypeScript and Vite.

The lab's game template follows the layout of `hello-world`: `src/main.ts`, `src/scenes/`, `src/rules/` and one Vite config. It is not scaffolded from the official `@phaserjs/game` template.

A lab-owned, kid-facing helper module is deferred until real friction shows up. Until then, read-before-write lessons, the template and the quest cards soften the first weeks. When simplification is needed it stays inside this engine; it is not a reason to move to a different one.

## Consequences

### Positive

- The biggest 2D web community and example base. The everyday API is largely shared with v3.
- The TypeScript and Vite toolchain matches Tim's skills and transfers to general web work.
- Official agent skills help keep AI-assisted prep correct for v4.

### Negative

- A steeper first contact than KAPLAY or Godot's editor.
- Some v3-only tutorial code (FX, pipelines, tint fill, Geom.Point) needs translating.

### Neutral

- Godot remains a possible later "second engine" lesson.

## Alternatives Considered

Phaser 3 (superseded), KAPLAY (friendlier but smaller and outgrown sooner), Excalibur (small community), Godot 4 (not web/TS-native).

## Review Trigger

Revisit if, after about 6 weeks, the learner's motivation is dropping because of engine friction, not design difficulty. Also revisit if she asks for 3D or console/mobile export.

## References

- Phaser downloads/stable (v4.3.0, 2026-12-10): https://phaser.io/download/stable
- "Phaser 3 vs Phaser 4": https://phaser.io/news/2026/05/phaser-3-vs-phaser-4
- v3→v4 migration guide: https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/MIGRATION-GUIDE.md
- KAPLAY: https://github.com/kaplayjs/kaplay

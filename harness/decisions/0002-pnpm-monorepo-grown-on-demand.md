# ADR-002: The game lab is a pnpm monorepo, grown on demand

**Status:** Accepted (Tim, 2026-12-19). Amended (Tim, 2026-12-22).

**Source:** `.formwork/plans/active/game-lab-foundation/research/repo-shape-investigation.md` (ADR Section)

**Date:** 2026-12-18

**Deciders:** Tim

> **Amended at extraction (2026-12-20).** Two parts of the record differ from the research file.
>
> 1. The research put every game under `games/` and lesson code in a `playground/` folder. This record splits the repo by owner: `games/` is the learner's, and `examples/` holds the parent's games. No `playground/` is built. The Initiative made that split.
> 2. The research said nothing personal is committed and names stay out. Tim relaxed that on 2026-12-20: the learner's first name on her own work is fine. Her school, the home address, contact details and photos stay out. The Decision and the last Negative consequence carry the relaxed rule.
>
> Both changes come from the Milestone LAB.1 plan (Milestone Constraints, Supersedes research, items 1 and 6). Nothing else in the record changed.

> **Amended 2026-12-22 (Tim).** How a learner's work reaches the repo is simpler now: each learner has a GitHub account that is added as a collaborator. The earlier flow, a deploy key on the learner's laptop, took more setup than it was worth and is dropped. The Context, the Decision, the Consequences and the Review Trigger carry the change.

## Context

Tim and the learner (under 13) will build several small browser games together from two computers, using Formwork plans. Options were a monorepo, a repo per game, or one app containing all games.

## Decision

Use one public `pixel-lab` repository (`T-Schill/pixel-lab`) as a pnpm workspace. Each game is an independent Vite + Phaser app. The learner's games live under `games/`, and the parent's games live beside them under `examples/`. Shared code moves into `packages/kit` only once a second game needs it. Plans live in `.formwork/plans/`, decisions in `harness/decisions/` (the Formwork defaults).

A learner's work reaches the repo from a GitHub account that is added as a collaborator: a new starter account, or one they already have. The learner pushes branches, and Tim merges the pull requests. A ruleset on `main` requires a pull request and passing CI.

Because the repo is public, identifying details stay out of it: the learner's school, the home address, contact details and photos. Her first name on her own work is fine. Plans and lab documents say "the learner".

## Consequences

### Positive

- A single clone and CI. Plans sit next to code. Games stay independently shippable.
- Extracting shared code becomes a planned lesson, not premature architecture.

### Negative

- Tim maintains workspace config and the list of collaborators.
- Everything pushed is public, including her art. Her school, the home address, contact details and photos stay out.

### Neutral

- Adding another learner is one collaborator invite. The layout and the branch-and-PR habit stay the same.

## Alternatives Considered

Repo per game (duplication), single app with scenes (coupled, can't ship one game), Turborepo or Nx (premature). For the flow: a deploy key on the learner's laptop (tried first, and more setup than it was worth), a home Forgejo mirror (one more service to run) and Tim syncing her local branches (manual, kept as the fallback). For the repo home: staying private on GitHub Free (no rulesets or Pages) and paying for GitHub Pro (not worth it for a hobby repo).

## Review Trigger

CI time exceeds about 5 minutes. Or more than ~5 games exist. Or the family wants the repo private again, which would drop the ruleset and Pages unless the account moves to a paid plan.

## References

- GitHub Terms of Service, age requirement: https://docs.github.com/en/site-policy/github-terms/github-terms-of-service

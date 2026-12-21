# ADR-003: Claude is the parent's tool; the learner writes her own code by default

**Status:** Accepted (Tim, 2026-12-19). Amended (Tim, 2026-12-21).

**Source:** `.formwork/plans/active/game-lab-foundation/research/ai-tutor-setup-investigation.md` (ADR Section)

**Date:** 2026-12-18

**Deciders:** Tim

## Context

The game lab aims to teach the learner (under 13) real programming. The original plan had her use Claude Code as a tutor on Tim's account. Claude's consumer terms require users to be 18+ and forbid making an account available to anyone else. GitHub (and so Copilot) requires users to be 13+. Research on novices (Prather et al. 2024) shows generative AI tends to widen the gap for struggling learners, while PRIMM-style read-predict-modify lessons show positive results for ages 11–14.

This is also a hobby project for fun. It has no compliance or security requirements of its own, and its rules should not get in the way of an afternoon spent making a game together.

## Decision

Claude Code is Tim's tool, on Tim's account and Tim's computer. He uses it for lesson and quest preparation, tiered hints, scaffolding and kit code, and review preparation.

By default the learner writes her own code, with Tim, documentation, examples and pre-authored hints. She has no AI tool of her own, and Claude does not run on her laptop.

Tim may also use Claude on her games when the two of them are working together in his session: to explain something, to show how a piece could be written, or to write some of it. How much is his call each time.

This is a teaching default, not an enforced rule. No CI check keeps an AI agent out of `games/`. `AGENTS.md` tells an agent to leave her code alone unless Tim asks.

Giving her an AI assistant of her own is reconsidered at 13 (GitHub Copilot under tutor-mode instructions), and only once she can plan and debug unaided.

## Amended 2026-12-21

The decision as first written said Claude Code is used only for Tim's own preparation and that her coding loop is AI-free. Milestone LAB.1 then built two guards on top of it: a CI check that failed any agent commit under `games/`, and a Claude settings rule that denied Claude's edits there.

Tim relaxed this before any of it reached `main`. The guards made the lab stricter than a family hobby project needs, and they would have blocked him from sitting down with her and using Claude on her game now and then. The CI check is removed, the settings rule is dropped from the plan, and the rule is written as a default that Tim can set aside.

Two things did not change. She still has no AI account of her own, because the providers' age terms have not changed. And the default is still that she writes her own code, because that is how she learns.

## Consequences

### Positive

- Tim stays the account holder and the one operating Claude, as Anthropic's and GitHub's terms expect.
- Her learning follows evidence-backed practice most of the time, and the code in her games is mostly hers.
- Tim's prep effort drops sharply.
- Working on her game together with AI help is allowed when it makes a session better.

### Negative

- No on-demand AI help for her between sessions.
- Tim must author hints and quests (AI-assisted).
- Nothing stops AI-written code from landing in her games. Keeping the balance is Tim's judgment, session by session.

### Neutral

- The tutor-rule text can be reused later as Copilot instructions.

## Alternatives Considered

Gemini via Family Link (region-limited, chat-only, reliance risk), no AI at all (wastes Tim's leverage), a custom API tutor (organization-level compliance).

Enforcing the rule with a CI check and a settings rule was built and then removed, for the reasons in the amendment above.

## Review Trigger

The learner turns 13. Or Anthropic's or GitHub's age terms change. Or she's routinely blocked for long stretches between sessions. Or Tim finds that AI help in shared sessions is doing her thinking for her.

## References

- Anthropic Consumer Terms: https://anthropic.com/legal/terms
- Age assurance on Claude: https://support.claude.com/en/articles/15171100-age-assurance-on-claude
- Guidelines for organizations serving minors: https://support.claude.com/en/articles/9307344
- GitHub ToS: https://docs.github.com/en/site-policy/github-terms/github-terms-of-service
- Gemini for under-13s (Family Link): https://support.google.com/gemini/answer/16109150
- Prather et al. 2024: https://arxiv.org/abs/2405.17739
- Claude Code output styles: https://code.claude.com/docs/en/output-styles

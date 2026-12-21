# ADR-003: Claude is the parent's teaching assistant; the child's coding loop is AI-free until an age-eligible tool is earned

**Status:** Accepted (Tim, 2026-12-19)

**Source:** `.formwork/plans/active/game-lab-foundation/research/ai-tutor-setup-investigation.md` (ADR Section)

**Date:** 2026-12-18

**Deciders:** Tim

## Context

The game lab aims to teach the learner (under 13) real programming. The original plan had her use Claude Code as a tutor on Tim's account. Claude's consumer terms require users to be 18+ and forbid making an account available to anyone else. GitHub (and so Copilot) requires users to be 13+. Research on novices (Prather et al. 2024) shows generative AI tends to widen the gap for struggling learners, while PRIMM-style read-predict-modify lessons show positive results for ages 11–14.

## Decision

Claude Code is used only by Tim: lesson and quest preparation, tiered hints, scaffolding and kit code, and review preparation. The learner writes her own code with Tim, documentation, examples and pre-authored hints. Introducing an AI assistant to her loop is reconsidered at 13 (GitHub Copilot under tutor-mode instructions), and only once she can plan and debug unaided.

## Consequences

### Positive

- Compliant with Anthropic's and GitHub's terms.
- Her learning follows evidence-backed practice. Her code is demonstrably hers.
- Tim's prep effort drops sharply.

### Negative

- No on-demand AI help for her between sessions.
- Tim must author hints and quests (AI-assisted).

### Neutral

- The tutor-rule text can be reused later as Copilot instructions.

## Alternatives Considered

Gemini via Family Link (region-limited, chat-only, reliance risk), no AI at all (wastes Tim's leverage), a custom API tutor (organization-level compliance).

## Review Trigger

The learner turns 13. Or Anthropic's or GitHub's age terms change. Or she's routinely blocked for long stretches between sessions.

## References

- Anthropic Consumer Terms: https://anthropic.com/legal/terms
- Age assurance on Claude: https://support.claude.com/en/articles/15171100-age-assurance-on-claude
- Guidelines for organizations serving minors: https://support.claude.com/en/articles/9307344
- GitHub ToS: https://docs.github.com/en/site-policy/github-terms/github-terms-of-service
- Gemini for under-13s (Family Link): https://support.google.com/gemini/answer/16109150
- Prather et al. 2024: https://arxiv.org/abs/2405.17739
- Claude Code output styles: https://code.claude.com/docs/en/output-styles

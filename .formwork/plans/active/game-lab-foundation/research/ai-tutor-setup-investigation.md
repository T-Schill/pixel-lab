# Investigation: AI's role in her learning

**Date:** 2026-12-18
**Status:** Approved
**Author(s):** Claude (for Tim)
**Parent dossier:** `.formwork/plans/active/game-lab-foundation/dossier.md`
**Feeds Initiative:** LAB (`../initiative.md`)

## Problem Statement & Constraints

The original vision was "VS Code + Claude Code as a tutor for the learner, set up in advance by Tim." The question is where AI sits in her learning loop, given both the terms of service and the learning research.

### Constraints
- **Claude consumer terms (verified 2026-12-18):** "You must be at least 18 years old…" and "You may not share your Account login information… You also may not make your Account available to anyone else." Anthropic's help centre restates that Claude "is only available to people over 18 years" and runs age-assurance checks. **So the learner can't use Claude or Claude Code herself, including on Tim's logged-in account and including when supervised.** (Anthropic's separate "organizations serving minors" guidelines apply to companies building API products with age verification and moderation. They're not a route for a family.)
- **GitHub:** Users must be 13+. Copilot (including Copilot Free) needs a GitHub account, so it's available to her at 13 at the earliest.
- **Learning goal:** Real understanding and independence, not vibe coding.
- Tim supervises most sessions.

### Out of Scope
- Building a custom AI product for her on the API. That would make Tim an "organization serving minors", which is a heavy compliance load, and it's not the goal.

## Options Considered

### Option A: Claude is Tim's teaching assistant, and the learner's loop is AI-free
**Description:** Tim uses Claude Code (Learning output style, Formwork skills, a repo CLAUDE.md) to plan lessons, write quest cards with tiered hints, build the scaffolding and kit, pre-review her branches, and explain concepts to *him* so he can teach them. The learner writes all of her own code with Tim, docs, examples, compiler errors and pre-written hints as her support.
**Pros:** Fully within the terms. Matches the strongest learning evidence for novices (below). Tim's experience multiplies: lesson prep that would take hours takes minutes. Tiered hints written ahead of time do the job a `/hint` command would have done.
**Cons:** No on-demand AI help for her when Tim isn't around. Her "stuck" moments wait for Tim or for the hints.
**Risks:** Tim becomes the bottleneck. Mitigate with good hint cards and the Phaser examples.
**Cost / Effort:** Low. Hint and quest authoring is the main work, and Claude speeds it up.

### Option B: An age-eligible AI for her
**Description:** Google Gemini through a Family Link supervised account (parent-enabled, with added filters; **not available in the EEA, Switzerland or the UK**). Or GitHub Copilot Free once she's 13, configured with tutor-style repo instructions.
**Pros:** On-demand help that's within its own terms. Copilot sits right in VS Code.
**Cons:** Gemini is a general chatbot, not an in-editor tutor, and region-limited. Copilot isn't possible until 13. Both default to *writing code for her*, unless tutor instructions steer them.
**Risks:** Over-reliance (see the evidence). Gemini's kid filters "are not perfect" (Google's own wording).
**Cost / Effort:** Low to set up. Ongoing supervision.

### Option C: No AI for anyone at first
**Pros:** The purest learning path.
**Cons:** Throws away Tim's biggest productivity lever for lesson prep and tooling.

## Evidence that shapes the choice
- **Prather et al. 2024, "The Widening Gap" (ICER '24):** Novices with Copilot and ChatGPT who were already strong went faster. Students who struggled got *worse*, gaining an "illusion of competence" and accepting suggestions more often (34% vs 25%). Small sample (21), but consistent with the wider literature.
- **PRIMM (Sentance, Waite & Kallia 2019):** Around 500 students aged 11–14. Structured Predict→Run→Investigate→Modify→Make lessons outperformed controls. What the evidence backs is *reading and predicting code before writing it*. AI that writes code skips exactly that step.

## Comparison Matrix

| Axis | A: Claude for Tim, AI-free for her | B: kid-eligible AI | C: no AI |
|---|---|---|---|
| Within service terms | **Yes** | Yes (region and age limits) | Yes |
| Learning value for a novice | **High** | Medium (reliance risk) | High |
| Her independence when Tim's away | Medium (hints, docs) | **High** | Low-Med |
| Tim's prep leverage | **High** | Medium | Low |
| Setup effort | Low | Low | None |

## What Was Ruled Out & Why
- **The learner using Claude Code on Tim's account (even supervised, logged out afterwards):** Breaks both the 18+ rule and the no-sharing rule. This was the original vision, so it's worth stating plainly.
- **A custom API tutor:** Organization-level child-safety obligations (age verification, moderation, COPPA-style compliance). Out of proportion for a family lab.

## Readers of what this changes
- The project memory line "VS Code + Claude Code as a tutor [for the learner]" **changes** to "Claude Code as Tim's teaching assistant."
- Any later CLAUDE.md, slash commands or permissions plan **changes** audience: written for Tim's sessions, not hers.

## Recommendation
**Chosen Option:** A now. Revisit B at 13 (Copilot with a tutor-mode `.github/copilot-instructions.md`), and only after she shows she can plan and debug without it.

**Reasoning:** It's the only option that is fully within the terms *and* backed by the learning evidence. It keeps Claude where it's most valuable: amplifying the parent-teacher.

**Trade-offs Accepted:** She has less on-demand help between sessions. Tim invests in hint cards.

### What Tim's Claude setup looks like (for planning)
- A repo `CLAUDE.md` written for Tim: the lab's teaching rules ("never complete a quest's TODO; draft hints in 3 tiers; review her code for understanding, not style; suggest one improvement at a time").
  > **Superseded by plan:** the rules live in `AGENTS.md`, and `CLAUDE.md` is one line that imports it — [milestone-1.md](../milestone-1.md)
  > § Milestone Constraints › Supersedes research, item 5.
- A custom output style or the built-in **Learning** style when Tim himself learns new game-dev concepts. It leaves `TODO(human)` pieces for him, which is great for Tim's own growth.
- Project skills or commands: `/quest-draft`, `/hint-tiers`, `/review-her-branch` (prepares Tim's review notes and questions to ask her), `/explain-for-kids` (an explanation Tim can relay in his own words).
- Hooks are unnecessary in her loop, since she isn't running Claude.

## ADR Section

### ADR-003: Claude is the parent's teaching assistant; the child's coding loop is AI-free until an age-eligible tool is earned
**Date:** 2026-12-18
**Status:** Accepted (Tim, 2026-12-19)
**Deciders:** Tim

#### Context
The game lab aims to teach the learner (under 13) real programming. The original plan had her use Claude Code as a tutor on Tim's account. Claude's consumer terms require users to be 18+ and forbid making an account available to anyone else. GitHub (and so Copilot) requires users to be 13+. Research on novices (Prather et al. 2024) shows generative AI tends to widen the gap for struggling learners, while PRIMM-style read-predict-modify lessons show positive results for ages 11–14.

#### Decision
Claude Code is used only by Tim: lesson and quest preparation, tiered hints, scaffolding and kit code, and review preparation. The learner writes her own code with Tim, documentation, examples and pre-authored hints. Introducing an AI assistant to her loop is reconsidered at 13 (GitHub Copilot under tutor-mode instructions), and only once she can plan and debug unaided.

#### Consequences
##### Positive
- Compliant with Anthropic's and GitHub's terms.
- Her learning follows evidence-backed practice. Her code is demonstrably hers.
- Tim's prep effort drops sharply.
##### Negative
- No on-demand AI help for her between sessions.
- Tim must author hints and quests (AI-assisted).
##### Neutral
- The tutor-rule text can be reused later as Copilot instructions.

#### Alternatives Considered
Gemini via Family Link (region-limited, chat-only, reliance risk), no AI at all (wastes Tim's leverage), a custom API tutor (organization-level compliance).

#### Review Trigger
The learner turns 13. Or Anthropic's or GitHub's age terms change. Or she's routinely blocked for long stretches between sessions.

#### References
- Anthropic Consumer Terms: https://anthropic.com/legal/terms
- Age assurance on Claude: https://support.claude.com/en/articles/15171100-age-assurance-on-claude
- Guidelines for organizations serving minors: https://support.claude.com/en/articles/9307344
- GitHub ToS: https://docs.github.com/en/site-policy/github-terms/github-terms-of-service
- Gemini for under-13s (Family Link): https://support.google.com/gemini/answer/16109150
- Prather et al. 2024: https://arxiv.org/abs/2405.17739
- Claude Code output styles: https://code.claude.com/docs/en/output-styles

## Next Step
**Next action:** None. Tim accepted this on 2026-12-19. Milestone LAB.1 extracts the ADR into `harness/decisions/`.

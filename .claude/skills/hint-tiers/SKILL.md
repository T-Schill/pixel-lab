---
name: hint-tiers
description: Write three tiered hints in words (a question, where to look, a near-solution) for a place where the learner is stuck, as text for Tim to pass on. Use when Tim describes where she is stuck and asks for hints.
argument-hint: "[where she is stuck]"
---

# Three hints for where she is stuck

First, read `AGENTS.md` at the top of this repository and follow its Teaching rules in everything you do here. They are not repeated in this file.

Tim typed: `$ARGUMENTS`

That is where the learner is stuck. If it is empty, or too thin to tell what she is trying to do and what happens instead, ask Tim one or two short questions first.

## Steps

1. **Read the guide.** `harness/guides/quest-cards.md` says what each of the three hints is for and how a hint is worded. Follow it.
2. **Understand the stuck point.** If Tim names a quest, read its card in `quests/`. You may read her code under `games/` to see what she has, and `examples/` and `templates/new-game/` to find a good place to point her to. Reading is all: change nothing there. `AGENTS.md` says which Phaser version the lab uses, so check what you say against it.
3. **Write the three hints** in your reply to Tim:
   - **Hint 1** is a question. It turns her to the right idea and gives nothing away.
   - **Hint 2** says where to look: a file, a function, a line in an example game, an error message, a tool.
   - **Hint 3** is a near-solution in plain words. It says what the code has to do. She still writes it.
4. **Add one line for Tim only:** what you think she has misunderstood, so he knows what to listen for.

## Rules for the hints

- Words, never code. A name in backticks is fine. A line she could copy is not, and neither is a corrected version of her code.
- Each hint gives a little more than the one before. Tim gives them one at a time, and stops as soon as she is moving again.
- Write them to her as "you", in short, plain sentences a child under 13 can follow, so Tim can read them out or say them in his own words.
- They are hints for this one stuck point. Do not solve the rest of the quest.

## Files

This command writes no file. The hints are text for Tim.

Only when Tim asks for the hints to go on a card, put them under that card's `## Hints` heading in `quests/`, in the format the guide gives, then run `node scripts/check-quests.mjs` and tell him the result. Never write anything under `games/`.

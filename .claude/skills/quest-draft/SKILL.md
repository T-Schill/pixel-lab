---
name: quest-draft
description: Draft one quest card for the learner in quests/module-N/, in the lab's card format, then run the format check and show the card. Use when Tim asks for a new quest card, for example /quest-draft 2 move with arrow keys.
argument-hint: "[module number] [topic]"
---

# Draft a quest card

First, read `AGENTS.md` at the top of this repository and follow its Teaching rules in everything you do here. They are not repeated in this file.

Tim typed: `$ARGUMENTS`

The first word is the module number. The rest is the topic of the card. If the module number or the topic is missing, ask Tim for it and write nothing until he answers.

This command writes one file: the card. It changes nothing else, and it never touches `games/`.

## Steps

1. **Read the guide.** `harness/guides/quest-cards.md` has the card format, a complete example, the three hint tiers and the writing rules. Follow it exactly.
2. **Find out what the module teaches.** The module sequence and the Scratch skills map are in `.formwork/plans/active/game-lab-foundation/research/learning-path-research.md`. If that file has moved, look for `learning-path-research.md` under `.formwork/plans/`.
3. **Read the cards that exist.** Look in `quests/`, and in `quests/module-<N>/` most of all. Do not draft a card that repeats one, and match the voice of the cards already there.
4. **Check the real names.** The learner's game starts as a copy of `templates/new-game/`, and she reads `examples/`. Take every file name, variable name and command on the card from those folders, never from memory. `AGENTS.md` says which Phaser version the lab uses.
5. **Pick one concept.** A card teaches one new idea. If the topic needs two, tell Tim, draft the first, and name the second as a card to draft next.
6. **Write the card** at `quests/module-<N>/<slug>.md`. Make the module folder if it is not there. The slug is the quest's name in small letters, numbers and dashes. If a card with that name exists, stop and ask Tim before you change it.
7. **Run the check:** `node scripts/check-quests.mjs`. If it names a problem in your card, fix the card and run it again until it passes. If it names a problem in another card, leave that card alone and tell Tim.
8. **Show Tim the card.** Give the path and the full text. Say that the file is not committed, so he can edit it, commit it or delete it. Do not commit it yourself unless he asks.

## What a good card does

- The goal is one sentence in her words.
- She can tick every done-when item herself, by looking at her game or at what she did.
- The predict-first question has her read code that already exists and say what will happen, before she changes anything.
- Hint 1 is a question. Hint 2 says where to look. Hint 3 is a near-solution in plain words. No hint holds code, and none gives her a line to copy.
- It speaks to her as "you", in short, warm, plain sentences a child under 13 can read alone. It names nobody.
- Nothing on the card is the answer.

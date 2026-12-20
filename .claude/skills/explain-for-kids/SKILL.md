---
name: explain-for-kids
description: Explain one programming or game-making concept for Tim to pass on to the learner in his own words, with a comparison to the Scratch idea she already knows and one question to check it landed. Use when Tim asks how to explain a concept to her.
argument-hint: "[concept]"
---

# Explain one concept, for Tim to pass on

First, read `AGENTS.md` at the top of this repository and follow its Teaching rules in everything you do here. They are not repeated in this file.

Tim typed: `$ARGUMENTS`

That is the concept. If it is empty, ask Tim which concept. If it is really two or three ideas, say so, explain the first, and name the others for another time.

The explanation is for Tim. He passes it on to the learner in his own words, so write it as something he can say out loud to a child under 13, not as a page for her to read. This command writes no file.

## Steps

1. **Find the Scratch idea she already has.** The skills map in `.formwork/plans/active/game-lab-foundation/research/learning-path-research.md` pairs each Scratch idea with what it becomes in TypeScript and Phaser. If that file has moved, look for `learning-path-research.md` under `.formwork/plans/`. If the concept has no Scratch match (files, the terminal, git, tests), say so and compare it to something from everyday life.
2. **Find where she can see it.** Look for the concept in `examples/` or `templates/new-game/`, and give the file and the line, so Tim can show her real code she can run. `AGENTS.md` says which Phaser version the lab uses: check what you say against that version, not against memory.
3. **Write the explanation** in your reply, in this order:
   - **The idea**, in two or three short, plain sentences with no jargon. If a new word is needed, say what it means.
   - **Like in Scratch.** The block or idea she knows, what is the same, and the one thing that is different.
   - **Where to see it.** The file and line in an example game, and what to look at there.
   - **A question to check it landed.** One question Tim can ask her, and the answer to listen for. Make it a question she has to think about, not one she can answer with yes or no.
4. **Add one line for Tim** if there is a common way this concept goes wrong for beginners, so he can spot it.

## Rules

- One concept at a time, and keep it short enough to say in a minute or two.
- Explain with words, and with code that is already in `examples/`. Do not write the code her quest asks her to write, and do not write anything for her game.
- Be correct first and simple second. If the simple version leaves something out, tell Tim what, so he does not have to take it back later.

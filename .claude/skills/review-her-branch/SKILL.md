---
name: review-her-branch
description: Read what the learner changed under games/ on one of her branches and write review notes for Tim - what she did, questions that test her understanding, and one improvement to suggest. Changes no file. Use when Tim asks to review her branch or prepare for a review with her.
argument-hint: "[branch]"
---

# Review notes for one of her branches

First, read `AGENTS.md` at the top of this repository and follow its Teaching rules in everything you do here. They are not repeated in this file.

Tim typed: `$ARGUMENTS`

That is the name of the learner's branch. If it is empty, ask Tim which branch.

This command only reads. It changes no file, in `games/` or anywhere else, and it writes no corrected code. The notes go in your reply to Tim, not in a file.

## Steps

1. **Get the branch without leaving the one you are on.** Run `git fetch origin`. Do not check her branch out, and do not merge, rebase or commit anything. Then settle on one name for her branch and use it in every command below, where it is written `<ref>`. Use `origin/<branch>` when it exists: that is the branch as she pushed it, and the fetch has just brought it up to date. Use the local `<branch>` only when GitHub has no branch of that name. If neither exists, tell Tim and stop.
2. **Read what she changed.** `git diff origin/main...<ref> -- games/` shows her changes under `games/` since the branch left `main`. `git log origin/main..<ref>` shows her commits and their messages. (`origin/main` is `main` as GitHub has it, which the fetch has just brought up to date.) If the branch changes nothing under `games/`, say so and stop.
3. **Read around the change.** Look at the whole of each file she touched, as it is on her branch (`git show <ref>:<path>`), so you know what the change is part of. If she was working on a quest, read its card in `quests/` and note which done-when items the branch meets.
4. **Write the notes for Tim**, in this order:
   - **What she did.** A few plain sentences: what the game does now that it did not do before, and how she made it happen. Say what is good about it, and be specific.
   - **Questions to ask her.** Two or three questions that show whether she understands her own code: what a line does, what would happen if a value changed, why she chose this way. Give Tim the answer to listen for after each one.
   - **One improvement to suggest.** One, not a list. Pick the one she will learn the most from now. Describe it in words, as something Tim can lead her towards with a question. Do not write the improved code.
5. **If something is broken** (the game would not run, or a test would fail), tell Tim what and where, in words, apart from the one improvement. She fixes it herself.

## What the review is for

- It is about what she understands, not about style. Leave out naming, formatting and tidiness, unless one of them is the single thing most worth learning now.
- Never paste a corrected version of her code, and never offer to fix or commit anything on her branch.
- `AGENTS.md` says which Phaser version the lab uses. Check what you say about Phaser against that version.

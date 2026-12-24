# Quest cards: the format and how to write one

This guide is for the parent and for an AI agent helping him. The learner reads the cards themselves, and [`quests/README.md`](../../quests/README.md) tells her how to use one.

A quest card is one small mission for her game. It says what the goal is, how she will know she is done, what to predict before she starts, and it holds three hints she opens only if she chooses to. She writes all the code. Nothing on a card writes it for her.

The rules an agent follows around her work are in [`AGENTS.md`](../../AGENTS.md) (Teaching rules). This guide does not repeat them.

## Where a card lives

```
quests/module-<N>/<slug>.md
```

- `<N>` is the module number from the learning path: [`learning-path-research.md`](../../.formwork/plans/active/game-lab-foundation/research/learning-path-research.md), "Module sequence". Module 1 is the toolbelt, module 2 is the first scene, and so on.
- `<slug>` is the card's file name: small letters, numbers and dashes, such as `make-the-cat-jump.md`.
- A card sits straight inside its module folder, not in a folder below it.
- A file named `README.md` is not a card, and the check skips it.
- Every new card also gets a line in the list in [`quests/README.md`](../../quests/README.md), at the place where she should do it.

## The format

A card has these parts, in this order.

1. **The title.** The first line is `# Quest: <name>`.
2. **The goal.** The next line with anything on it starts `**Goal:**` and gives the goal in one sentence, in her words: "When I press SPACE, the cat jumps." A line or two of welcome or setup may follow it.
3. **`## Done when`**, with at least one `- [ ]` item.
4. **`## Predict first`**, with at least one line: a question she answers before she touches the code.
5. **`## Hints`**, with exactly three `<details>` blocks. Their summaries are `Hint 1`, `Hint 2` and `Hint 3`, in that order. No hint holds a fenced code block.
6. **`## Stretch`**, an extra challenge. This part is optional.

These four are the only `##` headings a card has, and each appears once. Smaller headings (`###`) are allowed inside a part.

A `<details>` block folds shut in VS Code's Markdown preview and on GitHub, so a hint stays hidden until she clicks it. Leave an empty line after the `<summary>` line and before `</details>`, or the Markdown inside the hint is not drawn properly.

### A complete card

```markdown
# Quest: Make the cat jump

**Goal:** When I press SPACE, the cat jumps.

## Done when

- [ ] Pressing SPACE makes the cat jump
- [ ] The cat cannot jump again while it is in the air
- [ ] You committed your work with a message

## Predict first

Find `body.blocked.down` in the example game. What do you think it tells you about the cat?

## Hints

<details>
<summary>Hint 1</summary>

Which part of your scene runs again and again, many times a second?

</details>

<details>
<summary>Hint 2</summary>

Look at how the arrow keys are read in `update()`. The SPACE key can be read in the same place.

</details>

<details>
<summary>Hint 3</summary>

Check two things together: SPACE is pressed, and the cat is standing on the floor. When both are true, push the cat upwards by giving it a speed that points up.

</details>

## Stretch

Make the cat jump higher when SPACE is held down for longer.
```

## The three hints

The hints come in three tiers. Each one gives a little more than the one before, and she opens them one at a time.

| Hint | What it is | What it is for |
|---|---|---|
| Hint 1 | A question | It turns her eyes to the right idea and gives nothing away. "Which part of your scene runs again and again?" Often the question is enough. |
| Hint 2 | Where to look | It names a file, a function, a line in an example game, a page of the documentation or a tool. "Look at how the arrow keys are read in `update()`." She still has to work out what to do there. |
| Hint 3 | A near-solution in words | It says what the code has to do, step by step, in plain sentences. She still turns the words into code herself. |

Hints are words, never code. A name in backticks (`speed`, `update()`, `src/scenes/GameScene.ts`) is fine, because it tells her where to look. A line she could copy into her game is not: no fenced code block, and no finished statement tucked into a sentence either. The check catches fenced code blocks. The rest is up to the writer.

She is asked to try for ten to fifteen minutes, with the debugging steps in `quests/README.md`, before she opens Hint 1. Write the hints for someone who has already tried.

## Writing rules

- **One concept per card.** A card teaches one new idea. If a quest needs two, write two cards. The first card of module 1 is the one exception: it covers her whole first day (run a game, change a value, save the work), so that she ends the day with something working and committed. It is longer than a card should be, so do not copy its length.
- **Done-when items she can tick herself.** Each item is something she can see or do without asking anyone: "Pressing SPACE makes the cat jump", not "The jump code is correct". Keep the list short. A box she has ticked (`- [x]`) still passes the check, so a card she has worked through stays valid.
- **The predict-first question comes before any change.** It asks her to read existing code and say what will happen, before she runs or edits anything. Ask about something she can then try, so she finds out whether she was right.
- **The card speaks to her as "you" and names nobody.** The goal line is the one place written as "I", because it is the goal in her words. No names, of people or of places, go on a card: this repository is public.
- **Short, warm, plain sentences.** She is under 13 and reads the card herself. Use words she knows, and explain a new word the first time it appears.
- **Link to the Git steps, don't repeat them.** When a card asks her to branch, commit or push, link to [`save-your-work.md`](save-your-work.md) and name the part she needs. It shows both ways, the terminal and VS Code.
- **Use the real names.** Check file names, variable names and commands against `templates/new-game/` and `examples/` before you write them on a card. Her game starts as a copy of the template.
- **A card never contains the answer.** Not in a hint, not in the stretch, not in a done-when item.
- **Stretch is optional, for the card and for her.** It is an extra challenge on the same concept, not the next lesson.

## Check a card

Run this at the top of the repository:

```sh
pnpm check-quests
```

It checks every card under `quests/` against the format above and the path rule. For each problem it prints one line with the file and the rule it breaks, and it exits with 1. When every card is good it says how many cards it checked. A folder with no cards passes.

To check cards somewhere else, such as a draft in a temp folder, give the folder:

```sh
node scripts/check-quests.mjs <folder>
```

The `check` job in CI runs the same check on every pull request, so a card that breaks the format cannot merge.

The check tests the shape of a card. It cannot tell whether Hint 1 is really a question, or whether the card is kind and clear. Read every card as she would before it lands.

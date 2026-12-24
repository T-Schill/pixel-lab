# Quest: Make it move by itself

**Goal:** The star drifts across the screen, and I am not pressing any key.

In Scratch you had the `forever` block. Everything inside it happened again and again. Your game has something like that too. It is called `update()`, and it runs about 60 times every second.

This quest is in your own game. Run it with `pnpm dev` in your game's folder, and open `src/scenes/GameScene.ts`.

## Done when

- [ ] The star moves by itself, with your hands off the keyboard
- [ ] You can still catch it
- [ ] You changed one number to make it faster, and then slower
- [ ] You committed your work with a message ([how to do that](../../harness/guides/save-your-work.md))

The star will leave the screen after a while. That is fine for now. Press **F5** in the browser to start again.

## Predict first

Find `create()` and `update()` in `GameScene.ts`, and read the note above each one.

Say you write a line that moves the star a tiny bit to the right. What will you see if that line is at the end of `create()`? What will you see if it is at the end of `update()`? Say your guess out loud, or write it down. Then try both places.

## Hints

<details>
<summary>Hint 1</summary>

How would you do this in Scratch? Which block goes inside the `forever`?

</details>

<details>
<summary>Hint 2</summary>

The star is called `this.star`, and it knows its own place. `this.star.x` is how far across it is, and `this.star.y` is how far down.

To see how code adds a number to something, open `src/rules/score.ts`. The new score is the old score with some points added on.

</details>

<details>
<summary>Hint 3</summary>

Add one line of your own inside `update()`, before its last `}`. It says: the star's x becomes the star's x plus a small number. The next time `update()` runs, the star moves again, and so it drifts.

Start with a very small number, like 1. Sixty small steps every second is already quite fast. A minus instead of a plus sends the star the other way.

</details>

## Stretch

Make the star come back. When its x is bigger than the width of your game, put it back at the left side. The lines with `if` in `update()` show you how to ask a question in code.

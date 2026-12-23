# Quest: Run faster, jump higher

**Goal:** The elf runs faster and jumps higher, because I changed two numbers.

This quest is in an example game called **Deck the Roofs**. You are the elf. You throw lights at the houses, and a grump pulls them down again.

**Start the game.** You do this in the top folder, `pixel-lab`. The line where you type in the terminal shows which folder you are in. Does it end with your own game's name? If your game is still running, stop it with **Ctrl + C**. Then type `cd ../..`, which means "go up two folders". Now type:

```sh
pnpm dev deck-the-roofs
```

**Find the numbers.** Open `examples/deck-the-roofs/src/tuning.ts` in VS Code. Each number in there has a name, and a note above it that says what it does. A number with a name like this is called a **setting**.

This game is not yours, so you will put the numbers back at the end. Write each one down on paper before you change it.

## Done when

- [ ] You played the game before you changed anything
- [ ] The elf runs faster than before
- [ ] The elf jumps higher than before
- [ ] You put both numbers back, and the **M** next to `tuning.ts` is gone

What is the **M**? When you change a file and save it, VS Code puts a small M next to its name in the list of files. It means "modified", which is another word for changed. When the file is back to how it was, the M goes away.

## Predict first

Find `elfRunSpeed` and `elfJumpSpeed` in `tuning.ts`. Do not change them yet!

What will happen if you make the `elfJumpSpeed` number a little bigger? What if you make it ten times as big? Say your guess out loud, or write it down. Then try both.

## Hints

<details>
<summary>Hint 1</summary>

What does the note above each number say? Which notes are about the elf?

</details>

<details>
<summary>Hint 2</summary>

Look near the top of `tuning.ts`. One line has the name `elfRunSpeed`, and another has `elfJumpSpeed`. The number at the end of each line is the only part you need to change.

Nothing changed in the game? Look at the tab with the file's name. A round dot there means the file is not saved yet.

</details>

<details>
<summary>Hint 3</summary>

Change one number at a time. Make the run number bigger, then save with **Ctrl + S**. The game starts again by itself. Click on the game, hold an arrow key and look. Then do the same with the jump number.

To put things back, type the numbers you wrote down and save. Is the M still there? Then something in the file is still different. Press **Ctrl + Z** to undo your changes one by one, and save again.

</details>

## Stretch

Put `elfJumpSpeed` back to how it was. Now make the elf jump higher by changing a different setting. Which one could it be? Put that one back too when you are done.

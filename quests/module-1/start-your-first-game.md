# Quest: Start your first game

**Goal:** My own game runs, and I changed how it plays.

This is your first quest. You will make a game, play it, change one number, and save your work.

## Done when

- [ ] You made a game of your own with `pnpm new-game`
- [ ] You ran it with `pnpm dev` and played it
- [ ] You changed `speed` in `src/scenes/GameScene.ts` and saw the difference
- [ ] You made a branch
- [ ] You committed your game folder and `pnpm-lock.yaml` together
- [ ] You pushed your branch

### Save your work

The last three boxes are about saving your work with **Git**. A **branch** is your own copy to work in. A **commit** is a save point with a message. To **push** is to send your commits to GitHub.

[How to save your work](../../harness/guides/save-your-work.md) shows you every step. You need these parts today:

- **Part 1** shows how to get ready.
- **Part 2** makes your branch.
- **Part 3** makes your commit. Look for "When your game is new".
- **Part 4** pushes your branch.

You can type commands in the terminal or click buttons in VS Code. The guide shows both, so pick one for today. You will try both in a later quest.

## Predict first

Play your game before you change anything. Watch how the square moves.

Now find the word `speed` in `src/scenes/GameScene.ts`. Do not change it yet!

What will happen to the square if the `speed` number is twice as big? Say your guess out loud, or write it down. Then change it and see.

## Hints

<details>
<summary>Hint 1</summary>

Look at the top part of `GameScene.ts`. Which line has the word `speed` and a number on it? What do you think that number counts?

</details>

<details>
<summary>Hint 2</summary>

Your game lives in the `games` folder, in a folder with your game's name. Open `src/scenes/GameScene.ts` in there. Near the top is a line with a note that says "Try changing this!".

Stuck on the branch, the commit or the push? Look at part 7 of [How to save your work](../../harness/guides/save-your-work.md). It has a list of messages you may see, and what to do about each one.

</details>

<details>
<summary>Hint 3</summary>

Make the `speed` number twice as big, then save the file. The game reloads by itself. Hold an arrow key down. Is the square faster now?

To save your work, do four things, in this order. Make a new branch and give it a name. Pick two things: your game folder and the file `pnpm-lock.yaml`. Commit them with a short message that says what you did. Then push your branch. In the terminal, do this in the top folder, `pixel-lab`, because `pnpm-lock.yaml` is in there.

</details>

## Stretch

Open `src/rules/score.ts` and change `POINTS_PER_STAR` to a new number. Then run `pnpm test`. The tests still pass! Can you explain why?

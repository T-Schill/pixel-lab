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

Stuck on the branch, the commit or the push? Open `README.md` in the top folder and find the part called "How we work".

</details>

<details>
<summary>Hint 3</summary>

Make the `speed` number twice as big, then save the file. The game reloads by itself. Hold an arrow key down. Is the square faster now?

To save your work, do four things in the terminal, in this order. Make a new branch and give it a name. Add two things: your game folder and the file `pnpm-lock.yaml`. Commit them with a short message that says what you did. Then push your branch.

</details>

## Stretch

Open `src/rules/score.ts` and change `POINTS_PER_STAR` to a new number. Then run `pnpm test`. The tests still pass! Can you explain why?

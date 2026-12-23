# Quest: Change the score

**Goal:** I decide how many points a light is worth, and how many a finished house is worth.

This quest is in Deck the Roofs, the example game. Start it from the top folder, `pixel-lab`. If your terminal is in your own game's folder, stop your game with **Ctrl + C** and type `cd ../..` first.

```sh
pnpm dev deck-the-roofs
```

The points have names: `pointsPerHit` and `pointsPerHouse`. They are in `examples/deck-the-roofs/src/tuning.ts`. But that file only says what the numbers **are**. The adding up happens in another file. In this quest you follow a name from one file to the other, like a detective.

Write the two numbers down on paper before you change them.

## Done when

- [ ] You found the line that adds `pointsPerHit` to the score, and said out loud what it does
- [ ] A light that lands on a house gives the points you chose
- [ ] Finishing a house gives the extra points you chose
- [ ] You put both numbers back, and the **M** next to `tuning.ts` is gone

The game remembers your best score, even after you close it. If you give yourself giant points, a giant "Best" stays at the top after you put the numbers back. That is fine. It is only in your browser.

## Predict first

In `tuning.ts`, right-click on the name `pointsPerHit` and choose **Go to References**. VS Code shows you every place that uses the name. Double-click the one in the other file that is **not** on an `import` line, and read the lines around it. Do not change anything yet!

What happens to the score when a light lands? What is different when that light finishes the house? Say your guess out loud, or write it down. Then play, and watch the score at the top.

## Hints

<details>
<summary>Hint 1</summary>

Two lines, one under the other, change the score. What does the second one have that the first one does not?

</details>

<details>
<summary>Hint 2</summary>

In `src/scenes/PlayScene.ts`, find the part called `lightLands`. Look for the word `justFinished`, and for the line that gives it its value. That line uses `decorate`, which is in another file. Open `src/objects/House.ts` and read the note above `decorate`.

</details>

<details>
<summary>Hint 3</summary>

In `lightLands`, `+=` means "add this to what is already there". One line adds the points for a light every time. The next line adds the points for a house, but only if the house was just finished.

You do not need to change that file. Change the two numbers in `tuning.ts` and save. Throw one light at a house and see how far the score jumps. Then fill the house, and watch for the big jump.

</details>

## Stretch

Now follow a name by yourself. `hitsToDecorate` is in `tuning.ts` too. Which file uses it, and why does it have three numbers? Guess first, then change one of them to check. Put it back when you are done.

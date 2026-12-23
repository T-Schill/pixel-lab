# Quest: Tame the grump

**Goal:** I make the grump easy to beat, and then I make him so unfair that nobody can win.

This quest is in Deck the Roofs, the example game. Start it from the top folder, `pixel-lab`. If your terminal is in your own game's folder, stop your game with **Ctrl + C** and type `cd ../..` first.

```sh
pnpm dev deck-the-roofs
```

Three settings in `examples/deck-the-roofs/src/tuning.ts` belong to the grump:

- `grumpWalkSpeed`
- `grumpUndoPerSecond`
- `grumpSecondsAway`

No single number makes a game hard. They work together, and choosing them is a real job. Game makers call it **balancing**.

Write the three numbers down on paper before you change them.

## Done when

- [ ] You made the grump easy, and decorated every house
- [ ] You made the grump unfair, and he pulled the lights off faster than you could throw them
- [ ] You can say which of the three numbers made the biggest difference
- [ ] You put all three numbers back, and the **M** next to `tuning.ts` is gone

## Predict first

Read the notes above the three grump settings. Do not change them yet!

To make the grump **easier**, should each number get bigger or smaller? Careful, it is not the same for all three. Write down "bigger" or "smaller" for each one. Then try them and see if you were right.

## Hints

<details>
<summary>Hint 1</summary>

What does the grump do to a house when you are not looking? What does he do after a light hits him?

</details>

<details>
<summary>Hint 2</summary>

Read the note above each grump setting in `tuning.ts` again. One is about how fast he gets to a house. One is about how fast he pulls the lights off. One is about how long you get to work in peace.

</details>

<details>
<summary>Hint 3</summary>

For an easy grump, make him slow to walk, slow to undo, and gone for a long time. For an unfair grump, turn all three the other way.

Change one number, save, and play a little before you change the next one. That way you know which number did what. If the unfair grump still loses, make him undo a house much faster.

Does he zoom from side to side and never stop at a house? Then he walks so fast that he runs right past it. Make him a bit slower, and he gets more dangerous!

</details>

## Stretch

Find numbers that make the grump hard but fair: you win, but only just. Ask somebody in your family to play. Was it too easy, too hard or just right for them? Put the numbers back when you are done.

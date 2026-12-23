# Quest: Read the red message

**Goal:** I break my own game on purpose, and the red message helps me fix it.

Every game maker sees red messages, every day. A red message is called an **error**. It is not telling you off. It is telling you where to look.

This quest is in your own game. If Deck the Roofs is still running, stop it with **Ctrl + C** first. In your terminal, go to your game's folder. From the top folder you type `cd games/` with your game's name straight after it. Then run your game with `pnpm dev`. Then open `src/scenes/GameScene.ts` in VS Code.

## Done when

- [ ] You broke your game and saw a red message in the browser
- [ ] You found the same message in the terminal
- [ ] You found the file name and the line number in the message
- [ ] You fixed that line, and your game runs again

## Predict first

Find the line near the top that says `super("game");`. You are going to delete the second quote mark, the one just before the `)`. Do not do it yet!

Will the whole game stop working, or only a part of it? Which line number do you think the message will say? VS Code shows the line numbers on the left.

Say your guess out loud, or write it down. Then break it! Delete that quote mark, and save the file.

## Hints

<details>
<summary>Hint 1</summary>

The message is long, but you only need a small part of it. Can you see the name of a file that you know?

</details>

<details>
<summary>Hint 2</summary>

Look for `GameScene.ts` with numbers after it. The first number is the line. The second number is how far along the line. Under that, the message shows you a copy of the line itself.

"Unterminated string" sounds scary. A **string** is words between two quote marks. "Unterminated" means it never ends.

</details>

<details>
<summary>Hint 3</summary>

Go to the line with that number in `GameScene.ts`. The word `game` has a quote mark in front of it, and none after it. Put the missing one back and save. The red message goes away by itself, and your game comes back.

</details>

## Stretch

Some mistakes hide until later. In `create()`, find the line that has `catchStar` in it, and spell that name wrong. Save, and play. Everything looks fine, until you catch the star!

There is no red message on the page this time. Press **F12** in the browser and click **Console**. Which file and which line does it name? Fix the spelling when you have found it.

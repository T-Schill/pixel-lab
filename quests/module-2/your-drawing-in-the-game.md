# Quest: Your drawing in the game

**Goal:** The square is gone. I play as a picture I drew.

First, draw your character. One picture is enough for this quest. Give it a see-through background, and save it as a PNG. [How to draw for the lab](../../harness/guides/art-conventions.md) helps you. You do not need all of it yet:

- **Part 1** helps you draw.
- **Part 2** is only for pixel art. The end of it shows a line to add to `src/main.ts` in your game, so the little squares stay sharp.
- **Part 3** helps you save your picture. Find your drawing app there, and look for "One still picture".
- **Part 4** gets it to your laptop. Do steps 1 and 2, then stop. The rest is for a later quest.

**Read part 6 of that guide too.** Pictures you push to GitHub are public, and that is for good.

Now copy your picture into your own game, in the folder `public/assets/`. Put it straight in there, not in a folder inside it. Give it a short name in small letters, like `cat.png`.

This quest is in your own game. Run it with `pnpm dev` in your game's folder, and open `src/scenes/GameScene.ts`.

A game has to fetch a picture before it can show it. That is called **loading**. Loading has a place of its own, called `preload()`. Phaser runs it once, before `create()`. Your game does not have a `preload()` yet, so you will write one.

When you commit, your picture shows up in `git status` under "Untracked files". That means Git has not seen this file before. In VS Code it has a **U** next to it. Pick it like any other file. If you changed `src/main.ts`, pick that one too. [How to save your work](../../harness/guides/save-your-work.md) has the steps, in part 3.

## Done when

- [ ] Your drawing is on the screen where the square was
- [ ] It moves with the arrow keys and can catch the star
- [ ] It is a good size for your game
- [ ] There are no red lines under your code in `GameScene.ts`
- [ ] You committed `GameScene.ts` and your picture together

Is your picture giant? Does the score shoot up by itself? Your picture is so big that it catches every star. Look up `setScale`. Type `this.player.setScale` in VS Code and rest your mouse on the word, and a note about it pops up.

## Predict first

Open `examples/deck-the-roofs/src/scenes/PlayScene.ts` and find `preload()` and `create()`. The example game loads its pictures in one, and uses them in the other.

What do you think you would see if a game tried to show a picture that it never loaded? Say your guess out loud, or write it down.

## Hints

<details>
<summary>Hint 1</summary>

Which line in `create()` makes the square? What does that line need to know, and what would a picture need instead?

</details>

<details>
<summary>Hint 2</summary>

There are three places to look at in `GameScene.ts`:

- Just above `create()`. That is a good spot for your `preload()`. To see how loading looks, open `examples/deck-the-roofs/src/objects/Elf.ts` and read `loadElf`. It uses `load.atlas`, which is for many pictures in one. For a single picture there is `load.image`, and it needs only a name and one file.
- The line that starts with `this.player =`. It makes a `rectangle` now.
- The line near the top that starts with `private player`. The last word there is a **type**. It says what kind of thing the player is. Right now it says `Rectangle`, and your picture is not a rectangle.

</details>

<details>
<summary>Hint 3</summary>

Do it in three steps.

1. Write a `preload()` in the same shape as `create()`. In it, ask `this.load` for an `image`. Give it two things, both in quote marks: a short name you make up, and where the file is. Where it is starts with `assets/`, because the game already looks inside `public`.
2. In `create()`, make the player with `this.add.sprite` and not with `rectangle`. It needs the x, the y and the name you made up. It does not need a size or a colour.
3. Near the top, change the player's type from `Rectangle` to `Sprite`. A **sprite** is a picture in a game, just like in Scratch.

Do you see a small black box with a green line through it? Then the picture did not load. Check the file's name, letter by letter.

For `setScale`, 1 is the real size and 0.5 is half of it. A big drawing needs a smaller number than that. Try a few.

</details>

## Stretch

Draw a picture for the star too, and put it in the game the same way.

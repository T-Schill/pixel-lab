# Quest: Make your drawing walk

**Goal:** When I hold an arrow key, my character walks. When I let go, it stands still.

You already know how this works if you have made a flip book. An **animation** is a list of pictures, shown quickly one after another. Each picture is called a **frame**.

This is the biggest quest so far, so it comes in three parts. You can do them on different days.

**Part 1: Draw.** Draw your character walking, in four or eight frames. Draw the walk **on the spot**, like on a treadmill, and facing right. The game does the moving. [How to draw for the lab](../../harness/guides/art-conventions.md) tells you how, in parts 1 to 3.

**Part 2: Make the atlas.** An **atlas** is one big picture with all your frames in it. Part 4 of the guide says where your frames go, and how to make the small file `character.json`. Then go to the top folder, `pixel-lab`. If your terminal is in your game's folder, stop your game with **Ctrl + C** and type `cd ../..` first. Type this, with your own game's name:

```sh
pnpm art my-game
```

It tells you what your frames are called now. Write that down, you need it in part 3.

**Part 3: Make it walk.** Now go to `src/scenes/GameScene.ts` in your own game. The elf in Deck the Roofs walks in the same way, so you have an example to read. To run your game from the top folder, type `pnpm dev` and your game's name.

When you commit, look at `git status`. It shows the names to type after `git add`, and the name of a whole folder works too. [How to save your work](../../harness/guides/save-your-work.md) shows the buttons in VS Code as well, in part 3.

## Done when

- [ ] `pnpm art` says your character is ready
- [ ] Your character walks when you hold an arrow key
- [ ] It stands still when you let go
- [ ] You committed `GameScene.ts`, your `art` folder, and the two files the tool made

## Predict first

Open `examples/deck-the-roofs/src/objects/Elf.ts` and find `makeWalk`, near the bottom. Read it slowly, with the notes. Do not write any code yet!

What do you think `frameRate` does? What would the walk look like if that number was 2? Say your guess out loud, or write it down. When your own character walks, try it.

## Hints

<details>
<summary>Hint 1</summary>

The elf needs three things before it can walk: its pictures, a list that says which ones to show, and something that says "now!". Can you find all three in `Elf.ts`?

</details>

<details>
<summary>Hint 2</summary>

In `Elf.ts`, look at these three:

- `loadElf` loads the atlas. It happens in `preload()`.
- `makeWalk` makes the animation. It happens in `create()`.
- `choosePicture` starts and stops the walk. It happens in `update()`.

The elf lives in a file of its own, so its code says `scene` where yours says `this`. And where the elf's code says `this.play`, yours says `this.player.play`, because your code is in the scene and not in the player.

</details>

<details>
<summary>Hint 3</summary>

Take small steps, and look at your game after each one.

1. In `preload()`, load your atlas in place of your old picture. It needs a name and two files, the `.png` and the `.json`. They are in `assets/atlas/`. Let `this.player` in `create()` use the atlas's name, and also the name of your first frame. Now you should see your character standing still. Is it too small? If you used `setScale` in the last quest, take it out. The tool already made your frames the right size.
2. In `create()`, make the animation like `makeWalk` does. Use your atlas's name. The `end` number is the number of your **last** frame, and `pnpm art` told you that one. You can leave out the line with `exists`. Then play the walk once, straight after you make it. Now your character walks all the time.
3. Move the playing to the end of `update()`. If any arrow key is down, play the walk. The elf's `run` shows how to ask about two keys in one question. If no key is down, stop it and go back to your first frame. When you play it, do not forget the `true` that the elf has. Without it, the walk starts again at the first frame every time, and it looks frozen.

</details>

## Stretch

Your character walks backwards when it goes left! Find out how the elf turns around, and look for the word `Flip`.

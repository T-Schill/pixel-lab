# Quest: Put things in their place

**Goal:** The star and the words in my game are exactly where I want them.

Everything in your game has a place, and a place is two numbers. They are called **x** and **y**, just like in Scratch. But they do not count the same way here. In this quest you find out how.

This quest is in your own game. Run it with `pnpm dev` in your game's folder, and open `src/scenes/GameScene.ts`. The part called `create()` runs once, when the game starts. It puts everything on the screen.

## Done when

- [ ] The title is near the bottom of the screen
- [ ] The score is in a different corner, and you can read all of it
- [ ] You pointed at an empty spot, guessed its x and y, and made the star start there
- [ ] You can say which corner of the screen is x 0 and y 0
- [ ] You committed your work with a message ([how to do that](../../harness/guides/save-your-work.md))

## Predict first

Look at the first line in `create()`. It puts your game's title on the screen. The first two numbers in it are the x and the y.

In Scratch, a bigger y is higher up. What will happen here if you make the title's y bigger? Say your guess out loud, or write it down. Then try it.

## Hints

<details>
<summary>Hint 1</summary>

You know where the title is on the screen, and you know its two numbers. Which number says how far across it is? Which one says how far up or down?

</details>

<details>
<summary>Hint 2</summary>

Open `src/main.ts`. It says how wide and how high your game is. Those two numbers are edges of the screen. If you put something right on one of those edges, some of it is cut off, or all of it.

Then look in `create()` for the lines that start with `this.scoreText` and `this.star`. Each one makes something, and its first two numbers are the place.

</details>

<details>
<summary>Hint 3</summary>

Change one number at a time, save and look. Make the title's y a bit bigger, and see which way it went. Then do the same with its x. Now you know which way each number counts. Which corner would you reach if you made both of them smaller and smaller?

For the title, keep going the way that takes it down, and stop a little before the edge. For the star, look at your spot. Is it more or less than half of the way across? More or less than half of the way down? That gives you a good first guess, and then you can move it closer.

Do not start the star in the middle, because your square is there and catches it straight away.

Are the score words falling off the right side? Their x is where the words **begin**, so they need some room after it.

</details>

## Stretch

When you catch the star, it jumps to a new place. Find the line in `catchStar()` that does it. What are the four numbers for? Make the star only land in the top half of the screen.

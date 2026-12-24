# Quest: Save small steps

**Goal:** I make two small changes to my game, and each one gets a commit of its own.

A **commit** is a save point with a message. If every save point holds just one idea, you can always see what you did, and go back to before it went wrong.

This quest is in your own game, and your terminal needs to be in your game's folder. From the top folder you type `cd games/` with your game's name straight after it.

If your game is running in that terminal, you cannot type there. Leave it running, and open a second terminal with the **+** in VS Code's terminal panel. Go to your game's folder in that one too.

Pick two small changes in `src/scenes/GameScene.ts`. For example:

- the words at the top of your game
- the colour of the star

You will do it in two ways: the first commit **in the terminal**, and the second one **with the buttons in VS Code**. Both make the same kind of commit. When you know both, you can use the one you like best.

**In the terminal** you need three commands. You can type the first one as often as you like. It only looks, and never changes anything.

| Command | What it does |
|---|---|
| `git status` | Shows which files you changed since your last commit |
| `git add src/scenes/GameScene.ts` | Picks that file for the next commit |
| `git commit -m "Your message"` | Makes the commit, with your message |

**In VS Code**, press **Ctrl + Shift + G** to open **Source Control**. Click the **+** next to your file to pick it, type your message in the box, and click **Commit**. [How to save your work](../../harness/guides/save-your-work.md) shows both ways step by step, in part 3.

The first line of `git status` says which branch you are on. If it says `main`, make a new branch first. Part 2 of the guide shows you how.

## Done when

- [ ] You made one change, looked at `git status`, and committed it in the terminal
- [ ] You made the other change and committed that one with the buttons in VS Code
- [ ] Each message says what that change did
- [ ] `git status` does not list `GameScene.ts` any more
- [ ] You pushed your branch, so both commits are on GitHub too (part 4 of the guide)

## Predict first

Type `git status` before you change anything, and read what it says.

What will be different after you change the title and save? What will be different after `git add`? And after the commit? Say your guesses out loud, or write them down. Then type `git status` after each step and check. Do that with the VS Code buttons too. Does `git status` notice what you clicked?

You may see quest cards in the list too, because you ticked their boxes. That is fine. Leave them there.

## Hints

<details>
<summary>Hint 1</summary>

What colour is the name of your file in `git status`? Does the colour change after `git add`?

</details>

<details>
<summary>Hint 2</summary>

Read the small headings in `git status`. "Changes not staged for commit" means: you changed this, but you have not picked it yet. "Changes to be committed" means: this goes in your next commit.

The file is not in the list at all? Check that you saved it in VS Code.

</details>

<details>
<summary>Hint 3</summary>

Go round the same circle two times. Change one thing and save. Look at your game to see if you like it. Then look with `git status`, pick the file, and make the commit with a short message. The first time you pick with `git add`. The second time you pick with the **+** in VS Code.

Only start the second change when the first one is committed. If you do both changes first, they end up in the same commit.

</details>

## Stretch

Type `git log --oneline -5`. It shows the last five commits, with the newest at the top. Some of them may be somebody else's. Find yours. Could a friend tell what you did, only from your messages?

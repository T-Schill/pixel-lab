# How to save your work with Git

This guide is for you, the game maker. It shows how to save your work, send it to GitHub, and get it into the lab.

**Git** is a tool that remembers every version of your game. You can use it in two ways:

- **In the terminal**, by typing commands.
- **In VS Code**, by clicking buttons.

Both do the same thing, so you can swap whenever you like. Try to learn both. The buttons are quick, and they show you what changed. The commands work on any computer, and they help you understand what the buttons do.

## 1. The big picture

| Word | What it means |
|---|---|
| **Branch** | Your own copy of the project to work in. Nothing you do there can break anybody else's work. |
| **`main`** | The branch with the finished work. The website is made from it. Nobody works on it directly. |
| **Stage** | Pick which files go in your next save. |
| **Commit** | A save point with a message. It is on your laptop only. |
| **Push** | Send your commits to GitHub. |
| **Pull request** | Ask for your branch to go into `main`. |
| **Merge** | Your branch goes into `main`. |
| **Pull** | Get the newest work from GitHub. |

It always goes in the same order:

1. Make a branch (part 2).
2. Change something, then commit it (part 3). Do this as many times as you like.
3. Push (part 4).
4. When you are happy with it, open a pull request (part 5).
5. After the merge, go back to `main` (part 6). Now you are ready for a new branch.

**Do I need a new branch for every quest?** No. Stay on your branch until its pull request is merged. You can do a few quests on the same one.

### Get ready

**In the terminal:** open the `pixel-lab` folder in VS Code, and choose **Terminal → New Terminal** at the top. You start in the top folder, `pixel-lab`. Is your game running in the terminal? Leave it running, and click the **+** in the terminal panel to get a second one.

**In VS Code:** press **Ctrl + Shift + G**. That opens **Source Control**, the place for all the Git buttons. To go back to your files, press **Ctrl + Shift + E**.

**Which branch am I on?** Look at the bottom left corner of VS Code. The name of your branch is there. In the terminal, `git status` tells you.

## 2. Make a branch

Do this before you start something new. If you already changed some files, that is fine: your changes come along to the new branch.

Pick a name that says what you will do, with small letters and dashes and no spaces, like `my-first-game`.

**In the terminal**

```sh
git switch -c my-first-game
```

The `-c` means "create". It says `Switched to a new branch`.

**In VS Code**

1. Click the branch name in the bottom left corner. A list opens at the top.
2. Choose **Create new branch...**
3. Type the name and press **Enter**.

The name in the corner is now your new branch.

## 3. Commit your work

First save your files with **Ctrl + S**. Git only sees what is saved.

A commit has three steps: look, pick, save.

**In the terminal**

1. Look at what you changed:

   ```sh
   git status
   ```

2. Pick the files you want. Type them just like `git status` shows them. You can pick one file, a whole folder, or a few things with a space between them:

   ```sh
   git add games/space-cats/src/scenes/GameScene.ts
   ```

3. Make the commit, with a message in quote marks:

   ```sh
   git commit -m "Make the square faster"
   ```

**In VS Code**

1. Press **Ctrl + Shift + G**. Your files are listed under **Changes**. An **M** means you changed the file. A **U** means it is new, and Git has not seen it before. Click a file to see the old and new version next to each other.
2. Rest your mouse on a file and click the **+** next to it. It moves up to **Staged Changes**. To pick many files at once, click the first one, hold **Shift** and click the last one. Then right-click them and choose **Stage Changes**.
3. Type your message in the box at the top, and click **Commit**.

Picked the wrong file? Click the **-** next to it in VS Code. In the terminal, type `git restore --staged` and then the file's name. Your work in the file stays as it is.

**Careful:** the curved arrow next to a file in VS Code means **Discard Changes**. It throws your changes away.

### When your game is new

The first time you commit a new game, two things go together: your game's folder and the file `pnpm-lock.yaml`. That file is in the top folder, so type this in the top folder, with your own game's name:

```sh
git add games/space-cats pnpm-lock.yaml
```

In VS Code, pick every file that is in your game's folder, and `pnpm-lock.yaml` too.

### A good message

Say what the commit does, in a few words: "Make the square faster", or "Add my cat picture". Messages like "stuff" or "changes" do not help you later.

Messages and branch names are public, like everything we push. So no school, no address, and no phone number or email address in them.

### Quest cards in the list

If you tick the boxes on a quest card, the card shows up as changed. That is fine. Leave it there, and don't pick it.

## 4. Push your branch

Your commits are only on your laptop until you push them. Push at the end of the day, or whenever you like.

**In the terminal**

The first time you push a branch, type its name too:

```sh
git push -u origin my-first-game
```

`origin` is Git's name for our project on GitHub. After the first time, this is enough:

```sh
git push
```

**In VS Code**

Look at the big button in Source Control:

- The first time, it says **Publish Branch**. Click it.
- After that, it says **Sync Changes** when you have new commits. Click it. If VS Code asks whether it may pull and push, click **OK**.

The button only shows this when there is nothing left to commit. Does it still say **Commit**, because a ticked quest card is in the list? Then click the **...** at the top of Source Control and choose **Push**. If it asks to publish the branch, click **OK**.

The very first time, a window may ask you to sign in to GitHub. Do that one together with your parent.

## 5. Open a pull request

A **pull request** says: "My branch is ready. Can it go into `main`?" You do this one on the GitHub website, whichever way you pushed.

1. Open <https://github.com/T-Schill/pixel-lab> and sign in.
2. Look for a yellow bar with your branch's name, and click **Compare & pull request**. No yellow bar? Choose your branch in the branch menu above the list of files, and it should be there.
3. Check the two names at the top. **base** is `main`, and **compare** is your branch.
4. Write a title, and a line or two about what you made. This is public too.
5. Click **Create pull request**.

Now GitHub runs some checks on your work. A green tick means everything is good. A red cross means something needs fixing, so look at it together.

Want to change something? Commit it on the same branch and push again. The pull request updates by itself.

When the tick is green, your parent looks at it and merges it. A few minutes later, your game is on [the website](https://t-schill.github.io/pixel-lab/).

## 6. Go back to main

After the merge, your branch has done its job. Go back to `main`, and get the newest version.

**In the terminal**

```sh
git switch main
git pull
```

**In VS Code**

1. Click the branch name in the bottom left corner, and choose **main**.
2. In Source Control, click the **...** at the top and choose **Pull**.

For your next piece of work, make a new branch with a new name (part 2).

Did you go back to `main` before the merge, and now your game is gone? Don't worry! It is safe on your branch. Go back there with `git switch my-first-game`, or by clicking the branch name in VS Code.

## 7. When something looks wrong

Read the message slowly first. Git often tells you what to type next.

| What you see | What it means, and what to do |
|---|---|
| `LF will be replaced by CRLF` | Nothing is wrong. It is about how Windows ends a line. Carry on. |
| `did not match any files` | Git cannot find the file. Check the spelling, and which folder you are in. |
| `not a git repository` | You are outside the project. Go to the `pixel-lab` folder. |
| `no changes added to commit` | You did not pick any files yet. Use `git add` first. |
| "There are no staged changes to commit" in VS Code | The same thing. Choose **Cancel**, then click the **+** next to your files. |
| `a branch named ... already exists` | You used that name before. Pick a new one. To go back to the old branch, leave out the `-c`. |
| `is not a valid branch name` | There may be a space in the name. Use dashes. |
| `has no upstream branch` | This is your first push of this branch. Use the long command in part 4. |
| `Please tell me who you are` | Git does not know your name yet. Ask your parent to [set it up](#for-the-parent). |
| `push declined due to repository rule violations` | GitHub said no to this push. Are you on `main`? Nothing is lost. Make a branch (part 2) and push that one: your commits come along. On another branch? Stop there, and show your parent the whole message. |
| A strange full-screen page after `git commit` | You left out the `-m` and the message. Press **Esc**, type `:q!` and press **Enter**. Then try again. If it opened as a file in VS Code, just close it. |

### "Your local changes would be overwritten"

Git says this when you pull or switch branches, and a file you changed was changed in the new version too. Often it is a quest card you ticked. Git stops, so you don't lose anything.

Is it a quest card? Then put your ticks to one side, try again, and get them back. Git calls this a **stash**. In the terminal, one line at a time:

```sh
git stash
git pull
git stash pop
```

If you were switching branches, use your `git switch` line in place of `git pull`.

In VS Code, click the **...** in Source Control. Choose **Stash → Stash**, and press **Enter** if it asks for a message. Then choose **Pull**, and then **Stash → Pop Latest Stash**.

Is it a file from your game? Then commit it on your branch first (part 3).

If you see the word **conflict**, stop there and look at it together. It means two people changed the same lines, and somebody has to choose.

## For the parent

Git needs a name and an email address on each computer, once. Both are public on every commit, so use a handle, and the private `noreply` address from the GitHub account's [email settings](https://github.com/settings/emails):

```sh
git config --global user.name "the-handle"
git config --global user.email "the-noreply-address"
```

The commands here were tried in a copy of this repo in December 2026, except the sign-in and the GitHub website steps. The button names come from VS Code 1.151, its help pages about [staging and committing](https://code.visualstudio.com/docs/sourcecontrol/staging-commits) and [branches](https://code.visualstudio.com/docs/sourcecontrol/branches-worktrees), and GitHub's page about [creating a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request).

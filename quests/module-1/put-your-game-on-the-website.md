# Quest: Put your game on the website

**Goal:** My game is on the website, and a friend can play it from a link.

The lab has [a website](https://t-schill.github.io/pixel-lab/) with games to play. It is made from the branch called `main`, and your work is still on a branch of your own.

To get it into `main`, you open a **pull request**. That is a page on GitHub that says: "My branch is ready. Can it go in?" Your parent looks at it, and then puts your branch into `main`. That is called a **merge**.

[How to save your work](../../harness/guides/save-your-work.md) shows you every step. You need part 5 to open the pull request, and part 6 for after the merge. The first time, do it together with your parent.

Everybody can read a pull request, so keep your school, your address and things like that out of it.

## Done when

- [ ] You pushed your branch, with all your commits on it
- [ ] You opened a pull request, with a title that says what you made
- [ ] You looked at **Files changed**, and it shows only your own work
- [ ] The checks have a green tick
- [ ] After the merge, you played your game on the website
- [ ] You went back to `main` and pulled, and your game's folder is still there
- [ ] You made a new branch, ready for your next quest

## Predict first

Open the website and look for your game. It is not there yet, even though you pushed your branch.

When will it show up? Right after you open the pull request, when the checks turn green, or after the merge? Say your guess out loud, or write it down. Then look at the website again after each step, and find out.

## Hints

<details>
<summary>Hint 1</summary>

A pull request always has two branches. Which one has your new work? Which one does it want to go into?

</details>

<details>
<summary>Hint 2</summary>

Look at the two names at the top of the page when you open the pull request. They are called **base** and **compare**, and part 5 of the guide says which is which.

Is there a red cross? Look at **Files changed**. Can you find your game's folder there, and `pnpm-lock.yaml` too? A new game needs both.

Is your game not on the website after the merge? The website needs a few minutes. Wait a little, then reload the page.

</details>

<details>
<summary>Hint 3</summary>

First push your branch, so GitHub has all your commits. On the GitHub website, start a pull request from your branch into `main`. Give it a title, say in a line or two what you made, and create it.

Then wait for the green tick. If something is missing, commit it on the same branch and push again. The pull request updates by itself, and the checks start again.

After the merge, switch to `main` on your laptop and pull. Now your laptop has the newest version too, with your game in it. Then make a new branch with a new name.

</details>

## Stretch

Do this one before the merge. Change one more small thing in your game, commit it and push. Then look at your pull request again. What is new on the page?

# Quests

A quest is a small mission for your game. Each quest is one card. The card tells you the goal, and how you will know you are done.

## Your quests, in order

Each quest uses something from the ones before it, so go from top to bottom. Take as long as you like.

**Begin here, in a game of your own**

1. [Start your first game](module-1/start-your-first-game.md): make a game, change it and save it.

**Play with Deck the Roofs, the example game**

2. [Run faster, jump higher](module-0/run-faster-jump-higher.md): change how the elf moves.
3. [Change the score](module-0/change-the-score.md): find out where the points come from.
4. [Tame the grump](module-0/tame-the-grump.md): make the game easy, and then unfair.

**Learn your tools, in your own game**

5. [Read the red message](module-1/read-the-red-message.md): break your game on purpose, and fix it.
6. [Save small steps](module-1/save-small-steps.md): make a commit for each idea, in the terminal and in VS Code.
7. [Put your game on the website](module-1/put-your-game-on-the-website.md): open your first pull request, so a friend can play your game.

**Make the game yours**

8. [Put things in their place](module-2/put-things-in-their-place.md): choose where everything goes.
9. [Make it move by itself](module-2/make-it-move-by-itself.md): let the star drift.
10. [Your drawing in the game](module-2/your-drawing-in-the-game.md): play as a picture you drew.
11. [Make your drawing walk](module-2/make-your-drawing-walk.md): bring your character to life.

## How to do a quest

Open the card in VS Code, then press **Ctrl + Shift + V**. That shows the card as a tidy page, with the hints folded shut.

1. **Read the goal.** It says what your game will do when you finish.
2. **Answer the "Predict first" question.** Do this before you change any code. Say your guess out loud, or write it down. A wrong guess is fine. Guessing is how you learn to read code.
3. **Do the quest.** You write all the code yourself.
4. **Tick the boxes as you go.** The boxes are under "Done when". To tick one, put an `x` between the square brackets, so `[ ]` becomes `[x]`. When every box is ticked, the quest is done!
5. **Want more?** Some cards end with a "Stretch". It is an extra challenge, only if you feel like it.

## Saving your work

Some quests ask you to make a branch, commit or push. That is how you save your work with **Git**. [How to save your work](../harness/guides/save-your-work.md) shows every step in two ways: with commands in the terminal, and with buttons in VS Code. Try both!

- **Commit** each time something works.
- **Push** at the end of the day, so your work is on GitHub too.
- **Open a pull request** when you want your game on the website. After it is merged, go back to `main`. Parts 5 and 6 of the guide show you how, and quest 7 is your first time.

You do not need a new branch for every quest. Stay on the same one until it is merged.

## When you get stuck

Everybody gets stuck. It is a normal part of coding.

Try by yourself for ten to fifteen minutes first. Finding out what is wrong is called **debugging**. Go down this checklist:

1. **Is the file saved?** A round dot on its tab in VS Code means it is not. Press **Ctrl + S**.
2. **Is there a red message in the terminal?** Look where you typed `pnpm dev`.
3. **Is there a red message in the browser?** It can be on the page. It can also be in the **console**, a hidden list of messages. Press **F12** and click **Console** to see it.
4. **Which file and which line does the message name?** Something like `GameScene.ts:20` means line 20 of that file. Go and look there, and at the line above it.
5. **What did I change last?** The mistake is often right there.
6. **What did I think would happen, and what happened instead?** Say it out loud. It really helps.
7. **Can I put it back?** Press **Ctrl + Z** until your game works again. Then make your changes one at a time, and look at the game after each one.

Does the terminal say it cannot find a command or a game, or is the page empty? You may be in the wrong folder. The line where you type shows which folder you are in. `pnpm dev` with a game's name, `pnpm art` and `pnpm new-game` all work in the top folder, `pixel-lab`. From your game's folder, `cd ../..` takes you there.

Still stuck? Now open **Hint 1**. Click it and it unfolds.

Open the hints one at a time, and try again after each one.

- **Hint 1** asks you a question.
- **Hint 2** tells you where to look.
- **Hint 3** nearly tells you what to do. You still write the code.

Using a hint is not cheating. The hints are there for you.

# pixel-lab

A family game lab. We build small browser games with **TypeScript**, **Vite** and **Phaser 4**, and learn real engineering on the way.

## What this is

A parent and a young learner making games together, in the open. The learner is moving from Scratch to real code. The parent builds the tooling around her and teaches along the way.

It is a learning project first and a game project second. A few rules shape everything in here:

- **Her code is hers.** The learner writes her own game code. AI is the parent's tool, and now and then the two of them use it together on a game.
- **Read before you write.** New ideas start with predicting what existing code does, then changing it, then making something new.
- **Real habits from the start.** Branches, pull requests, tests and CI, scaled down to fit a small game.
- **Her hand draws the art.** Code only tidies it and moves it around.
- **Ship small.** A game a friend can play beats a perfect one nobody sees.

AI's main job here is helping the parent prepare lessons, hints and tooling. The reasoning is written up in [a decision record](harness/decisions/0003-ai-is-the-parents-teaching-assistant.md).

## Where it's at

The plan has three milestones that take the lab to a first released game. Two are built (December 2026): the lab's skeleton, and the learner's first quests with an example game to go with them. So far there is:

- two example games to read and learn from: `hello-world`, the smallest one, and `deck-the-roofs`, where an elf decorates houses and a grump undoes them;
- `pnpm new-game`, which makes a new game that already works;
- a preview site that publishes every game, so a game can be played from a link;
- `pnpm art`, which turns a drawn walk into pictures a game can animate, and a guide to drawing for it;
- quest cards, the small missions the learner works through, from changing one number to making her own drawing walk. [They are listed in order](quests/README.md#your-quests-in-order);
- checks on every pull request: the tests, the builds and the quest-card format;
- written rules for the AI that helps the parent, and four commands he uses to prepare lessons.

The learner's own games come next. Expect things to move around as we learn what works.

## What's in here

```
pixel-lab/
  games/                # the learner's games: she writes everything in here herself
  examples/             # the parent's games, to read and learn from
    hello-world/        # our first game: move the square, catch the star
      src/main.ts       # starts the game
      src/scenes/       # scenes are screens or levels
      src/rules/        # game rules in plain TypeScript, with tests
      public/assets/    # pictures and sounds go here
    deck-the-roofs/     # run, jump and throw lights at the houses
      src/tuning.ts     # every number you might want to change
      src/level.ts      # where the ground, crates and houses are
      src/objects/      # the elf, the lights, the houses and the grump
      art/              # the drawings the elf is made from
      ASSETS.md         # where its pictures and sounds came from
  quests/               # quest cards: small missions for the learner, one card each
    README.md           # how a quest works, the quests in order, and what to do when stuck
    module-0/           # change the numbers in Deck the Roofs
    module-1/           # the toolbelt: run a game, read an error, save the work
    module-2/           # the first scene: places, movement and her own drawing
  templates/new-game/   # the starter game that `pnpm new-game` copies
  scripts/              # the lab's own tools, such as `new-game` and the preview site build
  harness/
    decisions/          # the big choices, written down: what we picked and why
    specs/              # what the lab's own tools do, one short page each
    guides/             # how-to guides: drawing for the lab, saving work with Git, writing a quest card
  .formwork/plans/      # how the lab is planned: research and the learning path
  .github/workflows/    # CI: checks every pull request, and publishes the preview site
  .claude/skills/       # the parent's commands for preparing lessons with Claude
  AGENTS.md             # the rules an AI agent follows when it works in this repo
```

The first quest card is [Start your first game](quests/module-1/start-your-first-game.md), and [`quests/README.md`](quests/README.md) says how a quest works.

More folders (such as a shared `packages/kit`) get added when we actually need them, not before.

## Run it yourself

You need a computer with a terminal and [Git](https://git-scm.com). This takes about ten minutes the first time.

1. Get the code:
   ```sh
   git clone https://github.com/T-Schill/pixel-lab.git
   cd pixel-lab
   ```
2. Install **Node.js 24** from <https://nodejs.org> (or run `nvm install` in this folder, which reads `.nvmrc`).
3. Turn on pnpm (it comes with Node 24):
   ```sh
   corepack enable
   ```
   If that doesn't work, use `npm install -g pnpm` instead.
4. Install **VS Code** from <https://code.visualstudio.com>, or use the editor you like.
5. Install the packages:
   ```sh
   pnpm install
   ```

Then, every day:

| Command | What it does |
|---|---|
| `pnpm dev hello-world` | Runs the example game and opens it in your browser. Save a file and the game reloads. |
| `pnpm new-game <name>` | Makes a new game of your own in `games/<name>/`. It starts as a small game that already works. |
| `pnpm dev <name>` | Runs the game with that name. `pnpm dev` on its own lists the games. |
| `pnpm art <game>` | Turns the drawings in that game's `art/` folder into pictures the game can animate. [How to draw for the lab](harness/guides/art-conventions.md) says how to make them. |
| `pnpm test` | Checks the game rules still work. |
| `pnpm typecheck` | Asks TypeScript to look for mistakes. |
| `pnpm build` | Makes every finished game, each in its own `dist/` folder, ready to upload. |
| `pnpm site` | Builds every game and puts them all in one folder, `site/`, with a front page that links to each. |
| `pnpm site:serve` | Shows that folder at <http://localhost:4173/>, so you can see the preview site before it is published. |
| `pnpm check-quests` | Checks that every quest card in `quests/` follows the card format. |

Stop `pnpm dev` and `pnpm site:serve` with **Ctrl + C**.

A game's name uses small letters, numbers and dashes, like `space-cats`. When you commit a new game, commit two things together: its folder and `pnpm-lock.yaml`.

## Play the games

Every game in `games/` and `examples/` is published to the preview site:

<https://t-schill.github.io/pixel-lab/>

The site is public, so a friend can play a game from a link. It updates by itself each time a change lands on `main`, and never from a branch or a pull request.

To see the site on your own computer first:

```sh
pnpm site
pnpm site:serve
```

Then open <http://localhost:4173/>. `pnpm site:serve --port 5000` uses another port. `site/` is made fresh each time, and Git ignores it.

## Things to try in a game of your own

Make a game first, then run it:

```sh
pnpm new-game my-first-game
pnpm dev my-first-game
```

It starts as a copy of `hello-world`, and it is yours to change. In `games/my-first-game/`:

- Change `speed` in `src/scenes/GameScene.ts`. What happens?
- Change `POINTS_PER_STAR` in `src/rules/score.ts`, then run `pnpm test`. Why does a test still pass?
- Change the colours. They look like `0x4dd0e1`: red, green, blue in hexadecimal.

## How we work

This is how the two of us make changes. `main` is protected, so nobody pushes to it directly, us included.

1. We make a branch: `git switch -c my-change`
2. We commit the work (`git add`, then `git commit`) and push the branch: `git push -u origin my-change`
3. A pull request gets opened. It can merge once the CI check is green.

[How to save your work with Git](harness/guides/save-your-work.md) goes through each step, with commands in the terminal and with buttons in VS Code.

A learner works from a GitHub account that is added to the repo as a collaborator: a new starter account, or one they already have. The parent merges the pull requests.

Bigger choices get written down before any code. If you're curious why something is the way it is, start here:

- [The plan](.formwork/plans/active/game-lab-foundation/initiative.md): what gets built, in what order, and what counts as done.
- [The research behind it](.formwork/plans/active/game-lab-foundation/dossier.md): what we looked into and the decisions that came out of it.
- [Why Phaser 4](.formwork/plans/active/game-lab-foundation/research/engine-choice-investigation.md), compared with KAPLAY, Excalibur and Godot.
- [Why one repo, and how work gets into it](.formwork/plans/active/game-lab-foundation/research/repo-shape-investigation.md).
- [Where AI fits](harness/decisions/0003-ai-is-the-parents-teaching-assistant.md), and the [research behind that](.formwork/plans/active/game-lab-foundation/research/ai-tutor-setup-investigation.md), which the decision has since relaxed.
- [The learning path](.formwork/plans/active/game-lab-foundation/research/learning-path-research.md) from Scratch to TypeScript.

## Using this yourself

Have a look around, and borrow the ideas for your own family or classroom. There's no licence on the code yet, so ask before reusing it directly.

This is one learner's project, so we aren't looking for outside pull requests. If you spot a mistake or have a question, opening an issue is welcome.

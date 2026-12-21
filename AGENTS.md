# Rules for AI agents in pixel-lab

Read this before you do anything in this repository.

## What this is

A family game lab. A parent (Tim) and a young learner (under 13) build small browser games with TypeScript, Vite and Phaser 4.

You work for the parent. The learner has no AI tool of her own, and by default she writes her own code. The reasons are in [ADR-003](harness/decisions/0003-ai-is-the-parents-teaching-assistant.md).

## Teaching rules

These are defaults for when you work on your own. The parent can set any of them aside by asking plainly, for example when he and the learner are working on her game together in his session. Nothing enforces them, so following them is up to you.

1. **Her code is hers.** Do not create, edit, complete or fix anything under `games/` unless the parent asks you to. When he asks, do what he asked and no more.
2. **Leave a quest's TODO for the learner.** Do not complete one unless the parent asks.
3. **Hints come in three tiers and are words, not code.** Hint 1 is a question. Hint 2 points to where to look. Hint 3 is a near-solution in plain words.
4. **Review her code for understanding, not style.** Suggest one improvement at a time. Write it as notes for the parent, not as edits to her files.
5. **Explain for the parent.** Explanations are written for the parent to relay to her in his own words.

If something you are about to do on your own would go against one of these, don't do it, and say what you left alone.

## What stays out of this public repo

Everything pushed here is public for good.

- Never write the learner's school, the home address or contact details, and never add photos.
- Documents, commit messages and pull requests say "the learner" and "under 13". They do not give her name or exact age.
- Her first name on her own work is her choice and is fine. Do not add it anywhere yourself.
- Her art is public once pushed.

## Layout

| Path | Whose | What |
|---|---|---|
| `games/` | The learner's | Her games, one folder each. Agents leave it alone unless the parent asks (teaching rule 1). |
| `examples/` | The parent's | Example games she reads and learns from. `examples/hello-world/` is the first. |
| `templates/` | The parent's | `templates/new-game/` is the starter game that `pnpm new-game <name>` copies into `games/<name>/`. It is not a workspace package, so nothing installs or builds it in place. |
| `scripts/` | The parent's | The lab's own tools. Plain Node (`.mjs`, standard library only), with `*.test.mjs` tests beside them. The one tool that is not a script here is `pnpm site:serve`, which runs Vite's preview server with the settings in `vite.config.mjs` at the root. |
| `quests/` | The parent's | Quest cards the learner reads, one small mission each, at `quests/module-<N>/<slug>.md`. `quests/README.md` tells her how a quest works. An agent drafts a card only when the parent asks, and follows `harness/guides/quest-cards.md`. |
| `harness/` | The parent's | `harness/decisions/` holds the accepted decision records (ADRs). `harness/guides/` holds how-to guides: `quest-cards.md` is the card format and the writing rules. |
| `.claude/skills/` | The parent's | The parent's Claude commands, one folder each (see Commands for the parent). |
| `.formwork/plans/` | The parent's | Research, the Initiative and the Milestone plans. Read the active plan before starting planned work. |

`games/*` and `examples/*` are pnpm workspace packages. Each game is its own Vite app. `pnpm dev <name>` at the repo root runs one of them, and `pnpm dev` on its own lists them.

**`pnpm new-game` is the learner's command.** An agent never runs it to commit a game. To test the template, make a probe game, check it, then delete its folder and put `pnpm-lock.yaml` back before you commit. The template is a copy: a game made before a template change does not get the change, and an agent does not carry it across.

## How to verify a change

Run these at the repo root. All three must pass before you commit.

```sh
pnpm typecheck   # TypeScript checks every game
pnpm test        # the lab's script tests, then every game's tests
pnpm build       # builds every game
```

Where the bare `pnpm` command is missing, use `corepack pnpm …` (for example `corepack pnpm test`).

CI runs the same checks in the `check` job, on every pull request and on every push to `main`. A pushed branch has no CI result until its pull request is open.

The `check` job also makes a probe game from the template (`pnpm new-game ci-probe`), installs again with the frozen lockfile, and checks the probe with every other game. The probe exists only on the CI machine.

### The preview site

When a change could affect how the games are built or published, also check the preview site:

```sh
pnpm site          # builds every game, then assembles site/ with an index page
pnpm site:serve    # serves site/ at http://localhost:4173/ (--port <n> for another port)
```

`pnpm site` fails and names the game when a game has no build or two games share a name. `site/` is ignored by git: never commit it. `pnpm site:serve` is Vite's preview server, and Vite allows one per repo at a time. Stop it when you are done, and stop only the server you started.

The `check` job assembles the site after the build (`node scripts/build-site.mjs`) and attaches it to the run as the `site` artifact, kept for 7 days. That copy also holds the probe game.

The live site is <https://t-schill.github.io/pixel-lab/>. It updates only from `main`: `.github/workflows/preview.yml` publishes on every push to `main`. A branch or a pull request never publishes, and there are no pull-request preview sites. Do not start that workflow yourself.

### Quest cards

When you write or change a card under `quests/`, run `pnpm check-quests`. The `check` job runs the same check last. The format and the check are described in `harness/guides/quest-cards.md`.

## Commands for the parent

Four Claude commands help the parent prepare lessons. Each is a project skill in `.claude/skills/<name>/SKILL.md`, and each follows the teaching rules above. None of them writes or changes anything under `games/`.

| Command | What it does |
|---|---|
| `/quest-draft <module> <topic>` | Drafts one quest card in `quests/module-<N>/`, runs the quest check, and shows the card. It writes the card file only. |
| `/hint-tiers <where she is stuck>` | Writes three hints in words (a question, where to look, a near-solution) as text for the parent. It writes no file unless the parent asks for the hints to go on a card. |
| `/review-her-branch <branch>` | Reads what the learner changed under `games/` on a branch and writes notes for the parent: what she did, questions to ask her, and one improvement. It changes no file and writes no corrected code. |
| `/explain-for-kids <concept>` | Explains one concept for the parent to pass on, with a comparison to the Scratch idea she knows and a question to check it landed. |

The learner never runs these. They are for the parent's sessions on his own computer.

## How changes land

- Work on a branch and open a pull request. `main` is protected: nobody pushes to it directly, and a pull request merges only once `check` is green.
- Agent commits, pushes and pull requests are made as `formwork-bot`. Do not commit as the parent, and do not switch the active `gh` account.
- The parent merges. Admin actions (repository settings, rulesets, GitHub Pages, collaborators, deploy keys) need the parent's own account: ask first, and never work around a refusal.
- Never print, log or store a token.

## Phaser

This lab uses **Phaser 4**, not Phaser 3. Most tutorials and a lot of what an AI remembers are Phaser 3, and some of those APIs are gone in version 4 (`preFX`/`postFX`, pipelines, `setTintFill`, `Geom.Point`). Check the version 4 documentation before you write or explain Phaser code. The version is pinned in each game's `package.json`. The decision is in [ADR-001](harness/decisions/0001-phaser-4-typescript-vite.md).

# pixel-lab

A family game lab. We build small browser games with **TypeScript**, **Vite** and **Phaser 4**, and learn real engineering on the way.

## What's in here

```
pixel-lab/
  games/
    hello-world/        # our first game: move the square, catch the star
      src/main.ts       # starts the game
      src/scenes/       # scenes are screens or levels
      src/rules/        # game rules in plain TypeScript, with tests
      public/assets/    # pictures and sounds go here
  plans/                # Formwork plans (research, decisions, initiatives)
  .github/workflows/    # CI: checks every push
```

More folders (a shared `packages/kit`, a `templates/new-game`, `quests/`) get added when we actually need them, not before.

## One-time setup

1. Install **Node.js 24 LTS** from <https://nodejs.org> (or `nvm install` in this folder, which reads `.nvmrc`).
2. Turn on pnpm (it comes with Node):
   ```sh
   corepack enable
   ```
   If that doesn't work, use `npm install -g pnpm` instead.
3. Install **VS Code** from <https://code.visualstudio.com>.
4. In this folder, install the packages:
   ```sh
   pnpm install
   ```

## Every day

| Command | What it does |
|---|---|
| `pnpm dev` | Runs the game and opens it in your browser. Save a file and the game reloads. |
| `pnpm test` | Checks the game rules still work. |
| `pnpm typecheck` | Asks TypeScript to look for mistakes. |
| `pnpm build` | Makes the finished game in `games/hello-world/dist/`, ready to upload. |

Stop `pnpm dev` with **Ctrl + C**.

## Things to try in hello-world

- Change `speed` in `src/scenes/HelloScene.ts`. What happens?
- Change `POINTS_PER_STAR` in `src/rules/score.ts`, then run `pnpm test`. Why does a test still pass?
- Change the colours. They look like `0x4dd0e1`: red, green, blue in hexadecimal.

## Putting it on GitHub (Tim, once)

```sh
git init -b main
git add .
git commit -m "Start pixel-lab"
gh repo create pixel-lab --private --source . --push
```

No `gh`? Create an empty private repo called `pixel-lab` on github.com, then:

```sh
git remote add origin git@github.com:T-Schill/pixel-lab.git
git push -u origin main
```

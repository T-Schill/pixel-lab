#!/usr/bin/env node
// Run one game from the top folder.
//
// Usage: pnpm dev <name>
//
// Starts that game's dev server (the same as `pnpm dev` inside its folder).
// With no name, or a name that is not a game, it lists the games and starts
// nothing.
//
// Exit codes: 0 = the list was shown because no name was given; 1 = no game
// has that name. When a game is started, the exit code is the dev server's.

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { GAME_FOLDERS, REPO_ROOT, runPnpm } from "./new-game.mjs";

/**
 * The games in games/ and examples/: every folder there that has a
 * package.json. Returns [{ name, folder }], sorted by name inside each folder.
 */
export function listGames(root = REPO_ROOT) {
  return GAME_FOLDERS.flatMap((folder) => {
    const dir = join(root, folder);
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(join(dir, entry.name, "package.json")))
      .map((entry) => entry.name)
      .sort()
      .map((name) => ({ name, folder }));
  });
}

/** The lines that show which games there are and how to use one. "pnpm art" asks its own question. */
export function gameListLines(games, question = "Which game do you want to run?", example = "Run one like this: pnpm dev") {
  if (games.length === 0) {
    return ["There are no games yet.", "Make one like this: pnpm new-game space-cats"];
  }
  return [
    `${question} Here are the games:`,
    "",
    ...games.map((game) => `  ${game.name}   (in ${game.folder}/)`),
    "",
    `${example} ${games[0].name}`,
  ];
}

export function main(argv, { root = REPO_ROOT, run = runPnpm, print = console.log, printError = console.error } = {}) {
  const name = argv.join(" ").trim();
  const games = listGames(root);

  if (name === "") {
    for (const line of gameListLines(games)) print(line);
    return 0;
  }
  const game = games.find((entry) => entry.name === name);
  if (!game) {
    printError(`There is no game called "${name}".`);
    printError("");
    for (const line of gameListLines(games)) printError(line);
    return 1;
  }
  // Started in the game's own folder, so the folder's name is the only name
  // that counts: what its package.json calls the game does not matter.
  return run(["dev"], join(root, game.folder, game.name));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}

#!/usr/bin/env node
// Make a new game.
//
// Copies templates/new-game/ to games/<name>/, writes the game's name into
// the copy, then asks pnpm to install so pnpm-lock.yaml knows the new game.
//
// Usage: pnpm new-game <name>
//
// Exit codes: 0 = the game was made, 1 = the name was refused (nothing was
// made or changed) or the install failed.
//
// The messages are read by the learner, so they are short and plain.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, win32 } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** The top folder of the lab: this file lives in its scripts/ folder. */
export const REPO_ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

const TEMPLATE_FOLDER = "templates/new-game";

/** The folders that hold games. A new game always goes in the first one. */
export const GAME_FOLDERS = ["games", "examples"];

const EXAMPLE_NAME = "space-cats";
const MIN_LENGTH = 2;
const MAX_LENGTH = 30;

/**
 * Checks the shape of a name: 2 to 30 characters, small letters, numbers and
 * dashes, starting with a letter. Returns null for a good name, or one plain
 * sentence saying what is wrong.
 */
export function checkName(name) {
  if (!name) return "Your game needs a name.";
  if (/\s/.test(name)) return `"${name}" has a space in it, and a game name needs a dash there instead.`;
  if (/[A-Z]/.test(name)) return `"${name}" has a capital letter in it, and a game name uses small letters only.`;
  if (!/^[a-z0-9-]+$/.test(name)) {
    return `"${name}" will not work, because a game name can only use small letters, numbers and dashes.`;
  }
  if (!/^[a-z]/.test(name)) return `"${name}" will not work, because a game name has to start with a letter.`;
  if (name.length < MIN_LENGTH) {
    return `"${name}" is too short, because a game name needs at least ${MIN_LENGTH} characters.`;
  }
  if (name.length > MAX_LENGTH) {
    return `That name is too long, because a game name can have ${MAX_LENGTH} characters at most.`;
  }
  return null;
}

/** The folder that already uses the name ("games" or "examples"), or null when it is free. */
export function findNameInUse(name, root = REPO_ROOT) {
  return GAME_FOLDERS.find((folder) => existsSync(join(root, folder, name))) ?? null;
}

/** The name as a title: "my-first-game" becomes "My First Game". */
export function titleFor(name) {
  return name
    .split("-")
    .filter((word) => word !== "")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });
}

/**
 * Copies the template to games/<name>/ and fills in the placeholders.
 * Installs nothing. Returns the new folder's path.
 */
export function createGame(name, root = REPO_ROOT) {
  const gameDir = join(root, GAME_FOLDERS[0], name);
  cpSync(join(REPO_ROOT, TEMPLATE_FOLDER), gameDir, { recursive: true, errorOnExist: true, force: false });

  const title = titleFor(name);
  for (const file of listFiles(gameDir)) {
    const before = readFileSync(file);
    if (!before.includes("__GAME_")) continue; // also leaves pictures and sounds alone
    const after = before.toString("utf8").replaceAll("__GAME_NAME__", name).replaceAll("__GAME_TITLE__", title);
    writeFileSync(file, after);
  }
  return gameDir;
}

/**
 * How to start pnpm. When this script was started by pnpm, npm_execpath is the
 * pnpm that started it: a program on some machines, a JavaScript file on
 * others. Without it (the script was run with plain `node`), use `pnpm` from
 * the PATH.
 */
export function pnpmCommand(env = process.env, platform = process.platform) {
  const execPath = env.npm_execpath;
  // win32.basename splits on both / and \, so the file name is found the same
  // way on every machine.
  if (execPath && win32.basename(execPath).toLowerCase().startsWith("pnpm")) {
    if (/\.(js|cjs|mjs)$/i.test(execPath)) return { command: process.execPath, args: [execPath], shell: false };
    return { command: execPath, args: [], shell: false };
  }
  // On Windows a bare `pnpm` can be a .cmd file, which only a shell can run.
  return { command: "pnpm", args: [], shell: platform === "win32" };
}

/** Runs pnpm in `cwd` and shows its output. Returns its exit code. */
export function runPnpm(args, cwd = REPO_ROOT) {
  const pnpm = pnpmCommand();
  let result;
  if (pnpm.shell) {
    // A shell reads its command as one line, so only plain words may go in it.
    const unsafe = args.find((arg) => !/^[A-Za-z0-9._=-]+$/.test(arg));
    if (unsafe !== undefined) throw new Error(`Cannot pass "${unsafe}" to pnpm.`);
    result = spawnSync([pnpm.command, ...args].join(" "), { cwd, stdio: "inherit", shell: true });
  } else {
    result = spawnSync(pnpm.command, [...pnpm.args, ...args], { cwd, stdio: "inherit" });
  }
  if (result.error) throw result.error;
  return result.status ?? 1;
}

function installGame(root) {
  // CI installs with a frozen lockfile unless told otherwise, and a new game
  // has to be added to the lockfile.
  return runPnpm(["install", "--prefer-offline", "--no-frozen-lockfile"], root);
}

/** A name to show as an example: one that is free, so it works if she types it. */
function exampleName(root) {
  let example = EXAMPLE_NAME;
  for (let n = 2; findNameInUse(example, root); n += 1) example = `${EXAMPLE_NAME}-${n}`;
  return example;
}

function refuse(reason, printError, root) {
  printError(reason);
  printError(`Try a name like this: pnpm new-game ${exampleName(root)}`);
  return 1;
}

export function main(
  argv,
  { root = REPO_ROOT, install = installGame, print = console.log, printError = console.error } = {},
) {
  // `pnpm new-game space cats` arrives as two words: treat it as one name with a space.
  const name = argv.join(" ").trim();

  const problem = checkName(name);
  if (problem) return refuse(problem, printError, root);

  const usedIn = findNameInUse(name, root);
  if (usedIn) {
    const reason = `There is already a game called "${name}" in ${usedIn}/, so pick a different name.`;
    return refuse(reason, printError, root);
  }

  createGame(name, root);
  print(`Made your game in games/${name}/. Installing its packages...`);

  let status;
  try {
    status = install(root);
  } catch (error) {
    printError(`pnpm could not start: ${error.message}`);
    status = 1;
  }
  if (status !== 0) {
    printError("");
    printError(`Your game folder games/${name}/ was made, but installing its packages did not work.`);
    printError("Run this, then ask for help if it still fails: pnpm install");
    return 1;
  }

  print("");
  print(`Your new game "${titleFor(name)}" is ready!`);
  print("");
  print("Next steps:");
  print(`  1. Go into its folder:  cd games/${name}`);
  print("  2. Run your game:       pnpm dev");
  print("  3. When you commit, commit these two things together:");
  print(`       games/${name}/`);
  print("       pnpm-lock.yaml");
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}

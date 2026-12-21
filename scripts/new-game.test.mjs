// Tests for new-game.mjs.
//
// Nothing here installs packages or writes into the real games/ folder. Each
// test that makes a game does it in a throwaway folder, with the install step
// swapped for a stand-in.

import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { checkName, createGame, findNameInUse, main, pnpmCommand, REPO_ROOT, titleFor } from "./new-game.mjs";

/** A throwaway lab: an empty games/ and one example. Removed when the test ends. */
function makeLab(t) {
  const root = mkdtempSync(join(tmpdir(), "new-game-"));
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 5 }));
  mkdirSync(join(root, "games"));
  writeFileSync(join(root, "games", "README.md"), "# Your games\n");
  mkdirSync(join(root, "examples", "hello-world"), { recursive: true });
  writeFileSync(join(root, "examples", "hello-world", "package.json"), '{ "name": "hello-world" }\n');
  return root;
}

/** Every file under `dir`, as paths from `dir` with forward slashes. */
function filesIn(dir, prefix = "") {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = prefix + entry.name;
    return entry.isDirectory() ? filesIn(join(dir, entry.name), `${path}/`) : [path];
  });
}

/** Runs main() in a throwaway lab and records what it printed and whether it installed. */
function run(root, argv, installStatus = 0) {
  const out = [];
  const err = [];
  let installs = 0;
  const status = main(argv, {
    root,
    install: () => {
      installs += 1;
      return installStatus;
    },
    print: (line) => out.push(line),
    printError: (line) => err.push(line),
  });
  return { status, out: out.join("\n"), err: err.join("\n"), installs };
}

test("good names pass the name check", () => {
  for (const name of ["ab", "space-cats", "my-first-game", "game2", "a1-b2", "a".repeat(30)]) {
    assert.equal(checkName(name), null, name);
  }
});

test("bad names are refused with a sentence that says why", () => {
  const bad = {
    "": /needs a name/,
    a: /too short/,
    ["a".repeat(31)]: /too long/,
    "Bad Name": /space/,
    SpaceCats: /capital letter/,
    "2cool": /start with a letter/,
    "-cats": /start with a letter/,
    space_cats: /small letters, numbers and dashes/,
    "cats!": /small letters, numbers and dashes/,
    "../cats": /small letters, numbers and dashes/,
  };
  for (const [name, reason] of Object.entries(bad)) {
    assert.match(checkName(name) ?? "", reason, JSON.stringify(name));
  }
  assert.match(checkName(undefined) ?? "", /needs a name/);
});

test("a name becomes a title", () => {
  assert.equal(titleFor("my-first-game"), "My First Game");
  assert.equal(titleFor("pong"), "Pong");
  assert.equal(titleFor("level-2"), "Level 2");
  assert.equal(titleFor("odd--name-"), "Odd Name");
});

test("a copy of the template has its name and title filled in and no placeholder left", (t) => {
  const root = makeLab(t);
  const gameDir = createGame("my-first-game", root);

  assert.equal(gameDir, join(root, "games", "my-first-game"));
  const files = filesIn(gameDir);
  for (const expected of [
    "package.json",
    "index.html",
    "vite.config.ts",
    "tsconfig.json",
    "README.md",
    "src/main.ts",
    "src/scenes/GameScene.ts",
    "src/rules/score.ts",
    "src/rules/score.test.ts",
    "public/assets/.gitkeep",
  ]) {
    assert.ok(files.includes(expected), `${expected} is missing from the new game`);
  }
  for (const file of files) {
    assert.doesNotMatch(readFileSync(join(gameDir, file), "utf8"), /__GAME_/, `${file} still has a placeholder`);
  }

  assert.equal(JSON.parse(readFileSync(join(gameDir, "package.json"), "utf8")).name, "my-first-game");
  assert.match(readFileSync(join(gameDir, "index.html"), "utf8"), /<title>My First Game<\/title>/);
  assert.match(readFileSync(join(gameDir, "src/scenes/GameScene.ts"), "utf8"), /"My First Game"/);
  assert.match(readFileSync(join(gameDir, "README.md"), "utf8"), /^# My First Game/);
});

test("the template itself still has its placeholders, and the same packages as hello-world", () => {
  const template = join(REPO_ROOT, "templates", "new-game");
  const templatePackage = JSON.parse(readFileSync(join(template, "package.json"), "utf8"));
  const helloPackage = JSON.parse(readFileSync(join(REPO_ROOT, "examples", "hello-world", "package.json"), "utf8"));

  assert.equal(templatePackage.name, "__GAME_NAME__");
  assert.match(readFileSync(join(template, "index.html"), "utf8"), /__GAME_TITLE__/);
  // Same versions, so a new game adds no new package to the lockfile.
  assert.deepEqual(templatePackage.dependencies, helloPackage.dependencies);
  assert.deepEqual(templatePackage.devDependencies, helloPackage.devDependencies);
  assert.deepEqual(templatePackage.scripts, helloPackage.scripts);
});

test("a name is in use when a folder in games/ or examples/ has it", (t) => {
  const root = makeLab(t);
  mkdirSync(join(root, "games", "space-cats"));

  assert.equal(findNameInUse("space-cats", root), "games");
  assert.equal(findNameInUse("hello-world", root), "examples");
  assert.equal(findNameInUse("brand-new", root), null);
});

test("making a game copies the template, installs once and prints the next steps", (t) => {
  const root = makeLab(t);
  const result = run(root, ["space-cats"]);

  assert.equal(result.status, 0, result.err);
  assert.equal(result.installs, 1);
  assert.equal(JSON.parse(readFileSync(join(root, "games", "space-cats", "package.json"), "utf8")).name, "space-cats");
  assert.match(result.out, /cd games\/space-cats/);
  assert.match(result.out, /pnpm dev/);
  assert.match(result.out, /games\/space-cats\//);
  assert.match(result.out, /pnpm-lock\.yaml/);
});

test("a refused name creates nothing, installs nothing and shows a good name", (t) => {
  const root = makeLab(t);
  const before = filesIn(root);

  for (const argv of [[], ["Bad Name"], ["Bad", "Name"], ["a"], ["2cool"], ["../escape"], ["hello-world"]]) {
    const result = run(root, argv);
    assert.equal(result.status, 1, JSON.stringify(argv));
    assert.equal(result.installs, 0, JSON.stringify(argv));
    assert.match(result.err, /pnpm new-game space-cats/, JSON.stringify(argv));
    assert.deepEqual(filesIn(root), before, JSON.stringify(argv));
  }
  assert.equal(existsSync(join(root, "games", "hello-world")), false);
});

test("a name already in use is refused, in games/ and in examples/", (t) => {
  const root = makeLab(t);
  assert.equal(run(root, ["space-cats"]).status, 0);

  const again = run(root, ["space-cats"]);
  assert.equal(again.status, 1);
  assert.equal(again.installs, 0);
  assert.match(again.err, /already a game called "space-cats"/);
  // The name it shows as an example is one that is still free.
  assert.match(again.err, /pnpm new-game space-cats-2$/);

  const example = run(root, ["hello-world"]);
  assert.equal(example.status, 1);
  assert.match(example.err, /already a game called "hello-world"/);
});

test("a failed install is reported and exits 1", (t) => {
  const root = makeLab(t);
  const result = run(root, ["space-cats"], 1);

  assert.equal(result.status, 1);
  assert.match(result.err, /pnpm install/);
  assert.doesNotMatch(result.out, /Next steps/);
});

test("pnpm is started the way this script was started", () => {
  // A JavaScript file is run with node.
  for (const path of ["/home/x/.cache/corepack/pnpm/bin/pnpm.cjs", "C:\\tools\\pnpm\\bin\\pnpm.mjs", "/opt/pnpm.js"]) {
    assert.deepEqual(pnpmCommand({ npm_execpath: path }), { command: process.execPath, args: [path], shell: false });
  }
  // A program is run directly.
  for (const path of ["/usr/local/bin/pnpm", "C:\\tools\\pnpm\\pnpm-native.exe"]) {
    assert.deepEqual(pnpmCommand({ npm_execpath: path }, "linux"), { command: path, args: [], shell: false });
  }
  // With no path, or one that is not pnpm, use pnpm from the PATH.
  assert.deepEqual(pnpmCommand({}, "linux"), { command: "pnpm", args: [], shell: false });
  assert.deepEqual(pnpmCommand({}, "win32"), { command: "pnpm", args: [], shell: true });
  assert.deepEqual(pnpmCommand({ npm_execpath: "/usr/lib/node_modules/npm/bin/npm-cli.js" }, "linux"), {
    command: "pnpm",
    args: [],
    shell: false,
  });
});

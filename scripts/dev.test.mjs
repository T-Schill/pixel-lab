// Tests for dev.mjs.
//
// No dev server is started here. Each test builds a throwaway layout of
// games/ and examples/ in a temp folder, and the start step is a stand-in.

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { gameListLines, listGames, main } from "./dev.mjs";

/** A throwaway lab holding the given games. Removed when the test ends. */
function makeLab(t, { games = [], examples = [] } = {}) {
  const root = mkdtempSync(join(tmpdir(), "dev-"));
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 5 }));
  for (const [folder, names] of Object.entries({ games, examples })) {
    mkdirSync(join(root, folder), { recursive: true });
    for (const name of names) {
      mkdirSync(join(root, folder, name));
      writeFileSync(join(root, folder, name, "package.json"), `{ "name": "${name}" }\n`);
    }
  }
  return root;
}

/** Runs main() in a throwaway lab and records what it printed and what it started. */
function run(root, argv) {
  const out = [];
  const err = [];
  const started = [];
  const status = main(argv, {
    root,
    run: (args, cwd) => {
      started.push({ args, cwd });
      return 0;
    },
    print: (line) => out.push(line),
    printError: (line) => err.push(line),
  });
  return { status, out: out.join("\n"), err: err.join("\n"), started };
}

test("the games are read from games/ and examples/", (t) => {
  const root = makeLab(t, { games: ["space-cats", "pong"], examples: ["hello-world"] });
  // Things that are not games: a file, and a folder with no package.json.
  writeFileSync(join(root, "games", "README.md"), "# Your games\n");
  mkdirSync(join(root, "games", "drawings"));

  assert.deepEqual(listGames(root), [
    { name: "pong", folder: "games" },
    { name: "space-cats", folder: "games" },
    { name: "hello-world", folder: "examples" },
  ]);
});

test("a missing or empty folder means no games, not an error", (t) => {
  const empty = makeLab(t);
  assert.deepEqual(listGames(empty), []);

  const none = mkdtempSync(join(tmpdir(), "dev-none-"));
  t.after(() => rmSync(none, { recursive: true, force: true, maxRetries: 5 }));
  assert.deepEqual(listGames(none), []);

  assert.match(gameListLines([]).join("\n"), /pnpm new-game/);
});

test("with no name it lists the games, shows the command and starts nothing", (t) => {
  const root = makeLab(t, { games: ["space-cats"], examples: ["hello-world"] });
  const result = run(root, []);

  assert.equal(result.status, 0);
  assert.deepEqual(result.started, []);
  assert.match(result.out, /space-cats/);
  assert.match(result.out, /hello-world/);
  assert.match(result.out, /pnpm dev space-cats/);
});

test("with an unknown name it says so, lists the games and starts nothing", (t) => {
  const root = makeLab(t, { examples: ["hello-world"] });
  const result = run(root, ["no-such-game"]);

  assert.equal(result.status, 1);
  assert.deepEqual(result.started, []);
  assert.match(result.err, /no game called "no-such-game"/);
  assert.match(result.err, /hello-world/);
  assert.match(result.err, /pnpm dev hello-world/);
});

test("with the name of a game it starts that game, in the game's own folder", (t) => {
  const root = makeLab(t, { games: ["space-cats"], examples: ["hello-world"] });
  // A folder whose package.json gives the game another name is still started by its folder name.
  writeFileSync(join(root, "games", "space-cats", "package.json"), '{ "name": "other-name" }\n');

  const example = run(root, ["hello-world"]);
  assert.equal(example.status, 0);
  assert.deepEqual(example.started, [{ args: ["dev"], cwd: join(root, "examples", "hello-world") }]);

  const game = run(root, ["space-cats"]);
  assert.deepEqual(game.started, [{ args: ["dev"], cwd: join(root, "games", "space-cats") }]);
});

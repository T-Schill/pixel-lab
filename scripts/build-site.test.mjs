// Tests for build-site.mjs.
//
// Nothing here builds a real game or writes into the lab's own folders. Each
// test makes a throwaway lab in a temp folder, with pretend built games.

import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { buildSite, indexHtml, main } from "./build-site.mjs";

/** Adds a pretend game to a throwaway lab. `built: false` leaves out its dist/. */
function addGame(root, folder, name, { built = true } = {}) {
  const gameDir = join(root, folder, name);
  mkdirSync(gameDir, { recursive: true });
  writeFileSync(join(gameDir, "package.json"), `{ "name": "${name}" }\n`);
  if (!built) return;
  mkdirSync(join(gameDir, "dist", "assets"), { recursive: true });
  writeFileSync(join(gameDir, "dist", "index.html"), `<title>${name}</title><script src="./assets/game.js"></script>\n`);
  writeFileSync(join(gameDir, "dist", "assets", "game.js"), `console.log("${name}");\n`);
}

/** A throwaway lab holding the given built games. Removed when the test ends. */
function makeLab(t, { games = [], examples = [] } = {}) {
  const root = mkdtempSync(join(tmpdir(), "build-site-"));
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 5 }));
  mkdirSync(join(root, "games"));
  writeFileSync(join(root, "games", "README.md"), "# Your games\n");
  mkdirSync(join(root, "examples"));
  for (const name of games) addGame(root, "games", name);
  for (const name of examples) addGame(root, "examples", name);
  return root;
}

/** Runs main() in a throwaway lab and records what it printed. */
function run(root) {
  const out = [];
  const err = [];
  const status = main({ root, print: (line) => out.push(line), printError: (line) => err.push(line) });
  return { status, out: out.join("\n"), err: err.join("\n") };
}

test("the site has one folder per game and an index that links to each", (t) => {
  const root = makeLab(t, { games: ["space-cats", "pong"], examples: ["hello-world"] });
  const result = run(root);

  assert.equal(result.status, 0, result.err);
  assert.deepEqual(readdirSync(join(root, "site")).sort(), ["hello-world", "index.html", "pong", "space-cats"]);

  // Each game's whole dist/ is there, nested files included.
  for (const name of ["space-cats", "pong", "hello-world"]) {
    assert.match(readFileSync(join(root, "site", name, "index.html"), "utf8"), new RegExp(`<title>${name}</title>`));
    assert.match(readFileSync(join(root, "site", name, "assets", "game.js"), "utf8"), new RegExp(name));
  }

  const index = readFileSync(join(root, "site", "index.html"), "utf8");
  for (const name of ["space-cats", "pong", "hello-world"]) {
    assert.ok(index.includes(`<a href="./${name}/">${name}</a>`), `the index links to ${name}`);
  }
  // No link starts at the server's root, so the site works from a subfolder.
  assert.doesNotMatch(index, /(href|src)="\//);

  assert.match(result.out, /space-cats/);
  assert.match(result.out, /pnpm site:serve/);
});

test("the index lists games first and examples second", () => {
  const index = indexHtml([
    { name: "pong", folder: "games" },
    { name: "hello-world", folder: "examples" },
  ]);

  const positions = ["<h2>Games</h2>", "./pong/", "<h2>Examples</h2>", "./hello-world/"].map((text) =>
    index.indexOf(text),
  );
  assert.ok(!positions.includes(-1), "both headings and both links are there");
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
});

test("with no games yet it still works, and the index says so", (t) => {
  const root = makeLab(t, { examples: ["hello-world"] });
  const result = run(root);

  assert.equal(result.status, 0, result.err);
  const index = readFileSync(join(root, "site", "index.html"), "utf8");
  assert.match(index, /<h2>Games<\/h2>\s*<p>No games here yet\.<\/p>/);
  assert.ok(index.includes('href="./hello-world/"'));
});

test("a game that has not been built fails by name and leaves the old site alone", (t) => {
  const root = makeLab(t, { examples: ["hello-world"] });
  addGame(root, "games", "pong", { built: false });
  mkdirSync(join(root, "site"));
  writeFileSync(join(root, "site", "index.html"), "the old site\n");

  const result = run(root);

  assert.equal(result.status, 1);
  assert.match(result.err, /"pong" has not been built/);
  assert.doesNotMatch(result.err, /hello-world/);
  assert.equal(readFileSync(join(root, "site", "index.html"), "utf8"), "the old site\n");
  assert.throws(() => buildSite({ root }), /pong/);
});

test("two games with the same name fail by name", (t) => {
  const root = makeLab(t, { games: ["pong"], examples: ["pong", "hello-world"] });
  const result = run(root);

  assert.equal(result.status, 1);
  assert.match(result.err, /Two games are called "pong"/);
  assert.match(result.err, /games\/ and examples\//);
  assert.equal(existsSync(join(root, "site")), false);
});

test("an old site is emptied before the new one is made", (t) => {
  const root = makeLab(t, { examples: ["hello-world"] });
  mkdirSync(join(root, "site", "deleted-game"), { recursive: true });
  writeFileSync(join(root, "site", "deleted-game", "index.html"), "gone\n");
  writeFileSync(join(root, "site", "stale.txt"), "gone\n");

  assert.equal(run(root).status, 0);
  assert.deepEqual(readdirSync(join(root, "site")).sort(), ["hello-world", "index.html"]);
});

test("a name is written safely into the index", () => {
  const index = indexHtml([{ name: 'a<b>"c d', folder: "games" }]);

  assert.ok(index.includes('href="./a%3Cb%3E%22c%20d/"'));
  assert.ok(index.includes(">a&lt;b&gt;&quot;c d</a>"));
});

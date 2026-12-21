// Tests for check-ownership.mjs.
//
// Each test builds a throwaway git repository in a temp folder, makes commits
// by named authors, then runs the script against it.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { isAgentCommit, isProtectedPath } from "./check-ownership.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "check-ownership.mjs");

const HUMAN = { name: "A Person", email: "person@example.com" };
const BOT = { name: "formwork-bot", email: "bot@example.com" };

// An empty git config file, so the tests ignore the settings of whoever runs
// them (signing, hooks, line endings).
const CONFIG_DIR = mkdtempSync(join(tmpdir(), "check-ownership-config-"));
const EMPTY_CONFIG = join(CONFIG_DIR, "gitconfig");
writeFileSync(EMPTY_CONFIG, "");
after(() => rmSync(CONFIG_DIR, { recursive: true, force: true, maxRetries: 5 }));

// Every git call names its author and committer in the environment. Agent
// sessions here export these variables, so `git -c user.name=...` would not
// change the author, and a CI machine has no git identity at all.
function git(dir, who, ...args) {
  const result = spawnSync("git", args, {
    cwd: dir,
    encoding: "utf8",
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: who.name,
      GIT_AUTHOR_EMAIL: who.email,
      GIT_COMMITTER_NAME: who.name,
      GIT_COMMITTER_EMAIL: who.email,
      GIT_CONFIG_GLOBAL: EMPTY_CONFIG,
      GIT_CONFIG_NOSYSTEM: "1",
    },
  });
  assert.equal(result.status, 0, `git ${args.join(" ")} failed: ${result.stderr}`);
  return result.stdout.trim();
}

/** Writes the files, then commits everything as `who`. Returns the commit's hash. */
function commit(dir, who, message, files) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  git(dir, who, "add", "--all");
  git(dir, who, "commit", "--quiet", "--message", message);
  return git(dir, who, "rev-parse", "HEAD");
}

/** A new repository with one commit, tagged `base`. Removed when the test ends. */
function makeRepo(t) {
  const dir = mkdtempSync(join(tmpdir(), "check-ownership-"));
  t.after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 5 }));
  git(dir, HUMAN, "init", "--quiet", "--initial-branch=main");
  commit(dir, HUMAN, "Start the lab", { "README.md": "the lab\n" });
  git(dir, HUMAN, "tag", "base");
  return dir;
}

function runCheck(dir, ...args) {
  const result = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, encoding: "utf8" });
  return { code: result.status, output: result.stdout + result.stderr };
}

test("a human commit under games/ passes", (t) => {
  const dir = makeRepo(t);
  commit(dir, HUMAN, "Add my game", { "games/space-cats/src/main.ts": "// mine\n" });

  const { code, output } = runCheck(dir, "base", "HEAD");
  assert.equal(code, 0, output);
  assert.match(output, /passed/);
});

test("a formwork-bot commit under games/ fails and names the commit and the paths", (t) => {
  const dir = makeRepo(t);
  const hash = commit(dir, BOT, "Fix her game", {
    "games/space-cats/src/main.ts": "// not hers\n",
    "examples/demo/src/main.ts": "// fine\n",
  });

  const { code, output } = runCheck(dir, "base", "HEAD");
  assert.equal(code, 1, output);
  assert.ok(output.includes(hash.slice(0, 7)), "the output names the commit");
  assert.ok(output.includes("formwork-bot"), "the output names the author");
  assert.ok(output.includes("games/space-cats/src/main.ts"), "the output names the path");
  assert.ok(!output.includes("examples/demo/src/main.ts"), "paths outside games/ are not listed");
  assert.match(output, /learner's folder/);
});

test("an author whose email names formwork-bot counts as the agent", (t) => {
  const dir = makeRepo(t);
  commit(dir, { name: "Some Bot", email: "12345+formwork-bot@example.com" }, "Tidy up", {
    "games/space-cats/index.html": "<p>hi</p>\n",
  });

  assert.equal(runCheck(dir, "base", "HEAD").code, 1);
});

test("a human-authored commit with an AI co-author line under games/ fails", (t) => {
  const dir = makeRepo(t);
  commit(dir, HUMAN, "Add a jump\n\nCo-Authored-By: Claude <noreply@anthropic.com>", {
    "games/space-cats/src/jump.ts": "// pair-written\n",
  });

  const { code, output } = runCheck(dir, "base", "HEAD");
  assert.equal(code, 1, output);
  assert.ok(output.includes("games/space-cats/src/jump.ts"));
});

test("the co-author line is matched in any letter case, for each AI tool", () => {
  const byHuman = (message) => ({ authorName: HUMAN.name, authorEmail: HUMAN.email, message });

  assert.equal(isAgentCommit(byHuman("Add a jump\n\nco-authored-by: GitHub COPILOT <copilot@example.com>")), true);
  assert.equal(isAgentCommit(byHuman("Add a jump\n\nCO-AUTHORED-BY: Codex <codex@example.com>")), true);
  assert.equal(isAgentCommit(byHuman("Add a jump\n\nCo-authored-by: Gemini <gemini@example.com>")), true);
  assert.equal(isAgentCommit(byHuman("Add a jump\n\nCo-authored-by: A Helper <helper@openai.example.com>")), true);
  // GitHub writes this line when a person applies a review suggestion the agent account posted.
  assert.equal(isAgentCommit(byHuman(`Apply a suggestion\n\nCo-authored-by: ${BOT.name} <${BOT.email}>`)), true);
  // A human co-author is not an agent, and neither is a message that only mentions an AI tool.
  assert.equal(isAgentCommit(byHuman("Add a jump\n\nCo-authored-by: A Parent <parent@example.com>")), false);
  assert.equal(isAgentCommit(byHuman("Draw the gemini constellation")), false);
});

test("a formwork-bot commit that only touches examples/ passes", (t) => {
  const dir = makeRepo(t);
  commit(dir, BOT, "Add an example", {
    "examples/demo/src/main.ts": "// the parent's\n",
    "scripts/tool.mjs": "// tooling\n",
  });

  const { code, output } = runCheck(dir, "base", "HEAD");
  assert.equal(code, 0, output);
});

test("a formwork-bot commit touching only games/README.md and games/hello-world/ passes", (t) => {
  const dir = makeRepo(t);
  commit(dir, HUMAN, "Start hello-world", { "games/hello-world/src/main.ts": "// starter\n" });
  git(dir, HUMAN, "tag", "--force", "base");

  // The one-time move: the old paths under games/hello-world/ and the new signpost.
  mkdirSync(join(dir, "examples"));
  git(dir, BOT, "mv", "games/hello-world", "examples/hello-world");
  commit(dir, BOT, "Move hello-world to examples/", { "games/README.md": "This folder is yours.\n" });

  const { code, output } = runCheck(dir, "base", "HEAD");
  assert.equal(code, 0, output);
});

test("only games/README.md and games/hello-world/ are exempt", () => {
  assert.equal(isProtectedPath("games/README.md"), false);
  assert.equal(isProtectedPath("games/hello-world/src/main.ts"), false);
  assert.equal(isProtectedPath("examples/hello-world/src/main.ts"), false);
  assert.equal(isProtectedPath("README.md"), false);

  assert.equal(isProtectedPath("games/space-cats/README.md"), true);
  assert.equal(isProtectedPath("games/hello-world-2/src/main.ts"), true);
  assert.equal(isProtectedPath("games/notes.txt"), true);
});

test("an agent commit that moves a file out of games/ fails", (t) => {
  const dir = makeRepo(t);
  commit(dir, HUMAN, "Add my game", { "games/space-cats/src/main.ts": "// mine\n" });
  git(dir, HUMAN, "tag", "--force", "base");

  mkdirSync(join(dir, "examples"));
  git(dir, BOT, "mv", "games/space-cats", "examples/space-cats");
  commit(dir, BOT, "Move her game", {});

  const { code, output } = runCheck(dir, "base", "HEAD");
  assert.equal(code, 1, output);
  assert.ok(output.includes("games/space-cats/src/main.ts"));
});

/** Her branch holds a human commit under games/. Main moves on, and is left checked out. */
function makeHerBranch(dir) {
  git(dir, HUMAN, "switch", "--quiet", "--create", "her-branch");
  commit(dir, HUMAN, "Add my game", { "games/space-cats/src/main.ts": "// mine\n" });
  git(dir, HUMAN, "switch", "--quiet", "main");
  commit(dir, BOT, "Add a script", { "scripts/tool.mjs": "// tooling\n" });
}

test("a clean merge by the agent passes", (t) => {
  const dir = makeRepo(t);
  makeHerBranch(dir);
  git(dir, BOT, "merge", "--quiet", "--no-ff", "--message", "Merge her-branch", "her-branch");

  const { code, output } = runCheck(dir, "base", "HEAD");
  assert.equal(code, 0, output);
  assert.match(output, /3 commit\(s\) checked/, "the merge is checked along with the two commits");
});

test("an agent merge that edits games/ fails", (t) => {
  const dir = makeRepo(t);
  makeHerBranch(dir);
  git(dir, BOT, "merge", "--quiet", "--no-ff", "--no-commit", "her-branch");
  const hash = commit(dir, BOT, "Merge her-branch", {
    "games/space-cats/src/main.ts": "// not hers any more\n",
    "games/space-cats/src/added.ts": "// not hers\n",
  });

  const { code, output } = runCheck(dir, "base", "HEAD");
  assert.equal(code, 1, output);
  assert.match(output, /1 agent commit\(s\) changed games\//, "only the merge is flagged, not her commit");
  assert.ok(output.includes(hash.slice(0, 7)), "the output names the merge commit");
  assert.ok(output.includes("games/space-cats/src/main.ts"), "the output names the file the merge rewrote");
  assert.ok(output.includes("games/space-cats/src/added.ts"), "the output names the file the merge added");
});

test("an empty range passes", (t) => {
  const dir = makeRepo(t);
  const { code, output } = runCheck(dir, "base", "HEAD");
  assert.equal(code, 0, output);
});

test("a missing argument prints usage and exits 2", (t) => {
  const dir = makeRepo(t);

  for (const args of [[], ["base"], ["base", "HEAD", "extra"]]) {
    const { code, output } = runCheck(dir, ...args);
    assert.equal(code, 2, `arguments: ${JSON.stringify(args)}`);
    assert.match(output, /Usage:/);
  }
});

test("a ref that does not resolve prints usage and exits 2", (t) => {
  const dir = makeRepo(t);

  for (const args of [["no-such-ref", "HEAD"], ["base", "no-such-ref"]]) {
    const { code, output } = runCheck(dir, ...args);
    assert.equal(code, 2, `arguments: ${JSON.stringify(args)}`);
    assert.match(output, /Usage:/);
  }
});

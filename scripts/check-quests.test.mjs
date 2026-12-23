// Tests for check-quests.mjs.
//
// The cards here are written to a temp folder, never into the lab's own
// quests/ folder.

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { checkCard, checkPath, findCards, main } from "./check-quests.mjs";

/** A card that follows every rule. Each broken card below is this one with one thing changed. */
const GOOD_CARD = `# Quest: Make the cat jump

**Goal:** When I press SPACE, the cat jumps.

## Done when

- [ ] Pressing SPACE makes the cat jump
- [ ] The cat cannot jump again while it is in the air

## Predict first

What do you think happens if you hold SPACE down?

## Hints

<details>
<summary>Hint 1</summary>

Which part of the scene runs again and again, many times a second?

</details>

<details>
<summary>Hint 2</summary>

Look at how the arrow keys are read in \`update()\`.

</details>

<details>
<summary>Hint 3</summary>

Check the key, and check that the cat is standing on the floor. Then push the cat upwards.

</details>

## Stretch

Make the jump higher when SPACE is held for longer.
`;

/** The good card with one piece of text swapped for another. Fails loudly if the piece is not there. */
function change(from, to) {
  assert.ok(GOOD_CARD.includes(from), `the good card has the text: ${from}`);
  return GOOD_CARD.replace(from, to);
}

/** A throwaway quests folder holding the given files. Removed when the test ends. */
function makeQuests(t, files = {}) {
  const folder = mkdtempSync(join(tmpdir(), "check-quests-"));
  t.after(() => rmSync(folder, { recursive: true, force: true, maxRetries: 5 }));
  for (const [relativePath, text] of Object.entries(files)) {
    const file = join(folder, ...relativePath.split("/"));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  return folder;
}

/** Runs main() on a folder and records what it printed. */
function run(...argv) {
  const out = [];
  const err = [];
  const status = main(argv, { print: (line) => out.push(line), printError: (line) => err.push(line) });
  return { status, out: out.join("\n"), err: err.join("\n") };
}

test("a good card passes", (t) => {
  const folder = makeQuests(t, { "module-2/make-the-cat-jump.md": GOOD_CARD });
  const result = run(folder);

  assert.deepEqual(checkCard(GOOD_CARD), []);
  assert.equal(result.status, 0, result.err);
  assert.match(result.out, /1 quest card follows the format/);
  assert.equal(result.err, "");
});

test("a card with no title fails, and the rule is named", () => {
  const problems = checkCard(change("# Quest: Make the cat jump", "# Make the cat jump"));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /no title/);
  assert.match(problems[0], /# Quest: /);
});

test("a card with no goal fails, and the rule is named", () => {
  const problems = checkCard(change("**Goal:** When I press SPACE, the cat jumps.", "When I press SPACE, the cat jumps."));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /no goal/);

  // "**Goal:**" with nothing after it is not a goal either.
  assert.match(checkCard(change("**Goal:** When I press SPACE, the cat jumps.", "**Goal:**")).join("\n"), /no goal/);
});

test("a goal that does not come straight after the title fails", () => {
  const problems = checkCard(change("**Goal:**", "Here is your next quest.\n\n**Goal:**"));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /goal is in the wrong place/);
});

test("a card with no done-when item fails, and the rule is named", () => {
  const noBoxes = change(
    "- [ ] Pressing SPACE makes the cat jump\n- [ ] The cat cannot jump again while it is in the air",
    "- Pressing SPACE makes the cat jump",
  );
  const problems = checkCard(noBoxes);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /no done-when item/);

  assert.match(checkCard(change("## Done when", "## Finished when")).join("\n"), /no "## Done when" heading/);
});

test("a box the learner has ticked still counts as a done-when item", () => {
  const ticked = change("- [ ] Pressing SPACE makes the cat jump", "- [x] Pressing SPACE makes the cat jump").replace(
    "- [ ] The cat cannot",
    "- [x] The cat cannot",
  );
  assert.deepEqual(checkCard(ticked), []);
});

test("a card with no predict line fails, and the rule is named", () => {
  const problems = checkCard(change("What do you think happens if you hold SPACE down?", ""));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /no predict line/);

  assert.match(checkCard(change("## Predict first\n", "")).join("\n"), /no "## Predict first" heading/);
});

test("a card with two hints fails, and the rule is named", () => {
  const twoHints = GOOD_CARD.replace(/<details>\n<summary>Hint 3<\/summary>[\s\S]*?<\/details>\n/, "");
  assert.notEqual(twoHints, GOOD_CARD);

  const problems = checkCard(twoHints);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /It has 2 hints/);
  assert.match(problems[0], /exactly three/);
});

test("a card with four hints, or with no hints section, fails", () => {
  const fourHints = change("## Stretch", "<details>\n<summary>Hint 4</summary>\n\nOne more.\n\n</details>\n\n## Stretch");
  assert.match(checkCard(fourHints).join("\n"), /It has 4 hints/);

  const noSection = change("## Hints", "");
  assert.match(checkCard(noSection).join("\n"), /no "## Hints" heading/);
});

test("hints out of order fail, and the rule is named", () => {
  const swapped = change("<summary>Hint 1</summary>", "<summary>Hint 9</summary>")
    .replace("<summary>Hint 2</summary>", "<summary>Hint 1</summary>")
    .replace("<summary>Hint 9</summary>", "<summary>Hint 2</summary>");

  const problems = checkCard(swapped);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /out of order/);
  assert.match(problems[0], /"Hint 2", "Hint 1", "Hint 3"/);

  // A hint with another name, or with no summary, breaks the same rule.
  assert.match(checkCard(change("<summary>Hint 3</summary>", "<summary>Answer</summary>")).join("\n"), /wrong names/);
  assert.match(checkCard(change("<summary>Hint 3</summary>", "")).join("\n"), /\(no summary\)/);
});

test("a code block inside a hint fails, and the hint is named", () => {
  const fence = "```";
  const withCode = change(
    "Check the key, and check that the cat is standing on the floor. Then push the cat upwards.",
    `Type this:\n\n${fence}ts\nbody.setVelocityY(-400);\n${fence}`,
  );

  const problems = checkCard(withCode);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /"Hint 3" has a code block/);
  assert.match(problems[0], /words, never code/);

  // The other kind of fence counts too, and so does a code block between two hints.
  const tildes = change("Look at how the arrow keys", "~~~\nkeys.left.isDown\n~~~\n\nLook at how the arrow keys");
  assert.match(checkCard(tildes).join("\n"), /"Hint 2" has a code block/);
  const between = change("<details>\n<summary>Hint 2</summary>", `${fence}\nthe answer\n${fence}\n\n<details>\n<summary>Hint 2</summary>`);
  assert.match(checkCard(between).join("\n"), /code block under "## Hints"/);

  // A fence under a list item or inside a quote is drawn as code too.
  const hint3 = "Check the key, and check that the cat is standing on the floor. Then push the cat upwards.";
  const underStep = change(hint3, `1. Type this:\n\n    ${fence}ts\n    body.setVelocityY(-400);\n    ${fence}`);
  const underBullet = change(hint3, `- Type this:\n\n\t${fence}ts\n\tbody.setVelocityY(-400);\n\t${fence}`);
  const inQuote = change(hint3, `> ${fence}ts\n> body.setVelocityY(-400);\n> ${fence}`);
  for (const nested of [underStep, underBullet, inQuote]) {
    assert.deepEqual(checkCard(nested), ['The hint "Hint 3" has a code block in it: hints are words, never code.']);
  }
});

test("code outside the hints is fine, and a heading inside it is not read as a heading", () => {
  const fence = "```";
  const withCode = change(
    "What do you think happens if you hold SPACE down?",
    `What will this print?\n\n${fence}ts\n## not a heading\nconsole.log(1 + 1);\n${fence}`,
  );
  assert.deepEqual(checkCard(withCode), []);
});

test("an empty hint, or a hint that is never closed, fails", () => {
  const empty = change("Look at how the arrow keys are read in `update()`.", "");
  assert.match(checkCard(empty).join("\n"), /"Hint 2" is empty/);

  const open = change("Then push the cat upwards.\n\n</details>", "Then push the cat upwards.");
  assert.match(checkCard(open).join("\n"), /never closed/);
});

test("headings in the wrong order, twice, or not in the format fail", () => {
  const stretchFirst = change("## Stretch\n\nMake the jump higher when SPACE is held for longer.\n", "").replace(
    "## Done when",
    "## Stretch\n\nJump higher.\n\n## Done when",
  );
  assert.match(checkCard(stretchFirst).join("\n"), /wrong order/);

  const twice = change("## Stretch", "## Predict first\n\nAgain?\n\n## Stretch");
  assert.match(checkCard(twice).join("\n"), /"## Predict first" 2 times/);

  const extra = change("## Stretch", "## Notes\n\nA note.\n\n## Stretch");
  const problems = checkCard(extra);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /does not know, "## Notes"/);
});

test("a card without a Stretch section passes", () => {
  const noStretch = change("## Stretch\n\nMake the jump higher when SPACE is held for longer.\n", "");
  assert.doesNotMatch(noStretch, /Stretch/);
  assert.deepEqual(checkCard(noStretch), []);
});

test("a good card saved with Windows line endings passes", (t) => {
  const crlf = GOOD_CARD.replaceAll("\n", "\r\n");
  assert.match(crlf, /\r\n/);
  assert.deepEqual(checkCard(crlf), []);

  const folder = makeQuests(t, { "module-2/make-the-cat-jump.md": crlf });
  assert.equal(run(folder).status, 0);

  // A broken card is still caught with those line endings.
  assert.match(checkCard(crlf.replace("<summary>Hint 2</summary>", "<summary>Hint 5</summary>")).join("\n"), /out of order/);
});

test("the hints can each be written on one line", () => {
  const oneLine = GOOD_CARD.replace(
    /<details>\n<summary>Hint 1<\/summary>[\s\S]*<\/details>\n/,
    "<details><summary>Hint 1</summary>A question?</details>\n<details><summary>Hint 2</summary>Look here.</details>\n<details><summary>Hint 3</summary>Nearly the answer.</details>\n",
  );
  assert.notEqual(oneLine, GOOD_CARD);
  assert.deepEqual(checkCard(oneLine), []);
});

test("a file outside a module-<N> folder fails, and the rule is named", (t) => {
  const folder = makeQuests(t, {
    "loose-card.md": GOOD_CARD,
    "extras/a-card.md": GOOD_CARD,
    "module-2/deeper/a-card.md": GOOD_CARD,
    "module-x/a-card.md": GOOD_CARD,
    "module-2/a-card.md": GOOD_CARD,
  });
  const result = run(folder);

  assert.equal(result.status, 1);
  const lines = result.err.split("\n").filter((line) => line.includes("wrong place"));
  assert.equal(lines.length, 4, result.err);
  for (const card of ["/loose-card.md: ", "/extras/a-card.md: ", "/module-2/deeper/a-card.md: ", "/module-x/a-card.md: "]) {
    assert.ok(lines.some((line) => line.includes(card)), `${card} is named`);
  }
  assert.doesNotMatch(result.err, /module-2\/a-card\.md/);
  assert.match(result.err, /4 problems in 4 quest cards/);

  assert.equal(checkPath("module-0/a-card.md"), null);
  assert.equal(checkPath("module-12/a-card.md"), null);
  assert.match(checkPath("module-01/a-card.md"), /wrong place/);
});

test("a file name with capitals, spaces or underscores fails", () => {
  assert.equal(checkPath("module-1/make-the-cat-jump-2.md"), null);
  for (const name of ["Make-The-Cat-Jump.md", "make the cat jump.md", "make_the_cat_jump.md", "-jump.md", "jump-.md", "jump.MD"]) {
    assert.match(checkPath(`module-1/${name}`), /file name will not work/, name);
  }
});

test("a README.md is skipped, wherever it is", (t) => {
  const folder = makeQuests(t, {
    "README.md": "# Quests\n\nNot a card.\n",
    "module-1/README.md": "Not a card either.\n",
    "module-1/a-card.md": GOOD_CARD,
    "module-1/picture.png": "not markdown",
  });

  assert.deepEqual(findCards(folder), ["module-1/a-card.md"]);
  const result = run(folder);
  assert.equal(result.status, 0, result.err);
  assert.match(result.out, /1 quest card follows the format/);
});

test("a folder with no cards passes, and a folder that is not there fails", (t) => {
  const folder = makeQuests(t, { "README.md": "# Quests\n" });
  const empty = run(folder);
  assert.equal(empty.status, 0);
  assert.match(empty.out, /no quest cards/);

  const missing = run(join(folder, "nowhere"));
  assert.equal(missing.status, 1);
  assert.match(missing.err, /no folder called/);

  assert.equal(run(folder, folder).status, 1);
});

test("every problem is printed on a line of its own, with the file and the rule", (t) => {
  const folder = makeQuests(t, {
    "module-1/good-card.md": GOOD_CARD,
    "module-3/broken-card.md": change("# Quest: Make the cat jump", "# The cat").replace("<summary>Hint 3</summary>", "<summary>Hint 4</summary>"),
  });
  const result = run(folder);

  assert.equal(result.status, 1);
  assert.equal(result.out, "");
  const lines = result.err.split("\n");
  assert.match(lines[0], /\/module-3\/broken-card\.md: It has no title/);
  assert.match(lines[1], /\/module-3\/broken-card\.md: The hints are out of order/);
  assert.match(result.err, /2 problems in 1 quest card\./);
  assert.match(result.err, /harness\/guides\/quest-cards\.md/);
  // The path is printed with forward slashes on every platform.
  assert.doesNotMatch(lines[0].slice(lines[0].indexOf("module-3")), /\\/);
  assert.doesNotMatch(result.err, /good-card/);
});

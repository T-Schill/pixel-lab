#!/usr/bin/env node
// Check that every quest card follows the card format.
//
// The format is written down in harness/guides/quest-cards.md. A card is a
// Markdown file at quests/module-<N>/<slug>.md.
//
// Usage: pnpm check-quests                        (checks quests/)
//        node scripts/check-quests.mjs [folder]   (checks another folder)
//
// Every .md file below the folder is checked, except files named README.md.
// One line is printed for each problem, giving the file and the rule it
// breaks.
//
// Exit codes: 0 = every card follows the format (a folder with no cards
// passes too); 1 = at least one card breaks a rule, or the folder is missing.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** The folder that is checked when none is given. */
const QUESTS_FOLDER = "quests";

/** Where the format is written down. Printed when a card fails. */
const GUIDE = "harness/guides/quest-cards.md";

/** The sections of a card, in the order they come. Only the last is optional. */
const SECTIONS = [
  { heading: "Done when", required: true },
  { heading: "Predict first", required: true },
  { heading: "Hints", required: true },
  { heading: "Stretch", required: false },
];

const HINT_NAMES = ["Hint 1", "Hint 2", "Hint 3"];

/** A line that opens or closes a fenced code block: three or more ` or ~. */
const FENCE = /^ {0,3}(`{3,}|~{3,})/;

/** A fence anywhere in a hint: at the margin, under a list item, or inside a quote. */
const HINT_FENCE = /^[\s>]*(`{3,}|~{3,})/;

function sentenceList(items) {
  return items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : items.join("");
}

/**
 * The `## ` headings of a card with the lines under each one. Lines inside a
 * fenced code block are never headings, so a card can show code that has a
 * `##` in it. `intro` is everything before the first heading.
 */
function splitSections(lines) {
  const intro = [];
  const sections = [];
  let fence = null;
  for (const line of lines) {
    const mark = FENCE.exec(line)?.[1];
    if (fence) {
      // A fence closes on a line of the same marks, at least as many, and nothing else.
      if (mark && mark[0] === fence[0] && mark.length >= fence.length && line.trim() === mark) fence = null;
    } else if (mark) {
      fence = mark;
    } else {
      const heading = /^##[ \t]+(.+?)[ \t]*$/.exec(line);
      if (heading) {
        sections.push({ heading: heading[1], lines: [] });
        continue;
      }
    }
    (sections.at(-1)?.lines ?? intro).push(line);
  }
  return { intro, sections };
}

/** What is wrong with the hints, as plain sentences. `text` is everything under `## Hints`. */
function checkHints(text) {
  const problems = [];
  const blocks = [...text.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi)].map((match) => {
    const body = match[1];
    const summary = /<summary\b[^>]*>([\s\S]*?)<\/summary>/i.exec(body);
    return {
      name: summary ? summary[1].trim().replace(/\s+/g, " ") : null,
      words: body.replace(/<summary\b[^>]*>[\s\S]*?<\/summary>/i, "").trim(),
    };
  });
  const label = (block, index) => (block.name ? `"${block.name}"` : `hint number ${index + 1}`);

  const opened = (text.match(/<details\b/gi) ?? []).length;
  if (opened !== blocks.length) {
    problems.push("A hint is never closed: every <details> needs a </details> after it.");
  }

  if (blocks.length !== HINT_NAMES.length) {
    const found = blocks.length === 1 ? "1 hint" : `${blocks.length} hints`;
    problems.push(`It has ${found}, and a card has exactly three: each one is a <details> block under "## Hints".`);
  } else {
    const names = blocks.map((block) => block.name);
    if (names.some((name, index) => name !== HINT_NAMES[index])) {
      const found = names.map((name) => (name === null ? "(no summary)" : `"${name}"`)).join(", ");
      problems.push(
        `The hints are out of order or have the wrong names: their summaries are ${found}, and they must be "Hint 1", "Hint 2", "Hint 3", in that order.`,
      );
    }
  }

  blocks.forEach((block, index) => {
    if (block.words === "") {
      problems.push(`The hint ${label(block, index)} is empty: a hint needs some words in it.`);
    }
    if (block.words.split("\n").some((line) => HINT_FENCE.test(line))) {
      problems.push(`The hint ${label(block, index)} has a code block in it: hints are words, never code.`);
    }
  });

  const outsideHints = text.replace(/<details\b[^>]*>[\s\S]*?<\/details>/gi, "");
  if (outsideHints.split("\n").some((line) => HINT_FENCE.test(line))) {
    problems.push('There is a code block under "## Hints": hints are words, never code.');
  }
  return problems;
}

/**
 * Checks the text of one card against the format. Returns what is wrong as
 * plain sentences, one for each broken rule. An empty list means the card is
 * good. Windows line endings (CRLF) are read the same as Unix ones.
 */
export function checkCard(text) {
  const problems = [];
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const { intro, sections } = splitSections(lines);

  // 1. The title is the first line with anything on it.
  const written = intro.map((line) => line.trim()).filter((line) => line !== "");
  const hasTitle = /^# Quest: \S/.test(written[0] ?? "");
  if (!hasTitle) {
    problems.push('It has no title: the first line must be "# Quest: " and then the name of the quest.');
  }

  // 2. The goal comes straight after the title.
  if (!written.some((line) => /^\*\*Goal:\*\*\s*\S/.test(line))) {
    problems.push('It has no goal: after the title there must be a line that starts "**Goal:**" and says the goal.');
  } else if (hasTitle && !/^\*\*Goal:\*\*/.test(written[1])) {
    problems.push('The goal is in the wrong place: the "**Goal:**" line comes straight after the title.');
  }

  // Sections: the ones the format names, once each, in order.
  const known = SECTIONS.map((section) => section.heading);
  const unknown = sections.map((section) => section.heading).filter((heading) => !known.includes(heading));
  for (const heading of new Set(unknown)) {
    const all = sentenceList(known.map((name) => `"## ${name}"`));
    problems.push(`It has a heading the format does not know, "## ${heading}": the headings are ${all}.`);
  }
  let complete = true;
  for (const { heading, required } of SECTIONS) {
    const count = sections.filter((section) => section.heading === heading).length;
    if (count > 1) {
      problems.push(`It has the heading "## ${heading}" ${count} times, and a card has it once.`);
      complete = false;
    }
    if (count === 0 && required) complete = false;
  }
  if (complete) {
    const order = sections.map((section) => section.heading).filter((heading) => known.includes(heading));
    const expected = known.filter((heading) => order.includes(heading));
    if (order.join("|") !== expected.join("|")) {
      const all = sentenceList(expected.map((name) => `"## ${name}"`));
      problems.push(`Its headings are in the wrong order: they must come as ${all}.`);
    }
  }
  const section = (heading) => sections.find((candidate) => candidate.heading === heading);

  // 3. Done when: at least one box to tick. A box she has ticked still counts.
  const doneWhen = section("Done when");
  if (!doneWhen) {
    problems.push('It has no "## Done when" heading.');
  } else if (!doneWhen.lines.some((line) => /^\s*[-*+] \[[ xX]\]\s+\S/.test(line))) {
    problems.push('It has no done-when item: under "## Done when" there must be at least one line that starts "- [ ]".');
  }

  // 4. Predict first: at least one line.
  const predict = section("Predict first");
  if (!predict) {
    problems.push('It has no "## Predict first" heading.');
  } else if (!predict.lines.some((line) => line.trim() !== "")) {
    problems.push('It has no predict line: under "## Predict first" there must be a question to answer before touching the code.');
  }

  // 5. Hints: exactly three, named and ordered, in words.
  const hints = section("Hints");
  if (!hints) {
    problems.push('It has no "## Hints" heading.');
  } else {
    problems.push(...checkHints(hints.lines.join("\n")));
  }

  // 6. Stretch is optional. Its place is checked with the order above.
  return problems;
}

/**
 * Checks where a card is kept. `relativePath` is the card's path below the
 * quests folder, with forward slashes. Returns null for a good path, or one
 * plain sentence saying what is wrong.
 */
export function checkPath(relativePath) {
  const parts = relativePath.split("/");
  if (parts.length !== 2 || !/^module-(0|[1-9][0-9]*)$/.test(parts[0])) {
    return 'It is in the wrong place: a card goes straight inside a folder called "module-" and a number, such as module-1/.';
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(parts[1])) {
    return 'Its file name will not work: use small letters, numbers and dashes, and end it with ".md", such as make-the-cat-jump.md.';
  }
  return null;
}

/**
 * Every card below `folder`: each Markdown file that is not called README.md,
 * as a path below the folder with forward slashes, in a steady order.
 */
export function findCards(folder) {
  const cards = [];
  const walk = (dir, prefix) => {
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const entry of entries) {
      const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(join(dir, entry.name), relativePath);
      else if (/\.md$/i.test(entry.name) && entry.name !== "README.md") cards.push(relativePath);
    }
  };
  walk(folder, "");
  return cards;
}

/**
 * Checks every card below `folder`. Returns how many cards there are and the
 * problems found, each one naming its card.
 */
export function checkQuests(folder) {
  const cards = findCards(folder);
  const problems = [];
  for (const card of cards) {
    const found = [checkPath(card), ...checkCard(readFileSync(join(folder, ...card.split("/")), "utf8"))];
    for (const rule of found) {
      if (rule) problems.push({ card, rule });
    }
  }
  return { cards, problems };
}

export function main(argv = [], { print = console.log, printError = console.error } = {}) {
  if (argv.length > 1) {
    printError("Give one folder to check, or none to check quests/.");
    return 1;
  }
  const folder = argv[0] ?? QUESTS_FOLDER;
  // The folder as it is printed: forward slashes, and no slash on the end.
  const shown = folder.replaceAll("\\", "/").replace(/\/+$/, "") || folder;

  if (!existsSync(folder) || !statSync(folder).isDirectory()) {
    printError(`There is no folder called ${shown}, so there is nothing to check.`);
    return 1;
  }

  const { cards, problems } = checkQuests(folder);
  if (problems.length > 0) {
    for (const { card, rule } of problems) printError(`${shown}/${card}: ${rule}`);
    const failed = new Set(problems.map((problem) => problem.card)).size;
    printError("");
    printError(
      `${problems.length === 1 ? "1 problem" : `${problems.length} problems`} in ${failed === 1 ? "1 quest card" : `${failed} quest cards`}. The format is in ${GUIDE}.`,
    );
    return 1;
  }

  if (cards.length === 0) print(`There are no quest cards in ${shown}/ yet, so there is nothing to check.`);
  else if (cards.length === 1) print("1 quest card follows the format.");
  else print(`${cards.length} quest cards follow the format.`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}

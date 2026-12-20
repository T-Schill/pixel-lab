#!/usr/bin/env node
// Put every built game into one folder, site/, with a front page that links
// to each of them. That folder is the preview site.
//
// Usage: pnpm site                      (builds every game first, then runs this)
//        node scripts/build-site.mjs    (when the games are already built)
//
// Each game's dist/ folder is copied to site/<name>/. Whatever was in site/
// before is thrown away first.
//
// Exit codes: 0 = the site was made; 1 = a game has not been built, or two
// games share a name. In that case site/ is left as it was.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { listGames } from "./dev.mjs";
import { REPO_ROOT } from "./new-game.mjs";

/** The folder the site is made in, at the top of the lab. */
export const SITE_FOLDER = "site";

/** The front page's headings: the learner's games first, then the examples. */
const SECTIONS = [
  { folder: "games", heading: "Games", empty: "No games here yet." },
  { folder: "examples", heading: "Examples", empty: "No examples here yet." },
];

/**
 * What stops the site from being made, as plain sentences that each name a
 * game. An empty list means nothing is wrong.
 */
export function findProblems(games, root = REPO_ROOT) {
  const problems = [];

  const foldersByName = new Map();
  for (const game of games) {
    foldersByName.set(game.name, [...(foldersByName.get(game.name) ?? []), game.folder]);
  }
  for (const [name, folders] of foldersByName) {
    if (folders.length > 1) {
      const places = folders.map((folder) => `${folder}/`).join(" and ");
      problems.push(`Two games are called "${name}" (in ${places}), and the site needs every name to be different.`);
    }
  }

  for (const game of games) {
    if (!existsSync(join(root, game.folder, game.name, "dist", "index.html"))) {
      problems.push(
        `The game "${game.name}" has not been built yet: there is no ${game.folder}/${game.name}/dist/index.html.`,
      );
    }
  }
  return problems;
}

function escapeHtml(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

/** The front page: two headed lists, each game a link to its own folder. */
export function indexHtml(games) {
  const sections = SECTIONS.map(({ folder, heading, empty }) => {
    const names = games.filter((game) => game.folder === folder).map((game) => game.name);
    if (names.length === 0) return `      <h2>${heading}</h2>\n      <p>${empty}</p>`;
    // The links are relative (./name/), so the site works from any folder.
    const items = names.map(
      (name) => `        <li><a href="./${encodeURIComponent(name)}/">${escapeHtml(name)}</a></li>`,
    );
    return `      <h2>${heading}</h2>\n      <ul>\n${items.join("\n")}\n      </ul>`;
  });

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>pixel-lab</title>
    <style>
      body { margin: 0; background: #1d1d2b; color: #f4f4f8; font-family: system-ui, sans-serif; line-height: 1.5; }
      main { max-width: 32rem; margin: 0 auto; padding: 2rem 1rem; }
      h2 { margin-top: 2rem; }
      li { margin: 0.5rem 0; font-size: 1.25rem; }
      a { color: #4dd0e1; }
    </style>
  </head>
  <body>
    <main>
      <h1>pixel-lab</h1>
      <p>Small browser games from a family game lab. Pick one to play.</p>
${sections.join("\n")}
    </main>
  </body>
</html>
`;
}

/**
 * Makes site/ under `root` from the built games. Throws an Error that names
 * the game when one has not been built or two share a name; nothing is
 * changed in that case. Returns the games that went into the site.
 */
export function buildSite({ root = REPO_ROOT } = {}) {
  const games = listGames(root);
  const problems = findProblems(games, root);
  if (problems.length > 0) throw new Error(problems.join("\n"));

  const siteDir = join(root, SITE_FOLDER);
  rmSync(siteDir, { recursive: true, force: true, maxRetries: 5 });
  mkdirSync(siteDir, { recursive: true });
  for (const game of games) {
    cpSync(join(root, game.folder, game.name, "dist"), join(siteDir, game.name), { recursive: true });
  }
  writeFileSync(join(siteDir, "index.html"), indexHtml(games));
  return games;
}

export function main({ root = REPO_ROOT, print = console.log, printError = console.error } = {}) {
  let games;
  try {
    games = buildSite({ root });
  } catch (error) {
    printError("The site was not made.");
    printError(error.message);
    printError("To build every game and then make the site, run: pnpm site");
    return 1;
  }

  print(`Made the site in ${SITE_FOLDER}/ with ${games.length === 1 ? "1 game" : `${games.length} games`}:`);
  for (const game of games) print(`  ${game.name}   (from ${game.folder}/)`);
  print("");
  print("Look at it like this: pnpm site:serve");
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main());
}

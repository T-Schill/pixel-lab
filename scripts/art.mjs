#!/usr/bin/env node
// Turn a game's drawings into pictures Phaser can animate.
//
// Usage: pnpm art <game>
//
// Reads  <game>/art/<character>/character.json
//        <game>/art/<character>/<animation>/*.png
// Writes <game>/public/assets/atlas/<character>.png and <character>.json
//
// Nothing is written unless every character is good, and nothing in art/ is
// ever changed. harness/guides/art-conventions.md says how to draw for it.
//
// Exit codes: 0 = the atlases were written, or the games were listed because
// no name was given; 1 = no game has that name, or something in its art/
// folder cannot be used.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { listGames } from "./dev.mjs";
import { REPO_ROOT } from "./new-game.mjs";

const GAP = 2; // see-through pixels between frames, so neighbours do not bleed
const LARGEST_ATLAS = 4096;
const GOOD_NAME = /^[a-z0-9-]+$/;
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
const EXAMPLE_SETTINGS = `{
  "frameWidth": 128,
  "frameHeight": 128,
  "pixelArt": false
}`;

/** Something wrong with the drawings or settings. Its message is for the learner. */
class ArtProblem extends Error {}

/** The names of the folders in a folder, in name order. Hidden ones are left out. */
function foldersIn(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort();
}

function checkName(name, path) {
  if (!GOOD_NAME.test(name)) {
    throw new ArtProblem(`Please rename the folder ${path}: use only small letters, numbers and dashes, like space-cat.`);
  }
}

/** Reads and checks character.json. "path" is how the file is named in messages. */
function readSettings(file, path) {
  if (!existsSync(file)) {
    throw new ArtProblem(`${path} is missing. Make a file with that name and put this in it:\n\n${EXAMPLE_SETTINGS}`);
  }
  let settings;
  try {
    settings = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    settings = null;
  }
  if (settings === null || typeof settings !== "object" || Array.isArray(settings)) {
    throw new ArtProblem(
      `${path} has a typing mistake in it. Check the commas and the quote marks. It should look like this:\n\n${EXAMPLE_SETTINGS}`,
    );
  }

  const { frameWidth, frameHeight, pixelArt = false, ...others } = settings;
  for (const [key, value] of Object.entries({ frameWidth, frameHeight })) {
    if (!Number.isInteger(value) || value < 8 || value > 512) {
      throw new ArtProblem(`In ${path}, "${key}" must be a whole number from 8 to 512.`);
    }
  }
  if (typeof pixelArt !== "boolean") {
    throw new ArtProblem(`In ${path}, "pixelArt" must be true or false, with no quote marks around it.`);
  }
  const [unknown] = Object.keys(others);
  if (unknown !== undefined) {
    throw new ArtProblem(`In ${path}, "${unknown}" is not a setting. Use only frameWidth, frameHeight and pixelArt.`);
  }
  return { frameWidth, frameHeight, pixelArt };
}

/** The PNG files in an animation's folder, in the order of the last number in each name. */
function listFrames(dir, path) {
  const frames = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.png$/i.test(entry.name) && !entry.name.startsWith("."))
    .map((entry) => ({
      file: join(dir, entry.name),
      name: entry.name,
      path: `${path}/${entry.name}`,
      number: entry.name.slice(0, -4).match(/\d+/g)?.at(-1),
    }));

  if (frames.length === 0) {
    throw new ArtProblem(`${path} has no PNG pictures in it. Put the frames straight into that folder.`);
  }
  if (frames.length === 1) return frames;

  const seen = new Map();
  for (const frame of frames) {
    if (frame.number === undefined) {
      throw new ArtProblem(`${frame.path} has no number in its name. Number every frame, like walk1.png and walk2.png.`);
    }
    const number = Number(frame.number);
    if (seen.has(number)) {
      throw new ArtProblem(
        `${seen.get(number)} and ${frame.name} in ${path} both have the number ${number}. Give each frame its own number.`,
      );
    }
    seen.set(number, frame.name);
  }
  return frames.sort((a, b) => Number(a.number) - Number(b.number));
}

/** Opens a picture as plain red, green, blue and alpha, whatever kind of PNG it is. */
function openPicture(sharp, file) {
  return sharp(file).toColourspace("srgb").ensureAlpha();
}

/**
 * Looks at every pixel of a frame. Returns its canvas size, the box around
 * what is drawn (null when nothing is) and whether every pixel is solid.
 */
async function measure(sharp, frame) {
  let picture;
  try {
    picture = await openPicture(sharp, frame.file).raw().toBuffer({ resolveWithObject: true });
  } catch {
    throw new ArtProblem(`${frame.path} cannot be opened as a picture. Export it again.`);
  }
  const { data, info } = picture;
  const box = { left: info.width, top: info.height, right: -1, bottom: -1 };
  let isSolid = true;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const alpha = data[(y * info.width + x) * 4 + 3];
      if (alpha < 255) isSolid = false;
      if (alpha === 0) continue;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  }
  return { width: info.width, height: info.height, box: box.right < 0 ? null : box, isSolid };
}

/**
 * How to turn any frame of a painterly character into its cell: one box to cut
 * out, one size to shrink it to. The same for every frame, so that the
 * character does not jump about as it moves.
 */
function fitPainterly(boxes, { frameWidth, frameHeight }) {
  const left = Math.min(...boxes.map((box) => box.left));
  const top = Math.min(...boxes.map((box) => box.top));
  const width = Math.max(...boxes.map((box) => box.right)) + 1 - left;
  const height = Math.max(...boxes.map((box) => box.bottom)) + 1 - top;
  const scale = Math.min(1, frameWidth / width, frameHeight / height);
  return {
    cut: { left, top, width, height },
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    kernel: "lanczos3",
  };
}

/** The same for pixel art: the whole canvas, made smaller by a whole number. */
function fitPixelArt(canvas, { frameWidth, frameHeight }, path) {
  const times = canvas.width / frameWidth;
  if (!Number.isInteger(times) || canvas.height !== frameHeight * times) {
    const sizes = [1, 2, 4].map((n) => `${frameWidth * n} x ${frameHeight * n}`);
    throw new ArtProblem(
      `The frames in ${path} are ${canvas.width} x ${canvas.height}, which does not fit pixel art with this frame size. ` +
        `A canvas of ${sizes[0]}, ${sizes[1]} or ${sizes[2]} would work, or any other whole number of times ${sizes[0]}.`,
    );
  }
  return {
    cut: { left: 0, top: 0, width: canvas.width, height: canvas.height },
    width: frameWidth,
    height: frameHeight,
    kernel: "nearest",
  };
}

/** Cuts and shrinks one frame, and stands it at the bottom of its cell, in the middle. */
function drawCell(sharp, frame, fit, { frameWidth, frameHeight }) {
  const left = Math.floor((frameWidth - fit.width) / 2);
  return openPicture(sharp, frame.file)
    .extract(fit.cut)
    .resize(fit.width, fit.height, { fit: "fill", kernel: fit.kernel })
    .extend({
      left,
      right: frameWidth - fit.width - left,
      top: frameHeight - fit.height,
      bottom: 0,
      background: TRANSPARENT,
    })
    .raw()
    .toBuffer();
}

/** Makes one character's atlas in memory: { name, png, json, animations, warning }. */
async function buildCharacter(sharp, dir, name, path) {
  checkName(name, path);
  const settings = readSettings(join(dir, "character.json"), `${path}/character.json`);
  const { frameWidth, frameHeight } = settings;

  const animations = foldersIn(dir).map((animation) => {
    checkName(animation, `${path}/${animation}`);
    return { name: animation, frames: listFrames(join(dir, animation), `${path}/${animation}`) };
  });
  if (animations.length === 0) {
    throw new ArtProblem(`${path} needs a folder for each animation. Make one, such as ${path}/walk, and put the frames in it.`);
  }
  const frames = animations.flatMap((animation) => animation.frames);

  const columns = Math.min(frames.length, Math.floor((LARGEST_ATLAS + GAP) / (frameWidth + GAP)));
  const rows = Math.ceil(frames.length / columns);
  const width = columns * (frameWidth + GAP) - GAP;
  const height = rows * (frameHeight + GAP) - GAP;
  if (height > LARGEST_ATLAS) {
    throw new ArtProblem(
      `${path} has too many frames (${frames.length}) to fit in one picture. Use fewer frames, or a smaller frame size in character.json.`,
    );
  }

  const measured = [];
  for (const frame of frames) {
    const size = await measure(sharp, frame);
    const first = measured[0] ?? size;
    if (size.width !== first.width || size.height !== first.height) {
      throw new ArtProblem(
        `${frame.path} is ${size.width} x ${size.height}, but ${frames[0].path} is ${first.width} x ${first.height}. ` +
          `Every frame of a character needs the same canvas size.`,
      );
    }
    measured.push(size);
  }
  const boxes = measured.map((size) => size.box).filter((box) => box !== null);
  if (boxes.length === 0) {
    throw new ArtProblem(`Every frame in ${path} is empty. Export them again, and check that the drawing shows.`);
  }
  const solid = frames.filter((_frame, i) => measured[i].isSolid);

  const fit = settings.pixelArt ? fitPixelArt(measured[0], settings, path) : fitPainterly(boxes, settings);

  // The frames are copied in byte by byte, so their colours stay exactly as they are.
  const atlas = Buffer.alloc(width * height * 4);
  const places = [];
  for (const [i, frame] of frames.entries()) {
    const x = (i % columns) * (frameWidth + GAP);
    const y = Math.floor(i / columns) * (frameHeight + GAP);
    const cell = await drawCell(sharp, frame, fit, settings);
    for (let row = 0; row < frameHeight; row++) {
      cell.copy(atlas, ((y + row) * width + x) * 4, row * frameWidth * 4, (row + 1) * frameWidth * 4);
    }
    places.push({ frame: { x, y, w: frameWidth, h: frameHeight } });
  }

  const names = animations.flatMap((animation) => animation.frames.map((_frame, i) => frameName(animation.name, i)));
  const json = {
    frames: Object.fromEntries(names.map((frame, i) => [frame, places[i]])),
    meta: { image: `${name}.png`, size: { w: width, h: height } },
  };
  return {
    name,
    png: await sharp(atlas, { raw: { width, height, channels: 4 } }).png().toBuffer(),
    json: `${JSON.stringify(json, null, 2)}\n`,
    animations: animations.map((animation) => ({ name: animation.name, count: animation.frames.length })),
    warning: solid.length > 0 ? solidWarning(solid) : null,
  };
}

function frameName(animation, i) {
  return `${animation}_${String(i).padStart(3, "0")}`;
}

function solidWarning(solid) {
  const which = solid.length === 1 ? `${solid[0].path} has` : `${solid[0].path} and ${solid.length - 1} more have`;
  return `Careful: ${which} no see-through parts. The background was probably exported too. Turn it off and export again.`;
}

function gameLines(games) {
  if (games.length === 0) return ["There are no games yet.", "Make one like this: pnpm new-game space-cats"];
  return [
    "Which game's drawings do you want to use? Here are the games:",
    "",
    ...games.map((game) => `  ${game.name}   (in ${game.folder}/)`),
    "",
    `Use its drawings like this: pnpm art ${games[0].name}`,
  ];
}

export async function main(argv, { root = REPO_ROOT, print = console.log, printError = console.error } = {}) {
  const gameName = argv.join(" ").trim();
  const games = listGames(root);
  if (gameName === "") {
    for (const line of gameLines(games)) print(line);
    return 0;
  }
  const game = games.find((entry) => entry.name === gameName);
  if (!game) {
    printError(`There is no game called "${gameName}".`);
    printError("");
    for (const line of gameLines(games)) printError(line);
    return 1;
  }

  const gamePath = `${game.folder}/${game.name}`;
  const artDir = join(root, game.folder, game.name, "art");
  const characters = existsSync(artDir) ? foldersIn(artDir) : [];
  if (characters.length === 0) {
    printError(`There are no drawings yet: put your frames in a folder like ${gamePath}/art/cat/walk/ and try again.`);
    return 1;
  }

  let sharp;
  try {
    // Loaded only now, so that listing the games works without it.
    sharp = (await import("sharp")).default;
  } catch {
    printError('A tool this needs is not installed. Run "pnpm install" in the top pixel-lab folder, then try again.');
    return 1;
  }
  sharp.cache(false); // or Windows keeps the frames locked

  const built = [];
  const problems = [];
  for (const name of characters) {
    try {
      built.push(await buildCharacter(sharp, join(artDir, name), name, `${gamePath}/art/${name}`));
    } catch (error) {
      if (!(error instanceof ArtProblem)) throw error;
      problems.push(error.message);
    }
  }
  if (problems.length > 0) {
    for (const problem of problems) printError(`${problem}\n`);
    printError("Nothing was changed. Fix this, then run the command again.");
    return 1;
  }

  const atlasDir = join(root, game.folder, game.name, "public", "assets", "atlas");
  mkdirSync(atlasDir, { recursive: true });
  for (const { name, png, json, animations, warning } of built) {
    writeFileSync(join(atlasDir, `${name}.png`), png);
    writeFileSync(join(atlasDir, `${name}.json`), json);
    print(`${name} is ready:`);
    print(`  ${gamePath}/public/assets/atlas/${name}.png`);
    print(`  ${gamePath}/public/assets/atlas/${name}.json`);
    for (const { name: animation, count } of animations) {
      const last = count > 1 ? ` to ${frameName(animation, count - 1)}` : "";
      print(`  ${animation}: ${frameName(animation, 0)}${last}`);
    }
    if (warning) print(`  ${warning}`);
    print("");
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.argv.slice(2));
}

// Tests for pnpm art. Run them with: node --test
// Each test makes its own small lab, with frames it draws, in a temp folder.
// They run main() in this process, the same function the command runs.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import sharp from "sharp";

import { main } from "./art.mjs";

const RED = [255, 0, 0, 255];
const BLUE = [0, 0, 255, 255];
const GREEN = [0, 200, 0, 255];
const CLEAR = [0, 0, 0, 0];
const ART = "examples/pong/art";
const ATLAS = "examples/pong/public/assets/atlas";

/** Makes a throwaway lab with one game, "pong", in examples/. */
function makeLab(t) {
  const root = mkdtempSync(join(tmpdir(), "art-"));
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 5 }));
  put(root, "examples/pong/package.json", '{ "name": "pong" }\n');
  return root;
}

function put(root, path, content) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
}

function settings(root, character, values) {
  put(root, `${ART}/${character}/character.json`, JSON.stringify(values));
}

/** Draws a PNG: a see-through canvas with solid boxes on it, { x, y, w, h, colour }. */
async function draw(root, path, [width, height], boxes) {
  const pixels = Buffer.alloc(width * height * 4);
  for (const { x, y, w, h, colour } of boxes) {
    for (let row = y; row < y + h; row++) {
      for (let column = x; column < x + w; column++) pixels.set(colour, (row * width + column) * 4);
    }
  }
  put(root, path, await sharp(pixels, { raw: { width, height, channels: 4 } }).png().toBuffer());
}

/** Runs main() in a throwaway lab and records what it printed. */
async function run(root, ...argv) {
  const out = [];
  const err = [];
  const status = await main(argv, { root, print: (line) => out.push(line), printError: (line) => err.push(line) });
  return { status, out: out.join("\n"), err: err.join("\n") };
}

/** Reads an atlas back. pixel("walk_000", x, y) is the colour at that place in that frame. */
async function readAtlas(root, character) {
  const json = JSON.parse(readFileSync(join(root, ATLAS, `${character}.json`), "utf8"));
  const { data, info } = await sharp(readFileSync(join(root, ATLAS, `${character}.png`)))
    .raw()
    .toBuffer({ resolveWithObject: true });
  const at = (x, y) => [...data.subarray((y * info.width + x) * 4, (y * info.width + x) * 4 + 4)];
  const pixel = (frame, x, y) => at(json.frames[frame].frame.x + x, json.frames[frame].frame.y + y);
  return { json, info, at, pixel };
}

/** Every file in a folder, with its bytes, to compare before and after. */
function snapshot(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .sort()
    .map((file) => [file, readFileSync(file).toString("base64")]);
}

/** Runs the tool, expects a refusal that matches every pattern, and expects no new files. */
async function assertRefused(root, ...patterns) {
  const before = snapshot(root);
  const result = await run(root, "pong");
  assert.equal(result.status, 1, "it fails");
  for (const pattern of patterns) assert.match(result.err, pattern);
  assert.doesNotMatch(result.err, /\n\s+at /, "no stack trace");
  assert.deepEqual(snapshot(root), before, "nothing was written");
}

const small = { frameWidth: 8, frameHeight: 8 };
const dot = { x: 2, y: 2, w: 4, h: 4, colour: RED };

test("every character gets an atlas, and frames go by the last number in each name", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", { ...small, pixelArt: true });
  // By letters, frame10 would come before frame2.
  await draw(root, `${ART}/cat/walk/v3 frame10.png`, [8, 8], [{ ...dot, colour: GREEN }]);
  await draw(root, `${ART}/cat/walk/v7 frame2.png`, [8, 8], [{ ...dot, colour: BLUE }]);
  await draw(root, `${ART}/cat/walk/other_0001.PNG`, [8, 8], [dot]);
  await draw(root, `${ART}/cat/idle/standing.png`, [8, 8], [dot]);
  settings(root, "dog", small);
  await draw(root, `${ART}/dog/run/1.png`, [8, 8], [dot]);
  // Files that are not frames are left out.
  put(root, `${ART}/.DS_Store`, "x");
  put(root, `${ART}/cat/walk/.DS_Store`, "x");
  put(root, `${ART}/cat/walk/cat.kra`, "x");

  const result = await run(root, "pong");

  assert.equal(result.status, 0, result.err);
  assert.deepEqual(readdirSync(join(root, ATLAS)).sort(), ["cat.json", "cat.png", "dog.json", "dog.png"]);
  const cat = await readAtlas(root, "cat");
  assert.deepEqual(Object.keys(cat.json.frames), ["idle_000", "walk_000", "walk_001", "walk_002"]);
  assert.deepEqual(cat.pixel("walk_000", 3, 3), RED);
  assert.deepEqual(cat.pixel("walk_001", 3, 3), BLUE);
  assert.deepEqual(cat.pixel("walk_002", 3, 3), GREEN);

  assert.match(result.out, /examples\/pong\/public\/assets\/atlas\/cat\.png/);
  assert.match(result.out, /examples\/pong\/public\/assets\/atlas\/cat\.json/);
  assert.match(result.out, /walk: walk_000 to walk_002/);
  assert.match(result.out, /idle: idle_000$/m);
});

test("frames sit in a grid with two see-through pixels between them", async (t) => {
  const root = makeLab(t);
  settings(root, "wall", { frameWidth: 512, frameHeight: 16, pixelArt: true });
  const full = { x: 0, y: 0, w: 512, h: 16, colour: RED };
  for (let i = 1; i <= 8; i++) await draw(root, `${ART}/wall/still/${i}.png`, [512, 16], [full]);

  const result = await run(root, "pong");
  assert.equal(result.status, 0, result.err);
  const { json, info, at } = await readAtlas(root, "wall");
  assert.deepEqual(json.frames.still_001.frame, { x: 514, y: 0, w: 512, h: 16 });
  assert.deepEqual(json.frames.still_007.frame, { x: 0, y: 18, w: 512, h: 16 }, "the eighth starts a new row");
  assert.deepEqual(json.meta.size, { w: info.width, h: info.height });
  assert.deepEqual([511, 512, 513, 514].map((x) => at(x, 0)), [RED, CLEAR, CLEAR, RED]);
  assert.deepEqual([15, 16, 17, 18].map((y) => at(0, y)), [RED, CLEAR, CLEAR, RED]);
});

test("painterly frames share one crop, so the figure keeps its place, with feet on the bottom edge", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", { frameWidth: 32, frameHeight: 32 });
  // The second figure is 8 pixels further right and 4 pixels higher.
  await draw(root, `${ART}/cat/walk/1.png`, [100, 100], [{ x: 40, y: 50, w: 8, h: 16, colour: RED }]);
  await draw(root, `${ART}/cat/walk/2.png`, [100, 100], [{ x: 48, y: 46, w: 8, h: 16, colour: RED }]);

  const result = await run(root, "pong");
  assert.equal(result.status, 0, result.err);
  const { pixel } = await readAtlas(root, "cat");
  // The shared box is 16 x 20. It is not enlarged, and it is centred: x 8 to 23, y 12 to 31.
  assert.deepEqual(pixel("walk_000", 8, 31), RED, "the feet are on the bottom edge");
  assert.deepEqual(pixel("walk_000", 15, 16), RED);
  assert.deepEqual(pixel("walk_000", 8, 15), CLEAR);
  assert.deepEqual(pixel("walk_000", 16, 31), CLEAR);
  assert.deepEqual(pixel("walk_001", 16, 27), RED);
  assert.deepEqual(pixel("walk_001", 23, 12), RED);
  assert.deepEqual(pixel("walk_001", 16, 28), CLEAR);
  assert.deepEqual(pixel("walk_001", 15, 27), CLEAR);
});

test("painterly frames are all shrunk by the same amount to fit the frame", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", { frameWidth: 32, frameHeight: 32 });
  await draw(root, `${ART}/cat/walk/1.png`, [200, 200], [{ x: 50, y: 20, w: 64, h: 128, colour: RED }]);
  await draw(root, `${ART}/cat/walk/2.png`, [200, 200], [{ x: 50, y: 84, w: 64, h: 64, colour: RED }]);

  const result = await run(root, "pong");
  assert.equal(result.status, 0, result.err);
  const { pixel } = await readAtlas(root, "cat");
  // Shrinking blends pixels a little, so this asks how solid a place is, not its exact colour.
  const isDrawn = (frame, x, y) => pixel(frame, x, y)[3] > 250;
  // The 64 x 128 box becomes 16 x 32: x 8 to 23. The short figure is half as tall.
  assert.ok(isDrawn("walk_000", 16, 0));
  assert.ok(isDrawn("walk_000", 16, 31));
  assert.deepEqual(pixel("walk_000", 7, 16), CLEAR);
  assert.deepEqual(pixel("walk_000", 24, 16), CLEAR);
  assert.ok(isDrawn("walk_001", 16, 31));
  assert.ok(isDrawn("walk_001", 16, 18));
  assert.deepEqual(pixel("walk_001", 16, 10), CLEAR);
});

test("an empty frame among others is kept, and does not change the crop", async (t) => {
  const root = makeLab(t);
  settings(root, "ghost", small);
  await draw(root, `${ART}/ghost/blink/1.png`, [40, 40], [{ x: 20, y: 20, w: 8, h: 8, colour: RED }]);
  await draw(root, `${ART}/ghost/blink/2.png`, [40, 40], []);

  const result = await run(root, "pong");
  assert.equal(result.status, 0, result.err);
  const { pixel } = await readAtlas(root, "ghost");
  assert.deepEqual(pixel("blink_000", 0, 0), RED);
  assert.deepEqual(pixel("blink_000", 7, 7), RED);
  assert.deepEqual(pixel("blink_001", 4, 4), CLEAR);
});

test("pixel art is shrunk by a whole number and keeps its exact colours and place", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", { ...small, pixelArt: true });
  // Drawn at 4 times the size: each pixel of the picture is a 4 x 4 square.
  const square = (x, y, colour) => ({ x: x * 4, y: y * 4, w: 4, h: 4, colour });
  const colours = [
    [1, 2, 3, 255],
    [250, 128, 7, 255],
  ];
  await draw(root, `${ART}/cat/walk/1.png`, [32, 32], [square(2, 1, colours[0]), square(3, 1, colours[1])]);

  const result = await run(root, "pong");
  assert.equal(result.status, 0, result.err);
  const { pixel } = await readAtlas(root, "cat");
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const expected = y === 1 && x === 2 ? colours[0] : y === 1 && x === 3 ? colours[1] : CLEAR;
      assert.deepEqual(pixel("walk_000", x, y), expected, `at ${x}, ${y}`);
    }
  }
});

test("a black and white PNG works like any other", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", small);
  const grey = sharp({ create: { width: 8, height: 8, channels: 3, background: "#6b6b6b" } }).toColourspace("b-w");
  put(root, `${ART}/cat/walk/1.png`, await grey.png().toBuffer());

  const result = await run(root, "pong");
  assert.equal(result.status, 0, result.err);
  const { pixel } = await readAtlas(root, "cat");
  assert.deepEqual(pixel("walk_000", 7, 7), [107, 107, 107, 255]);
});

test("frames with no see-through parts work, with a warning", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", small);
  const full = { x: 0, y: 0, w: 8, h: 8, colour: RED };
  await draw(root, `${ART}/cat/walk/1.png`, [8, 8], [full]);
  await draw(root, `${ART}/cat/walk/2.png`, [8, 8], [full]);
  await draw(root, `${ART}/cat/walk/3.png`, [8, 8], [dot]);

  const result = await run(root, "pong");
  assert.equal(result.status, 0, result.err);
  assert.match(result.out, /Careful: examples\/pong\/art\/cat\/walk\/1\.png and 1 more have no see-through parts/);
});

test("a second run writes the same bytes, and art/ is never changed", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", { frameWidth: 20, frameHeight: 20 });
  await draw(root, `${ART}/cat/walk/1.png`, [90, 90], [{ x: 10, y: 10, w: 33, h: 57, colour: RED }]);
  await draw(root, `${ART}/cat/walk/2.png`, [90, 90], [{ x: 14, y: 12, w: 31, h: 55, colour: BLUE }]);
  const drawings = snapshot(join(root, ART));

  assert.equal((await run(root, "pong")).status, 0);
  const first = snapshot(join(root, ATLAS));
  assert.equal((await run(root, "pong")).status, 0);

  assert.deepEqual(snapshot(join(root, ATLAS)), first);
  assert.deepEqual(snapshot(join(root, ART)), drawings);
  assert.ok(readFileSync(join(root, ATLAS, "cat.json"), "utf8").endsWith("}\n"));
});

test("one bad character stops them all, and the atlases from before stay as they were", async (t) => {
  const root = makeLab(t);
  for (const name of ["cat", "dog", "owl"]) {
    settings(root, name, small);
    await draw(root, `${ART}/${name}/walk/1.png`, [8, 8], [dot]);
  }
  assert.equal((await run(root, "pong")).status, 0);

  await draw(root, `${ART}/cat/walk/1.png`, [8, 8], [{ ...dot, colour: BLUE }]); // good, and changed
  settings(root, "dog", { frameWidth: 8 });
  await draw(root, `${ART}/owl/walk/1.png`, [8, 8], []);
  await assertRefused(root, /dog\/character\.json.*"frameHeight"/, /art\/owl is empty/, /Nothing was changed/);
});

test("a missing character.json is named, and the message shows what to put in it", async (t) => {
  const root = makeLab(t);
  await draw(root, `${ART}/cat/walk/1.png`, [8, 8], [dot]);
  await assertRefused(root, /examples\/pong\/art\/cat\/character\.json is missing/, /"frameWidth": 128/, /"pixelArt": false/);
});

test("settings that cannot be used are refused by name", async (t) => {
  const root = makeLab(t);
  await draw(root, `${ART}/cat/walk/1.png`, [8, 8], [dot]);
  const file = `${ART}/cat/character.json`;
  const cases = [
    ['{ "frameWidth": 8, "frameHeight": 8, }', /typing mistake/],
    ["[]", /typing mistake/],
    ['{ "frameWidth": 7, "frameHeight": 8 }', /"frameWidth" must be a whole number from 8 to 512/],
    ['{ "frameWidth": 8, "frameHeight": 513 }', /"frameHeight" must be/],
    ['{ "frameWidth": 8.5, "frameHeight": 8 }', /"frameWidth" must be/],
    ['{ "frameWidth": "8", "frameHeight": 8 }', /"frameWidth" must be/],
    ['{ "frameWidth": 8, "frameHeight": 8, "pixelArt": "false" }', /"pixelArt" must be true or false/],
    ['{ "frameWidth": 8, "frameHeight": 8, "pixelart": true }', /"pixelart" is not a setting/],
  ];
  for (const [text, message] of cases) {
    put(root, file, text);
    await assertRefused(root, /examples\/pong\/art\/cat\/character\.json/, message);
  }
});

test("frames that cannot be put in order are refused by name", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", small);
  await draw(root, `${ART}/cat/walk/walk1.png`, [8, 8], [dot]);
  await draw(root, `${ART}/cat/walk/last.png`, [8, 8], [dot]);
  await assertRefused(root, /cat\/walk\/last\.png has no number/);

  rmSync(join(root, ART, "cat/walk/last.png"));
  await draw(root, `${ART}/cat/walk/walk01.png`, [8, 8], [dot]);
  await assertRefused(root, /walk01\.png and walk1\.png|walk1\.png and walk01\.png/, /both have the number 1/);
});

test("pictures that cannot be used are refused by name", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", small);
  await draw(root, `${ART}/cat/walk/1.png`, [8, 8], [dot]);
  await draw(root, `${ART}/cat/walk/2.png`, [9, 8], [dot]);
  await assertRefused(root, /cat\/walk\/2\.png is 9 x 8/, /same canvas size/);

  put(root, `${ART}/cat/walk/2.png`, "not a picture");
  await assertRefused(root, /cat\/walk\/2\.png cannot be opened/);
});

test("folders that cannot be used are refused by name", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", small);
  await assertRefused(root, /examples\/pong\/art\/cat needs a folder for each animation/);

  mkdirSync(join(root, ART, "cat/walk"));
  await assertRefused(root, /cat\/walk has no PNG pictures/);

  await draw(root, `${ART}/cat/Walk Left/1.png`, [8, 8], [dot]);
  await assertRefused(root, /rename the folder examples\/pong\/art\/cat\/Walk Left/);

  await draw(root, `${ART}/My_Cat/walk/1.png`, [8, 8], [dot]);
  await assertRefused(root, /rename the folder examples\/pong\/art\/My_Cat/);
});

test("a pixel art canvas that is not a whole number of times the frame is refused", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", { ...small, pixelArt: true });
  for (const canvas of [[12, 12], [16, 24], [4, 4]]) {
    await draw(root, `${ART}/cat/walk/1.png`, canvas, [{ x: 0, y: 0, w: 2, h: 2, colour: RED }]);
    await assertRefused(root, /art\/cat are \d+ x \d+/, /8 x 8, 16 x 16 or 32 x 32 would work/);
  }
});

test("more frames than fit in one picture are refused", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", { frameWidth: 512, frameHeight: 512 });
  // 7 across and 7 down fit in 4096 pixels, so 50 do not.
  for (let i = 1; i <= 50; i++) await draw(root, `${ART}/cat/walk/${i}.png`, [8, 8], [dot]);
  await assertRefused(root, /art\/cat has too many frames \(50\)/);
});

test("a game with no drawings is told where to put them", async (t) => {
  const root = makeLab(t);
  await assertRefused(root, /examples\/pong\/art\/cat\/walk\//);
  mkdirSync(join(root, ART));
  await assertRefused(root, /examples\/pong\/art\/cat\/walk\//);
});

test("with no name it lists the games, and an unknown name lists them and fails", async (t) => {
  const root = makeLab(t);
  settings(root, "cat", small);
  await draw(root, `${ART}/cat/walk/1.png`, [8, 8], [dot]);

  const none = await run(root);
  assert.equal(none.status, 0);
  assert.match(none.out, /pong {3}\(in examples\/\)/);

  const unknown = await run(root, "pnog");
  assert.equal(unknown.status, 1);
  assert.match(unknown.err, /no game called "pnog"/);
  assert.match(unknown.err, /pong {3}\(in examples\/\)/);
  assert.equal(existsSync(join(root, "examples/pong/public")), false);
});

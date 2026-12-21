// Tests for serve-site.mjs.
//
// Each test serves a throwaway site from a temp folder, on a free port that
// the computer picks, and stops the server when it ends. Nothing here reads
// the lab's own site/ folder.

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer, request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { contentTypeFor, createSiteServer, DEFAULT_PORT, main, parsePort, resolveRequest } from "./serve-site.mjs";

/**
 * A throwaway lab with a small site/ in it, and a secret file beside site/
 * that must never be served. Removed when the test ends.
 */
function makeLab(t) {
  const root = mkdtempSync(join(tmpdir(), "serve-site-"));
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 5 }));
  const site = join(root, "site");
  mkdirSync(join(site, "hello-world", "assets"), { recursive: true });
  writeFileSync(join(site, "index.html"), "<h1>the index</h1>\n");
  writeFileSync(join(site, "hello-world", "index.html"), "<h1>the game</h1>\n");
  writeFileSync(join(site, "hello-world", "assets", "game.js"), 'console.log("the game");\n');
  writeFileSync(join(root, "secret.txt"), "the secret\n");
  return { root, site };
}

/** Starts a server on a free port. Stopped when the test ends. Returns its port. */
async function start(t, server) {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  return server.address().port;
}

/**
 * Asks the server for `path` exactly as written. (fetch would tidy a path like
 * /../secret.txt before sending it, and the point is to send it untidied.)
 */
function get(port, path, method = "GET") {
  return new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, path, method, agent: false }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => {
        resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString("utf8") });
      });
    });
    req.on("error", reject);
    req.end();
  });
}

/** Runs main() and records what it printed. */
async function run(argv, root) {
  const out = [];
  const err = [];
  const result = await main(argv, { root, print: (line) => out.push(line), printError: (line) => err.push(line) });
  return { ...result, out: out.join("\n"), err: err.join("\n") };
}

test("it returns the index for the top folder", async (t) => {
  const { site } = makeLab(t);
  const port = await start(t, createSiteServer(site));

  const response = await get(port, "/");
  assert.equal(response.status, 200);
  assert.equal(response.headers["content-type"], "text/html; charset=utf-8");
  assert.equal(response.body, "<h1>the index</h1>\n");

  assert.equal((await get(port, "/index.html")).body, "<h1>the index</h1>\n");
});

test("it returns a game's page for its folder, and a nested file", async (t) => {
  const { site } = makeLab(t);
  const port = await start(t, createSiteServer(site));

  const page = await get(port, "/hello-world/");
  assert.equal(page.status, 200);
  assert.equal(page.body, "<h1>the game</h1>\n");

  const script = await get(port, "/hello-world/assets/game.js?v=1");
  assert.equal(script.status, 200);
  assert.equal(script.headers["content-type"], "text/javascript; charset=utf-8");
  assert.equal(script.body, 'console.log("the game");\n');
});

test("a folder asked for without its last slash is sent to the address with it", async (t) => {
  const { site } = makeLab(t);
  const port = await start(t, createSiteServer(site));

  const response = await get(port, "/hello-world");
  assert.equal(response.status, 301);
  assert.equal(response.headers.location, "/hello-world/");

  // Extra slashes at the front must not turn the address into another website's.
  assert.equal((await get(port, "//hello-world")).headers.location, "/hello-world/");

  // What follows the "?" goes along, so the game still gets it.
  assert.equal((await get(port, "/hello-world?level=2&mode=fast")).headers.location, "/hello-world/?level=2&mode=fast");
});

test("it returns 404 for a file that is not there", async (t) => {
  const { site } = makeLab(t);
  const port = await start(t, createSiteServer(site));

  assert.equal((await get(port, "/no-such-game/")).status, 404);
  assert.equal((await get(port, "/hello-world/assets/missing.js")).status, 404);
});

test("a name too long for the computer to look up is a 404, and the server keeps running", async (t) => {
  const { site } = makeLab(t);
  const port = await start(t, createSiteServer(site));

  // Longer than the 255 a file name may have. Some systems answer the lookup
  // with an error and not with "no such file".
  assert.equal((await get(port, `/${"a".repeat(300)}`)).status, 404);
  assert.equal((await get(port, `/hello-world/${"a".repeat(300)}/game.js`)).status, 404);

  assert.equal((await get(port, "/")).status, 200);
});

test("it returns 404 for a path outside the site folder", async (t) => {
  const { site } = makeLab(t);
  const port = await start(t, createSiteServer(site));

  const outside = [
    "/../secret.txt",
    "/hello-world/../../secret.txt",
    "/%2e%2e/secret.txt",
    "/..%2fsecret.txt",
    "/..%5csecret.txt",
    "/hello-world/..%5c..%5csecret.txt",
  ];
  for (const path of outside) {
    const response = await get(port, path);
    assert.equal(response.status, 404, path);
    assert.doesNotMatch(response.body, /the secret/, path);
  }
});

test("a link inside the site that points outside it is not followed", (t) => {
  const { root, site } = makeLab(t);
  // A folder link back to the lab's top folder. "junction" is the kind of
  // folder link Windows lets anyone make; other systems ignore the word.
  symlinkSync(root, join(site, "linked"), "junction");

  assert.deepEqual(resolveRequest(site, "/linked/secret.txt"), { status: 404 });
  assert.deepEqual(resolveRequest(site, "/linked/"), { status: 404 });
});

test("an address that cannot be read is refused", (t) => {
  const { site } = makeLab(t);

  assert.deepEqual(resolveRequest(site, "/%zz"), { status: 400 });
  assert.deepEqual(resolveRequest(site, "/index.html%00.png"), { status: 400 });
});

test("it only answers requests that read", async (t) => {
  const { site } = makeLab(t);
  const port = await start(t, createSiteServer(site));

  const head = await get(port, "/", "HEAD");
  assert.equal(head.status, 200);
  assert.equal(head.body, "");

  assert.equal((await get(port, "/", "POST")).status, 405);
  assert.equal((await get(port, "/index.html", "DELETE")).status, 405);
});

test("each kind of file gets its content type", () => {
  const expected = {
    "index.html": "text/html; charset=utf-8",
    "assets/game.js": "text/javascript; charset=utf-8",
    "style.css": "text/css; charset=utf-8",
    "level.json": "application/json; charset=utf-8",
    "cat.png": "image/png",
    "CAT.PNG": "image/png",
    "photo.jpg": "image/jpeg",
    "star.svg": "image/svg+xml",
    "song.ogg": "audio/ogg",
    "song.mp3": "audio/mpeg",
    "jump.wav": "audio/wav",
    "mystery.bin": "application/octet-stream",
  };
  for (const [file, type] of Object.entries(expected)) assert.equal(contentTypeFor(file), type, file);
});

test("the port is 4173 unless --port gives another", () => {
  assert.equal(DEFAULT_PORT, 4173);
  assert.equal(parsePort([]), 4173);
  assert.equal(parsePort(["--port", "8123"]), 8123);
  assert.equal(parsePort(["--port=5000"]), 5000);
  assert.equal(parsePort(["--", "--port", "5000"]), 5000);

  for (const bad of [["--port"], ["--port", "cat"], ["--port", "0"], ["--port", "70000"], ["--port=-1"], ["5000"]]) {
    assert.equal(parsePort(bad), null, bad.join(" "));
  }
});

test("it does not start when the site has not been made", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "serve-site-none-"));
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 5 }));

  const result = await run([], root);
  assert.equal(result.status, 1);
  assert.deepEqual(result.servers, []);
  assert.match(result.err, /pnpm site/);
});

test("it does not start with a port it cannot use", async (t) => {
  const { root } = makeLab(t);

  const result = await run(["--port", "cat"], root);
  assert.equal(result.status, 1);
  assert.deepEqual(result.servers, []);
  assert.match(result.err, /--port 5000/);
});

test("it says so when the port is already taken", async (t) => {
  const { root } = makeLab(t);
  const port = await start(t, createServer());

  const result = await run(["--port", String(port)], root);
  assert.equal(result.status, 1);
  assert.deepEqual(result.servers, []);
  assert.match(result.err, new RegExp(`Port ${port} is already being used`));
});

#!/usr/bin/env node
// Show the preview site on this computer.
//
// Usage: pnpm site:serve                  (port 4173)
//        pnpm site:serve --port 5000
//
// Serves the files in site/ at http://localhost:<port>/. Make the site first
// with `pnpm site`. Stop the server with Ctrl + C.
//
// Only this computer can reach it, and it never gives out a file from outside
// site/.
//
// Exit codes: 1 = the site has not been made, the port is not a usable number,
// or the port is already taken. Otherwise it runs until it is stopped.

import { createReadStream, existsSync, realpathSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, sep } from "node:path";
import { pathToFileURL } from "node:url";

import { SITE_FOLDER } from "./build-site.mjs";
import { REPO_ROOT } from "./new-game.mjs";

export const DEFAULT_PORT = 4173;

/** What kind of file each ending is, so the browser knows what to do with it. */
const CONTENT_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ogg": "audio/ogg",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

export function contentTypeFor(file) {
  return CONTENT_TYPES[extname(file).toLowerCase()] ?? "application/octet-stream";
}

/**
 * The port to use: 4173, or the number after `--port`. Returns null when the
 * arguments are not understood or the number cannot be a port.
 */
export function parsePort(argv) {
  let port = DEFAULT_PORT;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    let value;
    if (arg === "--") continue;
    else if (arg === "--port") value = argv[(i += 1)];
    else if (arg.startsWith("--port=")) value = arg.slice("--port=".length);
    else return null;

    if (!/^[0-9]{1,5}$/.test(value ?? "")) return null;
    port = Number(value);
    if (port < 1 || port > 65535) return null;
  }
  return port;
}

/**
 * Works out what a request gets. Returns one of:
 *   { status: 200, file }      the file to send
 *   { status: 301, location }  a folder asked for without its last slash
 *   { status: 400 }            an address that cannot be read
 *   { status: 404 }            no such file, a path that leaves site/, or a
 *                              path the computer cannot look up
 */
export function resolveRequest(siteDir, requestUrl) {
  const rawPath = requestUrl.split(/[?#]/, 1)[0];
  let path;
  try {
    path = decodeURIComponent(rawPath);
  } catch {
    return { status: 400 };
  }
  if (!path.startsWith("/") || path.includes("\0")) return { status: 400 };

  // Both kinds of slash split the path, so "..\" is caught on every machine.
  const parts = path.split(/[\\/]/).filter((part) => part !== "" && part !== ".");
  if (parts.includes("..")) return { status: 404 };

  let file = join(siteDir, ...parts);
  try {
    let stats = statSync(file, { throwIfNoEntry: false });
    if (stats?.isDirectory()) {
      if (!path.endsWith("/")) {
        // Without the last slash, the page's own links (./assets/...) would
        // point at the wrong folder. What follows a "?" goes along unchanged.
        const query = /^[^?#]*(\?[^#]*)/.exec(requestUrl)?.[1] ?? "";
        return { status: 301, location: `/${parts.map(encodeURIComponent).join("/")}/${query}` };
      }
      file = join(file, "index.html");
      stats = statSync(file, { throwIfNoEntry: false });
    }
    if (!stats?.isFile()) return { status: 404 };

    // A link inside site/ must not lead to a file outside it.
    const realSite = realpathSync(siteDir);
    if (!realpathSync(file).startsWith(realSite + sep)) return { status: 404 };

    return { status: 200, file, size: stats.size };
  } catch {
    // The computer could not look the path up at all (a name too long for it,
    // for one). That must not stop the server.
    return { status: 404 };
  }
}

function sendText(response, status, text, headers = {}) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8", ...headers });
  response.end(`${text}\n`);
}

/** A web server that gives out the files in `siteDir` and nothing else. Not yet listening. */
export function createSiteServer(siteDir) {
  return createServer((request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return sendText(response, 405, "This server only shows files.", { Allow: "GET, HEAD" });
    }

    const result = resolveRequest(siteDir, request.url ?? "/");
    if (result.status === 301) return sendText(response, 301, "Moved.", { Location: result.location });
    if (result.status === 400) return sendText(response, 400, "That address cannot be read.");
    if (result.status === 404) return sendText(response, 404, "There is no file here.");

    response.writeHead(200, {
      "Content-Type": contentTypeFor(result.file),
      "Content-Length": result.size,
      // Always send the newest file, so a rebuilt site shows up on reload.
      "Cache-Control": "no-store",
    });
    if (request.method === "HEAD") return response.end();
    createReadStream(result.file)
      .on("error", () => response.destroy())
      .pipe(response);
  });
}

function listen(server, port, host) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      server.off("error", reject);
      resolve(server);
    });
  });
}

/**
 * Starts serving `siteDir` on this computer only. "localhost" can mean either
 * of two addresses (127.0.0.1 or ::1), so it listens on both where the machine
 * has both. Returns the running servers.
 */
export async function serveOnLocalhost(siteDir, port) {
  const servers = [await listen(createSiteServer(siteDir), port, "127.0.0.1")];
  try {
    servers.push(await listen(createSiteServer(siteDir), port, "::1"));
  } catch (error) {
    if (error.code === "EADDRINUSE") {
      for (const server of servers) server.close();
      throw error;
    }
    // This machine has no ::1 address. 127.0.0.1 is enough.
  }
  return servers;
}

/** Starts the server. Returns { status, servers }: no servers means it did not start. */
export async function main(argv, { root = REPO_ROOT, print = console.log, printError = console.error } = {}) {
  const port = parsePort(argv);
  if (port === null) {
    printError("That is not a port this can use. A port is a number from 1 to 65535.");
    printError("Run it like this: pnpm site:serve --port 5000");
    return { status: 1, servers: [] };
  }

  const siteDir = join(root, SITE_FOLDER);
  if (!existsSync(join(siteDir, "index.html"))) {
    printError(`There is no site yet (${SITE_FOLDER}/index.html is missing).`);
    printError("Make it first: pnpm site");
    return { status: 1, servers: [] };
  }

  let servers;
  try {
    servers = await serveOnLocalhost(siteDir, port);
  } catch (error) {
    if (error.code === "EADDRINUSE") {
      printError(`Port ${port} is already being used by another program.`);
      printError(`Try another port: pnpm site:serve --port ${port === 65535 ? port - 1 : port + 1}`);
    } else {
      printError(`The server could not start: ${error.message}`);
    }
    return { status: 1, servers: [] };
  }

  print(`The site is at http://localhost:${port}/`);
  print("Stop it with Ctrl + C.");
  return { status: 0, servers };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { status, servers } = await main(process.argv.slice(2));
  if (servers.length === 0) process.exit(status);
}

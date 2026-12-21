#!/usr/bin/env node
// Who changed games/?
//
// games/ belongs to the learner. This check reads every commit in a range and
// fails when a commit made by an AI agent changes a file in that folder.
//
// Usage: node scripts/check-ownership.mjs <base> <head>
//
// Exit codes: 0 = nothing to flag, 1 = an agent commit changed games/,
// 2 = wrong arguments, or a ref that git cannot find.
//
// A merge commit is checked for its own changes only: the paths where its
// result differs from every parent. A pull request merged by an agent account
// brings her commits in without writing her code, so that merge passes. A
// merge the agent edits on the way in does not.
//
// The committer is ignored: an agent that only carries her commit along did
// not write it. Only the author and the co-author lines count.

import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const USAGE = "Usage: node scripts/check-ownership.mjs <base> <head>";

// The account every agent session in this lab commits as.
const AGENT_AUTHOR = "formwork-bot";

// Words that mark an AI tool in a "Co-authored-by:" line. The agent account's
// name counts there as well.
const AI_CO_AUTHOR_WORDS = ["anthropic", "claude", "copilot", "openai", "codex", "gemini"];

// The learner's folder, and the two things in it an agent commit may change.
const PROTECTED_FOLDER = "games/";
const ALLOWED_FILE = "games/README.md";
const ALLOWED_FOLDER = "games/hello-world/"; // the one-time move to examples/

const FIELD = "\x1f";

function git(args) {
  const result = spawnSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (result.error) throw result.error;
  return result;
}

function gitOutput(args) {
  const result = git(args);
  if (result.status !== 0) {
    throw new Error(`git ${args[0]} failed: ${result.stderr.trim()}`);
  }
  return result.stdout;
}

function refExists(ref) {
  return git(["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]).status === 0;
}

/** True when the author is the agent account, or a co-author line names it or an AI tool. */
export function isAgentCommit({ authorName, authorEmail, message }) {
  const author = `${authorName} ${authorEmail}`.toLowerCase();
  if (author.includes(AGENT_AUTHOR)) return true;
  return message.split(/\r?\n/).some((line) => {
    const lower = line.trim().toLowerCase();
    return (
      lower.startsWith("co-authored-by:") &&
      [AGENT_AUTHOR, ...AI_CO_AUTHOR_WORDS].some((word) => lower.includes(word))
    );
  });
}

/** True when the path is in the learner's folder and is not one of the two exceptions. */
export function isProtectedPath(path) {
  if (!path.startsWith(PROTECTED_FOLDER)) return false;
  if (path === ALLOWED_FILE) return false;
  if (path.startsWith(ALLOWED_FOLDER)) return false;
  return true;
}

/** The commits in base..head, each with its author, message and changed paths. */
function listCommits(base, head) {
  const hashes = gitOutput(["log", "--format=%H", `${base}..${head}`])
    .split(/\r?\n/)
    .filter((line) => line !== "");

  return hashes.map((fullHash) => {
    const details = gitOutput(["show", "--no-patch", "--format=%h%x1f%an%x1f%ae%x1f%B", fullHash]);
    const [hash, authorName, authorEmail, ...rest] = details.split(FIELD);
    // --no-renames lists a moved file under both its old and its new path,
    // so moving a file out of games/ counts as changing games/.
    // -c makes a merge commit list the paths where it differs from every
    // parent. Without it, a merge lists no paths at all.
    const paths = gitOutput(
      ["diff-tree", "--root", "--no-commit-id", "--name-only", "-r", "-c", "--no-renames", "-z", fullHash],
    )
      .split("\0")
      .filter((path) => path !== "");
    return { hash, authorName, authorEmail, message: rest.join(FIELD), paths };
  });
}

/** The agent commits that changed a protected path, each with only those paths. */
function findFlagged(commits) {
  return commits
    .filter(isAgentCommit)
    .map((commit) => ({ ...commit, paths: commit.paths.filter(isProtectedPath) }))
    .filter((commit) => commit.paths.length > 0);
}

function main(argv) {
  const [base, head] = argv;
  if (argv.length !== 2 || !base || !head) {
    console.error(USAGE);
    return 2;
  }
  for (const ref of [base, head]) {
    if (!refExists(ref)) {
      console.error(`Cannot find the commit "${ref}".`);
      console.error(USAGE);
      return 2;
    }
  }

  const commits = listCommits(base, head);
  const flagged = findFlagged(commits);

  if (flagged.length === 0) {
    console.log(`Ownership check passed: no agent commit changed games/ (${commits.length} commit(s) checked).`);
    return 0;
  }

  console.error(`Ownership check failed: ${flagged.length} agent commit(s) changed games/.`);
  for (const commit of flagged) {
    console.error("");
    console.error(`  ${commit.hash}  ${commit.authorName}`);
    for (const path of commit.paths) console.error(`    ${path}`);
  }
  console.error("");
  console.error(
    "games/ is the learner's folder: she writes every line there herself, so an AI agent must not change it.",
  );
  return 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main(process.argv.slice(2)));
}

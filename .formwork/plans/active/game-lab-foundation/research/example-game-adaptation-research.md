# Research Supplement: Turning Sleigh Ride into the lab's example game

**Status:** Stable-enough-to-hand-off
**Parent dossier:** `.formwork/plans/active/game-lab-foundation/dossier.md`
**Related Investigation:** Standalone research
**Companion:** `example-game-design.md` (the design brief for the people who build it)
**Author:** Claude (for Tim)
**Date:** 2026-12-22

## Scope of This Research

The Initiative planned to bring "the Santa game" into `examples/` as the module 0 reading material. This supplement records what that game is, why it is not brought in as it stands, what replaces it, and what the change means for Milestones LAB.2 and LAB.3. It is for whoever plans those Milestones.

## What the original is

Sleigh Ride is a Christmas arcade game Tim wrote earlier. The player flies a sleigh with the mouse, fires strings of lights and drops ornament bombs to decorate panels, and fights a boss who throws ornaments back. It was built as a layer over an existing web page: the panels it decorates are that page's own boxes, and it scrolls the browser window as the level.

- About 3,800 lines of TypeScript and React, plus stylesheets. Roughly 2,600 lines are game rules in plain TypeScript.
- 14 sound effects, the sleigh and nine kinds of ornament as drawings, and several photos.
- A written handover came with it: the rules with their exact numbers, and porting notes that were checked against Phaser 4.3.0 (the version this lab pins), some of them tested in a browser.

**Where it is.** The source, the handover documents, the assets and a playable build are in a folder outside this repository, beside it on Tim's PC: `../sleigh-ride-phaser-handover/`. That folder is reference material. It is not part of this repo and is never added to it.

## Decisions (Tim, 2026-12-22)

| Decision | Detail |
|---|---|
| It is not ported | The lab gets a new, small Phaser 4 game in the spirit of Sleigh Ride. The ideas, the feel and the tuning numbers carry over. No source file is copied |
| It is called Deck the Roofs | In `examples/deck-the-roofs/`. "Sleigh Ride" names only the original, because the new game has no sleigh to fly. The sleigh drawing stays as scenery, parked where the level starts |
| It becomes a run-and-jump game | A character runs and jumps and throws lights. The flying sleigh and mouse control are dropped |
| One player | No second player for now |
| The antagonist is a grump | A grump who hates decorations undoes them and attacks the player. He is the lab's own character with his own name and look, not a character from a book or a film |
| It is built in slices | A small first slice in LAB.2 and the rest in LAB.3 (see "What this changes in the plan") |
| The sounds and drawings may be published | Tim confirms the 14 sounds and the sleigh and ornament drawings are his to publish. The sounds were made with an AI tool, so no third-party licence applies |
| The photos stay out | They show real people. `AGENTS.md` already says no photos |

## Why not a straight port

- **Too big to read first.** Module 0 is "read code before you write it": the learner predicts what a change will do, then makes it. That needs a game she can read in one sitting. 3,800 lines with homing throws and four decoration tiers is not that.
- **It is tied to the page it sat on.** The code finds its targets by asking the browser where the page's boxes are, and it calls the host site's own functions. None of that belongs in a standalone game, or in this repo.
- **It teaches the wrong first lessons.** Module 2 is a character that moves with the arrow keys and module 3 is jumping and collecting. A mouse-flown sleigh that needs no physics shows her neither.

## What stays outside the repo

- Every file of the original source, and the playable build made from it.
- The handover's own documents. This supplement and the design brief restate what the lab needs from them.
- All photos.
- Names, ids and paths that belong to the page the original sat on (its selectors, image paths and storage keys).

An implementer may read the outside folder for a number or to see how something behaved. What goes into the repo is newly written.

## What carries over, what changes, what goes

| From the original | In the example game |
|---|---|
| Decorating a target: each hit adds ornaments and fills a meter; a full meter stamps it DECORATED | Kept. It is the heart of the game |
| Meter milestones at 0.25, 0.5 and 0.75, each with its own sound | Kept |
| Lights: a fast stream of small shots | Kept, thrown in the direction the character faces |
| Ornament bombs: slow to reload, fall in an arc, hit everything nearby, worth five light hits | Kept, in the second slice |
| Three lives, and two seconds of blinking safety after a hit | Kept, in the second slice |
| The boss gets angrier in stages as his target fills, and throws ornaments back | Kept as the grump, in the second slice. Of his three throws, the aimed one and the lobbed one stay. The curving one goes |
| Ornaments fall off a target when the player is hit | Grown into the grump's main habit: he walks up to a house and pulls its decorations off |
| Scoring: 10 a hit, 500 a finished target, bonuses for the boss and for lives left | Kept |
| The colours, the 14 sounds, the ornament and sleigh drawings | Kept |
| White page panels as targets | Replaced by houses and trees in a snowy village |
| The boss shown as photos | Replaced by a drawn character |
| Flying with the mouse, and scrolling the window at its edges | Dropped. The character walks and the camera follows |
| Shots pass through whatever the sleigh is flying over | Dropped. It existed to stop a flying player hovering over a target |
| Inside the boss's panel, shots aim at his photo | Dropped with the panels |
| The shared leaderboard | Dropped. A best score saved in the browser is enough |
| Ctrl as the bomb key | Dropped (see the notes below) |

The original's rule that only the boss's panel mattered also goes. Because the grump undoes decorations, every house matters.

## Phaser notes that still apply

These come from the handover, which checked them against Phaser 4.3.0. Each is worth a line in the Phase that meets it. Before writing Phaser code, read the Phaser skills, starting from `phaser4-core` (`AGENTS.md`, Phaser).

- **Glowing sparks vanish over pale things.** Additive blending adds to what is behind, and anything added to white stays white. Use normal blending over snow and pale walls, and additive only over dark ones. *Tested in the handover.*
- **Phaser does not limit a repeated sound.** Lights fire about 11 times a second, so the throw sound needs a shortest gap between plays and a cap on how many play at once. The original's table gives both for every sound (design brief, Sounds). *Tested in the handover.*
- **Tint cannot recolour the ornaments.** Tint colours a whole image and most ornaments use two colours, so there is one drawing per colour pair. Tint suits plain white shapes such as bulbs and confetti.
- **Avoid Ctrl and Shift as game keys.** Phaser does not block browser shortcuts while Ctrl is held, and tapping Shift repeatedly turns on Sticky Keys on Windows. *Tested in the handover.*
- **Losing focus does not pause the game.** Phaser stops when the tab is hidden, not when another window is clicked. A paused scene takes no input, so the pause screen is its own scene and does the resuming. This matters from the second slice, which has lives. *Tested in the handover.*
- **Keep times in seconds and cap the step.** The original never simulates more than 0.05 s in one frame. Arcade Physics steps at a fixed rate by default (Phaser's `physics-arcade` skill, which ships in the `phaser` package under `skills/`), so this applies to the game's own timers, such as how fast the grump undoes a house.
- **SVG files load as flat pictures.** `this.load.svg` turns each into a texture at a size you choose, so its parts cannot move separately. All the exported drawings load. *Tested in the handover.*
- **Drawing many ornaments is cheap.** Nine targets with 90 ornaments each took under 2 ms a frame on a laptop with a dedicated graphics card. Keep it simple until a slowdown is seen. *Tested in the handover.*

Three of the handover's notes no longer apply, because the mouse, the edge scrolling and the photos are gone: stale mouse positions when the camera scrolls, scrolling adding to the sleigh's speed, and shrinking large photos.

One piece of its advice is reversed. It recommended no physics engine, because of the two per-shot rules that are now dropped. A run-and-jump game uses Arcade Physics, which is also what module 3 teaches.

## What this changes in the plan

**LAB.2.** The deliverable "the Santa game brought into `examples/`" becomes "the first slice of a new example game". It is a build, not a copy, so LAB.2 is likely 4–5 Phases where the Initiative estimated 3–4.

> **Superseded by plan:** LAB.2 has three Phases — [milestone-2.md](../milestone-2.md)
> § Milestone Constraints › Supersedes research, item 5.

- The module 0 cards are written against the first slice. The module table says she changes "speed, gifts, score"; in this game that is speed, ornaments and score, plus the grump's two numbers.
- LAB.2 also has to prove `pnpm art` with "an example game that loads and animates placeholder frames for one character and one walk cycle". The first slice's hero can be that character, which makes one game out of two deliverables. The Milestone planner decides.
- The first slice brings in the first sounds and drawings from outside. LAB.3 was to state "a rule for sounds and other third-party assets". LAB.2 needs one line of it early: where each asset came from and that Tim cleared it (the design brief has the list).

**LAB.3.** Its "worked examples for game rules in plain TypeScript with tests, and for typed JSON data" become the game's second slice: the rules for lives, winning and losing move into plain TypeScript with tests, and the level moves into a JSON file. That gives the module 3, 4 and 5 cards one game to point at.

**Still to ask when LAB.2 is planned:** the animation tool and how frames get from the learner's tablet to her laptop. Both are still open in the Initiative's Grounding.

## Approximate / Uncertain Areas

- **The original was read, not played.** The numbers come from its documents and its constants file.
- **The new parts are untested.** The run-and-jump numbers and everything the grump does are first guesses, to be tuned by playing.
- **How big each slice is.** "A few hundred lines" for the first slice is a target, not a measurement.
- **One game that grows.** The second slice changes the same game the module 0 cards point at. If a card stops matching the code, the card is fixed then. Keeping the numbers file and the scene names steady makes that rare.

## Open Questions

- **The grump's name and look.** The learner may want to design him. Nothing waits on it: a placeholder works until then.
- **What gets decorated.** Houses and trees are the starting guess. The learner may have better ideas.

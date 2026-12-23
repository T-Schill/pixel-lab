# Design brief: Deck the Roofs, the lab's example game

**Status:** Draft for planning. Tim agreed the direction on 2026-12-22; the details are proposals.
**Parent dossier:** `.formwork/plans/active/game-lab-foundation/dossier.md`
**Companion:** `example-game-adaptation-research.md` (where this came from, and what stays out of the repo)
**Author:** Claude (for Tim)
**Date:** 2026-12-22

This brief is for whoever plans and builds the game. It says what the game is, what each slice holds, and which numbers to start from. A Milestone plan may change any of it.

## The game in one paragraph

An elf runs and jumps along the rooftops of a snowy village and throws strings of lights at the houses and trees. Every hit hangs an ornament and fills that house's meter. A full meter stamps the house DECORATED. A grump who hates decorations walks from house to house pulling them off again, and later throws ornaments at the elf. Decorate his own house and he gives up.

Title: **Deck the Roofs** (Tim, 2026-12-22), in `examples/deck-the-roofs/`. One player, keyboard only. Santa's sleigh is parked where the level starts, as scenery.

## What it is for

- **Module 0 reading.** The learner reads the first slice, predicts what a change will do, then makes it. So the code is small files with plain names, and every number she might change sits in one file with a comment.
- **Worked examples for modules 2 to 5.** A character that moves, jumping and collecting, rules with tests, a level kept as data.
- **The art tool's proof.** The hero's walk cycle can be the "one character, one walk cycle" that proves `pnpm art`.

It is the parent's game, in `examples/`. The learner does not build it. Her own game is hers to design.

## The two slices

| | Slice 1 (LAB.2) | Slice 2 (LAB.3) |
|---|---|---|
| World | One short level, about three screens wide. Ground, a few rooftops, three houses | A longer level read from a JSON file, with trees and the grump's own house at the end |
| Hero | Runs, jumps, throws lights | Also throws ornament bombs |
| Decorating | Meter, ornaments, the three milestone sounds, the DECORATED stamp | Light strings and snow on a finished house, particles, a screen shake |
| The grump | Walks between houses and undoes them. A light hit sends him off for a few seconds | Also throws ornaments at the elf. He gets angrier in stages as his own house fills |
| Stakes | None. No lives, nothing to lose | Three lives, winning and losing |
| Screens | The game and a score bar | Title, help, pause and end screens |
| Rules in code | In the scene and the object files | Moved into plain TypeScript under `src/rules/`, with tests |
| Serves | Module 0 reading, the module 2 example, the `pnpm art` proof | The module 3, 4 and 5 examples |

Slice 1 ends when all three houses are decorated at once: a banner says so, and R starts again.

The size target for slice 1 is a few hundred lines. If a feature would push it well past that, it belongs in slice 2.

## Slice 1 in detail

**Controls.** Left and right arrows run. Up arrow jumps. Space throws lights and can be held. R restarts. No mouse, and no Ctrl or Shift.

**The world.** A level about 2,400 wide in an 800 × 600 window, the size `examples/hello-world` uses. The ground and the rooftops are static physics bodies. The camera follows the elf and stops at the ends of the level. Start with plain rectangles for the houses and add scenery once everything works.

**The elf.** An Arcade Physics sprite under gravity. It jumps only when standing on something. It faces the way it last moved, and lights leave from its hand in that direction.

**Lights.** Small shots in six colours, flying straight with no gravity. A shot that touches a house disappears, adds to the meter, and hangs an ornament where it hit. A shot that leaves the screen is removed.

**Houses.** Each house has a meter from 0 to 1 and its own number of hits to fill it. The meter shows as a small bar above the house. Ornaments are images placed on the house where it was hit, with a small pop-in. The oldest ones are removed once a house holds too many.

**The grump.** He walks along the ground to a house that has decorations, stands in front of it, and pulls them off: the meter falls steadily and an ornament drops away every so often. When he has stripped it, or when it is bare, he picks another. A light hit makes him yelp and run off-screen. He comes back after a few seconds. He does not hurt the elf in this slice.

**Score.** Shown in a bar across the top, drawn by a second scene so it does not scroll. The best score is saved in the browser.

**Numbers she can change in module 0.** The elf's run speed and jump height, how fast lights fly, the points for a hit, the hits each house needs, how fast the grump walks, how fast he undoes a house, and how long he stays away.

## Slice 2, in brief

- **Bombs.** A second weapon on a one-second reload. It arcs under gravity, decorates every target near where it lands, and counts for five light hits.
- **The grump fights back.** Once his own house is partly decorated he throws red ornaments: some straight at the elf, some lobbed in an arc to where the elf was. Two light hits pop one. He throws faster as his house fills, and changes pose in four stages from calm to enraged.
- **Lives.** A hit costs one of three lives and gives two seconds of blinking safety. The nearest house also loses some decorations.
- **Winning and losing.** Fully decorate the grump's house to win. He ends in an elf hat. Lose all three lives and the round is over.
- **Rules with tests.** Meter, scoring, lives and the grump's stages become plain functions under `src/rules/`, tested with Vitest, as `examples/hello-world/src/rules/score.ts` already shows in small.
- **The level as data.** House positions, sizes and hits come from a typed JSON file.
- **Game feel.** Particles when a light lands and when a bomb bursts, a shake when the elf is hit, floating score numbers.

## Starting numbers

**From the original, where they were tuned by play-testing:**

| Thing | Value |
|---|---|
| Lights: time between shots | 0.09 s |
| Lights: speed | 1100 px/s |
| Points for a light hit | 10 |
| Points for a finished house | 500 |
| Meter milestones | 0.25, 0.5, 0.75 |
| Ornaments added by one light hit | 1, sometimes 2 (30% of the time) |
| Most ornaments on one target | 90 |
| Ornament sizes | 14–22 px at first, up to 28–56 px for a nearly finished target |
| Bomb: reload, gravity, reach | 1 s, 1500 px/s², every target within 90 px |
| Bomb: worth | 5 light hits, 50 points a target |
| Lives, and safe time after a hit | 3 lives, 2 s |
| Decorations lost when the player is hit | 0.08 of the meter and up to 6 ornaments |
| Grump's stages (how full his house is) | 0.15, 0.4, 0.65, then beaten at 1.0 |
| Grump's throws: time between | 1.6 s, falling to 0.7 s as his house fills |
| Grump's ornament: speed, size, hits to pop | 420 px/s, radius 12, 2 light hits |
| Lobbed throw: rise and gravity | 260 px above the higher of the two, 1100 px/s² |
| Points: each grump stage, popping a throw, beating him, each life left | 250, 25, 5000, 1000 |
| Hits to finish a target | The original scaled these by size, from 16 to 70. Start slice 1's three houses at 16, 24 and 32 |

**New, and only first guesses. Tune them by playing:**

| Thing | Value |
|---|---|
| Gravity | 1100 px/s² |
| Elf: run speed | 240 px/s |
| Elf: jump speed | 520 px/s upward |
| Grump: walk speed | 60 px/s |
| Grump: undo rate | 0.05 of the meter a second, one ornament off every 0.5 s |
| Grump: time away after a light hit | 4 s |

**Colours.** Lights: `#ff3b3b`, `#ffd447`, `#3bd16f`, `#3ba7ff`, `#ff7be5`, `#ff9f1c`. Gold `#ffd447`, button red `#c8102e`, dark green `#0f4d2e`. The grump's ornaments are `#d7192f`.

## Sounds

All 14 are short mp3 files, 140 KB together. Everything is multiplied by a master volume of 0.7. Unless noted, up to 3 copies of a sound may play at once.

| File | Plays when | Volume | Limits | Slice |
|---|---|---|---|---|
| `christmas_cannon` | Throwing lights | 0.3 | At most every 0.15 s and 4 at once; pitch varies ±8% | 1 |
| `decorate_stage_1`, `_2`, `_3` | A house reaches 0.25, 0.5, 0.75 | 0.55, 0.6, 0.65 | At most every 0.12 s | 1 |
| `fully_decorated` | A house is finished | 0.8 | At most every 0.2 s | 1 |
| `boss_damage_light` | The grump is hit and runs off | 0.9 | One at a time | 1 |
| `ornament_bomb_drop` | Throwing a bomb | 0.3 | Pitch ±5% | 2 |
| `ornament_bomb_explode` | A bomb bursts | 0.45 | At most every 0.05 s; pitch ±6% | 2 |
| `boss_damage_heavy`, `boss_enraged` | The grump reaches his angrier stages | 0.9, 1 | One at a time | 2 |
| `boss_berserk` | His house reaches 0.9 | 1 | Once a round | 2 |
| `boss_defeated` | He is beaten | 1 | | 2 |
| `victory` | 1.2 s after `boss_defeated` | 0.9 | | 2 |
| `player_hit` | The elf is hit | 1 | Up to 2 at once | 2 |

In the original, `boss_damage_light` marked the boss's first stage. Using it for the grump's yelp in slice 1 is a proposal.

## Assets

| Asset | Where it comes from | Status |
|---|---|---|
| 14 sound effects (mp3) | Made by Tim with an AI tool for the original game | Cleared by Tim, 2026-12-22. No third-party licence applies |
| Ornaments: 9 kinds × 9 colour pairs (81 SVG files, about 290 KB) | Tim's drawings from the original game | Cleared by Tim, 2026-12-22 |
| Sleigh (SVG) | Tim's drawing from the original game | Cleared by Tim, 2026-12-22. Scenery only: parked where the level starts (kept by Tim, 2026-12-22) |
| The elf | To be made. Placeholder frames for one walk cycle | Not started. The natural proof for `pnpm art` |
| The grump | To be made. A placeholder shape until he is designed | Not started. His name and look are open |
| Houses, trees, ground | To be made. Plain shapes first | Not started |
| Photos from the original | | Not used. They stay out of the repo |

The ornament kinds are bauble, bell, bow, candy cane, holly, present, snowflake, sparkle and star. Each file has its drop shadow built in, with padding for it: to show an ornament at size `n`, draw the file at `n × 1.3`.

### Bringing the assets in

The sounds and drawings are copied into the repo by the Phase that builds each slice. They are copied, not moved: the originals stay in the folder outside the repo (companion document, "Where it is").

| From the outside folder | To, under `examples/deck-the-roofs/public/assets/` |
|---|---|
| `assets/sounds/<name>.mp3` | `sounds/<name>.mp3` |
| `assets/art-from-code/ornaments/<kind>-<n>.svg` | `ornaments/<kind>-<n>.svg` |
| `assets/art-from-code/sleigh.svg` | `sleigh.svg` |
| `assets/images/` (the photos) | Never copied |

- **Keep the file names.** The sound table above and the ornament numbering depend on them.
- **Copy only what the slice uses.** Slice 1 takes six sounds (`christmas_cannon`, `decorate_stage_1` to `_3`, `fully_decorated`, `boss_damage_light`), the sleigh, and the ornaments it shows. Slice 2 takes the other eight sounds and any further ornaments. Everything together is about 430 KB.
- **Commit them.** CI and the preview site cannot see the outside folder, so the game only builds there if the files are in the repo.
- **Do it on Tim's PC.** That is where the outside folder is. A session running anywhere else cannot reach it, so the copy is its own early task in the Phase.
- **Clean the sleigh file.** `sleigh.svg` carries seven `class` attributes left over from the original's stylesheet. They do nothing once the file is loaded as a picture, so remove them when copying. The 81 ornament files have none.
- **Say where they came from.** Add a short `ASSETS.md` beside the game's `package.json`: one line for each group of files, saying where it came from and that Tim cleared it on 2026-12-22. New art made for the game is added to the same file.
- **Look before committing.** No photo, no file from the original's source, and nothing that names the page the original sat on.

## How the code is laid out

A proposal, following `examples/hello-world`:

```
examples/deck-the-roofs/
  public/assets/            sounds, ornaments, the elf's atlas
  src/
    main.ts                 starts the game: size, physics, scenes
    tuning.ts               every number she might change, each with a comment
    scenes/PlayScene.ts     builds the level and runs the round
    scenes/HudScene.ts      the score bar
    objects/Elf.ts          running, jumping, throwing
    objects/House.ts        the meter and its ornaments
    objects/Grump.ts        walking, undoing, running off
    sfx.ts                  plays a sound within its limits
    rules/                  slice 2: plain TypeScript with tests
```

- Comments are written for a reader under 13, as in `examples/hello-world/src/main.ts`.
- One idea per file, and no file much past 100 lines in slice 1.
- Names say what a thing is in the game (`grumpWalkSpeed`, not `ENEMY_VX`).
- It is a workspace package like `hello-world`, so `pnpm dev deck-the-roofs` runs it and the preview site picks it up.

## Rules for whoever builds it

- Write new code. Nothing is copied from the original's source (companion document, "What stays outside the repo").
- Read the Phaser skills first, starting from `phaser4-core`. This is Phaser 4.
- No photos, and no character from a book or a film.
- Record where each asset came from when it is added.

## Not in either slice

Two players, touch controls, a shared leaderboard, music, more than one level, and anything flown with the mouse.

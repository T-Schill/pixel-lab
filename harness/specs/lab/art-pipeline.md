# Turning drawings into pictures a game can animate

**Area:** lab\
**ID prefix:** ART\
**Governs:** `scripts/art.mjs`, and what it writes in a game's `public/assets/atlas/`\
**Governing ADRs:** harness/decisions/0002-pnpm-monorepo-grown-on-demand.md\
**Last verified:** 2026-12-23 @ 9b5a38b

## Purpose

How drawn frames get into a game: `pnpm art <game>` reads the numbered PNG frames in the game's `art/` folder and writes one picture and one data file for each character, which Phaser loads as an atlas. The learner's side of it, how to draw and export the frames, is in [the drawing guide](../../guides/art-conventions.md).

## Behavior

- **ART-001** WHEN a person runs `pnpm art <game>` for an existing game, the lab SHALL write `public/assets/atlas/<character>.png` and `public/assets/atlas/<character>.json` in that game for every character folder in the game's `art/` folder.
- **ART-002** WHEN the lab builds an atlas, it SHALL name each frame `<animation>_<number>`, with a three-digit number that starts at `000` in each animation.
- **ART-003** WHEN an animation's files have different names, the lab SHALL put them in order by the last number in each file name.
- **ART-004** WHEN a character is not pixel art, the lab SHALL crop all of that character's frames to one shared box, scale them by one shared amount to fit the frame size without enlarging them, and stand them on the bottom edge of the frame, centred.
- **ART-005** WHEN a character is marked as pixel art, the lab SHALL keep hard pixel edges and scale only by a whole number.
- **ART-006** IF a character's settings or frames cannot be used, THEN the lab SHALL name the file or folder and the problem in plain words, write nothing for any character, and exit with a failure code.
- **ART-007** IF `pnpm art` is run with no name or an unknown name, THEN the lab SHALL list the games and write nothing.
- **ART-008** WHEN `pnpm art` runs twice on the same frames and settings, the lab SHALL write identical files.

## Invariants

- **ART-INV-1** The lab SHALL NOT change, move or delete anything in a game's `art/` folder.

## Key entities

- **Character** — a folder directly inside a game's `art/` folder. It holds `character.json` (the frame size, and whether it is pixel art) and one folder for each animation. Its folder name is its name in the game.
- **Atlas** — the `.png` and `.json` pair the lab makes for one character. It is always made from the drawings and never edited by hand.

## Verified-by table

| ID | Sensor | Notes |
|----|--------|-------|
| ART-001 | `scripts/art.test.mjs` | "every character gets an atlas, and frames go by the last number in each name". |
| ART-002 | `scripts/art.test.mjs` | The same test reads the frame names of two animations. |
| ART-003 | `scripts/art.test.mjs` | The same test, with frame 2 before frame 10. |
| ART-004 | `scripts/art.test.mjs` | "painterly frames share one crop, so the figure keeps its place, with feet on the bottom edge" and "painterly frames are all shrunk by the same amount to fit the frame". |
| ART-005 | `scripts/art.test.mjs` | "pixel art is shrunk by a whole number and keeps its exact colours and place" and "a pixel art canvas that is not a whole number of times the frame is refused". |
| ART-006 | `scripts/art.test.mjs` | "one bad character stops them all, and the atlases from before stay as they were", and the tests with "refused" in their names. |
| ART-007 | `scripts/art.test.mjs` | "with no name it lists the games, and an unknown name lists them and fails". |
| ART-008 | `scripts/art.test.mjs` | "a second run writes the same bytes, and art/ is never changed". |
| ART-INV-1 | `scripts/art.test.mjs` | The same test compares every file in `art/` before and after. |

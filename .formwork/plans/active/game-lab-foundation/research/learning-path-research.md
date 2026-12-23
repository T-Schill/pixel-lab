# Research Supplement: The learning path — skills, modules, and where Tim guides

**Status:** Stable-enough-to-hand-off
**Parent dossier:** `.formwork/plans/active/game-lab-foundation/dossier.md`
**Related Investigation:** `ai-tutor-setup-investigation.md` (AI is Tim's assistant; her loop is AI-free)
**Author:** Claude (for Tim)
**Date:** 2026-12-18

## Scope of This Research
The teaching approach, the skills map and module sequence for a child under 13 moving from Scratch/CodeMonkey to TypeScript + Phaser, plus where the parent should lead, pair, or step back. It's provisional. Pacing will be set by her, not by this document.

## Validated Facts (worth not re-fetching)

**Teaching patterns with evidence behind them**
- **PRIMM: Predict → Run → Investigate → Modify → Make** (Sentance & Waite 2017; Sentance, Waite & Kallia 2019). In a study of about 500 students aged 11–14, PRIMM groups scored significantly higher than controls. Core principle: *read code before you write code*. Use starter programs and talk about them. *Confidence: High.*
- **Use → Modify → Create** (Lee et al. 2011). PRIMM builds on it. Ownership transfers gradually, so early failure isn't crushing. *High.*
- **Block-to-text transition** (Weintrop & Wilensky 2015–2017). Learners coming from blocks bring real concepts (loops, events, conditionals). Their friction is syntax, typing and the "blank page". Showing block and text equivalents side by side eases the move. *Medium-High.* For the learner: her Scratch and CodeMonkey background means she has the concepts. The new things are syntax, types, files and tooling.
- **GenAI and novices** (Prather et al. 2024): AI accelerates strong novices and harms struggling ones (illusion of competence). That supports keeping her loop AI-free early. *Medium (small n).*

**Supporting practices (widely used in CS education; not individually re-validated here)**
- **Driver and navigator pair programming:** She always drives (her hands on her keyboard). Tim navigates by asking, not telling.
- **Productive struggle with a time box:** Let her be stuck for about 10–15 minutes with a debugging checklist before Tim gives the first hint tier.
- **Tiered hints:** Hint 1 is a question ("What does the error say on line 12?"). Hint 2 points to where to look. Hint 3 is a near-solution in words, never code.
- **Playtesting with real players** (friends, family) as the reward loop. Shipping beats perfecting.

## Skills map: Scratch concept → TypeScript/Phaser

| Scratch / CodeMonkey | Lab equivalent | Module |
|---|---|---|
| Sprite, costume | `this.add.sprite()`, texture/frame, animation | 2, 6 |
| x/y, glide | Coordinates (y points down!), tweens | 2, 3 |
| "when flag clicked" | `create()` | 2 |
| "forever" | `update(time, delta)` loop | 2 |
| "when key pressed" | Keyboard input, cursors | 2 |
| "if touching" | Arcade physics overlap and collide | 3 |
| Variables | `let`/`const`, types (`number`, `string`, `boolean`) | 1, 4 |
| Lists | Arrays, then objects (`{ hp: 3 }`) | 4 |
| My Blocks | Functions with parameters and return values | 4 |
| Broadcast | Events (`this.events.emit`) | 4 |
| Clones | Groups, factories | 4, 5 |
| Stage backdrops | Scenes (Menu → Game → GameOver) | 4 |
| (none) | Files, imports, terminal, git, errors, tests | 1, 4, 9 |
| Watching a variable's monitor on the stage | `console.log`, breakpoints, the Scope and Watch panes in DevTools | 1, 8 |

## Module sequence

Each module = 2–5 sessions. Every module ends with something playable she can show someone.

> **Superseded by plan:** module 0 uses Deck the Roofs, not the Santa game, and she changes speed and jump, score, and the grump — [milestone-2.md](../milestone-2.md)
> § Milestone Constraints › Supersedes research, item 6.

| # | Module | What she builds | Engineering habit introduced |
|---|---|---|---|
| 0 | **Bridge (PRIMM on the Santa game)** | Predicts, then modifies, the Santa game Tim wrote: speed, gifts, score | Reading code before writing it |
| 1 | **Toolbelt** | Runs a game from the terminal, changes a value, commits it | VS Code, terminal (`cd`, `pnpm dev`), git commit with a message, *reading error messages* |
| 2 | **First scene** | A character she drew moves with the arrow keys | Coordinates, the update loop, input, small commits |
| 3 | **Game feel** | Jumping, collecting, bumping, sounds, a screen shake | Physics, tweens. Tuning numbers by playtesting |
| 4 | **Rules and state** | Score, lives, win/lose, a menu scene | Functions, objects, types. **Game rules in plain TS outside Phaser, with first Vitest tests ("robot playtesters")** |
| 5 | **Data-driven worlds** | Levels and enemy stats in JSON, maybe a Tiled map | Separating data from code. Modifiers and combat as data |
| 6 | **Her art, in motion** | Her animated characters in-game | The art pipeline (see the art supplement): naming, folders, atlases |
| 7 | **Ship it** | Game #1 live on itch.io, played by friends | Build, deploy, collecting feedback, a changelog |
| 8 | **Detective work (debugging and troubleshooting)** | Fixes a "bug zoo" Tim planted in a copy of game #1, then a real bug from playtesting | Debugging with evidence, not guesses: Chrome DevTools, breakpoints, stepping, physics debug views. See the module detail below |
| 9 | **Second game and refactoring** | Game #2 reuses pieces of #1 | Extracting shared code (`packages/kit`), branches, PR review with Tim |
| 10 | **Plan like an engineer** | Her own game, planned with quest cards | A mini-Formwork: pitch → quests with "done when" → playtest → retro |
| 11+ | **Stretch** (her choice) | Save games (localStorage), procedural levels, particles, leaderboard (backend, Tim-led) | Persistence, algorithms, APIs |

**Parallel tracks running throughout**
- **Art track:** character sheets, animation cycles (idle, walk, jump), tilesets, UI. She owns every pixel.
- **Design track:** a one-page "game pitch" per game (what, who for, the fun thing). After each playtest, "keep / change / cut".
- **Debugging seeds (before module 8):** reading the red error in the terminal and the browser console (module 1), one `console.log` to answer one question (module 2), and the Arcade physics debug boxes when "touching" doesn't work (module 3). Module 8 turns these into a method.

## Module 8 in detail: Detective work (debugging and troubleshooting)

**Why here:** after shipping game #1 (module 7) she has rules, data, physics and art, so she has bugs that one `console.log` can't explain. Putting it before module 9 means she can debug her own refactoring. If a stubborn bug shows up earlier, pull a single session forward. Motivation beats sequence.

**Validated facts (Chrome stable and the pixel-lab starter, 2026-12-19)**
- **Opening DevTools:** F12 or Ctrl+Shift+I. *Console* shows errors and logs; *Sources* is where breakpoints live. *High* (Chrome DevTools docs).
- **Finding her files:** Vite serves source maps in dev by default, so her original `.ts` files appear in *Sources* under the dev server (`localhost:8000` in the starter → `src/scenes/...`), not the bundled JS. **Ctrl+P** in Sources opens a file by name. Clicking the file:line link next to a console error jumps straight there. *High* (Vite docs; starter `vite.config.ts`).
- **Breakpoints:** click a line number. Right-click for a **conditional breakpoint** (`player.y > 500`) or a **logpoint** (logs without editing code). A `debugger;` line in her code also pauses, when DevTools is open. "Pause on uncaught exceptions" stops right where a crash happens. *High.*
- **Stepping:** Resume F8, Step over F10, Step into F11, Step out Shift+F11. The *Call Stack* pane answers "who called this?". *High.*
- **Looking inside:** the *Scope* pane shows local and `this` values while paused; *Watch* keeps expressions she cares about (`this.score`, `body.velocity.y`); hovering a variable shows its value; the Console evaluates in the paused scope. *High.*
- **The game loop trap:** `update()` runs about 60 times a second, so a plain breakpoint there pauses every frame. Teach conditional breakpoints and logpoints for anything in the loop. *High.*
- **Console beyond `log`:** `console.table` for arrays of enemies or level data, `console.warn` / `console.error` to stand out, `console.count` for "how often does this run?". *High.*
- **Phaser debug views:** `physics: { default: "arcade", arcade: { debug: true } }` draws every body's box and velocity line. That's the fastest way to see hitbox and "not touching" bugs. Still present in Phaser 4 (the Arcade `Debug` component ships in 4.2+). Exposing the game for the console in dev (`if (import.meta.env.DEV) (window as any).game = game`) lets her poke at scenes live. *Medium-High* (Phaser 4 source and the bundled arcade skill; check against 4.3 when the module is planned).
- **Optional stretch:** breakpoints in VS Code itself (a Chrome launch config), and debugging a failing Vitest test from the Vitest extension. Same ideas, different window. *Medium.*

**Sessions (provisional)**
1. **Where's my code?** DevTools tour: Console errors, click through to the `.ts` line, Ctrl+P, the Elements tab only to show the `<canvas>`. Tim leads with a demo, then she repeats it.
2. **Freeze time.** A breakpoint in `create()`, then a conditional one in `update()`. Step, read Scope, add a Watch. Prediction first (PRIMM): "What will `this.score` be when it stops?"
3. **See the invisible.** Physics debug boxes, logpoints, `console.table` on level JSON. Fix a planted hitbox bug.
4. **The detective method.** Reproduce → guess one cause → test the guess with evidence → fix → write a Vitest test so it can't come back (ties to module 4). A "bug zoo" of 4–6 planted bugs, one per technique.
5. **Troubleshooting beyond the code.** A failing `pnpm install`, a port already in use, a stale browser cache (hard reload), `git status` / `git diff` to see what changed, and reading a red CI run on a PR.

**Habit introduced:** "Debug with evidence, not guesses." The existing debugging checklist and the 10–15 minute rule gain one step: *set a breakpoint and look* before asking for Hint 1.

**Where Tim guides:** leads session 1 and plants the bug zoo, pairs on sessions 2–4 (her hands on the debugger), and steps back for real bugs from then on. Hint tiers stay the same; Hint 2 can now be "where to put the breakpoint".

## Where Tim guides: lead, pair, or step back

| Area | Tim leads (builds it, explains) | Tim pairs (she drives, he navigates) | She leads (Tim reviews) |
|---|---|---|---|
| Repo, workspace, CI, deploy, hosting | ✅ Always at first. She learns *what* CI does in module 7 | | |
| Toolchain setup on her laptop | ✅ | | |
| The kit / helper module | ✅ Until module 9, then co-owned | | |
| Scene code, movement, rules | | ✅ Modules 0–4 | ✅ From module 5 |
| Tests | Writes the first examples | ✅ Module 4 | ✅ Later |
| Art and animation | | Only on pipeline mechanics | ✅ Always |
| Game ideas, design, tuning | | | ✅ Always (Tim is a playtester) |
| Debugging | Models the checklist once. Leads the DevTools tour and plants the bug zoo (module 8) | ✅ The 10–15 minute rule, then hint tiers. Debugger sessions in module 8 | ✅ Increasingly, fully after module 8 |
| Planning (quest cards) | Writes them until module 9 | ✅ Writes them together | ✅ Module 10+ |

**Tim's rules of thumb**
1. Her hands, her keyboard. If Tim types into her code, it's no longer hers.
2. Ask before telling. "What did you expect? What happened instead?"
3. One concept per session. End on something working and a commit.
4. Celebrate reading errors as a skill: "the computer is telling you exactly where to look."
5. Let her game ideas pick the next module where possible. Motivation beats sequence.
6. Ship small and early. A friend playing her game is the best reward there is.

## Quest cards (replacing the /hint command idea)
A `quests/` folder of Markdown cards. Tim drafts them with Claude's help.
```
# Quest: Make the cat jump
Goal: When I press SPACE, the cat jumps (only if on the ground).
Done when: [ ] Space jumps [ ] No double-jump in the air [ ] Committed with a message
Predict first: What do you think `body.blocked.down` means?
<details><summary>Hint 1</summary>Which method runs every frame?</details>
<details><summary>Hint 2</summary>Look at how the arrow keys are read in update().</details>
<details><summary>Hint 3</summary>Check the key AND that the body is on the floor, then set a negative y velocity.</details>
Stretch: Make a higher jump if you hold space longer.
```
> **Superseded by plan:** cards use fixed headings (Goal, Done when, Predict first, Hints, Stretch) so a format check can test them — [milestone-1.md](../milestone-1.md)
> § Milestone Constraints › Supersedes research, item 7.

## Approximate / Uncertain Areas
- Module length and pacing are guesses. Expect her interest to reorder things (art might pull module 6 earlier, which is fine).
- How much TypeScript strictness helps or annoys a child under 13. Start with `strict` on but explain errors kindly. Loosen only if errors become pure friction.
- Whether tests (module 4) land at her age. Framing them as "robot playtesters" is a hypothesis.

## Open Questions
- Will she want to share games publicly (itch.io page under Tim's account) or keep them family-only at first?
- Does she want a co-creator (a friend) at some point? That affects accounts and repo access.

## Sources
- Sentance, Waite & Kallia (2019), "Teaching computer programming with PRIMM: a sociocultural perspective". Summary in the Raspberry Pi Foundation seminar paper: https://www.raspberrypi.org/app/uploads/2022/08/Teaching_Programming_with_PRIMM-1.pdf
- Lee et al. (2011), "Computational thinking for youth in practice" (Use-Modify-Create). Cited via the above.
- Weintrop & Wilensky (2015, 2017), block-based vs text-based programming: https://ccl.northwestern.edu/2017/Weintrop_Wilensky_IDC_2017.pdf
- Prather et al. (2024), "The Widening Gap", ICER '24: https://arxiv.org/abs/2405.17739
- Chrome DevTools, debug JavaScript: https://developer.chrome.com/docs/devtools/javascript
- Phaser 4 Arcade physics debug component: https://app.unpkg.com/phaser@4.2.1/files/src/physics/arcade/components/Debug.js

## Handoff Note
Planning should turn modules 0–2 into the first Milestone's Phases and leave later modules as a backlog that her interests reorder. Don't plan modules 5+ in detail yet.

# Research Supplement: From her tablet drawings to in-game sprites

**Status:** Stable-enough-to-hand-off
**Parent dossier:** `.formwork/plans/active/game-lab-foundation/dossier.md`
**Related Investigation:** Standalone research
**Author:** Claude (for Tim)
**Date:** 2026-12-18

## Scope of This Research
How the learner's Android-tablet art becomes Phaser-ready sprites and atlases, following the principle that *her hand draws everything shipped, and code only tidies and moves it*.

## Validated Facts (worth not re-fetching)
- **FlipaClip exports** MP4, GIF and PNG sequence. Transparent background works only with GIF or PNG sequence. **PNG sequence export is a premium (paid) feature**, and watermark removal is also premium. *High* (FlipaClip support page).
- Phaser loads sprite sheets (a uniform grid) and texture atlases (packed PNG + JSON) and builds animations from frame names. *High.*

## Recommended pipeline (for planning)
```
Tablet (FlipaClip / Ibis Paint X / Krita)
  └─ export transparent PNG frames ──► synced folder (e.g. Google Drive) ──► laptop
       art/raw/<character>/<animation>/<character>_<animation>_000.png
  └─ `pnpm art` (Tim-built script)
       • trim transparent edges, normalize size/anchor
       • pack into an atlas (free-tex-packer-cli or similar → Phaser JSON)
       • write public/assets/<character>.png + .json
  └─ Phaser: this.load.atlas(...) ; this.anims.create({ frames: generateFrameNames(...) })
```
- **Naming convention is the contract.** She learns folder and file naming as an engineering skill, and the script relies on it.
- **Free path if FlipaClip premium isn't wanted:** export a transparent GIF and let the script split the frames (ffmpeg or sharp). GIF limits colour to 256 and gives 1-bit transparency, so soft edges look jaggy. Alternatively use Krita (free, has an Android/tablet build) for frame animation with PNG-sequence export. *Medium.*
- **Still art** (tiles, backgrounds, UI): Ibis Paint X or Krita → PNG. Tiles drawn on a fixed grid (e.g. 32×32 or 64×64) for Tiled.
- **Canvas size discipline:** Agree a frame size per character (e.g. 128×128) before she draws. It's the most common source of pipeline pain.

## Approximate / Uncertain Areas
- Whether FlipaClip premium is worth it versus the Krita route. That's a cost and comfort call for her. *Medium.*
- The best packer for Phaser 4 specifically. free-tex-packer's "Phaser 3" JSON output is assumed compatible (see the Phaser supplement). *Medium.*

## Open Questions
- Pixel art or painterly? This affects scaling filters (`pixelArt: true` in the game config) and frame sizes. It's her call.
- Is a cloud sync folder between tablet and laptop OK for the family, or USB transfer?

## Sources
- FlipaClip, "Saving Animations as a Movie": https://support.flipaclip.com/article/62-saving-animations-as-a-movie

## Handoff Note
This belongs in module 6 of the learning path, but a minimal version (one character, one walk cycle) is worth doing by module 2 for motivation.

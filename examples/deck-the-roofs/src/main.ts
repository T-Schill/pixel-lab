// This file starts the game. It tells Phaser how big the window is,
// how strong gravity is, and which scenes there are.
import Phaser from "phaser";
import { HudScene } from "./scenes/HudScene";
import { PlayScene } from "./scenes/PlayScene";
import { gravity } from "./tuning";

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 800,
  height: 600,
  backgroundColor: "#0b1236",
  physics: { default: "arcade", arcade: { gravity: { x: 0, y: gravity } } },
  // Later scenes are drawn on top, so the score bar covers the game.
  scene: [PlayScene, HudScene],
});

// Only while we are making the game: type "game" in the browser's console
// to look inside it. The finished game leaves this out.
if (import.meta.env.DEV) Object.assign(window, { game });

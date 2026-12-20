// This file starts the game. It tells Phaser how big the screen is
// and which scenes exist. A scene is like a level or a screen.
import Phaser from "phaser";
import { HelloScene } from "./scenes/HelloScene";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 800,
  height: 600,
  backgroundColor: "#2b2b44",
  physics: { default: "arcade" },
  scene: [HelloScene],
});

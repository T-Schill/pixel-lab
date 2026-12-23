// The score bar at the top. It is a scene of its own, so it stays still
// when the game's camera moves.
// (Game makers call this a HUD, short for "heads-up display".)
import Phaser from "phaser";
import { housePlaces } from "../level";

const style = { fontFamily: "Verdana, sans-serif", fontSize: "18px", color: "#ffffff" };

export class HudScene extends Phaser.Scene {
  private scoreText!: Phaser.GameObjects.Text;
  private housesText!: Phaser.GameObjects.Text;
  private bestText!: Phaser.GameObjects.Text;

  constructor() {
    // "active" starts this scene by itself, next to the game.
    super({ key: "hud", active: true });
  }

  create() {
    this.add.rectangle(0, 0, 800, 40, 0x0f4d2e, 0.9).setOrigin(0);
    this.scoreText = this.add.text(16, 20, "", { ...style, color: "#ffd447" }).setOrigin(0, 0.5);
    this.housesText = this.add.text(400, 20, "", style).setOrigin(0.5);
    this.bestText = this.add.text(784, 20, "", style).setOrigin(1, 0.5);
  }

  // The game writes its numbers in the registry, and we read them here.
  // "?? 0" means: use 0 if nothing is written there yet.
  update() {
    const score = this.registry.get("score") ?? 0;
    const housesDone = this.registry.get("housesDone") ?? 0;
    const best = this.registry.get("best") ?? 0;

    this.scoreText.setText(`Score: ${score}`);
    this.housesText.setText(`Houses decorated: ${housesDone} of ${housePlaces.length}`);
    this.bestText.setText(`Best: ${best}`);
  }
}

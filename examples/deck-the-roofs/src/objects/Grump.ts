// The grump. He can't stand decorations, so he walks to the nearest decorated
// house and pulls them off. A light makes him run away for a while.
import Phaser from "phaser";
import { groundY, grumpStartX, levelWidth } from "../level";
import { playSound } from "../sfx";
import { grumpSecondsAway, grumpUndoPerSecond, grumpWalkSpeed } from "../tuning";
import type { House } from "./House";

const runSpeed = 380;
const closeEnough = 20; // how near the middle of a house he stops

type Mood = "grumpy" | "running away" | "away" | "given up";

export class Grump extends Phaser.Physics.Arcade.Sprite {
  private houses: House[];
  private mood: Mood = "grumpy";
  private secondsLeftAway = 0;
  private ranRight = true;

  constructor(scene: Phaser.Scene, houses: House[]) {
    super(scene, grumpStartX, groundY - 32, drawGrump(scene));
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.houses = houses;
    this.setDepth(4);
    // He only ever walks on the ground, so he doesn't need gravity.
    (this.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
  }

  get canBeHit() {
    return this.mood === "grumpy";
  }

  // The scene calls this every frame. "seconds" is how long the frame took.
  update(seconds: number) {
    if (this.mood === "grumpy") this.lookForDecorations(seconds);
    if (this.mood === "running away" && this.isOffScreen()) this.hide();
    if (this.mood === "away") {
      this.secondsLeftAway -= seconds;
      if (this.secondsLeftAway <= 0) this.comeBack();
    }
    // He waddles when he moves.
    const isMoving = this.body!.velocity.x !== 0;
    this.setAngle(isMoving ? Math.sin(this.x / 8) * 5 : 0);
  }

  // A light hit him. direction is the way the light was flying.
  runAway(direction: number) {
    this.mood = "running away";
    this.ranRight = direction > 0;
    this.move(runSpeed * direction);
    playSound(this.scene, "boss_damage_light");
  }

  // The round is over, and he lost.
  giveUp() {
    this.mood = "given up";
    this.move(0);
  }

  private lookForDecorations(seconds: number) {
    const house = this.nearestDecoratedHouse();
    if (!house) {
      this.move(0);
      return;
    }
    const distance = house.x - this.x;
    if (Math.abs(distance) > closeEnough) {
      // He slows down for the last few steps, so he never runs past the house.
      this.move(Phaser.Math.Clamp(distance * 5, -grumpWalkSpeed, grumpWalkSpeed));
    } else {
      this.move(0);
      house.undo(grumpUndoPerSecond * seconds);
    }
  }

  private nearestDecoratedHouse(): House | undefined {
    const howFar = (house: House) => Math.abs(house.x - this.x);
    const decorated = this.houses.filter((house) => !house.isBare);
    return decorated.sort((a, b) => howFar(a) - howFar(b))[0];
  }

  private isOffScreen(): boolean {
    const view = this.scene.cameras.main.worldView;
    return this.x < view.left - this.width || this.x > view.right + this.width;
  }

  private hide() {
    this.mood = "away";
    this.secondsLeftAway = grumpSecondsAway;
    this.setVisible(false);
    this.move(0);
  }

  // He sneaks round the back: if he ran off to the right, he comes back from
  // the left. So a finished house behind the elf is never quite safe.
  private comeBack() {
    this.x = this.ranRight ? -this.width : levelWidth + this.width;
    this.setVisible(true);
    this.mood = "grumpy";
  }

  private move(speed: number) {
    this.setVelocityX(speed);
    if (speed !== 0) this.setFlipX(speed < 0);
  }
}

// Draws the grump once and keeps the picture, under the name "grump".
function drawGrump(scene: Phaser.Scene): string {
  if (!scene.textures.exists("grump")) {
    const pen = scene.make.graphics({}, false);
    pen.fillStyle(0x2b2140).fillRoundedRect(10, 56, 16, 8, 3).fillRoundedRect(28, 56, 16, 8, 3); // boots
    pen.fillStyle(0x7d5ba6).fillRoundedRect(4, 26, 44, 34, 14); // big purple coat
    pen.fillStyle(0xe0b896).fillCircle(27, 20, 14); // face
    pen.fillStyle(0x56616e).fillRoundedRect(12, 2, 30, 12, 6).fillRect(10, 11, 34, 4); // woolly hat
    pen.fillStyle(0x222222).fillCircle(28, 21, 2).fillCircle(37, 21, 2); // eyes
    pen.lineStyle(3, 0x222222).lineBetween(23, 15, 31, 19).lineBetween(41, 16, 35, 19); // cross eyebrows
    pen.lineBetween(28, 30, 36, 30); // mouth
    pen.fillStyle(0xf08a3c).fillRoundedRect(12, 32, 30, 7, 3); // scarf
    pen.fillStyle(0x634489).fillRoundedRect(22, 42, 28, 9, 4); // arm
    pen.fillStyle(0x2b2140).fillCircle(49, 46, 5); // mitten
    pen.generateTexture("grump", 56, 64);
    pen.destroy();
  }
  return "grump";
}

// The elf: running, jumping and throwing lights.
// Everything about how the elf looks is in this file too.
import Phaser from "phaser";
import { elfJumpSpeed, elfRunSpeed, secondsBetweenLights } from "../tuning";
import { playSound } from "../sfx";
import type { Light } from "./Light";

// Where the elf's hand is, measured from the middle of the elf.
const handX = 18;
const handY = 6;

export class Elf extends Phaser.Physics.Arcade.Sprite {
  private keys: Phaser.Types.Input.Keyboard.CursorKeys;
  private lights: Phaser.Physics.Arcade.Group;
  private facing = 1; // 1 is right, -1 is left
  private secondsToNextLight = 0;

  constructor(scene: Phaser.Scene, x: number, groundY: number, lights: Phaser.Physics.Arcade.Group) {
    super(scene, x, groundY - 28, drawElf(scene));
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.lights = lights;
    this.keys = scene.input.keyboard!.createCursorKeys();
    this.setDepth(5).setCollideWorldBounds(true);
    // The part that bumps into things is thinner than the picture.
    this.body!.setSize(24, 56);
  }

  // The scene calls this every frame. "seconds" is how long the frame took.
  update(seconds: number) {
    this.run();
    this.jump();
    this.throwLights(seconds);
  }

  private run() {
    this.setVelocityX(0);
    if (this.keys.left.isDown) this.facing = -1;
    if (this.keys.right.isDown) this.facing = 1;
    if (this.keys.left.isDown || this.keys.right.isDown) this.setVelocityX(elfRunSpeed * this.facing);
    this.setFlipX(this.facing < 0);
  }

  private jump() {
    // blocked.down means there is something solid under the elf's feet.
    // Without this check the elf could jump again in the air, and fly!
    const isStanding = this.body!.blocked.down;
    if (this.keys.up.isDown && isStanding) this.setVelocityY(-elfJumpSpeed);
  }

  private throwLights(seconds: number) {
    this.secondsToNextLight -= seconds;
    if (!this.keys.space.isDown || this.secondsToNextLight > 0) return;

    // get() is empty when all the lights are already flying.
    const light = this.lights.get() as Light | null;
    if (!light) return;
    light.throwFrom(this.x + handX * this.facing, this.y + handY, this.facing);
    playSound(this.scene, "christmas_cannon", 0.08);
    this.secondsToNextLight = secondsBetweenLights;
  }
}

// Draws the elf once and keeps the picture, under the name "elf".
function drawElf(scene: Phaser.Scene): string {
  if (!scene.textures.exists("elf")) {
    const pen = scene.make.graphics({}, false);
    pen.fillStyle(0xd62839).fillTriangle(9, 18, 31, 18, 14, 0); // hat
    pen.fillStyle(0xffd447).fillCircle(14, 3, 3); // the bell on it
    pen.fillStyle(0xf6cfa8).fillTriangle(4, 19, 12, 20, 11, 27); // ear
    pen.fillCircle(20, 23, 9); // face
    pen.fillStyle(0xffffff).fillRoundedRect(8, 14, 24, 5, 2); // hat trim
    pen.fillStyle(0x222222).fillCircle(24, 23, 1.5); // eye
    pen.fillStyle(0x2fa35a).fillTriangle(20, 26, 8, 47, 32, 47); // coat
    pen.fillRoundedRect(20, 32, 17, 6, 3); // arm
    pen.fillStyle(0xf6cfa8).fillCircle(37, 35, 3); // hand
    pen.fillStyle(0x222222).fillRect(11, 40, 18, 3); // belt
    pen.fillStyle(0x7a4a24).fillRect(13, 47, 5, 6).fillRect(22, 47, 5, 6); // legs
    pen.fillRoundedRect(12, 51, 10, 5, 2).fillRoundedRect(22, 51, 11, 5, 2); // boots
    pen.generateTexture("elf", 40, 56);
    pen.destroy();
  }
  return "elf";
}

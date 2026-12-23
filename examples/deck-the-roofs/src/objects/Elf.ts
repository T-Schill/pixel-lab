// The elf: running, jumping and throwing lights.
// It also shows how a drawing walks: load the pictures, make an animation
// from them, and play it.
import Phaser from "phaser";
import { elfJumpSpeed, elfRunSpeed, secondsBetweenLights } from "../tuning";
import { playSound } from "../sfx";
import type { Light } from "./Light";

// Where the elf's hand is, measured from the middle of the elf.
const handX = 18;
const handY = 6;

// The picture for standing still and for being in the air: the feet are together.
const standingPicture = "walk_000";

// The scene's preload() calls this.
// "pnpm art" made these two files from the drawings in art/elf/. The .png holds
// all the pictures side by side, and the .json says where each one is.
export function loadElf(scene: Phaser.Scene) {
  // Phaser keeps the pictures when a new round starts, so load them only once.
  if (scene.textures.exists("elf")) return;

  scene.load.atlas("elf", "assets/atlas/elf.png", "assets/atlas/elf.json");
}

export class Elf extends Phaser.Physics.Arcade.Sprite {
  private keys: Phaser.Types.Input.Keyboard.CursorKeys;
  private lights: Phaser.Physics.Arcade.Group;
  private facing = 1; // 1 is right, -1 is left
  private secondsToNextLight = 0;

  constructor(scene: Phaser.Scene, x: number, groundY: number, lights: Phaser.Physics.Arcade.Group) {
    super(scene, x, groundY - 28, "elf", standingPicture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.lights = lights;
    this.keys = scene.input.keyboard!.createCursorKeys();
    this.setDepth(5).setCollideWorldBounds(true);
    // The part that bumps into things is as wide as the coat and as tall as the picture.
    this.body!.setSize(24, 56);
    makeWalk(scene);
  }

  // The scene calls this every frame. "seconds" is how long the frame took.
  update(seconds: number) {
    this.run();
    this.jump();
    this.choosePicture();
    this.throwLights(seconds);
  }

  // blocked.down means there is something solid under the elf's feet.
  private get isOnGround() {
    return this.body!.blocked.down;
  }

  private run() {
    this.setVelocityX(0);
    if (this.keys.left.isDown) this.facing = -1;
    if (this.keys.right.isDown) this.facing = 1;
    if (this.keys.left.isDown || this.keys.right.isDown) this.setVelocityX(elfRunSpeed * this.facing);
    this.setFlipX(this.facing < 0);
  }

  private jump() {
    // Without the check for ground the elf could jump again in the air, and fly!
    if (this.keys.up.isDown && this.isOnGround) this.setVelocityY(-elfJumpSpeed);
  }

  private choosePicture() {
    const isMoving = this.body!.velocity.x !== 0;
    if (isMoving && this.isOnGround) {
      // "true" means: if the walk is already playing, don't start it again.
      this.play("walk", true);
    } else {
      this.stop();
      this.setFrame(standingPicture);
    }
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

// An animation is a list of pictures, shown one after another.
function makeWalk(scene: Phaser.Scene) {
  // Phaser keeps the animation when a new round starts, so make it only once.
  if (scene.anims.exists("walk")) return;

  scene.anims.create({
    key: "walk",
    // The pictures are called walk_000, walk_001 and so on, up to walk_007.
    // zeroPad: 3 means the number always has three digits.
    frames: scene.anims.generateFrameNames("elf", { prefix: "walk_", start: 0, end: 7, zeroPad: 3 }),
    frameRate: 20, // pictures each second
    repeat: -1, // -1 means: keep going until something stops it
  });
}

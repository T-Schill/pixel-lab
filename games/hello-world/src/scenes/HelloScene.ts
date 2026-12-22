// The hello scene: move the square with the arrow keys and catch the star.
import Phaser from "phaser";
import { addStar } from "../rules/score";

export class HelloScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private star!: Phaser.GameObjects.Star;
  private keys!: Phaser.Types.Input.Keyboard.CursorKeys;
  private scoreText!: Phaser.GameObjects.Text;
  private score = 0;
  private speed = 4000; // pixels per second. Try changing this!

  constructor() {
    super("hello");
  }

  // create() runs once, when the scene starts.
  create() {
    this.add.text(400, 40, "Hello, pixel-lab!", { fontSize: "32px", color: "#ffffff" }).setOrigin(0.5);
    this.scoreText = this.add.text(16, 16, "Score: 0", { fontSize: "20px", color: "#ffe066" });

    this.player = this.add.rectangle(400, 300, 40, 40, 0x4dd0e1);
    this.physics.add.existing(this.player);
    (this.player.body as Phaser.Physics.Arcade.Body).setCollideWorldBounds(true);

    this.star = this.add.star(200, 200, 10, 10, 22, 0x00e066);
    this.physics.add.existing(this.star);

    this.physics.add.overlap(this.player, this.star, () => this.catchStar());

    this.keys = this.input.keyboard!.createCursorKeys();
  }

  // update() runs every frame, about 60 times a second.
  update() {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    if (this.keys.left.isDown) body.setVelocityX(-this.speed);
    if (this.keys.right.isDown) body.setVelocityX(this.speed);
    if (this.keys.up.isDown) body.setVelocityY(-this.speed);
    if (this.keys.down.isDown) body.setVelocityY(this.speed);
  }

  private catchStar() {
    this.score = addStar(this.score);
    this.scoreText.setText(`Score: ${this.score}`);
    // Move the star somewhere new.
    this.star.setPosition(Phaser.Math.Between(40, 760), Phaser.Math.Between(80, 560));
  }
}

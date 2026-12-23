// One thrown light. It flies in a straight line until it lands on a house,
// hits the grump, or leaves the screen.
import Phaser from "phaser";
import { lightSpeed } from "../tuning";
import type { House } from "./House";

const colours = [0xff3b3b, 0xffd447, 0x3bd16f, 0x3ba7ff, 0xff7be5, 0xff9f1c];
const size = 14;

// Lights spread out a little, up more than down, so they don't all land in one row.
const mostUp = -300;
const mostDown = 30;

export class Light extends Phaser.Physics.Arcade.Sprite {
  direction = 1; // 1 is right, -1 is left
  private landingX?: number;

  throwFrom(x: number, y: number, direction: number) {
    this.direction = direction;
    this.landingX = undefined;
    this.enableBody(true, x, y, true, true);
    this.setTint(Phaser.Math.RND.pick(colours)).setDepth(6);
    this.setVelocity(lightSpeed * direction, Phaser.Math.Between(mostUp, mostDown));
  }

  // Hide the light and switch it off, so it can be thrown again later.
  putAway() {
    this.disableBody(true, true);
  }

  // Phaser calls this every frame while the light is flying.
  update() {
    const view = this.scene.cameras.main.worldView;
    if (this.x < view.left || this.x > view.right) this.putAway();
  }

  // A light flies across the front of a house and lands somewhere on it.
  // If it stopped at the first touch, every ornament would hang on the edge.
  hasLandedOn(house: House): boolean {
    if (house.isFull) return false; // no room, so it flies past

    if (this.landingX === undefined) {
      const farEdge = house.x + this.direction * (house.width / 2 - 20);
      this.landingX = Phaser.Math.Between(this.x, farEdge);
    }
    return this.direction > 0 ? this.x >= this.landingX : this.x <= this.landingX;
  }
}

// The box of lights. Making a new light for every throw is slow, so the box
// keeps the ones that were put away and hands them out again.
export function makeLights(scene: Phaser.Scene): Phaser.Physics.Arcade.Group {
  return scene.physics.add.group({
    classType: Light,
    defaultKey: drawLight(scene),
    maxSize: 30,
    allowGravity: false,
    runChildUpdate: true,
  });
}

// The picture is white, so that a tint can turn it any colour.
function drawLight(scene: Phaser.Scene): string {
  if (!scene.textures.exists("light")) {
    const pen = scene.make.graphics({}, false);
    pen.fillStyle(0xffffff, 0.35).fillCircle(size / 2, size / 2, size / 2);
    pen.fillStyle(0xffffff).fillCircle(size / 2, size / 2, size / 3);
    pen.generateTexture("light", size, size);
    pen.destroy();
  }
  return "light";
}

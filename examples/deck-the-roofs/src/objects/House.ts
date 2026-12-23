// One house: how decorated it is, and the ornaments hanging on it.
import Phaser from "phaser";
import { groundY, type HousePlace } from "../level";
import { playSound } from "../sfx";
import { drawHouse } from "../scenery";

const kinds = ["bauble", "bell", "bow", "candyCane", "holly", "present", "snowflake", "sparkle", "star"];
const mostOrnaments = 90;
const pictureSize = 64;
const shadowRoom = 1.3; // each picture has a shadow around it, so it is drawn a bit bigger
const chanceOfTwo = 0.3; // sometimes one light hangs two ornaments, the second one higher up
const meterPerOrnament = 0.025; // one ornament falls each time this much is undone
const barWidth = 120;
const stampStyle = {
  fontFamily: "Verdana, sans-serif",
  fontSize: "22px",
  fontStyle: "bold",
  color: "#ffd447",
  backgroundColor: "#c8102e",
  padding: { x: 10, y: 5 },
};

export function loadOrnaments(scene: Phaser.Scene) {
  for (const kind of kinds) {
    for (const n of [0, 1, 2]) {
      const size = { width: pictureSize, height: pictureSize };
      scene.load.svg(`${kind}-${n}`, `assets/ornaments/${kind}-${n}.svg`, size);
    }
  }
}

// A Zone is an invisible box. Lights that touch it can land on the house.
export class House extends Phaser.GameObjects.Zone {
  private meter = 0; // 0 is bare, 1 is fully decorated
  private hitsNeeded: number;
  private ornaments: Phaser.GameObjects.Image[] = [];
  private undoneSinceLastFall = 0;
  private wasFinished = false;
  private bar: Phaser.GameObjects.Rectangle;
  private stamp: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, place: HousePlace, hitsNeeded: number) {
    super(scene, place.x, (place.roofY + groundY) / 2, place.width, groundY - place.roofY);
    scene.add.existing(this);
    scene.physics.add.existing(this, true); // true means it never moves
    this.hitsNeeded = hitsNeeded;
    drawHouse(scene, place);

    const barY = place.roofY - 76;
    scene.add.rectangle(this.x, barY, barWidth + 6, 16, 0x101a3a).setStrokeStyle(2, 0xffffff).setDepth(3);
    this.bar = scene.add.rectangle(this.x - barWidth / 2, barY, 0, 10, 0xffd447).setOrigin(0, 0.5).setDepth(3);
    this.stamp = scene.add
      .text(this.x, place.roofY + 28, "DECORATED", stampStyle)
      .setOrigin(0.5)
      .setAngle(-4)
      .setDepth(3)
      .setVisible(false);
  }

  get isFull() {
    return this.meter === 1;
  }

  get isBare() {
    return this.meter === 0;
  }

  // A light landed at x, y. The answer is true the first time the house is finished.
  decorate(x: number, y: number): boolean {
    const before = this.meter;
    this.setMeter(before + 1 / this.hitsNeeded);
    this.hangOrnament(x, y);
    if (Math.random() < chanceOfTwo) {
      this.hangOrnament(x + Phaser.Math.Between(-60, 60), y + Phaser.Math.Between(-120, 0));
    }

    const passed = (mark: number) => before < mark && this.meter >= mark;
    if (passed(0.25)) playSound(this.scene, "decorate_stage_1");
    if (passed(0.5)) playSound(this.scene, "decorate_stage_2");
    if (passed(0.75)) playSound(this.scene, "decorate_stage_3");
    if (passed(1)) playSound(this.scene, "fully_decorated");

    const firstTime = this.isFull && !this.wasFinished;
    if (this.isFull) this.wasFinished = true;
    return firstTime;
  }

  // Take away some of the meter. 0.1 is a tenth of the whole house.
  undo(amount: number) {
    this.setMeter(this.meter - amount);
    this.undoneSinceLastFall += amount;
    if (this.undoneSinceLastFall >= meterPerOrnament) {
      this.undoneSinceLastFall = 0;
      this.dropOldestOrnament();
    }
    while (this.isBare && this.ornaments.length > 0) this.dropOldestOrnament();
  }

  private setMeter(value: number) {
    // Computers are a tiny bit wrong about numbers like 1/24, so "very nearly 1"
    // counts as 1. It has to be VERY nearly: the grump takes away less than a
    // thousandth each frame, and that must not be rounded back up.
    this.meter = value > 0.999999 ? 1 : Math.max(0, value);
    this.bar.width = barWidth * this.meter;
    this.stamp.setVisible(this.isFull);
  }

  private hangOrnament(x: number, y: number) {
    // Ornaments get bigger as the house fills up.
    const smallest = Phaser.Math.Linear(14, 28, this.meter);
    const biggest = Phaser.Math.Linear(22, 56, this.meter);
    const size = Phaser.Math.Between(smallest, biggest);

    // Keep the whole ornament on the house.
    const roomX = (this.width - size) / 2;
    const roomY = (this.height - size) / 2;
    const hangX = Phaser.Math.Clamp(x, this.x - roomX, this.x + roomX);
    const hangY = Phaser.Math.Clamp(y, this.y - roomY, this.y + roomY);

    const picture = `${Phaser.Math.RND.pick(kinds)}-${Phaser.Math.Between(0, 2)}`;
    const ornament = this.scene.add.image(hangX, hangY, picture).setDepth(2).setScale(0);
    const scale = (size * shadowRoom) / pictureSize;
    this.scene.tweens.add({ targets: ornament, scale, duration: 200, ease: "Back.easeOut" });

    this.ornaments.push(ornament);
    if (this.ornaments.length > mostOrnaments) this.dropOldestOrnament();
  }

  private dropOldestOrnament() {
    const ornament = this.ornaments.shift();
    if (!ornament) return;
    this.scene.tweens.killTweensOf(ornament); // in case it was still popping in
    this.scene.tweens.add({
      targets: ornament,
      y: groundY,
      alpha: 0,
      angle: 90,
      duration: 500,
      ease: "Quad.easeIn",
      onComplete: () => ornament.destroy(),
    });
  }
}

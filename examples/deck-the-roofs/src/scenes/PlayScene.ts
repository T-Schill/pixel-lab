// The game itself: builds the level and runs the round.
import Phaser from "phaser";
import { loadBestScore, saveBestScore } from "../bestScore";
import { cratePlaces, elfStartX, groundY, housePlaces, levelHeight, levelWidth } from "../level";
import { Elf } from "../objects/Elf";
import { Grump } from "../objects/Grump";
import { House, loadOrnaments } from "../objects/House";
import { makeLights, type Light } from "../objects/Light";
import { drawBackground, drawCrate, drawGround, loadScenery } from "../scenery";
import { loadSounds } from "../sfx";
import { hitsToDecorate, pointsPerHit, pointsPerHouse } from "../tuning";

// One frame never counts for more than this many seconds.
// If the computer stutters, the game slows down instead of jumping ahead.
const longestFrame = 0.05;

export class PlayScene extends Phaser.Scene {
  private elf!: Elf;
  private grump!: Grump;
  private houses: House[] = [];
  private score = 0;
  private best = 0;
  private isOver = false;

  constructor() {
    super("play");
  }

  // preload() runs first. It fetches the pictures and sounds.
  preload() {
    loadScenery(this);
    loadOrnaments(this);
    loadSounds(this);
  }

  // create() runs each time a round starts, so everything is set back to the start here.
  create() {
    this.score = 0;
    this.best = loadBestScore();
    this.isOver = false;

    drawBackground(this);
    drawGround(this);

    const lights = makeLights(this);
    this.elf = new Elf(this, elfStartX, groundY, lights);
    this.houses = housePlaces.map((place, i) => new House(this, place, hitsToDecorate[i]));
    this.grump = new Grump(this, this.houses);
    this.addThingsToStandOn();

    this.physics.add.overlap(
      this.grump,
      lights,
      (_grump, light) => this.lightHitsGrump(light as Light),
      () => this.grump.canBeHit,
    );
    for (const house of this.houses) {
      this.physics.add.overlap(
        house,
        lights,
        (_house, light) => this.lightLands(light as Light, house),
        (_house, light) => (light as Light).hasLandedOn(house),
      );
    }

    this.physics.world.setBounds(0, 0, levelWidth, levelHeight);
    this.cameras.main.setBounds(0, 0, levelWidth, levelHeight);
    this.cameras.main.startFollow(this.elf, true, 0.15, 0);

    // "repeat" is true while a key is held down. One press is one new round.
    this.input.keyboard!.on("keydown-R", (key: KeyboardEvent) => {
      if (!key.repeat) this.scene.restart();
    });
    this.tellTheScoreBar();
  }

  // update() runs every frame, about 60 times a second.
  update(_time: number, milliseconds: number) {
    const seconds = Math.min(milliseconds / 1000, longestFrame);
    this.elf.update(seconds);
    this.grump.update(seconds);
    this.tellTheScoreBar();
    if (!this.isOver && this.houses.every((house) => house.isFull)) this.endTheRound();
  }

  private lightLands(light: Light, house: House) {
    light.putAway();
    const justFinished = house.decorate(light.x, light.y);
    this.score += pointsPerHit;
    if (justFinished) this.score += pointsPerHouse;
    if (this.score > this.best) {
      this.best = this.score;
      saveBestScore(this.best);
    }
  }

  private lightHitsGrump(light: Light) {
    light.putAway();
    this.grump.runAway(light.direction);
  }

  // The registry is a notebook that every scene can read.
  // We write the numbers in it, and the score bar reads them.
  private tellTheScoreBar() {
    const housesDone = this.houses.filter((house) => house.isFull).length;
    this.registry.set({ score: this.score, best: this.best, housesDone });
  }

  private endTheRound() {
    this.isOver = true;
    this.grump.giveUp();
    const style = { fontFamily: "Verdana, sans-serif", fontSize: "26px", color: "#ffffff", align: "center" };
    // setScrollFactor(0) keeps the banner still when the camera moves.
    this.add.rectangle(400, 110, 420, 90, 0x0f4d2e).setStrokeStyle(4, 0xffd447).setScrollFactor(0).setDepth(10);
    this.add
      .text(400, 110, "Every house is decorated!\nPress R to play again", style)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(10);
  }

  private addThingsToStandOn() {
    const ground = this.add.zone(levelWidth / 2, groundY + 30, levelWidth, 60);
    this.physics.add.existing(ground, true);
    this.physics.add.collider(this.elf, ground);

    for (const crate of cratePlaces) {
      drawCrate(this, crate);
      this.addLedge(crate.x, crate.topY, crate.width);
    }
    for (const place of housePlaces) this.addLedge(place.x, place.roofY, place.width);
  }

  // A ledge is only solid on top, so the elf can jump up through it.
  private addLedge(x: number, topY: number, width: number) {
    const ledge = this.add.zone(x, topY + 8, width, 16);
    this.physics.add.existing(ledge, true);
    const solidSides = (ledge.body as Phaser.Physics.Arcade.StaticBody).checkCollision;
    solidSides.down = false;
    solidSides.left = false;
    solidSides.right = false;
    this.physics.add.collider(this.elf, ledge);
  }
}

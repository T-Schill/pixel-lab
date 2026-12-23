// Draws the things that never move: the sky, the hills, the snow,
// the crates and the houses. Nothing in this file changes how the game plays.
import Phaser from "phaser";
import { groundY, levelHeight, levelWidth, sleighX, type CratePlace, type HousePlace } from "./level";

const snow = 0xeef4ff;
const windowLight = 0xffd98a;

export function loadScenery(scene: Phaser.Scene) {
  scene.load.svg("sleigh", "assets/sleigh.svg", { width: 288, height: 120 });
}

export function drawBackground(scene: Phaser.Scene) {
  // setScrollFactor says how much a thing moves when the camera moves.
  // 0 means not at all, so it looks very far away.
  const sky = scene.add.graphics().setScrollFactor(0);
  sky.fillGradientStyle(0x0b1236, 0x0b1236, 0x5b4a86, 0x5b4a86).fillRect(0, 0, 800, levelHeight);
  for (let i = 0; i < 70; i++) {
    const brightness = Phaser.Math.FloatBetween(0.3, 0.9);
    sky.fillStyle(0xffffff, brightness);
    sky.fillCircle(Phaser.Math.Between(0, 800), Phaser.Math.Between(50, 330), 1.2);
  }
  sky.fillStyle(0xfff3cf).fillCircle(660, 130, 34); // the moon

  const farHills = scene.add.graphics().setScrollFactor(0.3);
  farHills.fillStyle(0x3b3a70);
  for (let x = 0; x < levelWidth; x += 260) farHills.fillEllipse(x, groundY + 20, 460, 300);

  const trees = scene.add.graphics().setScrollFactor(0.6);
  for (let x = 40; x < levelWidth; x += 130) drawTree(trees, x, Phaser.Math.Between(70, 120));
}

export function drawGround(scene: Phaser.Scene) {
  const pen = scene.add.graphics();
  pen.fillStyle(snow).fillRect(0, groundY, levelWidth, levelHeight - groundY);
  pen.fillStyle(0xc9d8f2).fillRect(0, groundY + 22, levelWidth, levelHeight - groundY);

  // The picture has empty space under the sleigh, so it sits a little lower.
  scene.add.image(sleighX, groundY + 22, "sleigh").setOrigin(0.5, 1);

  const howToPlay = "Left and right arrows: run\nUp arrow: jump\nHold Space: throw lights\nR: start again";
  const style = {
    fontFamily: "Verdana, sans-serif",
    fontSize: "18px",
    color: "#ffffff",
    backgroundColor: "#1c2350",
    padding: { x: 14, y: 10 },
    lineSpacing: 6,
  };
  scene.add.text(36, 230, howToPlay, style);
}

export function drawCrate(scene: Phaser.Scene, crate: CratePlace) {
  const left = crate.x - crate.width / 2;
  const pen = scene.add.graphics().setDepth(1);
  // A high crate is really a pile of crates.
  const count = Math.max(1, Math.round((groundY - crate.topY) / 80));
  const height = (groundY - crate.topY) / count;
  for (let i = 0; i < count; i++) {
    const top = crate.topY + i * height;
    pen.fillStyle(0x9a6a3a).fillRect(left, top, crate.width, height);
    pen.lineStyle(4, 0x6e4823).strokeRect(left + 2, top + 2, crate.width - 4, height - 4);
    pen.lineBetween(left + 4, top + height - 4, left + crate.width - 4, top + 4);
  }
  pen.fillStyle(snow).fillRoundedRect(left - 4, crate.topY, crate.width + 8, 10, 5);
}

export function drawHouse(scene: Phaser.Scene, place: HousePlace) {
  const { x, width, roofY, wallColour } = place;
  const left = x - width / 2;
  const right = x + width / 2;
  const wallY = roofY + 46;
  const pen = scene.add.graphics().setDepth(1);

  pen.fillStyle(wallColour).fillRect(left, wallY, width, groundY - wallY);
  pen.fillStyle(0x4a2f27).fillRect(x - 18, groundY - 58, 36, 58); // door
  pen.fillStyle(0xffd447).fillCircle(x + 11, groundY - 28, 2.5); // door handle
  for (const windowX of [x - width * 0.32, x + width * 0.32]) {
    pen.fillStyle(windowLight).fillRect(windowX - 16, wallY + 20, 32, 32);
    pen.lineStyle(3, 0x4a2f27).strokeRect(windowX - 16, wallY + 20, 32, 32);
    pen.lineBetween(windowX, wallY + 20, windowX, wallY + 52);
  }

  // The roof is wider at the bottom. The snow on top is where the elf stands.
  const roof = [
    new Phaser.Math.Vector2(left, roofY),
    new Phaser.Math.Vector2(right, roofY),
    new Phaser.Math.Vector2(right + 22, wallY),
    new Phaser.Math.Vector2(left - 22, wallY),
  ];
  pen.fillStyle(0x3a2c3f).fillPoints(roof, true);
  pen.fillStyle(snow).fillRoundedRect(left - 6, roofY, width + 12, 14, 7);
  pen.fillRoundedRect(left - 24, wallY - 4, width + 48, 8, 4);
}

function drawTree(pen: Phaser.GameObjects.Graphics, x: number, height: number) {
  pen.fillStyle(0x22315c);
  pen.fillTriangle(x, groundY - height, x - 30, groundY - height * 0.4, x + 30, groundY - height * 0.4);
  pen.fillTriangle(x, groundY - height * 0.7, x - 42, groundY + 4, x + 42, groundY + 4);
}

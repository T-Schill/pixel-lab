// Where everything in the level is. No code here, only positions.
//
// x goes from left to right. y goes from top to BOTTOM, so a smaller y is
// higher up. All the numbers are pixels.

export const levelWidth = 2400;
export const levelHeight = 600;

// The top of the snow, where the elf's feet are.
export const groundY = 540;

export const sleighX = 160;
export const elfStartX = 340;
export const grumpStartX = 960;

// x is the middle of the house. roofY is the top of its roof.
export type HousePlace = { x: number; width: number; roofY: number; wallColour: number };

export const housePlaces: HousePlace[] = [
  { x: 640, width: 200, roofY: 400, wallColour: 0x8a4b3a },
  { x: 1230, width: 240, roofY: 365, wallColour: 0x3f6282 },
  { x: 1970, width: 280, roofY: 300, wallColour: 0x6d4a73 },
];

// Crates are steps up to the roofs. x is the middle, topY is where you stand.
// The elf can jump about 120 pixels high, so no step is higher than 100.
export type CratePlace = { x: number; width: number; topY: number };

export const cratePlaces: CratePlace[] = [
  { x: 490, width: 70, topY: 470 },
  { x: 1400, width: 80, topY: 460 },
  { x: 1690, width: 80, topY: 460 },
  { x: 1775, width: 80, topY: 380 },
];

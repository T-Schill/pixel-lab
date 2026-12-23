// Game rules live here, in plain TypeScript with no Phaser.
// That way we can test them without opening the game.

export const POINTS_PER_STAR = 10;

export function addStar(score: number): number {
  return score + POINTS_PER_STAR;
}

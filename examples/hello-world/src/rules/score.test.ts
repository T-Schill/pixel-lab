import { describe, expect, it } from "vitest";
import { addStar, POINTS_PER_STAR } from "./score";

describe("addStar", () => {
  it("gives points for a star", () => {
    expect(addStar(0)).toBe(POINTS_PER_STAR);
  });

  it("adds on top of the score you already have", () => {
    expect(addStar(30)).toBe(30 + POINTS_PER_STAR);
  });
});

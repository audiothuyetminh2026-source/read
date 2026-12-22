import { describe, expect, it } from "vitest";
import { metresToMillimetres, millimetresToMetres, slabAreaSquareMetres, validateWall } from "../src/index.js";
import type { Wall } from "../src/index.js";

describe("units", () => {
  it("converts metres and millimetres", () => {
    expect(metresToMillimetres(2.75)).toBe(2750);
    expect(millimetresToMetres(2750)).toBe(2.75);
  });

  it("rejects invalid dimensions", () => {
    expect(() => metresToMillimetres(-1)).toThrow(RangeError);
    expect(() => millimetresToMetres(Number.NaN)).toThrow(RangeError);
  });
});

describe("BIM geometry", () => {
  it("calculates a 5m by 4m slab area", () => {
    expect(slabAreaSquareMetres({
      boundary: [{ x: 0, y: 0 }, { x: 5000, y: 0 }, { x: 5000, y: 4000 }, { x: 0, y: 4000 }]
    })).toBe(20);
  });

  it("flags an opening that extends beyond the wall", () => {
    const wall: Wall = {
      id: "W-01", kind: "wall", levelId: "L1",
      start: { x: 0, y: 0 }, end: { x: 4000, y: 0 },
      thickness: 150, height: 3000,
      openings: [{ id: "D-01", kind: "door", offset: 3500, width: 900, sillHeight: 0, height: 2100 }]
    };
    expect(validateWall(wall).some(issue => issue.code === "wall.opening.outside")).toBe(true);
  });

  it("accepts a valid wall with a door opening", () => {
    const wall: Wall = {
      id: "W-02", kind: "wall", levelId: "L1",
      start: { x: 0, y: 0 }, end: { x: 5000, y: 0 },
      thickness: 150, height: 3000,
      openings: [{ id: "D-02", kind: "door", offset: 1000, width: 900, sillHeight: 0, height: 2100 }]
    };
    expect(validateWall(wall)).toEqual([]);
  });
});

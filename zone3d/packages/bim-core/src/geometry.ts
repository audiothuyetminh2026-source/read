import type { Slab } from "./model.js";

/** Absolute polygon area in square metres, using the shoelace formula. */
export function slabAreaSquareMetres(slab: Pick<Slab, "boundary">): number {
  const points = slab.boundary;
  if (points.length < 3) return 0;
  let twiceArea = 0;
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    twiceArea += a.x * b.y - b.x * a.y;
  }
  return Math.abs(twiceArea) / 2 / 1_000_000;
}

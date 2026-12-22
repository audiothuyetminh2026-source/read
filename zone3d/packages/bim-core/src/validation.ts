import type { BuildingElement, Wall } from "./model.js";
import { assertFinitePositive } from "./units.js";

export interface ValidationIssue {
  code: string;
  message: string;
  elementId?: string;
}

export function validateWall(wall: Wall): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const length = Math.hypot(wall.end.x - wall.start.x, wall.end.y - wall.start.y);

  if (!wall.id.trim()) issues.push({ code: "wall.id.empty", message: "Wall ID is required." });
  if (!wall.levelId.trim()) issues.push({ code: "wall.level.empty", message: "Wall must belong to a level.", elementId: wall.id });
  if (!Number.isFinite(length) || length <= 0) {
    issues.push({ code: "wall.baseline.invalid", message: "Wall baseline must have a positive finite length.", elementId: wall.id });
    return issues;
  }

  for (const [field, value] of [["thickness", wall.thickness], ["height", wall.height]] as const) {
    try { assertFinitePositive(value, field); }
    catch { issues.push({ code: `wall.${field}.invalid`, message: `Wall ${field} must be greater than zero.`, elementId: wall.id }); }
  }

  const openingIds = new Set<string>();
  for (const opening of wall.openings) {
    if (!opening.id.trim() || openingIds.has(opening.id)) {
      issues.push({ code: "wall.opening.id", message: "Opening IDs must be non-empty and unique within a wall.", elementId: wall.id });
    }
    openingIds.add(opening.id);
    if (![opening.offset, opening.width, opening.sillHeight, opening.height].every(Number.isFinite)) {
      issues.push({ code: "wall.opening.nonfinite", message: "Opening dimensions must be finite.", elementId: wall.id });
      continue;
    }
    if (opening.offset < 0 || opening.width <= 0 || opening.sillHeight < 0 || opening.height <= 0) {
      issues.push({ code: "wall.opening.dimensions", message: "Opening offset/sill must be non-negative and width/height must be positive.", elementId: wall.id });
    }
    if (opening.offset + opening.width > length) {
      issues.push({ code: "wall.opening.outside", message: "Opening extends beyond the wall baseline.", elementId: wall.id });
    }
    if (opening.sillHeight + opening.height > wall.height) {
      issues.push({ code: "wall.opening.too_tall", message: "Opening extends above the wall height.", elementId: wall.id });
    }
  }
  return issues;
}

export function validateElement(element: BuildingElement): ValidationIssue[] {
  if (element.kind === "wall") return validateWall(element);
  const issues: ValidationIssue[] = [];
  if (!element.id.trim()) issues.push({ code: "slab.id.empty", message: "Slab ID is required." });
  if (!element.levelId.trim()) issues.push({ code: "slab.level.empty", message: "Slab must belong to a level.", elementId: element.id });
  try { assertFinitePositive(element.thickness, "slab thickness"); }
  catch { issues.push({ code: "slab.thickness.invalid", message: "Slab thickness must be greater than zero.", elementId: element.id }); }
  if (element.boundary.length < 3) {
    issues.push({ code: "slab.boundary.too_small", message: "Slab boundary needs at least three points.", elementId: element.id });
  } else if (element.boundary.some(p => !Number.isFinite(p.x) || !Number.isFinite(p.y))) {
    issues.push({ code: "slab.boundary.nonfinite", message: "Slab boundary coordinates must be finite.", elementId: element.id });
  }
  return issues;
}

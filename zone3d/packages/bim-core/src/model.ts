import type { Millimetres } from "./units.js";

export type ElementId = string;
export type LevelId = string;

export interface Level {
  id: LevelId;
  name: string;
  elevation: Millimetres;
}

export interface WallOpening {
  id: ElementId;
  kind: "door" | "window" | "generic";
  /** Distance from wall start along its baseline. */
  offset: Millimetres;
  width: Millimetres;
  sillHeight: Millimetres;
  height: Millimetres;
}

export interface Wall {
  id: ElementId;
  kind: "wall";
  levelId: LevelId;
  start: { x: Millimetres; y: Millimetres };
  end: { x: Millimetres; y: Millimetres };
  thickness: Millimetres;
  height: Millimetres;
  materialId?: string;
  openings: WallOpening[];
}

export interface Slab {
  id: ElementId;
  kind: "slab";
  levelId: LevelId;
  boundary: Array<{ x: Millimetres; y: Millimetres }>;
  thickness: Millimetres;
  materialId?: string;
}

export type BuildingElement = Wall | Slab;

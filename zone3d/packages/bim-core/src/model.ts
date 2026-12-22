import type { Millimetres } from "./units.js";

export type ElementId = string;
export type LevelId = string;
export type Point2 = { x: Millimetres; y: Millimetres };
export type Point3 = Point2 & { z: Millimetres };
export interface Level { id: LevelId; name: string; elevation: Millimetres; }
export interface WallOpening { id: ElementId; kind: "door" | "window" | "generic"; offset: Millimetres; width: Millimetres; sillHeight: Millimetres; height: Millimetres; }
export interface Wall { id: ElementId; kind: "wall"; levelId: LevelId; start: Point2; end: Point2; thickness: Millimetres; height: Millimetres; materialId?: string; openings: WallOpening[]; }
export interface Slab { id: ElementId; kind: "slab"; levelId: LevelId; boundary: Point2[]; thickness: Millimetres; materialId?: string; }
export interface Column { id: ElementId; kind: "column"; levelId: LevelId; position: Point2; shape: "rectangular" | "circular"; width: Millimetres; depth: Millimetres; height: Millimetres; materialId?: string; }
export interface Door { id: ElementId; kind: "door"; levelId: LevelId; hostWallId: ElementId; openingId: ElementId; width: Millimetres; height: Millimetres; thickness: Millimetres; swing: "left" | "right" | "double" | "sliding"; }
export interface Window { id: ElementId; kind: "window"; levelId: LevelId; hostWallId: ElementId; openingId: ElementId; width: Millimetres; height: Millimetres; sillHeight: Millimetres; frameDepth: Millimetres; }
export interface Stair { id: ElementId; kind: "stair"; levelId: LevelId; start: Point2; end: Point2; width: Millimetres; rise: Millimetres; run: Millimetres; riserCount: number; treadDepth: Millimetres; }
export interface Elevator { id: ElementId; kind: "elevator"; levelId: LevelId; position: Point2; width: Millimetres; depth: Millimetres; shaftWidth: Millimetres; shaftDepth: Millimetres; capacityKg: number; stops: LevelId[]; }
export interface Room { id: ElementId; kind: "room"; levelId: LevelId; name: string; boundary: Point2[]; ceilingHeight: Millimetres; }
export type FurnitureCategory = "table" | "chair" | "bed" | "sofa" | "sanitary" | "cabinet" | "appliance" | "lighting";
export interface Furniture { id: ElementId; kind: "furniture"; levelId: LevelId; catalogItemId: string; category: FurnitureCategory; position: Point3; rotationDegrees: number; width: Millimetres; depth: Millimetres; height: Millimetres; }
export type BuildingElement = Wall | Slab | Column | Door | Window | Stair | Elevator | Room | Furniture;

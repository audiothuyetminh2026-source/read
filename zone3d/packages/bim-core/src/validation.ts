import type { BuildingElement, Column, Door, Elevator, Furniture, Room, Slab, Stair, Wall, Window } from "./model.js";
import { assertFinitePositive } from "./units.js";
export interface ValidationIssue { code: string; message: string; elementId?: string; }
const positive = (v: number, field: string, id: string): ValidationIssue[] => {
  try { assertFinitePositive(v, field); return []; }
  catch { return [{ code: `dimension.${field}.invalid`, message: `${field} must be finite and greater than zero.`, elementId: id }]; }
};
const validPolygon = (points: Array<{x:number;y:number}>) => points.length >= 3 && points.every(p => Number.isFinite(p.x) && Number.isFinite(p.y)) && Math.abs(points.reduce((s,p,i)=>s+p.x*points[(i+1)%points.length].y-points[(i+1)%points.length].x*p.y,0)) > 1e-6;
export function validateWall(w: Wall): ValidationIssue[] {
 const issues: ValidationIssue[]=[]; const length=Math.hypot(w.end.x-w.start.x,w.end.y-w.start.y);
 if(!w.id.trim()) issues.push({code:"wall.id.empty",message:"Wall ID is required."});
 if(!w.levelId.trim()) issues.push({code:"wall.level.empty",message:"Wall level is required.",elementId:w.id});
 if(!Number.isFinite(length)||length<=0) issues.push({code:"wall.baseline.invalid",message:"Wall baseline must have positive finite length.",elementId:w.id});
 issues.push(...positive(w.thickness,"wall.thickness",w.id),...positive(w.height,"wall.height",w.id));
 const ids=new Set<string>();
 for(const o of w.openings??[]){
  if(!o.id.trim()||ids.has(o.id)) issues.push({code:"wall.opening.id",message:"Opening IDs must be unique and non-empty.",elementId:w.id}); ids.add(o.id);
  if(![o.offset,o.width,o.sillHeight,o.height].every(Number.isFinite)||o.offset<0||o.width<=0||o.sillHeight<0||o.height<=0) issues.push({code:"wall.opening.dimensions",message:"Opening dimensions are invalid.",elementId:w.id});
  if(o.offset+o.width>length) issues.push({code:"wall.opening.outside",message:"Opening extends beyond wall.",elementId:w.id});
  if(o.sillHeight+o.height>w.height) issues.push({code:"wall.opening.too_tall",message:"Opening extends above wall.",elementId:w.id});
 }
 return issues;
}
export function validateSlab(s:Slab):ValidationIssue[]{const i:ValidationIssue[]=[]; if(!s.levelId.trim())i.push({code:"slab.level.empty",message:"Slab level is required.",elementId:s.id}); i.push(...positive(s.thickness,"slab.thickness",s.id)); if(!validPolygon(s.boundary))i.push({code:"slab.boundary.invalid",message:"Slab boundary must be a finite, non-degenerate polygon.",elementId:s.id}); return i;}
export function validateColumn(c:Column):ValidationIssue[]{const i:ValidationIssue[]=[]; i.push(...positive(c.width,"column.width",c.id),...positive(c.depth,"column.depth",c.id),...positive(c.height,"column.height",c.id)); if(c.shape==="circular"&&c.width!==c.depth)i.push({code:"column.circular.dimensions",message:"Circular column width and depth must match.",elementId:c.id}); return i;}
export function validateDoor(d:Door):ValidationIssue[]{return [...positive(d.width,"door.width",d.id),...positive(d.height,"door.height",d.id),...positive(d.thickness,"door.thickness",d.id)];}
export function validateWindow(w:Window):ValidationIssue[]{return [...positive(w.width,"window.width",w.id),...positive(w.height,"window.height",w.id),...positive(w.frameDepth,"window.frameDepth",w.id),...(w.sillHeight<0?[{code:"window.sill.invalid",message:"Window sill height cannot be negative.",elementId:w.id}]:[])];}
export function validateStair(s:Stair):ValidationIssue[]{const i:ValidationIssue[]=[]; i.push(...positive(s.width,"stair.width",s.id),...positive(s.rise,"stair.rise",s.id),...positive(s.run,"stair.run",s.id),...positive(s.treadDepth,"stair.treadDepth",s.id)); if(!Number.isInteger(s.riserCount)||s.riserCount<1)i.push({code:"stair.risers.invalid",message:"Riser count must be a positive integer.",elementId:s.id}); if(s.riserCount>0&&Math.abs(s.rise/s.riserCount-180)>80)i.push({code:"stair.riser.comfort",message:"Riser height is outside the usual 100–260 mm range.",elementId:s.id}); return i;}
export function validateElevator(e:Elevator):ValidationIssue[]{const i:ValidationIssue[]=[]; i.push(...positive(e.width,"elevator.width",e.id),...positive(e.depth,"elevator.depth",e.id),...positive(e.shaftWidth,"elevator.shaftWidth",e.id),...positive(e.shaftDepth,"elevator.shaftDepth",e.id)); if(e.shaftWidth<e.width||e.shaftDepth<e.depth)i.push({code:"elevator.shaft.too_small",message:"Elevator shaft must contain the car.",elementId:e.id}); if(!Number.isFinite(e.capacityKg)||e.capacityKg<=0)i.push({code:"elevator.capacity.invalid",message:"Elevator capacity must be positive.",elementId:e.id}); if(e.stops.length<1)i.push({code:"elevator.stops.empty",message:"Elevator needs at least one served level.",elementId:e.id}); return i;}
export function validateRoom(r:Room):ValidationIssue[]{const i:ValidationIssue[]=[]; if(!r.name.trim())i.push({code:"room.name.empty",message:"Room name is required.",elementId:r.id}); if(!validPolygon(r.boundary))i.push({code:"room.boundary.invalid",message:"Room boundary must be a finite, non-degenerate polygon.",elementId:r.id}); i.push(...positive(r.ceilingHeight,"room.ceilingHeight",r.id)); return i;}
export function validateFurniture(f:Furniture):ValidationIssue[]{const i:ValidationIssue[]=[]; if(!f.catalogItemId.trim())i.push({code:"furniture.catalog.missing",message:"Furniture must reference a catalog item.",elementId:f.id}); i.push(...positive(f.width,"furniture.width",f.id),...positive(f.depth,"furniture.depth",f.id),...positive(f.height,"furniture.height",f.id)); if(!Number.isFinite(f.rotationDegrees))i.push({code:"furniture.rotation.invalid",message:"Furniture rotation must be finite.",elementId:f.id}); return i;}
export function validateElement(e:BuildingElement):ValidationIssue[]{switch(e.kind){case"wall":return validateWall(e);case"slab":return validateSlab(e);case"column":return validateColumn(e);case"door":return validateDoor(e);case"window":return validateWindow(e);case"stair":return validateStair(e);case"elevator":return validateElevator(e);case"room":return validateRoom(e);case"furniture":return validateFurniture(e);}}

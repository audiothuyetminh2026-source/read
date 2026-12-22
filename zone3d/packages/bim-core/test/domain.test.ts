import {describe,expect,it} from "vitest";
import {ARCHITECTURE_CATALOG,searchCatalog,validateElement} from "../src/index.js";
import type {BuildingElement} from "../src/index.js";
const valid:BuildingElement[]=[
{id:"C1",kind:"column",levelId:"L1",position:{x:0,y:0},shape:"rectangular",width:300,depth:300,height:3000},
{id:"D1",kind:"door",levelId:"L1",hostWallId:"W1",openingId:"O1",width:900,height:2100,thickness:40,swing:"left"},
{id:"WIN1",kind:"window",levelId:"L1",hostWallId:"W1",openingId:"O2",width:1200,height:1200,sillHeight:900,frameDepth:80},
{id:"ST1",kind:"stair",levelId:"L1",start:{x:0,y:0},end:{x:3000,y:0},width:1000,rise:3000,run:3000,riserCount:16,treadDepth:280},
{id:"EL1",kind:"elevator",levelId:"L1",position:{x:0,y:0},width:1600,depth:1500,shaftWidth:2000,shaftDepth:1900,capacityKg:630,stops:["L1","L2"]},
{id:"R1",kind:"room",levelId:"L1",name:"Phòng ngủ",boundary:[{x:0,y:0},{x:4000,y:0},{x:4000,y:3500},{x:0,y:3500}],ceilingHeight:3000},
{id:"F1",kind:"furniture",levelId:"L1",catalogItemId:"furn.bed.double.1600",category:"bed",position:{x:1000,y:1000,z:0},rotationDegrees:0,width:1600,depth:2000,height:550}
];
describe("architectural elements",()=>{it.each(valid)("accepts valid $kind",e=>expect(validateElement(e)).toEqual([]));it("rejects undersized elevator shaft",()=>expect(validateElement({...valid[4],shaftWidth:1000}).some(x=>x.code==="elevator.shaft.too_small")).toBe(true));it("rejects degenerate room polygon",()=>expect(validateElement({...valid[5],boundary:[{x:0,y:0},{x:1000,y:0},{x:2000,y:0}]}).some(x=>x.code==="room.boundary.invalid")).toBe(true));it("rejects furniture without catalog reference",()=>expect(validateElement({...valid[6],catalogItemId:""}).some(x=>x.code==="furniture.catalog.missing")).toBe(true));});
describe("architecture catalog",()=>{it("contains real furniture categories rather than placeholder boxes",()=>{expect(ARCHITECTURE_CATALOG.length).toBeGreaterThanOrEqual(8);expect(searchCatalog("sofa")[0]?.geometry).toBe("sofa");expect(searchCatalog("", "sanitary")).toHaveLength(2);});});

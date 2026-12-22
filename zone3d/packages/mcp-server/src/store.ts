import {mkdir,readFile,writeFile} from "node:fs/promises";
import {dirname} from "node:path";
import type {BuildingElement} from "@zone3d/bim-core";
import {validateElement} from "@zone3d/bim-core";
export class ProjectStore {
 private elements=new Map<string,BuildingElement>();
 constructor(private readonly filePath=process.env.ZONE3D_PROJECT_FILE??"./zone3d-project.json") {}
 async load(){try{const raw=await readFile(this.filePath,"utf8");const parsed=JSON.parse(raw) as BuildingElement[];for(const e of parsed)this.elements.set(e.id,e);}catch(e){if((e as NodeJS.ErrnoException).code!=="ENOENT")throw e;await this.persist();}}
 private async persist(){await mkdir(dirname(this.filePath),{recursive:true});await writeFile(this.filePath,JSON.stringify([...this.elements.values()],null,2),"utf8");}
 list(){return [...this.elements.values()];}
 get(id:string){return this.elements.get(id);}
 async create(element:BuildingElement){if(this.elements.has(element.id))throw new Error("Element already exists: "+element.id);const issues=validateElement(element);if(issues.length)throw new Error(JSON.stringify(issues));this.elements.set(element.id,element);await this.persist();return element;}
 async update(id:string,patch:Record<string,unknown>){const current=this.elements.get(id);if(!current)throw new Error("Element not found: "+id);if(patch.id!==undefined&&patch.id!==id)throw new Error("Element ID cannot be changed.");const next={...current,...patch} as BuildingElement;const issues=validateElement(next);if(issues.length)throw new Error(JSON.stringify(issues));this.elements.set(id,next);await this.persist();return next;}
 async delete(id:string){if(!this.elements.has(id))throw new Error("Element not found: "+id);this.elements.delete(id);await this.persist();return {deletedId:id};}
 async placeFurniture(args:{id:string;levelId:string;catalogItemId:string;x:number;y:number;z?:number;rotationDegrees?:number}) {
 const {ARCHITECTURE_CATALOG}=await import("@zone3d/bim-core");const item=ARCHITECTURE_CATALOG.find(x=>x.id===args.catalogItemId);if(!item)throw new Error("Catalog item not found: "+args.catalogItemId);
 return this.create({id:args.id,kind:"furniture",levelId:args.levelId,catalogItemId:item.id,category:item.category,position:{x:args.x,y:args.y,z:args.z??0},rotationDegrees:args.rotationDegrees??0,width:item.width,depth:item.depth,height:item.height});
 }
}
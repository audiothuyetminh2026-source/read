import type { FurnitureCategory } from "./model.js";
export interface CatalogItem { id:string; name:string; category:FurnitureCategory; manufacturer:string; width:number; depth:number; height:number; geometry:"table"|"chair"|"bed"|"sofa"|"toilet"|"basin"|"cabinet"|"appliance"|"light"; }
export const ARCHITECTURE_CATALOG: readonly CatalogItem[] = [
 {id:"furn.table.dining.1600",name:"Bàn ăn 6 ghế 1600",category:"table",manufacturer:"Zone3D Generic",width:1600,depth:900,height:750,geometry:"table"},
 {id:"furn.chair.dining",name:"Ghế ăn tựa lưng",category:"chair",manufacturer:"Zone3D Generic",width:480,depth:520,height:850,geometry:"chair"},
 {id:"furn.bed.double.1600",name:"Giường đôi 1600",category:"bed",manufacturer:"Zone3D Generic",width:1600,depth:2000,height:550,geometry:"bed"},
 {id:"furn.sofa.3seat",name:"Sofa 3 chỗ",category:"sofa",manufacturer:"Zone3D Generic",width:2100,depth:900,height:850,geometry:"sofa"},
 {id:"furn.sanitary.toilet",name:"Bồn cầu 2 khối",category:"sanitary",manufacturer:"Zone3D Generic",width:380,depth:700,height:760,geometry:"toilet"},
 {id:"furn.sanitary.basin",name:"Lavabo đặt bàn",category:"sanitary",manufacturer:"Zone3D Generic",width:600,depth:480,height:180,geometry:"basin"},
 {id:"furn.cabinet.wardrobe",name:"Tủ áo 2 cánh",category:"cabinet",manufacturer:"Zone3D Generic",width:1200,depth:600,height:2200,geometry:"cabinet"},
 {id:"furn.appliance.fridge",name:"Tủ lạnh 2 cánh",category:"appliance",manufacturer:"Zone3D Generic",width:900,depth:750,height:1800,geometry:"appliance"},
 {id:"furn.light.ceiling",name:"Đèn ốp trần",category:"lighting",manufacturer:"Zone3D Generic",width:300,depth:300,height:80,geometry:"light"}
] as const;
export function searchCatalog(query:string, category?:FurnitureCategory):CatalogItem[]{const q=query.trim().toLocaleLowerCase();return ARCHITECTURE_CATALOG.filter(x=>(!category||x.category===category)&&(!q||x.name.toLocaleLowerCase().includes(q)||x.id.includes(q)||x.category.includes(q)));}

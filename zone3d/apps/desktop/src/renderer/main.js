import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import "./style.css";
import { ZONE3D_TOOL_ICONS } from "../tool-icons.js";

const app = document.querySelector("#app");
app.innerHTML = `
  <header class="glass top"><b class="logo">Z</b><div><strong>Zone3D</strong><small>THIẾT KẾ KIẾN TRÚC & NỘI THẤT</small></div><nav class="menu"><button data-menu="Tệp">Tệp</button><button data-menu="Chỉnh sửa">Chỉnh sửa</button><button data-menu="Hiển thị">Hiển thị</button><button data-menu="Cửa sổ">Cửa sổ</button><button data-menu="Trợ giúp">Trợ giúp</button></nav><button id="save">Lưu bản vẽ</button><button id="check">Kiểm tra cập nhật</button></header>
  <nav class="glass toolbar" id="toolbar">
  <section><b>Điều hướng</b><button class="tool active" data-tool="select" title="Chọn đối tượng"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['chon']}" alt="chon" draggable="false"/><small>Chọn</small></button><button class="tool" data-tool="move" title="Di chuyển đối tượng"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['di-chuyen']}" alt="di-chuyen" draggable="false"/><small>Di chuyển</small></button><button class="tool" data-tool="rotate" title="Xoay đối tượng"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['xoay']}" alt="xoay" draggable="false"/><small>Xoay</small></button><button class="tool" data-tool="zoom" title="Thu phóng khung nhìn"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['thu-phong']}" alt="thu-phong" draggable="false"/><small>Thu phóng</small></button></section>
  <section><b>Kết cấu</b><button class="tool" data-tool="wall" title="Vẽ tường bằng hai điểm"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['ve-tuong']}" alt="ve-tuong" draggable="false"/><small>Vẽ tường</small></button><button class="tool" data-tool="floor" title="Vẽ sàn bằng hai góc"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['ve-san']}" alt="ve-san" draggable="false"/><small>Vẽ sàn</small></button><button class="tool" data-tool="column" title="Đặt cột"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['cot']}" alt="cot" draggable="false"/><small>Cột</small></button><button class="tool" data-tool="beam" title="Vẽ dầm bằng hai điểm"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['dam']}" alt="dam" draggable="false"/><small>Dầm</small></button><button class="tool" data-tool="door" title="Đặt cửa đi"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['cua-di']}" alt="cua-di" draggable="false"/><small>Cửa đi</small></button><button class="tool" data-tool="window" title="Đặt cửa sổ"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['cua-so']}" alt="cua-so" draggable="false"/><small>Cửa sổ</small></button><button class="tool" data-tool="stairs" title="Đặt cầu thang"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['cau-thang']}" alt="cau-thang" draggable="false"/><small>Cầu thang</small></button><button class="tool" data-tool="elevator" title="Đặt thang máy"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['thang-may']}" alt="thang-may" draggable="false"/><small>Thang máy</small></button><button class="tool" data-tool="roof" title="Đặt mái"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['mai']}" alt="mai" draggable="false"/><small>Mái</small></button><button class="tool" data-tool="room" title="Vẽ phòng bằng hai góc"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['phong']}" alt="phong" draggable="false"/><small>Phòng</small></button></section>
  <section><b>Thao tác</b><button class="tool" data-tool="measure" title="Đo khoảng cách giữa hai điểm"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['do-kich-thuoc']}" alt="do-kich-thuoc" draggable="false"/><small>Đo kích thước</small></button><button class="tool" data-tool="import" title="Chèn file 3D từ máy tính"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['chen-vat-dung']}" alt="chen-vat-dung" draggable="false"/><small>Chèn file 3D</small></button><button class="tool" data-tool="delete" title="Xóa đối tượng"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['xoa']}" alt="xoa" draggable="false"/><small>Xóa</small></button><button class="tool" data-tool="undo" title="Hoàn tác"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['hoan-tac']}" alt="hoan-tac" draggable="false"/><small>Hoàn tác</small></button><button class="tool" data-tool="redo" title="Làm lại"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['lam-lai']}" alt="lam-lai" draggable="false"/><small>Làm lại</small></button><button class="tool" data-tool="save" title="Lưu bản vẽ"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['luu']}" alt="luu" draggable="false"/><small>Lưu</small></button><button class="tool" data-tool="open" title="Mở GLB/OBJ/FBX"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['mo']}" alt="mo" draggable="false"/><small>Mở</small></button><button class="tool" data-tool="export" title="Xuất GLB"><img class="tool-icon" src="${ZONE3D_TOOL_ICONS['xuat-file']}" alt="xuat-file" draggable="false"/><small>Xuất file</small></button></section></nav>
  <input id="open-file" type="file" accept=".glb,.obj,.fbx" hidden><div id="menu-toast" class="glass menu-toast hidden"></div>
  <aside class="glass side help"><h2>Hướng dẫn vẽ</h2><p>1. Chọn công cụ trên thanh công cụ.</p><p>2. Bấm điểm đầu, sau đó bấm điểm cuối trong khung 3D.</p><p><b>Esc</b>: hủy thao tác đang vẽ.</p><p><b>Enter</b>: kết thúc thao tác.</p><p>Cột, cửa, cầu thang, thang máy và mái: bấm một điểm để tạo hình.</p></aside>
  <main id="view"><span class="glass tag">MÔ HÌNH 3D · ZONE3D</span></main>
  <aside class="glass right"><h2>Thuộc tính</h2><p id="selected">Chưa chọn vật thể</p><label><input id="automatic" type="checkbox"> Tự động kiểm tra cập nhật</label><p>Kiểm tra khi mở ứng dụng và mỗi 6 giờ.</p></aside>
  <div id="modal" class="modal hidden"><section class="glass dialog"><small>ZONE3D UPDATE CENTER</small><h1>Đã có phiên bản Zone3D mới</h1><p>Hiện tại: <b id="old"></b>　Mới: <b id="new"></b></p><pre id="notes"></pre><p id="status"></p><footer><button id="later">Để sau</button><button id="details">Xem chi tiết</button><button id="install">Cập nhật ngay</button></footer></section></div>
  <div id="toast" class="toast hidden"></div>`;

const host = document.querySelector("#view");
const scene = new T.Scene();
scene.background = new T.Color("#080d1c");
scene.fog = new T.Fog("#080d1c", 40, 170);
const camera = new T.PerspectiveCamera(45, 1, 0.1, 3000);
camera.position.set(14, 12, 18);
const renderer3d = new T.WebGLRenderer({ antialias: true });
renderer3d.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer3d.shadowMap.enabled = true;
renderer3d.shadowMap.type = T.PCFSoftShadowMap;
host.append(renderer3d.domElement);
const controls = new OrbitControls(camera, renderer3d.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
scene.add(new T.HemisphereLight("#d5f1ff", "#1c2440", 2));
const light = new T.DirectionalLight("#fff", 3);
light.position.set(8, 18, 10);
light.castShadow = true;
scene.add(light);
const grid = new T.GridHelper(100, 100, "#35e8ff", "#294057");
scene.add(grid);
const floor = new T.Mesh(new T.PlaneGeometry(100, 100), new T.ShadowMaterial({ opacity: 0.22 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Chỉ nhóm hình học thiết kế được xuất ra tệp, không kèm lưới, sàn hay đèn dựng cảnh.
const drawingRoot = new T.Group();
drawingRoot.name = "Zone3D Drawing";
scene.add(drawingRoot);
const objects = [];
let selected = null;
let update = null;
let drawingDirty = false;

function resize() {
  camera.aspect = host.clientWidth / host.clientHeight;
  camera.updateProjectionMatrix();
  renderer3d.setSize(host.clientWidth, host.clientHeight);
}
new ResizeObserver(resize).observe(host);
resize();

function loop() {
  requestAnimationFrame(loop);
  controls.update();
  const distance = camera.position.distanceTo(controls.target);
  grid.material.transparent = true;
  grid.material.opacity = T.MathUtils.clamp(1.1 - distance / 90, 0.12, 0.6);
  renderer3d.render(scene, camera);
}
loop();

function toast(message) {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.remove("hidden");
  setTimeout(() => element.classList.add("hidden"), 3500);
}


async function saveDrawing() {
  if (selected?.userData.outline) {
    selected.remove(selected.userData.outline);
  }
  try {
    const exporter = new GLTFExporter();
    const binary = await exporter.parseAsync(drawingRoot, { binary: true, onlyVisible: true });
    const result = await window.zone3d.saveDrawing(new Uint8Array(binary));
    if (result?.saved) {
      drawingDirty = false;
      await window.zone3d.setDrawingDirty(false);
      toast("Đã lưu bản vẽ Zone3D dạng GLB.");
      return true;
    }
    return false;
  } finally {
    if (selected?.geometry && !selected.userData.outline) {
      const outline = new T.LineSegments(
        new T.EdgesGeometry(selected.geometry),
        new T.LineBasicMaterial({ color: "#35e8ff" })
      );
      selected.add(outline);
      selected.userData.outline = outline;
    }
  }
}


function setDirty(){drawingDirty=true;void window.zone3d.setDrawingDirty(true);}
function addSceneObject(object){
 drawingRoot.add(object);if(!objects.includes(object))objects.push(object);
 const action={undo(){drawingRoot.remove(object);const i=objects.indexOf(object);if(i>=0)objects.splice(i,1);},redo(){drawingRoot.add(object);if(!objects.includes(object))objects.push(object);}};
 undoStack.push(action);redoStack.length=0;setDirty();return object;
}
function makeBox(name, x,y,z,w,h,d,color="#78cde2"){
 const mesh=new T.Mesh(new T.BoxGeometry(Math.max(.1,w),Math.max(.1,h),Math.max(.1,d)),new T.MeshStandardMaterial({color,roughness:.7}));
 mesh.name=name;mesh.position.set(x,y+h/2,z);mesh.castShadow=true;mesh.receiveShadow=true;mesh.scale.setScalar(.015);addSceneObject(mesh);const started=performance.now();const reveal=()=>{const t=Math.min(1,(performance.now()-started)/320);const eased=1-Math.pow(1-t,3);mesh.scale.setScalar(.015+.985*eased);if(t<1)requestAnimationFrame(reveal);else mesh.scale.setScalar(1);};requestAnimationFrame(reveal);setDirty();return mesh;
}
function worldPoint(event){
 const r=renderer3d.domElement.getBoundingClientRect();const p=new T.Vector2((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);
 const ray=new T.Raycaster();ray.setFromCamera(p,camera);const out=new T.Vector3();return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),out);
}
let firstPoint=null;let tool="select";const undoStack=[],redoStack=[];
function activateTool(next){
 if(next==="undo"){const action=undoStack.pop();if(action){action.undo();redoStack.push(action);setDirty();}return;}
 if(next==="redo"){const action=redoStack.pop();if(action){action.redo();undoStack.push(action);setDirty();}return;}
 if(next==="delete"){if(selected){const object=selected;const parent=object.parent;const index=objects.indexOf(object);const action={undo(){if(parent)parent.add(object);if(index>=0&&!objects.includes(object))objects.splice(Math.min(index,objects.length),0,object);},redo(){object.parent?.remove(object);const i=objects.indexOf(object);if(i>=0)objects.splice(i,1);}};action.redo();undoStack.push(action);redoStack.length=0;selected=null;document.querySelector("#selected").textContent="Chưa chọn vật thể";setDirty();}return;}
 if(next==="save"||next==="export"){saveDrawing().catch(e=>toast(String(e)));return;}
 if(next==="open"||next==="import"){document.querySelector("#open-file").click();return;}
 if(next==="zoom"){camera.position.multiplyScalar(.8);controls.update();return;}
 
 tool=next;firstPoint=null;document.querySelectorAll(".tool").forEach(b=>b.classList.toggle("active",b.dataset.tool===next));
 const messages={wall:"Nhấp hai điểm để vẽ tường.",floor:"Nhấp hai góc để tạo sàn.",beam:"Nhấp hai điểm để tạo dầm.",room:"Nhấp hai góc để tạo phòng.",measure:"Nhấp hai điểm để đo.",column:"Nhấp vị trí đặt cột.",door:"Nhấp vị trí đặt cửa.",window:"Nhấp vị trí đặt cửa sổ.",stairs:"Nhấp vị trí đặt cầu thang.",elevator:"Nhấp vị trí đặt thang máy.",roof:"Nhấp vị trí đặt mái."};if(messages[next])toast(messages[next]);
}
document.querySelectorAll(".tool").forEach(b=>b.addEventListener("click",()=>activateTool(b.dataset.tool)));
renderer3d.domElement.addEventListener("pointerdown",event=>{
 const p=worldPoint(event);
 if(["wall","floor","beam","room","measure"].includes(tool)){
  if(!p)return;if(!firstPoint){firstPoint=p;toast("Đã lấy điểm đầu, nhấp điểm thứ hai.");return;}
  const a=firstPoint,b=p;firstPoint=null;const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),cx=(a.x+b.x)/2,cz=(a.z+b.z)/2;
  if(tool==="wall"||tool==="beam"){const m=makeBox(tool==="wall"?"Tường":"Dầm",cx,tool==="wall"?0:2.8,cz,len,tool==="wall"?2.8:.3,tool==="wall"?.18:.3);m.rotation.y=-Math.atan2(dz,dx);}
  if(tool==="floor")makeBox("Sàn",cx,.02,cz,Math.max(.2,Math.abs(dx)),.08,Math.max(.2,Math.abs(dz)),"#8aa7b8");
  if(tool==="room"){const w=Math.max(.2,Math.abs(dx)),d=Math.max(.2,Math.abs(dz));const room=new T.Group();room.name="Phòng";const mat=new T.MeshStandardMaterial({color:"#8b7de8",roughness:.75});const parts=[[w,.08,d,cx,.06,cz],[w,2.8,.12,cx,1.4,cz-d/2],[w,2.8,.12,cx,1.4,cz+d/2],[.12,2.8,d,cx-w/2,1.4,cz],[.12,2.8,d,cx+w/2,1.4,cz]];for(const [pw,ph,pd,px,py,pz] of parts){const part=new T.Mesh(new T.BoxGeometry(pw,ph,pd),mat);part.position.set(px,py,pz);part.castShadow=true;part.receiveShadow=true;room.add(part);}addSceneObject(room);toast("Đã tạo phòng có sàn và bốn vách.");}
  if(tool==="measure"){const line=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color:"#ff5bd6"}));line.name="Đường đo";addSceneObject(line);toast("Khoảng cách: "+len.toFixed(2)+" m");}return;
 }
 if(["column","door","window","stairs","elevator","roof"].includes(tool)){if(!p)return;const x=p.x,z=p.z;let obj;
  if(tool==="column")obj=makeBox("Cột",x,0,z,.35,3,.35,"#d7a7ff");
  if(tool==="door")obj=makeBox("Cửa đi",x,0,z,.95,2.1,.12,"#b9855b");
  if(tool==="window")obj=makeBox("Cửa sổ",x,1,z,.12,1.1,1.5,"#55c9ee");
  if(tool==="stairs"){obj=new T.Group();obj.name="Cầu thang";for(let i=0;i<8;i++){const step=new T.Mesh(new T.BoxGeometry(2,.18,.32),new T.MeshStandardMaterial({color:"#9daec4"}));step.position.set(x,.12+i*.2,z-i*.32);obj.add(step);}addSceneObject(obj);}
  if(tool==="elevator")obj=makeBox("Thang máy",x,0,z,1.8,2.8,1.8,"#8a9bb8");
  if(tool==="roof"){obj=new T.Group();obj.name="Mái";const m=new T.MeshStandardMaterial({color:"#d66c88"});const left=new T.Mesh(new T.BoxGeometry(2.4,.12,3),m);left.position.set(x-.65,2.8,z);left.rotation.z=-.35;const right=new T.Mesh(new T.BoxGeometry(2.4,.12,3),m);right.position.set(x+.65,2.8,z);right.rotation.z=.35;obj.add(left,right);addSceneObject(obj);}
  toast("Đã tạo "+({column:"cột",door:"cửa đi",window:"cửa sổ",stairs:"cầu thang",elevator:"thang máy",roof:"mái"}[tool])+" trong cảnh.");return;}

 const r=renderer3d.domElement.getBoundingClientRect();const v=new T.Vector2((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);const ray=new T.Raycaster();ray.setFromCamera(v,camera);const hit=ray.intersectObjects(objects,true)[0];selected=hit?.object||null;while(selected?.parent&&selected.parent!==drawingRoot)selected=selected.parent;document.querySelector("#selected").textContent=selected?.name||"Chưa chọn vật thể";if(selected&&tool==="move"){const target=selected;const before=target.position.clone();target.position.x+=1;const after=target.position.clone();undoStack.push({undo:()=>target.position.copy(before),redo:()=>target.position.copy(after)});redoStack.length=0;setDirty();toast("Đã di chuyển đối tượng 1 m theo trục X.");}else if(selected&&tool==="rotate"){const target=selected;const before=target.rotation.clone();target.rotation.y+=Math.PI/4;const after=target.rotation.clone();undoStack.push({undo:()=>target.rotation.copy(before),redo:()=>target.rotation.copy(after)});redoStack.length=0;setDirty();toast("Đã xoay đối tượng 45° quanh trục Y.");}
});
document.querySelector("#open-file").addEventListener("change",async e=>{const f=e.target.files?.[0];if(!f)return;try{const buf=await f.arrayBuffer();let obj;const ext=f.name.toLowerCase().split(".").pop();if(ext==="obj")obj=new OBJLoader().parse(new TextDecoder().decode(buf));else if(ext==="fbx")obj=new FBXLoader().parse(buf,"");else if(ext==="glb")obj=(await new GLTFLoader().parseAsync(buf,"")).scene;else throw new Error("Định dạng file chưa hỗ trợ.");obj.name=f.name;obj.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;}});addSceneObject(obj);toast("Đã chèn mô hình 3D: "+f.name);}catch(err){toast("Không mở được tệp: "+err);}finally{e.target.value="";}});
document.addEventListener("keydown",event=>{if(event.key==="Escape"){firstPoint=null;toast("Đã hủy thao tác vẽ.");}if(event.key==="Enter"&&firstPoint){firstPoint=null;toast("Đã kết thúc thao tác.");}});
window.zone3d.onUiAction((action)=>activateTool(action));
document.querySelectorAll(".menu button").forEach(b=>b.addEventListener("click",()=>toast(({Tệp:"Dùng Lưu, Mở hoặc Xuất file trên thanh công cụ.", "Chỉnh sửa":"Dùng Hoàn tác, Làm lại hoặc Xóa trên thanh công cụ.","Hiển thị":"Dùng chuột để xoay, pan và thu phóng khung nhìn.","Cửa sổ":"Bảng hướng dẫn và Thuộc tính đang hiển thị.","Trợ giúp":"Chọn công cụ để xem hướng dẫn thao tác."})[b.dataset.menu])));
function showUpdate(info) {
  update = info;
  document.querySelector("#old").textContent = info.currentVersion;
  document.querySelector("#new").textContent = info.latestVersion;
  document.querySelector("#notes").textContent = info.releaseNotes;
  const canInstall = Boolean(info.asset && info.sha256);
  document.querySelector("#status").textContent = canInstall
    ? "Đã tìm thấy bộ cài và mã SHA-256 để xác minh."
    : "Có thay đổi trên nhánh phát hành nhưng chưa có bộ cài Windows kèm SHA-256. Nút cài đặt sẽ bị khóa.";
  document.querySelector("#install").disabled = !canInstall;
  document.querySelector("#modal").classList.remove("hidden");
}

async function checkForUpdates(showLatest = false) {
  try {
    const info = await window.zone3d.checkUpdate();
    if (info) showUpdate(info);
    else if (showLatest) toast("Zone3D đang ở phiên bản mới nhất.");
  } catch (error) {
    if (showLatest) toast("Chưa thể kiểm tra cập nhật. Vui lòng thử lại sau.");
    console.error("Zone3D update check failed", error);
  }
}

const automaticToggle = document.querySelector("#automatic");
automaticToggle.checked = localStorage.getItem("zone3d.autoUpdate") !== "false";
automaticToggle.onchange = () => {
  localStorage.setItem("zone3d.autoUpdate", String(automaticToggle.checked));
};
document.querySelector("#save").onclick = () => saveDrawing().catch((error) => toast("Không lưu được bản vẽ: " + error));
document.querySelector("#check").onclick = () => checkForUpdates(true);
document.querySelector("#later").onclick = () => document.querySelector("#modal").classList.add("hidden");
document.querySelector("#details").onclick = () => update && window.zone3d.openDetails(update.detailsUrl);
document.querySelector("#install").onclick = async () => {
  try {
    if (drawingDirty) {
      const saved = await saveDrawing();
      if (!saved) {
        toast("Đã hủy cập nhật vì bản vẽ chưa được lưu.");
        return;
      }
    }
    const result = await window.zone3d.installUpdate(update);
    if (result?.reason) toast(result.reason);
    else if (result?.opened) toast("Đã mở bộ cài Zone3D đã xác minh.");
    document.querySelector("#modal").classList.add("hidden");
  } catch (error) {
    toast("Cập nhật không thành công: " + error);
  }
};

if (automaticToggle.checked) void checkForUpdates();
setInterval(() => { if (automaticToggle.checked) void checkForUpdates(); }, 6 * 60 * 60 * 1000);

import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import "./style.css";

const app = document.querySelector("#app");
app.innerHTML = `
  <header class="glass top"><b class="logo">Z</b><div><strong>Zone3D</strong><small>THIẾT KẾ KIẾN TRÚC & NỘI THẤT</small></div><button id="save">Lưu bản vẽ</button><button id="check">Kiểm tra cập nhật</button></header>
  <aside class="glass side"><h2>Kho Kiến Trúc</h2><input id="search" placeholder="Tìm vật dụng"><div id="items">Đang tải...</div><p>GLB / GLTF / OBJ / FBX hiển thị mesh thực. RFA / RVT cần bộ chuyển đổi Revit được cấp phép.</p></aside>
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
let catalog = [];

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

async function add(item) {
  const asset = await window.zone3d.loadAsset(item.id);
  const bytes = asset.bytes;
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  let object;
  if (asset.format === "glb" || asset.format === "gltf") {
    object = (await new GLTFLoader().parseAsync(buffer, "")).scene;
  } else if (asset.format === "obj") {
    object = new OBJLoader().parse(new TextDecoder().decode(bytes));
  } else if (asset.format === "fbx") {
    object = new FBXLoader().parse(buffer, "");
  } else {
    throw new Error("Định dạng chưa hỗ trợ để dựng mesh.");
  }
  object.name = asset.name;
  object.userData.catalogId = item.id;
  const bounds = new T.Box3().setFromObject(object);
  const size = bounds.getSize(new T.Vector3());
  const center = bounds.getCenter(new T.Vector3());
  const scale = 4 / (Math.max(size.x, size.y, size.z) || 1);
  object.scale.setScalar(scale);
  object.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
  object.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });
  drawingRoot.add(object);
  objects.push(object);
  const start = performance.now();
  function reveal() {
    const progress = Math.min(1, (performance.now() - start) / 420);
    object.scale.setScalar(scale * progress);
    if (progress < 1) requestAnimationFrame(reveal);
    else object.scale.setScalar(scale);
  }
  reveal();
  drawingDirty = true;
  await window.zone3d.setDrawingDirty(true);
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

const list = document.querySelector("#items");
function renderItems(items) {
  list.innerHTML = "";
  for (const item of items) {
    const button = document.createElement("button");
    button.className = "item";
    button.textContent = item.name + " · " + item.format.toUpperCase();
    button.onclick = () => add(item).catch((error) => toast(String(error)));
    list.append(button);
  }
}
catalog = await window.zone3d.listCatalog();
renderItems(catalog);
window.zone3d.onCatalogReady((items) => {
  catalog = items;
  renderItems(items);
});
document.querySelector("#search").oninput = (event) => {
  const query = event.target.value.toLocaleLowerCase("vi");
  renderItems(catalog.filter((item) => item.name.toLocaleLowerCase("vi").includes(query)));
};

renderer3d.domElement.addEventListener("pointerdown", (event) => {
  const rect = renderer3d.domElement.getBoundingClientRect();
  const pointer = new T.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );
  const raycaster = new T.Raycaster();
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(objects, true)[0];
  if (selected?.userData.outline) {
    selected.remove(selected.userData.outline);
    delete selected.userData.outline;
  }
  selected = hit?.object ?? null;
  if (selected?.geometry) {
    const outline = new T.LineSegments(
      new T.EdgesGeometry(selected.geometry),
      new T.LineBasicMaterial({ color: "#35e8ff" })
    );
    selected.add(outline);
    selected.userData.outline = outline;
  }
  document.querySelector("#selected").textContent = selected?.name || "Chưa chọn vật thể";
});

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

if (automaticToggle.checked) {
  void checkForUpdates();
  setInterval(() => {
    if (automaticToggle.checked) void checkForUpdates();
  }, 6 * 60 * 60 * 1000);
}

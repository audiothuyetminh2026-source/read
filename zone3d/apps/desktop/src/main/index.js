import { app, BrowserWindow, ipcMain, dialog, shell } from "electron";
import { dirname, join, resolve, relative, sep, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { readFile, writeFile } from "node:fs/promises";
import { loadCatalog } from "@zone3d/bim-core";
import { checkForUpdate, downloadVerifiedUpdate } from "@zone3d/updater";

const __dirname = dirname(fileURLToPath(import.meta.url));
let win;
let dirty = false;
let latestVerifiedUpdate = null;
const items = new Map();

function createWindow() {
  win = new BrowserWindow({
    width: 1480,
    height: 920,
    minWidth: 1050,
    minHeight: 650,
    backgroundColor: "#080d1c",
    title: "Zone3D",
    webPreferences: {
      preload: join(__dirname, "../preload/index.mjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  if (process.env.ELECTRON_RENDERER_URL) void win.loadURL(process.env.ELECTRON_RENDERER_URL);
  else void win.loadFile(join(__dirname, "../renderer/index.html"));
}

app.whenReady().then(async () => {
  const catalogRoot = process.env.ZONE3D_CATALOG_DIR ??
    (app.isPackaged ? join(app.getPath("documents"), "Zone3D", "KhoKienTruc") : join(app.getAppPath(), "../../catalog"));
  const catalogIndexRoot = process.env.ZONE3D_CATALOG_INDEX_DIR ??
    (app.isPackaged ? join(process.resourcesPath, "catalog") : join(app.getAppPath(), "../../catalog"));
  process.env.ZONE3D_CATALOG_DIR = catalogRoot;
  process.env.ZONE3D_CATALOG_INDEX_DIR = catalogIndexRoot;
  process.env.ZONE3D_TEXTURE_DIR ??= catalogRoot;
  createWindow();
  try {
    for (const item of await loadCatalog()) {
      items.set(item.id, {
        path: item.geometryAssetPath ?? null,
        name: item.name,
        format: item.fileFormat,
        category: item.sourceCategory,
        relativePath: item.relativePath,
        bytes: item.bytes ?? 0
      });
    }
    win?.webContents.send("catalog:ready", listCatalog());
  } catch (error) {
    console.error("Zone3D catalog load failed", error);
  }
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

function listCatalog() {
  return [...items].map(([id, item]) => ({ id, name: item.name, format: item.format, category: item.category, relativePath: item.relativePath, bytes: item.bytes, availableMesh: Boolean(item.path) }));
}

ipcMain.handle("catalog:list", listCatalog);
ipcMain.handle("catalog:asset", async (_event, id) => {
  const item = items.get(id);
  if (!item) throw new Error("Không tìm thấy vật dụng trong Kho Kiến Trúc.");
  if (!item.path) throw new Error("Vật dụng này hiện chỉ có thông tin danh mục (" + item.format.toUpperCase() + "), chưa có mesh 3D tương thích để chèn. Hãy bổ sung tệp GLB, GLTF, OBJ hoặc FBX vào thư mục kho.");
  const bytes = new Uint8Array(await readFile(item.path));
  const resources = [];
  if (item.format === "gltf") {
    let document;
    try { document = JSON.parse(new TextDecoder().decode(bytes)); }
    catch { throw new Error("Tệp GLTF không phải JSON hợp lệ."); }
    const root = resolve(process.env.ZONE3D_CATALOG_DIR ?? join(app.getPath("documents"), "Zone3D", "KhoKienTruc"));
    const base = dirname(resolve(item.path));
    const uris = [...(document.buffers ?? []), ...(document.images ?? [])]
      .map((entry) => entry.uri)
      .filter((uri) => typeof uri === "string" && uri.length > 0 && !uri.startsWith("data:"));
    for (const uri of [...new Set(uris)]) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(uri) || uri.startsWith("/") || uri.includes("\\\\")) {
        throw new Error("GLTF chứa đường dẫn tài nguyên ngoài kho hoặc không an toàn: " + uri);
      }
      const target = resolve(base, decodeURIComponent(uri));
      const rel = relative(root, target);
      if (rel === ".." || rel.startsWith(".." + sep) || rel === "") {
        throw new Error("Tài nguyên GLTF nằm ngoài thư mục Kho Kiến Trúc: " + uri);
      }
      resources.push({ uri, bytes: new Uint8Array(await readFile(target)), extension: extname(target).toLowerCase() });
    }
  }
  return { name: item.name, format: item.format, bytes, resources };
});
ipcMain.handle("drawing:dirty", (_event, value) => {
  dirty = Boolean(value);
  return dirty;
});
ipcMain.handle("drawing:save", async (_event, bytes) => {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0) {
    throw new Error("Dữ liệu bản vẽ GLB không hợp lệ.");
  }
  const result = await dialog.showSaveDialog(win, {
    title: "Lưu bản vẽ Zone3D",
    defaultPath: "Ban-ve-Zone3D.glb",
    filters: [{ name: "Mô hình 3D GLB", extensions: ["glb"] }]
  });
  if (result.canceled || !result.filePath) return { saved: false, cancelled: true };
  await writeFile(result.filePath, bytes);
  dirty = false;
  return { saved: true, filePath: result.filePath };
});
ipcMain.handle("update:check", async () => {
  latestVerifiedUpdate = await checkForUpdate({
    owner: "audiothuyetminh2026-source",
    repo: "read",
    branch: process.env.ZONE3D_RELEASE_BRANCH || "main",
    currentVersion: app.getVersion(),
    currentCommit: process.env.ZONE3D_COMMIT
  });
  return latestVerifiedUpdate;
});
ipcMain.handle("update:install", async () => {
  // Never trust a renderer-supplied URL/checksum; install only the last result fetched by main.
  const info = latestVerifiedUpdate;
  if (dirty) {
    await dialog.showMessageBox(win, {
      type: "warning",
      title: "Bản vẽ chưa lưu",
      message: "Cập nhật bị chặn để bảo vệ dữ liệu. Hãy lưu bản vẽ trước.",
      buttons: ["Đóng"]
    });
    return { cancelled: true, reason: "Bản vẽ chưa được lưu." };
  }
  if (!info?.asset || !info.sha256) {
    return { cancelled: true, reason: "Release chưa có bộ cài Windows và SHA-256 hợp lệ." };
  }
  const assetUrl = new URL(info.asset.browser_download_url);
  if (assetUrl.protocol !== "https:" || assetUrl.hostname !== "github.com") {
    throw new Error("Tệp cập nhật không đến từ GitHub HTTPS.");
  }
  const safeName = info.asset.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const installerPath = join(tmpdir(), safeName);
  const verifiedPath = await downloadVerifiedUpdate(info, installerPath);
  const choice = await dialog.showMessageBox(win, {
    type: "info",
    title: "Bản cập nhật đã xác minh",
    message: "Mã SHA-256 hợp lệ. Bạn có muốn mở bộ cài Windows không?",
    buttons: ["Mở bộ cài", "Để sau"],
    cancelId: 1
  });
  if (choice.response !== 0) return { cancelled: true };
  const error = await shell.openPath(verifiedPath);
  if (error) throw new Error(error);
  return { opened: true };
});
ipcMain.handle("update:details", async (_event, url) => {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || parsed.hostname !== "github.com") {
    throw new Error("Chỉ cho phép mở liên kết GitHub HTTPS.");
  }
  return shell.openExternal(url);
});

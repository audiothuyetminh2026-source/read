import { app, BrowserWindow, ipcMain, dialog, shell, Menu } from "electron";
import { dirname, join, resolve, relative, sep, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { readFile, writeFile } from "node:fs/promises";
import { checkForUpdate, downloadVerifiedUpdate } from "@zone3d/updater";

const __dirname = dirname(fileURLToPath(import.meta.url));
let win;
let dirty = false;
let latestVerifiedUpdate = null;

function installVietnameseMenu() {
  const template = [
    { label: "Tệp", submenu: [
      { label: "Mở mô hình 3D...", accelerator: "Ctrl+O", click: () => win?.webContents.send("ui:open") },
      { label: "Lưu bản vẽ...", accelerator: "Ctrl+S", click: () => win?.webContents.send("ui:save") },
      { label: "Xuất GLB...", click: () => win?.webContents.send("ui:export") },
      { type: "separator" }, { role: "quit", label: "Thoát" }
    ]},
    { label: "Chỉnh sửa", submenu: [
      { label: "Hoàn tác", accelerator: "Ctrl+Z", click: () => win?.webContents.send("ui:undo") },
      { label: "Làm lại", accelerator: "Ctrl+Y", click: () => win?.webContents.send("ui:redo") },
      { label: "Xóa đối tượng", label: "Xóa đối tượng", click: () => win?.webContents.send("ui:delete") }
    ]},
    { label: "Hiển thị", submenu: [
      { label: "Thu phóng", click: () => win?.webContents.send("ui:zoom") },
      { role: "reload", label: "Tải lại giao diện" }
    ]},
    { label: "Cửa sổ", submenu: [{ role: "minimize", label: "Thu nhỏ" }, { role: "togglefullscreen", label: "Toàn màn hình" }]},
    { label: "Trợ giúp", submenu: [{ label: "Hướng dẫn thao tác", click: () => win?.webContents.send("ui:help") }, { label: "Giới thiệu Zone3D", click: () => dialog.showMessageBox(win, { message: "Zone3D Architecture", detail: "Ứng dụng thiết kế kiến trúc 3D.", buttons: ["Đóng"] }) }]}
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  installVietnameseMenu();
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
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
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

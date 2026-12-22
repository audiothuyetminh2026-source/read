import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("zone3d", {
  listCatalog: () => ipcRenderer.invoke("catalog:list"),
  loadAsset: (id) => ipcRenderer.invoke("catalog:asset", id),
  setDrawingDirty: (value) => ipcRenderer.invoke("drawing:dirty", value),
  saveDrawing: (bytes) => ipcRenderer.invoke("drawing:save", bytes),
  checkUpdate: () => ipcRenderer.invoke("update:check"),
  installUpdate: (info) => ipcRenderer.invoke("update:install", info),
  openDetails: (url) => ipcRenderer.invoke("update:details", url),
  onCatalogReady: (callback) => ipcRenderer.on("catalog:ready", (_event, items) => callback(items))
});

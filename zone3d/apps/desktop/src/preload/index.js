import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("zone3d", {
  setDrawingDirty: (value) => ipcRenderer.invoke("drawing:dirty", value),
  saveDrawing: (bytes) => ipcRenderer.invoke("drawing:save", bytes),
  checkUpdate: () => ipcRenderer.invoke("update:check"),
  installUpdate: (info) => ipcRenderer.invoke("update:install", info),
  openDetails: (url) => ipcRenderer.invoke("update:details", url),
  onUiAction: (callback) => ipcRenderer.on("ui:action", (_event, action) => callback(action)),
  onUiOpen: (callback) => ipcRenderer.on("ui:open", callback)
});

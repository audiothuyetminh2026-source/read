const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('aimuse', {
  listMailbox: () => ipcRenderer.invoke('mailbox:list'),
  sendMessage: (payload) => ipcRenderer.invoke('mailbox:send', payload),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: (patch) => ipcRenderer.invoke('settings:set', patch),
  getAgents: () => ipcRenderer.invoke('agents:get'),
  setAgents: (agents) => ipcRenderer.invoke('agents:set', agents),
  getTasks: () => ipcRenderer.invoke('tasks:get'),
  setTasks: (tasks) => ipcRenderer.invoke('tasks:set', tasks),
  appInfo: () => ipcRenderer.invoke('app:info'),
  openPath: (p) => ipcRenderer.invoke('shell:openPath', p),
});

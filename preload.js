const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopAPI', {
  isDesktop: true,
  getAppInfo: () => ipcRenderer.invoke('app:getInfo'),
  loadStore: () => ipcRenderer.invoke('store:load'),
  saveStore: (data) => ipcRenderer.invoke('store:save', data),
  getGeminiStatus: () => ipcRenderer.invoke('secrets:getGeminiStatus'),
  setGeminiKey: (key) => ipcRenderer.invoke('secrets:setGeminiKey', key),
  generateWithGemini: (payload) => ipcRenderer.invoke('gemini:generate', payload),
  saveExportFile: (payload) => ipcRenderer.invoke('export:saveFile', payload),
  openBackupFile: () => ipcRenderer.invoke('export:openBackupFile'),
  printPdf: (payload) => ipcRenderer.invoke('export:printPdf', payload),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  downloadUpdate: () => ipcRenderer.invoke('updater:download'),
  installUpdate: () => ipcRenderer.invoke('updater:install'),
  onUpdateStatus: (callback) => {
    const handler = (_event, data) => callback(data);
    ipcRenderer.on('updater:status', handler);
    return () => ipcRenderer.removeListener('updater:status', handler);
  }
});

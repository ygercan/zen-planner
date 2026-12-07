const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('zenApp', {
  getVersion: () => ipcRenderer.invoke('app:version'),
  setThemeMode: (mode) => ipcRenderer.invoke('app:set-theme', mode),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  downloadUpdate: () => ipcRenderer.invoke('updater:download'),
  installUpdate: () => ipcRenderer.invoke('updater:install'),
  onUpdateStatus: (callback) => {
    const handler = (_event, payload) => callback(payload)
    ipcRenderer.on('updater:status', handler)
    return () => ipcRenderer.removeListener('updater:status', handler)
  },
})

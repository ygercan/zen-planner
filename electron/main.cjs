const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { autoUpdater } = require('electron-updater')

let mainWindow = null

function sendUpdaterStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('updater:status', payload)
  }
}

function setupAutoUpdater() {
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    sendUpdaterStatus({ state: 'checking' })
  })

  autoUpdater.on('update-available', (info) => {
    sendUpdaterStatus({ state: 'available', version: info.version })
  })

  autoUpdater.on('update-not-available', () => {
    sendUpdaterStatus({ state: 'up-to-date' })
  })

  autoUpdater.on('download-progress', (progress) => {
    sendUpdaterStatus({ state: 'downloading', percent: Math.round(progress.percent || 0) })
  })

  autoUpdater.on('update-downloaded', (info) => {
    sendUpdaterStatus({ state: 'downloaded', version: info.version })
  })

  autoUpdater.on('error', (err) => {
    sendUpdaterStatus({
      state: 'error',
      message: err && err.message ? err.message : 'Güncelleme kontrolü başarısız.',
    })
  })
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#F4F2ED',
    title: 'Zen Planner',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
}

app.whenReady().then(() => {
  setupAutoUpdater()
  createWindow()

  ipcMain.handle('app:version', () => app.getVersion())

  ipcMain.handle('updater:check', async () => {
    if (!app.isPackaged) {
      sendUpdaterStatus({ state: 'dev' })
      return { state: 'dev' }
    }
    try {
      await autoUpdater.checkForUpdates()
      return { state: 'ok' }
    } catch (err) {
      return { state: 'error', message: err && err.message ? err.message : 'Check failed' }
    }
  })

  ipcMain.handle('updater:download', async () => {
    if (!app.isPackaged) return
    await autoUpdater.downloadUpdate()
  })

  ipcMain.handle('updater:install', () => {
    autoUpdater.quitAndInstall()
  })

  if (app.isPackaged) {
    setTimeout(() => {
      autoUpdater.checkForUpdates().catch(() => {})
    }, 5000)
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

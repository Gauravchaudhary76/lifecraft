const { app, BrowserWindow, ipcMain, powerSaveBlocker, shell } = require('electron');
const path = require('node:path');

let wakeLockBlockerId = null;

function setKeepScreenOn(enabled) {
  if (enabled) {
    if (wakeLockBlockerId === null || !powerSaveBlocker.isStarted(wakeLockBlockerId)) {
      wakeLockBlockerId = powerSaveBlocker.start('prevent-display-sleep');
    }
    return true;
  }
  if (wakeLockBlockerId !== null && powerSaveBlocker.isStarted(wakeLockBlockerId)) {
    powerSaveBlocker.stop(wakeLockBlockerId);
  }
  wakeLockBlockerId = null;
  return false;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 900,
    minHeight: 620,
    title: 'LifeCraft',
    icon: path.join(__dirname, '..', 'build', 'icon.ico'),
    backgroundColor: '#060916',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  ipcMain.handle('set-keep-screen-on', (_event, enabled) => setKeepScreenOn(Boolean(enabled)));
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  setKeepScreenOn(false);
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lifecraftDesktop', {
  setKeepScreenOn: (enabled) => ipcRenderer.invoke('set-keep-screen-on', Boolean(enabled)),
});

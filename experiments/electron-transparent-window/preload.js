const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopProbe', {
  quit: () => ipcRenderer.send('quit'),
});

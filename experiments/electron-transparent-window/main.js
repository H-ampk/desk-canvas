const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');

const reportAndQuit = process.env.DESKCANVAS_PROBE_QUIT === '1';

function createWindow() {
  const win = new BrowserWindow({
    width: 640,
    height: 420,
    show: false,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    thickFrame: false,
    hasShadow: false,
    roundedCorners: false,
    backgroundColor: '#00000000',
    title: 'DeskCanvas transparent window probe',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
    },
  });

  win.once('ready-to-show', () => {
    const display = screen.getPrimaryDisplay();
    const report = {
      electron: process.versions.electron,
      chrome: process.versions.chrome,
      node: process.versions.node,
      platform: process.platform,
      arch: process.arch,
      gpuFeatureStatus: app.getGPUFeatureStatus(),
      primaryDisplay: {
        id: display.id,
        bounds: display.bounds,
        workArea: display.workArea,
        scaleFactor: display.scaleFactor,
        size: display.size,
        rotation: display.rotation,
      },
      window: {
        frame: false,
        transparent: true,
        alwaysOnTop: win.isAlwaysOnTop(),
        resizable: win.isResizable(),
        visible: true,
        bounds: win.getBounds(),
      },
    };
    process.stdout.write(`${JSON.stringify(report)}\n`);
    win.show();
    if (reportAndQuit) {
      setTimeout(() => app.quit(), 1500);
    }
  });

  win.webContents.on('before-input-event', (event, input) => {
    const quitKey =
      input.type === 'keyDown' &&
      (input.key === 'Escape' || (input.control && input.key.toLowerCase() === 'q'));
    if (quitKey) {
      event.preventDefault();
      app.quit();
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));
  return win;
}

app.whenReady().then(() => {
  ipcMain.on('quit', () => app.quit());
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  app.quit();
});

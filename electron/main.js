const { app, BrowserWindow, session } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1260,
    height: 840,
    minWidth: 390,
    minHeight: 680,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#F6F4F2',
    icon: path.join(__dirname, '..', 'assets', 'icon-512.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true
    }
  });

  // Yuklab olinayotgan Excel/PDF fayllarni foydalanuvchi Downloads papkasiga to'g'ri saqlash
  session.defaultSession.on('will-download', (_ev, item) => {
    item.setSavePath(path.join(app.getPath('downloads'), item.getFilename()));
  });

  const distIndex = path.join(__dirname, '..', 'dist', 'index.html');
  const rootIndex = path.join(__dirname, '..', 'index.html');
  const fs = require('fs');
  win.loadFile(fs.existsSync(distIndex) ? distIndex : rootIndex);
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

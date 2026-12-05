// Remain for Mac: a small window around the live site, so updates arrive without a new download.
const { app, BrowserWindow, Menu, shell } = require('electron');
const APP_URL = 'https://quojonii.github.io/Remain/';
let win;

function offlinePage() {
  const html = `<!doctype html><meta charset="utf-8"><body style="font-family:-apple-system,sans-serif;background:#F7F5F2;color:#1F1D1A;display:grid;place-items:center;height:100vh;margin:0;text-align:center"><div><h1 style="font-weight:600">Can’t reach Remain</h1><p>Check your internet connection.</p><button onclick="location.href='${APP_URL}'" style="font-size:16px;padding:10px 22px;border-radius:10px;border:0;background:#B85C0E;color:#fff">Try again</button></div></body>`;
  return 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
}

function create() {
  win = new BrowserWindow({ width: 1200, height: 860, minWidth: 420, minHeight: 600, backgroundColor: '#F7F5F2', title: 'Remain', webPreferences: { contextIsolation: true, sandbox: true } });
  win.loadURL(APP_URL);
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => { if (isMain && code !== -3) win.loadURL(offlinePage()); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(APP_URL) && !url.startsWith('data:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }]));
    create();
    app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) create(); });
  });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}

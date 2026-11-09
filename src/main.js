const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('node:path');
const os = require('node:os');

const { GAMES, resolveGame, LAUNCHER_ORIGIN } = require('./games');
const { startServer } = require('./server');
const { ensureButterfly, stopButterfly } = require('./butterfly');

const PORT = 8941;
const HUB_URL = `${LAUNCHER_ORIGIN}/`;
const HUB_DIR = path.join(__dirname, '..', 'hub');
const GAME_FILES = {
  '/games/penelope/': path.join(os.homedir(), 'penelope-pangolin', 'index.html'),
  '/games/strawberry/': path.join(
    os.homedir(),
    'repos',
    'Strawberry Catcher',
    'strawberry catcher.html',
  ),
};

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let win = null;
let server = null;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });

  app.whenReady().then(start).catch((error) => {
    dialog.showErrorBox("Charlotte's Games", `The launcher could not start.\n\n${error.message}`);
    app.quit();
  });
}

async function start() {
  try {
    server = await startServer({ port: PORT, hubDir: HUB_DIR, gameFiles: GAME_FILES });
  } catch (error) {
    if (error && error.code === 'EADDRINUSE') {
      dialog.showErrorBox(
        "Charlotte's Games",
        'Another copy is already running. Quit it first, then try again.',
      );
    } else {
      dialog.showErrorBox("Charlotte's Games", `The launcher could not start.\n\n${error.message}`);
    }
    app.quit();
    return;
  }

  ipcMain.on('launcher:games', (event) => {
    event.returnValue = GAMES;
  });
  ipcMain.on('launcher:home', () => {
    if (win && !win.isDestroyed() && win.webContents.getURL() !== HUB_URL) goHome();
  });
  ipcMain.handle('launcher:launch', onLaunch);

  createWindow();
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    fullscreen: true,
    show: false,
    title: "Charlotte's Games",
    backgroundColor: '#f4ecdc',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.setMenuBarVisibility(false);
  win.loadURL(HUB_URL);
  win.once('ready-to-show', () => win.show());

  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.key !== 'Escape') return;
    if (win.webContents.getURL() === HUB_URL) return;
    event.preventDefault();
    goHome();
  });

  win.webContents.on('did-fail-load', (_event, code, _description, url, isMainFrame) => {
    if (!isMainFrame || url === HUB_URL || code === -3) return;
    goHome();
    toast("That game didn't open — try another.");
  });
}

function toast(message) {
  if (win && !win.isDestroyed()) win.webContents.send('launcher:toast', message);
}

function goHome() {
  if (win && !win.isDestroyed()) win.loadURL(HUB_URL);
}

async function onLaunch(_event, id) {
  const game = resolveGame(id);
  if (!game) return false;

  if (game.kind === 'server') {
    const ready = await ensureButterfly();
    if (!ready.ok) {
      toast('That game is still waking up — try again in a moment.');
      return false;
    }
  }

  try {
    await win.loadURL(game.url);
    return true;
  } catch {
    toast("That game didn't open — try another.");
    return false;
  }
}

app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => {
  stopButterfly();
  if (server) server.close();
});

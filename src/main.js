const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('node:path');
const os = require('node:os');

const { GAMES, resolveGame, LAUNCHER_ORIGIN } = require('./games');
const { startServer } = require('./server');
const { ensureButterfly, stopButterfly, probe } = require('./butterfly');

const PORT = 8941;
const HUB_URL = `${LAUNCHER_ORIGIN}/`;
const HUB_DIR = path.join(__dirname, '..', 'hub');
const MIGRATING = process.argv.includes('--migrate');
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
if (MIGRATING) {
  app.whenReady().then(startMigration).catch((error) => {
    dialog.showErrorBox(
      "Charlotte's Games",
      `The save tool could not start.\n\n${error.message}`,
    );
    app.quit();
  });
} else if (!gotLock) {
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

async function startMigration() {
  const http = require('node:http');
  const { pageHtml } = require('./migrate');

  if (await probe('http://127.0.0.1:8940/', 600)) {
    dialog.showErrorBox(
      "Charlotte's Games",
      'Butterfly Garden is already running. Quit it first, then run the save tool again.',
    );
    app.quit();
    return;
  }

  const pageServer = http.createServer((_req, res) => {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(pageHtml());
  });

  await new Promise((resolve, reject) => {
    pageServer.once('error', reject);
    pageServer.listen(8940, '127.0.0.1', resolve);
  });

  win = new BrowserWindow({
    width: 900,
    height: 820,
    title: "Charlotte's Games — bring the garden across",
  });
  win.loadURL('http://127.0.0.1:8940/');
  win.on('closed', () => {
    pageServer.close();
    app.quit();
  });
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

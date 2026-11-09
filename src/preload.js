const { contextBridge, ipcRenderer } = require('electron');

const games = ipcRenderer.sendSync('launcher:games');

function butterflyPaused() {
  const menu = document.querySelector('.menu');
  return Boolean(menu) && !menu.hidden;
}

window.addEventListener(
  'keydown',
  (event) => {
    if (event.key !== 'Escape') return;

    const onHub = window.location.port === '8941' && window.location.pathname === '/';
    if (onHub) return;

    // In butterfly, leave the first Esc to the game (it opens its pause menu).
    // Once paused, Esc comes home.
    if (window.location.port === '8940' && !butterflyPaused()) return;

    event.preventDefault();
    event.stopPropagation();
    ipcRenderer.send('launcher:home');
  },
  true,
);

contextBridge.exposeInMainWorld('launcher', {
  games,
  launch: (id) => ipcRenderer.invoke('launcher:launch', id),
  onToast: (callback) => {
    ipcRenderer.on('launcher:toast', (_event, message) => callback(message));
  },
});

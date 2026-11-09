const { contextBridge, ipcRenderer } = require('electron');

const HUB_URL = 'http://127.0.0.1:8941/';
const games = ipcRenderer.sendSync('launcher:games');

window.addEventListener(
  'keydown',
  (event) => {
    if (event.key !== 'Escape') return;
    if (window.location.href === HUB_URL) return;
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

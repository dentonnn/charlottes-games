const { contextBridge, ipcRenderer } = require('electron');

const games = ipcRenderer.sendSync('launcher:games');

window.addEventListener(
  'keydown',
  (event) => {
    if (event.key !== 'Escape') return;
    const onHub = window.location.port === '8941' && window.location.pathname === '/';
    if (onHub) return;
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

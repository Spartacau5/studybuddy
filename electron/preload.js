const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  setIgnoreMouseEvents: (ignore, options) => {
    ipcRenderer.send('set-ignore-mouse-events', ignore, options);
  },
  getIdleTime: () => ipcRenderer.invoke('get-idle-time'),
  saveSession: (session) => ipcRenderer.send('save-session', session),
  getSessions: () => ipcRenderer.invoke('get-sessions'),
});

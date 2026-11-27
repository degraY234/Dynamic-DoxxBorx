const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  setIslandSize: (width, height) => {
    ipcRenderer.send('island-size-change', { width, height });
  },
  setIgnoreMouseEvents: (ignore, options) => {
    ipcRenderer.send('set-ignore-mouse-events', ignore, options);
  },
  minimize: () => ipcRenderer.send('window-minimize'),
  close: () => ipcRenderer.send('window-close'),
  recenter: () => ipcRenderer.send('window-recenter'),
  onTriggerMode: (callback) => {
    ipcRenderer.on('trigger-mode', (event, mode) => callback(mode));
  },
  getFullAudioUrl: (queryOrUrl) => {
    return ipcRenderer.invoke('get-full-audio-url', queryOrUrl);
  },
  prefetchAudioUrl: (queryOrUrl) => {
    return ipcRenderer.invoke('prefetch-audio-url', queryOrUrl);
  },
  getYouTubeMix: (payload) => {
    return ipcRenderer.invoke('get-youtube-mix', payload);
  },
  searchMultiSource: (query) => {
    return ipcRenderer.invoke('search-multi-source', query);
  },
});

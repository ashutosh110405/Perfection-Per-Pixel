const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('pppAPI', {
  listFonts: () => ipcRenderer.invoke('fonts:list'),
  readFont: (filePath) => ipcRenderer.invoke('fonts:read', filePath),
  readFontBase64: (filePath) => ipcRenderer.invoke('fonts:read-base64', filePath),
  importFonts: () => ipcRenderer.invoke('fonts:import'),
  importFontPaths: (filePaths) => ipcRenderer.invoke('fonts:import-paths', filePaths),
  fetchWebFontTTF: (family, weight) => ipcRenderer.invoke('fonts:fetch-web-ttf', family, weight),
  openProject: () => ipcRenderer.invoke('dialog:open-project'),
  importFile: () => ipcRenderer.invoke('dialog:import-file'),
  inspectVectorBuffer: (data, name, filePath) => ipcRenderer.invoke('file:inspect-buffer', { data, name, filePath }),
  saveProject: (payload) => ipcRenderer.invoke('file:save-project', payload),
  exportFile: (payload) => ipcRenderer.invoke('file:export', payload),
  consumePendingFile: () => ipcRenderer.invoke('app:consume-pending-file'),
  onOpenFilePayload: (cb) => ipcRenderer.on('app:open-file-payload', (_e, payload) => cb(payload)),
  setTitle: (title) => ipcRenderer.invoke('window:set-title', title),
  setDirty: (dirty) => ipcRenderer.invoke('doc:set-dirty', dirty),
  forceClose: () => ipcRenderer.invoke('app:force-close'),
  onConfirmClose: (cb) => ipcRenderer.on('app:confirm-close', () => cb()),
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  toggleMaximizeWindow: () => ipcRenderer.invoke('window:toggle-maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  isWindowMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  onMaximizedChanged: (cb) => ipcRenderer.on('window:maximized-changed', (_e, val) => cb(val)),
  getPathForFile: (file) => {
    try { return webUtils.getPathForFile(file); } catch (_) { return null; }
  }
});

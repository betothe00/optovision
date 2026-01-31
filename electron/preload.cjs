const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  __preload: true,
  getDbPath: () => ipcRenderer.invoke("db:get-path"),
  getDefaultDbPath: () => ipcRenderer.invoke("db:get-default-path"),
  setDbPath: (filePath) => ipcRenderer.invoke("db:set-path", filePath),
  selectDbPath: () => ipcRenderer.invoke("db:select-path"),
  listRecords: (searchTerm) => ipcRenderer.invoke("records:list", searchTerm),
  getRecord: (id) => ipcRenderer.invoke("records:get", id),
  saveRecord: (record) => ipcRenderer.invoke("records:save", record),
  deleteRecord: (id) => ipcRenderer.invoke("records:delete", id)
});

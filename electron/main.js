import { app, BrowserWindow, dialog, ipcMain } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  openDatabase,
  getDatabasePath,
  listRecords,
  getRecord,
  saveRecord,
  deleteRecord
} from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isDev = !!process.env.VITE_DEV_SERVER_URL;

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (isDev) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
    win.webContents.openDevTools({ mode: "detach" });
  } else {
    win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

ipcMain.handle("db:get-path", () => {
  return getDatabasePath();
});

ipcMain.handle("db:set-path", (_event, filePath) => {
  openDatabase(filePath);
  return getDatabasePath();
});

ipcMain.handle("db:select-path", async () => {
  const result = await dialog.showSaveDialog({
    title: "SQLite DB 파일 선택",
    defaultPath: "optivision.sqlite",
    filters: [{ name: "SQLite DB", extensions: ["sqlite", "db"] }]
  });
  if (result.canceled || !result.filePath) {
    return null;
  }
  openDatabase(result.filePath);
  return result.filePath;
});

ipcMain.handle("records:list", (_event, searchTerm) => {
  return listRecords(searchTerm || "");
});

ipcMain.handle("records:get", (_event, id) => {
  return getRecord(id);
});

ipcMain.handle("records:save", (_event, record) => {
  return saveRecord(record);
});

ipcMain.handle("records:delete", (_event, id) => {
  return deleteRecord(id);
});

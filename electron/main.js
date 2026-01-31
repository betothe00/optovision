import { app, BrowserWindow, dialog, ipcMain } from "electron";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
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
const shouldAutoDb = true;
const defaultDbPath = () =>
  path.join(app.getPath("desktop"), "고객DB", "optivision.sqlite");
const devTempDbPath = () => path.join(os.tmpdir(), "optivision-test.sqlite");

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
}

function tryOpenDatabase(filePath, label) {
  try {
    ensureDir(filePath);
    openDatabase(filePath);
    return true;
  } catch (error) {
    console.error(`Failed to open ${label} DB:`, error);
    return false;
  }
}

function openDefaultDatabaseIfNeeded() {
  if (getDatabasePath()) return getDatabasePath();
  if (tryOpenDatabase(defaultDbPath(), "desktop")) {
    return getDatabasePath();
  }
  if (tryOpenDatabase(devTempDbPath(), "temp")) {
    return getDatabasePath();
  }
  return null;
}

function createWindow() {
  const preloadPath = path.join(__dirname, "preload.cjs");
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });
  if (isDev) {
    console.log("Preload:", preloadPath, "exists:", fs.existsSync(preloadPath));
  }

  if (isDev) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }
  return win;
}

app.whenReady().then(() => {
  if (shouldAutoDb && !getDatabasePath()) {
    openDefaultDatabaseIfNeeded();
  }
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

ipcMain.handle("db:get-default-path", () => {
  if (!shouldAutoDb) return null;
  return openDefaultDatabaseIfNeeded() || defaultDbPath();
});

ipcMain.handle("db:set-path", (_event, filePath) => {
  openDatabase(filePath);
  return getDatabasePath();
});

ipcMain.handle("db:select-path", async () => {
  const result = await dialog.showSaveDialog({
    title: "SQLite DB 파일 선택",
    defaultPath: defaultDbPath(),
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

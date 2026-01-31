import Database from "better-sqlite3";

let db = null;
let dbPath = null;

const schema = `
  CREATE TABLE IF NOT EXISTS records (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    payload TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_records_name ON records(name);
`;

export function openDatabase(filePath) {
  if (!filePath) {
    throw new Error("Database path is required.");
  }
  if (db && dbPath === filePath) {
    return;
  }
  db = new Database(filePath);
  db.pragma("journal_mode = WAL");
  db.exec(schema);
  dbPath = filePath;
}

export function getDatabasePath() {
  return dbPath;
}

function ensureDb() {
  if (!db) {
    throw new Error("Database not initialized.");
  }
}

export function listRecords(searchTerm = "") {
  ensureDb();
  const term = searchTerm.trim();
  let rows;
  if (term) {
    rows = db
      .prepare("SELECT id, name, created_at, payload FROM records WHERE name LIKE ? ORDER BY created_at DESC")
      .all(`%${term}%`);
  } else {
    rows = db
      .prepare("SELECT id, name, created_at, payload FROM records ORDER BY created_at DESC")
      .all();
  }
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    payload: JSON.parse(row.payload)
  }));
}

export function getRecord(id) {
  ensureDb();
  const row = db
    .prepare("SELECT id, name, created_at, payload FROM records WHERE id = ?")
    .get(id);
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    payload: JSON.parse(row.payload)
  };
}

export function saveRecord(record) {
  ensureDb();
  if (!record?.id) {
    throw new Error("Record id is required.");
  }
  const createdAt = record.createdAt || new Date().toISOString();
  const name = record?.patient?.name?.trim();
  if (!name) {
    throw new Error("Patient name is required.");
  }
  const payload = JSON.stringify(record);
  db.prepare(
    `INSERT INTO records (id, name, created_at, payload)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       created_at = excluded.created_at,
       payload = excluded.payload`
  ).run(record.id, name, createdAt, payload);
  return { id: record.id, name, createdAt };
}

export function deleteRecord(id) {
  ensureDb();
  db.prepare("DELETE FROM records WHERE id = ?").run(id);
}

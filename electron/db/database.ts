import Database from 'better-sqlite3'
import { app } from 'electron'
import path from 'path'
import fs from 'fs'

let db: Database.Database

export function getDb(): Database.Database {
  if (!db) {
    const userDataPath = app.getPath('userData')
    const dbPath = path.join(userDataPath, 'notion.db')
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    runMigrations(db)
  }
  return db
}

function runMigrations(db: Database.Database) {
  const version = (db.pragma('user_version', { simple: true }) as number)

  if (version < 1) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS documents (
        id          TEXT PRIMARY KEY,
        parent_id   TEXT REFERENCES documents(id) ON DELETE SET NULL,
        title       TEXT NOT NULL DEFAULT 'Untitled',
        icon        TEXT,
        content     TEXT NOT NULL DEFAULT '{}',
        is_expanded INTEGER NOT NULL DEFAULT 0,
        position    REAL NOT NULL DEFAULT 0,
        created_at  INTEGER NOT NULL,
        updated_at  INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_docs_parent ON documents(parent_id, position);

      PRAGMA user_version = 1;
    `)
  }
}

export function ensureImagesDir(): string {
  const userDataPath = app.getPath('userData')
  const imagesDir = path.join(userDataPath, 'images')
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true })
  }
  return imagesDir
}

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, 'flood.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS readings (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    location  TEXT    NOT NULL,
    level     REAL    NOT NULL,
    raw       INTEGER,
    status    TEXT,
    timestamp DATETIME DEFAULT (datetime('now','localtime'))
  )`);
});

module.exports = db;

const Database = require('better-sqlite3');
const db = new Database('flood.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS readings (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    location  TEXT    NOT NULL,
    level     REAL    NOT NULL,
    raw       INTEGER,
    status    TEXT,
    timestamp DATETIME DEFAULT (datetime('now','localtime'))
  );
`);

module.exports = db;
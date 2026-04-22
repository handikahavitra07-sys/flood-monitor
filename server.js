const express = require('express');
const cors    = require('cors');
const path    = require('path');
const sqlite3 = require('sqlite3').verbose();
const app     = express();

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

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/reading', (req, res) => {
  const { level, raw, status, location } = req.body;
  if (!location || level === undefined)
    return res.status(400).json({ error: 'missing fields' });

  db.run(`INSERT INTO readings (location, level, raw, status) VALUES (?,?,?,?)`,
    [location, level, raw || 0, status || ''],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      console.log(`${location}: ${level}% - ${status}`);
      res.json({ ok: true });
    });
});

app.get('/api/latest', (req, res) => {
  db.all(`SELECT * FROM readings WHERE id IN (
    SELECT MAX(id) FROM readings GROUP BY location
  ) ORDER BY location`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/history/:location', (req, res) => {
  db.all(`SELECT * FROM readings WHERE location = ?
    ORDER BY timestamp DESC LIMIT 50`,
    [req.params.location], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log('Server running on port', process.env.PORT || 3000);
});

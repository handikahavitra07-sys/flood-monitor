const express = require('express');
const cors    = require('cors');
const path    = require('path');
const db      = require('./db');
const app     = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/reading', (req, res) => {
  const { level, raw, status, location } = req.body;
  if (!location || level === undefined)
    return res.status(400).json({ error: 'missing fields' });

  db.prepare(`INSERT INTO readings (location, level, raw, status) VALUES (?,?,?,?)`)
    .run(location, level, raw || 0, status || '');

  console.log(`${location}: ${level}% - ${status}`);
  res.json({ ok: true });
});

app.get('/api/latest', (req, res) => {
  const rows = db.prepare(`
    SELECT * FROM readings
    WHERE id IN (
      SELECT MAX(id) FROM readings GROUP BY location
    )
    ORDER BY location
  `).all();
  res.json(rows);
});

app.get('/api/history/:location', (req, res) => {
  const rows = db.prepare(`
    SELECT * FROM readings
    WHERE location = ?
    ORDER BY timestamp DESC
    LIMIT 50
  `).all(req.params.location);
  res.json(rows);
});

app.listen(3000, '0.0.0.0',  () => {
  console.log('Server running at http://localhost:3000');
});


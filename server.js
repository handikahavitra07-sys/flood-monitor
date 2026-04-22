const express = require('express');
const cors    = require('cors');
const path    = require('path');
const low     = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const app     = express();

const adapter = new FileSync('db.json');
const db      = low(adapter);

db.defaults({ readings: [] }).write();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/reading', (req, res) => {
  const { level, raw, status, location } = req.body;
  if (!location || level === undefined)
    return res.status(400).json({ error: 'missing fields' });

  db.get('readings').push({
    id: Date.now(),
    location, level, raw: raw||0, status: status||'',
    timestamp: new Date().toISOString()
  }).write();

  console.log(`${location}: ${level}% - ${status}`);
  res.json({ ok: true });
});

app.get('/api/latest', (req, res) => {
  const readings = db.get('readings').value();
  const latest = {};
  readings.forEach(r => {
    if (!latest[r.location] || r.id > latest[r.location].id)
      latest[r.location] = r;
  });
  res.json(Object.values(latest));
});

app.get('/api/history/:location', (req, res) => {
  const rows = db.get('readings')
    .filter({ location: req.params.location })
    .takeRight(50).value();
  res.json(rows.reverse());
});

app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log('Server running on port', process.env.PORT || 3000);
});

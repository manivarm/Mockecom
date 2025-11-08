const express = require('express');
const router = express.Router();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'ecom.db');
const db = new sqlite3.Database(DB_PATH);

// GET /api/products — return all products
router.get('/', (req, res) => {
  db.all(`SELECT id, name, price, description FROM products`, (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

module.exports = router;

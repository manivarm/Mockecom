const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(bodyParser.json());
app.use(cors());

const DB_PATH = path.join(__dirname, 'data', 'ecom.db');
const db = new sqlite3.Database(DB_PATH);

// Helper: calculate cart total
function calculateCart(cartItems, cb) {
  if (!cartItems || cartItems.length === 0) return cb(null, 0);
  const ids = cartItems.map(ci => `'${ci.productId}'`).join(',');
  const q = `SELECT id, price FROM products WHERE id IN (${ids})`;
  db.all(q, (err, rows) => {
    if (err) return cb(err);
    const priceMap = rows.reduce((m, r) => (m[r.id] = r.price, m), {});
    let total = 0;
    for (const ci of cartItems) {
      const p = priceMap[ci.productId] ?? 0;
      total += p * (ci.qty || 1);
    }
    cb(null, total);
  });
}

/* GET /api/products */
app.get('/api/products', (req, res) => {
  db.all(`SELECT id, name, price, description FROM products`, (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

/* POST /api/cart — body { productId, qty } */
app.post('/api/cart', (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({ error: 'productId and positive integer qty required' });
  }
  // create cart item with uuid
  const id = uuidv4();
  const addedAt = Date.now();
  db.run(`INSERT INTO cart (id, productId, qty, addedAt) VALUES (?,?,?,?)`,
    [id, productId, qty, addedAt], function (err) {
      if (err) return res.status(500).json({ error: 'DB insert failed' });
      res.status(201).json({ id, productId, qty, addedAt });
  });
});

/* DELETE /api/cart/:id */
app.delete('/api/cart/:id', (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM cart WHERE id = ?`, [id], function(err) {
    if (err) return res.status(500).json({ error: 'DB error' });
    if (this.changes === 0) return res.status(404).json({ error: 'Cart item not found' });
    res.status(204).send();
  });
});

/* GET /api/cart — returns cart items + total */
app.get('/api/cart', (req, res) => {
  db.all(`SELECT c.id, c.productId, c.qty, p.name, p.price FROM cart c JOIN products p ON c.productId = p.id`, (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    const items = rows.map(r => ({ id: r.id, productId: r.productId, name: r.name, qty: r.qty, price: r.price, lineTotal: r.qty * r.price }));
    const total = items.reduce((s, it) => s + it.lineTotal, 0);
    res.json({ items, total });
  });
});

/* POST /api/checkout — body { cartItems: [{ productId, qty }], name, email } */
app.post('/api/checkout', (req, res) => {
  const { cartItems, name, email } = req.body;
  if (!Array.isArray(cartItems) || !name || !email) {
    return res.status(400).json({ error: 'cartItems (array), name and email required' });
  }
  calculateCart(cartItems, (err, total) => {
    if (err) return res.status(500).json({ error: 'Could not calculate total' });
    // create mock receipt
    const receipt = {
      id: uuidv4(),
      name,
      email,
      total,
      items: cartItems,
      timestamp: new Date().toISOString()
    };
    // optionally: save to a receipts table — skipping for brevity
    // clear cart table (simulate order placed)
    db.run(`DELETE FROM cart`, [], (delErr) => {
      if (delErr) console.warn('Failed to clear cart after checkout', delErr);
      res.json({ receipt });
    });
  });
});

// optional: endpoint to import FakeStore products (bonus)
app.post('/api/import-fakestore', (req, res) => {
  // NOTE: in production you'd fetch from fakestoreapi and insert results.
  // Skipping network fetch to keep backend self-contained.
  res.status(501).json({ message: 'Not implemented in this local seed. Use db.js seed or implement fetch.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend listening on http://localhost:${PORT}`));

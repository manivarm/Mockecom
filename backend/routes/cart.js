const express = require('express');
const router = express.Router();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, '..', 'data', 'ecom.db');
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

// GET /api/cart — list cart items + total
router.get('/', (req, res) => {
  db.all(`SELECT c.id, c.productId, c.qty, p.name, p.price 
          FROM cart c JOIN products p ON c.productId = p.id`, 
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'DB error' });
      const items = rows.map(r => ({
        id: r.id,
        productId: r.productId,
        name: r.name,
        qty: r.qty,
        price: r.price,
        lineTotal: r.qty * r.price
      }));
      const total = items.reduce((s, it) => s + it.lineTotal, 0);
      res.json({ items, total });
    });
});

// POST /api/cart — add item { productId, qty }
router.post('/', (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !Number.isInteger(qty) || qty <= 0)
    return res.status(400).json({ error: 'productId and positive qty required' });

  const id = uuidv4();
  const addedAt = Date.now();
  db.run(`INSERT INTO cart (id, productId, qty, addedAt) VALUES (?,?,?,?)`,
    [id, productId, qty, addedAt], function (err) {
      if (err) return res.status(500).json({ error: 'DB insert failed' });
      res.status(201).json({ id, productId, qty, addedAt });
    });
});

// DELETE /api/cart/:id — remove cart item
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM cart WHERE id = ?`, [id], function(err) {
    if (err) return res.status(500).json({ error: 'DB error' });
    if (this.changes === 0) return res.status(404).json({ error: 'Cart item not found' });
    res.status(204).send();
  });
});

// POST /api/cart/checkout — generate receipt
router.post('/checkout', (req, res) => {
  const { cartItems, name, email } = req.body;
  if (!Array.isArray(cartItems) || !name || !email)
    return res.status(400).json({ error: 'cartItems, name, email required' });

  calculateCart(cartItems, (err, total) => {
    if (err) return res.status(500).json({ error: 'Could not calculate total' });

    const receipt = {
      id: uuidv4(),
      name,
      email,
      total,
      items: cartItems,
      timestamp: new Date().toISOString()
    };

    // Clear cart
    db.run(`DELETE FROM cart`, [], (delErr) => {
      if (delErr) console.warn('Failed to clear cart after checkout', delErr);
      res.json({ receipt });
    });
  });
});

module.exports = router;
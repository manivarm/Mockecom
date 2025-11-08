// db.js — create and seed SQLite DB
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, 'data', 'ecom.db');
const DIR = path.dirname(DB_PATH);
if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });

const db = new sqlite3.Database(DB_PATH);

function seed() {
  db.serialize(() => {
    db.run(`PRAGMA foreign_keys = ON;`);
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS cart (
      id TEXT PRIMARY KEY,
      productId TEXT NOT NULL,
      qty INTEGER NOT NULL,
      addedAt INTEGER,
      FOREIGN KEY(productId) REFERENCES products(id)
    )`);
    // clear old
    db.run(`DELETE FROM products`);
    db.run(`DELETE FROM cart`);
    const products = [
      { id: 'p1', name: 'Vibe T-Shirt', price: 399.00, description: 'Comfort tee' },
      { id: 'p2', name: 'Vibe Hoodie', price: 1299.00, description: 'Cozy hoodie' },
      { id: 'p3', name: 'Vibe Cap', price: 249.00, description: 'Classic cap' },
      { id: 'p4', name: 'Vibe Sneakers', price: 3499.00, description: 'Street sneakers' },
      { id: 'p5', name: 'Vibe Mug', price: 199.00, description: 'Ceramic mug' }
    ];
    const stmt = db.prepare(`INSERT INTO products (id,name,price,description) VALUES (?,?,?,?)`);
    for (const p of products) stmt.run(p.id, p.name, p.price, p.description);
    stmt.finalize(() => {
      console.log('Seeded products.');
      db.close();
    });
  });
}

if (require.main === module) {
  seed();
}
module.exports = { DB_PATH };

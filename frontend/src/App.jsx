import React, { useEffect, useState } from 'react';
import Products from './components/Products';
import Cart from './components/Cart';
import CheckoutModal from './components/CheckoutModal';
import * as api from './api';

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [showCheckout, setShowCheckout] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([api.getProducts(), api.getCart()]);
      setProducts(pRes);
      setCart(cRes);
    } catch (e) {
      console.error(e);
      alert('Failed to load data from server');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (productId) => {
    try {
      await api.addToCart(productId, 1);
      await load();
    } catch (e) {
      alert('Error adding to cart');
    }
  };

  const handleRemove = async (cartItemId) => {
    try {
      await api.removeFromCart(cartItemId);
      await load();
    } catch (e) {
      alert('Error removing item');
    }
  };

  const openCheckout = () => setShowCheckout(true);

  const handleCheckout = async ({ name, email }) => {
    try {
      const payload = { cartItems: cart.items.map(i => ({ productId: i.productId, qty: i.qty })), name, email };
      const res = await api.checkout(payload);
      setReceipt(res.receipt);
      setShowCheckout(false);
      await load();
    } catch (e) {
      alert('Checkout error');
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Vibe Commerce — Mock Cart</h1>
        <button onClick={load} disabled={loading}>Refresh</button>
      </header>
      <main>
        <Products products={products} onAdd={handleAdd} />
        <Cart cart={cart} onRemove={handleRemove} onCheckout={openCheckout} />
      </main>

      {showCheckout && <CheckoutModal onClose={() => setShowCheckout(false)} onSubmit={handleCheckout} />}

      {receipt && (
        <div className="receipt">
          <h3>Receipt</h3>
          <pre>{JSON.stringify(receipt, null, 2)}</pre>
          <button onClick={() => setReceipt(null)}>Close</button>
        </div>
      )}
    </div>
  );
}

import React from 'react';

export default function Cart({ cart, onRemove, onCheckout }) {
  return (
    <aside className="cart">
      <h2>Cart</h2>
      {cart.items.length === 0 ? <p>Your cart is empty</p> : (
        <>
          <ul>
            {cart.items.map(it => (
              <li key={it.id}>
                <strong>{it.name}</strong> — {it.qty} × ₹{it.price.toFixed(2)} = ₹{(it.qty*it.price).toFixed(2)}
                <button onClick={() => onRemove(it.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <div className="total">
            <b>Total: ₹{cart.total.toFixed(2)}</b>
            <button onClick={onCheckout}>Checkout</button>
          </div>
        </>
      )}
    </aside>
  );
}

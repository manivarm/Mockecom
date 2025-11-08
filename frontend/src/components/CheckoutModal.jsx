import React, { useState } from 'react';

export default function CheckoutModal({ onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const handle = (e) => {
    e.preventDefault();
    onSubmit({ name, email });
  };
  return (
    <div className="modal">
      <form className="modal-content" onSubmit={handle}>
        <h3>Checkout</h3>
        <label>
          Name
          <input value={name} onChange={e => setName(e.target.value)} required />
        </label>
        <label>
          Email
          <input value={email} onChange={e => setEmail(e.target.value)} required type="email" />
        </label>
        <div className="actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit">Place order</button>
        </div>
      </form>
    </div>
  );
}

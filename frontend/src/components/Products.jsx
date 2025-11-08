import React from 'react';

export default function Products({ products, onAdd }) {
  return (
    <section className="products">
      <h2>Products</h2>
      <div className="grid">
        {products.map(p => (
          <div className="card" key={p.id}>
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <p>₹ {p.price.toFixed(2)}</p>
            <button onClick={() => onAdd(p.id)}>Add to cart</button>
          </div>
        ))}
      </div>
    </section>
  );
}

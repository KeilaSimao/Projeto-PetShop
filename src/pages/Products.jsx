import React, { useState } from 'react';
import { PRODUCTS, CATEGORY_LABELS, formatCurrency } from '../data';

export default function Products({ addToCart }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [quantities, setQuantities] = useState({});

  const getQty = (id) => quantities[id] || 1;

  const changeQty = (id, delta) => {
    setQuantities(prev => ({
      ...prev,
      [id]: Math.max(1, (prev[id] || 1) + delta)
    }));
  };

  const handleAdd = (id) => {
    addToCart(id, getQty(id));
    setQuantities(prev => ({ ...prev, [id]: 1 }));
  };

  const filteredProducts = activeFilter === 'all'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === activeFilter);

  const filters = [
    { id: 'all',       label: 'Todos',      icon: '' },
    { id: 'shampoo',   label: 'Shampoo',    icon: '🧴 ' },
    { id: 'coleira',   label: 'Coleira',    icon: '📿 ' },
    { id: 'brinquedos',label: 'Brinquedos', icon: '🎾 ' },
    { id: 'guias',     label: 'Guias',      icon: '🦮 ' }
  ];

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>🛍️ Nossa <span className="gradient-text">Loja</span></h1>
        <p className="section-subtitle">Produtos de qualidade para o seu pet</p>
      </div>

      <div className="filter-bar">
        {filters.map(f => (
          <button
            key={f.id}
            className={`filter-btn ${activeFilter === f.id ? 'active' : ''}`}
            onClick={() => setActiveFilter(f.id)}
          >
            {f.icon}{f.label}
          </button>
        ))}
      </div>

      <div className="product-grid">
        {filteredProducts.map(p => (
          <div key={p.id} className="glass-card product-card">
            <div className="product-image">
              <img src={p.image} alt={p.name} />
              <span className="product-emoji">{p.emoji}</span>
            </div>
            <div className="product-info">
              <span className="product-category">{CATEGORY_LABELS[p.category]}</span>
              <h3 className="product-name">{p.name}</h3>
              <p className="product-description">{p.desc}</p>
              <span className="product-price">{formatCurrency(p.price)}</span>

              <div className="product-footer">
                <div className="qty-selector">
                  <button className="qty-btn" onClick={() => changeQty(p.id, -1)}>−</button>
                  <span className="qty-value">{getQty(p.id)}</span>
                  <button className="qty-btn" onClick={() => changeQty(p.id, +1)}>+</button>
                </div>
                <button className="btn-add-cart" onClick={() => handleAdd(p.id)}>
                  Adicionar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

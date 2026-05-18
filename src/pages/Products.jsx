import React, { useState } from 'react';
import { PRODUCTS, CATEGORY_COLORS, CATEGORY_LABELS, formatCurrency } from '../data';

export default function Products({ addToCart }) {
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredProducts = activeFilter === 'all' 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === activeFilter);

  const filters = [
    { id: 'all', label: 'Todos', icon: '' },
    { id: 'shampoo', label: 'Shampoo', icon: '🧴 ' },
    { id: 'coleira', label: 'Coleira', icon: '📿 ' },
    { id: 'brinquedos', label: 'Brinquedos', icon: '🎾 ' },
    { id: 'guias', label: 'Guias', icon: '🦮 ' }
  ];

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>🛍️ Nossa <span className="gradient-text">Loja</span></h1>
        <p class="section-subtitle">Produtos de qualidade para o seu pet</p>
      </div>

      {/* Filter Bar */}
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

      {/* Products Grid */}
      <div className="product-grid">
        {filteredProducts.map(p => (
          <div key={p.id} className="glass-card product-card">
            <div className={`product-image ${CATEGORY_COLORS[p.category] || ''}`}>
              <span style={{ fontSize: '3.5rem', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.3))' }}>
                {p.emoji}
              </span>
            </div>
            <div className="product-info">
              <span className="product-category">{CATEGORY_LABELS[p.category]}</span>
              <h3 className="product-name">{p.name}</h3>
              <p className="product-description">{p.desc}</p>
              <div className="product-footer">
                <span className="product-price">{formatCurrency(p.price)}</span>
                <button className="btn-add-cart" onClick={() => addToCart(p.id)}>+ Carrinho</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

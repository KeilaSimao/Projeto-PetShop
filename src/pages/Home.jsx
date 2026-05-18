import React from 'react';
import { PRODUCTS, CATEGORY_COLORS, CATEGORY_LABELS, formatCurrency } from '../data';

export default function Home({ navigateTo, addToCart }) {
  // First 4 products are featured
  const featuredProducts = PRODUCTS.slice(0, 4);

  return (
    <div style={{ animation: 'fadeInUp .5s ease' }}>
      <section className="hero">
        <h1>Tudo que seu Pet merece 🐾</h1>
        <p>Produtos premium, banho & tosa profissional, consultas veterinárias e cashback exclusivo em cada compra.</p>
        <div className="hero-buttons">
          <button className="btn btn-primary" onClick={() => navigateTo('products')}>🛍️ Ver Produtos</button>
          <button className="btn btn-gold" onClick={() => navigateTo('schedule')}>📅 Agendar Banho</button>
          <button className="btn btn-outline" onClick={() => navigateTo('cashback')}>💰 Meu Cashback</button>
        </div>
        
        <div className="hero-features">
          <div className="glass-card hero-feature" onClick={() => navigateTo('products')} style={{ cursor: 'pointer' }}>
            <span className="feature-icon">🛍️</span>
            <h3>Loja Completa</h3>
            <p>Shampoos, coleiras, brinquedos e guias de qualidade premium.</p>
          </div>
          <div className="glass-card hero-feature" onClick={() => navigateTo('schedule')} style={{ cursor: 'pointer' }}>
            <span className="feature-icon">🛁</span>
            <h3>Banho & Tosa</h3>
            <p>Profissionais experientes para deixar seu pet lindo e cheiroso.</p>
          </div>
          <div className="glass-card hero-feature" onClick={() => navigateTo('vet')} style={{ cursor: 'pointer' }}>
            <span className="feature-icon">🩺</span>
            <h3>Veterinário</h3>
            <p>Consultas com veterinários qualificados para a saúde do seu pet.</p>
          </div>
          <div className="glass-card hero-feature" onClick={() => navigateTo('cashback')} style={{ cursor: 'pointer' }}>
            <span className="feature-icon">💰</span>
            <h3>Cashback</h3>
            <p>Ganhe 5% de volta em cada compra para usar como desconto.</p>
          </div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="featured-section">
        <h2>✨ Produtos em <span className="gradient-text">Destaque</span></h2>
        <div className="featured-grid">
          {featuredProducts.map(p => (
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

      {/* Promo Banner */}
      <section className="promo-banner">
        <div className="promo-card glass-card">
          <div>
            <h3>💰 Programa de <span className="gradient-text">Cashback</span></h3>
            <p>A cada compra, você recebe 5% de volta! Acumule e use como desconto nas suas próximas compras. É a nossa forma de agradecer sua fidelidade.</p>
            <button className="btn btn-gold" style={{ marginTop: '16px' }} onClick={() => navigateTo('cashback')}>
              Ver meu Cashback
            </button>
          </div>
          <span className="promo-icon">🎉</span>
        </div>
      </section>
    </div>
  );
}

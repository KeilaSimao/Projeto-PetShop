import React from 'react';
import { formatCurrency } from '../data';

export default function Cashback({
  isLoggedIn,
  currentUser,
  cashbackData,
  navigateTo
}) {
  // If not logged in, show explanatory prompt
  if (!isLoggedIn) {
    return (
      <section className="page-section">
        <div className="section-header">
          <h1>💰 Área de <span className="gradient-text">Cashback</span></h1>
          <p className="section-subtitle">Ganhe de volta a cada compra!</p>
        </div>
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🔐</span>
          <h3>Faça login para ver seu cashback</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '12px 0 24px' }}>
            Você precisa estar logado para acessar sua área de cashback.
          </p>
          <button className="btn btn-primary" onClick={() => navigateTo('login')}>Entrar</button>
        </div>

        <div className="promo-banner" style={{ marginTop: '40px' }}>
          <div className="promo-card glass-card">
            <div>
              <h3>🎉 Como funciona o Cashback?</h3>
              <p style={{ marginTop: '8px', color: 'var(--text-secondary)' }}>
                1. Faça compras na nossa loja<br />
                2. Receba <strong style={{ color: 'var(--gold)' }}>5% de volta</strong> em cada compra<br />
                3. Use seu saldo como <strong style={{ color: 'var(--green)' }}>desconto</strong> nas próximas compras!
              </p>
            </div>
            <span className="promo-icon">💰</span>
          </div>
        </div>
      </section>
    );
  }

  // Load cashback data for active user
  const userCB = cashbackData[currentUser.email] || {
    balance: 0,
    history: [],
    totalEarned: 0,
    totalUsed: 0
  };

  const formatDate = (isoStr) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (err) {
      return isoStr;
    }
  };

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>💰 Meu <span className="gradient-text">Cashback</span></h1>
        <p className="section-subtitle">Acompanhe seus ganhos e utilize seus créditos</p>
      </div>

      {/* Balance Card */}
      <div className="glass-card cashback-balance-card">
        <p className="balance-label">Saldo Disponível</p>
        <p className="balance-value">{formatCurrency(userCB.balance)}</p>
        <p className="balance-info">Use no carrinho como desconto na próxima compra!</p>
      </div>

      {/* Stats Mini Grid */}
      <div className="cashback-stats">
        <div className="glass-card cashback-stat">
          <p className="stat-value" style={{ color: 'var(--green)' }}>{formatCurrency(userCB.totalEarned)}</p>
          <p className="stat-label">Total Ganho</p>
        </div>
        <div className="glass-card cashback-stat">
          <p className="stat-value" style={{ color: 'var(--accent-light)' }}>{formatCurrency(userCB.totalUsed)}</p>
          <p className="stat-label">Total Utilizado</p>
        </div>
        <div className="glass-card cashback-stat">
          <p className="stat-value" style={{ color: 'var(--gold)' }}>{userCB.history.length}</p>
          <p className="stat-label">Transações</p>
        </div>
      </div>

      {/* Info Tip */}
      <div className="glass-card" style={{ padding: '8px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 0' }}>
          <span style={{ fontSize: '1.5rem' }}>💡</span>
          <p style={{ fontSize: '.9rem', color: 'var(--text-secondary)' }}>
            A cada compra na loja, você ganha <strong style={{ color: 'var(--gold)' }}>5% de cashback</strong>. 
            No carrinho, marque a opção para usar seu saldo como desconto!
          </p>
        </div>
      </div>

      {/* Transaction History */}
      <div className="cashback-history" style={{ marginTop: '32px' }}>
        <h3>📊 Histórico de Transações</h3>
        {userCB.history.length === 0 ? (
          <div className="glass-card empty-state" style={{ marginTop: '16px' }}>
            <span className="empty-state-icon">📊</span>
            <p>Nenhuma transação ainda. Faça sua primeira compra!</p>
          </div>
        ) : (
          <div style={{ marginTop: '16px' }}>
            {userCB.history.map(h => (
              <div key={h.id} className="history-item">
                <div className="history-info">
                  <span className={`history-icon ${h.type}`}>
                    {h.type === 'credit' ? '↗️' : '↙️'}
                  </span>
                  <div>
                    <p className="history-desc">{h.description}</p>
                    <p className="history-date">{formatDate(h.date)}</p>
                  </div>
                </div>
                <span className={`history-amount ${h.type}`}>
                  {h.type === 'credit' ? '+' : '-'} {formatCurrency(h.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

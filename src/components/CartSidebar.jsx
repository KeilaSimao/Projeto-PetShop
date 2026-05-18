import React from 'react';
import { formatCurrency, CATEGORY_COLORS, CATEGORY_GRADIENTS } from '../data';

export default function CartSidebar({
  isOpen,
  onClose,
  cart,
  products,
  updateCartQty,
  isLoggedIn,
  cashbackBalance,
  useCashback,
  setUseCashback,
  onCheckout
}) {
  const getProductDetails = (productId) => {
    return products.find(p => p.id === productId);
  };

  const subtotal = cart.reduce((sum, item) => {
    const p = getProductDetails(item.productId);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);

  const cashbackUsed = (isLoggedIn && useCashback) ? Math.min(cashbackBalance, subtotal) : 0;
  const total = subtotal - cashbackUsed;
  const cashbackEarned = total * 0.05;

  const handleCheckoutClick = () => {
    onCheckout(subtotal, cashbackUsed, total, cashbackEarned);
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={`overlay ${isOpen ? 'open' : ''}`} 
        onClick={onClose}
      ></div>

      {/* Sidebar */}
      <aside className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>🛒 Seu Carrinho</h2>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <span className="cart-empty-icon">🛒</span>
              <p>Seu carrinho está vazio</p>
            </div>
          ) : (
            cart.map(item => {
              const p = getProductDetails(item.productId);
              if (!p) return null;
              return (
                <div key={item.productId} className="cart-item">
                  <div 
                    className={`cart-item-icon ${CATEGORY_COLORS[p.category] || ''}`} 
                    style={{ background: CATEGORY_GRADIENTS[p.category] }}
                  >
                    {p.emoji}
                  </div>
                  <div className="cart-item-info">
                    <div className="cart-item-name">{p.name}</div>
                    <div className="cart-item-price">{formatCurrency(p.price)}</div>
                  </div>
                  <div className="cart-item-controls">
                    <button onClick={() => updateCartQty(p.id, -1)}>−</button>
                    <span className="cart-item-qty">{item.qty}</span>
                    <button onClick={() => updateCartQty(p.id, 1)}>+</button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span className="label">Subtotal</span>
              <span className="value">{formatCurrency(subtotal)}</span>
            </div>

            {isLoggedIn && cashbackBalance > 0 && (
              <>
                <div className="cart-total">
                  <span className="label">Cashback disponível</span>
                  <span className="value" style={{ color: 'var(--green)' }}>
                    - {formatCurrency(Math.min(cashbackBalance, subtotal))}
                  </span>
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      id="use-cashback" 
                      style={{ accentColor: 'var(--accent)' }} 
                      checked={useCashback}
                      onChange={(e) => setUseCashback(e.target.checked)}
                    /> 
                    Usar cashback como desconto
                  </label>
                </div>
              </>
            )}

            <div className="cart-total final">
              <span className="label">Total</span>
              <span className="value">{formatCurrency(total)}</span>
            </div>

            <div className="cart-cashback-info">
              🎉 Você ganhará {formatCurrency(cashbackEarned)} de cashback nesta compra!
            </div>
            
            <button className="btn btn-primary btn-block" onClick={handleCheckoutClick}>
              Finalizar Compra
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

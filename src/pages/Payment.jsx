import React, { useState } from 'react';
import { formatCurrency, PRODUCTS } from '../data';

export default function Payment({
  cart,
  pendingOrder,
  onConfirmPayment,
  navigateTo,
  showToast
}) {
  const [paymentMethod, setPaymentMethod] = useState('pix');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  // Card Form States
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // If no pending order or cart is empty
  if (!pendingOrder || cart.length === 0) {
    if (isSuccess) {
      return (
        <section className="page-section" style={{ textAlign: 'center', animation: 'fadeInUp .5s ease' }}>
          <div className="glass-card" style={{ maxWidth: '600px', margin: '40px auto', padding: '50px 40px' }}>
            <span style={{ fontSize: '4rem', display: 'block', marginBottom: '20px', filter: 'drop-shadow(0 4px 10px rgba(16,185,129,.4))' }}>
              🎉
            </span>
            <h1 className="gradient-text" style={{ fontSize: '2.2rem', marginBottom: '12px' }}>Pagamento Confirmado!</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Obrigado por comprar na PetShop Premium. Seu pedido já está sendo preparado com muito carinho para o seu pet!
            </p>
            
            <div className="glass-card" style={{ background: 'rgba(255,255,255,.03)', padding: '20px', marginBottom: '30px', textAlign: 'left' }}>
              <p style={{ marginBottom: '8px' }}><strong>Número do Pedido:</strong> <span style={{ color: 'var(--accent-light)' }}>#{orderNumber}</span></p>
              <p style={{ marginBottom: '8px' }}><strong>Valor Pago:</strong> <span style={{ color: 'var(--gold)' }}>{formatCurrency(pendingOrder?.total || 0)}</span></p>
              {pendingOrder?.cashbackUsed > 0 && (
                <p style={{ marginBottom: '8px' }}>
                  <strong>Desconto de Cashback:</strong> <span style={{ color: 'var(--green)' }}>- {formatCurrency(pendingOrder.cashbackUsed)}</span>
                </p>
              )}
              <p style={{ color: 'var(--green)' }}>
                <strong>Cashback acumulado nesta compra:</strong> + {formatCurrency(pendingOrder?.cashbackEarned || 0)}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={() => navigateTo('home')}>🏠 Voltar ao Início</button>
              <button className="btn btn-outline" onClick={() => navigateTo('cashback')}>💰 Ver Meu Cashback</button>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="page-section">
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🛒</span>
          <h3>Nenhum pedido pendente</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '12px 0 24px' }}>
            Adicione itens ao carrinho e clique em Finalizar Compra.
          </p>
          <button className="btn btn-primary" onClick={() => navigateTo('products')}>🛍️ Ir para a Loja</button>
        </div>
      </section>
    );
  }

  const getProductDetails = (id) => {
    return PRODUCTS.find(p => p.id === id);
  };

  const handleCardNumberChange = (val) => {
    let formatted = val.replace(/\D/g, '');
    formatted = formatted.match(/.{1,4}/g)?.join(' ') || '';
    setCardNumber(formatted.substring(0, 19));
  };

  const handleCardExpiryChange = (val) => {
    let formatted = val.replace(/\D/g, '');
    if (formatted.length > 2) {
      formatted = formatted.substring(0, 2) + '/' + formatted.substring(2, 4);
    }
    setCardExpiry(formatted.substring(0, 5));
  };

  const copyPixKey = () => {
    navigator.clipboard.writeText("00020126360014BR.GOV.BCB.PIX0114petshoppremium@pix.com.br5204000053039865405");
    showToast("Chave Pix copiada com sucesso!", "success");
  };

  const copyBarcode = () => {
    navigator.clipboard.writeText("34191.79001 01043.513184 91020.150008 7 97260000002990");
    showToast("Código de barras copiado!", "success");
  };

  const downloadBoleto = () => {
    showToast("Baixando boleto em PDF...", "info");
    setTimeout(() => {
      showToast("Download do boleto concluído! 📄", "success");
    }, 1000);
  };

  const processPayment = () => {
    if (paymentMethod === 'card') {
      if (!cardNumber || !cardHolder || !cardExpiry || !cardCvv) {
        showToast("Preencha todos os campos do cartão!", "warning");
        return;
      }
    }

    setIsProcessing(true);

    setTimeout(() => {
      const generatedOrderNum = Math.floor(100000 + Math.random() * 900000).toString();
      setOrderNumber(generatedOrderNum);
      setIsProcessing(false);
      setIsSuccess(true);
      
      onConfirmPayment(generatedOrderNum);
      showToast("Pedido confirmado e pago! 🐾🎉", "success");
    }, 1800);
  };

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>💳 Tela de <span className="gradient-text">Pagamento</span></h1>
        <p className="section-subtitle">Escolha como prefere pagar e confirme seu pedido</p>
      </div>
      
      <div className="schedule-grid">
        {/* Order Summary */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>📋 Resumo do Pedido</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '20px' }}>
            {cart.map(item => {
              const p = getProductDetails(item.productId);
              if (!p) return null;
              return (
                <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '.9rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.2rem' }}>{p.emoji}</span>
                    <span>{p.name} <strong style={{ color: 'var(--accent-light)' }}>x{item.qty}</strong></span>
                  </div>
                  <span style={{ fontWeight: '600' }}>{formatCurrency(p.price * item.qty)}</span>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal:</span>
              <span>{formatCurrency(pendingOrder.subtotal)}</span>
            </div>
            {pendingOrder.cashbackUsed > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)' }}>
                <span>Desconto de Cashback:</span>
                <span>- {formatCurrency(pendingOrder.cashbackUsed)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: '700', borderTop: '1px solid var(--glass-border)', paddingTop: '12px', marginTop: '8px' }}>
              <span>Total a Pagar:</span>
              <span style={{ color: 'var(--gold)' }} id="payment-final-total">{formatCurrency(pendingOrder.total)}</span>
            </div>
            <div style={{ marginTop: '12px', padding: '10px', background: 'rgba(16,185,129,.1)', borderRadius: '10px', color: 'var(--green)', fontSize: '.85rem', textAlign: 'center', fontWeight: '600' }}>
              🎉 Você receberá {formatCurrency(pendingOrder.cashbackEarned)} de cashback!
            </div>
          </div>
        </div>

        {/* Payment Configuration */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px' }}>💳 Método de Pagamento</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '24px' }}>
            <button 
              className={`filter-btn ${paymentMethod === 'pix' ? 'active' : ''}`} 
              style={{ width: '100%' }}
              onClick={() => setPaymentMethod('pix')}
            >
              📱 Pix
            </button>
            <button 
              className={`filter-btn ${paymentMethod === 'card' ? 'active' : ''}`} 
              style={{ width: '100%' }}
              onClick={() => setPaymentMethod('card')}
            >
              💳 Cartão
            </button>
            <button 
              className={`filter-btn ${paymentMethod === 'boleto' ? 'active' : ''}`} 
              style={{ width: '100%' }}
              onClick={() => setPaymentMethod('boleto')}
            >
              📄 Boleto
            </button>
          </div>

          {/* Dinamic Details container */}
          <div className="glass-card" style={{ background: 'rgba(0,0,0,0.15)', padding: '20px', marginBottom: '20px' }}>
            
            {paymentMethod === 'pix' && (
              <div style={{ textAlign: 'center', animation: 'fadeInUp .3s ease' }}>
                <span style={{ fontSize: '3.5rem', display: 'block', marginBottom: '12px' }}>📱</span>
                <h4 style={{ marginBottom: '6px' }}>Pagamento Instantâneo via Pix</h4>
                <p style={{ fontSize: '.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Escaneie o QR Code abaixo ou copie a chave Pix Copia e Cola.
                </p>
                
                <div style={{ background: '#fff', padding: '12px', borderRadius: '12px', width: '150px', height: '150px', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(0,0,0,.3)' }}>
                  <svg viewBox="0 0 100 100" style={{ width: '130px', height: '130px' }}>
                    <path d="M0,0h30v30h-30z M10,10h10v10h-10z M0,70h30v30h-30z M10,80h10v10h-10z M70,0h30v30h-30z M80,10h10v10h-10z M40,10h10v10h-10z M50,40h10v10h-10z M70,50h10v10h-10z M80,80h10v10h-10z M40,70h20v10h-20z M60,60h10v10h-10z M80,60h10v10h-10z" fill="#0f172a"/>
                    <rect x="35" y="35" width="30" height="30" rx="4" fill="var(--accent)" opacity="0.3"/>
                    <circle cx="50" cy="50" r="8" fill="var(--accent)"/>
                  </svg>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '.8rem' }}>Chave Pix Copia e Cola</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input 
                      type="text" 
                      readOnly 
                      value="00020126360014BR.GOV.BCB.PIX0114petshoppremium@pix.com.br5204000053039865405" 
                      style={{ fontSize: '.8rem', padding: '8px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: '#fff', width: '100%' }}
                    />
                    <button className="btn btn-gold btn-sm" style={{ padding: '0 12px', borderRadius: '8px' }} onClick={copyPixKey}>
                      Copiar
                    </button>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div style={{ animation: 'fadeInUp .3s ease' }}>
                {/* Dynamic Credit Card Metallic Preview */}
                <div style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.03))', border: '1px solid rgba(255,255,255,0.25)', borderRadius: '16px', padding: '20px', height: '160px', marginBottom: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backdropFilter: 'blur(10px)', boxShadow: '0 10px 30px rgba(0,0,0,0.3)', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', background: 'var(--accent)', filter: 'blur(40px)', opacity: 0.2, borderRadius: '50%' }}></div>
                  <div style={{ position: 'absolute', bottom: '-20px', left: '-20px', width: '100px', height: '100px', background: 'var(--gold)', filter: 'blur(40px)', opacity: 0.2, borderRadius: '50%' }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '1.5rem' }}>💳</span>
                    <span style={{ fontWeight: 700, fontStyle: 'italic', fontSize: '1.1rem', background: 'linear-gradient(135deg,#fff,#ccc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                      PETCARD
                    </span>
                  </div>
                  <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: '1.25rem', letterSpacing: '2px', fontWeight: 600 }}>
                    {cardNumber || '•••• •••• •••• ••••'}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.75rem', color: 'var(--text-secondary)' }}>
                    <div>
                      <p style={{ textTransform: 'uppercase', fontSize: '.6rem', letterSpacing: '1px', color: 'var(--text-muted)' }}>Titular</p>
                      <p style={{ color: '#fff', fontWeight: 600 }}>{cardHolder.toUpperCase() || 'SEU NOME'}</p>
                    </div>
                    <div>
                      <p style={{ textTransform: 'uppercase', fontSize: '.6rem', letterSpacing: '1px', color: 'var(--text-muted)' }}>Validade</p>
                      <p style={{ color: '#fff', fontWeight: 600 }}>{cardExpiry || 'MM/AA'}</p>
                    </div>
                  </div>
                </div>

                {/* Form Billing */}
                <form onSubmit={(e) => e.preventDefault()}>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '.8rem', marginBottom: '4px' }}>Número do Cartão</label>
                    <input 
                      type="text" 
                      placeholder="4000 1234 5678 9010" 
                      maxLength="19" 
                      required 
                      style={{ padding: '10px 12px', borderRadius: '8px' }}
                      value={cardNumber}
                      onChange={(e) => handleCardNumberChange(e.target.value)}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '.8rem', marginBottom: '4px' }}>Nome Impresso no Cartão</label>
                    <input 
                      type="text" 
                      placeholder="NOME DO TITULAR" 
                      required 
                      style={{ padding: '10px 12px', borderRadius: '8px' }}
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label style={{ fontSize: '.8rem', marginBottom: '4px' }}>Validade</label>
                      <input 
                        type="text" 
                        placeholder="MM/AA" 
                        maxLength="5" 
                        required 
                        style={{ padding: '10px 12px', borderRadius: '8px' }}
                        value={cardExpiry}
                        onChange={(e) => handleCardExpiryChange(e.target.value)}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label style={{ fontSize: '.8rem', marginBottom: '4px' }}>CVV</label>
                      <input 
                        type="password" 
                        placeholder="123" 
                        maxLength="3" 
                        required 
                        style={{ padding: '10px 12px', borderRadius: '8px' }}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                      />
                    </div>
                  </div>
                </form>
              </div>
            )}

            {paymentMethod === 'boleto' && (
              <div style={{ textAlign: 'center', animation: 'fadeInUp .3s ease' }}>
                <span style={{ fontSize: '3.5rem', display: 'block', marginBottom: '12px' }}>📄</span>
                <h4 style={{ marginBottom: '6px' }}>Pagamento via Boleto Bancário</h4>
                <p style={{ fontSize: '.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Copie o código de barras abaixo ou baixe o arquivo PDF para pagamento.
                </p>
                
                <div style={{ fontFamily: 'monospace', background: 'rgba(255,255,255,.05)', padding: '12px', border: '1px dashed var(--glass-border)', borderRadius: '10px', fontSize: '.75rem', letterSpacing: '1px', wordBreak: 'break-all', marginBottom: '16px', color: '#fff' }}>
                  34191.79001 01043.513184 91020.150008 7 97260000002990
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <button className="btn btn-outline btn-sm" onClick={copyBarcode}>📋 Copiar Linha</button>
                  <button className="btn btn-gold btn-sm" onClick={downloadBoleto}>📥 Baixar PDF</button>
                </div>
              </div>
            )}

          </div>

          <button 
            className="btn btn-primary btn-block btn-lg" 
            id="btn-confirm-payment" 
            onClick={processPayment}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '8px' }}>⌛</span>
                Processando pagamento...
              </>
            ) : (
              'Confirmar Pagamento'
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

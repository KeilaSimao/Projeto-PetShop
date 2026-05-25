import React, { useState } from 'react';
import { VETS, SCHEDULE_SERVICES, PRODUCTS, formatCurrency } from '../data';

const tipoIcon = (tipo) => {
  const map = { cachorro: '🐕', gato: '🐈', ave: '🦜', roedor: '🐹' };
  return map[tipo] || '🐾';
};

const formatDateStr = (dateVal) => {
  try {
    const [y, m, d] = dateVal.split('T')[0].split('-');
    return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  } catch { return dateVal; }
};

const paymentLabel = { pix: '📱 Pix', card: '💳 Cartão', boleto: '📄 Boleto' };

export default function History({
  isLoggedIn,
  currentUser,
  schedules,
  consultations,
  orders = [],
  removeSchedule,
  removeConsultation,
  navigateTo
}) {
  const [tab, setTab] = useState('todos');

  if (!isLoggedIn) {
    return (
      <section className="page-section">
        <div className="section-header">
          <h1>📋 <span className="gradient-text">Histórico</span></h1>
          <p className="section-subtitle">Todos os seus serviços e compras</p>
        </div>
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🔐</span>
          <h3>Faça login para ver o histórico</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '12px 0 24px' }}>
            Você precisa estar logado para acessar seus agendamentos e compras.
          </p>
          <button className="btn btn-primary" onClick={() => navigateTo('login')}>Entrar</button>
        </div>
      </section>
    );
  }

  const userSchedules = schedules.filter(s => s.userEmail === currentUser.email);
  const userConsultations = consultations.filter(c => c.userEmail === currentUser.email);
  const userOrders = orders.filter(o => o.user_email === currentUser.email);

  const totalBanho = userSchedules.length;
  const totalVet = userConsultations.length;
  const totalCompras = userOrders.length;
  const total = totalBanho + totalVet + totalCompras;

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>📋 <span className="gradient-text">Histórico</span></h1>
        <p className="section-subtitle">Todos os seus serviços e compras</p>
      </div>

      {/* Resumo */}
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginBottom: '32px', flexWrap: 'wrap' }}>
        {[
          { label: 'Total', value: total, icon: '📋' },
          { label: 'Banho & Tosa', value: totalBanho, icon: '🛁' },
          { label: 'Consultas', value: totalVet, icon: '🩺' },
          { label: 'Compras', value: totalCompras, icon: '🛒' },
        ].map(item => (
          <div key={item.label} className="glass-card" style={{ textAlign: 'center', padding: '20px 28px', minWidth: '120px' }}>
            <span style={{ fontSize: '1.8rem', display: 'block' }}>{item.icon}</span>
            <span style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--accent-light)' }}>{item.value}</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.label}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '28px', flexWrap: 'wrap' }}>
        {[
          { key: 'todos', label: '📋 Todos' },
          { key: 'banho', label: '🛁 Banho & Tosa' },
          { key: 'vet', label: '🩺 Veterinário' },
          { key: 'compras', label: '🛒 Compras' },
        ].map(t => (
          <button
            key={t.key}
            className={`btn ${tab === t.key ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: '720px', margin: '0 auto' }}>

        {/* Banho & Tosa */}
        {(tab === 'todos' || tab === 'banho') && (
          <>
            {tab === 'todos' && <h3 style={{ marginBottom: '16px', color: 'var(--accent-light)' }}>🛁 Banho & Tosa</h3>}
            {userSchedules.length === 0 ? (
              <div className="glass-card empty-state" style={{ marginBottom: '24px' }}>
                <span className="empty-state-icon">🛁</span>
                <p>Nenhum agendamento de banho & tosa</p>
                <button className="btn btn-outline" style={{ marginTop: '12px' }} onClick={() => navigateTo('schedule')}>
                  Agendar agora
                </button>
              </div>
            ) : (
              <div className="appointments-list" style={{ marginBottom: '32px' }}>
                {userSchedules.map(a => {
                  const service = SCHEDULE_SERVICES.find(s => s.id === a.serviceId);
                  return (
                    <div key={a.id} className="glass-card appointment-card">
                      <span className="appointment-icon">{service ? service.emoji : '🛁'}</span>
                      <div className="appointment-info">
                        <h4>{tipoIcon(a.animal)} {a.petName}</h4>
                        <p><strong>{service ? service.name : a.serviceId}</strong></p>
                        <p>Tutor: {a.responsibleName}</p>
                        <p className="appointment-date">📅 {formatDateStr(a.date)} às {a.time}</p>
                        {a.notes && <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', marginTop: '4px' }}>"{a.notes}"</p>}
                      </div>
                      <div className="appointment-actions">
                        <button className="btn btn-danger btn-sm" onClick={() => removeSchedule(a.id)}>Cancelar</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Veterinário */}
        {(tab === 'todos' || tab === 'vet') && (
          <>
            {tab === 'todos' && <h3 style={{ marginBottom: '16px', color: 'var(--accent-light)' }}>🩺 Consultas Veterinárias</h3>}
            {userConsultations.length === 0 ? (
              <div className="glass-card empty-state" style={{ marginBottom: '24px' }}>
                <span className="empty-state-icon">🩺</span>
                <p>Nenhuma consulta veterinária agendada</p>
                <button className="btn btn-outline" style={{ marginTop: '12px' }} onClick={() => navigateTo('vet')}>
                  Agendar consulta
                </button>
              </div>
            ) : (
              <div className="appointments-list" style={{ marginBottom: '32px' }}>
                {userConsultations.map(c => {
                  const vet = VETS.find(v => v.id === c.vetId);
                  return (
                    <div key={c.id} className="glass-card appointment-card">
                      <span className="appointment-icon">🩺</span>
                      <div className="appointment-info">
                        <h4>{tipoIcon(c.animal)} {c.petName}</h4>
                        <p><strong>{vet ? vet.name : 'Veterinário'}</strong></p>
                        {c.tutor && <p>Tutor: {c.tutor}</p>}
                        <p className="appointment-date">📅 {formatDateStr(c.date)} às {c.time}</p>
                        {c.symptoms && <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', marginTop: '4px' }}>"{c.symptoms}"</p>}
                      </div>
                      <div className="appointment-actions">
                        <button className="btn btn-danger btn-sm" onClick={() => removeConsultation(c.id)}>Cancelar</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Compras */}
        {(tab === 'todos' || tab === 'compras') && (
          <>
            {tab === 'todos' && <h3 style={{ marginBottom: '16px', color: 'var(--accent-light)' }}>🛒 Compras</h3>}
            {userOrders.length === 0 ? (
              <div className="glass-card empty-state">
                <span className="empty-state-icon">🛒</span>
                <p>Nenhuma compra realizada ainda</p>
                <button className="btn btn-outline" style={{ marginTop: '12px' }} onClick={() => navigateTo('products')}>
                  Ir para a loja
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {userOrders.map(order => {
                  const items = Array.isArray(order.items) ? order.items : [];
                  return (
                    <div key={order.id} className="glass-card" style={{ padding: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                        <div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Pedido</span>
                          <h4 style={{ color: 'var(--accent-light)', margin: '2px 0' }}>#{order.order_number}</h4>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {new Date(order.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                          </span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{paymentLabel[order.payment_method] || order.payment_method}</span>
                          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--gold)' }}>{formatCurrency(Number(order.total))}</div>
                          {Number(order.cashback_used) > 0 && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--green)' }}>Desconto: - {formatCurrency(Number(order.cashback_used))}</div>
                          )}
                          {Number(order.cashback_earned) > 0 && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--green)' }}>Cashback: + {formatCurrency(Number(order.cashback_earned))}</div>
                          )}
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {items.map((item, idx) => {
                          const p = PRODUCTS.find(pr => pr.id === item.productId);
                          if (!p) return null;
                          return (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', alignItems: 'center' }}>
                              <span>{p.emoji} {p.name} <strong style={{ color: 'var(--accent-light)' }}>x{item.qty}</strong></span>
                              <span style={{ fontWeight: 600 }}>{formatCurrency(p.price * item.qty)}</span>
                            </div>
                          );
                        })}
                        {(order.recipient_name || order.shipping_method) && (
                          <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--glass-border)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {order.recipient_name && <div>👤 {order.recipient_name}</div>}
                            {order.shipping_method && (
                              <div>🚚 {order.shipping_method}
                                {Number(order.shipping_fee) > 0
                                  ? ` — ${formatCurrency(Number(order.shipping_fee))}`
                                  : ' — Grátis'}
                              </div>
                            )}
                            {order.address && order.address.type !== 'pickup' && order.address.street && (
                              <div>📍 {order.address.street}, {order.address.number}{order.address.complement ? ` ${order.address.complement}` : ''} — {order.address.city}/{order.address.uf}</div>
                            )}
                            {order.address?.type === 'pickup' && <div>📍 Retirada na loja</div>}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

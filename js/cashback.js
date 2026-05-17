/* ========== CASHBACK.JS - Sistema de Cashback ========== */

const CASHBACK_KEY = 'petshop_cashback';

function getCashbackData() {
    return JSON.parse(localStorage.getItem(CASHBACK_KEY) || '{}');
}

function saveCashbackData(data) {
    localStorage.setItem(CASHBACK_KEY, JSON.stringify(data));
}

function getUserCashbackData() {
    const user = getCurrentUser();
    if (!user) return { balance: 0, history: [], totalEarned: 0, totalUsed: 0 };
    const data = getCashbackData();
    return data[user.email] || { balance: 0, history: [], totalEarned: 0, totalUsed: 0 };
}

function initCashbackForUser(email) {
    const data = getCashbackData();
    if (!data[email]) {
        data[email] = { balance: 0, history: [], totalEarned: 0, totalUsed: 0 };
        saveCashbackData(data);
    }
}

function getCashbackBalance() {
    return getUserCashbackData().balance;
}

function creditCashback(amount, description) {
    const user = getCurrentUser();
    if (!user) return;
    const data = getCashbackData();
    if (!data[user.email]) {
        data[user.email] = { balance: 0, history: [], totalEarned: 0, totalUsed: 0 };
    }
    const userData = data[user.email];
    userData.balance += amount;
    userData.totalEarned += amount;
    userData.history.unshift({
        id: generateId(),
        type: 'credit',
        amount,
        description,
        date: new Date().toISOString()
    });
    saveCashbackData(data);
}

function debitCashback(amount, description) {
    const user = getCurrentUser();
    if (!user) return;
    const data = getCashbackData();
    const userData = data[user.email];
    if (!userData || userData.balance < amount) return;
    userData.balance -= amount;
    userData.totalUsed += amount;
    userData.history.unshift({
        id: generateId(),
        type: 'debit',
        amount,
        description,
        date: new Date().toISOString()
    });
    saveCashbackData(data);
}

function renderCashbackPage() {
    const content = document.getElementById('app-content');

    if (!isLoggedIn()) {
        content.innerHTML = `
            <section class="page-section">
                <div class="section-header">
                    <h1>💰 Área de <span class="gradient-text">Cashback</span></h1>
                    <p class="section-subtitle">Ganhe de volta a cada compra!</p>
                </div>
                <div class="glass-card" style="text-align:center;padding:60px">
                    <span style="font-size:3rem;display:block;margin-bottom:16px">🔐</span>
                    <h3>Faça login para ver seu cashback</h3>
                    <p style="color:var(--text-secondary);margin:12px 0 24px">Você precisa estar logado para acessar sua área de cashback.</p>
                    <button class="btn btn-primary" onclick="navigateTo('login')">Entrar</button>
                </div>

                <div class="promo-banner" style="margin-top:40px">
                    <div class="promo-card glass-card">
                        <div>
                            <h3>🎉 Como funciona o Cashback?</h3>
                            <p style="margin-top:8px;color:var(--text-secondary)">
                                1. Faça compras na nossa loja<br>
                                2. Receba <strong style="color:var(--gold)">5% de volta</strong> em cada compra<br>
                                3. Use seu saldo como <strong style="color:var(--green)">desconto</strong> nas próximas compras!
                            </p>
                        </div>
                        <span class="promo-icon">💰</span>
                    </div>
                </div>
            </section>
        `;
        return;
    }

    const cbData = getUserCashbackData();

    content.innerHTML = `
        <section class="page-section">
            <div class="section-header">
                <h1>💰 Meu <span class="gradient-text">Cashback</span></h1>
                <p class="section-subtitle">Acompanhe seus ganhos e utilize seus créditos</p>
            </div>

            <div class="glass-card cashback-balance-card">
                <p class="balance-label">Saldo Disponível</p>
                <p class="balance-value">${formatCurrency(cbData.balance)}</p>
                <p class="balance-info">Use no carrinho como desconto na próxima compra!</p>
            </div>

            <div class="cashback-stats">
                <div class="glass-card cashback-stat">
                    <p class="stat-value" style="color:var(--green)">${formatCurrency(cbData.totalEarned)}</p>
                    <p class="stat-label">Total Ganho</p>
                </div>
                <div class="glass-card cashback-stat">
                    <p class="stat-value" style="color:var(--accent-light)">${formatCurrency(cbData.totalUsed)}</p>
                    <p class="stat-label">Total Utilizado</p>
                </div>
                <div class="glass-card cashback-stat">
                    <p class="stat-value" style="color:var(--gold)">${cbData.history.length}</p>
                    <p class="stat-label">Transações</p>
                </div>
            </div>

            <div class="glass-card" style="padding:8px 24px">
                <div style="display:flex;align-items:center;gap:12px;padding:16px 0">
                    <span style="font-size:1.5rem">💡</span>
                    <p style="font-size:.9rem;color:var(--text-secondary)">
                        A cada compra na loja, você ganha <strong style="color:var(--gold)">5% de cashback</strong>. 
                        No carrinho, marque a opção para usar seu saldo como desconto!
                    </p>
                </div>
            </div>

            <div class="cashback-history" style="margin-top:32px">
                <h3>📊 Histórico de Transações</h3>
                ${cbData.history.length === 0
                    ? `<div class="glass-card empty-state" style="margin-top:16px"><span class="empty-state-icon">📊</span><p>Nenhuma transação ainda. Faça sua primeira compra!</p></div>`
                    : `<div style="margin-top:16px">${cbData.history.map(h => {
                        const date = new Date(h.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
                        return `
                            <div class="history-item">
                                <div class="history-info">
                                    <span class="history-icon ${h.type}">${h.type === 'credit' ? '↗️' : '↙️'}</span>
                                    <div>
                                        <p class="history-desc">${h.description}</p>
                                        <p class="history-date">${date}</p>
                                    </div>
                                </div>
                                <span class="history-amount ${h.type}">${h.type === 'credit' ? '+' : '-'} ${formatCurrency(h.amount)}</span>
                            </div>
                        `;
                    }).join('')}</div>`
                }
            </div>
        </section>
    `;
}

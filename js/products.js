/* ========== PRODUCTS.JS - Loja & Carrinho ========== */

const CART_KEY = 'petshop_cart';

const PRODUCTS = [
    { id: 'sh1', name: 'Shampoo Neutro 500ml', category: 'shampoo', price: 29.90, emoji: '🧴', desc: 'Shampoo suave para todos os tipos de pelo.' },
    { id: 'sh2', name: 'Shampoo Antipulgas 300ml', category: 'shampoo', price: 39.90, emoji: '🧴', desc: 'Elimina pulgas e carrapatos com eficácia.' },
    { id: 'sh3', name: 'Shampoo Pelos Claros 400ml', category: 'shampoo', price: 34.90, emoji: '🧴', desc: 'Realça o brilho de pelos claros e brancos.' },
    { id: 'co1', name: 'Coleira Nylon P', category: 'coleira', price: 24.90, emoji: '📿', desc: 'Coleira resistente de nylon para pets pequenos.' },
    { id: 'co2', name: 'Coleira Couro M', category: 'coleira', price: 49.90, emoji: '📿', desc: 'Coleira de couro legítimo, confortável e elegante.' },
    { id: 'co3', name: 'Coleira Anti-Pulgas', category: 'coleira', price: 59.90, emoji: '📿', desc: 'Proteção contínua contra pulgas por até 8 meses.' },
    { id: 'br1', name: 'Bola de Borracha', category: 'brinquedos', price: 19.90, emoji: '🎾', desc: 'Bola atóxica super resistente a mordidas.' },
    { id: 'br2', name: 'Mordedor de Corda', category: 'brinquedos', price: 14.90, emoji: '🪢', desc: 'Ideal para saúde dental e brincadeiras.' },
    { id: 'br3', name: 'Ratinho de Pelúcia', category: 'brinquedos', price: 12.90, emoji: '🐭', desc: 'Brinquedo de pelúcia ideal para gatos.' },
    { id: 'gu1', name: 'Guia Retrátil 5m', category: 'guias', price: 69.90, emoji: '🦮', desc: 'Guia retrátil com trava e 5 metros de extensão.' },
    { id: 'gu2', name: 'Guia de Nylon Simples', category: 'guias', price: 22.90, emoji: '🦮', desc: 'Guia prática e leve para passeios diários.' },
    { id: 'gu3', name: 'Guia de Couro Premium', category: 'guias', price: 89.90, emoji: '🦮', desc: 'Guia de couro premium com costura reforçada.' },
];

const CATEGORY_COLORS = {
    shampoo: 'cat-shampoo',
    coleira: 'cat-coleira',
    brinquedos: 'cat-brinquedos',
    guias: 'cat-guias'
};

const CATEGORY_LABELS = {
    shampoo: 'Shampoo',
    coleira: 'Coleira',
    brinquedos: 'Brinquedos',
    guias: 'Guias'
};

function getProducts() { return PRODUCTS; }

// Cart functions
function getCart() {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
}

function initCart() {
    updateCartBadge();
    renderCartSidebar();
}

function addToCart(productId) {
    if (!isLoggedIn()) {
        showToast('Faça login para adicionar ao carrinho!', 'warning');
        navigateTo('login');
        return;
    }
    const cart = getCart();
    const existing = cart.find(i => i.productId === productId);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ productId, qty: 1 });
    }
    saveCart(cart);
    renderCartSidebar();
    const product = PRODUCTS.find(p => p.id === productId);
    showToast(`${product.name} adicionado ao carrinho!`, 'success');
}

function removeFromCart(productId) {
    let cart = getCart().filter(i => i.productId !== productId);
    saveCart(cart);
    renderCartSidebar();
}

function updateCartQty(productId, delta) {
    let cart = getCart();
    const item = cart.find(i => i.productId === productId);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) cart = cart.filter(i => i.productId !== productId);
    }
    saveCart(cart);
    renderCartSidebar();
}

function getCartTotal() {
    return getCart().reduce((sum, item) => {
        const p = PRODUCTS.find(pr => pr.id === item.productId);
        return sum + (p ? p.price * item.qty : 0);
    }, 0);
}

function getCartCount() {
    return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function updateCartBadge() {
    const badge = document.getElementById('cart-count');
    const count = getCartCount();
    badge.textContent = count;
    badge.classList.toggle('hidden', count === 0);
}

function renderCartSidebar() {
    const itemsEl = document.getElementById('cart-items');
    const footerEl = document.getElementById('cart-footer');
    const cart = getCart();

    if (cart.length === 0) {
        itemsEl.innerHTML = `<div class="cart-empty"><span class="cart-empty-icon">🛒</span><p>Seu carrinho está vazio</p></div>`;
        footerEl.innerHTML = '';
        return;
    }

    itemsEl.innerHTML = cart.map(item => {
        const p = PRODUCTS.find(pr => pr.id === item.productId);
        if (!p) return '';
        return `
            <div class="cart-item">
                <div class="cart-item-icon ${CATEGORY_COLORS[p.category]}" style="background:${getCategoryGradient(p.category)}">${p.emoji}</div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${p.name}</div>
                    <div class="cart-item-price">${formatCurrency(p.price)}</div>
                </div>
                <div class="cart-item-controls">
                    <button onclick="updateCartQty('${p.id}', -1)">−</button>
                    <span class="cart-item-qty">${item.qty}</span>
                    <button onclick="updateCartQty('${p.id}', 1)">+</button>
                </div>
            </div>
        `;
    }).join('');

    const total = getCartTotal();
    const cashbackAmount = total * 0.05;
    const userCashback = isLoggedIn() ? getCashbackBalance() : 0;

    footerEl.innerHTML = `
        <div class="cart-total">
            <span class="label">Subtotal</span>
            <span class="value">${formatCurrency(total)}</span>
        </div>
        ${userCashback > 0 ? `
            <div class="cart-total">
                <span class="label">Cashback disponível</span>
                <span class="value" style="color:var(--green)">- ${formatCurrency(Math.min(userCashback, total))}</span>
            </div>
            <div style="margin-bottom:8px">
                <label style="display:flex;align-items:center;gap:8px;font-size:.85rem;color:var(--text-secondary);cursor:pointer">
                    <input type="checkbox" id="use-cashback" style="accent-color:var(--accent)"> Usar cashback como desconto
                </label>
            </div>
        ` : ''}
        <div class="cart-total final">
            <span class="label">Total</span>
            <span class="value">${formatCurrency(total)}</span>
        </div>
        <div class="cart-cashback-info">🎉 Você ganhará ${formatCurrency(cashbackAmount)} de cashback nesta compra!</div>
        <button class="btn btn-primary btn-block" onclick="checkout()">Finalizar Compra</button>
    `;
}

function getCategoryGradient(cat) {
    const gradients = {
        shampoo: 'linear-gradient(135deg,#667eea,#764ba2)',
        coleira: 'linear-gradient(135deg,#f093fb,#f5576c)',
        brinquedos: 'linear-gradient(135deg,#4facfe,#00f2fe)',
        guias: 'linear-gradient(135deg,#43e97b,#38f9d7)'
    };
    return gradients[cat] || gradients.shampoo;
}

let currentPaymentMethod = 'pix';

function checkout() {
    if (!isLoggedIn()) {
        showToast('Faça login para finalizar a compra!', 'warning');
        return;
    }
    const cart = getCart();
    if (cart.length === 0) {
        showToast('Carrinho vazio!', 'warning');
        return;
    }

    let subtotal = getCartTotal();
    let total = subtotal;
    let cashbackUsed = 0;
    const useCB = document.getElementById('use-cashback');
    if (useCB && useCB.checked) {
        const available = getCashbackBalance();
        cashbackUsed = Math.min(available, subtotal);
        total -= cashbackUsed;
    }

    const cashbackEarned = total * 0.05;

    const orderData = {
        subtotal,
        cashbackUsed,
        total,
        cashbackEarned
    };
    sessionStorage.setItem('petshop_pending_order', JSON.stringify(orderData));

    toggleCart();
    navigateTo('payment');
}

function renderPaymentPage() {
    const content = document.getElementById('app-content');
    const orderDataStr = sessionStorage.getItem('petshop_pending_order');
    if (!orderDataStr) {
        content.innerHTML = `
            <section class="page-section">
                <div class="glass-card" style="text-align:center;padding:60px">
                    <span style="font-size:3rem;display:block;margin-bottom:16px">🛒</span>
                    <h3>Nenhum pedido pendente</h3>
                    <p style="color:var(--text-secondary);margin:12px 0 24px">Adicione itens ao carrinho e clique em Finalizar Compra.</p>
                    <button class="btn btn-primary" onclick="navigateTo('products')">🛍️ Ir para a Loja</button>
                </div>
            </section>
        `;
        return;
    }

    const orderData = JSON.parse(orderDataStr);
    const cart = getCart();
    if (cart.length === 0) {
        content.innerHTML = `
            <section class="page-section">
                <div class="glass-card" style="text-align:center;padding:60px">
                    <span style="font-size:3rem;display:block;margin-bottom:16px">🛒</span>
                    <h3>Seu carrinho está vazio</h3>
                    <button class="btn btn-primary" onclick="navigateTo('products')">🛍️ Ir para a Loja</button>
                </div>
            </section>
        `;
        return;
    }

    content.innerHTML = `
        <section class="page-section">
            <div class="section-header">
                <h1>💳 Tela de <span class="gradient-text">Pagamento</span></h1>
                <p class="section-subtitle">Escolha como prefere pagar e confirme seu pedido</p>
            </div>
            
            <div class="schedule-grid">
                <!-- Coluna 1: Resumo do Pedido -->
                <div class="glass-card">
                    <h3 style="margin-bottom:20px;display:flex;align-items:center;gap:10px">📋 Resumo do Pedido</h3>
                    
                    <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:20px;border-bottom:1px solid var(--glass-border);padding-bottom:20px">
                        ${cart.map(item => {
                            const p = PRODUCTS.find(pr => pr.id === item.productId);
                            if (!p) return '';
                            return `
                                <div style="display:flex;justify-content:space-between;align-items:center;font-size:.9rem">
                                    <div style="display:flex;align-items:center;gap:8px">
                                        <span style="font-size:1.2rem">${p.emoji}</span>
                                        <span>${p.name} <strong style="color:var(--accent-light)">x${item.qty}</strong></span>
                                    </div>
                                    <span style="font-weight:600">${formatCurrency(p.price * item.qty)}</span>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <div style="display:flex;flex-direction:column;gap:8px;font-size:.95rem">
                        <div style="display:flex;justify-content:space-between">
                            <span style="color:var(--text-secondary)">Subtotal:</span>
                            <span>${formatCurrency(orderData.subtotal)}</span>
                        </div>
                        ${orderData.cashbackUsed > 0 ? `
                            <div style="display:flex;justify-content:space-between;color:var(--green)">
                                <span>Desconto de Cashback:</span>
                                <span>- ${formatCurrency(orderData.cashbackUsed)}</span>
                            </div>
                        ` : ''}
                        <div style="display:flex;justify-content:space-between;font-size:1.2rem;font-weight:700;border-top:1px solid var(--glass-border);padding-top:12px;margin-top:8px">
                            <span>Total a Pagar:</span>
                            <span style="color:var(--gold)" id="payment-final-total">${formatCurrency(orderData.total)}</span>
                        </div>
                        <div style="margin-top:12px;padding:10px;background:rgba(16,185,129,.1);border-radius:10px;color:var(--green);font-size:.85rem;text-align:center;font-weight:600">
                            🎉 Você receberá ${formatCurrency(orderData.cashbackEarned)} de cashback!
                        </div>
                    </div>
                </div>

                <!-- Coluna 2: Escolha de Pagamento -->
                <div class="glass-card">
                    <h3 style="margin-bottom:20px">💳 Método de Pagamento</h3>
                    
                    <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:10px;margin-bottom:24px">
                        <button class="filter-btn active" id="btn-pay-pix" style="width:100%" onclick="selectPaymentMethod('pix')">📱 Pix</button>
                        <button class="filter-btn" id="btn-pay-card" style="width:100%" onclick="selectPaymentMethod('card')">💳 Cartão</button>
                        <button class="filter-btn" id="btn-pay-boleto" style="width:100%" onclick="selectPaymentMethod('boleto')">📄 Boleto</button>
                    </div>

                    <!-- Detalhes do Pagamento -->
                    <div id="payment-method-details" class="glass-card" style="background:rgba(0,0,0,0.15);padding:20px;margin-bottom:20px">
                        <!-- Conteúdo dinâmico -->
                    </div>

                    <button class="btn btn-primary btn-block btn-lg" id="btn-confirm-payment" onclick="processPayment()">
                        Confirmar Pagamento
                    </button>
                </div>
            </div>
        </section>
    `;

    selectPaymentMethod('pix');
}

function selectPaymentMethod(method) {
    currentPaymentMethod = method;
    
    document.getElementById('btn-pay-pix').classList.toggle('active', method === 'pix');
    document.getElementById('btn-pay-card').classList.toggle('active', method === 'card');
    document.getElementById('btn-pay-boleto').classList.toggle('active', method === 'boleto');

    const container = document.getElementById('payment-method-details');

    if (method === 'pix') {
        container.innerHTML = `
            <div style="text-align:center;animation:fadeInUp .3s ease">
                <span style="font-size:3.5rem;display:block;margin-bottom:12px">📱</span>
                <h4 style="margin-bottom:6px">Pagamento Instantâneo via Pix</h4>
                <p style="font-size:.85rem;color:var(--text-secondary);margin-bottom:16px">Escaneie o QR Code abaixo ou copie a chave Pix Copia e Cola.</p>
                
                <div style="background:#fff;padding:12px;border-radius:12px;width:150px;height:150px;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.3)">
                    <svg viewBox="0 0 100 100" style="width:130px;height:130px">
                        <path d="M0,0h30v30h-30z M10,10h10v10h-10z M0,70h30v30h-30z M10,80h10v10h-10z M70,0h30v30h-30z M80,10h10v10h-10z M40,10h10v10h-10z M50,40h10v10h-10z M70,50h10v10h-10z M80,80h10v10h-10z M40,70h20v10h-20z M60,60h10v10h-10z M80,60h10v10h-10z" fill="#0f172a"/>
                        <rect x="35" y="35" width="30" height="30" rx="4" fill="var(--accent)" opacity="0.3"/>
                        <circle cx="50" cy="50" r="8" fill="var(--accent)"/>
                    </svg>
                </div>

                <div class="form-group" style="margin-bottom:0">
                    <label style="font-size:.8rem">Chave Pix Copia e Cola</label>
                    <div style="display:flex;gap:8px">
                        <input type="text" readonly value="00020126360014BR.GOV.BCB.PIX0114petshoppremium@pix.com.br5204000053039865405" style="font-size:.8rem;padding:8px 12px;background:rgba(255,255,255,0.05);border:1px solid var(--glass-border);border-radius:8px;color:#fff;width:100%">
                        <button class="btn btn-gold btn-sm" style="padding:0 12px;border-radius:8px" onclick="copyPixKey()">Copiar</button>
                    </div>
                </div>
            </div>
        `;
    } else if (method === 'card') {
        container.innerHTML = `
            <div style="animation:fadeInUp .3s ease">
                <div id="credit-card-preview" style="background:linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.03));border:1px solid rgba(255,255,255,0.25);border-radius:16px;padding:20px;height:160px;margin-bottom:20px;display:flex;flex-direction:column;justify-content:space-between;backdrop-filter:blur(10px);box-shadow:0 10px 30px rgba(0,0,0,0.3);position:relative;overflow:hidden">
                    <div style="position:absolute;top:-20px;right:-20px;width:100px;height:100px;background:var(--accent);filter:blur(40px);opacity:0.2;border-radius:50%"></div>
                    <div style="position:absolute;bottom:-20px;left:-20px;width:100px;height:100px;background:var(--gold);filter:blur(40px);opacity:0.2;border-radius:50%"></div>
                    <div style="display:flex;justify-content:space-between;align-items:center">
                        <span style="font-size:1.5rem">💳</span>
                        <span style="font-weight:700;font-style:italic;font-size:1.1rem;background:linear-gradient(135deg,#fff,#ccc);-webkit-background-clip:text;-webkit-text-fill-color:transparent">PETCARD</span>
                    </div>
                    <div style="font-family:'Outfit',sans-serif;font-size:1.25rem;letter-spacing:2px;font-weight:600" id="preview-card-number">•••• •••• •••• ••••</div>
                    <div style="display:flex;justify-content:space-between;font-size:.75rem;color:var(--text-secondary)">
                        <div>
                            <p style="text-transform:uppercase;font-size:.6rem;letter-spacing:1px;color:var(--text-muted)">Titular</p>
                            <p id="preview-card-holder" style="color:#fff;font-weight:600">SEU NOME</p>
                        </div>
                        <div>
                            <p style="text-transform:uppercase;font-size:.6rem;letter-spacing:1px;color:var(--text-muted)">Validade</p>
                            <p id="preview-card-expiry" style="color:#fff;font-weight:600">MM/AA</p>
                        </div>
                    </div>
                </div>

                <form id="credit-card-form" onsubmit="event.preventDefault()">
                    <div class="form-group" style="margin-bottom:12px">
                        <label style="font-size:.8rem;margin-bottom:4px">Número do Cartão</label>
                        <input type="text" id="card-number" placeholder="4000 1234 5678 9010" maxlength="19" required oninput="updateCardNumber(this.value)" style="padding:10px 12px;border-radius:8px">
                    </div>
                    <div class="form-group" style="margin-bottom:12px">
                        <label style="font-size:.8rem;margin-bottom:4px">Nome Impresso no Cartão</label>
                        <input type="text" id="card-holder" placeholder="NOME DO TITULAR" required oninput="updateCardHolder(this.value)" style="padding:10px 12px;border-radius:8px">
                    </div>
                    <div class="form-row">
                        <div class="form-group" style="margin-bottom:0">
                            <label style="font-size:.8rem;margin-bottom:4px">Validade</label>
                            <input type="text" id="card-expiry" placeholder="MM/AA" maxlength="5" required oninput="updateCardExpiry(this.value)" style="padding:10px 12px;border-radius:8px">
                        </div>
                        <div class="form-group" style="margin-bottom:0">
                            <label style="font-size:.8rem;margin-bottom:4px">CVV</label>
                            <input type="password" id="card-cvv" placeholder="123" maxlength="3" required style="padding:10px 12px;border-radius:8px">
                        </div>
                    </div>
                </form>
            </div>
        `;
    } else if (method === 'boleto') {
        container.innerHTML = `
            <div style="text-align:center;animation:fadeInUp .3s ease">
                <span style="font-size:3.5rem;display:block;margin-bottom:12px">📄</span>
                <h4 style="margin-bottom:6px">Pagamento via Boleto Bancário</h4>
                <p style="font-size:.85rem;color:var(--text-secondary);margin-bottom:16px">Copie o código de barras abaixo ou baixe o arquivo PDF para pagamento.</p>
                
                <div style="font-family:monospace;background:rgba(255,255,255,.05);padding:12px;border:1px dashed var(--glass-border);border-radius:10px;font-size:.75rem;letter-spacing:1px;word-break:break-all;margin-bottom:16px;color:#fff" id="barcode-display">
                    34191.79001 01043.513184 91020.150008 7 97260000002990
                </div>

                <div style="display:flex;gap:10px;justify-content:center">
                    <button class="btn btn-outline btn-sm" onclick="copyBarcode()">📋 Copiar Linha</button>
                    <button class="btn btn-gold btn-sm" onclick="downloadBoleto()">📥 Baixar PDF</button>
                </div>
            </div>
        `;
    }
}

function updateCardNumber(val) {
    let formatted = val.replace(/\D/g, '');
    formatted = formatted.match(/.{1,4}/g)?.join(' ') || '';
    document.getElementById('card-number').value = formatted;
    document.getElementById('preview-card-number').textContent = formatted || '•••• •••• •••• ••••';
}

function updateCardHolder(val) {
    document.getElementById('preview-card-holder').textContent = val.toUpperCase() || 'SEU NOME';
}

function updateCardExpiry(val) {
    let formatted = val.replace(/\D/g, '');
    if (formatted.length > 2) {
        formatted = formatted.substring(0, 2) + '/' + formatted.substring(2, 4);
    }
    document.getElementById('card-expiry').value = formatted;
    document.getElementById('preview-card-expiry').textContent = formatted || 'MM/AA';
}

function copyPixKey() {
    navigator.clipboard.writeText("00020126360014BR.GOV.BCB.PIX0114petshoppremium@pix.com.br5204000053039865405");
    showToast("Chave Pix copiada com sucesso!", "success");
}

function copyBarcode() {
    navigator.clipboard.writeText("34191.79001 01043.513184 91020.150008 7 97260000002990");
    showToast("Código de barras copiado!", "success");
}

function downloadBoleto() {
    showToast("Baixando boleto em PDF...", "info");
    setTimeout(() => {
        showToast("Download do boleto concluído! 📄", "success");
    }, 1000);
}

function processPayment() {
    if (currentPaymentMethod === 'card') {
        const num = document.getElementById('card-number').value;
        const holder = document.getElementById('card-holder').value;
        const expiry = document.getElementById('card-expiry').value;
        const cvv = document.getElementById('card-cvv').value;

        if (!num || !holder || !expiry || !cvv) {
            showToast("Preencha todos os campos do cartão!", "warning");
            return;
        }
    }

    const btn = document.getElementById('btn-confirm-payment');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `
        <span style="display:inline-block;animation:spin 1s linear infinite;margin-right:8px">⌛</span>
        Processando pagamento...
    `;

    setTimeout(() => {
        const orderDataStr = sessionStorage.getItem('petshop_pending_order');
        if (!orderDataStr) {
            showToast("Erro ao carregar dados do pedido.", "error");
            btn.disabled = false;
            btn.innerHTML = originalText;
            return;
        }

        const orderData = JSON.parse(orderDataStr);

        if (orderData.cashbackUsed > 0) {
            debitCashback(orderData.cashbackUsed, 'Desconto na compra');
        }
        if (orderData.cashbackEarned > 0) {
            creditCashback(orderData.cashbackEarned, 'Cashback da compra');
        }

        saveCart([]);
        sessionStorage.removeItem('petshop_pending_order');

        renderSuccessPage(orderData);
    }, 1800);
}

function renderSuccessPage(orderData) {
    const content = document.getElementById('app-content');
    const orderNumber = Math.floor(100000 + Math.random() * 900000);
    
    content.innerHTML = `
        <section class="page-section" style="text-align:center;animation:fadeInUp .5s ease">
            <div class="glass-card" style="max-width:600px;margin:40px auto;padding:50px 40px">
                <span style="font-size:4rem;display:block;margin-bottom:20px;filter:drop-shadow(0 4px 10px rgba(16,185,129,.4))">🎉</span>
                <h1 class="gradient-text" style="font-size:2.2rem;margin-bottom:12px">Pagamento Confirmado!</h1>
                <p style="color:var(--text-secondary);margin-bottom:24px">Obrigado por comprar na PetShop Premium. Seu pedido já está sendo preparado com muito carinho para o seu pet!</p>
                
                <div class="glass-card" style="background:rgba(255,255,255,.03);padding:20px;margin-bottom:30px;text-align:left">
                    <p style="margin-bottom:8px"><strong>Número do Pedido:</strong> <span style="color:var(--accent-light)">#${orderNumber}</span></p>
                    <p style="margin-bottom:8px"><strong>Valor Pago:</strong> <span style="color:var(--gold)">${formatCurrency(orderData.total)}</span></p>
                    ${orderData.cashbackUsed > 0 ? `<p style="margin-bottom:8px"><strong>Desconto de Cashback:</strong> <span style="color:var(--green)">- ${formatCurrency(orderData.cashbackUsed)}</span></p>` : ''}
                    <p style="color:var(--green)"><strong>Cashback acumulado nesta compra:</strong> + ${formatCurrency(orderData.cashbackEarned)}</p>
                </div>

                <div style="display:flex;gap:12px;justify-content:center">
                    <button class="btn btn-primary" onclick="navigateTo('home')">🏠 Voltar ao Início</button>
                    <button class="btn btn-outline" onclick="navigateTo('cashback')">💰 Ver Meu Cashback</button>
                </div>
            </div>
        </section>
    `;

    showToast("Pedido confirmado e pago! 🐾🎉", "success");
    if (currentPage === 'cashback') renderCashbackPage();
}


// Render product card
function renderProductCard(product) {
    return `
        <div class="glass-card product-card">
            <div class="product-image ${CATEGORY_COLORS[product.category]}">
                <span style="font-size:3.5rem;filter:drop-shadow(0 4px 8px rgba(0,0,0,.3))">${product.emoji}</span>
            </div>
            <div class="product-info">
                <span class="product-category">${CATEGORY_LABELS[product.category]}</span>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.desc}</p>
                <div class="product-footer">
                    <span class="product-price">${formatCurrency(product.price)}</span>
                    <button class="btn-add-cart" onclick="addToCart('${product.id}')">+ Carrinho</button>
                </div>
            </div>
        </div>
    `;
}

// Render products page
function renderProductsPage() {
    const content = document.getElementById('app-content');
    content.innerHTML = `
        <section class="page-section">
            <div class="section-header">
                <h1>🛍️ Nossa <span class="gradient-text">Loja</span></h1>
                <p class="section-subtitle">Produtos de qualidade para o seu pet</p>
            </div>
            <div class="filter-bar" id="filter-bar">
                <button class="filter-btn active" onclick="filterProducts('all')">Todos</button>
                <button class="filter-btn" onclick="filterProducts('shampoo')">🧴 Shampoo</button>
                <button class="filter-btn" onclick="filterProducts('coleira')">📿 Coleira</button>
                <button class="filter-btn" onclick="filterProducts('brinquedos')">🎾 Brinquedos</button>
                <button class="filter-btn" onclick="filterProducts('guias')">🦮 Guias</button>
            </div>
            <div class="product-grid" id="product-grid">
                ${PRODUCTS.map(p => renderProductCard(p)).join('')}
            </div>
        </section>
    `;
}

function filterProducts(category) {
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    const filtered = category === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === category);
    document.getElementById('product-grid').innerHTML = filtered.map(p => renderProductCard(p)).join('');
}

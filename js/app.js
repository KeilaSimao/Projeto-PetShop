/* ========== APP.JS - Core Router & Utilities ========== */

// Current page state
let currentPage = 'home';

// Navigate to a page
function navigateTo(page) {
    currentPage = page;
    const content = document.getElementById('app-content');

    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.page === page);
    });

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Render page
    switch (page) {
        case 'home':
            renderHomePage();
            break;
        case 'products':
            renderProductsPage();
            break;
        case 'schedule':
            renderSchedulePage();
            break;
        case 'vet':
            renderVetPage();
            break;
        case 'cashback':
            renderCashbackPage();
            break;
        case 'login':
            renderLoginPage();
            break;
        case 'register':
            renderRegisterPage();
            break;
        case 'payment':
            renderPaymentPage();
            break;
        default:
            renderHomePage();
    }
}

// Format currency BRL
function formatCurrency(value) {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Show toast notification
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
}

// Toggle mobile menu
function toggleMobileMenu() {
    document.getElementById('mobile-menu').classList.toggle('open');
}

// Toggle cart sidebar
function toggleCart() {
    document.getElementById('cart-sidebar').classList.toggle('open');
    document.getElementById('cart-overlay').classList.toggle('open');
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// Render home page
function renderHomePage() {
    const content = document.getElementById('app-content');
    const featured = getProducts().slice(0, 4);

    content.innerHTML = `
        <section class="hero">
            <h1>Tudo que seu Pet merece 🐾</h1>
            <p>Produtos premium, banho & tosa profissional, consultas veterinárias e cashback exclusivo em cada compra.</p>
            <div class="hero-buttons">
                <button class="btn btn-primary" onclick="navigateTo('products')">🛍️ Ver Produtos</button>
                <button class="btn btn-gold" onclick="navigateTo('schedule')">📅 Agendar Banho</button>
                <button class="btn btn-outline" onclick="navigateTo('cashback')">💰 Meu Cashback</button>
            </div>
            <div class="hero-features">
                <div class="glass-card hero-feature">
                    <span class="feature-icon">🛍️</span>
                    <h3>Loja Completa</h3>
                    <p>Shampoos, coleiras, brinquedos e guias de qualidade premium.</p>
                </div>
                <div class="glass-card hero-feature">
                    <span class="feature-icon">🛁</span>
                    <h3>Banho & Tosa</h3>
                    <p>Profissionais experientes para deixar seu pet lindo e cheiroso.</p>
                </div>
                <div class="glass-card hero-feature">
                    <span class="feature-icon">🩺</span>
                    <h3>Veterinário</h3>
                    <p>Consultas com veterinários qualificados para a saúde do seu pet.</p>
                </div>
                <div class="glass-card hero-feature">
                    <span class="feature-icon">💰</span>
                    <h3>Cashback</h3>
                    <p>Ganhe 5% de volta em cada compra para usar como desconto.</p>
                </div>
            </div>
        </section>

        <section class="featured-section">
            <h2>✨ Produtos em <span class="gradient-text">Destaque</span></h2>
            <div class="featured-grid">
                ${featured.map(p => renderProductCard(p)).join('')}
            </div>
        </section>

        <section class="promo-banner">
            <div class="promo-card glass-card">
                <div>
                    <h3>💰 Programa de <span class="gradient-text">Cashback</span></h3>
                    <p>A cada compra, você recebe 5% de volta! Acumule e use como desconto nas suas próximas compras. É a nossa forma de agradecer sua fidelidade.</p>
                    <button class="btn btn-gold" style="margin-top:16px" onclick="navigateTo('cashback')">Ver meu Cashback</button>
                </div>
                <span class="promo-icon">🎉</span>
            </div>
        </section>
    `;
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    initCart();
    navigateTo('home');
});

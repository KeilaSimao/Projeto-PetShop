/* ========== AUTH.JS - Login / Cadastro ========== */

const AUTH_USERS_KEY = 'petshop_users';
const AUTH_SESSION_KEY = 'petshop_session';

function initAuth() {
    updateUserArea();
}

function getUsers() {
    return JSON.parse(localStorage.getItem(AUTH_USERS_KEY) || '[]');
}

function saveUsers(users) {
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
    const email = localStorage.getItem(AUTH_SESSION_KEY);
    if (!email) return null;
    return getUsers().find(u => u.email === email) || null;
}

function isLoggedIn() {
    return getCurrentUser() !== null;
}

function loginUser(email, password) {
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
        showToast('Email ou senha incorretos!', 'error');
        return false;
    }
    localStorage.setItem(AUTH_SESSION_KEY, email);
    updateUserArea();
    showToast(`Bem-vindo(a), ${user.name}! 🐾`, 'success');
    navigateTo('home');
    return true;
}

function registerUser(name, email, phone, password) {
    const users = getUsers();
    if (users.find(u => u.email === email)) {
        showToast('Este email já está cadastrado!', 'error');
        return false;
    }
    const newUser = { id: generateId(), name, email, phone, password, createdAt: new Date().toISOString() };
    users.push(newUser);
    saveUsers(users);
    localStorage.setItem(AUTH_SESSION_KEY, email);

    // Initialize cashback for new user
    initCashbackForUser(email);

    updateUserArea();
    showToast(`Cadastro realizado com sucesso! Bem-vindo(a), ${name}! 🎉`, 'success');
    navigateTo('home');
    return true;
}

function logoutUser() {
    localStorage.removeItem(AUTH_SESSION_KEY);
    updateUserArea();
    showToast('Você saiu da sua conta.', 'info');
    navigateTo('home');
}

function updateUserArea() {
    const userArea = document.getElementById('user-area');
    const mobileUserArea = document.getElementById('mobile-user-area');
    const user = getCurrentUser();

    if (user) {
        const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
        const html = `
            <div class="user-dropdown">
                <button class="user-btn" onclick="this.parentElement.querySelector('.user-dropdown-menu').classList.toggle('open')">
                    <span class="user-avatar">${initials}</span>
                    <span>${user.name.split(' ')[0]}</span>
                </button>
                <div class="user-dropdown-menu">
                    <a href="#" onclick="event.preventDefault(); navigateTo('cashback'); this.closest('.user-dropdown-menu').classList.remove('open')">💰 Meu Cashback</a>
                    <a href="#" onclick="event.preventDefault(); navigateTo('schedule'); this.closest('.user-dropdown-menu').classList.remove('open')">📅 Meus Agendamentos</a>
                    <button onclick="logoutUser(); this.closest('.user-dropdown-menu').classList.remove('open')">🚪 Sair</button>
                </div>
            </div>
        `;
        userArea.innerHTML = html;
        if (mobileUserArea) {
            mobileUserArea.innerHTML = `
                <div style="border-top:1px solid rgba(255,255,255,.1);margin-top:8px;padding-top:8px">
                    <a href="#" style="color:var(--accent-light)" onclick="event.preventDefault(); navigateTo('cashback'); toggleMobileMenu()">💰 Meu Cashback</a>
                    <a href="#" onclick="event.preventDefault(); logoutUser(); toggleMobileMenu()" style="color:var(--red)">🚪 Sair (${user.name.split(' ')[0]})</a>
                </div>
            `;
        }
    } else {
        userArea.innerHTML = `<button class="btn btn-primary btn-sm" onclick="navigateTo('login')">Entrar</button>`;
        if (mobileUserArea) {
            mobileUserArea.innerHTML = `
                <div style="border-top:1px solid rgba(255,255,255,.1);margin-top:8px;padding-top:8px">
                    <a href="#" onclick="event.preventDefault(); navigateTo('login'); toggleMobileMenu()">🔐 Entrar</a>
                    <a href="#" onclick="event.preventDefault(); navigateTo('register'); toggleMobileMenu()">📝 Cadastrar</a>
                </div>
            `;
        }
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.user-dropdown')) {
        document.querySelectorAll('.user-dropdown-menu').forEach(m => m.classList.remove('open'));
    }
});

function renderLoginPage() {
    document.getElementById('app-content').innerHTML = `
        <section class="page-section">
            <div class="form-container">
                <div class="glass-card" style="padding:40px">
                    <span class="auth-icon">🔐</span>
                    <div class="section-header">
                        <h1>Entrar</h1>
                        <p class="section-subtitle">Acesse sua conta PetShop</p>
                    </div>
                    <form onsubmit="event.preventDefault(); handleLogin()">
                        <div class="form-group">
                            <label for="login-email">Email</label>
                            <input type="email" id="login-email" placeholder="seu@email.com" required>
                        </div>
                        <div class="form-group">
                            <label for="login-password">Senha</label>
                            <input type="password" id="login-password" placeholder="Sua senha" required>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Entrar</button>
                    </form>
                    <p class="auth-divider">Ainda não tem conta?</p>
                    <button class="btn btn-outline btn-block" onclick="navigateTo('register')">Criar Conta</button>
                </div>
            </div>
        </section>
    `;
}

function renderRegisterPage() {
    document.getElementById('app-content').innerHTML = `
        <section class="page-section">
            <div class="form-container">
                <div class="glass-card" style="padding:40px">
                    <span class="auth-icon">📝</span>
                    <div class="section-header">
                        <h1>Criar Conta</h1>
                        <p class="section-subtitle">Junte-se à família PetShop!</p>
                    </div>
                    <form onsubmit="event.preventDefault(); handleRegister()">
                        <div class="form-group">
                            <label for="reg-name">Nome Completo</label>
                            <input type="text" id="reg-name" placeholder="Seu nome" required>
                        </div>
                        <div class="form-group">
                            <label for="reg-email">Email</label>
                            <input type="email" id="reg-email" placeholder="seu@email.com" required>
                        </div>
                        <div class="form-group">
                            <label for="reg-phone">Telefone</label>
                            <input type="tel" id="reg-phone" placeholder="11999999999" maxlength="11" required>
                        </div>
                        <div class="form-group">
                            <label for="reg-password">Senha</label>
                            <input type="password" id="reg-password" placeholder="Crie uma senha" minlength="4" required>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Cadastrar</button>
                    </form>
                    <p class="auth-divider">Já tem conta?</p>
                    <button class="btn btn-outline btn-block" onclick="navigateTo('login')">Fazer Login</button>
                </div>
            </div>
        </section>
    `;
}

function handleLogin() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    loginUser(email, password);
}

function handleRegister() {
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const password = document.getElementById('reg-password').value;
    registerUser(name, email, phone, password);
}

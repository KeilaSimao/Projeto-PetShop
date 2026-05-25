import React, { useState } from 'react';

export default function Register({ onRegister, navigateTo, showToast }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !password) {
      showToast('Preencha todos os campos!', 'warning');
      return;
    }
    if (password.length < 4) {
      showToast('A senha precisa ter no mínimo 4 caracteres!', 'warning');
      return;
    }
    if (!/[A-Z]/.test(password)) {
      showToast('A senha deve conter pelo menos uma letra maiúscula!', 'warning');
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>\-_]/.test(password)) {
      showToast('A senha deve conter pelo menos um caractere especial (ex: @, #, $, etc.)!', 'warning');
      return;
    }
    setLoading(true);
    await onRegister(name.trim(), email.trim(), phone.trim(), password);
    setLoading(false);
  };

  return (
    <section className="page-section">
      <div className="form-container">
        <div className="glass-card" style={{ padding: '40px' }}>
          <span className="auth-icon">📝</span>
          <div className="section-header">
            <h1>Criar Conta</h1>
            <p className="section-subtitle">Junte-se à família PetShop!</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reg-name">Nome Completo</label>
              <input
                type="text"
                id="reg-name"
                placeholder="Seu nome"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-email">Email</label>
              <input
                type="email"
                id="reg-email"
                placeholder="seu@email.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-phone">Telefone</label>
              <input
                type="tel"
                id="reg-phone"
                placeholder="(11) 99999-9999"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-password">Senha</label>
              <input
                type="password"
                id="reg-password"
                placeholder="Mín. 4 caracteres, 1 maiúscula, 1 especial"
                minLength="4"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                Deve conter pelo menos 1 letra maiúscula e 1 caractere especial (ex: @, #, $, !).
              </span>
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Cadastrando...' : 'Cadastrar'}
            </button>
          </form>

          <p className="auth-divider">Já tem conta?</p>
          <button className="btn btn-outline btn-block" onClick={() => navigateTo('login')}>
            Fazer Login
          </button>
        </div>
      </div>
    </section>
  );
}

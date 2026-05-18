import React, { useState } from 'react';

export default function Login({ onLogin, navigateTo, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      showToast('Preencha todos os campos!', 'warning');
      return;
    }
    onLogin(email.trim(), password);
  };

  return (
    <section className="page-section">
      <div className="form-container">
        <div className="glass-card" style={{ padding: '40px' }}>
          <span className="auth-icon">🔐</span>
          <div className="section-header">
            <h1>Entrar</h1>
            <p className="section-subtitle">Acesse sua conta PetShop</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <input 
                type="email" 
                id="login-email" 
                placeholder="seu@email.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="login-password">Senha</label>
              <input 
                type="password" 
                id="login-password" 
                placeholder="Sua senha" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block">Entrar</button>
          </form>
          
          <p className="auth-divider">Ainda não tem conta?</p>
          <button className="btn btn-outline btn-block" onClick={() => navigateTo('register')}>
            Criar Conta
          </button>
        </div>
      </div>
    </section>
  );
}

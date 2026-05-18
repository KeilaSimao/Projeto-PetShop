import React, { useState } from 'react';

export default function Register({ onRegister, navigateTo, showToast }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !password) {
      showToast('Preencha todos os campos obrigatórios!', 'warning');
      return;
    }
    if (password.length < 4) {
      showToast('A senha precisa ter no mínimo 4 caracteres!', 'warning');
      return;
    }
    onRegister(name.trim(), email.trim(), phone.trim(), password);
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
                placeholder="11999999999" 
                maxLength="11" 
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
                placeholder="Crie uma senha" 
                minLength="4" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block">Cadastrar</button>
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

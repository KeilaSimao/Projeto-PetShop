import React from 'react';

export default function Footer({ navigateTo }) {
  const handleNavClick = (page, e) => {
    e.preventDefault();
    navigateTo(page);
  };

  return (
    <footer id="main-footer">
      <div className="footer-container">
        <div className="footer-brand">
          <span className="logo-icon">🐾</span>
          <span className="logo-text">Pet<span className="logo-accent">Shop</span></span>
          <p>Cuidando do seu pet com amor e dedicação.</p>
        </div>
        
        <div className="footer-links">
          <h4>Navegação</h4>
          <a href="#" onClick={(e) => handleNavClick('home', e)}>Início</a>
          <a href="#" onClick={(e) => handleNavClick('products', e)}>Loja</a>
          <a href="#" onClick={(e) => handleNavClick('schedule', e)}>Banho & Tosa</a>
          <a href="#" onClick={(e) => handleNavClick('vet', e)}>Veterinário</a>
        </div>
        
        <div className="footer-links">
          <h4>Conta</h4>
          <a href="#" onClick={(e) => handleNavClick('cashback', e)}>Meu Cashback</a>
          <a href="#" onClick={(e) => handleNavClick('login', e)}>Minha Conta</a>
        </div>
        
        <div className="footer-links">
          <h4>Contato</h4>
          <p>📞 (11) 99999-9999</p>
          <p>📧 contato@petshop.com</p>
          <p>📍 Rua dos Pets, 123</p>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>© 2026 PetShop Premium. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}

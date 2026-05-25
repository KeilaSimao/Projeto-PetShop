import React, { useState, useEffect, useRef } from 'react';

export default function Header({
  currentPage,
  navigateTo,
  cartCount,
  currentUser,
  onLogout,
  toggleCart
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown if clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    const initials = parts.map(n => n[0]).join('').substring(0, 2).toUpperCase();
    return initials;
  };

  const handleNavClick = (page) => {
    navigateTo(page);
    setMobileMenuOpen(false);
  };

  const firstName = currentUser ? currentUser.name.split(' ')[0] : '';

  return (
    <>
      {/* Header */}
      <header id="main-header">
        <div className="header-container">
          <a href="#" className="logo" onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}>
            <span className="logo-icon">🐾</span>
            <span className="logo-text">Pet<span class="logo-accent">Shop</span></span>
          </a>
          
          <nav id="main-nav">
            <a 
              href="#" 
              className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}
            >
              Início
            </a>
            <a 
              href="#" 
              className={`nav-link ${currentPage === 'products' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleNavClick('products'); }}
            >
              Loja
            </a>
            <a 
              href="#" 
              className={`nav-link ${currentPage === 'schedule' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleNavClick('schedule'); }}
            >
              Banho & Tosa
            </a>
            <a 
              href="#" 
              className={`nav-link ${currentPage === 'vet' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleNavClick('vet'); }}
            >
              Veterinário
            </a>
            <a
              href="#"
              className={`nav-link ${currentPage === 'cashback' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleNavClick('cashback'); }}
            >
              Cashback
            </a>
            <a
              href="#"
              className={`nav-link ${currentPage === 'history' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleNavClick('history'); }}
            >
              Histórico
            </a>
          </nav>

          <div className="header-actions">
            <button id="cart-toggle" className="btn-icon" onClick={toggleCart} title="Carrinho">
              <span className="cart-icon-wrap">🛒</span>
              {cartCount > 0 && <span id="cart-count" className="cart-badge">{cartCount}</span>}
            </button>

            <div id="user-area">
              {currentUser ? (
                <div className="user-dropdown" ref={dropdownRef}>
                  <button className="user-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
                    <span className="user-avatar">{getInitials(currentUser.name)}</span>
                    <span>{firstName}</span>
                  </button>
                  <div className={`user-dropdown-menu ${dropdownOpen ? 'open' : ''}`}>
                    <a 
                      href="#" 
                      onClick={(e) => { 
                        e.preventDefault(); 
                        handleNavClick('cashback'); 
                        setDropdownOpen(false); 
                      }}
                    >
                      💰 Meu Cashback
                    </a>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick('history');
                        setDropdownOpen(false);
                      }}
                    >
                      📋 Histórico
                    </a>
                    <button 
                      onClick={() => { 
                        onLogout(); 
                        setDropdownOpen(false); 
                      }}
                    >
                      🚪 Sair
                    </button>
                  </div>
                </div>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={() => handleNavClick('login')}>
                  Entrar
                </button>
              )}
            </div>

            <button 
              id="mobile-menu-btn" 
              className="btn-icon mobile-only" 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <div id="mobile-menu" className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
        <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('home'); }}>🏠 Início</a>
        <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('products'); }}>🛍️ Loja</a>
        <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('schedule'); }}>🛁 Banho & Tosa</a>
        <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('vet'); }}>🩺 Veterinário</a>
        <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('cashback'); }}>💰 Cashback</a>
        <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('history'); }}>📋 Histórico</a>
        
        <div id="mobile-user-area">
          {currentUser ? (
            <div style={{ borderTop: '1px solid rgba(255,255,255,.1)', marginTop: '8px', paddingTop: '8px' }}>
              <a 
                href="#" 
                style={{ color: 'var(--accent-light)' }} 
                onClick={(e) => { e.preventDefault(); handleNavClick('cashback'); }}
              >
                💰 Meu Cashback
              </a>
              <a 
                href="#" 
                onClick={(e) => { e.preventDefault(); onLogout(); setMobileMenuOpen(false); }} 
                style={{ color: 'var(--red)' }}
              >
                🚪 Sair ({firstName})
              </a>
            </div>
          ) : (
            <div style={{ borderTop: '1px solid rgba(255,255,255,.1)', marginTop: '8px', paddingTop: '8px' }}>
              <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('login'); }}>🔐 Entrar</a>
              <a href="#" onClick={(e) => { e.preventDefault(); handleNavClick('register'); }}>📝 Cadastrar</a>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

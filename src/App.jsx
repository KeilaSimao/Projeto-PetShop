import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CartSidebar from './components/CartSidebar';
import ToastContainer from './components/ToastContainer';

// Pages
import Home from './pages/Home';
import Products from './pages/Products';
import Schedule from './pages/Schedule';
import Vet from './pages/Vet';
import Cashback from './pages/Cashback';
import Login from './pages/Login';
import Register from './pages/Register';
import Payment from './pages/Payment';

import { PRODUCTS, generateId } from './data';
import './App.css';

// Storage Keys
const AUTH_USERS_KEY = 'petshop_users';
const AUTH_SESSION_KEY = 'petshop_session';
const CART_KEY = 'petshop_cart';
const SCHEDULE_KEY = 'petshop_schedules';
const VET_KEY = 'petshop_vet';
const CASHBACK_KEY = 'petshop_cashback';

export default function App() {
  // App General State
  const [currentPage, setCurrentPage] = useState('home');
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [cashbackData, setCashbackData] = useState({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [useCashback, setUseCashback] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [toasts, setToasts] = useState([]);

  // 1. Initial Load from LocalStorage
  useEffect(() => {
    // Users
    const savedUsers = JSON.parse(localStorage.getItem(AUTH_USERS_KEY) || '[]');
    setUsers(savedUsers);

    // Session
    const activeSessionEmail = localStorage.getItem(AUTH_SESSION_KEY);
    if (activeSessionEmail) {
      const found = savedUsers.find(u => u.email === activeSessionEmail);
      if (found) setCurrentUser(found);
    }

    // Cart
    const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    setCart(savedCart);

    // Schedules
    const savedSchedules = JSON.parse(localStorage.getItem(SCHEDULE_KEY) || '[]');
    setSchedules(savedSchedules);

    // Consultations
    const savedConsultations = JSON.parse(localStorage.getItem(VET_KEY) || '[]');
    setConsultations(savedConsultations);

    // Cashback
    const savedCashback = JSON.parse(localStorage.getItem(CASHBACK_KEY) || '{}');
    setCashbackData(savedCashback);

    // Pending Order (sessionStorage)
    const savedPending = sessionStorage.getItem('petshop_pending_order');
    if (savedPending) {
      setPendingOrder(JSON.parse(savedPending));
    }
  }, []);

  // 2. Navigation Helper (scrolls to top smoothly)
  const navigateTo = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 3. Dynamic Title Updates
  useEffect(() => {
    const titles = {
      home: 'PetShop Premium 🐾 - Tudo para seu Pet',
      products: 'Nossa Loja 🛍️ - PetShop Premium',
      schedule: 'Banho & Tosa 🛁 - PetShop Premium',
      vet: 'Consulta Veterinária 🩺 - PetShop Premium',
      cashback: 'Programa de Cashback 💰 - PetShop Premium',
      login: 'Acesse sua Conta 🔐 - PetShop Premium',
      register: 'Cadastre-se 📝 - PetShop Premium',
      payment: 'Tela de Pagamento 💳 - PetShop Premium'
    };
    document.title = titles[currentPage] || 'PetShop Premium 🐾';
  }, [currentPage]);

  // 4. Toast helper
  const showToast = (message, type = 'info') => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter(t => t.id !== id));
    }, 3200);
  };

  // 5. Auth operations
  const handleLogin = (email, password) => {
    const matchedUser = users.find(u => u.email === email && u.password === password);
    if (!matchedUser) {
      showToast('Email ou senha incorretos!', 'error');
      return;
    }
    localStorage.setItem(AUTH_SESSION_KEY, email);
    setCurrentUser(matchedUser);
    showToast(`Bem-vindo(a), ${matchedUser.name}! 🐾`, 'success');
    navigateTo('home');
  };

  const handleRegister = (name, email, phone, password) => {
    if (users.find(u => u.email === email)) {
      showToast('Este email já está cadastrado!', 'error');
      return;
    }
    
    const newUser = {
      id: generateId(),
      name,
      email,
      phone,
      password,
      createdAt: new Date().toISOString()
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(updatedUsers));
    
    // Log user in automatically
    localStorage.setItem(AUTH_SESSION_KEY, email);
    setCurrentUser(newUser);

    // Initialize Cashback Wallet for this user
    const updatedCB = { ...cashbackData };
    if (!updatedCB[email]) {
      updatedCB[email] = { balance: 0, history: [], totalEarned: 0, totalUsed: 0 };
      setCashbackData(updatedCB);
      localStorage.setItem(CASHBACK_KEY, JSON.stringify(updatedCB));
    }

    showToast(`Cadastro realizado com sucesso! Bem-vindo(a), ${name}! 🎉`, 'success');
    navigateTo('home');
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_SESSION_KEY);
    setCurrentUser(null);
    setUseCashback(false);
    showToast('Você saiu da sua conta.', 'info');
    navigateTo('home');
  };

  // 6. Cart operations
  const handleAddToCart = (productId) => {
    if (!currentUser) {
      showToast('Faça login para adicionar ao carrinho!', 'warning');
      navigateTo('login');
      return;
    }

    const updatedCart = [...cart];
    const existingItem = updatedCart.find(i => i.productId === productId);
    if (existingItem) {
      existingItem.qty += 1;
    } else {
      updatedCart.push({ productId, qty: 1 });
    }

    setCart(updatedCart);
    localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));

    const p = PRODUCTS.find(pr => pr.id === productId);
    showToast(`${p ? p.name : 'Produto'} adicionado ao carrinho!`, 'success');
  };

  const handleUpdateCartQty = (productId, delta) => {
    let updatedCart = [...cart];
    const item = updatedCart.find(i => i.productId === productId);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) {
        updatedCart = updatedCart.filter(i => i.productId !== productId);
      }
    }
    setCart(updatedCart);
    localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
  };

  const handleCheckout = (subtotal, cashbackUsed, total, cashbackEarned) => {
    if (!currentUser) {
      showToast('Faça login para finalizar a compra!', 'warning');
      return;
    }
    if (cart.length === 0) {
      showToast('Carrinho vazio!', 'warning');
      return;
    }

    const orderData = {
      subtotal,
      cashbackUsed,
      total,
      cashbackEarned
    };

    setPendingOrder(orderData);
    sessionStorage.setItem('petshop_pending_order', JSON.stringify(orderData));

    setIsCartOpen(false);
    navigateTo('payment');
  };

  const handleConfirmPayment = (orderNumber) => {
    if (!currentUser || !pendingOrder) return;

    const email = currentUser.email;
    const updatedCB = { ...cashbackData };
    if (!updatedCB[email]) {
      updatedCB[email] = { balance: 0, history: [], totalEarned: 0, totalUsed: 0 };
    }

    const userCB = updatedCB[email];

    // Debit cashback used
    if (pendingOrder.cashbackUsed > 0) {
      userCB.balance -= pendingOrder.cashbackUsed;
      userCB.totalUsed += pendingOrder.cashbackUsed;
      userCB.history.unshift({
        id: generateId(),
        type: 'debit',
        amount: pendingOrder.cashbackUsed,
        description: `Desconto na compra #${orderNumber}`,
        date: new Date().toISOString()
      });
    }

    // Credit cashback earned
    if (pendingOrder.cashbackEarned > 0) {
      userCB.balance += pendingOrder.cashbackEarned;
      userCB.totalEarned += pendingOrder.cashbackEarned;
      userCB.history.unshift({
        id: generateId(),
        type: 'credit',
        amount: pendingOrder.cashbackEarned,
        description: `Cashback da compra #${orderNumber}`,
        date: new Date().toISOString()
      });
    }

    setCashbackData(updatedCB);
    localStorage.setItem(CASHBACK_KEY, JSON.stringify(updatedCB));

    // Clear cart
    setCart([]);
    localStorage.removeItem(CART_KEY);
    
    // Clear pending order storage (keep state briefly for Success screen lookup)
    sessionStorage.removeItem('petshop_pending_order');
    setUseCashback(false);
  };

  // 7. Appointments & Consultations operations
  const handleAddSchedule = (sched) => {
    const updated = [...schedules, sched];
    setSchedules(updated);
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(updated));
  };

  const handleCancelSchedule = (id) => {
    const updated = schedules.filter(s => s.id !== id);
    setSchedules(updated);
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(updated));
    showToast('Agendamento cancelado.', 'info');
  };

  const handleAddConsultation = (consult) => {
    const updated = [...consultations, consult];
    setConsultations(updated);
    localStorage.setItem(VET_KEY, JSON.stringify(updated));
  };

  const handleCancelConsultation = (id) => {
    const updated = consultations.filter(c => c.id !== id);
    setConsultations(updated);
    localStorage.setItem(VET_KEY, JSON.stringify(updated));
    showToast('Consulta cancelada.', 'info');
  };

  // Render current tab component
  const renderActivePage = () => {
    const userCB = currentUser ? (cashbackData[currentUser.email] || { balance: 0 }) : { balance: 0 };
    const userCashbackBalance = userCB.balance;

    switch (currentPage) {
      case 'home':
        return <Home navigateTo={navigateTo} addToCart={handleAddToCart} />;
      case 'products':
        return <Products addToCart={handleAddToCart} />;
      case 'schedule':
        return (
          <Schedule
            isLoggedIn={!!currentUser}
            currentUser={currentUser}
            schedules={schedules}
            addSchedule={handleAddSchedule}
            removeSchedule={handleCancelSchedule}
            navigateTo={navigateTo}
            showToast={showToast}
          />
        );
      case 'vet':
        return (
          <Vet
            isLoggedIn={!!currentUser}
            currentUser={currentUser}
            consultations={consultations}
            addConsultation={handleAddConsultation}
            removeConsultation={handleCancelConsultation}
            navigateTo={navigateTo}
            showToast={showToast}
          />
        );
      case 'cashback':
        return (
          <Cashback
            isLoggedIn={!!currentUser}
            currentUser={currentUser}
            cashbackData={cashbackData}
            navigateTo={navigateTo}
          />
        );
      case 'login':
        return (
          <Login 
            onLogin={handleLogin} 
            navigateTo={navigateTo} 
            showToast={showToast} 
          />
        );
      case 'register':
        return (
          <Register 
            onRegister={handleRegister} 
            navigateTo={navigateTo} 
            showToast={showToast} 
          />
        );
      case 'payment':
        return (
          <Payment
            cart={cart}
            pendingOrder={pendingOrder}
            onConfirmPayment={handleConfirmPayment}
            navigateTo={navigateTo}
            showToast={showToast}
          />
        );
      default:
        return <Home navigateTo={navigateTo} addToCart={handleAddToCart} />;
    }
  };

  const userCB = currentUser ? (cashbackData[currentUser.email] || { balance: 0 }) : { balance: 0 };
  const userCashbackBalance = userCB.balance;
  const cartItemsCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <>
      {/* Animated Glowing Orbs Background */}
      <div className="bg-decoration">
        <div className="bg-orb bg-orb-1"></div>
        <div className="bg-orb bg-orb-2"></div>
        <div className="bg-orb bg-orb-3"></div>
      </div>

      {/* Main Header */}
      <Header
        currentPage={currentPage}
        navigateTo={navigateTo}
        cartCount={cartItemsCount}
        currentUser={currentUser}
        onLogout={handleLogout}
        toggleCart={() => setIsCartOpen(!isCartOpen)}
      />

      {/* Main View Container */}
      <main id="app-content">
        {renderActivePage()}
      </main>

      {/* Shopping Cart Sidebar Overlay */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        products={PRODUCTS}
        updateCartQty={handleUpdateCartQty}
        isLoggedIn={!!currentUser}
        cashbackBalance={userCashbackBalance}
        useCashback={useCashback}
        setUseCashback={setUseCashback}
        onCheckout={handleCheckout}
      />

      {/* Float alerts Toast container */}
      <ToastContainer toasts={toasts} />

      {/* Standard Footer */}
      <Footer navigateTo={navigateTo} />
    </>
  );
}

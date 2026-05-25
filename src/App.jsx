import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import CartSidebar from './components/CartSidebar';
import ToastContainer from './components/ToastContainer';
import { supabase } from './lib/supabase';

// Pages
import Home from './pages/Home';
import Products from './pages/Products';
import Schedule from './pages/Schedule';
import Vet from './pages/Vet';
import Cashback from './pages/Cashback';
import Login from './pages/Login';
import Register from './pages/Register';
import Payment from './pages/Payment';
import History from './pages/History';

import { PRODUCTS, generateId } from './data';
import './App.css';

// Storage Keys
const AUTH_SESSION_KEY = 'petshop_session';
const CART_KEY = 'petshop_cart';
const CASHBACK_KEY = 'petshop_cashback';

const mapSchedule = (row) => ({
  id: row.id,
  userEmail: row.user_email,
  petName: row.pet_name,
  animal: row.animal,
  responsibleName: row.responsible_name,
  serviceId: row.service_id,
  date: row.date,
  time: row.time,
  notes: row.notes,
  createdAt: row.created_at,
});

const mapConsultation = (row) => ({
  id: row.id,
  userEmail: row.user_email,
  petName: row.pet_name,
  animal: row.animal,
  vetId: row.vet_id,
  tutor: row.tutor,
  date: row.date,
  time: row.time,
  symptoms: row.symptoms,
  createdAt: row.created_at,
});

export default function App() {
  // App General State
  const [currentPage, setCurrentPage] = useState('home');
  const [currentUser, setCurrentUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [cashbackData, setCashbackData] = useState({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [useCashback, setUseCashback] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [orders, setOrders] = useState([]);

  // 1. Initial Load
  useEffect(() => {
    const loadSession = async () => {
      const activeSessionEmail = localStorage.getItem(AUTH_SESSION_KEY);
      if (activeSessionEmail) {
        const { data } = await supabase
          .from('clientes')
          .select('*')
          .eq('email', activeSessionEmail)
          .single();
        if (data) setCurrentUser(data);
      }
    };
    loadSession();

    // Cart
    const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    setCart(savedCart);

    // Cashback
    const savedCashback = JSON.parse(localStorage.getItem(CASHBACK_KEY) || '{}');
    setCashbackData(savedCashback);

    // Pending Order (sessionStorage)
    const savedPending = sessionStorage.getItem('petshop_pending_order');
    if (savedPending) {
      setPendingOrder(JSON.parse(savedPending));
    }
  }, []);

  // Load schedules and consultations when user logs in
  useEffect(() => {
    if (!currentUser) {
      setSchedules([]);
      setConsultations([]);
      setOrders([]);
      return;
    }
    const loadUserData = async () => {
      const [{ data: sched }, { data: consult }, { data: ords }] = await Promise.all([
        supabase.from('agendamentos').select('*').eq('user_email', currentUser.email).order('created_at', { ascending: false }),
        supabase.from('consultas').select('*').eq('user_email', currentUser.email).order('created_at', { ascending: false }),
        supabase.from('pedidos').select('*').eq('user_email', currentUser.email).order('created_at', { ascending: false }),
      ]);
      if (sched) setSchedules(sched.map(mapSchedule));
      if (consult) setConsultations(consult.map(mapConsultation));
      if (ords) setOrders(ords);
    };
    loadUserData();
  }, [currentUser]);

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
      payment: 'Tela de Pagamento 💳 - PetShop Premium',
      history: 'Histórico 📋 - PetShop Premium'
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
  const handleLogin = async (email, password) => {
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .eq('email', email)
      .eq('password', password)
      .single();

    if (error || !data) {
      showToast('Email ou senha incorretos!', 'error');
      return;
    }
    localStorage.setItem(AUTH_SESSION_KEY, email);
    setCurrentUser(data);
    showToast(`Bem-vindo(a), ${data.name}! 🐾`, 'success');
    navigateTo('home');
  };

  const handleRegister = async (name, email, phone, password) => {
    const { data: existing } = await supabase
      .from('clientes')
      .select('id')
      .eq('email', email)
      .single();

    if (existing) {
      showToast('Este email já está cadastrado!', 'error');
      return;
    }

    const { data: newUser, error } = await supabase
      .from('clientes')
      .insert({ name, email, phone, password })
      .select()
      .single();

    if (error || !newUser) {
      console.error('Supabase error:', error);
      showToast(`Erro: ${error?.message || 'Tente novamente.'}`, 'error');
      return;
    }

    localStorage.setItem(AUTH_SESSION_KEY, email);
    setCurrentUser(newUser);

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
  const handleAddToCart = (productId, qty = 1) => {
    if (!currentUser) {
      showToast('Faça login para adicionar ao carrinho!', 'warning');
      navigateTo('login');
      return;
    }

    const updatedCart = [...cart];
    const existingItem = updatedCart.find(i => i.productId === productId);
    if (existingItem) {
      existingItem.qty += qty;
    } else {
      updatedCart.push({ productId, qty });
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

  const handleConfirmPayment = async (orderNumber, paymentMethod, deliveryData, finalTotal) => {
    if (!currentUser || !pendingOrder) return;

    const email = currentUser.email;
    const updatedCB = { ...cashbackData };
    if (!updatedCB[email]) {
      updatedCB[email] = { balance: 0, history: [], totalEarned: 0, totalUsed: 0 };
    }

    const userCB = updatedCB[email];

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

    // Save order to Supabase
    const itemsPayload = cart.map(i => ({ productId: i.productId, qty: i.qty }));
    const { data: savedOrder } = await supabase.from('pedidos').insert({
      user_email: email,
      items: itemsPayload,
      subtotal: pendingOrder.subtotal,
      cashback_used: pendingOrder.cashbackUsed,
      total: finalTotal ?? pendingOrder.total,
      cashback_earned: pendingOrder.cashbackEarned,
      payment_method: paymentMethod || 'pix',
      order_number: orderNumber,
      recipient_name: deliveryData?.recipientName || null,
      address: deliveryData?.address || null,
      shipping_method: deliveryData?.shippingMethod || null,
      shipping_fee: deliveryData?.shippingFee ?? 0,
    }).select().single();

    if (savedOrder) setOrders(prev => [savedOrder, ...prev]);

    setCart([]);
    localStorage.removeItem(CART_KEY);
    sessionStorage.removeItem('petshop_pending_order');
    setUseCashback(false);
  };

  // 7. Appointments & Consultations operations
  const handleAddSchedule = async (sched) => {
    const { data, error } = await supabase
      .from('agendamentos')
      .insert({
        user_email: sched.userEmail,
        pet_name: sched.petName,
        animal: sched.animal,
        responsible_name: sched.responsibleName,
        service_id: sched.serviceId,
        date: sched.date,
        time: sched.time,
        notes: sched.notes || null,
      })
      .select()
      .single();
    if (!error && data) setSchedules(prev => [mapSchedule(data), ...prev]);
  };

  const handleCancelSchedule = async (id) => {
    await supabase.from('agendamentos').delete().eq('id', id);
    setSchedules(prev => prev.filter(s => s.id !== id));
    showToast('Agendamento cancelado.', 'info');
  };

  const handleAddConsultation = async (consult) => {
    const { data, error } = await supabase
      .from('consultas')
      .insert({
        user_email: consult.userEmail,
        pet_name: consult.petName,
        animal: consult.animal,
        vet_id: consult.vetId,
        tutor: consult.tutor,
        date: consult.date,
        time: consult.time,
        symptoms: consult.symptoms || null,
      })
      .select()
      .single();
    if (!error && data) setConsultations(prev => [mapConsultation(data), ...prev]);
  };

  const handleCancelConsultation = async (id) => {
    await supabase.from('consultas').delete().eq('id', id);
    setConsultations(prev => prev.filter(c => c.id !== id));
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
      case 'history':
        return (
          <History
            isLoggedIn={!!currentUser}
            currentUser={currentUser}
            schedules={schedules}
            consultations={consultations}
            orders={orders}
            removeSchedule={handleCancelSchedule}
            removeConsultation={handleCancelConsultation}
            navigateTo={navigateTo}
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

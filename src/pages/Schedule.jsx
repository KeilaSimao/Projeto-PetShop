import React, { useState } from 'react';
import { 
  SCHEDULE_SERVICES, 
  SCHEDULE_TIMES, 
  formatCurrency, 
  generateId 
} from '../data';

export default function Schedule({
  isLoggedIn,
  currentUser,
  schedules,
  addSchedule,
  removeSchedule,
  navigateTo,
  showToast
}) {
  const [petName, setPetName] = useState('');
  const [animal, setAnimal] = useState('');
  const [size, setSize] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');

  // If not logged in, show lock page
  if (!isLoggedIn) {
    return (
      <section className="page-section">
        <div className="section-header">
          <h1>🛁 Banho & <span className="gradient-text">Tosa</span></h1>
          <p className="section-subtitle">Agende o melhor cuidado para seu pet</p>
        </div>
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🔐</span>
          <h3>Faça login para agendar</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '12px 0 24px' }}>
            Você precisa estar logado para agendar um serviço.
          </p>
          <button className="btn btn-primary" onClick={() => navigateTo('login')}>Entrar</button>
        </div>
      </section>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const userSchedules = schedules.filter(s => s.userEmail === currentUser.email);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!petName || !animal || !size || !serviceId || !date || !time) {
      showToast('Preencha todos os campos obrigatórios!', 'warning');
      return;
    }

    // Check for conflicts globally
    const conflict = schedules.find(s => s.date === date && s.time === time);
    if (conflict) {
      showToast('Este horário já está ocupado! Escolha outro.', 'error');
      return;
    }

    const newAppointment = {
      id: generateId(),
      userEmail: currentUser.email,
      petName,
      animal,
      size,
      serviceId,
      date,
      time,
      notes,
      createdAt: new Date().toISOString()
    };

    addSchedule(newAppointment);
    showToast(`Banho & Tosa agendado para ${petName}! 🛁`, 'success');

    // Reset Form
    setPetName('');
    setAnimal('');
    setSize('');
    setServiceId('');
    setDate('');
    setTime('');
    setNotes('');
  };

  const getServiceDetails = (id) => {
    return SCHEDULE_SERVICES.find(s => s.id === id);
  };

  const formatDateStr = (dateVal) => {
    try {
      const parts = dateVal.split('-');
      // Avoid time zone offsets by specifying exact local parameters
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      return d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    } catch (err) {
      return dateVal;
    }
  };

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>🛁 Banho & <span className="gradient-text">Tosa</span></h1>
        <p className="section-subtitle">Agende o melhor cuidado para seu pet</p>
      </div>

      <div className="schedule-grid">
        {/* Reservation Form */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px' }}>📅 Novo Agendamento</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="sched-pet">Nome do Pet</label>
              <input 
                type="text" 
                id="sched-pet" 
                placeholder="Ex: Rex, Luna..." 
                required 
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="sched-animal">Tipo de Animal</label>
              <select 
                id="sched-animal" 
                required
                value={animal}
                onChange={(e) => setAnimal(e.target.value)}
              >
                <option value="">Selecione...</option>
                <option value="cachorro">🐕 Cachorro</option>
                <option value="gato">🐈 Gato</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="sched-size">Porte</label>
              <select 
                id="sched-size" 
                required
                value={size}
                onChange={(e) => setSize(e.target.value)}
              >
                <option value="">Selecione...</option>
                <option value="pequeno">Pequeno (até 10kg)</option>
                <option value="medio">Médio (10-25kg)</option>
                <option value="grande">Grande (acima de 25kg)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="sched-service">Serviço</label>
              <select 
                id="sched-service" 
                required
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
              >
                <option value="">Selecione...</option>
                {SCHEDULE_SERVICES.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.emoji} {s.name} - {formatCurrency(s.price)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="sched-date">Data</label>
                <input 
                  type="date" 
                  id="sched-date" 
                  min={today} 
                  required 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="sched-time">Horário</label>
                <select 
                  id="sched-time" 
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                >
                  <option value="">Selecione...</option>
                  {SCHEDULE_TIMES.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="sched-notes">Observações (opcional)</label>
              <textarea 
                id="sched-notes" 
                placeholder="Alguma informação importante sobre seu pet..." 
                rows="3"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              ></textarea>
            </div>

            <button type="submit" className="btn btn-primary btn-block">Agendar Serviço</button>
          </form>
        </div>

        {/* Appointments List */}
        <div>
          <h3 style={{ marginBottom: '16px' }}> Meus Agendamentos</h3>
          <div className="appointments-list">
            {userSchedules.length === 0 ? (
              <div className="glass-card empty-state">
                <span className="empty-state-icon">📅</span>
                <p>Nenhum agendamento ainda</p>
              </div>
            ) : (
              userSchedules.map(a => {
                const service = getServiceDetails(a.serviceId);
                return (
                  <div key={a.id} className="glass-card appointment-card">
                    <span className="appointment-icon">{service ? service.emoji : '🛁'}</span>
                    <div className="appointment-info">
                      <h4>{a.animal === 'cachorro' ? '🐕' : '🐈'} {a.petName}</h4>
                      <p><strong>{service ? service.name : a.serviceId}</strong></p>
                      <p style={{ textTransform: 'capitalize' }}>Porte: {a.size}</p>
                      <p className="appointment-date">📅 {formatDateStr(a.date)} às {a.time}</p>
                      {a.notes && <p style={{ fontStyle: 'italic', marginTop: '4px' }}>"{a.notes}"</p>}
                    </div>
                    <div className="appointment-actions">
                      <button className="btn btn-danger btn-sm" onClick={() => removeSchedule(a.id)}>Cancelar</button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

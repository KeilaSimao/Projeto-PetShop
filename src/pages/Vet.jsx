import React, { useState } from 'react';
import { 
  VETS, 
  VET_TIMES, 
  CONSULTATION_REASONS, 
  generateId 
} from '../data';

const ANIMAL_EMOJIS = {
  cachorro: '🐕',
  gato: '🐈',
  ave: '🐦',
  roedor: '🐹',
  outro: '🐾'
};

export default function Vet({
  isLoggedIn,
  currentUser,
  consultations,
  addConsultation,
  removeConsultation,
  navigateTo,
  showToast
}) {
  const [petName, setPetName] = useState('');
  const [animal, setAnimal] = useState('');
  const [vetId, setVetId] = useState('');
  const [reason, setReason] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [symptoms, setSymptoms] = useState('');

  // If not logged in, show lock page
  if (!isLoggedIn) {
    return (
      <section className="page-section">
        <div className="section-header">
          <h1>🩺 Consulta <span className="gradient-text">Veterinária</span></h1>
          <p className="section-subtitle">Cuidado profissional para a saúde do seu pet</p>
        </div>
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🔐</span>
          <h3>Faça login para agendar</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '12px 0 24px' }}>
            Você precisa estar logado para agendar uma consulta.
          </p>
          <button className="btn btn-primary" onClick={() => navigateTo('login')}>Entrar</button>
        </div>
      </section>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const userConsultations = consultations.filter(c => c.userEmail === currentUser.email);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!petName || !animal || !vetId || !reason || !date || !time) {
      showToast('Preencha todos os campos obrigatórios!', 'warning');
      return;
    }

    // Check for doctor conflicts (doctor + date + time)
    const conflict = consultations.find(c => c.vetId === vetId && c.date === date && c.time === time);
    if (conflict) {
      showToast('Este veterinário já tem consulta neste horário! Escolha outro.', 'error');
      return;
    }

    const newConsultation = {
      id: generateId(),
      userEmail: currentUser.email,
      petName,
      animal,
      vetId,
      reason,
      date,
      time,
      symptoms,
      createdAt: new Date().toISOString()
    };

    addConsultation(newConsultation);
    showToast(`Consulta agendada para ${petName}! 🩺`, 'success');

    // Reset Form
    setPetName('');
    setAnimal('');
    setVetId('');
    setReason('');
    setDate('');
    setTime('');
    setSymptoms('');
  };

  const getVetDetails = (id) => {
    return VETS.find(v => v.id === id);
  };

  const formatDateStr = (dateVal) => {
    try {
      const parts = dateVal.split('-');
      const d = new Date(parts[0], parts[1] - 1, parts[2]);
      return d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    } catch (err) {
      return dateVal;
    }
  };

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>🩺 Consulta <span className="gradient-text">Veterinária</span></h1>
        <p className="section-subtitle">Nossos profissionais cuidam da saúde do seu pet</p>
      </div>

      {/* Available Veterinarians */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '16px', marginBottom: '40px' }}>
        {VETS.map(v => (
          <div key={v.id} className="glass-card" style={{ textAlign: 'center', padding: '20px' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '8px' }}>{v.emoji}</span>
            <h4>{v.name}</h4>
            <p style={{ fontSize: '.85rem', color: 'var(--accent-light)' }}>{v.specialty}</p>
          </div>
        ))}
      </div>

      <div className="schedule-grid">
        {/* Booking Form */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px' }}>📋 Agendar Consulta</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="vet-pet">Nome do Pet</label>
              <input 
                type="text" 
                id="vet-pet" 
                placeholder="Ex: Rex, Luna..." 
                required 
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="vet-animal">Tipo de Animal</label>
              <select 
                id="vet-animal" 
                required
                value={animal}
                onChange={(e) => setAnimal(e.target.value)}
              >
                <option value="">Selecione...</option>
                <option value="cachorro">🐕 Cachorro</option>
                <option value="gato">🐈 Gato</option>
                <option value="ave">🐦 Ave</option>
                <option value="roedor">🐹 Roedor</option>
                <option value="outro">🐾 Outro</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="vet-doctor">Veterinário</label>
              <select 
                id="vet-doctor" 
                required
                value={vetId}
                onChange={(e) => setVetId(e.target.value)}
              >
                <option value="">Selecione...</option>
                {VETS.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.emoji} {v.name} - {v.specialty}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="vet-reason">Motivo da Consulta</label>
              <select 
                id="vet-reason" 
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="">Selecione...</option>
                {CONSULTATION_REASONS.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="vet-date">Data</label>
                <input 
                  type="date" 
                  id="vet-date" 
                  min={today} 
                  required 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="vet-time">Horário</label>
                <select 
                  id="vet-time" 
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                >
                  <option value="">Selecione...</option>
                  {VET_TIMES.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="vet-symptoms">Descreva os sintomas (opcional)</label>
              <textarea 
                id="vet-symptoms" 
                placeholder="Descreva o que seu pet está sentindo..." 
                rows="3"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
              ></textarea>
            </div>

            <button type="submit" className="btn btn-primary btn-block">Agendar Consulta</button>
          </form>
        </div>

        {/* Consultations List */}
        <div>
          <h3 style={{ marginBottom: '16px' }}> Meus Agendamentos</h3>
          <div className="appointments-list">
            {userConsultations.length === 0 ? (
              <div className="glass-card empty-state">
                <span className="empty-state-icon">🩺</span>
                <p>Nenhuma consulta agendada</p>
              </div>
            ) : (
              userConsultations.map(c => {
                const vet = getVetDetails(c.vetId);
                const animalEmoji = ANIMAL_EMOJIS[c.animal] || '🐾';
                return (
                  <div key={c.id} className="glass-card appointment-card">
                    <span className="appointment-icon">🩺</span>
                    <div className="appointment-info">
                      <h4>{animalEmoji} {c.petName}</h4>
                      <p><strong>{vet ? vet.name : 'Veterinário'}</strong> — {vet ? vet.specialty : ''}</p>
                      <p>Motivo: {c.reason}</p>
                      <p className="appointment-date">📅 {formatDateStr(c.date)} às {c.time}</p>
                      {c.symptoms && <p style={{ fontStyle: 'italic', marginTop: '4px' }}>"{c.symptoms}"</p>}
                    </div>
                    <div className="appointment-actions">
                      <button className="btn btn-danger btn-sm" onClick={() => removeConsultation(c.id)}>Cancelar</button>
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

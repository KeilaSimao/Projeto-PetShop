import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { VETS, VET_TIMES, generateId } from '../data';

const tipoIcon = (tipo) => {
  const map = { cachorro: '🐕', gato: '🐈', ave: '🦜', roedor: '🐹' };
  return map[tipo] || '🐾';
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
  const [selectedVet, setSelectedVet] = useState(null);
  const [animais, setAnimais] = useState([]);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [selectedTutor, setSelectedTutor] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const formRef = useRef(null);

  useEffect(() => {
    if (isLoggedIn) loadAnimais();
  }, [isLoggedIn]);

  const loadAnimais = async () => {
    const { data, error } = await supabase
      .from('animais')
      .select('*')
      .order('nome');
    if (!error && data) setAnimais(data);
  };

  const handleSelectVet = (vet) => {
    setSelectedVet(vet);
    setSelectedAnimal(null);
    setSelectedTutor('');
    setDate('');
    setTime('');
    setSymptoms('');
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const handleAnimalChange = (id) => {
    const animal = animais.find(a => a.id === id) || null;
    setSelectedAnimal(animal);
    setSelectedTutor('');
  };

  const today = new Date().toISOString().split('T')[0];
  const userConsultations = consultations.filter(c => c.userEmail === currentUser?.email);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedAnimal || !selectedTutor || !date || !time) {
      showToast('Preencha todos os campos obrigatórios!', 'warning');
      return;
    }
    const conflict = consultations.find(
      c => c.vetId === selectedVet.id && c.date === date && c.time === time
    );
    if (conflict) {
      showToast('Este veterinário já tem consulta neste horário! Escolha outro.', 'error');
      return;
    }
    addConsultation({
      id: generateId(),
      userEmail: currentUser.email,
      petName: selectedAnimal.nome,
      animal: selectedAnimal.tipo,
      vetId: selectedVet.id,
      date,
      time,
      symptoms,
      tutor: selectedTutor,
      createdAt: new Date().toISOString()
    });
    showToast(`Consulta agendada para ${selectedAnimal.nome} com ${selectedVet.name}! 🩺`, 'success');
    setSelectedVet(null);
    setSelectedAnimal(null);
    setSelectedTutor('');
    setDate('');
    setTime('');
    setSymptoms('');
  };

  const getVetDetails = (id) => VETS.find(v => v.id === id);

  const formatDateStr = (dateVal) => {
    try {
      const [y, m, d] = dateVal.split('-');
      return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    } catch { return dateVal; }
  };

  // Not logged in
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

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>🩺 Consulta <span className="gradient-text">Veterinária</span></h1>
        <p className="section-subtitle">Selecione um veterinário para agendar</p>
      </div>

      {/* ── Vet Cards ── */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '16px',
        marginBottom: '40px'
      }}>
        {VETS.map(v => (
          <div
            key={v.id}
            className="glass-card"
            onClick={() => handleSelectVet(v)}
            style={{
              textAlign: 'center',
              padding: '28px 16px',
              cursor: 'pointer',
              width: '180px',
              border: selectedVet?.id === v.id
                ? '2px solid var(--accent)'
                : '1px solid var(--glass-border)',
              transform: selectedVet?.id === v.id ? 'translateY(-4px)' : undefined,
              boxShadow: selectedVet?.id === v.id ? '0 8px 32px rgba(139,92,246,.3)' : undefined,
              transition: 'all 0.25s ease'
            }}
          >
            <span style={{ fontSize: '2.8rem', display: 'block', marginBottom: '10px' }}>{v.emoji}</span>
            <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{v.name}</h4>
            {selectedVet?.id === v.id && (
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-light)', marginTop: '6px', display: 'block' }}>
                Selecionado ✓
              </span>
            )}
          </div>
        ))}
      </div>

      {/* ── Booking Form ── */}
      {selectedVet && (
        <div ref={formRef} style={{ maxWidth: '580px', margin: '0 auto' }}>
          <div className="glass-card">
            <h3 style={{ marginBottom: '6px' }}>
              {selectedVet.emoji} Agenda — {selectedVet.name}
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
              Preencha os dados abaixo para confirmar a consulta
            </p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Animal</label>
                <select
                  required
                  value={selectedAnimal?.id || ''}
                  onChange={e => handleAnimalChange(e.target.value)}
                >
                  <option value="">Selecione o animal...</option>
                  {animais.map(a => (
                    <option key={a.id} value={a.id}>
                      {tipoIcon(a.tipo)} {a.nome}{a.raca ? ` (${a.raca})` : ''}
                    </option>
                  ))}
                </select>
                {animais.length === 0 && (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px', display: 'block' }}>
                    Nenhum animal cadastrado. Cadastre em{' '}
                    <button
                      type="button"
                      onClick={() => navigateTo('schedule')}
                      style={{ background: 'none', border: 'none', color: 'var(--accent-light)', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
                    >
                      Banho & Tosa
                    </button>
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>Tutor</label>
                <select
                  required
                  value={selectedTutor}
                  onChange={e => setSelectedTutor(e.target.value)}
                  disabled={!selectedAnimal}
                >
                  <option value="">Selecione o tutor...</option>
                  {selectedAnimal?.tutores?.map((t, i) => (
                    <option key={i} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Data</label>
                  <input
                    type="date"
                    min={today}
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Horário</label>
                  <select
                    required
                    value={time}
                    onChange={e => setTime(e.target.value)}
                  >
                    <option value="">Selecione...</option>
                    {VET_TIMES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Sintomas / Motivo da consulta</label>
                <textarea
                  rows="4"
                  placeholder="Descreva os sintomas ou motivo da consulta..."
                  value={symptoms}
                  onChange={e => setSymptoms(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Confirmar Consulta
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setSelectedVet(null)}
                >
                  Cancelar
                </button>
              </div>
            </form>
            <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Veja suas consultas em{' '}
              <button
                type="button"
                onClick={() => navigateTo('history')}
                style={{ background: 'none', border: 'none', color: 'var(--accent-light)', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
              >
                Histórico
              </button>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { SCHEDULE_SERVICES, SCHEDULE_TIMES, formatCurrency, generateId } from '../data';

const TIPOS_ANIMAL = [
  { value: 'cachorro', label: '🐕 Cachorro' },
  { value: 'gato', label: '🐈 Gato' },
  { value: 'ave', label: '🦜 Ave' },
  { value: 'roedor', label: '🐹 Roedor' },
  { value: 'outro', label: '🐾 Outro' },
];

const tipoIcon = (tipo) => {
  const map = { cachorro: '🐕', gato: '🐈', ave: '🦜', roedor: '🐹' };
  return map[tipo] || '🐾';
};

export default function Schedule({
  isLoggedIn,
  currentUser,
  schedules,
  addSchedule,
  removeSchedule,
  navigateTo,
  showToast
}) {
  const [tab, setTab] = useState('agendar');

  // ── Pet registration state ──
  const [petNome, setPetNome] = useState('');
  const [petTipo, setPetTipo] = useState('');
  const [petRaca, setPetRaca] = useState('');
  const [petPeso, setPetPeso] = useState('');
  const [tutores, setTutores] = useState(['']);
  const [savingPet, setSavingPet] = useState(false);

  // ── Registered animals ──
  const [animais, setAnimais] = useState([]);
  const [loadingAnimais, setLoadingAnimais] = useState(false);

  // ── Scheduling state ──
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [selectedTutor, setSelectedTutor] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isLoggedIn) loadAnimais();
  }, [isLoggedIn]);

  const loadAnimais = async () => {
    setLoadingAnimais(true);
    const { data, error } = await supabase
      .from('animais')
      .select('*')
      .order('nome');
    if (!error && data) setAnimais(data);
    setLoadingAnimais(false);
  };

  // ── Tutores helpers ──
  const addTutor = () => setTutores([...tutores, '']);
  const removeTutor = (i) => setTutores(tutores.filter((_, idx) => idx !== i));
  const updateTutor = (i, val) => {
    const updated = [...tutores];
    updated[i] = val;
    setTutores(updated);
  };

  // ── Save pet ──
  const handleSavePet = async (e) => {
    e.preventDefault();
    const tutoresFiltrados = tutores.filter(t => t.trim());
    if (!petNome || !petTipo || tutoresFiltrados.length === 0) {
      showToast('Preencha nome, tipo e pelo menos um tutor!', 'warning');
      return;
    }
    setSavingPet(true);
    const { error } = await supabase.from('animais').insert({
      nome: petNome.trim(),
      tipo: petTipo,
      raca: petRaca.trim() || null,
      peso: petPeso ? parseFloat(petPeso) : null,
      tutores: tutoresFiltrados,
    });
    setSavingPet(false);
    if (error) {
      showToast('Erro ao cadastrar animal. Tente novamente.', 'error');
      console.error(error);
      return;
    }
    showToast(`${petNome} cadastrado com sucesso! 🐾`, 'success');
    setPetNome(''); setPetTipo(''); setPetRaca(''); setPetPeso(''); setTutores(['']);
    await loadAnimais();
    setTab('agendar');
  };

  // ── Scheduling ──
  const handleAnimalChange = (id) => {
    const animal = animais.find(a => a.id === id) || null;
    setSelectedAnimal(animal);
    setSelectedTutor('');
  };

  const today = new Date().toISOString().split('T')[0];
  const userSchedules = schedules.filter(s => s.userEmail === currentUser?.email);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedAnimal || !selectedTutor || !serviceId || !date || !time) {
      showToast('Preencha todos os campos!', 'warning');
      return;
    }
    const conflict = schedules.find(s => s.date === date && s.time === time);
    if (conflict) {
      showToast('Este horário já está ocupado! Escolha outro.', 'error');
      return;
    }
    addSchedule({
      id: generateId(),
      userEmail: currentUser.email,
      petName: selectedAnimal.nome,
      animal: selectedAnimal.tipo,
      responsibleName: selectedTutor,
      serviceId,
      date,
      time,
      notes,
      createdAt: new Date().toISOString()
    });
    showToast(`Banho & Tosa agendado para ${selectedAnimal.nome}! 🛁`, 'success');
    setSelectedAnimal(null); setSelectedTutor(''); setServiceId('');
    setDate(''); setTime(''); setNotes('');
  };

  const getServiceDetails = (id) => SCHEDULE_SERVICES.find(s => s.id === id);

  const formatDateStr = (dateVal) => {
    try {
      const [y, m, d] = dateVal.split('-');
      return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    } catch { return dateVal; }
  };

  // ── Not logged in ──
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

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>🛁 Banho & <span className="gradient-text">Tosa</span></h1>
        <p className="section-subtitle">Agende o melhor cuidado para seu pet</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '32px', justifyContent: 'center' }}>
        <button
          className={`btn ${tab === 'agendar' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTab('agendar')}
        >
          📅 Agendar Banho
        </button>
        <button
          className={`btn ${tab === 'cadastrar' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setTab('cadastrar')}
        >
          🐾 Cadastrar Animal
        </button>
      </div>

      {/* ── CADASTRO DE ANIMAL ── */}
      {tab === 'cadastrar' && (
        <div className="form-container" style={{ maxWidth: '580px' }}>
          <div className="glass-card" style={{ padding: '36px' }}>
            <h3 style={{ marginBottom: '24px' }}>🐾 Novo Animal</h3>
            <form onSubmit={handleSavePet}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nome do Animal *</label>
                  <input
                    type="text"
                    placeholder="Ex: Rex, Luna..."
                    required
                    value={petNome}
                    onChange={e => setPetNome(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Tipo *</label>
                  <select required value={petTipo} onChange={e => setPetTipo(e.target.value)}>
                    <option value="">Selecione...</option>
                    {TIPOS_ANIMAL.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Raça</label>
                  <input
                    type="text"
                    placeholder="Ex: Golden Retriever..."
                    value={petRaca}
                    onChange={e => setPetRaca(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Peso (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="200"
                    placeholder="Ex: 8.5"
                    value={petPeso}
                    onChange={e => setPetPeso(e.target.value)}
                  />
                </div>
              </div>

              {/* Tutores dinâmicos */}
              <div className="form-group">
                <label>Tutores *</label>
                {tutores.map((t, i) => (
                  <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input
                      type="text"
                      placeholder={`Nome do tutor ${i + 1}`}
                      value={t}
                      onChange={e => updateTutor(i, e.target.value)}
                      style={{ flex: 1 }}
                    />
                    {tutores.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTutor(i)}
                        style={{
                          background: 'rgba(239,68,68,.15)',
                          border: '1px solid rgba(239,68,68,.3)',
                          color: 'var(--red)',
                          borderRadius: '8px',
                          padding: '0 14px',
                          cursor: 'pointer',
                          fontSize: '1rem'
                        }}
                      >✕</button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ width: '100%', marginTop: '4px', fontSize: '0.85rem' }}
                  onClick={addTutor}
                >
                  + Adicionar Tutor
                </button>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={savingPet}>
                {savingPet ? 'Salvando...' : 'Cadastrar Animal'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── AGENDAMENTO ── */}
      {tab === 'agendar' && (
        <div style={{ maxWidth: '580px', margin: '0 auto' }}>
          <div className="glass-card">
            <h3 style={{ marginBottom: '20px' }}>📅 Novo Agendamento</h3>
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
                {!loadingAnimais && animais.length === 0 && (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px', display: 'block' }}>
                    Nenhum animal cadastrado.{' '}
                    <button
                      type="button"
                      onClick={() => setTab('cadastrar')}
                      style={{ background: 'none', border: 'none', color: 'var(--accent-light)', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
                    >
                      Cadastre agora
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

              <div className="form-group">
                <label>Serviço</label>
                <select required value={serviceId} onChange={e => setServiceId(e.target.value)}>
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
                  <select required value={time} onChange={e => setTime(e.target.value)}>
                    <option value="">Selecione...</option>
                    {SCHEDULE_TIMES.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Observações (opcional)</label>
                <textarea
                  rows="3"
                  placeholder="Alguma informação importante sobre seu pet..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block">Agendar Serviço</button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Veja seus agendamentos em{' '}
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

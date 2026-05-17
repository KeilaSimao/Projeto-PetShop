/* ========== VET.JS - Consultas Veterinárias ========== */

const VET_KEY = 'petshop_vet';

const VETS = [
    { id: 'vet1', name: 'Dra. Ana Silva', specialty: 'Clínica Geral', emoji: '👩‍⚕️' },
    { id: 'vet2', name: 'Dr. Carlos Mendes', specialty: 'Dermatologia', emoji: '👨‍⚕️' },
    { id: 'vet3', name: 'Dra. Beatriz Costa', specialty: 'Ortopedia', emoji: '👩‍⚕️' },
    { id: 'vet4', name: 'Dr. Rafael Lima', specialty: 'Cardiologia', emoji: '👨‍⚕️' },
];

const VET_TIMES = ['08:30', '09:30', '10:30', '11:30', '14:00', '15:00', '16:00', '17:00'];

const CONSULTATION_REASONS = [
    'Consulta de rotina / Check-up',
    'Vacinação',
    'Problema de pele / Alergia',
    'Vômito / Diarreia',
    'Dor / Claudicação',
    'Problema respiratório',
    'Problema nos olhos / ouvidos',
    'Castração',
    'Outro'
];

function getConsultations() {
    return JSON.parse(localStorage.getItem(VET_KEY) || '[]');
}

function saveConsultations(data) {
    localStorage.setItem(VET_KEY, JSON.stringify(data));
}

function getUserConsultations() {
    const user = getCurrentUser();
    if (!user) return [];
    return getConsultations().filter(c => c.userEmail === user.email);
}

function renderVetPage() {
    const content = document.getElementById('app-content');
    if (!isLoggedIn()) {
        content.innerHTML = `
            <section class="page-section">
                <div class="section-header">
                    <h1>🩺 Consulta <span class="gradient-text">Veterinária</span></h1>
                    <p class="section-subtitle">Cuidado profissional para a saúde do seu pet</p>
                </div>
                <div class="glass-card" style="text-align:center;padding:60px">
                    <span style="font-size:3rem;display:block;margin-bottom:16px">🔐</span>
                    <h3>Faça login para agendar</h3>
                    <p style="color:var(--text-secondary);margin:12px 0 24px">Você precisa estar logado para agendar uma consulta.</p>
                    <button class="btn btn-primary" onclick="navigateTo('login')">Entrar</button>
                </div>
            </section>
        `;
        return;
    }

    const consultations = getUserConsultations();
    const today = new Date().toISOString().split('T')[0];

    content.innerHTML = `
        <section class="page-section">
            <div class="section-header">
                <h1>🩺 Consulta <span class="gradient-text">Veterinária</span></h1>
                <p class="section-subtitle">Nossos profissionais cuidam da saúde do seu pet</p>
            </div>

            <!-- Veterinários disponíveis -->
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;margin-bottom:40px">
                ${VETS.map(v => `
                    <div class="glass-card" style="text-align:center;padding:20px">
                        <span style="font-size:2.5rem;display:block;margin-bottom:8px">${v.emoji}</span>
                        <h4>${v.name}</h4>
                        <p style="font-size:.85rem;color:var(--accent-light)">${v.specialty}</p>
                    </div>
                `).join('')}
            </div>

            <div class="schedule-grid">
                <div class="glass-card">
                    <h3 style="margin-bottom:20px">📋 Agendar Consulta</h3>
                    <form onsubmit="event.preventDefault(); handleVetSchedule()">
                        <div class="form-group">
                            <label for="vet-pet">Nome do Pet</label>
                            <input type="text" id="vet-pet" placeholder="Ex: Rex, Luna..." required>
                        </div>
                        <div class="form-group">
                            <label for="vet-animal">Tipo de Animal</label>
                            <select id="vet-animal" required>
                                <option value="">Selecione...</option>
                                <option value="cachorro">🐕 Cachorro</option>
                                <option value="gato">🐈 Gato</option>
                                <option value="ave">🐦 Ave</option>
                                <option value="roedor">🐹 Roedor</option>
                                <option value="outro">🐾 Outro</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="vet-doctor">Veterinário</label>
                            <select id="vet-doctor" required>
                                <option value="">Selecione...</option>
                                ${VETS.map(v => `<option value="${v.id}">${v.emoji} ${v.name} - ${v.specialty}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="vet-reason">Motivo da Consulta</label>
                            <select id="vet-reason" required>
                                <option value="">Selecione...</option>
                                ${CONSULTATION_REASONS.map(r => `<option value="${r}">${r}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="vet-date">Data</label>
                                <input type="date" id="vet-date" min="${today}" required>
                            </div>
                            <div class="form-group">
                                <label for="vet-time">Horário</label>
                                <select id="vet-time" required>
                                    <option value="">Selecione...</option>
                                    ${VET_TIMES.map(t => `<option value="${t}">${t}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="vet-symptoms">Descreva os sintomas (opcional)</label>
                            <textarea id="vet-symptoms" placeholder="Descreva o que seu pet está sentindo..." rows="3"></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Agendar Consulta</button>
                    </form>
                </div>
                <div>
                    <h3 style="margin-bottom:16px">📋 Minhas Consultas</h3>
                    <div class="appointments-list" id="vet-list">
                        ${consultations.length === 0
                            ? `<div class="glass-card empty-state"><span class="empty-state-icon">🩺</span><p>Nenhuma consulta agendada</p></div>`
                            : consultations.map(c => renderVetCard(c)).join('')
                        }
                    </div>
                </div>
            </div>
        </section>
    `;
}

function renderVetCard(consultation) {
    const vet = VETS.find(v => v.id === consultation.vetId);
    const dateStr = new Date(consultation.date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    const animalEmojis = { cachorro: '🐕', gato: '🐈', ave: '🐦', roedor: '🐹', outro: '🐾' };

    return `
        <div class="glass-card appointment-card">
            <span class="appointment-icon">🩺</span>
            <div class="appointment-info">
                <h4>${animalEmojis[consultation.animal] || '🐾'} ${consultation.petName}</h4>
                <p><strong>${vet ? vet.name : 'Veterinário'}</strong> — ${vet ? vet.specialty : ''}</p>
                <p>Motivo: ${consultation.reason}</p>
                <p class="appointment-date">📅 ${dateStr} às ${consultation.time}</p>
                ${consultation.symptoms ? `<p style="font-style:italic;margin-top:4px">"${consultation.symptoms}"</p>` : ''}
            </div>
            <div class="appointment-actions">
                <button class="btn btn-danger btn-sm" onclick="cancelConsultation('${consultation.id}')">Cancelar</button>
            </div>
        </div>
    `;
}

function handleVetSchedule() {
    const petName = document.getElementById('vet-pet').value.trim();
    const animal = document.getElementById('vet-animal').value;
    const vetId = document.getElementById('vet-doctor').value;
    const reason = document.getElementById('vet-reason').value;
    const date = document.getElementById('vet-date').value;
    const time = document.getElementById('vet-time').value;
    const symptoms = document.getElementById('vet-symptoms').value.trim();

    const user = getCurrentUser();
    const consultations = getConsultations();

    // Check for vet conflicts
    const conflict = consultations.find(c => c.vetId === vetId && c.date === date && c.time === time);
    if (conflict) {
        showToast('Este veterinário já tem consulta neste horário! Escolha outro.', 'error');
        return;
    }

    const newConsultation = {
        id: generateId(),
        userEmail: user.email,
        petName, animal, vetId, reason, date, time, symptoms,
        createdAt: new Date().toISOString()
    };

    consultations.push(newConsultation);
    saveConsultations(consultations);

    showToast(`Consulta agendada para ${petName}! 🩺`, 'success');
    renderVetPage();
}

function cancelConsultation(id) {
    let consultations = getConsultations().filter(c => c.id !== id);
    saveConsultations(consultations);
    showToast('Consulta cancelada.', 'info');
    renderVetPage();
}

/* ========== SCHEDULE.JS - Banho & Tosa ========== */

const SCHEDULE_KEY = 'petshop_schedules';

const SCHEDULE_SERVICES = [
    { id: 'banho', name: 'Banho Completo', price: 60, emoji: '🛁' },
    { id: 'tosa', name: 'Tosa Higiênica', price: 45, emoji: '✂️' },
    { id: 'banho_tosa', name: 'Banho + Tosa', price: 90, emoji: '🛁✂️' },
    { id: 'hidratacao', name: 'Banho + Hidratação', price: 80, emoji: '✨' },
];

const SCHEDULE_TIMES = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

function getSchedules() {
    return JSON.parse(localStorage.getItem(SCHEDULE_KEY) || '[]');
}

function saveSchedules(schedules) {
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(schedules));
}

function getUserSchedules() {
    const user = getCurrentUser();
    if (!user) return [];
    return getSchedules().filter(s => s.userEmail === user.email);
}

function renderSchedulePage() {
    const content = document.getElementById('app-content');
    if (!isLoggedIn()) {
        content.innerHTML = `
            <section class="page-section">
                <div class="section-header">
                    <h1>🛁 Banho & <span class="gradient-text">Tosa</span></h1>
                    <p class="section-subtitle">Agende o melhor cuidado para seu pet</p>
                </div>
                <div class="glass-card" style="text-align:center;padding:60px">
                    <span style="font-size:3rem;display:block;margin-bottom:16px">🔐</span>
                    <h3>Faça login para agendar</h3>
                    <p style="color:var(--text-secondary);margin:12px 0 24px">Você precisa estar logado para agendar um serviço.</p>
                    <button class="btn btn-primary" onclick="navigateTo('login')">Entrar</button>
                </div>
            </section>
        `;
        return;
    }

    const appointments = getUserSchedules();
    const today = new Date().toISOString().split('T')[0];

    content.innerHTML = `
        <section class="page-section">
            <div class="section-header">
                <h1>🛁 Banho & <span class="gradient-text">Tosa</span></h1>
                <p class="section-subtitle">Agende o melhor cuidado para seu pet</p>
            </div>
            <div class="schedule-grid">
                <div class="glass-card">
                    <h3 style="margin-bottom:20px">📅 Novo Agendamento</h3>
                    <form onsubmit="event.preventDefault(); handleSchedule()">
                        <div class="form-group">
                            <label for="sched-pet">Nome do Pet</label>
                            <input type="text" id="sched-pet" placeholder="Ex: Rex, Luna..." required>
                        </div>
                        <div class="form-group">
                            <label for="sched-animal">Tipo de Animal</label>
                            <select id="sched-animal" required>
                                <option value="">Selecione...</option>
                                <option value="cachorro">🐕 Cachorro</option>
                                <option value="gato">🐈 Gato</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="sched-size">Porte</label>
                            <select id="sched-size" required>
                                <option value="">Selecione...</option>
                                <option value="pequeno">Pequeno (até 10kg)</option>
                                <option value="medio">Médio (10-25kg)</option>
                                <option value="grande">Grande (acima de 25kg)</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="sched-service">Serviço</label>
                            <select id="sched-service" required>
                                <option value="">Selecione...</option>
                                ${SCHEDULE_SERVICES.map(s => `<option value="${s.id}">${s.emoji} ${s.name} - ${formatCurrency(s.price)}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label for="sched-date">Data</label>
                                <input type="date" id="sched-date" min="${today}" required>
                            </div>
                            <div class="form-group">
                                <label for="sched-time">Horário</label>
                                <select id="sched-time" required>
                                    <option value="">Selecione...</option>
                                    ${SCHEDULE_TIMES.map(t => `<option value="${t}">${t}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label for="sched-notes">Observações (opcional)</label>
                            <textarea id="sched-notes" placeholder="Alguma informação importante sobre seu pet..." rows="3"></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Agendar Serviço</button>
                    </form>
                </div>
                <div>
                    <h3 style="margin-bottom:16px">📋 Meus Agendamentos</h3>
                    <div class="appointments-list" id="schedule-list">
                        ${appointments.length === 0
                            ? `<div class="glass-card empty-state"><span class="empty-state-icon">📅</span><p>Nenhum agendamento ainda</p></div>`
                            : appointments.map(a => renderScheduleCard(a)).join('')
                        }
                    </div>
                </div>
            </div>
        </section>
    `;
}

function renderScheduleCard(appointment) {
    const service = SCHEDULE_SERVICES.find(s => s.id === appointment.serviceId);
    const dateStr = new Date(appointment.date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    const animalEmoji = appointment.animal === 'cachorro' ? '🐕' : '🐈';

    return `
        <div class="glass-card appointment-card">
            <span class="appointment-icon">${service ? service.emoji : '🛁'}</span>
            <div class="appointment-info">
                <h4>${animalEmoji} ${appointment.petName}</h4>
                <p><strong>${service ? service.name : appointment.serviceId}</strong></p>
                <p>Porte: ${appointment.size}</p>
                <p class="appointment-date">📅 ${dateStr} às ${appointment.time}</p>
                ${appointment.notes ? `<p style="font-style:italic;margin-top:4px">"${appointment.notes}"</p>` : ''}
            </div>
            <div class="appointment-actions">
                <button class="btn btn-danger btn-sm" onclick="cancelSchedule('${appointment.id}')">Cancelar</button>
            </div>
        </div>
    `;
}

function handleSchedule() {
    const petName = document.getElementById('sched-pet').value.trim();
    const animal = document.getElementById('sched-animal').value;
    const size = document.getElementById('sched-size').value;
    const serviceId = document.getElementById('sched-service').value;
    const date = document.getElementById('sched-date').value;
    const time = document.getElementById('sched-time').value;
    const notes = document.getElementById('sched-notes').value.trim();

    const user = getCurrentUser();
    const schedules = getSchedules();

    // Check for conflicts
    const conflict = schedules.find(s => s.date === date && s.time === time);
    if (conflict) {
        showToast('Este horário já está ocupado! Escolha outro.', 'error');
        return;
    }

    const newAppointment = {
        id: generateId(),
        userEmail: user.email,
        petName, animal, size, serviceId, date, time, notes,
        createdAt: new Date().toISOString()
    };

    schedules.push(newAppointment);
    saveSchedules(schedules);

    showToast(`Banho & Tosa agendado para ${petName}! 🛁`, 'success');
    renderSchedulePage();
}

function cancelSchedule(id) {
    let schedules = getSchedules().filter(s => s.id !== id);
    saveSchedules(schedules);
    showToast('Agendamento cancelado.', 'info');
    renderSchedulePage();
}

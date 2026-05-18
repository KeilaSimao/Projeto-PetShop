/* ========== STATIC DATA & CONSTANTS ========== */

export const PRODUCTS = [
  { id: 'sh1', name: 'Shampoo Neutro 500ml', category: 'shampoo', price: 29.90, emoji: '🧴', desc: 'Shampoo suave para todos os tipos de pelo.' },
  { id: 'sh2', name: 'Shampoo Antipulgas 300ml', category: 'shampoo', price: 39.90, emoji: '🧴', desc: 'Elimina pulgas e carrapatos com eficácia.' },
  { id: 'sh3', name: 'Shampoo Pelos Claros 400ml', category: 'shampoo', price: 34.90, emoji: '🧴', desc: 'Realça o brilho de pelos claros e brancos.' },
  { id: 'co1', name: 'Coleira Nylon P', category: 'coleira', price: 24.90, emoji: '📿', desc: 'Coleira resistente de nylon para pets pequenos.' },
  { id: 'co2', name: 'Coleira Couro M', category: 'coleira', price: 49.90, emoji: '📿', desc: 'Coleira de couro legítimo, confortável e elegante.' },
  { id: 'co3', name: 'Coleira Anti-Pulgas', category: 'coleira', price: 59.90, emoji: '📿', desc: 'Proteção contínua contra pulgas por até 8 meses.' },
  { id: 'br1', name: 'Bola de Borracha', category: 'brinquedos', price: 19.90, emoji: '🎾', desc: 'Bola atóxica super resistente a mordidas.' },
  { id: 'br2', name: 'Mordedor de Corda', category: 'brinquedos', price: 14.90, emoji: '🪢', desc: 'Ideal para saúde dental e brincadeiras.' },
  { id: 'br3', name: 'Ratinho de Pelúcia', category: 'brinquedos', price: 12.90, emoji: '🐭', desc: 'Brinquedo de pelúcia ideal para gatos.' },
  { id: 'gu1', name: 'Guia Retrátil 5m', category: 'guias', price: 69.90, emoji: '🦮', desc: 'Guia retrátil com trava e 5 metros de extensão.' },
  { id: 'gu2', name: 'Guia de Nylon Simples', category: 'guias', price: 22.90, emoji: '🦮', desc: 'Guia prática e leve para passeios diários.' },
  { id: 'gu3', name: 'Guia de Couro Premium', category: 'guias', price: 89.90, emoji: '🦮', desc: 'Guia de couro premium com costura reforçada.' },
];

export const CATEGORY_COLORS = {
  shampoo: 'cat-shampoo',
  coleira: 'cat-coleira',
  brinquedos: 'cat-brinquedos',
  guias: 'cat-guias'
};

export const CATEGORY_LABELS = {
  shampoo: 'Shampoo',
  coleira: 'Coleira',
  brinquedos: 'Brinquedos',
  guias: 'Guias'
};

export const CATEGORY_GRADIENTS = {
  shampoo: 'linear-gradient(135deg,#667eea,#764ba2)',
  coleira: 'linear-gradient(135deg,#f093fb,#f5576c)',
  brinquedos: 'linear-gradient(135deg,#4facfe,#00f2fe)',
  guias: 'linear-gradient(135deg,#43e97b,#38f9d7)'
};

export const SCHEDULE_SERVICES = [
  { id: 'banho', name: 'Banho Completo', price: 60, emoji: '🛁' },
  { id: 'tosa', name: 'Tosa Higiênica', price: 45, emoji: '✂️' },
  { id: 'banho_tosa', name: 'Banho + Tosa', price: 90, emoji: '🛁✂️' },
  { id: 'hidratacao', name: 'Banho + Hidratação', price: 80, emoji: '✨' },
];

export const SCHEDULE_TIMES = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

export const VETS = [
  { id: 'vet1', name: 'Dra. Ana Silva', specialty: 'Clínica Geral', emoji: '👩‍⚕️' },
  { id: 'vet2', name: 'Dr. Carlos Mendes', specialty: 'Dermatologia', emoji: '👨‍⚕️' },
  { id: 'vet3', name: 'Dra. Beatriz Costa', specialty: 'Ortopedia', emoji: '👩‍⚕️' },
  { id: 'vet4', name: 'Dr. Rafael Lima', specialty: 'Cardiologia', emoji: '👨‍⚕️' },
];

export const VET_TIMES = ['08:30', '09:30', '10:30', '11:30', '14:00', '15:00', '16:00', '17:00'];

export const CONSULTATION_REASONS = [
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

export function formatCurrency(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

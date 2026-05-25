/* ========== STATIC DATA & CONSTANTS ========== */

const UNS = (id) => `https://images.unsplash.com/photo-${id}?w=400&h=280&fit=crop&auto=format&q=80`;

export const PRODUCTS = [
  { id: 'sh1', name: 'Shampoo Neutro 500ml',     category: 'shampoo',    price: 29.90, emoji: '🧴', desc: 'Shampoo suave para todos os tipos de pelo.',           image: UNS('1583337130417-3346a1be7dee') },
  { id: 'sh2', name: 'Shampoo Antipulgas 300ml',  category: 'shampoo',    price: 39.90, emoji: '🧴', desc: 'Elimina pulgas e carrapatos com eficácia.',             image: UNS('1586671267731-da2cf3ceeb80') },
  { id: 'sh3', name: 'Shampoo Pelos Claros 400ml',category: 'shampoo',    price: 34.90, emoji: '🧴', desc: 'Realça o brilho de pelos claros e brancos.',            image: UNS('1587300003388-59208cc962cb') },
  { id: 'co1', name: 'Coleira Nylon P',           category: 'coleira',    price: 24.90, emoji: '📿', desc: 'Coleira resistente de nylon para pets pequenos.',       image: UNS('1537151608828-ea2b11777ee8') },
  { id: 'co2', name: 'Coleira Couro M',           category: 'coleira',    price: 49.90, emoji: '📿', desc: 'Coleira de couro legítimo, confortável e elegante.',    image: UNS('1560807707-8cc77767d783')   },
  { id: 'co3', name: 'Coleira Anti-Pulgas',       category: 'coleira',    price: 59.90, emoji: '📿', desc: 'Proteção contínua contra pulgas por até 8 meses.',     image: UNS('1552053831-71594a27632d')   },
  { id: 'br1', name: 'Bola de Borracha',          category: 'brinquedos', price: 19.90, emoji: '🎾', desc: 'Bola atóxica super resistente a mordidas.',             image: UNS('1576201836106-db1758fd1c97') },
  { id: 'br2', name: 'Mordedor de Corda',         category: 'brinquedos', price: 14.90, emoji: '🪢', desc: 'Ideal para saúde dental e brincadeiras.',               image: UNS('1548199973-03cce0bbc87b')   },
  { id: 'br3', name: 'Ratinho de Pelúcia',        category: 'brinquedos', price: 12.90, emoji: '🐭', desc: 'Brinquedo de pelúcia ideal para gatos.',                image: UNS('1514888286974-6c03e2ca1dba') },
  { id: 'gu1', name: 'Guia Retrátil 5m',          category: 'guias',      price: 69.90, emoji: '🦮', desc: 'Guia retrátil com trava e 5 metros de extensão.',       image: UNS('1601758124510-52d02ddb7cbd') },
  { id: 'gu2', name: 'Guia de Nylon Simples',     category: 'guias',      price: 22.90, emoji: '🦮', desc: 'Guia prática e leve para passeios diários.',            image: UNS('1477884213360-7e9d7dcc1e48') },
  { id: 'gu3', name: 'Guia de Couro Premium',     category: 'guias',      price: 89.90, emoji: '🦮', desc: 'Guia de couro premium com costura reforçada.',          image: UNS('1450778869180-41d0601e046e') },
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

// Движок ОГЭ по биологии 2027: проверка ответов, оценка, сборка вариантов,
// схемы по биологии (SVG), расчёт рациона и план подготовки.
import { FOOD_TABLE, META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS, WEEKLY_PLAN } from './ogebio-dannye.js';

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const sklonenie = (n, one, two, five) => {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
};

export const ballySlovo = (n) => `${n} ${sklonenie(n, 'балл', 'балла', 'баллов')}`;

export const ocenkaPoBallam = (n, scale = META.scale) => {
  const x = Number(n);
  if (!Number.isInteger(x) || x < 0 || x > scale[3]) throw new Error('Некорректное число баллов');
  return 2 + scale.findIndex((limit) => x <= limit);
};

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/,/g, '.')
  .replace(/[.!]+$/, '')
  .replace(/\s+/g, '');

const BEZ_PORYADKA = new Set(['4', '7', '9', '16', '17', '18', '19', '21']);

// Одна ошибка в задании на 2–3 балла снимает один балл.
function odnaOshibka(task, got, want) {
  if (task.points < 2 || !/^\d+$/.test(want) || got.length !== want.length) return false;
  if (BEZ_PORYADKA.has(task.type)) return [...want].filter((c) => !got.includes(c)).length === 1;
  if (task.type === '5') return false;
  return [...want].filter((c, i) => c !== got[i]).length === 1;
}

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true };
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  let want = normOtvet(task.answer);
  let got = u;
  // В заданиях «выберите верные» порядок цифр не важен.
  if (BEZ_PORYADKA.has(task.type)) {
    want = [...want].sort().join('');
    got = [...new Set(got)].sort().join('');
  }
  const verno = got === want;
  return { verno, bally: verno ? task.points : odnaOshibka(task, got, want) ? task.points - 1 : 0, pusto: false };
}

export function itogVariantBally(tasks, scores) {
  let sum = 0;
  tasks.forEach((_, i) => {
    sum += Math.max(0, Number(scores[i]) || 0);
  });
  return sum;
}

export const summaBallov = (list) => list.reduce((sum, t) => sum + (t ? t.points : 0), 0);

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === String(type));

export function gotovyyVariant(idx) {
  const i = Math.max(0, Math.min(VARIANTS.length - 1, Number(idx) || 0));
  return VARIANTS[i].map((id) => BY_ID.get(id)).filter(Boolean);
}

function lcg(seed) {
  let s = (Number(seed) >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function sobratVariant(seed) {
  const rnd = seed === undefined ? Math.random : lcg(seed);
  return TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    const pick = Math.floor(rnd() * pool.length);
    return pool[pick];
  });
}

// ---------- SVG-схемы по биологии (точные, читаемые и в цвете, и в ч/б на листах А4) ----------
function hl(num, target) {
  return Number(target) === Number(num);
}

export function svgZadaniya(task) {
  if (!task?.svgType) return '';
  return svgBiologii(task.svgType, task.data?.highlight ?? 0);
}

export function svgBiologii(kind, highlight = 0) {
  const W = 240;
  const H = 140;
  const badge = (x, y, n) => {
    const active = hl(n, highlight);
    const fill = active ? '#ffe27a' : '#fff';
    const sw = active ? 2.2 : 1.3;
    return `<circle cx="${x}" cy="${y}" r="8.5" fill="${fill}" stroke="#222" stroke-width="${sw}"/><text x="${x}" y="${y + 3.2}" font-size="11" text-anchor="middle" fill="#222">${n}</text>`;
  };

  if (kind === 'cell') {
    return `<svg class="ogbiv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема растительной клетки с номерами">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
      <rect x="34" y="16" width="172" height="108" rx="16" fill="#eef6e8" stroke="#222" stroke-width="${hl(1, highlight) ? 3.2 : 2}"/>
      <rect x="42" y="24" width="156" height="92" rx="12" fill="#f7fbf2" stroke="#4a6b3b" stroke-width="1.2"/>
      <rect x="108" y="42" width="76" height="58" rx="18" fill="#dfeffa" stroke="#222" stroke-width="${hl(3, highlight) ? 2.6 : 1.3}"/>
      <circle cx="74" cy="70" r="19" fill="#f4e0e0" stroke="#222" stroke-width="${hl(4, highlight) ? 2.6 : 1.3}"/>
      <circle cx="74" cy="70" r="6" fill="#c99" stroke="#222" stroke-width="0.9"/>
      <rect x="64" y="34" width="28" height="11" rx="5.5" fill="#9fd08a" stroke="#222" stroke-width="${hl(2, highlight) ? 2.4 : 1.1}"/>
      <rect x="78" y="96" width="28" height="11" rx="5.5" fill="#9fd08a" stroke="#222" stroke-width="${hl(2, highlight) ? 2.4 : 1.1}"/>
      <line x1="18" y1="24" x2="34" y2="24" stroke="#222" stroke-width="1"/>
      <line x1="112" y1="30" x2="92" y2="39" stroke="#222" stroke-width="1"/>
      <line x1="214" y1="70" x2="184" y2="70" stroke="#222" stroke-width="1"/>
      <line x1="18" y1="70" x2="55" y2="70" stroke="#222" stroke-width="1"/>
      ${badge(14, 24, 1)}
      ${badge(118, 28, 2)}
      ${badge(220, 70, 3)}
      ${badge(14, 70, 4)}
      <text x="120" y="135" font-size="10" text-anchor="middle" fill="#444">Растительная клетка</text>
    </svg>`;
  }

  if (kind === 'flower') {
    return `<svg class="ogbiv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема цветка с номерами">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
      <line x1="120" y1="122" x2="120" y2="96" stroke="#222" stroke-width="2.2"/>
      <polygon points="120,96 76,82 96,102" fill="#cfe6c3" stroke="#222" stroke-width="${hl(4, highlight) ? 2.2 : 1.1}"/>
      <polygon points="120,96 164,82 144,102" fill="#cfe6c3" stroke="#222" stroke-width="${hl(4, highlight) ? 2.2 : 1.1}"/>
      <polygon points="120,92 66,56 76,28 106,42" fill="#ffe6f0" stroke="#222" stroke-width="${hl(1, highlight) ? 2.4 : 1.2}"/>
      <polygon points="120,92 174,56 164,28 134,42" fill="#ffe6f0" stroke="#222" stroke-width="${hl(1, highlight) ? 2.4 : 1.2}"/>
      <line x1="100" y1="86" x2="90" y2="40" stroke="#222" stroke-width="1.3"/>
      <circle cx="90" cy="36" r="5" fill="#ffd200" stroke="#222" stroke-width="${hl(2, highlight) ? 2.2 : 1.1}"/>
      <line x1="140" y1="86" x2="150" y2="40" stroke="#222" stroke-width="1.3"/>
      <circle cx="150" cy="36" r="5" fill="#ffd200" stroke="#222" stroke-width="${hl(2, highlight) ? 2.2 : 1.1}"/>
      <polygon points="112,92 128,92 124,62 120,28 116,62" fill="#d8ecd0" stroke="#222" stroke-width="${hl(3, highlight) ? 2.4 : 1.3}"/>
      <circle cx="120" cy="80" r="8" fill="#bfe0b0" stroke="#222" stroke-width="1"/>
      <line x1="42" y1="42" x2="70" y2="42" stroke="#222" stroke-width="1"/>
      <line x1="196" y1="36" x2="156" y2="36" stroke="#222" stroke-width="1"/>
      <line x1="120" y1="22" x2="120" y2="16" stroke="#222" stroke-width="1"/>
      <line x1="196" y1="92" x2="162" y2="92" stroke="#222" stroke-width="1"/>
      ${badge(34, 42, 1)}
      ${badge(204, 36, 2)}
      ${badge(120, 12, 3)}
      ${badge(204, 92, 4)}
      <text x="120" y="135" font-size="10" text-anchor="middle" fill="#444">Строение цветка</text>
    </svg>`;
  }

  if (kind === 'leaf') {
    return `<svg class="ogbiv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Поперечный срез листа с номерами">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
      <rect x="34" y="20" width="172" height="14" fill="#f3f3e6" stroke="#222" stroke-width="${hl(1, highlight) ? 2.4 : 1.2}"/>
      <rect x="34" y="34" width="172" height="32" fill="#d4e9c4" stroke="#222" stroke-width="${hl(2, highlight) ? 2.4 : 1.2}"/>
      <line x1="56" y1="34" x2="56" y2="66" stroke="#4a6b3b" stroke-width="1"/>
      <line x1="78" y1="34" x2="78" y2="66" stroke="#4a6b3b" stroke-width="1"/>
      <line x1="100" y1="34" x2="100" y2="66" stroke="#4a6b3b" stroke-width="1"/>
      <line x1="122" y1="34" x2="122" y2="66" stroke="#4a6b3b" stroke-width="1"/>
      <line x1="144" y1="34" x2="144" y2="66" stroke="#4a6b3b" stroke-width="1"/>
      <line x1="166" y1="34" x2="166" y2="66" stroke="#4a6b3b" stroke-width="1"/>
      <line x1="188" y1="34" x2="188" y2="66" stroke="#4a6b3b" stroke-width="1"/>
      <rect x="34" y="66" width="172" height="34" fill="#eef6e8" stroke="#222" stroke-width="${hl(3, highlight) ? 2.4 : 1.2}"/>
      <circle cx="58" cy="80" r="7" fill="#c5dfa9" stroke="#222" stroke-width="0.9"/>
      <circle cx="88" cy="86" r="8" fill="#c5dfa9" stroke="#222" stroke-width="0.9"/>
      <circle cx="122" cy="79" r="7" fill="#c5dfa9" stroke="#222" stroke-width="0.9"/>
      <circle cx="152" cy="85" r="7.5" fill="#c5dfa9" stroke="#222" stroke-width="0.9"/>
      <circle cx="184" cy="80" r="7" fill="#c5dfa9" stroke="#222" stroke-width="0.9"/>
      <rect x="34" y="100" width="76" height="14" fill="#f3f3e6" stroke="#222" stroke-width="1.2"/>
      <rect x="130" y="100" width="76" height="14" fill="#f3f3e6" stroke="#222" stroke-width="1.2"/>
      <circle cx="114" cy="107" r="5" fill="#9fd08a" stroke="#222" stroke-width="${hl(4, highlight) ? 2.2 : 1.1}"/>
      <circle cx="126" cy="107" r="5" fill="#9fd08a" stroke="#222" stroke-width="${hl(4, highlight) ? 2.2 : 1.1}"/>
      <line x1="18" y1="27" x2="34" y2="27" stroke="#222" stroke-width="1"/>
      <line x1="214" y1="50" x2="206" y2="50" stroke="#222" stroke-width="1"/>
      <line x1="214" y1="83" x2="206" y2="83" stroke="#222" stroke-width="1"/>
      <line x1="120" y1="122" x2="120" y2="112" stroke="#222" stroke-width="1"/>
      ${badge(14, 27, 1)}
      ${badge(220, 50, 2)}
      ${badge(220, 83, 3)}
      ${badge(120, 121, 4)}
      <text x="104" y="135" font-size="10" text-anchor="middle" fill="#444">Срез листа</text>
    </svg>`;
  }

  if (kind === 'heart') {
    return `<svg class="ogbiv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема четырёхкамерного сердца">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
      <rect x="66" y="28" width="52" height="36" rx="8" fill="#dceafa" stroke="#222" stroke-width="1.6"/>
      <rect x="122" y="28" width="52" height="36" rx="8" fill="#fbe0e0" stroke="#222" stroke-width="1.6"/>
      <rect x="66" y="68" width="52" height="48" rx="10" fill="#cfe2f7" stroke="#222" stroke-width="1.8"/>
      <rect x="122" y="68" width="52" height="48" rx="10" fill="#f7c8c8" stroke="#222" stroke-width="2.4"/>
      <text x="92" y="49" font-size="10" text-anchor="middle" fill="#222">ПП</text>
      <text x="148" y="49" font-size="10" text-anchor="middle" fill="#222">ЛП</text>
      <text x="92" y="95" font-size="10" text-anchor="middle" fill="#222">ПЖ</text>
      <text x="148" y="95" font-size="10" text-anchor="middle" fill="#222">ЛЖ</text>
      <text x="120" y="19" font-size="9.5" text-anchor="middle" fill="#444">Схема камер сердца</text>
      <text x="36" y="90" font-size="9" text-anchor="middle" fill="#444">Венозная</text>
      <text x="206" y="90" font-size="9" text-anchor="middle" fill="#444">Артер.</text>
      <text x="120" y="133" font-size="9.5" text-anchor="middle" fill="#444">ПП/ПЖ – правые, ЛП/ЛЖ – левые</text>
    </svg>`;
  }

  if (kind === 'skeleton') {
    return `<svg class="ogbiv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема отделов скелета человека">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
      <circle cx="120" cy="24" r="12" fill="#f4f1e6" stroke="#222" stroke-width="1.5"/>
      <line x1="120" y1="36" x2="120" y2="82" stroke="#222" stroke-width="3"/>
      <rect x="104" y="44" width="32" height="24" rx="6" fill="#f4f1e6" stroke="#222" stroke-width="1.4"/>
      <line x1="92" y1="42" x2="148" y2="42" stroke="#222" stroke-width="2.2"/>
      <line x1="92" y1="42" x2="78" y2="76" stroke="#222" stroke-width="2"/>
      <line x1="148" y1="42" x2="162" y2="76" stroke="#222" stroke-width="2"/>
      <polygon points="104,80 136,80 130,90 110,90" fill="#f4f1e6" stroke="#222" stroke-width="1.4"/>
      <line x1="110" y1="90" x2="104" y2="124" stroke="#222" stroke-width="2.2"/>
      <line x1="130" y1="90" x2="136" y2="124" stroke="#222" stroke-width="2.2"/>
      <text x="172" y="27" font-size="9.5" fill="#444">Череп</text>
      <text x="172" y="58" font-size="9.5" fill="#444">Грудная клетка</text>
      <text x="172" y="88" font-size="9.5" fill="#444">Таз</text>
      <text x="150" y="114" font-size="9.5" fill="#444">Ноги</text>
      <text x="120" y="136" font-size="9.5" text-anchor="middle" fill="#444">Отделы скелета</text>
    </svg>`;
  }

  // foodchain
  return `<svg class="ogbiv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема пищевой цепи">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
    <rect x="8" y="48" width="48" height="34" rx="6" fill="#d4e9c4" stroke="#222" stroke-width="1.3"/>
    <text x="32" y="68" font-size="9.5" text-anchor="middle" fill="#222">Трава</text>
    <line x1="56" y1="65" x2="68" y2="65" stroke="#222" stroke-width="1.4"/>
    <polygon points="68,62 73,65 68,68" fill="#222"/>
    <rect x="74" y="48" width="44" height="34" rx="6" fill="#fff3c9" stroke="#222" stroke-width="1.3"/>
    <text x="96" y="68" font-size="9.5" text-anchor="middle" fill="#222">Мышь</text>
    <line x1="118" y1="65" x2="130" y2="65" stroke="#222" stroke-width="1.4"/>
    <polygon points="130,62 135,65 130,68" fill="#222"/>
    <rect x="136" y="48" width="44" height="34" rx="6" fill="#ffe0c8" stroke="#222" stroke-width="1.3"/>
    <text x="158" y="68" font-size="9.5" text-anchor="middle" fill="#222">Змея</text>
    <line x1="180" y1="65" x2="192" y2="65" stroke="#222" stroke-width="1.4"/>
    <polygon points="192,62 197,65 192,68" fill="#222"/>
    <rect x="198" y="48" width="34" height="34" rx="6" fill="#fbe0e0" stroke="#222" stroke-width="1.3"/>
    <text x="215" y="68" font-size="9.5" text-anchor="middle" fill="#222">Сова</text>
    <text x="32" y="96" font-size="8.6" text-anchor="middle" fill="#444">Прод.</text>
    <text x="96" y="96" font-size="8.6" text-anchor="middle" fill="#444">Конс. I</text>
    <text x="158" y="96" font-size="8.6" text-anchor="middle" fill="#444">Конс. II</text>
    <text x="215" y="96" font-size="8.6" text-anchor="middle" fill="#444">Конс. III</text>
    <text x="120" y="122" font-size="9.5" text-anchor="middle" fill="#444">На каждый уровень переходит ≈ 10% энергии</text>
  </svg>`;
}

// ---------- Расчёт рациона (помощник к заданию 26) ----------
export function schitatRacion(indices) {
  let protein = 0;
  let fat = 0;
  let carb = 0;
  let kcal = 0;
  const items = [];
  for (const idx of indices) {
    const row = FOOD_TABLE[idx];
    if (!row) continue;
    protein += row.protein;
    fat += row.fat;
    carb += row.carb;
    kcal += row.kcal;
    items.push(row.name);
  }
  return { items, protein, fat, carb, kcal };
}

// ---------- Помощник 3: Мой план ----------
export function planPodgotovki(targetKey, knownTypes = []) {
  const known = new Set((knownTypes || []).map(String));
  const targets = {
    '3': { label: 'отметка «3»', need: 13 },
    '4': { label: 'отметка «4»', need: 26 },
    'prof': { label: 'профильный класс (рекомендация)', need: 33 },
    '5': { label: 'отметка «5»', need: 38 },
  };
  const goal = targets[String(targetKey)] || targets['4'];
  let currentPoints = 0;
  const todo = [];
  for (const [num, topic, ptsStr, ansType, level] of STRUCTURE) {
    const pts = Number(ptsStr);
    if (known.has(num)) {
      currentPoints += pts;
    } else {
      todo.push({ num, topic, pts, ansType, level });
    }
  }
  const rankLevel = (l) => (l === 'Б' ? 0 : l === 'П' ? 1 : 2);
  todo.sort((a, b) => rankLevel(a.level) - rankLevel(b.level) || b.pts - a.pts || Number(a.num) - Number(b.num));
  const gap = Math.max(0, goal.need - currentPoints);
  const priority = [];
  let gain = 0;
  for (const item of todo) {
    if (gain >= gap && priority.length >= 3) break;
    priority.push(item);
    gain += item.pts;
  }
  return {
    goalLabel: goal.label,
    need: goal.need,
    currentPoints,
    gap,
    gain,
    priority,
    weeks: WEEKLY_PLAN,
  };
}

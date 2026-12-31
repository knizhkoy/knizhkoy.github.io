// Движок ОГЭ по химии 2027: проверка ответов, шкала отметок, сборка вариантов, SVG-схемы атомов и план подготовки.
import { ATOMIC_MASSES, META, QUAL_REACTIONS, STRUCTURE, TASKS_PART1A, TYPE_ORDER, WEEKLY_PLAN } from './ogehim-dannye.js';
import { TASKS_PART1B, TASKS_PART2, VARIANTS } from './ogehim-zadaniya.js';

export { ATOMIC_MASSES, META, QUAL_REACTIONS, STRUCTURE, TYPE_ORDER, VARIANTS, WEEKLY_PLAN };

export const TASKS = [...TASKS_PART1A, ...TASKS_PART1B, ...TASKS_PART2];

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
  .replace(/\s*(%|г\/моль|моль|г|л|мл)\.?$/i, '')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task) return { verno: false, bally: 0, pusto: true, manual: false };
  if (task.part === 2 || task.kind === 'open') {
    return { verno: false, bally: 0, pusto: false, manual: true };
  }
  let u = normOtvet(raw);
  // в ответах из цифр запятые и точки между цифрами – только разделители
  if (['choice', 'multi', 'match'].includes(task.kind)) u = u.replace(/[.,;]/g, '');
  if (!u) return { verno: false, bally: 0, pusto: true, manual: false };
  const want = normOtvet(task.answer);
  const maxPts = Number(task.maxPoints) || 1;

  if (task.kind === 'num') {
    let verno = u === want;
    if (!verno && /^-?\d+(\.\d+)?$/.test(want) && /^-?\d+(\.\d+)?$/.test(u)) {
      if (Math.abs(Number(u) - Number(want)) < 0.05) verno = true;
    }
    return { verno, bally: verno ? maxPts : 0, pusto: false, manual: false };
  }

  if (task.kind === 'choice') {
    const verno = u === want;
    return { verno, bally: verno ? maxPts : 0, pusto: false, manual: false };
  }

  if (task.kind === 'match') {
    if (u === want) return { verno: true, bally: maxPts, pusto: false, manual: false };
    if (maxPts === 2 && u.length === want.length) {
      let diff = 0;
      for (let i = 0; i < want.length; i += 1) {
        if (u[i] !== want[i]) diff += 1;
      }
      if (diff === 1) return { verno: false, bally: 1, pusto: false, manual: false };
    }
    return { verno: false, bally: 0, pusto: false, manual: false };
  }

  if (task.kind === 'multi') {
    const su = [...new Set(u)].sort().join('');
    const sw = [...want].sort().join('');
    const verno = u.length === want.length && su === sw;
    return { verno, bally: verno ? maxPts : 0, pusto: false, manual: false };
  }

  const verno = u === want;
  return { verno, bally: verno ? maxPts : 0, pusto: false, manual: false };
}

export const summaBallov = (list) => list.reduce((acc, t) => acc + (Number(t?.maxPoints) || 0), 0);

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

const NERAZR = /(\d) (?=\d{3}(?!\d)|(?:г|кг|л|мл|моль|баллов|балла|балл|мин|минут|часов|часа)(?![а-яё])|%)/g;

export function formatHimHtml(text) {
  return esc(text)
    .replace(/_([а-яёА-ЯЁa-zA-Z0-9]+)/g, '<sub>$1</sub>')
    .replace(NERAZR, '$1\u00a0');
}

export const strokiUsloviya = (t) => String(t).split('\n').map((s) => s.trim()).filter(Boolean);
const isPunkt = (s) => /^(?:[А-В]|[1-5])\) /.test(s);
export const uslovieHtml = (t) => strokiUsloviya(t)
  .map((s) => `<span class="oghim-str${isPunkt(s) ? ' oghim-punkt' : ''}">${formatHimHtml(s)}</span>`)
  .join('');

export function strokiLista(t) {
  const out = [];
  let gr = [];
  const sbros = () => {
    if (gr.length) {
      if (gr.join('   ').length <= 72) out.push(gr.join('   '));
      else out.push(...gr);
      gr = [];
    }
  };
  for (const s of strokiUsloviya(t)) {
    if (isPunkt(s) && s.length <= 28 && !s.startsWith('Варианты')) {
      gr.push(s);
    } else {
      sbros();
      out.push(s);
    }
  }
  sbros();
  return out;
}

// Схема распределения электронов по слоям (только rect, circle, line, text; без aria-label и подсказок ответа)
export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  if (task.svgType === 'bohr') {
    const shells = task.data.shells;
    const W = 280;
    const H = 128;
    const cx = 64;
    const cy = 64;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    body += `<circle cx="${cx}" cy="${cy}" r="14" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>`;
    body += `<text x="${cx}" y="${cy + 4}" font-size="11" font-weight="700" text-anchor="middle" fill="#222">ядро</text>`;
    const n = shells.length;
    for (let i = 0; i < n; i += 1) {
      const r = 24 + i * 11;
      body += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#444" stroke-width="1.3"/>`;
      const xRight = cx + r;
      const yLine = 26 + i * 24;
      body += `<line x1="${xRight}" y1="${cy}" x2="146" y2="${yLine}" stroke="#999" stroke-width="1"/>`;
      body += `<circle cx="146" cy="${yLine}" r="1.8" fill="#222"/>`;
      body += `<text x="154" y="${yLine + 4}" font-size="12" fill="#222">слой ${i + 1}: ${shells[i]} e⁻</text>`;
    }
    return `<svg class="oghim-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }
  return '';
}

export function podgotovkaPoTemam(weakTypes, targetMode = '4', targetDateStr = '', todayDate = new Date()) {
  const unique = [...new Set(weakTypes.map(String))].filter((tp) => TYPE_ORDER.includes(tp));
  const defaultByMode = {
    '3': ['1', '2', '3', '4', '5', '7', '11', '13', '16', '18'],
    '4': ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19'],
    'profile': ['1', '2', '3', '4', '5', '7', '8', '9', '10', '12', '14', '17', '18', '19', '20', '21', '22'],
    '5': TYPE_ORDER.slice(),
  };
  const key = String(targetMode);
  const items = unique.length ? unique : (defaultByMode[key] ?? defaultByMode['4']);
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  let daysLeft = 56;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const weeks = Math.max(1, Math.min(12, Math.ceil(daysLeft / 7)));
  const perWeek = Math.max(1, Math.ceil(items.length / weeks));
  const calendar = [];
  for (let w = 0; w < weeks; w += 1) {
    const slice = items.slice(w * perWeek, (w + 1) * perWeek);
    if (!slice.length) {
      calendar.push({ week: w + 1, types: [], text: 'Полный пробный вариант на время (180 минут) и разбор ошибок.' });
    } else {
      calendar.push({
        week: w + 1,
        types: slice,
        text: slice.map((tp) => `№ ${tp} (${nameOf(tp)})`).join(', '),
      });
    }
  }

  const targetPoints = key === '3' ? 10 : key === 'profile' ? META.profileMin : key === '5' ? 31 : 21;
  return {
    daysLeft,
    weeks,
    targetPoints,
    topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })),
    calendar,
  };
}

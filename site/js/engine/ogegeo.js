// Движок страницы «ОГЭ по географии 2027»: варианты, проверка ответов, шкала, SVG-рисунки, план подготовки.
import { META, STRUCTURE, TASKS, TIME_ZONES, TYPE_ORDER, VARIANTS } from './ogegeo-dannye.js';
import { svgPlan } from './ogegeo-plan.js';

const TITLE_MAP = Object.fromEntries(STRUCTURE.map(([tp, title]) => [String(tp), title]));
const HYDRATED = TASKS.map((t) => ({ ...t, title: TITLE_MAP[t.type] ?? `Задание ${t.type}` }));
const BY_ID = new Map(HYDRATED.map((t) => [t.id, t]));

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function sklonenie(n, f1, f2, f5) {
  const a = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return f5;
  if (b === 1) return f1;
  if (b >= 2 && b <= 4) return f2;
  return f5;
}

export const ballySlovo = (n) => `${n} ${sklonenie(n, 'балл', 'балла', 'баллов')}`;

export function normOtvet(s) {
  return String(s ?? '')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\u2212/g, '-')
    .replace(/\u2013/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, ' ')
    .replace(/[;!?]+$/g, '')
    .replace(/\.+$/g, '')
    .replace(/\s*°\s*/g, '')
    .replace(/\s*‰\s*/g, '')
    .trim();
}

export function proveritOtvet(task, raw) {
  const u = normOtvet(raw);
  const w = normOtvet(task.answer);
  if (!u) return { verno: false, pustoy: true };
  // Для числовых ответов сравниваем и без лишних пробелов (разряды чисел)
  const uCompact = u.replace(/\s+/g, '');
  const wCompact = w.replace(/\s+/g, '');
  let verno = u === w || uCompact === wCompact;
  // Допускаем число с единицей измерения (например "350 м", "20 г", "-5 c")
  if (!verno && /^-?\d+(\.\d+)?$/.test(wCompact)) {
    const stripped = uCompact.replace(/(ммрт\.?ст|мм|км|кг|м|г|ч|с|c|‰|%|промилле|градус[а-я]*|тыс(\.?чел[а-я]*)?|чел\.?\/км2|чел\.?\/км²|чел[а-я]*|п\.?п|°)$/i, '');
    if (stripped === wCompact) verno = true;
  }
  // «6:30» и «06:30», «северо-восток» и «на северо-востоке»
  if (!verno && /^\d{1,2}:\d\d$/.test(wCompact)) verno = uCompact.replace(/^0(?=\d:)/, '') === wCompact.replace(/^0(?=\d:)/, '');
  if (!verno && /^(север|юг|запад|восток|(северо|юго)-(запад|восток))$/.test(w)) verno = u.replace(/^(на|в|к) /, '').replace(/ направлении$/, '').replace(/ /g, '-').replace(/(ном|е|у)$/, '') === w;
  // другие верные формы ответа: «Лена» и «река Лена»
  const bezDefisa = (s) => s.replace(/-/g, ' ');
  if (!verno && task.ili) verno = [task.answer, ...task.ili].some((x) => bezDefisa(normOtvet(x)) === bezDefisa(u));
  return { verno, pustoy: false };
}

export function ocenkaPoBallam(sum) {
  const s = Math.max(0, Math.min(META.maxPoints, Number(sum) || 0));
  for (const row of META.scale) {
    if (s >= row.min && s <= row.max) return row.mark;
  }
  return 2;
}

export const summaBallov = (tasks) => tasks.reduce((acc, t) => acc + (t ? t.points : 0), 0);

export function itogVariantBally(tasks, scores) {
  let sum = 0;
  for (let i = 0; i < tasks.length; i++) {
    const t = tasks[i];
    const sc = Number(scores[i]) || 0;
    sum += Math.max(0, Math.min(t.points, sc));
  }
  return sum;
}

export function zadaniyaPoTipu(tp) {
  return HYDRATED.filter((t) => t.type === String(tp));
}

export function gotovyyVariant(idx) {
  const ids = VARIANTS[Math.abs(idx) % VARIANTS.length];
  return ids.map((id) => BY_ID.get(id)).filter(Boolean);
}

// Простой детерминированный генератор (Mulberry32)
function makeRng(seed) {
  let a = (Number(seed) || 1) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sobratVariant(seed = 1) {
  const rng = makeRng(seed);
  let plan = -1; // № 9–11 – к одному и тому же плану местности
  const tekst = Math.floor(makeRng(seed + 7919)() * zadaniyaPoTipu('30').length); // № 28–30 – к одному тексту
  return TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    let k = Math.floor(rng() * pool.length);
    if (['9', '10', '11'].includes(tp)) {
      if (plan < 0) plan = k;
      k = plan;
    }
    if (['28', '29', '30'].includes(tp)) k = tekst;
    return pool[k];
  });
}

// № 28–30 – к одному тексту: в варианте он напечатан один раз, в № 28
export const uslovieVVariante = (t) => (['29', '30'].includes(t.type)
  ? `По тексту из задания 28. ${t.prompt.slice(t.prompt.indexOf('» ') + 2)}`
  : t.prompt);

export function podgotovkaPoTemam(weakTypes = [], targetDateStr = '') {
  const today = new Date();
  let daysLeft = 42;
  if (targetDateStr) {
    const d = new Date(`${targetDateStr}T12:00:00`);
    if (!Number.isNaN(d.getTime())) {
      daysLeft = Math.max(1, Math.round((d.getTime() - today.getTime()) / 86400000));
    }
  }
  const uniq = [...new Set(weakTypes.map(String))];
  const baseList = uniq.length ? uniq : ['9', '10', '11', '12', '13', '18', '24', '26'];
  const topics = baseList
    .map((tp) => STRUCTURE.find((r) => r[0] === tp))
    .filter(Boolean)
    .map(([type, title, level, points]) => ({ type, title, level, points }));

  const gainPoints = topics.reduce((a, x) => a + x.points, 0);
  const plan = topics.slice(0, 8).map((x, idx) => ({
    day: idx + 1,
    type: x.type,
    title: x.title,
    points: x.points,
    note: x.type === '12'
      ? 'Разберите 2 участка на плане, выпишите по два разных довода.'
      : 'Решите 5 задач этого номера подряд и проверьте разбор ошибок.',
  }));
  return { daysLeft, topics, gainPoints, plan };
}

export function calcScaleDistance(mInCm, cmVal) {
  const m = Number(String(mInCm).replace(',', '.'));
  const c = Number(String(cmVal).replace(',', '.'));
  if (!Number.isFinite(m) || m <= 0 || !Number.isFinite(c) || c <= 0) {
    return { error: 'Введите положительные числа для масштаба и отрезка.' };
  }
  const meters = m * c;
  return { mInCm: m, cm: c, meters, km: meters / 1000 };
}

export function calcZoneTime(hourMsk, offset) {
  const h = Number(hourMsk);
  const off = Number(offset);
  if (!Number.isFinite(h) || h < 0 || h > 23) {
    return { error: 'Введите час от 0 до 23.' };
  }
  const local = ((h + off) % 24 + 24) % 24;
  return {
    hourMsk: h,
    offset: off,
    localHour: local,
    dayShift: h + off >= 24 ? 'следующие сутки' : h + off < 0 ? 'предыдущие сутки' : 'те же сутки',
  };
}

// ---------- SVG-рисунки для экрана и листов ----------
export function svgZadaniya(t) {
  if (!t || !t.svgType || !t.svgData) return '';
  const d = t.svgData;
  if (t.svgType === 'plan') return svgPlan(d.n);
  if (t.svgType === 'clim') {
    const { temps, precs } = d;
    const months = ['Я', 'Ф', 'М', 'А', 'М', 'И', 'И', 'А', 'С', 'О', 'Н', 'Д'];
    const maxP = Math.max(260, ...precs);
    const minT = Math.min(-40, ...temps);
    const maxT = Math.max(36, ...temps);
    const bars = precs.map((p, i) => {
      const h = (p / maxP) * 76;
      const x = 28 + i * 14.5;
      return `<rect x="${x.toFixed(1)}" y="${(96 - h).toFixed(1)}" width="9" height="${h.toFixed(1)}" fill="#9ec5e8" stroke="#557799" stroke-width="0.6"/>`;
    }).join('');
    const pts = temps.map((tv, i) => {
      const x = 32.5 + i * 14.5;
      const y = 96 - ((tv - minT) / (maxT - minT)) * 76;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const labels = months.map((m, i) => `<text x="${(32.5 + i * 14.5).toFixed(1)}" y="109" font-size="8.5" text-anchor="middle" fill="#333">${m}</text>`).join('');
    return `<svg class="oggev-svg" viewBox="0 0 220 116" role="img" aria-label="Климатограмма"><rect x="0" y="0" width="220" height="116" fill="#fff" stroke="#ddd" stroke-width="1"/><line x1="24" y1="18" x2="24" y2="96" stroke="#444" stroke-width="1"/><line x1="24" y1="96" x2="204" y2="96" stroke="#444" stroke-width="1"/><line x1="204" y1="18" x2="204" y2="96" stroke="#444" stroke-width="1"/>${bars}${[-20, 0, 20].map((v) => { const y = (96 - ((v - minT) / (maxT - minT)) * 76).toFixed(1); return `<line x1="24" y1="${y}" x2="204" y2="${y}" stroke="#ccc" stroke-width="0.6"/><text x="12" y="${(+y + 3).toFixed(1)}" font-size="8.5" text-anchor="middle" fill="#b30062">${v}°</text>`; }).join('')}${[100, 200].map((v) => `<text x="212" y="${(99 - (v / maxP) * 76).toFixed(1)}" font-size="8.5" text-anchor="middle" fill="#336">${v}</text>`).join('')}<polyline points="${pts}" fill="none" stroke="#b30062" stroke-width="2"/><text x="12" y="96" font-size="8.5" text-anchor="middle" fill="#b30062">${minT}°</text><text x="212" y="96" font-size="8.5" text-anchor="middle" fill="#336">0</text>${labels}</svg>`;
  }
  return '';
}

export { TIME_ZONES };

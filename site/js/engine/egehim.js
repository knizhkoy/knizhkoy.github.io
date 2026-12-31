// Движок ЕГЭ по химии 2027: проверка ответов, шкала перевода, сборка вариантов, SVG-схемы и план подготовки.
import {
  ATOMIC_MASSES, META, NO_ORDER_TYPES, QUAL_REACTIONS,
  SCALE_56, STRUCTURE, TASKS_A, TYPE_ORDER, WEEKLY_PLAN,
} from './egehim-dannye.js';
import { TASKS_B, VARIANTS } from './egehim-dannye2.js';

export { ATOMIC_MASSES, META, QUAL_REACTIONS, SCALE_56, STRUCTURE, TYPE_ORDER, VARIANTS, WEEKLY_PLAN };
export const TASKS = [...TASKS_A, ...TASKS_B];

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

export const testovyyBall = (prim) => {
  const x = Number(prim);
  if (!Number.isInteger(x) || x < 0 || x >= SCALE_56.length) {
    throw new Error('Некорректный первичный балл');
  }
  return SCALE_56[x];
};

export const ocenkaPoBallam = (prim) => {
  const tb = testovyyBall(prim);
  if (tb < 36) return 2;
  if (tb <= 55) return 3;
  if (tb <= 72) return 4;
  return 5;
};

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/,/g, '.')
  .replace(/[.!]+$/, '')
  .replace(/\s*(%|кдж|моль\/л|моль|мл|л|кг|г)\.?$/i, '')
  .replace(/\s+/g, '');

const NO_ORDER_SET = new Set(NO_ORDER_TYPES);

export function proveritOtvet(task, raw) {
  if (!task) return { verno: false, bally: 0, pusto: true, manual: false };
  if (task.part === 2 || task.kind === 'open') {
    return { verno: false, bally: 0, pusto: false, manual: true };
  }
  const u = normOtvet(raw);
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

  const orderFree = task.kind === 'multi' || task.kind === 'multi2' || NO_ORDER_SET.has(String(task.type));
  if (orderFree) {
    const su = [...u].sort().join('');
    const sw = [...want].sort().join('');
    if (su === sw) return { verno: true, bally: maxPts, pusto: false, manual: false };
    if (maxPts === 2 && new Set(u).size === u.length) {
      if (u.length === want.length) {
        const common = [...u].filter((ch) => want.includes(ch)).length;
        if (common === want.length - 1) return { verno: false, bally: 1, pusto: false, manual: false };
      } else if (u.length === want.length - 1 && [...u].every((ch) => want.includes(ch))) {
        return { verno: false, bally: 1, pusto: false, manual: false };
      }
    }
    return { verno: false, bally: 0, pusto: false, manual: false };
  }

  // match or seq (order matters)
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

const NERAZR = /(\d) (?=\d{3}(?!\d)|(?:г|кг|мл|л|моль|кДж|баллов|балла|балл)(?![а-яё])|°|%)/g;
export function formatHimHtml(text) {
  return esc(text)
    .replace(/_([а-яёА-ЯЁa-zA-Z0-9-]+)/g, '<sub>$1</sub>')
    .replace(NERAZR, '$1\u00a0');
}

export const strokiUsloviya = (t) => String(t).split(/\s+(?=(?:[А-Г]|[1-9])\) )|\s+(?=(?:Вещества|Реагенты|Продукты|Типы реакции|Классы|Изменение|Роль|Варианты|Смещение|Мономер|Применение|Сырьё|Способ|Тип|Свойство|Аппарат|Выберите|Установите|Расположите|Найдите|Вычислите|Запишите|Напишите)[ :])/);
const punkt = (s) => /^(?:[А-Г]|[1-9])\) /.test(s);
export const uslovieHtml = (t) => strokiUsloviya(t).map((s) => `<span class="eghim-str${punkt(s) ? ' eghim-punkt' : ''}">${formatHimHtml(s)}</span>`).join(' ');

export function strokiLista(t) {
  const out = [];
  let gr = [];
  const sbros = () => {
    if (gr.length) {
      if (gr.join('  ').length <= 76) out.push(gr.join('  '));
      else out.push(...gr);
      gr = [];
    }
  };
  const clean = String(t)
    .replace(/≥/g, ' не менее ')
    .replace(/≤/g, ' не более ')
    .replace(/↓/g, ' (осадок)')
    .replace(/↑/g, ' (газ)');
  for (const s of strokiUsloviya(clean)) {
    if (punkt(s)) {
      if (gr.length && /^[А-Г]/.test(gr[0]) !== /^[А-Г]/.test(s)) sbros();
      gr.push(s);
    } else {
      sbros();
      out.push(s);
    }
  }
  sbros();
  return out;
}

// Свои SVG только из rect, line, polyline, polygon, circle, path, text – без aria-label и без подсказок ответа.
export function svgZadaniya(task) {
  if (!task?.svgType) return '';
  const d = task.data || {};
  if (task.svgType === 'org_ring') {
    const W = 240;
    const H = 128;
    const cx = 120;
    const cy = 64;
    const r = 36;
    const pts = [];
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    const body = [
      `<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`,
      `<polygon points="${pts.join(' ')}" fill="none" stroke="#222222" stroke-width="2.2"/>`,
      `<circle cx="${cx}" cy="${cy}" r="18" fill="none" stroke="#b30062" stroke-width="1.8"/>`,
      `<text x="12" y="22" font-size="16" fill="#444444">Схема цикла</text>`,
    ].join('');
    return `<svg class="eghim-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  if (task.svgType === 'org_chain') {
    const W = 340;
    const H = 76;
    const boxes = ['X1', 'X2', 'X3', 'X4', 'X5'];
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`;
    boxes.forEach((lbl, i) => {
      const bx = 14 + i * 64;
      body += `<rect x="${bx}" y="22" width="48" height="32" fill="#fffdf3" stroke="#222222" stroke-width="1.6"/>`;
      body += `<text x="${bx + 24}" y="43" font-size="16" text-anchor="middle" fill="#222222">${lbl}</text>`;
      if (i < boxes.length - 1) {
        body += `<line x1="${bx + 48}" y1="37" x2="${bx + 64}" y2="37" stroke="#b30062" stroke-width="1.8"/>`;
        body += `<polyline points="${bx + 58},33 ${bx + 64},37 ${bx + 58},41" fill="none" stroke="#b30062" stroke-width="1.6"/>`;
      }
    });
    return `<svg class="eghim-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  if (task.svgType === 'graph_rate') {
    const W = 300;
    const H = 148;
    const body = [
      `<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`,
      `<line x1="42" y1="16" x2="42" y2="118" stroke="#222222" stroke-width="1.8"/>`,
      `<line x1="42" y1="118" x2="278" y2="118" stroke="#222222" stroke-width="1.8"/>`,
      `<path d="M42 108 Q 120 96 266 28" fill="none" stroke="#b30062" stroke-width="2.2"/>`,
      `<text x="16" y="24" font-size="16" fill="#222222">v</text>`,
      `<text x="272" y="136" font-size="16" text-anchor="end" fill="#222222">t, с</text>`,
      `<text x="160" y="136" font-size="15" text-anchor="middle" fill="#555555">Зависимость скорости</text>`,
    ].join('');
    return `<svg class="eghim-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  if (task.svgType === 'graph_eq') {
    const W = 300;
    const H = 148;
    const body = [
      `<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`,
      `<line x1="42" y1="16" x2="42" y2="118" stroke="#222222" stroke-width="1.8"/>`,
      `<line x1="42" y1="118" x2="278" y2="118" stroke="#222222" stroke-width="1.8"/>`,
      `<path d="M42 30 Q 110 64 176 68 L 268 68" fill="none" stroke="#222222" stroke-width="2"/>`,
      `<path d="M42 112 Q 110 74 176 68 L 268 68" fill="none" stroke="#b30062" stroke-width="2"/>`,
      `<line x1="176" y1="22" x2="176" y2="118" stroke="#999999" stroke-width="1.2"/>`,
      `<text x="18" y="24" font-size="16" fill="#222222">v</text>`,
      `<text x="272" y="136" font-size="16" text-anchor="end" fill="#222222">t, с</text>`,
      `<text x="176" y="136" font-size="15" text-anchor="middle" fill="#555555">t_равн</text>`,
    ].join('');
    return `<svg class="eghim-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  return '';
}

export function podgotovkaPoTemam(weakTypes, targetTestScore = 70, examDateStr = '2027-06-04', nowDate = new Date()) {
  const goal = Math.max(36, Math.min(100, Number(targetTestScore) || 70));
  const targetPrimary = SCALE_56.findIndex((s) => s >= goal);
  const needPrim = targetPrimary >= 0 ? targetPrimary : 56;
  const exam = new Date(examDateStr);
  const diffDays = Number.isNaN(exam.getTime()) ? 56 : Math.max(7, Math.ceil((exam - nowDate) / 86400000));
  const weeks = Math.max(1, Math.min(20, Math.round(diffDays / 7)));
  const weakSet = new Set((weakTypes || []).map(String));
  const priority = STRUCTURE
    .filter((r) => weakSet.size === 0 ? true : weakSet.has(r[0]))
    .sort((a, b) => Number(b[2]) - Number(a[2]))
    .slice(0, 8)
    .map((r) => ({ num: r[0], topic: r[1], pts: r[2] }));
  const calendar = WEEKLY_PLAN.map(([w, txt], i) => ({
    week: w,
    text: txt,
    active: i < weeks,
  }));
  return { targetTestScore: goal, targetPrimary: needPrim, weeks, priority, calendar };
}

// Движок тренажёра «ВПР по литературе 5, 6, 7, 8 класс 2027».
// Не обращается к DOM, сети, localStorage или cookies.

import { BANK_56 } from './vprlit-bank-56.js';
import { BANK_78 } from './vprlit-bank-78.js';
import { CLASSES, CLASS_INFO, GRADE_SCALE, META, TYPE_ORDER, WEEKLY_PLAN } from './vprlit-dannye.js';

export const TASKS = [...BANK_56, ...BANK_78];

export function zadaniyaPoTipu(klass, type) {
  const k = Number(klass);
  const tp = String(type);
  return TASKS.filter((t) => t.klass === k && t.type === tp);
}

// Простая детерминированная перемешивающая функция по номеру партии
function rng(seed) {
  let s = (Number(seed) || 1) >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 8 готовых вариантов для каждого класса (5–8).
// Задания 2, 3 и 4 идут по одному фрагменту эпического произведения; фрагменты и стихи не повторяются.
export const VARIANTS = Object.fromEntries(
  CLASSES.map((klass) => {
    const p1 = zadaniyaPoTipu(klass, '1');
    const p2 = zadaniyaPoTipu(klass, '2');
    const p3 = zadaniyaPoTipu(klass, '3');
    const p4 = zadaniyaPoTipu(klass, '4');
    const arr = Array.from({ length: 8 }, (_, i) => [
      p1[i % p1.length].id,
      p2.find((t) => t.frag === p3[i % p3.length].frag).id,
      p3[i % p3.length].id,
      p4[i % p4.length].id,
    ]);
    return [klass, arr];
  })
);

export function gotovyyVariant(klass, index = 0) {
  const k = CLASSES.includes(Number(klass)) ? Number(klass) : 5;
  const list = VARIANTS[k];
  const ids = list[((Number(index) % list.length) + list.length) % list.length];
  return ids.map((id) => TASKS.find((t) => t.id === id)).filter(Boolean);
}

export function sobratVariant(klass, seed = 1) {
  const k = CLASSES.includes(Number(klass)) ? Number(klass) : 5;
  const r = rng(seed);
  const lirika = zadaniyaPoTipu(k, TYPE_ORDER[0]);
  const p3 = zadaniyaPoTipu(k, '3');
  const first = lirika[Math.floor(r() * lirika.length)];
  const i = Math.floor(r() * p3.length);
  const frag = p3[i].frag;
  return [first, ...['2', '3', '4'].map((tp) => zadaniyaPoTipu(k, tp).find((t) => t.frag === frag))];
}

export function summaBallov(tasks) {
  return tasks.reduce((sum, t) => sum + (t ? t.maxPoints : 0), 0);
}

export function ocenkaPoBallam(bally) {
  const n = Number(bally);
  if (!Number.isFinite(n) || n < 0 || n > META.maxPoints) {
    throw new RangeError(`Баллы должны быть от 0 до ${META.maxPoints}`);
  }
  const row = GRADE_SCALE.find((g) => n >= g.min && n <= g.max);
  return row ? row.grade : 2;
}

export function normOtvet(raw) {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'.,;:!?()[\]{}–\u2014−-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function proveritSub(subItem, userVal) {
  const got = normOtvet(userVal);
  if (!got) return false;
  const allowed = [subItem.answer, ...(subItem.accept ?? [])].map(normOtvet);
  return allowed.includes(got);
}

// Для задания 2 принимает массив из 3 ответов либо строку, разделённую запятой/точкой с запятой/переводом строки.
// Возвращает частичные баллы 0..3.
export function proveritOtvet(task, userVal) {
  if (!task) return { verno: false, bally: 0, maxPoints: 0, manual: false, subRes: [] };
  if (task.type !== '2') {
    return {
      verno: false,
      bally: 0,
      maxPoints: task.maxPoints,
      manual: true,
      subRes: [],
    };
  }
  const parts = Array.isArray(userVal)
    ? userVal
    : String(userVal ?? '').split(/[,;\n/]+/).map((s) => s.trim());
  const subRes = (task.sub ?? []).map((item, i) => proveritSub(item, parts[i] ?? ''));
  const bally = subRes.filter(Boolean).length;
  return {
    verno: bally === task.maxPoints,
    bally,
    maxPoints: task.maxPoints,
    manual: false,
    subRes,
  };
}

export function schetSlov(text) {
  const clean = String(text ?? '').trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter((w) => /[a-zа-яё0-9]/i.test(w)).length;
}

export function sklonenie(n, f1, f2, f5) {
  const x = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const y = x % 10;
  if (x > 10 && x < 20) return f5;
  if (y > 1 && y < 5) return f2;
  if (y === 1) return f1;
  return f5;
}

export const ballySlovo = (n) => `${n}\u00a0${sklonenie(n, 'балл', 'балла', 'баллов')}`;
export const slovaSlovo = (n) => `${n}\u00a0${sklonenie(n, 'слово', 'слова', 'слов')}`;

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function podgotovkaPoTemam(weakNums = [], targetGrade = '4', dateStr = '') {
  const g = ['3', '4', '5'].includes(String(targetGrade)) ? Number(targetGrade) : 4;
  const targetRow = GRADE_SCALE.find((r) => r.grade === g) ?? GRADE_SCALE[2];
  const targetPoints = targetRow.min;

  let daysLeft = 56;
  if (dateStr) {
    const parsed = new Date(`${dateStr}T12:00:00`);
    const now = new Date();
    const diff = Math.ceil((parsed - now) / 86400000);
    if (Number.isFinite(diff) && diff > 0) daysLeft = Math.min(365, diff);
  }

  const weakSet = new Set(weakNums.map(String));
  const priority = [];
  if (weakSet.has('2')) priority.push('Задание 2 (3 балла – краткие ответы по тексту, можно уверенно набрать максимум).');
  if (weakSet.has('4')) priority.push('Задание 4 (7 баллов – самый весомый ответ, даёт больше трети всех баллов).');
  if (weakSet.has('1')) priority.push('Задание 1 (5 баллов – анализ лирики и средств выразительности).');
  if (weakSet.has('3')) priority.push('Задание 3 (5 баллов – характер героя, детали и авторская позиция).');

  const weeks = Math.max(1, Math.min(8, Math.round(daysLeft / 7)));
  const calendar = WEEKLY_PLAN.slice(0, weeks).map(([w, text], i) => ({
    week: i + 1,
    label: w,
    text,
  }));

  return { daysLeft, targetPoints, targetGrade: g, priority, calendar };
}

export function formatClassLabel(klass) {
  return CLASS_INFO[klass]?.label ?? `${klass} класс`;
}

// Простая чёрно-белая схема стадий развития сюжета (только rect, line, polyline, circle, text; без aria-label).
export function svgShemaSyuzheta() {
  return `<svg viewBox="0 0 420 140" xmlns="http://www.w3.org/2000/svg" width="420" height="140">
  <rect x="2" y="2" width="416" height="136" fill="#fffdf3" stroke="#222" stroke-width="1.5"/>
  <line x1="28" y1="108" x2="392" y2="108" stroke="#999" stroke-width="1"/>
  <polyline points="36,104 102,94 188,62 246,32 332,90 384,102" fill="none" stroke="#b30062" stroke-width="2.5"/>
  <circle cx="36" cy="104" r="4" fill="#222"/>
  <circle cx="102" cy="94" r="4" fill="#222"/>
  <circle cx="246" cy="32" r="5" fill="#b30062"/>
  <circle cx="332" cy="90" r="4" fill="#222"/>
  <circle cx="384" cy="102" r="4" fill="#222"/>
  <text x="52" y="124" font-size="11" fill="#222" text-anchor="middle">Экспозиция</text>
  <text x="122" y="124" font-size="11" fill="#222" text-anchor="middle">Завязка</text>
  <text x="176" y="48" font-size="10" fill="#444" text-anchor="middle">Развитие действия</text>
  <text x="246" y="20" font-size="12" font-weight="700" fill="#b30062" text-anchor="middle">Кульминация</text>
  <text x="330" y="124" font-size="11" fill="#222" text-anchor="middle">Развязка</text>
  <text x="384" y="88" font-size="10" fill="#444" text-anchor="middle">Финал</text>
</svg>`;
}

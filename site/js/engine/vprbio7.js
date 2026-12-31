// Движок ВПР по биологии 7 класс (по описанию ВПР 2027 года):
// проверка кратких ответов, частичные баллы (задания 3, 4, 5, 10.2, 12, 16),
// перевод в отметки 2027 года (42 балла), сборка вариантов, SVG-схемы и план подготовки.
import { META, TASK_TITLES, TYPE_ORDER } from './vprbio7-dannye.js';
import { PART1_TASKS } from './vprbio7-zadaniya-1.js';
import { PART2_TASKS } from './vprbio7-zadaniya-2.js';
import { svgZadaniya } from './vprbio7-svg.js';

export { svgZadaniya };

export const TASKS = [...PART1_TASKS, ...PART2_TASKS];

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
  .replace(/[.!?;:]+$/g, '')
  .replace(/\s+/g, ' ');

const onlyDigits = (raw) => String(raw ?? '').replace(/[^0-9]/g, '');

function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true, partial: false };
  const norm = normOtvet(raw);
  if (!norm) return { verno: false, bally: 0, pusto: true, partial: false };

  const kind = task.kind || 'short';
  const maxPts = task.points;

  if (kind === 'seq') {
    const u = onlyDigits(norm);
    const w = onlyDigits(task.answer);
    if (!u) return { verno: false, bally: 0, pusto: true, partial: false };
    if (u === w) return { verno: true, bally: maxPts, pusto: false, partial: false };
    if (u.length === w.length) {
      const su = [...u].sort().join('');
      const sw = [...w].sort().join('');
      let diff = 0;
      for (let i = 0; i < w.length; i++) if (u[i] !== w[i]) diff += 1;
      // Перестановка двух элементов = 1 балл
      if (su === sw && diff === 2) {
        return { verno: false, bally: Math.min(1, maxPts), pusto: false, partial: true };
      }
    }
    return { verno: false, bally: 0, pusto: false, partial: false };
  }

  if (kind === 'set') {
    const uDigits = onlyDigits(norm);
    if (!uDigits) return { verno: false, bally: 0, pusto: true, partial: false };
    const uSet = new Set(uDigits);
    const wSet = new Set(onlyDigits(task.answer));
    let missing = 0;
    let extra = 0;
    for (const d of wSet) if (!uSet.has(d)) missing += 1;
    for (const d of uSet) if (!wSet.has(d)) extra += 1;
    if (missing === 0 && extra === 0 && uDigits.length === wSet.size) {
      return { verno: true, bally: maxPts, pusto: false, partial: false };
    }
    // 1 ошибка: пропущена 1 цифра, добавлена 1 лишняя, или 1 цифра заменена на неверную
    if (uDigits.length <= wSet.size + 1 && (missing + extra === 1 || (missing === 1 && extra === 1))) {
      return { verno: false, bally: Math.min(1, maxPts), pusto: false, partial: true };
    }
    return { verno: false, bally: 0, pusto: false, partial: false };
  }

  if (kind === 'terms') {
    const u = onlyDigits(norm);
    const w = onlyDigits(task.answer);
    if (!u) return { verno: false, bally: 0, pusto: true, partial: false };
    if (u === w) return { verno: true, bally: maxPts, pusto: false, partial: false };
    if (editDistance(u, w) === 1) {
      return { verno: false, bally: Math.min(1, maxPts), pusto: false, partial: true };
    }
    return { verno: false, bally: 0, pusto: false, partial: false };
  }

  // kind === 'short'
  const variants = (task.accept && task.accept.length ? task.accept : [task.answer]).map(normOtvet);
  const compact = norm.replace(/\s+/g, '');
  const matched = variants.some((v) => v === norm || v.replace(/\s+/g, '') === compact);
  return { verno: matched, bally: matched ? maxPts : 0, pusto: false, partial: false };
}

export const itogVariantBally = (tasks, scores) =>
  tasks.reduce((sum, _, i) => sum + (Number(scores[i]) || 0), 0);

export const summaBallov = (list) =>
  list.reduce((sum, t) => sum + (t ? Number(t.points) || 0 : 0), 0);

export const itogChasti = (tasks, scores, part) =>
  tasks.reduce((sum, t, i) => sum + (t && t.part === part ? (Number(scores[i]) || 0) : 0), 0);

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === type);
export const zagolovokTipa = (type) => TASK_TITLES[type] ?? `Задание ${type}`;

function lcg(seed) {
  let s = (Number(seed) >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 8 готовых вариантов (без повторов внутри варианта; максимально разные между собой)
export const VARIANTS = (() => {
  const bylo = new Set();
  return Array.from({ length: 8 }, (_, vi) => {
    const ris = new Set();
    return TYPE_ORDER.map((tp, ti) => {
      const pool = zadaniyaPoTipu(tp);
      const ryad = pool.map((_, k) => pool[(vi + ti + k) % pool.length]);
      const svoy = (t) => !t.svgType || !ris.has(t.svgType);
      const t = ryad.find((x) => svoy(x) && !bylo.has(x.id)) ?? ryad.find((x) => !bylo.has(x.id)) ?? ryad.find(svoy) ?? ryad[0];
      if (t.svgType) ris.add(t.svgType);
      bylo.add(t.id);
      return t.id;
    });
  });
})();

export function gotovyyVariant(idx) {
  const i = Math.max(0, Math.min(VARIANTS.length - 1, Number(idx) || 0));
  return VARIANTS[i].map((id) => BY_ID.get(id)).filter(Boolean);
}

export function sobratVariant(seed) {
  const rnd = seed === undefined ? Math.random : lcg(seed);
  const ris = new Set();
  return TYPE_ORDER.map((tp) => {
    const vse = zadaniyaPoTipu(tp);
    const svoi = vse.filter((t) => !t.svgType || !ris.has(t.svgType));
    const pool = svoi.length ? svoi : vse;
    const t = pool[Math.floor(rnd() * pool.length)];
    if (t.svgType) ris.add(t.svgType);
    return t;
  });
}

// Подготовка к цели: какие номера подтянуть сначала
export function podgotovkaPoTemam(targetMark, tasks, scores) {
  const mark = Math.max(3, Math.min(5, Number(targetMark) || 4));
  const need = META.scale[mark - 3] + 1; // 11 для «3», 23 для «4», 34 для «5»
  const current = itogVariantBally(tasks, scores);
  const gap = Math.max(0, need - current);

  const lost = tasks
    .map((t, i) => ({
      type: t.type,
      title: zagolovokTipa(t.type),
      max: t.points,
      got: Number(scores[i]) || 0,
      diff: t.points - (Number(scores[i]) || 0),
    }))
    .filter((x) => x.diff > 0)
    .sort((a, b) => b.diff - a.diff || a.type.localeCompare(b.type, 'ru', { numeric: true }));

  return { mark, need, current, gap, lost };
}

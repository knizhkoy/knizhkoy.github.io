// Движок страницы «ВПР по истории 7 класс 2027» (без DOM и без сети).
import { GRADE_SCALE, META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from './vprist7-dannye.js';

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const strokiLista = (s) => String(s ?? '')
  .split('\n')
  .map((x) => x.trim())
  .filter(Boolean);

export const uslovieHtml = (s) => strokiLista(s).map((line) => esc(line)).join('<br>');

export function sklonenie(n, one, few, many) {
  const m = Math.abs(Math.trunc(Number(n))) % 100;
  const k = m % 10;
  if (m > 10 && m < 20) return many;
  if (k > 1 && k < 5) return few;
  if (k === 1) return one;
  return many;
}

export const ballySlovo = (n) => `${n}\u00a0${sklonenie(n, 'балл', 'балла', 'баллов')}`;

export function ocenkaPoBallam(b) {
  if (typeof b !== 'number' || Number.isNaN(b) || b < 0 || b > META.maxPoints) {
    throw new RangeError(`Балл вне диапазона 0–${META.maxPoints}: ${b}`);
  }
  for (const [min, max, grade] of GRADE_SCALE) {
    if (b >= min && b <= max) return Number(grade);
  }
  return 2;
}

export const summaBallov = (tasks) => tasks.reduce((s, t) => s + Number(t.maxPoints || 0), 0);

export const zadaniyaPoTipu = (tp) => TASKS.filter((t) => t.type === String(tp));

export function gotovyyVariant(idx) {
  const ids = VARIANTS[((idx % VARIANTS.length) + VARIANTS.length) % VARIANTS.length];
  return ids.map((id) => TASKS.find((t) => t.id === id)).filter(Boolean);
}

function lcg(seed) {
  let x = (Math.abs(Math.trunc(seed)) || 1) % 2147483647;
  return () => {
    x = (x * 48271) % 2147483647;
    return (x - 1) / 2147483646;
  };
}

export function sobratVariant(seed = 1) {
  const rnd = lcg(seed);
  const bylo = new Set();
  return TYPE_ORDER.map((tp) => {
    const vse = zadaniyaPoTipu(tp);
    const novye = vse.filter((t) => !t.svgType || t.svgType === 'culture_set' || !bylo.has(t.svgType));
    const pool = novye.length ? novye : vse;
    const i = Math.floor(rnd() * pool.length);
    if (pool[i].svgType) bylo.add(pool[i].svgType);
    return pool[i];
  });
}

export function normOtvet(raw) {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\u2212/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '')
    .trim();
}

export function proveritOtvet(task, raw) {
  if (!task || task.kind === 'open') {
    return { manual: true, ok: false, bally: 0 };
  }
  const got = normOtvet(raw).replace(/[^0-9a-zа-я]/g, '');
  const want = normOtvet(task.answer).replace(/[^0-9a-zа-я]/g, '');
  if (!got) return { manual: false, ok: false, bally: 0 };

  if (task.kind === 'choice') {
    const ok = got === want;
    return { manual: false, ok, bally: ok ? task.maxPoints : 0 };
  }
  if (task.kind === 'match') {
    if (got.length !== want.length) return { manual: false, ok: false, bally: 0 };
    let diff = 0;
    for (let i = 0; i < want.length; i += 1) {
      if (got[i] !== want[i]) diff += 1;
    }
    const bally = diff === 0 ? 2 : diff === 1 ? 1 : 0;
    return { manual: false, ok: bally === 2, bally };
  }
  if (task.kind === 'multi') {
    const sGot = new Set([...got]);
    const sWant = new Set([...want]);
    let missing = 0;
    let extra = 0;
    for (const c of sWant) if (!sGot.has(c)) missing += 1;
    for (const c of sGot) if (!sWant.has(c)) extra += 1;
    const errs = Math.max(missing, extra);
    const bally = errs === 0 ? 2 : errs === 1 ? 1 : 0;
    return { manual: false, ok: bally === 2, bally };
  }
  const ok = got === want;
  return { manual: false, ok, bally: ok ? task.maxPoints : 0 };
}

export function podgotovkaPoTemam(weakTypes = [], targetGrade = '4', examDateStr = '2027-04-15', nowDate = new Date()) {
  const minByGrade = { '3': 6, '4': 11, '5': 16 };
  const targetPoints = minByGrade[String(targetGrade)] ?? 11;
  const weakSet = new Set(weakTypes.map(String));
  const priority = STRUCTURE
    .map(([num, topic, pts, lvl]) => ({
      num,
      topic,
      pts: Number(pts),
      lvl,
      weak: weakSet.has(String(num)),
    }))
    .sort((a, b) => (b.weak - a.weak) || (b.pts - a.pts) || (Number(a.num) - Number(b.num)));

  const parsedExam = new Date(examDateStr);
  const diffDays = Number.isNaN(parsedExam.getTime())
    ? 42
    : Math.max(7, Math.ceil((parsedExam - nowDate) / (1000 * 60 * 60 * 24)));
  const weeks = Math.max(1, Math.min(12, Math.ceil(diffDays / 7)));
  const calendar = [];
  for (let w = 0; w < weeks; w += 1) {
    const t1 = priority[(w * 2) % priority.length];
    const t2 = priority[(w * 2 + 1) % priority.length];
    calendar.push({
      week: `Неделя ${w + 1}`,
      focus: `№ ${t1.num} (${t1.topic}) и № ${t2.num} (${t2.topic})`,
      points: t1.pts + t2.pts,
    });
  }
  return {
    targetGrade: String(targetGrade),
    targetPoints,
    weeks,
    priority,
    calendar,
  };
}

export { svgZadaniya } from './vprist7-svg.js';

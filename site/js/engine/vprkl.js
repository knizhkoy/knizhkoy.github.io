// Страницы «ВПР 5, 6, 7, 8 класс»: порядок ответов, проверка, шкалы и план по неделям.
import { IMENA, PREDMETY, VOPROSY, POVTORIT } from './vprkl-dannye.js';
import { SCALES } from './vpr27-shkaly.js';

export const KLASSY = [5, 6, 7, 8];
export const skl = (n, a, b, c) => { const d = n % 100, e = n % 10; return d > 10 && d < 20 ? c : e === 1 ? a : e > 1 && e < 5 ? b : c; };
export const bally = (n) => `${n} ${skl(n, 'балл', 'балла', 'баллов')}`;
export const vremya = (u) => (u === 1 ? '45 минут' : '2 × 45 минут');

// вопросы класса: ответы переставлены всегда одинаково, чтобы экран и лист совпадали
export function varianty(g) {
  return VOPROSY[g].map(([k, vopros, otv, pochemu], i) => {
    const s = (i * 7 + Math.floor(i / 3) * 5 + g) % 4;
    const r = [otv[1], otv[2], otv[3]]; r.splice(s, 0, otv[0]);
    return { n: i + 1, k, imya: IMENA[k], vopros, otvety: r, verno: s, pochemu, povtorit: POVTORIT[g]?.[i] ?? null };
  });
}

// vybor – массив номеров выбранных ответов (null – пропуск)
export function proverit(g, vybor) {
  const v = varianty(g); const po = new Map();
  v.forEach((q, i) => { const s = po.get(q.k) ?? { k: q.k, imya: q.imya, vsego: 0, verno: 0 }; s.vsego += 1; if (vybor[i] === q.verno) s.verno += 1; po.set(q.k, s); });
  const po_ = [...po.values()]; const itog = po_.reduce((a, x) => a + x.verno, 0);
  return { itog, vsego: v.length, po: po_, slabye: po_.filter((x) => x.verno < x.vsego).sort((a, b) => a.verno / a.vsego - b.verno / b.vsego) };
}

export const shkaly = (g) => SCALES.filter((s) => s.grade === Number(g)).sort((a, b) => a.label.localeCompare(b.label, 'ru'));
export function otmetka(id, ball) {
  const s = SCALES.find((x) => x.id === id); const n = Number(ball); const maks = s?.ranges[3][1];
  if (!s || String(ball).trim() === '' || !Number.isInteger(n) || n < 0 || n > maks) return { oshibka: s ? `Введите целое число от 0 до ${maks}.` : 'Выберите предмет.' };
  const i = s.ranges.findIndex(([a, b]) => n >= a && n <= b);
  return { otmetka: i + 2, maks, doSled: i === 3 ? 0 : s.ranges[i + 1][0] - n, shkala: s.ranges };
}

// план: недели до работы делятся между предметами, слабые идут первыми
export function plan(g, slabye, nedel) {
  const osn = PREDMETY[g].filter((x) => x[1] === 0).map((x) => x[0]); const dop = PREDMETY[g].filter((x) => x[1] !== 0).map((x) => x[0]);
  const n = Math.max(1, Math.min(12, Math.trunc(Number(nedel)) || 6)); const pervye = slabye.filter((k) => PREDMETY[g].some((x) => x[0] === k));
  const ochered = [...pervye.filter((k) => dop.includes(k)), ...dop.filter((k) => !pervye.includes(k))];
  return Array.from({ length: n }, (_, i) => {
    if (i === n - 1) return { nedelya: i + 1, chto: ['Решите один вариант на время и разберите ошибки', 'Повторите коротко, выспитесь и уточните расписание'] };
    const a = IMENA[osn[i % 2]], d = IMENA[ochered[i % ochered.length]];
    return { nedelya: i + 1, chto: [`${a}: один вариант или пять заданий по трудной теме`, `${d}: задания по одному номеру и разбор ошибок`] };
  });
}

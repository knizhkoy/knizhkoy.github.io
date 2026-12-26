// Листы «Таблица Менделеева»: длинная, короткая, пустая, названия с чтением, карточки. Каждый лист – список частей для list.js.
import { ELEMENTS } from './mendeleev.js';
import { shirina } from './shirina.js';

export const CVETA = ['#ffd9b0', '#fff0ae', '#d3e6f7', '#dfe6ea', '#cfe9d8', '#fff7d9', '#ffcfe0', '#e6d9f7', '#f3e2c9', '#e9d3ea'];
export const LEGENDA = ['щелочные металлы', 'щёлочноземельные', 'переходные металлы', 'другие металлы', 'полуметаллы', 'неметаллы', 'галогены', 'благородные газы', 'лантаноиды', 'актиноиды'];
const [TUSH, SER, KR] = ['#222222', '#666666', '#b30062'];
const f = (n) => Math.round(n * 1000) / 1000;
const kub = (t, w, size) => Math.min(size, (size * w) / shirina(t, size, true));
const sl = (t, x, y, size, o = {}) => ({ t: String(t), x: f(x), y: f(y), size: f(size), c: o.c ?? TUSH, sleva: Boolean(o.sleva), zhirno: o.zhirno ?? !o.tonko });
const vlez = (t, x, y, size, w, o = {}) => { const m = kub(String(t), w, size); const q = sl(t, x, y, m, { ...o, sleva: true }); return o.sleva ? q : { ...q, x: f(x - shirina(String(t), m, !o.tonko) / 2) }; };
const pr = (x, y, w, h, fill = '#ffffff', lw = 0.25, stroke = '#555555') => ({ d: `M0 0H${f(w)}V${f(h)}H0Z`, m: [f(x), f(y), 1], fill, stroke, lw });
const lin = (d, stroke = '#888888', lw = 0.3) => ({ d, m: [0, 0, 1], stroke, lw });
const massa = (e) => e.massText.replace('.', ',');
const FB = (n) => (n >= 57 && n <= 71) || (n >= 89 && n <= 103);

/** Место в длинной таблице: [строка, столбец] с единицы; лантаноиды и актиноиды – строки 8 и 9. */
export const dlinnoe = (e) => (FB(e.number) ? [e.period + 2, e.number - (e.period === 6 ? 57 : 89) + 3] : [e.period, e.group]);
/** Место в короткой: 11 строк, 10 столбцов (VIII группа занимает три); 58–71 и 90–103 – строки 12–15 по семь. */
export function korotkoe(e) {
  const n = e.number;
  if (n === 57 || n === 89) return [n === 57 ? 8 : 10, 3];
  if (FB(n)) { const k = n - (n < 72 ? 58 : 90); return [(n < 72 ? 12 : 14) + Math.floor(k / 7), (k % 7) + 1]; }
  if (e.period < 4) return [e.period, e.group < 3 ? e.group : e.group - 10];
  const r = 4 + (e.period - 4) * 2; return e.group <= 10 ? [r, e.group] : [r + 1, e.group - 10];
}
const kletka = (e, x, y, w, h, { chb, pusto }) => [pr(x, y, w, h, chb || pusto ? '#ffffff' : CVETA[e.tip]), sl(e.number, x + 1, y + 3.9, 3.3, { sleva: true, tonko: true }),
  ...(pusto ? [] : [vlez(e.symbol, x + w / 2, y + 9.8, 7.4, w - 2), vlez(e.name, x + w / 2, y + 13.1, 2.7, w - 1.2, { tonko: true }), vlez(massa(e), x + w / 2, y + 16.6, 3, w - 1.6, { tonko: true })])];

function dlinnaya(n) {
  const [x0, y0, w, h] = [13.5, 25, 15.3, 17.6]; const p = [vlez(n.pusto ? 'Заполни таблицу Менделеева' : 'Периодическая система химических элементов Д. И. Менделеева', 148.5, 14.5, 8, 270)];
  for (let g = 1; g <= 18; g++) p.push(sl(g, x0 + (g - 0.5) * w, y0 - 1.4, 3.6));
  for (let k = 1; k <= 7; k++) p.push(sl(k, 10, y0 + (k - 0.5) * h + 1.6, 4.6));
  for (const e of ELEMENTS) { const [r, c] = dlinnoe(e); p.push(...kletka(e, x0 + (c - 1) * w, y0 + (r - 1) * h + (r > 7 ? 4 : 0), w, h, n)); }
  for (const [r, t] of [[6, '57–71'], [7, '89–103']]) p.push(pr(x0 + 2 * w, y0 + (r - 1) * h, w, h, '#f4f2ea'), sl(t, x0 + 2.5 * w, y0 + (r - 0.5) * h + 1.4, 3.6));
  for (const [r, t] of [[8, 'Лантаноиды'], [9, 'Актиноиды']]) p.push(sl(t, x0, y0 + (r - 0.5) * h + 5.4, 4.6, { sleva: true, zhirno: true }));
  if (n.pusto) p.push(sl('Впиши знак и название. Числа – порядковые номера.', x0 + 7.5 * w, y0 + 2 * h, 5, { tonko: true }));
  else {
    const X = x0 + 2.35 * w; // подсказка и цвета в свободном месте вверху
    p.push(pr(X, y0 + 3, 34, 29, n.chb ? '#ffffff' : CVETA[2], 0.4), sl(26, X + 2, y0 + 9, 5.4, { sleva: true, tonko: true }), sl('Fe', X + 17, y0 + 19, 13), sl('железо', X + 17, y0 + 24, 4.6, { tonko: true }), sl('55,845', X + 17, y0 + 29.6, 4.8, { tonko: true }));
    ['порядковый номер', 'знак', 'название', 'атомная масса'].forEach((t, i) => p.push(sl(t, X + 37, y0 + [9, 18, 24, 29.6][i], 4, { sleva: true, tonko: true })));
    if (!n.chb) LEGENDA.slice(0, 8).forEach((t, i) => { const [x, y] = [X + 72, y0 + 2.6 + i * 4.1]; p.push(pr(x, y, 5, 3.3, CVETA[i]), sl(t, x + 6.6, y + 2.8, 3.6, { sleva: true, tonko: true })); });
    else p.push(sl('В квадратных скобках – массовое число', X + 72, y0 + 18, 3.8, { sleva: true, tonko: true }), sl('самого долгоживущего изотопа', X + 72, y0 + 23, 3.8, { sleva: true, tonko: true }));
  }
  return [p];
}
function korotkaya(n) {
  const [x0, y0, w, h] = [15, 26, 27.4, 12.1]; const p = [vlez('Таблица Менделеева: короткая форма', 148.5, 14.5, 8, 250)];
  ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].forEach((t, i) => p.push(sl(t, x0 + (i + 0.5) * w, y0 - 1.6, 4.4))); p.push(sl('VIII', x0 + 8.5 * w, y0 - 1.6, 4.4), sl('период', 12, y0 - 1.6, 2.7, { tonko: true }));
  [1, 2, 3, 4, 5, 6, 7].forEach((k) => p.push(sl(k, 11, y0 + (k < 4 ? k - 0.5 : 4 + (k - 4) * 2) * h + 1.8, 5)));
  const mal = (e, x, y, a, b) => [pr(x, y, a, b, n.chb ? '#ffffff' : CVETA[e.tip]), vlez(e.symbol, x + 1.4, y + 7.2, 7, a * 0.42, { sleva: true, zhirno: true }), { ...vlez(e.number, x + a - 1.4 - shirina(String(e.number), 3.7, true), y + 4.2, 3.7, 9, { sleva: true, zhirno: true }) }, vlez(e.name, x + 1.4, y + b - 1.7, 3, a - 2.6, { sleva: true, tonko: true }), (() => { const m = massa(e); return sl(m, x + a - 1.2 - shirina(m, 2.7), y + 7.6, 2.7, { sleva: true, tonko: true }); })()];
  for (const e of ELEMENTS) { const [r, c] = korotkoe(e); if (r < 12) p.push(...mal(e, x0 + (c - 1) * w, y0 + (r - 1) * h, w, h)); else { const k = e.number - (e.number < 72 ? 58 : 90); p.push(...mal(e, 8 + k * 20.07, r < 14 ? 164.6 : 183.2, 20.07, 12.4)); } }
  p.push(sl('Лантаноиды', 8, 163.2, 3.6, { sleva: true, zhirno: true }), sl('Актиноиды', 8, 181.8, 3.6, { sleva: true, zhirno: true }));
  for (let k = 3; k < 9; k += 2) p.push(lin(`M${x0} ${f(y0 + k * h)}H${f(x0 + 10 * w)}`, '#222222', 0.7));
  p.push(lin(`M${x0} ${f(y0 + h)}H${f(x0 + 8 * w)}M${x0} ${f(y0 + 2 * h)}H${f(x0 + 8 * w)}M${x0} ${f(y0 + 11 * h)}H${f(x0 + 10 * w)}`, '#222222', 0.7));
  return [p];
}
/** Все элементы по порядку: три столбца по сорок. */
function nazvaniya() {
  const p = [vlez('Химические элементы: знак, название, чтение', 105, 16, 8, 188)]; const [w, h] = [64, 6.52];
  ELEMENTS.forEach((e, i) => {
    const [x, y] = [9 + Math.floor(i / 40) * w, 22 + (i % 40) * h]; const drug = e.reading !== e.name.toLowerCase();
    p.push(...(i % 2 ? [] : [{ ...pr(x, y, w - 1.5, h, '#f5f3ec', 0), stroke: undefined }]), sl(e.number, x + 1, y + 4.6, 3.4, { sleva: true, tonko: true, c: SER }), sl(e.symbol, x + 8.4, y + 4.8, 4.6, { sleva: true, zhirno: true }), vlez(e.name.toLowerCase(), x + 18, y + 4.7, 4.1, 26, { sleva: true, tonko: true }), ...(drug ? [vlez(e.reading, x + 43, y + 4.7, 4.1, 19, { sleva: true, zhirno: true, c: KR })] : []));
  });
  p.push(sl('Красным – как читают знак в формуле,', 137, 277, 3.7, { sleva: true, tonko: true }), sl('если это не название: H₂O – «аш-два-о».'.replace('₂', '2'), 137, 282, 3.7, { sleva: true, tonko: true }));
  return [p];
}
export const PERVYE = Array.from({ length: 20 }, (_, i) => i + 1);
export const GLAVNYE = [...PERVYE, 24, 25, 26, 27, 28, 29, 30, 33, 34, 35, 38, 47, 50, 53, 56, 74, 78, 79, 80, 82];
/** Карточки: 20 на листе, оборот зеркальный – можно печатать с двух сторон. */
function kartochki() {
  const [w, h] = [47.5, 54]; const out = [];
  for (const n of [0, 20]) {
    const e = GLAVNYE.slice(n, n + 20).map((k) => ELEMENTS[k - 1]); const setka = lin(Array.from({ length: 6 }, (_, i) => `M10 ${13.5 + i * h}H200`).concat(Array.from({ length: 5 }, (_, i) => `M${10 + i * w} 13.5V283.5`)).join(''), '#999999', 0.3);
    out.push([setka, ...e.flatMap((q, i) => { const [x, y] = [10 + (i % 4) * w, 13.5 + Math.floor(i / 4) * h]; return [sl(q.symbol, x + w / 2, y + 35, 24), sl(q.number, x + 3, y + 7.4, 5, { sleva: true, tonko: true, c: SER })]; })]);
    out.push([setka, ...e.flatMap((q, i) => { const [x, y] = [10 + (3 - (i % 4)) * w, 13.5 + Math.floor(i / 4) * h]; const drug = q.reading !== q.name.toLowerCase(); return [vlez(q.name, x + w / 2, y + 22, 8, w - 6), ...(drug ? [sl(`читают «${q.reading}»`, x + w / 2, y + 31, 4.6, { c: KR })] : []), sl(`масса ${String(q.massSchool).replace('.', ',')}`, x + w / 2, y + 42, 5, { tonko: true })]; })]);
  }
  return out;
}
export function listyMendeleev(n = {}) { return { dlinnaya, korotkaya, nazvaniya, kartochki }[n.vid ?? 'dlinnaya'](n); }

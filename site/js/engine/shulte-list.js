// Листы А4 с таблицами Шульте: одна, две или четыре на листе. Один список частей идёт на экран и в PDF.
import { sluchay } from './alfavit.js';
import { shirina } from './shirina.js';
import { opisanie, vCentre } from './shulte.js';

const [TUSH, SER, KRASN] = ['#222222', '#777777', '#d81e45'];
const NEZHNYE = ['#fde2e4', '#e2ecfb', '#e3f5e4', '#fff3c9', '#efe4fa'];
const YARKIE = ['#222222', '#2462bd', '#1d7a37', '#b30062', '#b45309'];
const ok = (v) => Number(v.toFixed(2));
const kv = (x, y, a, b = a) => `M${ok(x)} ${ok(y)}h${ok(a)}v${ok(b)}h${ok(-a)}Z`;
const chast = (d, o) => ({ d, m: [0, 0, 1], ...o });
const lin = (x1, x2, y) => chast(`M${ok(x1)} ${ok(y)}H${ok(x2)}`, { stroke: '#8a8a8a', lw: 0.3 });
const vmesti = (t, size, w) => ok(Math.min(size, (size * w) / shirina(t, size, true)));

/** Сетка со стороной a. cvet — цветные клетки, centr — выделить середину, raznye — цифры разного размера и цвета, pusto — без чисел. */
export function setka({ n, kl, zerno }, [x, y, a], { cvet = false, centr = false, raznye = false, pusto = false } = {}) {
  const k = a / n;
  const r = sluchay(zerno + 7);
  const mesto = (i) => [x + (i % n) * k, y + Math.floor(i / n) * k];
  const list = [chast(kv(x, y, a), { fill: '#ffffff' })];
  const zalit = new Map(); // цвет → клетки
  if (!pusto) kl.forEach((q, i) => {
    const c = q.k ? '#fdecef' : cvet ? NEZHNYE[Math.floor(r() * NEZHNYE.length)] : centr && vCentre(i, n) ? '#ffe27a' : null;
    if (c) zalit.set(c, (zalit.get(c) ?? '') + kv(...mesto(i), k));
  });
  for (const [c, d] of zalit) list.push(chast(d, { fill: c }));
  list.push(chast(Array.from({ length: n - 1 }, (_, i) => `M${ok(x + (i + 1) * k)} ${ok(y)}v${ok(a)}M${ok(x)} ${ok(y + (i + 1) * k)}h${ok(a)}`).join(''), { stroke: TUSH, lw: Math.min(0.45, k * 0.03) }));
  list.push(chast(kv(x, y, a), { stroke: TUSH, lw: Math.min(0.9, k * 0.05) }));
  if (!pusto) kl.forEach((q, i) => {
    const [cx, cy] = mesto(i);
    const m = raznye ? [0.24, 0.34, 0.46, 0.6][Math.floor(r() * 4)] : 0.52;
    const [dx, dy] = raznye ? [(r() - 0.5) * (0.8 - m * 1.15), (r() - 0.5) * (0.8 - m)] : [0, 0];
    list.push({ t: q.t, x: ok(cx + k * (0.5 + dx)), y: ok(cy + k * (0.5 + dy + m * 0.35)), size: ok(k * m), c: q.k ? KRASN : raznye ? YARKIE[Math.floor(r() * YARKIE.length)] : TUSH });
  });
  return list;
}

const podval = { t: 'книжкой.рф', x: 190, y: 289.6, size: 3, c: SER };
const stroka = (x1, x2, y) => { const s = (x2 - x1) / 2; return [{ t: 'Время', x: x1, y, size: 4, c: SER, sleva: true }, lin(x1 + 13, x1 + s - 3, y + 0.6), { t: 'Ошибок', x: x1 + s, y, size: 4, c: SER, sleva: true }, lin(x1 + s + 15.5, x2, y + 0.6)]; };
/** Под большой таблицей: пять попыток. */
const popytki = (y) => {
  const [x, w, h] = [15, 180, 11];
  const k = (w - 30) / 5;
  return [
    chast(kv(x, y, w, h * 3), { stroke: SER, lw: 0.35 }),
    chast(`M${x} ${y + h}h${w}M${x} ${y + 2 * h}h${w}${Array.from({ length: 5 }, (_, i) => `M${x + 30 + i * k} ${y}v${3 * h}`).join('')}`, { stroke: SER, lw: 0.25 }),
    ...['Попытка', 'Время', 'Ошибок'].map((t, i) => ({ t, x: x + 3, y: y + i * h + 7.2, size: 4.4, c: TUSH, sleva: true })),
    ...Array.from({ length: 5 }, (_, i) => ({ t: String(i + 1), x: x + 30 + (i + 0.5) * k, y: y + 7.4, size: 5, c: TUSH })),
  ];
};

/** Лист: tt — одна, две или четыре таблицы одного вида; s — номер первой, если таблиц много. */
export function listShulte(tt, opcii = {}, s = 0) {
  const [nazvanie, chto] = opisanie(tt[0]);
  const list = [
    { t: nazvanie, x: 105, y: 19, size: vmesti(nazvanie, 9, 184), c: TUSH },
    { t: chto, x: 105, y: 27, size: vmesti(chto, 4.8, 184), c: SER },
  ];
  if (tt.length === 1) list.push(...setka(tt[0], [15, 34, 180], opcii), ...popytki(224));
  else if (tt.length === 2) tt.forEach((q, i) => { const y = 34 + i * 126; list.push(...setka(q, [47, y, 112], opcii), ...stroka(47, 159, y + 119)); });
  else tt.forEach((q, i) => { const [x, y] = [12 + (i % 2) * 96, 40 + Math.floor(i / 2) * 118]; list.push({ t: `Таблица ${s + i + 1}`, x: x + 45, y: y - 2.5, size: 4.4, c: SER }, ...setka(q, [x, y, 90], opcii), ...stroka(x, x + 90, y + 98)); });
  return [...list, podval];
}

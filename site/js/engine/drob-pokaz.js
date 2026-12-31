// Дроби с чертой: на странице (html) и на листе (chasti). Строка – кусочки: слово, { c, z } – дробь, { w, c, z } – смешанное число.
import { shirina } from './shirina.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Косая черта спрятана: её видят только чтение вслух и копирование. */
const drob = ({ w, c, z }) => `<span class="dr">${w ? `${esc(w)} ` : ''}<span class="dr-d"><span>${esc(c)}</span><span class="dr-ch">/</span><span>${esc(z)}</span></span></span>`;
export const html = (ryad) => ryad.map((q) => (typeof q === 'string' ? esc(q) : drob(q))).join('');
/** Одной строкой: «2 1/3 + 1/2». */
export const tekst = (ryad) => ryad.map((q) => (typeof q === 'string' ? q : `${q.w ? `${q.w} ` : ''}${/[ +−]/.test(q.c) ? `(${q.c})` : q.c}/${/[ +−·]/.test(q.z) ? `(${q.z})` : q.z}`)).join('');

const DROB = /\(([^()]+)\)\/(\([^()]+\)|\d+)|(\d+) (\d+)\/(\d+)|(\d*x|\d+)\/(\([^()]+\)|\d*x|\d+)/g;
/** Дроби, записанные в тексте через косую черту, – кусочками. */
export function kusochki(t) {
  const out = []; let i = 0;
  for (const m of t.matchAll(DROB)) {
    if (m.index > i) out.push(t.slice(i, m.index));
    const bez = (s) => s.replace(/^\(|\)$/g, '');
    out.push(m[1] ? { c: m[1], z: bez(m[2]) } : m[3] ? { w: m[3], c: m[4], z: m[5] } : { c: m[6], z: bez(m[7]) });
    i = m.index + m[0].length;
  }
  if (i < t.length) out.push(t.slice(i));
  return out;
}

const ok = (v) => Number(v.toFixed(2));
/** Части листа: строка с дробями от x, базовая линия y. w – ширина, vysoko – есть ли дробь. */
export function chasti(ryad, x0, y, size, { c = '#222222', zhirno = false } = {}) {
  const list = []; let x = x0; let vysoko = false;
  const nad = (t, xx, yy, s) => list.push({ t, x: ok(xx), y: ok(yy), size: ok(s), c, sleva: true, zhirno });
  const slovo = (t) => {
    const chisto = t.trim(); if (chisto) nad(chisto, x + shirina(t.slice(0, t.length - t.trimStart().length), size, zhirno), y, size);
    x += shirina(t, size, zhirno);
  };
  for (const q of ryad) {
    if (typeof q === 'string') { slovo(q); continue; }
    vysoko = true;
    if (q.w) { slovo(q.w); x += size * 0.12; }
    const s = size * 0.86; const [a, b] = [q.c, q.z].map((t) => shirina(t, s, zhirno)); const w = Math.max(a, b) + s * 0.34; const cherta = y - size * 0.34;
    nad(q.c, x + (w - a) / 2, cherta - s * 0.2, s); nad(q.z, x + (w - b) / 2, cherta + s * 0.9, s);
    list.push({ d: `M${ok(x + s * 0.04)} ${ok(cherta)}H${ok(x + w - s * 0.04)}`, m: [0, 0, 1], stroke: c, lw: ok(Math.max(0.28, size * 0.062)) });
    x += w;
  }
  return { list, w: x - x0, vysoko };
}
/** Ширина строки без рисования. */
export const shirinaRyada = (ryad, size, zhirno = false) => chasti(ryad, 0, 0, size, { zhirno }).w;

// Лист как список частей: { d, m: [x, y, масштаб], fill, stroke, lw } — линия, { t, x, y, size, c, sleva, zhirno } — слово. Экран рисует vSvg(), PDF — list-pdf.js.
import { shirina } from './shirina.js';

const TUSH = '#222222';
const f = (n) => String(Math.round(n * 1000) / 1000);
export const cvetBukv = (q) => ({ vnutri: q.c ?? TUSH });
/** Для экрана и листов: только разметка внутри <svg>. */
export const vSvg = (list) => list.map((q) => (q.t
  ? `<text x="${f(q.x)}" y="${f(q.y)}" font-size="${f(q.size)}" textLength="${f(shirina(q.t, q.size, !q.sleva || q.zhirno))}" lengthAdjust="spacingAndGlyphs" text-anchor="${q.sleva ? 'start' : 'middle'}" font-weight="${q.sleva && !q.zhirno ? 400 : 700}" fill="${q.c ?? TUSH}">${q.t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</text>`
  : `<path d="${q.d}" transform="translate(${f(q.m[0])} ${f(q.m[1])}) scale(${Math.round(q.m[2] * 1e5) / 1e5})" fill="${q.fill ?? 'none'}"${q.stroke ? ` stroke="${q.stroke}" stroke-width="${f(q.lw / Math.abs(q.m[2]))}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`)).join('');

/** Разбить строку по ширине w. */
export const stroki = (t, w, size) => { const out = ['']; for (const slovo of t.split(' ')) { const proba = `${out.at(-1)} ${slovo}`.trim(); if (out.at(-1) && shirina(proba, size) > w) out.push(slovo); else out[out.length - 1] = proba; } return out; };

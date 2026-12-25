// Общее для листов с текстом (диктанты, техника чтения): перенос строк, таблицы, картинки, листы на столе.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { shirina } from '../../site/js/engine/shirina.js';
import { P, rule, sheet, text } from './listy.mjs';
import { listok } from './stol.mjs';

export const f1 = (v) => Number(v.toFixed(2));
export const slov = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'слово' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'слова' : 'слов'}`;
export const vpisat = (t, x, y, size, w, cls = 'b') => text(t, x, y, f1(Math.min(size, (size * w) / shirina(t, size, /b/.test(cls)))), cls);
export const razbit = (t, w, size) => { const out = ['']; for (const s of t.split(' ')) { const proba = `${out.at(-1)} ${s}`.trim(); if (out.at(-1) && shirina(proba, size) > w) out.push(s); else out[out.length - 1] = proba; } return out; };
/** Абзац: рисунок и нижняя граница. */
export const abzac = (t, x, y, w, size, shag, cls = 'l') => { const r = razbit(t.replace(/(^| )([А-ЯЁа-яё]{1,2}) /g, '$1$2\u00a0'), w, size); return [r.map((s, i) => text(s, x, f1(y + i * shag), size, cls)).join(''), y + r.length * shag]; };
export const VPRAVO = ' style="text-anchor:end"';

const jpeg = new Map();
/** Картинки webp из папки страницы (или по полному пути) в PDF превращаются в JPEG. */
export async function zagruzit(papka, imena) {
  const { chromium } = createRequire(import.meta.url)('@playwright/test');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage();
  for (const r of new Set(imena)) jpeg.set(r, await p.evaluate(async (src) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 400); g.drawImage(im, 0, 0, 400, 400); return c.toDataURL('image/jpeg', 0.8); }, `data:image/webp;base64,${readFileSync(`${papka.includes('/') ? papka : `site/shablony/${papka}/kartinki`}/${r}.webp`).toString('base64')}`));
  await b.close();
}
export const kartinka = (r, x, y, a) => `<image href="${jpeg.get(r)}" x="${x}" y="${y}" width="${a}" height="${a}"/>`;

export const SHAPKA = `${text('Имя', 12, 18, 5, 'l')}${rule(22, 128, 18.6)}${text('Дата', 136, 18, 5, 'l')}${rule(148, 198, 18.6)}`;
export const zagolovok = (t, chto) => `${vpisat(t, 105, 18, 8.6, 184)}${chto ? vpisat(chto, 105, 25.6, 4.6, 184, 's') : ''}`;
export function tablica(t, chto, kol, strok, h) {
  const [x0, y0, w] = [12, 34, kol.reduce((s, q) => s + q[1], 0)];
  let x = x0;
  const verh = kol.map((q) => { x += q[1]; return vpisat(q[0], f1(x - q[1] / 2), y0 + 6.6, 4.4, q[1] - 3); }).join('');
  x = x0;
  const vert = kol.slice(0, -1).map((q) => { x += q[1]; return `M${x} ${y0}v${f1(10 + h * strok)}`; }).join('');
  return sheet(P, `${zagolovok(t, chto)}<rect x="${x0}" y="${y0}" width="${w}" height="10" fill="#fff3c9"/><path d="M${x0} ${y0}h${w}v${f1(10 + h * strok)}h${-w}Z${Array.from({ length: strok }, (_, i) => `M${x0} ${f1(y0 + 10 + i * h)}h${w}`).join('')}${vert}" fill="none" stroke="#8a8a8a" stroke-width=".3"/>${verh}`);
}
/** Лист, лежащий на столе: для главной картинки страницы. */
export const naStole = (x, y, w, ug, svg) => listok(x, y, w, (w * 297) / 210, ug, `<g transform="translate(${-w / 2} ${(-w * 297) / 420}) scale(${w / 210})">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`);

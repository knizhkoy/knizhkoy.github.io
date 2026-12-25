// Листы «Найди отличия»: две картинки одна под другой, на втором листе ответы. Картинки берутся с самой страницы, 1152 × 864.
import { existsSync, readFileSync } from 'node:fs';
import { PARY, RAZDELY } from './otlichiya.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { P, sheet, text } from './listy.mjs';
import { karandash, listok, stol } from './stol.mjs';

export const PAPKA = 'site/shablony/naydi-otlichiya/';
const f1 = (v) => Number(v.toFixed(2));
/** «5 отличий», «8 отличий», «21 отличие». */
export const otlichiy = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'отличие' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'отличия' : 'отличий'}`;
export const webp = (id) => `data:image/webp;base64,${readFileSync(`${PAPKA}${id}.webp`).toString('base64')}`;
/** Овал вокруг отличия в поле 800 × 600, чуть больше самого места. */
export const oval = ([x1, y1, x2, y2]) => [(x1 + x2) / 2, (y1 + y2) / 2, Math.max(16, (x2 - x1) / 2 + 9), Math.max(16, (y2 - y1) / 2 + 9)];
const [W, H] = [164, 123];
const X = f1((210 - W) / 2);
const ramka = (y) => `<rect x="${X}" y="${y}" width="${W}" height="${H}" rx="1.500" fill="none" stroke="#222" stroke-width=".6"/>`;

/** kart — функция (id, ширина в точках) → адрес картинки JPEG: в PDF она остаётся сжатой. */
export function list(q, kart) {
  const n = q.otl.length;
  const kruzhki = Array.from({ length: n }, (_, i) => `<circle cx="${f1(105 + (i - (n - 1) / 2) * 8.500)}" cy="25.500" r="3" fill="#fff" stroke="#222" stroke-width=".5"/>`).join('');
  return sheet(P, `${text(`Найди ${otlichiy(n)}`, 105, 18, 8.500)}${kruzhki}${[31, 31 + H + 3.500].map((y, i) => `<image href="${kart(i ? `${q.id}-2` : q.id, 1152)}" x="${X}" y="${y}" width="${W}" height="${H}"/>${ramka(y)}`).join('')}`, false).replace(/<\/svg>$/, `${text('книжкой.рф', 190, 287, 2.600, 's')}</svg>`);
}
export function otvet(q, kart) {
  const [y0, k] = [30, W / 800];
  const krugi = q.otl.map((o, i) => { const [cx, cy, rx, ry] = oval(o.m); const [x, y] = [f1(X + cx * k), f1(y0 + cy * k)]; return `<ellipse cx="${x}" cy="${y}" rx="${f1(rx * k)}" ry="${f1(ry * k)}" fill="none" stroke="#fff" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="${f1(rx * k)}" ry="${f1(ry * k)}" fill="none" stroke="#e5007d" stroke-width="1"/>`; }).join('');
  const nomera = q.otl.map((o, i) => { const [cx, cy, , ry] = oval(o.m); const [x, y] = [f1(X + cx * k), f1(Math.max(y0 + 3.5, y0 + (cy - ry) * k))]; return `<circle cx="${x}" cy="${y}" r="3" fill="#e5007d"/>${text(i + 1, x, f1(y + 1.500), 4.200, 'b', ' style="fill:#fff"')}`; }).join('');
  const [n, vsego] = [Math.ceil(q.otl.length / 2), q.otl.length];
  const spisok = q.otl.map((o, i) => { const t = `${i + 1}. ${o.t[0].toUpperCase()}${o.t.slice(1)}`; return text(t, i < n ? 19 : 108, 176 + (i % n) * 10, f1(Math.min(5.4, 84 / shirina(t, 1, false))), 'l'); }).join('');
  return sheet(P, `${text(`${q.n}: ответы`, 105, 20, 8.500)}<image href="${kart(`${q.id}-2`, 800)}" x="${X}" y="${y0}" width="${W}" height="${H}"/>${ramka(y0)}${krugi}${nomera}${spisok}${text(vsego > 9 ? 'Нашёл больше половины? Отличный глаз!' : '', 105, 282, 5, 's')}`);
}
/** Две одинаковые картинки: отличия придумывает сам ребёнок. */
export const svoyo = (id, kart) => sheet(P, `${text('Придумай отличия сам', 105, 18, 8.500)}${text('Дорисуй на нижней картинке пять мелочей и дай поискать другу', 105, 26, 4.600, 's')}${[31, 31 + H + 3.500].map((y) => `<image href="${kart(id, 1152)}" x="${X}" y="${y}" width="${W}" height="${H}"/>${ramka(y)}`).join('')}`, false).replace(/<\/svg>$/, `${text('книжкой.рф', 190, 287, 2.600, 's')}</svg>`);

export const SVOI = PARY.filter((q) => q.r === 'raskraski').slice(0, 2);
export const est = (q) => existsSync(`${PAPKA}${q.id}-2.webp`);
export { PARY, RAZDELY };

/* ---------- Картинки страницы ---------- */
const naStole = (s, x, y, h, ug) => { const k = h / 297; const w0 = 210; return listok(x, y, w0 * k, h, ug, `<g transform="translate(${f1((-w0 * k) / 2)} ${f1(-h / 2)}) scale(${f1(k * 1000) / 1000})">${s.replace(/<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`); };
const para = (id) => PARY.find((q) => q.id === id);
export const svgGlavnaya = () => stol(`${naStole(list(para('kosmos'), webp), 440, 180, 300, 5)}${naStole(otvet(para('kuhnya'), webp), 290, 190, 276, -4)}${naStole(list(para('ferma'), webp), 122, 178, 322, -3)}${karandash(214, 338, -5, '#e2574c', 88)}${karandash(380, 336, 7, '#3b7dc4', 74)}`);
export const svgKarty = () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffe39a"/><g transform="translate(60 34) rotate(-3)"><rect x="-39" y="-29" width="78" height="58" rx="3" fill="#fff" stroke="#222" stroke-width="1.200"/><image href="${webp('kot')}" x="-37" y="-27" width="74" height="55.500"/></g><g transform="translate(60 87) rotate(3)"><rect x="-39" y="-29" width="78" height="58" rx="3" fill="#fff" stroke="#222" stroke-width="1.200"/><image href="${webp('kot-2')}" x="-37" y="-27" width="74" height="55.500"/><ellipse cx="1" cy="9" rx="11" ry="9" fill="none" stroke="#e5007d" stroke-width="2.200"/></g></svg>`;

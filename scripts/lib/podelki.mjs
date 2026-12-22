// Помощники для листов с поделками: детали, сгибы, «клей», большие слова, ореол вокруг мелких деталей, готовая вещь в квадрате карточки.
import { text } from './listy.mjs';
import { f, put } from './kontury.mjs';
import { cv, klip, o } from './ukrasheniya.mjs';

export const det = (d, c, m, lw = 0.6, extra = '') => `<path d="${d}" fill="${cv(m, c)}" ${o(lw)}${extra}/>`;
export const lin = (d, lw = 0.5, extra = '') => `<path d="${d}" fill="none" ${o(lw)}${extra}/>`;
export const sgib = (d) => `<path d="${d}" fill="none" stroke="#777" stroke-width=".45" stroke-dasharray="2.4 1.8"/>`;
export const rez = (d) => `<path d="${d}" fill="none" stroke="#b30062" stroke-width=".6"/>`;
export const at = (x, y, inner, a = 0, k = 1) => `<g transform="translate(${f(x)} ${f(y)})${a ? ` rotate(${a})` : ''}${k === 1 ? '' : ` scale(${k})`}">${inner}</g>`;
export const klej = (x, y, a = 0, size = 3, slova = 'клей') => `<text class="s" x="0" y="0" font-size="${size}" transform="translate(${f(x)} ${f(y)}) rotate(${a})">${slova}</text>`;
export const kak = (t, x, y, size = 4.6, shag = 6.4, cls = 'l') => t.map((s, i) => text(s, x, f(y + i * shag), size, cls)).join('');
/** Большое слово с обводкой: цветное или пустое внутри. */
export const slovo = (t, x, y, size, m, c, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" style="fill:${cv(m, c)};stroke:#222;stroke-width:${f(size / 28)};paint-order:stroke;stroke-linejoin:round"${extra}>${t}</text>`;
/** Узор в шахматном порядке внутри контура d: risunok(x, y) в каждой точке. */
export const uzor = (d, [x1, y1, x2, y2], shag, risunok) => klip(d, Array.from({ length: Math.ceil((y2 - y1) / shag) + 1 }, (_, r) => Array.from({ length: Math.ceil((x2 - x1) / shag) + 1 }, (_, c) => risunok(f(x1 + c * shag + (r % 2 ? shag / 2 : 0)), f(y1 + r * shag))).join('')).join(''));
export const tochka = (x, y, r, c, m, lw = 0.35) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${cv(m, c)}"${m === 'cvet' ? '' : ` ${o(lw)}`}/>`;
/** Общий край вокруг мелких рисунков, чтобы вырезать одним куском. tela — контуры d. */
export const oreol = (tela, c, m, lw = 0.6) => `<g fill="#222" stroke="#222" stroke-width="${f(lw * 2)}" stroke-linejoin="round">${tela.map((d) => `<path d="${d}"/>`).join('')}</g><g fill="${cv(m, c)}">${tela.map((d) => `<path d="${d}"/>`).join('')}</g>`;
/** Рисунок из прямоугольника x, y, w, h — в квадрат 100 × 100. */
export const vPole = (inner, [x, y, w, h], pole = 6) => { const k = (100 - 2 * pole) / Math.max(w, h); return `<g transform="translate(${f(50 - (x + w / 2) * k)} ${f(50 - (y + h / 2) * k)}) scale(${Number(k.toFixed(4))})">${inner}</g>`; };
export const zerk = (p) => p.map(([x, y]) => [-x, y]).reverse();
export const okrugl = (x, y, w, h, r) => `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`;
/** Адрес сайта под рамкой листа. */
export const ADRES = text('книжкой.рф', 189, 291.6, 2.8, 's');
export { put };

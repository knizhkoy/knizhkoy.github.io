// Аппликация по номерам: лист-основа с местами под детали и лист с самими деталями.
// a = { name, fon: [небо, земля, высота земли], osnova(m) — что нарисовано на основе, det: [[номер, точки, цвет, места [x, y, поворот], рисунок поверх, сдвиг номера], …] }
import { P, rule, sheet, text } from './listy.mjs';
import { f, krugT, povernut, put } from './kontury.mjs';
import { cv, klip, o } from './ukrasheniya.mjs';
import { at, det, kak, lin, okrugl, oreol, slovo } from './podelki.mjs';

/** Точки детали или нескольких кусков с общим краем. */
const kuski = (p) => (Array.isArray(p[0][0]) ? p : [p]);
export const razmer = (p) => { const t = kuski(p).flat(); const [x, y] = [0, 1].map((i) => Math.min(...t.map((q) => q[i]))); return { x, y, w: Math.max(...t.map((q) => q[0])) - x, h: Math.max(...t.map((q) => q[1])) - y }; };
export const ovalT = (rx, ry, x = 0, y = 0) => krugT(x, y, rx, ry, 48);
export const glaz = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#222"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.34}" fill="#fff"/>`;
export const zub = (R, n, a0, a1, q = 0.8) => Array.from({ length: n * 2 + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / (n * 2)) * Math.PI) / 180; const r = i % 2 ? R : R * q; return [r * Math.cos(a), -r * Math.sin(a)]; });
/** c = null — деталь целиком нарисована в sverhu, точки нужны только для места на основе. */
export const detal = (p, c, m, lw, sverhu) => { if (c === null) return sverhu(m); const k = kuski(p).map((q) => put(q)); return (k.length > 1 ? oreol(k, c, m, lw) : det(k[0], c, m, lw)) + (sverhu?.(m) ?? ''); };
const fonA = ([nebo, zem, y], m) => { const d = okrugl(10, 50, 190, 208, 8); return klip(d, `<rect x="10" y="50" width="190" height="208" fill="${cv(m, nebo)}"/>${y < 290 ? `<path d="M10 ${y}Q60 ${y - 7} 105 ${y}T200 ${y - 3}V260H10Z" fill="${cv(m, zem)}" ${o(0.5)}/>` : ''}`) + lin(d, 0.7); };
export const osnovaA = (a, m, gotovo) => fonA(a.fon, m) + a.osnova(m) + a.det.map(([, p, c, na, sverhu]) => na.map(([x, y, g = 0]) => at(x, y, gotovo ? detal(p, c, m, 0.7, sverhu) : `<g fill="#fff" fill-opacity=".72" stroke="#777" stroke-width=".5" stroke-dasharray="2 1.6">${kuski(p).map((q) => `<path d="${put(q)}"/>`).join('')}</g>`, g)).join('')).join('') + (gotovo ? '' : a.det.map(([n, p, , na, , [dx, dy] = [0, 2]]) => na.map(([x, y, g = 0]) => { const b = razmer(p); const [[u, v]] = povernut([[b.x + b.w / 2, b.y + b.h / 2]], g); return text(n, f(x + u + dx), f(y + v + dy), 5.6, 's'); }).join('')).join(''));
/** Собранная картинка без фона. */
export const sobrat = (a, m, lw = 0.7) => a.osnova(m) + a.det.map(([, p, c, na, sverhu]) => na.map(([x, y, g = 0]) => at(x, y, detal(p, c, m, lw, sverhu), g)).join('')).join('');
/** Детали рядами: высокие вперёд, номер слева от каждой. */
const detaliA = (a, m) => {
  const vse = a.det.flatMap(([n, p, c, na, sverhu]) => na.map(() => ({ n, p, c, sverhu, ...razmer(p) }))).sort((u, v) => v.h - u.h);
  const [L, R, NIZ] = [10, 201, 214];
  const ryady = [];
  for (const q of vse) { const w = q.w + 9; const r = ryady.find((s) => s.w + w <= R - L) ?? ryady[ryady.push({ w: 0, h: q.h, q: [] }) - 1]; r.q.push({ ...q, X: L + r.w + 6 }); r.w += w; }
  let y = 10;
  const out = ryady.map((r) => { const s = r.q.map((q) => at(q.X - q.x, y - q.y, detal(q.p, q.c, m, 0.6, q.sverhu)) + text(q.n, q.X - 3.2, f(y + q.h / 2 + 2), 5, 's')).join(''); y += r.h + 5; return s; }).join('');
  if (y > NIZ + 10) throw new Error(`${a.name}: детали не помещаются, ${Math.round(y)} мм`);
  return out;
};
/** Два листа. zagolovok: [слова, размер, цвет]; konec — последний шаг. */
export const applikaciya = (a, m, zagolovok, konec) => [
  sheet(P, slovo(zagolovok[0], 105, 38, zagolovok[1], m, zagolovok[2]) + osnovaA(a, m) + text('Сделал(а)', 14, 277, 5.6, 'l') + rule(41, 150, 278)),
  sheet(P, detaliA(a, m) + kak([m === 'cvet' ? '1. Вырежьте детали.' : '1. Раскрасьте и вырежьте детали.', '2. Разложите их на первом листе по номерам.', '3. Клейте по порядку: сначала 1, потом 2 и дальше.', `4. ${konec}`], 14, 234, 5.6, 10) + `<g transform="translate(150 218) scale(.25)"><g stroke-width="2">${osnovaA(a, m, true)}</g></g>`),
];

// Общее для страниц о развёртках: мелочи для картинок шагов, лист с задачами, сетка, карточки белых шаблонов.
import { B, C, kartFigury, listFigury } from './razvertki-listy.mjs';
import { listikom } from './kontury.mjs';
import { P, sheet, text } from './listy.mjs';
import { listy, svgLista } from '../../site/js/engine/razvertki.js';

export const TSV = ['#ffa3b4', '#ffc56b', '#ffe07a', '#a9dca1', '#93d3f2', '#c9b8f4'];
export const ZHYOLTYY = '#ffd95a';
export const pari = (n) => Array.from({ length: n }, (_, i) => i);
/** 5.5 → «5,5» в подпись и «5_5» в имя файла. */
export const rus = (v) => String(v).replace('.', ',');
export const imyaf = (v) => String(v).replace('.', '_');
export const fon = (inner) => `<rect width="100" height="100" fill="#fff"/>${inner}`;
export const t = (s, x, y, size = 6, cv = '#222') => `<text x="${x}" y="${y}" font-size="${size}" fill="${cv}" text-anchor="middle" font-family="PT Sans, Arial" font-weight="700">${s}</text>`;
export const strelka = (d, x, y, a) => `<path d="${d}" fill="none" stroke="#e5007d" stroke-width="1.6" stroke-linecap="round"/><path d="M-3.600 -2.600L0 0L-3.600 2.600" transform="translate(${x} ${y}) rotate(${a})" fill="none" stroke="#e5007d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
export const ten = (x = 52, y = 88, rx = 36) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.15}" fill="#0000001c"/>`;
/** Клетки 5 мм, каждая вторая линия темнее. n и m — сколько сантиметров. */
export const setka = (x, y, n, m) => `<path d="${pari(n * 2 + 1).map((i) => `M${x + i * 5} ${y}v${m * 10}`).join('')}${pari(m * 2 + 1).map((i) => `M${x} ${y + i * 5}h${n * 10}`).join('')}" stroke="#b9d3e6" stroke-width=".25"/><path d="${pari(n + 1).map((i) => `M${x + i * 10} ${y}v${m * 10}`).join('')}${pari(m + 1).map((i) => `M${x} ${y + i * 10}h${n * 10}`).join('')}" stroke="#8fb6d3" stroke-width=".3"/>`;
export const putD = (l) => `M${l.map((q) => q.map((v) => Number(v.toFixed(2))).join(' ')).join('L')}`;
/** Клапан вдоль ребра p–q в сторону от точки o. */
export const klapan = (p, q, o, { h = 7, lw = 0.6, skos = h } = {}) => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  let n = [-e[1], e[0]];
  if ((o[0] - p[0]) * n[0] + (o[1] - p[1]) * n[1] > 0) n = [-n[0], -n[1]];
  const z = (u) => [p[0] + e[0] * u + n[0] * h, p[1] + e[1] * u + n[1] * h];
  return `<path d="${putD([p, z(skos), z(l - skos), q])}" fill="#fff" stroke="#222" stroke-width="${lw}" stroke-linejoin="round"/>`;
};
export const cirkul = ([x1, y1], [x2, y2], h) => { const [x, y] = [(x1 + x2) / 2, Math.min(y1, y2) - h]; return `<g stroke="#222" stroke-linecap="round" stroke-linejoin="round"><path d="M${x} ${y}L${x1} ${y1}M${x} ${y}L${x2} ${y2}" stroke-width="3.200"/><path d="M${x} ${y}L${x1} ${y1}M${x} ${y}L${x2} ${y2}" stroke="#b9c4d0" stroke-width="1.900"/><path d="M${x} ${y}v-6" stroke-width="2.800"/><circle cx="${x}" cy="${y}" r="3" fill="#4a86c8" stroke-width=".7"/></g>`; };
let nomer = 7000;
/** Листок A4 с чертежом, как он выйдет из принтера: ширина w в поле 100 × 100. */
export const listochek = (net, cvet, x, y, w) => {
  const l = listy(net.chert, { cvet, sRazmerami: false })[0];
  const [k, h] = [w / l.W, (w * l.H) / l.W];
  return `<rect x="${x + 1.5}" y="${y + 1.5}" width="${w}" height="${h.toFixed(2)}" fill="#0000001a"/><rect x="${x}" y="${y}" width="${w}" height="${h.toFixed(2)}" fill="#fff" stroke="#222" stroke-width=".7"/><g transform="translate(${x} ${y}) scale(${k.toFixed(4)})">${svgLista({ chto: l.chto.slice(0, -1).map((q) => ({ ...q, lw: q.lw && q.lw * 2.4, dash: q.dash?.map((v) => v * 2.2) })), slova: [] }, nomer++)}</g>`;
};
/** Лист с шестью задачами: [[строка, строка], ответ]. С ответами или с линейками для решения. */
export const zadachiList = (zag, zadachi) => (otvet) => sheet(P, text(otvet ? `${zag}: ответы` : `${zag}: шесть задач`, 105, 18, 7.4) + zadachi.map(([l, o], i) => {
  const y = otvet ? 34 + i * 40 : 32 + i * 39;
  const levo = (s, dy, st = '') => `<text x="24" y="${y + dy}" class="" style="font-size:4.500px;text-anchor:start${st}">${s}</text>`;
  return `<text x="14" y="${y + 1}" class="b" style="font-size:7px;text-anchor:start">${i + 1}</text>${l.map((s, j) => levo(s, j * 6.4)).join('')}${otvet ? levo(o, 14.5, ';font-weight:700;fill:#b30062') : `<path d="M24 ${y + 17}H196M24 ${y + 26}H196" stroke="#b9b9b9" stroke-width=".35"/>`}`;
}).join(''));
/** Задание и лист с ответами в одном файле. */
export const dva = (id, sdelat, imya, alt) => ['zadaniya', id, () => [sdelat(false), sdelat(true)], () => listikom(sdelat(false)), imya, `${alt}, на втором листе ответы`];
/** Белый шаблон готового размера: размеры в миллиметрах. */
export const belaya = (razdel, id, figura, r, cvet, podpis, alt, { vid = {}, ...o } = {}) => [razdel, id, () => listFigury(figura, r, B, o), () => kartFigury(figura, r, C, { ...o, cvet, vid: { vniz: true, ...vid } }), podpis, alt];

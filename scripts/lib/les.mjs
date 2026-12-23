// Лес, снег и огород для больших рисунков по шагам: миллиметры листа 297 × 210
import { ch, cvet, krug, kudri, lin, list, luchi, na, oblako, perenos } from './poetapno.mjs';

/** Небо на весь лист. */
export const ves = (c) => cvet('M0 0H297V210H0Z', c);
export const solnce = (x, y, r = 15) => [na(krug(x, y, r), '#ffd34d'), lin(luchi(x, y, r * 1.33, r * 1.8, 12), '#e8a81c')];
/** Облака: [x, y, размер]. */
export const oblaka = (vse, c = '#fff') => na(vse.map(([x, y, k]) => oblako(x, y, k)).join(''), c);
export const elka = (x, y, k, c = '#4f9a5b') => na(perenos('M0 -60L15 -36H8L22 -16H12L28 6H4V16H-4V6H-28L-12 -16H-22L-8 -36H-15Z', x, y, k), c);
/** Ёлка с белой шапкой и снегом на ветках. */
export const elkaSneg = (x, y, k, c) => [elka(x, y, k, c), na(perenos('M0 -60L8.700 -46Q6 -43 3.500 -46Q0 -42 -3.500 -46Q-6 -43 -8.700 -46Z', x, y, k), '#fff')];
export const beryoza = (x, h) => [na(`M${x - 6} -4L${x - 8} ${h}H${x + 8}L${x + 6} -4Z`, '#fff'), lin(`M${x - 6} 22H${x - 1}M${x + 1} 46H${x + 6}M${x - 7} 74H${x - 2}M${x + 1} 98H${x + 6}M${x - 7} 122H${x - 3}`)];
export const grib = (x, y, k = 1, c = '#e0354a') => [na(perenos('M-4 0V-12H4V0Q0 2 -4 0Z', x, y, k), '#fff'), na(perenos('M-12 -11C-12 -24 12 -24 12 -11Q0 -8 -12 -11Z', x, y, k), c)];
/** Круглое дерево: где стоит ствол, размер, цвет кроны. */
export const derevo = (x, y, k, c = '#8cc573') => [na(perenos('M-4 0L-3 -36H3L4 0Z', x, y, k), '#a9764b'), na(perenos(kudri(0, -52, 22, 9, 0.2), x, y, k), c)];
/** Осенние листья: [x, y, угол, цвет]. */
export const listya = (vse, dl = 12) => vse.map(([x, y, u, c]) => na(list(x, y, dl, dl * 0.26, u), c));
/** Кустики травы: точки внизу кустика. */
export const trava = (vse, c = '#4f9a5b') => lin(vse.map(([x, y]) => `M${x - 3} ${y}L${x} ${y - 9}L${x + 3} ${y}`).join(''), c);
/** Белые точки: снег или звёзды. */
export const sneg = (vse, r = 1.6) => ch(vse.map(([x, y]) => krug(x, y, r)).join(''), '#fff');
/** Забор: от x до x2, низ y, высота досок h. */
export const zabor = (x, x2, y, h = 42, c = '#e3b98a') => [na(`M${x} ${y - h * 0.72}H${x2}V${y - h * 0.58}H${x}ZM${x} ${y - h * 0.32}H${x2}V${y - h * 0.18}H${x}Z`, c), na(Array.from({ length: Math.floor((x2 - x) / 17) }, (_, i) => { const a = x + 4 + i * 17; return `M${a} ${y}V${y - h * 0.86}L${a + 5} ${y - h}L${a + 10} ${y - h * 0.86}V${y}Z`; }).join(''), c)];

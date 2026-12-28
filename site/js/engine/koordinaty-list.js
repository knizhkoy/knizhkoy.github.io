// Лист А4 «рисунок по координатам»: список точек с пустой плоскостью или готовый рисунок. Нужен и странице, и печатным листам.
import { chasti, okno, para } from './koordinaty.js';
import { shirina } from './shirina.js';

const T = (t, x, y, size, o = {}) => ({ t, x, y, size, ...o }); const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
/** Точки по строкам нужной ширины: пары скобок не рвём. */
export function stroki(A, w, size) { const out = ['']; for (const q of A.map(para)) { const p = `${out.at(-1)} ${q}`.trim(); if (out.at(-1) && shirina(p, size) > w) out.push(q); else out[out.length - 1] = p; } return out; }
/** otvet – второй лист, с рисунком. Слишком длинный список – ошибка с понятным текстом. */
export function listRisunka(r, nazv, otvet, O = okno(r, 9)) {
  const M = O[1] - O[0]; const N = O[3] - O[2]; const niz = 283; const L = []; const pole = (y0, o) => { const w = Math.min(186, ((niz - y0) * M) / N); return chasti(r, O, { w, x0: 105 - w / 2, y0, shr: M > 24 ? 2.5 : 2.9, ...o }); };
  if (otvet) return [T(`${nazv}: ответ`, 105, 18, 7), ...pole(26, { linii: true, tochki: true, lw: 0.6 }), T('книжкой.рф', 185, 290, 3.4)];
  const G = [...r.L.map((A, i) => [r.L.length > 1 ? `Линия ${i + 1}:` : 'Точки:', A]), ...(r.T.length ? [['Отметь точки:', r.T]] : [])]; let size = 4.7; let S;
  for (;;) { S = G.map(([n, A]) => { const sh = shirina(`${n} `, size, true); const vse = stroki(A, 186 - sh, size); return [n, sh, vse]; }); const h = S.reduce((q, [, , v]) => q + v.length * size * 1.4 + 0.8, 0); if (h <= 74) break; size -= 0.3; if (size < 3.1) throw new Error('Точек слишком много для одного листа.'); }
  L.push(T('Рисунок по координатам', 105, 17, 7), T('Отмечай точки по порядку и соединяй отрезками. Новая линия – оторви карандаш', 105, 24, 3.9, { c: '#444' })); let y = 33;
  for (const [n, sh, v] of S) { L.push(levo(n, 12, y, size, { zhirno: true, c: '#b30062' })); for (const t of v) { L.push(levo(t, 12 + sh, y, size)); y += size * 1.4; } y += 0.8; }
  return [...L, ...pole(y, { linii: false }), T('книжкой.рф', 185, 290, 3.4)];
}

// Кирпичики листов со словами и таблицами: слово, линия, прямоугольник, заголовок, таблица, задания с ответами.
import { vSvg } from '../../site/js/engine/list.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { P, sheet } from './listy.mjs';
import { tekst } from './rebusy-listy.mjs';

export const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
export const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
export const liniya = (x1, y1, x2, y2, lw = 0.3, c = '#222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
export const pole = (x, y, w, h, fill = 'none', lw = 0) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, ...(lw ? { stroke: '#222', lw } : {}) });
export const zagolovok = (t, pod) => [T(t, 105, 18, t.length > 34 ? 6.4 : 7.4), ...(pod ? [T(pod, 105, 25.5, 4, { c: '#444' })] : [])];
export const OTV = '#b30062';
/** Перенос по словам. */
export const razbit = (t, w, size, zhirno) => { const st = ['']; for (const s of String(t).split(' ')) { const p = `${st.at(-1)} ${s}`.trim(); if (st.at(-1) && shirina(p.replace(/[_^{}]/g, ''), size, zhirno) > w) st.push(s); else st[st.length - 1] = p; } return st; };
/** Абзац: { chasti, niz }. */
export const abzac = (t, x, y, w, size, o = {}) => { const st = razbit(t, w, size, o.zhirno); const shag = o.shag ?? size * 1.42; return { chasti: st.map((s, i) => levo(s, x, y + i * shag, size, { ...(o.zhirno ? { zhirno: true } : {}), ...(o.c ? { c: o.c } : {}) })), niz: y + st.length * shag }; };
/** Таблица: shir – ширины столбцов, stroki – массивы ячеек; первая строка – шапка. */
export function tablica(x, y, shir, vys, stroki, { size = 4, levyy = [0], shapka = 9, shs = 3.7, polosy = true, cveta = () => null, znachki = false } = {}) {
  const W = shir.reduce((a, b) => a + b, 0); const out = [pole(x, y, W, shapka, '#ffe27a')]; let q = y;
  stroki.forEach((s, i) => { const h = i ? vys : shapka;
    if (i && polosy && i % 2 === 0) out.push(pole(x, q, W, h, '#f6f3e8'));
    let a = x; s.forEach((c, j) => { const kr = i ? cveta(i, j) : null; if (c !== '') { const m = i ? size : Math.min(size, shs); const lev = levyy.includes(j) && i; const k = Math.min(1, (shir[j] - 3) / Math.max(1, shirina(znachki ? String(c).replace(/[_{}→]/g, '') : String(c), m, true))); const o = kr ? { c: kr } : {}; out.push(lev ? levo(c, a + 2, q + h / 2 + m * 0.35, m * k, o) : T(c, a + shir[j] / 2, q + h / 2 + m * 0.35, m * k, o)); } a += shir[j]; }); q += h; });
  let a = x; for (const w of [...shir, 0]) { out.push(liniya(a, y, a, q)); a += w; }
  q = y; stroki.forEach((_, i) => { out.push(liniya(x, q, x + W, q, i < 2 ? 0.5 : 0.3)); q += i ? vys : shapka; }); out.push(liniya(x, q, x + W, q, 0.5));
  return { chasti: out, niz: q };
}
/** Лист заданий: zad – [[вопрос, ответ], …]; otvety – напечатать ответы вместо строчек для решения. */
export function zadaniya(nazv, pod, zad, { otvety = false, strok = 2, size = 4.4, verh = 38, shag = 9, shir = 186 } = {}) {
  const out = [...zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? '' : pod)]; let y = verh;
  zad.forEach(([q, o], i) => {
    const a = abzac(`${i + 1}. ${q}`, 12, y, shir, size); out.push(...a.chasti); y = a.niz;
    if (otvety) { const b = abzac(o, 18, y + 1, shir - 6, size, { zhirno: true, c: OTV }); out.push(...b.chasti); y = b.niz + 4; } else { for (let k = 0; k < strok; k++) out.push(liniya(18, y + 5 + k * shag, 198, y + 5 + k * shag, 0.2, '#888')); y += 5 + strok * shag; }
  });
  if (y > 288 && shag > 7) return zadaniya(nazv, pod, zad, { otvety, strok, size, verh, shag: shag - 0.4, shir });
  if (y > 288) throw new Error(`${nazv}: задания не помещаются, низ ${y.toFixed(0)}`);
  return out;
}
/** Памятка: разделы [заголовок, [строки]]; строка-массив – формула в рамке. */
export function pamyatka(nazv, razdely, { size = 5.6, verh = 34, niz = 284 } = {}) {
  const out = zagolovok(nazv); let y = verh;
  for (const [z, st] of razdely) {
    out.push(levo(z, 12, y, size * 1.2, { zhirno: true, c: OTV })); y += size * 1.75;
    for (const s of st) if (Array.isArray(s)) { const w = Math.min(176, Math.max(...s.map((t) => shirina(t, size * 1.25, true))) + 14); out.push(pole(12, y - size * 0.9, w, s.length * size * 2 + 1.5, '#fff3c9', 0.35), ...s.map((t, i) => levo(t, 18, y + size * 0.75 + i * size * 2, size * 1.25, { zhirno: true }))); y += s.length * size * 2 + size * 1.5; } else { const a = abzac(s, 12, y, 186, size); out.push(...a.chasti); y = a.niz + 1; }
    y += size * 0.9;
  }
  if (y > niz && size > 4.2) return pamyatka(nazv, razdely, { size: size - 0.1, verh, niz });
  if (y > niz) throw new Error(`${nazv}: памятка не помещается, низ ${y.toFixed(0)}`);
  return out;
}
export const listy = (...f) => () => f.map((g) => sheet(P, tekst(vSvg(g()))));
export const bezPovtorov = (L) => { for (const k of ['id', 'n', 't', 'alt']) if (new Set(L.map((x) => x[k])).size !== L.length) throw new Error(`повтор листа: ${k}`); };

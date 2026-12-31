// Раскладка листов «Задачи, 2–4 класс»: условия с местом для решения и ответы с действиями.
import { shirina } from './shirina.js';
const NA_TY = { Найдите: 'Найди', найдите: 'найди', Вычислите: 'Вычисли', вычислите: 'вычисли', Выразите: 'Вырази', выразите: 'вырази', Впишите: 'Впиши', впишите: 'впиши', Запишите: 'Запиши', запишите: 'запиши', Определите: 'Определи', определите: 'определи', Узнайте: 'Узнай', узнайте: 'узнай', Сравните: 'Сравни', сравните: 'сравни', Посчитайте: 'Посчитай', посчитайте: 'посчитай', Переведите: 'Переведи', переведите: 'переведи', Проверьте: 'Проверь', проверьте: 'проверь', Рассчитайте: 'Рассчитай', рассчитайте: 'рассчитай', Дайте: 'Дай', дайте: 'дай', Укажите: 'Укажи', укажите: 'укажи' };
/** На листе с ребёнком говорим на «ты». */
export const naTy = (s) => String(s).replace(/[А-Яа-яё]+/g, (w) => NA_TY[w] ?? w).replace(/(\d) (?=(?:км|м|см|дм|мин|ч|г|кг|ц|т|л|руб|дет|стр)(?![а-яё]))/g, '$1\u00a0');
const T = (t, x, y, size, o = {}) => ({ t, x, y, size, c: '#222', ...o });
const lin = (x1, x2, y, lw = 0.22, c = '#999') => ({ d: `M${x1} ${y}H${x2}`, m: [0, 0, 1], stroke: c, lw });
function stroki(t, w, size, zhirno) {
  const st = [''];
  for (const s of String(t).split(' ')) { const p = `${st.at(-1)} ${s}`.trim(); if (st.at(-1) && shirina(p, size, zhirno) * 1.04 > w) st.push(s); else st[st.length - 1] = p; }
  return st;
}
const abz = (out, t, x, y, w, size, o = {}) => { for (const s of stroki(t, w, size, o.zhirno)) { out.push(T(s, x, y, size, { sleva: true, ...o })); y += size * 1.35; } return y; };
const OTV = '#b30062', NIZ = 281;
function blok(z, n, otvety, size) {
  const out = []; let y = size;
  y = abz(out, `${n}. ${naTy(z.uslovie)}`, 12, y, 184, size, { zhirno: !otvety });
  if (otvety) { for (const s of z.shagi) y = abz(out, s, 18, y + 0.6, 178, size); y = abz(out, `Ответ: ${z.otvetPolnyy}`, 18, y + 0.6, 178, size, { zhirno: true, c: OTV }); return { out, h: y - size * 0.9 }; }
  const n2 = Math.max(2, Math.min(4, z.shagi.length + 1));
  return { out, h: y - size, stroki: n2 };
}
const sdvig = (e, y) => (e.t ? { ...e, y: e.y + y } : { ...e, m: [0, y, 1] });
/** Страницы: на листе столько задач, сколько помещается. */
export function listyZadach(nazv, pod, zad, otvety = false) {
  const size = otvety ? 4.8 : 5.2, VERH = pod ? 32 : 27, min = (b) => b.h + (otvety ? 5 : 4 + b.stroki * 8 + 11);
  const bl = zad.map((z, i) => blok(z, i + 1, otvety, size)), str = [[]]; let sum = VERH;
  for (const b of bl) { const h = min(b); if (str.at(-1).length && sum + h > NIZ) { str.push([]); sum = VERH; } str.at(-1).push(b); sum += h; }
  return str.map((g, k) => {
    const zag = nazv + (otvety ? ': ответы' : '') + (str.length > 1 ? `, лист ${k + 1}` : '');
    const out = [T(zag, 105, 18, shirina(zag, 7.4, true) > 180 ? 5.8 : 7.4, { zhirno: true })]; if (pod) out.push(T(otvety ? 'Проверь свои действия, пояснения и полный ответ' : pod, 105, 25.5, 4.2, { c: '#444' }));
    const zap = NIZ - VERH - g.reduce((a, b) => a + min(b), 0), dob = Math.max(0, Math.min(otvety ? 4 : 14, zap / g.length)); let y = VERH;
    g.forEach((b, i) => {
      out.push(...b.out.map((e) => sdvig(e, y))); let q = y + b.h;
      if (!otvety) { const shag = 8 + dob / (b.stroki + 1); for (let j = 1; j <= b.stroki; j++) out.push(lin(18, 194, q + j * shag)); q += b.stroki * shag + 8.5; out.push(T('Ответ:', 18, q, size, { sleva: true, zhirno: true }), lin(37, 194, q + 1, 0.28, '#555')); }
      y += min(b) + dob; if (otvety && i < g.length - 1) out.push(lin(12, 196, y - 3.4 - dob / 2, 0.15, '#ccc'));
    });
    return out;
  });
}

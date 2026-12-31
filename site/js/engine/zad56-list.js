// Раскладка листов «Задачи, 5–6 класс»: условия с местом для решения и ответы с действиями.
import { shirina } from './shirina.js';
import { naTy as obshcheeNaTy } from './zadkl-list.js';

const ESHCHE = { Примите: 'Прими', примите: 'прими', Решите: 'Реши', решите: 'реши', Выберите: 'Выбери', выберите: 'выбери' };
/** На листе с ребёнком говорим на «ты». */
export const naTy = (s) => obshcheeNaTy(String(s).replace(/[А-Яа-яё]+/g, (w) => ESHCHE[w] ?? w));

const OTV = '#b30062';
const NIZ = 280; // ниже ничего не рисуем
const VERH = 42;
const T = (t, x, y, size, o = {}) => ({ t, x, y, size, c: '#222', ...o });
const lin = (x1, x2, y, lw = 0.22, c = '#999') => ({ d: `M${x1} ${y}H${x2}`, m: [0, 0, 1], stroke: c, lw });

function stroki(t, w, size, zhirno) {
  const st = [''];
  for (const s of String(t).replace(/ ([–·:=+−]) /g, '\u00a0$1 ').split(' ')) {
    const p = st.at(-1) ? `${st.at(-1)} ${s}` : s;
    if (st.at(-1) && shirina(p, size, zhirno) * 1.04 > w) st.push(s); else st[st.length - 1] = p;
  }
  return st;
}

/** Абзац: дописывает строки в out и возвращает y следующей строки. */
function abz(out, t, x, y, w, size, o = {}) {
  for (const s of stroki(t, w, size, o.zhirno)) { out.push(T(s, x, y, size, { sleva: true, ...o })); y += size * 1.34; }
  return y;
}

/** Блок одной задачи от нуля по высоте. */
function blok(z, nomer, otvety, size) {
  const out = [];
  let y = abz(out, `${nomer}. ${naTy(z.uslovie)}`, 12, size, 184, size, { zhirno: !otvety });
  if (otvety) {
    for (const s of z.shagi) y = abz(out, s, 18, y + 0.4, 178, size);
    y = abz(out, `Ответ: ${z.otvetPolnyy}`, 18, y + 0.4, 178, size, { zhirno: true, c: OTV });
  }
  return { out, h: y - size, strok: Math.max(2, Math.min(4, z.shagi.length)) };
}

const sdvig = (e, y) => (e.t ? { ...e, y: e.y + y } : { ...e, m: [0, y, 1] });

/** Страницы листа: на странице столько задач, сколько помещается целиком. */
export function listyZad(nazv, pod, zad, otvety = false) {
  const size = otvety ? 4.6 : 4.9;
  const min = (b) => b.h + (otvety ? 5 : b.strok * 8 + 14);
  const str = [[]];
  let sum = VERH;
  for (const [i, z] of zad.entries()) {
    const b = blok(z, i + 1, otvety, size);
    const h = min(b);
    if (str.at(-1).length && sum + h > NIZ) { str.push([]); sum = VERH; }
    str.at(-1).push(b);
    sum += h;
  }
  return str.map((g, k) => {
    const zag = nazv + (otvety ? ': ответы' : '') + (str.length > 1 ? `, лист ${k + 1}` : '');
    const kegl = Math.min(7.4, 7.4 * (180 / shirina(zag, 7.4, true)));
    const out = [T(zag, 105, 17, kegl, { zhirno: true })];
    out.push(T('Имя', 12, 28, 4.6, { sleva: true }), lin(22, 128, 29, 0.25, '#555'), T('Дата', 136, 28, 4.6, { sleva: true }), lin(148, 196, 29, 0.25, '#555'));
    const poyasn = otvety ? 'Проверь свои действия, пояснения и ответ.' : pod;
    if (poyasn) out.push(T(poyasn, 105, 36, 4.6, { c: '#444' }));
    const zapas = NIZ - VERH - g.reduce((a, b) => a + min(b), 0);
    const dob = Math.max(0, Math.min(otvety ? 6 : 24, zapas / g.length));
    let y = VERH;
    g.forEach((b, i) => {
      out.push(...b.out.map((e) => sdvig(e, y)));
      if (!otvety) {
        const n = b.strok + Math.floor(dob / 8);
        const shag = 8 + (dob % 8) / n;
        let q = y + b.h;
        for (let j = 1; j <= n; j++) { q += shag; out.push(lin(18, 196, q)); }
        q += 9.5;
        out.push(T('Ответ:', 18, q, size, { sleva: true, zhirno: true }), lin(38, 196, q + 1, 0.3, '#555'));
      }
      y += min(b) + dob;
      if (otvety && i < g.length - 1) out.push(lin(12, 196, y - 2.5 - dob / 2, 0.15, '#ccc'));
    });
    return out;
  });
}

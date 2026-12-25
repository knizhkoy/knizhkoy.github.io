// Листы А4 с дробями и уравнениями: задания с местом для решения и ответы. Один набор частей идёт на экран и в PDF.
import { chasti } from './drob-pokaz.js';
import { reshit as resheniyeDrobi } from './drobi.js';
import { shirina } from './shirina.js';
import { reshit as resheniyeUravneniya } from './uravneniya.js';

const [TUSH, SER, CVET, KLETKA] = ['#222222', '#777777', '#c2185b', '#cfe0ef'];
const ok = (v) => Number(v.toFixed(2));
export const chert = (d, o) => ({ d, m: [0, 0, 1], ...o });
const linejka = (x1, x2, y) => chert(`M${ok(x1)} ${ok(y)}H${ok(x2)}`, { stroke: '#8a8a8a', lw: 0.3 });
const nadpis = (t, x, y, size, c = TUSH, zhirno = false) => ({ t, x: ok(x), y: ok(y), size, c, sleva: true, zhirno });
const vlez = (t, size, w) => ok(Math.min(size, (size * w) / shirina(t, size, true)));
export const shapka = (nazvanie, chto) => [{ t: nazvanie, x: 105, y: 18, size: vlez(nazvanie, 8.6, 184), c: TUSH }, { t: chto, x: 105, y: 25.6, size: vlez(chto, 4.6, 184), c: SER }];
const podval = { t: 'книжкой.рф', x: 190, y: 289.6, size: 3, c: SER };
const imya = (y) => [nadpis('Имя', 15, y, 4.6, SER), linejka(25, 108, y + 0.6), nadpis('Дата', 118, y, 4.6, SER), linejka(130, 195, y + 0.6)];
const porcii = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, (i + 1) * n));
/** Тетрадная сетка: cols × rows клеток по 5 мм. */
export const setka = (x, y, cols, rows, s = 5, c = KLETKA) => {
  let d = ''; for (let i = 0; i <= cols; i++) d += `M${ok(x + i * s)} ${ok(y)}v${ok(rows * s)}`; for (let i = 0; i <= rows; i++) d += `M${ok(x)} ${ok(y + i * s)}h${ok(cols * s)}`;
  return chert(d, { stroke: c, lw: 0.15 });
};
/** Строка с дробями, ужатая под ширину. */
const stroka = (ryad, x, y, size, w, o) => { const r = chasti(ryad, x, y, size, o); return r.w > w ? chasti(ryad, x, y, ok((size * w) / r.w), o) : r; };

/** Как разложить: столбцов и строк на листе, строка задания. */
const SETKI = { korotko: [3, 9, 6.6], obychno: [2, 8, 6.8], uravn: [2, 5, 6.4] };
const KOROTKO = ['sokratit', 'smeshannoe', 'nepravilnaya', 'sravnit'];
const kak = (razdel, z) => (razdel === 'uravn' ? 'uravn' : z.every((q) => KOROTKO.includes(q.vid)) ? 'korotko' : 'obychno');
const [VERH, NIZ, X0, SHIR] = [39, 285, 13, 184];

function odno(vid, q, n, x, y, w, h, size) {
  const nom = `${n})`; const out = [nadpis(nom, x, y, 4, SER)]; const x1 = x + shirina('88) ', 4) + 1.4;
  if (q.sravnit) {
    const [a, , b] = q.usl; const l = chasti([a], x1, y, size); const r = chasti([b], x1 + l.w + 15, y, size);
    return [...out, ...l.list, chert(`M${ok(x1 + l.w + 7.5 + 4.6)} ${ok(y - size * 0.34)}a4.6 4.6 0 1 0 -9.2 0a4.6 4.6 0 1 0 9.2 0`, { stroke: '#8a8a8a', lw: 0.35 }), ...r.list];
  }
  if (vid === 'uravn') return [...out, ...stroka(q.usl, x1, y, size, w - 14).list, setka(x, y + 6.4, Math.floor((w - 4) / 5), Math.floor((h - 11) / 5))];
  const tekstom = /от |числа/.test(q.usl.filter((c) => typeof c === 'string').join('')); const u = stroka(tekstom ? q.usl : [...q.usl, ' ='], x1, y, size, w - 30);
  const xl = x1 + u.w + 2.4;
  return [...out, ...u.list, ...(tekstom ? [nadpis('Ответ:', xl + 1, y, 4, SER), linejka(xl + 1 + shirina('Ответ: ', 4), x + w - 5, y + 1)] : vid === 'korotko' ? [linejka(xl, x + w - 6, y + 1)] : [])];
}

/** Решение строками: у дробей одна цепочка, у уравнений запись как в тетради. */
function reshenie(q) {
  if (q.sravnit) return [[q.usl[0], ` ${q.otv[0]} `, q.usl[2]]];
  if (q.korni !== undefined) return resheniyeUravneniya(q.primer).zapis;
  if (!q.primer) return [[...q.usl, ' = ', ...q.otv]];
  return resheniyeDrobi(q.primer).zapis;
}

/** Листы: задания и за ними ответы с решением. razdel – drobi или uravn. */
export function listyZadaniy(razdel, vse, nazvanie, chto) {
  const vid = kak(razdel, vse); const [k, r, size] = SETKI[vid]; const [w, h] = [SHIR / k, (NIZ - VERH) / r]; const nom = (l, i) => l * k * r + i + 1;
  const mesto = (i) => [X0 + (i % k) * w, VERH + Math.floor(i / k) * h];
  return porcii(vse, k * r).flatMap((c, l) => [
    [...shapka(nazvanie, chto), ...imya(34), ...c.flatMap((q, i) => { const [x, y] = mesto(i); return odno(vid, q, nom(l, i), x, y + (vid === 'uravn' ? 8 : 12), w, h, size); }), podval],
    [...shapka(`${nazvanie}: ответы`, vid === 'korotko' ? 'Сверьте после того, как всё решено' : 'С решением: сверьте не только ответ, но и ход'), ...c.flatMap((q, i) => {
      const [x, y] = mesto(i); const s = reshenie(q); let raz = vid === 'obychno' ? 5.2 : 5.8; const vysota = (m) => s.map((t) => (chasti(t, 0, 0, m).vysoko ? 2.05 : 1.4) * m);
      while (vysota(raz).reduce((a, b) => a + b, 0) > h - 6 && raz > 3) raz -= 0.1;
      const hs = vysota(raz); let yy = y + 3; const x1 = x + shirina('88) ', 4) + 1.4;
      return [...s.flatMap((t, j) => { yy += hs[j]; const itog = j === s.length - 1 || /^[a-zа-я]₁/.test(typeof t[0] === 'string' ? t[0] : ''); const y1 = yy - (hs[j] > raz * 1.6 ? raz * 0.45 : 0); return [...(j ? [] : [nadpis(`${nom(l, i)})`, x, y1, 4, SER)]), ...stroka(t, x1, y1, raz, w - 14, itog && s.length > 1 ? { zhirno: true, c: CVET } : {}).list]; })];
    }), podval],
  ]);
}

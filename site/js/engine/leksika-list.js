// Листы А4 про синонимы, антонимы и омонимы: соедини пары, запиши, словосочетания, найди лишнее, замени слово, объясни значение.
import { frazaSoSlovom, imya, nadpis, podval, porcii, shapka, vPole } from './chasti-list.js';
import { SPORNO, chisto, kuski } from './leksika.js';
import { linejka } from './fonetika-list.js';
import { shirina } from './shirina.js';

const [TUSH, SER, CVET] = ['#222222', '#777777', '#c2185b'];
const ok = (v) => Number(v.toFixed(2));
const chast = (d, o) => ({ d, m: [0, 0, 1], ...o });
const tochka = (x, y) => chast(`M${ok(x - 1.3)} ${ok(y)}a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z`, { fill: TUSH });
const bol = (t) => t[0].toUpperCase() + t.slice(1);
/** Лист и ответы к нему: risuj(часть заданий, ответы ли это, номер первого) → детали рисунка. */
const sOtvetami = (vse, na, nazvanie, chto, chtoOtvet, risuj) => porcii(vse, na).flatMap((c, l) => [false, true].map((otvet) => [
  ...shapka(otvet ? `${nazvanie}: ответы` : nazvanie, otvet ? chtoOtvet : chto), ...(otvet ? [] : imya(35)), ...risuj(c, otvet, l * na), podval]));
/** Порядок правого столбика: каждый раз другой, но у одного набора всегда одинаковый. */
const peremesh = (c) => c.map((q, i) => [((i * 7 + 3) * 5 + c.length * i * i) % (c.length * 11 + 1) + i / 100, i]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);

/** Соедини пары: слева a, справа b. Четырнадцать пар на листе. */
export const soedini = (pary, nazvanie, chto = 'Проведи линии') => sOtvetami(pary, 14, nazvanie, chto, 'Сверьте линии', (c, otvet) => {
  const p = peremesh(c); const y = (i) => 53 + i * 16.8;
  return [...c.flatMap((q, i) => [nadpis(q.a, 24, y(i), vPole(q.a, 7.4, 54)), tochka(84, y(i) - 2.2), tochka(118, y(i) - 2.2), nadpis(c[p[i]].b, 126, y(i), vPole(c[p[i]].b, 7.4, 66))]),
    ...(otvet ? c.map((_, i) => chast(`M85.6 ${ok(y(i) - 2.2)}L116.4 ${ok(y(p.indexOf(i)) - 2.2)}`, { stroke: CVET, lw: 0.6 })) : [])];
});
const odin = (q, x, y, w, otvet, size = 6.6) => {
  const a = vPole(q.a, size, w * 0.5); const x1 = x + shirina(q.a, a) + 3;
  return [nadpis(q.a, x, y, a), otvet ? nadpis(q.b, x1, y, vPole(q.b, a, x + w - x1), CVET) : linejka(x1, x + w, y + 0.8)];
};
/** Запиши к каждому слову: в два столбика (антонимы) или в один (ряд синонимов). */
export const zapishi = (vse, nazvanie, chto, kol = 2) => sOtvetami(vse, kol * 14, nazvanie, chto, kol > 1 ? 'Антонимы к словам' : 'Годятся и другие близкие слова', (c, otvet, n0) => c.flatMap((q, i) => {
  const st = Math.floor(i / 14); const x = 12 + st * 95; const y = 53 + (i % 14) * 16.8;
  return [nadpis(`${n0 + i + 1}`, x, y, 3.8, SER), ...odin(q, x + 8, y, kol > 1 ? 82 : 178, otvet, kol > 1 ? 6 : 7)];
}));
/** Словосочетание с противоположным смыслом. */
export const frazy = (pary, nazvanie) => sOtvetami(pary, 14, nazvanie, 'Замени одно слово так, чтобы смысл стал противоположным', 'Одно слово заменили антонимом', (c, otvet, n0) => c.flatMap((q, i) => {
  const y = 53 + i * 16.8; const [a, b] = [chisto(q.pa), chisto(q.pb)];
  return [nadpis(`${n0 + i + 1}`, 12, y, 3.8, SER), nadpis(a, 20, y, vPole(a, 6.8, 80)), otvet ? nadpis(b, 108, y, vPole(b, 6.8, 88), CVET) : linejka(106, 197, y + 0.8)];
}));
/** Найди лишнее слово: четыре в строке. */
export const lishnee = (vse, nazvanie) => sOtvetami(vse, 14, nazvanie, 'Три слова близки по смыслу. Зачеркни четвёртое, лишнее', 'Лишние слова зачёркнуты', (c, otvet, n0) => c.flatMap((q, i) => {
  const y = 53 + i * 16.8;
  return [nadpis(`${n0 + i + 1}`, 12, y, 3.8, SER), ...q.slova.flatMap((t, j) => { const x = 20 + j * 45; const s = vPole(t, 6.2, 42); return [nadpis(t, x, y, s), ...(otvet && t === q.l ? [chast(`M${x - 1} ${ok(y - s * 0.3)}H${ok(x + shirina(t, s) + 1)}`, { stroke: CVET, lw: 0.8 })] : [])]; })];
}));
/** Замени выделенное слово близким: { p: предложение с [словом], b: ответ }. */
export const zamena = (vse, nazvanie) => sOtvetami(vse, 11, nazvanie, 'Подбери к выделенному слову синоним и запиши его', 'Годятся и другие близкие слова', (c, otvet, n0) => c.flatMap((q, i) => {
  const y = 53 + i * 21.4;
  return [nadpis(`${n0 + i + 1}`, 12, y, 3.8, SER), ...frazaSoSlovom({ ...kuski(q.p), f: chisto(q.p) }, 20, y, 176, 6.6), ...(otvet ? [nadpis(q.b, 28, y + 8.6, vPole(q.b, 5.6, 168), CVET)] : [linejka(20, 110, y + 9.8)])];
}));
/** Объясни оба значения: пять слов на листе. */
export const znacheniya = (vse, nazvanie) => sOtvetami(vse, 5, nazvanie, 'Прочитай предложения и объясни, что значит слово в каждом', 'Можно сказать и своими словами', (c, otvet, n0) => c.flatMap((q, i) => {
  const y = 51 + i * 47.4;
  return [nadpis(`${n0 + i + 1}`, 12, y, 3.8, SER), nadpis(q.s, 20, y, 8, TUSH, true), ...[0, 1].flatMap((j) => { const yy = y + 10 + j * 17; const f = kuski(q.p[j]); return [...frazaSoSlovom({ ...f, f: chisto(q.p[j]) }, 20, yy, 176, 6), otvet ? nadpis(bol(q.z[j]), 20, yy + 7, vPole(q.z[j], 5, 172), CVET) : linejka(20, 197, yy + 8)]; })];
}));
/** Омонимы или одно многозначное слово: восемь слов на листе, спорные не берём. */
export const vidSlova = (vse, nazvanie) => sOtvetami(vse.filter((q) => !SPORNO.has(q.s)), 8, nazvanie, 'Есть у значений что-то общее? Отметь ответ галочкой', 'Общее есть – слово многозначное, общего нет – омонимы', (c, otvet, n0) => c.flatMap((q, i) => {
  const y = 51 + i * 29.6; const pole = (x, t, da) => [chast(`M${x} ${ok(y + 14.6)}h4.6v4.6h-4.6Z`, { stroke: '#555555', lw: 0.4 }), ...(otvet && da ? [chast(`M${x + 0.8} ${ok(y + 16.8)}l1.4 1.8l2.6 -4.6`, { stroke: CVET, lw: 0.9 })] : []), nadpis(t, x + 7, y + 18.6, 5, otvet && da ? CVET : TUSH)];
  return [nadpis(`${n0 + i + 1}`, 12, y, 3.8, SER), ...[0, 1].flatMap((j) => frazaSoSlovom({ ...kuski(q.p[j]), f: chisto(q.p[j]) }, 20, y + j * 8, 176, 5.8)), ...pole(20, 'омонимы', !q.mnogo), ...pole(66, 'многозначное слово', q.mnogo)];
}));

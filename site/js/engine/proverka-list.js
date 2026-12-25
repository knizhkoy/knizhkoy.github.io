// Листы А4 «Проверочное слово»: слова с пропусками, карточки, «соедини пары» и ответы. Один набор частей идёт на экран и в PDF.
import { peremeshat } from './alfavit.js';
import { linejka, sZnakom } from './fonetika-list.js';
import { znak } from './proverka.js';
import { shirina } from './shirina.js';

const [TUSH, SER, CVET] = ['#222222', '#777777', '#c2185b'];
const ok = (v) => Number(v.toFixed(2));
const chisto = (t) => t.replaceAll('\u0301', '');
const vPole = (t, size, w, zhirno = true) => Math.min(size, (size * w) / shirina(chisto(t), size, zhirno));
const nadpis = (t, x, y, size = 4.4, c = TUSH, zhirno = false) => ({ t, x: ok(x), y: ok(y), size: ok(size), c, sleva: true, zhirno });
const linii = (d) => ({ d, m: [0, 0, 1], stroke: '#b5b5b5', lw: 0.3 });
const podval = { t: 'книжкой.рф', x: 190, y: 289.6, size: 3, c: SER };
const shapka = (nazvanie, chto) => [
  { t: nazvanie, x: 105, y: 18, size: ok(vPole(nazvanie, 8.6, 184)), c: TUSH },
  { t: chto, x: 105, y: 25.6, size: ok(vPole(chto, 4.6, 184)), c: SER },
];
const imya = (y) => [nadpis('Имя', 15, y, 4.6, SER), linejka(25, 108, y + 0.6), nadpis('Дата', 118, y, 4.6, SER), linejka(130, 195, y + 0.6)];
export const porcii = (a, n) => Array.from({ length: Math.max(1, Math.ceil(a.length / n)) }, (_, i) => a.slice(i * n, (i + 1) * n));

/** Слово из словаря → «в(о)да». */
export const skobki = (q) => [...q.s].map((b, i) => (q.b.some((x) => x.i === i) ? `(${b})` : b)).join('');
export const proverki = (q) => [...new Set(q.b.map((x) => (x.slovar ? 'запомни' : x.v.map(znak).join(', '))))].join('; ');
const kuski = (t) => t.split(/[()]/).map((k, i) => ({ k, prop: i % 2 === 1 }));
const PROP = 0.62; // ширина пропуска в долях размера буквы
export const dlina = (t, size) => kuski(t).reduce((s, q) => s + (q.prop ? size * PROP : shirina(q.k, size, true)), 0);
/** Слово с пропусками: черта там, где буква в скобках. С ответом буква стоит на месте и выделена. */
export function sPropuskami(t, x, y, size, w, otvet = false) {
  const z = Math.min(size, (size * w) / (otvet ? shirina(t.replace(/[()]/g, ''), size, true) : dlina(t, size))); const out = [];
  for (const { k, prop } of kuski(t)) {
    if (prop && !otvet) { out.push({ ...linejka(x + z * 0.05, x + z * (PROP - 0.05), y + z * 0.06, '#222222') }); x += z * PROP; continue; }
    if (k.trim()) out.push(nadpis(k, x, y, z, prop ? CVET : TUSH, true));
    x += shirina(k, z, true);
  }
  return out;
}

/** Список «слово – проверочные», по 44 на листе. */
export const spisok = (slova, nazvanie, chto) => porcii(slova, 44).map((c) => [...shapka(nazvanie, chto), ...c.flatMap((q, i) => {
  const [x, y] = [12 + Math.floor(i / 22) * 95, 40 + (i % 22) * 11]; const v = proverki(q);
  return [nadpis(String(i + 1), x, y, 3.4, SER), ...sPropuskami(skobki(q), x + 7, y, 5.6, 36, true), ...sZnakom(v, x + 45, y, vPole(v, 5, 47, false), { zhirno: false })];
}), podval]);
export const otvety = (slova, nazvanie) => spisok(slova, `${nazvanie}: ответы`, 'Проверочных слов бывает несколько, подойдёт любое подходящее');

/** Слово с пропуском и строка для проверочного. */
export const propuski = (slova, nazvanie) => [...porcii(slova, 15).map((c, l) => [...shapka(nazvanie, 'Подбери проверочное слово, запиши его и только потом вставь букву'), ...imya(35),
  nadpis('Слово', 22, 45, 4.2, SER), nadpis('Проверочное слово', 88, 45, 4.2, SER),
  ...c.flatMap((q, i) => { const y = 57 + i * 15.6; return [nadpis(String(l * 15 + i + 1), 13, y, 3.8, SER), ...sPropuskami(skobki(q), 22, y, 7.6, 62), linejka(88, 197, y + 0.8)]; }), podval]), ...otvety(slova, nazvanie)];

const ugol = (i) => [12 + (i % 2) * 97, 8 + Math.floor(i / 2) * 140.5];
const SETKA = linii('M105 8V289M8 148.5H202');
/** Карточки-пятиминутки: четыре на листе, по шесть слов. */
export const kartochki = (slova, nazvanie) => [...porcii(porcii(slova, 6), 4).map((k, l) => [SETKA, ...k.flatMap((c, i) => {
  const [x, y] = ugol(i);
  return [nadpis(`${nazvanie}. Карточка ${l * 4 + i + 1}`, x + 1, y + 8, vPole(`${nazvanie}. Карточка 10`, 4.6, 84), TUSH, true), nadpis('Запиши проверочное слово и вставь букву.', x + 1, y + 15, 4, SER),
    ...c.flatMap((q, j) => { const yy = y + 30 + j * 19.5; return [...sPropuskami(skobki(q), x + 1, yy, 7, 38), linejka(x + 41, x + 86, yy + 0.8)]; })];
})]), ...otvety(slova, nazvanie)];

/** «Соедини пары»: слева слова с пропусками, справа проверочные в другом порядке. */
export const pary = (slova, nazvanie) => [...porcii(slova, 12).map((c, l) => {
  let n = 7 + l; const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  const sprava = peremeshat(c, r); const h = 236 / c.length;
  return [...shapka(nazvanie, 'Соедини слово с проверочным и вставь букву'), ...imya(35), ...c.flatMap((q, i) => {
    const y = 52 + i * h; const v = znak(sprava[i].b.find((x) => x.v.length).v[0]);
    return [...sPropuskami(skobki(q), 16, y, 7.6, 62), { d: `M${84} ${ok(y - 2.4)}a1.4 1.4 0 1 0 .01 0M${124} ${ok(y - 2.4)}a1.4 1.4 0 1 0 .01 0`, m: [0, 0, 1], fill: TUSH }, ...sZnakom(v, 132, y, vPole(v, 7.6, 62), { zhirno: false })];
  }), podval];
}), ...otvety(slova, nazvanie)];

/** Просто «вставь букву»: слова со скобками, два столбца по 14. */
export const vstav = (slova, nazvanie, chto) => porcii(slova, 28).flatMap((c) => [false, true].map((otvet) => { const n = Math.ceil(c.length / 2); const h = Math.min(18, 238 / n); return [...shapka(otvet ? `${nazvanie}: ответы` : nazvanie, otvet ? 'Сверь и исправь ошибки' : chto), ...(otvet ? [] : imya(35)), ...c.flatMap((t, i) => {
  const [x, y] = [16 + Math.floor(i / n) * 96, 50 + (i % n) * h];
  return [nadpis(String(i + 1), x, y, 3.6, SER), ...sPropuskami(t, x + 8, y, 7.6, 78, otvet)];
}), podval]; }));
/** Задания по правилам: название и что делать. */
export const PRAVILO = {
  zhi: ['ЖИ–ШИ, ЧА–ЩА, ЧУ–ЩУ', 'Вставь букву'],
  chk: ['Сочетания ЧК, ЧН, НЩ', 'Вставь мягкий знак, но только если он нужен'],
  znaki: ['Разделительные Ь и Ъ', 'Вставь мягкий или твёрдый знак'],
  shipyashchie: ['Мягкий знак после шипящих', 'Вставь мягкий знак, но только если он нужен'],
  slitno: ['НЕ, предлоги и приставки', 'Слитно: соедини дугой. Раздельно: проведи черту'],
  lovushka: ['Нужна ли здесь Т', 'Вставь букву, но только если она нужна'],
};
export const VIDY = { kartochki, propuski, pary };

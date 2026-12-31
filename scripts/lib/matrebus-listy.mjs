// Готовые листы А4 страницы «Математические ребусы»: 9 листов (по два на виды 1–3, квадраты и пирамиды, фигуры, ответы).
import { gotovyeNabory } from '../../site/js/engine/matrebus-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { P, sheet, text } from './listy.mjs';
import { naStole, vpisat } from './listy-teksta.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';

const N = gotovyeNabory();
const odin = (k) => sheet(P, tekst(vSvg(N[k].list)), false);

export const LISTY = [
  { id: 'matrebus-slova-1', r: 'raspechatat', n: 'Слова-примеры: уровень 1', alt: 'шесть простых ребусов, где буквы заменены цифрами', t: 'Слова-примеры, уровень 1', listy: () => [odin('slova1')] },
  { id: 'matrebus-slova-2', r: 'raspechatat', n: 'Слова-примеры: уровень 2', alt: 'шесть ребусов средней трудности со словами', t: 'Слова-примеры, уровень 2', listy: () => [odin('slova2')] },
  { id: 'matrebus-zvezdy-1', r: 'raspechatat', n: 'Звёздочки в столбике: уровень 1', alt: 'сложение и вычитание в столбик со звёздочками', t: 'Звёздочки, уровень 1', listy: () => [odin('zvezdy1')] },
  { id: 'matrebus-zvezdy-2', r: 'raspechatat', n: 'Звёздочки в столбике: уровень 2', alt: 'сложение, вычитание и умножение со звёздочками', t: 'Звёздочки, уровень 2', listy: () => [odin('zvezdy2')] },
  { id: 'matrebus-znaki-1', r: 'raspechatat', n: 'Расставь знаки: уровень 1', alt: 'шесть заданий на знаки +, −, · и :', t: 'Расставь знаки, уровень 1', listy: () => [odin('znaki1')] },
  { id: 'matrebus-znaki-2', r: 'raspechatat', n: 'Знаки и скобки: уровень 2', alt: 'шесть заданий со знаками и скобками', t: 'Знаки и скобки, уровень 2', listy: () => [odin('znaki2')] },
  { id: 'matrebus-kvadraty-piramidy', r: 'raspechatat', n: 'Магические квадраты и пирамиды', alt: 'три магических квадрата 3 на 3 и три числовые пирамиды', t: 'Квадраты и пирамиды', listy: () => [odin('kvadPir')] },
  { id: 'matrebus-figury', r: 'raspechatat', n: 'Фигуры вместо чисел', alt: 'шесть заданий с кругами, квадратами, треугольниками и звёздами', t: 'Фигуры вместо чисел', listy: () => [odin('kartinki')] },
  { id: 'matrebus-otvety', r: 'raspechatat', n: 'Ответы к листам ребусов', alt: 'сводный лист с ответами ко всем восьми листам заданий', t: 'Ответы ко всем листам', listy: () => [odin('otvety')] },
];

export const svgGlavnaya = () => stol(
  `${naStole(446, 196, 188, 6, odin('kvadPir'))}${naStole(100, 196, 188, -6, odin('zvezdy1'))}${naStole(272, 188, 226, 1, odin('slova1'))}${karandash(18, 336, -14, '#c2185b')}`,
);

export const svgKarty = () => {
  const s = tekst(vSvg(N.slova1.list.filter((q) => (q.m ? q.m[1] : q.y) < 190 && (q.m ? q.m[1] : q.y) > 28)));
  return `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/><g transform="translate(9.500 0) scale(.48)">${s}</g>${vpisat('Мат. ребусы', 60, 96, 10.5, 94)}${text('буквы, звёздочки, квадраты', 60, 105, 5.4, 's')}</svg>`;
};

for (const k of ['id', 'n', 't']) {
  if (new Set(LISTY.map((x) => x[k])).size !== LISTY.length) throw new Error(`повтор листа: ${k}`);
}

// Листы страницы «Таблица сложения и вычитания»: 10 наборов А4 (все позиции из задания).
import { listyTabslozh } from '../../site/js/engine/tabslozh-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { P, sheet, text } from './listy.mjs';
import { naStole, vpisat } from './listy-teksta.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';

const listy = (vid) => () => listyTabslozh(vid).map((l) => sheet(P, tekst(vSvg(l))));

export const LISTY = [
  { id: 'tablica-slozheniya-cvetnaya', r: 'raspechatat', n: 'Таблица сложения до 20 цветная', alt: 'сетка 10 на 10 с выделением перехода через десяток', t: 'Цветная таблица', listy: listy('cvet') },
  { id: 'tablica-slozheniya-cherno-belaya', r: 'raspechatat', n: 'Таблица сложения до 20 чёрно-белая', alt: 'сетка 10 на 10 для чёрно-белой печати', t: 'Чёрно-белая таблица', listy: listy('chb') },
  { id: 'tablica-slozheniya-pustaya', r: 'raspechatat', n: 'Пустая таблица сложения', alt: 'сетка 10 на 10 для заполнения', t: 'Пустая таблица', listy: listy('pustaya') },
  { id: 'tablica-slozheniya-stolbikami', r: 'raspechatat', n: 'Таблица сложения столбиками', alt: 'столбики от 2 до 9', t: 'Таблица столбиками «2 + …»', listy: listy('stolbikami') },
  { id: 'kartochki-slozhenie', r: 'raspechatat', n: 'Карточки сложения для вырезания', alt: '12 карточек, зеркальные ответы на обороте', t: 'Карточки (2 листа)', listy: listy('kartochki') },
  { id: 'primery-do-10', r: 'raspechatat', n: 'Сложение и вычитание до 10', alt: '24 задания без перехода через десяток', t: 'До 10', listy: listy('primery10') },
  { id: 'primery-do-20-perehod', r: 'raspechatat', n: 'Сложение и вычитание до 20 с переходом', alt: '24 задания с переходом через десяток', t: 'До 20 с переходом', listy: listy('primery20') },
  { id: 'zaseli-domiki', r: 'raspechatat', n: 'Засели домики: состав чисел 11–18', alt: '8 домиков с пустыми окошками', t: 'Засели домики (11–18)', listy: listy('domiki') },
  { id: 'chislovye-piramidy', r: 'raspechatat', n: 'Числовые пирамиды', alt: '6 пирамид для устного счёта', t: 'Числовые пирамиды', listy: listy('piramidy') },
  { id: 'otvety-slozhenie', r: 'raspechatat', n: 'Ответы к листам сложения', alt: 'все ответы, выделены малиновым цветом', t: 'Ответы', listy: listy('otvety') },
];

const odin = (vid) => listy(vid)()[0];

export const svgGlavnaya = () => stol(
  `${naStole(446, 196, 188, 6, odin('domiki'))}` +
  `${naStole(100, 196, 188, -6, odin('stolbikami'))}` +
  `${naStole(272, 188, 226, 1, odin('cvet'))}` +
  `${karandash(18, 336, -14, '#c2185b')}`,
);

export const svgKarty = () => {
  const s = tekst(vSvg(listyTabslozh('cvet')[0].filter((q) => (q.m ? q.m[1] : q.y) < 180 && (q.m ? q.m[1] : q.y) > 28)));
  return `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/><g transform="translate(9.500 0) scale(.48)">${s}</g>${vpisat('Таблица сложения', 60, 96, 10.5, 94)}${text('до 20 и карточки', 60, 105, 6.6, 's')}</svg>`;
};

for (const k of ['id', 'n', 't']) {
  if (new Set(LISTY.map((x) => x[k])).size !== LISTY.length) throw new Error(`повтор листа: ${k}`);
}

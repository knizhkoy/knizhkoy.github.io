// Листы страницы «Стороны горизонта»: 8 готовых листов А4.
import { listyGorizont, LISTY_VIDY } from '../../site/js/engine/gorizont-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { P, sheet } from './listy.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';
import { naStole, vpisat } from './listy-teksta.mjs';

const odin = (vid) => listyGorizont(vid).map((l) => sheet(P, tekst(vSvg(l))));

export const LISTY = [
  { id: 'roza-cvetnaya', r: 'listy', n: 'Роза сторон горизонта цветная', alt: 'памятка со сторонами горизонта и азимутом', t: 'Роза сторон, цветная', listy: () => odin('roza-cvetnaya') },
  { id: 'roza-chb', r: 'listy', n: 'Роза сторон горизонта чёрно-белая', alt: 'чёрно-белая памятка для печати', t: 'Роза сторон, чёрно-белая', listy: () => odin('roza-chb') },
  { id: 'kompas-vertushka', r: 'listy', n: 'Компас-вертушка для вырезания', alt: 'круг со шкалой и стрелка для вырезания', t: 'Компас-вертушка', listy: () => odin('kompas-vertushka') },
  { id: 'podpishi-storony', r: 'listy', n: 'Подпиши стороны горизонта', alt: 'восемь пустых рамок и короткие вопросы', t: 'Подпиши стороны', listy: () => odin('podpishi-storony') },
  { id: 'marshrut-po-kletkam', r: 'listy', n: 'Маршрут по клеткам', alt: 'план на клетках и шесть маршрутов', t: 'Маршрут по клеткам', listy: () => odin('marshrut-po-kletkam') },
  { id: 'chto-naprotiv', r: 'listy', n: 'Что напротив и какой азимут', alt: 'таблица пропусков и соединение пар', t: 'Что напротив', listy: () => odin('chto-naprotiv') },
  { id: 'solnce-v-polden', r: 'listy', n: 'Солнце в полдень и тень', alt: 'три сцены утра, полдня и вечера', t: 'Солнце в полдень', listy: () => odin('solnce-v-polden') },
  { id: 'otvety', r: 'listy', n: 'Ответы к листам «Стороны горизонта»', alt: 'ответы ко всем четырём заданиям', t: 'Ответы', listy: () => odin('otvety') },
];

export const svgGlavnaya = () => stol(
  `${naStole(446, 196, 188, 6, odin('marshrut-po-kletkam')[0])}`
  + `${naStole(100, 196, 188, -6, odin('kompas-vertushka')[0])}`
  + `${naStole(272, 188, 226, 1, odin('roza-cvetnaya')[0])}`
  + `${karandash(18, 336, -14, '#c2185b')}`,
);

export const svgKarty = () => {
  const s = tekst(vSvg(listyGorizont('roza-cvetnaya')[0].filter((q) => (q.m ? q.m[1] : q.y) < 178 && (q.m ? q.m[1] : q.y) > 34)));
  return `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#a9d5f2"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/><g transform="translate(9.5 0) scale(.48)">${s}</g>${vpisat('Стороны горизонта', 60, 96, 9.8, 94)}</svg>`;
};

for (const k of ['id', 'n', 't']) if (new Set(LISTY.map((x) => x[k])).size !== LISTY.length) throw new Error(`повтор листа: ${k}`);
if (LISTY.length !== LISTY_VIDY.length) throw new Error('не совпадает число листов');

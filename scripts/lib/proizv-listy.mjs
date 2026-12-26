// Листы страницы «Производственный календарь 2027»: те же, что собирает сама страница, только готовые.
import { listyProizv } from '../../site/js/engine/proizv-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { L, P, sheet, text } from './listy.mjs';
import { naStole, vpisat } from './listy-teksta.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';

const listy = (...nastr) => () => nastr.flatMap((n) => listyProizv(n).map((l) => sheet(n.vid === 'albom' ? L : P, tekst(vSvg(l)))));
const po = (n, vid, klyuch) => Array.from({ length: n }, (_, i) => ({ vid, [klyuch]: i + 1 }));
const I = 'proizvodstvennyy-kalendar-2027';
export const LISTY = [
  { id: `${I}-a4`, r: 'raspechatat', n: 'Производственный календарь 2027', alt: 'весь год на листе А4, цветной', t: 'На листе А4, цветной', listy: listy({ vid: 'god' }) },
  { id: `${I}-cherno-belyy`, r: 'raspechatat', n: 'Производственный календарь 2027 чёрно-белый', alt: 'весь год на листе А4', t: 'На листе А4, чёрно-белый', listy: listy({ vid: 'god', cvet: false }) },
  { id: `${I}-albomnyy`, r: 'raspechatat', n: 'Производственный календарь 2027 альбомный', alt: 'весь год на листе А4 поперёк', t: 'Альбомный, А4', listy: listy({ vid: 'albom' }) },
  { id: `${I}-normy`, r: 'raspechatat', n: 'Нормы рабочего времени 2027', alt: 'таблица по месяцам, кварталам и полугодиям, два листа', t: 'Нормы часов, 2 листа', listy: listy({ vid: 'normy' }) },
  { id: `${I}-po-kvartalam`, r: 'raspechatat', n: 'Производственный календарь 2027 по кварталам', alt: 'четыре листа, крупно', t: 'По кварталам, 4 листа', listy: listy(...po(4, 'kvartal', 'kvartal')) },
  { id: `${I}-po-mesyacam`, r: 'raspechatat', n: 'Производственный календарь 2027 по месяцам', alt: '12 листов, дни, нормы и место для записей', t: 'По месяцам, 12 листов', listy: listy(...po(12, 'mesyac', 'mesyac')) },
  { id: `${I}-shestidnevka`, r: 'raspechatat', n: 'Производственный календарь 2027 для шестидневной недели', alt: '299 рабочих дней, на листе А4', t: 'Для шестидневной недели', listy: listy({ vid: 'god', nedelya: 6 }) },
  { id: 'vyhodnye-i-prazdniki-2027', r: 'raspechatat', n: 'Как отдыхаем в 2027 году', alt: 'выходные и праздничные дни на листе А4', t: 'Как отдыхаем в 2027 году', listy: listy({ vid: 'otdyh' }) },
];
const odin = (n) => listy(n)()[0];
export const svgGlavnaya = () => stol(`${naStole(446, 196, 188, 6, odin({ vid: 'normy' }))}${naStole(100, 196, 188, -6, odin({ vid: 'otdyh' }))}${naStole(272, 188, 226, 1, odin({ vid: 'god' }))}${karandash(18, 336, -14, '#c2185b')}`);
/** Карточка каталога: май с выходными и нормой. */
export const svgKarty = () => {
  const s = tekst(vSvg(listyProizv({ vid: 'mesyac', mesyac: 5 })[0].filter((q) => (q.m ? q.m[1] : q.y) < 176 && (q.m ? q.m[1] : q.y) > 28)));
  return `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/><g transform="translate(9.500 0) scale(.48)">${s}</g>${vpisat('Рабочие дни 2027', 60, 96, 10.5, 94)}${text('нормы и выходные', 60, 105, 6.6, 's')}</svg>`;
};
for (const k of ['id', 'n', 't']) if (new Set(LISTY.map((x) => x[k])).size !== LISTY.length) throw new Error(`повтор листа: ${k}`);

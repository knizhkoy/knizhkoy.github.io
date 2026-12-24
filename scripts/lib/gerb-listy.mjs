// Готовые листы страниц «Герб семьи» и «Герб класса»: гербы, пустые щиты, знаки по группам. Печатает scripts/make-gerb.mjs.
import { dannye, PUSTYE } from './gerb.mjs';
import { listok } from './stol.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { H, listZnacheniy, obrazec, sobrat, stroki, vSvg, W } from '../../site/js/engine/gerb.js';

export const D = JSON.parse(JSON.stringify(dannye()));
export const STRANICY = {
  semya: { papka: 'gerb-semi', nazvanie: 'Герб нашей семьи', pusto: ['Герб семьи', 84], slovo: 'Герб семьи' },
  klass: { papka: 'gerb-klassa', nazvanie: 'Герб нашего класса', pusto: ['Герб', 46, 'класса'], slovo: 'Герб класса' },
};
const PUSTO = JSON.parse(JSON.stringify(PUSTYE));

/** Герб и лист «Что значит наш герб». */
export function gotovyy(tema, id, cvetno) {
  const o = { nazvanie: STRANICY[tema].nazvanie, bukva: '', ...D.gotovye[tema][id][1], tema, cvetno };
  return [sobrat(D, o), listZnacheniy(D, o)];
}
const STROKA = '#9aa1ab';
const liniya = (d, lw = 0.4, stroke = STROKA) => ({ d, m: [0, 0, 1], stroke, lw });
const sleva = (t, x, y, size) => ({ t, x, y, size, sleva: true });
const poseredine = (t, x, y, size) => sleva(t, x - shirina(t, size) / 2, y, size);
/** Второй лист к пустому щиту: в квадрате рисуют цвет или знак, рядом пишут, что он значит. */
const RASSKAZ = [
  { t: 'Что значит наш герб', x: W / 2, y: 30, size: 11 },
  poseredine('В квадрате нарисуйте цвет или знак, рядом напишите, что он значит.', W / 2, 40, 5),
  ...Array.from({ length: 6 }, (_, i) => 50 + i * 33).flatMap((y) => [liniya(`M20 ${y}H46V${y + 26}H20Z`, 0.7, '#222222'), liniya(`M54 ${y + 11}H190M54 ${y + 24}H190`)]),
  sleva('Наш девиз:', 20, 262, 7),
  liniya('M56 263H190M20 277H190'),
];
/** Слова названия и линейка, на которой пишут фамилию или номер класса. */
function nadpis(kuski) {
  const [size, y, zazor] = [13, 28, 4];
  const shir = kuski.map((q) => (typeof q === 'number' ? q : shirina(q, size, true)));
  let x = (W - shir.reduce((a, b) => a + b) - zazor * (kuski.length - 1)) / 2;
  return kuski.map((q, i) => { const o = typeof q === 'number' ? liniya(`M${x} ${y + 1.5}H${x + q}`, 0.5, '#222222') : { t: q, x: x + shir[i] / 2, y, size }; x += shir[i] + zazor; return o; });
}
export const pustoy = (tema, id) => [[...sobrat(D, { ...PUSTO[id][1], nazvanie: 'Герб', tema, cvetno: false }).slice(0, -1), ...nadpis(STRANICY[tema].pusto)], RASSKAZ];
export const IMENA_PUSTYH = Object.fromEntries(Object.entries(PUSTO).map(([id, [n]]) => [id, n]));

/** Знаки одной группы, чтобы вырезать и наклеить: до 12 крупных на листе, 13–15 чуть мельче. */
export function listyZnakov(gruppa, cvetno) {
  const idy = D.gruppy[gruppa].idy.filter((z) => z !== 'bukva');
  const listov = idy.length > 15 ? 2 : 1;
  const na1 = Math.ceil(idy.length / listov);
  const ryadov = Math.max(4, Math.ceil(na1 / 3));
  const [sh, vys] = [(W - 24) / 3, (H - 58) / ryadov];
  return Array.from({ length: listov }, (_, l) => [
    { t: `Знаки для герба: ${D.gruppy[gruppa].n.toLowerCase()}`, x: W / 2, y: 26, size: 9 },
    ...idy.slice(l * na1, (l + 1) * na1).flatMap((z, i) => {
      const [x, y] = [12 + sh * ((i % 3) + 0.5), 34 + vys * Math.floor(i / 3)];
      const { n, s } = D.figury[z];
      const smysl = stroki(s, 4, sh - 4);
      const mesto = vys - 8 - smysl.length * 4.8;
      return [...obrazec(D, { z }, x, y + mesto / 2, Math.min(sh - 8, mesto - 2), cvetno, 0.8), { t: n, x, y: y + mesto + 4.4, size: 5 }, ...smysl.map((t, j) => poseredine(t, x, y + mesto + 9.4 + j * 4.8, 4))];
    }),
  ]);
}

/** Общий стиль листов (text { … }) сильнее атрибутов, поэтому цвет и край слов пишем стилем. */
const stilem = (svg) => svg.replace(/<text ([^>]*)>/g, (m, a) => `<text ${a} style="fill:${a.match(/ fill="([^"]+)"/)[1]};text-anchor:${a.includes('text-anchor') ? 'middle' : 'start'}">`);
export const svgLista = (list, cvetno, razmer) => `<svg xmlns="http://www.w3.org/2000/svg" ${razmer} viewBox="0 0 ${W} ${H}" style="font-family:PT"><rect width="${W}" height="${H}" fill="#fff"/>${stilem(vSvg(list, cvetno))}</svg>`;
/** Листы на столе для главной картинки: [герб, x, y, ширина, угол, цветной ли]. */
const NA_STOLE = {
  semya: [['medvedi', 86, 184, 164, -8, false], ['smelaya', 454, 186, 164, 7, true], ['druzhnaya', 270, 178, 206, -2, true]],
  klass: [['matematiki', 86, 186, 164, -8, false], ['klass-5', 454, 184, 164, 7, true], ['druzhnyy', 270, 178, 206, -2, true]],
};
export const seredina = (tema) => NA_STOLE[tema].map(([id, x, y, w, ug, cvetno]) => { const h = (w * H) / W; return listok(x, y, w, h, ug, `<g transform="translate(${-w / 2} ${-h / 2})">${svgLista(gotovyy(tema, id, cvetno)[0], cvetno, `width="${w}" height="${h}"`)}</g><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="none" stroke="#8a7a5c" stroke-width=".5"/>`); }).join('');
/** Карандаши на столе: место, угол, цвет. */
export const KARANDASHI = [[14, 342, -6, '#e0354a'], [196, 344, 3, '#4a86c8'], [392, 342, -5, '#6bb36b'], [150, 14, 4, '#f2b632', 60]];

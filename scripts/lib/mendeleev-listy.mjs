// Листы страницы «Таблица Менделеева»: рисует движок mendeleev-list.js, большая таблица – та же длинная, разрезанная на четыре листа.
import { listyMendeleev } from '../../site/js/engine/mendeleev-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { L, P, sheet, text } from './listy.mjs';
import { naStole, vpisat } from './listy-teksta.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, listok, stol } from './stol.mjs';

const listy = (n) => listyMendeleev(n).map((l) => sheet(/aya$/.test(n.vid) ? L : P, tekst(vSvg(l))));
/** Четыре листа: у левых полоса под клей справа, у верхних – снизу. */
function bolshaya() {
  const [X, Y, A, B] = [7, 6, 284, 193]; const vse = tekst(vSvg(listyMendeleev({ vid: 'dlinnaya' })[0])); const m = 1.92; const [w, h] = [281 / m, 192 / m];
  return [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => {
    const [x, y] = [i ? X + A - w : X, j ? Y + B - h : Y]; const [kx, ky] = [8 + (X + A - w - X) * m, 8 + (Y + B - h - Y) * m];
    return sheet(L, `<svg x="8" y="8" width="281" height="192" viewBox="${x.toFixed(3)} ${y.toFixed(3)} ${w.toFixed(3)} ${h.toFixed(3)}">${vse}</svg>${i ? '' : `<path class="cut" d="M${kx.toFixed(2)} 3V205"/>`}${j ? '' : `<path class="cut" d="M3 ${ky.toFixed(2)}H293"/>`}${text(`лист ${i + j * 2 + 1}${i && j ? '' : ', отрезать по пунктиру и наклеить на соседний'}`, 12, 205.6, 3, 's l')}`);
  });
}
const I = 'tablica-mendeleeva';
export const LISTY = [
  { id: `${I}-a4`, r: 'raspechatat', n: 'Таблица Менделеева А4', alt: 'длинная форма, цветная, все 118 элементов', t: 'Длинная, цветная', listy: () => listy({ vid: 'dlinnaya' }) },
  { id: `${I}-cherno-belaya`, r: 'raspechatat', n: 'Таблица Менделеева чёрно-белая', alt: 'длинная форма на листе А4', t: 'Длинная, чёрно-белая', listy: () => listy({ vid: 'dlinnaya', chb: true }) },
  { id: `${I}-korotkaya`, r: 'raspechatat', n: 'Таблица Менделеева, короткая форма', alt: 'восемь групп, цветная, лист А4', t: 'Короткая, цветная', listy: () => listy({ vid: 'korotkaya' }) },
  { id: `${I}-korotkaya-cherno-belaya`, r: 'raspechatat', n: 'Таблица Менделеева, короткая форма, чёрно-белая', alt: 'восемь групп, лист А4', t: 'Короткая, чёрно-белая', listy: () => listy({ vid: 'korotkaya', chb: true }) },
  { id: `${I}-bolshaya`, r: 'raspechatat', n: 'Большая таблица Менделеева на стену', alt: 'четыре листа А4, склеить', t: 'Большая, из 4 листов', listy: bolshaya },
  { id: 'himicheskie-elementy-spisok', r: 'raspechatat', n: 'Список химических элементов', alt: 'знак, название и чтение, лист А4', t: 'Знаки, названия и чтение', listy: () => listy({ vid: 'nazvaniya' }) },
  { id: 'himicheskie-elementy-kartochki', r: 'raspechatat', n: 'Карточки «Химические элементы»', alt: 'сорок главных элементов, знак и название на обороте', t: 'Карточки, 40 элементов', listy: () => listy({ vid: 'kartochki' }) },
  { id: `${I}-pustaya`, r: 'raspechatat', n: 'Пустая таблица Менделеева', alt: 'вписать знаки и названия, лист А4', t: 'Пустая, заполнить самим', listy: () => listy({ vid: 'dlinnaya', chb: true, pusto: true }) },
];
export const lezha = (x, y, w, ug, svg) => listok(x, y, w, w * 210 / 297, ug, `<g transform="translate(${-w / 2} ${-w * 105 / 297}) scale(${w / 297})">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`);
export const svgGlavnaya = () => stol(`${naStole(444, 142, 176, 6, listy({ vid: 'nazvaniya' })[0])}${naStole(92, 262, 190, -6, listy({ vid: 'korotkaya' })[0])}${lezha(232, 146, 392, -2, listy({ vid: 'dlinnaya' })[0])}${karandash(330, 318, -12, '#c2185b')}`);
/** Карточка каталога: четыре знакомых клетки. */
export const svgKarty = () => `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${[['1', 'H', 'водород', '#fff7d9'], ['8', 'O', 'кислород', '#fff7d9'], ['26', 'Fe', 'железо', '#d3e6f7'], ['79', 'Au', 'золото', '#d3e6f7']].map(([n, z, t, c], i) => { const [x, y] = [16 + (i % 2) * 45, 15 + Math.floor(i / 2) * 37]; return `<rect x="${x}" y="${y}" width="43" height="35" fill="${c}" stroke="#555" stroke-width=".7"/>${text(n, x + 3, y + 7.6, 6.6, 'l')}${text(z, x + 21.5, y + 24, 21)}${text(t, x + 21.5, y + 31.6, 6, '')}`; }).join('')}${vpisat('Таблица Менделеева', 60, 98.6, 10, 94)}${text('длинная и короткая', 60, 106.6, 6.4, 's')}</svg>`;
for (const k of ['id', 'n', 't']) if (new Set(LISTY.map((x) => x[k])).size !== LISTY.length) throw new Error(`повтор листа: ${k}`);

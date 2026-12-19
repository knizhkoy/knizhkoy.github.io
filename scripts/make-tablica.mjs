// Таблица умножения — site/shablony/tablica-umnozheniya/. Запуск: node scripts/make-tablica.mjs (нужен Edge).
import { P, L, pic, text, sheet, publish, fillCards } from './lib/listy.mjs';
import { composeMiniBook8 } from '../site/js/engine/compose.js';
import { planMiniBook8 } from '../site/js/engine/layouts.js';

const DIR = 'site/shablony/tablica-umnozheniya/';
const COLOR = { 2: '#ffd9dd', 3: '#ffe3b8', 4: '#fff3ae', 5: '#dff0c8', 6: '#c9ecdd', 7: '#cfe9f7', 8: '#d9dcf7', 9: '#eed8f3' };
const left = ' style="text-anchor:start"';
const right = ' style="text-anchor:end"';
const TEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Восемь столбцов «на 2» … «на 9» на альбомном листе. cell(n, k, x, y, ширина) рисует строку. */
const columns = (title, cell, color = true) => {
  const w = 66;
  const h = 82;
  return sheet(L, text(title, 148.5, 17, 10) + [2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => {
    const x = 12 + (i % 4) * 69;
    const y = 24 + Math.floor(i / 4) * 86;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fff" stroke="#333" stroke-width=".5"/><path d="M${x} ${y + 11} V${y + 3} a3 3 0 0 1 3 -3 H${x + w - 3} a3 3 0 0 1 3 3 V${y + 11} Z" fill="${color ? COLOR[n] : '#fff'}" stroke="#333" stroke-width=".5"/>` +
      text(`на ${n}`, x + w / 2, y + 8, 6.6) + TEN.map((k, j) => cell(n, k, x, y + 18 + j * 6.9, w)).join('');
  }).join(''));
};
const full = columns('Таблица умножения', (n, k, x, y, w) => text(`${n} × ${k} =`, x + w / 2 + 5, y, 6, 'r', right) + text(n * k, x + w / 2 + 8, y, 6, 'b', left));
const both = columns('Таблица умножения и деления', (n, k, x, y) => text(`${n} × ${k} = <tspan font-weight="700">${n * k}</tspan>`, x + 4, y, 5, 'r', left) + text(`${n * k} : ${n} = <tspan font-weight="700">${k}</tspan>`, x + 35, y, 5, 'r', left));
const empty = columns('Впиши ответы', (n, k, x, y, w) => text(`${n} × ${k} =`, x + w / 2 + 5, y, 6, 'r', right) + `<path class="rule" d="M${x + w / 2 + 8} ${y + 0.8} h14"/>`, false);

/** Таблица Пифагора 10 × 10. */
const square = (filled) => {
  const c = 16.6;
  const x0 = 13;
  const y0 = 44;
  const at = (i) => i * c;
  let s = text(filled ? 'Таблица Пифагора' : 'Заполни таблицу', 105, 24, 12) + text(filled ? 'Найди строку и столбец: ответ там, где они встретятся' : 'В каждой клетке — число слева, умноженное на число сверху', 105, 34, 5, 's');
  for (let r = 0; r <= 10; r++) {
    for (let q = 0; q <= 10; q++) {
      const head = !r || !q;
      const v = head ? r || q || '×' : r * q;
      s += `<rect x="${x0 + at(q)}" y="${y0 + at(r)}" width="${c}" height="${c}" fill="${head ? '#ffd200' : r === q ? '#cfe9f7' : '#fff'}" stroke="#333" stroke-width=".4"/>` + (head || filled ? text(v, x0 + at(q) + c / 2, y0 + at(r) + c / 2 + 2.5, 7, head || r === q ? 'b' : 'r') : '');
    }
  }
  return sheet(P, s + text(filled ? 'На голубой дорожке числа, умноженные сами на себя' : 'Голубая дорожка: число умножаем само на себя', 105, 244, 5, 's') + pic('filin', 88, 248, 32));
};

/* ---------- книжка из одного листа ---------- */
const W = 74.25;
const H = 105;
const pg = (inner) => `<svg class="sheet" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>${inner}</svg>`;
const colPage = (n, no) => pg(`<rect x="7" y="7" width="${W - 14}" height="13" rx="3" fill="${COLOR[n]}" stroke="#333" stroke-width=".4"/>` + text(`Умножаем на ${n}`, W / 2, 15.8, 6.4) + TEN.map((k, j) => text(`${n} × ${k} =`, W / 2 + 6, 29 + j * 7.4, 6.2, 'r', right) + text(n * k, W / 2 + 9, 29 + j * 7.4, 6.2, 'b', left)).join('') + text(no, W / 2, 101, 3, 's'));
const two = (no) => pg([2, 3].map((n, i) => {
  const x = 6 + i * 32;
  return `<rect x="${x}" y="7" width="30" height="13" rx="3" fill="${COLOR[n]}" stroke="#333" stroke-width=".4"/>` + text(`на ${n}`, x + 15, 15.8, 6.4) + TEN.map((k, j) => text(`${n} × ${k} = <tspan font-weight="700">${n * k}</tspan>`, x + 1.5, 29 + j * 7.4, 4.9, 'r', left)).join('');
}).join('') + text(no, W / 2, 101, 3, 's'));
const cover = pg(text('Таблица', W / 2, 18, 9) + text('умножения', W / 2, 27, 9) + pic('filin', 12, 32, 50) + text('Имя', 9, 95, 3.6, 's', left) + '<path class="rule" d="M18 95.6 H66"/>');
const book = [cover, two(2), ...[4, 5, 6, 7, 8, 9].map((n, i) => colPage(n, i + 3))];

const KNIZHKA = 'knizhka-tablica-umnozheniya';
await publish(DIR, {
  'tablica-umnozheniya': [full],
  'tablica-umnozheniya-i-deleniya': [both],
  'tablica-pifagora': [square(true)],
  'tablica-umnozheniya-pustaya': [empty, square(false)],
  [KNIZHKA]: book,
}, process.argv[2], {
  // Восемь страниц книжки раскладываем на один лист А4, а на картинке показываем все по порядку.
  [KNIZHKA]: {
    pdf: async (bytes) => (await composeMiniBook8(bytes, planMiniBook8(8), { guides: true })).bytes,
    show: (list) => `<div style="display:grid;grid-template-columns:repeat(4,150px);gap:8px">${list.map((s) => s.replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="150" height="212"')).join('')}</div>`,
  },
});
fillCards(`${DIR}index.html`, {
  listy: [
    [KNIZHKA, 'Книжка-малышка «Таблица умножения»', 'один лист А4', 'Складывается в маленькую книжку на 8 страниц: помещается в карман и в пенал. Столбцы от 2 до 9.'],
    ['tablica-umnozheniya', 'Таблица умножения', 'цветная, лист А4', 'Восемь столбцов от 2 до 9, в каждом десять строк. Повесить над столом.'],
    ['tablica-umnozheniya-i-deleniya', 'Умножение и деление', 'цветная, лист А4', 'Рядом с каждым примером на умножение — пример на деление.'],
    ['tablica-pifagora', 'Таблица Пифагора', 'лист А4', 'Квадрат 10 × 10: ответ там, где встретятся строка и столбец.'],
    ['tablica-umnozheniya-pustaya', 'Пустая таблица: впиши ответы', '2 листа', 'Столбцы без ответов и пустой квадрат. Проверить себя после того, как выучил.'],
  ],
}, 'распечатать бесплатно');
console.log('  карточки обновлены');

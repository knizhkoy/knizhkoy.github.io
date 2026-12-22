// Прописи для дошкольников — site/shablony/propisi/. Запуск: node scripts/make-propisi.mjs (нужен Edge).
// Буквы одной линией — site/js/propisi-bukvy.js (те же, что в прописи со своим именем на странице).
import { P, pic, text, sheet, trace as word, publish, fillCards } from './lib/listy.mjs';
import { ART } from './lib/propisi-art.mjs';
import { GLYPHS, wordWidth } from '../site/js/propisi-bukvy.js';

const LEFT = 15;
const WIDTH = 180;
const guides = (y, h) => `<path d="M${LEFT} ${y} h${WIDTH} M${LEFT} ${y + h} h${WIDTH}" stroke="#9fc3dd" stroke-width=".3" fill="none"/>`;
/** Строчка одинаковых букв; part — какую часть строки занять, дальше ребёнок пишет сам. */
const row = (ch, y, h, part = 1) => {
  const w = (GLYPHS[ch][0] * h) / 100;
  const step = Math.max(w + 7, 15);
  const n = Math.floor((WIDTH * part + step - w) / step);
  return guides(y, h) + Array.from({ length: n }, (_, i) => word(ch, LEFT + 1 + i * step, y, h)).join('');
};

const art = (name, x, y, size) => pic(ART[name] ?? name, x, y, size, 'line');

/* ---------- буквы: по три на листе ---------- */
const WORDS = [
  ['А', 'АВТОБУС', 'avtobus'], ['Б', 'БОТИНКИ', 'botinki'], ['В', 'ВАРЕЖКА', 'varezhka'],
  ['Г', 'ГРУША', 'grusha'], ['Д', 'ДОМ', 'domoy'], ['Е', 'ЕДА', 'obed'],
  ['Ё', 'ЁЛКА', 'elka'], ['Ж', 'ЖУК', 'zhuk'], ['З', 'ЗВЕЗДА', 'zvezda'],
  ['И', 'ИГЛА', 'igla'], ['Й', 'ЙОГУРТ', 'yogurt'], ['К', 'КОШКА', 'koshka'],
  ['Л', 'ЛИМОН', 'limon'], ['М', 'МЯЧ', 'myach'], ['Н', 'НОТА', 'nota'],
  ['О', 'ОГУРЕЦ', 'ogurec'], ['П', 'ПОДАРОК', 'podarok'], ['Р', 'РЫБА', 'ryba'],
  ['С', 'СОБАКА', 'sobaka'], ['Т', 'ТЫКВА', 'tykva'], ['У', 'УТКА', 'utka'],
  ['Ф', 'ФИЛИН', 'filin'], ['Х', 'ХЛЕБ', 'hleb'], ['Ц', 'ЦВЕТЫ', 'n6'],
  ['Ч', 'ЧАСЫ', 'krug'], ['Ш', 'ШАПКА', 'shapka'], ['Щ', 'ЩЁТКА', 'shchetka'],
  ['Ъ', 'СЪЕЛ', 'ogryzok'], ['Ы', 'СЫР', 'syr'], ['Ь', 'МЕДВЕДЬ', 'medved'],
  ['Э', 'ЭСКИМО', 'eskimo'], ['Ю', 'ЮБКА', 'yubka'], ['Я', 'ЯБЛОКО', 'yabloko'],
];
const letterBlock = ([ch, w, art1], y) => {
  const x = 100;
  const h = Math.min(15, ((LEFT + WIDTH - x) * 100) / wordWidth(w));
  const inside = w[0] !== ch;
  const at = x + ((wordWidth(w.slice(0, w.indexOf(ch))) + 24) * h) / 100;
  return word(ch, LEFT + 2, y + 6, 30, false) + art(art1, 56, y, 38) + word(w, x, y + 21 - h / 2, h) +
    (inside ? word(ch, at, y + 21 - h / 2, h, false, 1.2) + text(`буква ${ch} ${w.endsWith(ch) ? 'в конце' : 'внутри'} слова`, x, y + 38, 4.4, 's', ' style="text-anchor:start"') : '') +
    row(ch, y + 46, 12, 0.58) + row(ch, y + 66, 12, 0.2);
};
const letters = Array.from({ length: 11 }, (_, i) => sheet(P, WORDS.slice(i * 3, i * 3 + 3).map((w, j) => letterBlock(w, 13 + j * 90)).join('')));

/* ---------- цифры: по пять на листе ---------- */
const digit = (n, y) => {
  const balls = Array.from({ length: n }, (_, i) => `<circle cx="${62 + (i % 5) * 16}" cy="${y + (n > 5 ? 7 + Math.floor(i / 5) * 16 : 15)}" r="6" fill="#fff" stroke="#222" stroke-width=".7"/>`).join('');
  return word(String(n), LEFT + 4, y, 30, false) + `<rect x="52" y="${y - 2}" width="84" height="34" rx="4" fill="none" stroke="#999" stroke-width=".4"/>` + (n ? balls : text('пусто', 94, y + 17, 6, 's')) + row(String(n), y + 37, 11, 0.75);
};
const digits = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 0]].map((list) => sheet(P, list.map((n, i) => digit(n, 14 + i * 54)).join('')));

/* ---------- линии ---------- */
/** Точка — откуда начинать. */
const starts = (d) => [...d.matchAll(/M([\d.]+) ([\d.]+)/g)].map(([, x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#222"/>`).join('');
const track = (d, y, h) => guides(y, h) + starts(d) + `<path d="${d}" fill="none" stroke="#777" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.8 2.2"/>`;
const many = (n, step, f) => Array.from({ length: n }, (_, i) => f(LEFT + 2 + i * step)).join(' ');
const lineRows = (y0, list) => list.map((f, i) => { const y = y0 + i * 38; return track(f(y), y, 22); }).join('');
const lines = [
  sheet(P, text('Палочки и заборчики', 105, 18, 10) + text('точка показывает, откуда начинать', 105, 25, 4.4, 's') + lineRows(30, [
    (y) => many(18, 10.3, (x) => `M${x} ${y} v22`),
    (y) => many(9, 20.5, (x) => `M${x} ${y + 11} h13`),
    (y) => many(15, 12, (x) => `M${x} ${y + 22} l9 -22`),
    (y) => `M${LEFT} ${y + 22} ` + many(9, 20, () => 'l10 -22 l10 22').trim(),
    (y) => `M${LEFT} ${y + 22} ` + many(9, 20, () => 'v-22 h10 v22 h10').trim(),
    (y) => many(7, 26, (x) => `M${x} ${y} h20 v22 h-20 Z`),
  ])),
  sheet(P, text('Волны, круги и петли', 105, 18, 10) + text('точка показывает, откуда начинать', 105, 25, 4.4, 's') + lineRows(30, [
    (y) => `M${LEFT} ${y + 11} ` + many(6, 30, () => 'c5 -15 10 -15 15 0 c5 15 10 15 15 0').trim(),
    (y) => `M${LEFT} ${y} ` + many(9, 20, () => 'c0 29 20 29 20 0').trim(),
    (y) => `M${LEFT} ${y + 22} ` + many(9, 20, () => 'c0 -29 20 -29 20 0').trim(),
    (y) => many(7, 26, (x) => `M${x + 11} ${y} c-15 0 -15 22 0 22 c15 0 15 -22 0 -22`),
    (y) => `M${LEFT} ${y + 22} ` + many(9, 20, () => 'c16 0 18 -22 8 -22 c-10 0 -8 22 12 22').trim(),
    (y) => many(6, 30, (x) => `M${x + 12} ${y + 22} c-26 -14 -10 -28 0 -14 c10 -14 26 0 0 14`),
  ])),
];
const blank = [false, true].map((middle) => sheet(P, Array.from({ length: 11 }, (_, i) => guides(18 + i * 24, 14) + (middle ? `<path d="M${LEFT} ${25 + i * 24} h${WIDTH}" stroke="#cfe0ec" stroke-width=".3" stroke-dasharray="2 1.6"/>` : '')).join('')));

await publish('site/shablony/propisi/', {
  'propisi-bukvy': letters,
  'propisi-cifry': digits,
  'propisi-linii': lines,
  'propisi-pustye-strochki': blank,
}, process.argv[2]);
fillCards('site/shablony/propisi/index.html', {
  listy: [
    ['propisi-bukvy', 'Весь алфавит покороче', '5–7 лет, 11 листов', 'Все 33 печатные буквы, по три на листе. К каждой букве картинка-раскраска и слово.'],
    ['propisi-cifry', 'Цифры на двух листах', '4–7 лет, 2 листа', 'Цифра, кружочки для счёта и строчка, где цифру обводят по пунктиру.'],
    ['propisi-linii', 'Линии и узоры', '3–5 лет, 2 листа', 'Палочки, заборчики, волны, круги, петли и сердечки. Подготовка руки к письму.'],
    ['propisi-pustye-strochki', 'Пустые строчки', '2 листа', 'Строчки высотой 14 мм: на одном листе две линии, на другом ещё и бледная посередине.'],
    ['../detskiy-sad/dorozhki-dlya-ruki', 'Дорожки для руки', '4–6 лет, один лист', 'Проведи зайку к морковке: прямая, волна, зигзаг и петли.'],
  ],
}, 'распечатать бесплатно');
console.log('  карточки обновлены');

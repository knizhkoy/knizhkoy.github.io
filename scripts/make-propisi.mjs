// Прописи для дошкольников — site/shablony/propisi/. Запуск: node scripts/make-propisi.mjs (нужен Edge).
// Буквы одной линией — site/js/propisi-bukvy.js (те же, что в прописи со своим именем на странице).
import { P, pic, text, sheet, publish, fillCards } from './lib/listy.mjs';
import { GLYPHS, placeWord, wordWidth } from '../site/js/propisi-bukvy.js';

const LEFT = 15;
const WIDTH = 180;
const guides = (y, h) => `<path d="M${LEFT} ${y} h${WIDTH} M${LEFT} ${y + h} h${WIDTH}" stroke="#9fc3dd" stroke-width=".3" fill="none"/>`;
const word = (w, x, y, h, dash = true, weight = dash ? 0.7 : 1.8) =>
  placeWord(w).map((g) => `<path transform="translate(${(x + (g.x * h) / 100).toFixed(2)} ${y}) scale(${h / 100})" d="${g.d}" fill="none" stroke="${dash ? '#777' : '#222'}" stroke-width="${(weight * 100) / h}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${160 / h} ${200 / h}"` : ''}/>`).join('');
/** Строчка одинаковых букв; part — какую часть строки занять, дальше ребёнок пишет сам. */
const row = (ch, y, h, part = 1) => {
  const w = (GLYPHS[ch][0] * h) / 100;
  const step = Math.max(w + 7, 15);
  const n = Math.floor((WIDTH * part + step - w) / step);
  return guides(y, h) + Array.from({ length: n }, (_, i) => word(ch, LEFT + 1 + i * step, y, h)).join('');
};

/* ---------- рисунки, которых нет в общей библиотеке ---------- */
const s = (d, f = '#fff') => `<path d="${d}" fill="${f}"/>`;
const ART = {
  zhuk: s('M100 60 Q160 66 160 122 Q160 178 100 182 Q40 178 40 122 Q40 66 100 60 Z') + s('M100 60 V182 M66 62 Q68 24 100 24 Q132 24 134 62 M84 28 L68 8 M116 28 L132 8 M42 104 L14 90 M40 130 H10 M46 154 L20 172 M158 104 L186 90 M160 130 H190 M154 154 L180 172', 'none') + '<circle class="k" cx="72" cy="104" r="8"/><circle class="k" cx="128" cy="104" r="8"/><circle class="k" cx="74" cy="142" r="8"/><circle class="k" cx="126" cy="142" r="8"/>',
  igla: s('M36 172 L150 44 Q164 30 172 38 Q180 46 166 60 Z') + s('M156 52 L164 44', 'none') + s('M160 48 Q120 10 84 34 Q48 60 84 84 Q110 98 92 120 Q70 138 40 116', 'none'),
  yogurt: s('M50 62 H150 L136 184 H64 Z') + s('M42 46 H158 V62 H42 Z') + s('M58 108 H144 M62 146 H140', 'none') + s('M108 46 L140 6 L150 12 L124 46', '#fff') + '<circle cx="100" cy="127" r="12" fill="#fff"/>',
  nota: '<ellipse cx="68" cy="156" rx="30" ry="22" fill="#222" transform="rotate(-18 68 156)"/>' + s('M96 148 V22 Q104 56 138 66 Q158 76 144 108', 'none'),
  ryba: s('M140 100 L188 62 V138 Z') + s('M14 100 Q50 46 104 52 Q136 60 150 100 Q136 140 104 148 Q50 154 14 100 Z') + s('M66 60 Q84 100 66 140 M90 54 Q104 34 128 62 M98 78 Q108 88 98 98 M118 82 Q128 92 118 102 M98 108 Q108 118 98 128', 'none') + '<circle class="k" cx="44" cy="90" r="6"/>',
  utka: s('M62 78 Q40 70 44 46 Q52 18 80 22 Q106 28 102 56 Q100 76 112 88 Q150 92 186 74 Q190 150 116 162 Q44 164 44 116 Q46 92 62 78 Z') + s('M46 50 L14 60 L48 70 Z') + s('M94 112 Q128 102 156 112 Q138 142 104 136 Z') + '<circle class="k" cx="70" cy="46" r="5"/>' + s('M10 178 q16 -12 30 0 t30 0 t30 0 t30 0 t30 0 t30 0', 'none'),
  hleb: s('M24 110 Q10 66 56 60 H148 Q192 66 176 110 V166 H24 Z') + s('M62 62 Q82 80 74 104 M98 60 Q118 80 110 104 M134 60 Q154 80 146 104', 'none'),
  shchetka: s('M14 96 Q14 84 28 84 H186 V108 H28 Q14 108 14 96 Z') + s('M120 84 V48 H180 V84 Z') + s('M132 50 V82 M144 50 V82 M156 50 V82 M168 50 V82', 'none') + s('M122 48 Q126 30 140 38 Q150 22 162 36 Q176 28 178 48 Z'),
  syr: s('M14 116 L150 48 Q186 66 186 116 Z') + s('M14 116 H186 V172 H14 Z') + '<circle cx="62" cy="144" r="13" fill="#fff"/><circle cx="118" cy="150" r="9" fill="#fff"/><circle cx="158" cy="138" r="11" fill="#fff"/><circle cx="130" cy="90" r="10" fill="#fff"/>',
  eskimo: s('M58 134 V58 Q60 12 100 12 Q140 12 142 58 V134 Z') + s('M90 134 H110 V184 Q100 194 90 184 Z') + s('M58 84 Q72 98 86 84 Q100 98 114 84 Q128 98 142 84', 'none') + s('M78 60 V44 Q80 34 88 32', 'none'),
  yubka: s('M66 34 H134 V52 H66 Z') + s('M66 52 H134 L180 164 Q100 188 20 164 Z') + s('M84 54 L62 172 M100 54 V178 M116 54 L138 172', 'none'),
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
  ['Ъ', 'СЪЕЛ', null], ['Ы', 'СЫР', 'syr'], ['Ь', 'МЕДВЕДЬ', 'medved'],
  ['Э', 'ЭСКИМО', 'eskimo'], ['Ю', 'ЮБКА', 'yubka'], ['Я', 'ЯБЛОКО', 'yabloko'],
];
const letterBlock = ([ch, w, art1], y) => {
  const x = 100;
  const h = Math.min(15, ((LEFT + WIDTH - x) * 100) / wordWidth(w));
  return word(ch, LEFT + 2, y + 6, 30, false) + (art1 ? art(art1, 56, y, 38) : '') + word(w, x, y + 21 - h / 2, h) + row(ch, y + 46, 12) + row(ch, y + 66, 12, 0.45);
};
const letters = Array.from({ length: 11 }, (_, i) => sheet(P, WORDS.slice(i * 3, i * 3 + 3).map((w, j) => letterBlock(w, 13 + j * 90)).join('')));

/* ---------- цифры: по пять на листе ---------- */
const digit = (n, y) => {
  const balls = Array.from({ length: n }, (_, i) => `<circle cx="${62 + (i % 5) * 16}" cy="${y + (n > 5 ? 7 + Math.floor(i / 5) * 16 : 15)}" r="6" fill="#fff" stroke="#222" stroke-width=".7"/>`).join('');
  return word(String(n), LEFT + 4, y, 30, false) + (n ? balls : text('ничего нет', 62, y + 17, 6, 's', ' style="text-anchor:start"')) + row(String(n), y + 37, 11, 0.75);
};
const digits = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 0]].map((list) => sheet(P, list.map((n, i) => digit(n, 14 + i * 54)).join('')));

/* ---------- линии ---------- */
const track = (d, y, h) => guides(y, h) + `<path d="${d}" fill="none" stroke="#777" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1.8 2.2"/>`;
const many = (n, step, f) => Array.from({ length: n }, (_, i) => f(LEFT + 2 + i * step)).join(' ');
const lineRows = (y0, list) => list.map((f, i) => { const y = y0 + i * 38; return track(f(y), y, 22); }).join('');
const lines = [
  sheet(P, text('Палочки и заборчики', 105, 18, 10) + lineRows(30, [
    (y) => many(18, 10.3, (x) => `M${x} ${y} v22`),
    (y) => many(9, 20.5, (x) => `M${x} ${y + 11} h13`),
    (y) => many(15, 12, (x) => `M${x} ${y + 22} l9 -22`),
    (y) => `M${LEFT} ${y + 22} ` + many(9, 20, () => 'l10 -22 l10 22').trim(),
    (y) => `M${LEFT} ${y + 22} ` + many(9, 20, () => 'v-22 h10 v22 h10').trim(),
    (y) => many(7, 26, (x) => `M${x} ${y} h20 v22 h-20 Z`),
  ])),
  sheet(P, text('Волны, круги и петли', 105, 18, 10) + lineRows(30, [
    (y) => `M${LEFT} ${y + 11} ` + many(6, 30, () => 'c5 -15 10 -15 15 0 c5 15 10 15 15 0').trim(),
    (y) => `M${LEFT} ${y} ` + many(9, 20, () => 'c0 29 20 29 20 0').trim(),
    (y) => `M${LEFT} ${y + 22} ` + many(9, 20, () => 'c0 -29 20 -29 20 0').trim(),
    (y) => many(7, 26, (x) => `M${x + 11} ${y} c-15 0 -15 22 0 22 c15 0 15 -22 0 -22`),
    (y) => `M${LEFT} ${y + 22} ` + many(9, 20, () => 'c16 0 18 -22 8 -22 c-10 0 -8 22 12 22').trim(),
    (y) => many(6, 30, (x) => `M${x + 12} ${y + 22} c-26 -14 -10 -28 0 -14 c10 -14 26 0 0 14`),
  ])),
];
const blank = [sheet(P, Array.from({ length: 11 }, (_, i) => guides(18 + i * 24, 14)).join(''))];

await publish('site/shablony/propisi/', {
  'propisi-bukvy': letters,
  'propisi-cifry': digits,
  'propisi-linii': lines,
  'propisi-pustye-strochki': blank,
}, process.argv[2]);
fillCards('site/shablony/propisi/index.html', {
  listy: [
    ['propisi-bukvy', 'Прописи: весь алфавит', '5–7 лет, 11 листов', 'Все 33 печатные буквы, по три на листе. К каждой букве картинка-раскраска и слово.'],
    ['propisi-cifry', 'Прописи: цифры от 0 до 9', '4–7 лет, 2 листа', 'Цифра, кружочки для счёта и строчка, где цифру обводят по пунктиру.'],
    ['propisi-linii', 'Линии и узоры', '3–5 лет, 2 листа', 'Палочки, заборчики, волны, круги, петли и сердечки. Подготовка руки к письму.'],
    ['propisi-pustye-strochki', 'Пустые строчки', 'один лист', 'Строчки высотой 14 мм: писать буквы, цифры и слова без пунктира.'],
    ['../detskiy-sad/dorozhki-dlya-ruki', 'Дорожки для руки', '4–6 лет, один лист', 'Проведи зайку к морковке: прямая, волна, зигзаг и петли.'],
  ],
}, 'распечатать бесплатно');
console.log('  карточки обновлены');

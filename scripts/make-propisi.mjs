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
  zhuk: s('M100 74 Q146 80 146 130 Q146 180 100 190 Q54 180 54 130 Q54 80 100 74 Z') + s('M68 78 Q66 46 100 44 Q134 46 132 78 Q100 64 68 78 Z') + s('M84 46 Q84 22 100 22 Q116 22 116 46 M90 24 Q82 6 62 10 M110 24 Q118 6 138 10 M100 74 V190 M78 100 V164 M122 100 V164 M58 106 L28 92 L18 70 M54 134 H20 M60 160 L32 176 L24 194 M142 106 L172 92 L182 70 M146 134 H180 M140 160 L168 176 L176 194', 'none') + '<circle class="k" cx="91" cy="34" r="3"/><circle class="k" cx="109" cy="34" r="3"/>',
  igla: s('M36 172 L150 44 Q164 30 172 38 Q180 46 166 60 Z') + s('M156 52 L164 44', 'none') + s('M160 48 Q120 10 84 34 Q48 60 84 84 Q110 98 92 120 Q70 138 40 116', 'none'),
  yogurt: s('M36 84 H140 L126 176 H50 Z') + s('M28 70 H148 V84 H28 Z') + s('M28 70 L52 26 Q96 12 124 34 L112 70 Z') + s('M42 118 H134 M46 146 H130', 'none') + s('M74 132 q8 -12 16 0 q8 -12 16 0 q-2 12 -16 16 q-14 -4 -16 -16 Z') + s('M158 92 Q146 74 158 54 Q172 36 182 54 Q190 76 172 94 L168 184 H160 Z'),
  nota: '<ellipse cx="68" cy="156" rx="30" ry="22" fill="#222" transform="rotate(-18 68 156)"/>' + s('M96 148 V22 Q104 56 138 66 Q158 76 144 108', 'none'),
  ryba: s('M140 100 L188 62 V138 Z') + s('M14 100 Q50 46 104 52 Q136 60 150 100 Q136 140 104 148 Q50 154 14 100 Z') + s('M66 60 Q84 100 66 140 M90 54 Q104 34 128 62 M98 78 Q108 88 98 98 M118 82 Q128 92 118 102 M98 108 Q108 118 98 128', 'none') + '<circle class="k" cx="44" cy="90" r="6"/>',
  utka: s('M62 78 Q40 70 44 46 Q52 18 80 22 Q106 28 102 56 Q100 76 112 88 Q150 92 186 74 Q190 150 116 162 Q44 164 44 116 Q46 92 62 78 Z') + s('M46 50 L14 60 L48 70 Z') + s('M94 112 Q128 102 156 112 Q138 142 104 136 Z') + '<circle class="k" cx="70" cy="46" r="5"/>' + s('M10 178 q16 -12 30 0 t30 0 t30 0 t30 0 t30 0 t30 0', 'none'),
  hleb: s('M22 150 Q4 130 30 104 L112 40 Q156 14 178 42 Q192 66 160 96 L78 160 Q44 182 22 150 Z') + s('M52 92 Q74 104 74 134 M84 68 Q106 80 106 110 M116 44 Q138 56 138 86', 'none'),
  shchetka: s('M6 108 Q4 94 20 94 L112 98 H188 Q196 98 196 106 Q196 116 188 116 H112 L20 120 Q8 120 6 108 Z') + [122, 136, 150, 164, 178].map((x) => s(`M${x} 98 L${x - 3} 64 H${x + 9} L${x + 8} 98 Z`)).join('') + s('M118 62 Q116 44 132 48 Q138 32 152 44 Q166 34 172 48 Q190 46 188 62 Z'),
  ogryzok: s('M62 62 Q100 78 138 62 Q156 60 160 84 Q128 92 130 118 Q132 140 154 150 Q140 184 112 180 Q100 174 88 180 Q60 184 46 150 Q68 140 70 118 Q72 92 40 84 Q44 60 62 62 Z') + s('M100 68 Q98 44 108 28', 'none') + s('M108 44 Q130 22 152 34 Q138 58 108 44 Z') + s('M94 112 Q90 124 96 134 Q102 124 94 112 Z') + s('M108 112 Q104 124 110 134 Q116 124 108 112 Z'),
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
  ['Ъ', 'СЪЕЛ', 'ogryzok'], ['Ы', 'СЫР', 'syr'], ['Ь', 'МЕДВЕДЬ', 'medved'],
  ['Э', 'ЭСКИМО', 'eskimo'], ['Ю', 'ЮБКА', 'yubka'], ['Я', 'ЯБЛОКО', 'yabloko'],
];
const letterBlock = ([ch, w, art1], y) => {
  const x = 100;
  const h = Math.min(15, ((LEFT + WIDTH - x) * 100) / wordWidth(w));
  const inside = w[0] !== ch;
  const at = x + ((wordWidth(w.slice(0, w.indexOf(ch))) + 24) * h) / 100;
  return word(ch, LEFT + 2, y + 6, 30, false) + art(art1, 56, y, 38) + word(w, x, y + 21 - h / 2, h) +
    (inside ? word(ch, at, y + 21 - h / 2, h, false, 1.2) + text(`буква ${ch} внутри слова`, x, y + 38, 4.4, 's', ' style="text-anchor:start"') : '') +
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
    ['propisi-bukvy', 'Прописи: весь алфавит', '5–7 лет, 11 листов', 'Все 33 печатные буквы, по три на листе. К каждой букве картинка-раскраска и слово.'],
    ['propisi-cifry', 'Прописи: цифры от 0 до 9', '4–7 лет, 2 листа', 'Цифра, кружочки для счёта и строчка, где цифру обводят по пунктиру.'],
    ['propisi-linii', 'Линии и узоры', '3–5 лет, 2 листа', 'Палочки, заборчики, волны, круги, петли и сердечки. Подготовка руки к письму.'],
    ['propisi-pustye-strochki', 'Пустые строчки', '2 листа', 'Строчки высотой 14 мм: просто две линии и с бледной линией посередине.'],
    ['../detskiy-sad/dorozhki-dlya-ruki', 'Дорожки для руки', '4–6 лет, один лист', 'Проведи зайку к морковке: прямая, волна, зигзаг и петли.'],
  ],
}, 'распечатать бесплатно');
console.log('  карточки обновлены');

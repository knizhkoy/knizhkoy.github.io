// Открытки к 8 Марта и 23 Февраля — site/shablony/otkrytka-8-marta/ и otkrytka-23-fevralya/.
// Запуск: node scripts/make-otkrytki.mjs (нужен Edge). Открытка печатается с одной стороны и складывается вчетверо.
import { P, pic, text, rule, sheet, trace, minibook, publish, fillCards } from './lib/listy.mjs';

const left = ' style="text-anchor:start"';
const s = (d, f = 'none') => `<path d="${d}" fill="${f}"/>`;
const at = (x, y, k, inner, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${inner}</g>`;
const tulip = (f) => s('M-24 -22 Q-28 24 0 26 Q28 24 24 -22 L11 -5 L0 -30 L-11 -5 Z', f) + s('M-11 -5 Q-12 12 0 25 M11 -5 Q12 12 0 25');
const petals = (n, r, rx, ry, f) => Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${-r}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${(360 / n) * i})"/>`).join('');
const balls = (list, f) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${f}"/>`).join('');
const ART = {
  tyulpany: s('M100 176 L58 78 M100 176 V66 M100 176 L142 78') + s('M96 160 Q40 150 34 104 Q76 112 98 152 Z M104 160 Q160 150 166 104 Q124 112 102 152 Z', '#6fbf5b') + at(52, 58, 1, tulip('#ff9db0'), -18) + at(100, 42, 1.06, tulip('#e0334c')) + at(148, 58, 1, tulip('#ffd23c'), 18) + s('M100 162 Q70 142 64 162 Q70 180 100 168 Q130 180 136 162 Q130 142 100 162 Z', '#5aa9e6') + s('M98 168 L84 196 M102 168 L116 196'),
  mimoza: s('M100 192 Q96 130 60 60 M98 150 Q120 110 150 70 M92 120 Q70 108 36 112 M97 138 Q140 128 168 130') + s('M98 176 Q60 170 44 190 Q80 196 98 184 Z M100 168 Q136 158 158 178 Q126 190 100 178 Z', '#6fbf5b') + balls([[60, 54], [44, 40], [74, 36], [58, 22], [40, 64], [78, 62], [150, 64], [134, 50], [164, 46], [148, 32], [132, 74], [170, 70], [34, 112], [20, 98], [18, 122], [44, 98], [48, 124], [168, 130], [184, 118], [184, 142], [156, 118], [154, 142], [104, 84], [92, 70], [116, 70], [104, 56]], '#ffd23c'),
  romashka: s('M100 110 V192') + s('M100 168 Q132 140 152 156 Q136 182 100 178 Z', '#6fbf5b') + at(100, 76, 1, petals(12, 42, 12, 26, '#fff') + '<circle cx="0" cy="0" r="20" fill="#ffd23c"/>'),
  tulpan: s('M100 110 V192') + s('M100 186 Q52 170 50 112 Q88 130 100 170 Z M100 186 Q148 170 150 112 Q112 130 100 170 Z', '#6fbf5b') + at(100, 62, 1.9, tulip('#ff9db0')),
  serdce: s('M100 178 C30 128 8 88 30 54 C50 24 88 32 100 66 C112 32 150 24 170 54 C192 88 170 128 100 178 Z', '#e0334c') + s('M44 74 Q48 54 66 54'),
  korabl: s('M22 124 H178 L154 166 H48 Z', '#e0334c') + s('M58 124 V94 H138 V124 Z', '#fff') + s('M74 94 V66 H108 V94 Z', '#ffd23c') + s('M126 94 V58 H144 V100', '#5aa9e6') + '<circle cx="78" cy="109" r="7" fill="#cfe9f7"/><circle cx="100" cy="109" r="7" fill="#cfe9f7"/><circle cx="122" cy="109" r="7" fill="#cfe9f7"/>' + s('M91 66 V24') + s('M91 26 L124 36 L91 48 Z', '#5aa9e6') + s('M135 50 q8 -14 20 -8 q4 -14 18 -10') + s('M10 178 q15 -14 30 0 t30 0 t30 0 t30 0 t30 0 t30 0') + s('M38 142 H168'),
  samolet: s('M18 96 Q30 74 66 76 H140 L166 40 H184 L172 100 Q150 118 100 118 H52 Q22 116 18 96 Z', '#5aa9e6') + s('M76 96 H124 L98 162 H78 Z', '#ffd23c') + s('M88 76 L108 46 H122 L118 76 Z', '#ffd23c') + s('M28 88 Q38 80 54 80 V96 H24 Z', '#cfe9f7') + '<circle cx="74" cy="88" r="5" fill="#fff"/><circle cx="92" cy="88" r="5" fill="#fff"/><circle cx="110" cy="88" r="5" fill="#fff"/><circle cx="128" cy="88" r="5" fill="#fff"/>' + s('M30 176 q-16 0 -14 -12 q4 -10 16 -6 q8 -14 22 -4 q16 0 12 14 q-4 8 -14 8 Z M142 20 q-14 0 -12 -10 q4 -8 14 -5 q8 -10 18 -2 q14 0 10 11 q-3 6 -12 6 Z', '#fff'),
};
const art = (n, x, y, size, mode) => pic(ART[n] ?? n, x, y, size, mode);

/**
 * Открытка А6 из листа А4: печать с одной стороны, сложить пополам два раза рисунком наружу.
 * Внизу справа — обложка, внизу слева — задняя сторона, верхний ряд вверх ногами — разворот внутри.
 */
const W = 105;
const H = 148.5;
const card = ({ title, sub, main, small, frame, mode }) => {
  const c = mode === 'color' ? frame : '#222';
  const box = `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" rx="5" fill="none" stroke="${c}" stroke-width="1.2"/>`;
  const front = box + text(title, W / 2, 25, 13) + art(main, 10, 34, 85, mode) + (sub ? text(sub, W / 2, 132, 7, 'r') : '');
  const back = art(small, 40, 46, 25, mode) + text('Открытку сделал(а)', W / 2, 86, 4.6, 's') + rule(26, 79, 97) + text('книжкой.рф', W / 2, 138, 3.2, 's');
  const inLeft = box + art(small, 30, 14, 45, mode) + text('Кому', 14, 78, 6, 'b', left) + rule(32, 92, 79) + '<rect x="14" y="88" width="77" height="46" rx="3" fill="none" stroke="#888" stroke-width=".4" stroke-dasharray="2 1.6"/>' + text('мой рисунок', W / 2, 112, 4.4, 's');
  const inRight = box + text('Поздравляю!', W / 2, 24, 9) + [0, 1, 2, 3, 4, 5, 6].map((i) => rule(14, 91, 40 + i * 11)).join('') + text('От кого', 14, 130, 6, 'b', left) + rule(38, 91, 131);
  const put = (inner, col, row, turn) => `<g transform="translate(${col * W} ${row * H})${turn ? ` rotate(180 ${W / 2} ${H / 2})` : ''}">${inner}</g>`;
  return sheet(P, put(back, 0, 1) + put(front, 1, 1) + put(inRight, 0, 0, true) + put(inLeft, 1, 0, true) + '<path class="cut" d="M105 0 V297 M0 148.5 H210"/>', false);
};
const M8 = { title: 'С 8 Марта!', frame: '#e0739a' };
const F23 = { title: 'С 23 Февраля!', frame: '#2f6fb5' };

/** Три больших цветка и доброе слово к каждому. */
const bouquet = () => sheet(P, text('Букет для тебя', 105, 22, 13) + ['tulpan', 'romashka', 'mimoza'].map((n, i) => {
  const y = 30 + i * 76;
  return art(n, 16, y, 72, 'line') + text('Доброе слово для тебя:', 98, y + 26, 6, 's', left) + rule(98, 194, y + 40) + rule(98, 194, y + 54);
}).join('') + text('Кому', 18, 270, 6, 'b', left) + rule(36, 98, 271) + text('От кого', 106, 270, 6, 'b', left) + rule(130, 178, 271));
const thanks = () => sheet(P, art('zvezda', 70, 12, 70, 'line') + trace('СПАСИБО,', 46, 92, 18) + trace('ЧТО ТЫ РЯДОМ!', 24, 122, 14) +
  '<rect x="20" y="150" width="170" height="104" rx="4" fill="none" stroke="#222" stroke-width=".8"/>' + text('Нарисуй, что вы любите делать вместе', 105, 161, 5.4, 's') + text('Кому', 20, 270, 6, 'b', left) + rule(38, 98, 271) + text('От кого', 106, 270, 6, 'b', left) + rule(130, 178, 271));

/* ---------- книжка «Спасибо тебе» ---------- */
const BW = 74.25;
const line = (y) => rule(9, BW - 9, y);
const draw = (y, h) => `<rect x="9" y="${y}" width="${BW - 18}" height="${h}" rx="2" fill="none" stroke="#888" stroke-width=".4" stroke-dasharray="1.6 1.2"/>`;
const head = (t, y = 16) => t.split('|').map((x, i) => text(x, BW / 2, y + i * 7, 6)).join('');
const bookPages = [
  text('Спасибо', BW / 2, 18, 10) + text('тебе', BW / 2, 28, 10) + art('serdce', 14, 34, 46, 'line') + text('Кому', 9, 92, 4.4, 's', left) + rule(20, BW - 9, 93),
  head('Мой рисунок:|это ты') + draw(30, 62),
  head('Что мы любим|делать вместе') + draw(30, 40) + [80, 90].map(line).join(''),
  head('Спасибо за') + [32, 44, 56, 68, 80, 92].map(line).join(''),
  head('Мой любимый|день с тобой') + draw(30, 40) + [80, 90].map(line).join(''),
  head('С тобой смешно,|потому что') + [38, 50, 62].map(line).join('') + art('zvezda', 25, 68, 25, 'line'),
  head('Я желаю тебе') + [32, 44, 56, 68, 80, 92].map(line).join(''),
  art('serdce', 24, 16, 26, 'line') + text('Спасибо, что ты есть!', BW / 2, 56, 6) + text('Подпись', 9, 74, 4.4, 's', left) + rule(26, BW - 9, 75) + text('Дата', 9, 86, 4.4, 's', left) + rule(20, BW - 9, 87) + text('книжкой.рф', BW / 2, 99, 2.8, 's'),
];
const KN = 'knizhka-spasibo-tebe';
const mini = minibook(bookPages);

const D8 = 'site/shablony/otkrytka-8-marta/';
const D23 = 'site/shablony/otkrytka-23-fevralya/';
await publish(D8, {
  'otkrytka-8-marta-tyulpany': [card({ ...M8, main: 'tyulpany', small: 'romashka', mode: 'color' })],
  'otkrytka-8-marta-mimoza': [card({ ...M8, main: 'mimoza', small: 'tulpan', mode: 'color' })],
  'otkrytka-8-marta-raskraska': [card({ ...M8, main: 'tyulpany', small: 'romashka', mode: 'line' }), card({ ...M8, main: 'mimoza', small: 'tulpan', mode: 'line' })],
  'buket-dlya-tebya': [bouquet()],
  [KN]: mini.sheets,
}, process.argv[2], { [KN]: mini });
await publish(D23, {
  'otkrytka-23-fevralya-korabl': [card({ ...F23, main: 'korabl', small: 'zvezda', mode: 'color' })],
  'otkrytka-23-fevralya-samolet': [card({ ...F23, main: 'samolet', small: 'zvezda', mode: 'color' })],
  'otkrytka-23-fevralya-raskraska': [card({ ...F23, main: 'korabl', small: 'zvezda', mode: 'line' }), card({ ...F23, main: 'samolet', small: 'zvezda', mode: 'line' })],
  'spasibo-chto-ty-ryadom': [thanks()],
}, process.argv[2]);

const book = (path) => [path, 'Книжка-малышка «Спасибо тебе»', '1–4 класс, один лист А4', 'Это не открытка, а книжка с одним разрезом. Восемь страниц с подсказками: что мы любим делать вместе, спасибо за, мой любимый день, я желаю тебе. Подойдёт маме, папе, бабушке, дедушке.'];
fillCards(`${D8}index.html`, {
  otkrytki: [
    ['otkrytka-8-marta-tyulpany', 'Открытка с тюльпанами', 'цветная, лист А4', 'Печать с одной стороны. Сложить два раза, и внутри окажется место для поздравления и рисунка.'],
    ['otkrytka-8-marta-mimoza', 'Открытка с мимозой', 'цветная, лист А4', 'Складывается так же. Вписать, кому и от кого.'],
    ['otkrytka-8-marta-raskraska', 'Открытки-раскраски', 'чёрно-белые, 2 листа', 'Те же тюльпаны и мимоза, раскрашивает ребёнок.'],
    ['buket-dlya-tebya', 'Букет для тебя', '4–8 лет, лист А4', 'Тюльпан, ромашка и мимоза: раскрасить и к каждому цветку написать доброе слово.'],
    book(KN),
  ],
}, 'распечатать бесплатно');
fillCards(`${D23}index.html`, {
  otkrytki: [
    ['otkrytka-23-fevralya-korabl', 'Открытка с кораблём', 'цветная, лист А4', 'Печать с одной стороны. Сложить два раза, и внутри окажется место для поздравления и рисунка.'],
    ['otkrytka-23-fevralya-samolet', 'Открытка с самолётом', 'цветная, лист А4', 'Складывается так же. Вписать, кому и от кого.'],
    ['otkrytka-23-fevralya-raskraska', 'Открытки-раскраски', 'чёрно-белые, 2 листа', 'Те же корабль и самолёт, раскрашивает ребёнок.'],
    ['spasibo-chto-ty-ryadom', '«Спасибо, что ты рядом!»', '4–7 лет, лист А4', 'Раскрасить звезду, обвести слова по пунктиру и нарисовать, что вы любите делать вместе.'],
    book(`../otkrytka-8-marta/${KN}`),
  ],
}, 'распечатать бесплатно');
console.log('  карточки обновлены');

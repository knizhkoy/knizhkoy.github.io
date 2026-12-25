// Прописи по одной цифре и букве, слоги, первые слова, линии для малышей и комплекты по возрасту:
// site/shablony/propisi/, propisi-cifry/, propisi-bukvy/. Запуск: node scripts/make-propisi-listy.mjs [obzor <файл.png> <группа>] (нужен Edge).
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { P, CSS, sheet, text, fillCards } from './lib/listy.mjs';
import { writePdf, writeWebp, writeShow, topOf, run, card, fillPics } from './lib/pechat.mjs';
import { loadArt } from './lib/art.mjs';
import { ART } from './lib/propisi-art.mjs';
import { BUKVY, LAT, GLASNYE, CIFRY, RYADY } from './lib/bukvy.mjs';
import { LEFT, WIDTH, LETTERS, POHOZHI, strokes, plan, arrow, track, write, widthOf, guides, row, poisk } from './lib/propisi.mjs';
import { seeded } from '../site/js/labirint.js';
import { composeSpreads } from '../site/js/engine/compose.js';
import { planBooklet } from '../site/js/engine/layouts.js';

const n1 = (v) => Math.round(v * 10) / 10;
const S = (d, w = 1, f = '#fff') => `<path d="${d}" fill="${f}" stroke="#222" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const head = (a, b) => text(a, 105, 19, 8.5) + text(b, 105, 27.5, 4.8, '');
const small = (t, x, y, size = 4.6) => text(t, x, y, size, 's');

/* ---------- что рисуем ---------- */
// К букве — слово и рисунок; у Ъ и Ы свои: слово должно влезать в строчку
const SLOVA = { ...Object.fromEntries(BUKVY.map(([b, w, pic]) => [b, [w, pic]])), Ъ: ['съел', 'c:ogryzok'] };
const SLOGI = [['М', 'мыло', 'c:mylo'], ['Л', 'лиса', 'lisa-malysham'], ['Р', 'рыба', 'ryba'], ['С', 'сова', 'sova'], ['Н', 'нота', 'c:nota'], ['К', 'коза', 'koza'], ['Т', 'тыква', 'c:tykva'], ['П', 'пони', 'poni'], ['В', 'волк', 'volk-malysham'], ['Д', 'домик', 'dom-prostoy'], ['Б', 'бабочка', 'babochka-malysham'], ['З', 'заяц', 'zayac-malysham']];
const PERVYE = [
  ['Слова из трёх букв', [['кот', 'kot-malysham'], ['дом', 'dom-prostoy'], ['кит', 'kit'], ['лев', 'lev']]],
  ['Ещё слова из трёх букв', [['мяч', 'myach'], ['жук', 'c:zhuk'], ['сыр', 'c:syr'], ['юла', 'yula']]],
  ['Звери и птицы', [['лиса', 'lisa-malysham'], ['сова', 'sova'], ['утка', 'utka'], ['коза', 'koza']]],
  ['Кто это?', [['рыба', 'ryba'], ['тигр', 'tigr'], ['слон', 'slon'], ['волк', 'volk-malysham']]],
  ['Вокруг нас', [['торт', 'tort'], ['кран', 'kran'], ['роза', 'roza'], ['пони', 'poni']]],
  ['Слова подлиннее', [['груша', 'c:grusha'], ['тыква', 'c:tykva'], ['лимон', 'c:limon'], ['робот', 'robot-prostoy']]],
  ['В лесу и в поле', [['пчела', 'pchela'], ['белка', 'belka'], ['гусь', 'gus'], ['маки', 'maki']]],
  ['Длинные слова', [['ракета', 'raketa'], ['петух', 'petuh'], ['панда', 'panda'], ['замок', 'zamok']]],
];
const own = { ...ART };
const art = await loadArt([
  ...Object.values(SLOVA).map((x) => x[1]), ...CIFRY.map((x) => `c:${x[1]}`), ...SLOGI.map((x) => x[2]), ...PERVYE.flatMap((x) => x[1].map((w) => w[1])),
  ...'pod-zontikom igr-mishka petuh kurica pervoklassnica raketa kot-malysham zayac-malysham medv-malysham sova'.split(' '),
  ...'mashina domoy krolik morkov pchela raketa luna korablik'.split(' ').map((x) => `c:${x}`),
], own);

/* ---------- лист с одной буквой или цифрой ---------- */
/** Слово полыми буквами, нужная закрашена серым — её видно сразу. */
const label = (w, letter, x, y, size) => `<text x="${x}" y="${y}" font-size="${n1(size)}" style="font-weight:700;fill:#fff;stroke:#111;stroke-width:.6;letter-spacing:1.2px">${[...w.toUpperCase()].map((c) => (c === letter ? `<tspan style="fill:#cfcfcf">${c}</tspan>` : c)).join('')}</text>`;
const place = (ch) => ('ДЦЩ'.includes(ch) ? [52, 18] : 'ЁЙ'.includes(ch) ? [50, 31] : ch === 'Ф' ? [57, 23] : [60, 20]);
const big = (word) => {
  const [h, y] = place(word);
  return track(word, 56 - (widthOf(word) * h) / 200, y, h);
};
const hint = (word, y = 94) => small(plan(word, 0, 0, 60).marks.length === 1 ? 'Веди от чёрной точки по стрелкам' : 'Веди по номерам и стрелкам', 56, y, 4.3);
const KRUZHKOV = ['', 'один кружок', 'два кружка', 'три кружка', 'четыре кружка', ...['пять', 'шесть', 'семь', 'восемь', 'девять', 'десять'].map((x) => `${x} кружков`)];
const DVE = [100, 129, 158]; // три строчки высотой 22

function letterSheet(b, i) {
  const [w, pic] = SLOVA[b];
  const s = b.toLowerCase();
  const up = w.toUpperCase();
  const rnd = seeded(700 + i * 131);
  const h = 15;
  const own1 = (widthOf(up) * h) / 100;
  const at2 = LEFT + 2 + own1 + 16;
  // Второй раз то же слово с пустым окошком вместо буквы — если оно влезает; длинное ребёнок пишет сам от точки
  const [start] = strokes(LETTERS[up[0]][1])[0];
  let second = '';
  let dot = `<circle cx="${n1(at2 + (start[0] * h) / 100)}" cy="${n1(193 + (start[1] * h) / 100)}" r=".9" fill="#777"/>`;
  if (at2 + own1 < LEFT + WIDTH - 1) {
    dot = '';
    let x = 0;
    for (const c of up) {
      const cw = (widthOf(c) * h) / 100;
      second += c === b ? `<rect x="${n1(at2 + x - 1.4)}" y="191.6" width="${n1(cw + 2.8)}" height="17.8" rx="1.5" fill="#fff" stroke="#222" stroke-width=".5"/>` : write(c, at2 + x, 193, h, false, 1.1);
      x += cw + (24 * h) / 100;
    }
  }
  return sheet(P,
    big(b) + hint(b, 'ЁЙ'.includes(b) ? 91 : 94) + art(pic, 106, 13, 88, 62) + label(w, b, 150, 91, Math.min(14, 88 / (0.84 * w.length))) +
    row(b, DVE[0], 22) + row(b, DVE[1], 22, 2) + row(s, DVE[2], 22, 4, { small: true }) +
    guides(193, h) + write(up, LEFT + 2, 193, h) + second + dot +
    small(b === 'А' ? 'В книгах маленькая а такая. Обведи все А и а, впиши букву в окошко' : `Обведи в кружок все буквы ${b} и ${s}${second ? ' и впиши букву в окошко' : ''}`, 105, 220) +
    poisk([b, s], [...POHOZHI[b]].flatMap((c) => [c, c.toLowerCase()]), rnd, { y: 239, rows: 2, cols: 9, step: 28, size: 18 }));
}

function digitSheet([n, name, w, about], i) {
  const t = String(n);
  const rnd = seeded(300 + i * 97);
  const rows = RYADY[n];
  const size = rows.length ? Math.min(62 / rows.length, 88 / Math.max(...rows)) - 2.5 : 0;
  const top = 13 + (62 - rows.length * (size + 2.5)) / 2;
  const things = rows.map((k, r) => Array.from({ length: k }, (_, j) => art(`c:${name}`, 150 + (j - k / 2) * (size + 2.5) + 1.2, top + r * (size + 2.5), size, size)).join('')).join('') +
    (n ? '' : '<ellipse cx="150" cy="46" rx="40" ry="22" fill="#fff" stroke="#111" stroke-width="1"/><ellipse cx="150" cy="46" rx="27" ry="14" fill="#fff" stroke="#111" stroke-width=".8"/>' + small('Тарелка пустая: ноль яблок', 150, 75.5, 4.3));
  // Клетки 10 мм: цифра через клетку, как в тетради
  const cells = `<path d="${Array.from({ length: 19 }, (_, c) => `M${LEFT + c * 10} 159v40`).join('')}${Array.from({ length: 5 }, (_, r) => `M${LEFT} ${159 + r * 10}h180`).join('')}" stroke="#9fc3dd" stroke-width=".3" fill="none"/>`;
  const each = n === 10 ? 3 : 2;
  const inCell = (r, count) => Array.from({ length: Math.floor(18 / each) }, (_, c) => (c < count ? [...t].map((d, k) => write(d, LEFT + (c * each + k) * 10 + 5 - (widthOf(d) * 8.4) / 200, 159.8 + r * 10, 8.4, true, 0.6)).join('') : `<circle cx="${LEFT + c * each * 10 + 5}" cy="${161.5 + r * 10}" r=".7" fill="#777"/>`)).join('');
  // Три рамки с кружками: где нужное число?
  const counts = (n === 0 ? [2, 0, 1] : n === 10 ? [9, 10, 8] : [[n, n + 1, n - 1], [n - 1, n, n + 1], [n + 1, n - 1, n]][i % 3]);
  const frames = counts.map((k, f) => {
    const x = LEFT + f * 62;
    const lines = [Math.min(k, 5), Math.max(0, k - 5)].filter(Boolean);
    return `<rect x="${x}" y="214" width="56" height="27" rx="4" fill="#fff" stroke="#222" stroke-width=".5"/>` + lines.map((m, r) => Array.from({ length: m }, (_, j) => `<circle cx="${n1(x + 28 + (j - (m - 1) / 2) * 10)}" cy="${lines.length > 1 ? 221.6 + r * 11.8 : 227.5}" r="3.6" fill="#fff" stroke="#222" stroke-width=".7"/>`).join('')).join('');
  }).join('');
  return sheet(P,
    big(t) + hint(t) + things + label(w, '', 150, 91, 14) +
    row(t, DVE[0], 22) + row(t, DVE[1], 22, n === 10 ? 1 : 3) +
    cells + inCell(0, 99) + inCell(2, n === 10 ? 2 : 3) +
    small(n ? `Обведи рамку, где ${KRUZHKOV[n]}` : 'Обведи пустую рамку: в ней ноль кружков', 105, 209.5) + frames +
    small(`Найди и обведи все ${n === 10 ? 'числа 10' : `цифры ${n}`}`, 105, 251) +
    poisk([t], n === 10 ? ['1', '0', '6', '8', '9'] : [...POHOZHI[n]], rnd, { y: 270, rows: 1, cols: 9, step: 0, size: 17 }) + `<!-- ${about} -->`);
}
const cifry = CIFRY.map((c, i) => [c, digitSheet(c, i)]);
const bukvy = BUKVY.map(([b], i) => [b, letterSheet(b, i)]);

/** Все буквы на листе и все цифры на листе. */
const azbuka = sheet(P, head('АЗБУКА', 'Обведи все буквы. Какие есть в твоём имени?') + BUKVY.map(([b], i) => {
  const [r, c] = [Math.floor(i / 6), i % 6];
  const k = r === 5 ? 3 : 6;
  const x = 105 + (c - (k - 1) / 2) * 30;
  return write(b, x - (widthOf(b) * 25) / 200, 43 + r * 40.5, 25, true, 1);
}).join(''));
const vseCifry = sheet(P, head('ЦИФРЫ', 'Начинай с чёрной точки или с номера 1 и веди по стрелкам.') + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => {
  const r = Math.floor(i / 3);
  return track(String(n), (r === 3 ? 105 : 45 + (i % 3) * 60) - (widthOf(String(n)) * 45) / 200, 41 + r * 62, 45, 8.5);
}).join(''));

/* ---------- цифры в клетку 7 мм ---------- */
const kletka = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 0]].map((list) => {
  const [x0, y0, c] = [17.5, 33, 7];
  const grid = `<path d="${Array.from({ length: 26 }, (_, i) => `M${x0 + i * c} ${y0}v${35 * c}`).join('')}${Array.from({ length: 36 }, (_, i) => `M${x0} ${y0 + i * c}h${25 * c}`).join('')}" stroke="#a9c9e0" stroke-width=".25" fill="none"/>`;
  const put = (n, r, col, dash) => write(String(n), x0 + col * c + (c - (widthOf(String(n)) * 5.9) / 100) / 2, y0 + r * c + 0.55, 5.9, dash, dash ? 0.5 : 0.75);
  return sheet(P, head('ЦИФРЫ В КЛЕТКУ', 'Пиши через клетку: первая цифра — образец, дальше обведи, потом сам.') + grid + list.map((n, i) => {
    const r = i * 7 + 1;
    return put(n, r, 0, false) + Array.from({ length: 12 }, (_, j) => put(n, r, 2 + j * 2, true)).join('') +
      put(n, r + 2, 0, false) + Array.from({ length: 12 }, (_, j) => (j < 3 ? put(n, r + 2, 2 + j * 2, true) : `<circle cx="${x0 + (2 + j * 2 + 0.5) * c}" cy="${y0 + (r + 2) * c + 1.2}" r=".6" fill="#777"/>`)).join('') +
      put(n, r + 4, 0, false);
  }).join(''));
});

/* ---------- слоги и слова ---------- */
const slogSheet = ([b, w, pic]) => {
  const list = [...(b === 'К' ? 'АОУИЕ' : 'АОУЫИ')].map((v) => b + v);
  return sheet(P, head(`СЛОГИ С БУКВОЙ ${b}`, 'Прочитай, обведи и напиши сам.') + list.map((t, i) => {
    const y = 38 + i * 32.5;
    const wide = (widthOf(t) * 20) / 100;
    return guides(y, 20) + write(t, LEFT + 2, y, 20, false, 1.8) + [1, 2].map((k) => write(t, LEFT + 2 + k * (wide + 11), y, 20)).join('') + `<circle cx="${n1(LEFT + 2 + 3 * (wide + 11))}" cy="${y}" r=".9" fill="#777"/>`;
  }).join('') + art(pic, 18, 206, 62, 70) + (() => {
    const up = w.toUpperCase();
    const h = Math.min(20, 10200 / widthOf(up));
    return guides(210, h, 90, 105) + write(up, 92, 210, h) + guides(244, h, 90, 105) + `<circle cx="92" cy="244" r=".9" fill="#777"/>`;
  })());
};
const slogi = SLOGI.map((x) => [x[0], slogSheet(x)]);
const slova = PERVYE.map(([t, list], i) => [i + 1, t, list.map((x) => x[0]), sheet(P, head(t.toUpperCase(), 'Прочитай слово, обведи и напиши сам.') + list.map(([w, pic], j) => {
  const y = 34 + j * 63;
  const up = w.toUpperCase();
  const h = Math.min(20, 10800 / widthOf(up));
  return art(pic, 16, y, 58, 54) + guides(y + 4, h, 84, 111) + write(up, 86, y + 4, h) + guides(y + 33, h, 84, 111) + `<circle cx="86" cy="${y + 33}" r=".9" fill="#777"/>`;
}).join(''))]);

/* ---------- линии для самых маленьких ---------- */
/** Дорожка: жирная точка — начало каждой линии, band — серая полоса, по которой удобно вести. */
const way = (d, band = 0, weight = 1.1) => (band ? `<path d="${d}" fill="none" stroke="#e4e4e4" stroke-width="${band}" stroke-linecap="round" stroke-linejoin="round"/>` : '') +
  `<path d="${d}" fill="none" stroke="#666" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2.6 3.2"/>` +
  [...d.matchAll(/M(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => `<circle cx="${x}" cy="${y}" r="${band ? 2.4 : 1.9}" fill="#222"/>`).join('');
const cloud = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${S('M-28 10C-38 10 -38 -6 -27 -7C-27 -20 -10 -24 -3 -15C4 -27 24 -22 24 -8C36 -8 37 10 26 10Z', 1 / k)}</g>`;
const grass = (y, x1 = 14, x2 = 196) => S(`M${x1} ${y}${Array.from({ length: Math.floor((x2 - x1) / 13) }, () => 'q3 -6 6.5 0t6.5 0').join('')}`, 0.8, 'none');
const flower = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${S('M0 6V34M0 24q-10 -2 -12 -10q10 0 12 10', 1 / k, 'none')}${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-9" rx="5" ry="7.5" transform="rotate(${a})" fill="#fff" stroke="#222" stroke-width="${1 / k}"/>`).join('')}<circle r="4.6" fill="#fff" stroke="#222" stroke-width="${1 / k}"/></g>`;
const LINII = {
  dozhdik: ['Дождик', 'Проведи капли от тучки вниз.', () => [43, 105, 167].map((x) => cloud(x, 58, 0.9)).join('') +
    way([[22, 78, 122], [34, 78, 122], [46, 78, 122], [58, 78, 122], [87, 78, 122], [99, 78, 122], [111, 78, 122], [123, 78, 122], [152, 78, 122], [164, 78, 122], [176, 78, 122], [188, 78, 122], [18, 138, 190], [31, 138, 190], [44, 138, 190], [166, 138, 190], [179, 138, 190], [192, 138, 190], [18, 206, 252], [31, 206, 252], [44, 206, 252], [166, 206, 252], [179, 206, 252], [192, 206, 252]].map(([x, a, b]) => `M${x} ${a}V${b}`).join('')) + art('pod-zontikom', 54, 134, 102, 132) + grass(270)],
  solnyshko: ['Солнышко', 'Нарисуй лучи от солнышка наружу, а травку — снизу вверх.', () => way(Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; const p = (r) => `${n1(105 + r * Math.sin(a))} ${n1(128 - r * Math.cos(a))}`; return `M${p(44)}L${p(82)}`; }).join(''), 7) +
    '<circle cx="105" cy="128" r="34" fill="#fff" stroke="#222" stroke-width="1.2"/><circle cx="94" cy="121" r="2.6" fill="#222"/><circle cx="116" cy="121" r="2.6" fill="#222"/>' + S('M90 137Q105 152 120 137', 1.2, 'none') + way(Array.from({ length: 15 }, (_, i) => `M${n1(18 + i * 12.4)} 270L${n1(18 + i * 12.4 + (i % 2 ? 4 : -2))} 240`).join(''))],
  shariki: ['Шарики', 'Проведи ниточки от шариков к бантику.', () => way([[28, 95, 40, 150], [66, 82, 74, 140], [105, 78, 105, 130], [144, 82, 136, 140], [182, 95, 170, 150]].map(([x, y, cx, cy]) => `M${x} ${y}Q${cx} ${cy} 105 186`).join('')) + S('M105 187C94 176 86 184 90 190C93 195 100 191 105 187C110 191 117 195 120 190C124 184 116 176 105 187ZM103 189L97 200M107 189L113 200', 1.1) +
    [[28, 73], [66, 60], [105, 56], [144, 60], [182, 73]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15.5" ry="19" fill="#fff" stroke="#222" stroke-width="1.2"/>` + S(`M${x - 8} ${y - 6}Q${x - 6} ${y - 13} ${x} ${y - 14}`, 0.9, 'none')).join('') + art('igr-mishka', 60, 200, 90, 82)],
  dorozhki: ['Кто куда?', 'Веди по дорожке, не заезжая за край.', () => [['c:mashina', 'c:domoy', 'M52 62H158'], ['c:krolik', 'c:morkov', 'M52 118C70 100 88 100 105 118C122 136 140 136 158 118'], ['c:pchela', 'flower', 'M52 174C61 150 78 150 87 174C96 198 113 198 122 174C131 150 149 150 158 174'], ['c:raketa', 'c:luna', 'M52 246L73 214L94 246L115 214L136 246L158 214']].map(([a, b, d], i) => {
    const y = 62 + i * 56;
    return way(d, 9) + art(a, 14, y - 15, 30, 30) + (b === 'flower' ? flower(181, y - 9, 0.95) : art(b, 166, y - 15 - (i === 3 ? 6 : 0), 30, 30));
  }).join('')],
  zaborchik: ['Заборчик', 'Поставь доски на место: веди сверху вниз.', () => art('petuh', 24, 40, 74, 92) + art('kurica', 112, 56, 72, 76) +
    S('M12 156H198V166H12Z', 1) + S('M12 208H198V218H12Z', 1) +
    [0, 2, 4, 6, 8].map((i) => { const x = 13 + i * 21; return S(`M${x} 142L${x + 8} 131L${x + 16} 142V244H${x}Z`, 1.2); }).join('') + way([1, 3, 5, 7].map((i) => `M${13 + i * 21 + 8} 142V238`).join(''), 13) + grass(250) + way(Array.from({ length: 11 }, (_, i) => `M${22 + i * 16.6} 262V276`).join(''))],
  volny: ['Волны', 'Кораблик плывёт по волнам. Веди слева направо.', () => [[64, 5, 26], [120, 8, 26], [176, 11, 26], [232, 14, 20.8]].map(([y, a, s]) => way(`M56 ${y}${Array.from({ length: Math.round(130 / s) }, () => `c${n1(s * 0.18)} ${-a * 1.33} ${n1(s * 0.32)} ${-a * 1.33} ${s / 2} 0c${n1(s * 0.18)} ${a * 1.33} ${n1(s * 0.32)} ${a * 1.33} ${s / 2} 0`).join('')}`, 7) + art('c:korablik', 14, y - 24, 34, 34)).join('') + S('M150 268q14 -10 26 0q-12 10 -26 0m26 0l8 -6v12z', 0.9) + S('M60 268q14 -10 26 0q-12 10 -26 0m26 0l8 -6v12z', 0.9)],
  yabloki: ['Яблоки', 'Обведи яблоки: от точки влево и по кругу.', () => S('M93 160L88 244Q105 238 124 244L117 160', 1.2) + S('M56 168C14 168 8 118 36 106C22 66 62 40 86 56C100 34 150 38 154 66C192 62 206 112 176 126C184 160 142 172 126 160C112 176 76 178 56 168Z', 1.2) +
    [[60, 84], [98, 80], [136, 88], [42, 128], [80, 122], [118, 126], [158, 130], [34, 256], [66, 258], [146, 258], [178, 255]].map(([x, y]) => way(`M${x} ${y - 12}A12 12 0 0 0 ${x} ${y + 12}A12 12 0 0 0 ${x} ${y - 12}`) + S(`M${x + 3} ${y - 13}q3 -6 9 -5q-2 6 -9 5`, 0.8)).join('') + grass(275)],
  gorki: ['Горки', 'Зайка прыгает по горкам: вверх и вниз.', () => [[84, 18, 3], [142, 22, 4], [200, 25, 5], [258, 28, 6]].map(([y, a, n]) => way(`M54 ${y}${`l${n1(70 / n)} ${-a}l${n1(70 / n)} ${a}`.repeat(n)}`) + art('zayac-malysham', 12, y - 30, 38, 36)).join('')],
  ulitki: ['Улитки', 'Закрути домик: от точки к середине.', () => [[56, 98], [148, 98], [56, 204], [148, 204]].map(([cx, cy]) => ((x, y) => `<g transform="translate(${cx} ${cy}) scale(.88)">` + S(`M${x - 48} ${y + 40}Q${x - 34} ${y + 28} ${x - 14} ${y + 28}H${x + 18}Q${x + 32} ${y + 22} ${x + 31} ${y - 2}Q${x + 30} ${y - 22} ${x + 42} ${y - 22}Q${x + 54} ${y - 21} ${x + 52} ${y - 2}Q${x + 50} ${y + 38} ${x + 22} ${y + 40}Z`, 1.2) + S(`M${x + 38} ${y - 22}L${x + 33} ${y - 38}M${x + 45} ${y - 22}L${x + 50} ${y - 37}`, 1.2, 'none') + `<circle cx="${x + 33}" cy="${y - 39}" r="2" fill="#222"/><circle cx="${x + 50}" cy="${y - 38}" r="2" fill="#222"/><circle cx="${x + 44}" cy="${y - 11}" r="1.6" fill="#222"/>` + S(`M${x + 43} ${y}q4 3 7 0`, 0.9, 'none') +
    `<circle cx="${x - 5}" cy="${y}" r="33" fill="#fff" stroke="#222" stroke-width="1.2"/>` + way(`M${Array.from({ length: 121 }, (_, i) => { const t = i / 120; const a = Math.PI / 2 + t * Math.PI * 2 * 2.6; const r = 27 * (1 - t) + 2; return `${n1(x - 5 + r * Math.cos(a))} ${n1(y + r * Math.sin(a))}`; }).join('L')}`) + '</g>')(0, 0)).join('')],
  petelki: ['Петельки', 'Пчёлка летит к цветку и кружится.', () => [[80, 36, 3], [140, 28, 4], [200, 22, 5], [260, 18, 6]].map(([y, s, n]) => way(`M48 ${y}${Array.from({ length: n }, () => `c${n1(s * 0.9)} 0 ${n1(s * 1.02)} -30 ${n1(s * 0.45)} -30c${n1(-s * 0.57)} 0 ${n1(-s * 0.45)} 30 ${n1(s * 0.55)} 30`).join('')}`) + art('c:pchela', 14, y - 24, 28, 28) + flower(184, y - 24, 0.9)).join('')],
};
const linii = Object.entries(LINII).map(([id, [t, sub, draw]]) => [id, t, sheet(P, head(t.toUpperCase(), sub) + draw())]);

/* ---------- узоры для 4–5 лет ---------- */
// У первого узора в строчке — стрелки: куда вести. Стрелка — [x, y, поворот]
const uzor = (t, list) => sheet(P, head(t, 'Точка — начало, стрелка — куда вести.') + list.map(([f, ...s], i) => { const y = 42 + i * 41; return guides(y, 24) + way(f(y)) + s.map(([x, dy, a]) => arrow({ x, y: y + dy, a })).join(''); }).join(''));
/** Стрелка на кривой: начало, она же относительно начала (как в «c» у SVG), доля пути. */
const onCurve = (x, y, [a, b, c, d, e, f], t) => { const u = 1 - t; const p = (q, r, z) => 3 * u * u * t * q + 3 * u * t * t * r + t ** 3 * z; const v = (q, r, z) => u * u * q + 2 * u * t * (r - q) + t * t * (z - r); return [x + p(a, c, e), y + p(b, d, f), (Math.atan2(v(b, d, f), v(a, c, e)) * 180) / Math.PI]; };
const many = (n, step, f) => Array.from({ length: n }, (_, i) => f(n1(LEFT + 3 + i * step))).join('');
const uzory = [
  uzor('ПАЛОЧКИ И ЗАБОРЧИКИ', [
    [(y) => many(16, 11.6, (x) => `M${x} ${y}V${y + 24}`), [18, 12, 90]],
    [(y) => many(13, 14, (x) => `M${n1(x + 7)} ${y}L${x} ${y + 24}`), [21.5, 12, 106]],
    [(y) => many(9, 20, (x) => `M${x} ${y}V${y + 24}H${x + 12}`), [18, 12, 90], [25, 24, 0]],
    [(y) => `M${LEFT + 3} ${y + 24}${'l9.5 -24l9.5 24'.repeat(9)}`, [22.75, 12, -68], [32.25, 12, 68]],
    [(y) => `M${LEFT + 3} ${y + 24}${'v-24h9.6v24h9.6'.repeat(9)}`, [18, 12, -90], [27.6, 12, 90]],
    [(y) => many(6, 30, (x) => `M${x} ${y}V${y + 24}H${x + 24}V${y}Z`), [18, 12, 90], [30, 24, 0], [42, 12, -90], [30, 0, 180]],
  ]),
  uzor('ВОЛНЫ, КРУГИ И ПЕТЛИ', [
    [(y) => `M${LEFT + 1} ${y + 12}${'c5 -16 10 -16 14.8 0c5 16 10 16 14.8 0'.repeat(6)}`, onCurve(16, 12, [5, -16, 10, -16, 14.8, 0], 0.5)],
    [(y) => `M${LEFT + 1} ${y}${'c0 32 19.7 32 19.7 0'.repeat(9)}`, onCurve(16, 0, [0, 32, 19.7, 32, 19.7, 0], 0.5)],
    [(y) => `M${LEFT + 1} ${y + 24}${'c0 -32 19.7 -32 19.7 0'.repeat(9)}`, onCurve(16, 24, [0, -32, 19.7, -32, 19.7, 0], 0.5)],
    [(y) => many(6, 30, (x) => `M${x + 12} ${y}A12 12 0 0 0 ${x + 12} ${y + 24}A12 12 0 0 0 ${x + 12} ${y}`), [18, 12, 90], [42, 12, -90]],
    [(y) => `M${LEFT + 1} ${y + 24}${'c17 0 19 -24 8.6 -24c-10.6 0 -8.6 24 11.1 24'.repeat(9)}`, onCurve(16, 24, [17, 0, 19, -24, 8.6, -24], 0.45), onCurve(24.6, 0, [-10.6, 0, -8.6, 24, 11.1, 24], 0.45)],
    [(y) => many(5, 36, (x) => `M${x + 13} ${y + 8}C${x + 6} ${y - 5} ${x - 8} ${y + 4} ${x + 13} ${y + 24}C${x + 34} ${y + 4} ${x + 20} ${y - 5} ${x + 13} ${y + 8}`), onCurve(31, 8, [-7, -13, -21, -4, 0, 16], 0.5), onCurve(31, 24, [21, -20, 7, -29, 0, -16], 0.5)],
  ]),
];

/* ---------- обложка и последняя страница тетрадки ---------- */
const hollow = (t, y, size, w = 1.4) => `<text x="105" y="${y}" font-size="${size}" style="font-weight:700;fill:#fff;stroke:#111;stroke-width:${w};stroke-linejoin:round;letter-spacing:2px">${t}</text>`;
const cover = (sub, pic, title = 'ПРОПИСИ') => sheet(P, `<rect x="12" y="12" width="186" height="273" rx="8" fill="none" stroke="#222" stroke-width="1"/>` + hollow(title, 56, 34) + text(sub, 105, 76, 10) + art(pic, 30, 88, 150, 140) + text('Имя', 42, 258, 8, 'l') + `<path d="M64 259H174" stroke="#222" stroke-width=".6"/>`);
const umeyu = (t, items, cols) => {
  const rows = Math.ceil(items.length / cols);
  const step = Math.min(182 / cols, 172 / rows);
  return sheet(P, head('Я УМЕЮ!', `${t} Раскрась кружок, когда получится.`) + items.map((x, i) => {
    const r = Math.floor(i / cols);
    const k = Math.min(cols, items.length - r * cols);
    const [cx, cy] = [105 + ((i % cols) - (k - 1) / 2) * step, 40 + (172 - rows * step) / 2 + (r + 0.5) * step];
    return `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(step * 0.42)}" fill="#fff" stroke="#222" stroke-width=".9"/>` + text(x, n1(cx), n1(cy + step * (String(x).length > 3 ? 0.055 : 0.13)), n1(step * (String(x).length > 3 ? 0.17 : 0.38)));
  }).join('') + text('МОЛОДЕЦ,', 62, 248, 12) + `<path d="M98 250H186" stroke="#222" stroke-width=".6"/>` + text('!', 191, 248, 12));
};

/* ---------- комплекты ---------- */
const bukva = (list) => [...list].map((b) => bukvy.find((x) => x[0] === b)[1]);
const cifra = (...list) => list.map((n) => cifry.find((x) => x[0][0] === n)[1]);
const slog = (list) => [...list].map((b) => slogi.find((x) => x[0] === b)[1]);
const KOMPLEKTY = {
  '3-4-goda': { h: 'Прописи 3–4 года', sheets: linii.map((x) => x[2]), cover: cover('3–4 года', 'kot-malysham'), last: umeyu('Что я уже нарисовал?', linii.map((x) => x[1]), 3), show: [0, 3], who: '10 листов: первые линии', about: 'Дождик, лучики солнышка, ниточки у шариков, дорожки, волны, петельки. Рука учится вести линию.' },
  '4-5-let': { h: 'Прописи 4–5 лет', sheets: [...uzory, ...cifra(1, 2, 3, 4, 5), ...bukva('АОУ')], cover: cover('4–5 лет', 'zayac-malysham'), last: umeyu('Что я уже пишу?', [1, 2, 3, 4, 5, 'А', 'О', 'У'], 3), show: [2, 7], who: '10 листов: узоры, цифры 1–5, буквы А, О, У', about: 'Палочки, волны и петли, потом первые цифры и буквы. У каждой показано, откуда начинать.' },
  '5-6-let': { h: 'Прописи 5–6 лет', sheets: [...cifra(6, 7, 8, 9, 10, 0), ...bukva('МСКЛРТДИ')], cover: cover('5–6 лет', 'sova'), last: umeyu('Что я уже пишу?', [6, 7, 8, 9, 10, 0, ...'МСКЛРТДИ'], 4), show: [6, 0], who: '14 листов: цифры 6–10 и 0, восемь букв', about: 'На листах с буквами большая буква со стрелками, рисунок, строчки, слово и «найди букву», на листах с цифрами образец, строчки и счёт.' },
  '6-7-let': { h: 'Прописи 6–7 лет', sheets: [...kletka, ...slog('МЛРСНКТПВД'), ...slova.slice(0, 6).map((x) => x[3])], cover: cover('6–7 лет', 'pervoklassnica'), last: umeyu('Что я уже читаю и пишу?', [...'МЛРСНКТПВД'].map((b) => `${b}А`), 4), show: [2, 12], who: '18 листов: цифры в клетку, слоги, слова', about: 'Подготовка к школе печатными буквами: слоги с десятью согласными и 24 коротких слова с картинками.' },
};
const VSE = {
  cifry: { dir: 'propisi-cifry/', name: 'propisi-vse-cifry', h: 'Прописи: все цифры от 0 до 10', sheets: [...cifra(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0), vseCifry, ...kletka], cover: cover('Цифры от 0 до 9 и число 10', 'raketa'), last: umeyu('Что я уже пишу?', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0], 4), show: [0, 4] },
  bukvy: { dir: 'propisi-bukvy/', name: 'propisi-vse-bukvy', h: 'Прописи: вся азбука', sheets: [...bukvy.map((x) => x[1]), azbuka], cover: cover('Печатные буквы от А до Я', 'medv-malysham'), last: umeyu('Какие буквы я пишу?', BUKVY.map((x) => x[0]), 6), show: [0, 1] },
};

if (process.argv[2] === 'obzor') {
  const groups = { cifry: [...cifry.map((x) => x[1]), vseCifry, ...kletka], bukvy: [...bukvy.map((x) => x[1]), azbuka], linii: [...linii.map((x) => x[2]), ...uzory], slogi: [...slogi.map((x) => x[1]), ...slova.map((x) => x[3])], oblozhki: [...Object.values(KOMPLEKTY), ...Object.values(VSE)].flatMap((k) => [k.cover, k.last]) };
  const [from = 0, count = 99] = (process.argv[5] ?? '').split('+').filter(Boolean).map(Number);
  const list = groups[process.argv[4]].slice(from, from + count);
  const cols = Math.min(Number(process.argv[6]) || 6, list.length);
  const w = Math.floor(1880 / cols) - 6;
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1880, height: Math.ceil(list.length / cols) * (Math.ceil(w * 1.4143) + 4) } });
  await p.setContent(`<style>${CSS}body{background:#999;display:flex;flex-wrap:wrap;gap:4px}</style>${list.map((q) => q.replace(/width="210mm" height="297mm"/, `width="${w}" height="${Math.ceil(w * 1.4143)}"`)).join('')}`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: process.argv[3] });
  await b.close();
  process.exit(0);
}

/* ---------- запись ---------- */
const DIR = 'site/shablony/';
const jobs = [];
const cards = {};
/** Лист и его карточка. */
const add = (group, dir, file, t, alt, s) => {
  jobs.push(async (p) => { await writePdf(p, `${DIR}${dir}${file}.pdf`, alt, [s]); await writeWebp(p, `${DIR}${dir}${file}.webp`, topOf(s)); });
  (cards[group] ??= []).push(card(file, t, alt));
};
/** Комплект: листы А4, тетрадка А5 с обложкой для двусторонней печати и картинка. Возвращает, сколько листов бумаги уйдёт на тетрадку. */
const set = (dir, name, { h, sheets, cover: c, last, show }) => {
  const book = [c, ...sheets, last];
  if (book.length % 4) throw new Error(`${name}: в тетрадке ${book.length} страниц, а нужно кратно четырём`);
  jobs.push(async (p) => {
    const file = `${DIR}${dir}${name}`;
    await writePdf(p, `${file}.pdf`, h, sheets);
    await writePdf(p, `${file}-tetradkoy.pdf`, h, book);
    writeFileSync(`${file}-tetradkoy.pdf`, (await composeSpreads(readFileSync(`${file}-tetradkoy.pdf`), planBooklet(book.length), { paper: 'A4', flip: 'short' })).bytes);
    await writeShow(p, `${file}.webp`, show.map((i) => sheets[i]));
  });
  return book.length / 4;
};
for (const d of ['propisi/', 'propisi-cifry/', 'propisi-bukvy/']) mkdirSync(DIR + d, { recursive: true });
for (const [[n, , w], s] of cifry) add('cifry', 'propisi-cifry/', `propis-cifra-${n}`, `${n === 10 ? 'Число' : 'Цифра'} ${n}`, `Пропись: ${n === 10 ? 'число' : 'цифра'} ${n}, ${w}`, s);
add('cifry-eshche', 'propisi-cifry/', 'propis-cifry-na-liste', 'Все цифры на листе', 'Пропись: все цифры на одном листе', vseCifry);
kletka.forEach((s, i) => add('cifry-eshche', 'propisi-cifry/', `propis-cifry-v-kletku-${i + 1}`, i ? 'В клетку: 6–9 и 0' : 'В клетку: 1–5', `Пропись: цифры в клетку, ${i ? '6, 7, 8, 9 и 0' : 'от 1 до 5'}`, s));
for (const [b, s] of bukvy) add(GLASNYE.includes(b) ? 'glasnye' : 'ЪЬ'.includes(b) ? 'znaki' : 'soglasnye', 'propisi-bukvy/', `propis-bukva-${LAT[b]}`, `Буква ${b}`, `Пропись: буква ${b}, ${SLOVA[b][0]}`, s);
add('azbuka', 'propisi-bukvy/', 'propis-azbuka-na-liste', 'Вся азбука на листе', 'Пропись: вся азбука на одном листе', azbuka);
for (const [id, t, s] of linii) add('linii', 'propisi/', `propis-linii-${id}`, t, `Пропись для малышей: ${t.toLowerCase().replace('?', '')}`, s);
for (const [b, s] of slogi) add('slogi', 'propisi/', `propis-slogi-${LAT[b]}`, `Слоги с буквой ${b}`, `Пропись: слоги ${[...(b === 'К' ? 'АОУИЕ' : 'АОУЫИ')].map((v) => b + v).join(', ')}`, s);
for (const [n, t, words, s] of slova) add('slova', 'propisi/', `propis-slova-${n}`, words.join(', '), `Пропись: ${t.toLowerCase()} — ${words.join(', ')}`, s);
const paper = (n) => `${n} ${n < 5 ? 'листа' : 'листов'}`;
const both = (name, n) => `Тетрадкой с обложкой: <a href="${name}-tetradkoy.pdf" download>${paper(n)} бумаги, печать с двух сторон</a>`;
const vozrast = Object.entries(KOMPLEKTY).map(([id, k]) => {
  const name = `propisi-${id}`;
  return [name, k.h, k.who, `${k.about} ${both(name, set('propisi/', name, k))}.`];
});
const vse = Object.fromEntries(Object.entries(VSE).map(([id, k]) => [id, set(k.dir, k.name, k)]));
await run(jobs);
const page = (d) => `${DIR}${d}index.html`;
for (const d of ['propisi/', 'propisi-cifry/', 'propisi-bukvy/']) if (existsSync(page(d))) fillPics(page(d), cards);
if (readFileSync(page('propisi/'), 'utf8').includes('<!-- papka:vozrast -->')) fillCards(page('propisi/'), { vozrast }, 'распечатать бесплатно');
console.log('тетрадки, листов бумаги:', vse);

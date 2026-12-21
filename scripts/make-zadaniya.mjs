// Состав числа, примеры для 1 класса и лабиринты — site/shablony/sostav-chisla/, /primery-1-klass/, /labirinty/.
// Запуск: node scripts/make-zadaniya.mjs (нужен Edge). Рисунков-нейросетей нет: всё считает программа, зерно постоянное.
import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { CSS, P, sheet, text, pic } from './lib/listy.mjs';
import { PIC } from './lib/risunki.mjs';
import { writePdf, writeWebp, topOf, run, card, fillPics } from './lib/pechat.mjs';
import { SILHOUETTES, KARTINKI, rows } from './lib/kletochki.mjs';
import { makeSums } from '../site/js/primery.js';
import { LAYOUTS, primerySvg } from '../site/js/list-primerov.js';
import { LEVELS, PAIRS, rectMask, goodMaze, geometry, wallsPath, pathPoints, seeded } from '../site/js/labirint.js';

const DIR = 'site/shablony/';
const S = `${DIR}sostav-chisla/`;
const E = `${DIR}primery-1-klass/`;
const L = `${DIR}labirinty/`;
for (const d of [S, E, `${L}kartinki`]) mkdirSync(d, { recursive: true });
const jobs = [];
const cards = {};
/** Файл и его карточка: лист, картинка из верхней части листа. */
const add = (group, dir, file, label, title, sheets, preview = topOf(sheets[0])) => {
  jobs.push(async (p) => {
    await writePdf(p, `${dir}${file}.pdf`, title, sheets);
    if (label) await writeWebp(p, `${dir}${file}.webp`, preview);
  });
  if (label) (cards[group] ??= []).push(card(file, label, title));
};
const title = (t, sub = '') => text(t, 105, 17, 9) + (sub && text(sub, 105, 25.5, 4.8, ''));

/* ---------- состав числа ---------- */
const PINK = '#fde4ef';
/** Домик: число на крыше, на каждом этаже два числа. show — какие окна заполнены: 'both', 'left', 'right', функция этажа. */
function house(n, x, base, w, floors, h, show = () => 'both') {
  const top = base - floors.length * h;
  const roof = w * 0.36;
  let out = `<path d="M${x - 3} ${top}L${x + w / 2} ${top - roof}L${x + w + 3} ${top}Z" fill="${PINK}" stroke="#222" stroke-width=".7" stroke-linejoin="round"/>` + text(n, x + w / 2, top - roof * 0.2, roof * 0.55);
  floors.forEach(([a, b], i) => {
    const y = top + i * h;
    const s = show(i);
    out += [0, 1].map((k) => `<rect x="${x + (k * w) / 2}" y="${y}" width="${w / 2}" height="${h}" fill="#fff" stroke="#222" stroke-width=".5"/>`).join('');
    if (s !== 'right') out += text(a, x + w / 4, y + h * 0.74, h * 0.68, '');
    if (s !== 'left') out += text(b, x + (3 * w) / 4, y + h * 0.74, h * 0.68, '');
  });
  return out;
}
const half = (n, from = 1) => Array.from({ length: Math.floor(n / 2) - from + 1 }, (_, i) => [i + from, n - i - from]);
const full = (n) => Array.from({ length: n - 1 }, (_, i) => [i + 1, n - i - 1]);
const hide = (n) => {
  const rnd = seeded(n * 7919);
  const side = Array.from({ length: n }, () => (rnd() < 0.5 ? 'left' : 'right'));
  if (n > 3 && new Set(side.slice(0, 2)).size === 1) side[1] = side[0] === 'left' ? 'right' : 'left';
  return (i) => side[i];
};
const nine = (nums, pairs, blank) => nums.map((n, i) => house(n, 18 + (i % 3) * 62, 108 + Math.floor(i / 3) * 86, 50, pairs(n), 10.4, blank ? hide(n) : undefined)).join('');
const do10 = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const do18 = [11, 12, 13, 14, 15, 16, 17, 18];
const over = (n) => half(n, n - 9); // оба числа однозначные: 9 + 2, 8 + 3 …
const tablica10 = sheet(P, title('СОСТАВ ЧИСЛА ДО 10', 'На каждом этаже два числа, вместе они дают число на крыше.') + nine(do10, half));
const tablica18 = sheet(P, title('СОСТАВ ЧИСЕЛ ОТ 11 ДО 18', 'Эти пары помогают считать через десяток.') + nine(do18, over));
add('sostav', S, 'sostav-chisla-tablica', 'Таблица-домики с ответами', 'Состав числа: таблица-домики до 18', [tablica10, tablica18]);
add('sostav', S, 'sostav-chisla-domiki', 'Домики до 10: впиши числа', 'Состав числа: домики до 10, впиши числа', [sheet(P, title('ЗАСЕЛИ ДОМИКИ', 'Какого числа не хватает на этаже? Вместе должно получиться число на крыше.') + nine(do10, half, true)), tablica10]);
add('sostav', S, 'sostav-chisla-domiki-do-18', 'Домики от 11 до 18', 'Состав чисел от 11 до 18: домики', [sheet(P, title('ЗАСЕЛИ ДОМИКИ', 'Какого числа не хватает на этаже? Вместе должно получиться число на крыше.') + nine(do18, over, true)), tablica18]);

const cardsList = do10.flatMap((n) => half(n).map(([a, b]) => [n, a, b]));
const cut = (cell) => cardsList.map((c, i) => `<rect class="cut" x="${10 + (i % 5) * 38}" y="${11 + Math.floor(i / 5) * 55}" width="38" height="55"/>${cell(c, i)}`).join('');
add('sostav', S, 'sostav-chisla-kartochki', 'Карточки: 25 штук', 'Состав числа: карточки для вырезания', [
  sheet(P, cut(([n, a], i) => {
    const [x, y] = [10 + (i % 5) * 38, 11 + Math.floor(i / 5) * 55];
    return text(n, x + 19, y + 22, 18) + text(a, x + 11, y + 44, 13, '') + `<path d="M${x + 15} ${y + 32}L${x + 18} ${y + 26}L${x + 21} ${y + 32}" fill="none" stroke="#999" stroke-width=".6"/><rect x="${x + 21}" y="${y + 34}" width="12" height="12" rx="1.5" fill="none" stroke="#222" stroke-width=".6"/>`;
  }), false),
  sheet(P, cardsList.map((c, i) => [c, i]).map(([[n, a, b], i]) => {
    const x = 10 + (4 - (i % 5)) * 38; // оборот: столбцы наоборот, чтобы ответ лёг за свою карточку
    const y = 11 + Math.floor(i / 5) * 55;
    return text(b, x + 19, y + 28, 20) + text(`${a} + ${b} = ${n}`, x + 19, y + 42, 5.5, 's');
  }).join(''), false),
]);

const frames = [4, 7, 2, 9, 5, 8, 1, 6, 3, 7, 5, 8];
const frame = (answers) => frames.map((k, i) => {
  const x = 14 + (i % 3) * 63;
  const y = 36 + Math.floor(i / 3) * 62;
  const dots = Array.from({ length: 10 }, (_, j) => {
    const [cx, cy] = [x + (j % 5) * 11, y + Math.floor(j / 5) * 11];
    return `<rect x="${cx}" y="${cy}" width="11" height="11" fill="#fff" stroke="#222" stroke-width=".5"/>` + (j < k ? `<circle cx="${cx + 5.5}" cy="${cy + 5.5}" r="3.8" fill="#222"/>` : answers ? `<circle cx="${cx + 5.5}" cy="${cy + 5.5}" r="3.8" fill="${PINK}" stroke="#222" stroke-width=".4"/>` : '');
  }).join('');
  return dots + text(answers ? `${k} и ${10 - k}` : `${k} и ___`, x + 27.5, y + 36, 9, '');
}).join('');
add('sostav', S, 'sostav-chisla-desyat', 'Сколько до десяти?', 'Состав числа 10: сколько до десяти', [false, true].map((a) => sheet(P, title(a ? 'СКОЛЬКО ДО ДЕСЯТИ: ОТВЕТЫ' : 'СКОЛЬКО ДО ДЕСЯТИ?', a ? '' : 'Дорисуй кружки в пустых клетках. Сколько дорисовал? Запиши.') + frame(a))));

const oneNumber = (n, answers) => {
  const list = full(n);
  const h = 13;
  const base = 38 + 25 + list.length * h;
  const step = Math.min(10, 84 / n);
  const circles = list.map(([a, b], i) => {
    const y = 48 + i * h + (9 - list.length) * 1.2;
    return Array.from({ length: n }, (_, j) => `<circle cx="${104 + j * step}" cy="${y}" r="${step * 0.4}" fill="${answers && j < a ? '#f48fb1' : '#fff'}" stroke="#222" stroke-width=".5"/>`).join('') + text(`${a} и ${answers ? b : '__'}`, 104 + n * step + 1, y + 2, 5.6, 'l');
  }).join('');
  const tasks = list.flatMap(([a, b]) => [[`${a} + `, b, ` = ${n}`], [`${n} − ${a} = `, b, '']]);
  const y0 = base + 30;
  const drill = tasks.map(([p, r, q], i) => {
    const x = 20 + (i % 3) * 62;
    return text(`${p}${answers ? r : '___'}${q}`, x, y0 + Math.floor(i / 3) * 14, 8, 'l');
  }).join('');
  return sheet(P, title(`СОСТАВ ЧИСЛА ${n}`, answers ? 'Ответы' : '') + house(n, 24, base, 50, list, h, answers ? undefined : hide(n)) + text('Раскрась кружки двумя цветами', 104, 38, 5, 'l') + circles + text(answers ? '' : 'Реши', 20, y0 - 12, 6, 'b l') + drill);
};
const numbers = [3, 4, 5, 6, 7, 8, 9, 10];
for (const n of numbers) add('chisla', S, `sostav-chisla-${n}`, `Число ${n}`, `Состав числа ${n}`, [oneNumber(n, false), oneNumber(n, true)]);
jobs.push((p) => writePdf(p, `${S}sostav-chisla-vse.pdf`, 'Состав числа от 3 до 10', [...numbers.map((n) => oneNumber(n, false)), ...numbers.map((n) => oneNumber(n, true))]));

/* ---------- примеры ---------- */
const SETS = [
  ['list-primery-do-10-slozhenie', 'До 10: сложение', 'Примеры до 10: сложение', '10', 'add', false],
  ['list-primery-do-10-vychitanie', 'До 10: вычитание', 'Примеры до 10: вычитание', '10', 'sub', false],
  ['list-primery-do-10', 'До 10: вперемешку', 'Примеры до 10: сложение и вычитание', '10', 'mix', false],
  ['list-primery-do-10-s-okoshkami', 'До 10: с окошками', 'Примеры до 10 с окошками', '10', 'mix', true],
  ['list-primery-do-20', 'До 20, без перехода', 'Примеры до 20 без перехода через десяток', '20', 'mix', false],
  ['list-primery-do-20-perehod', 'До 20, через десяток', 'Примеры до 20 с переходом через десяток', 'perehod', 'mix', false],
  ['list-primery-do-100', 'До 100, 2 класс', 'Примеры до 100: сложение и вычитание', '100', 'mix', false],
];
SETS.forEach(([file, label, name, range, op, gap], k) => {
  const rnd = seeded(1000 + k * 77);
  const variants = Array.from({ length: 4 }, () => makeSums(range, op, 36, { gap, rnd }));
  const make = (answers) => variants.map((list, v) => sheet(P, primerySvg({ list, layout: LAYOUTS[36], variant: v + 1, answers })));
  add('primery', E, file, label, name, [...make(false), ...make(true)]);
});

/* ---------- лабиринты ---------- */
const mazeSheet = (m, pair, answer, name) => {
  const g = geometry(m.maze);
  const way = answer ? `<path d="M${pathPoints(m.doors, m.path, g).map((q) => q.join(' ')).join('L')}" fill="none" stroke="#f48fb1" stroke-width="${g.s * 0.24}" stroke-linecap="round" stroke-linejoin="round"/>` : '';
  const pics = pair ? pic(pair[0], ...g.start, 26) + pic(pair[1], ...g.finish, 26) : '';
  return sheet(P, text(answer ? 'Ответ' : name ?? pair[2], 105, 15, 7.5) + way + `<path d="${wallsPath(m.maze, m.doors, g)}" fill="none" stroke="#222" stroke-width="${g.line}" stroke-linecap="round"/>` + pics + (pair ? '' : marks(m, g)), false) .replace('</svg>', `${text('книжкой.рф', 22, 291, 3, 's')}</svg>`);
};
/** У фигур вход и выход — кружок и звёздочка снаружи. */
function marks({ doors }, g) {
  return doors.map(([x, y, dx, dy], i) => {
    const [cx, cy] = [g.x + (x + 0.5 + dx * 1.05) * g.s, g.y + (y + 0.5 + dy * 1.05) * g.s];
    const r = Math.max(2.6, g.s * 0.42);
    if (!i) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#222"/>`;
    const star = Array.from({ length: 10 }, (_, k) => { const a = (Math.PI * k) / 5 - Math.PI / 2; const q = k % 2 ? r * 0.55 : r * 1.25; return `${(cx + q * Math.cos(a)).toFixed(2)} ${(cy + q * Math.sin(a)).toFixed(2)}`; });
    return `<path d="M${star.join('L')}Z" fill="#fff" stroke="#222" stroke-width=".7" stroke-linejoin="round"/>`;
  }).join('');
}
const PER = 6;
for (const [level, { w, h, title: t, age }] of Object.entries(LEVELS)) {
  const list = Array.from({ length: PER }, (_, i) => {
    const pair = PAIRS[(i + Object.keys(LEVELS).indexOf(level) * 2) % PAIRS.length];
    return { pair, m: goodMaze(rectMask(w, h), { rnd: seeded(31 * w * h + i * 1009 + 5) }) };
  });
  list.forEach(({ pair, m }, i) => add(level, L, `labirint-${level}-${i + 1}`, pair[3], `Лабиринт: ${pair[2].toLowerCase().replace('деду морозу', 'Деду Морозу')}`, [mazeSheet(m, pair, false), mazeSheet(m, pair, true)], `<svg width="100" height="100" viewBox="0 0 297 297"><g transform="translate(43 0)">${mazeSheet(m, pair, false).replace(/<svg class="sheet"[^>]*>/, '').replace(/<\/svg>$/, '')}</g></svg>`));
  jobs.push((p) => writePdf(p, `${L}labirint-${level}-vse.pdf`, `Лабиринты: ${t.toLowerCase()}, ${age}`, [...list.map((x) => mazeSheet(x.m, x.pair, false)), ...list.map((x) => mazeSheet(x.m, x.pair, true))]));
}
const FIGURES = [...['gribok', 'mashinka', 'elochka', 'utochka', 'sobachka', 'kotik', 'robot', 'zamok', 'zhiraf'].map((id) => SILHOUETTES.find((s) => s[0] === id)).map(([id, t, s]) => [id, t, rows(s)]), ...['serdechko', 'yabloko', 'kit'].map((id) => KARTINKI.find((k) => k.id === id)).map((k) => [k.id, k.title, k.cells.map((r) => r.replace(/[^.]/g, '#'))])];
const kit = FIGURES.find((f) => f[0] === 'kit'); // фонтан у кита держится на уголках — берём тело
kit[2] = kit[2].slice(4, 10).map((r) => r);
const figures = FIGURES.map(([id, t, mask], i) => {
  const twice = mask.flatMap((r) => { const s = [...r].map((c) => c + c).join(''); return [s, s]; });
  return { id, t, m: goodMaze(twice, { rnd: seeded(5000 + i * 313), figure: true }) };
});
for (const { id, t, m } of figures) add('figury', L, `labirint-figura-${id}`, t, `Лабиринт-фигура: ${t.toLowerCase()}`, [mazeSheet(m, null, false, 'От кружка к звёздочке'), mazeSheet(m, null, true)], `<svg width="100" height="100" viewBox="0 45 210 210">${mazeSheet(m, null, false, ' ').replace(/<svg class="sheet"[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`);
jobs.push((p) => writePdf(p, `${L}labirint-figury-vse.pdf`, 'Лабиринты-фигуры', [...figures.map((x) => mazeSheet(x.m, null, false, 'От кружка к звёздочке')), ...figures.map((x) => mazeSheet(x.m, null, true))]));
// Рисунки для лабиринта, который собирает браузер
for (const n of new Set(PAIRS.flatMap(([a, b]) => [a, b]))) {
  if (!PIC[n]) throw new Error(`нет рисунка ${n}`);
  jobs.push(async (p) => {
    await p.setViewportSize({ width: 300, height: 300 });
    await p.setContent(`<style>${CSS}body{background:none}</style>${pic(n, 0, 0, 300)}`);
    writeFileSync(`${L}kartinki/${n}.png`, await p.screenshot({ omitBackground: true }));
  });
}

await run(jobs);
for (const dir of [S, E, L]) if (existsSync(`${dir}index.html`)) fillPics(`${dir}index.html`, cards);

// Слоги и «Найди лишнее» — site/shablony/slogi/ и /naydi-lishnee/, /lishnee-slovo/. Запуск: node scripts/make-logika.mjs (нужен Edge).
// Слова, ряды и ответы — в lib/logika.mjs, рисунки — из общей библиотеки.
import { mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text, pic } from './lib/listy.mjs';
import { writePdf, writeWebp, topOf, run, card, fillPics } from './lib/pechat.mjs';
import { VOWELS, CONSONANTS, syllables, WORDS, PAIRS, ODD, ROWS, SHOWN, rowItems, ODD_WORDS } from './lib/logika.mjs';
import { seeded } from '../site/js/labirint.js';

const DIR = 'site/shablony/';
const S = `${DIR}slogi/`;
const N = `${DIR}naydi-lishnee/`;
const W = `${DIR}lishnee-slovo/`;
for (const d of [S, N, W]) mkdirSync(d, { recursive: true });
const jobs = [];
const cards = {};
const add = (group, dir, file, label, name, sheets) => {
  jobs.push(async (p) => {
    await writePdf(p, `${dir}${file}.pdf`, name, sheets);
    await writeWebp(p, `${dir}${file}.webp`, topOf(sheets[0]));
  });
  (cards[group] ??= []).push(card(file, label, name));
};
const all = (dir, file, name, list) => jobs.push((p) => writePdf(p, `${dir}${file}.pdf`, name, [...list.map((x) => x[0]), ...list.flatMap((x) => x.slice(1))]));
const title = (t, sub = '') => text(t, 105, 17, 9) + (sub && text(sub, 105, 25.5, 4.8, ''));
const shuffled = (list, rnd) => list.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** Слог: гласная красная — её тянем голосом. */
const syl = (s, x, y, size) => `<text class="b" x="${x}" y="${y}" font-size="${size}">${[...s].map((c) => (VOWELS.includes(c) ? `<tspan style="fill:#d32f2f">${c}</tspan>` : c)).join('')}</text>`;

/* ---------- слоги ---------- */
const tableSheet = sheet(P, title('СЛОГОВАЯ ТАБЛИЦА') + [...VOWELS].map((v, i) => syl(v, 38 + i * 19, 32, 8)).join('') + CONSONANTS.map((c, j) => {
  const y = 37 + j * 12.3;
  const have = new Set(syllables(c));
  return `<rect x="12" y="${y}" width="186" height="12.3" fill="${j % 2 ? '#fff' : '#f4f1ea'}"/>` + text(c, 21, y + 9, 8) + VOWELS.map((v, i) => (have.has(c + v) ? syl(c + v, 38 + i * 19, y + 9, 8) : text('·', 38 + i * 19, y + 9, 8, 's'))).join('');
}).join(''));
add('obshchie', S, 'slogi-tablica', 'Слоговая таблица', 'Слоговая таблица: все буквы', [tableSheet]);

const EASY = [['М', 'С', 'Л', 'Р', 'Н'], ['К', 'Т', 'П', 'Б', 'В', 'Д', 'З', 'Г'], CONSONANTS];
const readSheets = EASY.map((letters, k) => {
  const rnd = seeded(400 + k * 31);
  const pool = letters.flatMap(syllables).filter((s) => k || 'АОУЫИ'.includes(s[1]));
  const list = [];
  while (list.length < 50) for (const s of shuffled(pool, rnd)) if (list.at(-1) !== s && list.length < 50) list.push(s);
  return sheet(P, title('ЧИТАЕМ СЛОГИ', ['Первые буквы: М, С, Л, Р, Н', 'Больше букв: К, Т, П, Б, В, Д, З, Г', 'Все буквы вперемешку'][k]) + list.map((s, i) => syl(s, 30 + (i % 5) * 37.5, 48 + Math.floor(i / 5) * 25, 15)).join(''));
});
add('obshchie', S, 'slogi-chitaem', 'Читаем слоги: 3 листа', 'Читаем слоги: от лёгких к трудным', readSheets);

const cardList = [...VOWELS, ...CONSONANTS.flatMap((c) => syllables(c).filter((s) => 'АОУЫИЕ'.includes(s[1])))];
const perPage = 40;
const cardSheets = Array.from({ length: Math.ceil(cardList.length / perPage) }, (_, p) => sheet(P, cardList.slice(p * perPage, (p + 1) * perPage).map((s, i) => {
  const [x, y] = [10 + (i % 5) * 38, 10.5 + Math.floor(i / 5) * 34.5];
  return `<rect class="cut" x="${x}" y="${y}" width="38" height="34.5"/>` + syl(s, x + 19, y + 23, 17);
}).join(''), false));
add('obshchie', S, 'slogi-kartochki', `Карточки: ${cardList.length} штук`, 'Слоги: карточки для вырезания', cardSheets);

PAIRS.forEach(([name, list], k) => {
  const order = shuffled(list.map((_, i) => i), seeded(77 + k * 5));
  if (order.every((v, i) => v === i)) order.reverse();
  const yOf = (i) => 40 + i * 41;
  const make = (answer) => sheet(P, title('ПРОЧИТАЙ И СОЕДИНИ', answer ? 'Ответ' : 'Прочитай слово по слогам и проведи линию к рисунку.') + (answer ? list.map((_, i) => `<path d="M96 ${yOf(i) + 16}L146 ${yOf(order.indexOf(i)) + 16}" stroke="#f48fb1" stroke-width="2.4" stroke-linecap="round"/>`).join('') : '') +
    list.map(([w], i) => { const size = Math.min(13, 78 / (w.length * 0.66)); return syl(w, 52, yOf(i) + 20, size.toFixed(1)) + `<circle cx="96" cy="${yOf(i) + 16}" r="1.6" fill="#222"/>`; }).join('') +
    order.map((o, i) => pic(list[o][1], 154, yOf(i), 32) + `<circle cx="146" cy="${yOf(i) + 16}" r="1.6" fill="#222"/>`).join(''));
  add('soedini', S, `slogi-soedini-${k + 1}`, name, `Прочитай по слогам и соедини: ${name.toLowerCase()}`, [make(false), make(true)]);
});

const ORDER = [...'МСЛРНКТПБВДЗГШЖЧХЦФЩ']; // примерно так буквы идут в букварях: от лёгких к редким
const letterSheets = ORDER.map((c, k) => {
  const rnd = seeded(900 + k * 17);
  const list = syllables(c);
  const mixed = [...shuffled(list, rnd), ...shuffled(list, rnd), ...shuffled(list, rnd)].slice(0, 15);
  const back = ['А', 'О', 'У', 'И', 'Е'].map((v) => v + c);
  const head = (t, y) => text(t, 18, y, 5, 's l');
  return sheet(P, title(`СЛОГИ С БУКВОЙ ${c}`) + head('Читай и тяни красную букву', 32) + list.map((s, i) => syl(s, 28 + (i % 5) * 38.5, 48 + Math.floor(i / 5) * 19, 15)).join('') +
    head('Теперь наоборот', 86) + back.map((s, i) => syl(s, 28 + i * 38.5, 102, 15)).join('') +
    head('Вперемешку', 120) + mixed.map((s, i) => syl(s, 28 + (i % 5) * 38.5, 136 + Math.floor(i / 5) * 18, 13)).join('') +
    head('Прочитай слова', 192) + WORDS[c].map((w, i) => syl(w, 57 + (i % 2) * 96, 212 + Math.floor(i / 2) * 26, Math.min(14, 84 / (w.length * 0.66)).toFixed(1))).join('') +
    head('Обведи слоги, которые прочитал сам', 262));
});
ORDER.forEach((c, k) => add('bukvy', S, `slogi-bukva-${'m s l r n k t p b v d z g sh zh ch h c f shch'.split(' ')[k]}`, `Буква ${c}`, `Слоги с буквой ${c}`, [letterSheets[k]]));
all(S, 'slogi-bukvy-vse', 'Слоги: 20 букв', letterSheets.map((s) => [s]));

/* ---------- найди лишнее ---------- */
const oddSets = ODD.map(([name, rows], k) => {
  const rnd = seeded(1300 + k * 11);
  let last = -1;
  const laid = rows.map(([same, odd, why]) => {
    let at = Math.floor(rnd() * 4);
    if (at === last) at = (at + 1) % 4; // лишний не стоит дважды подряд на одном месте
    last = at;
    const items = same.split(' ');
    items.splice(at, 0, odd);
    return { items, at, why };
  });
  const make = (answer) => sheet(P, title('НАЙДИ ЛИШНЕЕ', answer ? 'Ответы. Если ребёнок объяснил по-своему и логично, это тоже верно.' : 'В каждом ряду зачеркни то, что не подходит. Почему?') + laid.map(({ items, at, why }, j) => {
    const y = 33 + j * 41.5;
    return `<rect x="12" y="${y}" width="186" height="38.5" rx="3" fill="none" stroke="#999" stroke-width=".4"/>` + items.map((n, i) => {
      const x = 18 + i * 46;
      return pic(n, x + 3, y + (answer ? 1 : 3), answer ? 28 : 32) + (answer && i === at ? `<path d="M${x + 4} ${y + 2}l26 26m0 -26l-26 26" stroke="#e5007d" stroke-width="1.6" stroke-linecap="round"/>` : '');
    }).join('') + (answer ? text(why, 105, y + 35, 4.8, '') : '');
  }).join(''));
  const pair = [make(false), make(true)];
  add('lishnee', N, `lishnee-${k + 1}`, name, `Найди лишнее: ${name.toLowerCase()}`, pair);
  return pair;
});
all(N, 'lishnee-vse', 'Найди лишнее', oddSets);

const rowSets = ROWS.map(([name, rows], k) => {
  const make = (answer) => sheet(P, title('ПРОДОЛЖИ РЯД', answer ? 'Ответы' : 'Что идёт дальше? Дорисуй в пустых клетках.') + rows.map((r, j) => {
    const y = 38 + j * 50;
    // Два этажа по пять: так рисунки крупнее
    return rowItems(r).map((n, i) => {
      const [x, yy] = [14 + (i % 5) * 36.8, y + Math.floor(i / 5) * 22.5];
      const empty = i >= SHOWN;
      return `<rect x="${x}" y="${yy}" width="35" height="21.5" rx="2" fill="${empty && answer ? '#fde4ef' : '#fff'}" stroke="${empty ? '#222' : '#bbb'}" stroke-width="${empty ? 0.6 : 0.3}"/>` + (empty && !answer ? '' : pic(n, x + 7.5, yy + 0.8, 20));
    }).join('');
  }).join(''));
  const pair = [make(false), make(true)];
  add('ryady', N, `ryad-${k + 1}`, name, `Продолжи ряд: ${name.toLowerCase()}`, pair);
  return pair;
});
all(N, 'ryad-vse', 'Продолжи ряд', rowSets);

/* ---------- найди лишнее слово ---------- */
const wordSets = ODD_WORDS.map(({ name, grade, task, write, rows }, k) => {
  const rnd = seeded(2100 + k * 13);
  let last = -1;
  const laid = rows.map(([same, odd, why, hint]) => {
    let at = Math.floor(rnd() * 4);
    if (at === last) at = (at + 1) % 4;
    last = at;
    const words = shuffled(same.split(' '), rnd);
    words.splice(at, 0, odd);
    return { words, at, why, hint };
  });
  const H = 24.6;
  const make = (answer) => sheet(P, title('НАЙДИ ЛИШНЕЕ СЛОВО', answer ? 'Ответы' : task) + laid.map(({ words, at, why, hint }, j) => {
    const y = 32 + j * H;
    const wy = y + (hint ? 13 : write || answer ? 10 : 14);
    const under = answer ? text(why, 105, y + 20.5, 4.4, '') : write ? text('Потому что', 22, y + 20.5, 4.2, 's l') + `<path d="M46 ${y + 21}H194" stroke="#777" stroke-width=".35"/>` : '';
    return `<rect x="10" y="${y}" width="190" height="${H - 2}" rx="2.5" fill="none" stroke="#bbb" stroke-width=".35"/>` + text(j + 1, 15.5, wy, 4.6, 's') + (hint ? text(hint, 105, y + 5.4, 3.9, 's') : '') +
      words.map((w, i) => {
        const x = 43 + i * 44;
        return (answer && i === at ? `<rect x="${x - 21.5}" y="${wy - 6.2}" width="43" height="8.6" rx="4.3" fill="#fbc4dd"/>` : '') + text(w, x, wy, rows.flatMap((r) => [...r[0].split(' '), r[1]]).some((q) => q.length > 8) ? 6.4 : 7.6, '');
      }).join('') + under;
  }).join(''));
  const pair = [make(false), make(true)];
  add('slova-' + grade[0], W, `slovo-${k + 1}`, name, `Найди лишнее слово, ${grade}: ${name.toLowerCase()}`, pair);
  return pair;
});
all(W, 'slovo-vse', 'Найди лишнее слово: 1 и 2 класс', wordSets);

await run(jobs);
for (const dir of [S, N, W]) if (existsSync(`${dir}index.html`)) fillPics(`${dir}index.html`, cards);

// Задания для дошкольников — site/shablony/zadaniya/: комплекты по возрасту из готовых листов и книжки-занималки из одного листа А4.
// Запуск: node scripts/make-zanimalki.mjs (нужен Edge), после остальных генераторов: комплекты собираются из их PDF.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { CSS, pic, text, trace, minibook, publish, fillCards } from './lib/listy.mjs';
import { ZANIMALKI, KOMPLEKTY } from './lib/zanimalki.mjs';
import { seeded, goodMaze, rectMask, wallsPath } from '../site/js/labirint.js';
import { wordWidth } from '../site/js/propisi-bukvy.js';

const DIR = 'site/shablony/zadaniya/';
mkdirSync(DIR, { recursive: true });
const W = 74.25;
const head = (t) => text(t, W / 2, 10, 5.2);
const foot = (n) => text(n, W / 2, 102, 3, 's');

function book(b, k) {
  const rnd = seeded(7000 + k * 97);
  const page = [];
  page.push(text('МОЯ ЗАНИМАЛКА', W / 2, 14, 7) + text(`${b.title}, ${b.age}`, W / 2, 21, 4.2, 's') + pic(b.cover, 11, 25, 52) + text('Имя', 9, 94, 4.2, 's l') + '<path d="M19 94.6H66" stroke="#888" stroke-width=".3"/>');

  // Лабиринт: рисунки у входа (слева сверху) и у выхода (справа снизу)
  const [w, h, s] = b.maze;
  const m = goodMaze(rectMask(w, h), { rnd });
  const g = { s, x: (W - w * s) / 2, y: 27 };
  page.push(head('Найди дорогу') + pic(b.way[0], g.x, 13, 12.5) + pic(b.way[1], g.x + w * s - 12.5, g.y + h * s + 1.5, 12.5) + `<path d="${wallsPath(m.maze, m.doors, g)}" fill="none" stroke="#222" stroke-width=".9" stroke-linecap="round"/>` + foot(2));

  const odd = b.odd.map(([same, extra, why]) => {
    const items = same.split(' ');
    const at = Math.floor(rnd() * 4);
    items.splice(at, 0, extra);
    return { items, why };
  });
  page.push(head('Зачеркни лишнее') + odd.map(({ items }, j) => `<rect x="4" y="${15 + j * 28}" width="66.25" height="25" rx="2" fill="none" stroke="#999" stroke-width=".3"/>` + items.map((n, i) => pic(n, 5.4 + i * 16, 20 + j * 28, 15)).join('')).join('') + foot(3));

  page.push(b.sums
    ? head('Сосчитай и запиши') + b.sums.map(([n, a, c], j) => {
      const y = 15 + j * 28;
      const size = Math.min(9.5, 58 / (a + c));
      const x0 = (W - (a + c) * size - 5) / 2;
      return Array.from({ length: a + c }, (_, i) => pic(n, x0 + i * size + (i < a ? 0 : 5), y, size)).join('') + text(`${a} + ${c} = ___`, W / 2, y + 18, 7.5);
    }).join('') + foot(4)
    : head('Сосчитай и обведи число') + b.count.map(([n, a], j) => {
      const y = 15 + j * 28;
      const size = Math.min(12, 62 / a);
      const x0 = (W - a * size) / 2;
      const low = Math.max(1, a - 1 - Math.floor(rnd() * 2));
      return Array.from({ length: a }, (_, i) => pic(n, x0 + i * size, y, size)).join('') + [0, 1, 2].map((i) => text(low + i, W / 2 + (i - 1) * 18, y + 20.5, 7.5)).join('');
    }).join('') + foot(4));

  page.push(b.words
    ? head('Обведи и прочитай') + b.words.map(([word, n], j) => {
      const y = 17 + j * 28;
      const size = Math.min(11, (46 * 100) / wordWidth(word));
      return pic(n, 4, y - 3, 17) + trace(word, 24, y + (11 - size) / 2, size);
    }).join('') + foot(5)
    : head('Проведи по дорожкам') + b.lines.map(([a, c], j) => {
      const y = 26 + j * 28;
      const d = [`M19 ${y}q8 -9 16 0t16 0`, `M19 ${y + 3}l6 -9l6 9l6 -9l6 9l6 -9l5 7`, `M19 ${y + 4}h6v-8h6v8h6v-8h6v8h9`][j];
      return pic(a, 3, y - 8, 15) + `<path class="row" d="${d}"/>` + pic(c, 56, y - 8, 15);
    }).join('') + foot(5));

  page.push(head('Что дальше? Дорисуй') + b.rows.map(([pattern, pics], j) => {
    const names = pics.split(' ');
    return Array.from({ length: 5 }, (_, i) => pic(names[pattern.charCodeAt(i % pattern.length) - 65], 3 + i * 8.5, 22.5 + j * 28, 8.3)).join('') + [0, 1].map((i) => `<rect x="${46 + i * 13}" y="${20 + j * 28}" width="12.5" height="13.5" rx="1" fill="#fff" stroke="#222" stroke-width=".5"/>`).join('');
  }).join('') + foot(6));

  const h2 = Math.min(12, (62 * 100) / wordWidth(b.color[1]));
  page.push(head('Раскрась и обведи слово') + pic(b.color[0], 8, 14, 58, 'line') + trace(b.color[1], (W - (wordWidth(b.color[1]) * h2) / 100) / 2, 80, h2) + foot(7));

  const answers = [...(b.sums ? ['Лишнее:', ...odd.map((o) => o.why)] : [`Лишнее: ${odd.map((o) => o.why).join(', ')}.`]), b.sums ? `Счёт: ${b.sums.map(([, a, c]) => a + c).join(', ')}.` : `Счёт: ${b.count.map(([, a]) => a).join(', ')}.`];
  page.push(text('щель прорезает взрослый', W / 2, 4.6, 2.6, 's') + pic('molodec', 19, 12, 36) + text('Молодец!', W / 2, 60, 8) + text('Ответы для взрослых', W / 2, 70, 3.4, 's') + answers.map((t, i) => text(t, W / 2, 75.5 + i * 4.4, 3.2, 's')).join('') + text('книжкой.рф', W / 2, 99, 2.8, 's'));
  return page;
}

const books = Object.fromEntries(ZANIMALKI.map((b, k) => [`zanimalka-${b.id}`, minibook(book(b, k))]));
const only = process.argv[2];
if (only !== 'komplekty') await publish(DIR, Object.fromEntries(Object.entries(books).map(([n, b]) => [n, b.sheets])), only, books);

/* ---------- комплекты: листы по порядку, все ответы в конце ---------- */
if (!only || only === 'komplekty') {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 640, height: 448 } });
  for (const { id, age, list } of KOMPLEKTY) {
    const doc = await PDFDocument.create();
    doc.setTitle(`Задания для детей: ${age}`);
    const answers = [];
    for (const [file, tasks, keys] of list) {
      const src = await PDFDocument.load(readFileSync([`site/shablony/${file}.pdf`, `../knizhkoy-pdf/${file}.pdf`].find((p) => existsSync(p))));
      for (const p of await doc.copyPages(src, tasks.map((n) => n - 1))) doc.addPage(p);
      if (keys) answers.push([src, keys]);
    }
    for (const [src, keys] of answers) for (const p of await doc.copyPages(src, keys.map((n) => n - 1))) doc.addPage(p);
    writeFileSync(`${DIR}${id}.pdf`, await doc.save());
    const six = list.filter(([f]) => existsSync(`site/shablony/${f}.webp`)).slice(0, 6).map(([f]) => `<img src="data:image/webp;base64,${readFileSync(`site/shablony/${f}.webp`).toString('base64')}">`);
    if (six.length !== 6) throw new Error(`${id}: картинок ${six.length}`);
    await page.setContent(`<style>${CSS}body{background:#e9e6dc;display:grid;grid-template-columns:repeat(3,196px);gap:12px;place-content:center;height:448px}img{width:196px;height:200px;object-fit:cover;object-position:top;background:#fff}</style>${six.join('')}`);
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    const png = (await page.screenshot()).toString('base64');
    const data = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
      c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/webp', 0.84).split(',')[1];
    }, png);
    writeFileSync(`${DIR}${id}.webp`, Buffer.from(data, 'base64'));
    console.log(`  ${id}.pdf — ${doc.getPageCount()} л.`);
  }
  await browser.close();
}

if (existsSync(`${DIR}index.html`)) {
  const sheets = (n) => `${n} листов А4 и ответы`;
  fillCards(`${DIR}index.html`, {
    komplekty: KOMPLEKTY.map((c) => [c.id, `Задания ${c.age}`, sheets(c.list.reduce((a, [, t]) => a + t.length, 0)), c.about]),
    knizhki: ZANIMALKI.map((b) => [`zanimalka-${b.id}`, `Занималка «${b.title}»`, `${b.age}, один лист А4`, b.about]),
  }, 'задания для детей распечатать');
  console.log('  карточки обновлены');
}

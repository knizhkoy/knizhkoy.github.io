// Книжки-раскраски для детского сада — site/shablony/detskiy-sad/: PDF на лист А4, картинки и карточки на странице.
// Рисунки и состав книжек — scripts/lib/risunki.mjs. Запуск: node scripts/make-raskraski.mjs (нужен установленный Edge).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { composeMiniBook8 } from '../site/js/engine/compose.js';
import { planMiniBook8 } from '../site/js/engine/layouts.js';
import { PIC, BOOKS } from './lib/risunki.mjs';

const DIR = 'site/shablony/detskiy-sad/';
mkdirSync(DIR, { recursive: true });
const W = 74.25; // страница книжки, мм
const H = 105;
const font = (f) => readFileSync(`site/fonts/${f}`).toString('base64');
const CSS = `@font-face{font-family:PT;font-weight:400;src:url(data:font/ttf;base64,${font('PTSans-Regular.ttf')})}
@font-face{font-family:PT;font-weight:700;src:url(data:font/ttf;base64,${font('PTSans-Bold.ttf')})}
@page{size:${W}mm ${H}mm;margin:0}body{margin:0;background:#fff}.page{display:block;page-break-after:always}
.pic *{stroke:#222;stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round}.pic .k{fill:#222}.pic .z{stroke-width:11}
.line [fill]:not([fill=none]):not(.k){fill:#fff}
text{font-family:PT;text-anchor:middle;fill:#222}.w{font-weight:700;fill:#fff;stroke:#8a8a8a;stroke-width:.35}.b{font-weight:700}.s{fill:#666}`;

const pic = (name, x, y, size, mode) => `<svg class="pic ${mode}" x="${x}" y="${y}" width="${size}" height="${size}" viewBox="-4 -4 208 208">${PIC[name]}</svg>`;
/** Слово, чтобы обвести: размер — чтобы поместилось в ширину страницы. */
const word = (w, y, max = 11) => {
  const size = Math.min(max, 60 / (0.7 * w.length));
  return `<text class="w" x="${W / 2}" y="${y}" font-size="${size.toFixed(2)}" letter-spacing=".4">${w.toUpperCase()}</text>`;
};
function pages(book, mode) {
  const svg = (inner) => `<svg class="page" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>${inner}</svg>`;
  const words = book.title.split(' ');
  const lines = book.title.length > 14 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [book.title];
  const cover = lines.map((t, i) => `<text class="b" x="${W / 2}" y="${(lines.length > 1 ? 14 : 18) + i * 8}" font-size="7">${t}</text>`).join('') + pic(book.cover, 10.5, 27, 53, mode) + `<text class="s" x="9" y="94" font-size="3.6" style="text-anchor:start">Раскрасил(а)</text><path d="M32 94.6 H66" stroke="#888" stroke-width=".3"/>`;
  const inner = book.pages.map(([name, w, shape], i) => {
    const digit = /^\d$/.test(w);
    const frame = `<rect x="9" y="11" width="56.25" height="60" fill="none" stroke="#888" stroke-width=".4" stroke-dasharray="1.6 1.2"/>`;
    return (name ? pic(name, shape ? 17 : digit ? 11 : 8, shape ? 17 : 9, shape ? 50 : digit ? 52 : 58, mode) : frame) + (shape ? pic(shape, 5, 5, 17, mode) : '') + (digit ? `<text class="w" x="${W / 2}" y="90" font-size="30">${w}</text>` : word(w, 86)) + `<text class="s" x="${W / 2}" y="101" font-size="3">${i + 2}</text>`;
  });
  const back = `<text class="s" x="${W / 2}" y="4.6" font-size="2.6">щель прорезает взрослый</text>` + pic('molodec', 17, 24, 40, mode) + `<text class="b" x="${W / 2}" y="76" font-size="8">Молодец!</text><text class="s" x="${W / 2}" y="98" font-size="2.8">Ещё книжки — книжкой.рф</text>`;
  return [cover, ...inner, back].map(svg);
}

const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage();
async function webp(html, w, h, file) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<style>${CSS}</style>${html}`);
  await page.evaluate(() => document.fonts.ready);
  const png = (await page.screenshot()).toString('base64');
  const data = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.82).split(',')[1];
  }, png);
  writeFileSync(DIR + file, Buffer.from(data, 'base64'));
}
/** Восемь страниц книжки по порядку чтения, 4 × 2. */
const spread = (list, w, gap, cls = '') => `<div class="${cls}" style="display:grid;grid-template-columns:repeat(4,${w}px);gap:${gap}px;padding:${gap}px;background:#e9e6dc">${list.map((s) => s.replace('class="page" width="74.25mm" height="105mm"', `width="${w}" height="${Math.round((w * H) / W)}"`)).join('')}</div>`;

const all = await PDFDocument.create();
all.setTitle('Книжкой — восемь книжек-раскрасок');
for (const book of BOOKS) {
  await page.setContent(`<style>${CSS}</style>${pages(book, 'line').join('')}`);
  await page.evaluate(() => document.fonts.ready);
  const src = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  const { bytes } = await composeMiniBook8(src, planMiniBook8(8), { guides: true });
  const file = `raskraska-${book.id}`;
  writeFileSync(`${DIR}${file}.pdf`, bytes);
  all.addPage((await all.copyPages(await PDFDocument.load(bytes), [0]))[0]);
  await webp(spread(pages(book, 'line'), 150, 8), 640, 448, `${file}.webp`);
  console.log(`  ${file}.pdf — ${Math.round(bytes.length / 1024)} КБ`);
}
writeFileSync(`${DIR}vse-raskraski.pdf`, await all.save());
await webp(spread(pages(BOOKS[0], 'color'), 300, 20), 1300, 908, 'primer.webp');
await webp(spread(pages(BOOKS.find((b) => b.id === 'krasnaya-kniga'), 'color'), 300, 20), 1300, 908, '../krasnaya-kniga/primer.webp');
await browser.close();

// Карточки на странице — из того же списка.
const cards = BOOKS.map(
  (b) =>
    `  <div class="tpl" id="${b.id}">\n` +
    `    <a href="raskraska-${b.id}.pdf" download tabindex="-1" aria-hidden="true"><img src="raskraska-${b.id}.webp" width="640" height="448" alt="Книжка-малышка раскраска «${b.name}» для детского сада: восемь страниц" loading="lazy"></a>\n` +
    `    <h3>${b.name}</h3>\n    <p class="who">${b.age}</p>\n` +
    `    <p class="pages">${b.note}. На страницах: ${b.pages.map(([, w]) => w).join(', ')}.</p>\n` +
    `    <p><a class="btn primary" href="raskraska-${b.id}.pdf" download>Скачать PDF</a></p>\n  </div>`,
).join('\n');
const path = `${DIR}index.html`;
const html = readFileSync(path, 'utf8');
const next = html.replace(/<!-- raskraski:start -->[\s\S]*?<!-- raskraski:end -->/, () => `<!-- raskraski:start -->\n  <div class="tpls">\n${cards}\n  </div>\n  <!-- raskraski:end -->`);
if (next === html && !html.includes(cards)) throw new Error('нет меток raskraski в index.html');
writeFileSync(path, next);
console.log('  index.html — карточки обновлены');

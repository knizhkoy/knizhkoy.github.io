// Графические диктанты, рисунки по клеточкам и раскраски с примерами — site/shablony/graficheskiy-diktant/, /risunki-po-kletochkam/, /matematicheskie-raskraski/; чистые листы — /list-v-lineyku/ и /list-v-kletku/.
// Запуск: node scripts/make-kletochki.mjs (нужен Edge). Сами рисунки — в lib/kletochki.mjs.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { CSS, P, sheet, text } from './lib/listy.mjs';
import { DIKTANTY, KARTINKI, NOVOGODNIE, MALENKIE, COLORS, moves, UROVNI, MATEMATIKA, primery } from './lib/kletochki.mjs';

const DIR = 'site/shablony/';
const n2 = (v) => Number(v.toFixed(2));
const kletok = (n) => (n === 1 ? 'клетка' : n < 5 ? 'клетки' : 'клеток');
const grid = (x, y, cols, rows, s, color = '#000', width = 0.1) => // чёрная тонкая: цветную лазерный принтер рассыпает в точки
  `<path d="${Array.from({ length: cols + 1 }, (_, i) => `M${n2(x + i * s)} ${n2(y)}v${n2(rows * s)}`).join('')}${Array.from({ length: rows + 1 }, (_, i) => `M${n2(x)} ${n2(y + i * s)}h${n2(cols * s)}`).join('')}" fill="none" stroke="${color}" stroke-width="${width}"/>`;

/* ---------- графический диктант: лист ребёнку и лист взрослому ---------- */
const size = (pts) => [Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
const arrow = (dx, dy, x, y, r) =>
  `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})"><path d="M${-r} 0H${r * 0.5}" stroke="#222" stroke-width="${r * 0.32}" stroke-linecap="round"/><path d="M${r * 0.1} ${-r * 0.65}L${r} 0L${r * 0.1} ${r * 0.65}Z" fill="#222"/></g>`;
function strip(list, y) {
  const per = 13;
  const w = 180 / per;
  const h = 10.4;
  return list
    .map(([n, dx, dy], i) => {
      const x = 15 + (i % per) * w;
      const top = y + Math.floor(i / per) * (h + 1.2);
      return `<rect x="${n2(x + 0.5)}" y="${n2(top)}" width="${n2(w - 1)}" height="${h}" rx="1.6" fill="#fff" stroke="#999" stroke-width=".3"/>${text(n, x + w * 0.3, top + 7.4, n > 9 ? 5.4 : 7)}${arrow(dx, dy, x + w * 0.69, top + h / 2, 2.8)}`;
    })
    .join('');
}
/** Клетчатое поле с рисунком посередине; answer — показать сам контур. */
function field(d, box, answer, show = 'sheet') {
  const [w, h] = size(d.pts);
  const s = Math.min(10, Math.floor((box.w / (w + 2)) * 2) / 2, Math.floor((box.h / (h + 2)) * 2) / 2);
  const cols = show === 'sheet' ? Math.floor(box.w / s) : w + 2;
  const rows = show === 'sheet' ? Math.floor(box.h / s) : h + 2;
  const x = box.x + (box.w - cols * s) / 2;
  const y = box.y + (show === 'sheet' ? 0 : (box.h - rows * s) / 2);
  const ox = Math.floor((cols - w) / 2);
  const oy = Math.floor((rows - h) / 2);
  const X = (v) => n2(x + (ox + v) * s);
  const Y = (v) => n2(y + (oy + v) * s);
  const line = `M${d.pts.map(([a, b]) => `${X(a)} ${Y(b)}`).join('L')}Z`;
  const extra = d.extra.map(([k, ...v]) => (k === 'o' ? `<circle cx="${X(v[0])}" cy="${Y(v[1])}" r="${n2(v[2] * s)}" fill="none" stroke="#222" stroke-width="${n2(s * 0.08)}"/>` : `<path d="M${v.map((q, i) => (i % 2 ? Y(q) : X(q))).join(' ')}" fill="none" stroke="#222" stroke-width="${n2(s * 0.08)}"/>`)).join('');
  return {
    left: ox + d.pts[0][0],
    top: oy + d.pts[0][1],
    svg: (answer ? `<path d="${line}" fill="#fff3c4"/>` : '') + grid(x, y, cols, rows, s) + (answer ? `<path d="${line}" fill="none" stroke="#222" stroke-width="${n2(s * 0.14)}" stroke-linejoin="round"/>${extra}` : '') + `<circle cx="${X(d.pts[0][0])}" cy="${Y(d.pts[0][1])}" r="${n2(s * 0.2)}" fill="#e5007d"/>`,
  };
}
const SAY = { '1,0': 'вправо', '-1,0': 'влево', '0,1': 'вниз', '0,-1': 'вверх', '1,1': 'наискосок вправо вниз', '1,-1': 'наискосок вправо вверх', '-1,1': 'наискосок влево вниз', '-1,-1': 'наискосок влево вверх' };
const DIAG = (d) => moves(d.pts).some(([, dx, dy]) => dx && dy);
export const diktantSheets = (d, num) => {
  const list = moves(d.pts);
  const stripH = Math.ceil(list.length / 13) * 11.6;
  const box = { x: 12, y: 32, w: 186, h: 297 - 32 - stripH - 24 };
  const f = field(d, box, false);
  const child = sheet(P, text('ГРАФИЧЕСКИЙ ДИКТАНТ', 105, 17, 9) + text(`№ ${num}. Начни с красной точки и рисуй по стрелкам. Что получилось?`, 105, 26, 5, '') + f.svg + strip(list, 297 - stripH - 13));
  // Взрослому: ответ, слова для диктовки в столбики
  const a = field(d, { x: 12, y: 46, w: 92, h: 100 }, true, 'answer');
  const small = DIAG(d);
  const colW = small ? 62 : 45;
  const cols = small ? 3 : 4;
  const per = Math.ceil(list.length / cols);
  const step = Math.min(7.4, 112 / per);
  const words = list.map(([n, dx, dy], i) => text(i + 1, 19 + Math.floor(i / per) * colW, 170 + (i % per) * step, 3.4, 's') + text(`${n} ${SAY[`${dx},${dy}`]}`, 23 + Math.floor(i / per) * colW, 170 + (i % per) * step, small ? 4.4 : 5.2, 'l')).join('');
  const adult = sheet(
    P,
    text(`Диктант № ${num}: ${d.title.toLowerCase()}`, 105, 18, 9) + text('Лист взрослому: ответ и слова для диктовки', 105, 27, 5, 's') + a.svg +
      [['Как диктовать', 'b'], ['Ребёнок ставит карандаш на точку.', ''], ['Вы читаете ход, он ведёт линию', ''], ['по клеткам и не отрывает руку.', ''], ['', ''], ['В обычной тетради', 'b'], [`Отступите слева ${size(d.pts)[0] && d.pts[0][0] + 2} ${kletok(d.pts[0][0] + 2)}, сверху ${d.pts[0][1] + 2}`, ''], ['и поставьте точку: рисунок поместится.', ''], ['', ''], ['Когда готово', 'b'], ['Дорисуйте:', ''], ...wrap(d.draw + '.').map((t) => [t, '']), ['Спросите:', ''], ...wrap(d.ask).map((t) => [t, ''])]
        .map(([t, c], i) => (t ? text(t, 112, 50 + i * 6.6, 4.8, `l ${c}`) : '')).join('') +
      text('Слова для диктовки', 15, 160, 6, 'b l') + words,
  );
  return [child, adult];
};
function wrap(t, max = 36) {
  const out = [''];
  for (const w of t.split(' ')) if ((out.at(-1) + ' ' + w).trim().length > max) out.push(w); else out[out.length - 1] = `${out.at(-1)} ${w}`.trim();
  return out;
}

/* ---------- рисунок по клеточкам: образец и лист с номерами ---------- */
const usedColors = (k) => Object.keys(COLORS).filter((c) => k.cells.some((r) => r.includes(c)));
function pixels(k, box, mode, axis = false, tasks = null) {
  const [w, h] = [k.cells[0].length, k.cells.length];
  const s = Math.min(15, Math.floor((box.w / w) * 2) / 2, Math.floor((box.h / h) * 2) / 2);
  const x = box.x + (box.w - w * s) / 2;
  const y = box.y;
  const order = usedColors(k);
  let out = '';
  k.cells.forEach((r, j) => [...r].forEach((c, i) => {
    if (c === '.') return;
    if (mode === 'color') out += `<rect x="${n2(x + i * s)}" y="${n2(y + j * s)}" width="${s}" height="${s}" fill="${COLORS[c][1]}"/>`;
    else if (mode === 'task') out += c === 'w' ? '' : text(tasks[j][i], n2(x + (i + 0.5) * s), n2(y + (j + 0.64) * s), n2(s * (tasks[j][i].length < 4 ? 0.42 : 0.35)), '');
    else out += text(order.indexOf(c) + 1, n2(x + (i + 0.5) * s), n2(y + (j + 0.68) * s), n2(s * 0.5), '', ' style="fill:#777"');
  }));
  out += grid(x, y, w, h, s, mode === 'color' ? '#7d8d99' : '#888', 0.25);
  if (axis) {
    for (let i = 0; i < w; i++) out += text(i + 1, n2(x + (i + 0.5) * s), n2(y - 1.6), 3.6, 's');
    for (let j = 0; j < h; j++) out += text(j + 1, n2(x - 3.4), n2(y + (j + 0.6) * s), 3.6, 's');
  }
  return { svg: out, bottom: y + h * s };
}
const legend = (k, y) => usedColors(k).map((c, i) => {
  const x = 22 + (i % 4) * 44;
  const top = y + Math.floor(i / 4) * 12;
  const count = k.cells.join('').split(c).length - 1;
  return `<rect x="${x}" y="${top}" width="8" height="8" rx="1" fill="${COLORS[c][1]}" stroke="#555" stroke-width=".3"/>${text(i + 1, x + 4, top + 5.8, 5, 'b', ` style="fill:${'kbvnrg'.includes(c) ? '#fff' : '#222'}"`)}${text(`${COLORS[c][0]}, ${count}`, x + 10, top + 5.6, 4.2, 'l')}`;
}).join('');
export const kartinkaSheets = (k) => {
  const a = pixels(k, { x: 18, y: 38, w: 180, h: 200 }, 'color', true);
  const b = pixels(k, { x: 12, y: 34, w: 186, h: 212 }, 'num');
  return [
    sheet(P, text(`РИСУЕМ ПО КЛЕТОЧКАМ: ${k.title.toUpperCase()}`, 105, 17, 8) + text('Образец. Считайте клетки и повторите рисунок в тетради.', 105, 25.5, 4.8, '') + a.svg + legend(k, a.bottom + 9)),
    sheet(P, text('РАСКРАСЬ КЛЕТКИ ПО НОМЕРАМ', 105, 17, 8) + text('Номер в клетке — это цвет. Рядом с цветом написано, сколько таких клеток.', 105, 25.5, 4.8, '') + b.svg + legend(k, b.bottom + 7)),
  ];
};
/* ---------- раскраска с примерами: те же картинки, вместо номера — пример ---------- */
export const primerSheets = (k, level) => {
  const { answers, tasks } = primery(k, level);
  const a = pixels(k, { x: 12, y: 36, w: 186, h: 205 }, 'task', false, tasks);
  const key = (y) => Object.entries(answers).map(([c, list], i) => {
    const cols = list.length > 2 ? 2 : 3; // три ответа у цвета — строка длинная
    const x = 20 + (i % cols) * (180 / cols);
    const top = y + Math.floor(i / cols) * 12;
    return `<rect x="${x}" y="${top}" width="8" height="8" rx="1" fill="${COLORS[c][1]}" stroke="#555" stroke-width=".3"/>${text(`${list.join(', ')} — ${COLORS[c][0]}`, x + 11, top + 6, 5, 'b l')}`;
  }).join('');
  const b = pixels(k, { x: 40, y: 40, w: 130, h: 150 }, 'color');
  return [
    sheet(P, text('РЕШИ И РАСКРАСЬ', 105, 17, 9) + text('Реши пример, найди ответ внизу и закрась клетку этим цветом. Пустые не трогай.', 105, 26, 4.8, '') + a.svg + key(a.bottom + 8)),
    sheet(P, text(`Ответ: ${k.title.toLowerCase()}`, 105, 18, 9) + text(`Лист взрослому. ${UROVNI[level][0]}.`, 105, 27, 5, 's') + b.svg + key(b.bottom + 10)),
  ];
};
const pusto = (s) => {
  const cols = Math.floor(200 / s);
  const rows = Math.floor(283 / s);
  return [sheet(P, grid((210 - cols * s) / 2, 5, cols, rows, s))];
};

/* ---------- чистые листы в линейку и в клетку ---------- */
const W = 0.12;
const hor = (ys, x1 = 5, x2 = 205, w = W, color = '#000') => `<path d="${ys.map((y) => `M${x1} ${n2(y)}H${x2}`).join('')}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
const every = (from, to, step) => Array.from({ length: Math.floor((to - from) / step + 0.001) + 1 }, (_, i) => from + i * step);
const polya = (x) => `<path d="M${x} 5V292" stroke="#d32f2f" stroke-width=".3"/>`;
const uzkaya = () => hor(every(17, 282, 12).flatMap((y) => [y, y + 4])); // строчка 4 мм, между строчками 8 мм
const kosye = (step) => {
  const dx = 287 / Math.tan((65 * Math.PI) / 180);
  return `<clipPath id="k"><rect x="5" y="5" width="200" height="287"/></clipPath><path clip-path="url(#k)" d="${every(5 - dx, 205, step).map((x) => `M${n2(x)} 292L${n2(x + dx)} 5`).join('')}" fill="none" stroke="#000" stroke-width="${W}"/>`;
};
// [папка, файл, подпись, полное название, рисунок]
const CHISTYE = [
  ['list-v-lineyku', 'list-v-lineyku-8-mm', 'Линейка 8 мм', 'Лист в линейку 8 мм', hor(every(13, 287, 8))],
  ['list-v-lineyku', 'list-v-lineyku-8-mm-s-polyami', 'Линейка 8 мм с полями', 'Лист в линейку 8 мм с полями', hor(every(13, 287, 8)) + polya(183)],
  ['list-v-lineyku', 'list-v-lineyku-10-mm', 'Широкая, 10 мм', 'Лист в широкую линейку 10 мм', hor(every(15, 287, 10))],
  ['list-v-lineyku', 'list-v-uzkuyu-lineyku', 'Узкая, 1–2 класс', 'Лист в узкую линейку', uzkaya()],
  ['list-v-lineyku', 'list-v-kosuyu-lineyku', 'Косая линейка', 'Лист в косую линейку', uzkaya() + kosye(25)],
  ['list-v-lineyku', 'list-v-chastuyu-kosuyu-lineyku', 'Частая косая, 1 класс', 'Лист в частую косую линейку', uzkaya() + kosye(5)],
  ['list-v-lineyku', 'list-podlozhka-pod-list', 'Подложка под лист', 'Подложка с жирными линиями', hor(every(13, 287, 8), 5, 205, 0.9)],
  ['list-v-lineyku', 'list-notnyy', 'Нотный лист', 'Нотный лист, 12 станов', hor(every(17, 260, 22).flatMap((y) => [0, 2, 4, 6, 8].map((d) => y + d)), 10, 200)],
  ['list-v-kletku', 'list-v-kletku-5-mm', 'Клетка 5 мм', 'Лист в клетку 5 мм', grid(5, 6, 40, 57, 5, '#000', W)],
  ['list-v-kletku', 'list-v-kletku-5-mm-s-polyami', 'Клетка 5 мм с полями', 'Лист в клетку 5 мм с полями', grid(5, 6, 40, 57, 5, '#000', W) + polya(185)],
  ['list-v-kletku', 'list-v-kletku-7-mm', 'Клетка 7 мм', 'Лист в клетку 7 мм', grid(7, 5, 28, 41, 7, '#000', W)],
  ['list-v-kletku', 'list-v-kletku-10-mm', 'Крупная, 10 мм', 'Лист в крупную клетку 10 мм', grid(5, 8.5, 20, 28, 10, '#000', W)],
  ['list-v-kletku', 'list-millimetrovka', 'Миллиметровка', 'Миллиметровка А4', grid(10, 8.5, 190, 280, 1, '#000', 0.05) + grid(10, 8.5, 38, 56, 5, '#000', 0.12) + grid(10, 8.5, 19, 28, 10, '#000', 0.25)],
  ['list-v-kletku', 'list-v-tochku-5-mm', 'В точку, 5 мм', 'Лист в точку 5 мм', `<path d="${every(6, 291, 5).flatMap((y) => every(5, 205, 5).map((x) => `M${x} ${y}h0`)).join('')}" stroke="#000" stroke-width=".4" stroke-linecap="round"/>`],
];

/* ---------- запись ---------- */
const browser = await chromium.launch({ channel: 'msedge' });
const total = { listov: 0, kb: 0 };
async function writePdf(page, file, title, sheets) {
  await page.setContent(`<style>${CSS}@page{size:210mm 297mm;margin:0}</style>${sheets.join('')}`);
  await page.evaluate(() => document.fonts.ready);
  const doc = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
  while (doc.getPageCount() > sheets.length) doc.removePage(doc.getPageCount() - 1); // последний разрыв страницы даёт пустой лист
  if (doc.getPageCount() !== sheets.length) throw new Error(`${file}: страниц ${doc.getPageCount()}, а листов ${sheets.length}`);
  doc.setTitle(title);
  const bytes = await doc.save();
  writeFileSync(file, bytes);
  total.listov += sheets.length;
  total.kb += bytes.length / 1024;
}
async function writeWebp(page, file, svg) {
  await page.setViewportSize({ width: 320, height: 320 });
  await page.setContent(`<style>${CSS}</style><svg width="320" height="320" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/>${svg}</svg>`);
  const png = (await page.screenshot()).toString('base64');
  const data = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: 320, height: 320 });
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.8).split(',')[1];
  }, png);
  writeFileSync(file, Buffer.from(data, 'base64'));
}
const D = `${DIR}graficheskiy-diktant/`;
const K = `${DIR}risunki-po-kletochkam/`;
const M = `${DIR}matematicheskie-raskraski/`;
for (const d of [D, K, M]) mkdirSync(d, { recursive: true });
const jobs = [];
// Картинка для страницы: половина клеток закрашена, половина ещё с примерами
const mini = (k, { tasks }) => {
  const [w, h] = [k.cells[0].length, k.cells.length];
  const s = 94 / Math.max(w, h);
  return k.cells.map((r, j) => [...r].map((c, i) => {
    if (c === '.') return '';
    const [x, y] = [n2(50 + (i - w / 2) * s), n2(50 + (j - h / 2) * s)];
    const full = i + j < (w + h) / 2;
    return `<rect x="${x}" y="${y}" width="${n2(s)}" height="${n2(s)}" fill="${full ? COLORS[c][1] : '#fff'}" stroke="#7d8d99" stroke-width=".3"/>${full || c === 'w' ? '' : text(tasks[j][i], n2(x + s / 2), n2(y + s * 0.62), n2(s * 0.36), 'b')}`;
  }).join('')).join('');
};
let num = 0;
const sets = {};
for (const [key, list] of Object.entries(DIKTANTY)) {
  sets[key] = [[], []];
  for (const d of list) {
    num += 1;
    const pair = diktantSheets(d, num);
    sets[key][0].push(pair[0]);
    sets[key][1].push(pair[1]);
    jobs.push(async (p) => {
      await writePdf(p, `${D}diktant-${d.id}.pdf`, `Графический диктант: ${d.title}`, pair);
      await writeWebp(p, `${D}diktant-${d.id}.webp`, field(d, { x: 4, y: 4, w: 92, h: 92 }, true, 'answer').svg);
    });
  }
  jobs.push((p) => writePdf(p, `${D}diktanty-${key}.pdf`, 'Графические диктанты', [...sets[key][0], ...sets[key][1]]));
}
const NABORY = { '': KARTINKI, 'ng-': NOVOGODNIE, 'mini-': MALENKIE };
for (const [pre, list] of Object.entries(NABORY)) for (const k of list) {
  const pair = kartinkaSheets(k);
  jobs.push(async (p) => {
    await writePdf(p, `${K}kletochki-${pre}${k.id}.pdf`, `Рисунок по клеточкам: ${k.title}`, pair);
    const [w, h] = [k.cells[0].length, k.cells.length];
    const s = 92 / Math.max(w, h);
    await writeWebp(p, `${K}kletochki-${pre}${k.id}.webp`, k.cells.map((r, j) => [...r].map((c, i) => (c === '.' ? '' : `<rect x="${n2(50 + (i - w / 2) * s)}" y="${n2(50 + (j - h / 2) * s)}" width="${n2(s)}" height="${n2(s)}" fill="${COLORS[c][1]}" stroke="#7d8d99" stroke-width=".3"/>`)).join('')).join(''));
  });
}
for (const [pre, list] of Object.entries(NABORY)) jobs.push((p) => writePdf(p, `${K}kletochki-${pre}vse.pdf`, 'Рисунки по клеточкам', list.flatMap(kartinkaSheets)));
for (const level of Object.keys(UROVNI)) {
  const list = MATEMATIKA.map((id) => KARTINKI.find((k) => k.id === id));
  for (const k of list) {
    const pair = primerSheets(k, level);
    jobs.push(async (p) => {
      await writePdf(p, `${M}primery-${level}-${k.id}.pdf`, `Раскраска с примерами: ${k.title}`, pair);
      await writeWebp(p, `${M}primery-${level}-${k.id}.webp`, mini(k, primery(k, level)));
    });
  }
  const all = list.map((k) => primerSheets(k, level));
  jobs.push((p) => writePdf(p, `${M}primery-${level}-vse.pdf`, `Раскраски с примерами: ${UROVNI[level][0].toLowerCase()}`, [...all.map((x) => x[0]), ...all.map((x) => x[1])]));
}
for (const s of [5, 7, 10]) {
  jobs.push(async (p) => {
    await writePdf(p, `${K}list-v-kletku-${s}-mm.pdf`, `Лист в клетку ${s} мм`, pusto(s));
    await writeWebp(p, `${K}list-v-kletku-${s}-mm.webp`, grid(5, 5, Math.floor(90 / s), Math.floor(90 / s), s, '#6d96b1', 0.4));
  });
}
for (const [dir, f, , title, svg] of CHISTYE) {
  mkdirSync(`${DIR}${dir}`, { recursive: true });
  jobs.push(async (p) => {
    await writePdf(p, `${DIR}${dir}/${f}.pdf`, title, [sheet(P, svg, false)]);
    const far = f.includes('polyami') ? 115 : 5; // поля справа — показываем правый край
    await writeWebp(p, `${DIR}${dir}/${f}.webp`, `<svg x="0" y="0" width="100" height="100" viewBox="${far} 0 90 90">${svg.replace(/stroke-width="0\.(05|12)"/g, (_, v) => `stroke-width="${v === '05' ? 0.12 : 0.35}"`).replaceAll('#000', '#4f7590').replace('stroke-width=".4"', 'stroke-width="1"')}</svg>`);
  });
}
await Promise.all(Array.from({ length: 4 }, async () => {
  const p = await browser.newPage();
  for (let j = jobs.shift(); j; j = jobs.shift()) await j(p);
  await p.close();
}));
await browser.close();
console.log('листов', total.listov, Math.round(total.kb), 'КБ');

/* ---------- карточки на страницах ---------- */
const card = (f, t, alt) => `    <li><a href="${f}.pdf" download><img src="${f}.webp" width="320" height="320" alt="${alt}" loading="lazy"><span>${t}</span></a></li>`;
const cards = {
  ...Object.fromEntries(Object.entries(DIKTANTY).map(([key, list]) => [key, list.map((d) => card(`diktant-${d.id}`, d.title, `Графический диктант: ${d.title.toLowerCase()}`))])),
  ...Object.fromEntries([['kartinki', ''], ['novogodnie', 'ng-'], ['malenkie', 'mini-']].map(([key, pre]) => [key, NABORY[pre].map((k) => card(`kletochki-${pre}${k.id}`, k.title, `Рисунок по клеточкам: ${k.title.toLowerCase()}`))])),
  ...Object.fromEntries(Object.keys(UROVNI).map((level) => [level, MATEMATIKA.map((id) => KARTINKI.find((k) => k.id === id)).map((k) => card(`primery-${level}-${k.id}`, k.title, `Раскраска с примерами: ${k.title.toLowerCase()}`))])),
  ...Object.fromEntries(['list-v-lineyku', 'list-v-kletku'].map((dir) => [dir, CHISTYE.filter((x) => x[0] === dir).map(([, f, t, full]) => card(f, t, full))])),
  pusto: [5, 7, 10].map((s) => card(`list-v-kletku-${s}-mm`, `Клетка ${s} мм`, `Лист в клетку ${s} мм`)),
};
for (const dir of [D, K, M, `${DIR}list-v-lineyku/`, `${DIR}list-v-kletku/`]) {
  const file = `${dir}index.html`;
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (_, key) => `<!-- kletki:${key} -->\n  <ul class="pics">\n${cards[key].join('\n')}\n  </ul>\n  <!-- /kletki:${key} -->`);
  writeFileSync(file, html);
  console.log('страница', dir);
}

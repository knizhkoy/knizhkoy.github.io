// «Соедини по точкам» — site/shablony/soedini-po-tochkam/. Запуск: node scripts/make-tochki.mjs [obzor <файл.png>] (нужен Edge).
// Рисунки — готовые раскраски. Программа находит наружный контур, ставит точки по углам и изгибам, стирает контур, детали внутри оставляет.
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { P, sheet, text } from './lib/listy.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';
import { pickPoints, placeLabels, crosses } from './lib/tochki.mjs';

const DIR = 'site/shablony/soedini-po-tochkam/';
/** [рисунок, сколько точек, название] */
export const LEVELS = {
  do15: ['До 15, с 4 лет', [['myach', 12, 'Мяч'], ['mashinka', 14, 'Машинка'], ['domik', 14, 'Домик'], ['utenok', 15, 'Утёнок'], ['morozhenoe', 13, 'Мороженое']]],
  do25: ['До 25, с 5 лет', [['mishka', 24, 'Мишка'], ['homyak', 24, 'Хомяк'], ['kit', 25, 'Кит'], ['elka', 25, 'Ёлка'], ['medved', 25, 'Медвежонок с мёдом']]],
  do40: ['До 40, с 6 лет', [['shchenok', 36, 'Щенок с косточкой'], ['dinozavrik', 38, 'Динозаврик'], ['snegovik', 40, 'Снеговик'], ['kotenok', 40, 'Котёнок']]],
  do60: ['До 60, с 7 лет', [['pingvin', 50, 'Пингвины'], ['akula', 55, 'Акула'], ['osminog', 58, 'Осьминог'], ['tirannozavr', 60, 'Тираннозавр'], ['drakon', 60, 'Дракончик у замка']]],
  // у каждой точки буква вместо числа: от А до Я
  bukvy: ['От А до Я, с 6 лет', [['raketa', 33, 'Ракета'], ['zamok', 33, 'Замок'], ['slon', 33, 'Слон'], ['delfin', 33, 'Дельфин']]],
};
const ALFAVIT = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
const read = (n) => {
  const svg = readFileSync(new URL(`./risunki/raskraski/${n}.svg`, import.meta.url), 'utf8');
  const [w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  return { w, h, inner: svg.replace(/<svg[^>]*>|<\/svg>/g, '') };
};

/** Наружный контур самого большого предмета на рисунке, в точках растра; stroke — толщина линии там же. */
const outline = (page, j) => page.evaluate(async ({ w, h, inner }) => {
  const W = 700;
  const H = Math.round((W * h) / w);
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${w} ${h}">${inner}</svg>`)}`;
  await img.decode();
  const c = Object.assign(document.createElement('canvas'), { width: W + 20, height: H + 20 });
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 10, 10);
  const [cw, ch] = [c.width, c.height];
  const d = g.getImageData(0, 0, cw, ch).data;
  const ink = new Uint8Array(cw * ch);
  for (let i = 0; i < ink.length; i++) ink[i] = d[i * 4] < 140 ? 1 : 0;
  // Снаружи — всё, куда можно попасть от угла
  const out = new Uint8Array(ink.length);
  const st = [0];
  out[0] = 1;
  while (st.length) { const p = st.pop(); const x = p % cw; for (const q of [x ? p - 1 : -1, x < cw - 1 ? p + 1 : -1, p - cw, p + cw]) if (q >= 0 && q < ink.length && !ink[q] && !out[q]) { out[q] = 1; st.push(q); } }
  // Самый большой предмет
  const id = new Int32Array(ink.length);
  let best = [0, 0];
  for (let s = 0, n = 0; s < ink.length; s++) if (!out[s] && !id[s]) { n++; let k = 0; const q = [s]; id[s] = n; while (q.length) { const p = q.pop(); k++; for (const r of [p - 1, p + 1, p - cw, p + cw]) if (!out[r] && !id[r]) { id[r] = n; q.push(r); } } if (k > best[0]) best = [k, n]; }
  const at = (x, y) => id[y * cw + x] === best[1];
  // Обход границы по часовой стрелке (Мур)
  let s = id.indexOf(best[1]);
  const start = [s % cw, Math.floor(s / cw)];
  const N = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const pts = [];
  let [x, y] = start;
  let dir = 0;
  do {
    pts.push([x, y]);
    let k = 0;
    for (; k < 8; k++) { const t = (dir + 6 + k) % 8; if (at(x + N[t][0], y + N[t][1])) { x += N[t][0]; y += N[t][1]; dir = t; break; } }
    if (k === 8) break;
  } while ((x !== start[0] || y !== start[1]) && pts.length < 60000);
  // Толщина линии: сколько чернил подряд внутрь от границы, медиана
  const wide = [];
  for (let i = 0; i < pts.length; i += 40) { const [a, b] = pts[i]; const [e, f] = pts[(i + 12) % pts.length]; const [m, n] = pts[(i - 12 + pts.length) % pts.length]; const l = Math.hypot(e - m, f - n) || 1; const [u, v] = [-(f - n) / l, (e - m) / l]; let k = 0; while (k < 30 && ink[Math.round(b + v * k) * cw + Math.round(a + u * k)]) k++; wide.push(k); }
  wide.sort((a, b) => a - b);
  return { pts: pts.map(([a, b]) => [((a - 10) * w) / W, ((b - 10) * w) / W]), stroke: (wide[wide.length >> 1] * w) / W };
}, j);

const n1 = (v) => Math.round(v * 10) / 10;
const path = (pts) => `M${pts.map((p) => p.map(n1).join(' ')).join('L')}Z`;
/** Лист: рисунок в поле 190 × 232 мм. */
function make(j, line, n, name, bukvy) {
  const xs = line.pts.map((p) => p[0]);
  const ys = line.pts.map((p) => p[1]);
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const s = Math.min(170 / (box[2] - box[0]), 220 / (box[3] - box[1]));
  const ox = 105 - ((box[0] + box[2]) / 2) * s;
  const oy = 152 - ((box[1] + box[3]) / 2) * s;
  const mm = line.pts.map(([x, y]) => [x * s + ox, y * s + oy]);
  // Линии легли поперёк — пробуем точки чуть гуще или реже
  const gap = n <= 15 ? 14 : n <= 25 ? 10 : n <= 40 ? 7.5 : 6;
  const tries = [1, 0.85, 1.15, 0.7, 1.3, 0.6].map((k) => pickPoints(mm, n, gap * k)).filter((d) => d.length === n);
  const dots = tries.find((d) => !crosses(d));
  if (!dots) { if (process.argv[2] !== 'obzor') throw new Error(`${name}: линии между точками пересекаются`); console.log('не вышло:', name); return { sheets: [sheet(P, text(name, 105, 100, 12))] }; }
  const size = n <= 15 ? 6.5 : n <= 25 ? 5.4 : n <= 40 ? (bukvy ? 5.2 : 4.5) : 3.9;
  const labels = placeLabels(dots, mm, size, bukvy ? () => 0.4 : undefined);
  const art = `<g transform="translate(${ox} ${oy}) scale(${s})">${j.inner}</g>`;
  const id = `k${name.length}${n}`;
  const shape = path(mm);
  const wipe = (line.stroke * s * 1.35 + 1.1) * 2; // с запасом: местами контур толще
  const task = `<clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${art}</g><path d="${shape}" fill="none" stroke="#fff" stroke-width="${wipe}" stroke-linejoin="round"/>` +
    dots.map(([x, y], i) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${i ? (n > 40 ? 0.75 : 0.95) : 1.7}" fill="${i ? '#111' : '#e5007d'}"/>`).join('') + labels.map(([x, y], i) => text(bukvy ? ALFAVIT[i] : i + 1, n1(x), n1(y + size * 0.36), size, i ? '' : 'b', ' style="paint-order:stroke;stroke:#fff;stroke-width:1.1;stroke-linejoin:round"')).join('');
  const answer = `<clipPath id="${id}"><path d="${shape}" stroke="#000"/></clipPath><g clip-path="url(#${id})">${art}</g><path d="${path(dots)}" fill="none" stroke="#e5007d" stroke-width=".7" stroke-linejoin="round"/>` + dots.map(([x, y]) => `<circle cx="${n1(x)}" cy="${n1(y)}" r=".8" fill="#e5007d"/>`).join('');
  return { dots, task, answer, sheets: [
    sheet(P, text('СОЕДИНИ ПО ТОЧКАМ', 105, 17, 8) + text(bukvy ? 'Начни с буквы А. Веди линию по алфавиту до Я, а потом снова к А.' : `Начни с розовой точки. От 1 до ${n}, а потом снова к первой.`, 105, 25.5, 4.8, '') + task),
    sheet(P, text(`Ответ: ${name.toLowerCase()}`, 105, 17, 7) + answer),
  ] };
}

const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage();
const done = {};
for (const [key, [, list]] of Object.entries(LEVELS)) {
  done[key] = [];
  for (const [file, n, name] of list) { const j = read(file); done[key].push([file, n, name, make(j, await outline(page, j), n, name, key === 'bukvy')]); }
}
if (process.argv[2] === 'obzor') {
  const all = Object.values(done).flat();
  await page.setViewportSize({ width: 1880, height: Math.ceil((all.length * 2) / 10) * 264 + 270 });
  await page.setContent(`<style>text{font-family:Arial;text-anchor:middle}</style><body style="margin:0;background:#999;display:flex;flex-wrap:wrap;gap:4px">${all.map((x) => x[3].sheets.map((q) => q.replace(/width="210mm" height="297mm"/, 'width="184" height="260"')).join('')).join('')}`);
  await page.screenshot({ path: process.argv[3] });
  await browser.close();
  process.exit(0);
}
await browser.close();

mkdirSync(DIR, { recursive: true });
const jobs = [];
const cards = {};
for (const [key, list] of Object.entries(done)) {
  for (const [file, n, name, m] of list) {
    const f = key === 'bukvy' ? `tochki-alfavit-${file}` : `tochki-${file}`;
    jobs.push(async (p) => {
      await writePdf(p, `${DIR}${f}.pdf`, `Соедини по точкам: ${name.toLowerCase()}`, m.sheets);
      await writeWebp(p, `${DIR}${f}.webp`, `<svg width="100" height="100" viewBox="-22 30 254 254">${m.task}</svg>`);
    });
    (cards[key] ??= []).push(key === 'bukvy' ? card(f, `${name}, от А до Я`, `Соедини буквы от А до Я: ${name.toLowerCase()}`) : card(f, `${name}, до ${n}`, `Соедини по точкам от 1 до ${n}: ${name.toLowerCase()}`));
  }
  jobs.push((p) => writePdf(p, `${DIR}tochki-${key === 'bukvy' ? 'alfavit' : key}-vse.pdf`, `Соедини по точкам: ${LEVELS[key][0].toLowerCase()}`, [...list.map((x) => x[3].sheets[0]), ...list.map((x) => x[3].sheets[1])]));
}
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);

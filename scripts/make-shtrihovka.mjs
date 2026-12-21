// «Штриховка» — site/shablony/shtrihovka/. Запуск: node scripts/make-shtrihovka.mjs [obzor <файл.png>] (нужен Edge).
// Концы штрихов считает браузер: идёт по линии и спрашивает, внутри ли она части (isPointInFill). Поэтому штрихи не вылезают за край.
import { mkdirSync, existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { P, sheet, text, CSS } from './lib/listy.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';
import { FIG, OBVODI, PRODOLZHI, SAM, lines } from './lib/shtrihovka.mjs';

const DIR = 'site/shablony/shtrihovka/';
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage();
/** Штрихи внутри части: gap — отступ от контура, holes — части поверх, их обходим. */
const inside = (d, angle, step, gap, holes) => page.evaluate(({ d, segs, gap, holes }) => {
  document.body.innerHTML = `<svg viewBox="0 0 100 100" width="500" height="500">${[d, ...holes].map((x) => `<path d="${x}" stroke="#000" stroke-width="${gap * 2}"/>`).join('')}</svg>`;
  const svg = document.querySelector('svg');
  const [main, ...top] = document.querySelectorAll('path');
  const at = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; return main.isPointInFill(p) && !main.isPointInStroke(p) && !top.some((t) => t.isPointInFill(p) || t.isPointInStroke(p)); };
  const out = [];
  for (const [a, b, c, e] of segs) {
    let from = null;
    const N = 640;
    for (let i = 0; i <= N; i++) {
      const [x, y] = [a + ((c - a) * i) / N, b + ((e - b) * i) / N];
      if (at(x, y)) from ??= [x, y];
      else if (from) { if (Math.hypot(x - from[0], y - from[1]) > 3) out.push([...from, x, y]); from = null; }
    }
  }
  return out;
}, { d, segs: lines(angle, step), gap, holes });

const n1 = (v) => Math.round(v * 100) / 100;
const seg = (s) => `M${n1(s[0])} ${n1(s[1])}L${n1(s[2])} ${n1(s[3])}`;
/** Рисуем сверху вниз и слева направо: начало штриха — верхний конец, у лежачих — левый. */
const dir = ([a, b, c, e]) => (Math.abs(b - e) < 0.5 ? (a <= c ? [a, b, c, e] : [c, e, a, b]) : b <= e ? [a, b, c, e] : [c, e, a, b]);

/** Фигура size мм. mode: obvodi — все штрихи пунктиром, prodolzhi — первые три сплошные, sam — только стрелки. */
async function figure(name, x, y, size, mode, one) {
  const parts = FIG[name][1];
  const k = size / 100;
  const step = mode === 'obvodi' ? 7.2 / k : 6 / k;
  let art = '';
  for (const [i, [d, own]] of parts.entries()) {
    art += `<path d="${d}" fill="#fff" stroke="#111" stroke-width="${1 / k}" stroke-linejoin="round"/>`;
    const angle = own === null ? null : one ?? own;
    if (angle === null) continue;
    const list = (await inside(d, angle, step, 1.6 / k, parts.slice(i + 1).map((p) => p[0]))).map(dir);
    if (!list.length) throw new Error(`${name}: в части ${i} нет штрихов`);
    // Порядок: слева направо, у лежачих — сверху вниз
    list.sort((a, b) => (angle === 0 ? a[1] - b[1] : a[0] + a[2] - b[0] - b[2]));
    if (mode === 'obvodi') art += `<path d="${list.map(seg).join('')}" fill="none" stroke="#8a8a8a" stroke-width="${0.75 / k}" stroke-dasharray="${2 / k} ${1.8 / k}" stroke-linecap="round"/>` + list.map((s) => `<circle cx="${n1(s[0])}" cy="${n1(s[1])}" r="${0.85 / k}" fill="#e5007d"/>`).join('');
    if (mode === 'prodolzhi') art += `<path d="${list.slice(0, 3).map(seg).join('')}" fill="none" stroke="#111" stroke-width="${0.6 / k}" stroke-linecap="round"/>` + list.slice(3).map((s) => `<circle cx="${n1(s[0])}" cy="${n1(s[1])}" r="${0.8 / k}" fill="#666"/>`).join('');
    if (mode === 'sam') {
      // Стрелка на средней из длинных линий — ближе к середине части
      const long = (s) => Math.hypot(s[2] - s[0], s[3] - s[1]);
      const top = Math.max(...list.map(long));
      const good = list.filter((s) => long(s) > top * 0.6);
      const s = good[good.length >> (name !== 'mashina' && parts.slice(i + 1).some((p) => p[1] === null) ? 2 : 1)]; // окно посередине — берём левее
      const u = [(s[2] - s[0]) / long(s), (s[3] - s[1]) / long(s)];
      const half = Math.min(9 / k, long(s) / 2.6);
      const mid = [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2];
      const [p, q] = [[mid[0] - u[0] * half, mid[1] - u[1] * half], [mid[0] + u[0] * half, mid[1] + u[1] * half]];
      const w = 3 / k;
      const wing = (z) => [q[0] - u[0] * w - u[1] * w * 0.7 * z, q[1] - u[1] * w + u[0] * w * 0.7 * z];
      art += `<path d="${seg([...p, ...q])}M${wing(1).map(n1).join(' ')}L${q.map(n1).join(' ')}L${wing(-1).map(n1).join(' ')}" fill="none" stroke="#e5007d" stroke-width="${0.9 / k}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  }
  return `<g transform="translate(${x} ${y}) scale(${k})">${art}</g>`;
}
const four = async (names, mode, one) => (await Promise.all([[17, 42], [115, 42], [17, 158], [115, 158]].map(([x, y], i) => [names[i], x, y]).map(async ([n, x, y]) => [n, x, y]))).reduce(async (acc, [n, x, y]) => (await acc) + (await figure(n, x, y, 78, mode, one)) + text(FIG[n][0].toLowerCase(), x + 39, y + 92, 6, ''), Promise.resolve(''));
const head = (a, b) => text(a, 105, 19, 8.5) + text(b, 105, 28, 4.8, '');

const all = { obvodi: [], prodolzhi: [], sam: [] };
for (const [f, name, angle, figs] of OBVODI) all.obvodi.push([`shtrih-${f}`, name, `Штриховка по пунктиру: ${name.toLowerCase()}`, sheet(P, head('ОБВЕДИ ШТРИХИ', `${name}. Начинай с розовой точки.`) + (await four(figs, 'obvodi', angle)))]);
for (const [f, name, figs] of PRODOLZHI) all.prodolzhi.push([`shtrih-${f}`, name, `Штриховка: продолжи, ${name.toLowerCase()}`, sheet(P, head('ПРОДОЛЖИ ШТРИХОВКУ', 'Смотри на первые линии и веди так же, от точки.') + (await four(figs, 'prodolzhi')))]);
for (const [f, name] of SAM) all.sam.push([`shtrih-${f}`, name, `Штриховка по стрелкам: ${name.toLowerCase()}`, sheet(P, head('ЗАШТРИХУЙ САМ', 'Штрихуй части со стрелкой, в ту же сторону. Остальные оставь белыми.') + (await figure(f, 20, 62, 170, 'sam')))]);
await browser.close();

if (process.argv[2] === 'obzor') {
  const list = Object.values(all).flat();
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1890, height: 750 } });
  await p.setContent(`<style>${CSS}body{background:#999;display:flex;flex-wrap:wrap;gap:4px}</style>${list.map((x) => x[3].replace(/width="210mm" height="297mm"/, 'width="262" height="371"')).join('')}`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: process.argv[3] });
  await b.close();
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const jobs = [];
const cards = {};
for (const [key, list] of Object.entries(all)) {
  cards[key] = list.map(([f, name, alt]) => card(f, name, alt));
  for (const [f, , alt, s] of list) jobs.push(async (p) => { await writePdf(p, `${DIR}${f}.pdf`, alt, [s]); await writeWebp(p, `${DIR}${f}.webp`, s.replace(/<svg class="sheet"[^>]*>/, '<svg width="100" height="100" viewBox="-43.5 0 297 297">')); });
}
jobs.push((p) => writePdf(p, `${DIR}shtrihovka-vse.pdf`, 'Штриховка для детей', Object.values(all).flat().map((x) => x[3])));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);

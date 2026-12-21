// Раскраски с буквами и цифрами — site/shablony/raskraski-bukvy/ и raskraski-cifry/. Запуск: node scripts/make-bukvy.mjs [obzor <файл.png>] (нужен Edge).
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { P, sheet, text, CSS } from './lib/listy.mjs';
import { PIC } from './lib/risunki.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';
import { BUKVY, LAT, GLASNYE, CIFRY, RYADY } from './lib/bukvy.mjs';

/** Полая буква: белая внутри, контур одной толщины при любом размере. */
const big = (t, x, y, size, line = 1.6) => `<text x="${x}" y="${y}" font-size="${size}" style="font-weight:700;fill:#fff;stroke:#111;stroke-width:${line};stroke-linejoin:round">${t}</text>`;
/** Рисунки без пустых полей: рамку по чернилам меряет браузер. */
const read = (name) => { const svg = readFileSync(new URL(`./risunki/raskraski/${name}.svg`, import.meta.url), 'utf8'); return [svg.match(/viewBox="([^"]+)"/)[1], svg.replace(/<svg[^>]*>|<\/svg>/g, '')]; };
const SRC = { ...Object.fromEntries(BUKVY.map(([, , n]) => [n, read(n)])), ...Object.fromEntries(CIFRY.map(([, n]) => [`c:${n}`, ['0 0 200 200', `<g class="pic line">${PIC[n]}</g>`]])) };
const probe = await chromium.launch({ channel: 'msedge' });
const pg = await probe.newPage();
const BOX = await pg.evaluate((src) => Object.fromEntries(Object.entries(src).map(([k, [view, inner]]) => {
  document.body.innerHTML = `<svg viewBox="${view}" width="800" height="800"><g id="g">${inner}</g></svg>`;
  const b = document.getElementById('g').getBBox();
  const [vx, vy, vw, vh] = view.split(' ').map(Number);
  const pad = k.startsWith('c:') ? 5 : vw * 0.005;
  const x = Math.max(b.x - pad, vx - pad);
  const y = Math.max(b.y - pad, vy - pad);
  return [k, [x, y, Math.min(b.x + b.width + pad, vx + vw + pad) - x, Math.min(b.y + b.height + pad, vy + vh + pad) - y].map((v) => v.toFixed(1)).join(' ')];
})), SRC);
await probe.close();
const art = (name, x, y, w, h) => `<svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="${BOX[name]}">${SRC[name][1]}</svg>`;
/** Слово полыми буквами, нужная буква закрашена серым — её видно сразу. */
const word = (w, letter, y, size) =>
  `<text x="105" y="${y}" font-size="${size}" style="font-weight:700;fill:#fff;stroke:#111;stroke-width:.7;letter-spacing:1.5px">${[...w.toUpperCase()].map((c) => (c === letter ? `<tspan style="fill:#cfcfcf">${c}</tspan>` : c)).join('')}</text>`;

const letterSheet = ([b, w, name]) => {
  const small = b.toLowerCase();
  const own = [...w].filter((c) => c === small).length;
  return sheet(P,
    big(b, 62, 80, 80) + big(small, 146, 80, 80) +
    art(name, 27, 101, 156, 148) +
    word(w, b, 273, Math.min(23, 160 / (0.78 * w.length))) +
    text(own > 1 ? `Букв «${b}» в слове: ${own}` : `Раскрась букву и рисунок`, 105, 283, 4.6, 's'));
};
const digitSheet = ([n, name, w, about]) => {
  const rows = RYADY[n];
  const size = rows.length ? Math.min(132 / rows.length, 176 / Math.max(...rows)) - 6 : 0;
  const top = 116 + (128 - rows.length * (size + 6)) / 2;
  const items = rows.map((k, r) => Array.from({ length: k }, (_, i) => art(`c:${name}`, 105 + (i - k / 2) * (size + 6) + 3, top + r * (size + 6), size, size)).join('')).join('');
  const plate = n ? '' : '<ellipse cx="105" cy="180" rx="72" ry="40" fill="#fff" stroke="#111" stroke-width="1.2"/><ellipse cx="105" cy="180" rx="50" ry="26" fill="#fff" stroke="#111" stroke-width="1"/>';
  return sheet(P, big(n, 105, 101, n === 10 ? 116 : 122, 2) + items + plate + word(w, '', 268, 21) + text(`${about}. ${n > 1 ? 'Сосчитай и раскрась' : n ? 'Раскрась её' : 'Раскрась тарелку'}, а потом ${n === 10 ? 'число' : 'цифру'}.`, 105, 280, 4.8, 's'));
};
/** Вся азбука на одном листе. */
const azbuka = sheet(P, text('АЗБУКА', 105, 24, 11) + BUKVY.map(([b], i) => { const r = Math.floor(i / 5); const k = r === 6 ? 3 : 5; return big(b, 105 + ((i % 5) - (k - 1) / 2) * 36, 58 + r * 35.5, 33, 1); }).join(''));
const cifryAll = sheet(P, text('ЦИФРЫ', 105, 24, 11) + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => { const r = Math.floor(i / 3); return big(n, r === 3 ? 105 : 45 + (i % 3) * 60, 86 + r * 62, 66, 1.5); }).join(''));

const letters = BUKVY.map((x) => [x, letterSheet(x)]);
const digits = CIFRY.map((x) => [x, digitSheet(x)]);

if (process.argv[2] === 'obzor') {
  const b = await chromium.launch({ channel: 'msedge' });
  const all = [azbuka, cifryAll, ...letters.map((x) => x[1]), ...digits.map((x) => x[1])];
  const p = await b.newPage({ viewport: { width: 1880, height: Math.ceil(all.length / 12) * 224 } });
  await p.setContent(`<style>${CSS}body{background:#999;display:flex;flex-wrap:wrap;gap:4px}</style>${all.map((q) => q.replace(/width="210mm" height="297mm"/, 'width="152" height="220"')).join('')}`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: process.argv[3] });
  await b.close();
  process.exit(0);
}

const view = (s) => s.replace(/<svg class="sheet"[^>]*>/, '<svg width="100" height="100" viewBox="-43.5 0 297 297">');
const jobs = [];
const save = (dir, f, title, sheets, show) => jobs.push(async (p) => { await writePdf(p, `${dir}${f}.pdf`, title, sheets); if (show) await writeWebp(p, `${dir}${f}.webp`, view(show)); });

const B = 'site/shablony/raskraski-bukvy/';
mkdirSync(B, { recursive: true });
const cardsB = { glasnye: [], soglasnye: [], znaki: [], vse: [card('bukva-vse', 'Вся азбука на листе', 'Раскраска: вся азбука на одном листе')] };
save(B, 'bukva-vse', 'Азбука: раскраска', [azbuka], azbuka);
save(B, 'bukvy-vse-listy', 'Раскраски с буквами: вся азбука', [azbuka, ...letters.map((x) => x[1])]);
for (const [[b, w], s] of letters) {
  const f = `bukva-${LAT[b]}`;
  save(B, f, `Раскраска: буква ${b}, ${w}`, [s], s);
  cardsB[GLASNYE.includes(b) ? 'glasnye' : 'ЪЬ'.includes(b) ? 'znaki' : 'soglasnye'].push(card(f, `${b} — ${w}`, `Раскраска: буква ${b}, ${w}`));
}
const C = 'site/shablony/raskraski-cifry/';
mkdirSync(C, { recursive: true });
const cardsC = { cifry: [], vse: [card('cifra-vse', 'Все цифры на листе', 'Раскраска: все цифры на одном листе')] };
save(C, 'cifra-vse', 'Цифры: раскраска', [cifryAll], cifryAll);
save(C, 'cifry-vse-listy', 'Раскраски с цифрами от 0 до 10', [cifryAll, ...digits.map((x) => x[1])]);
for (const [[n, , w, about], s] of digits) {
  save(C, `cifra-${n}`, `Раскраска: цифра ${n}`, [s], s);
  cardsC.cifry.push(card(`cifra-${n}`, `${n} — ${w}`, `Раскраска: ${n === 10 ? 'число' : 'цифра'} ${n}, ${about.toLowerCase()}`));
}
await run(jobs);
if (existsSync(`${B}index.html`)) fillPics(`${B}index.html`, cardsB);
if (existsSync(`${C}index.html`)) fillPics(`${C}index.html`, cardsC);

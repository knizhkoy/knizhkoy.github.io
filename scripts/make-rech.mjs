// «Развитие речи» — site/shablony/razvitie-rechi/. Запуск: node scripts/make-rech.mjs [obzor <png>] (нужен Edge).
// Слова и ответы — в lib/rech.mjs, рисунки — из общей библиотеки и из раскрасок.
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text, pic, fit } from './lib/listy.mjs';
import { writePdf, writeWebp, topOf, run, card, fillPics } from './lib/pechat.mjs';
import { MNOGO, LASKOVO, SCHET, DELO, ZVUKI, ISTORII, RISUNOK } from './lib/rech.mjs';

const DIR = 'site/shablony/razvitie-rechi/';
mkdirSync(DIR, { recursive: true });
const jobs = [];
const cards = {};
const title = (t, sub) => text(t, 105, 18, 9) + text(sub, 105, 26, fit(sub, 5, 184), '');
const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" stroke="#999" stroke-width=".4"/>`;
/** Раскраска в прямоугольнике; crop — показать только её часть: [x, y, ширина, высота] в долях. */
const draw = (name, x, y, w, h, crop) => {
  const svg = RISUNOK[name] ? `<svg viewBox="0 0 100 100"><g fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${RISUNOK[name]}</g></svg>` : readFileSync(`scripts/risunki/raskraski/${name}.svg`, 'utf8');
  const [vw, vh] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const v = crop ? [crop[0] * vw, crop[1] * vh, crop[2] * vw, crop[3] * vh] : [0, 0, vw, vh];
  return svg.replace(/<svg[^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${v.join(' ')}">`);
};
const add = (group, id, label, name, sheets) => {
  jobs.push(async (p) => {
    await writePdf(p, `${DIR}rech-${id}.pdf`, name, sheets);
    await writeWebp(p, `${DIR}rech-${id}.webp`, topOf(sheets[0]));
  });
  (cards[group] ??= []).push(card(`rech-${id}`, label, name));
  vse.push(sheets);
};
const vse = [];
/** По словам на строки не длиннее max знаков. */
const wrap = (t, max) => t.split(' ').reduce((a, w) => (a.length && `${a.at(-1)} ${w}`.length <= max ? [...a.slice(0, -1), `${a.at(-1)} ${w}`] : [...a, w]), []);
const HINT = 'Ответы для взрослого';
/** Пять рядов: слева один предмет, справа — остальное. */
const rows = (list, one) => list.map((r, i) => { const y = 32 + i * 50; return box(12, y, 186, 46) + one(r, y); }).join('');

MNOGO.forEach(([level, list], k) => {
  const make = (ans) => sheet(P, title('ОДИН — МНОГО', ans ? HINT : 'Назови: один мяч, а тут много чего? Мячей!') + rows(list, ([p, odin, mnogo], y) => {
    const S = ans ? 13 : 15;
    const spots = [[0, 0], [1, 0], [2, 0], [3, 0], [0.5, 1], [1.5, 1], [2.5, 1]];
    return pic(p, 20, y + (ans ? 2 : 6), 34) + `<path d="M66 ${y + 5}V${y + 41}" stroke="#ccc" stroke-width=".5"/>` + spots.map(([a, b]) => pic(p, 82 + a * 27, y + (ans ? 2 : 6) + b * (S + 3), S + 2)).join('') + (ans ? text(odin, 38, y + 42.5, 5) + text(`много ${mnogo}`, 131, y + 42.5, 5) : '');
  }));
  add('mnogo', `mnogo-${k + 1}`, `Один — много: ${level}`, `Один — много: ${level}`, [make(false), make(true)]);
});
LASKOVO.forEach((list, k) => {
  const make = (ans) => sheet(P, title('НАЗОВИ ЛАСКОВО', ans ? HINT : 'Большой — мяч, а маленький — мячик. Как назвать остальных малышей?') + rows(list, ([p, big, small], y) => pic(p, 32, y + 1.5, ans ? 37 : 43) + `<path d="M92 ${y + 23}h20m-5 -4l5 4l-5 4" fill="none" stroke="#999" stroke-width="1"/>` + pic(p, 144, y + (ans ? 13 : 18), 20) + (ans ? text(big, 50.5, y + 43.5, 5) + text(small, 154, y + 43.5, 5) : '')));
  add('mnogo', `laskovo-${k + 1}`, `Назови ласково: лист ${k + 1}`, `Назови ласково: лист ${k + 1}`, [make(false), make(true)]);
});
SCHET.forEach((list, k) => {
  const make = (ans) => sheet(P, title('ОДИН, ДВА, ПЯТЬ', ans ? HINT : `Считай вслух: ${list[0].slice(1).join(', ')}.`) + rows(list, ([p, ...words], y) => {
    const S = 15;
    const g = [[[18, 11]], [[62, 11], [80, 11]], [[116, 2], [135, 2], [154, 2], [125.5, 19], [144.5, 19]]];
    return [55, 109].map((x) => `<path d="M${x} ${y + 5}V${y + 41}" stroke="#ccc" stroke-width=".5"/>`).join('') + g.map((s, i) => s.map(([x, dy]) => pic(p, x + (i === 0 ? 0 : i === 2 ? 8 : 0), y + dy + (ans ? 0 : 3), i === 0 ? S + 10 : S + 2)).join('')).join('') + (ans ? words.map((w, i) => text(w, [33, 82, 153][i], y + 43, 4.6)).join('') : '');
  }));
  add('schet', `schet-${k + 1}`, `Один, два, пять: лист ${k + 1}`, `Один, два, пять: считаем предметы, лист ${k + 1}`, [make(false), make(true)]);
});
DELO.forEach(([id, name, list]) => {
  const make = (ans) => sheet(P, title('КТО ЧТО ДЕЛАЕТ?', ans ? 'Примерные ответы. Ребёнок может сказать по-своему.' : 'Расскажи про каждую картинку. Кто это? Что он делает? А потом раскрась.') + list.map(([d, phrase, crop], i) => {
    const [x, y] = [12 + (i % 2) * 95, 32 + Math.floor(i / 2) * 83];
    return box(x, y, 91, 79) + draw(d, x + 3, y + 3, 85, ans ? 64 : 73, crop) + (ans ? text(phrase, x + 45.5, y + 74, fit(phrase, 4.8, 84)) : '');
  }).join(''));
  add('delo', `delo-${id}`, `Кто что делает: ${name}`, `Кто что делает: ${name}`, [make(false), make(true)]);
});
{
  const all = ZVUKI.flatMap(([v, list]) => list.map((q) => [v, ...q]));
  const order = [3, 7, 0, 8, 1, 5, 2, 6, 4]; // вперемешку: рядом не стоят два слова на один звук
  const korzina = (v, x, y) => `<g transform="translate(${x} ${y})" fill="#fff" stroke="#222" stroke-width=".9" stroke-linejoin="round"><path d="M6 14C6 -10 44 -10 44 14" fill="none"/><path d="M0 14H50L43 44H7Z"/></g>` + text(v, x + 25, y + 37, 19, 'b', ' style="fill:#d32f2f"');
  const make = (ans) => sheet(P, title('КАКОЙ ЗВУК В НАЧАЛЕ?', ans ? HINT : 'Назови картинку. Что слышишь первым: А, О или У? Проведи линию к своей корзинке.') + order.map((n, i) => {
    const [v, d, word, crop] = all[n];
    const [x, y] = [12 + (i % 3) * 63, 33 + Math.floor(i / 3) * 65];
    return box(x, y, 60, 62) + draw(d, x + 4, y + 4, 52, ans ? 44 : 54, crop) + (ans ? `<text class="b" x="${x + 30}" y="${y + 57}" font-size="6"><tspan style="fill:#d32f2f">${word[0]}</tspan>${word.slice(1)}</text>` : '');
  }).join('') + ['А', 'О', 'У'].map((v, i) => korzina(v, 17 + i * 63, 238)).join(''));
  add('zvuki', 'zvuki-a-o-u', 'Какой звук в начале: А, О, У', 'Какой звук в начале слова: А, О, У', [make(false), make(true)]);
}
// Рассказ по картинкам: 1 — кадры по порядку, 2 — те же вперемешку под разрезание, 3 — примерный рассказ
ISTORII.forEach(([id, name, frazy, vopros, order]) => {
  const kadr = (n, x, y, w, h) => {
    const svg = readFileSync(`scripts/risunki/istorii/${id}-${n + 1}.svg`, 'utf8');
    return svg.replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, v) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${v}">`);
  };
  const at = (i, W, H, y0) => [12 + (i % 2) * (W + 6), y0 + Math.floor(i / 2) * (H + 6)];
  const po = sheet(P, title('СОСТАВЬ РАССКАЗ', 'Что случилось сначала? А потом? Чем всё закончилось?') + frazy.map((_, i) => {
    const [x, y] = at(i, 90, 118, 32);
    return `<rect x="${x}" y="${y}" width="90" height="118" rx="3" fill="none" stroke="#222" stroke-width=".6"/>` + kadr(i, x + 3, y + 3, 84, 112) + `<circle cx="${x + 9}" cy="${y + 9}" r="5.5" fill="#fff" stroke="#222" stroke-width=".5"/>` + text(i + 1, x + 9, y + 11.6, 7);
  }).join(''));
  const vr = sheet(P, title('ЧТО СНАЧАЛА, ЧТО ПОТОМ?', 'Разрежь по пунктиру, разложи картинки по порядку и расскажи историю.') + `<rect class="cut" x="10" y="31" width="190" height="244"/><path class="cut" d="M105 31V275M10 153H200"/>` + order.map((n, i) => kadr(n, 13 + (i % 2) * 95, 34 + Math.floor(i / 2) * 122, 89, 116)).join(''));
  const otv = sheet(P, title(`${name.toUpperCase()}: ПРИМЕРНЫЙ РАССКАЗ`, 'Для взрослого. Ребёнок может рассказать по-своему.') + frazy.map((f, i) => {
    const y = 34 + i * 52;
    return kadr(i, 14, y, 36, 48) + text(i + 1, 62, y + 27, 10) + wrap(f, 34).map((v, j, all) => text(v, 72, y + 27 + (j - (all.length - 1) / 2) * 8.5, 6.2, 'l')).join('');
  }).join('') + text('Спросите ещё:', 14, 254, 5, 's l') + text(vopros, 14, 263, fit(vopros, 6.4, 182), 'l'));
  add('istorii', `istoriya-${id}`, `Рассказ «${name}»`, `Составь рассказ по картинкам: ${name.toLowerCase()}`, [po, vr, otv]);
});
if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1500, height: 800 } });
  await p.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${vse.flat().map((s) => s.replace(/width="210mm" height="297mm"/, 'width="290" height="410"')).join('')}`);
  await p.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}
jobs.push((p) => writePdf(p, `${DIR}rech-vse.pdf`, 'Развитие речи: задания в картинках', [...vse.flatMap((s) => (s.length > 2 ? s.slice(0, 2) : [s[0]])), ...vse.map((s) => s.at(-1))]));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
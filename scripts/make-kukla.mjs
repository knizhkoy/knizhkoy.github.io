// Бумажные куклы с одеждой — site/shablony/bumazhnaya-kukla/. Запуск: node scripts/make-kukla.mjs [primerka <файл.png>] (нужен Edge).
// Рисунки — scripts/risunki/kukly/*.json (Gemini 21.12.2026 по нашим описаниям, обведены в вектор).
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { P, sheet, text } from './lib/listy.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';

const DIR = 'site/shablony/bumazhnaya-kukla/';
const MM = 0.16; // миллиметров в одной точке рисунка куклы: кукла выходит 16 см
const read = (n) => JSON.parse(readFileSync(new URL(`./risunki/kukly/${n}.json`, import.meta.url), 'utf8'));
const DOLLS = { devochka: read('kukla-dasha'), malchik: read('kukla-malchik') };
const SETS = [1, 2, 3].map((n) => read(`kukla-odezhda-${n}`));
/** Наряды нарисованы в разном масштабе. [набор, номер, точка на рисунке → точка на кукле, растянуть по ширине и высоте, название] */
export const CLOTHES = {
  plate: [0, 1, [231, 180], [415, 452], 1.55, 1.55, 'Нарядное платье'],
  palto: [0, 0, [604, 183], [415, 452], 1.36, 1.36, 'Пальто'],
  svitershort: [0, 2, [606, 632], [415, 452], 1.42, 1.42, 'Свитер и юбка'],
  sarafan: [0, 3, [231, 655], [415, 460], 1.45, 1.45, 'Сарафан'],
  shapka1: [0, 4, [601, 1120], [415, 262], 1.85, 1.6, 'Шапка'],
  princessa: [1, 1, [246, 160], [415, 452], 1.62, 1.35, 'Платье принцессы'],
  vrach: [1, 2, [612, 238], [415, 452], 1.42, 1.42, 'Халат врача'],
  shubka: [1, 3, [243, 737], [415, 452], 1.55, 1.55, 'Шубка Снегурочки'],
  pizhama: [1, 4, [610, 737], [415, 452], 1.42, 1.42, 'Пижама'],
  korona: [1, 0, [610, 170], [415, 190], 1.55, 1.55, 'Корона'],
  rubashka: [2, 1, [608, 142], [415, 452], 1.5, 1.36, 'Рубашка и брюки'],
  sviter: [2, 2, [608, 690], [415, 452], 1.5, 1.4, 'Свитер'],
  kosmos: [2, 3, [237, 797], [415, 452], 1.5, 1.68, 'Костюм космонавта'],
  shapka3: [2, 4, [608, 1122], [415, 262], 1.85, 1.6, 'Шапка'],
};
const size = (id) => { const [s, n, , , kx, ky] = CLOTHES[id]; const [, , w, h] = SETS[s].items[n].box; return [w * kx * MM, h * ky * MM]; };
const ink = (d, k, sx, sy, white) => (white ? d.split('M').slice(1).map((p) => `<path d="M${p}" fill="#fff"/>`).join('') : '') + `<path d="${d}" fill="#111" fill-rule="evenodd"/>`;
/** Наряд в точке x, y листа, мм. */
const item = (id, x, y) => {
  const [s, n, , , kx, ky, name] = CLOTHES[id];
  const [w, h] = size(id);
  return `<g transform="translate(${x} ${y}) scale(${(kx * MM) / SETS[s].k} ${(ky * MM) / SETS[s].k})">${ink(SETS[s].items[n].d)}</g>` + text(name, x + w / 2, y + h + 4.2, 3.6, 's');
};
/** Наряд на кукле — для проверки и картинок. */
const dressed = (doll, ids) => {
  const j = DOLLS[doll];
  return `<g transform="scale(${1 / j.k})">${ink(j.d, j.k, 1, 1, true)}</g>` + ids.map((id) => {
    const [s, n, [ax, ay], [bx, by], kx, ky] = CLOTHES[id];
    const { box, d } = SETS[s].items[n];
    return `<g transform="translate(${bx - (ax - box[0]) * kx} ${by - (ay - box[1]) * ky}) scale(${kx / SETS[s].k} ${ky / SETS[s].k})">${ink(d, 0, 1, 1, true)}</g>`;
  }).join('');
};

const WEAR = { devochka: [[], ['plate'], ['palto', 'shapka1'], ['svitershort'], ['sarafan'], ['princessa', 'korona'], ['vrach'], ['shubka'], ['pizhama']], malchik: [[], ['rubashka'], ['sviter', 'shapka3'], ['kosmos'], ['vrach'], ['pizhama'], ['palto']] };
if (process.argv[2] === 'primerka') {
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1840, height: 840 } });
  await p.setContent(`<body style="margin:0;background:#bbb;display:flex;flex-wrap:wrap;gap:6px">${Object.entries(WEAR).flatMap(([doll, list]) => list.map((ids) => `<svg width="198" height="412" viewBox="85 60 660 1150" style="background:#ffe9b0">${dressed(doll, ids)}</svg>`)).join('')}`);
  await p.screenshot({ path: process.argv[3] });
  await b.close();
  process.exit(0);
}

mkdirSync(DIR, { recursive: true });
const dollSheet = (doll, name) => {
  const j = DOLLS[doll];
  const s = MM / j.k;
  const x = 105 - 415 * MM;
  // Подставка: полоска с прорезью, донышко куклы — с такой же прорезью снизу
  const slot = 1175 * MM + 12;
  return sheet(P, text(name, 105, 17, 8) + `<g transform="translate(${x} 12)"><path transform="scale(${s})" d="${j.cut}" fill="none" stroke="#999" stroke-width="${0.35 / s}" stroke-dasharray="${2 / s} ${1.5 / s}"/><g transform="scale(${s})">${ink(j.d)}</g></g>` +
    `<path d="M105 ${slot + 2}v-9" stroke="#999" stroke-width=".35" stroke-dasharray="2 1.5"/>` +
    `<g transform="translate(60 228)"><path d="M6 20Q0 20 0 14Q0 0 45 0T90 14Q90 20 84 20Z" fill="none" stroke="#999" stroke-width=".35" stroke-dasharray="2 1.5"/><path d="M45 0v10" stroke="#999" stroke-width=".35" stroke-dasharray="2 1.5"/></g>` + text('подставка', 105, 244, 3.4, 's') +
    ['1. Раскрась куклу и одежду. Плотная бумага или картон лучше всего.', '2. Куклу вырежи по внешнему пунктиру, а одежду — по контуру вместе с белыми клапанами.', '3. Взрослый делает две короткие прорези, и кукла встаёт в подставку крест-накрест.', '4. Надень наряд и загни клапаны назад.'].map((t, i) => text(t, 22, 260 + i * 6.4, 4.4, 'l')).join(''));
};
/** Большая кукла — во весь лист, 24 см. Наряды во столько же раз крупнее и лежат на боку, по два на листе. */
const BIG = 1.5;
const bigDoll = (doll, name) => {
  const j = DOLLS[doll];
  const s = (MM * BIG) / j.k;
  const y0 = 10 - (doll === 'devochka' ? 124 : 104) * MM * BIG;
  const foot = y0 + 1189 * MM * BIG;
  return sheet(P, `<g transform="translate(${105 - 415 * MM * BIG} ${y0})"><path transform="scale(${s})" d="${j.cut}" fill="none" stroke="#999" stroke-width="${0.35 / s}" stroke-dasharray="${2 / s} ${1.5 / s}"/><g transform="scale(${s})">${ink(j.d)}</g></g><path d="M105 ${foot}v-13" stroke="#999" stroke-width=".35" stroke-dasharray="2 1.5"/>` + text(name, 18, 22, 7, 'b l'));
};
const bigClothes = (ids) => {
  // Каждый наряд повёрнут на бок: вниз по листу идёт его ширина. Короткие (шапка, корона) — по три
  const sheets = [];
  let row = [];
  let y = 10;
  const flush = () => { if (row.length) sheets.push(sheet(P, row.join(''))); row = []; y = 10; };
  for (const id of [...ids].sort((a, b) => size(b)[0] - size(a)[0])) {
    const [w, h] = size(id).map((v) => v * BIG);
    if (h > 192) throw new Error(`${id}: не лезет на лист`);
    if (y + w > 287) flush();
    row.push(`<g transform="translate(${105 + h / 2} ${y}) rotate(90) scale(${BIG})">${item(id, 0, 0)}</g>`);
    y += w + 6;
  }
  flush();
  return sheets;
};
const bigStand = sheet(P, `<g transform="translate(37.5 40) scale(1.5)"><path d="M6 20Q0 20 0 14Q0 0 45 0T90 14Q90 20 84 20Z" fill="none" stroke="#999" stroke-width=".25" stroke-dasharray="1.4 1"/><path d="M45 0v9" stroke="#999" stroke-width=".25" stroke-dasharray="1.4 1"/></g>` + text('подставка', 105, 82, 4.4, 's') +
  ['1. Напечатайте на плотной бумаге. Обычную наклейте на картон.', '2. Раскрасьте куклу и одежду.', '3. Куклу вырежьте по внешнему пунктиру, одежду — по контуру', '    вместе с белыми клапанами.', '4. Взрослый делает прорези в донышке и в подставке.', '    Кукла встаёт крест-накрест.', '5. Приложите наряд и загните клапаны назад.'].map((v, i) => text(v, 24, 110 + i * 10, 6, 'l')).join(''));
/** Ряды нарядов: [[id, x, y], …]. */
const clothes = (list) => sheet(P, list.map(([id, x, y]) => item(id, x, y)).join(''));
const SHEETS = {
  devochka: ['Кукла Соня', [[['plate', 11, 14], ['palto', 114, 14], ['sarafan', 16, 146], ['svitershort', 113, 128], ['shapka1', 118, 232]], [['princessa', 9, 14], ['vrach', 124, 14], ['korona', 130, 122], ['shubka', 14, 148], ['pizhama', 116, 160]]]],
  malchik: ['Кукла Тёма', [[['rubashka', 16, 14], ['kosmos', 108, 14], ['sviter', 14, 158], ['shapka3', 112, 166]], [['vrach', 18, 14], ['pizhama', 114, 14], ['palto', 60, 146]]]],
};
const jobs = [];
const cards = { kukly: [] };
const all = [];
for (const [doll, [name, sets]] of Object.entries(SHEETS)) {
  // Наряды не заходят друг на друга и не вылезают за край листа
  for (const set of sets) {
    const boxes = set.map(([id, x, y]) => [id, x, y, x + size(id)[0], y + size(id)[1] + 5]);
    for (const [id, x0, y0, x1, y1] of boxes) {
      if (x0 < 8 || y0 < 8 || x1 > 202 || y1 > 289) throw new Error(`${doll} ${id}: за край ${[x0, y0, x1, y1].map(Math.round)}`);
      for (const [other, a0, b0, a1, b1] of boxes) if (other !== id && x0 < a1 && a0 < x1 && y0 < b1 && b0 < y1) throw new Error(`${doll}: ${id} налезает на ${other}`);
    }
  }
  const sheets = [dollSheet(doll, name), ...sets.map(clothes)];
  all.push(...sheets);
  const label = `${name}, 3 листа`;
  jobs.push(async (p) => {
    await writePdf(p, `${DIR}kukla-${doll}.pdf`, `Бумажная ${name[0].toLowerCase()}${name.slice(1)} с одеждой`, sheets);
    await writeWebp(p, `${DIR}kukla-${doll}.webp`, `<svg width="100" height="100" viewBox="${doll === 'devochka' ? '-190 60 1210 1150' : '-190 60 1210 1150'}"><g transform="translate(-300 0)">${dressed(doll, doll === 'devochka' ? ['princessa', 'korona'] : ['kosmos'])}</g><g transform="translate(300 0)">${dressed(doll, doll === 'devochka' ? ['palto', 'shapka1'] : ['sviter', 'shapka3'])}</g></svg>`);
  });
  const big = [bigDoll(doll, name), bigStand, ...bigClothes(sets.flat().map(([id]) => id))];
  console.log(name, 'большая, листов', big.length);
  jobs.push(async (p) => {
    await writePdf(p, `${DIR}kukla-${doll}-bolshaya.pdf`, `Большая бумажная ${name[0].toLowerCase()}${name.slice(1)} с одеждой`, big);
    await writeWebp(p, `${DIR}kukla-${doll}-bolshaya.webp`, `<svg width="100" height="100" viewBox="-160 90 1150 1150">${dressed(doll, doll === 'devochka' ? ['sarafan'] : ['rubashka'])}</svg>`);
  });
  (cards.bolshie ??= []).push(card(`kukla-${doll}-bolshaya`, `${name}, большая: ${big.length} л.`, `Большая бумажная ${name[0].toLowerCase()}${name.slice(1)} с одеждой`));
  cards.kukly.push(card(`kukla-${doll}`, label, `Бумажная ${name[0].toLowerCase()}${name.slice(1)} с одеждой для вырезания`));
}
jobs.push((p) => writePdf(p, `${DIR}kukly-vse.pdf`, 'Бумажные куклы с одеждой', all));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);

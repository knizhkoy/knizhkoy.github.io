// Открытки-раскраски — site/shablony/otkrytki-raskraski/. Запуск: node scripts/make-otkrytki-raskraski.mjs [obzor <png>] (нужен Edge).
// Лист А4 печатается с одной стороны и складывается вчетверо, выходит открытка 105 × 148 мм. Рисунки — из раскрасок.
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text, rule, fit } from './lib/listy.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';

const DIR = 'site/shablony/otkrytki-raskraski/';
const [W, H] = [105, 148.5];
/** [файл, подпись карточки, заголовок на обложке, рисунок (null — пустое поле), внутри слева, подсказка справа] */
const NG = 'С Новым годом!';
const LIST = {
  'novyy-god': [
    ['ded-moroz', 'Дед Мороз', NG, 'ng-ded-moroz', 'Желаю тебе'],
    ['kozochka', 'Козочка, символ 2027 года', NG, 'ng-kozochka', 'Желаю тебе'],
    ['snegovik', 'Снеговик', NG, 'snegovik', 'Желаю тебе'],
    ['elka', 'Ёлка', NG, 'elka', 'Желаю тебе'],
    ['kotenok-i-shchenok', 'Котёнок и щенок', NG, 'ng-kotenok-i-shchenok', 'Желаю тебе'],
    ['soldatu', 'Солдату', 'Солдату', 'ng-elochka-na-sankah', 'С Новым годом!'],
  ],
  prazdniki: [
    ['den-rozhdeniya-mishka', 'День рождения: мишка с шарами', 'С днём рождения!', 'dr-medvezhonok', 'Желаю тебе'],
    ['den-rozhdeniya-tort', 'День рождения: торт', 'С днём рождения!', 'dr-tort', 'Желаю тебе'],
    ['mame', 'Маме', 'Маме', 'mama-i-dochka', 'Мама, я люблю тебя за'],
    ['mame-mishka', 'Маме: мишка с тюльпаном', 'Любимой маме', 'medvezhonok-s-tyulpanom', 'Мама, спасибо тебе за'],
    ['babushke', 'Бабушке', 'Бабушке', 'babushka-i-vnuchka', 'Бабушка, спасибо тебе за'],
    ['pape', 'Папе', 'Папе', 'papa-i-syn', 'Папа, мне нравится, когда мы'],
    ['dedushke', 'Дедушке', 'Дедушке', 'dedushka-i-vnuk', 'Дедушка, научи меня'],
    ['spasibo', 'Спасибо: учителю, воспитателю', 'Спасибо!', 'buket', 'Спасибо вам за'],
    ['svoya', 'Пустая: рисунок свой', '', null, ''],
  ],
};
const draw = (name, x, y, w, h) => readFileSync(`scripts/risunki/raskraski/${name}.svg`, 'utf8').replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, (_, v) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${v}">`);
const box = `<rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="5" fill="none" stroke="#222" stroke-width="1"/>`;
const list = ([, , title, art, start]) => {
  const front = box + (art ? `<text class="hollow" x="${W / 2}" y="24" font-size="${fit(title, 13, 84).toFixed(1)}" style="stroke-width:.5">${title}</text>` + draw(art, 12, 29, W - 24, H - 42) : text('нарисуй здесь обложку', W / 2, H / 2, 4.6, 's'));
  const back = text('Открытку раскрасил(а)', W / 2, 72, 4.6, 's') + rule(24, 81, 84) + text('книжкой.рф', W / 2, 134, 3.2, 's');
  const inLeft = box + `<rect x="14" y="14" width="${W - 28}" height="96" rx="3" fill="none" stroke="#888" stroke-width=".4" stroke-dasharray="2 1.6"/>` + text('мой рисунок', W / 2, 63, 4.6, 's') + text('Кому', 14, 128, 6, 'b l') + rule(31, 91, 129);
  const inRight = box + (start ? text(start, W / 2, 25, fit(start, 8, 80)) : '') + Array.from({ length: 7 }, (_, i) => rule(14, 91, 40 + i * 11)).join('') + text('От кого', 14, 128, 6, 'b l') + rule(38, 91, 129);
  const put = (inner, col, row, turn) => `<g transform="translate(${col * W} ${row * H})${turn ? ` rotate(180 ${W / 2} ${H / 2})` : ''}">${inner}</g>`;
  return sheet(P, put(back, 0, 1) + put(front, 1, 1) + put(inRight, 0, 0, true) + put(inLeft, 1, 0, true) + '<path class="cut" d="M105 0V297M0 148.5H210"/>', false);
};
const all = Object.entries(LIST).flatMap(([g, l]) => l.map((o) => [g, o, list(o)]));

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1540, height: 800 } });
  await p.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${all.map((x) => x[2].replace(/width="210mm" height="297mm"/, 'width="300" height="424"')).join('')}`);
  await p.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const jobs = [];
const cards = {};
for (const [g, [f, label], s] of all) {
  const alt = `Открытка-раскраска: ${label[0].toLowerCase()}${label.slice(1)}`;
  jobs.push(async (p) => {
    await writePdf(p, `${DIR}otkrytka-${f}.pdf`, alt, [s]);
    // На картинке — обложка: правая нижняя четверть листа
    await writeWebp(p, `${DIR}otkrytka-${f}.webp`, s.replace(/<svg class="sheet"[^>]*>/, '<svg width="100" height="100" viewBox="82 146.5 152 152">'));
  });
  (cards[g] ??= []).push(card(`otkrytka-${f}`, label, alt));
}
for (const g of Object.keys(LIST)) jobs.push((p) => writePdf(p, `${DIR}otkrytki-${g}-vse.pdf`, 'Открытки-раскраски', all.filter((x) => x[0] === g).map((x) => x[2])));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);

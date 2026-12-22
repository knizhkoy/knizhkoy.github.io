// Открытки-раскраски — site/shablony/otkrytki-raskraski/. Запуск: node scripts/make-otkrytki-raskraski.mjs [obzor <png>] (нужен Edge).
// Лист А4 печатается с одной стороны и складывается вчетверо, выходит открытка 105 × 148 мм. Рисунки — из раскрасок.
import { mkdirSync, existsSync } from 'node:fs';
import { otkrytka, oblozhka, risunok } from './lib/otkrytka.mjs';
import { writePdf, writeWebp, run, card, fillPics } from './lib/pechat.mjs';

const DIR = 'site/shablony/otkrytki-raskraski/';
/** [файл, подпись карточки, заголовок на обложке, рисунок (null — пустое поле), внутри слева, подсказка справа] */
const NG = 'С Новым годом!';
const LIST = {
  'novyy-god': [
    ['ded-moroz', 'Дед Мороз', NG, 'ng-ded-moroz', 'Желаю тебе'],
    ['kozochka', 'Новогодняя козочка', NG, 'ng-kozochka', 'Желаю тебе'],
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
const list = ([, , title, art, start]) => otkrytka({ title, art: art && risunok(art, 12, 29, 81, 106.5), start });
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
    await writeWebp(p, `${DIR}otkrytka-${f}.webp`, oblozhka(s));
  });
  (cards[g] ??= []).push(card(`otkrytka-${f}`, label, alt));
}
for (const g of Object.keys(LIST)) jobs.push((p) => writePdf(p, `${DIR}otkrytki-${g}-vse.pdf`, 'Открытки-раскраски', all.filter((x) => x[0] === g).map((x) => x[2])));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);

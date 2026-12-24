// Страница «Конверт из бумаги»: шаги складывания, выкройки, конверты для денег и писем, цифры индекса, памятки.
// node scripts/make-konvert.mjs [часть имени | shagi | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { list, para, sobrat } from './lib/nabor-figur.mjs';
import { kartinki } from './lib/skladki.mjs';
import { bezKleya, bystryy, izKvadrata, poShablonu, serdechko } from './lib/konverty.mjs';
import * as K from './lib/konverty-listy.mjs';

const DIR = 'site/shablony/konvert-iz-bumagi/';
/** Модель, цвет бумаги, заголовок памятки, подпись, описание картинок. */
export const SHAGI = {
  bystryy: [bystryy, 'goluboy', 'Конверт из листа А4 за минуту', 'Из А4 с клеем', 'Конверт из листа А4 с клеем'],
  'bez-kleya': [bezKleya, 'zelenyy', 'Конверт из А4 без клея', 'Из А4 без клея', 'Конверт из бумаги без клея'],
  'iz-kvadrata': [izKvadrata, 'zheltyy', 'Конверт из квадрата', 'Из квадрата', 'Конверт из квадратного листа'],
  'po-shablonu': [poShablonu, 'rozovyy', 'Конверт по шаблону', 'По шаблону', 'Конверт по шаблону'],
  serdechko: [serdechko, 'krasnyy', 'Конверт из сердечка', 'Из сердечка', 'Конверт из бумажного сердечка'],
};
const kad = (id) => kartinki(SHAGI[id][0](), { cvet: SHAGI[id][1] });

export const SPISOK = [
  ...Object.keys(K.PUSTYE).map((id) => ['shablony', id, () => [K.pustoy(id)], () => K.kartPustoy(id), id.endsWith('deneg') ? 'Для денег, пустой' : 'Для письма, пустой', id.endsWith('deneg') ? 'Шаблон конверта для денег: выкройка с линиями сгиба' : 'Шаблон конверта А4 для вырезания: почтовый размер']),
  ['shablony', 'shablon-konverta-bez-kleya', () => [K.bezKleyaList('pusto')], () => K.kartBezKleya('pusto'), 'Без клея, с линиями сгиба', 'Шаблон конверта без клея на листе А4 с линиями сгиба'],
  ['shablony', 'shablon-konverta-serdechko', () => [K.serdechkoList('kontur')], () => K.kartSerdce('kontur'), 'Сердечко, контур', 'Шаблон конверта из сердечка: контур с линиями сгиба'],
  ['shablony', 'malenkie-konverty-shablon', () => [K.malenkie('pusto')], list(() => K.malenkie('pusto'))[1], 'Маленькие, 4 на листе', 'Шаблон маленьких конвертов: четыре на листе А4'],
  ['shablony', 'cifry-indeksa', () => [K.cifryIndeksa()], () => K.kartIndeks(), 'Цифры индекса: обвести', 'Как писать индекс на конверте: образец цифр для обводки'],
  ...K.DENGI.flatMap((q) => para('dengi', `konvert-dlya-deneg-${q.id}`, (m) => K.konvertDengi(q, m), q.name, `Конверт для денег «${q.name.split(',')[0]}»: шаблон распечатать`, (m) => K.kartDengi(q, m))),
  ...K.PISMA.flatMap((q) => para('pisma', `konvert-${q.id}`, (m) => K.konvertPismo(q, m), q.name, q.alt, (m) => K.kartPismo(q, m))),
  ...para('pisma', 'konvert-bez-kleya-drugu', K.bezKleyaList, 'Другу, без клея', 'Конверт для друга без клея: распечатать на листе А4', K.kartBezKleya),
  ...para('pisma', 'konvert-serdechko', K.serdechkoList, 'Из сердечка', 'Конверт из сердечка с узором', K.kartSerdce),
  ...para('pisma', 'malenkie-konverty', K.malenkie, 'Маленькие, 4 на листе', 'Маленькие конверты: зубной фее, секрет, для тебя', K.kartMal),
  ...Object.entries(SHAGI).map(([id, [mod, cvet, zag, name]]) => ['pamyatki', `pamyatka-${id}`, () => [K.pamyatka(zag, mod(), cvet)], () => kad(id).at(-1)[0], name, `Памятка «${zag}»: схема по шагам`]),
];

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: process.env.OBRAZEC ? K.obrazec : K.scena });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kartochka) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartochka()); });
if (!only || only === 'shagi') for (const id of Object.keys(SHAGI)) kad(id).forEach(([s], i) => jobs.push((pg) => writeWebp(pg, `${DIR}${id}-shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}konvert-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${K.scena()}</svg>`, 1200, 800), (pg) => writeScene(pg, `${DIR}kak-podpisat-konvert.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${K.obrazec()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));

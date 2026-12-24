// Страница «Кораблик из бумаги»: шаги складывания, шаблоны с линиями, кораблики с рисунком, регата, опыты.
// node scripts/make-korablik.mjs [часть имени | shagi | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { B, C, list, para, sobrat } from './lib/nabor-figur.mjs';
import { kartinki } from './lib/skladki.mjs';
import { pamyatka } from './lib/pamyatka.mjs';
import { RASKRASKI } from './lib/korabliki-raskraski.mjs';
import * as S from './lib/korabliki-listy.mjs';

const DIR = 'site/shablony/korablik-iz-bumagi/';
const kad = (id) => kartinki(S.mod(id), { cvet: S.MODELI[id].cvet });
const ZAG = { klassika: 'Кораблик из листа А4', shapka: 'Шапка из бумаги', lodochka: 'Лодочка из бумаги', parusnik: 'Парусник из двух квадратов' };

export const SPISOK = [
  ...[['klassika', 'Кораблик, линии сгиба', 'Кораблик из бумаги: шаблон с линиями сгиба на листе А4'], ['shapka', 'Шапка, линии сгиба', 'Шапка из бумаги: шаблон с линиями сгиба'], ['lodochka', 'Лодочка, линии сгиба', 'Лодочка из бумаги: шаблон с линиями сгиба на листе А4'], ['parusnik', 'Парусник, вырезать', 'Парусник из двух квадратов: шаблон для вырезания и сгибания']].map(([id, name, alt]) => ['shablony', `${id === 'klassika' ? 'korablik' : id}-shablon`, ...list(() => S.shablon(id)), name, alt]),
  ...Object.entries(RASKRASKI).flatMap(([id, { name }]) => [C, ...(id === 'alye' ? [] : [B])].map((m) => [m === C ? 'cvetnye' : 'raskraska', `korablik-${id}${m === C ? '' : '-raskraska'}`, () => S.listKorablika(id, m), () => S.kartKorablika(id, m), name, `Кораблик из бумаги «${name}»: ${m === C ? 'цветной шаблон' : 'раскраска'}`])),
  ...para('flazhki', 'flazhki-dlya-korablikov', S.flazhki, 'Флажки на мачту, 16 штук', 'Флажки для бумажных корабликов: вырезать и приклеить на зубочистку', S.kartFlazhki),
  ['regata', 'tablica-regaty', ...list(S.tablica), 'Таблица регаты', 'Регата бумажных корабликов: таблица результатов'],
  ...para('regata', 'hodilka-krugosvetka', S.hodilka, 'Ходилка «Кругосветка»', 'Игра-ходилка «Кругосветка» с бумажными корабликами', S.kartHodilka),
  ...S.DIPLOMY.flatMap((q) => para('regata', `diplom-korablik-${q.id}`, (m) => S.diplom(q, m), q.name, `Диплом «${q.name}» для регаты бумажных корабликов`, (m) => S.kartDiplom(q, m))),
  ['opyty', 'opyt-skolko-vyderzhit', ...list(S.opyt), 'Сколько груза выдержит', 'Лист опыта: сколько груза выдержит бумажный кораблик'],
  ['opyty', 'opyt-kakaya-bumaga', ...list(S.opytBumaga), 'Какая бумага не промокает', 'Лист опыта: какая бумага дольше не промокает'],
  ...Object.entries(S.MODELI).map(([id, q]) => ['pamyatki', `pamyatka-${id === 'klassika' ? 'korablik' : id}`, () => [pamyatka(ZAG[id], S.mod(id), q.cvet)], () => kad(id).at(-1)[0], `${q.name} по шагам`, `Памятка: ${ZAG[id][0].toLowerCase()}${ZAG[id].slice(1)}, все шаги на одном листе`]),
];

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: S.scena });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kartochka) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartochka()); });
if (!only || only === 'shagi') for (const id of Object.keys(S.MODELI)) kad(id).forEach(([s], i) => jobs.push((pg) => writeWebp(pg, `${DIR}${id}-shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}korablik-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${S.scena()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));

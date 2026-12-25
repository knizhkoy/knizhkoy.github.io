// Страница «Письмо солдату»: бланки, «впиши слова», треугольник, открытки и фоны для письма, которое собирают на странице.
// node scripts/make-pismo-soldatu.mjs [часть имени | fon | shagi | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { listikom } from './lib/kontury.mjs';
import { para, sobrat } from './lib/nabor-figur.mjs';
import { kartinki } from './lib/skladki.mjs';
import { pamyatka } from './lib/konverty-listy.mjs';
import { treugolnik } from './lib/pismo-treugolnik.mjs';
import * as S from './lib/pisma-soldatu.mjs';
import { kartOtkrytki, OTKRYTKI, otkrytka } from './lib/otkrytki-soldatu.mjs';
import { FONY_SOLDATU, sostavit, TEKSTY_SOLDATU } from '../site/js/engine/pismo.js';

const DIR = 'site/shablony/pismo-soldatu/';
const [C, B] = ['cvet', 'chb'];
/** Раскраска стоит рядом со своим цветным листом. */
const parami = (razdel, ...a) => para(razdel, ...a).map(([, ...q]) => [razdel, ...q]);
const kad = () => kartinki(treugolnik(), { cvet: 'zheltyy' });

const SPISOK = [
  ...Object.entries(FONY_SOLDATU).flatMap(([id, { korotko }]) => parami('blanki', `pismo-soldatu-${id}`, (m) => S.blank(id, m), korotko, `Письмо солдату «${korotko}»: шаблон со строчками`)),
  ...['kotik', 'dom', 'polevye'].flatMap((id) => parami('vpishi', `pismo-soldatu-vpishi-${id}`, (m) => S.vpishi(id, m), FONY_SOLDATU[id].korotko, `Письмо солдату, где осталось вписать слова: ${FONY_SOLDATU[id].korotko.toLowerCase()}`)),
  ...Object.entries(S.TREUG).flatMap(([id, { name }]) => parami('treugolnik', `pismo-treugolnik-${id}`, (m) => [S.treugOborot(id, m), S.treugPismo()], name, `Письмо треугольником «${name}»: шаблон с линиями сгиба`, (m) => S.kartTreug(id, m))),
  ['treugolnik', 'pismo-treugolnik-shablon', () => [S.treugOborot(null, B)], () => listikom(S.treugOborot(null, B)), 'Только линии сгиба', 'Шаблон письма-треугольника А4: линии сгиба без рисунка'],
  ['treugolnik', 'pismo-treugolnik-shema', () => [pamyatka('Как сложить письмо треугольником', treugolnik(), 'zheltyy')], () => listikom(pamyatka('Как сложить письмо треугольником', treugolnik(), 'zheltyy')), 'Схема на одном листе', 'Как сложить письмо треугольником: схема по шагам на листе А4'],
  ...Object.entries(OTKRYTKI).flatMap(([id, { name }]) => parami('otkrytki', `otkrytka-soldatu-${id}`, (m) => otkrytka(id, m), name, `Открытка солдату «${name}»: распечатать и сложить`, (m) => kartOtkrytki(id, m))),
];
const obrazec = () => S.pismo('dom', C, { obrashchenie: TEKSTY_SOLDATU.k3[1], tekst: sostavit(TEKSTY_SOLDATU.k3[2], { imya: 'Аня', lyublyu: 'рисовать и плавать', novost: 'наша команда заняла второе место в эстафете' }), podpis: 'Аня' });

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: () => S.obrazec(obrazec()), shagi: () => kad().map(([s]) => s) });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kartochka) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartochka()); });
if (!only || only === 'shagi') kad().forEach(([s], i) => jobs.push((pg) => writeWebp(pg, `${DIR}treugolnik-shag-${i + 1}.webp`, s)));
// Фоны для письма, которое собирается на странице: рисунок без слов
if (!only || only === 'fon') for (const id of Object.keys(FONY_SOLDATU)) for (const m of [C, B]) {
  const list = S.chisto(id, m); const f = `${DIR}fon-${id}${m === C ? '' : '-raskraska'}`;
  jobs.push(async (pg) => { await writePdf(pg, `${f}.pdf`, 'Письмо', [list]); await writeScene(pg, `${f}.webp`, list.replace(/width="210mm" height="297mm"/, 'width="720" height="1018"'), 720, 1018); });
}
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}pismo-soldatu.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${S.obrazec(obrazec())}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));

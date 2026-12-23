// Валентинки: site/shablony/valentinki/
// node scripts/make-valentinki.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { para, sobrat } from './lib/nabor-figur.mjs';
import { kartMalenkih, malenkie, NABORY, SVOI } from './lib/valentinki.mjs';
import { kartLista, kartOtkrytki, kartPodelki, kartSerdechek, KOMU, KUPONY, listOtkrytki, OTKRYTKI, POCHTA, PODELKI, scenaValentinki, SERDECHKI, shagiKonverta } from './lib/valentinki-podelki.mjs';

const DIR = 'site/shablony/valentinki/';

export const SPISOK = [
  ...Object.entries(NABORY).flatMap(([id, [name, alt, spisok]]) => para('malenkie', `valentinki-${id}`, (m) => malenkie(spisok, m), name, `Валентинки ${alt}, 8 на листе`, (m) => kartMalenkih(spisok, m))),
  ...para('malenkie', 'valentinki-svoi-slova', (m) => malenkie(SVOI, m, false), 'Свои слова', 'Валентинки без надписи: зверята и линейки для своих слов, 8 на листе', (m) => kartMalenkih(SVOI, m, false)),
  ...para('malenkie', 'valentinki-kupony', (m) => malenkie(KUPONY, m), 'Купоны на обещания', 'Купоны на 14 февраля: завтрак в постель, обнимашки, исполнение желания, 8 на листе', (m) => kartMalenkih(KUPONY, m)),
  ...Object.entries(SERDECHKI).flatMap(([id, { name, alt, listy }]) => para('serdechki', `valentinki-serdechki-${id}`, listy, name, alt, (m) => kartSerdechek(id, m))),
  ...Object.entries(OTKRYTKI).flatMap(([id, q]) => para('otkrytki', `valentinka-otkrytka-${id}`, listOtkrytki(q), `«${q[0].join(' ')}»`, `Валентинка-открытка «${q[0].join(' ')}», складывается вчетверо`, kartOtkrytki(q))),
  ...Object.entries(KOMU).flatMap(([id, [name, q]]) => para('komu', `valentinka-${id}`, listOtkrytki(q), name, `Валентинка ${name.toLowerCase()}: открытка из одного листа А4`, kartOtkrytki(q))),
  ...Object.entries(PODELKI).flatMap(([id, [name, alt, q]]) => para('podelki', `valentinka-${id}`, q.listy, name, alt, kartPodelki(q))),
  ...Object.entries(POCHTA).flatMap(([id, [name, alt, ris]]) => para('pochta', `pochta-valentinok-${id}`, ris, name, alt, kartLista(ris))),
];

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { shagi: shagiKonverta, scena: scenaValentinki });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kart) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
if (!only || only === 'shagi') shagiKonverta().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}konvert-shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}valentinki.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${scenaValentinki()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));

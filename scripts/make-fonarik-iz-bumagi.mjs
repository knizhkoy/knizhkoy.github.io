// Фонарик из бумаги: site/shablony/fonarik-iz-bumagi/
// node scripts/make-fonarik-iz-bumagi.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { B, bolshoj, C, cvetnye, K, kontury, para, sobrat } from './lib/nabor-figur.mjs';
import { setka } from './lib/kontury.mjs';
import { DLYA_NITKI, domiki, granyonyj, izKrugov, izLista, izListaPustoy, kartDomiki, kartGran, kartIzLista, kartKitay, kartKruglyj, kartMalye, kartPustoy, osemMalyh, PLOSK, scenaFonariki, shagiGran, shagiKitay, shagiLista } from './lib/fonarik.mjs';

const DIR = 'site/shablony/fonarik-iz-bumagi/';
const izl = (vid, name, alt) => para('prostye', `fonarik-${vid}`, izLista(vid), name, `Фонарик из бумаги, шаблон: ${alt}`, kartIzLista(vid));

export const SPISOK = [
  ...izl('yolochki', 'С ёлочками', 'новогодний, с ёлочками'),
  ...izl('snezhinki', 'Со снежинками', 'новогодний, со снежинками'),
  ...izl('kozochka', 'С козочкой 2027', 'новогодний, с козочкой, символом 2027 года'),
  ...izl('zvyozdy', 'Ночное небо', 'со звёздами'),
  ...izl('raduga', 'Радуга', 'разноцветный'),
  ...izl('cvety', 'С цветами', 'весенний, с цветами'),
  ['prostye', 'fonarik-kontur', () => izListaPustoy(24), kartPustoy(24), 'Только линии, для цветной бумаги', 'Фонарик из цветной бумаги, шаблон с линиями: узкие полоски'],
  ['prostye', 'fonarik-kontur-malysham', () => izListaPustoy(12), kartPustoy(12), 'Только линии, широкие полоски', 'Фонарик из цветной бумаги для детей, шаблон с линиями: широкие полоски'],
  ...para('malenkie', 'fonariki-na-yolku', osemMalyh, 'Восемь маленьких, 6 см', 'Маленькие фонарики на ёлку из бумаги, шаблон: 8 на листе', kartMalye),
  ['malenkie', 'fonariki-na-yolku-kontur', () => [osemMalyh(K)], () => kartMalye(K), 'Восемь маленьких, только линии', 'Маленькие фонарики на ёлку из цветной бумаги, шаблон: 8 на листе'],
  ...para('kitayskie', 'fonarik-kitayskiy-kruglyy', izKrugov, 'Круглый, из полосок', 'Китайский фонарик из бумаги, шаблон: 12 полосок, два круга и кисточка', kartKruglyj),
  ...para('kitayskie', 'fonarik-kitayskiy', izLista('kitay'), 'Из одного листа, с кисточкой', 'Китайский фонарик из бумаги, шаблон: из одного листа', kartKitay),
  ...para('svet', 'fonarik-granyonyy', granyonyj, 'Гранёный, с вырезами', 'Фонарик из бумаги со светодиодной свечой, шаблон: шесть граней и крыша', kartGran),
  ...para('svet', 'fonarik-domiki', domiki, 'Улица из пяти домиков', 'Фонарик-домики из бумаги, шаблон: пять домиков вокруг светодиодной свечи', kartDomiki),
  ...kontury(PLOSK).map((q) => ['ploskie-kontury', ...q.slice(1)]),
  ...cvetnye(PLOSK).map((q) => [q[0] === 'cvetnye' ? 'ploskie' : q[0], ...q.slice(1)]),
  ...para('ploskie', 'fonariki-girlyanda', (m) => setka(DLYA_NITKI, 2, 3, m), 'Гирлянда: 6 на листе', 'Гирлянда из бумажных фонариков, шаблон: 6 на листе'),
  ...[C, B].map((m) => bolshoj('fonarik-iz-4-listov', PLOSK[0].fig, m, 'Китайский на дверь', 'Большой китайский фонарик')),
];
const SHAGI = () => [...shagiLista(), ...shagiKitay(), ...shagiGran()];

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: scenaFonariki, shagi: SHAGI });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kart) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
if (!only || only === 'shagi') SHAGI().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}${['list', 'kitay', 'gran'][Math.floor(i / 4)]}-shag-${(i % 4) + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}fonarik-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${scenaFonariki()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));

// Надпись «С Новым годом»: site/shablony/nadpis-s-novym-godom/
// node scripts/make-nadpis-s-novym-godom.mjs [часть имени | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { para, sobrat } from './lib/nabor-figur.mjs';
import { bolshayaRastyazhka, bukvyListami, FRAZA, K, kartBukv, kartLenty, kartNadpisi, kartRastyazhki, kartRetro, kartSharov, lenta, listNadpisi, listVytynanki, NADPISI, naListy, rastyazhkaRetro, rastyazhkaShary, scena, vytynanka } from './lib/nadpis-ng.mjs';

const DIR = 'site/shablony/nadpis-s-novym-godom/';

export const SPISOK = [
  ...Object.entries(NADPISI).flatMap(([id, { name, alt, ris }]) => para('krasivye', `nadpis-ng-${id}`, listNadpisi(ris), name, `Надпись «С Новым годом» распечатать: ${alt}`, kartNadpisi(ris))),
  ...Object.entries(FRAZA).flatMap(([id, { name, slova, ris }]) => para('frazy', `nadpis-ng-${id}`, listNadpisi(ris), name, `Надпись «${slova}» красивым шрифтом, распечатать`, kartNadpisi(ris))),
  ...para('bukvy', 'nadpis-bukvy-v-snegu', (m) => bukvyListami('sneg', m), 'В снегу, 9,5 см', 'Буквы «С Новым годом» в снегу для вырезания, 9,5 см', kartBukv('sneg')),
  ...para('bukvy', 'nadpis-bukvy-pryaniki', (m) => bukvyListami('pryanik', m), 'Пряничные, 9,5 см', 'Буквы-пряники «С Новым годом» для вырезания, 9,5 см', kartBukv('pryanik')),
  ['bukvy', 'nadpis-bukvy-v-snegu-kontur', () => bukvyListami('konturSneg', K), () => kartBukv('konturSneg')(K), 'В снегу, только контур', 'Буквы «С Новым годом» в снегу, контур для цветной бумаги, 9,5 см'],
  ...para('rastyazhka', 'nadpis-rastyazhka-krupnaya', bolshayaRastyazhka, 'Крупная, буква на листе', 'Большая растяжка «С Новым годом»: каждая буква на листе А4', kartRastyazhki),
  ...para('rastyazhka', 'nadpis-rastyazhka-shary', rastyazhkaShary, 'Буквы на шарах, 2 листа', 'Растяжка «С Новым годом» по буквам на ёлочных шарах', kartSharov),
  ...para('rastyazhka', 'nadpis-flazhki-retro', rastyazhkaRetro, 'Флажки со старыми игрушками', 'Флажки «С Новым годом» в старинном духе, 12 штук', kartRetro),
  ...para('rastyazhka', 'nadpis-lenta', (m) => naListy(lenta(m), 5, 1, true), 'Лента 143 см, 5 листов', 'Лента «С Новым годом» с Дедом Морозом и козликом из 5 листов А4', kartLenty),
  ['okno', 'nadpis-vytynanka', () => [listVytynanki()], () => `<rect width="100" height="100" fill="#5f8fc0"/><svg x="3" y="16.700" width="94" height="66.500" viewBox="0 0 297 210">${vytynanka().replaceAll('#c9d3dc', '#5f8fc0')}</svg>`, 'Вытынанка одним куском', 'Вытынанка-надпись «С Новым годом» на окно, шаблон А4'],
];

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kart) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}nadpis-s-novym-godom.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${scena()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));

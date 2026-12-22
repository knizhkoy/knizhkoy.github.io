// Новогодняя открытка своими руками: объёмные, ёлка-гармошка, шуба, шар, снеговик, окошко, складные вчетверо, солдату.
// node scripts/make-ng-otkrytki.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { oblozhka } from './lib/otkrytka.mjs';
import { nozhnicy, tenPod } from './lib/ukrasheniya.mjs';
import { C, para, sobrat } from './lib/nabor-figur.mjs';
import { garmoshkaE, kvadrat, OBYOMNYE, OKNA, shagiObyomnoj, shary, SHUBY, SKLADNYE, snegovikO, SOLDATU } from './lib/ng-otkrytki.mjs';

const DIR = 'site/shablony/novogodnyaya-otkrytka/';
const k = (v) => (m) => kvadrat(v.gotov(m), m);
const obl = (sdelat) => (m) => oblozhka(sdelat(m));

export const SPISOK = [
  ...para('obyomnye', 'otkrytka-obyomnaya-ded-moroz', OBYOMNYE.ded.listy, 'Объёмная, Дед Мороз', 'Объёмная открытка, новогодняя, с Дедом Морозом: шаблон', k(OBYOMNYE.ded)),
  ...para('obyomnye', 'otkrytka-obyomnaya-koza', OBYOMNYE.koza.listy, 'Объёмная, козочки 2027', 'Объёмная открытка, новогодняя, с козочками 2027: шаблон', k(OBYOMNYE.koza)),
  ...para('obyomnye', 'otkrytka-obyomnaya-terem', OBYOMNYE.terem.listy, 'Объёмная, терем', 'Объёмная открытка, новогодняя, с теремом и зверятами: шаблон', k(OBYOMNYE.terem)),
  ...para('obyomnye', 'otkrytka-yolka-garmoshkoy', garmoshkaE.listy, 'Ёлка гармошкой', 'Открытка с объёмной ёлкой из бумажной гармошки: шаблон', k(garmoshkaE)),
  ...para('sekret', 'otkrytka-shuba-deda-moroza', SHUBY.ded.listy, 'Шуба Деда Мороза', 'Открытка «Шуба Деда Мороза», полы распахиваются: шаблон', k(SHUBY.ded)),
  ...para('sekret', 'otkrytka-shubka-snegurochki', SHUBY.sneg.listy, 'Шубка Снегурочки', 'Открытка «Шубка Снегурочки», полы распахиваются: шаблон', k(SHUBY.sneg)),
  ...para('sekret', 'otkrytka-okoshko-ded-moroz', OKNA.ded.listy, 'Окошко, Дед Мороз', 'Открытка-окошко со ставнями, внутри Дед Мороз: шаблон', k(OKNA.ded)),
  ...para('sekret', 'otkrytka-okoshko-kozlik', OKNA.koza.listy, 'Окошко, козлик 2027', 'Открытка-окошко со ставнями, внутри козлик с подарком: шаблон', k(OKNA.koza)),
  ...para('prostye', 'otkrytka-yolochnyy-shar', shary.listy, 'Ёлочный шар, 2 на листе', 'Открытка в форме ёлочного шара: вырезать и сложить', k(shary)),
  ...para('prostye', 'otkrytka-snegovichok', snegovikO.listy, 'Снеговик, 2 на листе', 'Открытка в форме снеговика: вырезать и сложить', k(snegovikO)),
  ...[['ded', 'ded-moroz', 'Дед Мороз', 'с Дедом Морозом'], ['snegurochka', 'snegurochka', 'Снегурочка', 'со Снегурочкой'], ['sani', 'sani', 'Сани с подарками', 'с санями Деда Мороза'], ['kozlik', 'kozlik', 'Козлик с подарком', 'с козликом, символом 2027 года'], ['koza', 'ognennaya-koza', 'Огненная коза', 'с огненной козой, символом 2027 года'], ['ovechka', 'ovechka', 'Овечка', 'с овечкой'], ['snegir', 'snegir', 'Снегирь с письмом', 'со снегирём'], ['terem', 's-rozhdestvom', '«С Рождеством!»', 'к Рождеству, с теремом']].flatMap(([id, f, name, alt]) => para('skladnye', `otkrytka-ng-${f}`, SKLADNYE[id], name, `Новогодняя открытка ${alt}: сложить лист вчетверо`, obl(SKLADNYE[id]))),
  ...para('soldatu', 'otkrytka-soldatu-snegir', SOLDATU.snegir, 'Солдату, со снегирём', 'Новогодняя открытка солдату со снегирём: сложить лист вчетверо', obl(SOLDATU.snegir)),
  ...para('soldatu', 'otkrytka-soldatu-sani', SOLDATU.sani, 'Солдату, с санями', 'Новогодняя открытка солдату с Дедом Морозом в санях: сложить лист вчетверо', obl(SOLDATU.sani)),
];
const mesto = (g, x, y, h, a = 0) => { const [s, [bx, by, bw, bh]] = g; const q = h / bh; return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${q.toFixed(4)}) translate(${-(bx + bw / 2)} ${-(by + bh)})" style="filter:drop-shadow(1px 4px 5px #0004)">${s}</g>`; };
const SCENA = () => `<defs><linearGradient id="so" x2="0" y2="1"><stop stop-color="#cfe6f8"/><stop offset="1" stop-color="#eef7fd"/></linearGradient><linearGradient id="sp" x2="0" y2="1"><stop stop-color="#e6bd8a"/><stop offset="1" stop-color="#d3a066"/></linearGradient></defs><rect width="540" height="360" fill="url(#so)"/><rect y="236" width="540" height="124" fill="url(#sp)"/><path d="M0 237H540" stroke="#b9854c" stroke-width="2"/>` +
  mesto(garmoshkaE.gotov(C), 96, 250, 222, -3) + mesto(OKNA.koza.gotov(C), 442, 252, 226, 3) + tenPod(266, 246, 120, 8) + mesto(OBYOMNYE.ded.gotov(C), 266, 252, 218) + tenPod(150, 348, 40, 5) + mesto(SHUBY.ded.gotov(C), 150, 350, 142) + mesto(shary.gotov(C), 262, 352, 104, 4) + tenPod(372, 350, 34, 5) + mesto(snegovikO.gotov(C), 372, 352, 118);
const SHAGI = () => shagiObyomnoj(nozhnicy);

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: SCENA, shagi: SHAGI });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kart) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
if (!only || only === 'shagi') SHAGI().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}novogodnyaya-otkrytka.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([q, l]) => [q, l.length]))));

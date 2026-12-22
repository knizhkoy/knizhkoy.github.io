// Поделка «Символ 2027 года»: коза и овечка — аппликации, стоячие, качалки, из втулки, на прищепках, на ёлку, из фетра, плакаты.
// node scripts/make-podelka-koza.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { listikom } from './lib/kontury.mjs';
import { vPole } from './lib/podelki.mjs';
import { applikacii, igrushki, kachaetsya, kachalka, kudryavaya, naPrishchepkah, plakaty, prishchepki, shagiStoit, stoit2d, stoyachaya, vetka, visit, vtulka2d, vtulki, vykroyka } from './lib/koza-podelki.mjs';
import { tenPod } from './lib/ukrasheniya.mjs';

const DIR = 'site/shablony/podelka-koza/';
const [C, B] = ['cvet', 'chb'];
const kart = (v, m) => { const [svg, pole] = v.gotov(m); return pole[2] === 100 && pole[3] === 100 && pole[0] === 0 ? svg : vPole(svg, pole, 3); };
/** Цветной лист и раскраска. */
const para = (razdel, id, v, name, alt, kartinka) => [C, B].map((m) => [razdel, `${id}${m === C ? '' : '-raskraska'}`, () => v.listy(m), () => (kartinka ? kartinka(m) : kart(v, m)), `${name}${m === C ? '' : ', раскраска'}`, `${alt}${m === C ? '' : ', раскраска'}`]);

export const SPISOK = [
  ...para('stoyat', 'koza-stoit', stoyachaya.koza, 'Коза стоит', 'Объёмная коза из бумаги, стоит на столе: шаблон'),
  ...para('stoyat', 'ovechka-stoit', stoyachaya.ovechka, 'Овечка стоит', 'Объёмная овечка из бумаги, стоит на столе: шаблон'),
  ...para('stoyat', 'koza-kachalka', kachalka.koza, 'Коза-качалка', 'Коза-качалка из бумажного круга: шаблон'),
  ...para('stoyat', 'ovechka-kachalka', kachalka.ovechka, 'Овечка-качалка', 'Овечка-качалка из бумажного круга: шаблон'),
  ...para('applikacii', 'koza-applikaciya', applikacii.kozochka, 'Козочка у ёлки, 2 листа', 'Аппликация «Козочка у ёлки» по номерам: основа и детали'),
  ...para('applikacii', 'koza-applikaciya-ognennaya', applikacii.ognennaya, 'Огненная коза, 2 листа', 'Аппликация «Огненная коза» по номерам: основа и детали'),
  ...para('applikacii', 'ovechka-applikaciya', applikacii.ovechka, 'Овечка, 2 листа', 'Аппликация «Овечка» по номерам: основа и детали'),
  ...para('applikacii', 'ovechka-kudryavaya', kudryavaya, 'Кудрявая овечка', 'Кудрявая овечка из ваты и салфеток: лист для аппликации'),
  ...para('iz-vsego', 'koza-iz-vtulki', vtulki, 'Из втулки', 'Коза и овечка из втулки от туалетной бумаги: шаблон'),
  ...para('iz-vsego', 'koza-na-prishchepkah', prishchepki, 'На прищепках', 'Коза и овечка на прищепках: шаблон'),
  ...para('na-yolku', 'koza-na-yolku', igrushki[1], 'На ёлку, 1', 'Коза, игрушка на ёлку: козочка, огненная коза и козлик с подарком'),
  ...para('na-yolku', 'ovechka-na-yolku', igrushki[2], 'На ёлку, 2', 'Овечка, игрушка на ёлку: овечка, коза с рогами и барашек'),
  ['fetr', 'koza-vykroyka', () => vykroyka.koza.listy(), () => kart(vykroyka.koza), 'Коза, выкройка', 'Коза из фетра или фоамирана: выкройка'],
  ['fetr', 'ovechka-vykroyka', () => vykroyka.ovechka.listy(), () => kart(vykroyka.ovechka), 'Овечка, выкройка', 'Овечка из фетра или фоамирана: выкройка'],
  ...para('plakat', 'koza-plakat-s-podarkom', plakaty.kozlik, 'Козлик с подарком 2027', 'Плакат «С Новым 2027 годом» с козликом и подарком', (m) => listikom(plakaty.kozlik.listy(m)[0])),
  ...para('plakat', 'koza-plakat', plakaty.ognennaya, 'Огненная коза 2027', 'Плакат «С Новым 2027 годом» с огненной козой', (m) => listikom(plakaty.ognennaya.listy(m)[0])),
  ...para('plakat', 'ovechka-plakat', plakaty.vmeste, 'Козочка и овечка 2027', 'Плакат «С Новым 2027 годом» с козочкой и овечкой', (m) => listikom(plakaty.vmeste.listy(m)[0])),
];

const C0 = 'cvet';
const SCENA = () => {
  const mesto = (x, y, k, inner) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
  return `<defs><linearGradient id="stena" x2="0" y2="1"><stop stop-color="#cfe6f8"/><stop offset="1" stop-color="#eef7fd"/></linearGradient><linearGradient id="stol" x2="0" y2="1"><stop stop-color="#e6bd8a"/><stop offset="1" stop-color="#d3a066"/></linearGradient></defs><rect width="540" height="360" fill="url(#stena)"/><rect y="196" width="540" height="164" fill="url(#stol)"/><path d="M0 197H540" stroke="#b9854c" stroke-width="2"/>` +
    mesto(0, 0, 2.7, visit('ognennaya', 76, 5, 19, 34, C0) + visit('kozlik', 116, 5, 16, 42, C0) + visit('kolokolchik', 157, 5, 19, 32, C0) + vetka(-6, 206, 7, C0, 0.6)) +
    mesto(2, 96, 1.86, tenPod(62, 85, 38, 5) + stoit2d('koza', C0)) + mesto(352, 122, 1.72, tenPod(54, 91, 30, 4) + kachaetsya('ovechka', C0)) +
    mesto(196, 158, 1.5, tenPod(28, 88, 24, 4) + tenPod(76, 91, 24, 4) + vtulka2d('koza', 28, 34, 0.74, C0) + vtulka2d('ovechka', 76, 37, 0.74, C0)) + mesto(94, 236, 1.18, tenPod(50, 100, 34, 4) + naPrishchepkah('ovechka', 0, 0, 1, C0));
};

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: SCENA, shagi: shagiStoit });
  process.exit(0);
}

mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const jobs = [];
const cards = {};
for (const [razdel, id, listy, kartinka, label, alt] of SPISOK) {
  (cards[razdel] ??= []).push(card(id, label, alt));
  if (only && !id.includes(only)) continue;
  jobs.push(async (pg) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartinka()); });
}
if (!only || only === 'shagi') shagiStoit().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}podelka-koza.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length])));

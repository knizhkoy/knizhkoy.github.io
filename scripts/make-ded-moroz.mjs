// Дед Мороз и Снегурочка из бумаги: поделки, аппликации, шаблоны для вырезания, трафареты, игрушки на ёлку, плакат.
// node scripts/make-ded-moroz.mjs [часть имени | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { razmery, setka, trafaret } from './lib/kontury.mjs';
import { vPole } from './lib/podelki.mjs';
import { tenPod } from './lib/ukrasheniya.mjs';
import { B, bolshoj, C, cvetnye, girlyanda, K, kontury, list, naYolku, para, podVetkoj, sobrat, vetka, visit } from './lib/nabor-figur.mjs';
import { applikacii, konus, naStole, plakat, podvizhnyj, R, shagiKonus, stoitKonus, stoyat, vatnaya, vtulki } from './lib/ded-podelki.mjs';

const DIR = 'site/shablony/ded-moroz-iz-bumagi/';
const GEROI = [
  ['ded-moroz', 'ded', 'Дед Мороз', 'Деда Мороза'],
  ['ded-moroz-golova', 'golova-deda', 'Голова Деда Мороза', 'головы Деда Мороза'],
  ['ded-moroz-v-sanyah', 'sani', 'Дед Мороз в санях', 'Деда Мороза в санях'],
  ['snegurochka', 'snegurochka', 'Снегурочка', 'Снегурочки'],
  ['snegurochka-golova', 'golova-snegurochki', 'Голова Снегурочки', 'головы Снегурочки'],
  ['ded-moroz-zaychik', 'zayac', 'Зайчик-почтальон', 'зайчика-почтальона'],
  ['ded-moroz-snegir', 'snegir', 'Снегирь с письмом', 'снегиря с письмом'],
].map(([id, ris, name, kogo]) => ({ id, name, kogo, fig: R[ris] }));
const g = (id) => GEROI.find((x) => x.id === id).fig;
const gotov = (v) => (m) => { const q = v.gotov(m); return Array.isArray(q) ? vPole(q[0], q[1], 3) : q; };

export const SPISOK = [
  ...para('podelki', 'ded-moroz-iz-konusa', konus.ded.listy, 'Дед Мороз из конуса', 'Дед Мороз из бумаги, объёмный, из конуса: шаблон', konus.ded.gotov),
  ...para('podelki', 'snegurochka-iz-konusa', konus.sneg.listy, 'Снегурочка из конуса', 'Снегурочка из бумаги, объёмная, из конуса: шаблон', konus.sneg.gotov),
  ...para('podelki', 'ded-moroz-iz-vtulki', vtulki.listy, 'Из втулки', 'Дед Мороз и Снегурочка из втулки от туалетной бумаги: шаблон', vtulki.gotov),
  ...para('podelki', 'ded-moroz-podvizhnyy', podvizhnyj.listy, 'Двигает руками и ногами', 'Подвижный Дед Мороз из картона: руки и ноги двигаются, шаблон', podvizhnyj.gotov),
  ...para('podelki', 'ded-moroz-na-stol', stoyat.listy, 'Фигурки на стол, 2 листа', 'Дед Мороз, Снегурочка, сани и терем: фигурки на стол', stoyat.gotov),
  ...para('applikacii', 'ded-moroz-applikaciya', applikacii.ded.listy, 'Дед Мороз, 2 листа', 'Аппликация «Дед Мороз» по номерам: основа и детали', gotov(applikacii.ded)),
  ...para('applikacii', 'snegurochka-applikaciya', applikacii.sneg.listy, 'Снегурочка, 2 листа', 'Аппликация «Снегурочка» по номерам: основа и детали', gotov(applikacii.sneg)),
  ...para('applikacii', 'ded-moroz-boroda-iz-vaty', vatnaya.listy, 'Борода из ваты', 'Аппликация «Борода Деда Мороза» из ваты и салфеток: лист', gotov(vatnaya)),
  ...kontury(GEROI.filter((q) => q.id !== 'ded-moroz-snegir')),
  ...cvetnye(GEROI),
  ...para('cvetnye', 'ded-moroz-vse-na-liste', (m) => setka([...['ded-moroz', 'snegurochka', 'ded-moroz-zaychik', 'ded-moroz-golova', 'snegurochka-golova', 'ded-moroz-snegir'].map(g)], 2, 3, m), 'Все на одном листе', 'Дед Мороз, Снегурочка, зайчик и снегирь на одном листе'),
  ['razmery', 'ded-moroz-razmery', ...list(razmery, g('ded-moroz'), [[120, 90], [70, 60, 50], [50, 40, 30, 30]], K), 'Дед Мороз, от 3 до 12 см', 'Шаблон Деда Мороза в разных размерах: от 3 до 12 сантиметров'],
  ['razmery', 'ded-moroz-6-na-liste', ...list(setka, [g('ded-moroz')], 2, 3, C), 'Шесть Дедов Морозов', 'Шесть одинаковых Дедов Морозов на листе: цветные'],
  ['razmery', 'ded-moroz-golovy-6-na-liste', ...list(setka, [g('ded-moroz-golova')], 3, 2, K), 'Шесть голов', 'Шесть голов Деда Мороза на листе: шаблон'],
  ['razmery', 'snegurochka-6-na-liste', ...list(setka, [g('snegurochka')], 3, 2, C), 'Шесть Снегурочек', 'Шесть одинаковых Снегурочек на листе: цветные'],
  ['trafarety', 'ded-moroz-trafaret', ...list(trafaret, [g('ded-moroz')], [[16, 12, 178, 256]]), 'Дед Мороз', 'Трафарет Деда Мороза на окно'],
  ['trafarety', 'snegurochka-trafaret', ...list(trafaret, [g('snegurochka'), g('ded-moroz-zaychik')], [[8, 12, 112, 256], [122, 60, 80, 160]]), 'Снегурочка и зайчик', 'Трафарет Снегурочки на окно, с зайчиком'],
  ['trafarety', 'ded-moroz-trafaret-sani', ...list(trafaret, [g('ded-moroz-v-sanyah'), g('ded-moroz-golova')], [[10, 24, 190, 100], [62, 136, 86, 134]]), 'Сани и голова', 'Трафарет саней Деда Мороза на окно'],
  bolshoj('ded-moroz-bolshoy', g('ded-moroz'), C, 'Дед Мороз', 'Большой Дед Мороз'),
  bolshoj('ded-moroz-bolshoy', g('ded-moroz'), B, 'Дед Мороз', 'Большой Дед Мороз'),
  bolshoj('snegurochka-bolshaya', g('snegurochka'), C, 'Снегурочка', 'Большая Снегурочка'),
  bolshoj('snegurochka-bolshaya', g('snegurochka'), B, 'Снегурочка', 'Большая Снегурочка'),
  bolshoj('ded-moroz-bolshie-sani', g('ded-moroz-v-sanyah'), C, 'Сани с подарками', 'Большие сани Деда Мороза', true),
  ...para('yolka', 'ded-moroz-na-yolku', (m) => naYolku([R.ded, R.snegurochka, R.zayac], m), 'На ёлку, 1', 'Дед Мороз, игрушка на ёлку: дедушка, Снегурочка и зайчик', (m) => podVetkoj([R.ded, R.snegurochka, R.zayac], [[26, 24, 50], [74, 24, 52], [50, 44, 48]], m)),
  ...para('yolka', 'snegurochka-na-yolku', (m) => naYolku([R['golova-deda'], R['golova-snegurochki'], R.snegir], m), 'На ёлку, 2', 'Снегурочка, игрушка на ёлку: две головы и снегирь', (m) => podVetkoj([R['golova-deda'], R['golova-snegurochki'], R.snegir], [[27, 24, 46], [73, 24, 46], [50, 64, 32]], m)),
  ...para('yolka', 'ded-moroz-girlyanda', (m) => girlyanda([R.ded, R.snegurochka, R.zayac, R.snegir, R['golova-deda'], R['golova-snegurochki']], m), 'Гирлянда', 'Гирлянда «Дед Мороз и Снегурочка»'),
  ...para('plakat', 'ded-moroz-plakat', plakat, 'Плакат 2027', 'Плакат «С Новым 2027 годом» с Дедом Морозом и Снегурочкой'),
];

const SCENA = () => {
  const m = C;
  const mesto = (x, y, k, inner) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
  return `<defs><linearGradient id="stn" x2="0" y2="1"><stop stop-color="#cfe6f8"/><stop offset="1" stop-color="#eef7fd"/></linearGradient><linearGradient id="stl" x2="0" y2="1"><stop stop-color="#e6bd8a"/><stop offset="1" stop-color="#d3a066"/></linearGradient></defs><rect width="540" height="360" fill="url(#stn)"/><rect y="206" width="540" height="154" fill="url(#stl)"/><path d="M0 207H540" stroke="#b9854c" stroke-width="2"/>` +
    mesto(0, 0, 2.7, visit(R.snegir, 58, 5, 20, 26, m) + visit(R['golova-snegurochki'], 96, 5, 13, 30, m) + visit(R['golova-deda'], 178, 5, 13, 32, m) + vetka(-6, 206, 7, m, 0.6)) + tenPod(344, 262, 90, 7) + naStole(R.terem, ' ', 344, 262, 118, m, 110) + tenPod(96, 330, 80, 9) + stoitKonus('ded', 94, 330, 2.75, m) + tenPod(232, 338, 66, 8) + stoitKonus('sneg', 232, 338, 2.35, m) + mesto(376, 154, 1.98, podvizhnyj.gotov(m).replace(/^<rect[^>]*>/, '')) + tenPod(346, 340, 34, 5) + naStole(R.zayac, 'ЗАЙЧИК', 344, 342, 92, m);
};

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: SCENA, shagi: shagiKonus });
  process.exit(0);
}

mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kart) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
if (!only || only === 'shagi') shagiKonus().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}ded-moroz-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));

// Страница «Блокадная ласточка»: шаблоны для вырезания, жетон, ленточка, поделки, листовки, письмо и открытка к 27 января.
// node scripts/make-lastochka.mjs [часть имени | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { izChetyryoh, kartinka, setka, trafaret, vpisat } from './lib/kontury.mjs';
import { na4 } from './lib/ukrasheniya.mjs';
import { at } from './lib/podelki.mjs';
import { B, C, K, list, para, sobrat } from './lib/nabor-figur.mjs';
import { LASTOCHKA, PROSTAYA_L, S_NADPISYU, SVERHU } from './lib/lastochka.mjs';
import { appl, folga, kartAppl, kartLentochka, kartObyomnaya, kartOtkrytka, kartStaya, kartVesna, kartZheton, lentochkaLastochka, listovki, listVesna, obyomnaya, odna, otkrytka, pismo, plakatDaty, plakatLastochka, polosy, razmeryShir, setkaL, sLentochkoj, staya, vdvoe, vesna, zheton, zhetony } from './lib/lastochka-listy.mjs';

const DIR = 'site/shablony/blokadnaya-lastochka/';
const A = 'Блокадная ласточка';
const fon = (m) => (m === C ? '#e3e9f2' : '#fff');
const kart = (fig) => (m) => kartinka(fig, m, fon(m));

export const SPISOK = [
  ['kontury', 'lastochka-kontur', () => [odna(LASTOCHKA, K)], () => kartinka(LASTOCHKA, K), 'Одна на весь лист', `${A}: шаблон для вырезания, одна на листе А4`],
  ['kontury', 'lastochka-4-na-liste-kontur', ...list(setkaL, [LASTOCHKA], 2, 2, K), 'Четыре на листе', `${A}: шаблон, четыре на листе`],
  ['kontury', 'lastochka-8-na-liste-kontur', ...list(setka, [LASTOCHKA], 2, 4, K), 'Восемь на листе', `${A}: шаблон, восемь на листе`],
  ['kontury', 'lastochka-18-na-liste-kontur', ...list(setka, [LASTOCHKA], 3, 6, K, 0.5), 'Восемнадцать, для значков', `${A}: шаблон для значков, восемнадцать на листе`],
  ['kontury', 'lastochka-razmery-kontur', ...list(razmeryShir, LASTOCHKA, [[140], [90, 70], [60, 50, 40], [30, 30, 30, 20]], K), 'От 2 до 14 сантиметров', `${A}: шаблоны разных размеров, от 2 до 14 сантиметров`],
  ['kontury', 'lastochka-sverhu-kontur', () => [vdvoe(K)], () => kartinka(SVERHU, K), 'Сложить пополам', 'Ласточка с письмом, вид сверху: шаблон, который складывают пополам'],
  ['kontury', 'lastochka-prostaya-kontur', ...list(setka, [PROSTAYA_L], 1, 2, K, 0.9), 'Простая, для малышей', 'Простая ласточка с письмом: шаблон для малышей, две на листе'],
  ['kontury', 'lastochka-prostaya-8-na-liste-kontur', ...list(setka, [PROSTAYA_L], 2, 4, K), 'Простая, восемь на листе', 'Простая ласточка с письмом: шаблон, восемь на листе'],

  ...para('cvetnye', 'lastochka', (m) => odna(LASTOCHKA, m), 'Одна на весь лист', `${A} с письмом, одна на листе`, kart(LASTOCHKA)),
  ...para('cvetnye', 'lastochka-4-na-liste', (m) => setkaL([S_NADPISYU], 2, 2, m), 'Четыре, «Жду письма»', `${A} «Жду письма», четыре на листе`),
  ...para('cvetnye', 'lastochka-8-na-liste', (m) => setka([LASTOCHKA], 2, 4, m), 'Восемь на листе', `${A}, восемь на листе`),
  ...para('cvetnye', 'lastochka-18-na-liste', (m) => setka([LASTOCHKA], 3, 6, m, 0.45), 'Восемнадцать, для значков', `${A} для значков, восемнадцать на листе`),
  ...para('cvetnye', 'lastochka-sverhu', vdvoe, 'Вид сверху', 'Ласточка с письмом, вид сверху', kart(SVERHU)),
  ...para('cvetnye', 'lastochka-prostaya', (m) => setka([PROSTAYA_L], 1, 2, m, 0.9), 'Простая, две на листе', 'Простая ласточка с письмом для малышей', kart(PROSTAYA_L)),

  ...para('znachok', 'zheton', zhetony, 'Круглый жетон, 12 штук', `Жетон «${A}», двенадцать на листе`, kartZheton),
  ...para('znachok', 'lastochka-s-lentochkoy', lentochkaLastochka, 'С ленточкой, 6 штук', `${A} с ленточкой, шесть на листе`, kartLentochka),
  ['znachok', 'lentochki', ...list(polosy), 'Ленточки, 7 полосок', 'Ленточки оливковые с зелёной полосой, семь на листе'],
  ['znachok', 'zheton-iz-folgi', ...list(folga), 'Жетон из фольги', `${A} из фольги: рисунок для выдавливания`],

  ...para('podelki', 'lastochka-obyomnaya', obyomnaya, 'Объёмная на нитке', 'Объёмная ласточка из бумаги: шаблон, крылья вставляются в прорезь', kartObyomnaya),
  ...para('podelki', 'lastochka-staya', staya, 'Стая, лицо и оборот', 'Ласточки на нитке: лицо и оборот, склеить', kartStaya),
  ...para('podelki', 'lastochka-applikaciya', appl, 'Аппликация по номерам', 'Аппликация «Ласточка с письмом» над городом: детали по номерам', kartAppl),
  ['podelki', 'lastochka-trafaret', ...list(trafaret, [LASTOCHKA], [[12, 12, 186, 124], [12, 150, 90, 60], [108, 150, 90, 60], [12, 218, 90, 60], [108, 218, 90, 60]], 'Вырежьте серое, приложите лист к стеклу и закрасьте белой гуашью с каплей жидкого мыла.'), 'Трафарет на окно', 'Ласточка с письмом: трафарет на окно'],
  ...[C, B].map((m) => [m === C ? 'podelki' : 'raskraska', `lastochka-bolshaya${m === C ? '' : '-raskraska'}`, () => izChetyryoh(LASTOCHKA, m, 1.4, true), () => na4(LASTOCHKA, m, true), `Большая, 4 листа${m === C ? '' : ', раскраска'}`, `Большая ласточка с письмом из четырёх листов А4${m === C ? '' : ', раскраска'}`]),

  ...para('akciya', 'listovka-lastochka', listovki, 'Листовки, 4 штуки', `Листовка «${A}», четыре на листе`),
  ...para('akciya', 'plakat-lastochka', plakatLastochka, 'Плакат о ласточке', `Плакат «${A}»`),
  ...para('akciya', 'plakat-blokada-daty', plakatDaty, 'Плакат с датами', 'Плакат «Блокада Ленинграда: главные даты»'),
  ...para('akciya', 'otkrytka-27-yanvarya', otkrytka, 'Открытка к 27 января', 'Открытка ко Дню снятия блокады Ленинграда, 27 января', kartOtkrytka),
  ...para('akciya', 'pismo-v-leningrad', pismo, 'Письмо в Ленинград', 'Бланк «Письмо в блокадный Ленинград»'),
  ...para('akciya', 'lastochka-nad-nevoy', listVesna, 'Картинка А4', 'Ласточка с письмом летит над Невой, весна в Ленинграде', kartVesna),
];

/** Стол с тем, что получится: ласточки, жетон, ленточка, письмо. */
const ten = (s) => `<g style="filter:drop-shadow(1.500px 3px 3px #0004)">${s}</g>`;
const SCENA = () => `<rect width="540" height="360" fill="#dfe6ef"/><path d="M0 250H540V360H0Z" fill="#cbd5e2"/>
  ${at(398, 98, ten(`<rect x="-116" y="-82" width="232" height="164" fill="#fff"/><svg x="-112" y="-78" width="224" height="158.400" viewBox="0 0 297 210">${vesna(C)}</svg>`), 3, 0.94)}
  ${at(142, 118, ten(vpisat(LASTOCHKA, -120, -80, 240, 160, C, 1.500)), -3)}
  ${at(82, 278, ten(sLentochkoj(0, 0, 1.25, C, 1)), -5)}
  ${at(210, 282, ten(zheton(0, 0, 44, C, 'zhest')))}${at(306, 268, ten(zheton(0, 0, 40, C, 'sinij')))}
  ${at(436, 266, ten(vpisat(SVERHU, -78, -64, 156, 126, C, 1.300)), 8)}`;

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: SCENA });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kartochka) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartochka()); });
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}blokadnaya-lastochka.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));

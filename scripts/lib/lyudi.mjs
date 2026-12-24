// Люди для сборщика «Собери свою семью»: тела, одежда, причёски, мелочи, питомцы и фоны. Поле человека 100 × 100, ноги на линии 96.5.
// Вместо цвета стоит буква: V — волосы, O — одежда, T — она же темнее, N — низ, K — кожа, R — румянец. Цвет подставляет site/js/engine/semya.js.
import { derevo, elkaSneg, oblaka, sneg, solnce, trava, ves } from './les.mjs';
import { ch, cvet, cvetik, glaz, krug, kudri, lin, M, na, oval, para, perenos, pr, serdce, sloi, ulybka, volna, zvezda } from './poetapno.mjs';
import { ris } from './vse-risunki.mjs';

const [BEL, KRAS, ZHEL, KOR, ZEL, NEBO, GOL, DEREVO, ROZ] = ['#fff', '#e0354a', '#ffcf3d', '#8a5a3c', '#8cc573', '#dff0fb', '#bfe3f7', '#e3b98a', '#ff8fab'];
/** Голова у каждого тела: середина и радиус. Причёски нарисованы для первой, остальным их увеличивает движок. */
export const GOLOVY = { m: [50, 19, 14], zh: [50, 19, 13.5], d: [50, 24, 17] };
const [X, Y, R] = GOLOVY.m;
/** Нарисованное для другой головы — на голову 50, 19, 14. */
const na14 = (d, [x, y, r]) => { const k = R / r; return perenos(d, X - x * k, Y - y * k, k); };
const izMamy = (d) => na14(d, GOLOVY.zh);
const izDetey = (d) => na14(d, GOLOVY.d);
const bezZ = (d) => d.replaceAll('Z', '');
const bant = (x, y, s) => `M${x} ${y}L${x - s} ${y - s * 0.7}V${y + s * 0.7}ZM${x} ${y}L${x + s} ${y - s * 0.7}V${y + s * 0.7}Z${krug(x, y, s * 0.32)}`;

/* ---------- Причёски ---------- */
const PROBOR = na(izMamy('M36.600 22C32 0 68 0 63.400 22C61 15 57 12 52.500 9C48.500 15.500 42.500 19 36.600 22Z'), 'V');
const CHYOLKA = [na('M36.200 19.800C32.500 0.500 67.500 0.500 63.800 19.800C61 15.600 57 14.600 50 14.600C43 14.600 39 15.600 36.200 19.800Z', 'V'), lin('M45 14.700L44.200 10.800M55 14.700L55.800 10.800')];
const PRYAMOY = na(izDetey('M33.200 27C28 1 72 1 66.800 27C64 18 57 14.500 50 10C43 14.500 36 18 33.200 27Z'), 'V');
const SHAPOCHKA = na('M35 24C31 0.500 69 0.500 65 24Z', 'V'); // волосы за головой, убранные назад
export const VOLOSY = {
  nabok: { n: 'набок', speredi: [na('M36.200 17C33 0 67 0 63.800 17C61 14.500 59 12.500 58 10C52 14 43 14.500 40 12.500C38.500 14 37 15.500 36.200 17Z', 'V')] },
  yozhik: { n: 'ёжик', speredi: [na('M36.100 17.500C34 1.500 66 1.500 63.900 17.500C61.500 12.500 57 10.300 50 10.300C43 10.300 38.500 12.500 36.100 17.500Z', 'V')] },
  vihry: { n: 'вихры', speredi: [na(izDetey('M33.300 22C28 1 72 1 66.700 22C63.500 20 61 17 60 13.500C57.500 17.500 53 18.500 49.500 15C46.500 19 39 21 33.300 22Z'), 'V'), lin(izDetey('M46 5.500C46.500 2 50 1.500 51 4.500'))] },
  kudryashki: { n: 'кудри короткие', speredi: [na('M36 18.500C32 16.500 32.500 10.500 36.800 10C36 4.500 42 1.500 45.300 4.500C47.800 0.500 53.800 0.500 56 4.500C60 1.800 65 5.500 63.300 10C67.600 11 67.700 17 64 18.500C61.800 18 60.300 16.300 60 14.500C57.500 16.500 54.500 16 53 14C50.500 16 47.500 16 46 14C44 16 41.500 16 40 14.500C39.700 16.300 38.200 18 36 18.500Z', 'V')] },
  lysina: { n: 'лысина', speredi: [na(para('M38.300 11.200C34.500 14 34 19.500 36 25C38.600 21.500 39.800 16 39.300 11.800Z'), 'V')] },
  korotkie: { n: 'короткие', szadi: [SHAPOCHKA], speredi: [na('M36.200 24C29.500 -0.500 70.500 -0.500 63.800 24C63.200 18.500 60.800 15 57 12.800C52 16.800 43.500 17.800 39.600 16.200C38 18.300 36.800 21 36.200 24Z', 'V')] },
  // у ребёнка руки в стороны: волосы ниже плеч торчали бы из-под рук, поэтому сзади покороче
  dlinnye: { n: 'длинные', szadiD: [na('M50 1.500C30.500 1.500 30.500 20 31 28C31.300 33 30.500 36 29.500 38.500C35 41.500 41 41 44 38H56C59 41 65 41.500 70.500 38.500C69.500 36 68.700 33 69 28C69.500 20 69.500 1.500 50 1.500Z', 'V')], szadi: [na(izMamy('M50 2.500C31 2.500 31 22 32 31C32.500 38 30.500 43 29 47.500C35 51 42 50 45 47H55C58 50 65 51 71 47.500C69.500 43 67.500 38 68 31C69 22 69 2.500 50 2.500Z'), 'V')], speredi: [PROBOR] },
  kare: { n: 'каре с чёлкой', szadi: [na('M50 1.800C31 1.800 30.500 17 31 27C31.300 32.500 30 35 31.500 37.500C36 39.500 41.500 38.500 44 35.500H56C58.500 38.500 64 39.500 68.500 37.500C70 35 68.700 32.500 69 27C69.500 17 69 1.800 50 1.800Z', 'V')], speredi: CHYOLKA },
  kudri: { n: 'кудри пышные', szadi: [na(kudri(50, 20, 20, 13), 'V')], speredi: [na('M35.700 21.500C30.500 9 37 2.800 50 2.800C63 2.800 69.500 9 64.300 21.500C60.500 21 58.200 18.800 57.700 15.800C55.200 17.800 51.900 17.200 50 15C48.100 17.200 44.800 17.800 42.300 15.800C41.800 18.800 39.500 21 35.700 21.500Z', 'V')] },
  puchok: { n: 'пучок', szadi: [na(krug(50, 0.500, 6.500), 'V'), SHAPOCHKA], speredi: [PROBOR] },
  hvost: { n: 'хвост', szadi: [na('M61 6C73 1 81 12 78 27C76.500 35 72.500 39 69 37.500C71 29 69.500 20 62.500 14Z', 'V'), SHAPOCHKA], speredi: [PROBOR], nad: [na(krug(64.200, 9.500, 2.800), 'T')] },
  hvostiki: { n: 'два хвостика', szadi: [na(izDetey(para('M35 15C26 9 17 17 19 28C20.500 36 24.500 39 27.500 37.500C32 34 34.500 27 35.500 21Z')), 'V')], speredi: [PRYAMOY], nad: [na(izDetey(bant(33, 14.500, 5.500) + bant(67, 14.500, 5.500)), 'T')] },
  kosy: { n: 'две косы', szadi: [SHAPOCHKA], speredi: [PRYAMOY], nad: [na(para(oval(35, 28.500, 3.700, 4.800) + oval(33.800, 36, 3.500, 4.700) + oval(33, 43, 3.100, 4.500)), 'V'), na(para(bant(32.800, 48.500, 4)), 'T')] },
  platok: { n: 'платок', szadiD: [na('M50 1.300C29.500 1.300 29.500 20 32 30C32.600 33 32 35.500 31 38C37 42 63 42 69 38C68 35.500 67.400 33 68 30C70.500 20 70.500 1.300 50 1.300Z', 'T')], szadi: [na('M50 1.300C29.500 1.300 29.500 20 32 31.500C33 36.500 32 40 30 43.500C37 49 63 49 70 43.500C68 40 67 36.500 68 31.500C70.500 20 70.500 1.300 50 1.300Z', 'T')], speredi: [na('M50 3.500C36 3.500 34.500 13 35 21C35.500 31.500 42.500 35 50 35C57.500 35 64.500 31.500 65 21C65.500 13 64 3.500 50 3.500ZM50 8C59.500 8 61.800 13.500 61.600 20.500C61.400 28.500 56.500 32.300 50 32.300C43.500 32.300 38.600 28.500 38.400 20.500C38.200 13.500 40.500 8 50 8Z', 'T')] },
};

/** Лицо на голове 50, 19, 14: румянец лежит под волосами и бородой, глаза и улыбка сверху. */
export const LICO = { rumyanec: [cvet(oval(40.800, 24, 2.300, 1.520) + oval(59.200, 24, 2.300, 1.520), 'R')], glaza: [glaz(44.500, 20, 1.800), glaz(55.500, 20, 1.800), ulybka(50, 25, 8, 2.200)] };

/** Что предлагаем кому: длинный список одинаковых голов на телефоне утомляет. */
export const VYBOR = {
  volosy: { m: ['nabok', 'yozhik', 'vihry', 'kudryashki', 'korotkie', 'lysina', 'dlinnye', 'puchok'], zh: ['dlinnye', 'kare', 'korotkie', 'kudri', 'kudryashki', 'puchok', 'hvost', 'kosy', 'platok'], d: ['nabok', 'vihry', 'yozhik', 'kudryashki', 'hvostiki', 'kosy', 'hvost', 'dlinnye', 'kare', 'kudri', 'korotkie', 'platok'] },
  dop: { m: ['ochki', 'usy', 'boroda', 'kepka', 'shapka'], zh: ['ochki', 'vesnushki', 'shapka'], d: ['ochki', 'vesnushki', 'kepka', 'shapka'] },
};

/* ---------- Мелочи: рисуются на той же голове 50, 19, 14 ---------- */
export const DOP = {
  ochki: { n: 'очки', d: [lin(bezZ(krug(44.200, 20.200, 4.700) + krug(55.800, 20.200, 4.700)) + 'M48.700 19.200Q50 18 51.300 19.200')] },
  boroda: { n: 'борода', pod: [na('M36.100 19.500C35.500 34 42 39 50 39C58 39 64.500 34 63.900 19.500C62 24 59 25.600 56.500 24.800C53 23.300 47 23.300 43.500 24.800C41 25.600 38 24 36.100 19.500Z', 'V')] },
  usy: { n: 'усы', d: [na(na14('M50 26.500C46 23.500 40 25.500 38 30C43 32 48 31 50 28.500C52 31 57 32 62 30C60 25.500 54 23.500 50 26.500Z', [50, 21, 14.500]), 'V'), na(oval(50, 23.300, 2.700, 2.100), 'K'), lin('M47 29.800Q50 31.500 53 29.800')] },
  vesnushki: { n: 'веснушки', d: [cvet(para(krug(40, 22.300, 0.600) + krug(42.300, 23.500, 0.600) + krug(39.400, 24.900, 0.600)), '#c9713f')] },
  kepka: { n: 'кепка', d: [na(na14('M35 14.500C34 1.500 66 1.500 65 14.500C58 11 42 11 35 14.500Z', [50, 21, 13.5]), 'T'), na(na14('M37.500 13.500Q50 8.500 62.500 13.500Q66.500 16 63.500 18.200Q50 13.800 36.500 18.200Q33.500 16 37.500 13.500Z', [50, 21, 13.5]), 'O')] },
  shapka: { n: 'шапка', d: [na(krug(50, -1.500, 4.200), BEL), na('M35.300 13.500C33.500 -3 66.500 -3 64.700 13.500Z', 'T'), na(pr(33.600, 10.500, 32.800, 6, 2.800), 'O')] },
};

/* ---------- Тела и одежда ---------- */
const BOTINKI = na(para('M35.500 89.500H47V96.500H31.500Q30.500 90.500 35.500 89.500Z'), KOR);
const BRYUKI = na('M33.500 61H66.500L64.500 91H53L50 71L47 91H35.500Z', 'N');
const KISTI = na(krug(22.200, 66.300, 4) + krug(77.800, 66.300, 4), 'K');
const RUKI = (c) => na(para('M37.500 35C30 40 24.500 51 20.500 61.500L26.500 64C30 57.500 33 52.500 35 49.500Z'), c);
const TORS = (c) => na('M43 32C36 33.500 33 38 33 45V63H67V45C67 38 64 33.500 57 32Z', c);
const SHEYA = na('M43 31V34L50 41L57 34V31Z', 'K');
const VOROT = na(M('43.200 32, 50 40, 45.200 44.500, 39.500 35') + M('56.800 32, 50 40, 54.800 44.500, 60.500 35'), BEL);
const RUKI_ZH = na(para('M40 33.500C33 38 26.500 49 21.500 59.500L27 62.500C31 55.500 35 50.500 38 47.500Z'), 'O');
const KISTI_ZH = na(krug(22.700, 64.300, 3.7) + krug(77.300, 64.300, 3.7), 'K');
const NOGI_ZH = na(para(pr(41.500, 76, 5.500, 15)), 'K');
const TUFLI = na(para('M38.500 90.500Q43.500 87 48.200 90V96.500H35Q35 92 38.500 90.500Z'), 'T');
const SHEYA_ZH = na('M44.500 30.500V33.500Q50 40.500 55.500 33.500V30.500Z', 'K');
const PLATE = na('M44 31.500C38 33 36.500 38 37.500 46L29 79Q50 84 71 79L62.500 46C63.500 38 62 33 56 31.500Q50 41 44 31.500Z', 'O');
const GOROSHEK = ch([[41, 59], [50, 60], [59, 59], [37, 67], [45.500, 68.500], [54.500, 68.500], [63, 67], [34, 75], [42, 76.500], [50, 77], [58, 76.500], [66, 75]].map(([x, y]) => krug(x, y, 1.400)).join(''), BEL);
const NOGI_D = na(para(pr(38.500, 78, 6.500, 13)), 'K');
const KROSSOVKI = [na(para('M36 89Q41.500 86 46.800 89V96.500H32.500Q32 91 36 89Z'), KRAS), lin(para('M35 93.500H45'), BEL)];
const PLECHI_D = 'M42 39.500C36 41 34 45.500 34 51V68H66V51C66 45.500 64 41 58 39.500Q50 45 42 39.500Z';
const UHO = (d) => na(d, 'K');
const golova = (telo) => na(krug(...GOLOVY[telo]), 'K');
export const TELA = {
  m: {
    golova: [UHO(krug(35.800, 20, 3.200) + krug(64.200, 20, 3.200)), golova('m')], brovi: [lin('M42 15.600Q44.500 14.200 47 15.400M53 15.400Q55.500 14.200 58 15.600')],
    kisti: [[22.200, 66.300], [77.800, 66.300]],
    odezhda: {
      rubashka: { n: 'рубашка', d: [BRYUKI, BOTINKI, RUKI('O'), KISTI, TORS('O'), SHEYA, VOROT, na(pr(33.200, 60, 33.600, 4.500), KOR), na(pr(46.800, 59.500, 6.400, 5.500, 1), ZHEL), ch(krug(50, 46.500, 1) + krug(50, 51, 1) + krug(50, 55.500, 1))] },
      sviter: { n: 'свитер', d: [BRYUKI, BOTINKI, RUKI('O'), KISTI, TORS('O'), na('M33 45.500L38.700 50L44.300 45.500L50 50L55.700 45.500L61.300 50L67 45.500V51.500L61.300 56L55.700 51.500L50 56L44.300 51.500L38.700 56L33 51.500Z', 'T'), na(pr(32.500, 60, 35, 4.500, 1.500), 'T'), na('M42.500 30H57.500V35Q50 38 42.500 35Z', 'T')] },
      zhilet: { n: 'жилет', d: [BRYUKI, BOTINKI, RUKI('#f7efdc'), KISTI, TORS('#f7efdc'), na('M44.500 32V34.500L50 41L55.500 34.500V32Z', 'K'), na('M42.500 34L50 47L57.500 34C62 35.500 64 37.500 64.500 40V64H35.500V40C36 37.500 38 35.500 42.500 34Z', 'O'), ch(krug(50, 52.500, 1.100) + krug(50, 58.500, 1.100))] },
      futbolka: { n: 'футболка', d: [BRYUKI, BOTINKI, RUKI('K'), KISTI, na(para('M38 34.500C32 38 28 44 25.500 50L33.500 54C34.500 52 35 50 35.500 48Z'), 'O'), TORS('O'), na('M43 31V32.500Q50 40 57 32.500V31Z', 'K')] },
    },
  },
  zh: {
    golova: [golova('zh')], brovi: [],
    kisti: [[22.700, 64.300], [77.300, 64.300]],
    odezhda: {
      plate: { n: 'платье', d: [NOGI_ZH, TUFLI, RUKI_ZH, KISTI_ZH, PLATE, SHEYA_ZH, na('M37.600 45.500Q50 49 62.400 45.500L63.600 50Q50 53.500 36.400 50Z', 'T'), GOROSHEK] },
      bluzka: { n: 'кофта и брюки', d: [na('M36.500 60H63.500L62.500 91H52.800L50 70L47.200 91H37.500Z', 'N'), TUFLI, RUKI_ZH, KISTI_ZH, na('M44 31.500C38 33 36.500 38 37.500 46L35.500 64Q50 68 64.500 64L62.500 46C63.500 38 62 33 56 31.500Q50 41 44 31.500Z', 'O'), SHEYA_ZH, na(serdce(50, 52, 9), 'T')] },
      yubka: { n: 'блузка и юбка', d: [NOGI_ZH, TUFLI, RUKI_ZH, KISTI_ZH, na('M38 52H62L67.500 78Q50 83 32.500 78Z', 'N'), na('M44 31.500C38 33 36.500 38 37.500 46L37 54Q50 57.500 63 54L62.500 46C63.500 38 62 33 56 31.500Q50 41 44 31.500Z', 'O'), SHEYA_ZH, ch(krug(50, 43, 1) + krug(50, 47.500, 1) + krug(50, 52, 1))] },
      fartuk: { n: 'платье и фартук', d: [NOGI_ZH, TUFLI, RUKI_ZH, KISTI_ZH, PLATE, na('M42.500 36.500H57.500L58.500 48H41.500Z', BEL), na('M40 48H60L65 75.500Q50 79.500 35 75.500Z', BEL), SHEYA_ZH, na(pr(37, 46, 26, 4), 'T'), na('M43.500 60H56.500V65Q56.500 69 50 69Q43.500 69 43.500 65Z', 'T')] },
    },
  },
  d: {
    golova: [UHO(krug(32.800, 25.500, 3.600) + krug(67.200, 25.500, 3.600)), golova('d')], brovi: [],
    kisti: [[16.400, 51], [83.600, 51]], kistiVniz: [[21.500, 59], [78.500, 59]],
    // руки в стороны, а у ребёнка повыше — вниз: тогда ладонь встречается с ладонью взрослого
    ruki: [na(para('M39 42C33 42.500 26 45.500 19.500 47.500L21.500 54C27 53 32.500 52.500 36 52.500Z'), 'O'), na(krug(16.400, 51, 4) + krug(83.600, 51, 4), 'K')],
    rukiVniz: [na(para('M38.500 42C32 45 26.500 50 21.500 54.500L26 59.500C29.500 57 33 55.500 36 54.500Z'), 'O'), na(krug(21.500, 59, 4) + krug(78.500, 59, 4), 'K')],
    odezhda: {
      futbolka: { n: 'футболка и шорты', niz: [NOGI_D, KROSSOVKI, na('M34.500 66.500H65.500L67 81H52.800L50 75L47.200 81H33Z', 'N')], d: [na(PLECHI_D, 'O'), na('M34 53H66V57.500H34ZM34 61.500H66V66H34Z', 'T')] },
      plate: { n: 'платье', niz: [NOGI_D, na(para('M37.500 90Q42.500 86.500 47.500 89.500V96.500H34Q34 92 37.500 90Z'), 'T')], d: [na('M42 39.500C37 41 35.500 45.500 36 51.500L28 79Q50 84 72 79L64 51.500C64.500 45.500 63 41 58 39.500Q50 45 42 39.500Z', 'O'), na(serdce(50, 62, 13), 'T')] },
      kofta: { n: 'кофта и брюки', niz: [KROSSOVKI, na('M34.500 66H65.500L64.500 91H53L50 76L47 91H35.500Z', 'N')], d: [na(PLECHI_D, 'O'), na(zvezda(50, 56.500, 7.500, 5, 0.480), 'T'), na(pr(33.500, 65, 33, 4.500, 1.500), 'T')] },
      yubka: { n: 'футболка и юбка', niz: [NOGI_D, KROSSOVKI, na('M35.500 62H64.500L70 79Q50 84 30 79Z', 'N')], d: [na('M42 39.500C36 41 34 45.500 34 51V65H66V51C66 45.500 64 41 58 39.500Q50 45 42 39.500Z', 'O'), na(serdce(50, 54.500, 11), 'T')] },
    },
  },
};

/* ---------- Малыши и питомцы: целые рисунки ---------- */
const gotovye = (imya, kisti, shirina, niz = 96.5) => ({ chasti: sloi(ris(imya)).filter((q) => !q.doShaga && !q.odin && !q.fon).map(({ i, ...q }) => q), kisti, shirina, niz });
const zamenit = (chasti, chto) => chasti.map((q) => ({ ...q, ...(q.c && chto[q.c] ? { c: chto[q.c] } : {}), ...(q.lc && chto[q.lc] ? { lc: chto[q.lc] } : {}) }));
const KOLYASKA = gotovye('semya:kolyaska', [[8.500, 32], null], [2.500, 84]);
KOLYASKA.chasti = zamenit(KOLYASKA.chasti, { '#bfe3f7': 'O', '#4a86c8': 'T', '#ffdcc0': 'K', '#ff9d8f': 'R' });
export const CELYE = {
  kolyaska: { n: 'малыш в коляске', ...KOLYASKA },
  malysh: { n: 'малыш', kisti: [[24, 78], [76, 78]], shirina: [20, 80], niz: 96.5, chasti: [
    na('M50 55C34 55 29 70 30 83Q31 95 50 95Q69 95 70 83C71 70 66 55 50 55Z', 'O'), na(para('M37 62C30 64 25.500 69 22.500 74.500L28 79C31.500 75 34.500 73 38 72Z'), 'O'), na(krug(24, 78, 4) + krug(76, 78, 4), 'K'), na(oval(37, 91, 10, 5.500, 10) + oval(63, 91, 10, 5.500, -10), 'O'), na(oval(27.500, 89.500, 4, 5.500, -10) + oval(72.500, 89.500, 4, 5.500, 10), 'K'),
    na(krug(31, 41, 3.800) + krug(69, 41, 3.800), 'K'), na(krug(50, 38, 19), 'K'), lin('M50 19C46.500 12 55.500 10.500 54.500 16'), na(serdce(50, 74, 13), 'T'), ch(krug(42.500, 40, 2.300) + krug(57.500, 40, 2.300)), { d: krug(41.700, 39.100, 0.800) + krug(56.700, 39.100, 0.800), blik: true }, lin('M45.500 46.500Q50 51.500 54.500 46.500'), cvet(oval(36.500, 45, 3, 2) + oval(63.500, 45, 3, 2), 'R')] },
};
/** Звери: размер на листе берёт движок. okras — какие цвета рисунка чем заменить. */
export const ZVERI = {
  kot: { n: 'кот', ...gotovye('kot:kotyonok', [null, null], [10, 90]) },
  sobaka: { n: 'собака', ...gotovye('sobaka:shchenok', [null, null], [8, 94]) },
  krolik: { n: 'кролик', ...gotovye('zayac:krolik', [null, null], [8, 92]) },
  homyak: { n: 'хомяк', ...gotovye('zhivotnye:homyak', [null, null], [8, 92]) },
  popugay: { n: 'попугай', ...gotovye('zhivotnye:popugay', [null, null], [10, 90]) },
  cherepaha: { n: 'черепаха', ...gotovye('legkie:cherepashka', [null, null], [4, 96]) },
  rybka: { n: 'рыбка', ...gotovye('legkie:rybka', [null, null], [4, 96]) },
};

/* ---------- Фоны: миллиметры листа 297 × 210, верхние 28 мм оставлены для названия ---------- */
const holmy = (c) => na('M-4 128C60 112 130 130 200 118C250 110 280 120 303 116V216H-4Z', c);
const cveta = (vse) => vse.map(([x, y, c, r = 5]) => [lin(`M${x} ${y}V${y + 13}`, '#5f9f6a'), cvetik(x, y, r, c, 5, c === ZHEL ? KRAS : ZHEL)]);
const okno = (x, y, w, h, nebo, vnutri = []) => [na(pr(x, y, w, h, 2), BEL), na(pr(x + 3, y + 3, w - 6, h - 6), nebo), vnutri, lin(`M${x + w / 2} ${y + 3}V${y + h - 3}M${x + 3} ${y + h * 0.42}H${x + w - 3}`), na(pr(x - 4, y + h - 1, w + 8, 5, 1.500), BEL)];
const komnata = (stena) => [ves(stena), na('M-4 150H303V216H-4Z', DEREVO), lin('M-4 166H303M-4 186H303', '#c99c69')];
const ELKA = (x, y, k) => { const T = (d) => perenos(d, x, y, k); return [na(T('M0 -60L15 -36H8L22 -16H12L28 6H4V16H-4V6H-28L-12 -16H-22L-8 -36H-15Z'), ZEL), na(T(zvezda(0, -61, 6.500)), ZHEL), lin(T('M-8 -44Q0 -39 8 -45M-15 -24Q0 -15 15 -25M-20 -2Q0 8 21 -4'), '#ffe07a'), na(T(krug(-3, -48, 2.200) + krug(9, -29, 2.200) + krug(-14, -8, 2.200) + krug(12, -10, 2.200)), KRAS), na(T(krug(4, -38, 2.200) + krug(-9, -28, 2.200) + krug(1, -4, 2.200) + krug(19, 1, 2.200)), ZHEL), na(T(krug(0, -21, 2.200) + krug(-19, 2, 2.200)), '#4a86c8')]; };
export const FONY = {
  luzhayka: { n: 'на лужайке', chasti: [ves(NEBO), solnce(26, 28, 12), oblaka([[72, 46, 1.300], [240, 42, 1.700], [160, 56, 1]]), derevo(14, 128, 1.150, '#a8d39c'), derevo(284, 126, 1.250, '#a8d39c'), holmy('#a9d08e'), trava([[20, 160], [272, 158], [150, 156]]), cveta([[8, 150, KRAS], [288, 146, ROZ], [280, 156, ZHEL]])] },
  dom: { n: 'у дома', chasti: [ves(NEBO), solnce(24, 28, 12), oblaka([[70, 44, 1.200], [262, 40, 1.500]]), derevo(16, 128, 1.200, '#a8d39c'), derevo(282, 126, 1.250, '#a8d39c'), holmy('#a9d08e'), na(pr(86, 74, 126, 64), '#ffe7b5'), na(pr(190, 38, 12, 26), '#d98a6a'), na(M('72 78, 149 34, 226 78'), KRAS), na(krug(149, 60, 7.500), GOL), na(pr(97, 86, 22, 24) + pr(179, 86, 22, 24), GOL), lin('M108 86V110M97 98H119M190 86V110M179 98H201'), cveta([[8, 150, KRAS], [288, 146, ROZ]])] },
  komnata: { n: 'дома', chasti: [komnata('#fff1d6'), okno(16, 38, 54, 46, GOL, oblaka([[36, 62, 0.800]])), na(pr(228, 40, 50, 36, 2), '#e9b65b'), na(pr(232, 44, 42, 28), BEL), na(serdce(253, 58, 17), KRAS), na(oval(148, 186, 128, 17), '#e88ba2')] },
  yolka: { n: 'у ёлки', chasti: [komnata('#e6f0fb'), okno(16, 38, 54, 46, '#4a5a8c', [ch([[28, 50], [42, 60], [58, 48], [34, 74], [60, 72]].map(([x, y]) => krug(x, y, 1.400)).join(''), BEL)]), na(oval(148, 188, 130, 16), '#e88ba2'), ELKA(236, 150, 1.900)] },
  more: { n: 'на море', chasti: [ves(NEBO), solnce(264, 32, 13), oblaka([[36, 40, 1.400], [90, 52, 1]]), na('M-4 82H303V216H-4Z', '#7fbfe6'), na(M('196 82, 232 82, 225 91, 203 91'), KRAS), na(M('212 80, 212 50, 230 78') + M('209 80, 209 57, 196 78'), BEL), lin(volna(102, 6, 7, 40, 3) + volna(118, -10, 8, 40, 3), BEL), na('M-4 136C50 126 110 142 170 132C230 124 270 134 303 128V216H-4Z', '#f7e3ad'), na(zvezda(276, 192, 9, 5, 0.500), '#ffb52e')] },
  zima: { n: 'зимой', chasti: [ves('#cfe4f5'), [[20, 118, 1.050], [54, 112, 0.800], [250, 110, 0.850], [280, 118, 1.100]].map(([x, y, k]) => elkaSneg(x, y, k, '#5f9f8a')), na('M-4 124C60 108 130 126 200 114C250 106 280 116 303 112V216H-4Z', BEL), sneg([[30, 40], [64, 60], [96, 36], [126, 58], [170, 44], [206, 62], [238, 38], [270, 58], [14, 74], [150, 78], [112, 88], [190, 90], [286, 32]], 1.700)] },
  serdca: { n: 'сердечки', chasti: [ves('#fff0f3'), na([[24, 46, 14], [58, 34, 9], [96, 48, 11], [204, 46, 11], [240, 33, 9], [274, 48, 14], [14, 92, 9], [284, 94, 9], [42, 74, 8], [256, 76, 8]].map(([x, y, w]) => serdce(x, y, w)).join(''), '#ffc2d1'), na('M-4 168C60 158 130 172 200 164C250 158 280 164 303 160V216H-4Z', '#ffd9e2')] },
  bez: { n: 'без фона', chasti: [lin('M12 186H285', '#c9ced4')] },
};

/* ---------- Кто бывает в семье: что выбрано сначала ---------- */
export const CVETA_VOLOS = { '#3a3336': 'чёрные', '#5c3a28': 'тёмные', '#7a4a2b': 'каштановые', '#b07c43': 'русые', '#f2cc6b': 'светлые', '#d9682b': 'рыжие', '#dfe5ea': 'седые', '#f283b0': 'розовые' };
export const CVETA_ODEZHDY = { '#e0354a': 'красный', '#ff8fab': 'розовый', '#ffb52e': 'оранжевый', '#ffd84d': 'жёлтый', '#8cc573': 'зелёный', '#4fb3a5': 'бирюзовый', '#4a86c8': 'синий', '#8fc1ea': 'голубой', '#b89be0': 'сиреневый', '#a9764b': 'коричневый', '#9aa7b5': 'серый' };
export const CVETA_KOZHI = { '#ffe6d3': 'очень светлая', '#ffdcc0': 'светлая', '#f2c39c': 'загорелая', '#d49a6e': 'смуглая', '#9c6647': 'тёмная' };
const chel = (n, telo, rost, volosy, cv, odezhda, co, dop = [], kn = n.toLowerCase()) => ({ n, kn, telo, rost, volosy, cv, odezhda, co, dop });
export const KTO = {
  mama: chel('Мама', 'zh', 118, 'dlinnye', '#7a4a2b', 'plate', '#b89be0'),
  papa: chel('Папа', 'm', 124, 'nabok', '#5c3a28', 'rubashka', '#4a86c8'),
  devochka: chel('Я', 'd', 84, 'hvostiki', '#7a4a2b', 'plate', '#ff8fab', [], 'девочка'),
  malchik: chel('Я', 'd', 84, 'vihry', '#b07c43', 'futbolka', '#ffd84d', [], 'мальчик'),
  sestra: chel('Сестра', 'd', 92, 'kosy', '#b07c43', 'yubka', '#8cc573'),
  brat: chel('Брат', 'd', 92, 'nabok', '#7a4a2b', 'kofta', '#4fb3a5'),
  malysh: { n: 'Малыш', kn: 'малыш', celyy: 'malysh', rost: 52, co: '#8fc1ea' },
  kolyaska: { n: 'Малыш', kn: 'в коляске', celyy: 'kolyaska', rost: 70, co: '#8fc1ea' },
  babushka: chel('Бабушка', 'zh', 114, 'puchok', '#dfe5ea', 'fartuk', '#ff8fab', ['ochki']),
  dedushka: chel('Дедушка', 'm', 119, 'lysina', '#dfe5ea', 'zhilet', '#a9764b', ['usy']),
  tyotya: chel('Тётя', 'zh', 116, 'kare', '#3a3336', 'yubka', '#e0354a'),
  dyadya: chel('Дядя', 'm', 122, 'kudryashki', '#3a3336', 'sviter', '#8cc573', ['boroda']),
  ...Object.fromEntries([['kot', 'Кот', 46], ['sobaka', 'Собака', 54], ['krolik', 'Кролик', 40], ['homyak', 'Хомяк', 32], ['popugay', 'Попугай', 36], ['cherepaha', 'Черепаха', 40], ['rybka', 'Рыбка', 30]].map(([zver, n, rost]) => [zver, { n, kn: n.toLowerCase(), zver, rost }])),
};

const f = (n) => Math.round(n * 100) / 100;
export const chasti = (vse) => (vse ?? []).flat(9).map(({ d, c, lc, ch: chern, cvet: cv, blik, zapl }) => ({ d: d.replace(/-?\d*\.\d+/g, (n) => String(f(n))), ...(c ? { c } : {}), ...(lc ? { lc } : {}), ...(chern ? { ch: true } : {}), ...(cv ? { cvet: true } : {}), ...(blik ? { blik: true } : {}), ...(zapl ? { zapl: true } : {}) }));
const kazhdyy = (o, kak) => Object.fromEntries(Object.entries(o).map(([k, q]) => [k, kak(q)]));
/** Всё, что нужно странице: ложится рядом с ней файлом lyudi.json. */
export const dannye = () => ({
  golovy: GOLOVY, lico: kazhdyy(LICO, chasti),
  volosy: kazhdyy(VOLOSY, (q) => ({ n: q.n, szadi: chasti(q.szadi), ...(q.szadiD ? { szadiD: chasti(q.szadiD) } : {}), speredi: chasti(q.speredi), nad: chasti(q.nad) })),
  dop: kazhdyy(DOP, (q) => ({ n: q.n, pod: chasti(q.pod), d: chasti(q.d) })),
  tela: kazhdyy(TELA, (q) => ({ golova: chasti(q.golova), brovi: chasti(q.brovi), kisti: q.kisti, ...(q.ruki ? { kistiVniz: q.kistiVniz, ruki: chasti(q.ruki), rukiVniz: chasti(q.rukiVniz) } : {}), odezhda: kazhdyy(q.odezhda, (o) => ({ n: o.n, niz: chasti(o.niz), d: chasti(o.d) })) })),
  celye: kazhdyy(CELYE, (q) => ({ ...q, chasti: chasti(q.chasti) })),
  zveri: kazhdyy(ZVERI, (q) => ({ ...q, chasti: chasti(q.chasti) })),
  fony: kazhdyy(FONY, (q) => ({ n: q.n, chasti: chasti(q.chasti) })),
  kto: KTO, vybor: VYBOR, cveta: { volosy: CVETA_VOLOS, odezhda: CVETA_ODEZHDY, kozha: CVETA_KOZHI },
});

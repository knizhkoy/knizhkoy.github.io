// Ленинград: набережная, крепость, Адмиралтейство, Исаакий, дома, Нева. Из этого собраны большие рисунки о блокаде.
// Миллиметры листа 297 × 210. У каждого здания x — середина, y — земля, k — размер.
import { oblaka, solnce, ves } from './les.mjs';
import { krug, lin, M, na, perenos, pr } from './poetapno.mjs';

export const [BEL, ZOLOTO, OHRA, OHRA2, KIRP, GRANIT, GRANIT2, VODA, VODA2, NEBO, OKNO, SVET, KOR, KRYSHA] = ['#fff', '#f0b429', '#ffdf9b', '#f2c66d', '#c98a72', '#b9b6b8', '#8f8c92', '#8cc3e6', '#5f9fcb', '#d9eefa', '#bfe0f2', '#ffe9a3', '#8a5a3c', '#7d8b99'];
const T = (x, y, k) => (d) => perenos(d, x, y, k);
/** Одинаковые прямоугольники в ряд: первый x, шаг, сколько, верх, ширина, высота. */
const ryad = (x, shag, n, y, w, h, r = 0) => Array.from({ length: n }, (_, i) => pr(x + i * shag, y, w, h, r)).join('');

/** Петропавловская крепость: стена, собор, колокольня со шпилем. Высота 128. */
export const krepost = (x, y, k = 1, stena = KIRP) => {
  const p = T(x, y, k);
  return [
    na(p('M-1.800 -88L0 -128L1.800 -88Z'), ZOLOTO), na(p(krug(0, -129, 1.700)), ZOLOTO),
    na(p(pr(-2.600, -90, 5.200, 8)), OHRA), na(p('M-7 -75C-7 -81 -4 -84 0 -84C4 -84 7 -81 7 -75Z'), ZOLOTO),
    na(p(pr(-6.500, -76, 13, 12)), OHRA), na(p(pr(-9.500, -65, 19, 14)), OHRA), na(p('M-34 -15V-33L-30 -39H30L34 -33V-15Z'), OHRA), na(p('M-36 -33L-30 -41H30L36 -33Z'), KRYSHA),
    na(p(pr(-13, -52, 26, 38)), OHRA2),
    na(p('M-2.500 -67V-71Q-2.500 -73.500 0 -73.500Q2.500 -73.500 2.500 -71V-67ZM-3 -54V-58.500Q-3 -61.500 0 -61.500Q3 -61.500 3 -58.500V-54ZM-3.500 -36V-42Q-3.500 -46 0 -46Q3.500 -46 3.500 -42V-36Z'), OKNO),
    na(p(ryad(-29, 6.500, 2, -29, 3.500, 10, 1.500) + ryad(19, 6.500, 2, -29, 3.500, 10, 1.500)), OKNO),
    na(p(pr(20, -52, 9, 12)), OHRA), na(p('M18.500 -51C18.500 -58 21 -61 24.500 -61C28 -61 30.500 -58 30.500 -51Z'), ZOLOTO),
    na(p('M-80 0L-76 -16H76L80 0Z'), stena), lin(p('M-77 -11.500H77')),
    na(p(pr(-79, -25, 7, 12) + pr(72, -25, 7, 12)), stena), na(p('M-80.500 -25L-75.500 -31L-70.500 -25ZM70.500 -25L75.500 -31L80.500 -25Z'), KRYSHA),
  ];
};
/** Адмиралтейство: башня с колоннами, шпиль с корабликом. krylya — длина крыльев по бокам. Высота 132. */
export const admiraltejstvo = (x, y, k = 1, krylya = 60) => {
  const p = T(x, y, k); const n = Math.floor((krylya - 4) / 8);
  return [
    krylya ? [na(p(pr(-22 - krylya, -22, krylya, 22) + pr(22, -22, krylya, 22)), OHRA), na(p(pr(-23 - krylya, -25, krylya + 1, 4) + pr(22, -25, krylya + 1, 4)), BEL), na(p(ryad(-19 - krylya, 8, n, -17, 4, 6) + ryad(26, 8, n, -17, 4, 6) + ryad(-19 - krylya, 8, n, -8, 4, 5) + ryad(26, 8, n, -8, 4, 5)), OKNO)] : [],
    na(p('M-2 -82L0 -121L2 -82Z'), ZOLOTO), na(p('M-5.500 -124H5.500L3.500 -120.500H-3.500ZM0 -132V-125H4.500Z'), ZOLOTO),
    na(p(pr(-4, -84, 8, 8)), OHRA), na(p('M-11 -64C-11 -72 -6 -76 0 -76C6 -76 11 -72 11 -64Z'), ZOLOTO), na(p(pr(-12, -65, 24, 9)), OHRA), na(p(krug(0, -60.500, 3)), BEL),
    na(p(pr(-15, -56, 30, 18)), OHRA2), na(p(ryad(-14, 4.350, 7, -54, 2.200, 14)), BEL), na(p(pr(-17, -58, 34, 3) + pr(-18, -39, 36, 4)), BEL),
    na(p(pr(-23, -35, 46, 35)), OHRA), na(p('M-9 0V-16C-9 -23 -5 -27 0 -27C5 -27 9 -23 9 -16V0Z'), '#a97c4d'), na(p(ryad(-20, 32, 2, -24, 8, 12)), BEL),
  ];
};
/** Исаакиевский собор: купол с колоннами, портик. Высота 90. */
export const isaakij = (x, y, k = 1, c = '#d8d2c6') => {
  const p = T(x, y, k);
  return [
    na(p('M-2.500 -82C-2.500 -87 -1 -89 0 -90C1 -89 2.500 -87 2.500 -82Z'), ZOLOTO), na(p(pr(-3, -83, 6, 9)), c), na(p('M-19 -47C-19 -66 -10 -75 0 -75C10 -75 19 -66 19 -47Z'), ZOLOTO), lin(p('M-9 -48C-9 -62 -5 -71 0 -74M9 -48C9 -62 5 -71 0 -74'), '#c98a1c'),
    na(p(pr(-17, -47, 34, 17)), c), na(p(ryad(-15.500, 4.600, 7, -43, 2.400, 13)), BEL), na(p(pr(-20, -48, 40, 4)), BEL),
    na(p(pr(-36, -39, 9, 12) + pr(27, -39, 9, 12)), c), na(p('M-37 -39C-37 -45 -35 -47 -31.500 -47C-28 -47 -26 -45 -26 -39ZM26 -39C26 -45 28 -47 31.500 -47C35 -47 37 -45 37 -39Z'), ZOLOTO),
    na(p(pr(-38, -29, 76, 29)), c), na(p(pr(-34, -20, 6, 12, 1) + pr(28, -20, 6, 12, 1)), OKNO), na(p(M('-24 -26, 0 -38, 24 -26')), BEL), na(p(pr(-22, -26, 44, 26)), '#efe9dd'), na(p(ryad(-20.500, 7.400, 6, -25, 4, 25)), '#c98f78'), na(p(pr(-25, -27, 50, 3)), BEL),
  ];
};
/** Дом набережной: x — левый край, w — ширина, h — высота, okon × etazhej окон. vid: зимой на крыше снег, svet — в окнах горит свет. */
export const domik = (x, y, w, h, c, okon, etazhej, { okna = OKNO, sneg = false, arka = false } = {}) => {
  const [a, b] = [w / okon, (h - 9) / etazhej];
  return [
    na(pr(x + w * 0.62, y - h - 11, 5, 10), KIRP), na(M(`${x} ${y - h}, ${x + 5} ${y - h - 6}, ${x + w - 5} ${y - h - 6}, ${x + w} ${y - h}`), sneg ? BEL : KRYSHA), na(pr(x, y - h, w, h), c), na(pr(x - 1, y - h, w + 2, 3.500), BEL),
    na(Array.from({ length: okon * etazhej }, (_, i) => [i % okon, Math.floor(i / okon)]).filter(([i, j]) => !(arka && j === etazhej - 1 && i === Math.floor(okon / 2))).map(([i, j]) => pr(x + a * i + a * 0.26, y - h + 7 + b * j, a * 0.48, b * 0.6)).join(''), okna),
    arka ? na(`M${x + a * Math.floor(okon / 2) + a * 0.1} ${y}V${y - b * 0.6}Q${x + a * Math.floor(okon / 2) + a * 0.5} ${y - b * 1.15} ${x + a * Math.floor(okon / 2) + a * 0.9} ${y - b * 0.6}V${y}Z`, KOR) : [],
  ];
};
/** Нева: вода до линии niz, волны, гранитный берег вдали. */
export const neva = (y, niz = 214, c = VODA, volny = VODA2) => [
  na(`M-4 ${y}H301V${niz}H-4Z`, c), na(pr(-4, y - 5, 305, 7), GRANIT),
  lin([[18, 12], [96, 15], [190, 11], [262, 16], [52, 25], [146, 28], [226, 27], [10, 38], [104, 41], [182, 42], [270, 40]].filter(([, dy]) => y + dy < niz - 8).map(([x, dy]) => `M${x - 9} ${y + dy}q4.500 -4 9 0t9 0`).join(''), volny),
];
/** Льдины: [x, y, ширина]. */
export const ldiny = (vse) => vse.map(([x, y, w]) => na(M(`${x - w * 0.5} ${y}, ${x - w * 0.36} ${y - w * 0.13}, ${x - w * 0.02} ${y - w * 0.17}, ${x + w * 0.34} ${y - w * 0.12}, ${x + w * 0.5} ${y + w * 0.02}, ${x + w * 0.28} ${y + w * 0.12}, ${x - w * 0.22} ${y + w * 0.13}`), '#f4fafe'));
/** Гранитная набережная впереди: парапет с тумбами. */
export const parapet = (y) => [na(`M-4 ${y}H301V214H-4Z`, GRANIT), na(pr(-4, y - 4, 305, 6), '#d5d2d3'), [8, 104, 200, 296].map((x) => [na(pr(x - 9, y - 9, 18, 214 - y + 12), GRANIT), na(pr(x - 11, y - 12, 22, 5), '#d5d2d3')])];
/** Салют: x, y, радиус, цвет. Лучи с точками на концах. */
export const salyut = (x, y, r, c, n = 12) => { const t = (i, q) => { const a = ((i * 360) / n - 90) * (Math.PI / 180); return [x + r * q * Math.cos(a), y + r * q * Math.sin(a)].map((v) => v.toFixed(1)); }; return [lin(Array.from({ length: n }, (_, i) => `M${t(i, 0.22).join(' ')}L${t(i, 0.78).join(' ')}`).join(''), c), na(Array.from({ length: n }, (_, i) => krug(...t(i, 1).map(Number), r * 0.085)).join(''), c), na(krug(x, y, r * 0.1), c)]; };
/** Луч прожектора: откуда, угол, длина, половина ширины на конце. */
export const luch = (x, y, ug, dl, sh, c = '#fff3b0') => na(perenos(`M-1.500 0L${-sh} ${-dl}H${sh}L1.500 0Z`, x, y, 1, ug), c);

/** Город за Невой одной строкой: дома по бокам, крепость в середине. */
export const NABEREZHNAYA = (y) => [
  domik(-6, y, 38, 44, '#f7d9c4', 4, 3), domik(34, y, 34, 53, '#dfe6c9', 3, 4, { arka: true }),
  domik(231, y, 34, 50, '#e6d6ea', 3, 4, { arka: true }), domik(267, y, 38, 41, '#f7e3b0', 4, 3),
  krepost(149.500, y, 0.920),
];
/** Весна над Невой: небо, солнце, город, вода, последние льдины. */
export const VESNA = { niz: [ves(NEBO), solnce(38, 32, 13), oblaka([[92, 24, 1.100], [214, 60, 1], [268, 34, 1.200]]), NABEREZHNAYA(160), neva(160), ldiny([[40, 186, 40], [128, 178, 26], [236, 184, 44], [166, 199, 38]])], verh: [] };

// Письмо солдату: девять оформлений листа (цветное и раскраска), бланки со строчками, «впиши слова», треугольники, картинки страницы.
// Рисунки добрые и мирные: дом, цветы, голуби, зима. Оружия и лозунгов здесь нет.
import { P, sheet, text } from './listy.mjs';
import { ch, cvet, cvetik, G, krug, kudri, lin, list as listik, luchi, M, na, oblako, oval, perenos, pr, romashka, scena, serdce, tochki, truba, tyulpan, zvezda } from './poetapno.mjs';
import { elka, snegovik } from './pticy-fony.mjs';
import { PTICY } from './pticy.mjs';
import { ris } from './vse-risunki.mjs';
import { KRAY, linii, NA_LISTE, ZALIVKA } from './pismo-treugolnik.mjs';
import { FONY_SOLDATU, razlozhit } from '../../site/js/engine/pismo.js';
import { shirina } from '../../site/js/engine/shirina.js';

const C = 'cvet';
const f = (v) => Number(v.toFixed(2));
const [BEL, KRAS, ROZ, ZHEL, ORANZH, ZEL, ZEL2, GOL, SIN, NEBO, KOR, DEREVO, SER, SER2, NOCH] = ['#fff', '#e0354a', '#ff8fab', '#ffcf3d', '#ffb52e', '#8cc573', '#4f9a5b', '#bfe3f7', '#4a86c8', '#dff0fb', '#8a5a3c', '#e3b98a', '#d3dae1', '#8d98a6', '#34467c'];
const RIS = Object.fromEntries(['sobaka:shchenok', 'kot:kotyonok', '23:mishka', '23:korablik', '8-marta:babochka', '8-marta:ptichka'].map((a) => [a, ris(a)]));
RIS.snegir = PTICY.snegir;

/* ---------- Мелочи ---------- */
const sl = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
/** Полоса цвета сверху; низ неровный, чтобы мягко перейти в белый лист. */
const nebo = (y, c) => cvet(`M0 0H210V${y}C160 ${y + 6} 120 ${y - 5} 70 ${y + 2}C40 ${y + 6} 16 ${y + 3} 0 ${y - 2}Z`, c);
const bugor = (verh, niz, c) => na(`M-4 ${verh[0]}C30 ${verh[1]} 60 ${verh[1]} 105 ${verh[2]}C150 ${verh[3]} 180 ${verh[3]} 214 ${verh[4]}V${niz}H-4Z`, c);
export const trava = (vse, c = ZEL2) => lin(vse.map(([x, y, h = 9]) => `M${x - 3} ${y}Q${x - 3} ${y - h * 0.6} ${x - 5} ${y - h * 0.8}M${x} ${y}V${y - h}M${x + 3} ${y}Q${x + 3} ${y - h * 0.6} ${x + 5} ${y - h * 0.8}`).join(''), c);
const zerk = (s, x, y, k, z = 1) => tochki(s).map(([a, b, u]) => [x + z * a * k, y + b * k, u]);
/** Белый голубь в полёте с веточкой: x, y — середина, z = −1 — летит влево. */
export const golub = (x, y, k, z = 1) => {
  const p = (s) => zerk(s, x, y, k, z); const t = (a, b) => `${f(x + z * a * k)} ${f(y + b * k)}`;
  return [
    na(G(p('2 -8, 10 -26, 26 -44!, 26 -26, 22 -10, 14 -2')), '#eaf2f8'),
    na(M(p('-22 2, -46 -6, -50 4, -44 8, -48 15, -40 20, -18 12')), BEL),
    na(G(p('-26 6, -12 -8, 8 -13, 24 -18, 34 -16, 38 -8, 32 2, 18 12, -2 16, -18 13')), BEL),
    na(G(p('-10 -2, -26 -22, -34 -46!, -14 -38, 4 -24, 14 -8, 8 2')), BEL),
    lin(`M${t(-24, -30)}Q${t(-10, -22)} ${t(0, -8)}M${t(-28, -38)}Q${t(-10, -30)} ${t(6, -14)}`, SER2),
    lin(`M${t(40, -5)}Q${t(48, 4)} ${t(58, 6)}`, ZEL2),
    na([[45, 0, 80], [50, 4, 20], [52, 5, -50], [57, 6, 40]].map(([a, b, u]) => listik(x + z * a * k, y + b * k, 9 * k, 2.6 * k, z > 0 ? u : 180 - u)).join(''), ZEL),
    na(M(p('37 -11, 45 -5, 36 -5')), ORANZH), ch(krug(x + z * 30 * k, y - 11 * k, 1.7 * k)),
  ];
};
/** Василёк: стебель до земли, зубчатые лепестки. */
export const vasilyok = (x, y, r, niz, ug = 0) => [
  lin(`M${x} ${y + r * 0.5}Q${x + ug} ${(y + niz) / 2} ${x + ug * 0.4} ${niz}`, ZEL2),
  na(Array.from({ length: 8 }, (_, i) => { const a = ((i * 45 - 90) * Math.PI) / 180; const q = (rr, d) => `${f(x + rr * Math.cos(a + d))} ${f(y + rr * Math.sin(a + d))}`; return `M${q(r * 0.2, 0)}L${q(r * 0.86, -0.36)}L${q(r * 0.8, -0.14)}L${q(r, 0)}L${q(r * 0.8, 0.14)}L${q(r * 0.86, 0.36)}Z`; }).join(''), '#5a86dd'),
  na(krug(x, y, r * 0.3), '#6b4fb3'),
];
export const romashkaS = (x, y, r, niz, ug = 0) => [lin(`M${x} ${y + r * 0.5}Q${x + ug} ${(y + niz) / 2} ${x + ug * 0.4} ${niz}`, ZEL2), romashka(x, y, r)];
export const mak = (x, y, r, niz, ug = 0) => [lin(`M${x} ${y + r * 0.5}Q${x + ug} ${(y + niz) / 2} ${x + ug * 0.4} ${niz}`, ZEL2), na(G([[x - r, y - r * 0.5], [x - r * 0.4, y - r * 0.8], [x, y - r * 0.55], [x + r * 0.4, y - r * 0.8], [x + r, y - r * 0.5], [x + r * 0.7, y + r * 0.5], [x, y + r * 0.8], [x - r * 0.7, y + r * 0.5]]), KRAS), lin(`M${x - r * 0.35} ${y - r * 0.35}Q${x} ${y + r * 0.3} ${x + r * 0.35} ${y - r * 0.35}`)];
export const kolos = (x, y, niz, ug = 0) => [lin(`M${x} ${y}Q${x + ug} ${(y + niz) / 2} ${x + ug * 0.5} ${niz}`, '#b9862f'), na([0, 1, 2, 3].flatMap((i) => [-1, 1].map((s) => oval(x + s * 2.2, y - 2 - i * 4.6, 1.7, 3.1, s * 24))).join('') + oval(x, y - 21, 1.7, 3.2), '#f0c25a')];
export const klever = (x, y, niz) => [lin(`M${x} ${y + 3}V${niz}`, ZEL2), na(kudri(x, y, 5.4, 9), '#e39ad0')];
/** След самолётика с двумя петлями: точками. */
const sledPolyota = ch(Array.from({ length: 64 }, (_, i) => { const t = 0.5 + (i / 63) * 12.6; return krug(12 + 10.2 * t - 19 * Math.sin(t), 62 - 13 * Math.cos(t) - i * 0.2, 0.9); }).join(''), SIN);
const oblaka = (vse, c = BEL) => na(vse.map(([x, y, k]) => oblako(x, y, k)).join(''), c);
export const salyut = (x, y, r, c, n = 12) => [lin(luchi(x, y, r * 0.28, r * 0.72, n), c), na(Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n; return krug(x + r * Math.cos(a), y + r * Math.sin(a), r * 0.085); }).join(''), c)];
const zvyozdy = (vse, c = '#ffe9a8') => ch(vse.map(([x, y, r = 1]) => krug(x, y, r)).join(''), c);
const konvertik = (x, y, w, h, c = '#fff8ec') => [na(pr(x, y, w, h, 1.5), c), lin(`M${x + 1} ${y + 1}L${x + w / 2} ${y + h * 0.58}L${x + w - 1} ${y + 1}M${x + 1} ${y + h - 1}L${x + w * 0.36} ${y + h * 0.46}M${x + w - 1} ${y + h - 1}L${x + w * 0.64} ${y + h * 0.46}`)];
/** Треугольник-письмо: x, y — середина низа, w — ширина, ug — наклон. */
const treug = (x, y, w, c = '#f3dcae', ug = 0) => { const p = (d) => perenos(d, x, y, w / 100, ug); return [na(p('M-50 0L0 -50L50 0Z'), c), lin(p('M-18 -21H18M-28 -13H28M-34 -6H34'), '#8a6a3a'), na(p(zvezda(0, -33, 7)), KRAS)]; };
const samoletik = (x, y, k, ug = 0) => { const p = (d) => perenos(d, x, y, k, ug); return [na(p('M-30 -4L34 -18L-8 16Z'), BEL), na(p('M34 -18L-8 16L-12 4Z'), '#d9ecfa'), na(p('M-12 4L-8 16L-14 18L-18 1Z'), '#a9cfe9'), lin(p('M34 -18L-18 1'))]; };
export const domik = (x, y, k, stena, krysha, okno = '#fff3b0') => { const p = (d) => perenos(d, x, y, k); return [na(p('M-20 0V-24H20V0Z'), stena), na(p('M-25 -23L0 -44L25 -23Z'), krysha), na(p(pr(-14, -18, 10, 10)) + p(pr(4, -18, 10, 10)), okno), lin(p('M-9 -18V-8M-14 -13H-4M9 -18V-8M4 -13H14'))]; };
const pticaVdali = (vse) => lin(vse.map(([x, y, w = 5]) => `M${x - w} ${y - w * 0.4}Q${x - w * 0.5} ${y - w * 0.8} ${x} ${y}Q${x + w * 0.5} ${y - w * 0.8} ${x + w} ${y - w * 0.4}`).join(''), SER2);

/* ---------- Девять оформлений: поле листа 210 × 297 ---------- */
const LISTY = {
  dom: {
    niz: [nebo(78, NEBO), na(krug(24, 24, 9), '#ffd34d'), lin(luchi(24, 24, 12, 16, 12), '#e8a81c'), oblaka([[186, 20, 0.9], [52, 38, 0.7]]), bugor([66, 52, 62, 70, 54], 92, '#c6e3ab'),
      lin('M160 32C154 27 166 24 160 19C156 15 162 13 161 10', SER2), na(pr(156, 32, 8, 14), SER), na(pr(116, 56, 50, 32), DEREVO), lin('M116 64H166M116 72H166M116 80H166', KOR), na(M('108 58, 141 34, 174 58'), KRAS), na(oval(141, 49, 4, 4), '#fff3b0'),
      na(pr(123, 62, 14, 14), '#fff3b0'), lin('M130 62V76M123 69H137'), na(pr(149, 62, 11, 26), '#b9774a'), ch(krug(157, 76, 0.9)),
      na(M('187 90, 188.5 40, 191.5 40, 194 90'), BEL), lin('M188 52H191M191 62H193.500M187.500 74H190.500M191 82H194'), na(kudri(190, 34, 13, 9, 0.2), ZEL),
      na('M-4 84C40 76 80 84 105 86C150 90 180 84 214 82V94C170 100 120 92 80 98C46 102 16 98 -4 94Z', '#a8d48d'), na('M148 88H161C160 91 150 93 140 97C130 99 122 97 126 95C138 92 146 91 148 88Z', '#f3dcae'),
      na(pr(48, 66, 3, 26), KOR), na(okruglyy(38, 54, 24, 13), SIN), lin('M43 60H57'), konvertik(43, 48, 14, 9)],
    sostav: [['sobaka:shchenok', 76, 57, 36]],
    verh: [trava([[20, 94], [66, 96], [178, 96], [204, 92]]), nizCvety(276, 'dom')],
  },
  golubi: {
    niz: [nebo(86, NEBO), na(krug(105, 82, 21), '#ffd34d'), lin(Array.from({ length: 9 }, (_, i) => { const a = ((i * 22.5 - 180) * Math.PI) / 180; const q = (r) => `${f(105 + r * Math.cos(a))} ${f(80 + r * Math.sin(a))}`; return `M${q(25)}L${q(32)}`; }).join(''), '#e8a81c'), cvet('M0 86H210V120H0Z', BEL), na(oblako(70, 86, 2) + oblako(142, 86, 2.1) + oblako(106, 92, 2.4), BEL), oblaka([[22, 78, 1.1], [190, 78, 1.1]])],
    sostav: [], verh: [golub(48, 54, 0.62), golub(162, 54, 0.62, -1), nizCvety(276, 'golubi')],
  },
  polevye: {
    niz: [cvet('M0 0H210V56C160 62 60 50 0 58Z', '#fff6d8'),
      vetka(26, 26, 1), vetka(184, 26, -1)],
    sostav: [],
    verh: [cvet('M0 297V270C60 262 150 262 210 270V297Z', '#d9efc4'),
      kolos(14, 252, 297, -3), vasilyok(30, 250, 11, 297, 4), romashkaS(50, 262, 11, 297, -3), mak(12, 274, 9, 297, 2), klever(38, 278, 297), vasilyok(66, 277, 9, 297, 3), kolos(60, 268, 297, 4), klever(84, 285, 297),
      kolos(196, 250, 297, 3), romashkaS(180, 249, 11, 297, -4), vasilyok(161, 261, 11, 297, 3), mak(198, 273, 9.500, 297, -2), klever(174, 279, 297), romashkaS(146, 277, 9, 297, 3), kolos(152, 267, 297, -4), klever(128, 285, 297), trava([[24, 297, 14], [74, 297, 12], [98, 297, 8], [114, 297, 8], [138, 297, 12], [188, 297, 14]])],
  },
  zima: {
    niz: [nebo(82, NOCH), zvyozdy(Array.from({ length: 30 }, (_, i) => [8 + sl(i) * 194, 6 + sl(i + 50) * 48, 0.7 + sl(i + 90) * 0.7]).filter(([x, y]) => (x < 50 || x > 150 || y < 9 || y > 33) && x < 160)), na('M176 12A12 12 0 1 0 190 30A10 10 0 0 1 176 12Z', '#ffe9a8'),
      bugor([72, 56, 66, 74, 60], 96, '#e6f1fb'), elka(18, 76, 0.5), elka(38, 82, 0.34), domik(66, 84, 0.72, DEREVO, KRAS), na(pr(47, 63, 38, 4, 2), BEL),
      na(perenos('M0 -60L15 -36H8L22 -16H12L28 6H4V16H-4V6H-28L-12 -16H-22L-8 -36H-15Z', 166, 78, 0.82), '#4f9a6b'), na(zvezda(166, 28, 6), ZHEL), [[KRAS, [[160, 50], [172, 68], [152, 78]]], [ZHEL, [[170, 56], [160, 66], [180, 80]]], ['#6fb8ea', [[166, 42], [150, 68], [168, 79]]]].map(([c, v]) => na(v.map(([x, y]) => krug(x, y, 2.300)).join(''), c)),
      snegovik(122, 91, 0.74), na('M-4 90C40 82 80 92 110 92C150 92 180 86 214 90V100C150 104 60 98 -4 101Z', BEL)],
    sostav: [['snegir', 150, 243, 42]],
    verh: [cvet('M0 297V284C50 276 100 286 150 281C180 278 200 280 210 282V297Z', '#dcebf8'), elka(16, 280, 0.42), elka(33, 284, 0.28), lin([[58, 268, 5], [84, 276, 4], [112, 270, 4.500]].map(([x, y, r]) => [0, 60, 120].map((u) => { const a = (u * Math.PI) / 180; return `M${f(x - r * Math.cos(a))} ${f(y - r * Math.sin(a))}L${f(x + r * Math.cos(a))} ${f(y + r * Math.sin(a))}`; }).join('')).join(''), '#8cbfe6')],
  },
  salyut: {
    niz: [nebo(84, NOCH), zvyozdy(Array.from({ length: 22 }, (_, i) => [8 + sl(i + 7) * 194, 6 + sl(i + 57) * 44, 0.7]).filter(([x, y]) => (x > 52 && x < 158 ? y > 24 && y < 54 && Math.abs(x - 105) < 20 : y > 58 || y < 12))), salyut(32, 36, 17, ZHEL), salyut(178, 34, 18, ROZ), salyut(70, 42, 10, '#8fd3ff', 10), salyut(140, 40, 10, '#a8e08a', 10),
      ...[[0, 22, 26, '#6f83bd'], [22, 18, 36, '#8a9bd0'], [40, 24, 20, '#6f83bd'], [64, 16, 30, '#8a9bd0'], [80, 26, 18, '#6f83bd'], [106, 18, 28, '#8a9bd0'], [124, 24, 18, '#6f83bd'], [148, 18, 32, '#8a9bd0'], [166, 22, 22, '#6f83bd'], [188, 24, 34, '#8a9bd0']].map(([x, w, h, c]) => [na(pr(x - 1, 94 - h, w + 0.5, h + 2), c), na(Array.from({ length: Math.floor((h - 6) / 8) }, (_, r) => [0, 1].filter((q) => sl(x + r * 3 + q) > 0.28).map((q) => pr(x + 3 + q * (w - 11), 98 - h + r * 8, 4, 4.500)).join('')).join('') || pr(x + 4, 86, 4, 4.500), '#ffe59a')])],
    sostav: [['23:mishka', 150, 243, 48], ['23:korablik', 14, 246, 44]],
    verh: [na([[70, 280, 4], [88, 284, 3], [105, 279, 4.600], [122, 284, 3], [140, 280, 4]].map(([x, y, r]) => zvezda(x, y, r)).join(''), ZHEL)],
  },
  vesna: {
    niz: [nebo(74, NEBO), oblaka([[184, 60, 0.9], [26, 64, 0.8]]), na(truba('-6 40, 40 24, 96 14, 150 16, 196 6', 3.4, 1.2), KOR), na(truba('58 20, 78 34, 104 38', 1.8, 0.9), KOR), na(truba('140 16, 166 28, 186 32', 1.6, 0.8), KOR),
      na([[20, 32, 12, 60], [70, 18, 12, -60], [90, 36, 11, 40], [112, 15, 12, -70], [128, 16, 11, 60], [160, 25, 11, -40], [176, 30, 11, 60], [186, 9, 11, 50], [34, 26, 11, -70]].map(([x, y, d, u]) => listik(x, y, d, d * 0.27, u)).join(''), ZEL),
      ...[[10, 34, 7], [46, 23, 8], [60, 13, 6.500], [80, 33, 7], [104, 39, 7], [100, 14, 7.500], [148, 16, 7.500], [168, 29, 6.500], [187, 33, 7], [200, 7, 7]].map(([x, y, r]) => cvetik(x, y, r, '#ffdbe6', 5, ZHEL))],
    sostav: [['8-marta:ptichka', 87, 251, 36, true]],
    verh: [cvet('M0 297V276C60 268 150 268 210 276V297Z', '#d9efc4'),
      ...[[16, 262, KRAS, -6], [34, 256, ZHEL, 4], [52, 266, ROZ, -4], [70, 274, KRAS, 5], [140, 274, ZHEL, -5], [158, 265, KRAS, 4], [176, 256, ROZ, -4], [195, 262, ZHEL, 6]].map(([x, y, c, u]) => [lin(`M${x} ${y + 8}V297`, ZEL2), na(listik(x, 296, 24, 3.200, -118) + listik(x, 296, 24, 3.200, -62), ZEL), tyulpan(x, y, 0.92, c, u)]), trava([[88, 297, 9], [105, 297, 11], [122, 297, 9]])],
  },
  nebo: {
    niz: [cvet('M0 0H210V96C170 104 130 88 90 96C50 104 20 92 0 98Z', '#cfe9fa'), oblaka([[30, 24, 1.3], [180, 40, 1.4], [76, 66, 1], [150, 82, 1.2], [22, 84, 1.2]]), pticaVdali([[52, 46], [64, 52, 4], [186, 76, 4]]),
      sledPolyota, samoletik(170, 46, 0.62, -12)],
    sostav: [],
    verh: [cvet('M0 297V268C50 258 150 262 210 256V297Z', '#c6e3ab'), domik(30, 280, 0.7, '#ffe2b0', KRAS), domik(64, 286, 0.6, DEREVO, SIN), domik(182, 276, 0.72, '#ffd9e2', ORANZH), na(pr(148, 264, 3, 18), KOR), na(kudri(149.5, 256, 11, 9, 0.2), ZEL), na(pr(118, 272, 2.600, 14), KOR), na(kudri(119.3, 265, 9, 8, 0.2), '#a8d48d'), trava([[92, 290], [104, 294], [138, 291], [200, 290]])],
  },
  kotik: {
    niz: [lin('M-4 10Q105 34 214 10', SER2), [KRAS, ZHEL, SIN, ZEL].map((c, k) => na(Array.from({ length: 13 }, (_, i) => { const x = 4 + i * 16; const y = 10 + 12.200 * Math.sin((Math.PI * (x + 6)) / 210); return i % 4 === k ? `M${x} ${f(y)}H${x + 12}L${x + 6} ${f(y + 14)}Z` : ''; }).join(''), c)),
      na(serdce(28, 48, 13), ROZ), na(serdce(182, 48, 13), ROZ)],
    sostav: [['kot:kotyonok', 134, 215, 72]],
    verh: [konvertik(140, 262, 32, 21), na(serdce(156, 273.500, 8), KRAS),
      ...[[22, 272, 20], [44, 282, 24], [66, 270, 18], [88, 281, 22], [110, 270, 16]].map(([x, y, u]) => ch([oval(0, 0, 3.400, 2.800), oval(-4.200, -3.600, 1.300, 1.700), oval(-1.500, -5.600, 1.300, 1.700), oval(1.500, -5.600, 1.300, 1.700), oval(4.200, -3.600, 1.300, 1.700)].map((d) => perenos(d, x, y, 1, 90 - u)).join(''), '#f0a35e'))],
  },
  staroe: {
    niz: [cvet('M0 0H210V297H0Z', '#f8ecd0'), cvet('M0 0H210V297H0ZM12 10C8 80 14 200 10 286C70 290 150 284 200 288C204 200 197 90 201 9C140 13 70 6 12 10Z', '#efdcb2'),
      lin('M150 26q5 -3 10 0t10 0t10 0t10 0M150 32q5 -3 10 0t10 0t10 0t10 0M150 38q5 -3 10 0t10 0t10 0t10 0', '#8a6a3a'), lin(krug(150, 32, 13.500) + krug(150, 32, 9.200), '#8a6a3a'), ch(zvezda(150, 32, 5.500), '#8a6a3a')],
    sostav: [],
    verh: [treug(52, 284, 62, '#f3d9a4', -4), treug(92, 285, 50, '#fae8c4', 5),
      lin('M196 284C176 276 160 272 138 276', ZEL2), na(listik(168, 273, 14, 3, -40) + listik(154, 274, 13, 3, 38) + listik(180, 278, 13, 3, 30), ZEL), romashka(134, 274, 10), vasilyok(150, 264, 8, 275, 2), romashka(166, 264, 8.500)],
  },
};
function okruglyy(x, y, w, h) { return `M${x} ${y + h}V${y + 6}Q${x} ${y} ${x + 6} ${y}H${x + w - 6}Q${x + w} ${y} ${x + w} ${y + 6}V${y + h}Z`; }
/** Цветы внизу листа, посередине ниже. */
function nizCvety(y, vid) {
  const v = vid === 'dom' ? [[14, y - 10, 9, 'r'], [32, y - 2, 8, 'v'], [48, y + 6, 7, 'r'], [66, y + 9, 6, 'v'], [144, y + 9, 6, 'v'], [160, y + 5, 7, 'r'], [177, y - 3, 8, 'v'], [195, y - 10, 9, 'r']] : [[12, y - 6, 8.500, 'r'], [30, y + 4, 8, 'r'], [48, y + 8, 6.500, 'r'], [164, y + 8, 6.500, 'r'], [180, y + 3, 8, 'r'], [197, y - 7, 8.500, 'r']];
  return [cvet(`M0 297V${y + 8}C60 ${y} 150 ${y} 210 ${y + 8}V297Z`, '#d9efc4'), v.map(([x, yy, r, k], i) => (k === 'r' ? romashkaS(x, yy, r, 297, i % 2 ? 2 : -2) : vasilyok(x, yy, r, 297, i % 2 ? 2 : -2))), trava([[22, 297, 11], [40, 297, 9], [80, 297, 8], [96, 297, 7], [114, 297, 7], [130, 297, 8], [170, 297, 9], [187, 297, 11]])];
}
/** Веточка с цветами у заголовка. */
function vetka(x, y, z) { return [lin(`M${x - z * 14} ${y + 14}Q${x} ${y + 8} ${x + z * 18} ${y - 6}`, ZEL2), na([[-6, 11, -60], [4, 7, 50], [10, 2, -70]].map(([a, b, u]) => listik(x + z * a, y + b, 10, 2.600, z > 0 ? u : 180 - u)).join(''), ZEL), romashka(x + z * 18, y - 7, 8), vasilyok(x + z * 3, y - 3, 7.500, y + 8, 0), klever(x - z * 11, y + 4, y + 13)]; }

/* ---------- Листы ---------- */
/** Рисунок листа без слов. */
export const fon = (id, m) => scena(LISTY[id], RIS, m === C, 0.75);
const slovo = ({ t, x, y, size, bold }, c, anchor = 'start') => `<text x="${f(x)}" y="${f(y)}" font-size="${f(size)}" style="text-anchor:${anchor};font-weight:${bold ? 700 : 400};fill:${c}">${t}</text>`;
const cvetZag = (id, m) => (m === C ? FONY_SOLDATU[id].zag.cvet : '#222');
/** На раскраске под заголовком и текстом чисто: рисунок туда не заходит. */
export const zagolovok = (id, m, t = 'Письмо солдату') => { const { zag } = FONY_SOLDATU[id]; return slovo({ t, x: zag.x, y: zag.y, size: zag.size, bold: true }, cvetZag(id, m), 'middle'); };
const adresSayta = (id) => text('книжкой.рф', 105, 293.6, 2.8, 's', id === 'staroe' ? ' style="fill:#8a6a3a"' : '');
const list = (id, m, inner, t) => sheet(P, fon(id, m) + (t === '' ? '' : zagolovok(id, m, t)) + inner + adresSayta(id), false);
export const chisto = (id, m) => list(id, m, '', '');
const linejki = (x, w, y1, y2, shag, c = '#a9b8c6') => { let s = ''; for (let y = y1; y <= y2 + 0.01; y += shag) s += `M${x} ${f(y)}H${x + w}`; return `<path d="${s}" stroke="${c}" stroke-width=".4" fill="none"/>`; };
/** Бланк со строчками. */
export const blank = (id, m) => {
  const { x, y, w, h } = FONY_SOLDATU[id].pole; const c = cvetTekst(id, m); const mal = id === 'kotik';
  const shag = mal ? 14 : 11;
  return list(id, m, slovo({ t: 'Здравствуй,', x, y: y + 8, size: 8.4, bold: true }, c) + `<path d="M${x + 54} ${y + 9}H${x + w}" stroke="#a9b8c6" stroke-width=".5"/>` + linejki(x, w, y + 9 + shag * 1.2, y + h - 14, shag) + slovo({ t: 'От кого', x, y: y + h - 1, size: 5.6 }, '#222') + `<path d="M${x + 21} ${y + h}H${x + w}" stroke="#a9b8c6" stroke-width=".5"/>`);
};
const cvetTekst = (id, m) => (m === C ? FONY_SOLDATU[id].cvet : '#222');
/** Готовое письмо. */
export const pismo = (id, m, chto, t) => list(id, m, razlozhit(chto, FONY_SOLDATU[id].pole).map((q) => slovo(q, q.role === 'title' ? cvetTekst(id, m) : q.role === 'data' ? '#555' : '#222')).join(''), t);
/** «Впиши слова»: осталось дописать своё. */
export const vpishi = (id, m) => {
  const { x, y, w, h } = FONY_SOLDATU[id].pole;
  const ryady = [[['Меня зовут', w]], [['Я учусь в', 74], ['классе. Мне', 134], ['лет.']], [['Я люблю', w]], [['У нас в классе', w]], [['Моё любимое место:', w]], [['Желаю тебе', w]]];
  const shag = (h - 34) / ryady.length;
  const strok = ryady.map((r, i) => { const yy = y + 8 + shag * (i + 1); let xx = x; return r.map(([t, do_]) => { const s = slovo({ t, x: xx, y: yy, size: 6.3 }, '#222'); const n = xx + shirina(t, 6.3) + 2; if (!do_) return s; xx = x + do_ + 2.5; return s + `<path d="M${f(n)} ${f(yy + 1)}H${x + do_}" stroke="#8fa2b3" stroke-width=".5"/>`; }).join(''); }).join('');
  const c = cvetTekst(id, m);
  return list(id, m, slovo({ t: 'Здравствуй, солдат!', x, y: y + 8, size: 8.4, bold: true }, c) + strok + slovo({ t: 'Спасибо тебе за службу!', x, y: y + h - 11, size: 6.3 }, '#222') + slovo({ t: 'Береги себя и возвращайся домой.', x, y: y + h - 2, size: 6.3, bold: true }, c));
};

/* ---------- Треугольник ---------- */
/** Рисунок и слова двух сторон готового треугольника: поле 210 × 105, вершина сверху. */
const uzorKray = (c, m) => (m === C ? `<path d="M9 101L105 5L201 101Z" fill="none" stroke="${c}" stroke-width=".9"/>` : '<path d="M9 101L105 5L201 101Z" fill="none" stroke="#222" stroke-width=".6"/>');
const pole = (t, x, y, x1, x2, c) => slovo({ t, x, y, size: 4.6 }, c) + `<path d="M${x1} ${y + 1}H${x2}" stroke="${c}" stroke-width=".35"/>`;
export const TREUG = {
  'polevaya-pochta': { name: 'Полевая почта', fon: '#f3dcae', c: '#6b4a1c', karman: [lin(krug(105, 58, 17) + krug(105, 58, 13), '#8a4a2a'), na(zvezda(105, 58, 10), KRAS), lin('M52 88q5 -3 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t6 0', '#8a4a2a')], vverh: [na(zvezda(105, 28, 7), KRAS)] },
  golub: { name: 'С голубем', fon: '#dff0fb', c: '#2b5f9e', karman: [golub(101, 69, 0.62)], vverh: [na(serdce(105, 28, 11), KRAS)] },
  romashki: { name: 'С ромашками', fon: '#e4f3d6', c: '#3f6a34', karman: [lin('M105 80Q100 90 104 96M90 78Q92 90 100 96M122 78Q118 90 108 96', ZEL2), romashka(105, 54, 14), romashka(84, 70, 12), romashka(127, 70, 12), vasilyok(105, 80, 9, 95, 0)], vverh: [romashka(105, 28, 7.500)] },
  dom: { name: 'С домиком', fon: '#fff1d6', c: '#a0461f', karman: [oblaka([[80, 52, 0.6], [132, 56, 0.6]]), domik(105, 90, 1.15, DEREVO, KRAS), na(pr(66, 78, 3, 14), KOR), na(kudri(67.500, 71, 9, 8), ZEL), na(pr(142, 78, 3, 14), KOR), na(kudri(143.500, 71, 9, 8), ZEL), lin('M46 92H164', ZEL2)], vverh: [na(serdce(105, 28, 11), KRAS)] },
};
const chasti = (q, m) => scena({ niz: [], sostav: [], verh: q }, {}, m === C, 0.75);
const storona = (id, m, chto) => {
  const q = TREUG[id]; const c = m === C ? q.c : '#222';
  if (chto === 'karman') return uzorKray(c, m) + chasti(q.karman, m) + slovo({ t: 'Письмо солдату', x: 105, y: 36, size: 6, bold: true }, c, 'middle');
  return uzorKray(c, m) + chasti(q.vverh, m) + pole('Куда', 62, 56, 75, 150, c) + pole('', 52, 66, 50, 160, c) + pole('Кому', 41, 77, 54, 170, c) + pole('От кого', 29, 89, 47, 182, c);
};
const SGIBY = (c = '#8d98a6') => `<path d="${linii()}" fill="none" stroke="${c}" stroke-width=".35" stroke-dasharray="2.400 1.800"/>`;
const metka = (n, x, y) => `<circle cx="${x}" cy="${y}" r="3.800" fill="#fff" stroke="#8d98a6" stroke-width=".4"/>` + text(n, x, y + 1.7, 4.8);
/** Оборот листа: рисунок, адрес, линии сгиба с номерами. */
export const treugOborot = (id, m) => {
  const q = id && TREUG[id]; const fonL = q && m === C ? `<path d="${ZALIVKA}" fill="${q.fon}"/>` : '';
  const vnutri = id ? `<g transform="${NA_LISTE.gladkaya}">${storona(id, m, 'gladkaya')}</g><g transform="${NA_LISTE.karman}">${storona(id, m, 'karman')}</g>` : `<g transform="${NA_LISTE.gladkaya}">${text('здесь адрес', 105, 78, 6, 's')}</g><g transform="${NA_LISTE.karman}">${text('здесь рисунок', 105, 78, 6, 's')}</g>`;
  const podskazka = ['Письмо пишут на другой, чистой стороне.', 'Сначала согните и разогните лист по линиям 1, 2, 3, 4,', 'потом сложите в том же порядке, письмом внутрь.'];
  return sheet(P, fonL + vnutri + SGIBY(q && m === C ? q.c : undefined) + metka(1, 146, 52) + metka(2, 58, 58) + metka(3, 44, 254) + metka(3, 166, 254) + metka(4, 105, 217) + podskazka.map((t, i) => text(t, 105, 230 + i * 6.4, 4.2, 's')).join('') + text('книжкой.рф', 105, 286, 3, 's'), false);
};
/** Сторона письма: строчки во весь лист. */
export const treugPismo = (m) => sheet(P, slovo({ t: 'Здравствуй,', x: 16, y: 24, size: 8.4, bold: true }, '#222') + `<path d="M70 25H194" stroke="#a9b8c6" stroke-width=".5"/>` + linejki(16, 178, 40, 276, 11.8) + text('книжкой.рф', 105, 289, 3, 's'), false);
/** Готовый треугольник двумя сторонами на карточке. */
export const kartTreug = (id, m) => {
  const q = TREUG[id]; const odin = (chto, x, y, k, u) => `<g transform="translate(${x} ${y}) rotate(${u}) scale(${k}) translate(-105 -52)"><path d="${KRAY}" fill="#3b2a1a" opacity=".16" transform="translate(2 3)"/><path d="${KRAY}" fill="${m === C ? q.fon : '#fff'}"/>${storona(id, m, chto)}<path d="${KRAY}" fill="none" stroke="#222" stroke-width="1.2" stroke-linejoin="round"/></g>`;
  return `<rect width="100" height="100" fill="${m === C ? '#eef4fb' : '#fff'}"/>${odin('karman', 50, 26.500, 0.41, 0)}${odin('gladkaya', 50, 73.500, 0.41, 0)}`;
};

/* ---------- Большие картинки страницы ---------- */
const naStole = (svg, x, y, h, a) => `<g transform="translate(${x} ${y}) rotate(${a})" style="filter:drop-shadow(1px 3px 4px #0004)"><svg x="${-h * 0.3535}" y="${-h / 2}" width="${h * 0.707}" height="${h}" viewBox="0 0 210 297">${svg.replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</svg></g>`;
const karandash = (x, y, a, c) => `<g transform="translate(${x} ${y}) rotate(${a})" stroke="#222" stroke-width="1.200" stroke-linejoin="round"><path d="M0 -7H118V7H0Z" fill="${c}"/><path d="M0 -7L-20 0L0 7Z" fill="#f3dcae"/><path d="M-13 -2.400L-20 0L-13 2.400Z" fill="${c}"/><path d="M0 -2.400H118" fill="none" stroke-width=".8"/></g>`;
const treugNaStole = (id, x, y, k, a, chto) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k}) translate(-105 -52)" style="filter:drop-shadow(1px 3px 3px #0004)"><path d="${KRAY}" fill="${TREUG[id].fon}"/>${storona(id, C, chto)}<path d="${KRAY}" fill="none" stroke="#222" stroke-width=".9" stroke-linejoin="round"/></g>`;
export const obrazec = (gotovoe) => `<rect width="540" height="360" fill="#e9cfa6"/>${[60, 120, 180, 240, 300].map((y) => `<path d="M0 ${y}H540" stroke="#d9b98c" stroke-width="1.200"/>`).join('')}` + naStole(gotovoe, 132, 180, 326, -4) + naStole(blank('polevye', C), 300, 178, 292, 4) + treugNaStole('polevaya-pochta', 440, 96, 0.84, 8, 'karman') + treugNaStole('romashki', 432, 226, 0.92, -6, 'gladkaya') + karandash(400, 318, -8, SIN);

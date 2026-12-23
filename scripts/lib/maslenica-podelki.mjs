// Поделки на Масленицу: чучело и куклы, лица для чучела, солнышко, аппликации по номерам, ободки, блины. Рисунки — из risuem-maslenica.mjs.
import { P, rule, sheet, text } from './listy.mjs';
import { f, figura, izChetyryoh, krug, krugT, krupno, povernut, put, razmery, skruglit, vpisat } from './kontury.mjs';
import { cv, klip, o, serdce } from './ukrasheniya.mjs';
import { at, det, kak, klej, lin, okrugl, sgib, tochka, uzor } from './podelki.mjs';
import { applikaciya, osnovaA, ovalT, razmer } from './applikaciya.mjs';
import { ch, G, gotovo, kontur, lin as liniya, list, na, para, perenos, S, sloi } from './poetapno.mjs';
import { RISUNKI } from './risuem-maslenica.mjs';
import { RUKA } from './marta-podelki.mjs';
import { ris as izVseh } from './vse-risunki.mjs';

const C = 'cvet';
export const [KRAS, KRAS2, ORANZH, ZHEL, ZOL2, BLIN, BLIN2, SOLOMA, DEREVO, KOR, KREM, BEL, SIN, GOL, NEBO, ZEL, RUSYY, SIREN] = ['#e0354a', '#f0665f', '#ff9a4d', '#ffd34d', '#e39a2c', '#f9cf83', '#efb65f', '#f5da8a', '#e3b98a', '#c08350', '#fdeed8', '#fff', '#4a86c8', '#bfe3f7', '#dff0fb', '#8cc573', '#e0a050', '#b89be0'];
const naDom = (r) => (typeof r === 'string' ? RISUNKI[r] ?? izVseh(r) : r);
const vid = (r, m, lw) => (m === C ? gotovo : kontur)(naDom(r), lw);
/** Рисунок в квадрате со стороной w мм; lw — толщина линии в мм. */
export const ris = (r, x, y, w, m, lw = 0.7) => `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" viewBox="0 0 100 100" overflow="visible">${vid(r, m, (lw * 100) / w)}</svg>`;
/** Рисунок с белым полем и серой линией отреза, поле 100 × 100. */
export const nakl = (r, m, pole = 3.2, lw = 1) => { const p = sloi(naDom(r)).filter((q) => q.d && !q.cvet && !q.blik && !q.doShaga).map((q) => `<path d="${q.d}"${q.d.includes('Z') ? '' : ' fill="none"'}/>`).join(''); const krai = (c, w) => `<g fill="${c}" stroke="${c}" stroke-width="${f(w)}" stroke-linejoin="round" stroke-linecap="round">${p}</g>`; return krai('#8a97a3', 2 * pole + lw * 0.7) + krai('#fff', 2 * pole) + vid(r, m, lw); };
export const naklV = (r, x, y, w, m, pole = 3.2, lw = 0.7) => `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" viewBox="0 0 100 100" overflow="visible">${nakl(r, m, pole, (lw * 100) / w)}</svg>`;
export const romb = (x, y, a, b = a) => `M${f(x)} ${f(y - b)}L${f(x + a)} ${f(y)}L${f(x)} ${f(y + b)}L${f(x - a)} ${f(y)}Z`;
/** Полоса с ромбами: угол x, y, ширина, высота. */
export const lenta = (x, y, w, h, m, c = ZHEL, c2 = KRAS, lw = 0.5) => { const n = Math.max(1, Math.round(w / (h * 1.15))); return det(`M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z`, c, m, lw) + Array.from({ length: n }, (_, i) => det(romb(x + ((i + 0.5) * w) / n, y + h / 2, h * 0.32, h * 0.36), c2, m, lw * 0.7)).join(''); };
/** Готовая вещь для карточки: [svg, [x, y, w, h]]. */

/* ---------- Чучело ---------- */
const CH = RISUNKI.chuchelo.shagi;
const goroh = (t, r = 1.5) => t.map(([x, y]) => krug(x, y, r)).join('');
export const SPINA = { shagi: [CH[0], ['', CH[1][2]], CH[2], ['', { ...CH[3][1], pod: false }], ['', na('M30.300 26C37 34.500 63 34.500 69.700 26C68 38 59.500 46 50 53.500C40.500 46 32 38 30.300 26Z', SIN)], ['', ...CH[5].slice(1, 6), ...CH[5].slice(7), ch(goroh([[38, 9], [50, 6], [62, 9], [33.500, 18], [66.500, 18], [44, 16], [56, 16], [50, 24], [40, 37], [50, 36], [60, 37], [50, 47]]), BEL)]] };
export const naPalochke = {
  listy: (m) => [sheet(P, naklV('chuchelo', 8, 8, 194, m, 2.2, 0.8) + kak(['1. Вырежьте перед и спину.', '2. Положите между ними палочку, трубочку или карандаш.', '3. Склейте. К рукавам и подолу можно добавить нитки или полоски бумаги,', '    получится пышная солома.'], 16, 226, 5.6, 10)), sheet(P, naklV(SPINA, 8, 8, 194, m, 2.2, 0.8) + text('спина', 105, 222, 6, 's'))],
  gotov: (m) => [det('M47 60H53V150H47Z', DEREVO, m, 1) + nakl('chuchelo', m, 2.4, 1.3), [-3, 0, 106, 146]],
};
export const malenkie = {
  listy: (m) => [sheet(P, Array.from({ length: 12 }, (_, i) => naklV(i % 2 ? SPINA : 'chuchelo', 13 + (i % 4) * 47, 10 + Math.floor(i / 4) * 80, 43, m, 4, 0.4)).join('') + Array.from({ length: 6 }, (_, i) => text('перед и спина', 34.5 + 23.5 + (i % 2) * 94, 62 + Math.floor(i / 2) * 80, 4, 's')).join('') + kak(['Вырежьте пару, вложите шпажку или зубочистку и склейте.', 'Воткните в стопку блинов, в горшок с цветком или в кекс.'], 16, 264, 5.4, 9))],
  gotov: (m) => [[[16, 26, -8], [50, 12, 0], [84, 26, 8]].map(([x, y, a]) => at(x, y, det('M-1.400 20H1.400V76H-1.400Z', DEREVO, m, 0.5) + at(-21, -4, nakl('chuchelo', m, 3, 2), 0, 0.42), a)).join('') + at(50, 118, ris('bliny', -44, -44, 88, m, 1)), [-12, 0, 124, 162]],
};

/* Одевалка: кукла в рубахе и четыре наряда с язычками. Единицы — как в рисунке, 100 × 100. */
const RUBAHA = { shagi: [['', CH[0][1], CH[0][2]], ['', na('M43 36H57L59.500 50L71 83Q50 89 29 83L40.500 50Z', BEL)], ['', na(para('M57 37C66 36 74 36.500 80 37V46.500C73 48 66 48.500 59.500 48Z'), BEL), CH[2][2]], ['', na('M50 4.500C61.500 4.500 68 13 67 24C66.500 31 61 36 50 36C39 36 33.500 31 33 24C32 13 38.500 4.500 50 4.500Z', RUSYY), na(S('50 10, 59 13, 62 22.500, 57.500 31.500, 50 34'), KREM)], CH[4], ['', liniya('M44 40Q50 45 56 40', KRAS), ch(goroh([[50, 47], [50, 53], [50, 59]], 1.1), KRAS), liniya('M31 79Q50 85 69 79', KRAS)]] };
const yaz = (x, y, a) => at(x, y, `<path d="M-3 .5V-6.500H3V.5" fill="#fff" ${o(0.45)}/>${sgib('M-3 0H3')}`, a);
const SARAFAN = 'M42.500 35.500H57.500C66 34 74 35 80.500 36V47.500C73 49 66 50 60.600 49.500L79 86Q50 94.500 21 86L39.400 49.500C34 50 27 49 19.500 47.500V36C26 35 34 34 42.500 35.500Z';
const YUBKA = 'M42.500 35.500H57.500L60.600 49.500L79 86Q50 94.500 21 86L39.400 49.500Z';
const PLATOK = 'M50 1.500C65 1.500 73 12.500 71 25C70 32.500 63.500 38.500 50 40C36.500 38.500 30 32.500 29 25C27 12.500 35 1.500 50 1.500Z';
const DYRA = S('50 11, 58 14, 60.800 22.500, 56.500 30.500, 50 32.800');
const cvetochek = (x, y, r, c, m) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${f(x + r * 0.62 * Math.sin((a * Math.PI) / 180))}" cy="${f(y - r * 0.62 * Math.cos((a * Math.PI) / 180))}" r="${f(r * 0.42)}" fill="${cv(m, c)}" ${o(0.3)}/>`).join('') + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.34)}" fill="${cv(m, ZHEL)}" ${o(0.3)}/>`;
/** [юбка, рукава, платок, узор юбки, узор платка, кайма] */
const NARYADY = [
  [KRAS, BEL, SIN, (m) => uzor(YUBKA, [30, 58, 72, 74], 9, (x, y) => tochka(x, y, 1.3, ZHEL, m, 0.3)), (m, x, y) => tochka(x, y, 1.5, BEL, m, 0.3), [ZHEL, KRAS]],
  [SIN, '#fff3d6', ZHEL, (m) => [[43, 60], [57, 60], [36, 71], [50, 70], [64, 71]].map(([x, y]) => cvetochek(x, y, 4, BEL, m)).join(''), (m, x, y) => cvetochek(x, y, 2.6, KRAS, m), [BEL, SIN]],
  [ZEL, '#ffe3ea', KRAS, (m) => [[43, 60], [57, 60], [36, 71], [50, 70], [64, 71]].map(([x, y]) => serdce(x, y, 3.4, KRAS, m, 0.3)).join(''), (m, x, y) => tochka(x, y, 1.5, ZHEL, m, 0.3), [ORANZH, BEL]],
  null,
];
const RAZBROS = [[38, 8], [50, 5.5], [62, 8], [33.5, 17], [66.500, 17], [34.500, 28], [65.500, 28]];
const sarafanF = (q, m) => `<path d="${SARAFAN}" fill="${cv(m, q?.[1] ?? BEL)}" ${o(0.6)}/>` + det(YUBKA, q?.[0] ?? BEL, m, 0.6) + (q ? klip(YUBKA, q[3](m) + det('M20 77Q50 85.500 80 77V95H20Z', q[5][0], m, 0.5) + [27, 35, 43, 50.300, 57.500, 65, 73].map((x) => det(romb(x, 84.500 + (1 - ((x - 50) / 29) ** 2) * 2.600 - 1, 2.400, 2.900), q[5][1], m, 0.35)).join('') + det('M36 49.500Q50 53 64 49.500V55Q50 58.500 36 55Z', q[5][0], m, 0.5)) + [-1, 1].map((s) => det(`M${50 + s * 26} 35.600V48.300H${50 + s * 30.500}V36Z`, q[0], m, 0.5)).join('') : lin('M39.400 49.500Q50 53 60.600 49.500M24 79Q50 87 76 79', 0.45)) + lin(YUBKA, 0.6);
const platokF = (q, m) => `<path d="${PLATOK}${DYRA}" fill="${cv(m, q?.[2] ?? BEL)}" fill-rule="evenodd" ${o(0.6)}/>` + (q ? RAZBROS.map(([x, y]) => q[4](m, x, y)).join('') : '') + [-1, 1].map((s) => `<g transform="translate(50 38) scale(${s} 1)">${det('M1 0C8 0 13 5 14 12L7 9.500L3 14L0 2Z', q?.[2] ?? BEL, m, 0.6)}</g>`).join('') + det(krug(50, 38, 2.800), q?.[2] ?? BEL, m, 0.6);
const naryad = (q, m) => [yaz(69, 35, 0) + yaz(31, 35, 0) + sarafanF(q, m), yaz(50, 1.500, 0) + yaz(28.800, 20, -90) + yaz(71.200, 20, 90) + platokF(q, m)];
export const odevalka = {
  listy: (m) => {
    const ryad = (q, y, k = 1.42) => { const [s, p] = naryad(q, m); return at(4 - 19 * k + 6, y - 28 * k, s, 0, k) + at(118 - 22 * k, y + 8, p, 0, k); };
    return [sheet(P, text('Одень Масленицу', 105, 18, 9) + naklV(RUBAHA, 34, 30, 142, m, 2.4, 0.7) + ryad(NARYADY[3], 186) + text('этот наряд придумай сам', 105, 282, 4.6, 's')), sheet(P, [0, 1, 2].map((i) => ryad(NARYADY[i], 12 + i * 92)).join(''))];
  },
  gotov: (m) => [nakl(RUBAHA, m, 2.400, 1) + sarafanF(NARYADY[2], m) + platokF(NARYADY[2], m), [-4, -2, 108, 104]],
};

/* Кукла с юбкой-гармошкой */
const VERH = { shagi: [['', CH[1][1], na('M42.500 36H57.500L61.500 56H38.500Z', KRAS)], CH[2], CH[3], CH[4], ['', na('M38.700 51.500Q50 55 61.300 51.500L62.300 57Q50 60.500 37.700 57Z', ZHEL), CH[5][6]]] };
const POLOSY = [[0, 9, KRAS], [9, 8, 'lenta'], [17, 24, KRAS], [41, 6, SIN], [47, 20, ORANZH], [67, 14, 'lenta2'], [81, 9, KRAS]];
const yubkaL = (w, h, m) => POLOSY.map(([y, d, c]) => (c.startsWith('lenta') ? lenta(0, (y * h) / 90, w, (d * h) / 90, m, ZHEL, c === 'lenta' ? SIN : KRAS) : det(`M0 ${f((y * h) / 90)}H${w}V${f(((y + d) * h) / 90)}H0Z`, c, m, 0.5) + (d > 15 ? Array.from({ length: Math.round(w / 12) }, (_, i) => cvetochek(6 + i * 12 * (w / 12 / Math.round(w / 12)), ((y + d / 2) * h) / 90, 3.800, d > 20 ? BEL : KRAS2, m)).join('') : ''))).join('');
const veer = (m, x, y, r1, r2, a, n) => { const t = (r, u) => [x + r * Math.sin(u), y + r * Math.cos(u)]; const u = (i) => ((-a + (2 * a * i) / n) * Math.PI) / 180; return Array.from({ length: n }, (_, i) => { const rr = (j) => (j % 2 ? r2 : r2 * 0.95); const kus = (q1, q2) => put([t(r1 + (rr(i) - r1) * q1, u(i)), t(r1 + (rr(i + 1) - r1) * q1, u(i + 1)), t(r1 + (rr(i + 1) - r1) * q2, u(i + 1)), t(r1 + (rr(i) - r1) * q2, u(i))]); return POLOSY.map(([yy, d, c]) => det(kus(yy / 90, (yy + d) / 90), c.startsWith('lenta') ? ZHEL : c, m, 0.35)).join('') + (i % 2 && m === C ? `<path d="${kus(0, 1)}" fill="#3b2f1c" opacity=".14"/>` : '') + lin(kus(0, 1), 0.6); }).join(''); };
export const garmoshkaKukla = {
  listy: (m) => [sheet(P, naklV(VERH, 22, 6, 166, m, 2.2, 0.8) + at(10, 118, yubkaL(190, 118, m) + lin('M0 0H190V118H0Z', 0.7) + sgib(Array.from({ length: 15 }, (_, i) => `M${f((i + 1) * 11.875)} 0V118`).join(''))) + kak(['1. Вырежьте верх куклы и юбку.', '2. Сложите юбку гармошкой по пунктиру: вперёд, назад, вперёд, назад.', '3. Верхний край сожмите и приклейте сзади к поясу, низ расправьте веером.'], 14, 250, 5.4, 9))],
  gotov: (m) => [veer(m, 50, 38, 16, 62, 33, 14) + nakl(VERH, m, 0, 1.1), [2, 0, 96, 102]],
};

/* Кукла-конус */
const KON = 93;
const konusP = (m) => { const d = `M${105 - KON} 14a${KON} ${KON} 0 0 0 ${2 * KON} 0Z`; const kol = (r1, r2, c) => `<path d="M${105 - r2} 14a${r2} ${r2} 0 0 0 ${2 * r2} 0H${105 + r1}a${r1} ${r1} 0 0 1 ${-2 * r1} 0Z" fill="${cv(m, c)}" ${o(0.5)}/>`; const p = (r, a) => [105 + r * Math.cos((a * Math.PI) / 180), 14 + r * Math.sin((a * Math.PI) / 180)]; return `<path d="M108 14L114 5.500H192L${105 + KON} 14Z" fill="#fff" ${o(0.5)}/>` + text('клей', 154, 11.400, 3.6, 's') + det(d, KRAS, m, 0.7) + klip(d, kol(74, 90, ZHEL) + Array.from({ length: 15 }, (_, i) => at(...p(82, 6 + i * 12), det(romb(0, 0, 4.600, 5.200), KRAS, m, 0.4), 6 + i * 12 - 90)).join('') + Array.from({ length: 8 }, (_, i) => at(...p(56, 11.250 + i * 22.500), cvetochek(0, 0, 7, BEL, m))).join('') + kol(36, 41, SIN) + kol(24, 27, ZHEL)) + lin(d, 0.8); };
const GOLOVA = { shagi: [['', CH[1][1]], CH[3], CH[4], ['', CH[5][6]]] };
const ZATYLOK = { shagi: [['', { ...CH[3][1], pod: false }], ['', na('M30.300 26C37 34.500 63 34.500 69.700 26C68 38 59.500 48 50 54C40.500 48 32 38 30.300 26Z', SIN), ch(goroh([[38, 9], [50, 6], [62, 9], [33.500, 18], [66.500, 18], [44, 16], [56, 16], [50, 24], [40, 37], [50, 36], [60, 37], [50, 46]]), BEL)]] };
const RUKI = { shagi: [['', na('M20 36.500C30 35 40 35 50 36C60 35 70 35 80 36.500V47C70 49 60 49 50 48.500C40 49 30 49 20 47Z', BEL)], ['', CH[2][2], CH[2][3]]] };
export const konus = {
  listy: (m) => [sheet(P, konusP(m) + naklV(GOLOVA, -10, 110, 126, m, 2.600, 0.7) + naklV(ZATYLOK, 53, 110, 126, m, 2.600, 0.7) + at(18, 142, `<g transform="scale(1.74 1.5)">${nakl(RUKI, m, 1.800, 0.45)}</g>`) + kak(['1. Вырежьте все детали.', '2. Сверните сарафан кульком и склейте по клапану.', '3. Руки приклейте сзади к верхушке.', '4. Голову склейте из двух половинок так, чтобы верхушка осталась внутри.'], 14, 246, 5.2, 9))],
  gotov: (m) => [(m === C ? '<ellipse cx="50" cy="100" rx="36" ry="7" fill="#24425c" opacity=".16"/>' : '') + nakl(RUKI, m, 0, 1.1) + det('M50 34L84 94Q50 108 16 94Z', KRAS, m, 1.1) + klip('M50 34L84 94Q50 108 16 94Z', det('M10 81Q50 96 90 81V92Q50 108 10 92Z', ZHEL, m, 0.8) + [24, 37, 50, 63, 76].map((x) => det(romb(x, 97 - ((x - 50) / 34) ** 2 * 9 - 0.500, 3.400, 4), KRAS, m, 0.6)).join('') + [[40, 73], [60, 73], [50, 60]].map(([x, y]) => cvetochek(x, y, 6, BEL, m)).join('')) + lin('M50 34L84 94Q50 108 16 94Z', 1.1) + nakl(GOLOVA, m, 0, 1.1), [0, 0, 100, 108]],
};

/* ---------- Лица для чучела: круг радиусом 50 ---------- */
const resnicy = (x, y, r, s, n = 3) => lin(Array.from({ length: n }, (_, i) => { const a = ((-150 + (i + (s > 0 ? 5 - n : 0)) * 28) * Math.PI) / 180; const [c, q] = [Math.cos(a), Math.sin(a)]; return `M${f(x + r * c)} ${f(y + r * 1.15 * q)}L${f(x + (r + 4.200) * c)} ${f(y + (r + 4.200) * 1.150 * q)}`; }).join(''), 1.3);
const glazO = (x, y, r, m, c) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * 1.15)}" fill="#fff" ${o(1.1)}/><circle cx="${x}" cy="${f(y + r * 0.15)}" r="${f(r * 0.68)}" fill="${cv(m, c)}" ${o(0.8)}/><circle cx="${x}" cy="${f(y + r * 0.15)}" r="${f(r * 0.34)}" fill="#222"/><circle cx="${f(x - r * 0.24)}" cy="${f(y - r * 0.18)}" r="${f(r * 0.2)}" fill="#fff"/>` + resnicy(x, y, r, Math.sign(x));
const glazZ = (x, y, r) => lin(`M${f(x - r)} ${f(y + r * 0.4)}Q${x} ${f(y - r * 1.1)} ${f(x + r)} ${f(y + r * 0.4)}`, 1.8) + lin([-0.95, -0.35, 0.35, 0.95].map((q) => `M${f(x + q * r)} ${f(y + r * 0.4 - (1 - q * q) * r * 0.75)}L${f(x + q * r * 1.35)} ${f(y - r * 0.1 - (1 - q * q) * r * 0.95)}`).join(''), 1);
const brovi = (y, h = 5) => lin(`M-27 ${y}Q-18 ${y - h} -10 ${y - 1}M27 ${y}Q18 ${y - h} 10 ${y - 1}`, 2);
const shcheki = (m, r = 8.500, c = '#f58a83') => [-1, 1].map((s) => `<circle cx="${s * 28}" cy="13" r="${r}" fill="${cv(m, c)}"${m === C ? '' : ` ${o(0.8)}`}/>`).join('');
const nos = lin('M-1 1Q-5 9 1.500 9.500', 1.4);
const ROT = {
  smeh: (m) => det('M-17 17Q0 21 17 17Q14 36 0 36Q-14 36 -17 17Z', '#b3283c', m, 1.1) + klip('M-17 17Q0 21 17 17Q14 36 0 36Q-14 36 -17 17Z', det('M-18 14H18V22.500Q0 26 -18 22.500Z', BEL, m, 0.7) + det('M-11 40Q0 24 11 40Z', '#ff8f9d', m, 0.7)) + lin('M-17 17Q0 21 17 17Q14 36 0 36Q-14 36 -17 17Z', 1.1),
  ulybka: (m) => det('M-19 18Q0 28 19 18Q12 34 0 34Q-12 34 -19 18Z', KRAS, m, 1.1),
  bantik: (m) => det('M0 22C-4 17 -10 19 -13 23C-9 31 -4 33 0 33C4 33 9 31 13 23C10 19 4 17 0 22Z', KRAS, m, 1.1) + lin('M-13 23Q0 27 13 23', 0.9),
  zuby: (m) => det('M-16 18Q0 22 16 18Q12 33 0 33Q-12 33 -16 18Z', '#b3283c', m, 1.1) + det('M-5 20.200V26H5V20.200Q0 20.700 -5 20.200Z', BEL, m, 0.7) + lin('M0 20.500V26', 0.7),
};
const vesnushki = (m) => [[-22, 5], [-17, 8], [-26, 4], [22, 5], [17, 8], [26, 4]].map(([x, y]) => tochka(x, y, 1.1, '#c98a35', m, 0.4)).join('');
const volosy = (m, vidV) => klip(krug(0, 0, 50), vidV === 'chyolka' ? det('M-54 -10C-44 -14 -40 -18 -38 -24C-30 -18 -22 -18 -16 -23C-10 -18 0 -17 6 -22C12 -17 22 -17 28 -22C34 -18 44 -14 54 -10V-54H-54Z', RUSYY, m, 1.1) : det('M-54 -2C-36 -10 -14 -20 0 -36C14 -20 36 -10 54 -2V-54H-54Z', RUSYY, m, 1.1) + lin('M0 -36V-52M-12 -29Q-28 -34 -36 -44M12 -29Q28 -34 36 -44', 0.8));
const LICA = {
  vesyolaya: ['Весёлая', 'смеётся, глаза открыты', (m) => volosy(m) + brovi(-17) + glazO(-17, -4, 7.500, m, SIN) + glazO(17, -4, 7.500, m, SIN) + ROT.smeh(m)],
  dobraya: ['Добрая', 'улыбается, глаза закрыты', (m) => volosy(m) + brovi(-15) + glazZ(-18, -2, 8.500) + glazZ(18, -2, 8.500) + ROT.ulybka(m)],
  podmigivaet: ['Подмигивает', 'один глаз подмигивает', (m) => volosy(m, 'chyolka') + brovi(-16) + glazO(-17, -3, 7.500, m, ZEL) + glazZ(18, -2, 8.500) + vesnushki(m) + ROT.ulybka(m)],
  krasavica: ['Красавица', 'губы бантиком, длинные ресницы', (m) => volosy(m) + brovi(-18, 6) + glazO(-17, -4, 8, m, '#8a5632') + glazO(17, -4, 8, m, '#8a5632') + ROT.bantik(m)],
  konopatushka: ['Конопатушка', 'веснушки и два зуба', (m) => volosy(m, 'chyolka') + brovi(-16) + glazO(-16, -3, 7, m, ZEL) + glazO(16, -3, 7, m, ZEL) + vesnushki(m) + ROT.zuby(m)],
};
const licoF = (ris5) => ({ x: -51, y: -51, w: 102, h: 102, risunok: (m, lw) => `<circle r="50" fill="${cv(m, KREM)}"/>${ris5 ? shcheki(m) + nos + ris5(m) : volosy(m)}<circle r="50" fill="none" ${o(Math.max(lw, 0.6))}/>` });
const licoList = (fig, m, slova) => sheet(P, vpisat(fig, 9, 9, 192, 192, m, 0.9) + kak(slova, 105, 224, 5.8, 10.5, 'c'));
const LIC_SLOVA = ['Лицо 19 см. Вырежьте по кругу.', 'Приклейте на набитый соломой мешочек, на пакет или на картон.', 'Сверху повяжите платок так, чтобы край лица был под ним.', 'Маленькие лица и лицо 38 см — на странице «Поделки на Масленицу».'];
export const lica = {
  ...Object.fromEntries(Object.entries(LICA).map(([id, [name, alt, r]]) => [id, { name, alt: `Лицо для чучела Масленицы: ${alt}`, listy: (m) => [licoList(licoF(r), m, LIC_SLOVA)], fig: licoF(r) }])),
  razmery: { name: 'Разные размеры, 3–10 см', alt: 'Лица для кукол Масленицы разных размеров, от 3 до 10 см', listy: (m) => [sheet(P, [['vesyolaya', 12, 10, 100], ['krasavica', 118, 10, 80], ['dobraya', 12, 118, 70], ['podmigivaet', 88, 118, 60], ['konopatushka', 154, 118, 46], ['vesyolaya', 12, 198, 50], ['dobraya', 68, 198, 40], ['krasavica', 114, 198, 40], ['podmigivaet', 160, 198, 40], ['konopatushka', 12, 254, 30], ['vesyolaya', 48, 254, 30], ['krasavica', 84, 254, 30], ['dobraya', 120, 254, 30], ['podmigivaet', 156, 254, 30]].map(([id, x, y, d]) => vpisat(licoF(LICA[id][2]), x, y, d, d, m, 0.5) + text(`${d / 10} см`.replace('.', ','), x + d / 2, y + d + 4.600, 3.600, 's')).join(''))], kart: (m) => [[2, 4, 56, 'vesyolaya'], [58, 10, 38, 'krasavica'], [8, 62, 32, 'podmigivaet'], [44, 56, 26, 'dobraya'], [74, 60, 20, 'konopatushka']].map(([x, y, d, id]) => vpisat(licoF(LICA[id][2]), x, y, d, d, m, 0.8)).join('') },
  bolshoe: { name: 'Большое, 38 см, 4 листа', alt: 'Большое лицо для чучела Масленицы, 38 см, из четырёх листов А4', listy: (m) => izChetyryoh(licoF(LICA.vesyolaya[2]), m, 1.2), na4: licoF(LICA.vesyolaya[2]) },
  pustoe: { name: 'Пустое: нарисуй сам', alt: 'Лицо для чучела Масленицы: круг с чёлкой, глаза и улыбку рисуют сами', bez: true, listy: () => [licoList(licoF(null), 'chb', ['Нарисуйте глаза, нос, улыбку и румянец.', 'Лицо можно собрать из пуговиц, ниток и кусочков ткани.'])], fig: licoF(null) },
};

/* ---------- Солнышко ---------- */
const luchi = (n, p, a0 = 0) => Array.from({ length: n }, (_, i) => povernut(p, a0 + (i * 360) / n));
const licoS = (k) => (m, lw) => [-8, 8].map((x) => `<circle cx="${x * k}" cy="${-3 * k}" r="${2.900 * k}" fill="#222"/><circle cx="${(x - 0.9) * k}" cy="${-4 * k}" r="${k}" fill="#fff"/>`).join('') + [-14.500, 14.500].map((x) => `<ellipse cx="${x * k}" cy="${4.500 * k}" rx="${3.800 * k}" ry="${2.800 * k}" fill="${cv(m, '#ff9d6b')}"${m === C ? '' : ` ${o(lw * 0.7)}`}/>`).join('') + lin(`M${-8 * k} ${4.500 * k}Q0 ${14 * k} ${8 * k} ${4.500 * k}`, lw * 1.2);
const solnceF = (sloiL, r = 23) => figura({ tela: [...sloiL.flatMap(([t, c]) => t.map((q) => ({ d: put(q), c }))), { d: put(krugT(0, 0, r)), c: ZHEL, sverhu: licoS(r / 23) }] });
export const SOLNCE = {
  ostroe: ['С острыми лучами', solnceF([[luchi(12, skruglit([[-7, -18], [0, -40], [7, -18]], 1.500), 15), ORANZH], [luchi(12, skruglit([[-6, -20], [0, -50], [6, -20]], 1.500)), KRAS]])],
  lepestki: ['С круглыми лучами', solnceF([[luchi(10, ovalT(6.600, 13, 0, -28), 18), KRAS2], [luchi(10, ovalT(7.200, 16, 0, -33)), ORANZH]])],
  volny: ['С лучами-язычками', solnceF([[luchi(11, skruglit([[-8, -17], ...Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 9; return [-8 + 8 * t + 5 * Math.sin(Math.PI * t * 1.250), -17 - 33 * t]; }), ...Array.from({ length: 9 }, (_, i) => { const t = 1 - (i + 1) / 9; return [8 - 8 * t + 5 * Math.sin(Math.PI * t * 1.250), -17 - 33 * t]; })], 1.200)), ORANZH]])],
};
const malyeS = (m) => sheet(P, Array.from({ length: 12 }, (_, i) => vpisat(SOLNCE[['ostroe', 'lepestki', 'volny'][i % 3]][1], 11 + (i % 3) * 64, 9 + Math.floor(i / 3) * 69, 60, 65, m, 0.5)).join(''));
const VYS = 50;
const zubcy = (w, n) => { const q = w / n; return `M0 ${VYS}V9${Array.from({ length: n / 2 }, (_, i) => `L${f((2 * i + 1) * q)} 0L${f((2 * i + 2) * q)} 9`).join('')}V${VYS}Z`; };
const garmL = (i, m) => { const d = zubcy(190, 20); return `<path d="M190 14L196 17V${VYS - 3}L190 ${VYS}Z" fill="#fff" ${o(0.45)}/>` + klej(194.300, 34, -90, 3) + det(d, i === 1 ? ORANZH : ZHEL, m, 0.7) + klip(d, `<path d="M0 ${VYS - 18}H190V${VYS + 1}H0Z" fill="${cv(m, i === 1 ? ZHEL : ORANZH)}" ${o(0.5)}/>` + Array.from({ length: 10 }, (_, j) => det(romb(9.500 + j * 19, 22, 3.200, 6), KRAS, m, 0.4)).join('')) + lin(d, 0.7) + sgib(Array.from({ length: 19 }, (_, j) => `M${f((j + 1) * 9.500)} ${j % 2 ? 9 : 0}V${VYS}`).join('')); };
const licoK = (x, y, r, m) => at(x, y, det(krug(0, 0, 23), ZHEL, m, 0.7) + licoS(1)(m, 0.8) + `<circle r="21" fill="none" stroke="${m === C ? ORANZH : '#222'}" stroke-width=".7" stroke-dasharray="1.500 1.800"/>`, 0, r / 23);
const rozetka = (m) => { const n = 30; const t = (r, i) => { const a = (i * Math.PI) / n; return [50 + r * Math.sin(a), 50 - r * Math.cos(a)]; }; return Array.from({ length: 2 * n }, (_, i) => { const rr = (j) => (j % 2 ? 40 : 47); return det(put([[50, 50], t(rr(i), i), t(rr(i + 1), i + 1)]), [ZHEL, ORANZH, ZHEL][Math.floor(i / 20)], m, 0.4) + (m === C && i % 2 ? `<path d="${put([[50, 50], t(rr(i), i), t(rr(i + 1), i + 1)])}" fill="#7a4a10" opacity=".16"/>` : ''); }).join('') + licoK(50, 50, 21, m); };
const ladonS = (x, y, a, k, c, m, lw) => at(x, y, `<g fill="#222" stroke="#222" stroke-width="${f(lw * 2)}" stroke-linejoin="round">${RUKA.map((d) => `<path d="${d}"/>`).join('')}</g><g fill="${cv(m, c)}">${RUKA.map((d) => `<path d="${d}"/>`).join('')}</g>`, a, k);
export const solnyshko = {
  garmoshka: { name: 'Солнышко-гармошка', alt: 'Солнышко из бумаги гармошкой: полоски с лучами и лицо, шаблон', listy: (m) => [sheet(P, [0, 1, 2].map((i) => at(7, 9 + i * 54, garmL(i, m))).join('') + licoK(62, 199, 26, m) + licoK(148, 199, 26, m) + kak(['1. Вырежьте полоски вместе с зубчиками и сложите гармошкой по пунктиру.', '2. Склейте все три в кольцо. Прижмите его к столу: верх раскроется кругом.', '3. С двух сторон приклейте лица и положите сверху книгу, пока сохнет клей.', '4. Добавьте нитку или палочку.'], 12, 240, 4.900, 9))], kart: rozetka },
  ladoshki: { name: 'Солнышко из ладошек', alt: 'Солнышко из ладошек: лицо и шаблоны ладошек-лучей', listy: (m) => [sheet(P, licoK(105, 108, 72, m) + kak(['1. Вырежьте лицо солнышка.', '2. Обведите ладошку ребёнка на жёлтой бумаге 8–10 раз', '    или возьмите готовые со второго листа.', '3. Приклейте ладошки сзади по кругу, пальчиками наружу.'], 20, 214, 6, 11)), sheet(P, [[67, 72, ZHEL], [162, 72, ORANZH], [67, 194, ORANZH], [162, 194, ZHEL]].map(([x, y, c]) => ladonS(x, y, 0, 1.150, c, m, 0.5)).join('') + text('Печатайте два раза: получится восемь лучей.', 105, 266, 5, 's'))], kart: (m) => Array.from({ length: 9 }, (_, i) => { const a = i * 40; const r = (a * Math.PI) / 180; return ladonS(50 + 29 * Math.sin(r), 50 - 29 * Math.cos(r), a, 0.3, i % 2 ? ORANZH : ZHEL, m, 1.900); }).join('') + licoK(50, 50, 21, m) },
};
export const solnceShablon = {
  ...Object.fromEntries(Object.entries(SOLNCE).map(([id, [name, fig]]) => [id, { name, alt: `Солнышко из бумаги ${name.toLowerCase()}, шаблон на весь лист`, listy: (m) => [krupno(fig, m)], fig }])),
  malenkie: { name: 'Двенадцать маленьких', alt: 'Двенадцать маленьких солнышек на листе, шаблон для вырезания', listy: (m) => [malyeS(m)] },
  bolshoe: { name: 'Большое на стену, 4 листа', alt: 'Большое солнце на стену к Масленице, шаблон из четырёх листов', listy: (m) => izChetyryoh(SOLNCE.ostroe[1], m), na4: SOLNCE.ostroe[1] },
  kontury: { name: 'Только контур, 3 листа', alt: 'Контур солнышка для вырезания: три вида лучей', bez: true, listy: () => Object.values(SOLNCE).map(([, fig]) => krupno(fig, 'kontur')), fig: SOLNCE.ostroe[1], figM: 'kontur' },
  razmery: { name: 'Разные размеры', alt: 'Солнышко разных размеров: шаблон для вырезания', bez: true, listy: () => [razmery(SOLNCE.ostroe[1], [[120, 60], [90, 80], [40, 30, 20]], 'kontur')] },
};

/* ---------- Аппликации по номерам ---------- */
/** Точки контура без дуг: M, L, H, V, C, Q. Только первый кусок. */
const tochkiD = (d, n = 7) => { const p = []; let [x, y] = [0, 0]; for (const [, c, s] of perenos(d, 0, 0).matchAll(/([MLCQZ])([^A-Z]*)/g)) { if (c === 'Z') break; const v = (s.match(/-?\d*\.?\d+/g) ?? []).map(Number); const sh = { M: 2, L: 2, Q: 4, C: 6 }[c]; for (let i = 0; i < v.length; i += sh) { const q = [x, y, ...v.slice(i, i + sh)]; if (sh === 2) p.push([q[2], q[3]]); else for (let j = 1; j <= n; j++) { const [t, u] = [j / n, 1 - j / n]; p.push([0, 1].map((k) => (sh === 4 ? u * u * q[k] + 2 * u * t * q[2 + k] + t * t * q[4 + k] : u ** 3 * q[k] + 3 * u * u * t * q[2 + k] + 3 * u * t * t * q[4 + k] + t ** 3 * q[6 + k]))); } [x, y] = q.slice(-2); } } return p; };
/** Деталь из рисунка: K — во сколько раз крупнее, X, Y — где на основе ноль рисунка. Рисунок поверх — в единицах рисунка. */
const izR = (K, X, Y) => (n, d, c, sverhu, sdvig, eshcho = []) => { const p = Array.isArray(d) ? d : tochkiD(d); const b = razmer(p); const [u, v] = [b.x + b.w / 2, b.y + b.h / 2]; const sdv = (t) => t.map(([x, y]) => [(x - u) * K, (y - v) * K]); return [n, Array.isArray(p[0][0]) ? p.map(sdv) : sdv(p), c, [[X + u * K, Y + v * K], ...eshcho.map(([du, dv, a]) => [X + (u + du) * K, Y + (v + dv) * K, a])], sverhu && ((m) => `<g transform="scale(${K}) translate(${f(-u)} ${f(-v)})">${sverhu(m)}</g>`), sdvig]; };
const licoCh = (m) => `<g transform="scale(1)">${vid({ shagi: [CH[4]] }, m, 0.5)}</g>`;
const lepest = (x, y, r, n = 5) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n; return ovalT(r * 0.42, r * 0.42, x + r * 0.58 * Math.sin(a), y - r * 0.58 * Math.cos(a)); });
const SNEG = [NEBO, '#ffffff', 222];
const STENA = ['#fff3d6', '#e9c79c', 212];
const oblachko = (x, y, k, m) => at(x, y, det('M-22 8C-34 8 -34 -8 -20 -8C-18 -20 0 -22 4 -12C14 -20 26 -10 22 -2C32 -2 32 8 22 8Z', BEL, m, 0.6), 0, k);
const par = (x, y) => lin(`M${x} ${y}Q${x - 6} ${y - 8} ${x} ${y - 14}T${x} ${y - 28}`, 0.9);
const APPL = (() => {
  const c = izR(1.62, 24, 62); const b = izR(1.36, 37, 92); const s = izR(1.62, 28, 72); const t = izR(1.44, 33, 98); const p = izR(1.62, 18, 74);
  const oval6 = (x, y, a, q) => ovalT(a, q, x, y);
  return {
    chuchelo: { name: 'Чучело Масленицы', fon: SNEG, osnova: (m) => det('M101 80H109V246H101Z', DEREVO, m, 0.6) + det('M36 125H174V132H36Z', DEREVO, m, 0.6) + at(172, 78, det(krug(0, 0, 11), ZHEL, m, 0.6)) + oblachko(42, 82, 0.8, m), det: [
      c(1, 'M81 38L92 31.500L89.500 36.500L98 36L92.500 40L99 43L92 44L96 50L88 47.500L81 46Z', SOLOMA), c(1, tochkiD('M81 38L92 31.500L89.500 36.500L98 36L92.500 40L99 43L92 44L96 50L88 47.500L81 46Z').map(([x, y]) => [100 - x, y]), SOLOMA),
      c(2, 'M42.500 36H57.500L60.500 50L78 85Q50 93 22 85L39.500 50Z', KRAS, undefined, [0, -10]),
      c(3, 'M58 36C66 34.500 74 35.500 80 36.500V47C73 48.500 66 49.500 60.200 49Z', BEL), c(3, tochkiD('M58 36C66 34.500 74 35.500 80 36.500V47C73 48.500 66 49.500 60.200 49Z').map(([x, y]) => [100 - x, y]), BEL),
      c(4, 'M26.500 76Q50 83.500 73.500 76L78 85Q50 93 22 85Z', ZHEL, (m) => [[31, 82.300], [40.500, 84.700], [50, 85.500], [59.500, 84.700], [69, 82.300]].map(([x, y]) => det(romb(x, y, 2.800, 3.200), KRAS, m, 0.35)).join('')),
      c(5, 'M50 2.500C64 2.500 72 13 70 25C69 32 63 37.500 50 39C37 37.500 31 32 30 25C28 13 36 2.500 50 2.500Z', SIN, (m) => RAZBROS.map(([x, y]) => tochka(x, y + 0.5, 1.5, BEL, m, 0.3)).join(''), [0, -24]),
      c(6, ovalT(12, 12, 50, 22), KREM, licoCh, [0, 4]),
      c(7, 'M50 34C53 34 54 36 53 38C60 38 65 43 66 50L58 47.500L53 53L50 41L47 53L42 47.500L34 50C35 43 40 38 47 38C46 36 47 34 50 34Z', SIN),
      c(8, lepest(42, 67, 5.6), BEL, (m) => det(krug(42, 67, 1.800), ZHEL, m, 0.35), [0, 0], [[16, 0]]),
    ] },
    bliny: { name: 'Блины на тарелке', fon: STENA, osnova: () => par(80, 126) + par(105, 118) + par(130, 126), det: [
      b(1, 'M8 71C14 88 34 93 50 93C66 93 86 88 92 71Z', GOL, (m) => lin('M24 82Q50 90 76 82', 0.5) + [32, 44, 56, 68].map((x) => tochka(x, 87.500 - ((x - 50) / 20) ** 2 * 1.200, 1.200, SIN, m, 0.3)).join(''), [0, 6]),
      b(2, oval6(50, 70, 45, 13), BEL, undefined, [0, 11]),
      b(3, oval6(50, 63, 31, 10.500), BLIN2, undefined, [0, 12], [[-1.2, -8], [1, -16], [-0.6, -24]]),
      b(4, 'M27 38C30 32 42 32.500 50 32C60 31.500 73 33 73.500 38.500C74 42 71 43 70.500 48C70 52.500 65.500 52.500 65.300 48C65 44.500 61 45 59.500 46C57.500 47.500 58 52 57.500 58C57 62.500 52 62.500 51.500 58C51 52 50 48 46.500 47.300C43 47 43 50 42.500 53C41.500 56.500 37.300 56 37.300 52C37.300 46 27 45 27 38Z', KRAS, undefined, [-24, -8]),
      b(5, '41.500 28, 51 24, 59.500 27.500, 59.500 33.500, 50 38, 41.500 34'.split(',').map((q) => q.trim().split(' ').map(Number)), ZHEL, () => lin('M41.500 28L50 32L59.500 27.500M50 32V38', 0.6), [0, 1]),
    ] },
    samovar: { name: 'Самовар с чашкой', fon: STENA, osnova: () => par(101, 82) + lin(krug(179, 201, 7), 1.2), det: [
      s(1, 'M66 35C78 28 88 38 82 48C78 54 70 53 66 49.500L68.500 45C72 48 76.500 47 78 44C80 40 74 36.500 68 41Z', '#8a5632'), s(1, tochkiD('M66 35C78 28 88 38 82 48C78 54 70 53 66 49.500L68.500 45C72 48 76.500 47 78 44C80 40 74 36.500 68 41Z').map(([x, y]) => [90 - x, y]), '#8a5632'),
      s(2, [[33.5, 8], [56.5, 8], [56.5, 12.4], [54, 12.4], [54, 27], [36, 27], [36, 12.4], [33.5, 12.4]], ZHEL),
      s(3, 'M26 32C28 21 62 21 64 32Z', ZOL2, undefined, [0, 2.5]),
      s(4, 'M38.500 65H51.500L55 80H35Z', ZOL2),
      s(5, [[25, 78], [65, 78], [65, 85.5], [25, 85.5]], ZHEL),
      s(6, ovalT(4.4, 4.4, 31, 89.8), ZOL2, undefined, [0, 0], [[28, 0]]),
      s(7, 'M55 53H75V44H79.500V66H74V60H55Z', ZOL2, (m) => det('M71 43.500H84V48H71Z', KRAS, m, 0.6), [-6, 6]),
      s(8, 'M22 32C22 27 68 27 68 32C70 46 61 60 54 68H36C29 60 20 46 22 32Z', '#f7c04a', () => lin('M27 38Q27.500 46 31 53', 0.9), [-20, -8]),
      s(9, lepest(45, 47, 9), KRAS, (m) => det(krug(45, 47, 3), ZHEL, m, 0.5)),
      s(10, 'M70 74H93C93 87 88 92 81.500 92C75 92 70 87 70 74Z', BEL, (m) => [75, 81.5, 88].map((x) => tochka(x, 80, 1.6, KRAS, m, 0.35)).join(''), [0, 6]),
    ] },
    matryoshka: { name: 'Матрёшка', fon: ['#eaf5fd', '#cfe9bd', 218], osnova: (m) => at(174, 80, det(krug(0, 0, 12), ZHEL, m, 0.6)) + oblachko(42, 82, 0.9, m) + oblachko(150, 118, 0.6, m) + [[28, 236, 7, KRAS2], [47, 246, 6, ZHEL], [163, 246, 6, SIREN], [183, 236, 7, KRAS2]].map(([x, y, r, q]) => cvetochek(x, y, r, q, m)).join(''), det: [
      t(1, tochkiD(S('50 4, 64 8, 70 21, 67.500 34, 76 49, 80 67, 75 87, 63 95.500, 50 96.500'), 5), KRAS, (m) => lin('M71.800 41C66 47 58 49 50 41C42 49 34 47 28.200 41', 0.6) + [[36, 12.5], [50, 7.5], [64, 12.5], [33, 24], [67, 24], [35, 35], [65, 35]].map(([x, y]) => tochka(x, y, 1.500, BEL, m, 0.3)).join(''), [0, 66]),
      t(2, ovalT(13.500, 13.500, 50, 24.500), '#ffdcc0', (m) => vid({ shagi: [['', ...RISUNKI.matryoshka.shagi[3].slice(2)]] }, m, 0.6), [0, 16]),
      t(3, 'M36.500 24C36 6.500 64 6.500 63.500 24C57.500 22.500 52.500 19.500 50 15.500C47.500 19.500 42.500 22.500 36.500 24Z', RUSYY, undefined, [0, -4]),
      t(4, tochkiD(S('50 53, 62 56.500, 68 69, 63 85, 50 90.500'), 5), ZHEL, undefined, [-20, 0]),
      t(5, list(45, 80, 16, 4, 160), ZEL, () => lin('M44 80L32 84', 0.4)), t(5, list(55, 80, 16, 4, 20), ZEL, () => lin('M56 80L68 84', 0.4)),
      t(6, lepest(50, 71, 13, 7), BEL, undefined, [0, -13]),
      t(7, ovalT(4.400, 4.400, 50, 71), ORANZH),
      t(8, 'M50 37.500C53 37.500 54 39 53.300 41C60 41 64 45 65 51.500L58 49.500L54 54L50 44.500L46 54L42 49.500L35 51.500C36 45 40 41 46.700 41C46 39 47 37.500 50 37.500Z', ORANZH),
    ] },
    solnyshko: { name: 'Солнышко', fon: ['#cfe8fa', '#a9d08e', 236], osnova: (m) => oblachko(40, 78, 0.9, m) + oblachko(170, 226, 0.9, m) + oblachko(44, 220, 0.7, m), det: [
      [1, skruglit([[-11, -29], [0, -63], [11, -29]], 2), KRAS, Array.from({ length: 8 }, (_, i) => [105, 148, 22.5 + i * 45]), undefined, [0, 3]],
      [2, skruglit([[-13, -29], [0, -76], [13, -29]], 2), ORANZH, Array.from({ length: 8 }, (_, i) => [105, 148, i * 45]), (m) => tochka(0, -43, 3.500, BEL, m, 0.5), [0, 0]],
      [3, ovalT(35, 35), ZHEL, [[105, 148]], (m) => `<g transform="scale(1.500)">${licoS(1)(m, 0.8)}</g>`, [0, -20]],
    ] },
    petushok: { name: 'Петушок', fon: ['#eaf5fd', '#ffe9b8', 224], osnova: (m) => at(174, 80, det(krug(0, 0, 12), ZHEL, m, 0.6)) + oblachko(40, 84, 0.7, m), det: [
      p(1, [[46, 70], [51, 70], [51, 102], [46, 102]], '#fdeed8', undefined, [0, 12]),
      p(2, list(66, 52, 38, 6.500, -66), ZHEL), p(3, list(67, 54, 37, 6.500, -40), SIN), p(4, list(68, 57, 33, 6.500, -14), ZEL),
      p(5, 'M30 24C25 15 31 10 35 14C35 6 43 5 44 12C49 8 54 13 48 24Z', KRAS), p(6, 'M29 40C22 42 20 52 26 53.500C32 54 33 47 31 41Z', KRAS),
      p(7, 'M17 37L27 32.500C27 23 34 17 42 19C50 21 51 31 54 37C58 44 65 46 74 44C82 44 85 50 82 57C78 69 67 76 52 75C36 74 27 61 28 45Z', ORANZH, () => `<circle cx="38" cy="29" r="2.600" fill="#222"/><circle cx="37" cy="28" r=".9" fill="#fff"/>${lin('M28 44L17 37L27 32.500', 0.6)}`, [16, 8]),
      p(8, 'M43 47C46 44 52 44 57 46C64 48 70 49 73 54C66 66 48 66 43 47Z', ZHEL, () => lin('M50 53Q56 60 63 57M54 50Q60 55 67 53', 0.6)),
    ] },
  };
})();
const KONEC = 'Подпишите работу внизу первого листа.';
const ZAG = { chuchelo: ['МАСЛЕНИЦА', 26, KRAS], bliny: ['МАСЛЕНИЦА', 26, ORANZH], samovar: ['МАСЛЕНИЦА', 26, ORANZH], matryoshka: ['МАСЛЕНИЦА', 26, KRAS], solnyshko: ['МАСЛЕНИЦА', 26, ORANZH], petushok: ['МАСЛЕНИЦА', 26, KRAS] };
export const applikacii = Object.fromEntries(Object.entries(APPL).map(([id, a]) => [id, { name: a.name, listy: (m) => applikaciya(a, m, ZAG[id], KONEC), gotov: (m) => [osnovaA(a, m, true), [10, 50, 190, 208]] }]));

/* ---------- Ободки для сценки ---------- */
export const OBODKI = { solnyshko: ['Солнышко', ZHEL, KRAS], blin: ['Блин', ORANZH, KREM], samovar: ['Самовар', KRAS, ZHEL], petushok: ['Петушок', KRAS2, ZHEL], kot: ['Кот', GOL, ORANZH], matryoshka: ['Матрёшка', ZHEL, KRAS] };
export const obodok = (id) => ({
  listy: (m) => [sheet(P, naklV(id, 36, 9, 138, m, 2.600, 0.8) + [164, 200].map((y, i) => at(10, y, lenta(0, 0, 182, 28, m, OBODKI[id][1], OBODKI[id][2], 0.6) + det('M182 0H190V28H182Z', '#fff', m, 0.5) + klej(187.200, 14, -90, 3.4))).join('') + kak(['1. Вырежьте картинку и две полоски.', '2. Склейте полоски, примерьте по голове и склейте в кольцо.', '3. Приклейте картинку спереди.'], 14, 246, 5.600, 10))],
  gotov: (m) => [(m === C ? '<ellipse cx="50" cy="104" rx="46" ry="6" fill="#24425c" opacity=".14"/>' : '') + det('M4 76Q50 62 96 76V92Q50 78 4 92Z', '#e6e1d6', m, 0.8) + det('M4 80Q50 104 96 80V96Q50 120 4 96Z', OBODKI[id][1], m, 1) + [14, 32, 50, 68, 86].map((x) => det(romb(x, 97 + (1 - ((x - 50) / 46) ** 2) * 6 - 4.5, 3.600, 4.600), OBODKI[id][2], m, 0.7)).join('') + nakl(id, m, 2.600, 1.1), [0, -3, 100, 114]],
});

/* ---------- Блины с сюрпризом и блинная ---------- */
const PYATNA = [[-22, -20, 5, 3.4], [6, -31, 4, 2.6], [25, -14, 4.6, 3.2], [-6, -14, 3.4, 2.4], [-34, -7, 3, 2.2], [14, -7, 2.6, 1.8], [-14, -33, 2.6, 1.8], [35, -9, 2.4, 1.8], [18, -26, 2.2, 1.6]];
const pyatna = (m, zn = 1) => PYATNA.map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y * zn}" rx="${a}" ry="${b}" fill="${cv(m, BLIN2)}"${m === C ? '' : ` ${o(0.35)}`}/>`).join('');
export const blin = (r, m) => at(0, 0, det(krug(0, 0, 43), BLIN, m, 0.7) + `<circle r="38" fill="${cv(m, '#fde3ac')}"${m === C ? '' : ` ${o(0.4)}`}/>` + pyatna(m) + PYATNA.map(([x, y, a, b]) => `<ellipse cx="${-x * 0.9}" cy="${-y * 0.95}" rx="${a}" ry="${b}" fill="${cv(m, BLIN2)}"${m === C ? '' : ` ${o(0.35)}`}/>`).join(''), 0, r / 43);
const poStrokam = (s, dl) => s.split(' ').reduce((q, w) => { if (`${q.at(-1)} ${w}`.trim().length <= dl) q[q.length - 1] = `${q.at(-1)} ${w}`.trim(); else q.push(w); return q; }, ['']);
/** Делит на строки поровну: столько же строк, но без одинокого слова в конце. */
export const stroki = (s, dl = 21) => { const n = poStrokam(s, dl).length; let k = Math.max(...s.split(' ').map((w) => w.length)); while (poStrokam(s, k).length > n) k++; return poStrokam(s, k); };
const syurpriz = (slova, m) => { const niz = 'M-43 0A43 43 0 0 0 43 0Z'; const s = stroki(slova); return det(krug(0, 0, 43), BLIN, m, 0.7) + `<path d="M-38 0A38 38 0 0 1 38 0Z" fill="${cv(m, '#fde3ac')}"${m === C ? '' : ` ${o(0.4)}`}/>` + pyatna(m) + det(niz, '#fffaf0', m, 0.5) + s.map((q, i) => text(q, 0, f(17 - (s.length - 1) * 3.200 + i * 6.600), 5.400)).join('') + (slova ? '' : rule(-30, 30, 12) + rule(-26, 26, 21) + rule(-20, 20, 30)) + sgib('M-43 0H43') + sgib('M0 -43V43'); };
const sSyurprizom = (spisok, m) => { const l = []; for (let i = 0; i < spisok.length; i += 6) l.push(sheet(P, spisok.slice(i, i + 6).map((s, j) => at(56 + (j % 2) * 98, 52 + Math.floor(j / 2) * 89, syurpriz(s, m))).join('') + text('Согните пополам, блином наружу. Потом ещё раз пополам, словами внутрь.', 105, 281, 4.600, 's'))); return l; };
const slozhen = (m, x, y, a, k = 1) => { const d = 'M0 0L43 0A43 43 0 0 1 0 43Z'; return at(x, y, det('M0 0L43 0A43 43 0 0 1 0 43Z', '#e7b566', m, 0.9) + at(1.5, -2, det(d, BLIN, m, 0.9) + klip(d, `<path d="M0 0L38 0A38 38 0 0 1 0 38Z" fill="${cv(m, '#fde3ac')}"${m === C ? '' : ` ${o(0.5)}`}/>` + [[22, 20, 5, 3.4], [9, 26, 3.4, 2.4], [27, 8, 4, 2.6], [14, 11, 2.6, 1.8]].map(([u, v, p, q]) => `<ellipse cx="${u}" cy="${v}" rx="${p}" ry="${q}" fill="${cv(m, BLIN2)}"${m === C ? '' : ` ${o(0.5)}`}/>`).join('')) + lin(d, 0.9)), a, k); };
const POZHELANIYA = ['Пусть год будет сытным, а дом тёплым', 'Солнце уже нашло тебя. Лови весну!', 'Скоро придёт хорошая новость', 'Тебе повезёт в том, что начнёшь на этой неделе', 'Сколько блинов съешь, столько радостей и встретишь', 'Рядом будут добрые люди', 'Тебя ждёт весёлая дорога и новые друзья', 'Всё задуманное испечётся без комочков', 'Пусть здоровья хватит на сто блинов', 'Сегодня тебе положен ещё один блин', 'Весной сбудется то, о чём давно мечтаешь', ''];
const FANTY = ['Спой песню про блины. Можно придумать на ходу', 'Прокричи петухом три раза', 'Станцуй, как скоморох', 'Назови пять начинок для блинов', 'Проскачи лошадкой вокруг стола', 'Обними соседа справа', 'Покажи без слов, как пекут блины', 'Скажи каждому доброе слово', 'Назови три приметы весны', 'Изобрази самовар: пыхти и булькай', 'Загадай всем загадку', 'Угадай с закрытыми глазами, кто тебя позвал'];
export const syurprizy = {
  pozhelaniya: { name: 'Блины с пожеланиями', alt: 'Бумажные блины с пожеланиями внутри: 12 штук, шаблон на Масленицу', listy: (m) => sSyurprizom(POZHELANIYA, m) },
  fanty: { name: 'Блины-фанты', alt: 'Блины-фанты на Масленицу: 12 весёлых заданий внутри бумажных блинов', listy: (m) => sSyurprizom(FANTY, m) },
};
/** Карточка: сложенный блин и рядом раскрытый со словами. */
export const kartSyurpriz = (id) => (m) => at(39, 40, syurpriz(id === 'fanty' ? FANTY[1] : POZHELANIYA[1], m), -5, 0.84) + slozhen(m, 63, 60, 6, 0.8);
const NACH = {
  klubnika: ['клубника', 'legkie:klubnika'], yaichnica: ['яйцо', 'legkie:yaichnica'], grib: ['грибы', 'legkie:grib'], rybka: ['рыбка', 'legkie:rybka'], avokado: ['авокадо', 'legkie:avokado'],
  syr: ['сыр', { shagi: [['', na('M10 62L78 30Q92 40 92 58V62Z', '#ffe08a'), na('M10 62H92V84H10Z', ZHEL), na(krug(30, 74, 5) + krug(56, 72, 6.500) + krug(78, 77, 4) + krug(66, 51, 5), '#f2b93a')]] }],
  chernika: ['черника', { shagi: [['', na(krug(34, 60, 19) + krug(66, 60, 19), '#5a62b8'), na(krug(50, 36, 19), '#6f78cc'), liniya('M44 28L50 34L56 28M50 34V41M28 54L34 59L40 54M34 59V66M60 54L66 59L72 54M66 59V66', '#2d3270'), na(list(56, 18, 24, 5, -28), ZEL)]] }],
  smetana: ['сметана', { shagi: [['', na(G('50 20, 70 24, 84 40, 78 56, 86 72, 64 80, 46 76, 26 82, 14 66, 24 50, 16 34, 34 22'), BEL), liniya('M34 48C40 36 60 36 62 48C64 58 50 62 48 54C47 49 53 47 55 51', '#b9c4cf')]] }],
  varenye: ['варенье', { shagi: [['', na(G('50 20, 70 24, 84 40, 78 56, 86 72, 64 80, 46 76, 26 82, 14 66, 24 50, 16 34, 34 22'), KRAS), na(krug(38, 44, 8) + krug(60, 58, 8) + krug(62, 36, 6) + krug(36, 66, 6), '#b3283c')]] }],
  banan: ['банан', { shagi: [['', na([[30, 34], [66, 30], [50, 60], [22, 66], [78, 64]].map(([x, y]) => krug(x, y, 15)).join(''), '#fff0b0'), ch([[30, 34], [66, 30], [50, 60], [22, 66], [78, 64]].flatMap(([x, y]) => [0, 120, 240].map((a) => krug(x + 4 * Math.cos((a * Math.PI) / 180), y + 4 * Math.sin((a * Math.PI) / 180), 1.500))).join(''), '#a8842c')]] }],
  shokolad: ['шоколад', { shagi: [['', liniya('M16 70L28 30L40 70L52 30L64 70L76 30L86 66', '#7a4a2c')], ['', liniya('M16 70L28 30L40 70L52 30L64 70L76 30L86 66', '#7a4a2c')]] }],
  myod: ['мёд', { shagi: [['', na('M26 38H74V76Q74 86 64 86H36Q26 86 26 76Z', '#f7b93a'), na('M22 28H78V40H22Z', '#e39a2c'), na('M36 50H64V72H36Z', '#fff3d6'), ch(krug(50, 61, 5), '#f7b93a')]] }],
};
const shok = (m, k = 1) => `<path d="M16 70L28 30L40 70L52 30L64 70L76 30L86 66" fill="none" stroke="#222" stroke-width="${10 * k}" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 70L28 30L40 70L52 30L64 70L76 30L86 66" fill="none" stroke="${cv(m, '#8a5a3a')}" stroke-width="${7.600 * k}" stroke-linejoin="round" stroke-linecap="round"/>`;
const nachinka = (id, x, y, w, m, lw = 0.6) => (id === 'shokolad' ? `<svg x="${f(x)}" y="${f(y)}" width="${w}" height="${w}" viewBox="0 0 100 100">${shok(m)}</svg>` : ris(NACH[id][1], x, y, w, m, lw));
const ZAKAZY = [['klubnika', 'smetana'], ['syr', 'grib'], ['banan', 'shokolad'], ['chernika', 'myod'], ['yaichnica', 'syr'], ['rybka', 'avokado'], ['varenye', 'smetana'], ['klubnika', 'banan', 'shokolad'], ['chernika', 'smetana', 'myod'], ['yaichnica', 'grib', 'syr']];
export const blinnaya = {
  listy: (m) => [
    sheet(P, [[57, 54], [153, 54], [57, 150], [153, 150]].map(([x, y]) => at(x, y, blin(45, m))).join('') + text('Игра «Блинная»', 105, 218, 10) + kak(['Вырежьте блины, начинки и заказы. Один игрок — повар, другой — гость.', 'Гость тянет заказ и показывает. Повар кладёт на блин нужные начинки', 'и подаёт: блин можно сложить пополам.'], 105, 232, 5.600, 10, 'c')),
    sheet(P, Object.keys(NACH).map((id, i) => { const [x, y] = [10 + (i % 3) * 64, 10 + Math.floor(i / 3) * 68]; return `<circle cx="${x + 31}" cy="${y + 31}" r="30" fill="#fff" ${o(0.6)}/>` + nachinka(id, x + 10, y + 5, 42, m) + text(NACH[id][0], x + 31, y + 54.500, 5); }).join('')),
    sheet(P, ZAKAZY.map((z, i) => { const [x, y] = [10 + (i % 2) * 96, 9 + Math.floor(i / 2) * 55]; const w = z.length > 2 ? 26 : 32; return `<path d="${okrugl(x, y, 93, 52, 4)}" fill="${cv(m, '#fff8e8')}" ${o(0.6)}/>` + text('Блин с начинкой', x + 46.500, y + 9, 5) + z.map((id, j) => nachinka(id, x + 46.500 + (j - (z.length - 1) / 2) * (w + 2) - w / 2, y + 10, w, m, 0.5)).join('') + text(z.map((id) => NACH[id][0]).join(' + '), x + 46.500, y + 47, 4.600, 's'); }).join('')),
  ],
  kart: (m) => at(50, 52, blin(45, m)) + nachinka('klubnika', 16, 22, 34, m, 0.9) + nachinka('smetana', 48, 40, 36, m, 0.9) + nachinka('chernika', 26, 56, 26, m, 0.9),
};

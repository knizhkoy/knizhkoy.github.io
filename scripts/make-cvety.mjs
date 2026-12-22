// Цветы из бумаги: контуры, размеры, лепестки и листья, объёмные, цветные, букет и ваза, аппликация по частям, трафареты.
// node scripts/make-cvety.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { f, figura, kartinka, krivaya, krug, krugT, krupno, listikom, povernut, pryam, put, razmery, setka, skruglit, vpisat } from './lib/kontury.mjs';
import { smesh } from './lib/prostranstvo.mjs';
import { bant, cv, klip, nozhnicy, o, stenki, tenPod } from './lib/ukrasheniya.mjs';
import { cvetok, imya, kogo, LIST, LIST2, listok, SBOKU_ID, STEB, stebel, SVERHU, SVERHU_ID, telo as T } from './lib/cvety.mjs';
import { lepestok, venchik } from '../site/js/engine/cvetok.js';

const DIR = 'site/shablony/cvety-iz-bumagi/';
const [K, C, B] = ['kontur', 'cvet', 'chb'];
const KRASN = ['#d93a45', '#e8505a', '#f0676f', '#f8949b'];
const ROZOV = ['#f07fae', '#f695bd', '#fbadcc', '#ffc8dd'];
const ZHELT = ['#f7a823', '#ffc02e', '#ffd23f', '#ffe071'];
const SIREN = ['#8d62d0', '#a27cdc', '#b797e8', '#cdb5f2'];
const stroki = (t, x, y, shag = 7.6, r = 4.8, cls = 'l') => t.map((s, i) => text(s, x, f(y + i * shag), r, cls)).join('');
const lin = (d, extra = '') => `<path d="${d}" fill="none" stroke="#222" stroke-width=".7" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
const SGIB = ' stroke-dasharray="3.2 2.2" opacity=".75"';
const list1 = (L, W, c = LIST, zh = 3) => figura({ tela: [listok(0, 0, L, W, 90, c, zh)] }); // лежит кончиком вправо

/* ---------- Один цветок на листе: под ним листья, а у контура ещё и серединка ---------- */
const SER = { romashka: 13.5, 'romashka-prostaya': 14, 'pyat-lepestkov': 13, 'shest-lepestkov': 13, 'vosem-lepestkov': 13, yablonya: 8, podsolnuh: 20.5, narciss: 18, roza: 0, vasilyok: 9 };
const odin = (id, m) => {
  if (SBOKU_ID.includes(id)) return krupno(cvetok(id), m);
  const r = m === K ? (SER[id] ?? 0) * 1.92 : 0;
  const L = r ? Math.min(78, 90 - r) : 86;
  const l = (x, c) => vpisat(list1(L, L * 0.5, c), x, 208, L, 70, m, 0.9);
  return sheet(P, vpisat(cvetok(id), 9, 8, 192, 192, m, 0.9) + l(r ? 9 : 14, LIST) + l(r ? 201 - L : 110, LIST2) + (r ? `<path d="${krug(105, 243, r)}" fill="#fff" ${o(0.9)}/>` : ''));
};

/* ---------- Лепестки, листья, стебли ---------- */
const lep = (forma, L, W, c = '#fff', sverhu) => figura({ tela: [T(lepestok(forma, L, W), c, sverhu)] });
const cvetnye = { uzkie: '#fff', kruglye: '#ff9cc0', serdechkom: '#ffd3e2', ostrye: '#ffb066' };
/** Лепестки трёх размеров на одном листе: для пышного цветка. */
const triRazmera = (forma, w) => (m) => { const l = (L, x, y) => vpisat(lep(forma, L, L * w, cvetnye[forma]), x, y, L * w, L, m, 0.7) + text(`${Math.round(L / 10)} см`, f(x + (L * w) / 2), f(y + L + 5), 3.6, 's'); const [a, b, c] = [150, 110, 72]; const [x1, x2] = [10, 200 - b * w]; return sheet(P, l(a, x1, 10) + l(b, Math.max(x2, x1 + a * w + 4), 10) + l(c, 12, 186) + l(c, 105 - (c * w) / 2, 186) + l(c, 198 - c * w, 186)); };
/** Ромашка, на лепестках которой пишут пожелания: середина и двенадцать лепестков. */
const pozhelaniya = (m) => {
  const strochki = (mm, lw) => Array.from({ length: 5 }, (_, i) => `<path d="M${-22 + (i > 3 ? 3 : 0)} ${-104 + i * 14}H${22 - (i > 3 ? 3 : 0)}" stroke="${mm === C ? '#9fb3c6' : '#999'}" stroke-width="${f(lw * 0.6)}"/>`).join('');
  const l = lep('uzkie', 134, 66, '#fff', strochki);
  return [sheet(P, `<path d="${krug(105, 118, 92)}" fill="${cv(m, '#ffd23f')}" ${o(0.9)}/><path d="${krug(105, 118, 84)}" fill="none" stroke="${m === C ? '#e09a1a' : '#999'}" stroke-width="1" stroke-dasharray="0 4" stroke-linecap="round"/>${stroki(['Середина. Напишите на ней, для кого ромашка.', 'Лепестки на следующих листах: каждый пишет на своём', 'пожелание и подклеивает его под середину.'], 105, 234, 8, 4.8, 's')}`), ...[0, 1, 2].map(() => sheet(P, Array.from({ length: 4 }, (_, i) => vpisat(l, 24 + (i % 2) * 96, 8 + Math.floor(i / 2) * 139, 66, 134, m, 0.8)).join('')))];
};
const listya = (m) => {
  const g = (L, W, a, x, y, w, h, c, zh = 3) => vpisat(figura({ tela: [listok(0, 0, L, W, a, c, zh)] }), x, y, w, h, m, 0.7);
  const dl = (x, s, c) => { const [a, b] = [[0, 0], [s * 30, -170]]; const p = [a, ...krivaya(a, [s * 2, -100], b, 14), ...krivaya(b, [s * 44, -64], a, 14)]; return `<g transform="translate(${x} 180)">${figura({ tela: [T(p, c, (mm, lw) => `<path d="M${s * 4} -14Q${s * 20} -88 ${s * 28} -150" fill="none" ${o(lw * 0.8)} opacity=".6"/>`)] }).risunok(m, 0.7)}</g>`; };
  return sheet(P, dl(12, 1, LIST) + dl(98, -1, LIST2) + g(82, 46, 0, 106, 9, 46, 82, LIST) + g(82, 46, 0, 155, 9, 46, 82, LIST2) + g(76, 30, 0, 108, 97, 30, 76, LIST2) + g(76, 30, 0, 140, 97, 30, 76, LIST) + g(76, 30, 0, 171, 97, 30, 76, LIST2) + [0, 1, 2, 3].map((i) => g(92, 34, 90, 9 + (i % 2) * 98, 190 + Math.floor(i / 2) * 42, 92, 34, i % 3 ? LIST2 : LIST)).join(''));
};
const stebli = (m) => { const s = (x, w, L1, L2, a) => figura({ tela: [stebel([x, 262], [x + 5, 130], [x, 0], w), listok(x + 1, 190, L1, L2, a), listok(x + 1, 140, L1, L2, -a, LIST2)] }).risunok(m, 0.7); return sheet(P, `<g transform="translate(0 12)">${s(40, 7, 44, 24, 52)}${s(105, 7, 44, 14, 34)}${s(170, 7, 44, 24, 52)}</g>`); };

/* ---------- Объёмные ---------- */
/** Спираль для розы: полоса с волнистым краем, на конце кружок-донышко. */
const spiral = (cx, cy, R, m, c, vitkov = 3.6) => {
  const [VOLN, RC] = [7, 0.19];
  const shag = (R * (1 - RC)) / vitkov;
  const tt = (t) => { const r = R - shag * 0.12 - shag * t + shag * 0.12 * Math.cos(2 * Math.PI * VOLN * t) * Math.min(1, (vitkov - t) * 2); return [cx + r * Math.sin(2 * Math.PI * t), cy - r * Math.cos(2 * Math.PI * t)]; };
  const kr = (a, b) => Array.from({ length: Math.round((b - a) * 140) + 1 }, (_, i) => tt(a + (i * (b - a)) / Math.round((b - a) * 140)));
  return `<path d="${put(kr(0, 1))}" fill="${cv(m, c)}" ${o(0.8)}/><path d="${put(kr(1, vitkov), false)}" fill="none" ${o(0.7)}/><path d="${krug(cx, cy, R * RC - 1.6)}" fill="none" stroke="#222" stroke-width=".5" stroke-dasharray="1.6 1.6" opacity=".7"/>`;
};
const rozaBolshaya = (c) => (m) => sheet(P, spiral(105, 103, 94, m, c) + stroki(['1. Режьте по линии от края до серединки.', '2. Скручивайте с наружного конца, потуже.', '3. Отпустите, роза сама чуть раскроется.', '4. Намажьте кружок клеем и посадите розу на него.'], 24, 218, 9, 5.2) + vpisat(list1(40, 22), 150, 226, 42, 24, m, 0.7) + vpisat(list1(40, 22, LIST2), 150, 254, 42, 24, m, 0.7));
const rozyChetyre = (m) => sheet(P, [KRASN[1], ROZOV[1], ZHELT[2], SIREN[1]].map((c, i) => spiral(56 + (i % 2) * 98, 57 + Math.floor(i / 2) * 98, 47, m, c, 3.2)).join('') + [0, 1, 2, 3].map((i) => vpisat(list1(42, 23, i % 2 ? LIST2 : LIST), 11 + i * 48, 212, 44, 24, m, 0.7)).join('') + stroki(['Режьте по линии до серединки, скрутите с наружного конца', 'и приклейте на кружок-донышко.'], 105, 254, 8, 4.8, 's'));
/** Слои одного цветка: склеивают стопкой, лепестки подгибают вверх. skladka — сгиб посередине лепестка. */
const sloi = ({ forma, n, c, seredina = '#ffd23f', skladka = false, rad = [66, 52, 38, 25], w }) => (m) => {
  const s = (r, x, y, i) => { const p = venchik({ n, forma, R: r, r0: r * 0.06, ...(w && { W: r * w }), a0: i % 2 ? 180 / n : 0 }); const fig = figura({ tela: [...p.map((q, j) => { const a = ((i % 2 ? 180 / n : 0) + (j * 360) / n) * (Math.PI / 180); return T(q, c[i], skladka && ((mm, lw) => `<path d="M${f(r * 0.26 * Math.sin(a))} ${f(-r * 0.26 * Math.cos(a))}L${f(r * 0.94 * Math.sin(a))} ${f(-r * 0.94 * Math.cos(a))}" fill="none" ${o(lw * 0.8)} stroke-dasharray="${f(lw * 4)} ${f(lw * 3)}"/>`)); }), T(krugT(0, 0, r * 0.24), c[i])] }); return `<g transform="translate(${x} ${y})">${fig.risunok(m, 0.7)}</g>`; };
  const [a, b, d, e] = rad;
  return sheet(P, s(a, 9 + a, 9 + a, 0) + (e ? s(e, 201 - e, 9 + a, 3) + stroki(['Склейте стопкой,', 'от большого', 'к маленькому.'], 201 - e, 9 + a + e + 9, 6.4, 4, 's') : stroki(['Склейте стопкой,', 'от большого', 'к маленькому.'], 174, 60, 6.4, 4, 's')) + s(b, 9 + b, 14 + a * 2 + b, 1) + s(d, 201 - d, 14 + a * 2 + b, 2) + `<path d="${krug(105, 268, 10)}" fill="${cv(m, seredina)}" ${o(0.7)}/>` + vpisat(list1(66, 26), 12, 255, 70, 26, m, 0.7) + vpisat(list1(66, 26, LIST2), 128, 255, 70, 26, m, 0.7));
};
const TYUL = [...krivaya([0, 100], [-45, 96], [-42, 50], 14), ...krivaya([-42, 50], [-41, 18], [-33, 0], 8), ...krivaya([-33, 0], [-24, 8], [-17, 24], 6), ...krivaya([-17, 24], [-9, 8], [0, 0], 6)];
const TYULPAN = [[0, 100], ...TYUL, ...TYUL.slice(0, -1).map(([x, y]) => [-x, y]).reverse()];
const tyulpanObyom = (m) => { const g = (x, y, c) => `<g transform="translate(${x} ${y})">${figura({ tela: [T(TYULPAN, c, () => `<path d="M0 2V98" fill="none" ${o(0.5)}${SGIB}/>`)] }).risunok(m, 0.8)}</g>`; const l = (s, c) => { const [a, b] = [[0, 0], [150, s * 14]]; const p = [a, ...krivaya(a, [70, s * -16], b, 14), ...krivaya(b, [60, s * 34], a, 14)]; return figura({ tela: [T(p, c)] }); }; return sheet(P, g(57, 10, KRASN[1]) + g(153, 10, KRASN[1]) + g(57, 114, KRASN[1]) + g(153, 114, KRASN[1]) + vpisat(l(1, LIST), 12, 221, 122, 28, m, 0.7) + vpisat(l(1, LIST2), 12, 254, 122, 28, m, 0.7) + `<rect x="142" y="222" width="22" height="58" fill="${cv(m, STEB)}" ${o(0.7)}/>` + stroki(['стебель:', 'скатайте', 'трубочкой'], 168, 238, 7, 4.2)); };
const KALLA = skruglit([...krivaya([0, 104], [-14, 84], [-40, 58], 8), ...krivaya([-40, 58], [-54, 26], [-28, 8], 10), ...krivaya([-28, 8], [-10, -2], [0, -14], 8), ...krivaya([0, -14], [10, -2], [28, 8], 8), ...krivaya([28, 8], [54, 26], [40, 58], 10), ...krivaya([40, 58], [14, 84], [0, 104], 8)], 2);
const kally = (m) => sheet(P, ['#ffffff', '#ffd3e2', '#fff0b3', '#e3d5f8'].map((c, i) => `<g transform="translate(${56 + (i % 2) * 98} ${24 + Math.floor(i / 2) * 122}) scale(.98)">${figura({ tela: [T(KALLA, c)] }).risunok(m, 0.8)}</g>`).join('') + [0, 1, 2, 3].map((i) => `<rect x="${12 + i * 24}" y="254" width="18" height="28" fill="${cv(m, '#ffc02e')}" ${o(0.7)}/>`).join('') + stroki(['Сверните лист кульком и подклейте,', 'внутрь вставьте жёлтую трубочку.'], 112, 264, 8, 4.6));
/** Бахрома: полоса, надрезанная сверху почти до низа. */
const bahroma = (cveta) => (m) => sheet(P, cveta.map((c, i) => { const [y, h] = [9 + i * 45, 40]; return `<rect x="9" y="${y}" width="192" height="${h}" fill="${cv(m, c)}" ${o(0.7)}/>${lin(Array.from({ length: 47 }, (_, j) => `M${13 + j * 4} ${y}V${y + 29}`).join(''), ' opacity=".8"')}`; }).join('') + stroki(['1. Надрежьте полоску по линиям.', '2. Скрутите в тугой рулончик и подклейте конец.', '3. Отогните бахрому наружу, как лепестки.', '4. Для пышного цветка склейте две полоски в длину.'], 24, 245, 9, 5.2));
const NARC = (x, y, m, i) => { const [r1, r2] = [22, 46]; const n = 26; const [a0, a1] = [-108, 108]; const dug = (r, vol) => Array.from({ length: n * 4 + 1 }, (_, j) => { const a = ((a0 + ((a1 - a0) * j) / (n * 4) - 90) * Math.PI) / 180; const q = vol ? r + 2.2 * Math.abs(Math.sin((j / 4) * Math.PI)) : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }); const p = [...dug(r2, 1), ...dug(r1, 0).reverse()]; const kl = (() => { const a = ((a1 - 90) * Math.PI) / 180; const [q, w] = [[x + r1 * Math.cos(a), y + r1 * Math.sin(a)], [x + r2 * Math.cos(a), y + r2 * Math.sin(a)]]; const [u, v] = [-Math.sin(a) * 7, Math.cos(a) * 7]; return put([q, [q[0] + u, q[1] + v], [w[0] + u * 0.8 - 2, w[1] + v * 0.8], w]); })(); return `<path d="${kl}" fill="#fff" ${o(0.5)}/><path d="${put(p)}" fill="${cv(m, ['#ff9f43', '#ffc02e'][i])}" ${o(0.7)}/>`; };
const narciss = (m) => sheet(P, [0, 1].map((i) => { const zv = figura({ tela: [...[30, 90, 150, 210, 270, 330].map((a, j) => T(venchik({ n: 1, forma: 'ostrye', R: 47, W: 36, a0: a })[0], [['#fff9d6', '#fff3b0'], ['#ffffff', '#f3f6fa']][i][j % 2])), T(krugT(0, 0, 12), ['#fff9d6', '#ffffff'][i])] }); return `<g transform="translate(${56 + i * 98} 56)">${zv.risunok(m, 0.7)}</g>${NARC(56 + i * 98, 168, m, i)}`; }).join('') + stroki(['1. Вырежьте цветок и отогните лепестки.', '2. Из полоски склейте колечко-чашечку.', '3. Приклейте чашечку в середину цветка.'], 24, 214, 8.4, 4.8) + vpisat(list1(170, 26), 12, 246, 186, 30, m, 0.7));
/** Большой цветок на стену: по образцам вырезают лепестки из цветной бумаги. */
const bolshoy = () => {
  const l = (L, W, y0, skolko) => `<g transform="translate(105 ${y0})">${lep('kruglye', L, W).risunok(K, 0.9)}<path d="M0 0V${f(-L * 0.3)}" stroke="#b30062" stroke-width=".7"/>${text(skolko, 0, f(-L * 0.62), 6.4)}${text(`лепесток ${Math.round(L / 10)} см`, 0, f(-L * 0.62 + 8), 4.6, 's')}</g>`;
  const par = (L, W, skolko) => [0, 1].map((i) => `<g transform="translate(${105 - L / 2} ${10 + W / 2 + i * (W + 4)}) rotate(90)"><g transform="translate(0 0)">${lep('kruglye', L, W).risunok(K, 0.9)}<path d="M0 0V${f(-L * 0.3)}" stroke="#b30062" stroke-width=".7"/></g><g transform="translate(0 ${f(-L * 0.62)}) rotate(-90)">${text(skolko, 0, 0, 6)}${text(`лепесток ${Math.round(L / 10)} см`, 0, 7.6, 4.4, 's')}</g></g>`).join('');
  return [
    sheet(P, l(262, 184, 274, 'вырежьте 6')),
    sheet(P, par(186, 126, 'вырежьте 6')),
    sheet(P, [0, 1, 2, 3].map((i) => `<g transform="translate(${58 + (i % 2) * 94} ${138 + Math.floor(i / 2) * 136})">${lep('kruglye', 126, 86).risunok(K, 0.9)}<path d="M0 0V-38" stroke="#b30062" stroke-width=".7"/>${text('вырежьте 5', 0, -74, 5)}</g>`).join('')),
    sheet(P, `<path d="${krug(105, 78, 68)}" fill="#fff" ${o(0.9)}/>${text('основа: на неё клеят лепестки', 105, 80, 5, 's')}<path d="${krug(52, 190, 38)}" fill="#fff" ${o(0.9)}/>${text('середина', 52, 192, 5, 's')}${stroki(['1. Надрежьте лепесток по розовой линии.', '2. Сдвиньте края надреза внахлёст и склейте:', 'лепесток станет выпуклым.', '3. Клейте по кругу: снизу большие, потом', 'средние, сверху маленькие и середину.', 'Цветок выйдет шириной около 50 см.'], 98, 168, 8.4, 4.6)}`),
  ];
};

/* ---------- Букет, ваза, корзинка, горшок ---------- */
const golova = (id, x, y, d, m, lw = 0.6, a = 0) => `<g transform="rotate(${a} ${x} ${y})">${vpisat(cvetok(id), x - d / 2, y - d / 2, d, d, m, lw)}</g>`;
const listV = (x, y, L, W, a, c, m, lw = 0.6) => figura({ tela: [listok(x, y, L, W, a, c)] }).risunok(m, lw);
const goroshek = (d, m, c = '#fff') => klip(d, Array.from({ length: 150 }, (_, i) => `<circle cx="${(i % 10) * 22 + (Math.floor(i / 10) % 2) * 11}" cy="${Math.floor(i / 10) * 19}" r="2.6" fill="${cv(m, c)}" ${m === C ? '' : o(0.35)}/>`).join(''));
const festony = (x1, x2, y, n, h) => { const w = (x2 - x1) / n; return Array.from({ length: n }, (_, i) => krivaya([x1 + i * w, y], [x1 + (i + 0.5) * w, y - h], [x1 + (i + 1) * w, y], 6)).flat(); };
const OBYOR = { zad: [[86, 284], [12, 96], ...festony(12, 198, 96, 6, 26), [124, 284]], pered: [[84, 286], [28, 136], ...krivaya([28, 136], [70, 156], [105, 204], 10), ...krivaya([105, 204], [140, 156], [182, 136], 10), [126, 286]] };
const BUKET = [['pion', 62, 74, 62], ['romashka', 148, 74, 58], ['tyulpan-g', 105, 52, 46], ['roza', 105, 108, 66], ['nezabudka', 46, 122, 46], ['gerbera', 160, 124, 56], ['roza', 76, 152, 50], ['romashka-prostaya', 128, 160, 46]];
const TYULG = () => figura({ tela: [T(TYULPAN, KRASN[1], (m, lw) => `<path d="M-16 26Q-22 66 0 98M16 26Q22 66 0 98" fill="none" ${o(lw)}/>`)] });
const cvetokG = (id, x, y, d, m, lw) => (id === 'tyulpan-g' ? vpisat(TYULG(), x - d / 2, y - d / 2, d, d, m, lw) : golova(id, x, y, d, m, lw));
const LISTYA_B = [[60, 96, 64, 30, -46, LIST], [150, 96, 62, 30, 46, LIST2], [84, 70, 60, 26, -16, LIST2], [128, 70, 58, 26, 18, LIST], [44, 140, 44, 24, -78, LIST2], [166, 142, 44, 24, 80, LIST]];
const buketGotov = (m, lw = 0.8) => { const [z, p] = [put(OBYOR.zad), put(OBYOR.pered)]; return `<path d="${z}" fill="${cv(m, '#ffe3ee')}" ${o(lw)}/>${LISTYA_B.map((q) => listV(...q, m, lw)).join('')}${BUKET.map((q) => cvetokG(...q, m, lw)).join('')}<path d="${p}" fill="${cv(m, '#ffb8d4')}" ${o(lw)}/>${goroshek(p, m)}<path d="${p}" fill="none" ${o(lw)}/>${bant(105, 236, 24, '#e5484d', m, lw)}`; };
const buket = (m) => [
  sheet(P, `<path d="${put(OBYOR.zad)}" fill="${cv(m, '#ffe3ee')}" ${o(0.8)}/>`),
  sheet(P, `<path d="${put(OBYOR.pered)}" fill="${cv(m, '#ffb8d4')}" ${o(0.8)}/>${goroshek(put(OBYOR.pered), m)}<path d="${put(OBYOR.pered)}" fill="none" ${o(0.8)}/>${bant(56, 52, 30, '#e5484d', m, 0.8)}${[[118, 14, 62, 30, 90, LIST], [118, 50, 62, 30, 90, LIST2]].map(([x, y, L, W, , c]) => vpisat(list1(L, W, c), x, y, L, W, m, 0.7)).join('')}${vpisat(list1(46, 24), 112, 88, 46, 24, m, 0.7)}${vpisat(list1(46, 24, LIST2), 162, 92, 40, 22, m, 0.7)}`),
  sheet(P, [['pion', 40, 41, 62], ['romashka', 105, 41, 58], ['tyulpan-g', 168, 41, 56], ['roza', 42, 111, 66], ['nezabudka', 104, 108, 48], ['gerbera', 164, 110, 58], ['roza', 38, 178, 52], ['romashka-prostaya', 94, 176, 48]].map((q) => cvetokG(...q, m, 0.7)).join('') + `<g transform="translate(126 150) scale(.36)"><rect x="-6" y="-6" width="222" height="309" rx="8" fill="#fff" stroke="#9aa7b3" stroke-width="1"/>${buketGotov(m, 1.4)}</g>` + text('так получится', 164, 268, 3.6, 's') + stroki(['1. Вырежьте все детали.', '2. Наклейте листья и цветы', 'на заднюю часть обёртки.', '3. Сверху приклейте переднюю', 'часть и бант.'], 14, 222, 8.4, 4.8)),
];
const zavit = (p) => [...p, ...p.filter(([x]) => x < -0.01).map(([x, y]) => [-x, y]).reverse()];
/** Половины ваз сверху вниз по левому краю, ширина 100, верх 0. */
const VAZY = {
  kuvshin: ['Кувшин', zavit([[-22, 0], ...krivaya([-22, 0], [-14, 14], [-16, 26], 8), ...krivaya([-16, 26], [-50, 48], [-46, 84], 12), ...krivaya([-46, 84], [-42, 112], [-24, 124], 10), [-26, 132], [0, 132]]), '#7cc4f5'],
  stakan: ['Стакан', zavit([[-34, 0], ...krivaya([-34, 0], [-28, 60], [-24, 118], 8), [0, 118]]), '#b491ea'],
  shar: ['Шар', zavit([[-24, 0], [-24, 8], ...krivaya([-24, 8], [-20, 16], [-24, 22], 5), ...krivaya([-24, 22], [-58, 40], [-48, 78], 12), ...krivaya([-48, 78], [-40, 104], [-20, 106], 10), [0, 106]]), '#ff9f43'],
  amfora: ['Высокая', zavit([[-26, 0], ...krivaya([-26, 0], [-12, 10], [-14, 34], 8), ...krivaya([-14, 34], [-42, 62], [-34, 96], 12), ...krivaya([-34, 96], [-22, 130], [-16, 146], 8), [-24, 154], [0, 154]]), '#5ec8b0'],
};
const vazaF = (id, uzor = true) => { const [, p, c] = VAZY[id]; const d = put(p); const H = Math.max(...p.map(([, y]) => y)); return figura({ tela: [{ d, c, sverhu: uzor && ((m, lw) => klip(d, [0.42, 0.68].map((q, j) => `<path d="M-60 ${f(H * q)}H60M-60 ${f(H * q + 11)}H60" ${o(lw)} fill="none"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${-55 + i * 10 + j * 5}" cy="${f(H * q + 5.5)}" r="3" fill="${cv(m, j ? '#fff' : '#ffe071')}" ${o(lw * 0.8)}/>`).join('')}`).join(''))) }] }); };
const KORZ = { p: [[34, 172], [48, 262], [162, 262], [176, 172]], ruchka: (m, lw) => `<path d="M40 176C40 40 170 40 170 176" fill="none" stroke="#222" stroke-width="${10 + lw * 2}"/><path d="M40 176C40 40 170 40 170 176" fill="none" stroke="${cv(m, '#c98a4f')}" stroke-width="10"/>` };
const pletenie = (m, lw) => { const d = put(KORZ.p); return `<path d="${d}" fill="${cv(m, '#d9a066')}" ${o(lw)}/>${klip(d, Array.from({ length: 6 }, (_, r) => Array.from({ length: 10 }, (_, s) => `<rect x="${30 + s * 16 + (r % 2 ? 8 : 0)}" y="${174 + r * 15}" width="16" height="13" rx="4" fill="${cv(m, r % 2 ? '#c98a4f' : '#e0b07c')}" ${o(lw * 0.7)}/>`).join('')).join(''))}<path d="${d}" fill="none" ${o(lw)}/><rect x="28" y="164" width="154" height="13" rx="6" fill="${cv(m, '#b87a42')}" ${o(lw)}/>`; };
/** Поделка-аппликация: лист-основа с пустыми местами и лист с цветами. */
const APPL = {
  vaza: { name: 'Ваза с цветами', vid: 'translate(9 -9.500) scale(.39)', cvety: [['roza', 105, 58, 56], ['romashka', 54, 84, 50], ['tyulpan-g', 158, 78, 46], ['nezabudka', 80, 118, 42], ['gerbera', 132, 116, 48]], esche: [['mak', 50], ['podsolnuh', 48], ['pion', 50], ['vasilyok', 40], ['narciss', 42]], osnova: (m) => `<path d="M0 262H210V297H0Z" fill="${cv(m, '#f6e3c8')}"/><path d="M9 262H201" ${o(0.8)}/>${[[105, 58, 0], [54, 84, 30], [158, 78, -28], [80, 118, 12], [132, 116, -12]].map(([x, y]) => stebel([105, 176], [(x + 105) / 2 + (x - 105) * 0.3, 140], [x, y], 2.6)).map((t) => `<path d="${t.d}" fill="${cv(m, STEB)}" ${o(0.5)}/>`).join('')}${listV(92, 160, 44, 22, -58, LIST, m, 0.6)}${listV(118, 160, 44, 22, 58, LIST2, m, 0.6)}${vpisat(vazaF('shar'), 50, 164, 110, 108, m, 0.8)}` },
  korzinka: { name: 'Корзинка с цветами', vid: 'translate(-2.500 -33) scale(.5)', cvety: [['pion', 70, 142, 52], ['romashka', 112, 128, 50], ['mak', 148, 150, 48], ['narciss', 46, 164, 42], ['romashka-prostaya', 92, 168, 40], ['vasilyok', 128, 172, 40]], esche: [['roza', 52], ['gerbera', 50], ['yablonya', 48], ['podsolnuh', 42], ['nezabudka', 40]], osnova: (m) => `${KORZ.ruchka(m, 0.8)}${[[60, 160, -52, LIST], [152, 160, 54, LIST2], [90, 128, -24, LIST2], [130, 126, 26, LIST]].map(([x, y, a, c]) => listV(x, y, 42, 22, a, c, m, 0.6)).join('')}${pletenie(m, 0.8)}` },
  gorshok: { name: 'Цветок в горшке', vid: 'translate(11 -3.300) scale(.37)', cvety: [['gerbera', 105, 66, 94]], esche: [['romashka', 94], ['roza', 94], ['podsolnuh', 94]], osnova: (m) => { const g = [[60, 204], [150, 204], [138, 272], [72, 272]]; return `${figura({ tela: [stebel([105, 210], [109, 140], [105, 66], 6)] }).risunok(m, 0.6)}${listV(107, 178, 62, 32, 56, LIST, m, 0.7)}${listV(104, 186, 62, 32, -54, LIST2, m, 0.7)}<path d="${put(g)}" fill="${cv(m, '#e0793f')}" ${o(0.8)}/><rect x="52" y="190" width="106" height="20" rx="3" fill="${cv(m, '#f0955c')}" ${o(0.8)}/>${[74, 95, 116, 137].map((x) => `<circle cx="${x}" cy="240" r="6" fill="${cv(m, '#ffe071')}" ${o(0.6)}/>`).join('')}`; } },
};
const APPL_G = (id, m, lw = 0.7) => { const a = APPL[id]; return a.osnova(m) + a.cvety.map((q) => cvetokG(...q, m, lw)).join(''); };
const applListy = (id) => (m) => {
  const a = APPL[id];
  const mesta = a.cvety.map(([, x, y, d]) => `<path d="${krug(x, y, d / 2 - 3)}" fill="#fff" stroke="#8a97a3" stroke-width=".6" stroke-dasharray="2.4 2"/>`).join('');
  let [x, y, ryad] = [9, 9, 0];
  const cv2 = [...a.cvety.map(([t, , , d]) => [t, d]), ...a.esche].map(([t, d]) => { if (x + d > 201.5) { x = 9; y += ryad + 4; ryad = 0; } const s = cvetokG(t, x + d / 2, y + d / 2, d, m, 0.7); x += d + 4; ryad = Math.max(ryad, d); return s; }).join('');
  return [sheet(P, a.osnova(m) + mesta), sheet(P, cv2 + `<g transform="translate(146 209) scale(.24)"><rect x="-4" y="-4" width="218" height="305" rx="8" fill="#fff" stroke="#9aa7b3" stroke-width="1.4"/>${APPL_G(id, m, 2)}</g>` + text('так получится', 171, 285, 3.6, 's') + stroki(['1. Выберите цветы и вырежьте их.', '2. Наклейте на первый лист,', a.cvety.length > 1 ? 'на пунктирные кружки.' : 'на пунктирный кружок.'], 14, 228, 9, 5.2))];
};

/* ---------- Аппликация: цветок по частям ---------- */
const U = (forma, L, W, c, n = 1, sverhu) => ({ p: lepestok(forma, L, W), c, n, sverhu });
const kr = (r, c, n = 1) => ({ p: krugT(0, 0, r), c, n });
const st = (L = 86, w = 4.6) => ({ p: pryam(0, 0, L, w), c: STEB, n: 1 });
const li = (L, W, c = LIST, n = 1) => ({ p: povernut(lepestok('ostrye', L, W), 90), c, n, zhil: [L, W] });
const CHASTI = {
  romashka: ['romashka-na-steble', 'Ромашка', [U('uzkie', 38, 15, '#fff', 12), kr(11, '#ffd23f'), st(), li(38, 15, LIST), li(38, 15, LIST2)]],
  tyulpan: ['tyulpan', 'Тюльпан', [{ p: [...krivaya([0, 57], [-20, 48], [-15.5, 24], 10), ...krivaya([-15.5, 24], [-10, 8], [0, -3], 8), ...krivaya([0, -3], [10, 8], [15.5, 24], 8), ...krivaya([15.5, 24], [20, 48], [0, 57], 10)], c: KRASN[1], n: 1 }, ...[1, -1].map((s) => ({ p: [[0, 56], ...krivaya([0, 56], [-30, 54], [-27, 24], 10), ...krivaya([-27, 24], [-26, 10], [-21, 0], 6), ...krivaya([-21, 0], [-8, 12], [0, 30], 8)].map(([x, y]) => [x * s, y]), c: KRASN[0], n: 1 })), st(88, 5), li(84, 15), li(72, 14, LIST2)]],
  mak: ['mak-na-steble', 'Мак', [U('volnistye', 40, 56, '#d53a35', 2), U('volnistye', 40, 56, '#f0544f', 2), kr(13, '#3a2430'), kr(6.5, '#9cc56a'), st(86, 4), li(40, 14), li(40, 14, LIST2)]],
  podsolnuh: ['podsolnuh-na-steble', 'Подсолнух', [U('ostrye', 32, 15, '#ffd23f', 16), kr(19, '#7a4a24'), st(80, 6), li(42, 26), li(42, 26, LIST2)]],
  roza: ['roza-na-steble', 'Роза', [{ p: venchik({ n: 5, forma: 'volnistye', R: 40, W: 46 }), c: KRASN[0], n: 1, celyy: 1 }, { p: venchik({ n: 5, forma: 'kruglye', R: 31, W: 37 }), c: KRASN[1], n: 1, celyy: 1 }, { p: venchik({ n: 4, forma: 'kruglye', R: 21.5, W: 30 }), c: KRASN[2], n: 1, celyy: 1 }, kr(13, KRASN[3]), st(), li(36, 21), li(36, 21, LIST2)]],
  narciss: ['narciss', 'Нарцисс', [U('ostrye', 46, 34, '#fff3b0', 6), { p: venchik({ n: 12, forma: 'kruglye', R: 18.5, W: 11 }), c: '#ff9f43', n: 1, celyy: 1 }, kr(9.5, '#e57f1e'), st(96, 5), li(88, 14), li(76, 13, LIST2)]],
  gerbera: ['gerbera', 'Гербера', [U('uzkie', 42, 12.5, '#ff8f4d', 18), kr(14, '#ffd23f'), kr(7.6, '#5a3a22'), st(96, 5), li(44, 22), li(44, 22, LIST2)]],
  nezabudka: ['nezabudka', 'Незабудка', [U('kruglye', 46, 45, '#7cb9f2', 5), { p: venchik({ n: 5, forma: 'ostrye', R: 19, W: 15 }), c: '#fff', n: 1, celyy: 1 }, kr(8.5, '#ffd23f'), st(90, 4), li(40, 17), li(40, 17, LIST2)]],
};
/** Детали рядами, внизу справа — готовый цветок. Масштаб — самый крупный, при котором всё помещается. */
const chastyami = (id) => (m) => {
  const [obr, , kuski] = CHASTI[id];
  const vse = kuski.flatMap((q) => { const p = q.celyy ? q.p.flat() : q.p; const [x, y] = [0, 1].map((i) => Math.min(...p.map((t) => t[i]))); const [w, h] = [Math.max(...p.map((t) => t[0])) - x, Math.max(...p.map((t) => t[1])) - y]; return Array.from({ length: q.n }, () => ({ ...q, x, y, w, h })); }).sort((a, b) => b.h - a.h);
  const razlozhit = (k) => { let [x, y, ryad] = [9, 10, 0]; const out = []; for (const q of vse) { const [w, h] = [q.w * k, q.h * k]; const kray = (yy) => (yy + h > 196 ? 134 : 201); if (x + w > kray(y)) { x = 9; y += ryad + 3.5; ryad = 0; if (x + w > kray(y)) return null; } if (y + h > 283) return null; out.push({ ...q, X: x, Y: y }); x += w + 3.5; ryad = Math.max(ryad, h); } return out; };
  let k = 2.1;
  let out = razlozhit(k);
  while (!out) { k -= 0.02; out = razlozhit(k); }
  const det = out.map((q) => { const fig = figura({ tela: q.celyy ? [...q.p.map((p) => T(p, q.c)), T(krugT(0, 0, 6), q.c)] : [T(q.p, q.c, q.zhil && ((mm, lw) => `<path d="M2 0H${f(q.zhil[0] * 0.9)}" fill="none" ${o(lw * 0.8)} opacity=".6"/>`))] }); return vpisat(q.celyy ? { ...fig } : fig, q.X, q.Y, q.w * k, q.h * k, q.celyy ? (m === C ? C : K) : m, 0.7); }).join('');
  return sheet(P, det + `<rect x="139" y="199" width="62" height="78" rx="3" fill="${m === C ? '#eaf3fb' : '#fff'}" stroke="#9aa7b3" stroke-width=".4"/>${vpisat(cvetok(obr), 142, 202, 56, 72, m, 0.5)}` + text('так получится', 170, 282, 3.6, 's'));
};

/* ---------- Трафареты ---------- */
const TRF = {
  romashka: figura({ tela: [...venchik({ n: 10, forma: 'uzkie', R: 50, r0: 17, W: 15 }).map((p) => T(p, '')), T(krugT(0, 0, 12), '')] }),
  pyat: figura({ tela: [...venchik({ n: 5, forma: 'kruglye', R: 50, r0: 15, W: 36 }).map((p) => T(p, '')), T(krugT(0, 0, 11), '')] }),
  shest: figura({ tela: [...venchik({ n: 6, forma: 'serdechkom', R: 50, r0: 14, W: 32 }).map((p) => T(p, '')), T(krugT(0, 0, 10), '')] }),
  tyulpan: figura({ tela: [T([...krivaya([0, 57], [-20, 48], [-15.5, 24], 10), ...krivaya([-15.5, 24], [-10, 8], [0, -3], 8), ...krivaya([0, -3], [10, 8], [15.5, 24], 8), ...krivaya([15.5, 24], [20, 48], [0, 57], 10)], ''), ...[1, -1].map((s) => T([[-6, 58], ...krivaya([-6, 58], [-31, 54], [-29, 24], 10), ...krivaya([-29, 24], [-28, 10], [-23, 0], 6), ...krivaya([-23, 0], [-19, 8], [-18.5, 18], 5), ...krivaya([-18.5, 18], [-24, 46], [-6, 58], 10)].map(([x, y]) => [x * s, y]), '')), T(pryam(-2.6, 63, 5.2, 78), ''), ...[1, -1].map((s) => T([[-7, 136], ...krivaya([-7, 136], [-22, 104], [-38, 72], 10), ...krivaya([-38, 72], [-30, 132], [-7, 136], 10)].map(([x, y]) => [x * s, y]), ''))] }),
  list: figura({ tela: [T(povernut(lepestok('ostrye', 40, 18), 0).filter(([x]) => x >= -0.01).map(([x, y]) => [x + 1.4, y]), ''), T(lepestok('ostrye', 40, 18).filter(([x]) => x <= 0.01).map(([x, y]) => [x - 1.4, y]), '')] }),
};
const trafaret = (mesta) => () => sheet(P, mesta.map(([id, x, y, w, h, a = 0]) => `<g transform="rotate(${a} ${x + w / 2} ${y + h / 2})">${vpisat(TRF[id], x, y, w, h, 'trafaret', 0.5)}</g>`).join('') + text('Вырежьте серое. Закрашивайте губкой, почти сухой: краска не затечёт под край.', 105, 285, 4, 's'), false);
const TRAFARETY = {
  romashka: ['Большая ромашка', 'большая ромашка', [['romashka', 12, 16, 186, 186], ['list', 40, 206, 40, 72, -62], ['list', 128, 206, 40, 72, 62]]],
  raznye: ['Шесть цветков', 'шесть цветков', [['pyat', 12, 10, 88, 88], ['romashka', 110, 10, 88, 88], ['shest', 12, 102, 88, 88], ['pyat', 118, 110, 72, 72], ['romashka', 20, 200, 72, 72], ['shest', 116, 196, 78, 78]]],
  tyulpany: ['Шесть тюльпанов', 'шесть тюльпанов', [0, 1, 2, 3, 4, 5].map((i) => ['tyulpan', 9 + (i % 3) * 65, 12 + Math.floor(i / 3) * 134, 62, 126])],
  venok: ['Венок', 'венок из цветов', [0, 1, 2, 3, 4, 5].flatMap((i) => { const a = (i * 60 * Math.PI) / 180; const [x, y] = [105 + 78 * Math.sin(a), 140 - 78 * Math.cos(a)]; const b = a + Math.PI / 6; const [u, v] = [105 + 72 * Math.sin(b), 140 - 72 * Math.cos(b)]; const d = i % 2 ? 42 : 48; return [[['pyat', 'romashka', 'shest'][i % 3], x - d / 2, y - d / 2, d, d], ['list', u - 6.5, v - 14, 13, 28, i * 60 + 30 + 90]]; })],
};

/* ---------- Объёмные картинки ---------- */
const fonK = (inner, fon = '#eaf3fb') => `<rect width="100" height="100" fill="${fon}"/>${inner}`;
/** Свёрнутая роза: r — радиус, c — цвета от наружного витка к середине. */
const roza3d = (x, y, r, c, lw = 0.7) => { const v = (q, a, n = 7) => put(Array.from({ length: 84 }, (_, i) => { const u = (i * 2 * Math.PI) / 84; const rr = q * (1 + 0.045 * Math.cos(n * u + a)); return [rr * Math.cos(u), rr * Math.sin(u)]; })); const n = 7; return `<g transform="translate(${x} ${y})"><ellipse cx="${f(r * 0.06)}" cy="${f(r * 0.16)}" rx="${f(r * 1.02)}" ry="${f(r * 0.98)}" fill="#24425c" opacity=".18"/>${Array.from({ length: n }, (_, i) => { const q = r * (1 - i * 0.135); const cc = c[Math.min(c.length - 1, Math.floor((i * c.length) / n))]; return `<g transform="rotate(${i * 31}) translate(${f(r * 0.012 * i)} 0)"><path d="${v(q, i)}" fill="${cc}" ${o(lw)}/><path d="${v(q * 0.93, i)}" fill="${smesh(cc, 0.9)}"/></g>`; }).join('')}<path d="M${f(-r * 0.06)} ${f(r * 0.03)}C${f(-r * 0.12)} ${f(-r * 0.1)} ${f(r * 0.08)} ${f(-r * 0.14)} ${f(r * 0.11)} 0" fill="none" ${o(lw)}/></g>`; };
/** Цветок из слоёв: каждый слой с тенью, лепестки у основания темнее. */
const pyshnyy = (x, y, r, { forma, n, c, seredina = '#ffd23f', w, lw = 0.7, sloyov = 4 }) => `<g transform="translate(${x} ${y})">${[1, 0.79, 0.58, 0.38].slice(0, sloyov).map((q, i) => { const p = venchik({ n, forma, R: r * q, r0: r * q * 0.06, ...(w && { W: r * q * w }), a0: i % 2 ? 180 / n : 0 }); const t = p.map((z) => `<path d="${put(z)}"/>`).join(''); return `<g transform="translate(${f(r * 0.03)} ${f(r * 0.06)})" fill="#24425c" opacity=".22">${t}</g>${p.map((z) => `<path d="${put(z)}" fill="${c[Math.min(i, c.length - 1)]}" ${o(lw)}/><path d="${put(z.map(([a, b]) => [a * 0.62, b * 0.62]))}" fill="${smesh(c[Math.min(i, c.length - 1)], 0.84)}" opacity=".75"/>`).join('')}`; }).join('')}<circle r="${f(r * 0.13)}" fill="${seredina}" ${o(lw)}/></g>`;
const tyulpan3d = (x, y, k) => `<path d="M${x} ${y + 48 * k}Q${x + 3 * k} ${y + 100 * k} ${x} ${y + 150 * k}" fill="none" stroke="#222" stroke-width="${f(7.4 * k)}"/><path d="M${x} ${y + 48 * k}Q${x + 3 * k} ${y + 100 * k} ${x} ${y + 150 * k}" fill="none" stroke="${STEB}" stroke-width="${f(5.6 * k)}"/>${stenki(figura({ tela: [T(TYULPAN.map(([a, b]) => [a * 0.72, b * 0.72 - 36]), '#fff')] }), [0, 45, 90, 135, 180, 225, 270, 315], { yaw: 22, pitch: 14 }, k * 1.25, x, y + 4 * k, { c: '#f0544f' })}`;
const kalla3d = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 34Q4 70 0 112" fill="none" stroke="#222" stroke-width="7.4"/><path d="M0 34Q4 70 0 112" fill="none" stroke="${STEB}" stroke-width="5.6"/><path d="M-4 40C-14 26 -30 8 -26 -14C-22 -34 -4 -40 8 -52C14 -36 32 -26 28 -4C25 14 12 28 4 40Z" fill="${smesh(c, 0.9)}" ${o(1.1)}/><path d="M-2 22C-20 12 -28 -4 -26 -14C-22 -34 -4 -40 8 -52C14 -36 32 -26 28 -4C26 8 14 18 -2 22Z" fill="${c}" ${o(0.8)}/><path d="M2 14L4 -24" stroke="#222" stroke-width="7.4" stroke-linecap="round"/><path d="M2 14L4 -24" stroke="#ffc02e" stroke-width="5.6" stroke-linecap="round"/><path d="M-4 40C-14 28 -24 14 -26 -8C-14 10 8 16 27 -2C24 16 12 28 4 40Z" fill="${smesh(c, 0.96)}" ${o(1.1)}/></g>`;
const pompon = (x, y, r, c, lw = 0.45) => `<g transform="translate(${x} ${y})"><ellipse cx="1" cy="${f(r * 0.14)}" rx="${r}" ry="${f(r * 0.98)}" fill="#24425c" opacity=".16"/>${[1, 0.82, 0.64, 0.46, 0.28].map((q, i) => venchik({ n: 26 - i * 4, forma: 'uzkie', R: r * q, r0: r * q * 0.1, W: r * 0.17, a0: i * 9 }).map((p) => `<path d="${put(p)}" fill="${c[Math.min(3, i)]}" ${o(lw)}/>`).join('')).join('')}</g>`;
const narciss3d = (x, y, r) => `<g transform="translate(${x} ${y})"><g transform="scale(${f(r / 47)})">${[30, 90, 150, 210, 270, 330].map((a, j) => `<path d="${put(venchik({ n: 1, forma: 'ostrye', R: 47, W: 36, a0: a })[0])}" fill="${j % 2 ? '#fff3b0' : '#fff9d6'}" ${o(1)}/>`).join('')}<path d="M-12 4L-19 -13H19L12 4Q0 11 -12 4Z" fill="#f08a2a" ${o(1)}/><path d="${put([...Array.from({ length: 56 }, (_, i) => { const u = (i * 2 * Math.PI) / 56; const q = 1 + 0.07 * Math.cos(14 * u); return [19.5 * q * Math.cos(u), -13 + 8 * q * Math.sin(u)]; })])}" fill="#ff9f43" ${o(1)}/><ellipse cy="-12" rx="13" ry="4.4" fill="#c9640f"/></g></g>`;
const bolshoy3d = (x, y, r, c, lw = 0.7) => `<g transform="translate(${x} ${y})">${[[1, 6, 0], [0.72, 6, 30], [0.45, 5, 10]].map(([q, n, a0], i) => { const p = venchik({ n, forma: 'kruglye', R: r * q, a0 }); return `<g transform="translate(${f(r * 0.03)} ${f(r * 0.06)})" fill="#24425c" opacity=".2">${p.map((z) => `<path d="${put(z)}"/>`).join('')}</g>${p.map((z, j) => { const a = a0 + (j * 360) / n; return `<path d="${put(z)}" fill="${c[i]}" ${o(lw)}/><path d="${put(z.map(([u, v]) => [u * 0.6, v * 0.6]))}" fill="${smesh(c[i], 0.8)}" opacity=".7"/><path d="M0 0V${f(-r * q * 0.4)}" transform="rotate(${f(a)})" ${o(lw * 0.7)}/>`; }).join('')}`; }).join('')}<circle r="${f(r * 0.15)}" fill="#ffd23f" ${o(lw)}/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${f(r * 0.085 * Math.cos(i * 0.785))}" cy="${f(r * 0.085 * Math.sin(i * 0.785))}" r="${f(r * 0.016)}" fill="#e09a1a"/>`).join('')}</g>`;

const PYSH = { forma: 'kruglye', n: 6, c: ROZOV };
const SAK = { forma: 'serdechkom', n: 5, c: ['#ffc2d6', '#ffd3e2', '#ffe1eb', '#fff0f5'] };
const GEO = { forma: 'ostrye', n: 8, c: SIREN, w: 0.44 };
const ROM = { forma: 'uzkie', n: 12, c: ['#ffffff', '#ffffff', '#ffffff'], w: 0.34 };
const PUA = { forma: 'ostrye', n: 6, c: ['#3b9149', '#c92f36', '#e5484d', '#f0676f'], skladka: true, w: 0.5 };
const sloi3 = (q) => ({ ...q, rad: [66, 52, 38] });

/* ---------- Шаги ---------- */
const str = (d) => `<path d="${d}" fill="none" stroke="#3a78bd" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>`;
const SHAGI = () => {
  const lenta = (d, w, c = KRASN[1]) => `<path d="${d}" fill="none" stroke="#222" stroke-width="${w + 1.8}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  return [
    fonK(`<g transform="translate(-52 -50)">${spiral(100, 98, 42, C, KRASN[1], 3.2)}</g>` + nozhnicy(82, 24, 152, 0.66)),
    fonK(lenta('M52 64C74 66 88 52 84 36C80 20 60 14 46 20', 13) + roza3d(38, 62, 21, KRASN, 0.9) + str('M12 40Q20 26 34 28') + str('M28.500 22L35 28.200L27.500 33')),
    fonK(roza3d(50, 48, 36, KRASN, 1) + str('M9 50H2M5.500 46L2 50L5.500 54M91 50H98M94.500 46L98 50L94.500 54')),
    fonK(`<ellipse cx="50" cy="80" rx="19" ry="7" fill="${KRASN[1]}" ${o(1)}/><ellipse cx="50" cy="79" rx="12" ry="4" fill="#fff" opacity=".85"/>` + roza3d(50, 36, 28, KRASN, 1) + str('M20 52V68M15 63L20 69L25 63M80 52V68M75 63L80 69L85 63')),
  ];
};
const SHAGI2 = () => {
  const s = (x, y, r, i, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">${figura({ tela: [...venchik({ n: 6, forma: 'kruglye', R: r }).map((p) => T(p, ROZOV[i]))] }).risunok(C, 0.9)}</g>`;
  const izgib = (x, y, r, c) => `<g transform="translate(${x} ${y})">${[-1, 1].map((q) => `<path d="M0 0C${q * r * 0.5} ${r * 0.1} ${q * r * 0.95} ${-r * 0.1} ${q * r} ${-r * 0.62}C${q * r * 0.7} ${-r * 0.3} ${q * r * 0.4} ${-r * 0.2} 0 ${-r * 0.16}Z" fill="${c}" ${o(1)}/>`).join('')}<path d="M${-r * 0.34} ${-r * 0.02}Q${-r * 0.42} ${-r * 0.5} ${-r * 0.2} ${-r * 0.74}Q0 ${-r * 0.5} 0 ${-r * 0.06}Q0 ${-r * 0.5} ${r * 0.2} ${-r * 0.74}Q${r * 0.42} ${-r * 0.5} ${r * 0.34} ${-r * 0.02}Z" fill="${smesh(c, 1.05)}" ${o(1)}/></g>`;
  return [
    fonK(s(32, 34, 28, 0) + s(74, 30, 20, 1) + s(72, 72, 15, 2) + s(42, 80, 10, 3) + nozhnicy(16, 78, -50, 0.6)),
    fonK(tenPod(50, 74, 34, 7) + izgib(50, 72, 40, ROZOV[0]) + `<path d="M4 44L30 58" stroke="#222" stroke-width="7" stroke-linecap="round"/><path d="M4 44L30 58" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>` + str('M34 32Q26 34 22 42') + str('M20.500 35.500L21.500 43L28.500 40.500')),
    fonK(tenPod(50, 92, 30, 5) + izgib(50, 90, 36, ROZOV[0]) + izgib(50, 62, 27, ROZOV[1]) + izgib(50, 40, 19, ROZOV[2]) + `<circle cx="50" cy="14" r="5" fill="#ffd23f" ${o(1)}/>` + str('M88 24V60M83 54.500L88 61L93 54.500')),
    fonK(pyshnyy(50, 50, 44, { ...PYSH, lw: 0.9 })),
  ];
};

/* ---------- Список ---------- */
const para = (razdel, id, sdelat, name, alt, kart, altB) => [C, B].map((m) => [m === C ? razdel : 'raskraska', `cvetok-${id}${m === C ? '' : '-raskraska'}`, () => [sdelat(m)].flat(), () => (kart && (m === C || kart.length) ? kart(m) : listikom([sdelat(m)].flat()[0])), `${name}${m === C ? '' : ', раскраска'}`, m === C ? alt : altB ?? `${alt}, раскраска`]);
const KONT = [['romashka', 'Ромашка'], ['romashka-prostaya', 'Ромашка, 8 лепестков'], ['pyat-lepestkov', '5 лепестков'], ['shest-lepestkov', '6 лепестков'], ['vosem-lepestkov', '8 лепестков'], ['yablonya', 'Лепестки сердечком'], ['narciss', 'Острые лепестки'], ['podsolnuh', 'Подсолнух'], ['roza', 'Роза'], ['tyulpan', 'Тюльпан'], ['romashka-na-steble', 'Ромашка на стебле'], ['roza-na-steble', 'Роза на стебле'], ['gvozdika', 'Гвоздика']];
const RYADY = [[120, 50], [80, 60, 30], [40, 20, 10]];
const pyat = cvetok('pyat-lepestkov');
const rom = cvetok('romashka-prostaya');
const RAZN = ['pyat-lepestkov', 'shest-lepestkov', 'vosem-lepestkov', 'yablonya', 'romashka-prostaya'].map(cvetok);
const MEL = ['pyat-lepestkov', 'yablonya', 'romashka-prostaya', 'nezabudka', 'shest-lepestkov', 's-lichikom', 'vosem-lepestkov'].map(cvetok);
const lepK = (L, W) => lep('uzkie', L, W);
const polnyy = (s) => () => listikom([s()].flat()[0]);
const kont = (razdel, id, sdelat, name, alt) => [razdel, `cvetok-${id}`, () => [sdelat()].flat(), polnyy(sdelat), name, alt];
const SPISOK = [
  ...KONT.map(([id, name]) => ['kontury', `cvetok-${id}-kontur`, () => [odin(id, K)], () => kartinka(cvetok(id), K), name, `${name}: контур для вырезания`]),
  kont('razmery', 'razmery-5-lepestkov', () => razmery(pyat, RYADY, K), 'Восемь размеров', 'Шаблон цветка в восьми размерах: от 1 до 12 см'),
  kont('razmery', 'razmery-romashka', () => razmery(rom, RYADY, K), 'Ромашка, восемь размеров', 'Шаблон ромашки в восьми размерах: от 1 до 12 см'),
  kont('razmery', '4-na-liste', () => setka([pyat], 2, 2, K), 'Четыре на листе', 'Четыре одинаковых цветка на листе: шаблон'),
  kont('razmery', 'romashki-6-na-liste', () => setka([rom], 2, 3, K), 'Шесть ромашек', 'Шесть ромашек на листе: шаблон'),
  kont('razmery', '12-na-liste', () => setka(RAZN, 3, 4, K), 'Двенадцать разных', 'Двенадцать цветков разной формы на листе: шаблон'),
  kont('razmery', '40-malenkih', () => setka(RAZN, 5, 8, K, 0.5), 'Сорок маленьких', 'Сорок маленьких цветочков на листе: шаблон'),
  kont('razmery', 'tyulpany-9-na-liste', () => setka([cvetok('tyulpan')], 3, 3, K), 'Девять тюльпанов', 'Девять тюльпанов на листе: шаблон'),
  kont('lepestki', 'lepestok-romashki-a4', () => krupno(lepK(262, 124), K), 'Ромашки, на весь лист', 'Лепесток ромашки: шаблон на весь лист А4'),
  kont('lepestki', 'lepestok-romashki-2', () => setka([lepK(262, 92)], 2, 1, K), 'Ромашки, два на листе', 'Лепестки ромашки, два на листе А4: шаблон'),
  kont('lepestki', 'lepestok-romashki-4', () => setka([lepK(131, 74)], 2, 2, K), 'Ромашки, четыре', 'Лепестки ромашки, четыре на листе А4: шаблон'),
  kont('lepestki', 'lepestok-romashki-12', () => setka([lepK(86, 40)], 4, 3, K), 'Ромашки, двенадцать', 'Лепестки ромашки, двенадцать на листе А4: шаблон'),
  kont('lepestki', 'lepestki-kruglye', () => triRazmera('kruglye', 0.68)(K), 'Круглые, три размера', 'Круглые лепестки цветка в трёх размерах: шаблон'),
  kont('lepestki', 'lepestki-serdechkom', () => triRazmera('serdechkom', 0.7)(K), 'Сердечком, три размера', 'Лепестки цветка сердечком в трёх размерах: шаблон'),
  kont('lepestki', 'lepestki-ostrye', () => triRazmera('ostrye', 0.52)(K), 'Острые, три размера', 'Острые лепестки цветка в трёх размерах: шаблон'),
  kont('lepestki', 'listya-kontur', () => listya(K), 'Листья', 'Листья для цветов: шаблон для вырезания'),
  ['lepestki', 'cvetok-listya-cvetnye', () => [listya(C)], () => listikom(listya(C)), 'Листья, цветные', 'Зелёные листья для цветов: вырезать'],
  ['lepestki', 'cvetok-stebli', () => [stebli(C)], () => listikom(stebli(C)), 'Стебли с листьями', 'Стебли с листьями для цветов: вырезать'],
  ['lepestki', 'cvetok-romashka-s-pozhelaniyami', () => pozhelaniya(C), () => { const s = figura({ tela: [...venchik({ n: 12, forma: 'uzkie', R: 50, r0: 8, W: 21 }).map((p, i) => { const a = i * 30; return T(p, '#fff', (m, lw) => `<g transform="rotate(${a})">${[34, 38, 42].map((y) => `<path d="M-6 ${-y}H6" stroke="#9fb3c6" stroke-width="${f(lw)}"/>`).join('')}</g>`); }), T(krugT(0, 0, 18), '#ffd23f')] }); return fonK(vpisat(s, 4, 4, 92, 92, C, 0.8)); }, 'С пожеланиями, 4 листа', 'Большая ромашка из лепестков с местом для пожеланий'],
  ...para('obyomnye', 'roza-spiral', rozaBolshaya(KRASN[1]), 'Роза', 'Роза из бумаги: шаблон-спираль', (m) => (m === C ? fonK(roza3d(50, 49, 43, KRASN, 0.8)) : listikom(rozaBolshaya(KRASN[1])(m)))),
  ...para('obyomnye', 'rozy-4', rozyChetyre, 'Четыре маленькие розы', 'Четыре маленькие розы из бумаги: шаблоны-спирали', (m) => (m === C ? fonK([[28, 28, KRASN], [72, 28, ROZOV], [28, 72, ZHELT], [72, 72, SIREN]].map(([x, y, c]) => roza3d(x, y, 20, c, 0.7)).join('')) : listikom(rozyChetyre(m)))),
  ...para('obyomnye', 'pyshnyy', sloi(PYSH), 'Пышный, 4 слоя', 'Объёмный цветок из бумаги, четыре слоя: шаблон', (m) => (m === C ? fonK(pyshnyy(50, 49, 45, PYSH)) : listikom(sloi(PYSH)(m)))),
  ...para('obyomnye', 'tyulpan-obyomnyy', tyulpanObyom, 'Тюльпан', 'Объёмный тюльпан из бумаги: шаблон', (m) => (m === C ? fonK(tyulpan3d(50, 34, 0.72)) : listikom(tyulpanObyom(m)))),
  ...para('obyomnye', 'romashka-obyomnaya', sloi(sloi3(ROM)), 'Ромашка, 3 слоя', 'Объёмная ромашка из бумаги, три слоя: шаблон', (m) => (m === C ? fonK(pyshnyy(50, 49, 45, { ...ROM, sloyov: 3 }), '#cfe6f5') : listikom(sloi(sloi3(ROM))(m)))),
  ...para('obyomnye', 'kally', kally, 'Каллы, 4 штуки', 'Каллы из бумаги: шаблон на четыре цветка', (m) => (m === C ? fonK(kalla3d(30, 44, 0.62, '#ffd3e2') + kalla3d(68, 38, 0.72, '#ffffff'), '#cfe6f5') : listikom(kally(m)))),
  ...para('obyomnye', 'narciss-obyomnyy', narciss, 'Нарциссы, 2 штуки', 'Объёмные нарциссы из бумаги: шаблон', (m) => (m === C ? fonK(narciss3d(50, 50, 45), '#cfe6f5') : listikom(narciss(m)))),
  ...para('obyomnye', 'hrizantema-bahroma', bahroma([ZHELT[2], ROZOV[1], SIREN[1], '#ff9f43', KRASN[1]]), 'Хризантемы из полосок', 'Хризантемы из полосок с бахромой: шаблон', (m) => (m === C ? fonK(pompon(33, 32, 27, ZHELT) + pompon(68, 68, 28, ROZOV)) : listikom(bahroma([1, 2, 3, 4, 5])(m)))),
  ...para('obyomnye', 'sakura', sloi(SAK), 'Цветок яблони, 4 слоя', 'Объёмный цветок яблони из бумаги: шаблон', (m) => (m === C ? fonK(pyshnyy(50, 51, 46, { ...SAK, seredina: '#c7dd6a' })) : listikom(sloi(SAK)(m)))),
  ...para('obyomnye', 'georgin', sloi(GEO), 'Георгин, 4 слоя', 'Объёмный георгин из бумаги: шаблон', (m) => (m === C ? fonK(pyshnyy(50, 49, 45, GEO)) : listikom(sloi(GEO)(m)))),
  ...para('obyomnye', 'puansettiya-obyomnaya', sloi(PUA), 'Пуансеттия на ёлку', 'Пуансеттия из бумаги, рождественский цветок на ёлку: шаблон', (m) => (m === C ? fonK(pyshnyy(50, 49, 45, PUA)) : listikom(sloi(PUA)(m)))),
  ['obyomnye', 'cvetok-bolshoy-na-stenu', bolshoy, () => fonK(bolshoy3d(50, 49, 45, ['#5bb8c9', '#7fd0dc', '#b2e5ec'])), 'Большой на стену, 50 см', 'Большой цветок из бумаги на стену: шаблоны лепестков'],
  ...[...SVERHU_ID, ...SBOKU_ID].flatMap((id) => para('cvetnye', id, (m) => odin(id, m), imya(id), `Цветной шаблон ${kogo(id)}: вырезать из бумаги`, (m) => kartinka(cvetok(id), m, m === C ? '#eaf3fb' : '#fff', 5, 0.8), `Шаблон ${kogo(id)}: раскрасить и вырезать`)),
  ['cvetnye', 'cvetok-12-cvetnyh', () => [setka([...MEL, ...['gerbera', 'mak', 'vasilyok', 'roza', 'romashka'].map(cvetok)], 3, 4, C)], () => listikom(setka([...MEL, ...['gerbera', 'mak', 'vasilyok', 'roza', 'romashka'].map(cvetok)], 3, 4, C)), 'Двенадцать разных', 'Двенадцать разных цветков на листе, цветные'],
  ['cvetnye', 'cvetok-40-cvetnyh', () => [setka(MEL, 5, 8, C, 0.5)], () => listikom(setka(MEL, 5, 8, C, 0.5)), 'Сорок маленьких', 'Сорок маленьких цветных цветочков на листе'],
  ...para('buket', 'buket-v-obyortke', buket, 'Букет в обёртке, 3 листа', 'Букет из бумаги: детали для вырезания', (m) => fonK(`<g transform="translate(16.500 1) scale(.32)">${buketGotov(m, 1.8)}</g>`, m === C ? '#eaf3fb' : '#fff')),
  ...Object.entries(APPL).flatMap(([id, a]) => para('buket', `v-${id}`, applListy(id), `${a.name}, 2 листа`, `Аппликация «${a.name}»`, (m) => fonK(`<g transform="${a.vid}">${APPL_G(id, m, 1.7)}</g>`, m === C ? '#eaf3fb' : '#fff'))),
  ...Object.entries(VAZY).map(([id, [name]]) => ['vazy', `cvetok-vaza-${id}`, () => [krupno(vazaF(id, false), K)], () => kartinka(vazaF(id, false), K, '#fff', 8), name, `Шаблон вазы «${name}»: контур для вырезания`]),
  ['vazy', 'cvetok-vazy-cvetnye', () => [setka(Object.keys(VAZY).map((id) => vazaF(id)), 2, 2, C)], () => listikom(setka(Object.keys(VAZY).map((id) => vazaF(id)), 2, 2, C)), 'Четыре цветные', 'Четыре цветные вазы для аппликации'],
  ['vazy', 'cvetok-vazy-raskraska', () => [setka(Object.keys(VAZY).map((id) => vazaF(id)), 2, 2, B)], () => listikom(setka(Object.keys(VAZY).map((id) => vazaF(id)), 2, 2, B)), 'Четыре, раскрасить', 'Четыре вазы для аппликации, раскрасить'],
  ...Object.entries(CHASTI).flatMap(([id, [, name]]) => para('applikaciya', `${id}-po-chastyam`, chastyami(id), name, `Аппликация «${name}»: детали для вырезания`)),
  ...Object.entries(TRAFARETY).map(([id, [name, alt, mesta]]) => ['trafarety', `cvetok-trafaret-${id}`, () => [trafaret(mesta)()], () => listikom(trafaret(mesta)()), name, `Трафарет цветов: ${alt}`]),
];

const SCENA = () => {
  const st1 = (x1, y1, x2, y2, dx, w = 4) => { const d = `M${x1} ${y1}Q${x1 + dx} ${(y1 + y2) / 2} ${x2} ${y2}`; return `<path d="${d}" fill="none" stroke="#222" stroke-width="${w + 2}"/><path d="${d}" fill="none" stroke="${STEB}" stroke-width="${w}"/>`; };
  const V = [['roza', 128, 92, 78, 6], ['romashka', 62, 122, 66, -8], ['gerbera', 198, 124, 70, 14], ['tyulpan-g', 92, 46, 54, -4], ['mak', 168, 44, 62, 8], ['nezabudka', 120, 158, 48, 2], ['pion', 70, 180, 54, -4], ['vasilyok', 176, 182, 52, 4]];
  return `<defs><linearGradient id="stena" x2="0" y2="1"><stop stop-color="#fdf3e4"/><stop offset="1" stop-color="#fbe6cf"/></linearGradient></defs><rect width="540" height="360" fill="url(#stena)"/>
  <path d="M0 288H540V360H0Z" fill="#dfeaf3"/><path d="M0 288H540" stroke="#a9bccb" stroke-width="3"/>
  ${bolshoy3d(340, 84, 74, ['#5bb8c9', '#7fd0dc', '#b2e5ec'], 1.1)}${bolshoy3d(462, 62, 52, ['#f07fae', '#fbadcc', '#ffd9e7'], 1)}${bolshoy3d(446, 164, 42, ['#f7a823', '#ffd23f', '#ffe99a'], 1)}
  ${tenPod(128, 330, 66, 9)}${V.map(([, x, y, , dx]) => st1(128 + (x - 128) * 0.1, 240, x, y, dx)).join('')}
  ${[[96, 214, 62, 30, -62, LIST], [160, 214, 62, 30, 62, LIST2], [100, 108, 58, 26, -30, LIST2], [156, 108, 58, 26, 34, LIST]].map((q) => listV(...q, C, 1)).join('')}
  ${V.map(([id, x, y, d]) => cvetokG(id, x, y, d, C, 1)).join('')}${vpisat(vazaF('shar'), 68, 204, 120, 126, C, 1.2)}
  ${tenPod(262, 340, 36, 7)}${roza3d(262, 306, 36, KRASN, 1.1)}${tenPod(334, 346, 30, 6)}${roza3d(334, 318, 28, ZHELT, 1)}
  <g transform="translate(392 214) rotate(5)"><rect x="3" y="4" width="98" height="134" fill="#24425c" opacity=".16"/><rect width="98" height="134" fill="#fff" ${o(1)}/>${vpisat(cvetok('shest-lepestkov'), 8, 10, 82, 82, K, 1.3)}<path d="${krug(49, 112, 13)}" fill="#fff" ${o(1.3)}/></g>${nozhnicy(498, 312, -152, 1.35)}`;
};

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const pg = await b.newPage({ viewport: { width: 1900, height: 700 } });
  const kv = (svg, s = 230) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="background:#fff">${svg}</svg>`;
  const out = (process.argv[4] ?? '').split(',').flatMap((k) => (k === 'shagi' ? [...SHAGI(), ...SHAGI2()].map((s) => kv(s, 460)) : k === 'scena' ? [`<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`] : k.startsWith('=') ? SPISOK.filter((x) => x[1].includes(k.slice(1)) || x[0] === k.slice(1)).map((x) => kv(x[3]())) : SPISOK.filter((x) => x[1] === `cvetok-${k}`).flatMap((x) => x[2]().map((s) => s.replace(/width="210mm" height="297mm"/, 'width="372" height="526"')))));
  await pg.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${out.join('')}`);
  await pg.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}

mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const jobs = [];
const cards = {};
for (const [razdel, id, listy, kart, label, alt] of SPISOK) {
  (cards[razdel] ??= []).push(card(id, label, alt));
  if (only && !id.includes(only)) continue;
  jobs.push(async (pg) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
}
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}cvety-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
if (!only || only === 'shagi') { SHAGI().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}roza-${i + 1}.webp`, s))); SHAGI2().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}sloi-${i + 1}.webp`, s))); }
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length])));

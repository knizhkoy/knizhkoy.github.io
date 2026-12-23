// Новогодний шар из бумаги: цветные и контуры, объёмные (из полосок, из шести и из двадцати кругов, веером), рамки для фото, шары на окно, «укрась шар».
import { L, P, sheet, text } from './listy.mjs';
import { f, gladko, krug, krugT, povernut, put, setka, trafaret, vpisat, zvezdaT } from './kontury.mjs';
import { cv, klip, lico, nozhnicy, o, serdce, snezhok, zvyozdochka } from './ukrasheniya.mjs';
import { at, det, kak, lin, okrugl, sgib, slovo } from './podelki.mjs';
import { povorot3, smesh } from './prostranstvo.mjs';
import { risovannaya } from './risovannye.mjs';
import { elka, OBYOM, obyom2d, UZOR } from './girlyandy.mjs';
import { FORMY, NABORY_I, poyas, sharFormy } from './igrushki-figury.mjs';
import { lapa, visit } from './igrushki.mjs';

const [C, B, K] = ['cvet', 'chb', 'kontur'];
const [KR, ZE, SI, ZH, OR, RO, FI, GO, BE] = ['#e5484d', '#4bab78', '#3f86c9', '#ffd23f', '#ff9f3b', '#ff8fb0', '#9a7be0', '#7cc4ee', '#ffffff'];
const [KREM, LED, ZOL, NOCH] = ['#fff4dc', '#eaf3fb', '#f2c14e', '#2b5f9e'];
const nichego = () => '';
const F = (m) => `<rect width="100" height="100" fill="${m === C ? LED : '#fff'}"/>`;

/* ---------- Плоские: поле 100 × 111, середина шара (50, 62), радиус 49 ---------- */
const S = (c, risunok = nichego) => sharFormy('krug', c, risunok);
/** n рисунков по кругу радиуса r. */
const krugom = (n, a0, r, risunok) => Array.from({ length: n }, (_, i) => { const a = ((a0 + (i * 360) / n) * Math.PI) / 180; return risunok(f(50 + r * Math.cos(a)), f(62 + r * Math.sin(a))); }).join('');
const okoshko = (fig, m, lw) => det(krug(50, 63, 36), KREM, m, lw * 1.4) + vpisat(fig, 21, 34, 58, 58, m, lw);
const romb = (x, y, w, h, c, m, lw) => det(`M${x} ${f(y - h)}l${w} ${h}l${-w} ${h}l${-w} ${-h}Z`, c, m, lw);
const sugrob = (y, c, m, lw) => det(`M-4 ${y}Q26 ${y - 12} 52 ${y - 2}T106 ${y - 4}V118H-4Z`, c, m, lw);
export const SHK = S(BE);
export const SHARY = [
  { id: 'shar-snezhinki', name: 'Со снежинками', kogo: 'новогоднего шара со снежинками', fig: S(KR, (m, lw) => snezhok(50, 62, 25, BE, m, lw) + krugom(6, 30, 38, (x, y) => snezhok(x, y, 7, BE, m, lw)) + krugom(6, 0, 40, (x, y) => det(krug(x, y, 2.6), BE, m, lw))) },
  { id: 'shar-zvyozdy', name: 'Со звёздами', kogo: 'новогоднего шара со звёздами', fig: S(SI, (m, lw) => [[50, 61, 18], [23, 47, 8], [77, 43, 9], [28, 80, 9.5], [74, 82, 8], [49, 30, 7.5], [50, 97, 7.5], [10, 65, 5.5], [90, 63, 5.5], [30, 27, 5], [69, 24, 5], [31, 101, 4.6], [69, 101, 4.6]].map(([x, y, r]) => zvyozdochka(x, y, r, ZH, m, lw)).join('') + [[38, 43], [62, 38], [12, 50], [89, 48], [20, 66], [80, 63], [41, 86], [61, 90], [16, 88], [86, 83], [50, 18]].map(([x, y]) => det(krug(x, y, 1.7), BE, m, lw)).join('')) },
  { id: 'shar-yolochki', name: 'С ёлочками', kogo: 'новогоднего шара с ёлочками', fig: S(ZE, (m, lw) => poyas(38, 38, KREM, (x, y) => elka(x, y - 1, 15, m, lw), m, lw, 25) + poyas(28, 6, ZH, nichego, m, lw) + poyas(80, 6, ZH, nichego, m, lw) + [[34, 25], [50, 21], [66, 25], [34, 100], [50, 104], [66, 100]].map(([x, y]) => det(krug(x, y, 2.4), BE, m, lw)).join('')) },
  { id: 'shar-2027', name: 'С цифрами 2027', kogo: 'новогоднего шара с цифрами 2027', fig: S(NOCH, (m, lw) => poyas(38, 38, KREM, nichego, m, lw) + poyas(28, 6, ZH, nichego, m, lw) + poyas(80, 6, ZH, nichego, m, lw) + slovo('2027', 50, 75, 34, m, KR) + [[33, 25], [67, 25], [50, 23], [34, 101], [50, 104], [66, 101]].map(([x, y]) => snezhok(x, y, 5, BE, m, lw)).join('')) },
  { id: 'shar-kozochka', name: 'С козочкой', kogo: 'новогоднего шара с козочкой', fig: S(KR, (m, lw) => at(0, 12, UZOR.goroh(100, 102, m, lw, BE)) + okoshko(risovannaya('kozy', 'golova'), m, lw)) },
  { id: 'shar-ded-moroz', name: 'С Дедом Морозом', kogo: 'новогоднего шара с Дедом Морозом', fig: S(SI, (m, lw) => at(-4, 12, UZOR.sneg(110, 102, m, lw, BE)) + okoshko(risovannaya('dedmoroz', 'golova-deda'), m, lw)) },
  { id: 'shar-domik', name: 'С зимним домиком', kogo: 'новогоднего шара с домиком', fig: S('#2b4a78', (m, lw) => det(krug(77, 36, 8), ZH, m, lw) + [[30, 29], [50, 22], [16, 48], [90, 58], [60, 36]].map(([x, y]) => zvyozdochka(x, y, 3.4, ZH, m, lw)).join('') + sugrob(86, BE, m, lw) + elka(14, 76, 15, m, lw) + elka(87, 76, 14, m, lw) + vpisat(NABORY_I.retro[2], 28, 40, 44, 50, m, lw) + sugrob(100, '#dfeaf6', m, lw)) },
  { id: 'shar-snegovik', name: 'Со снеговиком', kogo: 'новогоднего шара со снеговиком', fig: S(GO, (m, lw) => [[26, 30], [72, 28], [14, 52], [87, 50], [30, 50], [73, 56], [12, 70], [90, 72], [50, 19]].map(([x, y]) => det(krug(x, y, 2.6), BE, m, lw)).join('') + sugrob(92, BE, m, lw) + elka(16, 84, 12, m, lw) + elka(85, 83, 13, m, lw) + vpisat(NABORY_I.zima[0], 26, 27, 48, 74, m, lw)) },
  { id: 'shar-vyazanyy', name: 'Вязаный узор', kogo: 'новогоднего шара с вязаным узором', fig: S(KR, (m, lw) => poyas(23, 6, BE, nichego, m, lw) + poyas(34, 19, NOCH, (x, y) => romb(x, y, 5.5, 7, BE, m, lw), m, lw, 14) + poyas(58, 20, BE, (x, y) => snezhok(x, y, 7.4, KR, m, lw), m, lw, 19) + poyas(83, 14, NOCH, (x, y) => serdce(x, y, 4.4, BE, m, lw), m, lw, 13)) },
  { id: 'shar-ledenec', name: 'В полоску', kogo: 'новогоднего шара в полоску', fig: S(BE, (m, lw) => `<g transform="translate(-6 6) scale(1.5)">${UZOR.poloski(80, 80, m, lw / 1.5, KR)}</g>`) },
];
const PO_ID = Object.fromEntries(SHARY.map((q) => [q.id.slice(5), q.fig]));
export const formy = () => setka(Object.keys(FORMY).map((v) => sharFormy(v, BE, nichego)), 2, 3, K);
export const poSkolko = (kol, ryadov) => setka([SHK], kol, ryadov, K);

/* ---------- Из полосок ---------- */
const POLOSKA = 'M5 4Q95 -4 185 4A5 5 0 0 1 185 14Q95 22 5 14A5 5 0 0 1 5 4Z';
const ZNAK = { sneg: (x, y, r, c, m, lw) => snezhok(x, y, r, c, m, lw), elka: (x, y, r, c, m, lw) => elka(x, y, r * 1.1, m, lw, c), zvezda: (x, y, r, c, m, lw) => zvyozdochka(x, y, r, c, m, lw), tochka: (x, y, r, c, m, lw) => det(krug(x, y, r * 0.5), c, m, lw), serdce: (x, y, r, c, m, lw) => serdce(x, y, r, c, m, lw) };
const POLOSY = { ng: [[KR, 'sneg', BE], [KREM, 'elka', ZE]], zima: [[SI, 'sneg', BE], [LED, 'zvezda', SI]], raduga: [KR, OR, ZH, '#9ccf76', GO, SI, FI].map((c) => [c, 'tochka', BE]) };
export const izPolosok = (vid, m) => sheet(P, Array.from({ length: 14 }, (_, i) => { const [c, u, c2] = POLOSY[vid][i % POLOSY[vid].length]; return at(10, 9 + i * 18.4, det(POLOSKA, c, m, 0.6) + [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((j) => ZNAK[u](95 + j * 18.5, 9, 6, c2, m, 0.4)).join('') + [7, 183].map((x) => `<circle cx="${x}" cy="9" r="1.3" fill="#fff" ${o(0.4)}/>`).join('')); }).join('') + text('Вырежьте полоски, проколите дырочки. Сложите стопкой и проденьте нитку с бусиной сначала', 105, 274, 4.1, 's') + text('через нижние дырочки, потом через верхние. Потяните: полоски выгнутся. Расправьте их по кругу.', 105, 280, 4.1, 's') + text('Выйдет шар 11 см.', 105, 286, 4.1, 's'));
/** Готовый шар: задние полоски темнее, передние с узором. */
export const sharPolosok = (x, y, R, vid, m = C, n = 14) => {
  const nabor = POLOSY[vid];
  const rebra = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; const [c, u, c2] = nabor[i % nabor.length]; const [r1, r2] = [R * Math.sin(a - 0.16), R * Math.sin(a + 0.16)]; const cos = Math.cos(a); const d = `M0 ${f(-R)}A${f(Math.abs(r1))} ${f(R)} 0 0 ${r1 > 0 ? 1 : 0} 0 ${f(R)}A${f(Math.abs(r2))} ${f(R)} 0 0 ${r2 > 0 ? 0 : 1} 0 ${f(-R)}Z`; const cvet = m === C ? smesh(c, cos > 0 ? 0.84 + 0.16 * cos : 0.58) : cos > 0 ? '#fff' : '#dfe4ea'; return { cos, svg: `<path d="${d}" fill="${cvet}" ${o(R * 0.017)}/>` + (cos > 0.15 ? klip(d, [-48, -24, 0, 24, 48].map((g) => { const t = (g * Math.PI) / 180; return `<g transform="translate(${f(R * Math.sin(a) * Math.cos(t))} ${f(R * Math.sin(t))}) scale(${f(cos)} 1)">${ZNAK[u](0, 0, R * 0.1, c2, m, R * 0.011)}</g>`; }).join('')) : '') }; });
  return at(x, y, rebra.sort((a, b) => a.cos - b.cos).map((q) => q.svg).join('') + [-R, R].map((yy) => det(krug(0, yy, R * 0.075), ZOL, m, R * 0.017)).join(''));
};

/* ---------- Из двадцати кругов ---------- */
/** [край, середина, знак, цвет знака] */
const KRUGI20 = [[KR, KREM, 'zvezda', KR], [ZE, KREM, 'elka', ZE], [SI, LED, 'sneg', SI], [ZH, KREM, 'serdce', KR]];
const TREUG = (r) => [-90, 30, 150].map((a) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)]);
export const izDvadcati = (m) => { const r = 23.2; return sheet(P, Array.from({ length: 20 }, (_, i) => { const [c, c2, u, c3] = KRUGI20[(i + Math.floor(i / 4)) % 4]; const t = TREUG(r); return at(33 + (i % 4) * 48, 33 + Math.floor(i / 4) * 47.6, det(krug(0, 0, r), c, m, 0.6) + `<path d="${put(t)}" fill="${cv(m, c2)}"/>` + sgib(put(t)) + ZNAK[u](0, 0, 7.4, c3, m, 0.45)); }).join('') + kak(['1. Вырежьте круги. Края согните по пунктиру вверх, рисунком внутрь.', '2. Пять кругов склейте краями вокруг одной точки: это крышка. Ещё пять: это дно.', '3. Десять оставшихся склейте полосой, уголками то вверх, то вниз, и замкните в кольцо.', '4. Соедините кольцо с крышкой и дном. В крышку заранее вклейте нитку. Выйдет шар 9 см.'], 12, 258.5, 4.2, 7)); };
const FI5 = (1 + Math.sqrt(5)) / 2;
const VER = [[-1, FI5, 0], [1, FI5, 0], [-1, -FI5, 0], [1, -FI5, 0], [0, -1, FI5], [0, 1, FI5], [0, -1, -FI5], [0, 1, -FI5], [FI5, 0, -1], [FI5, 0, 1], [-FI5, 0, -1], [-FI5, 0, 1]].map((v) => v.map((q) => q / Math.hypot(1, FI5)));
const GRANI = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
export const sharDvadcat = (x, y, R, m = C, vid = { yaw: 22, pitch: 16 }) => {
  const v = VER.map((p) => povorot3(p, vid));
  const [a, r] = [1 / 0.9511, 1 / 0.9511 / Math.sqrt(3)];
  const sr = (...p) => [0, 1, 2].map((i) => p.reduce((s, q) => s + q[i], 0) / p.length);
  const t = (p) => p.map(([X, Y]) => [X * R, Y * R]);
  const kuski = GRANI.map((g, i) => { const [p, c] = [g.map((n) => v[n]), sr(...g.map((n) => v[n]))]; const nz = c[2] / Math.hypot(...c); const [, ser, u, zc] = KRUGI20[i % 4]; return nz < 0.02 ? null : { z: c[2], svg: `<path d="${put(t(p))}" fill="${m === C ? smesh(ser, 0.8 + 0.2 * nz) : '#fff'}" ${o(R * 0.014)}/><g transform="translate(${f(c[0] * R)} ${f(c[1] * R)}) scale(${f(nz)})">${ZNAK[u](0, 0, R * 0.19, zc, m, R * 0.012)}</g>` }; }).filter(Boolean);
  const rebra = new Map();
  GRANI.forEach((g, i) => g.forEach((n, j) => { const k = [n, g[(j + 1) % 3]].sort((p, q) => p - q).join(); if (!rebra.has(k)) rebra.set(k, i); }));
  const ploskosti = [...rebra].map(([k, i]) => { const [p, q] = k.split(',').map((n) => v[n]); const s = sr(p, q); const n = s.map((w) => w / Math.hypot(...s)); const dug = Array.from({ length: 13 }, (_, j) => { const w = (j / 12) * 2 - 1; const h = Math.sqrt(Math.max(0, r * r - ((a / 2) * w) ** 2)) - r / 2; return [0, 1, 2].map((e) => s[e] + ((q[e] - p[e]) / 2) * w + n[e] * h); }); return { z: s[2] * 1.12, svg: `<path d="${put(t(dug))}" fill="${m === C ? smesh(KRUGI20[i % 4][0], 0.72 + 0.28 * Math.abs(n[0])) : '#fff'}" ${o(R * 0.014)}/>` }; });
  return at(x, y, [...kuski, ...ploskosti].sort((p, q) => p.z - q.z).map((q) => q.svg).join(''));
};

/* ---------- Из шести больших кругов ---------- */
export const izShesti = (n, m) => { const [c, u, c2] = OBYOM.shariki[1][n]; const d = put(krugT(0, 0, 44)); return sheet(P, Array.from({ length: 6 }, (_, i) => at(57 + (i % 2) * 96, 53 + Math.floor(i / 2) * 90, `<path d="${d}" fill="${cv(m, c)}"/>` + klip(d, at(-46, -46, `<g transform="scale(1.35)">${UZOR[u](72, 72, m, 0.4, c2)}</g>`)) + lin(d, 0.7) + sgib('M0 -44V44'))).join('') + text('Согните каждый круг по пунктиру рисунком внутрь. Склейте половинками по кругу,', 105, 282, 4.1, 's') + text('в середину вложите нитку. Выйдет шар 9 см.', 105, 287.2, 4.1, 's')); };

/* ---------- Веером: гармошка в круг ---------- */
/** Полосы от края к середине: [откуда, докуда, цвет, знак]. */
const VEER = [[0, 8, ZOL], [8, 28, KR, 'sneg', BE], [28, 34, BE], [34, 50, ZE, 'tochka', BE], [50, 62, KREM]];
const DL = 269;
const SHAGV = DL / 20;
const polosaVeera = (m) => VEER.map(([a, b, c, u, c2]) => det(`M0 ${a}H${DL}V${b}H0Z`, c, m, 0.4) + (u ? Array.from({ length: 20 }, (_, i) => ZNAK[u](f((i + 0.5) * SHAGV), (a + b) / 2, 5, c2, m, 0.4)).join('') : '')).join('') + sgib(Array.from({ length: 19 }, (_, i) => `M${f((i + 1) * SHAGV)} 0V62`).join('')) + det(`M${DL} 0l8 5V57l-8 5Z`, BE, m, 0.4) + lin(`M0 0H${DL}V62H0Z`, 0.7) + text('клей', 0, 0, 3.2, 's', ` transform="translate(${DL + 5} 31) rotate(90)"`);
const seredka = (x, y, r, m) => det(krug(x, y, r), ZH, m, 0.6) + snezhok(x, y, r * 0.66, KR, m, 0.5);
const kolpachok = (x, y, m, k = 1) => at(x, y, det('M-3.4 -9a3.4 3.4 0 0 1 6.800 0V-6H-3.400Z', ZOL, m, 0.6) + det(okrugl(-13, -7, 26, 17, 2), ZOL, m, 0.7) + lin('M-7 -4V7M0 -4V7M7 -4V7', 0.5), 0, k);
export const veerom = (m) => sheet(L, at(10, 9, polosaVeera(m)) + at(10, 74, polosaVeera(m)) + seredka(27, 169, 15, m) + seredka(62, 169, 15, m) + kolpachok(98, 168, m) + text('середина, две штуки', 44, 190, 3.6, 's') + text('колпачок', 98, 184, 3.6, 's') + kak(['1. Вырежьте полосы и сложите каждую гармошкой по пунктирам.', '2. Склейте их белыми краями в кольцо.', '3. Сведите узкий белый край к середине: гармошка ляжет кругом.', '4. Приклейте середину с двух сторон, сверху колпачок с ниткой.', 'Выйдет плоский шар 12 см.'], 122, 152, 4.4, 8));
/** Готовый веер: 40 складок, через одну темнее. */
export const sharVeer = (x, y, R, m = C) => { const t = (a, r) => `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`; const n = 40; return at(x, y, Array.from({ length: n }, (_, i) => { const [a, b] = [(i / n) * 2 * Math.PI, ((i + 1) / n) * 2 * Math.PI]; return VEER.map(([p, q, c]) => { const [r1, r2] = [R * (1 - p / 62), R * (1 - q / 62)]; return `<path d="M${t(a, r1)}L${t(b, r1)}L${t(b, r2)}L${t(a, r2)}Z" fill="${m === C ? smesh(c, i % 2 ? 1 : 0.84) : i % 2 ? '#fff' : '#eceff2'}"${m === C ? '' : ` ${o(R * 0.006)}`}/>`; }).join('') + `<path d="M0 0L${t(a, R)}" stroke="#222" stroke-width="${f(R * 0.007)}" opacity=".45"/>` + (i % 4 === 1 ? snezhok(...[Math.cos, Math.sin].map((g) => f(R * 0.71 * g(((i + 0.5) / n) * 2 * Math.PI))), R * 0.085, BE, m, R * 0.01) : ''); }).join('') + lin(put(Array.from({ length: n }, (_, i) => [R * Math.cos((i / n) * 2 * Math.PI), R * Math.sin((i / n) * 2 * Math.PI)])), R * 0.017) + `<g transform="scale(${f(R / 62)})">${seredka(0, 0, 15, m)}</g>` + kolpachok(0, -R - R * 0.06, m, R / 62)); };

/* ---------- С фото ---------- */
const [OKNO, RAMKI] = [31, [[KR, 'sneg', BE], [SI, 'zvyozdy', ZH], [ZE, 'goroh', BE], [ZH, 'poloski', KR], [FI, 'serdca', RO], [GO, 'volny', BE]]];
/** Портрет вместо фотографии — для карточек и большой картинки. */
const portret = (n, m, lw) => at(50, 64, `<circle r="${OKNO}" fill="${m === C ? ['#dff0e6', '#fde8d2', '#e6e0f7'][n % 3] : '#fff'}"/>` + klip(krug(0, 0, OKNO), det('M-24 40Q-22 18 0 17Q22 18 24 40Z', [SI, KR, ZE][n % 3], m, lw) + (n % 2 ? det('M-19 -6Q-26 12 -19 24H-10L-12 0ZM19 -6Q26 12 19 24H10L12 0Z', '#8a5a3a', m, lw) : '') + det(krug(0, 2, 18), '#ffdcc0', m, lw) + det('M-19 -1Q-17 -20 0 -20Q17 -20 19 -1Q8 -9 -4 -7Q-13 -6 -19 -1Z', ['#8a5a3a', '#c9853f', '#5a3a22'][n % 3], m, lw) + lico(0, 2, 6.2, m, lw)));
const ramka = (n, vid) => { const [c, u, c2] = RAMKI[n]; return S(c, (m, lw) => at(-2, 12, UZOR[u](106, 102, m, lw, c2)) + det(krug(50, 62, OKNO + 4), BE, m, lw) + (vid === 'list' ? `<circle cx="50" cy="62" r="${OKNO}" fill="#e3e8ee" ${o(lw)}/>` + text('вырезать', 50, 61, 6, 's') + text('и подложить фото', 50, 69, 6, 's') : at(0, -2, portret(n, m, lw)) + lin(krug(50, 62, OKNO), lw))); };
export const dlyaFoto2 = (m) => sheet(P, [0, 1].map((n) => vpisat(ramka(n, 'list'), 40, 8 + n * 137, 130, 131, m, 0.8)).join('') + text('Вырежьте шар и серое окошко. Фото приклейте с изнанки, сверху картон с ниткой.', 105, 284, 4.1, 's'));
export const dlyaFoto6 = (m) => setka(RAMKI.map((_, n) => ramka(n, 'list')), 2, 3, m);
export const kartFoto = (n) => (m) => F(m) + `<path d="M50 -2V12" ${o(0.7)}/>` + vpisat(ramka(n, 'foto'), 8, 10, 84, 84, m, 0.9);
export const ramkaFoto = (n) => ramka(n, 'foto');

/* ---------- На окно: узор из прорезей, всё держится одним куском ---------- */
const [OX, OY, OR1] = [105, 158, 92];
const vnutri = (p) => p.every(([x, y]) => Math.hypot(x - OX, y - OY) < OR1 - 5.5);
const ryad = (y0, shag, forma, sdvig = 0) => Array.from({ length: 21 }, (_, i) => { const x = OX + (i - 10 + sdvig) * shag; return forma(x, OY + y0 + 9 * (1 - ((x - OX) / OR1) ** 2)); }).filter(vnutri);
const poKrugu = (n, a0, p) => Array.from({ length: n }, (_, i) => povernut(p, a0 + (i * 360) / n, [OX, OY]));
const KRT = (r) => (x, y) => krugT(x, y, r, r, 30);
const ROT = (w, h) => (x, y) => [[x, y - h], [x + w, y], [x, y + h], [x - w, y]];
const ZVT = (r) => (x, y) => zvezdaT(x, y, r, 5, 0.52);
const ELT = (r) => (x, y) => [[0, -1], [0.6, -0.25], [0.32, -0.25], [0.82, 0.6], [0.16, 0.6], [0.16, 0.95], [-0.16, 0.95], [-0.16, 0.6], [-0.82, 0.6], [-0.32, -0.25], [-0.6, -0.25]].map(([a, b]) => [x + a * r, y + b * r]);
const SET = (r) => (x, y) => gladko([[0, 1], [-0.72, 0.34], [-1, -0.28], [-0.78, -0.82], [-0.32, -0.9], [0, -0.52], [0.32, -0.9], [0.78, -0.82], [1, -0.28], [0.72, 0.34]].map(([a, b]) => [x + a * r, y + b * r]), 6);
const cif = (p, x, y) => p.map(([a, b]) => [x + a, y + b]);
const DVA = [[0, 0], [24, 0], [24, 28], [8, 28], [8, 40], [24, 40], [24, 48], [0, 48], [0, 20], [16, 20], [16, 8], [0, 8]];
const NOL = (() => { const d = (rx, ry, x0) => { const a0 = Math.asin(x0 / rx); return Array.from({ length: 19 }, (_, i) => { const a = a0 + ((Math.PI - 2 * a0) * i) / 18; return [-rx * Math.sin(a), -ry * Math.cos(a)]; }); }; return [...d(15, 24, 1.7), ...d(6, 14.5, 1.7).reverse()]; })();
const SEM = [[0, 0], [24, 0], [24, 10], [13, 48], [4, 48], [15, 8], [0, 8]];
const OKNA = {
  snezhinka: () => [...poKrugu(6, 0, ROT(6.6, 13)(OX, OY - 21)), ...poKrugu(6, 0, [[0, -41], [14, -56], [9.5, -62], [0, -51], [-9.5, -62], [-14, -56]].map(([x, y]) => [OX + x, OY + y])), ...poKrugu(6, 30, KRT(6.4)(OX, OY - 37)), ...poKrugu(6, 30, ROT(5, 7)(OX, OY - 56)), ...poKrugu(12, 0, ROT(9, 7.6)(OX, OY - 77)), ...poKrugu(12, 15, KRT(3.6)(OX, OY - 79))],
  zvezda: () => [ZVT(25)(OX, OY), ...poKrugu(5, 36, KRT(7)(OX, OY - 34)), ...poKrugu(5, 0, ROT(9, 15)(OX, OY - 48)), ...poKrugu(5, 36, ZVT(10)(OX, OY - 57)), ...poKrugu(10, 18, KRT(5.4)(OX, OY - 74)), ...poKrugu(10, 0, ROT(6, 8)(OX, OY - 77))],
  yolochki: () => [...ryad(-76, 14, KRT(4)), ...ryad(-52, 27, ELT(14)), ...ryad(-30, 15, ROT(4.6, 6.4)), ...ryad(-6, 27, ELT(14), 0.5), ...ryad(16, 15, ROT(4.6, 6.4)), ...ryad(39, 27, ELT(13)), ...ryad(62, 14, KRT(4))],
  serdechki: () => [...ryad(-74, 15, KRT(4)), ...ryad(-51, 26, SET(10.5)), ...ryad(-29, 15, ROT(4.4, 6)), ...ryad(-6, 26, SET(10.5), 0.5), ...ryad(17, 15, ROT(4.4, 6)), ...ryad(39, 26, SET(10.5)), ...ryad(62, 15, KRT(4))],
  2027: () => [...ryad(-76, 14, KRT(4)), ...ryad(-54, 24, ZVT(10)), cif(DVA, 43.5, 134), cif(NOL, 88.5, 158), cif(NOL.map(([x, y]) => [-x, y]), 88.5, 158), cif(DVA, 109.5, 134), cif(SEM, 140.5, 134), ...ryad(36, 24, ZVT(10)), ...ryad(59, 14, KRT(4))],
};
const OKNO_KRAY = put(krugT(OX, OY, OR1, OR1, 90)) + `M${OX - 19} ${OY - 82}V${OY - 108}H${OX - 9}V${OY - 113}a9 9 0 0 1 18 0V${OY - 108}H${OX + 19}V${OY - 82}Z`;
const oknoShar = (vid, fon, bumaga, lw) => `<path d="${OKNO_KRAY}" fill="${bumaga}" stroke="#222" stroke-width="${lw * 2}" stroke-linejoin="round"/><path d="${OKNO_KRAY}" fill="${bumaga}"/>` + [...OKNA[vid](), krugT(OX, OY - 112, 4.2, 4.2, 24)].map((p) => `<path d="${put(p)}" fill="${fon}" stroke="#222" stroke-width="${lw}" stroke-linejoin="round"/>`).join('');
export const naOkno = (vid) => sheet(P, oknoShar(vid, '#cfd6dd', '#fff', 0.45) + kak(['Серое внутри вырежьте, белое оставьте. Наружный край режьте последним.', 'Ножом работает взрослый. К стеклу шар держится на мыльной воде.'], 105, 272, 4.2, 7, 's'));
/** Белый шар на ночном окне. */
export const kartOkno = (vid) => `<rect width="100" height="100" fill="${NOCH}"/>` + [[8, 12], [90, 20], [14, 88], [88, 84], [6, 50], [95, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff" opacity=".7"/>`).join('') + `<g transform="translate(50 52) scale(.45) translate(${-OX} ${-146})">${oknoShar(vid, NOCH, '#fff', 0.5).replaceAll('stroke="#222"', 'stroke="none"')}</g>`;
export const trafaretShary = () => trafaret([SHK, sharFormy('kaplya', BE, nichego), sharFormy('lukovka', BE, nichego), SHK, sharFormy('volchok', BE, nichego)], [[14, 12, 88, 100], [118, 12, 74, 100], [14, 122, 80, 100], [110, 122, 88, 100], [70, 228, 70, 50]]);

/* ---------- Укрась шар ---------- */
const DETALI = (m) => {
  const polosa = (y, c, u, c2) => { const d = `M10 ${y}H200V${y + 17}H10Z`; return `<path d="${d}" fill="${cv(m, c)}"/>` + klip(d, Array.from({ length: 11 }, (_, i) => ZNAK[u](19.5 + i * 17.1, y + 8.5, 6, c2, m, 0.45)).join('')) + lin(d, 0.7); };
  const disk = (x, y, r, c, u, c2) => det(krug(x, y, r), c, m, 0.7) + ZNAK[u](x, y, r * 0.66, c2, m, 0.6);
  return sheet(P, polosa(9, KR, 'sneg', BE) + polosa(29, ZH, 'zvezda', KR) + polosa(49, ZE, 'tochka', BE) + [0, 1, 2, 3].map((i) => disk(33 + i * 48, 91, 21, [SI, GO, FI, SI][i], 'sneg', BE)).join('') + [0, 1, 2, 3].map((i) => zvyozdochka(33 + i * 48, 139, 23, [ZH, OR, ZH, OR][i], m, 0.7)).join('') + [0, 1, 2, 3].map((i) => elka(33 + i * 48, 184, 21, m, 0.7)).join('') + [0, 1, 2, 3].map((i) => serdce(33 + i * 48, 228, 17, [KR, RO, KR, RO][i], m, 0.7)).join('') + Array.from({ length: 8 }, (_, i) => det(krug(21 + i * 24, 263, 9.5), [ZH, KR, GO, ZE, OR, FI, SI, RO][i], m, 0.7)).join('') + text('Вырежьте что нравится и наклейте на шар с первой страницы. Лишнее по краю обрежьте.', 105, 284, 4.1, 's'));
};
export const ukras = (m) => [sheet(P, vpisat(S(m === C ? '#cfe5fa' : BE), 9, 22, 192, 230, m, 0.9) + text('Укрась шар: приклей или нарисуй узор', 105, 276, 7)), DETALI(m)];
export const kartUkras = (m) => F(m) + vpisat(S(m === C ? '#cfe5fa' : BE, (r, lw) => poyas(52, 17, KR, (x, y) => snezhok(x, y, 6, BE, r, lw), r, lw, 17) + zvyozdochka(32, 36, 10, ZH, r, lw) + zvyozdochka(68, 36, 10, OR, r, lw) + serdce(50, 92, 9, KR, r, lw)), 4, 6, 66, 84, m, 0.9) + at(84, 24, zvyozdochka(0, 0, 11, ZH, m, 0.8), 12) + at(85, 52, elka(0, 0, 13, m, 0.8), -8) + at(84, 80, serdce(0, 0, 9, RO, m, 0.8), 10);
/** Левая половина нарисована, правая по клеточкам. */
const polShara = (fig, lw, X, Y, W, H, ser) => klip(`M${X} ${Y - 5}H${X + W / 2}V${Y + H + 5}H${X - 5}V${Y - 5}Z`, vpisat(fig, X, Y, W, H, B, lw)) + klip(`M${X + W / 2} ${Y - 5}H${X + W + 5}V${Y + H + 5}H${X + W / 2}Z`, vpisat(SHK, X, Y, W, H, K, lw)) + `<path d="${Array.from({ length: Math.ceil(H / ser) + 1 }, (_, i) => `M${X} ${f(Y + i * ser)}H${X + W}`).join('')}${Array.from({ length: Math.round(W / ser) + 1 }, (_, i) => `M${f(X + i * ser)} ${Y}V${Y + H}`).join('')}" stroke="#8a97a5" stroke-width="${f(lw * 0.35)}" stroke-dasharray="${f(lw * 1.6)} ${f(lw * 1.6)}" fill="none"/><path d="M${X + W / 2} ${Y - 4}V${Y + H + 4}" stroke="#b30062" stroke-width="${f(lw * 0.6)}" stroke-dasharray="${f(lw * 4)} ${f(lw * 2.6)}"/>`;
export const dorisuj = (id) => sheet(P, polShara(PO_ID[id], 0.9, 15, 20, 180, 204, 12) + text('Дорисуй половинку и раскрась', 105, 254, 9) + text('Клеточки помогут повторить узор: слева и справа их поровну.', 105, 268, 4.6, 's'));
export const kartDorisuj = (id) => '<rect width="100" height="100" fill="#fff"/>' + polShara(PO_ID[id], 0.9, 8, 3, 84, 95.2, 5.6);
/** Узор начат, продолжить до края. */
const NACHATO = [[-64, 13, 'tochka', 'zvezda'], [-39, 15, 'zvezda', 'tochka'], [-13, 16, 'elka', 'serdce'], [13, 16, 'serdce', 'sneg'], [39, 15, 'sneg', 'tochka'], [64, 13, 'tochka', 'serdce']];
const uzorShar = (R, lw) => { const xs = (y) => Math.sqrt(R * R - (y * R / 92) ** 2); return lin([-52, -26, 0, 26, 52].map((y) => { const x = xs(y); return `M${f(-x)} ${f((y * R) / 92)}H${f(x)}`; }).join(''), lw) + NACHATO.map(([y, r, a, b]) => { const x0 = -xs(Math.abs(y) + 9) + r * 0.9 * (R / 92); const k = R / 92; const shag = r * 1.75 * k; const n = Math.floor((-2 * x0) / shag) + 1; return Array.from({ length: n }, (_, i) => (i < 4 ? ZNAK[i % 2 ? b : a](f(x0 + i * shag), f(y * k), r * 0.62 * k, BE, B, lw * 0.6) : `<circle cx="${f(x0 + i * shag)}" cy="${f(y * k)}" r="${f(0.8 * k)}" fill="#9aa7b3"/>`)).join(''); }).join('') + lin(krug(0, 0, R), lw * 1.6); };
export const prodolzhi = () => sheet(P, kolpachok(105, 28, B, 1.6) + at(105, 136, uzorShar(94, 0.8)) + text('Продолжи узор до края шара', 105, 254, 9) + text('Серые точки показывают, где рисовать следующую картинку.', 105, 268, 4.6, 's'));
export const kartProdolzhi = () => '<rect width="100" height="100" fill="#fff"/>' + kolpachok(50, 9, B, 0.7) + at(50, 55, uzorShar(41, 0.9));
/** По номерам: [номер, цвет, слово]. */
const CVETA = [KR, ZH, ZE, SI, '#bfe3f7'];
const nomera = (R, m, lw, cifry) => {
  const zub = (y1, y2, n, a, b) => { const w = (2 * R) / n; return Array.from({ length: n + 1 }, (_, i) => [[[-R + (i - 0.5) * w, y2], [-R + i * w, y1], [-R + (i + 0.5) * w, y2]], a]).concat(Array.from({ length: n }, (_, i) => [[[-R + i * w, y1], [-R + (i + 0.5) * w, y2], [-R + (i + 1) * w, y1]], b])); };
  const polosa = (y1, y2, c) => [[[-R, y1], [R, y1], [R, y2], [-R, y2]], c, true];
  const s = R / 90;
  const kuski = [polosa(-90 * s, -62 * s, 1), ...zub(-62 * s, -36 * s, 7, 2, 3), polosa(-36 * s, -20 * s, 4), ...zub(-20 * s, 0, 6, 5, 1), ...zub(20 * s, 0, 6, 5, 1), polosa(20 * s, 36 * s, 4), ...zub(62 * s, 36 * s, 7, 2, 3), polosa(62 * s, 90 * s, 1)];
  return klip(krug(0, 0, R), kuski.map(([p, c]) => det(put(p), CVETA[c - 1], m, lw)).join('') + (cifry ? kuski.map(([p, c, shir]) => { const cy = p.reduce((q, t) => q + t[1], 0) / p.length; const xs = shir ? [-44 * s, 0, 44 * s] : [p.reduce((q, t) => q + t[0], 0) / 3]; return xs.filter((x) => Math.hypot(x, cy) < R - 5).map((x) => text(c, f(x), f(cy + 2.4), 7, 'r')).join(''); }).join('') : '')) + lin(krug(0, 0, R), lw * 2);
};
export const poNomeram = () => sheet(P, kolpachok(105, 28, B, 1.6) + at(105, 136, nomera(94, B, 0.6, true)) + text('Раскрась шар по номерам', 20, 252, 8, 'b l') + [[1, 'красный'], [2, 'жёлтый'], [3, 'зелёный'], [4, 'синий'], [5, 'голубой']].map(([n, t], i) => { const [x, y] = [20 + (i % 3) * 46, 258 + Math.floor(i / 3) * 14]; return det(okrugl(x, y, 10, 10, 2), CVETA[n - 1], C, 0.5) + text(n, x + 5, y + 7.4, 6.4) + text(t, x + 13, y + 7, 5, 's l'); }).join('') + at(180, 258, nomera(15, C, 0.25)) + text('так получится', 180, 279.5, 3.6, 's'));
export const kartNomera = () => F(C) + kolpachok(50, 9, C, 0.7) + at(50, 55, nomera(41, C, 0.6)) ;
/** Двенадцать карточек, шесть пар. */
export const pary = (m) => { const poryadok = [0, 3, 1, 4, 2, 0, 5, 1, 3, 2, 5, 4]; return sheet(P, poryadok.map((n, i) => { const [x, y] = [9 + (i % 3) * 64, 8 + Math.floor(i / 3) * 68]; return lin(okrugl(x, y, 63, 67, 4), 0.5) + vpisat(NABORY_I.shary[n], x + 5, y + 4, 53, 59, m, 0.6); }).join('') + text('Разрежьте на карточки: шесть пар одинаковых шаров.', 105, 286, 4.2, 's')); };
/** Шар с местом для желания. */
const zhelanie = (c, u, c2) => S(c, (m, lw) => at(-2, 12, UZOR[u](106, 102, m, lw, c2)) + det('M-8 40Q50 32 108 40V86Q50 96 -8 86Z', BE, m, lw) + text('Моё желание', 50, 47.5, 8) + [58, 68, 78].map((y) => `<path d="M12 ${y}H88" stroke="#8a97a5" stroke-width="${f(lw * 0.7)}"/>`).join(''));
const ZHELANIYA = [[KR, 'sneg', BE], [ZE, 'zvyozdy', ZH], [SI, 'sneg', BE], [FI, 'goroh', ZH]].map((q) => zhelanie(...q));
export const zhelaniya = (m) => sheet(P, ZHELANIYA.map((fig, i) => vpisat(fig, 9 + (i % 2) * 97, 10 + Math.floor(i / 2) * 134, 95, 128, m, 0.7)).join('') + text('Впишите желание и повесьте на ёлку. Маленьким пишет взрослый.', 105, 284, 4.1, 's'));
export const kartZhelaniya = (m) => F(m) + [[4, 6, 0], [50, 6, 1], [4, 52, 2], [50, 52, 3]].map(([x, y, i]) => vpisat(ZHELANIYA[i], x, y, 46, 43, m, 0.6)).join('');

/* ---------- Картинки карточек и шагов ---------- */
const nit = (x, y0, y1, w = 0.7) => `<path d="M${x} ${y0}V${f(y1)}" ${o(w)}/>`;
export const kartPolosok = (vid) => (m) => F(m) + nit(50, -2, 12) + sharPolosok(50, 53, 41, vid, m);
export const kartDvadcat = (m) => F(m) + nit(50, -2, 16) + sharDvadcat(50, 53, 37, m);
export const kartShest = (n) => (m) => F(m) + nit(50, -2, 14) + obyom2d('shariki', 50, 54, 40, m, n);
export const kartVeer = (m) => F(m) + nit(50, -2, 8) + sharVeer(50, 56, 38, m);
const FONs = `<rect width="100" height="100" fill="${LED}"/>`;
const strelka = (d, x, y, a) => `<path d="${d}" fill="none" stroke="${NOCH}" stroke-width="1.8" stroke-linecap="round"/><path d="M-3.6 -3L1.6 0L-3.6 3Z" fill="${NOCH}" transform="translate(${x} ${y}) rotate(${a})"/>`;
const mini = (x, y, k, i, a = 0) => { const [c, u, c2] = POLOSY.ng[i % 2]; return at(x, y, `<g transform="scale(${k})">${det(POLOSKA, c, C, 1.1) + [-3, -2, -1, 0, 1, 2, 3].map((j) => ZNAK[u](95 + j * 22, 9, 7, c2, C, 0.6)).join('') + [8, 182].map((q) => `<circle cx="${q}" cy="9" r="2.6" fill="#fff" ${o(0.9)}/>`).join('')}</g>`, a); };
export const shagiPolosok = () => [
  FONs + [0, 1, 2, 3, 4].map((i) => mini(6, 12 + i * 12, 0.46, i)).join('') + nozhnicy(66, 84, -20, 0.7),
  FONs + [0, 1, 2, 3].map((i) => mini(20 + i * 1.3, 52 - i * 2.2, 0.32, i, 0)).join('') + `<path d="M22 72V26" ${o(0.8)}/>` + det(krug(22, 72, 3.4), ZOL, C, 0.8) + `<path d="M81 72V26" ${o(0.8)} stroke-dasharray="2 2"/>`,
  FONs + [0, 1, 2, 3].map((i) => { const d = `M50 13Q${4 + i * 11} 50 50 87`; return `<path d="${d}" fill="none" stroke="#222" stroke-width="8.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${[KR, KREM, KR, KREM][i]}" stroke-width="7" stroke-linecap="round"/>`; }).join('') + det(krug(50, 90, 3.6), ZOL, C, 0.8) + det(krug(50, 10, 3.6), ZOL, C, 0.8) + nit(50, -2, 7, 0.8) + strelka('M72 22V44', 72, 45, 90) + strelka('M72 78V56', 72, 55, -90),
  FONs + nit(50, -2, 12, 0.9) + sharPolosok(50, 53, 40, 'ng'),
];
const krug20 = (x, y, r, i, a = 0, sognut = false) => { const [c, c2, u, c3] = KRUGI20[i % 4]; const t = TREUG(r); return at(x, y, (sognut ? t.map((p, j) => { const q = t[(j + 1) % 3]; const [sx, sy] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return det(`M${f(p[0])} ${f(p[1])}Q${f(sx * 1.5)} ${f(sy * 1.5)} ${f(q[0])} ${f(q[1])}Z`, smesh(c, 0.88), C, 0.7); }).join('') : det(krug(0, 0, r), c, C, 0.7)) + det(put(t), c2, C, 0.6) + ZNAK[u](0, 0, r * 0.32, c3, C, 0.5), a); };
export const shagiDvadcat = () => [
  FONs + [[26, 26, 0], [70, 26, 1], [26, 70, 2]].map(([x, y, i]) => krug20(x, y, 20, i)).join('') + nozhnicy(74, 76, -36, 0.7),
  FONs + krug20(50, 54, 34, 0, 0, true),
  FONs + [0, 1, 2, 3, 4].map((i) => { const a = i * 72; const r = 22; const t = ((a - 90) * Math.PI) / 180; return krug20(50 + r * 0.98 * Math.cos(t), 54 + r * 0.98 * Math.sin(t), r, i, a + 180, true); }).join(''),
  FONs + nit(50, -2, 16, 0.9) + sharDvadcat(50, 53, 37),
];

/* ---------- Большая картинка ---------- */
export const scenaShary = () => {
  const niz = [[92, 236], [205, 250], [302, 236], [482, 246]].map(([x, y]) => `<path d="M${x} 18V${y}" ${o(1.2)}/>`).join('');
  const shar = (fig, x, y, h) => visit(fig, x, 18, y, h, C);
  const nitka = (x, y) => `<path d="M${x} 18V${y}" ${o(1.2)}/>`;
  return `<rect width="540" height="360" fill="#dcebf8"/><rect y="190" width="540" height="170" fill="#eaf3fb"/>` + [[24, 206], [150, 214], [246, 214], [420, 336], [388, 300], [530, 226], [252, 342], [16, 340], [362, 140], [130, 60], [396, 78], [530, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join('') + niz + shar(PO_ID.kozochka, 64, 64, 126) + nitka(186, 70) + sharPolosok(186, 126, 56, 'ng') + nitka(302, 70) + sharDvadcat(302, 112, 45) + shar(PO_ID['2027'], 462, 66, 118) + nitka(388, 160) + sharVeer(388, 214, 48) + visit(ramkaFoto(1), 92, 200, 236, 112, C) + obyom2d('shariki', 205, 296, 45, C, 1) + visit(PO_ID.snegovik, 302, 200, 236, 112, C) + sharPolosok(482, 292, 47, 'zima') + lapa(-10, 550, 30, 3.2);
};

// Звезда из бумаги: контуры, цветные, размеры, объёмные (из одного листа, из двух половинок, на ёлку, большая из пяти лучей), звёздочки из полосок, мозаика, красная, трафареты, гирлянда.
// node scripts/make-zvezdy.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { f, figura, girlyanda, izChetyryoh, kartinka, krug, krugT, krupno, listikom, pryam, put, razmery, setka, skruglit, trafaret, vpisat, zvezdaT } from './lib/kontury.mjs';
import { obyom, povorot3, smesh } from './lib/prostranstvo.mjs';
import { bant, cv, FIOL, klip, KRAS, lico, na4, nozhnicy, o, ORAN, prorez, ROZ, serdce, SIN, snezhok, tenPod, YARKIE, ZHEL, zvyozdochka } from './lib/ukrasheniya.mjs';

const DIR = 'site/shablony/zvezda-iz-bumagi/';
const [ZOL, KRASN, GOL, SER, ZEL, MAL] = [['#ffe071', '#f3b62b'], ['#f2636a', '#c4303b'], ['#8fd0f7', '#4a9fdf'], ['#eef3f8', '#b9c9d8'], ['#7fd6a0', '#36a565'], ['#ffb3cd', '#f07ba4']];

/* ---------- Плоские звёзды ---------- */
const grani = (p, [c1, c2]) => (m, lw) => p.map((a, i) => { const b = p[(i + 1) % p.length]; return `<path d="M0 0L${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}Z" fill="${cv(m, i % 2 ? c2 : c1)}" ${o(lw * 0.7)}/>`; }).join('');
const ploskaya = ({ n = 5, k = 0.382, R = 60, r = 0, c = ZHEL, sverhu, detali, pozadi = [], pered = [], tochki }) => { const p = tochki ?? zvezdaT(0, 0, R, n, k); const d = put(r ? skruglit(p, r) : p); return figura({ tela: [...pozadi, { d, c, sverhu: sverhu && ((m, lw) => klip(d, sverhu(m, lw, p, d))) }, ...pered], detali }); };
const granyonaya = (n, k, cveta, tochki) => { const p = tochki ?? zvezdaT(0, 0, 60, n, k); return ploskaya({ n, k, c: cveta[0], tochki: p, sverhu: grani(p, cveta) }); };
/** Восемь лучей: длинные прямо, короткие наискосок; niz — насколько длиннее нижний. */
const rozhdestvo = (niz = 1, r0 = 15) => Array.from({ length: 16 }, (_, i) => { const a = ((-90 + i * 22.5) * Math.PI) / 180; const R = i % 2 ? r0 : i % 4 ? 32 : i === 8 ? 58 * niz : 58; return [R * Math.cos(a), R * Math.sin(a)]; });
const lenta = (s, w, L, y) => { const n = 26; const os = (t) => [t * L, y * t + 5 * Math.sin(t * 5.4 + s)]; const kr = (q) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; const [a, b] = os(t); return [a, b + q * w * (0.45 + 0.55 * t)]; }); return [...kr(-0.5), ...kr(0.5).reverse()]; };
const HVOST = [[-16, KRAS], [0, ZHEL], [16, SIN]].map(([y, c], i) => ({ d: put(lenta(i, 13, 118, y).map(([a, b]) => [a + 8, b + y * 0.55])), c }));

const F = {
  pyatikonechnaya: { k: 0.382 },
  okruglaya: { k: 0.5, r: 8 },
  puhlaya: { k: 0.58, r: 14 },
  chetyryohkonechnaya: { n: 4, k: 0.3 },
  shestikonechnaya: { n: 6, k: 0.5774 },
  vosmikonechnaya: { n: 8, k: 0.55 },
};
const KONTURY = [['pyatikonechnaya', 'Пятиконечная'], ['okruglaya', 'С круглыми углами'], ['puhlaya', 'Пухлая'], ['shestikonechnaya', 'Шестиконечная'], ['vosmikonechnaya', 'Восьмиконечная'], ['chetyryohkonechnaya', 'Четырёхконечная']].map(([id, name]) => ({ id, name, fig: ploskaya(F[id]) }));
KONTURY.push({ id: 'vifleemskaya', name: 'Вифлеемская', fig: ploskaya({ tochki: rozhdestvo(1.75, 13) }) }, { id: 's-hvostom', name: 'С хвостом', fig: ploskaya({ ...F.okruglaya, R: 46, pozadi: HVOST }) });
const kontur = (id) => KONTURY.find((k) => k.id === id).fig;

const vlozhennye = (cveta, r) => (m, lw) => cveta.map((c, i) => `<path d="${put(skruglit(zvezdaT(0, 0, 60 * (1 - i / cveta.length), 5, 0.5), Math.max(0.5, r * (1 - i / cveta.length))))}" fill="${cv(m, c)}" ${o(lw)}/>`).join('');
const CVETNYE = [
  ['s-lichikom', 'С личиком', ploskaya({ ...F.okruglaya, detali: (m, lw) => lico(0, -3, 8, m, lw * 1.2) })],
  ['zolotaya', 'Золотая', granyonaya(5, 0.42, ZOL)],
  ['golubaya', 'Голубая', granyonaya(5, 0.42, GOL)],
  ['raduzhnaya', 'Радужная', ploskaya({ ...F.okruglaya, sverhu: vlozhennye([KRAS, ORAN, ZHEL, '#66cc80', SIN, FIOL], 8) })],
  ['v-polosku', 'Как леденец', ploskaya({ ...F.okruglaya, c: '#fff', sverhu: (m, lw) => Array.from({ length: 9 }, (_, i) => `<path d="M${-96 + i * 22} -62h11l40 124h-11Z" fill="${cv(m, KRAS)}" ${o(lw)}/>`).join('') })],
  ['pryanichnaya', 'Пряничная', ploskaya({ ...F.okruglaya, c: '#c98a4f', detali: (m, lw) => `<path d="${put(skruglit(zvezdaT(0, 0, 47, 5, 0.5), 6))}" fill="none" stroke="${m === 'cvet' ? '#fff' : '#222'}" stroke-width="${m === 'cvet' ? 2.6 : lw}"/>${lico(0, -2, 6, m, lw)}${zvezdaT(0, 0, 36, 5, 0.2).filter((_, i) => i % 2 === 0).map(([x, y], i) => `<circle cx="${f(x)}" cy="${f(y)}" r="2.700" fill="${cv(m, YARKIE[i])}" ${o(lw)}/>`).join('')}` })],
  ['so-snezhinkami', 'Со снежинками', ploskaya({ ...F.okruglaya, c: '#6db7ee', detali: (m, lw) => [[0, -34, 8], [0, 2, 13], [31, -10, 7], [-31, -10, 7], [19, 27, 7], [-19, 27, 7]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, lw)).join('') })],
  ['loskutnaya', 'Лоскутная', ploskaya({ k: 0.46, sverhu: (m, lw, p) => p.map((a, i) => { const b = p[(i + 1) % 10]; const d = put([[0, 0], a, b]); return `<path d="${d}" fill="${cv(m, ['#ff9aa2', '#ffd76b', '#8fd6b5', '#8ec5f0', '#c6a6ea'][i % 5])}" ${o(lw)}/>` + klip(d, i % 2 ? Array.from({ length: 24 }, (_, j) => `<circle cx="${f(-58 + (j % 8) * 16 + (Math.floor(j / 8) % 2) * 8)}" cy="${f(-52 + Math.floor(j / 8) * 38 + (j % 3) * 9)}" r="2" fill="${cv(m, '#fff')}" ${m === 'cvet' ? '' : o(lw * 0.7)}/>`).join('') : Array.from({ length: 16 }, (_, j) => `<path d="M${-64 + j * 8} -62V62" stroke="${m === 'cvet' ? '#fff' : '#222'}" stroke-width="${m === 'cvet' ? 1.6 : f(lw * 0.6)}"/>`).join('')) + `<path d="${d}" fill="none" ${o(lw)}/>`; }).join('') })],
  ['s-bantom', 'С бантом', ploskaya({ ...F.okruglaya, c: '#ffb0cc', detali: (m, lw) => lico(0, 0, 7.6, m, lw * 1.2) + bant(0, -34, 12, KRAS, m, lw) })],
  ['kosmos', 'Ночное небо', ploskaya({ ...F.okruglaya, c: '#46429b', detali: (m, lw) => [[0, -38, 6], [-6, -8, 9], [22, 8, 6], [-34, -12, 5], [36, -13, 5], [-17, 27, 6], [20, 33, 5]].map(([x, y, r]) => zvyozdochka(x, y, r, ZHEL, m, lw)).join('') + [[14, -20], [-16, 10], [4, 18], [-44, -17], [27, 22], [-8, -24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.500" fill="#fff" ${o(lw * 0.6)}/>`).join('') })],
  ['kometa', 'Комета', ploskaya({ ...F.okruglaya, R: 46, pozadi: HVOST, detali: (m, lw) => lico(0, -2, 6.4, m, lw * 1.2) })],
  ['rozhdestvenskaya', 'Рождественская', granyonaya(8, 0, ZOL, rozhdestvo(1.75, 13))],
].map(([id, name, fig]) => ({ id, name, fig }));
const cvetnaya = (id) => CVETNYE.find((k) => k.id === id).fig;
const krasnaya = granyonaya(5, 0.382, KRASN);
const zolotaya = granyonaya(5, 0.382, ZOL);
/** Красная звезда с золотой каймой. */
const SK = zvezdaT(0, 0, 49, 5, 0.382);
const sKaymoy = ploskaya({ k: 0.382, c: '#f5c443', sverhu: (m, lw) => `<path d="${put(SK)}" fill="${cv(m, KRASN[0])}" ${o(lw)}/>${grani(SK, KRASN)(m, lw)}` });

/* ---------- Объёмные ---------- */
/** Отношение впадины к лучу, при котором согнутая звезда встаёт на стол всеми краями. */
const VPAD = { 4: 0.45, 5: 0.53, 6: 0.6, 8: 0.69 };
const vysota = (n, k, R) => { const a = Math.PI / n; const r = k * R; return Math.sqrt(Math.max(0, ((2 * R * r) / Math.cos(a) - R * R - r * r) / Math.tan(a) ** 2)); };
const GORKA = `stroke="#1f6fc0" stroke-width=".6" stroke-dasharray="5 1.6 1 1.6" fill="none"`;
const YAMKA = `stroke="#c2185b" stroke-width=".6" stroke-dasharray="2.6 1.8" fill="none"`;
/** Развёртка: klapany — у каких краёв нужны клапаны под клей. */
const razvyortka = (cx, cy, R, n, cveta, m, klapany = []) => {
  const p = zvezdaT(cx, cy, R, n, VPAD[n]);
  const kl = klapany.map((i) => { const [a, b] = [p[i], p[(i + 1) % p.length]]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; const [nx, ny] = [uy, -ux]; const [s, e] = i % 2 ? [3, 7] : [7, 3]; const [s1, e1] = i % 2 ? [9, 19] : [19, 9]; return `<path d="${put([[a[0] + ux * s, a[1] + uy * s], [a[0] + ux * s1 + nx * 8, a[1] + uy * s1 + ny * 8], [b[0] - ux * e1 + nx * 8, b[1] - uy * e1 + ny * 8], [b[0] - ux * e, b[1] - uy * e]])}" fill="#fff" ${o(0.45)}/>`; }).join('');
  const gr = p.map((a, i) => { const b = p[(i + 1) % p.length]; return `<path d="M${f(cx)} ${f(cy)}L${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}Z" fill="${cv(m, cveta[i % 2])}"/>`; }).join('');
  return kl + gr + `<path d="${put(p)}" fill="none" ${o(0.8)}/>` + p.map(([x, y], i) => `<path d="M${f(cx)} ${f(cy)}L${f(x)} ${f(y)}" ${i % 2 ? YAMKA : GORKA}/>`).join('');
};
const legenda = (x, y) => `<path d="M${x} ${y}h16" ${GORKA}/>${text('сгиб горкой, к себе', x + 20, y + 1.4, 4.2, 'l')}<path d="M${x} ${y + 7}h16" ${YAMKA}/>${text('сгиб ямкой, от себя', x + 20, y + 8.4, 4.2, 'l')}`;
const odnim = (n, cveta) => (m) => { const R = { 4: 95, 5: 99, 6: 97, 8: 95 }[n]; const cy = 10 + R; return sheet(P, razvyortka(105, cy, R, n, cveta, m) + legenda(20, 220) + ['1. Вырежьте звезду.', '2. Сложите её пополам по каждой линии и разогните.', '3. Поправьте сгибы: синие линии горкой, розовые ямкой.', '4. Подтолкните края к середине. Звезда станет объёмной.'].map((t, i) => text(t, 20, 239 + i * 8, 4.8, 'l')).join('')); };
const dvePolovinki = (m) => { const R = 88; const vse = Array.from({ length: 10 }, (_, i) => i); return [sheet(P, razvyortka(105, 102, R, 5, ZOL, m, vse) + legenda(20, 212) + ['1. Вырежьте обе звезды: эту с клапанами и вторую, без них.', '2. Согните по синим линиям горкой, по розовым ямкой.', '3. Клапаны отогните внутрь, намажьте клеем и приложите вторую звезду', 'краями к краям. Внутрь можно положить петельку из нитки.'].map((t, i) => text(t, 20, 233 + i * 8, 4.8, 'l')).join('')), sheet(P, razvyortka(105, 102, R, 5, ZOL, m) + legenda(20, 212) + text('Вторая половинка, без клапанов', 105, 240, 5, 's'))]; };
const naYolku = (m) => sheet(P, razvyortka(105, 77, 66, 5, ZOL, m, [0, 1, 2, 3, 6, 7, 8, 9]) + razvyortka(105, 201, 66, 5, ZOL, m) + ['Согните обе звезды: синие линии горкой, розовые ямкой.', 'Склейте края. Внизу, между двумя лучами, клея нет:', 'туда войдёт верхушка ёлки.'].map((t, i) => text(t, 105, 265 + i * 6.4, 4.4, 's')).join(''));
const izDvuh = (m) => { const s = (y, i) => { const k = 66 / 60; const g = granyonaya(5, 0.46, i ? GOL : ZOL); return `<g transform="translate(105 ${y}) scale(${k})">${g.risunok(m, 0.7 / k)}</g>` + (i ? prorez(105, y, y + 66 * 0.46) : prorez(105, y - 66, y)); }; return sheet(P, s(76, 0) + s(204, 1) + text('Прорежьте по розовым линиям и вставьте одну звезду в другую.', 105, 272, 4.8, 's')); };
/** Большая: пять одинаковых лучей, у каждого клапан. */
const pyatLuchey = (cveta) => (m) => Array.from({ length: 5 }, (_, i) => { const [cx, cy, L] = [100, 279, 266]; const r = L * VPAD[5]; const a = Math.PI / 5; const [lx, rx, y] = [cx - r * Math.sin(a), cx + r * Math.sin(a), cy - r * Math.cos(a)]; const n = [Math.cos(Math.PI / 2 - a), Math.sin(Math.PI / 2 - a)]; const na = (t, w) => [cx + (rx - cx) * t + n[1] * w * 0.95, cy + (y - cy) * t + n[0] * w * 0.95]; return sheet(P, `<path d="${put([na(0.05, 0), na(0.1, 11), na(0.93, 11), na(0.985, 0)])}" fill="#fff" ${o(0.45)}/><path d="${put([[cx, cy], [lx, y], [cx, cy - L]])}" fill="${cv(m, cveta[1])}"/><path d="${put([[cx, cy], [rx, y], [cx, cy - L]])}" fill="${cv(m, cveta[0])}"/><path d="${put([[cx, cy], [lx, y], [cx, cy - L], [rx, y]])}" fill="none" ${o(0.8)}/><path d="M${cx} ${cy}V${cy - L}" ${GORKA}/>${text(`луч ${i + 1} из 5`, 30, 270, 4.4, 's')}${text('книжкой.рф', 30, 276, 3, 's')}` + (i ? '' : ['1. Вырежьте', 'пять лучей.', '2. Согните каждый', 'по синей линии', 'горкой.'].map((t, j) => text(t, 14, 20 + j * 7.4, 4.8, 'l')).join('') + ['3. Склейте лучи', 'клапанами по кругу.', 'Получится звезда', 'шириной 50 см.'].map((t, j) => text(t, 140, 20 + j * 7.4, 4.8, 'l')).join('')), false); });

/* ---------- Звёздочки из полосок ---------- */
const UZ = [(x, y, m, lw) => `<circle cx="${x}" cy="${y}" r="1.700" fill="${cv(m, '#fff')}" ${m === 'cvet' ? '' : o(lw)}/>`, (x, y, m, lw) => serdce(x, y, 1.9, '#fff', m, m === 'cvet' ? 0.01 : lw), (x, y, m, lw) => zvyozdochka(x, y, 2.5, '#fff', m, m === 'cvet' ? 0.01 : lw), (x, y, m) => `<path d="M${x - 6} ${y - 3}L${x + 6} ${y + 3}" stroke="${m === 'cvet' ? '#fff' : '#222'}" stroke-width="${m === 'cvet' ? 1.6 : 0.4}"/>`];
const POL = ['#ff8fa3', '#ffc93c', '#7cc6fe', '#7ed6a5', '#c39bf0', '#ffa55c', '#f48fb1', '#5ec8c8'];
const poloski = (m) => sheet(P, Array.from({ length: 16 }, (_, i) => { const x = 9 + i * 12; const u = UZ[i % 4]; return `<rect x="${x}" y="9" width="12" height="270" fill="${cv(m, POL[i % 8])}" ${o(0.5)}/>${klip(put(pryam(x, 9, 12, 270)), Array.from({ length: 30 }, (_, j) => u(x + 6 + (i % 4 === 3 ? 0 : j % 2 ? 2.6 : -2.6), 14 + j * 9, m, 0.3)).join(''))}`; }).join(''));

/* ---------- Мозаика ---------- */
const romb = (x, y, a, gr, m, c, lw = 0.6) => { const t = (g) => [a * Math.cos((g * Math.PI) / 180), a * Math.sin((g * Math.PI) / 180)]; const [p, q] = [t(gr), t(gr + 45)]; return `<path d="${put([[x, y], [x + p[0], y + p[1]], [x + p[0] + q[0], y + p[1] + q[1]], [x + q[0], y + q[1]]])}" fill="${cv(m, c)}" ${o(lw)}/>`; };
const mozaika = (m) => { const a = 51; const zv = (x, y, s, r, lw) => Array.from({ length: 8 }, (_, i) => romb(x, y, s, -112.5 + i * 45, r, i % 2 ? KRAS : ZHEL, lw)).join(''); return [sheet(P, `<g>${Array.from({ length: 8 }, (_, i) => romb(105, 112, a, -112.5 + i * 45, 'chb', '#fff')).join('')}</g>` + text('Наклейте ромбы на свои места: красный, жёлтый, красный, жёлтый.', 105, 232, 4.8, 's') + text('Звезда из ромбов', 105, 252, 9)), sheet(P, Array.from({ length: 8 }, (_, i) => romb(12 + (i % 2) * 96, 10 + Math.floor(i / 2) * 41, a, 0, m, i % 2 ? KRAS : ZHEL)).join('') + `<g transform="translate(168 226)">${zv(0, 0, 18, m === 'cvet' ? m : 'chb', 0.5)}</g>` + text('так получится', 168, 266, 3.4, 's') + ['1. Вырежьте восемь ромбов.', '2. Соберите звезду на первом листе и приклейте.'].map((t, i) => text(t, 14, 214 + i * 9, 5, 'l')).join(''))]; };
const izTreugolnikov = (m) => { const R = 92; const e = R * 0.7265; const b = 2 * R * 0.382 * Math.sin(Math.PI / 5); const h = Math.sqrt(e * e - (b * b) / 4); const tr = Array.from({ length: 5 }, (_, i) => { const x = 14 + i * (b / 2 + 5); const up = i % 2 === 0; return `<path d="${put(up ? [[x, 12 + h], [x + b / 2, 12], [x + b, 12 + h]] : [[x, 12], [x + b, 12], [x + b / 2, 12 + h]])}" fill="${cv(m, YARKIE[i])}" ${o(0.7)}/>`; }).join(''); const pyat = put(Array.from({ length: 5 }, (_, i) => { const a = ((-90 + i * 72) * Math.PI) / 180; return [56 + R * 0.382 * Math.cos(a), 132 + R * 0.382 * Math.sin(a)]; })); const obr = (x, y, k) => { const p = zvezdaT(0, 0, R, 5, 0.382); return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${put(p.filter((_, i) => i % 2))}" fill="${cv(m, '#66cc80')}" ${o(0.5 / k)}/>${[0, 1, 2, 3, 4].map((i) => `<path d="${put([p[i * 2], p[i * 2 + 1], p[(i * 2 + 9) % 10]])}" fill="${cv(m, YARKIE[i])}" ${o(0.5 / k)}/>`).join('')}</g>`; }; return sheet(P, tr + `<path d="${pyat}" fill="${cv(m, '#66cc80')}" ${o(0.7)}/>` + obr(150, 140, 0.44) + text('так получится', 150, 184, 3.6, 's') + ['1. Вырежьте пять треугольников и середину.', '2. Наклейте середину на лист, а к каждой её стороне — треугольник.', 'Получится звезда шириной 17 см.'].map((t, i) => text(t, 14, 208 + i * 9, 5, 'l')).join('')); };

/* ---------- Картинки ---------- */
/** Согнутая звезда в пространстве: x, y — середина, R — луч на картинке. */
const zvezda3d = (x, y, R, n, cveta, vid = { yaw: 24, pitch: 16 }, lw = 0.7) => {
  const k = VPAD[n]; const h = Math.min(vysota(n, k, R), R * 0.3); const [R1, r1] = [Math.sqrt(R * R - h * h), Math.sqrt((k * R) ** 2 - h * h)];
  const p = zvezdaT(0, 0, R1, n, r1 / R1).map(([a, b]) => [a, b, 0]);
  const top = [0, 0, h];
  const q = [...p, top].map((t) => povorot3(t, vid)); const v = q[p.length];
  return `<g transform="translate(${x} ${y})">${obyom(p.map((a, i) => ({ p: [top, a, p[(i + 1) % p.length], p[(i + 1) % p.length]], c: cveta[i % 2 ? 1 : 0] })), { ...vid, ten: 0.84 })}<path d="${put(q.slice(0, -1).map((t) => [t[0], t[1]]))}" fill="none" ${o(lw)}/>${q.slice(0, -1).map((t) => `<path d="M${f(v[0])} ${f(v[1])}L${f(t[0])} ${f(t[1])}" fill="none" stroke="#222" stroke-width="${f(lw * 0.45)}" opacity=".7"/>`).join('')}</g>`;
};
const krest3d = (x, y, k, m = 'cvet') => `<g transform="translate(${x} ${y}) scale(${k})">${[[ZOL, '.8 .1', 1.1, -1], [GOL, '.6 -.14', 1.3, 1], [GOL, '.6 -.14', 1.3, -1], [ZOL, '.8 .1', 1.1, 1]].map(([c, mt, lw, st]) => `<g transform="matrix(${mt} 0 1 0 0)">${klip(put(pryam(st < 0 ? -70 : 0, -70, 70, 140)), granyonaya(5, 0.46, c).risunok(m, lw))}</g>`).join('')}<path d="M0 -60V27.600" ${o(0.9)}/></g>`;
/** Пухлая звёздочка из полоски. */
const malyutka = (x, y, r, c, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${r / 20})"><path d="${put(skruglit(zvezdaT(0, 0, 20, 5, 0.6), 4))}" fill="${c}" ${o(1.1)}/>${zvezdaT(0, 0, 19, 5, 0.6).filter((_, i) => i % 2 === 0).map(([p, q]) => `<path d="M${f(p * 0.8)} ${f(q * 0.8)}L${f(p * 0.16)} ${f(q * 0.16)}" stroke="#222" stroke-width=".7" stroke-linecap="round" opacity=".55"/>`).join('')}<path d="M-6 -6Q-3 -9 1 -10" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".75"/></g>`;
const fonK = (inner, fon = '#eaf3fb') => `<rect width="100" height="100" fill="${fon}"/>${inner}`;
const kuchka = () => [[28, 34, 13, 0], [62, 26, 13, 3], [47, 58, 15, 1], [78, 58, 12, 4], [20, 68, 12, 2], [58, 82, 12, 5], [84, 84, 10, 6], [34, 88, 9, 7]].map(([x, y, r, i]) => malyutka(x, y, r, POL[i], i * 23)).join('');

/* ---------- Шаги ---------- */
const SHAGI = () => {
  const p = zvezdaT(0, 0, 40, 5, VPAD[5]);
  const linii = (k = 1) => p.map(([x, y], i) => `<path d="M0 0L${f(x)} ${f(y)}" stroke="${i % 2 ? '#c2185b' : '#1f6fc0'}" stroke-width=".9" stroke-dasharray="${i % 2 ? '2.600 1.800' : '5 1.600 1 1.600'}" opacity="${k}"/>`).join('');
  const str = (d) => `<path d="${d}" fill="none" stroke="#e8415a" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>`;
  const pol = p.filter(([x]) => x > -0.01).sort((a, b) => Math.atan2(a[1], a[0] + 0.001) - Math.atan2(b[1], b[0] + 0.001));
  return [
    fonK(`<g transform="translate(46 48)"><path d="${put(p)}" fill="#ffe071" ${o(1)}/>${linii()}</g>` + nozhnicy(70, 78, -34, 0.8)),
    fonK(`<g transform="translate(49 53) scale(1.060)"><path d="${put(p)}" fill="none" stroke="#9fb3c6" stroke-width=".8" stroke-dasharray="2 1.600"/><path d="${put(pol)}" fill="#f3b62b" ${o(1)}/><path d="M0 -40V21.200" ${o(1.4)}/></g>` + str('M28 26Q42 6 64 17') + str('M57 10L65 17.500L55 21')),
    fonK(tenPod(50, 78, 34, 7) + zvezda3d(50, 50, 42, 5, ZOL, { yaw: 14, pitch: 34 }) + str('M50 4V15') + str('M45 11L50 16.500L55 11') + str('M8 64L17 58M92 64L83 58') + str('M10.500 57L18 57L15 64M89.500 57L82 57L85 64')),
    fonK(`<path d="M50 0V14" stroke="#7a8794" stroke-width=".8"/>` + `<g transform="translate(3.500 1.500)">${zvezda3d(50, 54, 42, 5, ZOL.map((c) => smesh(c, 0.8)), { yaw: -28, pitch: 0 })}</g>` + zvezda3d(50, 54, 42, 5, ZOL, { yaw: 22, pitch: 4 })),
  ];
};
const SHAGI2 = () => {
  const L = (d, c = '#ff8fa3', w = 9) => `<path d="${d}" fill="none" stroke="#222" stroke-width="${w + 2}" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt"/>`;
  const str = (d) => `<path d="${d}" fill="none" stroke="#3a78bd" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/>`;
  const pyat = (x, y, r, a0 = -90) => Array.from({ length: 5 }, (_, i) => { const a = ((a0 + i * 72) * Math.PI) / 180; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
  const P5 = pyat(42, 50, 21);
  const sgiby = `<path d="M${P5[4].map(f).join(' ')}L${P5[1].map(f).join(' ')}M${P5[0].map(f).join(' ')}L${P5[2].map(f).join(' ')}" fill="none" ${o(0.7)}/>`;
  return [
    fonK(L('M14 70L52 32C62 22 76 28 74 42C72 56 58 56 48 48L30 34') + L('M46 38L60 24.500') + str('M20 24Q12 30 12 40') + str('M8 35L12 41L17 36')),
    fonK(L('M50 58L97 58', '#ff8fa3', 14) + L('M32 38L17 26', '#ff8fa3', 14) + `<path d="${put(P5)}" fill="#ffa7b6" ${o(1.2)}/>${sgiby}` + str('M9 44Q10 55 19 60') + str('M11.500 60.500L20 60.500L16.500 53')),
    fonK(L('M44 42L92 14', '#ff8fa3', 14) + `<path d="${put(P5)}" fill="#ffa7b6" ${o(1.2)}/>${sgiby}` + str('M88 32Q86 66 52 82') + str('M60 82.500L51 82.500L55 74.500')),
    fonK((([x, y]) => `<path d="${put(pyat(x, y, 24))}" fill="none" stroke="#9fb3c6" stroke-width=".9" stroke-dasharray="2.200 1.800"/>${malyutka(x, y, 27, '#ff8fa3')}${Array.from({ length: 5 }, (_, i) => { const a = ((-54 + i * 72) * Math.PI) / 180; const t = (r, q = 0) => `${f(x + r * Math.cos(a) - q * Math.sin(a))} ${f(y + r * Math.sin(a) + q * Math.cos(a))}`; return str(`M${t(42)}L${t(28)}M${t(33, 4)}L${t(27.5)}L${t(33, -4)}`); }).join('')}`)([50, 52])),
  ];
};

/* ---------- Список ---------- */
const [K, C, B] = ['kontur', 'cvet', 'chb'];
const VSE = CVETNYE.map((c) => c.fig);
const RAZNYE = ['s-lichikom', 'golubaya', 'pryanichnaya', 's-bantom', 'v-polosku', 'zolotaya', 'raduzhnaya', 'so-snezhinkami', 'loskutnaya', 'kosmos'].map(cvetnaya);
const MELOCH = [ZHEL, KRAS, SIN, ROZ, '#66cc80', FIOL, ORAN].map((c) => ploskaya({ ...F.okruglaya, c }));
const pyat = kontur('pyatikonechnaya');
const para = (razdel, id, sdelat, name, alt, kart) => [C, B].map((m) => [m === C ? razdel : 'raskraska', `zvezda-${id}${m === C ? '' : '-raskraska'}`, () => [sdelat(m)].flat(), () => (kart ? kart(m) : listikom([sdelat(m)].flat()[0])), `${name}${m === C ? '' : ', раскраска'}`, `${alt}${m === C ? '' : ', раскраска'}`]);
const NEBO = [[[60, 12, 92, 88], [14, 20, 42, 40], [156, 30, 40, 38], [18, 104, 60, 58], [118, 108, 74, 70], [84, 172, 44, 42], [24, 196, 52, 50], [138, 200, 56, 54], [88, 226, 40, 38]]];
const obKart = (n, cveta, vid) => (m) => (m === C ? fonK(tenPod(50, 92, 26, 4) + zvezda3d(50, n === 5 ? 52 : 49, 43, n, cveta, vid)) : listikom(odnim(n, cveta)(m)));
const SPISOK = [
  ...KONTURY.map(({ id, name, fig }) => ['kontury', `zvezda-${id}`, () => [krupno(fig, K)], () => kartinka(fig, K), name, `Шаблон звезды для вырезания: ${name.toLowerCase()}`]),
  ['razmery', 'zvezda-razmery', () => [razmery(pyat, [[120, 50], [80, 60, 30], [40, 20, 10]], K)], () => listikom(razmery(pyat, [[120, 50], [80, 60, 30], [40, 20, 10]], K)), 'Восемь размеров', 'Шаблон звезды в восьми размерах: от 1 до 12 см'],
  ['razmery', 'zvezda-4-na-liste', () => [setka([pyat], 2, 2, K)], () => listikom(setka([pyat], 2, 2, K)), 'Четыре на листе', 'Четыре одинаковые звезды на листе: шаблон'],
  ['razmery', 'zvezda-12-na-liste', () => [setka([pyat], 3, 4, K)], () => listikom(setka([pyat], 3, 4, K)), 'Двенадцать на листе', 'Двенадцать одинаковых звёзд на листе: шаблон'],
  ['razmery', 'zvezda-40-malenkih', () => [setka([pyat, kontur('okruglaya')], 5, 8, K, 0.5)], () => listikom(setka([pyat, kontur('okruglaya')], 5, 8, K, 0.5)), 'Сорок маленьких', 'Сорок маленьких звёздочек на листе: шаблон'],
  ...para('obyomnye', 'obyomnaya', odnim(5, ZOL), 'Из одного листа', 'Объёмная пятиконечная звезда из одного листа: шаблон', obKart(5, ZOL)),
  ...para('obyomnye', 'dve-polovinki', dvePolovinki, 'Из двух половинок, 2 листа', 'Объёмная звезда из двух половинок: шаблон', (m) => (m === C ? SHAGI()[3] : listikom(dvePolovinki(m)[0]))),
  ...para('obyomnye', 'na-yolku', naYolku, 'На верхушку ёлки', 'Звезда на ёлку из бумаги: шаблон', (m) => (m === C ? fonK(`<path d="M50 52L80 104H20Z" fill="#38a25f" ${o(1)}/><path d="M50 60L66 92" stroke="#fff" opacity="0"/>` + zvezda3d(50, 40, 36, 5, ZOL, { yaw: 18, pitch: 6 })) : listikom(naYolku(m)))),
  ...para('obyomnye', 'pyat-luchey', pyatLuchey(ZOL), 'Большая, 50 см, 5 листов', 'Большая объёмная звезда из пяти лучей: шаблон', (m) => (m === C ? fonK(zvezda3d(50, 53, 49, 5, ZOL, { yaw: -16, pitch: 8 })) : listikom(pyatLuchey(ZOL)(m)[0]))),
  ...para('obyomnye', 'iz-dvuh', izDvuh, 'С прорезями, без клея', 'Объёмная звезда из двух с прорезями: шаблон', (m) => (m === C ? fonK(tenPod(50, 90, 26, 5) + krest3d(50, 50, 0.72)) : listikom(izDvuh(m)))),
  ...para('obyomnye', 'chetyre-lucha', odnim(4, SER), 'Четыре луча', 'Объёмная рождественская звезда, четыре луча: шаблон', obKart(4, SER)),
  ...para('obyomnye', 'shest-luchey', odnim(6, GOL), 'Шесть лучей', 'Объёмная шестиконечная звезда: шаблон', obKart(6, GOL)),
  ...para('obyomnye', 'vosem-luchey', odnim(8, MAL), 'Восемь лучей', 'Объёмная восьмиконечная звезда: шаблон', obKart(8, MAL)),
  ...para('poloski', 'poloski', poloski, 'Шестнадцать полосок', 'Полоски для маленьких объёмных звёздочек', (m) => (m === C ? fonK(kuchka(), '#fff') : listikom(poloski(m)))),
  ...CVETNYE.flatMap(({ id, name, fig }) => para('cvetnye', id, (m) => krupno(fig, m), name, `Звезда из бумаги «${name.toLowerCase()}»`, (m) => kartinka(fig, m, '#fff', 5, 0.9))),
  ...para('cvetnye', 'desyat-raznyh', (m) => setka(RAZNYE, 2, 5, m), 'Десять разных на листе', 'Десять разных звёзд на листе'),
  ['cvetnye', 'zvezda-40-cvetnyh', () => [setka(MELOCH, 5, 8, C, 0.5)], () => listikom(setka(MELOCH, 5, 8, C, 0.5)), 'Сорок маленьких', 'Сорок маленьких цветных звёздочек на листе'],
  ...para('krasnaya', 'krasnaya', (m) => krupno(krasnaya, m), 'Красная', 'Красная звезда: шаблон для вырезания', (m) => kartinka(krasnaya, m, '#fff', 5, 0.9)),
  ...para('krasnaya', 'krasnaya-s-kaymoy', (m) => krupno(sKaymoy, m), 'С золотой каймой', 'Красная звезда с золотой каймой', (m) => kartinka(sKaymoy, m, '#fff', 5, 0.9)),
  ...para('krasnaya', 'krasnaya-obyomnaya', odnim(5, KRASN), 'Объёмная', 'Объёмная красная звезда из одного листа: шаблон', obKart(5, KRASN)),
  ['krasnaya', 'zvezda-krasnaya-pyat-luchey', () => pyatLuchey(KRASN)(C), () => fonK(zvezda3d(50, 53, 49, 5, KRASN, { yaw: 16, pitch: 8 })), 'Большая, 50 см, 5 листов', 'Большая объёмная красная звезда из пяти лучей'],
  ['krasnaya', 'zvezda-krasnaya-4-na-liste', () => [setka([krasnaya, sKaymoy], 2, 2, C)], () => listikom(setka([krasnaya, sKaymoy], 2, 2, C)), 'Четыре на листе', 'Четыре красные звезды на листе'],
  ['krasnaya', 'zvezda-krasnaya-12-na-liste', () => [setka([krasnaya, zolotaya], 3, 4, C)], () => listikom(setka([krasnaya, zolotaya], 3, 4, C)), 'Красные и золотые, 12 штук', 'Двенадцать красных и золотых звёзд на листе'],
  ...para('mozaika', 'iz-rombov', mozaika, 'Из ромбов, 2 листа', 'Аппликация «Звезда из ромбов»', (m) => fonK(`<g transform="translate(50 50)">${Array.from({ length: 8 }, (_, i) => romb(0, 0, 25, -112.5 + i * 45, m, i % 2 ? KRAS : ZHEL, 0.9)).join('')}</g>`)),
  ...para('mozaika', 'iz-treugolnikov', izTreugolnikov, 'Из треугольников', 'Аппликация «Звезда из треугольников»'),
  ['bolshie', 'zvezda-bolshaya-kontur', () => izChetyryoh(pyat, K), () => na4(pyat, K), 'Контур, четыре листа', 'Большая звезда из четырёх листов А4: контур'],
  ['bolshie', 'zvezda-bolshaya-zolotaya', () => izChetyryoh(zolotaya, C), () => na4(zolotaya, C), 'Золотая, четыре листа', 'Большая золотая звезда из четырёх листов А4'],
  ['bolshie', 'zvezda-bolshaya-krasnaya', () => izChetyryoh(krasnaya, C), () => na4(krasnaya, C), 'Красная, четыре листа', 'Большая красная звезда из четырёх листов А4'],
  ['trafarety', 'zvezda-trafaret-bolshoy', () => [trafaret([pyat], [[18, 40, 174, 190]])], () => listikom(trafaret([pyat], [[18, 40, 174, 190]])), 'Большая', 'Трафарет звезды на окно: большая'],
  ['trafarety', 'zvezda-trafaret-nebo', () => [trafaret([pyat], NEBO[0])], () => listikom(trafaret([pyat], NEBO[0])), 'Звёздное небо', 'Трафарет на окно: девять звёзд разного размера'],
  ['trafarety', 'zvezda-trafaret-rozhdestvo', () => [trafaret([kontur('vifleemskaya'), kontur('chetyryohkonechnaya')], [[38, 12, 134, 180], [22, 200, 50, 74], [80, 206, 50, 66], [138, 200, 50, 74]])], () => listikom(trafaret([kontur('vifleemskaya'), kontur('chetyryohkonechnaya'), kontur('chetyryohkonechnaya'), kontur('chetyryohkonechnaya')], [[38, 12, 134, 180], [22, 200, 50, 74], [80, 206, 50, 66], [138, 200, 50, 74]])), 'Рождественская', 'Трафарет на окно: рождественская звезда'],
  ...para('girlyanda', 'girlyanda-1', (m) => girlyanda(['s-lichikom', 's-bantom', 'golubaya', 'v-polosku', 'raduzhnaya', 'pryanichnaya'].map(cvetnaya), m, '#ffd76b'), 'Гирлянда, 1', 'Гирлянда из звёздочек, первый лист'),
  ...para('girlyanda', 'girlyanda-2', (m) => girlyanda(['zolotaya', 'so-snezhinkami', 'kosmos', 'loskutnaya', 'zolotaya', 'golubaya'].map(cvetnaya), m, '#bfe3fa'), 'Гирлянда, 2', 'Гирлянда из звёздочек, второй лист'),
];

const SCENA = () => {
  const nit = (x, y) => `<path d="M${x} 0V${y}" stroke="#dbe6f3" stroke-width="1"/>`;
  const banka = `<path d="M404 236q-8 6 -8 16v72q0 12 12 12h88q12 0 12 -12v-72q0 -10 -8 -16Z" fill="#dff1fb" opacity=".55"/>${[[418, 318, 14, 0], [446, 322, 15, 1], [474, 318, 14, 2], [494, 316, 12, 3], [412, 290, 13, 4], [438, 294, 14, 5], [466, 290, 14, 6], [492, 288, 13, 7], [424, 266, 12, 2], [452, 264, 14, 3], [480, 262, 13, 0]].map(([x, y, r, i], j) => malyutka(x, y, r, POL[i], j * 31)).join('')}<path d="M404 236q-8 6 -8 16v72q0 12 12 12h88q12 0 12 -12v-72q0 -10 -8 -16Z" fill="none" stroke="#f4fbff" stroke-width="2.500"/><rect x="398" y="224" width="108" height="13" rx="4" fill="#c98a4f" ${o(1.2)}/><path d="M408 256v58" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
  return `<defs><linearGradient id="noch" x2="0" y2="1"><stop stop-color="#1e3a6e"/><stop offset="1" stop-color="#5a86bf"/></linearGradient></defs><rect width="540" height="360" fill="url(#noch)"/>${Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 131) % 540}" cy="${(i * 71) % 230}" r="${0.8 + (i % 3) * 0.5}" fill="#fff" opacity=".7"/>`).join('')}
  <path d="M0 292H540V360H0Z" fill="#e8c9a0"/><path d="M0 292H540" stroke="#c99f6e" stroke-width="3"/>
  ${nit(92, 40)}${nit(262, 20)}${nit(448, 34)}${nit(352, 10)}${nit(176, 8)}
  ${zvezda3d(92, 92, 60, 4, SER, { yaw: 20, pitch: 6 }, 1.2)}${zvezda3d(262, 112, 100, 5, ZOL, { yaw: -18, pitch: 6 }, 1.4)}${zvezda3d(448, 92, 62, 8, MAL, { yaw: -24, pitch: 8 }, 1.2)}
  ${vpisat(cvetnaya('s-lichikom'), 326, 6, 52, 52, C, 1)}${vpisat(cvetnaya('golubaya'), 154, 4, 44, 44, C, 1)}
  ${tenPod(76, 326, 52, 9)}${krest3d(76, 262, 1.02)}${tenPod(202, 336, 56, 9)}${zvezda3d(202, 292, 58, 5, KRASN, { yaw: 12, pitch: 30 }, 1.2)}${tenPod(326, 336, 50, 8)}${zvezda3d(326, 296, 52, 6, GOL, { yaw: -12, pitch: 32 }, 1.2)}${tenPod(452, 338, 60, 8)}${banka}`;
};

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const pg = await b.newPage({ viewport: { width: 1900, height: 700 } });
  const kv = (svg, s = 230) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="background:#fff">${svg}</svg>`;
  const out = (process.argv[4] ?? '').split(',').flatMap((k) => (k === 'shagi' ? [...SHAGI(), ...SHAGI2()].map((s) => kv(s, 420)) : k === 'scena' ? [`<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`] : k.startsWith('=') ? SPISOK.filter((x) => x[1].includes(k.slice(1)) || x[0] === k.slice(1)).map((x) => kv(x[3]())) : SPISOK.filter((x) => x[1] === k).flatMap((x) => x[2]().map((s) => s.replace(/width="210mm" height="297mm"/, 'width="460" height="651"')))));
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
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}zvezda-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
if (!only || only === 'shagi') { SHAGI().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}shag-${i + 1}.webp`, s))); SHAGI2().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}poloska-${i + 1}.webp`, s))); }
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length])));

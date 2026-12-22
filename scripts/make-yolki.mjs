// Шаблоны ёлки: контуры, цветные и раскраски, размеры, объёмные, аппликация, трафареты, гирлянда, большая из четырёх листов.
// node scripts/make-yolki.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { f, figura, girlyanda, izChetyryoh, kartinka, krivaya, krug, krugT, krupno, listikom, naKrivoy, polovina, povernut, pryam, put, razmery, setka, skruglit, trafaret, vpisat, zerkalo, zvezdaT } from './lib/kontury.mjs';
import { povorot3, smesh } from './lib/prostranstvo.mjs';
import { bant, cv, duga, FIOL, klip, kolokolchik, KOR, KRAS, lico, na4, nitka, nozhnicy, o, ORAN, podarok, prorez, pryanichek, ROZ, serdce, shar, SIN, snezhok, stenki, tenPod, trostochka, vdol, YARKIE, ZHEL, zvyozdochka } from './lib/ukrasheniya.mjs';

const DIR = 'site/shablony/shablon-yolki/';
const ZEL = ['#52bd77', '#43b06a', '#38a25f', '#2f9455', '#28874c', '#227a44'];


/* ---------- Ёлка из ярусов ---------- */
/** Ярус: [вершина y, низ y, полуширина]. niz — нижний край отдельно, для снега. */
const yarus = ([y0, y1, w], { n = 0, g = 0, bok = 0, lift = 0, zub = false, r = 0 } = {}) => {
  const bokT = [[0, y0], ...krivaya([0, y0], [w * (0.5 - bok), y0 + (y1 - lift - y0) * (0.5 + bok)], [w, y1 - lift], 14)];
  const baza = (t) => { const x = w - 2 * w * t; return [x, y1 - lift * Math.abs(x / w) ** 1.6]; };
  const niz = n ? Array.from({ length: n }, (_, i) => { const [a, b] = [baza(i / n), baza((i + 1) / n)]; const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + g * (zub ? -1 : 2)]; return zub ? [c, b] : krivaya(a, c, b, 8); }).flat() : [[-w, y1 - lift]];
  return { p: skruglit([...bokT, ...niz, ...zerkalo(bokT).slice(1, -1)], r), niz: [[w, y1 - lift], ...niz] };
};
const yolka = ({ yarusy, stil = {}, stvol = [7.5, 15], cveta = ZEL, zvezda = 0, gorshok = false, vperedi = [], ukras, detali }) => {
  const ya = yarusy.map((y, i) => ({ ...yarus(y, { ...stil, n: Array.isArray(stil.n) ? stil.n[i] : stil.n }), y0: y[0], y1: y[1], w: y[2] }));
  ya.forEach((t, i) => { t.i = i; t.verh = i ? ya[i - 1].y1 : t.y0 + (t.y1 - t.y0) * 0.38; t.h = t.y1 - t.verh; t.polu = (y) => (t.w * (y - t.y0)) / (t.y1 - t.y0); });
  const niz = ya.at(-1).y1;
  const tela = [{ d: put(pryam(-stvol[0], niz - 8, 2 * stvol[0], stvol[1] + 8)), c: KOR }];
  if (gorshok) { const y = niz + stvol[1] - 3; tela.push({ d: put(skruglit([[-16, y], [16, y], [12.5, y + 24], [-12.5, y + 24]], 2)), c: '#d9794a' }, { d: put(skruglit(pryam(-19, y - 3, 38, 8), 1.6)), c: '#e58b5b' }); }
  for (const t of [...ya].reverse()) {
    const d = put(t.p);
    tela.push({ d, c: cveta[t.i % cveta.length], sverhu: (m, lw) => klip(d, (m === 'cvet' && t.i ? `<path d="${put(ya[t.i - 1].p.map(([x, y]) => [x, y + 3.2]))}" fill="#063b1c" opacity=".22"/>` : '') + (ukras ? ukras(t, m, lw) : '')) });
  }
  if (zvezda) tela.push({ d: put(skruglit(zvezdaT(0, yarusy[0][0] - zvezda * 0.42, zvezda, 5, 0.5), zvezda * 0.13)), c: ZHEL });
  tela.push(...vperedi);
  return Object.assign(figura({ tela, detali: detali ? (m, lw) => detali(ya, m, lw) : undefined }), { ya });
};
const F = {
  prostaya: { yarusy: [[0, 36, 25], [14, 70, 36.5], [36, 108, 48]] },
  pushistaya: { yarusy: [[0, 28, 18], [8, 52, 26.5], [22, 76, 35], [42, 100, 43], [62, 124, 51]], stil: { n: 5, g: 2.4, bok: 0.09, lift: 4, r: 1.8 }, stvol: [6.5, 14] },
  myagkaya: { yarusy: [[0, 42, 28], [16, 78, 39.5], [44, 114, 51]], stil: { n: 5, g: 3.1, bok: -0.05, lift: 4, r: 5 }, stvol: [8, 16] },
  zubchataya: { yarusy: [[0, 32, 23], [17.6, 60, 32], [31.1, 88, 41], [48.7, 116, 50]], stil: { n: [6, 9, 11, 13], g: 3.4, zub: true }, stvol: [7, 16] },
  uzkaya: { yarusy: [[0, 28, 14], [11, 51, 19], [27, 75, 24], [47, 100, 28.5], [69, 125, 33], [92, 150, 37]], stil: { bok: 0.05, r: 1.4 }, stvol: [5.5, 13] },
  treugolnaya: { yarusy: [[0, 112, 46]], stil: { r: 7 }, stvol: [8, 16] },
};
F['v-gorshke'] = { ...F.pushistaya, gorshok: true, stvol: [5.5, 14] };
F['so-zvezdoy'] = { ...F.prostaya, zvezda: 15 };
const KONTURY = [['prostaya', 'Простая'], ['pushistaya', 'Пушистая'], ['myagkaya', 'С круглыми ветками'], ['zubchataya', 'С зубчиками'], ['uzkaya', 'Высокая и узкая'], ['treugolnaya', 'Треугольная'], ['v-gorshke', 'В горшке'], ['so-zvezdoy', 'Со звездой']].map(([id, name]) => ({ id, name, fig: yolka(F[id]) }));
const kontur = (id) => KONTURY.find((k) => k.id === id).fig;

/** Гирлянда поперёк яруса: q — место между верхом и низом, s — провис, k — наклон. */
const nit = (t, q = 0.5, s = 5, k = 0) => { const y = t.verh + t.h * q; const x = t.polu(y) + 3; return [[-x, y - k], [0, y + s * 2], [x, y + k]]; };
const busy = (t, m, lw, q, s, k, c = ZHEL) => { const l = nit(t, q, s, k); return m === 'cvet' ? nitka(l, c, 2.4) : nitka(l, '#222', 2.4 + lw * 2) + nitka(l, '#fff', 2.4); };
const lampochki = (t, m, lw, q, s, k, n) => { const l = nit(t, q, s, k); return nitka(l, m === 'cvet' ? '#1c5a34' : '#222', 0.7) + vdol(n, l, ([x, y], i) => `<path d="M${f(x)} ${f(y)}c-2.6 2.4 -2.4 6.6 0 6.8c2.4 -.2 2.6 -4.4 0 -6.8Z" fill="${cv(m, YARKIE[(i + t.i) % 6])}" ${o(lw)}/>`); };
const naYaruse = (t, n, q, fn) => Array.from({ length: n }, (_, i) => { const y = t.verh + t.h * q; const w = t.polu(y) * 0.92; return fn(n === 1 ? 0 : -w + (2 * w * (i + 0.5)) / n, y, i); }).join('');
const snegNiz = (t, m, lw, w = 11) => { const d = put(t.niz, false); const l = (s, q) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${f(q)}" stroke-linejoin="round" stroke-linecap="round"/>`; return m === 'cvet' ? l('#b9d9ee', w + 1.6) + l('#fff', w) : l('#222', w + lw * 2) + l('#fff', w); };

/** Одно тело вместо ярусов — для пряничной и лоскутной. */
const slitno = (id) => { const p = polovina(yolka({ ...F[id], stvol: [0.01, 0.01] }), 0.5).filter(([m]) => m > 0.05); return [[0, 0], ...p, ...zerkalo(p)]; };
const pryanichnaya = () => {
  const p = skruglit(slitno('prostaya'), 4, 50);
  const d = put(p);
  const stv = put(skruglit(pryam(-8, 100, 16, 25), 2));
  const glazur = (m, lw) => { const l = (s, w) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${f(w)}" stroke-linejoin="round"/>`; const volna = (y, x) => { const n = Math.round(x / 3.6); return `M${-x} ${y}${Array.from({ length: n }, () => `q${f(x / n / 2)} -4 ${f(x / n)} 0t${f(x / n)} 0`).join('')}`; }; const vol = [[30, 13.5], [62, 22.5], [97, 33]].map(([y, x]) => volna(y, x)).join(''); return klip(d, m === 'cvet' ? l('#fff', 9.6) + l('#c9834a', 6) : l('#222', 6 + lw * 2) + l('#fff', 6)) + (m === 'cvet' ? `<path d="${vol}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${vol}" fill="none" ${o(lw)}/>`) + [[0, 20, KRAS], [-8, 47, SIN], [8, 47, ZHEL], [0, 54, KRAS], [-17, 80, ZHEL], [0, 84, SIN], [17, 80, KRAS]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.9" fill="${cv(m, c)}" ${o(lw)}/>`).join(''); };
  return figura({ tela: [{ d: stv, c: '#b9743d' }, { d, c: '#c9834a', sverhu: glazur }] });
};
const loskutnaya = () => {
  const p = skruglit([[0, 0], [47, 114], [-47, 114]], 7);
  const d = put(p);
  const polosy = [[0, 26, ZHEL], [26, 44, KRAS], [44, 62, '#7ccf8f'], [62, 79, SIN], [79, 97, ORAN], [97, 116, FIOL]];
  const uzor = (i, a, b, m, lw) => {
    const y = (a + b) / 2;
    const c = m === 'cvet' ? '#fff' : '#fff';
    const X = [-40, -30, -20, -10, 0, 10, 20, 30, 40];
    if (i === 0) return '';
    if (i === 1 || i === 4) return X.map((x) => `<circle cx="${x + (i === 4 ? 5 : 0)}" cy="${y}" r="2.7" fill="${c}" ${m === 'cvet' ? '' : o(lw)}/>`).join('');
    if (i === 2) return `<path d="M-50 ${y + 4}${X.map(() => 'l6 -8l6 8').join('')}" fill="none" stroke="${m === 'cvet' ? '#fff' : '#222'}" stroke-width="${m === 'cvet' ? 2 : f(lw)}" stroke-linejoin="round"/>`;
    if (i === 3) return X.map((x) => serdce(x + 5, y, 3.5, '#fff', m, m === 'cvet' ? 0 : lw)).join('');
    return X.map((x) => zvyozdochka(x, y, 4, '#fff', m, m === 'cvet' ? 0 : lw)).join('');
  };
  const sverhu = (m, lw) => klip(d, polosy.map(([a, b, c], i) => `<rect x="-60" y="${a - (i ? 0 : 5)}" width="120" height="${b - a + 5}" fill="${cv(m, c)}" ${o(lw)}/>${uzor(i, a, b, m, lw)}`).join('')) + `<path d="${d}" fill="none" ${o(lw)}/>`;
  return figura({ tela: [{ d: put(skruglit(pryam(-8, 104, 16, 25), 1.5)), c: KOR }, { d, c: ZEL[1], sverhu }, { d: put(skruglit(zvezdaT(0, -2, 13, 5, 0.5), 1.7)), c: ZHEL }] });
};
const NARYADNYE = [
  { id: 's-sharami', name: 'С шарами', fig: yolka({ ...F.myagkaya, zvezda: 15, ukras: (t, m, lw) => busy(t, m, lw, 0.3, 5, t.i % 2 ? 2 : -2), detali: (ya, m, lw) => ya.map((t) => naYaruse(t, [2, 3, 4][t.i], 0.74, (x, y, i) => shar(x, y, 4.6, YARKIE[(i * 2 + t.i) % 4], m, lw))).join('') }) },
  { id: 's-girlyandoy', name: 'С лампочками', fig: yolka({ ...F.pushistaya, zvezda: 14, ukras: (t, m, lw) => lampochki(t, m, lw, 0.34, 4, t.i % 2 ? 2.5 : -2.5, 3 + t.i * 2) }) },
  { id: 'v-snegu', name: 'В снегу', fig: yolka({ ...F.myagkaya, ukras: (t, m, lw) => snegNiz(t, m, lw), detali: (ya, m, lw) => (m === 'cvet' ? [[-6, 26], [9, 20], [-15, 54], [4, 60], [17, 52], [-26, 92], [-7, 86], [12, 95], [29, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#fff"/>`).join('') : '') }) },
  { id: 'ulybchivaya', name: 'С улыбкой', fig: yolka({ ...F.myagkaya, zvezda: 15, detali: (ya, m, lw) => lico(0, 57, 7.6, m, lw) + [[-26, 98, KRAS], [0, 103, ZHEL], [26, 98, SIN]].map(([x, y, c]) => shar(x, y, 4.8, c, m, lw)).join('') + bant(0, 31, 5.4, KRAS, m, lw) }) },
  { id: 'pryanichnaya', name: 'Пряничная', fig: pryanichnaya() },
  { id: 's-konfetami', name: 'С леденцами', fig: yolka({ ...F.zubchataya, zvezda: 14, detali: (ya, m, lw) => ya.map((t) => naYaruse(t, t.i + 1, 0.5, (x, y, i) => ((i + t.i) % 2 ? bant(x, y - 1, 4, KRAS, m, lw) : trostochka(x, y, 6.4, KRAS, m, lw)))).join('') }) },
  { id: 's-podarkami', name: 'С подарками', fig: yolka({ ...F.myagkaya, zvezda: 15, stvol: [8, 20], ukras: (t, m, lw) => busy(t, m, lw, 0.34, 5, t.i % 2 ? 2 : -2), detali: (ya, m, lw) => ya.map((t) => naYaruse(t, t.i + 1, 0.72, (x, y, i) => shar(x, y, 4, YARKIE[(i + t.i * 2) % 6], m, lw))).join(''), vperedi: [podarok(-48, 114, 25, 21, KRAS, ZHEL), podarok(14, 118, 32, 17, SIN, '#fff'), podarok(-19, 121, 20, 14, ZHEL, KRAS)] }) },
  { id: 'zvyozdnaya', name: 'В звёздах', fig: yolka({ ...F.uzkaya, zvezda: 12, detali: (ya, m, lw) => ya.map((t) => naYaruse(t, [1, 2, 2, 3, 3, 4][t.i], 0.58, (x, y) => zvyozdochka(x, y, 3.8, ZHEL, m, lw))).join('') }) },
  { id: 'loskutnaya', name: 'Лоскутная', fig: loskutnaya() },
  { id: 'v-gorshke-s-bantom', name: 'В горшке с бантом', fig: yolka({ ...F['v-gorshke'], zvezda: 13, ukras: (t, m, lw) => busy(t, m, lw, 0.4, 4, t.i % 2 ? 2 : -2, '#ffe08a'), detali: (ya, m, lw) => ya.slice(1).map((t) => naYaruse(t, t.i + 1, 0.74, (x, y, i) => `<circle cx="${f(x)}" cy="${f(y)}" r="2.7" fill="${cv(m, i % 2 ? ORAN : KRAS)}" ${o(lw)}/>`)).join('') + bant(0, 149, 6, KRAS, m, lw) }) },
  { id: 'golubaya', name: 'Голубая', fig: yolka({ ...F.pushistaya, zvezda: 14, cveta: ['#c4e6fb', '#aedafa', '#97cdf5', '#80bfef', '#6ab0e7'], detali: (ya, m, lw) => ya.map((t) => naYaruse(t, [1, 2, 2, 3, 4][t.i], 0.52, (x, y) => snezhok(x, y, 4.2, '#fff', m, lw))).join('') }) },
  { id: 'raduzhnaya', name: 'Радужная', fig: yolka({ ...F.uzkaya, zvezda: 12, cveta: ['#ff6f73', '#ffa04a', '#ffd84f', '#66cc80', '#57aeea', '#a386e6'] }) },
];
const nar = (id) => NARYADNYE.find((k) => k.id === id).fig;

/* ---------- Объёмные ---------- */
/** Две ёлки с прорезями: у первой — сверху до середины, у второй — снизу до середины. */
const izDvuh = (fig, m, bolshaya = false) => {
  const mesta = bolshaya ? [[9, 9, 192, 258], [9, 9, 192, 258]] : [[9, 8, 192, 132], [9, 150, 192, 132]];
  const list = mesta.map(([x, y, w, h], i) => { const k = Math.min(w / fig.w, h / fig.h); const [y0, yv, yn] = [y + (h - fig.h * k) / 2, 0, fig.h * k]; const sr = y0 + yn / 2; return vpisat(fig, x, y, w, h, m, 0.7) + (i ? prorez(105, sr, y0 + yn) : prorez(105, y0 + yv, sr)); });
  const podpis = (y) => text('Прорежьте по красным линиям и вставьте одну ёлку в другую.', 105, y, 4.2, 's');
  return bolshaya ? list.map((s) => sheet(P, s + podpis(280))) : [sheet(P, list.join('') + podpis(146.5))];
};
/** Четыре одинаковые со сгибом посередине. */
const skladnaya = (fig, m) => sheet(P, [0, 1, 2, 3].map((i) => { const [x, y] = [9 + (i % 2) * 99, 8 + Math.floor(i / 2) * 138]; const k = Math.min(93 / fig.w, 132 / fig.h); const [cx, y0] = [x + 46.5, y + (132 - fig.h * k) / 2]; return vpisat(fig, x, y, 93, 132, m, 0.7) + `<path d="M${cx} ${f(y0)}V${f(y0 + fig.h * k)}" stroke="${m === 'cvet' ? '#fff' : '#2f6db5'}" stroke-width=".5" stroke-dasharray="3 2.2"/>`; }).join(''));
/** Конус — четверть круга с клапаном: вершина в углу листа. */
const konus = (m) => {
  const [cx, cy, R, A] = [13, 20, 184, 88];
  const na = (r, a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const lw = 0.55;
  const klapan = put([na(0, 0), na(R - 4, 0), na(R - 14, -4.6), na(24, -4.6 * 3)]);
  const telo = `M${cx} ${cy}L${na(R, 0).map(f).join(' ')}${duga(cx, cy, R, 0, A).replace(/^M[^A]*/, '')}Z`;
  const ryady = [[46, 2], [74, 3], [102, 4], [130, 5], [158, 6]];
  const volny = ryady.map(([r, n], j) => { const N = n * 2 - 1; return Array.from({ length: N }, (_, i) => { const [a, b] = [(A * i) / N, (A * (i + 1)) / N]; const [p, q] = [na(r, a), na(r, b)]; const c = na(r + 13, (a + b) / 2); return `${i ? '' : `M${p.map(f).join(' ')}`}Q${c.map(f).join(' ')} ${q.map(f).join(' ')}`; }).join(''); });
  const zelenye = m === 'cvet' ? [...ryady].reverse().map(([r], j) => `<path d="M${cx} ${cy}L${na(r, 0).map(f).join(' ')}${volny[ryady.length - 1 - j].replace(/^M[^Q]*/, '')}L${cx} ${cy}Z" fill="${ZEL[ryady.length - 1 - j]}"/>`).join('') : '';
  const linii = volny.map((d) => (m === 'cvet' ? `<path d="${d}" fill="none" stroke="${ZHEL}" stroke-width="1.6" stroke-linecap="round"/>` : `<path d="${d}" fill="none" ${o(lw)}/>`)).join('');
  const shary = ryady.map(([r, n], j) => { const N = n * 2 - 1; return Array.from({ length: N }, (_, i) => { const [x, y] = na(r + 15.5, (A * (i + 0.5)) / N); const a = (A * (i + 0.5)) / N - 90; return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})">${shar(0, 0, 4.4, YARKIE[(i + j * 2) % 6], m, lw * 0.8)}</g>`; }).join(''); }).join('');
  const zv = [[32, 252], [72, 252]].map(([x, y]) => `<path d="${put(skruglit(zvezdaT(x, y, 19, 5, 0.5), 2.4))}" fill="${cv(m, ZHEL)}" ${o(0.6)}/>`).join('');
  return sheet(P, `<path d="${klapan}" fill="#fff" ${o(0.4)}/>${text('клей', 100, 14.5, 3.4, 's')}<path d="${telo}" fill="${cv(m, ZEL[5])}" ${o(0.7)}/>${zelenye}${linii}${shary}<path d="${telo}" fill="none" ${o(0.7)}/>${zv}${['1. Вырежьте ёлку вместе с белой полоской.', '2. Сверните кульком и приклейте край на полоску.', '3. Склейте две звезды, макушка — между ними.'].map((t, i) => text(t, 100, 245 + i * 7.4, 4.4, 'l')).join('')}`);
};
/** Конус с бахромой: заготовка и полоски, которые наклеивают снизу вверх. */
const bahroma = (m) => {
  const [cx, cy, R, A] = [13, 20, 168, 88];
  const na = (r, a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const telo = `M${cx} ${cy}L${na(R, 0).map(f).join(' ')}${duga(cx, cy, R, 0, A).replace(/^M[^A]*/, '')}Z`;
  const ryady = [38, 62, 86, 110, 134, 158].map((r) => `<path d="${duga(cx, cy, r, 0, A)}" fill="none" stroke="#2f6db5" stroke-width=".35" stroke-dasharray="3 2"/>`).join('');
  const l1 = sheet(P, `<path d="${put([na(0, 0), na(R - 4, 0), na(R - 14, -4.8), na(24, -14)])}" fill="#fff" ${o(0.4)}/>${text('клей', 96, 14.2, 3.4, 's')}<path d="${telo}" fill="${cv(m, '#bfe6cc')}" ${o(0.7)}/>${ryady}${[[32, 236], [72, 236]].map(([x, y]) => `<path d="${put(skruglit(zvezdaT(x, y, 19, 5, 0.5), 2.4))}" fill="${cv(m, ZHEL)}" ${o(0.6)}/>`).join('')}${['1. Сверните кулёк и приклейте край на полоску.', '2. Надрежьте полоски бахромой до пунктира.', '3. Клейте их снизу вверх по синим линиям,', 'лишнее отрежьте. На макушку — звезду.'].map((t, i) => text(t, 100, 225 + i * 7.4, 4.4, 'l')).join('')}`);
  const n = 6;
  const l2 = sheet(P, Array.from({ length: n }, (_, i) => { const y = 9 + i * 46; const w = 192; return `<rect x="9" y="${y}" width="${w}" height="40" fill="${cv(m, ZEL[i % 6])}" ${o(0.6)}/><path d="${Array.from({ length: 31 }, (_, k) => `M${15 + k * 6} ${y + 40}V${y + 11}`).join('')}" ${o(0.4)}/><path d="M9 ${y + 10}H201" stroke="${m === 'cvet' ? '#fff' : '#2f6db5'}" stroke-width=".4" stroke-dasharray="3 2"/>`; }).join(''));
  return [l1, l2];
};
/** Спираль из круга: режут по линии от края к середине. */
const spiral = (m) => {
  const [cx, cy, R, N] = [105, 108, 95, 5];
  const r = (t) => 13 + (R - 13) * t;
  const p = (t, dr = 0) => { const a = t * N * 2 * Math.PI - Math.PI / 2; return [cx + (r(t) + dr) * Math.cos(a), cy + (r(t) + dr) * Math.sin(a)]; };
  const liniya = Array.from({ length: 361 }, (_, i) => p(i / 360));
  const vnesh = krug(cx, cy, R);
  const shag = (R - 13) / N;
  const shary = Array.from({ length: 34 }, (_, i) => { const t = 0.98 - i * 0.0236 - (i * i) * 0.00014; return t > 0.2 ? [p(t, -shag / 2), i] : null; }).filter(Boolean).map(([[x, y], i]) => `<circle cx="${f(x)}" cy="${f(y)}" r="4.3" fill="${cv(m, YARKIE[i % 6])}" ${o(0.5)}/>`).join('');
  const zv = `<path d="${put(skruglit(zvezdaT(46, 246, 26, 5, 0.5), 3))}" fill="${cv(m, ZHEL)}" ${o(0.6)}/><circle cx="46" cy="228" r="1.5" fill="#fff" ${o(0.4)}/>`;
  return sheet(P, `<path d="${vnesh}" fill="${cv(m, ZEL[2])}" ${o(0.8)}/>${shary}<path d="${put(liniya, false)}" fill="none" ${o(0.9)}/><circle cx="${cx}" cy="${cy}" r="1.7" fill="#fff" ${o(0.5)}/>${zv}${['1. Вырежьте круг и режьте по спирали до середины.', '2. Проткните точку в центре, проденьте нитку', 'и завяжите узелок снизу.', '3. Повесьте: спираль растянется в ёлку.', 'Сверху на нитку приклейте звезду.'].map((t, i) => text(t, 84, 232 + i * 7.4, 4.3, 'l')).join('')}`);
};
/** Гармошка: полоски разной длины, сгибы через сантиметр. */
const garmoshka = (m) => {
  const shir = [190, 160, 130, 100, 70, 40];
  const [h, n] = [36, 6];
  const pol = shir.map((w, i) => { const [x, y] = [10, 9 + i * 41]; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cv(m, ZEL[n - 1 - i])}" ${o(0.6)}/><path d="${Array.from({ length: w / 10 - 1 }, (_, k) => `M${x + (k + 1) * 10} ${y}v${h}`).join('')}" stroke="${m === 'cvet' ? '#fff' : '#777'}" stroke-width=".4" stroke-dasharray="2.4 2"/>`; }).join('');
  return sheet(P, `${pol}<path d="${put(skruglit(zvezdaT(176, 158, 23, 5, 0.5), 2.8))}" fill="${cv(m, ZHEL)}" ${o(0.6)}/>${['1. Сложите полоски гармошкой.', '2. Нанижите серединой на палочку:', 'длинные внизу, короткие вверху.', '3. Края расправьте веером,', 'сверху приклейте звезду.'].map((t, i) => text(t, 118, 216 + i * 7.4, 4.4, 'l')).join('')}`);
};

/* ---------- Аппликация ---------- */
const TRI = [[100, 54], [135, 66], [170, 78]];
const obrazecTri = (m) => { const s = (w, h, y, c) => `<path d="M0 ${y}L${w / 2} ${y + h}H${-w / 2}Z" fill="${cv(m, c)}" ${o(1.4)}/>`; return `<rect x="-12" y="150" width="24" height="26" fill="${cv(m, KOR)}" ${o(1.4)}/>${s(170, 78, 76, ZEL[4])}${s(135, 66, 38, ZEL[2])}${s(100, 54, 4, ZEL[0])}${zvyozdochka(0, 0, 18, ZHEL, m, 1.4)}${[[-22, 48], [20, 50], [-36, 94], [0, 96], [38, 92], [-54, 142], [-18, 144], [18, 143], [54, 142]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="8" fill="${cv(m, YARKIE[i % 6])}" ${o(1.4)}/>`).join('')}`; };
const obrazec = (inner, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
const appTreugolniki = (m) => sheet(P, TRI.map(([w, h], i) => { const y = [166, 94, 9][i]; return `<path d="M${10 + w / 2} ${y}L${10 + w} ${y + h}H10Z" fill="${cv(m, [ZEL[0], ZEL[2], ZEL[4]][i])}" ${o(0.7)}/>`; }).join('') + `<path d="${put(skruglit(zvezdaT(178, 116, 21, 5, 0.5), 2.4))}" fill="${cv(m, ZHEL)}" ${o(0.7)}/><rect x="164" y="148" width="26" height="36" fill="${cv(m, KOR)}" ${o(0.7)}/>` + Array.from({ length: 14 }, (_, i) => `<circle cx="${20 + (i % 7) * 26}" cy="${240 + Math.floor(i / 7) * 25}" r="9.5" fill="${cv(m, YARKIE[i % 6])}" ${o(0.7)}/>`).join('') + obrazec(obrazecTri('cvet'), 180, 15, 0.235) + text('так получится', 180, 63, 3.4, 's'));
const DLINA = [168, 150, 132, 114, 96, 78, 60, 42, 24];
const appPoloski = (m) => sheet(P, DLINA.map((w, i) => `<rect x="10" y="${9 + i * 20}" width="${w}" height="16" rx="2" fill="${cv(m, ZEL[[4, 3, 2, 1][i % 4]])}" ${o(0.7)}/>`).join('') + `<path d="${put(skruglit(zvezdaT(168, 112, 21, 5, 0.5), 2.4))}" fill="${cv(m, ZHEL)}" ${o(0.7)}/><rect x="156" y="146" width="24" height="38" fill="${cv(m, KOR)}" ${o(0.7)}/>` + Array.from({ length: 14 }, (_, i) => `<circle cx="${20 + (i % 7) * 18}" cy="${210 + Math.floor(i / 7) * 19}" r="7.5" fill="${cv(m, YARKIE[i % 6])}" ${o(0.7)}/>`).join('') + obrazec(`<rect x="-12" y="180" width="24" height="30" fill="${KOR}" ${o(1.4)}/>${DLINA.map((w, i) => `<rect x="${-w / 2}" y="${164 - i * 18}" width="${w}" height="16" rx="2" fill="${ZEL[[4, 3, 2, 1][i % 4]]}" ${o(1.4)}/>`).join('')}${zvyozdochka(0, 6, 20, ZHEL, 'cvet', 1.4)}${[[-60, 172], [0, 154], [56, 172], [-34, 118], [30, 136], [-8, 82], [14, 100]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${YARKIE[i % 6]}" ${o(1.4)}/>`).join('')}`, 172, 206, 0.29) + text('так получится', 172, 273, 3.4, 's') + ['Клейте полоски снизу вверх:', 'сначала длинную, потом короче.'].map((t, i) => text(t, 14, 262 + i * 7, 4.4, 'l')).join(''));
const appKrugi = (m) => { const kr = [[60, 60, 50, ZEL[4]], [156, 53, 43, ZEL[2]], [47, 152, 36, ZEL[1]], [124, 139, 29, ZEL[0]]]; const chetvert = (y, r, c) => { const h = r * Math.SQRT1_2; return `<path d="M0 ${y}L${f(h)} ${f(y + h)}A${r} ${r} 0 0 1 ${f(-h)} ${f(y + h)}Z" fill="${c}" ${o(1.2)}/>`; }; return sheet(P, kr.map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cv(m, c)}" ${o(0.7)}/><path d="M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}" stroke="${m === 'cvet' ? '#fff' : '#2f6db5'}" stroke-width=".45" stroke-dasharray="3 2.2"/>`).join('') + `<path d="${put(skruglit(zvezdaT(182, 128, 19, 5, 0.5), 2.2))}" fill="${cv(m, ZHEL)}" ${o(0.7)}/><rect x="172" y="158" width="20" height="32" fill="${cv(m, KOR)}" ${o(0.7)}/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${19 + (i % 6) * 17}" cy="${208 + Math.floor(i / 6) * 18}" r="7" fill="${cv(m, YARKIE[i % 6])}" ${o(0.7)}/>`).join('') + obrazec(`<rect x="-10" y="112" width="20" height="26" fill="${KOR}" ${o(1.2)}/>${chetvert(66, 50, ZEL[4])}${chetvert(42, 43, ZEL[2])}${chetvert(21, 36, ZEL[1])}${chetvert(4, 29, ZEL[0])}${zvyozdochka(0, 0, 13, ZHEL, 'cvet', 1.2)}${[[-9, 26], [8, 48], [-16, 70], [20, 74], [-24, 101], [2, 104], [25, 100]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="${YARKIE[i % 6]}" ${o(1.2)}/>`).join('')}`, 165, 205, 0.46) + text('так получится', 165, 275, 3.4, 's') + ['Сложите круги пополам и ещё раз пополам.', 'Клейте уголком вверх, начиная с большого.'].map((t, i) => text(t, 13, 254 + i * 7, 4.3, 'l')).join('')); };
const igrushki = (m) => { const ig = [[shar, KRAS], [zvyozdochka, ZHEL], [bant, KRAS], [trostochka, KRAS], [shar, SIN], [kolokolchik, ZHEL], [serdce, ROZ], [pryanichek, KOR], [shar, ORAN], [zvyozdochka, ORAN], [bant, SIN], [trostochka, '#2fa36b'], [shar, FIOL], [kolokolchik, ORAN], [serdce, KRAS], [pryanichek, KOR], [shar, ZHEL], [zvyozdochka, ROZ], [bant, FIOL], [shar, ROZ]]; return sheet(P, ig.map(([fn, c], i) => fn(33 + (i % 4) * 48, 36 + Math.floor(i / 4) * 54, fn === zvyozdochka ? 21 : fn === bant ? 15 : fn === trostochka ? 21 : 18, c, m, 0.7)).join('')); };
const golaya = yolka({ ...F.myagkaya, zvezda: 15 });

/** Ёлка желаний: пустые шары, на втором листе — шары, чтобы вырезать и подписать. */
const zhelaniy = (() => { const M = [[0, 27, 8], [-17, 61, 8.2], [15, 63, 8.2], [-33, 96, 8.4], [-11, 101, 8.4], [11, 99, 8.4], [33, 96, 8.4]]; return yolka({ ...F.myagkaya, zvezda: 15, detali: (ya, m, lw) => M.map(([x, y, r], i) => shar(x, y, r, YARKIE[i % 6], m, lw) + `<circle cx="${x}" cy="${y}" r="${f(r * 0.84)}" fill="#fff" ${m === 'cvet' ? '' : o(lw * 0.6)}/>`).join('') }); })();
const sharyDlyaNadpisey = (m) => sheet(P, Array.from({ length: 12 }, (_, i) => { const [x, y, r] = [41 + (i % 3) * 64, 42 + Math.floor(i / 3) * 69, 28]; return `<path d="M${x - 5} ${y - r + 1}v-6a5 5 0 0 1 10 0v6Z" fill="${cv(m, '#f2c14e')}" ${o(0.6)}/><circle cx="${x}" cy="${y - r - 4.6}" r="1.6" fill="#fff" ${o(0.4)}/><circle cx="${x}" cy="${y}" r="${r}" fill="${cv(m, YARKIE[i % 6])}" ${o(0.7)}/><circle cx="${x}" cy="${y}" r="${r - 4}" fill="#fff" ${o(0.4)}/>`; }).join(''));

/* ---------- Ветка ели ---------- */
const vetka = (L, h, n, iz = 0) => { const os = (t) => [L * t, iz * Math.sin(t * Math.PI)]; const storona = (s) => Array.from({ length: n }, (_, i) => { const t = (i + 0.4) / (n + 0.6); const [x, y] = os(t); const kr = h * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.92)) ** 0.7; return [[x, y + s * 1.6], [x + h * 0.78, y + s * kr], [x + L / (n + 0.6) * 0.62, y + s * 1.6]]; }).flat(); const [e, k] = [os(1), os(0)]; return [[k[0] - 10, k[1] - 1.8], ...storona(-1), [e[0] + 6, e[1]], ...storona(1).reverse(), [k[0] - 10, k[1] + 1.8]]; };
const VETKA = (L, h, n, iz, i = 0) => figura({ tela: [{ d: put(vetka(L, h, n, iz)), c: ZEL[2 + (i % 3)], sverhu: (m, lw) => `<path d="M-10 0Q${L / 2} ${iz * 1.3} ${L} 0" fill="none" stroke="${m === 'cvet' ? '#7a5230' : '#222'}" stroke-width="${m === 'cvet' ? 1.8 : f(lw)}" stroke-linecap="round"/>` }] });
const vetki = (m) => sheet(P, [[VETKA(150, 25, 9, -5), 9, 8, 192, 66], [VETKA(150, 25, 9, 5, 1), 9, 80, 192, 66], [VETKA(100, 21, 7, -3, 2), 9, 152, 110, 48], [VETKA(76, 19, 6, 3), 123, 152, 78, 48], [VETKA(76, 19, 6, -3, 1), 9, 206, 92, 38], [VETKA(76, 19, 6, 3, 2), 109, 206, 92, 38], [VETKA(52, 16, 5, 2), 9, 248, 60, 34], [VETKA(52, 16, 5, -2, 1), 75, 248, 60, 34], [VETKA(52, 16, 5, 2, 2), 141, 248, 60, 34]].map(([g, x, y, w, h]) => vpisat(g, x, y, w, h, m, 0.6)).join(''));

/* ---------- Объёмные картинки ---------- */
const SHARY3D = (fig) => fig.ya.flatMap((t, i) => [[t.polu(t.verh + t.h * 0.7) * 0.72, t.verh + t.h * 0.7, 3.4, YARKIE[i % 6]], ...(i ? [[t.polu(t.verh + t.h * 0.7) * 0.32, t.verh + t.h * 0.62, 3.4, YARKIE[(i + 2) % 6]]] : [])]);
const konus2d = (x, y, w, h, m = 'cvet', rr = 5) => { const id = `konus${x}x${y}`; const d = `M${x} ${y}L${x + w / 2} ${y + h}Q${x} ${y + h * 1.17} ${x - w / 2} ${y + h}Z`; const ry = Array.from({ length: rr }, (_, j) => { const t = (j + 1.1) / (rr + 0.7); const [hw, yy] = [(w / 2) * t, y + h * t]; const n = j + 2; const kr = [[-hw, yy], [0, yy + h * 0.17 * t], [hw, yy]]; return nitka(kr, ZHEL, w * 0.017) + vdol(n, kr, ([a, b], i) => shar(a, b + w * 0.05, w * 0.036, YARKIE[(i + j * 2) % 6], m, 0.4)); }).join(''); return `<defs><linearGradient id="${id}"><stop stop-color="#5cc583"/><stop offset=".55" stop-color="#35a05c"/><stop offset="1" stop-color="#1f7441"/></linearGradient></defs>${tenPod(x, y + h * 1.07, w * 0.56, w * 0.1)}<path d="${d}" fill="url(#${id})" stroke="#1b5e36" stroke-width=".7" stroke-linejoin="round"/><g transform="translate(${x} 0)">${ry}</g>${zvyozdochka(x, y - w * 0.04, w * 0.13, ZHEL, m, 0.7)}`; };
const spiral3d = (x, y, R, H, oborotov = 5) => { const N = 300; const vid = { yaw: 0, pitch: -20 }; const quads = Array.from({ length: N }, (_, i) => { const t = (q) => { const s = q / N; const a = s * oborotov * 2 * Math.PI + 0.6; const r2 = 3 + (R - 3) * s; const r1 = Math.max(0.5, r2 - (R - 3) / oborotov); return { a, r1, r2, h: H * s ** 0.9 }; }; const [p, q] = [t(i), t(i + 1)]; const pt = (u, r) => povorot3([r * Math.cos(u.a), u.h, r * Math.sin(u.a)], vid); const four = [pt(p, p.r1), pt(p, p.r2), pt(q, q.r2), pt(q, q.r1)]; return { z: Math.sin((p.a + q.a) / 2) * p.r2 - i * 0.0001, i, four, s: Math.sin((p.a + q.a) / 2) }; }); const sort = [...quads].sort((a, b) => (a.s < 0 ? 0 : 1) - (b.s < 0 ? 0 : 1) || b.i - a.i); return `<g transform="translate(${x} ${y})">${sort.map((q) => { const c = smesh('#45b06a', 0.78 + 0.3 * (q.s + 1) / 2); return `<path d="${put(q.four.map((t) => t.slice(0, 2)))}" fill="${c}" stroke="${c}" stroke-width=".35"/>`; }).join('')}${quads.filter((q) => q.i % 11 === 5 && q.s > -0.2 && q.i > 30).map((q, j) => { const m = [0, 1].map((k) => (q.four[0][k] + q.four[1][k] + q.four[2][k] + q.four[3][k]) / 4); return `<ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="${f(R * 0.055)}" ry="${f(R * 0.035)}" fill="${YARKIE[j % 6]}"/>`; }).join('')}</g>`; };
const garmoshka2d = (x, y, w, h, n = 6) => { const hh = h / n; return `<path d="M${x} ${y - 2}V${y + h + hh * 0.9}" stroke="${KOR}" stroke-width="${f(w * 0.035)}" stroke-linecap="round"/>` + Array.from({ length: n }, (_, j) => { const i = n - 1 - j; const ww = (w * (i + 1.4)) / (n + 0.4); const k = 4 + i * 2; const [y0, dy] = [y + i * hh, hh * 0.86]; return Array.from({ length: k }, (_, q) => { const [a, b] = [x - ww / 2 + (ww * q) / k, x - ww / 2 + (ww * (q + 1)) / k]; const s = (v) => ((v - x) / (ww / 2)) ** 2 * hh * 0.34; const zg = (v) => (v % 2 ? hh * 0.1 : -hh * 0.06); return `<path d="${put([[a, y0 + s(a) + zg(q)], [b, y0 + s(b) + zg(q + 1)], [b, y0 + dy + s(b) + zg(q + 1)], [a, y0 + dy + s(a) + zg(q)]])}" fill="${smesh(ZEL[Math.min(5, i)], q % 2 ? 0.86 : 1.08)}" stroke="#1b5e36" stroke-width=".35" stroke-linejoin="round"/>`; }).join(''); }).join('') + zvyozdochka(x, y - h * 0.05, w * 0.12, ZHEL, 'cvet', 0.6); };
const bahroma2d = (x, y, w, h, n = 6) => tenPod(x, y + h * 1.06, w * 0.55, w * 0.1) + Array.from({ length: n }, (_, j) => { const i = n - 1 - j; const t1 = (i + 1.25) / (n + 0.25); const t0 = Math.max(0.02, (i - 0.1) / (n + 0.25)); const k = 7 + i * 3; return Array.from({ length: k }, (_, q) => { const u = (v) => -1 + (2 * v) / k; const d = (v, t) => [x + (w / 2) * u(v) * t, y + h * t + (1 - u(v) ** 2) * h * 0.09 * t]; const zig = (q * 7919) % 5; const [a, b, c, e] = [d(q, t0), d(q + 1, t0), d(q + 0.96, t1), d(q + 0.04, t1)]; c[1] += zig * 0.5; e[1] += zig * 0.5; return `<path d="${put([a, b, c, e])}" fill="${smesh(ZEL[Math.min(4, i)], 0.84 + ((q * 31 + i * 17) % 7) * 0.045)}" stroke="#1b5e36" stroke-width=".3" stroke-linejoin="round"/>`; }).join(''); }).join('') + zvyozdochka(x, y - w * 0.03, w * 0.13, ZHEL, 'cvet', 0.7);

/* ---------- Шаги: складная ёлка ---------- */
const SHAGI = () => {
  const g = golayaBez;
  const fon = `<rect width="100" height="100" fill="#eaf3fb"/>`;
  const v = { yaw: 24, pitch: -14 };
  const os = `<path d="M0 0V130" stroke="#fff" stroke-width="1.4" stroke-dasharray="6 4"/>`;
  const pol = (ugly, k = 0.62, x = 50, y = 8) => stenki(g, ugly, v, k, x, y);
  const knizhkoy = (x, y, k, yaw) => stenki(g, [50, 130], { yaw, pitch: -12 }, k, x, y);
  return [
    fon + [[4, 4], [38, 4], [4, 51], [38, 51]].map(([x, y]) => vpisat(g, x, y, 32, 44, 'cvet', 0.6)).join('') + nozhnicy(82, 50, 188, 0.62),
    fon + `<g transform="translate(30 16) scale(.52)">${g.risunok('cvet', 0.9)}${os}</g>` + `<path d="M50 26Q60 18 68 26M61 24L68.500 27L69 19" fill="none" stroke="#e8415a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>` + knizhkoy(78, 22, 0.47, 0),
    fon + knizhkoy(30, 14, 0.56, -34) + knizhkoy(70, 14, 0.56, 34) + `<circle cx="50" cy="46" r="8.5" fill="#fff" stroke="#e8415a" stroke-width="1.5"/><path d="M50 41.5v9M45.5 46h9" stroke="#e8415a" stroke-width="1.9" stroke-linecap="round"/>`,
    fon + tenPod(50, 88, 28, 6) + stenki(g, [0, 45, 90, 135, 180, 225, 270, 315], v, 0.62, 50, 9) + zvyozdochka(50, 9, 7.5, ZHEL, 'cvet', 0.6),
  ];
};
const golayaBez = yolka(F.myagkaya);
const s3d = (id) => yolka({ ...F[id], detali: (ya, m, lw) => SHARY3D({ ya }).flatMap(([x, y, r, c]) => [shar(x, y, r * 1.15, c, m, lw), shar(-x, y, r * 1.15, c, m, lw)]).join('') });
const VID = { yaw: 26, pitch: -13 };
const fonK = (inner, fon = '#eaf3fb') => `<rect width="100" height="100" fill="${fon}"/>${inner}`;
const kDvuh = (id) => fonK(tenPod(50, 90, 30, 6) + stenki(kontur(id), [0, 90, 180, 270], VID, 82 / kontur(id).h, 50, 7 - kontur(id).y, { shary: SHARY3D(kontur(id)) }));

/* ---------- Список: [раздел, имя файла, листы, картинка, подпись, описание] ---------- */
const [K, C, B] = ['kontur', 'cvet', 'chb'];
const SMES = ['s-sharami', 'v-snegu', 'ulybchivaya', 'pryanichnaya', 's-konfetami', 'loskutnaya', 's-girlyandoy', 'golubaya', 's-podarkami', 'raduzhnaya', 'v-gorshke-s-bantom', 'zvyozdnaya'];
const smes = (a, b) => SMES.slice(a, b).map(nar);
const para = (razdel, id, sdelat, name, alt, kart) => [C, B].map((m) => [m === C ? razdel : 'raskraska', `yolka-${id}${m === C ? '' : '-raskraska'}`, () => [sdelat(m)].flat(), () => (kart ? kart(m) : listikom([sdelat(m)].flat()[0])), `${name}${m === C ? '' : ', раскраска'}`, typeof alt === 'function' ? alt(m) : `${alt}${m === C ? '' : ', раскраска'}`]);
const SPISOK = [
  ...KONTURY.map(({ id, name, fig }) => ['kontury', `yolka-${id}`, () => [krupno(fig, K)], () => kartinka(fig, K), name, `Шаблон ёлки «${name.toLowerCase()}» для вырезания`]),
  ['razmery', 'yolka-prostaya-razmery', () => [razmery(kontur('prostaya'), [[150, 88], [98, 70, 50]], K)], () => listikom(razmery(kontur('prostaya'), [[150, 88], [98, 70, 50]], K)), 'Простая, пять размеров', 'Шаблон простой ёлки в пяти размерах: от 5 до 15 см'],
  ['razmery', 'yolka-pushistaya-razmery', () => [razmery(kontur('pushistaya'), [[150, 90], [100, 72, 50]], K)], () => listikom(razmery(kontur('pushistaya'), [[150, 90], [100, 72, 50]], K)), 'Пушистая, пять размеров', 'Шаблон пушистой ёлки в пяти размерах: от 5 до 15 см'],
  ['razmery', 'yolka-kruglye-vetki-razmery', () => [razmery(kontur('myagkaya'), [[150, 80], [92, 70, 50]], K)], () => listikom(razmery(kontur('myagkaya'), [[150, 80], [92, 70, 50]], K)), 'С круглыми ветками, пять размеров', 'Шаблон ёлки с круглыми ветками в пяти размерах'],
  ['razmery', 'yolka-4-na-liste', () => [setka([kontur('prostaya')], 2, 2, K)], () => listikom(setka([kontur('prostaya')], 2, 2, K)), 'Четыре на листе', 'Четыре одинаковые ёлки на листе: шаблон'],
  ['razmery', 'yolka-9-na-liste', () => [setka([kontur('prostaya')], 3, 3, K)], () => listikom(setka([kontur('prostaya')], 3, 3, K)), 'Девять на листе', 'Девять одинаковых ёлок на листе: шаблон'],
  ['razmery', 'yolka-9-raznyh', () => [setka(['prostaya', 'myagkaya', 'zubchataya', 'pushistaya', 'treugolnaya', 'so-zvezdoy', 'uzkaya', 'v-gorshke', 'myagkaya'].map(kontur), 3, 3, K)], () => listikom(setka(['prostaya', 'myagkaya', 'zubchataya', 'pushistaya', 'treugolnaya', 'so-zvezdoy', 'uzkaya', 'v-gorshke', 'myagkaya'].map(kontur), 3, 3, K)), 'Девять разных', 'Девять разных ёлок на листе: шаблон'],
  ['razmery', 'yolka-20-malenkih', () => [setka([kontur('prostaya'), kontur('treugolnaya')], 4, 5, K, 0.5)], () => listikom(setka([kontur('prostaya'), kontur('treugolnaya')], 4, 5, K, 0.5)), 'Двадцать маленьких', 'Двадцать маленьких ёлок на листе: шаблон'],
  ...NARYADNYE.flatMap(({ id, name, fig }) => para('cvetnye', id, (m) => krupno(fig, m), name, (m) => (m === C ? `Цветная ёлка «${name.toLowerCase()}»: вырезать` : `Ёлка «${name.toLowerCase()}»: раскрасить и вырезать`), (m) => kartinka(fig, m, '#fff', 5, 0.8))),
  ...para('cvetnye', 'malenkie-6', (m) => setka(smes(0, 6), 2, 3, m), 'Шесть на листе', 'Шесть нарядных ёлочек на листе'),
  ...para('cvetnye', 'malenkie-12', (m) => setka(SMES.map(nar), 3, 4, m), 'Двенадцать на листе', 'Двенадцать нарядных ёлочек на листе'),
  ['obyomnye', 'yolka-obyomnaya-iz-dvuh', () => izDvuh(s3d('myagkaya'), C), () => kDvuh('myagkaya'), 'Из двух половинок', 'Объёмная ёлка из двух половинок с прорезями: шаблон'],
  ['obyomnye', 'yolka-obyomnaya-iz-dvuh-kontur', () => izDvuh(kontur('myagkaya'), K), () => listikom(izDvuh(kontur('myagkaya'), K)[0]), 'Из двух половинок, контур', 'Объёмная ёлка из двух половинок: контур для цветной бумаги'],
  ['obyomnye', 'yolka-obyomnaya-iz-dvuh-bolshaya', () => izDvuh(s3d('pushistaya'), C, true), () => kDvuh('pushistaya'), 'Из двух, большая, два листа', 'Большая объёмная ёлка из двух половинок, высота 25 см'],
  ['obyomnye', 'yolka-obyomnaya-skladnaya', () => [skladnaya(golayaBez, C)], () => fonK(tenPod(50, 90, 30, 6) + stenki(golayaBez, [0, 45, 90, 135, 180, 225, 270, 315], VID, 0.62, 50, 8)), 'Из складных половинок', 'Объёмная ёлка из складных половинок: шаблон'],
  ['obyomnye', 'yolka-obyomnaya-skladnaya-kontur', () => [skladnaya(golayaBez, K)], () => listikom(skladnaya(golayaBez, K)), 'Из складных половинок, контур', 'Объёмная ёлка из складных половинок: контур для цветной бумаги'],
  ...para('obyomnye', 'konus', konus, 'Конус', 'Ёлка-конус из бумаги: шаблон', (m) => (m === C ? fonK(konus2d(50, 13, 58, 70)) : listikom(konus(m)))),
  ['obyomnye', 'yolka-konus-s-bahromoy', () => bahroma(C), () => fonK(bahroma2d(50, 12, 62, 72)), 'Конус с бахромой, два листа', 'Ёлка-конус с бахромой: шаблон'],
  ['obyomnye', 'yolka-konus-s-bahromoy-kontur', () => bahroma(K), () => listikom(bahroma(K)[1]), 'Конус с бахромой, контур', 'Ёлка-конус с бахромой: контур для цветной бумаги'],
  ...para('obyomnye', 'spiral', spiral, 'Спираль', 'Ёлка-спираль из бумаги: шаблон', (m) => (m === C ? fonK(`<path d="M50 2V14" stroke="#777" stroke-width=".5"/>${spiral3d(50, 14, 34, 66)}${zvyozdochka(50, 10, 6.5, ZHEL, C, 0.6)}`) : listikom(spiral(m)))),
  ['obyomnye', 'yolka-garmoshkoy', () => [garmoshka(C)], () => fonK(garmoshka2d(50, 14, 66, 66)), 'Гармошка', 'Ёлка гармошкой из полосок: шаблон'],
  ['obyomnye', 'yolka-garmoshkoy-kontur', () => [garmoshka(K)], () => listikom(garmoshka(K)), 'Гармошка, контур', 'Ёлка гармошкой: контур для цветной бумаги'],
  ...[['treugolniki', 'Из треугольников', appTreugolniki], ['poloski', 'Из полосок', appPoloski], ['krugi', 'Из кругов', appKrugi]].flatMap(([id, name, fn]) => [C, K].map((m) => ['applikatsiya', `yolka-applikatsiya-${id}${m === C ? '' : '-kontur'}`, () => [fn(m)], () => listikom(fn(m)), `${name}${m === C ? '' : ', контур'}`, `Аппликация ёлочка ${name.toLowerCase()}${m === C ? '' : ', контур для цветной бумаги'}`])),
  ...[C, B].map((m) => ['applikatsiya', `yolka-naryadi${m === C ? '' : '-raskraska'}`, () => [krupno(golaya, m), igrushki(m)], () => `<rect width="100" height="100" fill="#fff"/>${vpisat(golaya, 2, 8, 50, 84, m, 0.8)}${[[shar, KRAS, 66, 24], [zvyozdochka, ZHEL, 87, 24], [bant, SIN, 66, 48], [trostochka, KRAS, 87, 50], [kolokolchik, ZHEL, 66, 76], [serdce, ROZ, 87, 78]].map(([fn, c, x, y]) => fn(x, y, 8, c, m, 0.7)).join('')}`, `Наряди ёлку${m === C ? '' : ', раскраска'}, два листа`, `Наряди ёлку: ёлочка и игрушки, вырезать и наклеить${m === C ? '' : ', раскраска'}`]),
  ...[C, B].map((m) => ['zhelaniya', `yolka-zhelaniy${m === C ? '' : '-raskraska'}`, () => [krupno(zhelaniy, m), sharyDlyaNadpisey(m)], () => kartinka(zhelaniy, m, '#fff', 5, 0.8), `Ёлка желаний${m === C ? '' : ', раскраска'}, два листа`, `Ёлка желаний с пустыми шарами${m === C ? '' : ', раскраска'}`]),
  ['bolshie', 'yolka-bolshaya-kontur', () => izChetyryoh(kontur('myagkaya'), K), () => na4(kontur('myagkaya'), K), 'Контур, четыре листа', 'Большая ёлка из четырёх листов А4: контур'],
  ['bolshie', 'yolka-bolshaya-cvetnaya', () => izChetyryoh(nar('s-sharami'), C), () => na4(nar('s-sharami'), C), 'Цветная, четыре листа', 'Большая цветная ёлка из четырёх листов А4'],
  ['bolshie', 'yolka-bolshaya-raskraska', () => izChetyryoh(nar('s-sharami'), B), () => na4(nar('s-sharami'), B), 'Раскраска, четыре листа', 'Большая ёлка-раскраска из четырёх листов А4'],
  ['trafarety', 'yolka-trafaret-bolshoy', () => [trafaret([kontur('prostaya')], [[25, 14, 160, 254]])], () => listikom(trafaret([kontur('prostaya')], [[25, 14, 160, 254]])), 'Большая ёлка', 'Трафарет ёлки на окно: большая'],
  ['trafarety', 'yolka-trafaret-chetyre', () => [trafaret(['prostaya', 'myagkaya', 'zubchataya', 'pushistaya'].map(kontur), [[18, 14, 80, 122], [112, 14, 80, 122], [18, 148, 80, 122], [112, 148, 80, 122]])], () => listikom(trafaret(['prostaya', 'myagkaya', 'zubchataya', 'pushistaya'].map(kontur), [[18, 14, 80, 122], [112, 14, 80, 122], [18, 148, 80, 122], [112, 148, 80, 122]])), 'Четыре ёлки', 'Трафарет: четыре разные ёлки'],
  ['trafarety', 'yolka-trafaret-les', () => [trafaret(LES, LES_MESTA)], () => listikom(trafaret(LES, LES_MESTA)), 'Лес', 'Трафарет на окно: еловый лес'],
  ...para('girlyanda', 'girlyanda-1', (m) => girlyanda(smes(0, 6), m), 'Гирлянда, 1', 'Гирлянда из ёлочек, первый лист'),
  ...para('girlyanda', 'girlyanda-2', (m) => girlyanda(smes(6, 12), m, '#bfe3fa'), 'Гирлянда, 2', 'Гирлянда из ёлочек, второй лист'),
  ['vetka', 'vetka-eli', () => [vetki(C)], () => listikom(vetki(C)), 'Ветки ели', 'Ветка ели: шаблон, девять веточек'],
  ['vetka', 'vetka-eli-kontur', () => [vetki(K)], () => listikom(vetki(K)), 'Ветки ели, контур', 'Ветка ели: контур для цветной бумаги'],
];
var LES = ['prostaya', 'uzkaya', 'myagkaya', 'uzkaya', 'prostaya', 'zubchataya'].map(kontur);
var LES_MESTA = [[14, 24, 88, 120], [104, 14, 40, 130], [146, 50, 52, 94], [14, 158, 44, 114], [60, 168, 76, 104], [138, 152, 60, 120]];

const SCENA = () => {
  const sneg = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 137) % 540}" cy="${(i * 83) % 250}" r="${1.2 + (i % 4) * 0.7}" fill="#fff" opacity=".75"/>`).join('');
  const visit = (id, x, y, h) => { const g = nar(id); return `<path d="M${x} 22V${y}" stroke="#fff" stroke-width=".8" opacity=".85"/>${vpisat(g, x - h / 2, y, h, h, C, 0.8)}`; };
  const vid = { yaw: 24, pitch: -13 };
  const g = kontur('myagkaya');
  const g2 = kontur('pushistaya');
  return `<defs><linearGradient id="nebo" x2="0" y2="1"><stop stop-color="#2f69ad"/><stop offset="1" stop-color="#9cc9ee"/></linearGradient></defs><rect width="540" height="360" fill="url(#nebo)"/>${sneg}<path d="M0 14Q135 40 270 20T540 16" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/>${visit('ulybchivaya', 62, 34, 88)}${visit('pryanichnaya', 166, 38, 84)}${visit('loskutnaya', 374, 34, 84)}${visit('golubaya', 478, 32, 90)}
  <path d="M270 0V30" stroke="#fff" stroke-width=".9"/>${spiral3d(270, 30, 46, 96)}${zvyozdochka(270, 26, 9, ZHEL, C, 0.8)}
  <path d="M0 292Q140 268 290 288T540 280V360H0Z" fill="#fff"/><path d="M0 330Q170 306 330 326T540 316V360H0Z" fill="#e4effa"/>
  ${tenPod(92, 318, 60, 11)}${stenki(g, [0, 90, 180, 270], vid, 1.36, 92, 140, { shary: SHARY3D(g) })}${zvyozdochka(92, 138, 14, ZHEL, C, 0.9)}
  ${konus2d(216, 168, 96, 134)}
  ${garmoshka2d(336, 176, 104, 118)}
  ${tenPod(456, 322, 58, 11)}${stenki(g2, [0, 45, 90, 135, 180, 225, 270, 315], vid, 1.3, 456, 142)}${zvyozdochka(456, 140, 14, ZHEL, C, 0.9)}`;
};

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const pg = await b.newPage({ viewport: { width: 1900, height: 700 } });
  const kv = (svg, s = 300) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="background:#fff">${svg}</svg>`;
  const out = (process.argv[4] ?? '').split(',').flatMap((k) => (k === 'shagi' ? SHAGI().map((s) => kv(s)) : k === 'scena' ? [`<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`] : k.startsWith('=') ? SPISOK.filter((x) => x[1].includes(k.slice(1)) || x[0] === k.slice(1)).map((x) => kv(x[3](), 230)) : SPISOK.filter((x) => x[1] === k).flatMap((x) => x[2]().map((s) => s.replace(/width="210mm" height="297mm"/, 'width="460" height="651"')))));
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
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}shablon-yolki.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
if (!only || only === 'shagi') SHAGI().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}shag-${i + 1}.webp`, s)));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length])));

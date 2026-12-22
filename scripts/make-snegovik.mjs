// Шаблоны снеговика: контуры, цветные и раскраски, размеры, аппликация, на дверь, объёмные, трафареты, гирлянда, большой из четырёх листов.
// node scripts/make-snegovik.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { P, sheet, text } from './lib/listy.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { f, figura, girlyanda, izChetyryoh, kartinka, krivaya, krugT, krupno, listikom, povernut, pryam, put, razmery, setka, skruglit, trafaret, vpisat, zvezdaT } from './lib/kontury.mjs';
import { obyom } from './lib/prostranstvo.mjs';
import { cv, FIOL, klip, KOR, KRAS, na4, nozhnicy, o, ORAN, podarok, prorez, ROZ, serdce, SIN, snezhok, tenPod, YARKIE, ZHEL } from './lib/ukrasheniya.mjs';

const DIR = 'site/shablony/shablon-snegovika/';
const [SNEG, TEN, ZEL, UGOL] = ['#f6faff', '#d3e3f3', '#2fa36b', '#333'];

/* ---------- Части снеговика ---------- */
const kub = (a, b, c, d, n = 12) => Array.from({ length: n }, (_, i) => { const t = (i + 1) / n; const u = 1 - t; return [0, 1].map((j) => u ** 3 * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t ** 3 * d[j]); });
const kom = (x, y, rx, ry = rx) => { const d = put(krugT(x, y, rx, ry, 72)); return { d, c: TEN, sverhu: (m) => (m === 'cvet' ? klip(d, `<ellipse cx="${f(x - rx * 0.11)}" cy="${f(y - ry * 0.11)}" rx="${f(rx)}" ry="${f(ry)}" fill="${SNEG}"/>`) : '') }; };
const palka = ([x1, y1], [x2, y2], w) => { const l = Math.hypot(x2 - x1, y2 - y1); const [nx, ny] = [(-(y2 - y1) / l) * (w / 2), ((x2 - x1) / l) * (w / 2)]; return [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]]; };
const puh = (x, y, r, n = 11, g = 0.12) => Array.from({ length: n * 6 }, (_, i) => { const a = (i * 2 * Math.PI) / (n * 6); const q = r * (1 - g + g * Math.abs(Math.sin((a * n) / 2)) * 1.6); return [x + q * Math.cos(a), y + q * Math.sin(a)]; });
const bantTela = (x, y, r, c) => [...[-1, 1].map((s) => ({ d: put([[x, y], ...kub([x, y], [x + s * r * 0.4, y - r * 1.1], [x + s * r * 1.35, y - r * 1.05], [x + s * r * 1.2, y]), ...kub([x + s * r * 1.2, y], [x + s * r * 1.35, y + r * 0.9], [x + s * r * 0.4, y + r * 0.85], [x, y])]), c })), { d: put(krugT(x, y, r * 0.3)), c }];

/** Головные уборы — в мерках головы радиусом 27 с центром в нуле. */
const SHAPKI = {
  vyazanaya: ([c1, c2] = [KRAS, '#fff']) => {
    const kupol = [[-24, -14], ...kub([-24, -14], [-26, -46], [-12, -47], [0, -47]), ...kub([0, -47], [12, -47], [26, -46], [24, -14])];
    const otvorot = skruglit([[-26, -17], ...krivaya([-26, -17], [0, -26], [26, -17]), [28, -5], ...krivaya([28, -5], [0, -14], [-28, -5])], 3);
    return [{ d: put(puh(0, -49, 8.4)), c: c2 }, { d: put(kupol), c: c1, sverhu: (m, lw) => [-12, 0, 12].map((x) => `<path d="M${x * 0.5} -46Q${x * 1.25} -34 ${x * 1.2} -18" fill="none" ${m === 'cvet' ? 'stroke="#0002" stroke-width="1.6"' : o(lw * 0.8)}/>`).join('') }, { d: put(otvorot), c: c2, sverhu: (m, lw) => [-20, -13, -6.5, 0, 6.5, 13, 20].map((x) => `<path d="M${x} ${f(-20.5 + (x * x) / 140)}L${f(x * 1.06)} ${f(-10.5 + (x * x) / 140)}" ${m === 'cvet' ? 'stroke="#9db4ca" stroke-width="1.1"' : o(lw * 0.8)}/>`).join('') }];
  },
  cilindr: ([c1, c2] = ['#3b3f4d', KRAS]) => [
    { d: put(skruglit([[-19, -52], [19, -52], [17, -14], [-17, -14]], 2.4)), c: c1, sverhu: (m, lw) => klip(put([[-19, -52], [19, -52], [17, -14], [-17, -14]]), `<path d="M-24 -26Q0 -21 24 -26V-14H-24Z" fill="${cv(m, c2)}" ${o(lw)}/>${m === 'cvet' ? '<path d="M-13 -48V-29" stroke="#fff" stroke-width="2.4" opacity=".35" stroke-linecap="round"/>' : ''}`) },
    { d: put(skruglit([[-32, -19], ...krivaya([-32, -19], [0, -12], [32, -19]), [32, -13], ...krivaya([32, -13], [0, -6], [-32, -13])], 2.6)), c: c1 },
  ],
  vedro: ([c1, c2] = ['#8fb3d6', '#6d94bb']) => {
    const p = (q) => put(povernut(q, -7, [0, -14]));
    return [
      { d: p(skruglit([[-15.5, -46], [15.5, -46], [21, -13], [-21, -13]], 2)), c: c1, sverhu: (m, lw) => `<g transform="rotate(-7 0 -14)"><path d="M-17 -38H17M-19.4 -23H19.4" fill="none" ${o(lw * 0.8)}/>${m === 'cvet' ? '<path d="M-11 -42L-14 -18" stroke="#fff" stroke-width="2.6" opacity=".45" stroke-linecap="round"/>' : ''}<path d="M-17.500 -30C-10 -12 10 -12 17.500 -30" fill="none" ${o(lw)}/><circle cx="-17.500" cy="-30" r="1.5" fill="#222"/><circle cx="17.500" cy="-30" r="1.5" fill="#222"/></g>` },
      { d: p(skruglit(pryam(-23.5, -16, 47, 6), 2.6)), c: c2 },
    ];
  },
  kolpak: ([c1, c2] = [KRAS, '#fff']) => [
    { d: put([[-25, -12], ...kub([-25, -12], [-22, -52], [4, -56], [20, -48]), ...kub([20, -48], [34, -42], [37, -30], [35, -20]), ...kub([35, -20], [30, -30], [24, -30], [25, -12])]), c: c1, sverhu: (m, lw) => `<path d="M8 -44Q21 -40 25 -26" fill="none" ${m === 'cvet' ? 'stroke="#0002" stroke-width="1.8"' : o(lw * 0.8)}/>` },
    { d: put(puh(35.5, -17, 7.4)), c: c2 },
    { d: put(((n) => { const v = krivaya([-26, -17], [0, -25], [26, -17], n); const a = krivaya([28, -6], [0, -14], [-28, -6], n); const vol = (l, s) => l.flatMap((p, i) => (i % 2 ? [[p[0], p[1] + s * 1.8]] : [p])); return skruglit([[-26, -17], ...vol(v, -1), [29.5, -11], [28, -6], ...vol(a, 1), [-29.5, -11]], 2.4, 20); })(12)), c: c2 },
  ],
  naushniki: ([c1, c2] = [SIN, '#fff']) => {
    const r = (R, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [R * Math.cos(a), R * Math.sin(a)]; });
    return [{ d: put([...r(31, 192, 348), ...r(26.6, 348, 192)]), c: c1 }, ...[-1, 1].map((s) => ({ d: put(puh(s * 27.5, -2, 9.4, 12, 0.1)), c: c1 })), ...[-1, 1].map((s) => ({ d: put(krugT(s * 28, -2, 4.6)), c: c2 }))];
  },
  furazhka: ([c1, c2] = ['#3f7fc4', '#2b5c93']) => [
    { d: put(skruglit([[-24, -19], [-30, -34], [-14, -44], [14, -44], [30, -34], [24, -19]], 6)), c: c1 },
    { d: put(skruglit([[-25, -22], ...krivaya([-25, -22], [0, -27], [25, -22]), [26, -12], ...krivaya([26, -12], [0, -17], [-26, -12])], 1.6)), c: c2 },
    { d: put([[-21, -13.5], ...krivaya([-21, -13.5], [0, -18.5], [21, -13.5]), ...krivaya([21, -13.5], [0, 2], [-21, -13.5])]), c: '#2a3240' },
    { d: put(skruglit(pryam(-6.5, -37, 13, 9), 1)), c: '#fff', sverhu: (m, lw) => `<path d="M-6.500 -36.500L0 -31.500L6.500 -36.500" fill="none" ${o(lw)}/>` },
  ],
  bant: ([c1] = [ROZ]) => bantTela(14, -26, 10, c1),
};
const SHARF = ([c1, c2] = [ZEL, '#fff'], hvost = 1) => {
  const lenta = skruglit([[-22, 12], ...krivaya([-22, 12], [0, 30], [22, 12]), [26, 21], ...krivaya([26, 21], [0, 43], [-26, 21])], 3);
  const s = hvost;
  const kon = [[s * 7, 27], [s * 18, 23], [s * 26, 53], [s * 14.5, 56]];
  const polosy = (d, list, m, lw) => klip(d, list.map((q) => `<path d="${put(q)}" fill="${cv(m, c2)}" ${m === 'cvet' ? '' : o(lw * 0.8)}/>`).join(''));
  const dk = put(kon);
  const dl = put(lenta);
  const bahroma = [0, 1, 2, 3].map((i) => { const [x, y] = [s * (15.6 + i * 3.1), 55.6 - i * 0.8]; return { d: put(palka([x, y - 1], [x + s * 1.4, y + 5.5], 2.2)), c: c1 }; });
  return { hvost: [...bahroma, { d: dk, c: c1, sverhu: (m, lw) => polosy(dk, [[[s * 8, 33], [s * 20, 30], [s * 21.4, 35.6], [s * 9.6, 38.6]], [[s * 11, 44], [s * 23, 41], [s * 24.6, 46.8], [s * 12.6, 49.8]]], m, lw) }], lenta: { d: dl, c: c1, sverhu: (m, lw) => polosy(dl, [-19, -7, 5, 17].map((x) => [[x, 8], [x + 5.6, 8], [x + 5.6 + x * 0.12, 46], [x + x * 0.12, 46]]), m, lw) } };
};
const LICO = (o3 = {}) => (m, lw) => {
  const glaz = [-1, 1].map((q) => (o3.mig && q > 0) || o3.schast ? `<path d="M${q * 9.6 - 3.6} -0.500Q${q * 9.6} -5 ${q * 9.6 + 3.6} -0.500" fill="none" ${o(lw * 1.4)}/>` : `<circle cx="${q * 9.6}" cy="-1.5" r="3.1" fill="#222"/><circle cx="${q * 9.6 - 1}" cy="-2.700" r="1" fill="#fff"/>${o3.resnitsy ? `<path d="M${q * 12} -3.200l${q * 3} -1.900M${q * 11.4} -4.500l${q * 2.200} -2.800" ${o(lw)}/>` : ''}`).join('');
  const shcheki = [-1, 1].map((q) => `<ellipse cx="${q * 16.500}" cy="7" rx="4" ry="2.700" fill="${cv(m, '#ffb1c4')}" ${m === 'cvet' ? '' : o(lw * 0.7)}/>`).join('');
  const nos = `<path d="${put(skruglit([[-3, 3], [17, 8.4], [-3, 11]], 2.6))}" fill="${cv(m, '#ff9238')}" ${o(lw)}/><path d="M2 4.600l.6 2.400M7 9.300l.4 -2.200" fill="none" ${o(lw * 0.8)}/>`;
  const rot = o3.ugolki ? [[-8.5, 13], [-4.6, 16], [0, 17.2], [4.6, 16], [8.5, 13]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.250" fill="#222"/>`).join('') : o3.rot === 'o' ? `<ellipse cx="0" cy="16" rx="3" ry="3.600" fill="${cv(m, '#8c3b46')}" ${o(lw)}/>` : o3.rot === 'smeh' ? `<path d="M-8.500 12.800Q0 16 8.500 12.800Q7 21 0 21T-8.500 12.800Z" fill="${cv(m, '#8c3b46')}" ${o(lw)}/><path d="M-3.800 19.700Q0 16.500 3.800 19.700Q2 21 0 21T-3.800 19.700Z" fill="${cv(m, '#ff8fa3')}"/>` : `<path d="M-8 13.500Q0 20.500 8 13.500" fill="none" ${o(lw * 1.2)}/>`;
  return shcheki + glaz + rot + nos;
};
const VETKA = (s, x, y, k = 1) => { const p = (a, b) => [x + s * a * k, y + b * k]; return [palka(p(0, 0), p(30, -25), 3.6 * k), palka(p(19, -16), p(33, -13), 2.6 * k), palka(p(14, -12), p(17, -26), 2.6 * k)].map((q) => ({ d: put(skruglit(q, 1.2)), c: KOR })); };
const VAREZHKA = (s, x, y, c, k = 1, ugol = 35) => { const p = [[-7, 8], [-8, -4], [-4, -12], [4, -12], [8, -5], [7.6, 8]]; const pal = [[-7, 2], [-13, -3], [-12, -8], [-7.5, -7], [-5, -1]]; const m = (q) => put(skruglit(povernut(q.map(([a, b]) => [a * k * s, b * k]), s * ugol).map(([a, b]) => [a + x, b + y]), 3 * k)); const man = put(skruglit(povernut([[-8, 6], [8.4, 6], [8.4, 11], [-8, 11]].map(([a, b]) => [a * k * s, b * k]), s * ugol).map(([a, b]) => [a + x, b + y]), 1.6 * k)); return [{ d: m(pal), c }, { d: m(p), c }, { d: man, c: '#fff' }]; };
const sdvig = (list, [x, y], k) => list.map((t) => { const g = `translate(${f(x)} ${f(y)}) scale(${k})`; return { d: t.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${f(a * k + x)} ${f(b * k + y)}`), c: t.c, sverhu: t.sverhu && ((m, lw) => `<g transform="${g}">${t.sverhu(m, lw / k)}</g>`) }; });

/** Снеговик: golova и telo — [x, y, rx, ry]; всё, что на голове, рисуется в мерках головы 27. */
const TELA = { 2: { golova: [0, 0, 27, 26], telo: [[0, 55, 39, 37]], ruki: [32, 42] }, 3: { golova: [0, 0, 21, 20.5], telo: [[0, 91, 37, 35], [0, 43, 28, 26]], ruki: [24, 36] }, malysh: { golova: [0, 0, 35, 32], telo: [[0, 45, 28, 24]], ruki: [23, 40] } };
const snegovik = ({ shary = 2, shapka, cveta, sharf, hvost = 1, ruki = 'vetki', varezhki, pugovitsy = UGOL, lico = {}, pozadi = [], pered = [], detali, bezLica = false }) => {
  const { golova, telo, ruki: [rx, ry] } = TELA[shary];
  const [hx, hy] = golova;
  const k = golova[2] / 27;
  const sh = sharf ? SHARF(sharf, hvost) : null;
  const arms = ruki === 'vetki' ? [-1, 1].flatMap((s) => (varezhki ? [...[palka([s * rx, ry], [s * (rx + 20), ry - 17], 3.6)].map((q) => ({ d: put(q), c: KOR })), ...VAREZHKA(s, s * (rx + 24), ry - 21, varezhki)] : VETKA(s, s * rx, ry))) : ruki === 'vverh' ? [-1, 1].map((s) => ({ d: put(povernut(krugT(0, 0, 8.5, 20), s * 42).map(([a, b]) => [a + s * (rx + 11), b + ry - 13])), c: SNEG })) : ruki === 'lapki' ? [-1, 1].map((s) => ({ d: put(krugT(0, 0, 9, 17).map(([a, b]) => povernut([[a, b]], s * -32)[0]).map(([a, b]) => [a + s * (rx + 5), b + ry + 12])), c: SNEG })) : [];
  const tela = [...pozadi, ...arms, ...telo.map((t) => kom(...t)), ...(sh ? sdvig(sh.hvost, [hx, hy], k) : []), kom(...golova), ...(sh ? sdvig([sh.lenta], [hx, hy], k) : []), ...(shapka ? sdvig(SHAPKI[shapka](cveta), [hx, hy], k) : []), ...pered];
  // шарф с хвостом лежит поверх тела, поэтому пуговицы рисуем только на открытых местах
  const pug = pugovitsy ? (shary === 3 ? [[0, 47], [0, 80], [0, 95], [0, 110]] : shary === 2 ? [[-1, 52], [-1, 65], [-1, 78]] : [[0, 50], [0, 60]]).map(([x, y], i) => (typeof pugovitsy === 'function' ? pugovitsy(x, y, i) : `<circle cx="${x}" cy="${y}" r="3.200" fill="${pugovitsy}" stroke="#222" stroke-width=".5"/>`)) : [];
  return figura({ tela, detali: (m, lw) => (bezLica ? '' : `<g transform="translate(${hx} ${hy}) scale(${f(k)})">${LICO(lico)(m, lw / k)}</g>`) + pug.map((p) => (typeof p === 'function' ? p(m, lw) : p)).join('') + (detali ? detali(m, lw) : '') });
};
const pug = (c) => (x, y) => (m, lw) => `<circle cx="${x}" cy="${y}" r="3.300" fill="${cv(m, c)}" ${o(lw)}/>`;
const pugSerdce = (x, y) => (m, lw) => serdce(x, y, 3.6, KRAS, m, lw);
const METLA = [{ d: put(palka([55, -12], [62, 92], 3.4)), c: KOR }, { d: put(skruglit([[50, -14], [59.5, -15], [68, -44], [36, -42]], 2)), c: '#e0b45c', sverhu: (m, lw) => `<path d="M52 -17L42 -41M54 -17L50 -42M56 -17L58 -43M57.500 -17L64 -42" fill="none" ${o(lw * 0.8)}/>` }, { d: put(skruglit(pryam(48.5, -18, 12.5, 5), 1)), c: KRAS }];
const YOLOCHKA = (x, y, k) => [[0, 30, 15], [12, 47, 21], [28, 66, 27]].reverse().map(([a, b, w]) => ({ d: put(skruglit([[x, y + a * k], [x + w * k, y + b * k], [x - w * k, y + b * k]], 2)), c: '#38a25f' }));
const SNEGIR = (x, y) => [{ d: put(skruglit([[x + 6, y + 1], [x + 19, y + 9], [x + 16, y + 13], [x + 3, y + 8]], 1.5)), c: '#2b2f38' }, { d: put(krugT(x, y, 10.5, 9.5)), c: '#93a1b1', sverhu: (m, lw) => klip(put(krugT(x, y, 10.5, 9.5)), `<ellipse cx="${x - 5}" cy="${y + 3}" rx="8.500" ry="8" fill="${cv(m, '#e8504f')}" ${o(lw)}/>`) }, { d: put(krugT(x - 6, y - 8, 6.2)), c: '#2b2f38', sverhu: (m, lw) => `<circle cx="${x - 8}" cy="${y - 9}" r="1.400" fill="${m === 'cvet' ? '#fff' : '#222'}"/>${m === 'cvet' ? '' : ''}` }, { d: put(skruglit([[x - 11, y - 9.5], [x - 16, y - 7], [x - 11, y - 5]], 0.6)), c: ZHEL }];
const PISMO = [{ d: put(povernut(skruglit(pryam(-78, 4, 27, 18), 1), -10, [-64, 13])), c: '#fff', sverhu: (m, lw) => `<g transform="rotate(-10 -64 13)"><path d="M-78 5L-64.500 15L-51 5" fill="none" ${o(lw)}/>${serdce(-64.5, 15.5, 2.6, KRAS, m, lw)}</g>` }];
const SUMKA = [{ d: put(skruglit([[18, 62], [46, 58], [49, 80], [21, 84]], 3)), c: '#b9743d' }, { d: put(skruglit([[17, 61], [47, 57], [46, 68], [32, 74], [20, 71]], 2.4)), c: '#cf8b50', sverhu: (m, lw) => `<circle cx="32.500" cy="69.500" r="1.700" fill="${cv(m, ZHEL)}" ${o(lw)}/>` }];

const KONTURY = [
  ['prostoy', 'Из трёх шаров', snegovik({ shary: 3, ruki: '', bezLica: true, pugovitsy: null })],
  ['iz-dvuh-sharov', 'Из двух шаров', snegovik({ shary: 2, ruki: '', bezLica: true, pugovitsy: null })],
  ['s-shapkoy', 'В шапке', snegovik({ shapka: 'vyazanaya', ruki: 'lapki', bezLica: true })],
  ['s-cilindrom', 'В цилиндре', snegovik({ shary: 3, shapka: 'cilindr', ruki: 'lapki', bezLica: true })],
  ['s-vedrom-kontur', 'С ведром', snegovik({ shary: 3, shapka: 'vedro', ruki: 'lapki', bezLica: true })],
  ['mashet', 'Машет руками', snegovik({ shapka: 'kolpak', ruki: 'vverh', bezLica: true })],
].map(([id, name, fig]) => ({ id, name, fig }));
const kontur = (id) => KONTURY.find((k) => k.id === id).fig;

const CVETNYE = [
  ['v-shapke', 'В шапке и шарфе', snegovik({ shapka: 'vyazanaya', sharf: [ZEL, '#fff'], varezhki: KRAS, pugovitsy: pug(KRAS) })],
  ['v-cilindre', 'В цилиндре', snegovik({ shary: 3, shapka: 'cilindr', sharf: [KRAS, '#fff'], lico: { ugolki: true } })],
  ['s-metloy', 'С ведром и метлой', snegovik({ shapka: 'vedro', sharf: [ORAN, '#ffe3b8'], hvost: -1, pozadi: METLA, lico: { ugolki: true } })],
  ['devochka', 'Девочка с бантом', snegovik({ shapka: 'bant', sharf: [ROZ, '#fff'], varezhki: ROZ, lico: { resnitsy: true }, pugovitsy: pugSerdce })],
  ['pochtovik', 'Почтовик с письмом', snegovik({ shapka: 'furazhka', sharf: [SIN, '#fff'], hvost: -1, pered: [...SUMKA, ...PISMO], pugovitsy: null, detali: (m, lw) => klip(put(krugT(0, 55, 39, 37)), '') })],
  ['s-podarkom', 'С подарком', snegovik({ shapka: 'kolpak', sharf: [ZEL, '#fff'], hvost: -1, ruki: '', pugovitsy: null, pered: [podarok(-18, 55, 36, 28, SIN, ZHEL), ...VAREZHKA(-1, -21, 71, KRAS, 0.95, 78), ...VAREZHKA(1, 21, 71, KRAS, 0.95, 78)] })],
  ['so-snegirem', 'Со снегирём', snegovik({ shapka: 'naushniki', sharf: [SIN, '#fff'], hvost: -1, pered: SNEGIR(62, 7), pugovitsy: pug(SIN) })],
  ['s-yolochkoy', 'С ёлочкой', snegovik({ shary: 3, shapka: 'kolpak', sharf: [KRAS, '#fff'], hvost: -1, pered: YOLOCHKA(48, 62, 0.95).concat({ d: put(skruglit(zvezdaT(48, 59, 7.5, 5, 0.5), 0.9)), c: ZHEL }), lico: { ugolki: true } })],
  ['malysh', 'Малыш', snegovik({ shary: 'malysh', shapka: 'vyazanaya', cveta: [SIN, '#fff'], sharf: [ORAN, '#fff'], varezhki: SIN, pugovitsy: pug(ORAN) })],
  ['v-snezhinkah', 'Зимний, в снежинках', snegovik({ shapka: 'vyazanaya', cveta: ['#7fbdf0', '#fff'], sharf: ['#7fbdf0', '#fff'], varezhki: '#7fbdf0', pugovitsy: null, detali: (m, lw) => [[-20, 48, 6], [2, 60, 8], [-14, 76, 6], [20, 74, 6], [25, 50, 4.6]].map(([x, y, r]) => snezhok(x, y, r, '#6fb1e4', m, lw)).join('') })],
].map(([id, name, fig]) => ({ id, name, fig }));
const cvetnoy = (id) => CVETNYE.find((k) => k.id === id).fig;

/* ---------- Аппликация ---------- */
const shapkaOtdelno = (vid, cveta, x, y, k, m) => figRis(sdvig(SHAPKI[vid](cveta), [x, y], k), m, 0.7);
const sharfOtdelno = (cveta, x, y, k, m) => { const s = SHARF(cveta); return figRis(sdvig([...s.hvost, s.lenta], [x, y], k), m, 0.7); };
const figRis = (tela, m, lw) => figura({ tela }).risunok(m, lw);
const nosOtdelno = (x, y, L, m) => `<path d="${put(skruglit([[x, y], [x + L, y + L * 0.2], [x, y + L * 0.36]], L * 0.09))}" fill="${cv(m, '#ff9238')}" ${o(0.7)}/>${m === 'kontur' ? '' : `<path d="M${x + L * 0.24} ${f(y + L * 0.07)}l${f(L * 0.02)} ${f(L * 0.1)}M${x + L * 0.46} ${f(y + L * 0.25)}l${f(L * 0.02)} ${f(-L * 0.09)}" fill="none" ${o(0.55)}/>`}`;
const krugi = (list, c, m, lw = 0.7) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cv(m, c)}" ${o(lw)}/>`).join('');
const obrazec = (x, y, w, h) => vpisat(cvetnoy('v-shapke'), x, y, w, h, 'cvet', 0.4) + text('так получится', x + w / 2, y + h + 4.6, 3.4, 's');
const applikatsiya = (m) => sheet(P, krugi([[58, 60, 48], [146, 45, 34]], SNEG, m) + krugi([[118, 98, 4.5], [130, 98, 4.5], [112, 112, 5.5], [126, 112, 5.5], [140, 112, 5.5]], m === 'kontur' ? '#fff' : UGOL, m === 'cvet' ? m : 'kontur') + nosOtdelno(156, 96, 40, m) + shapkaOtdelno('vyazanaya', [KRAS, '#fff'], 48, 188, 1.25, m) + sharfOtdelno([ZEL, '#fff'], 134, 116, 1.36, m) + figRis([...VAREZHKA(-1, 28, 226, KRAS, 1.8, 0), ...VAREZHKA(1, 92, 226, KRAS, 1.8, 0)], m, 0.7) + figRis([...VETKA(-1, 60, 282, 1.25), ...VETKA(1, 74, 282, 1.25)], m, 0.7) + obrazec(142, 202, 54, 72));
/** Одень снеговика: на втором листе одежда. */
const golyy = snegovik({ ruki: 'vetki', pugovitsy: null });
const odezhda = (m) => {
  const k = Math.min(192 / golyy.w, 272 / golyy.h); // во сколько раз снеговик на первом листе больше мерки
  const vesch = (tela, x, y) => { const g = figura({ tela }); return `<g transform="translate(${f(x - g.x * k)} ${f(y - g.y * k)}) scale(${f(k)})">${g.risunok(m, 0.8 / k)}</g>`; };
  const sharf = (c, hv) => { const s = SHARF(c, hv); return [...s.hvost, s.lenta]; };
  return [
    sheet(P, vesch(SHAPKI.vyazanaya(), 11, 10) + vesch(SHAPKI.cilindr(), 104, 16) + vesch(SHAPKI.kolpak([ZEL, '#fff']), 11, 100) + vesch(SHAPKI.vedro(), 124, 104) + vesch(SHAPKI.furazhka(), 11, 188) + vesch(SHAPKI.bant(), 128, 196)),
    sheet(P, vesch(sharf([ZEL, '#fff'], 1), 14, 10) + vesch(sharf([KRAS, '#fff'], -1), 116, 10) + vesch(SHAPKI.naushniki(), 11, 98) + vesch(VAREZHKA(-1, 0, 0, KRAS, 1, 0), 128, 98) + vesch(VAREZHKA(1, 0, 0, KRAS, 1, 0), 169, 98) + vesch(VAREZHKA(-1, 0, 0, SIN, 1, 0), 128, 140) + vesch(VAREZHKA(1, 0, 0, SIN, 1, 0), 169, 140) + [[KRAS, 0], [ZEL, 1], [UGOL, 2]].map(([c, r]) => krugi([0, 1, 2].map((i) => [22 + i * 18 + r * 62, 192, 6]), c, m)).join('') + ['1. Вырежьте одежду с обоих листов.', '2. Примеряйте на снеговика: шапки и шарфы ему по размеру.', '3. Понравилось — приклейте. А если приклеить к деталям магнитики,', 'снеговика можно наряжать на холодильнике.'].map((t, i) => text(t, 16, 220 + i * 9, 5, 'l')).join('')),
  ];
};

/** Снеговик из ватных дисков: диск — 57 мм. */
const vatnye = (m) => {
  const R = 28.5; const D = [[105, 88], [105, 142], [105, 196]];
  const krug57 = D.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${R}" fill="#fff" stroke="#8fa9c4" stroke-width=".5" stroke-dasharray="2.200 1.600"/>`).join('');
  const ris = (tela, lw = 0.8) => figRis(tela, m, lw);
  const les = [[40, 182, 0.54], [170, 172, 0.6]].map(([x, y, k]) => figura({ tela: YOLOCHKA(x, y, k * 1.9) }).risunok(m, 0.8)).join('');
  const sugrob = `<path d="M9 236Q50 212 98 226T201 222V276H9Z" fill="${cv(m, '#e6f1fb')}"/><path d="M9 236Q50 212 98 226T201 222" fill="none" ${o(0.8)}/>`;
  const snezh = [[24, 28, 7], [58, 60, 5], [30, 98, 6], [182, 34, 6.5], [150, 58, 5], [186, 104, 7], [168, 134, 4.5], [22, 142, 4.5]].map(([x, y, r]) => snezhok(x, y, r, '#6fb1e4', m, 0.7)).join('');
  return [
    sheet(P, sugrob + les + snezh + ris([...VETKA(-1, 79, 140, 1.35), ...VETKA(1, 131, 140, 1.35)]) + krug57 + shapkaOtdelno('vyazanaya', [KRAS, '#fff'], 105, 86, 1.08, m) + D.map(([x, y], i) => text(i ? 'ватный диск' : 'сюда — ватный диск', x, y + 2 + (i ? 0 : 8), 3.6, 's')).join('') + text('Мой снеговик', 105, 262, 9)),
    sheet(P, `${[0, 1].map((r) => sharfOtdelno([[ZEL, '#fff'], [SIN, '#fff']][r], 44 + r * 100, 4 + 0, 1.15, m)).join('')}` + nosOtdelno(20, 88, 24, m) + nosOtdelno(62, 88, 24, m) + nosOtdelno(104, 88, 24, m) + nosOtdelno(146, 88, 24, m) + krugi([[22, 118, 3.2], [36, 118, 3.2], [50, 118, 3.2], [64, 118, 3.2], [78, 118, 3.2], [92, 118, 3.2]], UGOL, m) + krugi([[118, 118, 4], [134, 118, 4], [150, 118, 4], [166, 118, 4], [182, 118, 4]], KRAS, m) + shapkaOtdelno('kolpak', [KRAS, '#fff'], 42, 196, 1.04, m) + shapkaOtdelno('vedro', undefined, 116, 196, 1.04, m) + shapkaOtdelno('cilindr', ['#3b3f4d', KRAS], 174, 196, 0.8, m) + ['1. Приклейте три ватных диска на пунктирные круги.', '2. Вырежьте шарф, нос, глаза и пуговицы. На листе всё с запасом.', '3. Приклейте детали. Шапку можно взять другую.'].map((t, i) => text(t, 14, 224 + i * 9, 5, 'l')).join('')),
  ];
};

/* ---------- Нос, лицо, руки и одежда отдельно ---------- */
const NOSY = (m) => sheet(P, [[14, 10, 150], [14, 72, 110], [134, 78, 62], [14, 122, 90], [114, 124, 78], [12, 164, 58], [76, 164, 58], [140, 164, 58], [12, 194, 42], [60, 194, 42], [108, 194, 42], [156, 194, 42], [12, 219, 30], [51, 219, 30], [90, 219, 30], [129, 219, 30], [168, 219, 30], [12, 239, 30], [51, 239, 30], [90, 239, 30], [129, 239, 30], [168, 239, 30], [12, 259, 20], [41, 259, 20], [70, 259, 20], [99, 259, 20], [128, 259, 20], [157, 259, 20]].map(([x, y, L]) => nosOtdelno(x, y, L, m)).join(''));
const LICA = (m) => { const odno = (x, y, r, o3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cv(m, SNEG)}" ${o(0.8)}/><g transform="translate(${x} ${y - r * 0.08}) scale(${f(r / 27)})">${LICO(o3)(m, (0.8 * 27) / r)}</g>`; return sheet(P, [[56, 56, 45, {}], [154, 56, 45, { ugolki: true }], [56, 152, 45, { rot: 'smeh', schast: true }], [154, 152, 45, { resnitsy: true }], [32, 226, 21, { rot: 'smeh' }], [81, 226, 21, { mig: true }], [130, 226, 21, { rot: 'o' }], [178, 226, 21, { schast: true }]].map((a) => odno(...a)).join('')); };
const RUKI = (m) => sheet(P, figRis([...VETKA(-1, 98, 86, 2.6), ...VETKA(1, 112, 86, 2.6)], m, 0.8) + figRis([...VETKA(-1, 64, 142, 1.6), ...VETKA(1, 74, 142, 1.6)], m, 0.8) + figRis([...VETKA(-1, 165, 142, 0.85), ...VETKA(1, 172, 142, 0.85)], m, 0.7) + figRis([...VAREZHKA(-1, 44, 200, KRAS, 2.9, 0), ...VAREZHKA(1, 128, 200, KRAS, 2.9, 0)], m, 0.8) + figRis([...VAREZHKA(-1, 176, 178, SIN, 1.5, 0), ...VAREZHKA(1, 182, 222, SIN, 1.5, 0)], m, 0.7) + figRis([...VAREZHKA(-1, 34, 260, ZEL, 1.2, 0), ...VAREZHKA(1, 70, 260, ZEL, 1.2, 0), ...VAREZHKA(-1, 106, 260, ORAN, 1.2, 0), ...VAREZHKA(1, 142, 260, ORAN, 1.2, 0)], m, 0.7));
const SHAPKI_LIST = (m) => sheet(P, [['vyazanaya'], ['cilindr'], ['kolpak', [ZEL, '#fff']], ['vedro'], ['furazhka'], ['naushniki']].map(([v, c], i) => vpisat(figura({ tela: SHAPKI[v](c) }), 11 + (i % 2) * 97, 9 + Math.floor(i / 2) * 91, 91, 82, m, 0.8)).join(''));
const SHARFY = (m) => sheet(P, [[KRAS, '#fff'], [ZEL, '#fff'], [SIN, '#fff'], [ORAN, '#ffe3b8']].map((c, i) => { const s = SHARF(c, i % 2 ? -1 : 1); return vpisat(figura({ tela: [...s.hvost, s.lenta] }), 11 + (i % 2) * 97, 12 + Math.floor(i / 2) * 134, 91, 122, m, 0.8); }).join(''));

/* ---------- На дверь ---------- */
const DVER = (m) => {
  const uz = (d, c, list) => `<path d="${d}" fill="${cv(m, c)}" ${o(0.9)}/>${list}`;
  const glaz = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cv(m, UGOL)}" ${o(0.9)}/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.34)}" r="${f(r * 0.26)}" fill="#fff" ${o(0.5)}/>`;
  const poloska = (y, kon) => { const d = put(pryam(9, y, 192, 128)); return `<g>${uz(d, ZEL, '')}${[0, 1, 2].map((i) => `<rect x="${17 + i * 64}" y="${y}" width="32" height="128" fill="${cv(m, '#fff')}" ${o(0.9)}/>`).join('')}<path d="${d}" fill="none" ${o(0.9)}/></g>${kon ? '' : ''}`; };
  const hvost = (x) => `<path d="${put(pryam(x, 9, 92, 236))}" fill="${cv(m, ZEL)}" ${o(0.9)}/>${[0, 1, 2].map((i) => `<rect x="${x}" y="${29 + i * 74}" width="92" height="37" fill="${cv(m, '#fff')}" ${o(0.9)}/>`).join('')}${Array.from({ length: 7 }, (_, i) => `<rect x="${f(x + i * 13.14)}" y="245" width="13.14" height="32" fill="${cv(m, i % 2 ? '#fff' : ZEL)}" ${o(0.9)}/>`).join('')}`;
  const vetka = (y, s) => { const x0 = s > 0 ? 12 : 198; return figRis([palka([x0, y + 100], [x0 + s * 170, y + 26], 15), palka([x0 + s * 96, y + 64], [x0 + s * 172, y + 84], 11), palka([x0 + s * 78, y + 72], [x0 + s * 92, y + 8], 11)].map((q) => ({ d: put(skruglit(q, 5)), c: KOR })), m, 0.9); };
  return [
    sheet(P, glaz(56, 62, 46) + glaz(154, 62, 46) + [[34, 142], [82, 154], [130, 154], [176, 142]].map(([x, y]) => glaz(x, y, 21)).join('') + [[58, 214], [152, 214]].map(([x, y]) => glaz(x, y, 21)).join('') + text('Два глаза и шесть угольков для улыбки', 105, 268, 5, 's')),
    sheet(P, `<path d="${put(skruglit([[20, 16], [190, 16], [128, 272], [92, 272]], 26))}" fill="${cv(m, '#ff9238')}" ${o(0.9)}/><path d="M50 62Q70 70 92 62M150 104Q126 114 112 104M66 146Q82 154 96 146M132 186Q118 194 110 186M88 224Q96 230 104 224" fill="none" ${o(1.1)}/>`),
    sheet(P, [[56, 58], [154, 58], [56, 158], [154, 158]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="46" fill="${cv(m, i % 2 ? ZEL : KRAS)}" ${o(0.9)}/><circle cx="${x}" cy="${y}" r="38" fill="none" ${o(0.6)}/>${[[-9, -9], [9, -9], [-9, 9], [9, 9]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="4.500" fill="#fff" ${o(0.6)}/>`).join('')}`).join('') + text('Пуговицы: три на снеговика, одна запасная', 105, 226, 5, 's')),
    sheet(P, poloska(9) + poloska(148), false),
    sheet(P, poloska(9) + poloska(148), false),
    sheet(P, hvost(9) + hvost(109), false),
    sheet(P, vetka(10, 1) + vetka(146, -1)),
  ];
};
/** То же поменьше: на холодильник или дверцу шкафа. */
const HOLODILNIK = (m) => {
  const glaz = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cv(m, UGOL)}" ${o(0.7)}/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.34)}" r="${f(r * 0.26)}" fill="#fff" ${o(0.4)}/>`;
  const lenta = (y) => `${[...Array(6)].map((_, i) => `<rect x="${9 + i * 32}" y="${y}" width="32" height="46" fill="${cv(m, i % 2 ? '#fff' : KRAS)}" ${o(0.7)}/>`).join('')}<rect x="9" y="${y}" width="192" height="46" fill="none" ${o(0.9)}/>`;
  return [
    sheet(P, glaz(36, 36, 26) + glaz(96, 36, 26) + [[138, 22], [164, 22], [190, 22], [138, 48], [164, 48], [190, 48]].map(([x, y]) => glaz(x, y, 10.5)).join('') + `<path d="${put(skruglit([[12, 76], [196, 100], [12, 126]], 14))}" fill="${cv(m, '#ff9238')}" ${o(0.8)}/><path d="M44 88Q48 96 45 104M88 112Q92 106 90 98M130 96Q134 101 132 107" fill="none" ${o(0.9)}/>` + [[38, 162], [98, 162], [158, 162]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="27" fill="${cv(m, i % 2 ? ZEL : KRAS)}" ${o(0.8)}/><circle cx="${x}" cy="${y}" r="21.500" fill="none" ${o(0.5)}/>${[[-6, -6], [6, -6], [-6, 6], [6, 6]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="3" fill="#fff" ${o(0.5)}/>`).join('')}`).join('') + figRis([...VAREZHKA(-1, 52, 246, KRAS, 2.9, 0), ...VAREZHKA(1, 150, 246, KRAS, 2.9, 0)], m, 0.8)),
    sheet(P, lenta(9) + lenta(63) + lenta(117) + `<g>${[0, 1].map((j) => { const x = 9 + j * 60; return [...Array(4)].map((_, i) => `<rect x="${x}" y="${171 + i * 21}" width="46" height="21" fill="${cv(m, i % 2 ? '#fff' : KRAS)}" ${o(0.7)}/>`).join('') + [...Array(6)].map((_, i) => `<rect x="${f(x + i * 7.667)}" y="255" width="7.667" height="22" fill="${cv(m, i % 2 ? '#fff' : KRAS)}" ${o(0.6)}/>`).join(''); }).join('')}</g>` + ['Три полоски — шарф,', 'два хвостика — его концы.', 'Приклейте детали', 'на двусторонний скотч.'].map((t, i) => text(t, 134, 196 + i * 8, 4.8, 'l')).join('')),
  ];
};

/* ---------- Объёмные ---------- */
const PERED = snegovik({ shapka: 'vyazanaya', ruki: 'lapki', sharf: [ZEL, '#fff'], pugovitsy: pug(KRAS) });
const BOK = snegovik({ shapka: 'vyazanaya', ruki: '', sharf: [ZEL, '#fff'], hvost: 1, pugovitsy: null, bezLica: true });
const izDvuh = (m) => sheet(P, [[PERED, 8, 1], [BOK, 152, 0]].map(([fig, y, i]) => { const [w, h] = [186, 128]; const k = Math.min(w / PERED.w, h / PERED.h); const cx = 105 - (fig.x + fig.w / 2) * k; const y0 = y; const niz = y0 + PERED.h * k; const sr = (y0 + niz) / 2; return `<g transform="translate(${f(cx + (fig.x + fig.w / 2) * k)} ${f(y0 - PERED.y * k)}) scale(${f(k)})">${fig.risunok(m, 0.7 / k)}</g>` + (i ? prorez(105, y0, sr) : prorez(105, sr, niz)); }).join('') + text('Прорежьте по красным линиям и вставьте одного снеговика в другого.', 105, 146.5, 4.2, 's'));
/** Шары из полосок: у каждой полоски две дырочки по краям и одна посередине. */
const poloski = (m) => {
  const pol = (x, y, L, h) => `<rect x="${x}" y="${y}" width="${L}" height="${h}" rx="${h / 2}" fill="${cv(m, '#eaf3fc')}" ${o(0.6)}/>${[x + h / 2, x + L / 2, x + L - h / 2].map((q) => `<circle cx="${q}" cy="${y + h / 2}" r="1.200" fill="#222"/>`).join('')}`;
  const l1 = Array.from({ length: 6 }, (_, i) => pol(9, 9 + i * 17, 192, 15)).join('') + Array.from({ length: 6 }, (_, i) => pol(9, 113 + i * 16, 156, 14)).join('') + ['1. Вырежьте полоски: длинные — нижний шар, короткие — голова.', '2. Сложите шесть полосок стопкой, проткните в точке посередине', 'и скрепите. Разверните звездой.', '3. Поднимите концы вверх, соберите вместе и скрепите. Готов шар.', '4. Приклейте голову к нижнему шару. Детали — на втором листе.'].map((t, i) => text(t, 14, 222 + i * 8, 4.5, 'l')).join('');
  const l2 = shapkaOtdelno('vyazanaya', [KRAS, '#fff'], 52, 94, 1.42, m) + sharfOtdelno([ZEL, '#fff'], 150, 4, 1.7, m) + krugi([[24, 122, 7], [46, 122, 7]], UGOL, m === 'cvet' ? m : 'kontur') + nosOtdelno(66, 114, 40, m) + krugi([[24, 150, 7.5], [46, 150, 7.5], [68, 150, 7.5]], KRAS, m) + krugi([[94, 150, 6], [112, 150, 6]], '#ffb1c4', m) + figRis([...VETKA(-1, 64, 218, 1.6), ...VETKA(1, 74, 218, 1.6)], m, 0.7) + `<g transform="translate(166 178)">${sharPoloski(0, 62, 32)}${sharPoloski(0, 14, 24)}</g>` + text('так получится', 166, 280, 3.4, 's');
  return [sheet(P, l1), sheet(P, l2)];
};
/** Шар из полосок-меридианов. */
const sharPoloski = (x, y, R, n = 12) => { const w = R * 0.17; const quads = Array.from({ length: n }, (_, i) => { const fi = ((i + 0.35) * 2 * Math.PI) / n; return Array.from({ length: 22 }, (_, j) => { const t = (q) => { const th = (Math.PI * q) / 22; const r = R * Math.sin(th); return [[r * Math.cos(fi) - w * Math.sin(fi), -R * Math.cos(th), r * Math.sin(fi) + w * Math.cos(fi)], [r * Math.cos(fi) + w * Math.sin(fi), -R * Math.cos(th), r * Math.sin(fi) - w * Math.cos(fi)]]; }; const [a, b] = [t(j), t(j + 1)]; return { p: [a[0], a[1], b[1], b[0]], c: '#ffffff', d: '#b9d3ea' }; }); }).flat(); return `<g transform="translate(${x} ${y})">${obyom(quads, { yaw: 0, pitch: -10, ten: 0.86 })}</g>`; };
/** Те же полоски, согнутые не до конца: alfa — на сколько поднялись концы (180 — шар). */
const chasha = (x, y, R, alfa, n = 12, vid = { yaw: 0, pitch: -24, ten: 0.86 }) => { const a = (alfa * Math.PI) / 180; const q = (Math.PI * R) / a; const w = R * 0.17; const quads = Array.from({ length: n }, (_, i) => { const fi = ((i + 0.35) * 2 * Math.PI) / n; return Array.from({ length: 22 }, (_, j) => { const t = (u) => { const g = (a * u) / 22; const r = q * Math.sin(g); const yy = -q * (1 - Math.cos(g)); return [[r * Math.cos(fi) - w * Math.sin(fi), yy, r * Math.sin(fi) + w * Math.cos(fi)], [r * Math.cos(fi) + w * Math.sin(fi), yy, r * Math.sin(fi) - w * Math.cos(fi)]]; }; const [b, c] = [t(j), t(j + 1)]; return { p: [b[0], b[1], c[1], c[0]], c: '#b9d3ea', d: '#ffffff' }; }); }).flat(); return `<g transform="translate(${x} ${y})">${obyom(quads, vid)}</g>`; };
/** Трубочка: лист сворачивают в цилиндр. */
const trubochka = (m) => {
  const [x, y, W, H] = [9, 9, 178, 140];
  const lic = `<g transform="translate(${x + W / 2} ${y + 46}) scale(1.45)">${LICO({})(m, 0.5)}</g>`;
  const sh = [...Array(12)].map((_, i) => `<rect x="${f(x + (i * W) / 12)}" y="${y + 82}" width="${f(W / 12)}" height="20" fill="${cv(m, i % 2 ? '#fff' : ZEL)}" ${o(0.6)}/>`).join('');
  const pugi = krugi([[x + W / 2, y + 114, 5], [x + W / 2, y + 130, 5]], KRAS, m);
  return sheet(P, `<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${cv(m, SNEG)}" ${o(0.8)}/><path d="${put([[x + W, y], [x + W + 13, y + 5], [x + W + 13, y + H - 5], [x + W, y + H]])}" fill="#fff" ${o(0.5)}/><text class="s" x="${x + W + 6.6}" y="${y + H / 2}" font-size="3.400" transform="rotate(90 ${x + W + 6.6} ${y + H / 2})">клей</text>${sh}${lic}${pugi}` + shapkaOtdelno('vyazanaya', [KRAS, '#fff'], 48, 244, 1.42, m) + figRis([...VETKA(-1, 128, 206, 1.35), ...VETKA(1, 140, 206, 1.35)], m, 0.7) + ['1. Сверните лист трубочкой рисунком наружу', 'и склейте по белой полоске.', '2. Шапку приклейте спереди, к верхнему краю.', '3. Ветки — по бокам.', 'Такой снеговик встанет и на трубочку от бумаги.'].map((t, i) => text(t, 98, 232 + i * 8, 4.5, 'l')).join(''));
};
const lentaNaTrubke = (y = 32, h = 15, R = 28, r = 7) => { const t = (a) => [R * Math.cos(a), r * Math.sin(a)]; const n = 7; return Array.from({ length: n }, (_, i) => { const [a, b] = [Math.PI - (i * Math.PI) / n, Math.PI - ((i + 1) * Math.PI) / n]; const l = Array.from({ length: 9 }, (_, j) => t(a + ((b - a) * j) / 8)); return `<path d="${put([...l.map(([X, Y]) => [X, y + Y]), ...l.reverse().map(([X, Y]) => [X, y + h + Y])])}" fill="${i % 2 ? '#fff' : ZEL}" ${o(0.7)}/>`; }).join(''); };
const trubochka2d = (x, y, k, m = 'cvet') => `<g transform="translate(${x} ${y}) scale(${k})"><g>${figRis([...VETKA(-1, -26, 40, 0.9), ...VETKA(1, 26, 40, 0.9)], m, 0.8)}</g><path d="M-28 -22V84A28 7 0 0 0 28 84V-22A28 7 0 0 0 -28 -22Z" fill="${SNEG}" ${o(0.9)}/><path d="M18 -17V89Q26 87.500 28 84V-22Q26 -18 18 -17Z" fill="${TEN}" opacity=".8"/><clipPath id="tr${x}"><path d="M-28 -22V84A28 7 0 0 0 28 84V-22Z"/></clipPath>${lentaNaTrubke()}<g transform="translate(0 6)">${LICO({})(m, 0.8)}</g><circle cx="0" cy="62" r="3.400" fill="${KRAS}" ${o(0.7)}/><circle cx="0" cy="75" r="3.400" fill="${KRAS}" ${o(0.7)}/>${figRis(sdvig(SHAPKI.vyazanaya([KRAS, '#fff']), [0, -8], 1.06), m, 0.9)}</g>`;
const izPolosok2d = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${figRis([...VETKA(-1, -30, 44, 1), ...VETKA(1, 30, 44, 1)], 'cvet', 0.8)}${sharPoloski(0, 55, 37)}${sharPoloski(0, 0, 27)}${figRis(sdvig([...SHARF([ZEL, '#fff']).hvost, SHARF([ZEL, '#fff']).lenta], [0, 0], 1), 'cvet', 0.8)}${LICO({})('cvet', 0.8)}${figRis(SHAPKI.vyazanaya([KRAS, '#fff']), 'cvet', 0.8)}${[[0, 58], [0, 70], [0, 82]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.200" fill="${KRAS}" ${o(0.7)}/>`).join('')}</g>`;
/** Два силуэта крест-накрест. */
const krest2d = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><g transform="matrix(.42 .12 0 1 0 0)">${BOK.risunok('cvet', 1.1)}</g><g transform="matrix(.93 -.06 0 1 0 0)">${PERED.risunok('cvet', 0.9)}</g></g>`;
const dver2d = (m = 'cvet') => `<rect width="100" height="100" fill="#dfe8f0"/><rect x="25" y="3" width="50" height="95" rx="1.500" fill="#fff" stroke="#8a97a5" stroke-width="1"/><circle cx="71" cy="52" r="1.600" fill="#c9a24a"/><g transform="translate(50 27) scale(.86)"><g transform="translate(0 0) scale(.92)">${[-1, 1].map((q) => `<circle cx="${q * 11}" cy="-5" r="4.600" fill="${cv(m, UGOL)}" ${o(0.7)}/><circle cx="${q * 11 - 1.500}" cy="-6.700" r="1.300" fill="#fff"/>`).join('')}<path d="${put(skruglit([[-4, 0], [4, 0], [1.8, 17], [-1.8, 17]], 2))}" fill="${cv(m, '#ff9238')}" ${o(0.7)}/>${[[-15, 13], [-11, 18.5], [-5, 22], [5, 22], [11, 18.5], [15, 13]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2" fill="${cv(m, UGOL)}" ${o(0.5)}/>`).join('')}</g></g><g>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${25 + i * 6.25}" y="50" width="6.250" height="8.500" fill="${cv(m, i % 2 ? '#fff' : ZEL)}" ${o(0.5)}/>`).join('')}</g>${[0, 1, 2, 3].map((i) => `<rect x="31" y="${58.5 + i * 5}" width="8" height="5" fill="${cv(m, i % 2 ? '#fff' : ZEL)}" ${o(0.5)}/>`).join('')}<path d="M32 78.500v3.500M34 78.500v3.500M36 78.500v3.500M38 78.500v3.500" ${o(0.7)}/>${[66, 77, 88].map((y) => `<circle cx="52" cy="${y}" r="3.600" fill="${cv(m, KRAS)}" ${o(0.6)}/>`).join('')}${figRis([...VETKA(-1, 24, 60, 0.55), ...VETKA(1, 76, 60, 0.55)], m, 0.6)}`;

/** Шаги: шары из полосок. */
const SHAGI = () => {
  const fon = '<rect width="100" height="100" fill="#eaf3fb"/>';
  const polosa = (x, y, L, h, g = 0) => `<g transform="rotate(${g} ${x + L / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${L}" height="${h}" rx="${h / 2}" fill="#fff" ${o(0.8)}/>${[x + h / 2, x + L / 2, x + L - h / 2].map((q) => `<circle cx="${q}" cy="${y + h / 2}" r=".9" fill="#222"/>`).join('')}</g>`;
  return [
    fon + [0, 1, 2, 3, 4, 5].map((i) => polosa(7, 9 + i * 8.4, 60, 6.4)).join('') + [0, 1, 2, 3].map((i) => polosa(7, 61 + i * 8.4, 44, 6)).join('') + nozhnicy(76, 66, -28, 1),
    fon + tenPod(50, 53, 44, 41) + [0, 1, 2, 3, 4, 5].map((i) => polosa(8, 46.5, 84, 7, i * 30 + 8)).join('') + '<circle cx="50" cy="50" r="3" fill="#e0b45c" stroke="#222" stroke-width=".8"/>',
    fon + tenPod(50, 88, 26, 5) + chasha(50, 86, 25, 128) + `<path d="M8 60Q10 38 24 26M92 60Q90 38 76 26" fill="none" stroke="#e8415a" stroke-width="1.800" stroke-linecap="round"/><path d="M17 27L25.500 25L24 33.500M83 27L74.500 25L76 33.500" fill="none" stroke="#e8415a" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>`,
    fon + tenPod(50, 91, 26, 5) + izPolosok2d(50, 37, 0.58),
  ];
};

/* ---------- Список ---------- */
const [K, C, B] = ['kontur', 'cvet', 'chb'];
const VSE = CVETNYE.map((c) => c.fig);
const DVENADCAT = [...VSE, cvetnoy('v-shapke'), cvetnoy('devochka')];
const para = (razdel, id, sdelat, name, alt, kart) => [C, B].map((m) => [m === C ? razdel : 'raskraska', `snegovik-${id}${m === C ? '' : '-raskraska'}`, () => [sdelat(m)].flat(), () => (kart ? kart(m) : listikom([sdelat(m)].flat()[0])), `${name}${m === C ? '' : ', раскраска'}`, typeof alt === 'function' ? alt(m) : `${alt}${m === C ? '' : ', раскраска'}`]);
const LES = [kontur('s-shapkoy'), kontur('prostoy'), kontur('s-cilindrom'), kontur('mashet')];
const fonK = (inner, fon = '#eaf3fb') => `<rect width="100" height="100" fill="${fon}"/>${inner}`;
const SPISOK = [
  ...KONTURY.map(({ id, name, fig }) => ['kontury', `snegovik-${id}`, () => [krupno(fig, K)], () => kartinka(fig, K), name, `Шаблон снеговика «${name.toLowerCase()}» для вырезания`]),
  ['razmery', 'snegovik-razmery', () => [razmery(kontur('s-shapkoy'), [[150, 100], [96, 70, 50]], K)], () => listikom(razmery(kontur('s-shapkoy'), [[150, 100], [96, 70, 50]], K)), 'Пять размеров', 'Шаблон снеговика в пяти размерах: от 5 до 15 см'],
  ['razmery', 'snegovik-4-na-liste', () => [setka([kontur('s-shapkoy')], 2, 2, K)], () => listikom(setka([kontur('s-shapkoy')], 2, 2, K)), 'Четыре на листе', 'Четыре одинаковых снеговика на листе: шаблон'],
  ['razmery', 'snegovik-9-na-liste', () => [setka([kontur('prostoy')], 3, 3, K)], () => listikom(setka([kontur('prostoy')], 3, 3, K)), 'Девять на листе', 'Девять одинаковых снеговиков на листе: шаблон'],
  ['razmery', 'snegovik-20-malenkih', () => [setka([kontur('iz-dvuh-sharov'), kontur('s-shapkoy')], 4, 5, K, 0.5)], () => listikom(setka([kontur('iz-dvuh-sharov'), kontur('s-shapkoy')], 4, 5, K, 0.5)), 'Двадцать маленьких', 'Двадцать маленьких снеговиков на листе: шаблон'],
  ...CVETNYE.flatMap(({ id, name, fig }) => para('cvetnye', id, (m) => krupno(fig, m), name, (m) => (m === C ? `Цветной снеговик «${name.toLowerCase()}»: вырезать` : `Снеговик «${name.toLowerCase()}»: раскрасить и вырезать`), (m) => kartinka(fig, m, '#fff', 5, 0.8))),
  ...para('cvetnye', 'shest-na-liste', (m) => setka(['v-shapke', 'devochka', 's-podarkom', 'pochtovik', 'so-snegirem', 'malysh'].map(cvetnoy), 2, 3, m), 'Шесть на листе', 'Шесть разных снеговиков на листе'),
  ...para('cvetnye', 'dvenadcat-na-liste', (m) => setka(DVENADCAT, 3, 4, m), 'Двенадцать на листе', 'Двенадцать снеговиков на листе'),
  ...[C, K].map((m) => ['applikatsiya', `snegovik-applikatsiya${m === C ? '' : '-kontur'}`, () => [applikatsiya(m)], () => listikom(applikatsiya(m)), `Собери снеговика${m === C ? '' : ', контур'}`, `Аппликация «Снеговик»: детали на одном листе${m === C ? '' : ', контур для цветной бумаги'}`]),
  ...[C, B].map((m) => ['applikatsiya', `snegovik-oden${m === C ? '' : '-raskraska'}`, () => [krupno(golyy, m), ...odezhda(m)], () => `<rect width="100" height="100" fill="#fff"/>${vpisat(golyy, 2, 30, 52, 62, m, 0.7)}${shapkaOtdelno('vyazanaya', [KRAS, '#fff'], 72, 32, 0.5, m)}${shapkaOtdelno('cilindr', ['#3b3f4d', KRAS], 76, 60, 0.5, m)}${sharfOtdelno([ZEL, '#fff'], 74, 58, 0.6, m)}`, `Одень снеговика${m === C ? '' : ', раскраска'}, три листа`, `Одень снеговика: шапки, шарфы и варежки${m === C ? '' : ', раскраска'}`]),
  ...[C, B].map((m) => ['applikatsiya', `snegovik-iz-vatnyh-diskov${m === C ? '' : '-raskraska'}`, () => vatnye(m), () => listikom(vatnye(m)[0]), `Из ватных дисков${m === C ? '' : ', раскраска'}, два листа`, `Снеговик из ватных дисков: основа и детали${m === C ? '' : ', раскраска'}`]),
  ...[['nos', NOSY, 'Нос-морковка', 'Нос-морковка для снеговика: разные размеры'], ['lico', LICA, 'Лицо', 'Лицо снеговика: восемь разных'], ['ruki', RUKI, 'Руки и варежки', 'Руки-веточки и варежки для снеговика'], ['shapki', SHAPKI_LIST, 'Шапки, шесть штук', 'Шапки для снеговика: вязаная, колпак, цилиндр, ведро'], ['sharfy', SHARFY, 'Шарфы, четыре штуки', 'Шарфы для снеговика']].flatMap(([id, fn, name, alt]) => [C, B].map((m) => ['detali', `snegovik-${id}${m === C ? '' : '-raskraska'}`, () => [fn(m)], () => listikom(fn(m)), `${name}${m === C ? '' : ', раскраска'}`, `${alt}${m === C ? '' : ', раскраска'}`])),
  ...[C, K].map((m) => ['dver', `snegovik-na-dver${m === C ? '' : '-kontur'}`, () => DVER(m), () => (m === C ? dver2d() : listikom(DVER(K)[0])), `На дверь${m === C ? '' : ', контур'}, 7 листов`, `Снеговик на дверь: глаза, нос, пуговицы, шарф и руки${m === C ? '' : ', контур для цветной бумаги'}`]),
  ...[C, K].map((m) => ['dver', `snegovik-na-holodilnik${m === C ? '' : '-kontur'}`, () => HOLODILNIK(m), () => listikom(HOLODILNIK(m)[0]), `На холодильник${m === C ? '' : ', контур'}, 2 листа`, `Снеговик на холодильник или дверцу шкафа${m === C ? '' : ', контур для цветной бумаги'}`]),
  ...para('obyomnye', 'obyomnyy-iz-dvuh', izDvuh, 'Из двух половинок', 'Объёмный снеговик из двух половинок с прорезями: шаблон', (m) => (m === C ? fonK(tenPod(50, 91, 28, 5) + krest2d(50, 38, 0.62)) : listikom(izDvuh(m)))),
  ...para('obyomnye', 'iz-polosok', poloski, 'Шары из полосок, 2 листа', 'Объёмный снеговик из полосок бумаги: шаблон', (m) => (m === C ? fonK(tenPod(50, 91, 26, 5) + izPolosok2d(50, 37, 0.58)) : listikom(poloski(m)[0]))),
  ...para('obyomnye', 'trubochka', trubochka, 'Трубочка', 'Снеговик-трубочка из бумаги: шаблон', (m) => (m === C ? fonK(tenPod(50, 92, 22, 4) + trubochka2d(50, 42, 0.56)) : listikom(trubochka(m)))),
  ['bolshie', 'snegovik-bolshaya-kontur', () => izChetyryoh(kontur('s-shapkoy'), K), () => na4(kontur('s-shapkoy'), K), 'Контур, четыре листа', 'Большой снеговик из четырёх листов А4: контур'],
  ['bolshie', 'snegovik-bolshaya-cvetnoy', () => izChetyryoh(cvetnoy('v-shapke'), C), () => na4(cvetnoy('v-shapke'), C), 'Цветной, четыре листа', 'Большой цветной снеговик из четырёх листов А4'],
  ['bolshie', 'snegovik-bolshaya-raskraska', () => izChetyryoh(cvetnoy('v-shapke'), B), () => na4(cvetnoy('v-shapke'), B), 'Раскраска, четыре листа', 'Большой снеговик-раскраска из четырёх листов А4'],
  ['trafarety', 'snegovik-trafaret-bolshoy', () => [trafaret([kontur('s-shapkoy')], [[25, 14, 160, 254]])], () => listikom(trafaret([kontur('s-shapkoy')], [[25, 14, 160, 254]])), 'Большой', 'Трафарет снеговика на окно: большой'],
  ['trafarety', 'snegovik-trafaret-chetyre', () => [trafaret(LES, [[18, 14, 80, 122], [112, 14, 80, 122], [18, 148, 80, 122], [112, 148, 80, 122]])], () => listikom(trafaret(LES, [[18, 14, 80, 122], [112, 14, 80, 122], [18, 148, 80, 122], [112, 148, 80, 122]])), 'Четыре', 'Трафарет на окно: четыре снеговика'],
  ...para('girlyanda', 'girlyanda-1', (m) => girlyanda(['v-shapke', 'devochka', 'malysh', 's-podarkom', 'v-snezhinkah', 'pochtovik'].map(cvetnoy), m), 'Гирлянда, 1', 'Гирлянда из снеговиков, первый лист'),
  ...para('girlyanda', 'girlyanda-2', (m) => girlyanda(['so-snegirem', 'v-cilindre', 's-metloy', 's-yolochkoy', 'v-shapke', 'devochka'].map(cvetnoy), m, '#bfe3fa'), 'Гирлянда, 2', 'Гирлянда из снеговиков, второй лист'),
];
const SCENA = () => {
  const sneg = Array.from({ length: 50 }, (_, i) => `<circle cx="${(i * 137) % 540}" cy="${(i * 83) % 230}" r="${1.2 + (i % 4) * 0.7}" fill="#fff" opacity=".8"/>`).join('');
  const st = (id, x, y, h) => { const g = cvetnoy(id); const k = h / g.h; return tenPod(x, y, g.w * k * 0.36, 6) + vpisat(g, x - 100, y - h, 200, h, C, 0.8); };
  return `<defs><linearGradient id="nebo" x2="0" y2="1"><stop stop-color="#3a78bd"/><stop offset="1" stop-color="#b5d9f4"/></linearGradient></defs><rect width="540" height="360" fill="url(#nebo)"/>${sneg}<path d="M0 214Q150 168 300 206T540 190V360H0Z" fill="#dcebf8"/><path d="M0 262Q140 232 300 254T540 244V360H0Z" fill="#fff"/>
  ${st('pochtovik', 92, 222, 118)}${st('s-yolochkoy', 452, 222, 124)}${st('devochka', 270, 216, 112)}
  ${tenPod(186, 330, 52, 9)}${izPolosok2d(186, 216, 1.2)}${tenPod(356, 330, 42, 8)}${trubochka2d(356, 218, 1.16)}
  ${st('so-snegirem', 74, 342, 120)}${st('malysh', 478, 344, 118)}`;
};

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const pg = await b.newPage({ viewport: { width: 1900, height: 700 } });
  const kv = (svg, s = 300) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" style="background:#fff">${svg}</svg>`;
  const out = (process.argv[4] ?? '').split(',').flatMap((k) => (k === 'shagi' ? SHAGI().map((s) => kv(s, 420)) : k === 'scena' ? [`<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`] : k.startsWith('=') ? SPISOK.filter((x) => x[1].includes(k.slice(1)) || x[0] === k.slice(1)).map((x) => kv(x[3](), 260)) : SPISOK.filter((x) => x[1] === k).flatMap((x) => x[2]().map((s) => s.replace(/width="210mm" height="297mm"/, 'width="460" height="651"')))));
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
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}shablon-snegovika.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
if (!only || only === 'shagi') SHAGI().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}shag-${i + 1}.webp`, s)));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length])));

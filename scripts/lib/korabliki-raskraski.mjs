// Раскраски бумажных корабликов. Борт: x от −105 до 105, y от 0 (верхний край) до 52,5 (дно), видна трапеция |x| < 105 − y.
// Парус: верхушка в (0, 0), видно примерно до y = 31, |x| < y. На листе закрашен до y = 62, чтобы и шапка была цветной. Размеры — миллиметры на листе А4.
import { cv, o, serdce, zvyozdochka } from './ukrasheniya.mjs';

const f = (n) => String(Number(n.toFixed(2)));
const C = 'cvet';
const LW = 0.8;
const fig = (d, c, m, lw = LW) => `<path d="${d}" fill="${cv(m, c)}" ${o(m === C ? 0 : lw)}/>`;
const lin = (d, c, w, m) => `<path d="${d}" fill="none" stroke="${m === C ? c : '#222'}" stroke-width="${m === C ? w : LW}" stroke-linecap="round" stroke-linejoin="round"/>`;
const krug = (x, y, r, c, m) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${cv(m, c)}" ${o(m === C ? 0 : LW)}/>`;
/** Толстая линия: в раскраске — две тонкие, чтобы было что закрасить. */
const trub = (d, c, w, m) => (m === C ? lin(d, c, w, m) : `<path d="${d}" fill="none" stroke="#222" stroke-width="${f(w + LW)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${f(w - LW)}" stroke-linecap="round" stroke-linejoin="round"/>`);
const poyas = (y1, y2, c, m) => fig(`M-112 ${y1}H112V${y2}H-112Z`, c, m);
const glaz = (x, y, r, dx = -0.2) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff" ${o(0.7)}/><circle cx="${f(x + r * dx)}" cy="${f(y)}" r="${f(r * 0.52)}" fill="#222"/>`;
const ryad = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const illyum = (x, y, r, c, m, obod = '#ffffff') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${cv(m, obod)}" ${o(LW)}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.62)}" fill="${cv(m, c)}" ${o(0.6)}/>`;
const slovo = (t, x, y, k, m, c = '#222') => (m === C ? `<text x="${x}" y="${y}" font-size="${k}" style="font-family:PT;font-weight:700;text-anchor:middle;fill:${c}">${t}</text>` : `<text x="${x}" y="${y}" font-size="${k}" style="font-family:PT;font-weight:700;text-anchor:middle;fill:#fff" stroke="#222" stroke-width="${LW}">${t}</text>`);
/** Доски: ряды со стыками. */
const doski = (c, m) => ryad(3, (i) => lin(`M-110 ${13 + i * 13}H110`, c, 1.2, m)) + [[-70, 0], [10, 0], [66, 0], [-40, 1], [34, 1], [-62, 2], [-6, 2], [58, 2], [-30, 3], [22, 3]].map(([x, i]) => lin(`M${x} ${i ? i * 13 : 6}V${(i + 1) * 13}`, c, 1.2, m)).join('');
const yakor = (x, y, k, c, m) => trub(`M${f(x)} ${f(y - 6 * k)}V${f(y + 9 * k)}M${f(x - 5 * k)} ${f(y - 3 * k)}H${f(x + 5 * k)}M${f(x - 9 * k)} ${f(y + 3 * k)}Q${f(x - 7 * k)} ${f(y + 9.500 * k)} ${f(x)} ${f(y + 10 * k)}Q${f(x + 7 * k)} ${f(y + 9.500 * k)} ${f(x + 9 * k)} ${f(y + 3 * k)}`, c, 2.4 * k, m) + `<circle cx="${f(x)}" cy="${f(y - 8.500 * k)}" r="${f(2.6 * k)}" fill="none" stroke="${m === C ? c : '#222'}" stroke-width="${f(m === C ? 2 * k : LW)}"/>`;

/** odinNos: у обоих бортов нос с одной стороны, поэтому второй борт печатается зеркально. */
export const RASKRASKI = {
  morskoy: { name: 'Морской', fonBort: '#ffffff', fonParus: '#ffffff',
    bort: (m) => poyas(0, 8, '#2f6fb5', m) + poyas(41, 56, '#2f6fb5', m) + poyas(12, 14.5, '#e5484d', m) + [-58, -40, 40, 58].map((x) => illyum(x, 27, 6, '#bfe3f7', m, '#ffd23f')).join('') + yakor(0, 26, 1.05, '#2f6fb5', m),
    parus: (m) => ryad(6, (i) => fig(`M-70 ${12 + i * 8}H70V${f(15.6 + i * 8)}H-70Z`, '#2f6fb5', m)) },
  alye: { name: 'Алые паруса', fonBort: '#c08a52', fonParus: '#e3262f', vnutri: '#a87440',
    bort: (m) => doski('#8a5a2c', m) + poyas(0, 6, '#ffd23f', m) + [-54, -27, 0, 27, 54].map((x) => illyum(x, 26, 4.6, '#6b4326', m, '#ffd23f')).join(''),
    parus: (m) => [-0.62, -0.22, 0.22, 0.62].map((k) => lin(`M${f(k * 7)} 8Q${f(k * 34)} 26 ${f(k * 52)} 60`, '#ff7a6b', 1.3, m)).join('') },
  rybka: { name: 'Рыбка', odinNos: true, fonBort: '#ff9f3b', fonParus: '#ffd23f',
    bort: (m) => fig('M-112 -4H-50Q-40 24 -52 56H-112Z', '#ffbf66', m) + ryad(3, (r) => ryad(8 - r, (i) => lin(`M${f(-40 + i * 14 + (r % 2) * 7)} ${6 + r * 13}q0 9 -7 9q-7 0 -7 -9`, '#e07a1c', 1.3, m))) + fig('M-26 26Q-4 24 4 38Q-12 48 -28 40Q-22 33 -26 26Z', '#f07f1f', m) + fig('M74 -4Q66 12 60 56H112V-4Z', '#f07f1f', m) + ryad(3, (i) => lin(`M${f(80 + i * 7)} 0Q${f(74 + i * 5)} 12 ${f(70 + i * 4)} 30`, '#ffbf66', 1.5, m)) + glaz(-72, 14, 7) + lin('M-93 9Q-86 21 -76 27', '#b3541e', 1.7, m) + krug(-62, 26, 3.4, '#ff8f7a', m),
    parus: (m) => ryad(7, (i) => lin(`M0 4L${f((i - 3) * 16)} 60`, '#f07f1f', 1.7, m)) },
  kit: { name: 'Кит', odinNos: true, fonBort: '#4a9fe0', fonParus: '#ffffff',
    bort: (m) => fig('M-112 20Q-60 34 0 34T112 30V60H-112Z', '#e4f3fc', m) + ryad(3, (i) => lin(`M${-68 + i * 6} ${f(37 + i * 5)}Q-10 ${f(42 + i * 5)} ${f(58 - i * 5)} ${f(38 + i * 5)}`, '#9ccbe8', 1.2, m)) + lin('M-88 14Q-76 27 -60 23', '#1f5f96', 1.8, m) + glaz(-62, 13, 5.4) + krug(-51, 20, 3, '#ff9db5', m) + fig('M-12 24Q6 22 14 40Q-6 46 -18 36Q-10 32 -12 24Z', '#2f7fc0', m) + fig('M70 -4Q78 10 70 30L112 30V-4Z', '#2f7fc0', m),
    parus: (m) => trub('M0 64V21Q-1 11.500 -5 12.500Q-10 15 -11 23M0 21Q1 11.500 5 12.500Q10 15 11 23', '#5cb6ea', 3, m) + krug(-5, 21, 1.7, '#5cb6ea', m) + krug(5, 21, 1.7, '#5cb6ea', m) },
  krokodil: { name: 'Крокодил', odinNos: true, fonBort: '#5fb95f', fonParus: '#8fd07f',
    bort: (m) => fig('M-20 40Q30 34 112 38V60H-112Z', '#d3eba4', m) + fig('M-112 17H-22Q-16 24 -24 30H-112Z', '#c8413f', m) + fig(`M-104 17${ryad(9, () => 'l4.500 7l4.500 -7')}Z`, '#ffffff', m, 0.6) + fig(`M-96 30${ryad(8, () => 'l4.500 -6l4.500 6')}Z`, '#ffffff', m, 0.6) + glaz(-24, 8.500, 6.4) + krug(-90, 6, 1.9, '#2f7a34', m) + [[6, 10, 4], [22, 20, 5], [38, 9, 4.4], [54, 20, 4], [70, 9, 3.6], [2, 28, 3.4], [40, 29, 3.4]].map(([x, y, r]) => krug(x, y, r, '#3f9a4a', m)).join(''),
    parus: (m) => ryad(4, (i) => fig(`M0 ${f(7 + i * 8.4)}l${f(3.4 + i * 0.9)} 4.200l${f(-3.4 - i * 0.9)} 4.200l${f(-3.4 - i * 0.9)} -4.200Z`, '#3f9a4a', m)) },
  raduga: { name: 'Радуга', fonBort: '#e5484d', fonParus: '#e8f6ff',
    bort: (m) => ['#e5484d', '#ff9f3b', '#ffd23f', '#5fb95f', '#5cb6ea', '#2f6fb5', '#8a63c9'].map((c, i) => poyas(f(i * 7.6), f((i + 1) * 7.6), c, m)).join(''),
    parus: (m) => ryad(8, (i) => { const u = (i * Math.PI) / 4; return trub(`M${f(8.5 * Math.cos(u))} ${f(20 + 8.5 * Math.sin(u))}L${f(11 * Math.cos(u))} ${f(20 + 11 * Math.sin(u))}`, '#ff9f3b', 2, m); }) + krug(0, 20, 6, '#ffd23f', m) },
  kosmos: { name: 'Космический', fonBort: '#2c3170', fonParus: '#ffd23f',
    bort: (m) => krug(-52, 25, 11, '#ff9f3b', m) + lin('M-70 31Q-52 33 -34 18', '#ffe1a8', 2.4, m) + krug(42, 23, 12, '#5cb6ea', m) + fig('M34 16q8 -5 12 0q-2 6 -8 5q-5 0 -4 -5ZM40 28q8 -3 11 1q-4 6 -10 5Z', '#5fb95f', m) + krug(-6, 32, 6, '#f59bb6', m) + [[-84, 10, 4], [-28, 9, 4], [-24, 42, 3.4], [8, 12, 5], [22, 43, 3.6], [70, 9, 4.4], [66, 33, 3.4], [88, 6, 2.6], [-70, 6, 2.6], [20, 24, 2.8]].map(([x, y, r]) => zvyozdochka(x, y, r, '#fff3b0', m, LW)).join(''),
    parus: (m) => [[0, 20, 4.4], [-9, 25, 3], [9, 24, 3.4], [1, 10.5, 2], [0, 31, 3.6], [-14, 40, 5], [16, 46, 6]].map(([x, y, r]) => krug(x, y, r, '#eeb92a', m)).join('') },
  teplohod: { name: 'Теплоход', fonBort: '#ffffff', fonParus: '#ffffff',
    bort: (m) => poyas(0, 5, '#2f6fb5', m) + poyas(39, 56, '#e5484d', m) + ryad(13, (i) => `<rect x="${f(-82 + i * 13)}" y="10" width="8" height="8" rx="1.500" fill="${cv(m, '#bfe3f7')}" ${o(LW)}/>`) + ryad(9, (i) => illyum(-60 + i * 15, 29, 4.4, '#bfe3f7', m, '#ffd23f')),
    parus: (m) => fig('M-30 0H30V11H-30Z', '#e5484d', m) + [[-3.5, 14, 7, 5], [-11.5, 22, 6, 5], [-3, 22, 6, 5], [5.5, 22, 6, 5]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.200" fill="${cv(m, '#bfe3f7')}" ${o(LW)}/>`).join('') },
  piratskiy: { name: 'Пиратский', fonBort: '#8a5a36', fonParus: '#ffffff', vnutri: '#74492a',
    bort: (m) => doski('#553319', m) + poyas(0, 6, '#ffd23f', m) + [-60, -30, 30, 60].map((x) => illyum(x, 26, 5, '#3b2412', m, '#ffd23f')).join('') + `<rect x="-14" y="17" width="28" height="18" rx="2" fill="${cv(m, '#ffd23f')}" ${o(LW)}/><path d="M-14 24H14" ${o(LW)}/><rect x="-3" y="21" width="6" height="7" rx="1" fill="${cv(m, '#e5484d')}" ${o(LW)}/>`,
    parus: (m) => ryad(5, (i) => fig(`M${-44 + i * 20} -2h9V64h-9Z`, '#e5484d', m)) },
  serdechki: { name: 'С сердечками', fonBort: '#f7a1bb', fonParus: '#fff3f6',
    bort: (m) => fig(`M-112 -3V6${ryad(16, () => 'q7 8 14 0')}V-3Z`, '#ffffff', m) + [[-62, 25, 7, '#e5484d'], [-34, 32, 6, '#ffffff'], [0, 28, 10, '#e5484d'], [34, 32, 6, '#ffffff'], [62, 25, 7, '#e5484d'], [-48, 43, 4, '#ffffff'], [-17, 43, 4.4, '#e5484d'], [17, 43, 4.4, '#e5484d'], [48, 43, 4, '#ffffff'], [-80, 17, 3.6, '#ffffff'], [80, 17, 3.6, '#ffffff']].map(([x, y, r, c]) => serdce(x, y, r, c, m, m === C ? 0 : LW)).join(''),
    parus: (m) => serdce(0, 20, 8, '#e5484d', m, m === C ? 0 : LW) },
  arbuz: { name: 'Арбузный', fonBort: '#4fb35a', fonParus: '#f0525a',
    bort: (m) => ryad(9, (i) => { const x = -92 + i * 23; return fig(`M${x} -4q6 9 0 18q-6 9 1 18q6 9 0 26h9q5 -14 -1 -24q-6 -9 0 -19q5 -9 0 -19Z`, '#237f3e', m); }),
    parus: () => [[0, 13], [-6, 22], [6, 22], [0, 29], [-13, 31], [13, 31], [-6, 39], [6, 39]].map(([x, y]) => `<path d="M${x} ${f(y - 2.6)}q2.600 3 0 5.200q-2.600 -2.200 0 -5.200Z" fill="#222"/>`).join('') },
  imennoy: { name: 'Именной', fonBort: '#2f6fb5', fonParus: '#ffffff',
    bort: (m) => poyas(0, 5, '#ffd23f', m) + `<rect x="-62" y="11" width="124" height="22" rx="4" fill="#fff" ${o(LW)}/><path d="M-54 28H54" stroke="#8aa" stroke-width=".5" stroke-dasharray="1 1.600"/>` + slovo('имя корабля', 0, 40, 5, C, m === C ? '#ffffff' : '#222') + [-78, 78].map((x) => illyum(x, 18, 5, '#bfe3f7', m, '#ffd23f')).join(''),
    parus: (m) => zvyozdochka(0, 20, 8, '#ffd23f', m, LW) },
  fevral: { name: 'К 23 Февраля', fonBort: '#9db1c0', fonParus: '#eef3f6',
    bort: (m) => poyas(38, 56, '#5b7083', m) + poyas(0, 5, '#5b7083', m) + slovo('23', 0, 31, 27, m, '#ffffff') + [-34, 34].map((x) => zvyozdochka(x, 22, 9, '#e5484d', m, LW)).join('') + [-74, -57, 57, 74].map((x) => illyum(x, 19, 4.6, '#dff1fb', m, '#ffffff')).join(''),
    parus: (m) => zvyozdochka(0, 20, 8, '#e5484d', m, LW) },
};

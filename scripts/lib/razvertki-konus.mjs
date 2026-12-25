// Страница «Конус из бумаги»: что на ней лежит.
import { B, C, kartFigury, listFigury, telo } from './razvertki-listy.mjs';
import { FIGURKI, kartKonusa, KOLPAKI, listKonusa, naStole, polovinka } from './konusy.mjs';
import { listikom } from './kontury.mjs';
import { P, sheet, text } from './listy.mjs';
import { listy, sobrat, svgLista } from '../../site/js/engine/razvertki.js';
import { nozhnicy } from './ukrasheniya.mjs';

export const DIR = 'site/shablony/konus-iz-bumagi/';
const { PI, sin, cos, hypot } = Math;
const na = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)];
const BEZ = { dno: false };
let nomer = 900;

/* ---------- Белые конусы готовых размеров ---------- */
const TSV = ['#ffa3b4', '#ffc56b', '#ffe07a', '#a9dca1', '#93d3f2', '#c9b8f4'];
const belyy = (d, h, o = BEZ) => ['gotovye', `konus-${d}-na-${h}${o.dno === false ? '' : '-s-dnom'}`, () => listFigury('konus', { d: d * 10, h: h * 10 }, B, o), () => kartFigury('konus', { d: d * 10, h: h * 10 }, C, { ...o, cvet: TSV[(d + h) % 6] }), `${d} × ${h} см${o.dno === false ? '' : ', с дном'}`, `Шаблон конуса: ширина ${d} см, высота ${h} см${o.dno === false ? '' : ', с дном и зубчиками'}`];
const useknut = (d, d2, h, name, id) => ['usechennye', id, () => listFigury('uskonus', { d, d2, h }, B), () => kartFigury('uskonus', { d, d2, h }, C), name, `Развёртка усечённого конуса: диаметры ${d / 10} и ${d2 / 10} см, высота ${h / 10} см`.replaceAll('.', ',')];
const dvaLista = (d, h) => [1, 2].flatMap((n) => listy(polovinka(d, h).chert, { sRazmerami: false, podpis: `Конус ${d / 10} × ${h / 10} см, половина ${n} из 2` }).map((l) => sheet({ w: l.W, h: l.H }, svgLista(l, nomer++), false)));

/** Полукруг с дугами через сантиметр: конус любой высоты, не считая. */
const vseRazmery = () => {
  const [x, y] = [148.5, 24];
  const dugi = Array.from({ length: 9 }, (_, i) => 50 + i * 10).map((r) => `<path d="M${x - r} ${y}A${r} ${r} 0 0 0 ${x + r} ${y}" fill="none" stroke="#222" stroke-width="${r === 130 ? 0.6 : 0.35}"/>${[[-1, 1.5], [1, -1.5]].map(([z]) => text(`${r / 10} см`, x + z * (r - 5.2), y + 4.6, 3.2, '')).join('')}`).join('');
  const luchi = [[90, '90°'], [120, '120°'], [150, '150°']].map(([g, t]) => { const a = PI - (g * PI) / 180; const [u, v] = na(x, y, 130, a); const [m, n] = na(x, y, 137, a); return `<path d="M${x} ${y}L${u.toFixed(2)} ${v.toFixed(2)}" stroke="#6b6b6b" stroke-width=".35" stroke-dasharray="2.400 1.800"/>${text(t, m, n + 2, 5)}`; }).join('');
  return sheet({ w: 297, h: 210 }, `${text('Конус любого размера', 148.5, 15.5, 7.4)}<path d="M${x - 130} ${y}H${x + 130}" stroke="#222" stroke-width=".6"/>${dugi}${luchi}${text('180°', x + 137.5, y + 1.6, 5)}${text('Дуга показывает длину конуса от вершины до края. Вырежьте по своей дуге, потом сверните край к нужному углу.', 148.5, 171, 4.6, '')}${text('Угол 180°: ширина конуса равна его длине. 120°: две трети длины. 90°: половина длины.', 148.5, 179, 4.6, '')}${text('Для клея оставьте полоску в 1 см за пунктиром.', 148.5, 187, 4.6, '')}`);
};

/* ---------- Задачи ---------- */
const ZADACHI = [
  [['Радиус основания конуса 3 см, образующая 9 см.', 'Найдите угол сектора в развёртке.'], '360° × 3 : 9 = 120°'],
  [['Радиус основания 5 см, высота 12 см.', 'Найдите образующую и угол сектора.'], 'Образующая 13 см (5² + 12² = 13²), угол 360° × 5 : 13 ≈ 138,5°'],
  [['Сектор с углом 90° и радиусом 16 см свернули в конус.', 'Какой радиус у основания?'], '16 × 90 : 360 = 4 см'],
  [['Полукруг радиусом 10 см свернули в конус.', 'Найдите диаметр основания и угол между образующими в осевом сечении.'], 'Диаметр 10 см. Сечение: треугольник со сторонами 10, 10 и 10 см, угол 60°'],
  [['Радиус основания 3 см, высота 4 см.', 'Найдите площадь всей поверхности. Число π примите за 3,14.'], 'Образующая 5 см. S = π × 3 × 5 + π × 3² = 24π ≈ 75,4 см²'],
  [['Начертите развёртку конуса: радиус основания 2 см, образующая 6 см.', 'Сколько градусов в секторе?'], 'Сектор радиусом 6 см с углом 120° и круг радиусом 2 см'],
];
const zadachi = (otvet) => sheet(P, text(otvet ? 'Развёртка конуса: ответы' : 'Развёртка конуса: шесть задач', 105, 18, 7.4) + ZADACHI.map(([l, o], i) => {
  const y = otvet ? 34 + i * 40 : 32 + i * 39;
  const levo = (t, dy, size = 4.6, st = '') => `<text x="24" y="${y + dy}" class="" style="font-size:${size}px;text-anchor:start${st}">${t}</text>`;
  return `<text x="14" y="${y + 1}" class="b" style="font-size:7px;text-anchor:start">${i + 1}</text>${l.map((t, j) => levo(t, j * 6.4)).join('')}${otvet ? levo(o, 14.5, 4.6, ';font-weight:700;fill:#b30062') : `<path d="M24 ${y + 17}H196M24 ${y + 26}H196" stroke="#b9b9b9" stroke-width=".35"/>`}`;
}).join(''));

/* ---------- Как сделать: картинки шагов ---------- */
const fon = (inner) => `<rect width="100" height="100" fill="#fff"/>${inner}`;
const LIST = '#ffd95a';
const strelka = (d, x, y, a) => `<path d="${d}" fill="none" stroke="#e5007d" stroke-width="1.6" stroke-linecap="round"/><path d="M-3.600 -2.600L0 0L-3.600 2.600" transform="translate(${x} ${y}) rotate(${a})" fill="none" stroke="#e5007d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const cirkul = (x1, y1, x2, y2, h = 34) => { const [x, y] = [(x1 + x2) / 2, Math.min(y1, y2) - h]; return `<g stroke="#222" stroke-linecap="round" stroke-linejoin="round"><path d="M${x} ${y}L${x1} ${y1}M${x} ${y}L${x2} ${y2}" stroke-width="3.4"/><path d="M${x} ${y}L${x1} ${y1}M${x} ${y}L${x2} ${y2}" stroke="#b9c4d0" stroke-width="2"/><path d="M${x} ${y}v-7" stroke-width="3"/><circle cx="${x}" cy="${y}" r="3.400" fill="#4a86c8" stroke-width=".7"/></g>`; };
/** Карандаш, грифель в точке x, y; a — наклон. */
/** Карандаш остриём в точке. */
export const karandash = (x, y, a, k = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a}) scale(${k})" stroke="#222" stroke-width=".7" stroke-linejoin="round"><path d="M-3 -8V-36H3V-8Z" fill="#e5484d"/><path d="M-1 -8V-36H1V-8Z" fill="#ff9a9d" stroke="none"/><path d="M-3 -36V-39.500Q0 -42 3 -39.500V-36Z" fill="#ffb0c4"/><path d="M0 0L-3 -8H3Z" fill="#f7dcb4"/><path d="M0 0L-1.100 -3H1.100Z" fill="#222"/></g>`;
const skotch = (x, y, a) => `<rect x="-7" y="-2.600" width="14" height="5.200" transform="translate(${x} ${y}) rotate(${a})" fill="#bfe3f5" fill-opacity=".9" stroke="#222" stroke-width=".5"/>`;
/** Целый лист А4, который сворачивают с угла: полоски конуса дотянуты до краёв листа. */
const kulyok = () => {
  const net = sobrat('konus', { d: 100, h: 50 * Math.sqrt(15) }, BEZ); // прямой угол листа: 360° × 1/4
  const list = net.G.slice(0, net.gladko);
  const v = list[0].p.find((q) => list[1].p.some((z) => hypot(z[0] - q[0], z[1] - q[1]) < 0.01) && list[9].p.some((z) => hypot(z[0] - q[0], z[1] - q[1]) < 0.01));
  const krainiy = PI / 4; // угол листа смотрит вверх, стороны расходятся на 45° от середины
  const G = net.G.map((g, i) => (i >= net.gladko ? g : { ...g, p: g.p.map(([x, y]) => {
    const r = hypot(x - v[0], y - v[1]);
    if (r < 0.01) return [x, y];
    const a = Math.atan2(y - v[1], x - v[0]) - PI / 2 + krainiy; // 0 … 90° от одной стороны до другой
    const k = Math.min(210 / Math.max(cos(a), 1e-6), 297 / Math.max(sin(a), 1e-6));
    return [v[0] + ((x - v[0]) * k) / r, v[1] + ((y - v[1]) * k) / r];
  }) }));
  return { ...net, G, osnova: net.G };
};
const shagKulyok = () => {
  const net = kulyok();
  const k = sobrat('konus', { d: 100, h: 190 }, BEZ);
  return [
    fon(`${telo(net, 6, 4, 88, 92, { t: 0, yaw: 0, pitch: 0, cvet: LIST })}${strelka('M20 34Q34 52 52 52', 52, 52, 0)}`),
    fon(telo(net, 6, 4, 88, 92, { t: 0.62, yaw: 0, pitch: 8, cvet: LIST })),
    fon(`${telo(net, 6, 4, 88, 92, { yaw: 180, pitch: 8, cvet: LIST })}${skotch(50, 52, 78)}`),
    fon(`${telo(k, 12, 4, 76, 90, { yaw: 0, pitch: 10, cvet: LIST })}${nozhnicy(78, 85, 170, 0.5)}`),
  ];
};
const shagPolukrug = () => {
  const net = sobrat('konus', { d: 148.5, h: 148.5 * Math.sqrt(3) / 2 }, BEZ);
  const polukrug = 'M5 20H95A45 45 0 0 1 5 20Z';
  const listA4 = '<rect x="5" y="20" width="90" height="63.600" fill="#0000001a" transform="translate(1.500 1.500)"/><rect x="5" y="20" width="90" height="63.600" fill="#fff" stroke="#222" stroke-width=".7"/>';
  const [px, py] = na(50, 20, 45, PI * 0.36);
  return [
    fon(`${listA4}<path d="${polukrug}" fill="none" stroke="#222" stroke-width=".6" stroke-dasharray="2.600 2"/><path d="M95 20A45 45 0 0 1 ${px.toFixed(1)} ${py.toFixed(1)}" fill="none" stroke="#222" stroke-width="1"/><path d="M50 20L${px.toFixed(1)} ${py.toFixed(1)}" stroke="#e5007d" stroke-width="1"/><circle cx="50" cy="20" r="1.800" fill="#e5007d"/>${karandash(px, py, 28)}`),
    fon(`<path d="${polukrug}" fill="${LIST}" stroke="#222" stroke-width=".8" stroke-linejoin="round" transform="translate(0 10)"/>${nozhnicy(80, 66, 214, 0.62)}`),
    fon(telo(net, 6, 8, 88, 84, { t: 0.66, yaw: 0, pitch: 8, cvet: LIST })),
    fon(`${telo(net, 10, 8, 80, 84, { yaw: 0, pitch: 10, cvet: LIST })}<path d="M50 14L46 86" stroke="#222" stroke-width=".7" stroke-dasharray="2 1.600"/>${skotch(48.500, 44, 92)}`),
  ];
};
const shagRazmer = () => {
  const net = sobrat('konus', { d: 60, h: 80 }, BEZ);
  const ugol = 126.4; // 360 × 3 : 8,54
  const O = [50, 14];
  const R = 48;
  const [a, b] = [90 - ugol / 2, 90 + ugol / 2].map((g) => (g * PI) / 180);
  const [A, Z] = [na(...O, R, a), na(...O, R, b)];
  const t = (s, x, y, size = 6, cv = '#222') => `<text x="${x}" y="${y}" font-size="${size}" fill="${cv}" text-anchor="middle" font-family="PT Sans, Arial" font-weight="700">${s}</text>`;
  const f = (p) => p.map((v) => v.toFixed(1)).join(' ');
  const sektor = `M${f(O)}L${f(A)}A${R} ${R} 0 0 1 ${f(Z)}Z`;
  const m = 33;
  const [mA, mZ] = [na(...O, m, a), na(...O, m, b)];
  const klapan = `M${f(Z)}L${f(na(...O, R - 5, b + 0.11))}L${f(na(...O, 14, b + 0.32))}L${f(na(...O, 8, b))}`;
  return [
    fon(`${telo(net, 10, 4, 80, 90, { yaw: 0, pitch: 12, cvet: '#ffe9a3' })}<path d="M50 6.500V84M50 84H80.500M50 79H55V84" fill="none" stroke="#e5007d" stroke-width="1.100"/><path d="M50 6.500L80.500 84" stroke="#0a7ea8" stroke-width="1.800"/>${t('8', 45, 52, 8, '#b30062')}${t('3', 66, 82, 8, '#b30062')}${t('8,5', 77, 42, 8, '#0a7ea8')}`),
    fon(`<path d="M${f(na(...O, R, 0.12))}A${R} ${R} 0 0 1 ${f(na(...O, R, PI - 0.12))}" fill="none" stroke="#222" stroke-width=".9"/><path d="M${f(O)}L${f(na(...O, R, PI * 0.38))}" stroke="#0a7ea8" stroke-width="1.200"/>${t('8,5 см', 44, 42, 6.5, '#0a7ea8')}<circle cx="${O[0]}" cy="${O[1]}" r="1.600" fill="#222"/>${karandash(...na(...O, R, PI * 0.38), 28)}`),
    fon(`<path d="M${f(na(...O, R, 0.12))}A${R} ${R} 0 0 1 ${f(na(...O, R, PI - 0.12))}" fill="none" stroke="#222" stroke-width=".7"/><path d="${sektor}" fill="#fff3b0" stroke="#222" stroke-width="1" stroke-linejoin="round"/><path d="M${f(mA)}A${m} ${m} 0 0 1 ${f(mZ)}" fill="none" stroke="#e5007d" stroke-width="1.300"/>${Array.from({ length: 13 }, (_, i) => { const u = a + ((b - a) * i) / 12; return `<path d="M${f(na(...O, m - 2, u))}L${f(na(...O, m + 2, u))}" stroke="#e5007d" stroke-width=".7"/>`; }).join('')}${t('126°', 50, 40, 9, '#b30062')}`),
    fon(`<path d="${klapan}" fill="#fff" stroke="#222" stroke-width=".8" stroke-linejoin="round"/><path d="${sektor}" fill="#fff3b0" stroke="#222" stroke-width="1" stroke-linejoin="round"/>${t('клей', 15, 17, 6, '#b30062')}${nozhnicy(76, 74, 222, 0.6)}`),
  ];
};

/* ---------- Что на странице ---------- */
const s = (razdel, l, pref) => Object.entries(l).flatMap(([id, k]) => [false, true].map((chb) => [razdel, `${pref}${id}${chb ? '-raskraska' : ''}`, () => listKonusa(k, chb), () => kartKonusa(k, chb), `${k.imya}${chb ? ', раскраска' : ''}`, `${k.imya} из бумаги, из конуса: шаблон${chb ? ', раскраска' : ''}`]));
export const SPISOK = [
  ...[[5, 10], [6, 15], [7, 20], [6, 25], [8, 15], [10, 10], [10, 15], [10, 18], [12, 17], [14, 12]].map(([d, h]) => belyy(d, h)),
  ['gotovye', 'konus-12-na-25', () => dvaLista(120, 250), () => kartFigury('konus', { d: 120, h: 250 }, C, BEZ), '12 × 25 см, два листа', 'Шаблон большого конуса 12 на 25 см из двух половинок'],
  belyy(6, 8, {}), belyy(8, 15, {}),
  ['gotovye', 'konus-lyubogo-razmera', () => [vseRazmery()], () => listikom(vseRazmery()), 'Любой размер, дуги', 'Шаблон для конуса любого размера: полукруг с дугами через сантиметр'],
  ...s('figurki', FIGURKI, 'konus-'),
  ...s('kolpaki', KOLPAKI, 'kolpak-'),
  useknut(75, 50, 90, 'Стаканчик 7,5 и 5 × 9 см', 'usechennyy-konus-stakan'),
  useknut(80, 40, 60, 'Диаметры 8 и 4, высота 6 см', 'usechennyy-konus-8-4-6'),
  useknut(60, 30, 80, 'Диаметры 6 и 3, высота 8 см', 'usechennyy-konus-6-3-8'),
  ['zadachi', 'zadachi-razvertka-konusa', () => [zadachi(false), zadachi(true)], () => listikom(zadachi(false)), 'Шесть задач с ответами', 'Задачи на развёртку конуса, на втором листе ответы'],
];
export const SHAGI = [['kulyok', shagKulyok], ['polukrug', shagPolukrug], ['po-razmeram', shagRazmer]];

/** Большая картинка: фигурки и колпаки на столе. */
const stol = () => {
  const ten = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.17}" fill="#00000022"/>`;
  const f = (k, x, y, w, h) => `${ten(x + w / 2 + 5, y + h - 5, w * 0.46)}${naStole(k, x, y, w, h, { pitch: 12 })}`;
  const l = listKonusa(FIGURKI.pingvin, false)[0].replace('<svg', '<svg x="0" y="0"').replace(/width="297mm" height="210mm"/, 'width="150" height="106"');
  return `<rect width="540" height="360" fill="#e7f0ea"/>${[70, 140, 210, 280, 350].map((y) => `<path d="M0 ${y}H540" stroke="#d5e3da" stroke-width="1.500"/>`).join('')}
<g transform="translate(18 26) rotate(-5)"><rect x="4" y="5" width="150" height="106" fill="#0000001c"/><rect width="150" height="106" fill="#fff" stroke="#222"/>${l}</g>
${f(KOLPAKI.zvezdochyot, 188, 8, 92, 190)}${f(KOLPAKI.goroshek, 284, 50, 110, 150)}${f(KOLPAKI.poloski, 404, 36, 118, 162)}
${f(FIGURKI.pingvin, 12, 168, 104, 172)}${f(FIGURKI.sova, 120, 184, 100, 160)}${f(FIGURKI.snegovik, 224, 172, 102, 172)}${f(FIGURKI.cyplyonok, 330, 196, 92, 150)}${f(FIGURKI.gnom, 426, 172, 104, 172)}`;
};
export const SCENA = ['konus-iz-bumagi', stol];

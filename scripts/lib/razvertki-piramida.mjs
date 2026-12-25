// Страница «Пирамида из бумаги»: что на ней лежит.
import { B, C, cherch, kartFigury, klej, linejka, listFigury, ruchka, telo } from './razvertki-listy.mjs';
import { kartPiramidy, listPiramidy, naStole, PIRAMIDKI } from './piramidy.mjs';
import { listikom } from './kontury.mjs';
import { P, sheet, text } from './listy.mjs';
import { pary, slozhit, sobrat } from '../../site/js/engine/razvertki.js';
import { karandash } from './razvertki-konus.mjs';
import { nozhnicy } from './ukrasheniya.mjs';

export const DIR = 'site/shablony/piramida-iz-bumagi/';
const { PI, sin, cos, sqrt, acos, hypot } = Math;
const f = (v) => Number(v.toFixed(2));
const pari = (n) => Array.from({ length: n }, (_, i) => i);
const TSV = ['#ffa3b4', '#ffc56b', '#ffe07a', '#a9dca1', '#93d3f2', '#c9b8f4'];
const ZHYOLTYY = '#ffd95a';

/* ---------- Белые пирамиды готовых размеров ---------- */
const SLOVO = { 3: ['treugolnaya', 'Треугольная'], 4: ['chetyryohugolnaya', 'Четырёхугольная'], 5: ['pyatiugolnaya', 'Пятиугольная'], 6: ['shestiugolnaya', 'Шестиугольная'], 8: ['vosmiugolnaya', 'Восьмиугольная'] };
const razdel = (n) => (n < 5 ? SLOVO[n][0] : 'mnogougolnye');
const imyaf = (v) => String(v).replace('.', '_');
const rus = (v) => String(v).replace('.', ',');
const belaya = (n, a, h, vid = {}) => [razdel(n), `${SLOVO[n][0]}-piramida-${imyaf(a)}-na-${imyaf(h)}`, () => listFigury('piramida', { n, a: a * 10, h: h * 10 }, B), () => kartFigury('piramida', { n, a: a * 10, h: h * 10 }, C, { cvet: TSV[Math.round(a + h + n) % 6], vid: { vniz: true, ...vid } }), n < 5 ? `Сторона ${rus(a)}, высота ${rus(h)} см` : `${SLOVO[n][1]}, ${rus(a)} и ${rus(h)} см`, `Развёртка: ${SLOVO[n][1].toLowerCase()} пирамида, сторона основания ${rus(a)} см, высота ${rus(h)} см`];
const tetra = (a) => ['treugolnaya', `tetraedr-${a}-cm`, () => listFigury('tetraedr', { a: a * 10 }, B), () => kartFigury('tetraedr', { a: a * 10 }, C, { cvet: TSV[a % 6], vid: { vniz: true } }), `Тетраэдр, все рёбра ${a} см`, `Развёртка тетраэдра, ребро ${a} см: пирамида из четырёх одинаковых треугольников`];
const us = (n, a, b, h) => ['usechennye', `usechennaya-${SLOVO[n][0]}-${imyaf(a)}-${imyaf(b)}-${imyaf(h)}`, () => listFigury('uspiramida', { n, a: a * 10, b: b * 10, h: h * 10 }, B), () => kartFigury('uspiramida', { n, a: a * 10, b: b * 10, h: h * 10 }, C, { cvet: TSV[(a + n) % 6], vid: { vniz: true } }), `${SLOVO[n][1]}, ${rus(a)} и ${rus(b)}, высота ${rus(h)} см`, `Развёртка усечённой пирамиды: ${SLOVO[n][1].toLowerCase()}, стороны ${rus(a)} и ${rus(b)} см, высота ${rus(h)} см`];

/* ---------- Раскладки квадратной пирамиды для задания «сложится ли» ---------- */
/** Грани: 0 — квадрат, 1…4 — треугольники. k — [к какой грани, к какому её ребру]; рёбра квадрата по кругу, у треугольника 1 правое, 2 левое. */
function figura(k, { a = 40, b = 46 } = {}) {
  const H = sqrt(b * b - (a * a) / 4);
  const G = [{ p: [[0, 0], [a, 0], [a, a], [0, a]], petlya: null }];
  const naDne = PI - acos(a / 2 / H); // от плоскости дна до боковой грани
  const mezhdu = acos((a / 2 / H) ** 2); // между соседними боковыми гранями: по их нормалям
  k.forEach(([otec, r]) => {
    const p0 = G[otec].p;
    const [A, B2] = [p0[r], p0[(r + 1) % p0.length]];
    // Новая грань с другой стороны ребра: основание к квадрату, боковой стороной к треугольнику
    const [ux, uy] = [(B2[0] - A[0]), (B2[1] - A[1])];
    const l = hypot(ux, uy);
    const [ex, ey] = [ux / l, uy / l];
    const [nx, ny] = [ey, -ex]; // наружу: обход по часовой стрелке при оси y вниз
    const na = (u, w) => [A[0] + ex * u + nx * w, A[1] + ey * u + ny * w];
    if (otec === 0) G.push({ p: [B2, A, na(a / 2, H)], petlya: { otec, a: A, b: B2, ug: naDne } });
    else {
      // Общая боковая сторона длиной b; вершина пирамиды — точка 2 у каждого треугольника
      const v = p0[2];
      const niz = r === 1 ? p0[1] : p0[0];
      const osn = 2 * Math.asin(a / 2 / b);
      const na2 = (q, z) => { const [x, y] = [q[0] - v[0], q[1] - v[1]]; const [c, s] = [cos(osn * z), sin(osn * z)]; return [v[0] + x * c - y * s, v[1] + x * s + y * c]; };
      const dr = na2(niz, r === 1 ? 1 : -1);
      const [x, y] = [p0[0], p0[1]];
      const ok = hypot(dr[0] - (r === 1 ? x : y)[0], dr[1] - (r === 1 ? x : y)[1]) > 1;
      const t = ok ? dr : na2(niz, r === 1 ? -1 : 1);
      G.push({ p: r === 1 ? [niz, t, v] : [t, niz, v], petlya: { otec, a: A, b: B2, ug: mezhdu } });
    }
  });
  return { G };
}
const FIGURY6 = [
  [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 1], [2, 1], [3, 1]],
  [[0, 0], [0, 2], [1, 1], [2, 1]],
  [[0, 0], [1, 1], [1, 2], [0, 2]],
  [[0, 0], [0, 1], [1, 1], [0, 2]],
  [[0, 0], [1, 1], [2, 1], [0, 3]],
  [[0, 0], [1, 1], [0, 1], [0, 3]],
  [[0, 0], [1, 2], [0, 1], [0, 2]],
];
/** Складывается ли: у каждого ребра должна найтись пара. */
export const skladyvaetsya = (k) => { const { G } = figura(k); const S = slozhit(G, 1); return S.every((p, i) => S.every((q, j) => i >= j || p.some((x) => !q.some((y) => hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 0.5)))) && pary(G).bezPary === 0; };
export const SLOZHITSYA = FIGURY6;
const slozhitsya = (otvet) => sheet(P, text('Сложится ли пирамида?', 105, 17, 7.6) + text(otvet ? 'Ответы: из зелёных пирамида выйдет, у серых два треугольника лягут на одно место' : 'Поставьте «да» под теми, из которых выйдет пирамида', 105, 25.5, 4.4, '') + FIGURY6.map((k, i) => {
  const [x, y] = [9 + (i % 2) * 98, 31 + Math.floor(i / 2) * 61];
  const da = skladyvaetsya(k);
  return `<rect x="${x}" y="${y}" width="94" height="58" rx="2" fill="#fff" stroke="#bbb" stroke-width=".4"/>${text(String(i + 1), x + 6, y + 8, 5)}${telo(figura(k), x + 14, y + 3, 66, 44, { t: 0, yaw: 0, pitch: 0, cvet: !otvet ? '#ffffff' : da ? '#bfe6b3' : '#cfcfcf' })}${otvet ? text(da ? 'да' : 'нет', x + 47, y + 54, 5, 'b') : `<path d="M${x + 37} ${y + 54.5}h20" stroke="#888" stroke-width=".35"/>`}`;
}).join(''));

/* ---------- Начертить самому по клеткам ---------- */
const setka = (x, y, n, m) => `<path d="${pari(n * 2 + 1).map((i) => `M${x + i * 5} ${y}v${m * 10}`).join('')}${pari(m * 2 + 1).map((i) => `M${x} ${y + i * 5}h${n * 10}`).join('')}" stroke="#b9d3e6" stroke-width=".25"/><path d="${pari(n + 1).map((i) => `M${x + i * 10} ${y}v${m * 10}`).join('')}${pari(m + 1).map((i) => `M${x} ${y + i * 10}h${n * 10}`).join('')}" stroke="#8fb6d3" stroke-width=".3"/>`;
const nachertite = (otvet) => {
  const [X, Y] = [15, 47];
  const [a, b, c, d] = [[60, 60], [120, 60], [120, 120], [60, 120]].map(([x, y]) => [X + x, Y + y]);
  const tr = [[a, b, [X + 90, Y + 10]], [b, c, [X + 170, Y + 90]], [c, d, [X + 90, Y + 170]], [d, a, [X + 10, Y + 90]]];
  const pt = (l) => `M${l.map((q) => q.join(' ')).join('L')}`;
  /** Клапан вдоль ребра p–q наружу от точки o. */
  const klap = (p, q, o) => { const l = hypot(q[0] - p[0], q[1] - p[1]); const e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; let n = [-e[1], e[0]]; if ((o[0] - p[0]) * n[0] + (o[1] - p[1]) * n[1] > 0) n = [-n[0], -n[1]]; const z = (u, w) => [f(p[0] + e[0] * u + n[0] * w), f(p[1] + e[1] * u + n[1] * w)]; return `<path d="${pt([p, z(7, 7), z(l - 7, 7), q])}" fill="${otvet ? '#fff' : 'none'}" stroke="#222" stroke-width=".6"/>`; };
  const centr = [X + 90, Y + 90];
  return sheet(P, `${text(otvet ? 'Начертите пирамиду: ответ' : 'Начертите развёртку пирамиды', 105, 17, 7.4)}${text(otvet ? 'Все четыре треугольника одинаковые. Клапаны стоят на одной стороне каждого.' : 'Основание и одна грань готовы: сторона 6 см, высота треугольника 5 см.', 105, 27, 4.8, '')}${text(otvet ? 'Высота готовой пирамиды 4 см: 5² = 4² + 3².' : 'Дочертите ещё три таких же треугольника и клапаны. Вырежьте и склейте.', 105, 34.5, 4.8, '')}${setka(X, Y, 18, 23)}
${otvet ? tr.map(([p, q, v]) => klap(v, q, p)).join('') : ''}<path d="${pt([a, b, c, d])}Z" fill="${otvet ? 'none' : '#fff3b0'}" stroke="#222" stroke-width=".8"/><path d="${pt(tr[0])}Z" fill="${otvet ? 'none' : '#fff3b0'}" stroke="#222" stroke-width=".8"/>${otvet ? tr.slice(1).map((t) => `<path d="${pt(t)}Z" fill="#dff3d0" stroke="#222" stroke-width=".8"/>`).join('') : ''}${text('6 см', centr[0], Y + 116, 5.4, '')}${otvet ? '' : `<path d="M${X + 90} ${Y + 11}V${Y + 60}" stroke="#e5007d" stroke-width=".7" stroke-dasharray="2.400 1.600"/>${text('5 см', X + 99, Y + 44, 5.4, '')}`}`);
};

/* ---------- Задачи ---------- */
const ZADACHI = [
  [['Сторона основания правильной четырёхугольной пирамиды 6 см, высота 4 см.', 'Найдите апофему и площадь всей поверхности.'], 'Апофема 5 см (3² + 4² = 5²). S = 6² + 4 × (6 × 5 : 2) = 96 см²'],
  [['Все рёбра треугольной пирамиды по 4 см.', 'Из чего состоит развёртка? Найдите её площадь.'], 'Четыре равносторонних треугольника. S = 4² × √3 ≈ 27,7 см²'],
  [['Развёртка боковой поверхности: шесть равных треугольников, каждый 10 см².', 'Какая это пирамида и какая у неё боковая поверхность?'], 'Правильная шестиугольная, 6 × 10 = 60 см²'],
  [['Квадрат со стороной 10 см и четыре треугольника с высотой 13 см.', 'Найдите высоту пирамиды и её объём.'], 'Высота 12 см (13² − 5² = 12²). V = 10² × 12 : 3 = 400 см³'],
  [['Квадрат и четыре треугольника с высотой 3 см. Сторона квадрата 6 см.', 'Выйдет ли из такой развёртки пирамида?'], 'Нет: высота треугольника равна половине стороны, грани лягут плоско'],
  [['Модель пирамиды Хеопса сделали со стороной 9,2 см.', 'Настоящая сторона 230 м. Какой масштаб и сколько метров в 1 см?'], '230 м = 23 000 см. 23 000 : 9,2 = 2500. Масштаб 1 : 2500, в 1 см 25 м'],
];
const zadachi = (otvet) => sheet(P, text(otvet ? 'Развёртка пирамиды: ответы' : 'Развёртка пирамиды: шесть задач', 105, 18, 7.4) + ZADACHI.map(([l, o], i) => {
  const y = otvet ? 34 + i * 40 : 32 + i * 39;
  const levo = (t, dy, st = '') => `<text x="24" y="${y + dy}" class="" style="font-size:4.500px;text-anchor:start${st}">${t}</text>`;
  return `<text x="14" y="${y + 1}" class="b" style="font-size:7px;text-anchor:start">${i + 1}</text>${l.map((t, j) => levo(t, j * 6.4)).join('')}${otvet ? levo(o, 14.5, ';font-weight:700;fill:#b30062') : `<path d="M24 ${y + 17}H196M24 ${y + 26}H196" stroke="#b9b9b9" stroke-width=".35"/>`}`;
}).join(''));

/* ---------- Как сделать: картинки шагов ---------- */
const fon = (inner) => `<rect width="100" height="100" fill="#fff"/>${inner}`;
const t = (s, x, y, size = 6, cv = '#222') => `<text x="${x}" y="${y}" font-size="${size}" fill="${cv}" text-anchor="middle" font-family="PT Sans, Arial" font-weight="700">${s}</text>`;
const strelka = (d, x, y, a) => `<path d="${d}" fill="none" stroke="#e5007d" stroke-width="1.6" stroke-linecap="round"/><path d="M-3.600 -2.600L0 0L-3.600 2.600" transform="translate(${x} ${y}) rotate(${a})" fill="none" stroke="#e5007d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const shagShablon = () => {
  const net = sobrat('piramida', { n: 4, a: 50, h: 60 });
  return [
    fon(`${cherch(net, ZHYOLTYY, 0.36, 12, -4)}${nozhnicy(80, 24, 140, 0.62)}`),
    fon(`${cherch(net, ZHYOLTYY, 0.36, 12, -4)}${linejka(6, 53, 0, 88)}${ruchka(60, 52, 24)}`),
    fon(`${telo(net, 8, 14, 66, 72, { t: 0.62, yaw: -26, pitch: 20, cvet: ZHYOLTYY })}${klej(86, 34, 24)}`),
    fon(`<ellipse cx="52" cy="86" rx="38" ry="6" fill="#0000001c"/>${telo(net, 8, 8, 84, 84, { pitch: 16, cvet: ZHYOLTYY })}`),
  ];
};
/** Квадрат, разрезанный от угла до середины: четыре треугольника, крайний заходит под первый. */
const izKvadrata = () => {
  const [A, Bb, Cc, D, O] = [[0, 0], [100, 0], [100, 100], [0, 100], [50, 50]];
  const g = (p, petlya, o) => ({ p, petlya, ...o });
  const G = [g([A, Bb, O], null), g([Bb, Cc, O], { otec: 0, a: Bb, b: O, ug: PI / 2 }), g([Cc, D, O], { otec: 1, a: Cc, b: O, ug: PI / 2 }), g([D, A, O], { otec: 2, a: D, b: O, ug: PI / 2 }, { za: [0, 1] })];
  const niz = [50, 100 + 50 * sqrt(3)];
  // Дна нет: ставим по трём граням и воображаемому дну, четвёртая лежит на первой
  return { G, niz: 3, osnova: [...G.slice(0, 3), g([D, Cc, niz], { otec: 2, a: Cc, b: D, ug: PI - acos(1 / sqrt(3)) })] };
};
const shagKvadrat = () => {
  const net = izKvadrata();
  const o = { cvet: ZHYOLTYY, vniz: true };
  const kv = '<rect x="13" y="13" width="76" height="76" fill="#0000001a"/><rect x="11" y="11" width="76" height="76" fill="#ffd95a" stroke="#222" stroke-width=".8"/>';
  return [
    fon(`${kv}<path d="M11 11L87 87M87 11L11 87" stroke="#222" stroke-width=".9" stroke-dasharray="3 2.200"/>`),
    fon(`${kv}<path d="M49 49L87 87M87 11L11 87" stroke="#222" stroke-width=".9" stroke-dasharray="3 2.200"/><path d="M11 11L49 49" stroke="#e5007d" stroke-width="1.500"/>${nozhnicy(20, 20, 45, 0.6)}`),
    fon(telo(net, 8, 6, 84, 84, { ...o, t: 0.6, yaw: 14, pitch: 18 })),
    fon(`<ellipse cx="52" cy="82" rx="40" ry="6" fill="#0000001c"/>${telo(net, 6, 6, 88, 80, { ...o, yaw: 14, pitch: 18 })}`),
  ];
};
/** Полоска 2a × h (без краёв, которые зажимают), из которой сминается тетраэдр, как пакетик со сливками. */
const izPoloski = () => {
  const [a, h] = [100, 50 * sqrt(3)];
  const ug = PI - acos(1 / 3);
  const N = (x) => [x * a, h];
  const V = (x) => [x * a, 0];
  const G = [
    { p: [V(0.5), V(1.5), N(1)], petlya: null },
    { p: [N(0), V(0.5), N(1)], petlya: { otec: 0, a: V(0.5), b: N(1), ug } },
    { p: [V(0), V(0.5), N(0)], petlya: { otec: 1, a: V(0.5), b: N(0), ug } },
    { p: [N(1), V(1.5), N(2)], petlya: { otec: 0, a: V(1.5), b: N(1), ug } },
    { p: [V(1.5), V(2), N(2)], petlya: { otec: 3, a: V(1.5), b: N(2), ug } },
  ];
  return { G, niz: 1 };
};
const shagPaket = () => {
  const [z, ch] = [ZHYOLTYY, 'stroke="#222" stroke-width=".9" stroke-linejoin="round"'];
  const ten = '<ellipse cx="50" cy="88" rx="30" ry="4.500" fill="#0000001c"/>';
  return [
    fon(`<rect x="5" y="32" width="90" height="38" fill="#0000001a" transform="translate(1.500 1.500)"/><rect x="5" y="32" width="90" height="38" fill="${z}" ${ch}/><path d="M89 32V70" stroke="#222" stroke-width=".8" stroke-dasharray="2.600 2"/>${t('21 см', 47, 27, 7)}<text transform="translate(14 51) rotate(-90)" font-size="7" text-anchor="middle" font-family="PT Sans, Arial" font-weight="700" fill="#222">10 см</text><text transform="translate(93.500 51) rotate(-90)" font-size="4.600" text-anchor="middle" font-family="PT Sans, Arial" fill="#b30062">клей</text>`),
    fon(`${ten}<path d="M27 22V84A23 6 0 0 0 73 84V22Z" fill="${z}" ${ch}/><ellipse cx="50" cy="22" rx="23" ry="7" fill="#f3f0e6" ${ch}/><path d="M58 28.500V89.500" stroke="#222" stroke-width=".7" stroke-dasharray="2.400 1.800"/>${strelka('M12 34Q8 56 20 66', 20, 66, 40)}`),
    fon(`${ten}<path d="M29 20L14 82H86L71 20Z" fill="${z}" ${ch}/><ellipse cx="50" cy="20" rx="21" ry="7" fill="#f3f0e6" ${ch}/><path d="M14 82H86V88H14Z" fill="#ffe9a3" ${ch}/><path d="M44 85h12" stroke="#5a6472" stroke-width="1.800" stroke-linecap="round"/>${strelka('M8 72V60', 8, 60, -90)}${strelka('M92 72V60', 92, 60, -90)}`),
    fon(`<ellipse cx="50" cy="84" rx="38" ry="6" fill="#0000001c"/>${telo(izPoloski(), 8, 8, 84, 80, { yaw: -30, pitch: 14, cvet: z, vniz: true })}`),
  ];
};
/** Чертёж циркулем: дуга радиусом в боковое ребро, на ней засечки по стороне основания. */
const shagCirkul = () => {
  const O = [50, 30];
  const [R, st] = [44, 31.43]; // ребро 7 см, сторона 5 см
  const ug = 2 * Math.asin(st / 2 / R);
  const na = (a, r = R) => [O[0] + r * cos(a), O[1] + r * sin(a)];
  const T = pari(5).map((i) => na(PI / 2 + (2 - i) * ug));
  const p = (q) => q.map((v) => v.toFixed(1)).join(' ');
  const dugaD = `M${p(na(PI / 2 - 2.14 * ug))}A${R} ${R} 0 0 1 ${p(na(PI / 2 + 2.14 * ug))}`;
  const veer = `M${p(O)}L${T.map(p).join('L')}Z`;
  const cirkul = ([x1, y1], [x2, y2], h) => { const [x, y] = [(x1 + x2) / 2, Math.min(y1, y2) - h]; return `<g stroke="#222" stroke-linecap="round" stroke-linejoin="round"><path d="M${x} ${y}L${x1} ${y1}M${x} ${y}L${x2} ${y2}" stroke-width="3.200"/><path d="M${x} ${y}L${x1} ${y1}M${x} ${y}L${x2} ${y2}" stroke="#b9c4d0" stroke-width="1.900"/><path d="M${x} ${y}v-6" stroke-width="2.800"/><circle cx="${x}" cy="${y}" r="3" fill="#4a86c8" stroke-width=".7"/></g>`; };
  const net = sobrat('piramida', { n: 4, a: 50, h: 60 });
  const [m1, m2] = [T[1], T[2]];
  const vn = [(m1[0] + m2[0]) / 2 - O[0], (m1[1] + m2[1]) / 2 - O[1]];
  const l = hypot(...vn);
  const s = (q, k) => [q[0] + (vn[0] / l) * k, q[1] + (vn[1] / l) * k];
  /** Клапан вдоль ребра наружу от точки o. */
  const klapan = (a, b, o) => { const d = hypot(b[0] - a[0], b[1] - a[1]); const e = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; let n = [-e[1], e[0]]; if ((o[0] - a[0]) * n[0] + (o[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]]; const z = (u) => [a[0] + e[0] * u + n[0] * 6, a[1] + e[1] * u + n[1] * 6]; return `<path d="M${p(a)}L${p(z(5))}L${p(z(d - 5))}L${p(b)}Z" fill="#fff" stroke="#222" stroke-width=".9" stroke-linejoin="round"/>`; };
  const kvadrat = [T[1], T[2], s(T[2], st), s(T[1], st)];
  return [
    fon(`<ellipse cx="50" cy="88" rx="36" ry="5" fill="#0000001c"/>${telo(net, 8, 4, 84, 88, { pitch: 12, cvet: '#ffe9a3', yaw: -32 })}${t('5 см', 72, 92, 7, '#b30062')}${t('7 см', 82, 42, 7, '#0a7ea8')}${t('6 см', 39, 60, 7, '#222')}<path d="M50 11V76" stroke="#222" stroke-width=".8" stroke-dasharray="2.400 1.800"/>`),
    fon(`<path d="${dugaD}" fill="none" stroke="#222" stroke-width=".9"/><path d="M${p(O)}L${p(na(PI * 0.4))}" stroke="#0a7ea8" stroke-width="1.200"/>${t('7 см', 44, 52, 7, '#0a7ea8')}<circle cx="${O[0]}" cy="${O[1]}" r="1.600" fill="#222"/>${karandash(...na(PI * 0.4), 24)}`),
    fon(`<path d="${veer}" fill="#fff3b0" stroke="#222" stroke-width=".9" stroke-linejoin="round"/>${[1, 2, 3].map((i) => `<path d="M${p(O)}L${p(T[i])}" stroke="#222" stroke-width=".8" stroke-dasharray="2.600 2"/>`).join('')}<path d="${dugaD}" fill="none" stroke="#222" stroke-width=".6"/>${T.map((q) => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="1.700" fill="#e5007d"/>`).join('')}${cirkul(T[2], T[1], 34)}${t('5 см', 73, 82, 7, '#b30062')}`),
    fon(`<g transform="translate(6 -16) scale(.88)">${klapan(T[0], O, T[1])}${kvadrat.slice(1).map((q, i) => klapan(q, kvadrat[(i + 2) % 4], T[1 + (i === 2)])).join('')}<path d="M${kvadrat.map(p).join('L')}Z" fill="#fff3b0" stroke="#222" stroke-width="1"/><path d="${veer}" fill="#fff3b0" stroke="#222" stroke-width="1" stroke-linejoin="round"/>${[1, 2, 3].map((i) => `<path d="M${p(O)}L${p(T[i])}" stroke="#222" stroke-width=".9" stroke-dasharray="3 2.200"/>`).join('')}<path d="M${p(T[1])}L${p(T[2])}" stroke="#fff3b0" stroke-width="1.400"/><path d="M${p(T[1])}L${p(T[2])}" stroke="#222" stroke-width=".9" stroke-dasharray="3 2.200"/></g>${nozhnicy(78, 78, 215, 0.6)}`),
  ];
};

/* ---------- Что на странице ---------- */
const s = Object.entries(PIRAMIDKI).flatMap(([id, k]) => [false, true].map((chb) => ['igrushki', `piramidka-${id}${chb ? '-raskraska' : ''}`, () => listPiramidy(k, chb), () => kartPiramidy(k, chb), `${k.imya}${chb ? ', раскраска' : ''}`, `${k.imya} из бумаги: развёртка с рисунком${chb ? ', раскраска' : ''}`]));
const dva = (id, sdelat, imya, alt) => ['zadaniya', id, () => [sdelat(false), sdelat(true)], () => listikom(sdelat(false)), imya, `${alt}, на втором листе ответы`];
export const SPISOK = [
  ...[[5, 6], [6, 8], [7, 7]].map(([a, h]) => belaya(3, a, h)), belaya(3, 8, 10, { yaw: -30 }), tetra(6), tetra(8), tetra(10),
  ...[[4, 5], [5, 6], [6, 4], [6, 8], [7, 7], [8, 8], [5, 11], [9, 6]].map(([a, h]) => belaya(4, a, h)),
  belaya(5, 4, 7), belaya(5, 5, 8), belaya(6, 4, 8), belaya(6, 3, 10), belaya(8, 3, 8),
  us(4, 6, 3, 5), us(4, 8, 5, 4), us(3, 7, 4, 5), us(6, 4, 2, 6),
  ...s,
  dva('nachertite-piramidu', nachertite, 'Начертите сами, по клеткам', 'Развёртка пирамиды по клеткам: дочертить три грани и клапаны'),
  dva('slozhitsya-li-piramida', slozhitsya, 'Сложится ли пирамида?', 'Задание: из каких фигур выйдет четырёхугольная пирамида'),
  dva('zadachi-razvertka-piramidy', zadachi, 'Шесть задач с ответами', 'Задачи на развёртку пирамиды'),
];
export const SHAGI = [['shablon', shagShablon], ['kvadrat', shagKvadrat], ['paket', shagPaket], ['cirkul', shagCirkul]];

/** Большая картинка: пирамидки на столе. */
const stol = () => {
  const ten = (x, y, w, h) => `<ellipse cx="${x + w / 2 + 6}" cy="${y + h - 7}" rx="${w * 0.46}" ry="${w * 0.075}" fill="#00000022"/>`;
  const k = (id, x, y, w, h, o = {}) => `${ten(x, y, w, h)}${naStole(PIRAMIDKI[id], x, y, w, h, o)}`;
  const l = listPiramidy(PIRAMIDKI.emocii, false)[0].replace('<svg', '<svg x="0" y="0"').replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="120" height="170"');
  const b = (r, cvet, x, y, w, h, yaw) => `${ten(x, y, w, h)}${telo(sobrat('piramida', r), x, y, w, h, { cvet, yaw, pitch: 14, vniz: true })}`;
  return `<rect width="540" height="360" fill="#e9eef6"/>${[70, 142, 214, 286].map((y) => `<path d="M0 ${y}H540" stroke="#d9e1ee" stroke-width="1.500"/>`).join('')}
<g transform="translate(24 20) rotate(-6)"><rect x="4" y="5" width="120" height="170" fill="#0000001c"/><rect width="120" height="170" fill="#fff" stroke="#222"/>${l}</g>
${k('vigvam', 176, 8, 110, 170)}${b({ n: 5, a: 40, h: 70 }, '#93d3f2', 300, 60, 100, 116, -20)}${k('yolochka', 408, 6, 118, 172)}
${k('emocii', 14, 200, 136, 144)}${k('heops', 146, 226, 160, 120)}${k('lisyonok', 296, 176, 124, 168)}${k('arbuz', 412, 206, 124, 140)}`;
};
export const SCENA = ['piramida-iz-bumagi', stol];

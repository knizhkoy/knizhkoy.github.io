// Страница «Развёртка параллелепипеда»: что на ней лежит.
import { klej, telo } from './razvertki-listy.mjs';
import { belaya, dva, fon, imyaf, klapan, listochek, pari, rus, setka, t, ten, TSV, zadachiList } from './razvertki-obshchee.mjs';
import { kartKorpusa, listKorpusa, naStole, YASHCHIKI } from './korpusa.mjs';
import { listikom } from './kontury.mjs';
import { P, sheet, text } from './listy.mjs';
import { razvernut, sobrat } from '../../site/js/engine/razvertki.js';
import { nozhnicy } from './ukrasheniya.mjs';

export const DIR = 'site/shablony/razvertka-parallelepipeda/';
const f = (v) => Number(v.toFixed(2));
const RYZHIY = '#ffb877';

/* ---------- Все развёртки коробки с тремя разными рёбрами ---------- */
// Перед, право, зад, лево, верх, низ; противоположные стоят парами 0–2, 1–3, 4–5
const PARA = [0, 1, 0, 1, 2, 2];
const CVETA = ['#ffd95a', '#93d3f2', '#ffa3b4'];
const [DL, SHIR, VYS] = [3, 2, 1];
const KOROB = { V: [[0, 0, 0], [DL, 0, 0], [DL, VYS, 0], [0, VYS, 0], [0, 0, -SHIR], [DL, 0, -SHIR], [DL, VYS, -SHIR], [0, VYS, -SHIR]], F: [[0, 1, 2, 3], [1, 5, 6, 2], [5, 4, 7, 6], [4, 0, 3, 7], [0, 1, 5, 4], [3, 2, 6, 7]] };
/** Прямоугольники развёртки: [x, y, ширина, высота, номер пары]. Сдвинуты в ноль. */
const pryamoug = (l) => { const [x0, y0] = [0, 1].map((j) => Math.min(...l.map((q) => q[j]))); return l.map(([x, y, ...o]) => [x - x0, y - y0, ...o].map((v) => Math.round(v * 100) / 100)).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
const povoroty = (l) => pari(8).map((i) => pryamoug(l.map(([x, y, w, h, p]) => { let q = [x, y, w, h]; if (i & 1) q = [-q[0] - q[2], q[1], q[2], q[3]]; if (i & 2) q = [q[0], -q[1] - q[3], q[2], q[3]]; if (i & 4) q = [q[1], q[0], q[3], q[2]]; return [...q, p]; })));
const klyuch = (l) => povoroty(l).map((q) => q.map((r) => r.slice(0, 4).join()).join(';')).sort()[0];
/** Каждое дерево из пяти петель даёт развёртку; одинаковые после поворота и переворота считаем за одну. */
export function vseRazvertki() {
  const svyazi = pari(6).flatMap((a) => pari(6).filter((b) => b > a && PARA[a] !== PARA[b]).map((b) => [a, b]));
  const out = new Map();
  const perebor = (nach, vzyato) => {
    if (vzyato.length === 5) {
      const otec = [-1, null, null, null, null, null];
      for (let shag = 0; shag < 5; shag++) for (const [a, b] of vzyato) { if (otec[a] !== null && otec[b] === null) otec[b] = a; else if (otec[b] !== null && otec[a] === null) otec[a] = b; }
      if (otec.includes(null)) return;
      const l = pryamoug(razvernut(KOROB, otec).map(({ p }, i) => { const [X, Y] = [0, 1].map((j) => p.map((q) => q[j])); return [Math.min(...X), Math.min(...Y), Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y), PARA[i]]; }));
      const k = klyuch(l);
      if (!out.has(k)) out.set(k, l);
      return;
    }
    for (let i = nach; i < svyazi.length; i++) perebor(i + 1, [...vzyato, svyazi[i]]);
  };
  perebor(0, []);
  return out;
}
const VSE = vseRazvertki();
const gabarit = (l) => [0, 1].map((j) => Math.max(...l.map((q) => q[j] + q[j + 2])));
/** Как повернуть, чтобы вошло в клетку w × h покрупнее. */
const vKletku = (l, w, h) => povoroty(l).slice(0, 8).map((q) => ({ q, k: Math.min(w / gabarit(q)[0], h / gabarit(q)[1]) })).sort((a, b) => b.k - a.k)[0].q;
const risovat = (l, cx, cy, k, cvet) => { const [w, h] = gabarit(l); return l.map(([x, y, a, b, p]) => `<rect x="${f(cx + (x - w / 2) * k)}" y="${f(cy + (y - h / 2) * k)}" width="${f(a * k)}" height="${f(b * k)}" fill="${cvet(p)}" stroke="#222" stroke-width=".45"/>`).join(''); };
/** Все 54 клетками w × h, по stolb в ряд, одного масштаба. */
const vseKletkami = (X, Y, w, h, stolb, chb) => {
  const l = [...VSE.values()].map((q) => vKletku(q, w - 3, h - 3));
  const k = Math.min(...l.map((q) => Math.min((w - 3) / gabarit(q)[0], (h - 6) / gabarit(q)[1])));
  return l.map((q, i) => {
    const [cx, cy] = [X + (i % stolb) * w + w / 2, Y + Math.floor(i / stolb) * h + h / 2];
    return `${risovat(q, cx, cy, k, (p) => (chb ? '#ffffff' : CVETA[p]))}<text x="${f(cx - w / 2 + 1)}" y="${f(cy - h / 2 + 2)}" style="font-size:2.900px;text-anchor:start;fill:#666">${i + 1}</text>`;
  }).join('');
};
const plakat54 = (chb) => sheet(P, `${text('Все 54 развёртки одной коробки', 105, 16, 7.8)}${text(chb ? 'Коробка 3 × 2 × 1. Раскрасьте одинаковые грани одним цветом, всего цветов три.' : 'Коробка 3 × 2 × 1. Противоположные грани одного цвета: их всегда три пары.', 105, 25, 4.2, '')}${vseKletkami(9, 36, 32, 26.6, 6, chb)}`);
export const KARTINY = [['vse-54', () => `<rect width="210" height="182" fill="#fff"/>${vseKletkami(1.5, 2, 23, 29.6, 9, false)}`, 1200, 1040, '0 0 210 182']];

/* ---------- Задания ---------- */
/** Коробка 3 × 2 × 1: прямоугольники [x, y, ширина, высота]. Верные найдутся среди пятидесяти четырёх. */
const KANDIDATY = [
  [[[2, 0, 3, 1], [2, 1, 3, 2], [2, 3, 3, 1], [2, 4, 3, 2], [1, 1, 1, 2], [5, 1, 1, 2]], ''],
  [[[1, 0, 3, 1], [1, 1, 3, 2], [1, 3, 3, 1], [1, 4, 3, 2], [0, 1, 1, 2], [0, 4, 1, 2]], 'обе боковые грани с одной стороны'],
  [[[1, 0, 3, 1], [1, 1, 3, 2], [1, 3, 3, 1], [1, 4, 3, 2], [0, 1, 1, 2], [4, 4, 1, 2]], ''],
  [[[1, 0, 3, 1], [1, 1, 3, 1], [1, 2, 3, 2], [1, 4, 3, 2], [0, 2, 1, 2], [4, 2, 1, 2]], 'одинаковые грани рядом, а должны быть напротив'],
  [[[0, 3, 2, 1], [2, 0, 3, 1], [2, 1, 3, 2], [2, 3, 3, 1], [2, 4, 3, 2], [5, 3, 2, 1]], ''],
  [[[1, 0, 3, 2], [1, 2, 3, 1], [1, 3, 3, 2], [1, 5, 3, 1], [0, 0, 1, 2], [4, 0, 1, 1]], 'правая грань меньше левой'],
];
for (const [l, pochemu] of KANDIDATY) if (VSE.has(klyuch(pryamoug(l.map((q) => [...q, 0])))) === Boolean(pochemu)) throw new Error(`Задание «Сложится ли»: ответ неверный: ${pochemu || JSON.stringify(l)}`);
const slozhitsya = (otvet) => sheet(P, `${text(otvet ? 'Сложится ли коробка? Ответы' : 'Сложится ли коробка?', 105, 18, 7.4)}${text(otvet ? 'У коробки три пары одинаковых граней, и в каждой паре они напротив друг друга.' : 'Коробка 3 × 2 × 1 см. Подпишите «да» или «нет». Проверить можно ножницами.', 105, 27, 4.6, '')}${KANDIDATY.map(([l, pochemu], i) => {
  const [cx, cy] = [58 + (i % 2) * 94, 73 + Math.floor(i / 2) * 82];
  return `${risovat(pryamoug(l.map((q) => [...q, 0])), cx, cy, 9, () => (otvet ? (pochemu ? '#fbdcdc' : '#dff3d0') : '#ffffff'))}${text(String(i + 1), cx - 40, cy - 24, 6)}${otvet ? text(pochemu ? `Нет: ${pochemu}` : 'Да', cx, cy + 36, pochemu.length > 34 ? 3.5 : 4) : `<path d="M${cx - 16} ${cy + 36}h32" stroke="#888" stroke-width=".4"/>`}`;
}).join('')}`);
const PARY = [3, 17, 29, 41, 50, 12];
const pary = (otvet) => sheet(P, `${text(otvet ? 'Пары граней: ответы' : 'Раскрасьте пары граней', 105, 18, 7.4)}${text(otvet ? 'Цвета могут быть другими. Главное, чтобы одинаковые грани совпали.' : 'Противоположные грани одинаковые. Раскрасьте каждую пару своим цветом.', 105, 27, 4.5, '')}${PARY.map((n, i) => { const [cx, cy] = [58 + (i % 2) * 94, 73 + Math.floor(i / 2) * 82]; const l = vKletku([...VSE.values()][n], 78, 62); return `${risovat(l, cx, cy, Math.min(12, 78 / gabarit(l)[0], 62 / gabarit(l)[1]), (p) => (otvet ? CVETA[p] : '#ffffff'))}${text(String(i + 1), cx - 42, cy - 27, 6)}`; }).join('')}`);
/** Коробка 4 × 2 × 3 по клеткам: дана передняя грань. */
const nachertite = (otvet) => {
  const [X, Y] = [15, 47];
  const [x0, y0] = [X + 50, Y + 90];
  const gran = (x, y, w, h, s, cvet) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cvet}" stroke="#222" stroke-width=".8"/>${text(s, x + w / 2, y + h / 2 + 1.6, 4.8, '')}`;
  return sheet(P, `${text(otvet ? 'Начертите коробку: ответ' : 'Начертите развёртку коробки', 105, 17, 7.4)}${text(otvet ? 'Одинаковые грани стоят через одну. Верх и низ можно приставить иначе.' : 'Длина 4 см, ширина 2 см, высота 3 см. Передняя грань готова.', 105, 27, 4.7, '')}${text(otvet ? 'Вся поверхность: 2 × (4 × 3 + 2 × 3 + 4 × 2) = 52 клетки по сантиметру.' : 'Дочертите ещё пять граней и подпишите их: правая, левая, задняя, верх, низ.', 105, 34.5, 4.7, '')}${setka(X, Y, 18, 23)}${gran(x0, y0, 40, 30, 'перед', '#fff3b0')}${otvet ? [[-20, 0, 20, 30, 'левая'], [40, 0, 20, 30, 'правая'], [60, 0, 40, 30, 'задняя'], [0, -20, 40, 20, 'верх'], [0, 30, 40, 20, 'низ']].map(([dx, dy, w, h, s]) => gran(x0 + dx, y0 + dy, w, h, s, '#dff3d0')).join('') : ''}`);
};
const zadachi = zadachiList('Параллелепипед', [
  [['Измерения прямоугольного параллелепипеда 5, 4 и 3 см.', 'Найдите площадь его поверхности.'], 'S = 2 × (5 × 4 + 5 × 3 + 4 × 3) = 2 × 47 = 94 см²'],
  [['Каркас коробки 6 × 4 × 2 см сделали из проволоки.', 'Сколько сантиметров проволоки ушло?'], 'У коробки по 4 одинаковых ребра: 4 × (6 + 4 + 2) = 48 см'],
  [['Объём коробки 60 см³, длина 5 см, ширина 4 см.', 'Найдите высоту и площадь развёртки.'], 'Высота 60 : 20 = 3 см. S = 2 × (20 + 15 + 12) = 94 см²'],
  [['Аквариум длиной 50 см, шириной 30 см и высотой 40 см стоит без крышки.', 'Сколько квадратных сантиметров стекла на него пошло?'], '50 × 30 + 2 × 50 × 40 + 2 × 30 × 40 = 7 900 см²'],
  [['Из листа 20 × 30 см вырезали развёртку коробки 6 × 5 × 4 см без клапанов.', 'Сколько бумаги осталось?'], 'Развёртка: 2 × (30 + 24 + 20) = 148 см². Осталось 600 − 148 = 452 см²'],
  [['Все рёбра коробки увеличили в 2 раза.', 'Во сколько раз больше бумаги нужно на развёртку? А как изменится объём?'], 'Бумаги в 4 раза больше, объём больше в 8 раз'],
]);

/* ---------- Как сделать: картинки шагов ---------- */
const shagShablon = () => {
  const net = sobrat('paral', { a: 70, b: 40, h: 50 });
  return [
    fon(`${listochek(net, RYZHIY, 4, 17, 92)}${nozhnicy(66, 28, 150, 0.6)}`),
    fon(`${telo(net, 5, 10, 90, 80, { t: 0.45, cvet: RYZHIY })}`),
    fon(`${telo(net, 4, 12, 70, 78, { t: 0.8, cvet: RYZHIY })}${klej(86, 42, 24)}`),
    fon(`${ten(52, 86, 42)}${telo(net, 6, 10, 86, 78, { pitch: 20, cvet: RYZHIY, vniz: true })}`),
  ];
};
const K = 7; // сантиметр в поле 100 × 100: коробка 4 × 2 × 3
const [X0, Y0, HH] = [8, 40, 3 * K];
const RYAD = [[0, 2], [2, 4], [6, 2], [8, 4]]; // левая, перед, правая, задняя: начало и ширина
const st = 'fill="#ffe6cf" stroke="#222" stroke-width=".9"';
const ryad = (k) => RYAD.filter((_, i) => k.includes(i)).map(([x, w]) => `<rect x="${X0 + x * K}" y="${Y0}" width="${w * K}" height="${HH}" ${st}/>`).join('');
const verhNiz = [Y0 - 2 * K, Y0 + HH].map((y) => `<rect x="${X0 + 2 * K}" y="${y}" width="${4 * K}" height="${2 * K}" ${st}/>`).join('');
const shagNachertit = () => {
  const [l, p, z] = [X0, X0 + 6 * K, X0 + 12 * K];
  const kl = (a, b, o) => klapan(a, b, o, { h: 5, lw: 0.8, skos: 4 });
  const bok = [Y0, Y0 + HH].flatMap((y) => [[l, l + 2 * K], [p, p + 2 * K], [p + 2 * K, z]].map(([a, b]) => kl([a, y], [b, y], [a, Y0 + HH / 2])));
  return [
    fon(`${ryad([1])}${t('4 см', X0 + 4 * K, Y0 + HH + 9, 7, '#b30062')}${t('3 см', X0 + 2 * K - 11, Y0 + HH / 2 + 2, 7)}${t('перед', X0 + 4 * K, Y0 + HH / 2 + 2, 6.4)}`),
    fon(`${ryad([0, 1, 2, 3])}${RYAD.map(([x, w]) => t(`${w}`, X0 + (x + w / 2) * K, Y0 + HH + 9, 7, '#b30062')).join('')}${t('4 + 2 + 4 + 2 = 12 см', 50, Y0 - 10, 7)}`),
    fon(`${ryad([0, 1, 2, 3])}${verhNiz}${t('верх', X0 + 4 * K, Y0 - K + 2, 6)}${t('низ', X0 + 4 * K, Y0 + HH + K + 2, 6)}${t('2 см', X0 + 2 * K - 11, Y0 - K + 2, 7, '#b30062')}`),
    fon(`${bok.join('')}${kl([z, Y0], [z, Y0 + HH], [50, Y0 + 8])}${ryad([0, 1, 2, 3])}${verhNiz}${nozhnicy(78, 82, 215, 0.55)}`),
  ];
};

/* ---------- Что на странице ---------- */
const belyy = (a, b, h) => belaya('gotovye', `korobka-${[a, b, h].map(imyaf).join('-na-')}`, 'paral', { a: a * 10, b: b * 10, h: h * 10 }, TSV[Math.round(a + b + h) % 6], `${rus(a)} × ${rus(b)} × ${rus(h)} см`, `Развёртка параллелепипеда ${rus(a)} × ${rus(b)} × ${rus(h)} см: шаблон для склеивания`, { vid: { pitch: 20 } });
export const SPISOK = [
  ...[[4, 3, 2], [3, 2, 5], [5, 4, 3], [6, 4, 2], [6, 5, 4], [7, 4, 5], [7, 5, 3], [8, 4, 6], [8, 5, 2], [4, 4, 8], [3, 3, 10], [5, 5, 9]].map((q) => belyy(...q)),
  ...Object.entries(YASHCHIKI).flatMap(([id, k]) => [false, true].map((chb) => ['igrushki', `korobka-${id}${chb ? '-raskraska' : ''}`, () => listKorpusa(k, chb), () => kartKorpusa(k, chb), `${k.imya}${chb ? ', раскраска' : ''}`, `${k.imya} из бумаги: развёртка коробки${chb ? ', раскраска' : ''}`])),
  ['zadaniya', 'vse-54-razvertki', () => [plakat54(false), plakat54(true)], () => listikom(plakat54(false)), 'Все 54 развёртки', 'Плакат: все 54 развёртки прямоугольного параллелепипеда, на втором листе раскраска'],
  dva('nachertite-parallelepiped', nachertite, 'Начертите сами, по клеткам', 'Развёртка параллелепипеда по клеткам: дочертить пять граней'),
  dva('slozhitsya-li-korobka', slozhitsya, 'Сложится ли коробка?', 'Задание: какие развёртки сложатся в параллелепипед'),
  dva('pary-graney', pary, 'Раскрасьте пары граней', 'Задание: раскрасить противоположные грани на развёртке параллелепипеда'),
  dva('zadachi-parallelepiped', zadachi, 'Шесть задач с ответами', 'Задачи на развёртку, поверхность и объём параллелепипеда'),
];
export const SHAGI = [['shablon', shagShablon], ['nachertit', shagNachertit]];

/** Большая картинка: коробки-игрушки. */
const stol = () => {
  const k = (id, x, y, w, h) => `<ellipse cx="${x + w / 2 + 6}" cy="${y + h - 6}" rx="${w * 0.48}" ry="${w * 0.08}" fill="#00000022"/>${naStole(YASHCHIKI[id], x, y, w, h)}`;
  const l = listKorpusa(YASHCHIKI.avtobus, false)[0].replace('<svg', '<svg x="0" y="0"').replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="156" height="110"');
  return `<rect width="540" height="360" fill="#eef4ea"/>${[70, 142, 214, 286].map((y) => `<path d="M0 ${y}H540" stroke="#dfe9d8" stroke-width="1.500"/>`).join('')}
<g transform="translate(14 28) rotate(-5)"><rect x="4" y="5" width="156" height="110" fill="#0000001c"/><rect width="156" height="110" fill="#fff" stroke="#222"/>${l}</g>
${k('dom', 196, 4, 92, 186)}${k('kniga', 306, 40, 104, 150)}${k('moloko', 428, 30, 100, 162)}
${k('avtobus', 10, 212, 180, 134)}${k('akvarium', 204, 212, 160, 134)}${k('chemodan', 380, 206, 150, 140)}`;
};
export const SCENA = ['razvertka-parallelepipeda', stol];

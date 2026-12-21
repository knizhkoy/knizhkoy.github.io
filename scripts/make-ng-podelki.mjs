// Новогодние украшения из бумаги и бланки письма — site/shablony/novogodnie-ukrasheniya/ и /novogodnee-pismo/.
// Запуск: node scripts/make-ng-podelki.mjs [obzor <png>] (нужен Edge). Размеры в миллиметрах: печатать в масштабе 100 %.
import { mkdirSync, existsSync } from 'node:fs';
import { P, sheet, text, pic, rule, fit } from './lib/listy.mjs';
import { writePdf, writeWebp, topOf, run, card, fillPics } from './lib/pechat.mjs';

const U = 'site/shablony/novogodnie-ukrasheniya/';
const W = 'site/shablony/novogodnee-pismo/';
for (const d of [U, W]) mkdirSync(d, { recursive: true });
const jobs = [];
const cards = { [U]: {}, [W]: {} };
const vse = { [U]: [], [W]: [] };
const add = (dir, group, id, label, name, sheets) => {
  jobs.push(async (p) => {
    await writePdf(p, `${dir}ng-${id}.pdf`, name, sheets);
    await writeWebp(p, `${dir}ng-${id}.webp`, topOf(sheets[0]).replace('viewBox="0 0 210 210"', 'viewBox="-43.5 0 297 297"'));
  });
  (cards[dir][group] ??= []).push(card(`ng-${id}`, label, name));
  vse[dir].push(...sheets);
};
const CV = { r: '#e53950', g: '#4ea35c', y: '#ffd95a', b: '#8fd0f5', p: '#f48fb1' };
const f = (v) => Number(v.toFixed(2));
const line = (d, w = 0.7) => `<path d="${d}" fill="none" stroke="#222" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const fold = (d) => `<path d="${d}" fill="none" stroke="#888" stroke-width=".45" stroke-dasharray="2.4 1.8"/>`;
const how = (list, y = 0) => list.map((t) => { if (t.length > 92) throw new Error(`подпись длинная: ${t}`); return t; }).map((t, i) => text(t, 14, (y || 290 - list.length * 5.4) + i * 5.4, 4.2, 's l')).join('');
const star = (x, y, r, q = 0.45, n = 5) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = (Math.PI * i) / n - Math.PI / 2; const k = i % 2 ? r * q : r; return `${f(x + k * Math.cos(a))} ${f(y + k * Math.sin(a))}`; }).join('L') + 'Z';
const snezh = (x, y, r, c = '#222', w = 0.8) => Array.from({ length: 6 }, (_, i) => `<path transform="translate(${x} ${y}) rotate(${i * 60})" d="M0 0V${-r}M0 ${f(-r * 0.55)}l${f(r * 0.26)} ${f(-r * 0.24)}M0 ${f(-r * 0.55)}l${f(-r * 0.26)} ${f(-r * 0.24)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('');

/* ---------- 1. шар из шести кругов: узор одинаков слева и справа от сгиба ---------- */
for (const color of [true, false]) {
  const col = (c) => (color ? CV[c] : '#fff');
  const krug = (x, y, k) => {
    const R = 31;
    const id = `k${color ? 'c' : 'l'}${k}`;
    const in1 = [
      `<rect x="-31" y="-11" width="62" height="22" fill="${col('y')}" stroke="#222" stroke-width=".5"/>` + [-18, 18].map((q) => `<path d="${star(q, 0, 8)}" fill="${col('r')}" stroke="#222" stroke-width=".5"/>`).join(''),
      [-20, 0, 20].map((q) => `<path d="M-31 ${q}Q-15.5 ${q - 9} 0 ${q}T31 ${q}" transform="${q ? '' : ''}" fill="none" stroke="${color ? CV.g : '#222'}" stroke-width="${color ? 2.4 : 0.6}"/>`).join('').replace(/T31 (-?\d+)/g, 'Q15.5 $1 31 $1'),
      [[-15, -13], [15, -13], [-15, 13], [15, 13]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6.5" fill="${col('b')}" stroke="#222" stroke-width=".5"/>`).join(''),
    ][k % 3];
    return `<g transform="translate(${x} ${y})"><clipPath id="${id}"><circle r="${R}"/></clipPath><circle r="${R}" fill="${color ? ['#fff', '#fff', CV.r][k % 3] : '#fff'}"/><g clip-path="url(#${id})">${in1}</g><circle r="${R}" fill="none" stroke="#222" stroke-width=".7"/>${fold(`M0 ${-R}V${R}`)}</g>`;
  };
  // Все шесть кругов одного шара — с одним узором; на листе два шара
  const s = sheet(P, Array.from({ length: 12 }, (_, i) => krug(38 + (i % 3) * 67, 40 + Math.floor(i / 3) * 65, i < 6 ? 0 : 2)).join('') + how(['Два шара по 6 кругов. Вырежьте, согните каждый пополам рисунком внутрь.', 'Склейте белыми половинками. Перед последней вложите внутрь нитку петлёй.'], 280));
  add(U, 'elka', color ? 'shar-obyomnyy' : 'shar-obyomnyy-raskraska', color ? 'Объёмный шар' : 'Объёмный шар, раскраска', `Новогоднее украшение: объёмный шар из кругов${color ? '' : ', раскраска'}`, [s]);
}

/* ---------- 2. игрушки на ёлку: две стороны, сгиб сверху ---------- */
for (const color of [true, false]) {
  const N = ['elka', 'snegovik', 'dedmoroz', 'shar', 'podarok', 'varezhka'];
  const m = color ? 'color' : 'line';
  const one = (n, i) => {
    const [x, y] = [39 + (i % 3) * 66, 76 + Math.floor(i / 3) * 132];
    const R = 27;
    // Два круга, между ними перемычка 12 мм; нижний рисунок ровно, верхний вверх ногами
    return `<path d="M${x - 6} ${y - 6}V${y + 6.6}A${R} ${R} 0 1 0 ${x + 6} ${y + 6.6}V${y - 6.6}A${R} ${R} 0 1 0 ${x - 6} ${y - 6.6}Z" fill="${color ? ['#fff', '#e8f4ff', '#fff', '#fffbe6', '#fff', '#e8f4ff'][i] : '#fff'}" stroke="#222" stroke-width=".7"/>` + pic(n, x - 19, y + 13.5, 38, m) + `<g transform="rotate(180 ${x} ${y})">${pic(n, x - 19, y + 13.5, 38, m)}</g>` + fold(`M${x - 6} ${y}H${x + 6}`);
  };
  add(U, 'elka', color ? 'igrushki' : 'igrushki-raskraska', color ? 'Игрушки на ёлку: 6 штук' : 'Игрушки на ёлку, раскраска', `Шаблон новогодних игрушек из бумаги${color ? '' : ', раскраска'}`, [sheet(P, N.map(one).join('') + how(['Вырежьте вместе с перемычкой. Согните по пунктиру рисунком наружу, вложите нитку, склейте.'], 285))]);
}

/* ---------- 3. фонарик ---------- */
{
  const [x0, y0, w, h] = [10, 14, 180, 132];
  const n = 15;
  const st = w / n;
  const s = sheet(P, Array.from({ length: n }, (_, i) => `<rect x="${x0 + i * st}" y="${y0}" width="${st}" height="${h}" fill="${i % 2 ? '#fff' : CV.r}"/>`).join('') +
    [y0, y0 + h - 16].map((y) => `<rect x="${x0}" y="${y}" width="${w}" height="16" fill="${CV.y}" stroke="#222" stroke-width=".5"/>` + Array.from({ length: n }, (_, i) => `<path d="${star(x0 + st * (i + 0.5), y + 8, 4.6)}" fill="#fff" stroke="#222" stroke-width=".4"/>`).join('')).join('') +
    line(`M${x0} ${y0}H${x0 + w + 10}V${y0 + h}H${x0}Z`) + fold(`M${x0 + w} ${y0}V${y0 + h}`) + text('клей', x0 + w + 6, y0 + h / 2, 4, 's', ` transform="rotate(90 ${x0 + w + 6} ${y0 + h / 2})"`) +
    fold(`M${x0} ${y0 + h / 2}H${x0 + w}`) + line(Array.from({ length: n - 1 }, (_, i) => `M${x0 + st * (i + 1)} ${y0 + 20}V${y0 + h - 20}`).join(''), 0.8) +
    `<rect x="${x0}" y="158" width="150" height="14" fill="${CV.g}" stroke="#222" stroke-width=".7"/>` + text('ручка', x0 + 75, 167, 5, '', ' style="fill:#fff"') +
    how(['1. Вырежьте прямоугольник и ручку.', '2. Согните прямоугольник по серединному пунктиру рисунком наружу.', '3. Разрежьте по сплошным линиям внутри, от сгиба к звёздам. До звёзд не доходите.', '4. Разверните и сверните в трубочку: полоску «клей» заведите под другой край.', '5. Слегка прижмите сверху, чтобы бока округлились. Приклейте ручку.', 'Светодиодную свечку ставят на стол, а фонарик — вокруг неё. Дна у него нет.', 'В подвесной фонарик ничего не кладите. Настоящий огонь — нельзя.'], 188));
  add(U, 'komnata', 'fonarik', 'Фонарик', 'Новогодний фонарик из бумаги: шаблон', [s]);
}

/* ---------- 4. гирлянда-цепочка ---------- */
{
  const uz = [
    (y) => `<rect x="10" y="${y}" width="190" height="22" fill="${CV.r}"/>` + Array.from({ length: 9 }, (_, i) => snezh(20 + i * 21.2, y + 11, 7, '#fff', 1.1)).join(''),
    (y) => `<rect x="10" y="${y}" width="190" height="22" fill="#fff"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${18 + i * 15.6} ${y + 3}l6 7h-3l4 7h-14l4 -7h-3z" fill="${CV.g}" stroke="#222" stroke-width=".4"/>`).join(''),
    (y) => `<rect x="10" y="${y}" width="190" height="22" fill="${CV.g}"/>` + Array.from({ length: 11 }, (_, i) => `<path d="${star(19 + i * 17.2, y + 11, 7)}" fill="${CV.y}"/>`).join(''),
    (y) => `<rect x="10" y="${y}" width="190" height="22" fill="#fff"/>` + Array.from({ length: 19 }, (_, i) => `<circle cx="${15 + i * 10}" cy="${y + 11}" r="3.6" fill="${[CV.r, CV.b, CV.y][i % 3]}"/>`).join(''),
  ];
  const s = sheet(P, Array.from({ length: 12 }, (_, i) => uz[i % 4](10 + i * 22) + `<rect x="10" y="${10 + i * 22}" width="190" height="22" fill="none" stroke="#222" stroke-width=".4"/>`).join('') + how(['Нарежьте полоски. Первую склейте кольцом, вторую проденьте в неё, склейте, и так дальше.', 'Лист — это 12 колец, около 60 см гирлянды.'], 281));
  add(U, 'komnata', 'cepochka', 'Гирлянда-цепочка', 'Новогодняя гирлянда из бумаги: полоски для цепочки', [s]);
}

/* ---------- 5. ёлка из двух половин ---------- */
{
  // Высота 176 мм, ось x; ярусы справа, слева зеркально
  const T = [[0, 0], [20, 38], [10, 38], [30, 82], [15, 82], [38, 126], [20, 126], [44, 164], [44, 176]];
  const elka = (x, y, slot) => {
    const R = T.map(([a, b]) => `${x + a} ${y + b}`);
    const L = [...T].reverse().map(([a, b]) => `${x - a} ${y + b}`);
    const sh = [[8, 26, 'r'], [-6, 32, 'y'], [16, 66, 'b'], [-14, 72, 'r'], [22, 110, 'y'], [-22, 114, 'g2'], [10, 104, 'r'], [30, 154, 'b'], [-28, 156, 'r'], [-10, 148, 'y'], [12, 158, 'r']];
    const [s0, s1] = slot === 'niz' ? [88, 176] : [0, 88];
    return `<path d="M${[...R, ...L].join('L')}Z" fill="#7cc58a" stroke="#222" stroke-width=".7" stroke-linejoin="round"/>` + sh.map(([a, b, c]) => `<circle cx="${x + a}" cy="${y + b}" r="3.6" fill="${CV[c] ?? '#fff'}" stroke="#222" stroke-width=".4"/>`).join('') + `<path d="M${x - 0.4} ${y + s0}V${y + s1}H${x + 0.4}V${y + s0}Z" fill="#222"/>`;
  };
  const s = sheet(P, elka(56, 14, 'niz') + elka(154, 14, 'verh') + text('прорезь снизу', 56, 200, 4.6, 's') + text('прорезь сверху', 154, 200, 4.6, 's') +
    how(['1. Наклейте лист на картон или возьмите плотную бумагу, 200 г/м² и больше.', '2. Вырежьте обе ёлки.', '3. Прорежьте чёрные линии: у одной снизу до середины, у другой сверху до середины.', '   Прорезь должна быть чуть шире толщины картона.', '4. Наденьте одну на другую крест-накрест. Ёлка стоит сама.'], 216));
  add(U, 'stol', 'elka-stoit', 'Ёлка, которая стоит', 'Объёмная новогодняя ёлка из бумаги: шаблон из двух частей', [s]);
}

/* ---------- 6. ёлка-конус ---------- */
{
  const [cx, cy, R] = [12, 14, 184];
  const a = (deg, r) => [f(cx + r * Math.cos((deg * Math.PI) / 180)), f(cy + r * Math.sin((deg * Math.PI) / 180))];
  const ring = [[34, 'r', 4], [66, 'y', 6], [98, 'b', 8], [130, 'r', 11], [162, 'y', 13]];
  const s = sheet(P, `<path d="M${cx} ${cy}L${a(0, R).join(' ')}A${R} ${R} 0 0 1 ${a(90, R).join(' ')}Z" fill="#7cc58a" stroke="#222" stroke-width=".7"/>` +
    [50, 82, 114, 146, 178].map((r) => `<path d="M${a(0, r).join(' ')}A${r} ${r} 0 0 1 ${a(90, r).join(' ')}" fill="none" stroke="#fff" stroke-width="2"/>`).join('') +
    ring.flatMap(([r, c, n]) => Array.from({ length: n }, (_, i) => { const [x, y] = a((90 * (i + 0.5)) / n, r); return `<circle cx="${x}" cy="${y}" r="5" fill="${CV[c]}" stroke="#222" stroke-width=".5"/>`; })).join('') +
    `<path d="M${cx} ${cy + 20}L${cx - 6} ${cy + 30}V${cy + R - 8}L${cx} ${cy + R}Z" fill="#fff" stroke="#222" stroke-width=".5"/>` + fold(`M${cx} ${cy + 20}V${cy + R}`) +
    `<path d="M167 240V264H177V240Z" fill="#fff" stroke="#222" stroke-width=".7"/><path d="${star(172, 236, 22)}" fill="${CV.y}" stroke="#222" stroke-width=".7"/>` +
    how(['1. Вырежьте четверть круга вместе с белой полоской для клея.', '2. Сверните в кульк: белую полоску заведите внутрь и приклейте.', '3. Звезду вырежьте с белым язычком. Язычок приклейте сзади к макушке.', 'Высота ёлки 18 см. Под неё удобно спрятать конфету.'].map((t) => t.replace('кульк', 'кулёк')), 222));
  add(U, 'stol', 'elka-konus', 'Ёлка-кулёк', 'Новогодняя ёлка-конус из бумаги: шаблон', [s]);
}

/* ---------- 7. спираль ---------- */
{
  const [cx, cy] = [105, 112];
  const turns = 6;
  const pts = Array.from({ length: turns * 72 + 1 }, (_, i) => { const t = i / 72; const r = 14 + t * 13; const q = t * 2 * Math.PI; return `${f(cx + r * Math.cos(q))} ${f(cy + r * Math.sin(q))}`; });
  const R = 14 + turns * 13;
  const deco = Array.from({ length: 44 }, (_, i) => { const t = 0.7 + Math.sqrt(i / 44) * (turns - 0.9); const r = 14 + t * 13 - 6.5; const q = t * 2 * Math.PI; return [cx + r * Math.cos(q), cy + r * Math.sin(q), i]; }).filter(([x, y], i, all) => all.every(([a, b], j) => j >= i || Math.hypot(a - x, b - y) > 9));
  const s = sheet(P, `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#d8efff" stroke="#222" stroke-width=".7"/>` + deco.map(([x, y, i]) => (i % 2 ? snezh(f(x), f(y), 4, '#2f6fb5', 0.7) : `<path d="${star(x, y, 3.8)}" fill="#fff" stroke="#2f6fb5" stroke-width=".4"/>`)).join('') + line('M' + pts.join('L'), 0.8) + `<path d="${star(cx, cy, 11)}" fill="${CV.y}" stroke="#222" stroke-width=".5"/>` +
    how(['1. Вырежьте круг.', '2. Режьте по линии от края к середине, до звезды.', '3. Проколите середину звезды, проденьте нитку с узелком и повесьте.', 'Спираль растянется сама и будет кружиться от тёплого воздуха.'], 226));
  add(U, 'komnata', 'spiral', 'Спираль-метель', 'Новогоднее украшение из бумаги: спираль', [s]);
}

/* ---------- 8. объёмная звезда ---------- */
{
  const [cx, cy, R] = [105, 106, 92];
  const q = 0.42;
  const at = (i) => { const an = (Math.PI * i) / 5 - Math.PI / 2; const k = i % 2 ? R * q : R; return [f(cx + k * Math.cos(an)), f(cy + k * Math.sin(an))]; };
  // Клапаны по краям — у второй половины: у впадины уже, чтобы соседние не мешали друг другу
  const klapany = Array.from({ length: 10 }, (_, i) => {
    const [a, b] = [at(i), at((i + 1) % 10)];
    const dlina = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let [nx, ny] = [(b[1] - a[1]) / dlina, -(b[0] - a[0]) / dlina];
    if (((a[0] + b[0]) / 2 - cx) * nx + ((a[1] + b[1]) / 2 - cy) * ny < 0) [nx, ny] = [-nx, -ny];
    const p = (k, o) => `${f(a[0] + (b[0] - a[0]) * k + nx * o)} ${f(a[1] + (b[1] - a[1]) * k + ny * o)}`;
    const [k1, k2] = i % 2 ? [0.3, 0.88] : [0.12, 0.7]; // впадина — нечётная точка
    return `<path d="M${p(k1, 0)}L${p(k1 + 0.05, 7)}L${p(k2 - 0.05, 7)}L${p(k2, 0)}Z" fill="#fff" stroke="#222" stroke-width=".5"/>`;
  }).join('');
  const zvezda = (skl) => sheet(P, (skl ? klapany : '') + `<path d="${star(cx, cy, R, q)}" fill="#fff"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${cx} ${cy}L${at(i).join(' ')}L${at((i + 1) % 10).join(' ')}Z" fill="${i % 2 ? '#ffd95a' : '#ffe99a'}"/>`).join('') + `<path d="${star(cx, cy, R, q)}" fill="none" stroke="#222" stroke-width=".7" stroke-linejoin="round"/>` + [0, 2, 4, 6, 8].map((i) => line(`M${cx} ${cy}L${at(i).join(' ')}`, 0.4)).join('') + fold([1, 3, 5, 7, 9].map((i) => `M${cx} ${cy}L${at(i).join(' ')}`).join('')) +
    how(['1. Вырежьте звезду.', '2. По сплошным линиям, от середины к длинным лучам, согните горкой: рисунком наружу.', '3. По пунктиру, от середины к впадинам, согните наоборот, внутрь.', 'Звезда станет выпуклой, её можно повесить на стену.',
      'Для верхушки ёлки сделайте вторую, с белыми клапанами. Клапаны загните внутрь',
      'и склейте половинки. Снизу, между двумя лучами, не склеивайте: туда войдёт макушка.', 'Перед сгибом проведите по линии пустой ручкой: согнётся ровно.'], 214));
  add(U, 'elka', 'zvezda', 'Объёмная звезда', 'Объёмная новогодняя звезда из бумаги: шаблон', [zvezda(false), zvezda(true)]);
}

/* ---------- 9. наклейки и топперы ---------- */
{
  const N = ['dedmoroz', 'elka', 'snegovik', 'podarok', 'shar', 'varezhka', 'shapka', 'zvezda', null, null, null, null];
  const T = [['С Новым', 'годом!'], ['2027'], ['Счастья!'], ['Ура!']];
  const s = sheet(P, N.map((n, i) => {
    const [x, y] = [38 + (i % 3) * 67, 40 + Math.floor(i / 3) * 65];
    const c = [CV.r, CV.g, CV.b][i % 3];
    const t = T[i - 8];
    return `<circle cx="${x}" cy="${y}" r="29" fill="${c}" stroke="#222" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="24.5" fill="#fff"/>` + (n ? pic(n, x - 17, y - 17.5, 34) : t.map((v, k) => text(v, x, y + (t.length > 1 ? -1.5 + k * 9.5 : v.length < 5 ? 5 : 2.8), v.length < 5 ? 15 : 8)).join(''));
  }).join('') + how(['Наклейки на подарки и окна. Удобно печатать на самоклеящейся бумаге.', 'Для кексов на взрослый стол: возьмите размер «4 на листе» и приклейте к зубочисткам.'], 281));
  add(U, 'stol', 'nakleyki', 'Наклейки и топперы: 12 штук', 'Новогодние наклейки и топперы для вырезания', [s]);
}

/* ---------- письма ---------- */
const lines = (x1, x2, from, to, step) => { let s = ''; for (let y = from; y <= to; y += step) s += rule(x1, x2, y); return s; };
const ramka = (color) => `<rect x="10" y="10" width="190" height="272" rx="6" fill="none" stroke="${color ? CV.r : '#222'}" stroke-width="1.4"/>` + Array.from({ length: 4 }, (_, i) => snezh([22, 188, 22, 188][i], [22, 22, 270, 270][i], 8, color ? '#5aa9e6' : '#222', 0.9)).join('');
const pismo = ({ color, head, hello, pics, from = 'От кого', end = '', prostor = false, pamyatka = false }) => {
  const m = color ? 'color' : 'line';
  return sheet(P, ramka(color) + text(head, 105, 40, fit(head, 14, 82)) + pic(pics[0], 32, 20, 30, m) + pic(pics[1], 148, 20, 30, m) + (hello ? text(hello, 20, 68, fit(hello, 9, 170), 'b l') : '') +
    (prostor ? `<rect x="20" y="78" width="170" height="108" rx="4" fill="none" stroke="#888" stroke-width=".6" stroke-dasharray="3 2.4"/>` + text('мой рисунок', 105, 134, 5, 's') + lines(20, 190, 200, 226, 13) : lines(20, 190, hello ? 82 : 66, 226, 11)) +
    (end ? text(end, 20, 240, 7, 'l') : '') + text(from, 20, 254, 6.4, 'b l') + rule(from.length > 8 ? 58 : 48, 128, 255) + (pamyatka ? text('Подпись — только имя или без подписи. Письмо перед отправкой читает взрослый.', 34, 271, 3.7, 's l') : '') + pic(pics[2], 136, 233, 30, m) + pic(pics[3], 164, 233, 30, m), true);
};
const NG = ['elka', 'dedmoroz', 'podarok', 'snegovik'];
add(W, 'blanki', 'pismo', 'Бланк «С Новым годом!»', 'Новогоднее письмо: шаблон, цветной бланк', [pismo({ color: true, head: 'С Новым годом!', pics: NG })]);
add(W, 'blanki', 'pismo-raskraska', 'Бланк-раскраска', 'Новогоднее письмо: шаблон, бланк-раскраска', [pismo({ color: false, head: 'С Новым годом!', pics: NG })]);
add(W, 'blanki', 'pismo-malysham', 'Для малышей: рисунок и пара строк', 'Новогоднее письмо для малышей: рисунок и две строки', [pismo({ color: true, head: 'С Новым годом!', pics: NG, prostor: true })]);
add(W, 'soldatu', 'pismo-soldatu', 'Письмо солдату, новогоднее', 'Письмо солдату с Новым годом: шаблон', [pismo({ color: true, head: 'С Новым годом!', hello: 'Здравствуй, дорогой солдат!', pics: ['elka', 'zvezda', 'podarok', 'varezhka'], end: 'Желаю тебе здоровья. Береги себя!', pamyatka: true, from: 'Меня зовут' })]);
add(W, 'soldatu', 'pismo-soldatu-raskraska', 'Письмо солдату, раскраска', 'Письмо солдату с Новым годом: раскраска', [pismo({ color: false, head: 'С Новым годом!', hello: 'Здравствуй, дорогой солдат!', pics: ['elka', 'zvezda', 'podarok', 'varezhka'], end: 'Желаю тебе здоровья. Береги себя!', pamyatka: true, from: 'Меня зовут' })]);
add(W, 'soldatu', 'pismo-soldatu-malysham', 'Письмо солдату от малыша', 'Письмо солдату от дошкольника: рисунок и две строки', [pismo({ color: true, head: 'Солдату', hello: 'С Новым годом!', pics: ['elka', 'zvezda', 'podarok', 'varezhka'], from: 'Меня зовут', prostor: true, pamyatka: true })]);
add(W, 'soldatu', 'pismo-soldatu-prostoe', 'Письмо солдату, на любой день', 'Письмо солдату: шаблон на любой день', [pismo({ color: true, head: 'Письмо солдату', hello: 'Здравствуй, дорогой солдат!', pics: ['zvezda', 'zvezda', 'domoy', 'koshka'], end: 'Желаю тебе здоровья. Береги себя!', pamyatka: true, from: 'Меня зовут' }).replace(/<path transform[^>]*stroke="#5aa9e6"[^>]*>/g, '')]);
{
  // Конверт 162 × 114 мм: туда ложится лист А4, сложенный вчетверо
  const [x, y, w, h] = [24, 46, 162, 114];
  const k = (color) => sheet(P, `<path d="M${x} ${y}L${x + 22} 10H${x + w - 22}L${x + w} ${y}L${x + w + 18} ${y + 8}V${y + h - 8}L${x + w} ${y + h}V${y + 2 * h}H${x}V${y + h}L${x - 18} ${y + h - 8}V${y + 8}Z" fill="#fff" stroke="#222" stroke-width=".7"/>` + `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="4" fill="${color ? '#eaf5ff' : '#fff'}" stroke="${color ? '#5aa9e6' : '#222'}" stroke-width=".8"/>` +
    [[18, 24], [44, 14], [146, 20], [128, 100], [16, 96], [96, 104]].map(([a, b], i) => snezh(x + a, y + b, 5 + (i % 3) * 1.5, color ? '#5aa9e6' : '#222', 0.7)).join('') + text('С Новым годом!', x + w / 2 + 14, y + 36, 13) + text('Кому', x + 66, y + 62, 6.4, 'b l') + rule(x + 84, x + 148, y + 63) + text('От кого', x + 66, y + 80, 6.4, 'b l') + rule(x + 92, x + 148, y + 81) + pic('dedmoroz', x + 12, y + 38, 46, color ? 'color' : 'line') +
    fold(`M${x} ${y}H${x + w}M${x} ${y + h}H${x + w}M${x} ${y}V${y + h}M${x + w} ${y}V${y + h}`) + text('клей', x - 9, y + h / 2, 4, 's', ` transform="rotate(-90 ${x - 9} ${y + h / 2})"`) + text('клей', x + w + 9, y + h / 2, 4, 's', ` transform="rotate(90 ${x + w + 9} ${y + h / 2})"`) +
    how(['Вырежьте, положите рисунком вниз. Боковые клапаны загните внутрь, намажьте клеем. Поднимите', 'нижнюю часть и прижмите к клапанам. Верхний клапан закроет конверт, когда вложите письмо.'], 281) + `<g transform="rotate(180 ${x + w / 2} ${y + h + 60})">${pic('elka', x + w / 2 - 19, y + h + 41, 38, color ? 'color' : 'line')}</g>`);
  add(W, 'blanki', 'konvert', 'Новогодний конверт', 'Новогодний конверт из листа А4: шаблон', [k(true)]);
  add(W, 'blanki', 'konvert-raskraska', 'Конверт-раскраска', 'Новогодний конверт из листа А4: раскраска', [k(false)]);
}

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const { CSS } = await import('./lib/listy.mjs');
  const b = await chromium.launch({ channel: 'msedge' });
  const p = await b.newPage({ viewport: { width: 1770, height: 800 } });
  await p.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${[...vse[U], ...vse[W]].map((s) => s.replace(/width="210mm" height="297mm"/, 'width="288" height="407"')).join('')}`);
  await p.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  process.exit(0);
}
jobs.push((p) => writePdf(p, `${U}ukrasheniya-vse.pdf`, 'Новогодние украшения из бумаги', vse[U]));
await run(jobs);
for (const d of [U, W]) if (existsSync(`${d}index.html`)) fillPics(`${d}index.html`, cards[d]);

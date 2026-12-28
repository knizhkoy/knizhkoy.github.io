// Листы страницы «Таблица синусов»: таблица основных углов, тригонометрический круг, таблица 0–90°, формулы, задания.
import { text } from './listy.mjs';
import { levo, T, liniya, pole, listy, OTV, zagolovok, tablica } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { UGLY, chislom, ostryy, priblizhenno, radiany, tochno } from '../../site/js/engine/trig.js';

const S = '#b30062'; const C = '#1565c0'; const net = (t) => (t === 'не существует' ? '–' : t);
const F = ['sin', 'cos', 'tg', 'ctg'];
/** Таблица основных углов: 0–360°. */
const osnova = (chb) => () => {
  const shir = [30, 32, 31, 31, 31, 31]; const h = 14.2; let y = 28; const out = [...zagolovok('Таблица синусов и косинусов')];
  const cv = ['#fff3c9', '#fff3c9', '#fbe3ef', '#e2eefc', '#e8f6e4', '#efe9fb'];
  const X = shir.reduce((a, w) => [...a, a.at(-1) + w], [12]);
  ['градусы', 'радианы', ...F].forEach((t, j) => out.push(pole(X[j], y, shir[j], 12, chb ? '#e6e6e6' : '#ffe27a'), T(t, X[j] + shir[j] / 2, y + 8.2, j > 1 ? 6.4 : 5, { zhirno: true }))); y += 12;
  UGLY.forEach((u, i) => {
    [`${u}°`, radiany(u), ...F.map((f) => net(tochno(f, u)))].forEach((t, j) => out.push(pole(X[j], y, shir[j], h, chb ? (u % 90 ? '#fff' : '#f1f1f1') : u % 90 && j > 1 ? (i % 2 ? '#fff' : '#fafafa') : cv[j]), T(t, X[j] + shir[j] / 2, y + 9.4, 6, { zhirno: true, ...(chb || j < 2 ? {} : { c: [S, C, '#2e6b1f', '#5a35a8'][j - 2] }) })));
    y += h;
  });
  for (const x of X) out.push(liniya(x, 28, x, y, 0.3)); for (let k = 0, q = 28; k <= UGLY.length + 1; k++) { out.push(liniya(12, q, 198, q, k < 2 || k > UGLY.length ? 0.5 : 0.25)); q += k ? h : 12; }
  return out;
};
/** Тригонометрический круг: vid – «cvet», «chb», «pusto». */
const krug = (vid) => () => {
  const cx = 105; const cy = 156; const R = 64; const chb = vid !== 'cvet'; const pusto = vid === 'pusto'; const s = chb ? '#222' : S; const c = chb ? '#222' : C;
  const t = (d, r) => [cx + r * Math.cos((d * Math.PI) / 180), cy - r * Math.sin((d * Math.PI) / 180)].map((q) => Math.round(q * 100) / 100);
  const out = [...zagolovok(pusto ? 'Заполни тригонометрический круг' : 'Тригонометрический круг', pusto ? 'Впиши у каждой точки угол в градусах и радианах, а в скобках – косинус и синус.' : 'У каждой точки: угол, радианы и координаты (косинус; синус)')];
  const chet = [['I', 45], ['II', 135], ['III', 225], ['IV', 315]];
  if (!chb) ['#fff6dc', '#eef7ea', '#fdeef4', '#eaf2fc'].forEach((f, i) => { const [x1, y1] = t(i * 90, R); const [x2, y2] = t(i * 90 + 90, R); out.push({ d: `M${cx} ${cy}L${x1} ${y1}A${R} ${R} 0 0 0 ${x2} ${y2}Z`, m: [0, 0, 1], fill: f }); });
  for (const u of [30, 45, 60]) { const [x, y] = t(u, R); const [X, Y] = t(u + 180, R); for (const [a, b, q, w] of [[x, y, x, Y], [X, y, X, Y], [X, y, x, y], [X, Y, x, Y]]) out.push(liniya(a, b, q, w, 0.16, '#a5a5a5')); }
  out.push(liniya(cx - R - 9, cy, cx + R + 9, cy, 0.45), liniya(cx, cy + R + 9, cx, cy - R - 9, 0.45), { d: `M${cx + R + 11} ${cy}l-4 -1.6v3.2Z`, m: [0, 0, 1], fill: '#222' }, { d: `M${cx} ${cy - R - 11}l-1.6 4h3.2Z`, m: [0, 0, 1], fill: '#222' });
  out.push({ d: `M${cx - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z`, m: [0, 0, 1], stroke: '#222', lw: 0.7, fill: 'none' });
  chet.forEach(([n, d]) => { const [x, y] = t(d, 20); out.push(T(n, x, y + 3, 8, { c: chb ? '#777' : '#a08a4a' })); });
  for (const u of UGLY.slice(0, -1)) {
    const [x, y] = t(u, R); const os = u % 90 === 0; const kx = Math.cos((u * Math.PI) / 180); const ky = -Math.sin((u * Math.PI) / 180);
    out.push(liniya(cx, cy, x, y, os ? 0.1 : 0.22, '#8a8a8a'), { d: `M${x - 1.5} ${y}a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z`, m: [0, 0, 1], fill: chb ? '#222' : '#e5007d' });
    const { o } = ostryy(u); const [mx, my] = { 0: [80, 9], 30: [80, 37], 45: [66, 53], 60: [43, 70], 90: [0, 85] }[o]; // подпись стоит у своей точки и не задевает соседние
    const lx = cx + (Math.abs(kx) < 1e-9 ? 0 : Math.sign(kx) * mx); const ly = u === 180 || ky < -1e-9 || !u ? cy - my : cy + my - 3;
    if (pusto) { out.push(liniya(lx - 12.5, ly - 0.5, lx + 12.5, ly - 0.5, 0.25, '#777'), levo('(', lx - 13, ly + 7, 5.4), T(';', lx, ly + 7, 5.4), levo(')', lx + 11.4, ly + 7, 5.4)); } else {
      out.push(T(u ? `${u}° = ${radiany(u)}` : '0° и 360°', lx, ly - 0.6, 4.7, { zhirno: true }));
      const [a, b] = [`(${tochno('cos', u)}`, `${tochno('sin', u)})`]; out.push(T(`${a}; ${b}`, lx, ly + 5.6, 4.7, { zhirno: true, c: chb ? '#222' : '#7a1248' }));
    }
  }
  out.push(T('cos', cx + R + 9, cy + 7, 5.4, { c, zhirno: true }), T('sin', cx - 8, cy - R - 5, 5.4, { c: s, zhirno: true }));
  if (!pusto) out.push(...[['Косинус – число по горизонтали, синус – по вертикали.', 262], ['Тангенс – синус, разделённый на косинус. Угол считают от правой точки против часовой стрелки.', 270.5]].map(([q, y]) => T(q, 105, y, 4.4)), T('π = 180°,   2π = 360°', 105, 42, 6.4, { zhirno: true }));
  return out;
};
/** Все градусы 0–90: синус, косинус, тангенс до четырёх знаков, два столбца. */
const gradusy = () => {
  const out = [...zagolovok('Синусы, косинусы и тангенсы от 0° до 90°', 'До четырёх знаков после запятой')]; const st = (a, b) => [['угол', 'sin', 'cos', 'tg'], ...Array.from({ length: b - a + 1 }, (_, i) => { const u = a + i; return [`${u}°`, ...['sin', 'cos', 'tg'].map((f) => { const x = priblizhenno(f, u); return Number.isNaN(x) ? '–' : x.toFixed(4).replace('.', ','); })]; })];
  const o = { size: 4.4, levyy: [], shapka: 7.5 }; const V = 5.28; out.push(...tablica(12, 31, [16, 25, 25, 25], V, st(0, 45), o).chasti, ...tablica(107, 31, [16, 25, 25, 25], V, st(45, 90), o).chasti); return out;
};
const formuly = () => {
  const out = [...zagolovok('Формулы тригонометрии')]; let y = 32;
  const blok = (n, a, k = 2) => { out.push(levo(n, 12, y, 6.2, { zhirno: true, c: OTV })); y += 4; a.forEach((t, i) => { const x = 12 + (i % k) * 94; const Y = y + Math.floor(i / k) * 12.6; out.push(pole(x, Y, k === 2 ? 92 : 186, 11.6, '#fff3c9'), levo(t, x + 5, Y + 8.1, 6.4, { zhirno: true })); }); y += Math.ceil(a.length / k) * 12.6 + 9; };
  blok('Основные', ['sin² x + cos² x = 1', 'tg x · ctg x = 1', 'tg x = sin x : cos x', 'ctg x = cos x : sin x', '1 + tg² x = 1 : cos² x', '1 + ctg² x = 1 : sin² x']);
  blok('Отрицательный угол', ['sin (−x) = −sin x', 'cos (−x) = cos x', 'tg (−x) = −tg x', 'ctg (−x) = −ctg x']);
  blok('Приведение', ['sin (90° − x) = cos x', 'cos (90° − x) = sin x', 'sin (180° − x) = sin x', 'cos (180° − x) = −cos x', 'sin (180° + x) = −sin x', 'cos (180° + x) = −cos x']);
  blok('Двойной угол', ['sin 2x = 2 · sin x · cos x', 'cos 2x = cos² x − sin² x', 'cos 2x = 1 − 2 · sin² x', 'cos 2x = 2 · cos² x − 1']);
  blok('Сумма и разность углов', ['sin (x + y) = sin x · cos y + cos x · sin y', 'cos (x + y) = cos x · cos y − sin x · sin y', 'sin (x − y) = sin x · cos y − cos x · sin y', 'cos (x − y) = cos x · cos y + sin x · sin y'], 1);
  return out;
};
const zadachi = (nazv, pod, a) => dva((o) => [...zagolovok(o ? `${nazv}: ответы` : nazv, o ? '' : pod), ...a.flatMap(([q, v], i) => {
  const x = 12 + (i % 2) * 94; const y = 34 + Math.floor(i / 2) * 25; return [pole(x, y, 92, 22, i % 4 === 0 || i % 4 === 3 ? '#faf6e6' : '#f4f4f4'), levo(`${i + 1})`, x + 3, y + 13.5, 5.2), levo(`${q} =`, x + 14, y + 13.5, 6.4, { zhirno: true }), o ? levo(v, x + 58, y + 13.5, 6.4, { zhirno: true, c: OTV }) : liniya(x + 57, y + 15, x + 87, y + 15, 0.3, '#777')];
})]);
const ryad = (a) => a.map(([f, u]) => [u < 0 ? `${f} (−${-u}°)` : `${f} ${u}°`, tochno(f, u)]);
const Z1 = ryad([['sin', 30], ['cos', 60], ['tg', 45], ['cos', 0], ['sin', 60], ['cos', 45], ['tg', 60], ['sin', 90], ['ctg', 30], ['cos', 30], ['sin', 45], ['tg', 30], ['sin', 0], ['ctg', 60], ['cos', 90], ['tg', 0], ['ctg', 45], ['ctg', 90], ['sin', 360], ['cos', 360]]);
const Z2 = ryad([['sin', 150], ['cos', 120], ['tg', 135], ['sin', 210], ['cos', 180], ['sin', 270], ['cos', 225], ['tg', 240], ['sin', 330], ['cos', 300], ['ctg', 150], ['sin', 135], ['cos', -60], ['sin', -30], ['tg', -45], ['cos', 390], ['sin', 405], ['tg', 210], ['ctg', 315], ['sin', 1080]]);
const Z3 = [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360, 720, -90, 15, 75].map((u, i) => (i % 2 ? [radiany(u), `${String(u).replace('-', '−')}°`] : [`${String(u).replace('-', '−')}°`, radiany(u)]));
if (Z1.concat(Z2).some(([, v]) => v === 'не существует') || Z2.some(([q]) => !q) || ostryy(150).o !== 30 || chislom(0.5) !== '0,5') throw new Error('задания по синусам');

export const NABORY = { sinusy: nabor('tablica-sinusov', [
  { id: 'cvetnaya', n: 'Таблица синусов, косинусов, тангенсов', alt: 'Значения для углов от 0 до 360 градусов на одном листе', t: 'Таблица основных углов, цветная', listy: listy(osnova(false)) },
  { id: 'chb', n: 'Таблица синусов чёрно-белая', alt: 'Та же таблица основных углов для чёрно-белого принтера', t: 'Таблица основных углов, чёрно-белая', listy: listy(osnova(true)) },
  { id: 'krug', n: 'Тригонометрический круг', alt: 'Круг с углами, радианами, синусами и косинусами', t: 'Тригонометрический круг, цветной', listy: listy(krug('cvet')) },
  { id: 'krug-chb', n: 'Тригонометрический круг чёрно-белый', alt: 'Круг со всеми значениями без цвета', t: 'Тригонометрический круг, чёрно-белый', listy: listy(krug('chb')) },
  { id: 'krug-pustoy', n: 'Тригонометрический круг пустой', alt: 'Круг без подписей и лист с ответами', t: 'Пустой круг: заполни сам', listy: listy(krug('pusto'), krug('chb')) },
  { id: 'gradusy', n: 'Таблица синусов от 0 до 90 градусов', alt: 'Синус, косинус и тангенс каждого градуса', t: 'Все градусы от 0 до 90', listy: listy(gradusy) },
  { id: 'formuly', n: 'Формулы тригонометрии', alt: 'Основные формулы, приведение, двойной угол и сумма углов', t: 'Памятка с формулами', listy: listy(formuly) },
  { id: 'zadaniya', n: 'Синусы и косинусы острых углов', alt: 'Двадцать выражений и лист с ответами', t: 'Найди значение: углы до 90°', listy: zadachi('Найди значение', 'Углы до 90° и полный оборот. Запиши точное значение.', Z1) },
  { id: 'zadaniya-krug', n: 'Синусы и косинусы на круге', alt: 'Тупые, отрицательные и большие углы с ответами', t: 'Найди значение: весь круг', listy: zadachi('Синусы и косинусы на круге', 'Сначала найди четверть и знак, потом острый угол.', Z2) },
  { id: 'radiany', n: 'Градусы и радианы', alt: 'Двадцать переводов в обе стороны с ответами', t: 'Переведи градусы и радианы', listy: zadachi('Градусы и радианы', 'Градусы переведи в радианы, радианы – в градусы.', Z3) },
], [0, 2, 5, '#b30062'], ['Таблица синусов', 'и косинусов', text('sin 30° = 1/2', 60, 45, 12.5, 'b') + text('cos 60° = 1/2', 60, 66, 12.5, 'b')]) };

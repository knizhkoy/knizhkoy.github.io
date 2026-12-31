// Генераторы заданий по геометрии, 9 класс. Чертежи строятся по числам из условия (konr78-chert.js), искомое не подписывается.
import { celoe, drobRazm, fmt, iz, neNol, skob, zn } from './konr78-util.js';
import { chertezh } from './konr78-chert.js';
import { chisloZ, paraZ } from './konr9-data.js';

const rad = (g) => (g * Math.PI) / 180;
const t = (x, y) => `(${fmt(x)}; ${fmt(y)})`;
/** Треугольник с вершиной C в начале координат: CB по оси x, угол C задан в градусах. */
const treug = (CA, CB, C, storony, ugly) => chertezh({
  t: { C: [0, 0], B: [CB, 0], A: [CA * Math.cos(rad(C)), CA * Math.sin(rad(C))] },
  line: [['A', 'B'], ['B', 'C'], ['C', 'A']], metki: [['A'], ['B'], ['C']], storony, ugly,
}, 56, 32);

/* ---------- синусы и косинусы ---------- */
function sinVyr(rng) {
  const a = 2 * celoe(rng, 2, 9); const b = 2 * celoe(rng, 2, 9);
  const v = a / 2 - b / 2;
  return chisloZ('Тригонометрия тупого угла', `Найди значение выражения ${a} sin 150° + ${b} cos 120°.`, v,
    `sin 150° = sin 30° = 0,5.\ncos 120° = −cos 60° = −0,5.\n${a} · 0,5 + ${b} · (−0,5) = ${a / 2} − ${b / 2} = ${fmt(v)}.`, 'Формулы приведения: sin(180° − x) = sin x, cos(180° − x) = −cos x.');
}
const PARY = [['0,6', 0.6, '−0,8', -0.8, '0,36', '0,64'], ['0,8', 0.8, '−0,6', -0.6, '0,64', '0,36'], ['0,28', 0.28, '−0,96', -0.96, '0,0784', '0,9216'], ['0,96', 0.96, '−0,28', -0.28, '0,9216', '0,0784'],
  ['{5|13}', 5 / 13, '−{12|13}', -12 / 13, '{25|169}', '{144|169}'], ['{12|13}', 12 / 13, '−{5|13}', -5 / 13, '{144|169}', '{25|169}'], ['{8|17}', 8 / 17, '−{15|17}', -15 / 17, '{64|289}', '{225|289}'], ['{15|17}', 15 / 17, '−{8|17}', -8 / 17, '{225|289}', '{64|289}']];
function cosPoSin(rng) {
  const [s, , c, cv, s2, c2] = iz(rng, PARY);
  return chisloZ('Основное тождество', `Угол A тупой и sin A = ${s}. Найди cos A.`, cv,
    `cos^{2}A = 1 − sin^{2}A = 1 − ${s2} = ${c2}.\nУ тупого угла косинус отрицательный: cos A = ${c}.`, 'sin^{2}A + cos^{2}A = 1; знак косинуса зависит от вида угла.', { zapis: c });
}
function ploschSin(rng) {
  const a = 2 * celoe(rng, 3, 8); const b = celoe(rng, 4, 12); const g = iz(rng, [30, 150]); const s = a * b / 4;
  return chisloZ('Площадь треугольника', `В треугольнике ABC стороны AC = ${a} см, BC = ${b} см, угол C равен ${g}°. Найди площадь треугольника (в см²).`, s,
    `S = 0,5 · AC · BC · sin C.\nsin ${g}° = 0,5.\nS = 0,5 · ${a} · ${b} · 0,5 = ${fmt(s)} см².`, 'Площадь равна половине произведения двух сторон на синус угла между ними.',
    { chert: treug(a, b, g, [['C', 'A', `${a} см`, 'B'], ['C', 'B', `${b} см`, 'A']], [['C', 'A', 'B', `${g}°`]]) });
}
function tSinusov(rng) {
  const [sa, sb] = iz(rng, [[0.4, 0.5], [0.4, 0.8], [0.5, 0.6], [0.5, 0.8], [0.6, 0.8], [0.8, 0.6], [0.8, 0.5], [0.6, 0.5]]);
  const k = celoe(rng, 1, 3); const a = Math.round(sa * 10 * k); const b = Math.round(sb * 10 * k);
  const A = Math.asin(sa) * 180 / Math.PI; const B = Math.asin(sb) * 180 / Math.PI; const C = 180 - A - B;
  return chisloZ('Теорема синусов', `В треугольнике ABC сторона BC = ${a} см, sin A = ${fmt(sa)}, sin B = ${fmt(sb)}. Найди сторону AC (в см).`, b,
    `{BC|sin A} = {AC|sin B}.\nAC = BC · sin B : sin A = ${a} · ${fmt(sb)} : ${fmt(sa)} = ${b} см.`, 'Стороны треугольника пропорциональны синусам противолежащих углов.',
    { chert: treug(b, a, C, [['C', 'B', `${a} см`, 'A'], ['C', 'A', '?', 'B']], []) });
}
// [AC, BC, угол C, AB]
export const TROYKI_COS = [[3, 8, 60, 7], [5, 8, 60, 7], [8, 15, 60, 13], [7, 15, 60, 13], [6, 16, 60, 14], [3, 5, 120, 7], [7, 8, 120, 13], [5, 16, 120, 19], [6, 10, 120, 14]];
function tKosinusov(rng) {
  const [a, b, g, c] = iz(rng, TROYKI_COS); const cos = g === 60 ? '0,5' : '(−0,5)';
  return chisloZ('Теорема косинусов', `В треугольнике ABC стороны AC = ${a} см, BC = ${b} см, угол C равен ${g}°. Найди сторону AB (в см).`, c,
    `AB^{2} = AC^{2} + BC^{2} − 2 · AC · BC · cos C.\nAB^{2} = ${a * a} + ${b * b} − 2 · ${a} · ${b} · ${cos} = ${c * c}.\nAB = ${c} см.`, 'Теорема косинусов связывает третью сторону с двумя другими и углом между ними.',
    { chert: treug(a, b, g, [['C', 'A', `${a} см`, 'B'], ['C', 'B', `${b} см`, 'A'], ['A', 'B', '?', 'C']], [['C', 'A', 'B', `${g}°`]]) });
}
function ugolPoStoronam(rng) {
  const [a, b, g, c] = iz(rng, TROYKI_COS); const chisl = a * a + b * b - c * c;
  return chisloZ('Угол по трём сторонам', `Стороны треугольника равны ${a} см, ${b} см и ${c} см. Найди угол, лежащий против стороны ${c} см (в градусах).`, g,
    `cos C = {${a}^{2} + ${b}^{2} − ${c}^{2}|2 · ${a} · ${b}} = {${fmt(chisl)}|${2 * a * b}} = ${fmt(chisl / (2 * a * b))}.\nЗначит, C = ${g}°.`, 'Выразите косинус угла из теоремы косинусов.');
}

/* ---------- векторы ---------- */
function vekKoord(rng) {
  const x1 = neNol(rng, -7, 7); const y1 = neNol(rng, -7, 7); const x2 = neNol(rng, -7, 7); const y2 = neNol(rng, -7, 7);
  return paraZ('Координаты вектора', `Даны точки A${t(x1, y1)} и B${t(x2, y2)}. Найди координаты вектора AB.`, [x2 - x1, y2 - y1], null,
    `Из координат конца вычитаем координаты начала:\nAB = (${fmt(x2)} − ${skob(x1)}; ${fmt(y2)} − ${skob(y1)}) = ${t(x2 - x1, y2 - y1)}.`, 'Из координат конца вычитают координаты начала.');
}
const PIF = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [9, 12, 15]];
const znak = (rng) => (rng() < 0.5 ? 1 : -1);
function vekDlina(rng) {
  const [p, q, r] = iz(rng, PIF); const x = p * znak(rng); const y = q * znak(rng);
  return chisloZ('Длина вектора', `Найди длину вектора a ${t(x, y)}.`, r,
    `|a| = √{${skob(x)}^{2} + ${skob(y)}^{2}} = √{${x * x + y * y}} = ${r}.`, 'Длина вектора – корень из суммы квадратов его координат.');
}
function vekKombi(rng) {
  const k = celoe(rng, 2, 4); const m = celoe(rng, 2, 3);
  const a = [neNol(rng, -5, 5), neNol(rng, -5, 5)]; const b = [neNol(rng, -5, 5), neNol(rng, -5, 5)];
  const c = [k * a[0] - m * b[0], k * a[1] - m * b[1]];
  return paraZ('Действия с векторами', `Даны векторы a ${t(...a)} и b ${t(...b)}. Найди координаты вектора c = ${k}a − ${m}b.`, c, null,
    `${k}a = ${t(k * a[0], k * a[1])}, ${m}b = ${t(m * b[0], m * b[1])}.\nc = (${fmt(k * a[0])} − ${skob(m * b[0])}; ${fmt(k * a[1])} − ${skob(m * b[1])}) = ${t(...c)}.`, 'Сначала умножьте векторы на числа, затем вычтите координаты.');
}
function vekSkal(rng) {
  const [ax, ay, bx, by] = [0, 1, 2, 3].map(() => neNol(rng, -7, 7));
  return chisloZ('Скалярное произведение', `Найди скалярное произведение векторов a ${t(ax, ay)} и b ${t(bx, by)}.`, ax * bx + ay * by,
    `a · b = ${skob(ax)} · ${skob(bx)} + ${skob(ay)} · ${skob(by)} = ${fmt(ax * bx)} ${zn(ay * by)} = ${fmt(ax * bx + ay * by)}.`, 'Перемножьте одноимённые координаты и сложите.');
}
function vekPerp(rng) {
  const ax = neNol(rng, -6, 6); const ay = neNol(rng, -5, 5); const k = neNol(rng, -4, 4);
  const bx = ay * k; const y = -ax * k;
  return chisloZ('Перпендикулярные векторы', `При каком значении y векторы a ${t(ax, ay)} и b (${fmt(bx)}; y) перпендикулярны?`, y,
    `У перпендикулярных векторов скалярное произведение равно 0:\n${skob(ax)} · ${skob(bx)} + ${skob(ay)} · y = 0.\n${fmt(ax * bx)} ${ay < 0 ? '−' : '+'} ${Math.abs(ay) === 1 ? '' : Math.abs(ay)}y = 0, y = ${fmt(y)}.`, 'Скалярное произведение перпендикулярных векторов равно нулю.');
}
function vekUgol(rng) {
  let a; let b;
  do { a = iz(rng, PIF); b = iz(rng, PIF); } while (a === b);
  const x1 = a[0] * znak(rng); const y1 = a[1]; const x2 = b[0]; const y2 = b[1] * znak(rng);
  const d = x1 * x2 + y1 * y2; const v = d / (a[2] * b[2]);
  if (d === 0 || Math.abs(v) === 1) return vekUgol(rng);
  return chisloZ('Угол между векторами', `Найди косинус угла между векторами a ${t(x1, y1)} и b ${t(x2, y2)}.`, v,
    `a · b = ${skob(x1)} · ${skob(x2)} + ${skob(y1)} · ${skob(y2)} = ${fmt(d)}.\n|a| = ${a[2]}, |b| = ${b[2]}.\ncos = {a · b|${a[2]} · ${b[2]}} = ${drobRazm(d, a[2] * b[2])}.`, 'Косинус угла равен скалярному произведению, делённому на произведение длин.', { zapis: drobRazm(d, a[2] * b[2]) });
}

/* ---------- координаты и окружность ---------- */
function sered(rng) {
  const mx = neNol(rng, -5, 5); const my = neNol(rng, -5, 5); const dx = celoe(rng, 1, 6); const dy = neNol(rng, -6, 6);
  return paraZ('Середина отрезка', `Найди координаты середины отрезка AB, если A${t(mx - dx, my - dy)} и B${t(mx + dx, my + dy)}.`, [mx, my], null,
    `x = {${fmt(mx - dx)} + ${skob(mx + dx)}|2} = ${fmt(mx)}.\ny = {${fmt(my - dy)} + ${skob(my + dy)}|2} = ${fmt(my)}.`, 'Координаты середины – полусуммы координат концов.');
}
function rasst(rng) {
  const [p, q, d] = iz(rng, PIF); const x1 = neNol(rng, -6, 6); const y1 = neNol(rng, -6, 6);
  const x2 = x1 + p * znak(rng); const y2 = y1 + q * znak(rng);
  return chisloZ('Расстояние между точками', `Найди длину отрезка AB, если A${t(x1, y1)} и B${t(x2, y2)}.`, d,
    `AB = √{(${fmt(x2)} − ${skob(x1)})^{2} + (${fmt(y2)} − ${skob(y1)})^{2}} = √{${p * p} + ${q * q}} = ${d}.`, 'AB^{2} равно сумме квадратов разностей координат.');
}
const okr = (a, b, r2) => `(x ${zn(-a)})^{2} + (y ${zn(-b)})^{2} = ${r2}`;
function okrCentr(rng) {
  const a = neNol(rng, -8, 8); const b = neNol(rng, -8, 8); const r = celoe(rng, 2, 9);
  return paraZ('Уравнение окружности', `Окружность задана уравнением ${okr(a, b, r * r)}. Найди координаты её центра.`, [a, b], null,
    `Сравним с (x − a)^{2} + (y − b)^{2} = R^{2}.\nЦентр (${fmt(a)}; ${fmt(b)}), радиус ${r}.`, 'Знаки в скобках противоположны знакам координат центра.');
}
function okrRadius(rng) {
  const [p, q, r] = iz(rng, PIF); const a = neNol(rng, -5, 5); const b = neNol(rng, -5, 5);
  const x = a + p * znak(rng); const y = b + q * znak(rng);
  return chisloZ('Радиус окружности', `Окружность с центром O${t(a, b)} проходит через точку M${t(x, y)}. Найди её радиус.`, r,
    `R = OM = √{(${fmt(x)} − ${skob(a)})^{2} + (${fmt(y)} − ${skob(b)})^{2}} = √{${p * p} + ${q * q}} = ${r}.`, 'Радиус – расстояние от центра до точки окружности.');
}
function pryamaya(rng) {
  const k = neNol(rng, -4, 4); const b = neNol(rng, -7, 7); const x1 = celoe(rng, -4, 1); const x2 = x1 + celoe(rng, 2, 4);
  const y1 = k * x1 + b; const y2 = k * x2 + b;
  return paraZ('Уравнение прямой', `Прямая y = kx + b проходит через точки A${t(x1, y1)} и B${t(x2, y2)}. Найди k и b.`, [k, b], ['k', 'b'],
    `k = {${fmt(y2)} − ${skob(y1)}|${fmt(x2)} − ${skob(x1)}} = {${fmt(y2 - y1)}|${x2 - x1}} = ${fmt(k)}.\nb = y − kx = ${fmt(y1)} − ${skob(k)} · ${skob(x1)} = ${fmt(b)}.`, 'Подставьте координаты точек в уравнение прямой.');
}
function mediana(rng) {
  const [p, q, d] = iz(rng, PIF); const ax = neNol(rng, -5, 5); const ay = neNol(rng, -5, 5);
  const mx = ax + p * znak(rng); const my = ay + q * znak(rng); const dx = celoe(rng, 1, 5); const dy = neNol(rng, -5, 5);
  return chisloZ('Медиана треугольника', `Даны вершины треугольника: A${t(ax, ay)}, B${t(mx - dx, my - dy)}, C${t(mx + dx, my + dy)}. Найди длину медианы AM.`, d,
    `M – середина BC: M${t(mx, my)}.\nAM = √{(${fmt(mx)} − ${skob(ax)})^{2} + (${fmt(my)} − ${skob(ay)})^{2}} = √{${p * p} + ${q * q}} = ${d}.`, 'Сначала найдите середину стороны BC.');
}

/* ---------- многоугольники, окружность и круг ---------- */
const mnogo = (n) => ({ 3: 'треугольника', 4: 'четырёхугольника', 5: 'пятиугольника', 6: 'шестиугольника', 8: 'восьмиугольника' }[n] ?? `${n}-угольника`);
function mnUgol(rng) {
  const n = iz(rng, [5, 6, 8, 9, 10, 12, 15, 18, 20]); const u = 180 - 360 / n;
  return chisloZ('Угол правильного многоугольника', `Найди угол правильного ${mnogo(n)} (в градусах).`, u,
    `Сумма углов: 180° · (${n} − 2) = ${180 * (n - 2)}°.\nОдин угол: ${180 * (n - 2)}° : ${n} = ${fmt(u)}°.`, 'Сумма углов выпуклого n-угольника равна 180° · (n − 2).');
}
function mnStorony(rng) {
  const n = iz(rng, [8, 9, 10, 12, 15, 18, 20, 24, 30, 36]); const u = 180 - 360 / n;
  return chisloZ('Число сторон', `Каждый угол правильного многоугольника равен ${fmt(u)}°. Сколько у него сторон?`, n,
    `Внешний угол: 180° − ${fmt(u)}° = ${fmt(360 / n)}°.\nСумма внешних углов равна 360°: n = 360° : ${fmt(360 / n)}° = ${n}.`, 'Удобно перейти к внешнему углу.');
}
function shest(rng) {
  const r = celoe(rng, 4, 15);
  const P = Object.fromEntries('ABCDEF'.split('').map((l, i) => [l, [Math.cos(rad(60 * i)), Math.sin(rad(60 * i))]]));
  P.O = [0, 0];
  return chisloZ('Правильный шестиугольник', `Правильный шестиугольник вписан в окружность радиуса ${r} см. Найди его периметр (в см).`, 6 * r,
    `Сторона правильного шестиугольника равна радиусу описанной окружности: ${r} см.\nP = 6 · ${r} = ${6 * r} см.`, 'Соедините центр с двумя соседними вершинами: какой получится треугольник?',
    { chert: chertezh({ t: P, circ: [['O', 1]], line: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'A'], ['O', 'A']], tochki: ['O'], metki: [['O']], storony: [['O', 'A', `${r} см`, 'B']] }, 40, 36) });
}
function dlinaOkr(rng) {
  const r = celoe(rng, 4, 25); const c = Number((6.28 * r).toFixed(2));
  return chisloZ('Длина окружности', `Радиус окружности равен ${r} см. Найди длину окружности, приняв π ≈ 3,14 (в см).`, c,
    `C = 2πR ≈ 2 · 3,14 · ${r} = ${fmt(c)} см.`, 'Длина окружности C = 2πR.');
}
function duga(rng) {
  const r = iz(rng, [6, 12, 15, 18, 24, 30]); const u = iz(rng, [30, 60, 90, 120, 150]); const l = 3 * r * u / 180;
  return chisloZ('Длина дуги', `Найди длину дуги окружности радиуса ${r} см с центральным углом ${u}°, приняв π ≈ 3 (в см).`, l,
    `l = {πR · n|180} ≈ {3 · ${r} · ${u}|180} = ${fmt(l)} см.`, 'Дуга составляет такую же часть окружности, какую её угол – от 360°.');
}
function sektor(rng) {
  const r = iz(rng, [4, 6, 8, 10, 12]); const u = iz(rng, [30, 60, 90, 120, 150]); const s = 3 * r * r * u / 360;
  return chisloZ('Площадь сектора', `Найди площадь кругового сектора радиуса ${r} см с центральным углом ${u}°, приняв π ≈ 3 (в см²).`, s,
    `S = {πR^{2} · n|360} ≈ {3 · ${r * r} · ${u}|360} = ${fmt(s)} см².`, 'Сектор – это часть круга: площадь круга умножают на n : 360.');
}

/* ---------- движения ---------- */
const tochka = (rng) => [neNol(rng, -9, 9), neNol(rng, -9, 9)];
function symOx(rng) {
  const [x, y] = tochka(rng);
  return paraZ('Симметрия относительно оси x', `Найди координаты точки, симметричной точке A${t(x, y)} относительно оси Ox.`, [x, -y], null,
    `При симметрии относительно Ox абсцисса сохраняется, а ордината меняет знак: ${t(x, -y)}.`, 'Представьте, что плоскость перегнули по оси Ox.');
}
function symOy(rng) {
  const [x, y] = tochka(rng);
  return paraZ('Симметрия относительно оси y', `Найди координаты точки, симметричной точке B${t(x, y)} относительно оси Oy.`, [-x, y], null,
    `При симметрии относительно Oy абсцисса меняет знак, а ордината сохраняется: ${t(-x, y)}.`, 'Представьте, что плоскость перегнули по оси Oy.');
}
function perenos(rng) {
  const [x, y] = tochka(rng); const [a, b] = tochka(rng);
  return paraZ('Параллельный перенос', `В какую точку переходит точка M${t(x, y)} при параллельном переносе на вектор ${t(a, b)}?`, [x + a, y + b], null,
    `(${fmt(x)} ${zn(a)}; ${fmt(y)} ${zn(b)}) = ${t(x + a, y + b)}.`, 'К координатам точки прибавляют координаты вектора переноса.');
}
function symTochki(rng) {
  const [x, y] = tochka(rng); const [a, b] = tochka(rng);
  return paraZ('Центральная симметрия', `Найди координаты точки, симметричной точке A${t(x, y)} относительно точки M${t(a, b)}.`, [2 * a - x, 2 * b - y], null,
    `M – середина отрезка AA_{1}.\nx = 2 · ${skob(a)} − ${skob(x)} = ${fmt(2 * a - x)}.\ny = 2 · ${skob(b)} − ${skob(y)} = ${fmt(2 * b - y)}.`, 'Центр симметрии – середина отрезка между точкой и её образом.');
}
function povorot(rng) {
  const [x, y] = tochka(rng);
  return paraZ('Поворот на 90°', `Точку K${t(x, y)} повернули вокруг начала координат на 90° против часовой стрелки. Найди координаты полученной точки.`, [-y, x], null,
    `При таком повороте точка (x; y) переходит в точку (−y; x).\nПолучаем ${t(-y, x)}.`, 'Нарисуйте точку и поверните отрезок OK на прямой угол.');
}
function perenosPoPare(rng) {
  const [x, y] = tochka(rng); const [a, b] = tochka(rng); const [p, q] = tochka(rng);
  return paraZ('Найти образ точки', `При параллельном переносе точка A${t(x, y)} переходит в точку A_{1}${t(x + a, y + b)}. В какую точку при этом переносе переходит точка C${t(p, q)}?`, [p + a, q + b], null,
    `Вектор переноса AA_{1} = ${t(a, b)}.\nОбраз точки C: (${fmt(p)} ${zn(a)}; ${fmt(q)} ${zn(b)}) = ${t(p + a, q + b)}.`, 'Сначала найдите вектор переноса.');
}

export const GEOM = {
  'geo-sin': [sinVyr, cosPoSin, ploschSin, tSinusov, tKosinusov, ugolPoStoronam],
  'geo-vek': [vekKoord, vekDlina, vekSkal, vekKombi, vekPerp, vekUgol],
  'geo-koor': [sered, rasst, okrCentr, okrRadius, pryamaya, mediana],
  'geo-mnog': [mnUgol, shest, dlinaOkr, mnStorony, duga, sektor],
  'geo-dvizh': [symOx, symOy, perenos, symTochki, povorot, perenosPoPare],
  'geo-god': [ploschSin, vekKoord, okrCentr, tKosinusov, mnStorony, mediana],
};

// Генераторы заданий по алгебре, 9 класс. Первые три задания работы – по 1 баллу, остальные – по 2.
import { celoe, drobRazm, fmt, iz, neNol, pol, skob, zn } from './konr78-util.js';
import { chisloZ, korniZ, paraZ, promZ } from './konr9-data.js';

const x2 = 'x^{2}';
/** Два разных ненулевых целых корня, не противоположных (чтобы средний коэффициент не пропадал). */
const dvaKornya = (rng, min = -7, max = 7) => {
  let a; let b;
  do { a = neNol(rng, min, max); b = neNol(rng, min, max); } while (a === b || a === -b);
  return a < b ? [a, b] : [b, a];
};
const poDiskr = (a, b, c) => {
  const D = b * b - 4 * a * c;
  return `D = ${skob(b)}^{2} − 4 · ${skob(a)} · ${skob(c)} = ${fmt(D)}, √D = ${fmt(Math.sqrt(D))}.\nx = {${fmt(-b)} ± ${fmt(Math.sqrt(D))}|${fmt(2 * a)}}.`;
};

/* ---------- уравнения ---------- */
function kvPriv(rng) {
  const [r1, r2] = dvaKornya(rng);
  const b = -(r1 + r2); const c = r1 * r2;
  return korniZ('Квадратное уравнение', `Реши уравнение: ${pol([1, x2], [b, 'x'], [c, ''])} = 0.`, [r1, r2],
    `${poDiskr(1, b, c)}\nx_{1} = ${fmt(r1)}, x_{2} = ${fmt(r2)}.`, 'Нужен дискриминант или теорема Виета.');
}
function kvNepoln(rng) {
  const a = celoe(rng, 2, 5); const r = neNol(rng, -8, 8);
  return korniZ('Неполное квадратное уравнение', `Реши уравнение: ${pol([a, x2], [-a * r, 'x'])} = 0.`, [0, r],
    `Вынесем общий множитель: ${a}x(x ${zn(-r)}) = 0.\nПроизведение равно нулю, когда x = 0 или x ${zn(-r)} = 0.\nКорни: 0 и ${fmt(r)}.`, 'Общий множитель выносят за скобки; делить на x нельзя – потеряется корень.');
}
function urKvadratSkobki(rng) {
  const p = neNol(rng, -6, 6); const x = neNol(rng, -7, 7); const q = 2 * p * x + p * p;
  return chisloZ('Уравнение со скобками', `Реши уравнение: (x ${zn(p)})^{2} − x^{2} = ${fmt(q)}.`, x,
    `Раскроем квадрат: x^{2} ${zn(2 * p)}x + ${p * p} − x^{2} = ${fmt(q)}.\n${fmt(2 * p)}x = ${fmt(q)} − ${p * p} = ${fmt(q - p * p)}.\nx = ${fmt(x)}.`, 'Раскройте квадрат по формуле: x^{2} взаимно уничтожатся.');
}
function kvNeprived(rng) {
  let r; let s;
  do { r = neNol(rng, -5, 5); s = iz(rng, [-7, -5, -3, -1, 1, 3, 5, 7]); } while (2 * r + s === 0);
  const b = -(2 * r + s); const c = r * s;
  return korniZ('Квадратное уравнение', `Реши уравнение: ${pol([2, x2], [b, 'x'], [c, ''])} = 0.`, [r, s / 2],
    `${poDiskr(2, b, c)}\nКорни: ${fmt(Math.min(r, s / 2))} и ${fmt(Math.max(r, s / 2))}.`, 'Выпишите a, b, c; при a ≠ 1 в знаменателе стоит 2a.');
}
function bikv(rng) {
  const kv = [1, 2, 3, 4, 5];
  const m = celoe(rng, 0, 3); const n = celoe(rng, m + 1, 4);
  const p = kv[m]; const q = kv[n]; const t1 = p * p; const t2 = q * q;
  return korniZ('Биквадратное уравнение', `Реши уравнение: x^{4} − ${t1 + t2}x^{2} + ${t1 * t2} = 0.`, [-q, -p, p, q],
    `Пусть t = x^{2}, t ≥ 0. Тогда t^{2} − ${t1 + t2}t + ${t1 * t2} = 0.\nt_{1} = ${t1}, t_{2} = ${t2}.\nx^{2} = ${t1}: x = ±${p}; x^{2} = ${t2}: x = ±${q}.`, 'Замена t = x^{2}; каждому положительному t соответствуют два корня.');
}
function pryamPlosch(rng) {
  const w = celoe(rng, 4, 12); const d = celoe(rng, 2, 7); const s = w * (w + d);
  return chisloZ('Текстовая задача', `Длина прямоугольника на ${d} см больше ширины, а площадь равна ${s} см². Найди ширину (в см).`, w,
    `Пусть ширина x см, тогда длина x + ${d} см.\nx(x + ${d}) = ${s}, то есть x^{2} + ${d}x − ${s} = 0.\nКорни: ${w} и ${fmt(-(w + d))}. Ширина положительна: ${w} см.`, 'Обозначьте ширину за x и составьте уравнение по площади.');
}

/* ---------- дробно-рациональные ---------- */
function drobProst(rng) {
  const b = neNol(rng, -7, 7); const c = celoe(rng, 2, 6); const k = celoe(rng, 2, 7);
  return chisloZ('Дробное уравнение', `Реши уравнение: {${c * k}|x ${zn(-b)}} = ${c}.`, b + k,
    `ОДЗ: x ≠ ${fmt(b)}.\nx ${zn(-b)} = ${c * k} : ${c} = ${k}.\nx = ${fmt(b + k)} – подходит по ОДЗ.`, 'Сначала запишите, при каком x знаменатель равен нулю.');
}
function drobLin(rng) {
  let b; let k; let x; let a;
  do { b = neNol(rng, -6, 6); k = celoe(rng, 2, 4); x = celoe(rng, -6, 9); a = (k - 1) * x - k * b; } while (x === b || a === 0);
  return chisloZ('Дробное уравнение', `Реши уравнение: {x ${zn(a)}|x ${zn(-b)}} = ${k}.`, x,
    `ОДЗ: x ≠ ${fmt(b)}.\nx ${zn(a)} = ${k}(x ${zn(-b)}).\nx ${zn(a)} = ${k}x ${zn(-k * b)}.\n${k === 2 ? '' : `${k - 1}x = ${fmt((k - 1) * x)}, `}x = ${fmt(x)}.`, 'Умножьте обе части на знаменатель и не забудьте про ОДЗ.');
}
function drobProporciya(rng) {
  const m1 = celoe(rng, 2, 5); let m2;
  do { m2 = celoe(rng, 2, 7); } while (m2 === m1);
  const t = celoe(rng, 1, 5); const x = m1 * t; const d = (m2 - m1) * t;
  return chisloZ('Пропорция', `Реши уравнение: {${m1}|x} = {${m2}|x ${zn(d)}}.`, x,
    `ОДЗ: x ≠ 0 и x ≠ ${fmt(-d)}.\n${m1}(x ${zn(d)}) = ${m2}x.\n${m1}x ${zn(m1 * d)} = ${m2}x.\n${pol([m2 - m1, 'x'])} = ${fmt(m1 * d)}, x = ${x}.`, 'Произведение крайних членов пропорции равно произведению средних.');
}
function drobSokr(rng) {
  const a = celoe(rng, 2, 9); let b;
  do { b = celoe(rng, 1, 14); } while (b === 2 * a || b === a);
  return chisloZ('Сокращение дроби', `Реши уравнение: {x^{2} − ${a * a}|x − ${a}} = ${b}.`, b - a,
    `ОДЗ: x ≠ ${a}.\nx^{2} − ${a * a} = (x − ${a})(x + ${a}), после сокращения x + ${a} = ${b}.\nx = ${fmt(b - a)}.`, 'Разложите числитель как разность квадратов.');
}
function drobKv(rng) {
  const r1 = celoe(rng, 2, 7); let r2;
  do { r2 = celoe(rng, 2, 9); } while (r2 === r1);
  const s = r1 + r2; const k = r1 * r2;
  return korniZ('Дробное уравнение', `Реши уравнение: x + {${k}|x} = ${s}.`, [r1, r2],
    `ОДЗ: x ≠ 0. Умножим обе части на x:\nx^{2} − ${s}x + ${k} = 0.\n${poDiskr(1, -s, k)}\nКорни ${Math.min(r1, r2)} и ${Math.max(r1, r2)}, оба подходят по ОДЗ.`, 'Умножьте обе части на x – получится квадратное уравнение.');
}
// [собственная скорость, течение, путь в одну сторону, всё время]
export const REKA = [[10, 2, 24, 5], [10, 2, 48, 10], [12, 3, 45, 8], [14, 2, 48, 7], [15, 3, 36, 5], [16, 4, 30, 4], [16, 4, 45, 6], [18, 3, 35, 4]];
function katerReka(rng) {
  const [v, c, s, t] = iz(rng, REKA);
  const D4 = s * s + t * t * c * c; const vtoroy = (s - Math.sqrt(D4)) / t;
  return chisloZ('Движение по реке', `Катер прошёл ${s} км по течению реки и ${s} км против течения, затратив на весь путь ${t} ч. Скорость течения ${c} км/ч. Найди собственную скорость катера (в км/ч).`, v,
    `Пусть собственная скорость v км/ч, v > ${c}.\n{${s}|v + ${c}} + {${s}|v − ${c}} = ${t}.\n${s}(v − ${c}) + ${s}(v + ${c}) = ${t}(v^{2} − ${c * c}).\n${t}v^{2} − ${2 * s}v − ${t * c * c} = 0.\nКорни: ${v} и ${Math.abs(vtoroy * 100 - Math.round(vtoroy * 100)) < 1e-6 ? '' : '≈'}${fmt(vtoroy, 2)}. Подходит только ${v} км/ч.`, 'Время равно пути, делённому на скорость; скорости по и против течения разные.');
}

/* ---------- системы ---------- */
function sisLin(rng) {
  const x = neNol(rng, -5, 7); const y = neNol(rng, -5, 7);
  const a1 = celoe(rng, 2, 4); const b1 = celoe(rng, 1, 3); const a2 = celoe(rng, 1, 3); const b2 = -celoe(rng, 1, 3);
  const c1 = a1 * x + b1 * y; const c2 = a2 * x + b2 * y;
  const m1 = -b2; const m2 = b1; const k = a1 * m1 + a2 * m2;
  return paraZ('Линейная система', `Реши систему уравнений: ${pol([a1, 'x'], [b1, 'y'])} = ${fmt(c1)} и ${pol([a2, 'x'], [b2, 'y'])} = ${fmt(c2)}.`, [x, y], ['x', 'y'],
    `Умножим первое уравнение на ${m1}, второе на ${m2} и сложим – y исчезнет:\n${k}x = ${fmt(c1 * m1 + c2 * m2)}, x = ${fmt(x)}.\nИз первого уравнения: ${pol([b1, 'y'])} = ${fmt(c1)} − ${a1} · ${skob(x)} = ${fmt(b1 * y)}${b1 === 1 ? '' : `, y = ${fmt(y)}`}.`, 'Уравняйте коэффициенты при y и сложите уравнения.');
}
function sisKvadraty(rng) {
  let x; let y;
  do { x = neNol(rng, -8, 9); y = neNol(rng, -8, 9); } while (Math.abs(x) === Math.abs(y));
  const d = x - y; const s = x + y; const r = x * x - y * y;
  return paraZ('Система второй степени', `Реши систему уравнений: x^{2} − y^{2} = ${fmt(r)} и x − y = ${fmt(d)}.`, [x, y], ['x', 'y'],
    `(x − y)(x + y) = ${fmt(r)}, а x − y = ${fmt(d)}, поэтому x + y = ${fmt(s)}.\nСложим x − y = ${fmt(d)} и x + y = ${fmt(s)}: 2x = ${fmt(2 * x)}, x = ${fmt(x)}.\ny = ${fmt(s)} − ${skob(x)} = ${fmt(y)}.`, 'Разложите разность квадратов на множители.');
}
function parabPryam(rng) {
  const [r1, r2] = dvaKornya(rng, -5, 6);
  const k = r1 + r2; const b = -r1 * r2;
  return korniZ('Пересечение графиков', `Найди абсциссы точек пересечения графиков y = x^{2} и y = ${pol([k, 'x'], [b, ''])}.`, [r1, r2],
    `x^{2} = ${pol([k, 'x'], [b, ''])}, то есть ${pol([1, x2], [-k, 'x'], [-b, ''])} = 0.\n${poDiskr(1, -k, -b)}\nx_{1} = ${fmt(r1)}, x_{2} = ${fmt(r2)}.`, 'Приравняйте правые части.');
}
function sisViet(rng) {
  const x = celoe(rng, 2, 8); const y = celoe(rng, x + 1, x + 7);
  return paraZ('Система с произведением', `Реши систему уравнений x + y = ${x + y} и xy = ${x * y}, если x < y.`, [x, y], ['x', 'y'],
    `y = ${x + y} − x, тогда x(${x + y} − x) = ${x * y}.\nx^{2} − ${x + y}x + ${x * y} = 0, корни ${x} и ${y}.\nТак как x < y: x = ${x}, y = ${y}.`, 'Выразите y из первого уравнения и подставьте во второе.');
}
function sisSummaKv(rng) {
  const y = celoe(rng, 1, 7); const d = celoe(rng, 1, 5); const x = y + d; const q = x * x + y * y;
  return paraZ('Система второй степени', `Реши систему уравнений x − y = ${d} и x^{2} + y^{2} = ${q}, если x > 0 и y > 0.`, [x, y], ['x', 'y'],
    `x = y + ${d}, тогда (y + ${d})^{2} + y^{2} = ${q}.\n2y^{2} + ${2 * d}y − ${q - d * d} = 0, то есть ${pol([1, 'y^{2}'], [d, 'y'], [-(q - d * d) / 2, ''])} = 0.\nКорни: ${y} и ${fmt(-x)}. По условию y = ${y}, тогда x = ${x}.`, 'Выразите x через y и подставьте во второе уравнение.');
}
function sisPryam(rng) {
  const w = celoe(rng, 3, 11); const l = celoe(rng, w + 1, w + 8); const P = 2 * (w + l); const S = w * l;
  return chisloZ('Задача на систему', `Периметр прямоугольника равен ${P} см, а площадь – ${S} см². Найди большую сторону (в см).`, l,
    `Пусть стороны a и b: a + b = ${w + l}, ab = ${S}.\nСтороны – корни уравнения t^{2} − ${w + l}t + ${S} = 0.\nt = ${w} или t = ${l}. Большая сторона ${l} см.`, 'Полупериметр даёт сумму сторон, площадь – их произведение.');
}

/* ---------- неравенства ---------- */
function nerLin(rng) {
  const c = celoe(rng, 1, 4); const a = c + celoe(rng, 1, 4); const x = neNol(rng, -6, 7); const b = neNol(rng, -9, 9);
  const d = (a - c) * x + b;
  return promZ('Линейное неравенство', `Реши неравенство: ${pol([a, 'x'], [b, ''])} < ${pol([c, 'x'], [d, ''])}.`, { a: -Infinity, b: x, la: false, pa: false },
    `${pol([a, 'x'], [-c, 'x'])} < ${fmt(d)} − ${skob(b)}.\n${pol([a - c, 'x'])} < ${fmt(d - b)}.\nx < ${fmt(x)}.`, 'Слагаемые с x – в левую часть, числа – в правую.');
}
function nerMinus(rng) {
  const a = celoe(rng, 2, 6); const x = neNol(rng, -6, 7); const b = neNol(rng, -9, 9); const c = b - a * x;
  return promZ('Неравенство с минусом', `Реши неравенство: ${fmt(b)} − ${a}x ≥ ${fmt(c)}.`, { a: -Infinity, b: x, la: false, pa: true },
    `−${a}x ≥ ${fmt(c)} − ${skob(b)}.\n−${a}x ≥ ${fmt(c - b)}.\nДелим на −${a} и меняем знак неравенства: x ≤ ${fmt(x)}.`, 'При делении на отрицательное число знак неравенства меняется.');
}
function nerSistema(rng) {
  const lo = celoe(rng, -6, 3); const hi = lo + celoe(rng, 2, 7);
  const a = celoe(rng, 2, 4); const b = neNol(rng, -7, 7); const c = celoe(rng, 2, 5); const d = neNol(rng, -7, 7);
  const e1 = a * lo + b; const e2 = c * hi + d;
  return promZ('Система неравенств', `Реши систему неравенств: ${pol([a, 'x'], [b, ''])} > ${fmt(e1)} и ${pol([c, 'x'], [d, ''])} ≤ ${fmt(e2)}.`, { a: lo, b: hi, la: false, pa: true },
    `Первое: ${a}x > ${fmt(e1 - b)}, x > ${fmt(lo)}.\nВторое: ${c}x ≤ ${fmt(e2 - d)}, x ≤ ${fmt(hi)}.\nОбщая часть: (${fmt(lo)}; ${fmt(hi)}].`, 'Решите каждое неравенство и отметьте оба на одной прямой.');
}
function nerKv(rng) {
  const [r1, r2] = dvaKornya(rng);
  return promZ('Квадратное неравенство', `Реши неравенство: ${pol([1, x2], [-(r1 + r2), 'x'], [r1 * r2, ''])} < 0.`, { a: r1, b: r2, la: false, pa: false },
    `Корни трёхчлена: x_{1} = ${fmt(r1)}, x_{2} = ${fmt(r2)}.\nВетви параболы направлены вверх, значения отрицательны между корнями.\nОтвет: (${fmt(r1)}; ${fmt(r2)}).`, 'Найдите корни и представьте параболу.');
}
function nerCelye(rng) {
  let r; let s;
  do { r = celoe(rng, -6, 1); s = iz(rng, [3, 5, 7, 9, 11]); } while (2 * r + s === 0 || r === 0);
  const n = Math.floor(s / 2) - r + 1;
  return chisloZ('Целые решения неравенства', `Сколько целых решений имеет неравенство ${pol([2, x2], [-(2 * r + s), 'x'], [r * s, ''])} ≤ 0?`, n,
    `Корни трёхчлена: ${fmt(r)} и ${fmt(s / 2)}.\nРешение: ${fmt(r)} ≤ x ≤ ${fmt(s / 2)}.\nЦелые числа от ${fmt(r)} до ${Math.floor(s / 2)}, всего ${n}.`, 'Найдите промежуток, а затем пересчитайте целые числа в нём, не забыв про ноль.');
}
function nerKoren(rng) {
  let r1; let r2;
  do { r1 = celoe(rng, -7, 2); r2 = r1 + celoe(rng, 3, 9); } while (r2 === -r1 || r1 * r2 === 0);
  const n = r2 - r1 - 1;
  return chisloZ('Область определения', `Сколько целых чисел не входит в область определения функции y = √{${pol([1, x2], [-(r1 + r2), 'x'], [r1 * r2, ''])}}?`, n,
    `Нужно ${pol([1, x2], [-(r1 + r2), 'x'], [r1 * r2, ''])} ≥ 0.\nКорни: ${fmt(r1)} и ${fmt(r2)}; выражение отрицательно при ${fmt(r1)} < x < ${fmt(r2)}.\nЦелые числа от ${fmt(r1 + 1)} до ${fmt(r2 - 1)}: всего ${n}.`, 'Под корнем не может стоять отрицательное число.');
}

/* ---------- функции ---------- */
function funZnach(rng) {
  const a = iz(rng, [2, 3, -2, -3]); const b = neNol(rng, -6, 6); const c = neNol(rng, -8, 8); const x = iz(rng, [-4, -3, -2, 2, 3, 4]);
  const y = a * x * x + b * x + c;
  return chisloZ('Значение функции', `Функция задана формулой f(x) = ${pol([a, x2], [b, 'x'], [c, ''])}. Найди f(${fmt(x)}).`, y,
    `f(${fmt(x)}) = ${fmt(a)} · ${skob(x)}^{2} ${zn(b)} · ${skob(x)} ${zn(c)} =\n= ${fmt(a * x * x)} ${zn(b * x)} ${zn(c)} = ${fmt(y)}.`, 'Подставляя отрицательное число, берите его в скобки.');
}
function funVershina(rng) {
  const a = iz(rng, [1, -1, 2, -2]); const x = neNol(rng, -5, 5); const y = neNol(rng, -8, 8);
  const b = -2 * a * x; const c = a * x * x + y;
  return paraZ('Вершина параболы', `Найди координаты вершины параболы y = ${pol([a, x2], [b, 'x'], [c, ''])}.`, [x, y], null,
    `x_{0} = −{b|2a} = {${fmt(-b)}|${fmt(2 * a)}} = ${fmt(x)}.\ny_{0} = y(${fmt(x)}) = ${fmt(a * x * x)} ${zn(b * x)}${c ? ` ${zn(c)}` : ''} = ${fmt(y)}.\nВершина (${fmt(x)}; ${fmt(y)}).`, 'Абсцисса вершины равна −b : (2a), ординату находят подстановкой.');
}
function funNuli(rng) {
  const [r1, r2] = dvaKornya(rng);
  const b = r1 + r2; const c = -r1 * r2;
  return korniZ('Нули функции', `Найди нули функции y = ${pol([-1, x2], [b, 'x'], [c, ''])}.`, [r1, r2],
    `${pol([-1, x2], [b, 'x'], [c, ''])} = 0, умножим на −1:\n${pol([1, x2], [-b, 'x'], [-c, ''])} = 0.\n${poDiskr(1, -b, -c)}\nНули: ${fmt(r1)} и ${fmt(r2)}.`, 'Нули функции – значения x, при которых y = 0.');
}
function funNaib(rng) {
  const x = neNol(rng, -5, 5); const y = neNol(rng, -9, 12); const b = 2 * x; const c = y - x * x;
  return chisloZ('Наибольшее значение', `Найди наибольшее значение функции y = ${pol([-1, x2], [b, 'x'], [c, ''])}.`, y,
    `Ветви параболы направлены вниз, наибольшее значение – в вершине.\nx_{0} = {${fmt(-b)}|−2} = ${fmt(x)}.\ny(${fmt(x)}) = ${fmt(-x * x)} ${zn(b * x)}${c ? ` ${zn(c)}` : ''} = ${fmt(y)}.`, 'Куда направлены ветви и где находится самая высокая точка?');
}
function funOblast(rng) {
  const k = celoe(rng, 2, 5); const x = neNol(rng, -6, 8); const ost = celoe(rng, 1, k - 1); const b = k * x + ost;
  return chisloZ('Область определения', `Найди наибольшее целое значение x из области определения функции y = √{${fmt(b)} − ${k}x}.`, x,
    `${fmt(b)} − ${k}x ≥ 0.\n−${k}x ≥ ${fmt(-b)}, x ≤ ${drobRazm(b, k)}.\nНаибольшее целое: ${fmt(x)}.`, 'Выражение под корнем должно быть неотрицательным.');
}
function funTochki(rng) {
  const b = neNol(rng, -6, 6); const c = neNol(rng, -8, 8); const p = celoe(rng, -4, -1); const q = celoe(rng, 1, 4);
  const yp = p * p + b * p + c; const yq = q * q + b * q + c;
  return paraZ('Коэффициенты по точкам', `Парабола y = x^{2} + bx + c проходит через точки A(${fmt(p)}; ${fmt(yp)}) и B(${fmt(q)}; ${fmt(yq)}). Найди b и c.`, [b, c], ['b', 'c'],
    `Точка A: ${pol([p * p, ''], [p, 'b'], [1, 'c'])} = ${fmt(yp)}.\nТочка B: ${pol([q * q, ''], [q, 'b'], [1, 'c'])} = ${fmt(yq)}.\nВычтем первое из второго: ${q * q - p * p === 0 ? '' : `${fmt(q * q - p * p)} + `}${q - p}b = ${fmt(yq - yp)}, b = ${fmt(b)}.\nc = ${fmt(yq)} − ${q * q} − ${q} · ${skob(b)} = ${fmt(c)}.`, 'Подставьте координаты каждой точки – получится система с b и c.');
}

/* ---------- прогрессии ---------- */
function progAn(rng) {
  const a1 = neNol(rng, -9, 12); const d = neNol(rng, -7, 7); const n = celoe(rng, 8, 25); const an = a1 + (n - 1) * d;
  return chisloZ('Арифметическая прогрессия', `В арифметической прогрессии a_{1} = ${fmt(a1)}, d = ${fmt(d)}. Найди a_{${n}}.`, an,
    `a_{${n}} = a_{1} + ${n - 1}d = ${fmt(a1)} + ${n - 1} · ${skob(d)} = ${fmt(an)}.`, 'Формула n-го члена: a_{n} = a_{1} + (n − 1)d.');
}
function progD(rng) {
  const a1 = neNol(rng, -8, 10); const d = neNol(rng, -7, 7); const n = celoe(rng, 6, 15); const an = a1 + (n - 1) * d;
  return chisloZ('Разность прогрессии', `В арифметической прогрессии a_{1} = ${fmt(a1)}, a_{${n}} = ${fmt(an)}. Найди разность d.`, d,
    `a_{${n}} = a_{1} + ${n - 1}d.\n${n - 1}d = ${fmt(an)} − ${skob(a1)} = ${fmt(an - a1)}.\nd = ${fmt(d)}.`, 'Между первым и n-м членом ровно n − 1 шаг.');
}
function progBn(rng) {
  const b1 = celoe(rng, 2, 6); const q = iz(rng, [2, 3, -2]); const n = q === 3 ? celoe(rng, 4, 5) : celoe(rng, 4, 7); const bn = b1 * q ** (n - 1);
  return chisloZ('Геометрическая прогрессия', `В геометрической прогрессии b_{1} = ${b1}, q = ${fmt(q)}. Найди b_{${n}}.`, bn,
    `b_{${n}} = b_{1} · q^{${n - 1}} = ${b1} · ${skob(q)}^{${n - 1}} = ${b1} · ${skob(q ** (n - 1))} = ${fmt(bn)}.`, 'Формула n-го члена: b_{n} = b_{1} · q^{n−1}.');
}
function progSn(rng) {
  const a1 = celoe(rng, 2, 9); const d = celoe(rng, 2, 6); const n = iz(rng, [10, 12, 15, 16, 20]); const an = a1 + (n - 1) * d; const s = (a1 + an) * n / 2;
  return chisloZ('Сумма арифметической прогрессии', `Найди сумму первых ${n} членов арифметической прогрессии, у которой a_{1} = ${a1} и d = ${d}.`, s,
    `a_{${n}} = ${a1} + ${n - 1} · ${d} = ${an}.\nS_{${n}} = {(${a1} + ${an}) · ${n}|2} = ${fmt(s)}.`, 'Сначала найдите последний член, потом сумму.');
}
function progGeomSn(rng) {
  const b1 = celoe(rng, 2, 5); const q = iz(rng, [2, 3]); const n = celoe(rng, 4, 6); const s = b1 * (q ** n - 1) / (q - 1);
  return chisloZ('Сумма геометрической прогрессии', `Найди сумму первых ${n} членов геометрической прогрессии, у которой b_{1} = ${b1} и q = ${q}.`, s,
    `S_{${n}} = {b_{1}(q^{${n}} − 1)|q − 1} = {${b1} · (${q ** n} − 1)|${q - 1}} = ${fmt(s)}.`, 'Формула суммы: S_{n} = b_{1}(q^{n} − 1) : (q − 1).');
}
function progZal(rng) {
  const a1 = celoe(rng, 12, 22); const d = iz(rng, [2, 3, 4]); const n = celoe(rng, 9, 18); const an = a1 + (n - 1) * d; const s = (a1 + an) * n / 2;
  return chisloZ('Задача на прогрессию', `В зале ${n} рядов. В первом ряду ${a1} мест, а в каждом следующем на ${d} места больше, чем в предыдущем. Сколько всего мест в зале?`, s,
    `Это арифметическая прогрессия: a_{1} = ${a1}, d = ${d}, n = ${n}.\nПоследний ряд: ${a1} + ${n - 1} · ${d} = ${an} мест.\nВсего: {(${a1} + ${an}) · ${n}|2} = ${s}.`, 'Числа мест в рядах образуют арифметическую прогрессию.');
}

export const ALGEBRA = {
  'alg-urav': [kvPriv, kvNepoln, urKvadratSkobki, kvNeprived, bikv, pryamPlosch],
  'alg-drob': [drobProst, drobLin, drobProporciya, drobSokr, drobKv, katerReka],
  'alg-sys': [sisLin, sisKvadraty, parabPryam, sisViet, sisSummaKv, sisPryam],
  'alg-nerav': [nerLin, nerMinus, nerSistema, nerKv, nerCelye, nerKoren],
  'alg-funk': [funZnach, funNuli, funOblast, funVershina, funNaib, funTochki],
  'alg-prog': [progAn, progD, progBn, progSn, progGeomSn, progZal],
  'alg-h1': [kvPriv, funZnach, nerLin, drobKv, nerKv, pryamPlosch],
  'alg-god': [urKvadratSkobki, progAn, nerMinus, katerReka, funNaib, sisViet],
};

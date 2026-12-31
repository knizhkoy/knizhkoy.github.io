import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  KLASSY, VSE_IMENA, htmlDrobi, poluchitTemy, proveritVariant, proveritZadanie, sobratRabotu,
} from '../site/js/engine/smk56.js';
import { KEGL, rabotaVListy } from '../site/js/engine/smk56-list.js';
import { KLETKA, risunok } from '../site/js/engine/smk56-risunki.js';
import { shirina } from '../site/js/engine/shirina.js';

/* ---------- Независимый пересчёт по тексту условия: своя точная арифметика, движок тем не используется ---------- */
const g = (a, b) => (b ? g(b, a % b) : a < 0n ? -a : a);
const Q = (a, b = 1n) => { a = BigInt(a); b = BigInt(b); if (b < 0n) { a = -a; b = -b; } assert.ok(b !== 0n, 'деление на нуль'); const d = g(a, b) || 1n; return [a / d, b / d]; };
const add = (x, y) => Q(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
const neg = (x) => [-x[0], x[1]];
const sub = (x, y) => add(x, neg(y));
const mul = (x, y) => Q(x[0] * y[0], x[1] * y[1]);
const div = (x, y) => Q(x[0] * y[1], x[1] * y[0]);
const cmp = (x, y) => { const d = sub(x, y)[0]; return d > 0n ? 1 : d < 0n ? -1 : 0; };
const eq = (x, y) => cmp(x, y) === 0;
const clean = (s) => String(s).replace(/(\d)\u00a0(?=\d{3}(?!\d))/g, '$1').replace(/\u00a0/g, ' ').replace(/−/g, '-');
/** Число из текста: «3,05», «2 1/3», «-3/4». */
function num(s) {
  const t = clean(s).trim();
  let m = /^(-)?(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
  if (m) { const v = add(Q(m[2] ?? 0), Q(m[3], m[4])); return m[1] ? neg(v) : v; }
  m = /^(-)?(\d+)(?:,(\d+))?$/.exec(t);
  assert.ok(m, `не число: «${s}»`);
  const d = m[3] ?? '';
  const v = Q(m[2] + d, 10n ** BigInt(d.length));
  return m[1] ? neg(v) : v;
}
/** Значение выражения при x = X. */
function vych(expr, X = Q(0)) {
  const toks = clean(expr).match(/\d+ \d+\/\d+|\d+\/\d+|\d+(?:,\d+)?|[x+\-·:()²³|/]|\S/g) ?? [];
  let i = 0;
  const summa = () => {
    let v = proizv();
    while (toks[i] === '+' || toks[i] === '-') { const op = toks[i++]; v = op === '+' ? add(v, proizv()) : sub(v, proizv()); }
    return v;
  };
  const proizv = () => {
    let v = mnozh();
    while (toks[i] === '·' || toks[i] === ':' || toks[i] === '/') { const op = toks[i++]; v = op === '·' ? mul(v, mnozh()) : div(v, mnozh()); }
    return v;
  };
  const mnozh = () => {
    if (toks[i] === '-') { i++; return neg(mnozh()); }
    let v = atom();
    while (toks[i] === '²' || toks[i] === '³') v = toks[i++] === '²' ? mul(v, v) : mul(mul(v, v), v);
    if (toks[i] === 'x' || toks[i] === '(') v = mul(v, mnozh());
    return v;
  };
  const atom = () => {
    const t = toks[i++];
    if (t === '(' || t === '|') {
      const v = summa();
      assert.equal(toks[i++], t === '(' ? ')' : '|', `скобки: ${expr}`);
      return t === '|' && v[0] < 0n ? neg(v) : v;
    }
    if (t === 'x') return X;
    assert.ok(t && /^\d/.test(t), `не разобрано: ${expr}`);
    return num(t);
  };
  const v = summa();
  assert.equal(i, toks.length, `лишнее в выражении: ${expr}`);
  return v;
}
/** Корень линейного уравнения. */
function koren(uravnenie) {
  const [l, r] = uravnenie.split('=');
  const f = (x) => sub(vych(l, x), vych(r, x));
  const f0 = f(Q(0));
  const k = sub(f(Q(1)), f0);
  const x = neg(div(f0, k));
  assert.ok(eq(f(x), Q(0)), `уравнение не линейное: ${uravnenie}`);
  return x;
}
const NUM = String.raw`(-?(?:\d+ \d+\/\d+|\d+\/\d+|\d+(?:,\d+)?))`;
const re = (s) => new RegExp(s.replace(/#/g, NUM));
const nodN = (a, b) => (b ? nodN(b, a % b) : a);
const nokN = (a, b) => (a * b) / nodN(a, b);
const spisok = (s) => clean(s).split(/, | и /).map(Number);
const okrug = (x, z) => { const k = 10n ** BigInt(z); return Q((x[0] * k * 2n + x[1]) / (x[1] * 2n), k); };
const cifry = (maska, delit) => Array.from({ length: 10 }, (_, c) => c).filter((c) => Number(maska.replace('*', c)) % delit === 0);

const PI = Q(314, 100);
const [N100, N1000] = [Q(100), Q(1000)];
const RESH = [
  // чертежи: значение берётся из самих линий, а не из параметров
  [/^Найди по чертежу координату точки A\./, (m, z) => {
    const { els } = risunok(z.ris);
    const cx = (e) => e.x + shirina(e.t, e.size) / 2;
    const nol = els.find((e) => e.k === 'nol'); const met = els.find((e) => e.k === 'metka'); const p = els.find((e) => e.k === 'tochka');
    const px = Number(p.d.slice(1).split(' ')[0]) - 0.8;
    const ticks = els.filter((e) => e.k === 'delenie').map((e) => Number(e.d.slice(1).split(' ')[0]));
    assert.ok(ticks.some((t) => Math.abs(t - px) < 0.05), 'точка не на делении');
    return Q(Math.round((Number(met.t) * (px - cx(nol))) / (cx(met) - cx(nol))));
  }],
  [/^Найди по чертежу координаты точки A\./, (m, z) => {
    const { els } = risunok(z.ris);
    const xy = (k) => els.find((e) => e.k === k).d.match(/-?[\d.]+/g).map(Number);
    const [, oy] = xy('osx'); const [ox] = xy('osy');
    const p = xy('tochka');
    return [Q(Math.round((p[0] - 0.8 - ox) / KLETKA)), Q(Math.round((oy - p[1]) / KLETKA))];
  }],
  [re('^На чертеже (прямой|развёрнутый) угол разделён лучом на два угла\\. Один из них равен #°'), (m, z) => {
    const { els } = risunok(z.ris);
    const ugol = (k) => { const [x1, y1, x2, y2] = els.find((e) => e.k === k).d.match(/-?[\d.]+/g).map(Number); return (Math.atan2(y1 - y2, x2 - x1) * 180) / Math.PI; };
    const ves = m[1] === 'прямой' ? 90 : 180;
    assert.ok(Math.abs(ugol('konec') - ugol('nachalo') - ves) < 0.1, 'полный угол на чертеже');
    assert.ok(Math.abs(ugol('seredina') - Number(m[2])) < 0.1, 'внутренний луч на чертеже');
    assert.equal(els.find((e) => e.k === 'izvestno').t, `${m[2]}°`);
    return Q(ves - Number(m[2]));
  }],
  [re('^Дана точка A\\(#\\)\\. Точка B лежит правее точки A на # '), (m) => add(num(m[1]), num(m[2]))],
  [re('^Дана точка M\\(#\\)\\. Точка K лежит левее точки M на # '), (m) => sub(num(m[1]), num(m[2]))],
  [re('между точками C\\(#\\) и D\\(#\\)\\?'), (m) => sub(num(m[2]), num(m[1]))],
  [re('середины отрезка EF, если E\\(#\\), F\\(#\\)'), (m) => div(add(num(m[1]), num(m[2])), Q(2))],
  [re('^Дан|^У \\S+ # мар\\S+, а у \\S+ на # меньше'), (m) => sub(mul(num(m[1]), Q(2)), num(m[2]))],
  [re('^В трёх коробках # \\S+\\. В первой коробке #, а во второй на # больше'), (m) => sub(num(m[1]), add(mul(num(m[2]), Q(2)), num(m[3])))],
  [re('^Найди произведение чисел # и #\\.'), (m) => mul(num(m[1]), num(m[2]))],
  [re('^Найди частное чисел # и #\\.'), (m) => div(num(m[1]), num(m[2]))],
  [re('^Привезли # \\S+ яблок по # кг и столько же ящиков груш по # кг'), (m) => mul(num(m[1]), add(num(m[2]), num(m[3])))],
  [re('^Во сколько раз число # больше числа #\\?'), (m) => div(num(m[1]), num(m[2]))],
  [re('^В библиотеке # \\S+ расставили поровну на # '), (m) => div(num(m[1]), num(m[2]))],
  [re('^В # одинаковых коробках # \\S+\\. Сколько карандашей в # таких же'), (m) => mul(div(num(m[2]), num(m[1])), num(m[3]))],
  [/^На сколько значение (.+) больше значения (.+)\?$/, (m) => sub(vych(m[1]), vych(m[2]))],
  [re('^Найди остаток от деления # на #\\.'), (m) => Q(num(m[1])[0] % num(m[2])[0])],
  [re('^Найди неполное частное при делении # на #\\.'), (m) => Q(num(m[1])[0] / num(m[2])[0])],
  [re('^В коробку кладут по # \\S+\\. Всего есть # '), (m) => Q(num(m[2])[0] / num(m[1])[0])],
  [re('прибавить к #, чтобы сумма разделилась на #'), (m) => Q((num(m[2])[0] - (num(m[1])[0] % num(m[2])[0])) % num(m[2])[0])],
  [re('^При делении числа на # получили неполное частное # и наибольший'), (m) => sub(add(mul(num(m[1]), num(m[2])), num(m[1])), Q(1))],
  [re('^Автомобиль ехал # ч со скоростью # км/ч'), (m) => mul(num(m[1]), num(m[2]))],
  [re('^Велосипедист проехал # км за # ч\\.'), (m) => div(num(m[1]), num(m[2]))],
  [re('шла со скоростью # км/ч и прошла # км'), (m) => div(num(m[2]), num(m[1]))],
  [re('со скоростями # км/ч и # км/ч\\. Они встретились через # ч'), (m) => mul(add(num(m[1]), num(m[2])), num(m[3]))],
  [re('^Собственная скорость катера # км/ч, скорость течения реки # км/ч\\. За сколько часов катер пройдёт # км против'), (m) => div(num(m[3]), sub(num(m[1]), num(m[2])))],
  [/^Найди среднее арифметическое чисел (.+)\.$/, (m) => { const a = spisok(m[1]); return Q(a.reduce((s, v) => s + v, 0), a.length); }],
  [/^За четыре дня \S+ прочитал (\d+), (\d+), (\d+) и (\d+) /, (m) => Q(Number(m[1]) + Number(m[2]) + Number(m[3]) + Number(m[4]), 4)],
  [re('^Среднее арифметическое двух чисел равно #\\. Одно из них равно #'), (m) => sub(mul(num(m[1]), Q(2)), num(m[2]))],
  [re('^Среднее арифметическое четырёх чисел равно #\\. .*стало равно #\\.'), (m) => sub(mul(num(m[2]), Q(5)), mul(num(m[1]), Q(4)))],
  [re('^Угол равен #°\\. Какой это угол'), (m) => { const v = Number(m[1]); return v < 90 ? 'острый' : v === 90 ? 'прямой' : v < 180 ? 'тупой' : 'развёрнутый'; }],
  [re('угол ABD равен #°, угол DBC равен #°'), (m) => add(num(m[1]), num(m[2]))],
  [re('в # раза? больше другого\\. Найди меньший угол'), (m) => div(Q(180), add(num(m[1]), Q(1)))],
  [re('площадь прямоугольника со сторонами # см и # см'), (m) => mul(num(m[1]), num(m[2]))],
  [re('^Найди периметр квадрата со стороной # см'), (m) => mul(num(m[1]), Q(4))],
  [re('^Найди периметр прямоугольника со сторонами # дм и # дм'), (m) => mul(add(num(m[1]), num(m[2])), Q(2))],
  [re('^Площадь прямоугольника # кв\\. см, одна сторона # см'), (m) => div(num(m[1]), num(m[2]))],
  [re('^Периметр прямоугольника # см, одна из его сторон # см'), (m) => mul(num(m[2]), sub(div(num(m[1]), Q(2)), num(m[2])))],
  [re('параллелепипеда с измерениями # см, # см и # см'), (m) => mul(mul(num(m[1]), num(m[2])), num(m[3]))],
  [re('^Найди объём куба с ребром # см'), (m) => mul(mul(num(m[1]), num(m[1])), num(m[1]))],
  [re('^Аквариум имеет длину # дм, ширину # дм и высоту # дм'), (m) => mul(mul(num(m[1]), num(m[2])), num(m[3]))],
  [re('^Объём ящика # куб\\. дм, площадь его дна # кв\\. дм'), (m) => div(num(m[1]), num(m[2]))],
  [re('кубиков с ребром 2 см можно уложить в коробку с измерениями # см, # см и # см'), (m) => Q((num(m[1])[0] / 2n) * (num(m[2])[0] / 2n) * (num(m[3])[0] / 2n))],
  [re('^Поставь знак < или > между (?:дробями|числами): # и #\\.'), (m) => (cmp(num(m[1]), num(m[2])) > 0 ? '>' : cmp(num(m[1]), num(m[2])) < 0 ? '<' : '=')],
  [re('^Пирог разрезали на # \\S+ \\S+ и съели # '), (m) => div(sub(num(m[1]), num(m[2])), num(m[1]))],
  [re('^Сколько минут в # часа'), (m) => mul(num(m[1]), Q(60))],
  [re('правильных дробей со знаменателем #, которые больше дроби (\\d+)/\\d+'), (m) => Q(Number(m[1]) - 1 - Number(m[2]))],
  [re('в первый день прочитала # книги, а во второй – # книги'), (m) => add(num(m[1]), num(m[2]))],
  [re('^Туристы в первый день прошли # маршрута, а во второй – на # маршрута меньше'), (m) => sub(sub(Q(1), num(m[1])), sub(num(m[1]), num(m[2])))],
  [re('^Запиши смешанное число # в виде неправильной'), (m) => num(m[1])],
  [re('^Выдели целую часть из дроби # '), (m) => num(m[1])],
  [re('^Найди # от числа #\\.'), (m) => mul(num(m[1]), num(m[2]))],
  [re('^В книге # \\S+\\. \\S+ прочитал # книги'), (m) => mul(num(m[1]), num(m[2]))],
  [re('^Длина ленты # м\\. Отрезали # ленты'), (m) => mul(num(m[1]), sub(Q(1), num(m[2])))],
  [re('^Найди число, если # этого числа равны #\\.'), (m) => div(num(m[2]), num(m[1]))],
  [re('^В коробке # \\S+: # из них цветные'), (m) => mul(num(m[1]), sub(mul(num(m[2]), Q(2)), Q(1)))],
  [re('^Запиши число # в виде десятичной дроби'), (m) => num(m[1])],
  [re('^Вырази # см в метрах'), (m) => div(num(m[1]), N100)],
  [re('^Вырази # г в килограммах'), (m) => div(num(m[1]), N1000)],
  [re('наибольшее число с двумя знаками после запятой, которое меньше #\\.'), (m) => sub(num(m[1]), Q(1, 100))],
  [re('^Длина одной верёвки # м, а другая на # м длиннее'), (m) => add(mul(num(m[1]), Q(2)), num(m[2]))],
  [re('^Периметр треугольника # см\\. Две его стороны равны # см и # см'), (m) => sub(num(m[1]), add(num(m[2]), num(m[3])))],
  [re('^Округли число # до (единиц|десятых|сотых)\\.'), (m) => okrug(num(m[1]), { единиц: 0, десятых: 1, сотых: 2 }[m[2]])],
  [re('которое при округлении до единиц даёт #\\.'), (m) => sub(num(m[1]), Q(1, 2))],
  [re('^Найди # % от числа #\\.'), (m) => div(mul(num(m[1]), num(m[2])), N100)],
  [re('^В библиотеке # \\S+\\. Из них # % – словари'), (m) => div(mul(num(m[1]), num(m[2])), N100)],
  [re('^Запиши # % в виде десятичной'), (m) => div(num(m[1]), N100)],
  [re('^Рюкзак стоит # руб\\. .* со скидкой # %'), (m) => mul(num(m[1]), sub(Q(1), div(num(m[2]), N100)))],
  // 6 класс
  [/^Какое из чисел (\d+), (\d+) и (\d+) делится на (\d)\?$/, (m) => { const a = [m[1], m[2], m[3]].map(Number).filter((v) => v % Number(m[4]) === 0); assert.equal(a.length, 1); return Q(a[0]); }],
  [/цифру (?:нужно )?поставить вместо \* в числе ([\d*]+), чтобы оно делилось на (\d+)\?$/, (m, z) => {
    const c = cifry(m[1], Number(m[2]));
    assert.ok(c.length, z.vopros);
    if (!z.vopros.includes('наименьшую')) assert.equal(c.length, 1, `не одна цифра: ${z.vopros}`);
    return Q(c[0]);
  }],
  [/^Найди НОД\((.+)\)\.$/, (m) => Q(spisok(m[1]).reduce(nodN))],
  [/^Найди наибольший общий делитель чисел (\d+) и (\d+)\./, (m) => Q(nodN(Number(m[1]), Number(m[2])))],
  [/^Являются ли числа (\d+) и (\d+) взаимно простыми/, (m) => (nodN(Number(m[1]), Number(m[2])) === 1 ? 'да' : 'нет')],
  [/^Из (\d+) мандаринов и (\d+) конфет/, (m) => Q(nodN(Number(m[1]), Number(m[2])))],
  [/^Найди НОК\((.+)\)\.$/, (m) => Q(spisok(m[1]).reduce(nokN))],
  [/^Найди наименьшее общее кратное чисел (\d+) и (\d+)\./, (m) => Q(nokN(Number(m[1]), Number(m[2])))],
  [/^Найди НОК взаимно простых чисел (\d+) и (\d+)\./, (m) => { assert.equal(nodN(Number(m[1]), Number(m[2])), 1); return Q(Number(m[1]) * Number(m[2])); }],
  [/каждые (\d+) мин, второй – каждые (\d+) мин/, (m) => Q(nokN(Number(m[1]), Number(m[2])))],
  [re('^В первый день \\S+ прочитал # книги, во второй – # книги'), (m) => sub(Q(1), add(num(m[1]), num(m[2])))],
  [re('^В классе # \\S+, # из них пошли'), (m) => mul(num(m[1]), sub(Q(1), num(m[2])))],
  [re('^Длина маршрута # км\\. \\S+ прошла # маршрута в первый день и # маршрута'), (m) => mul(num(m[1]), sub(sub(Q(1), num(m[2])), num(m[3])))],
  [re('было # \\S+\\. Сначала он подарил # всех наклеек, а потом # остатка'), (m) => mul(mul(num(m[1]), sub(Q(1), num(m[2]))), sub(Q(1), num(m[3])))],
  [re('^Запиши отношение # : # несократимой'), (m) => div(num(m[1]), num(m[2]))],
  [re('^Запиши отношение # см к # м '), (m) => div(num(m[1]), mul(num(m[2]), N100))],
  [re('^Запиши отношение # г к 1 кг'), (m) => div(num(m[1]), N1000)],
  [re('^Сколько процентов составляет число # от числа #\\?'), (m) => mul(div(num(m[1]), num(m[2])), N100)],
  [re('^Число # разделили на две части в отношении # : #'), (m) => { const a = num(m[2]); const b = num(m[3]); return mul(div(num(m[1]), add(a, b)), cmp(a, b) > 0 ? a : b); }],
  [re('^Найди x из пропорции: # : x = # : #\\.'), (m) => div(mul(num(m[1]), num(m[3])), num(m[2]))],
  [re('^Найди x из пропорции: (x : .+)\\.$'), (m) => koren(m[1])],
  [re('^Верна ли пропорция # : # = # : # '), (m) => (eq(div(num(m[1]), num(m[2])), div(num(m[3]), num(m[4]))) ? 'да' : 'нет')],
  [/^Реши (?:уравнение|пропорцию): (.+)\.$/, (m) => koren(m[1])],
  [re('^За # кг груш заплатили # руб\\. Сколько рублей стоят # кг'), (m) => mul(div(num(m[2]), num(m[1])), num(m[3]))],
  [re('^Бригада из # маляров красит забор за # ч\\. .* бригада из # маляров'), (m) => div(mul(num(m[1]), num(m[2])), num(m[3]))],
  [re('^Поезд прошёл расстояние между станциями за # ч со скоростью # км/ч\\. .* со скоростью # км/ч'), (m) => div(mul(num(m[1]), num(m[2])), num(m[3]))],
  [re('^Из # кг муки выпекают # \\S+\\. Сколько таких булочек получится из # кг'), (m) => mul(div(num(m[2]), num(m[1])), num(m[3]))],
  [re('нужно # ч работы # одинаковых насосов\\. За сколько часов это сделают # '), (m) => div(mul(num(m[1]), num(m[2])), num(m[3]))],
  [re('^Масштаб карты 1 : #\\. Расстояние между сёлами на карте # см'), (m) => div(mul(num(m[1]), num(m[2])), Q(100000))],
  [re('^Расстояние между городами # км\\. .* 1 : # \\(в см\\)'), (m) => div(mul(num(m[1]), Q(100000)), num(m[2]))],
  [re('^Масштаб плана 1 : #\\. Длина дорожки на плане # см'), (m) => div(mul(num(m[1]), num(m[2])), N100)],
  [re('^Длина забора # м\\. .* 1 : # \\(в см\\)'), (m) => div(mul(num(m[1]), N100), num(m[2]))],
  [re('^На плане с масштабом 1 : # участок имеет форму прямоугольника # см на # см'), (m) => mul(div(mul(num(m[2]), num(m[1])), N100), div(mul(num(m[3]), num(m[1])), N100))],
  [re('^Найди число, если # % от него равны #\\.'), (m) => div(mul(num(m[2]), N100), num(m[1]))],
  [re('^Куртка стоила # руб\\. и подешевела на # %'), (m) => mul(num(m[1]), sub(Q(1), div(num(m[2]), N100)))],
  [re('^Билет в музей стоил # руб\\. и подорожал на # %'), (m) => mul(num(m[1]), add(Q(1), div(num(m[2]), N100)))],
  [re('^Велосипед стоил # руб\\. Цену подняли на # %, а потом новую цену снизили на # %'), (m) => { assert.equal(m[2], m[3]); return mul(mul(num(m[1]), add(Q(1), div(num(m[2]), N100))), sub(Q(1), div(num(m[3]), N100))); }],
  [re('^Найди длину окружности с радиусом # см'), (m, z) => { assert.equal(z.ris.n, Number(m[1])); return mul(mul(Q(2), PI), num(m[1])); }],
  [re('^Найди длину окружности с диаметром # см'), (m) => mul(PI, num(m[1]))],
  [re('^Найди площадь круга с радиусом # см'), (m) => mul(PI, mul(num(m[1]), num(m[1])))],
  [re('^Длина окружности равна # см'), (m) => div(num(m[1]), mul(Q(2), PI))],
  [re('радиусами # см и # см\\. Найди площадь кольца'), (m, z) => {
    const [b, s] = ['bolshaya', 'malaya'].map((k) => { const v = risunok(z.ris).els.find((e) => e.k === k).d.match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2 === 0); return (Math.max(...v) - Math.min(...v)) / 2; });
    assert.ok(Math.abs(s / b - Number(m[2]) / Number(m[1])) < 0.001, 'радиусы кольца на чертеже');
    return mul(PI, sub(mul(num(m[1]), num(m[1])), mul(num(m[2]), num(m[2]))));
  }],
  [re('^Найди модуль числа #\\.'), (m) => { const v = num(m[1]); return v[0] < 0n ? neg(v) : v; }],
  [re('^Запиши число, противоположное числу #\\.'), (m) => neg(num(m[1]))],
  [re('целых чисел x, для которых \\|x\\| < #\\?'), (m) => { const n = Number(m[1]); let k = 0; for (let x = -200; x <= 200; x += 1) if (Math.abs(x) < n) k += 1; return Q(k); }],
  [re('лежит точка M\\(#; #\\)\\?'), (m) => { const x = num(m[1])[0]; const y = num(m[2])[0]; return String(x > 0n ? (y > 0n ? 1 : 4) : (y > 0n ? 2 : 3)); }],
  [re('между точками B\\(#; #\\) и C\\(#; #\\)'), (m) => { assert.equal(m[2], m[4]); return sub(num(m[3]), num(m[1])); }],
  [re('симметричной точке P\\(#; #\\) относительно оси (x|y)'), (m) => (m[3] === 'x' ? [num(m[1]), neg(num(m[2]))] : [neg(num(m[1])), num(m[2])])],
  [re('середины отрезка DE, если D\\(#; #\\), E\\(#; #\\)'), (m) => [div(add(num(m[1]), num(m[3])), Q(2)), div(add(num(m[2]), num(m[4])), Q(2))]],
  [/^Раскрой скобки, упрости и найди значение выражения (.+)\.$/, (m) => { const a = vych(m[1], Q(0)); assert.ok(eq(a, vych(m[1], Q(7))), 'значение зависит от x'); return a; }],
  [/коэффициент при ([xay]): (.+)\.$|коэффициент при ([xay]) в выражении (.+)\.$/, (m) => { const e = m[2].replaceAll(m[1], 'x'); return sub(vych(e, Q(1)), vych(e, Q(0))); }],
  [/^Упрости выражение (.+) и найди его значение при x = (-?\d+)\.$/, (m) => vych(m[1], num(m[2]))],
  [re('^В двух коробках # \\S+, причём в первой в # раза? больше'), (m) => div(num(m[1]), add(num(m[2]), Q(1)))],
  [re('вместе # \\S+, причём у Игоря на # больше'), (m) => div(sub(num(m[1]), num(m[2])), Q(2))],
  [re('задумал число, умножил его на # и прибавил #\\. Получилось #\\.'), (m) => div(sub(num(m[3]), num(m[2])), num(m[1]))],
  [re('^Одна сторона прямоугольника на # см длиннее другой, а периметр равен # см'), (m) => div(sub(div(num(m[2]), Q(2)), num(m[1])), Q(2))],
  [re('^В первой корзине яблок в # раза? больше, чем во второй\\. Если из первой переложить во вторую # '), (m) => div(mul(num(m[2]), Q(2)), sub(num(m[1]), Q(1)))],
  [/^(?:Раскрой скобки и вычисли|Вычисли удобным способом|Вычисли): (.+)\.$/, (m) => vych(m[1])],
];

function pereschet(z) {
  const t = clean(z.vopros);
  const par = RESH.find(([r]) => r.test(t));
  assert.ok(par, `нет независимого решения для условия: ${z.vopros}`);
  return par[1](par[0].exec(t), z);
}
function sveritOtvet(z, gde) {
  const v = pereschet(z);
  if (typeof v === 'string') assert.equal(z.otvet, v, `${gde}: ${z.vopros}`);
  else if (Array.isArray(v[0])) assert.ok(z.otvet.split('; ').every((s, i) => eq(num(s), v[i])), `${gde}: ${z.vopros} -> ${z.otvet}`);
  else assert.ok(eq(num(z.otvet), v), `${gde}: ${z.vopros} -> ${z.otvet}, по условию ${v[0]}/${v[1]}`);
  return v;
}
/** Все цепочки равенств в разборе должны быть верными. */
function sveritRazbor(z, gde) {
  let n = 0;
  const t = clean(z.razbor).replace(/°/g, '');
  for (const kusok of t.split(/\.(?=\s|$)|;|,(?=\s)|[–≈]/)) {
    for (const m of kusok.matchAll(/[-\d,\s/()|·:+²³]+(?:=[-\d,\s/()|·:+²³]+)+/g)) {
      const metka = /^\s*:/.test(m[0]); // «Вместе: 2 + 3 = 5»
      if (/[a-zа-яё)]\s*$/i.test(kusok.slice(0, m.index)) !== metka) continue;
      const chasti = m[0].replace(/^\s*:/, '').split('=').map((s) => s.trim());
      let znach;
      try { znach = chasti.map((s) => vych(s)); } catch { continue; }
      for (const v of znach) assert.ok(eq(v, znach[0]), `${gde}: неверное равенство «${m[0].trim()}» в разборе «${z.razbor}»`);
      n += 1;
    }
  }
  return n;
}

const PARTIY = 160; // по два варианта – 320 работ на тему
const vse = () => KLASSY.flatMap((k) => poluchitTemy(k).map((t) => [k, t]));

test('1. Темы: 23 и 22, уникальные id и названия, верные примеры', () => {
  assert.deepEqual(KLASSY.map((k) => poluchitTemy(k).length), [23, 22]);
  for (const k of KLASSY) {
    const temy = poluchitTemy(k);
    assert.equal(new Set(temy.map((t) => t.id)).size, temy.length);
    assert.equal(new Set(temy.map((t) => t.nazv)).size, temy.length);
    for (const t of temy) assert.ok(t.pravilo.length > 30 && t.primer.vopros && t.primer.otvet && t.primer.razbor, t.id);
  }
});

test('2. Пересчёт по тексту условия: не меньше 300 работ на каждую тему, равенства в разборе, нет вырожденных заданий', () => {
  let ravenstv = 0;
  for (const [k, tema] of vse()) {
    for (let p = 1; p <= PARTIY; p += 1) {
      const rab = sobratRabotu({ klass: k, temaId: tema.id, variantov: 2, partiya: p });
      for (const v of rab.varianty) {
        const gde = `${k} ${tema.id} п.${p} в.${v.variant}`;
        assert.equal(v.zadaniya.length, 5);
        assert.equal(v.maxBally, 6);
        assert.equal(new Set(v.zadaniya.map((z) => z.vopros + JSON.stringify(z.ris ?? ''))).size, 5, `${gde}: повтор задания`);
        for (const z of v.zadaniya) {
          const tekst = `${z.vopros} ${z.podskazka} ${z.razbor} ${z.otvet}`;
          assert.ok(!/NaN|undefined|null|Infinity|\[object|\u2014|\$\{/.test(tekst), `${gde}: ${tekst}`);
          assert.ok(z.razbor.length > 10 && z.razbor !== `${z.otvet}.`, `${gde}: пустой разбор`);
          assert.ok(!/(^|[\s(])[01] ·|· [01](?! \d+\/)(?=[\s).]|$)|\d : 1(?!\s\d)(?=[\s).]|$)/.test(z.vopros), `${gde}: умножение на 0 или 1: ${z.vopros}`);
          if (!/в виде десятичной|несократимой|Запиши число|Поставь знак|больше дроби/.test(z.vopros)) {
            for (const m of z.vopros.matchAll(/(\d+)\/(\d+)/g)) assert.equal(nodN(Number(m[1]), Number(m[2])), 1, `${gde}: сократимая дробь ${m[0]}: ${z.vopros}`);
          }
          const val = sveritOtvet(z, gde);
          if (k === 5 && Array.isArray(val) && typeof val[0] === 'bigint') assert.ok(val[0] >= 0n, `${gde}: отрицательный ответ в 5 классе`);
          ravenstv += sveritRazbor(z, gde);
        }
      }
      const [a, b] = rab.varianty;
      a.zadaniya.forEach((z, i) => assert.ok(z.vopros !== b.zadaniya[i].vopros || JSON.stringify(z.ris) !== JSON.stringify(b.zadaniya[i].ris), `${k} ${tema.id} п.${p}: задание ${i + 1} совпало в вариантах`));
    }
  }
  assert.ok(ravenstv > 20000, `проверено равенств: ${ravenstv}`);
});

test('3. Ключ набирает максимум; равносильные записи принимаются, неверные и не в том виде – нет', () => {
  for (const [k, tema] of vse()) {
    for (let p = 1; p <= 40; p += 1) {
      for (const v of sobratRabotu({ klass: k, temaId: tema.id, variantov: 4, partiya: p }).varianty) {
        const res = proveritVariant(v, Object.fromEntries(v.zadaniya.map((z) => [z.id, z.otvet])));
        assert.equal(res.nabrano, 6, `${tema.id}: ${JSON.stringify(res.detali.filter((d) => !d.verno))}`);
        for (const z of v.zadaniya) {
          assert.equal(proveritZadanie(z, ''), false);
          if (z.vid === 'chislo' && /^\d+$/.test(z.otvet)) {
            assert.ok(proveritZadanie(z, `${z.otvet},0`) && proveritZadanie(z, `x = ${z.otvet}`), `${tema.id}: ${z.otvet}`);
            assert.equal(proveritZadanie(z, String(Number(z.otvet) + 1)), false);
          }
          if (z.ed && z.vid !== 'slovo') assert.ok(proveritZadanie(z, `${z.otvet} ${z.ed}`), `${tema.id}: не принята единица ${z.ed}`);
        }
      }
    }
  }
  const q = (v, vid = 'chislo', ed) => ({ v, vid, ed });
  for (const s of ['3/4', '0,75', '0.75', '6/8', ' 3 / 4 ']) assert.ok(proveritZadanie(q([3, 4]), s), s);
  for (const s of ['1 1/2', '3/2', '1,5', '1,50']) assert.ok(proveritZadanie(q([3, 2]), s), s);
  for (const s of ['24 см', '24см.', '24 сантиметра']) assert.ok(proveritZadanie(q([24, 1], 'chislo', 'см'), s), s);
  for (const s of ['24 м', '24 дм', '25 см', '24abc']) assert.equal(proveritZadanie(q([24, 1], 'chislo', 'см'), s), false, s);
  for (const s of ['40 кв. см', '40 см²', '40 см2']) assert.ok(proveritZadanie(q([40, 1], 'chislo', 'кв.см'), s), s);
  assert.ok(proveritZadanie(q([-5, 1]), '-5') && proveritZadanie(q([-5, 1]), '−5'));
  assert.ok(proveritZadanie(q([13, 5], 'neprav'), '13/5'));
  assert.equal(proveritZadanie(q([13, 5], 'neprav'), '2 3/5'), false);
  assert.ok(proveritZadanie(q([13, 5], 'smesh'), '2 3/5'));
  assert.equal(proveritZadanie(q([13, 5], 'smesh'), '13/5'), false);
  assert.ok(proveritZadanie(q([2, 3], 'nesokr'), '2/3'));
  assert.equal(proveritZadanie(q([2, 3], 'nesokr'), '4/6'), false);
  assert.ok(proveritZadanie(q([7, 100], 'des'), '0,07'));
  assert.equal(proveritZadanie(q([7, 100], 'des'), '7/100'), false);
  const para = { vid: 'para', v: [2, -3] };
  for (const s of ['2; -3', '(2; −3)', '2 -3', '2, -3', 'x=2; y=-3']) assert.ok(proveritZadanie(para, s), s);
  assert.equal(proveritZadanie(para, '-3; 2'), false);
});

test('4. 1, 2 и 4 варианта; дроби на странице с горизонтальной чертой', () => {
  for (const [k, tema] of vse()) {
    for (const n of [1, 2, 4]) assert.equal(sobratRabotu({ klass: k, temaId: tema.id, variantov: n, partiya: 3 }).varianty.length, n);
  }
  assert.match(htmlDrobi('Вычисли: 2 1/3 + 3/4.'), /2\u00a0<span class="smks-fr"><span>1<\/span>.*<span class="smks-fr"><span>3<\/span>/);
});

test('5. Листы: число листов, кегль, поля, наложения полос, низ не ниже 282 мм', () => {
  for (const [k, tema] of vse()) {
    for (let p = 1; p <= 80; p += 1) {
      for (const n of p <= 20 ? [1, 2, 4] : [2]) {
        const rab = sobratRabotu({ klass: k, temaId: tema.id, variantov: n, partiya: p });
        for (const otv of [false, true]) {
          const pages = rabotaVListy(rab, otv);
          assert.equal(pages.length, n === 4 ? 2 : 1);
          for (const els of pages) {
            let niz = 0;
            for (const e of els) {
              if (e.t === undefined) continue;
              const risunkovyy = e.size === KEGL;
              assert.ok(e.size >= KEGL && (risunkovyy || e.zhirno), `${tema.id}: кегль ${e.size}`);
              assert.ok(!/NaN|undefined|\[object|\d\/\d/.test(e.t), `${tema.id}: дробь в строку или мусор: ${e.t}`);
              const w = shirina(e.t, e.size, Boolean(e.zhirno));
              assert.ok(e.x >= 7 && e.x + w <= 203, `${k} ${tema.id} п.${p}: за краем «${e.t}» ${(e.x + w).toFixed(1)}`);
              assert.ok(e.y >= 8 && e.y + e.size * 0.25 <= 282.5, `${tema.id}: низ ${e.y}`);
              niz = Math.max(niz, e.y);
            }
            assert.ok(niz > 240, `${tema.id} п.${p} отв=${otv}: пустой низ листа ${niz}`);
            const all = els.map((e) => e.t ?? '').join(' ');
            assert.equal(all.includes('Имя') && all.includes('Дата'), !otv);
          }
        }
      }
    }
  }
});

test('6. Размеры файлов < 300 КБ, без длинного тире и запрещённого города, имена из списка', async () => {
  const files = ['smk56.js', 'smk56-obsh.js', 'smk56-temy-5.js', 'smk56-temy-6.js', 'smk56-list.js', 'smk56-risunki.js'].map((f) => `site/js/engine/${f}`)
    .concat('site/js/smk56-stranica.js', 'scripts/lib/smk56-nabor.mjs');
  assert.equal(VSE_IMENA.length, 8);
  for (const rel of files) {
    const abs = path.resolve(process.cwd(), rel);
    assert.ok(fs.statSync(abs).size < 300 * 1024, rel);
    const txt = fs.readFileSync(abs, 'utf8');
    assert.ok(!txt.includes('\u2014'), `Длинное тире в ${rel}`);
    assert.ok(!txt.includes('\u041a\u0440\u0430\u0441\u043d\u043e\u0434\u0430\u0440'), rel);
  }
  const { NABORY } = await import('../scripts/lib/smk56-nabor.mjs');
  assert.deepEqual(Object.keys(NABORY), ['smk565', 'smk566']);
  for (const k of KLASSY) {
    const n = NABORY[`smk56${k}`];
    assert.equal(n.id, `samostoyatelnye-raboty-${k}-klass`);
    assert.equal(n.LISTY.length, poluchitTemy(k).length);
  }
});

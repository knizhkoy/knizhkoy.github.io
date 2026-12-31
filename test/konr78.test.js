// Тесты контрольных работ для 7 и 8 классов.
// Не читают podklyuchenie.json и файлы из папки sborka/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PREDMETY, primernayaOtmetka, proveritRabotu, sobratRabotu, temyDlya } from '../site/js/engine/konr78.js';
import { otvetyDvuh, rabotaVListy, skachatRabotuPdf } from '../site/js/engine/konr78-list.js';
import { VOPROSY_7, VOPROSY_8 } from '../site/js/engine/konr78-dannye.js';
import { IMENA, proveritOtvet } from '../site/js/engine/konr78-util.js';
import { shirina } from '../site/js/engine/shirina.js';

const RABOT = 300;
const vse = () => [7, 8].flatMap((kl) => temyDlya(kl).map((t) => ({ kl, t })));
const rabota = ({ kl, t }, i) => sobratRabotu({ klass: kl, predmet: t.predmet, tema: t.id, variant: (i % 4) + 1, partiya: Math.floor(i / 4) + 1 });

/* ---- независимый пересчёт: только по тексту условия ---- */

/** Выражение из разметки → функция от x, y. */
function kompil(src) {
  let s = src.replace(/\u00a0/g, '').replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2');
  let prev;
  do {
    prev = s;
    s = s.replace(/√\{([^{}|]*)\}/g, 'r($1)').replace(/\^\{([^{}|]*)\}/g, '^($1)').replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '(($1)/($2))');
  } while (s !== prev);
  const t = s.replace(/√/g, 'r').match(/\d+(?:\.\d+)?|[xyr()+\-·:/^]/g);
  assert.equal(t.join(''), s.replace(/√/g, 'r').replace(/ /g, ''), `не разобрано: ${src}`);
  let i = 0;
  const atom = () => {
    const c = t[i++];
    if (c === '(') { const v = summa(); i += 1; return v; }
    if (c === 'r') { const v = stepen(); return (p) => Math.sqrt(v(p)); }
    if (c === 'x' || c === 'y') return (p) => p[c];
    const n = Number(c);
    assert.ok(Number.isFinite(n), `знак ${c} в ${src}`);
    return () => n;
  };
  const stepen = () => {
    const a = atom();
    if (t[i] !== '^') return a;
    i += 1;
    const b = unar();
    return (p) => a(p) ** b(p);
  };
  const unar = () => {
    if (t[i] === '-') { i += 1; const v = unar(); return (p) => -v(p); }
    return stepen();
  };
  const proizv = () => {
    let a = unar();
    for (;;) {
      const c = t[i], l = a;
      if (c === '·') { i += 1; const b = unar(); a = (p) => l(p) * b(p); } else if (c === ':' || c === '/') { i += 1; const b = unar(); a = (p) => l(p) / b(p); } else if (c !== undefined && /^(\d|x|y|r|\()/.test(c)) { const b = stepen(); a = (p) => l(p) * b(p); } else return a;
    }
  };
  const summa = () => {
    let a = proizv();
    while (t[i] === '+' || t[i] === '-') {
      const c = t[i++], l = a, b = proizv();
      a = c === '+' ? (p) => l(p) + b(p) : (p) => l(p) - b(p);
    }
    return a;
  };
  const f = summa();
  assert.equal(i, t.length, `лишнее в ${src}`);
  return f;
}
const val = (s, p = {}) => kompil(s)(p);
/** Все корни уравнения на сетке с шагом 1/60. */
function korniUr(ur) {
  const [l, r] = ur.split('=').map(kompil);
  const out = [];
  for (let k = -4800; k <= 4800; k += 1) {
    const x = k / 60, d = l({ x }) - r({ x });
    if (Number.isFinite(d) && Math.abs(d) < 1e-8) out.push(x);
  }
  return out;
}
const odinKoren = (ur) => { const k = korniUr(ur); assert.equal(k.length, 1, `корней ${k.length}: ${ur}`); return k[0]; };
/** Пара из двух линейных уравнений: подстановка трёх точек и правило Крамера. */
function sistema(u1, u2) {
  const koef = (u) => {
    const [l, r] = u.split('=').map(kompil);
    const f = (x, y) => l({ x, y }) - r({ x, y });
    return [f(1, 0) - f(0, 0), f(0, 1) - f(0, 0), -f(0, 0)];
  };
  const [a, b, c] = koef(u1), [d, e, g] = koef(u2);
  const det = a * e - b * d;
  assert.ok(Math.abs(det) > 1e-9, `система не имеет одного решения: ${u1}; ${u2}`);
  return [(c * e - b * g) / det, (a * g - c * d) / det];
}
const cisla = (s) => (s.replace(/(\d)\u00a0(?=\d{3})/g, '$1').replace(/\^\{[^}]*\}|_\{[^}]*\}/g, '').match(/(?<![\d,])−?\d+(?:,\d+)?/g) || []).map((x) => Number(x.replace('−', '-').replace(',', '.')));
const PLOT = { дуба: 700, льда: 900, алюминия: 2700, железа: 7800, меди: 8900 };
const trig = { sin: (a, b, c) => ({ A: b / c, B: a / c }), cos: (a, b, c) => ({ A: a / c, B: b / c }), tg: (a, b) => ({ A: b / a, B: a / b }) };

const num = (v) => ({ num: v });
/** Правила: [образец условия, (совпадение, числа, текст) → ожидаемый ответ]. */
const PRAVILA = [
  // алгебра
  [/^Вычисли значение выражения (.+) при x = (\S+), y = (\S+)\.$/, (m) => num(val(m[1], { x: val(m[2]), y: val(m[3]) }))],
  [/^Реши уравнение: (\{x\^\{2\}\|.+)\.$/, (m) => num(odinKoren(m[1]))],
  [/^Реши уравнение: (?!.*− x\^\{2\})(.*x\^\{2\}.*= 0)\.$/, (m) => ({ set: korniUr(m[1]) })],
  [/^Реши уравнение: (.+)\.$/, (m) => num(odinKoren(m[1]))],
  [/разложил[а]? (\d+) карандаш.+убрать (\d+) .+в (\d+) раза/, (m) => num((m[1] - m[2]) / (Number(m[3]) + 1))],
  [/^Вычисли, применив формулу разности квадратов: (.+)\.$/, (m) => num(val(m[1]))],
  [/^Вычисли: (.+)\.$/, (m) => num(val(m[1]))],
  [/^(?:Упрости выражение|Раскрой скобки|Преобразуй в многочлен(?: стандартного вида)?|Разложи на множители|Разложи квадратный трёхчлен на множители|Сократи дробь|Выполни умножение и сократи|Выполни сложение|Освободись от иррациональности в знаменателе): (.+)\.$/, (m) => ({ expr: m[1] })],
  [/^Функция задана формулой y = (.+)\. Найди значение y при x = (\S+)\.$/, (m) => num(val(m[1], { x: val(m[2]) }))],
  [/^При каком значении x функция y = (.+) принимает значение (\S+)\?$/, (m) => num(odinKoren(`${m[1]} = ${m[2]}`))],
  [/точки пересечения графика функции y = (.+) с осью Ox/, (m) => ({ pair: [odinKoren(`${m[1]} = 0`), 0] })],
  [/^График функции y = kx (\+|−) (\d+) проходит через точку A\((\S+); (\S+)\)/, (m) => num((val(m[4]) - (m[1] === '+' ? 1 : -1) * m[2]) / val(m[3]))],
  [/точки пересечения графиков функций y = (.+) и y = (.+)\.$/, (m) => { const x = odinKoren(`${m[1]} = ${m[2]}`); return { pair: [x, val(m[1], { x })] }; }],
  [/^Реши систему уравнений: (.+) и (.+)\.$/, (m) => ({ pair: sistema(m[1], m[2]) })],
  [/^За (\d+) тетрад\S* и (\d+) руч\S* заплатили (\d+) руб\., а за (\d+) тетрад\S* и (\d+) руч\S* – (\d+) руб/, (m) => ({ pair: sistema(`${m[1]}x + ${m[2]}y = ${m[3]}`, `${m[4]}x + ${m[5]}y = ${m[6]}`) })],
  [/не имеет смысла дробь \{[^|]+\|([^}]+)\}/, (m) => num(odinKoren(`${m[1]} = 0`))],
  [/^Упрости выражение (.+) и найди его значение при x = (\S+)\.$/, (m) => num(val(m[1], { x: val(m[2]) }))],
  [/^Реши неравенство: (.+) ([<>≤≥]) (.+)\.$/, (m) => ({ int: [[m[1], m[2], m[3]]] })],
  [/^Реши систему неравенств: (.+) ([<>≤≥]) 0 и (.+) ([<>≤≥]) 0\.$/, (m) => ({ int: [[m[1], m[2], '0'], [m[3], m[4], '0']] })],
  [/^Сколько целых решений имеет двойное неравенство (\S+) < (\{.+\}) ≤ (\S+)\?$/, (m) => { const f = kompil(m[2]); let n = 0; for (let x = -200; x <= 200; x += 1) if (val(m[1]) < f({ x }) + 0 && f({ x }) <= val(m[3]) + 1e-9) n += 1; return num(n); }],
  [/^Вычисли: (\d+)\^\{−/, () => null],
  [/^Число (\S+) записано в стандартном виде/, (m) => num(Math.floor(Math.log10(val(m[1]))))],
  [/y = \{k\|x\} проходит через точку A\((\S+); (\S+)\)/, (m) => num(val(m[1]) * val(m[2]))],
  [/y = √\{x\} имеет ординату (\d+)/, (m) => num(m[1] ** 2)],
  [/абсциссы точек пересечения графиков y = x\^\{2\} и y = (.+)\.$/, (m) => ({ set: korniUr(`x^{2} = ${m[1]}`) })],
  // геометрия
  [/^Точка B лежит на отрезке AC/, (m, n) => num(n[1] - n[0])],
  [/^Один из двух смежных углов равен/, (m, n) => num(180 - n[0])],
  [/Сумма двух вертикальных углов равна/, (m, n) => num(180 - n[0] / 2)],
  [/Луч OC делит угол AOB, равный (\d+)°.+в (\d+) раз/, (m) => num(m[1] / (Number(m[2]) + 1))],
  [/Луч OM – биссектриса угла AOB/, (m, n) => num((180 - n[0]) / 2 + n[0])],
  [/^Треугольники ABC и MNK равны/, (m, n) => num(n[0] + n[1] + n[2])],
  [/^В треугольниках ABC и MNK: (.+)\. По какому признаку/, (m) => {
    const storony = [...m[1].matchAll(/\b([ABC])([ABC]) = /g)].map((x) => x[1] + x[2]);
    const ugly = [...m[1].matchAll(/угол ([ABC]) равен/g)].map((x) => x[1]);
    if (storony.length === 3) return { text: 'по третьему признаку' };
    if (storony.length === 1) { assert.ok(ugly.every((u) => storony[0].includes(u))); return { text: 'по второму признаку' }; }
    return { text: storony.every((s) => s.includes(ugly[0])) ? 'по первому признаку' : 'равенство не следует из этих данных' };
  }],
  [/^Периметр равнобедренного треугольника ABC/, (m, n) => num((n[0] - n[1]) / 2)],
  [/с основанием AB угол C равен/, (m, n) => num((180 - n[0]) / 2)],
  [/боковая сторона на (\d+) см больше основания, а периметр равен (\d+)/, (m) => num((Number(m[2]) - 2 * m[1]) / 3 + Number(m[1]))],
  [/Один из соответственных углов равен/, (m, n) => num(n[0])],
  [/Сумма двух накрест лежащих углов равна/, (m, n) => num(180 - n[0] / 2)],
  [/односторонних углов при параллельных прямых и секущей в (\d+) раз/, (m) => num(180 / (Number(m[1]) + 1))],
  [/(односторонних|накрест лежащих) угла равны (\d+)° и (\d+)°/, (m) => ({ text: (m[1] === 'односторонних' ? Number(m[2]) + Number(m[3]) === 180 : m[2] === m[3]) ? 'прямые параллельны' : 'прямые не параллельны' })],
  [/Угол BAC равен (\d+)°\. Найди угол ADE/, (m) => num(m[1] / 2)],
  [/^Два угла треугольника равны/, (m, n) => num(180 - n[0] - n[1])],
  [/острых углов прямоугольного треугольника равен/, (m, n) => num(90 - n[0])],
  [/угол A равен 30°, гипотенуза AB = (\d+) см/, (m) => num(m[1] / 2)],
  [/внешний угол этого треугольника при вершине C/, (m, n) => num(n[0] + n[1])],
  [/относятся как (\d+) : (\d+) : (\d+)/, (m) => num((180 * Math.max(+m[1], +m[2], +m[3])) / (+m[1] + +m[2] + +m[3]))],
  [/на (\d+) см больше другой, а его периметр равен (\d+)/, (m) => num((m[2] / 2 + Number(m[1])) / 2)],
  [/противоположных углов параллелограмма равна/, (m, n) => num(180 - n[0] / 2)],
  [/угол AOB равен (\d+)°\. Найди угол OAB/, (m) => num((180 - m[1]) / 2)],
  [/^Средняя линия трапеции/, (m, n) => num(2 * n[0] - n[1])],
  [/BK = (\d+) см, KC = (\d+) см/, (m) => num(2 * (+m[1] + +m[1] + +m[2]))],
  [/^Катеты прямоугольного треугольника/, (m, n) => num(Math.hypot(n[0], n[1]))],
  [/^Сторона параллелограмма равна/, (m, n) => num(n[0] * n[1])],
  [/^Основания трапеции равны/, (m, n) => num(((n[0] + n[1]) / 2) * n[2])],
  [/^Диагонали ромба/, (m, n) => num(Math.hypot(n[0] / 2, n[1] / 2))],
  [/^В равнобедренной трапеции основания/, (m, n) => num(((n[0] + n[1]) / 2) * Math.sqrt(n[2] ** 2 - ((n[1] - n[0]) / 2) ** 2))],
  [/подобны .+AB = (\S+) см, BC = (\S+) см, MN = (\S+) см/, (m) => num((val(m[3]) / val(m[1])) * val(m[2]))],
  [/подобны с коэффициентом (\d+)\. Площадь меньшего равна (\d+)/, (m) => num(m[2] * m[1] ** 2)],
  [/AB = (\d+) см, BD = (\d+) см, AC = (\d+) см\. Найди DE/, (m) => num((m[3] * m[2]) / m[1])],
  [/AC = (\d+) см, BC = (\d+) см, AB = (\d+) см\. Найди (sin|cos|tg) (A|B)/, (m) => { assert.equal(Math.hypot(+m[1], +m[2]), +m[3]); return num(trig[m[4]](+m[1], +m[2], +m[3])[m[5]]); }],
  [/^Человек ростом (\S+) м стоит в (\S+) м .+Высота фонаря (\S+) м/, (m) => num((val(m[1]) * val(m[2])) / (val(m[3]) - val(m[1])))],
  [/Угол AOB равен (\d+)°\. Найди угол ACB/, (m) => num(m[1] / 2)],
  [/^AB – диаметр.+Угол BAC равен (\d+)°/, (m) => num(90 - m[1])],
  [/касается окружности с центром O в точке B\. Радиус окружности (\d+) см, OA = (\d+)/, (m) => num(Math.sqrt(m[2] ** 2 - m[1] ** 2))],
  [/AE = (\d+) см, EB = (\d+) см, CE = (\d+) см/, (m) => num((m[1] * m[2]) / m[3])],
  [/трапеция с основаниями (\d+) см и (\d+) см описана/, (m) => num(Math.sqrt(m[1] * m[2]) / 2)],
  // физика 7
  [/подписями (\d+) мл и (\d+) мл находится (\d+) делен\S+\. Найди цену/, (m) => num((m[2] - m[1]) / m[3])],
  [/уложили (\d+) одинаковых горошин\. Длина ряда (\S+) см/, (m) => num((val(m[2]) * 10) / m[1])],
  [/^Брусок имеет размеры/, (m, n) => num((n[0] * n[1] * n[2]) / 1000)],
  [/штрихами (\d+) мл и (\d+) мл находится (\d+) делен.+на (\d+)-м штрихе.+до (\d+)-го/, (m) => num(((m[2] - m[1]) / m[3]) * (m[5] - m[4]))],
  [/^Лыжник (\d+) мин .+скоростью (\d+) м\/с/, (m) => num(m[1] * 60 * m[2])],
  [/^Вырази скорость (\d+) км\/ч/, (m) => num((m[1] * 1000) / 3600)],
  [/^Найди массу бруска из (\S+) объёмом (\d+) дм.+ (\d+) кг\/м/, (m) => { assert.equal(+m[3], PLOT[m[1]]); return num((m[3] * m[2]) / 1000); }],
  [/^Тело из (\S+) имеет массу (\S+) кг\. Плотность \S+ (\d+)/, (m) => { assert.equal(+m[3], PLOT[m[1]]); return num((val(m[2]) / m[3]) * 1000); }],
  [/^Автобус ехал (\d+) ч со скоростью (\d+) км\/ч, потом стоял (1 ч|30 мин) и ещё (\d+) ч ехал со скоростью (\d+)/, (m) => num((m[1] * m[2] + m[4] * m[5]) / (+m[1] + +m[4] + (m[3] === '1 ч' ? 1 : 0.5)))],
  [/^Найди силу тяжести.+массой (\d+) г/, (m) => num((m[1] / 1000) * 10)],
  [/три силы: (\d+) Н и (\d+) Н направлены вправо, (\d+) Н – влево/, (m) => num(+m[1] + +m[2] - +m[3])],
  [/^Пружину жёсткостью (\d+) Н\/м растянули на (\d+) см/, (m) => num((m[1] * m[2]) / 100)],
  [/груз массой (\S+) кг, она растянулась на (\d+) см/, (m) => num((val(m[1]) * 10) / (m[2] / 100))],
  [/^Ящик давит/, (m, n, s) => num(val(s.match(/силой (\S+) Н/)[1]) / (s.match(/опоры (\d+) см/)[1] / 10000))],
  [/^Найди давление (воды|керосина) на глубине (\S+) м\. Плотность \S+ (\d+)/, (m) => { assert.equal(+m[3], m[1] === 'воды' ? 1000 : 800); return num((m[3] * 10 * val(m[2])) / 1000); }],
  [/^Тело объёмом (\d+) дм.+погружено в воду/, (m) => num(1000 * 10 * (m[1] / 1000))],
  [/^Брусок из (\S+) размерами (\d+) см × (\d+) см × (\d+) см/, (m) => { const h = Math.max(+m[2], +m[3], +m[4]) / 100; return num(PLOT[m[1]] * 10 * h); }],
  [/^Тележку толкают с силой (\d+) Н и передвигают на (\d+) м/, (m) => num((m[1] * m[2]) / 1000)],
  [/^Двигатель за (\d+) мин совершил работу (\S+) кДж/, (m) => num((val(m[2]) * 1000) / (m[1] * 60))],
  [/короткое плечо длиной (\d+) см действует сила (\d+) Н\. Длинное плечо равно (\d+)/, (m) => num((m[1] * m[2]) / m[3])],
  [/^Ведро массой (\d+) кг подняли на высоту (\d+) м/, (m) => num(m[1] * 10 * m[2])],
  [/^Груз массой (\d+) кг втащили.+длиной (\d+) м на высоту (\d+) м.+силу (\S+) Н/, (m) => num((m[1] * 10 * m[3] * 100) / (val(m[4]) * m[2]))],
  // физика 8
  [/^Сколько теплоты нужно, чтобы нагреть (\d+) кг \S+ от (\d+) °C до (\d+) °C\? Удельная теплоёмкость \S+ (\d+)/, (m) => num((m[4] * m[1] * (m[3] - m[2])) / 1000)],
  [/^Деталь из \S+ массой (\d+) кг получила (\S+) кДж.+теплоёмкость \S+ (\d+)/, (m) => num((val(m[2]) * 1000) / (m[3] * m[1]))],
  [/сгорании (\S+) кг (.+)\? Удельная теплота сгорания (\d+)/, (m) => { assert.equal(+m[3], { спирта: 27, бензина: 46, 'сухих дров': 10 }[m[2]]); return num(val(m[1]) * m[3]); }],
  [/^Смешали (\d+) кг воды при (\d+) °C и (\d+) кг воды при (\d+)/, (m) => num((m[1] * m[2] + m[3] * m[4]) / (+m[1] + +m[3]))],
  [/расплавить (\S+) кг льда.+плавления льда 340/, (m) => num(340 * val(m[1]))],
  [/превратить в пар (\S+) кг воды.+2300/, (m) => num(2300 * val(m[1]))],
  [/содержится (\S+) г водяного пара, а плотность насыщенного пара при этой температуре (\S+) г/, (m) => num((val(m[1]) / val(m[2])) * 100)],
  [/чтобы (\d+) кг льда при −(\d+) °C превратить в воду при (\d+) °C/, (m) => num((2100 * m[1] * m[2] + 340000 * m[1] + 4200 * m[1] * m[3]) / 1000)],
  [/^Напряжение на резисторе (\S+) В, его сопротивление (\d+)/, (m) => num(val(m[1]) / m[2])],
  [/провода из (\S+) длиной (\d+) м и площадью сечения (\S+) мм.+сопротивление \S+ (\S+) Ом/, (m) => { assert.equal(val(m[4]), { меди: 0.017, алюминия: 0.028, железа: 0.1, нихрома: 1.1 }[m[1]]); return num((val(m[4]) * m[2]) / val(m[3])); }],
  [/^Резисторы (\d+) Ом и (\d+) Ом соединены последовательно\. Напряжение на всём участке (\S+) В/, (m) => num(val(m[3]) / (+m[1] + +m[2]))],
  [/^Резисторы (\d+) Ом и (\d+) Ом соединены параллельно/, (m) => num(1 / (1 / m[1] + 1 / m[2]))],
  [/^Резистор (\d+) Ом соединён.+резисторов (\d+) Ом и (\d+) Ом\. Напряжение на всей цепи (\S+) В/, (m) => num(val(m[4]) / (+m[1] + 1 / (1 / m[2] + 1 / m[3])))],
  [/^Напряжение на лампе (\d+) В, сила тока в ней (\S+) А/, (m) => num(m[1] * val(m[2]))],
  [/напряжением (\d+) В, сила тока в нём (\S+) А\. Найди работу тока за (\d+) мин/, (m) => num((m[1] * val(m[2]) * m[3] * 60) / 1000)],
  [/^По спирали сопротивлением (\d+) Ом идёт ток (\d+) А.+за (\d+) с/, (m) => num(m[2] ** 2 * m[1] * m[3])],
  [/^Прибор мощностью (\d+) Вт работает по (\d+) час\S* в день.+за 30 дней при цене (\d+)/, (m) => num((m[1] / 1000) * m[2] * 30 * m[3])],
  [/^Электрочайник мощностью (\d+) Вт за (\d+) мин нагрел (\S+) кг воды от 20 °C до 100 °C/, (m) => num(Math.round((4200 * val(m[3]) * 80 * 100) / (m[1] * m[2] * 60)))],
];

const TOCH = [{ x: 2.17, y: 1.3 }, { x: 5.9, y: 2.7 }, { x: 13.3, y: 3.9 }, { x: -3.45, y: -2.1 }];
const ZNAKI = { '>': (a, b) => a > b, '<': (a, b) => a < b, '≥': (a, b) => a >= b - 1e-9, '≤': (a, b) => a <= b + 1e-9 };
const blizko = (a, b, m) => assert.ok(Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b)), `${m}: ${a} ≠ ${b}`);

function sverit(z) {
  const s = z.vopros;
  if (/^Вычисли: \d+\^\{−/.test(s)) return blizko(z.val, val(s.slice(9, -1)), s);
  const teoriya = z.tipO === 'text';
  const pravilo = PRAVILA.find(([re]) => re.test(s));
  if (!pravilo) { assert.ok(teoriya, `нет правила пересчёта: ${s}`); return undefined; }
  const e = pravilo[1](s.match(pravilo[0]), cisla(s), s);
  if ('num' in e) {
    assert.equal(z.tipO, 'num', s);
    blizko(z.val, e.num, s);
    assert.ok(Math.abs(e.num * 10000 - Math.round(e.num * 10000)) < 1e-4 || /\{\d+\|\d+\}/.test(z.otvet), `некрасивый ответ ${e.num}: ${s}`);
  } else if ('set' in e) {
    const a = [...z.val].sort((x, y) => x - y);
    assert.equal(a.length, e.set.length, s);
    a.forEach((v, i) => blizko(v, e.set[i], s));
  } else if ('pair' in e) {
    e.pair.forEach((v, i) => { blizko(z.val[i], v, s); assert.ok(Math.abs(v - Math.round(v)) < 1e-9, `дробь в паре: ${s}`); });
  } else if ('expr' in e) {
    const a = kompil(z.val), b = kompil(e.expr);
    TOCH.forEach((p) => { const v = b(p); assert.ok(Number.isFinite(v)); blizko(a(p), v, `${s} → ${z.val}`); });
  } else if ('int' in e) {
    const f = e.int.map(([l, zn, r]) => ({ l: kompil(l), zn: ZNAKI[zn], r: kompil(r) }));
    const { a, b, la, pa } = z.val;
    for (let k = -240; k <= 240; k += 1) {
      const x = k / 4;
      const vnutri = (la ? x >= a : x > a) && (pa ? x <= b : x < b);
      assert.equal(f.every((q) => q.zn(q.l({ x }), q.r({ x }))), vnutri, `${s} при x = ${x}`);
    }
  } else assert.equal(z.val, e.text, s);
  return undefined;
}

test('темы 7 и 8 классов', () => {
  assert.deepEqual(PREDMETY.map((p) => p.k), ['algebra', 'geometry', 'physics']);
  assert.deepEqual([7, 8].map((k) => PREDMETY.map((p) => temyDlya(k, p.k).length)), [[7, 5, 6], [6, 5, 6]]);
  assert.ok(!temyDlya(8, 'physics').some((t) => /свет|линз|оптик/i.test(t.n)));
});

test(`${RABOT} работ на каждую тему: пересчёт по тексту, ответ принимается, задания не повторяются`, () => {
  const otvetTeorii = new Map();
  for (const tema of vse()) {
    const raboty = new Set();
    for (let i = 0; i < RABOT; i += 1) {
      const r = rabota(tema, i);
      assert.equal(r.zadaniya.length, 5);
      assert.equal(r.maxBally, 8);
      assert.equal(new Set(r.zadaniya.map((z) => z.vopros)).size, 5, `${r.tema}: повтор в работе`);
      raboty.add(JSON.stringify(r.zadaniya.map((z) => [z.vopros, z.varianty])));
      for (const z of r.zadaniya) {
        const text = [z.vopros, z.otvet, z.razbor, z.podskazka, ...(z.varianty || [])].join(' ');
        assert.ok(!/NaN|undefined|null|Infinity|—|\+ −|− −|[+−] 0(?![,\d])|(?<![\d,])1x/.test(text), `${r.tema}: ${text}`);
        for (const im of text.match(/(?<![А-Яа-яё])(?:Саша|Маша|Дима|Аня|Ваня|Даша)(?![а-яё])/g) || []) assert.fail(`чужое имя ${im}`);
        assert.ok(z.razbor.length >= 10 && z.podskazka.length >= 10);
        assert.notEqual(z.razbor, z.otvet);
        const stroki = z.razbor.split('\n');
        assert.ok(stroki.every((x, k) => !k || x !== stroki[k - 1]), `повтор строки в разборе: ${z.razbor}`);
        sverit(z);
        assert.ok(proveritOtvet(z.otvet, z), `не принят свой ответ «${z.otvet}»: ${z.vopros}`);
        assert.ok(!proveritOtvet('98765', z), `принят посторонний ответ: ${z.vopros}`);
        if (z.varianty) {
          assert.equal(new Set(z.varianty).size, 4, z.vopros);
          assert.equal(z.varianty[z.vernoIdx], z.val);
          if (otvetTeorii.has(z.vopros)) assert.equal(otvetTeorii.get(z.vopros), z.val);
          otvetTeorii.set(z.vopros, z.val);
        }
      }
    }
    assert.ok(raboty.size >= RABOT - 3, `${tema.t.id}: разных работ только ${raboty.size}`);
  }
});

test('у четырёх вариантов одной партии задания разные', () => {
  for (const tema of vse()) {
    for (let p = 0; p < 40; p += 1) {
      const all = [0, 1, 2, 3].flatMap((v) => rabota(tema, p * 4 + v).zadaniya.map((z) => z.vopros));
      assert.equal(new Set(all).size, 20, `${tema.t.id}, партия ${p + 1}`);
    }
  }
});

test('равносильные записи ответа принимаются, недоделанные – нет', () => {
  const z = (tipO, v, dop = {}) => ({ tipO, val: v, otvet: '', ...dop });
  const da = [
    [z('num', 0.75), ['0,75', '0.75', '3/4', 'x = 0,75', '0,75 см']],
    [z('num', -3), ['−3', '-3', 'x=-3']],
    [z('num', 1500), ['1500', '1 500 Дж']],
    [z('roots', [-2, 5]), ['-2; 5', '5; −2', 'x1 = 5; x2 = -2', '-2 и 5', '5, -2']],
    [z('pair', [2, -3]), ['(2; -3)', '2; −3', 'x = 2, y = -3', 'y=-3; x=2']],
    [z('int', { a: 3, b: Infinity, la: false, pa: false }), ['x > 3', '3 < x', '(3; +∞)', '(3;+inf)', 'х>3']],
    [z('int', { a: -2, b: 5, la: false, pa: true }), ['(−2; 5]', '-2 < x <= 5', '−2<x≤5']],
    [z('expr', '(x − 3)(x + 5)', { forma: 'mnozh' }), ['(x+5)(x−3)', '(х-3)·(х+5)']],
    [z('expr', '3x(2x − 5)', { forma: 'mnozh' }), ['3x(2x-5)', '(6x-15)·x'.replace('(6x-15)·x', '-3x(5-2x)')]],
    [z('expr', '{x − 3|2}', { forma: 'sokr' }), ['(x-3)/2', '(x−3):2']],
    [z('expr', '5√{3}', { forma: 'koren' }), ['5√3', '5*sqrt(3)']],
    [z('expr', 'x^{2} − 4x', { forma: 'raskryt' }), ['x^2-4x', '−4x + x²']],
  ];
  const net = [
    [z('num', 0.75), ['', '0,8', '75']],
    [z('roots', [-2, 5]), ['5', '-2; 4']],
    [z('pair', [2, -3]), ['(-3; 2)', '2']],
    [z('int', { a: 3, b: Infinity, la: false, pa: false }), ['x ≥ 3', '[3; +∞)', 'x < 3', '3']],
    [z('expr', '(x − 3)(x + 5)', { forma: 'mnozh' }), ['x^2+2x-15', '(x-3)(x-5)']],
    [z('expr', '3x(2x − 5)', { forma: 'mnozh' }), ['x(6x-15)']],
    [z('expr', '5√{3}', { forma: 'koren' }), ['2√3+3√3', '8,66']],
    [z('expr', 'x^{2} − 4x', { forma: 'raskryt' }), ['x(x-4)', 'x^2+4x']],
  ];
  for (const [q, a] of da) for (const u of a) assert.ok(proveritOtvet(u, q), `не принято «${u}» для ${JSON.stringify(q.val)}`);
  for (const [q, a] of net) for (const u of a) assert.ok(!proveritOtvet(u, q), `принято «${u}» для ${JSON.stringify(q.val)}`);
});

test('работа из верных ответов – «5», из пустых – «2»', () => {
  for (const tema of vse()) {
    const r = rabota(tema, 0);
    const ans = Object.fromEntries(r.zadaniya.map((z) => [z.id, z.otvet]));
    assert.equal(proveritRabotu(r, ans).otmetka, 5);
    assert.equal(proveritRabotu(r, {}).nabrano, 0);
  }
  assert.deepEqual([8, 6, 4, 3].map((n) => primernayaOtmetka(n, 8).otmetka), [5, 4, 3, 2]);
});

/* ---- чертежи и листы ---- */
const zadevaet = (p, q, b) => {
  let t0 = 0, t1 = 1;
  const d = [q[0] - p[0], q[1] - p[1]];
  for (const [a, c] of [[-d[0], p[0] - b[0]], [d[0], b[2] - p[0]], [-d[1], p[1] - b[1]], [d[1], b[3] - p[1]]]) {
    if (a === 0) { if (c < 0) return false; } else {
      if (a < 0) t0 = Math.max(t0, c / a); else t1 = Math.min(t1, c / a);
      if (t0 > t1) return false;
    }
  }
  return true;
};
const peresekayutsya = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

test('подписи на чертежах не лежат на линиях и друг на друге', () => {
  for (const tema of vse()) {
    if (tema.t.predmet !== 'geometry') continue;
    for (let i = 0; i < 120; i += 1) {
      for (const z of rabota(tema, i).zadaniya) {
        if (!z.chert) continue;
        assert.ok(z.chert.w <= 80 && z.chert.h <= 60, `чертёж велик ${z.chert.w}×${z.chert.h}: ${z.vopros}`);
        for (const p of z.chert.podpisi) assert.ok(/^([A-Za-z?]|\S[^ ]* ?(см|м)?|\d[\d,]*°)$/.test(p.t.replace(/\u00a0/g, ' ')), `подпись «${p.t}»: ${z.vopros}`);
        const boxes = z.chert.podpisi.map((p) => { const w = shirina(p.t, 4.8); return [p.x - w / 2, p.y - 1.7, p.x + w / 2, p.y + 1.7]; });
        boxes.forEach((b, k) => {
          for (const l of z.chert.linii) for (let j = 1; j < l.p.length; j += 1) assert.ok(!zadevaet(l.p[j - 1], l.p[j], b), `подпись «${z.chert.podpisi[k].t}» на линии: ${z.vopros}`);
          boxes.slice(k + 1).forEach((c) => assert.ok(!peresekayutsya(b, c), `подписи друг на друге: ${z.vopros}`));
        });
      }
    }
  }
});

function proveritList(els, imya) {
  const boxes = [];
  let niz = 0;
  for (const q of els) {
    if (q.t) {
      assert.ok(q.size >= 4.8 || q.size >= 4.8 * 0.66 - 0.01, `${imya}: кегль ${q.size}`);
      const w = shirina(q.t, q.size, !q.sleva || q.zhirno);
      const x1 = q.sleva ? q.x : q.x - w / 2;
      assert.ok(x1 >= 10 && x1 + w <= 200, `${imya}: за краем «${q.t}»`);
      niz = Math.max(niz, q.y + q.size * 0.24);
      boxes.push({ t: q.t, b: [x1 + 0.3, q.y - q.size * 0.62, x1 + w - 0.3, q.y - 0.1] });
    } else {
      for (const m of q.d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)) if (q.m[2] === 1) niz = Math.max(niz, Number(m[2]) + q.m[1]);
    }
    assert.ok(!/NaN|undefined/.test(JSON.stringify(q)), imya);
  }
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => assert.ok(!peresekayutsya(a.b, b.b), `${imya}: наложение «${a.t}» и «${b.t}»`)));
  assert.ok(niz <= 282, `${imya}: низ ${niz.toFixed(1)}`);
  return niz;
}

test('листы А4: кегль, низ не ниже 282 мм, без наложений и полупустых листов', () => {
  for (const tema of vse()) {
    for (let p = 1; p <= 12; p += 1) {
      const [a, b] = [1, 2].map((variant) => sobratRabotu({ klass: tema.kl, predmet: tema.t.predmet, tema: tema.t.id, variant, partiya: p }));
      for (const r of [a, b]) {
        assert.ok(proveritList(rabotaVListy(r)[0], `${r.tema} п${p}`) > 250, `${r.tema}: лист заданий полупустой`);
        proveritList(rabotaVListy(r, true)[0], `${r.tema} п${p}, ответы`);
      }
      otvetyDvuh(a, b).forEach((l) => assert.ok(proveritList(l, `${a.tema} п${p}, ответы двух`) > 150, `${a.tema}: лист ответов полупустой`));
    }
  }
});

test('скачивание PDF: один лист, понятное имя файла', async () => {
  let imya = '', listov = 0;
  await skachatRabotuPdf(sobratRabotu({ klass: 8, tema: 'alg8-kv' }), true, {
    listyPdf: async (pages) => { listov = pages.length; return new Uint8Array(1); },
    shrift: [], savePdf: (b, n) => { imya = n; },
  });
  assert.equal(listov, 1);
  assert.equal(imya, 'kontrolnaya-8kl-alg8-kv-v1-otvety.pdf');
});

test('вопросы разных классов не повторяются, имена из списка', () => {
  assert.equal(VOPROSY_7.length, 8);
  assert.equal(VOPROSY_8.length, 8);
  const q7 = new Set(VOPROSY_7.map(([q]) => q));
  assert.ok(VOPROSY_8.every(([q]) => !q7.has(q)));
  assert.equal(IMENA.length, 8);
});

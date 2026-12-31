// Тесты контрольных работ 9 класса: независимый пересчёт по тексту условия, проверка ответов, чертежи и листы.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PREDMETY, TEMY, klyuch, proveritRabotu, sobratRabotu } from '../site/js/engine/konr9.js';
import { otvetyDvuh, rabotaVListy, skachatRabotuPdf } from '../site/js/engine/konr78-list.js';
import { proveritOtvet } from '../site/js/engine/konr78-util.js';
import { shirina } from '../site/js/engine/shirina.js';

const RABOT = 300;
const rabota = (t, i) => sobratRabotu({ predmet: t.p, tema: t.k, variant: (i % 4) + 1, partiya: Math.floor(i / 4) + 1 });

/* ---- разбор условия ---- */
const chist = (s) => s.replace(/\u00a0/g, ' ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2');
/** Все числа условия по порядку, без показателей степени и индексов. */
const cisla = (s) => (chist(s).replace(/10\^\{\d+\}/g, '').replace(/\^\{[^}]*\}|_\{[^}]*\}/g, '').replace(/м\/с²|см²/g, '').match(/(?<![\d.])-?\d+(?:\.\d+)?/g) || []).map(Number);
/** Выражение из разметки → функция от x. */
function f(src) {
  let s = chist(src);
  for (let p; p !== s;) { p = s; s = s.replace(/\^\{(\d+)\}/g, '**$1').replace(/√\{([^{}|]*)\}/g, 'Math.sqrt($1)').replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '(($1)/($2))'); }
  s = s.replace(/(\d)\s*(?=[x(])/g, '$1*').replace(/- -/g, '+ ').replace(/-x\*\*/g, '-1*x**');
  return new Function('x', `return ${s};`);
}
/** Корни уравнения на сетке с шагом 1/60. */
function korni(ur) {
  const [l, r] = ur.split(' = ').map(f);
  const out = [];
  for (let k = -3600; k <= 3600; k += 1) { const x = k / 60; const d = l(x) - r(x); if (Number.isFinite(d) && Math.abs(d) < 1e-7) out.push(x); }
  return out;
}
const PI = Math.PI;
const cosG = (g) => Math.cos((g * PI) / 180);
const sinG = (g) => Math.sin((g * PI) / 180);
const sum = (a) => a.reduce((s, x) => s + x, 0);

/** [образец условия, (числа, совпадение, задание) → ожидаемое значение]. */
const PRAVILA = [
  // алгебра
  [/^Реши уравнение: (.+)\.$/, (n, m, z) => { const k = korni(m[1]); return z.tipO === 'num' ? (assert.equal(k.length, 1), k[0]) : k; }],
  [/^Длина прямоугольника на (\d+) см больше ширины, а площадь равна (\d+)/, ([d, s]) => (-d + Math.sqrt(d * d + 4 * s)) / 2],
  [/^Катер прошёл (\d+) км по течению реки и \1 км против течения, затратив на весь путь (\d+) ч\. Скорость течения (\d+)/, (n, m) => { const [s, t, c] = m.slice(1).map(Number); const v = (s + Math.sqrt(s * s + t * t * c * c)) / t; assert.ok(Math.abs(s / (v + c) + s / (v - c) - t) < 1e-9); return v; }],
  [/^Реши систему уравнений: (\S+x(?: \S+ \S*y)?) = (\S+) и (.+) = (\S+)\.$/, (n, m) => {
    if (m[1].includes('x^{2}')) return null;
    const koef = (s) => { const k = chist(s).match(/^(-?\d*)x ([+-]) (\d*)y$/); const num = (v) => (v === '' ? 1 : v === '-' ? -1 : Number(v)); return [num(k[1]), (k[2] === '-' ? -1 : 1) * num(k[3])]; };
    const [a, b] = koef(m[1]); const [d, e] = koef(m[3]); const c = Number(chist(m[2])); const g = Number(chist(m[4])); const det = a * e - b * d;
    assert.ok(det !== 0);
    return [(c * e - b * g) / det, (a * g - c * d) / det];
  }],
  [/^Реши систему уравнений: x\^\{2\} - y\^\{2\} = (\S+) и x - y = (\S+)\.$/, (n, m) => { const r = Number(m[1]); const d = Number(m[2]); return [(r / d + d) / 2, (r / d - d) / 2]; }],
  [/^Найди абсциссы точек пересечения графиков y = x\^\{2\} и y = (.+)\.$/, (n, m) => korni(`x^{2} = ${m[1]}`)],
  [/^Реши систему уравнений x \+ y = (\d+) и xy = (\d+), если x < y/, ([s, p]) => [(s - Math.sqrt(s * s - 4 * p)) / 2, (s + Math.sqrt(s * s - 4 * p)) / 2]],
  [/^Реши систему уравнений x - y = (\d+) и x\^\{2\} \+ y\^\{2\} = (\d+), если/, (n, m) => { const d = Number(m[1]); const x = (d + Math.sqrt(2 * m[2] - d * d)) / 2; return [x, x - d]; }],
  [/^Периметр прямоугольника равен (\d+) см, а площадь – (\d+)/, ([P, S]) => (P / 2 + Math.sqrt((P / 2) ** 2 - 4 * S)) / 2],
  [/^Реши неравенство: (.+) (<|≥) (.+)\.$/, (n, m) => ({ prom: [[m[1], m[2], m[3]]] })],
  [/^Реши систему неравенств: (.+) > (\S+) и (.+) ≤ (\S+)\.$/, (n, m) => ({ prom: [[m[1], '>', m[2]], [m[3], '≤', m[4]]] })],
  [/^Сколько целых решений имеет неравенство (.+) ≤ 0\?$/, (n, m) => { const g = f(m[1]); let k = 0; for (let x = -100; x <= 100; x += 1) if (g(x) <= 0) k += 1; return k; }],
  [/^Сколько целых чисел не входит в область определения функции y = √\{(.+)\}\?$/, (n, m) => { const g = f(m[1]); let k = 0; for (let x = -100; x <= 100; x += 1) if (g(x) < 0) k += 1; return k; }],
  [/^Функция задана формулой f\(x\) = (.+)\. Найди f\((.+)\)\.$/, (n, m) => f(m[1])(Number(chist(m[2])))],
  [/^Найди координаты вершины параболы y = (.+)\.$/, (n, m) => { const g = f(m[1]); const a = (g(1) + g(-1)) / 2 - g(0); const b = (g(1) - g(-1)) / 2; const x = -b / (2 * a); return [x, g(x)]; }],
  [/^Найди нули функции y = (.+)\.$/, (n, m) => korni(`${m[1]} = 0`)],
  [/^Найди наибольшее значение функции y = (.+)\.$/, (n, m) => { const g = f(m[1]); let best = -Infinity; for (let x = -50; x <= 50; x += 0.5) best = Math.max(best, g(x)); return best; }],
  [/^Найди наибольшее целое значение x из области определения функции y = √\{(.+)\}\.$/, (n, m) => { const g = f(m[1]); for (let x = 100; x > -100; x -= 1) if (g(x) >= 0) return x; return NaN; }],
  [/^Парабола y = x\^\{2\} \+ bx \+ c проходит через точки A\((.+); (.+)\) и B\((.+); (.+)\)\. Найди b и c/, (n) => { const [p, yp, q, yq] = n.slice(-4); const b = (yq - yp - q * q + p * p) / (q - p); return [b, yp - p * p - b * p]; }],
  [/^В арифметической прогрессии a_\{1\} = .+, d = .+\. Найди a_\{(\d+)\}/, ([a1, d], m) => a1 + (m[1] - 1) * d],
  [/^В арифметической прогрессии a_\{1\} = .+, a_\{(\d+)\} = .+\. Найди разность/, ([a1, an], m) => (an - a1) / (m[1] - 1)],
  [/^В геометрической прогрессии b_\{1\} = .+, q = .+\. Найди b_\{(\d+)\}/, ([b1, q], m) => b1 * q ** (m[1] - 1)],
  [/^Найди сумму первых (\d+) членов арифметической прогрессии/, ([k, a1, d]) => sum(Array.from({ length: k }, (_, i) => a1 + i * d))],
  [/^Найди сумму первых (\d+) членов геометрической прогрессии/, ([k, b1, q]) => sum(Array.from({ length: k }, (_, i) => b1 * q ** i))],
  [/^В зале (\d+) рядов/, ([k, a1, d]) => sum(Array.from({ length: k }, (_, i) => a1 + i * d))],
  // геометрия
  [/^Найди значение выражения (\d+) sin 150° \+ (\d+) cos 120°/, (n, m) => m[1] * sinG(150) + m[2] * cosG(120)],
  [/^Угол A тупой и sin A = (.+)\. Найди cos A\.$/, (n, m) => -Math.sqrt(1 - f(m[1])(0) ** 2)],
  [/^В треугольнике ABC стороны AC = (\d+) см, BC = (\d+) см, угол C равен (\d+)°\. Найди площадь/, (n, [, a, b, g]) => (a * b * sinG(+g)) / 2],
  [/^В треугольнике ABC сторона BC = (\d+) см, sin A = (\S+), sin B = (\S+)\. Найди/, (n, m) => { const [a, sa, sb] = chist(m[0]).match(/= (\S+) см, sin A = (\S+), sin B = (\S+)\. /).slice(1).map(Number); return (a * sb) / sa; }],
  [/^В треугольнике ABC стороны AC = (\d+) см, BC = (\d+) см, угол C равен (\d+)°\. Найди сторону AB/, (n, [, a, b, g]) => Math.sqrt(a * a + b * b - 2 * a * b * cosG(+g))],
  [/^Стороны треугольника равны (\d+) см, (\d+) см и (\d+) см\. Найди угол/, (n, [, a, b, c]) => (Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180) / PI],
  [/^Даны точки A\(.+\) и B\(.+\)\. Найди координаты вектора AB/, ([a, b, c, d]) => [c - a, d - b]],
  [/^Найди длину вектора a /, ([x, y]) => Math.hypot(x, y)],
  [/^Даны векторы a .+ и b .+\. Найди координаты вектора c = (\d)a - (\d)b/, ([a, b, c, d], [, k, m]) => [k * a - m * c, k * b - m * d]],
  [/^Найди скалярное произведение/, ([a, b, c, d]) => a * c + b * d],
  [/^При каком значении y векторы a \(.+\) и b \(.+; y\) перпендикулярны/, ([a, b, c]) => (-a * c) / b],
  [/^Найди косинус угла между векторами/, ([a, b, c, d]) => (a * c + b * d) / Math.hypot(a, b) / Math.hypot(c, d)],
  [/^Найди координаты середины отрезка/, ([a, b, c, d]) => [(a + c) / 2, (b + d) / 2]],
  [/^Найди длину отрезка AB/, ([a, b, c, d]) => Math.hypot(c - a, d - b)],
  [/^Окружность задана уравнением \(x ([+-]) (\d+)\)\^\{2\} \+ \(y ([+-]) (\d+)\)\^\{2\}/, (n, [, s, a, t, b]) => [s === '-' ? +a : -a, t === '-' ? +b : -b]],
  [/^Окружность с центром O/, ([a, b, c, d]) => Math.hypot(c - a, d - b)],
  [/^Прямая y = kx \+ b проходит/, (n) => { const [a, b, c, d] = n.slice(-4); const k = (d - b) / (c - a); return [k, b - k * a]; }],
  [/^Даны вершины треугольника/, ([a, b, c, d, e, g]) => Math.hypot((c + e) / 2 - a, (d + g) / 2 - b)],
  [/^Найди угол правильного (\S+)/, (n, m) => { const k = n[0] ?? { пятиугольника: 5, шестиугольника: 6, восьмиугольника: 8 }[m[1]]; return (180 * (k - 2)) / k; }],
  [/^Каждый угол правильного многоугольника равен/, ([u]) => 360 / (180 - u)],
  [/^Правильный шестиугольник вписан/, ([r]) => 6 * r],
  [/^Радиус окружности равен (\d+) см\. Найди длину/, ([r]) => 2 * 3.14 * r],
  [/^Найди длину дуги окружности радиуса/, ([r, u]) => (3 * r * u) / 180],
  [/^Найди площадь кругового сектора/, ([r, u]) => (3 * r * r * u) / 360],
  [/относительно оси Ox\.$/, ([x, y]) => [x, -y]],
  [/относительно оси Oy\.$/, ([x, y]) => [-x, y]],
  [/^В какую точку переходит точка M/, ([x, y, a, b]) => [x + a, y + b]],
  [/относительно точки M\(/, ([x, y, a, b]) => [2 * a - x, 2 * b - y]],
  [/^Точку K\(.+\) повернули/, ([x, y]) => [Math.round(x * cosG(90) - y * sinG(90)), Math.round(x * sinG(90) + y * cosG(90))]],
  [/^При параллельном переносе точка A/, (n) => { const [x, y, , a, b, p, q] = [n[0], n[1], 0, n[2], n[3], n[4], n[5]]; return [p + a - x, q + b - y]; }],
  // физика
  [/^На графике показано/, (n, m, z) => { const [v0, v, nol, t] = z.chert.podpisi.map((p) => p.t); assert.equal(nol, '0'); return (v - v0) / t; }],
  [/^Мотоцикл, двигаясь/, ([v, a, t]) => v + a * t],
  [/^Поезд движется/, ([v, a, t]) => v * t + (a * t * t) / 2],
  [/^Автомобиль ехал со скоростью/, ([v, a]) => (v / 3.6) ** 2 / (2 * a)],
  [/^Мяч падает без начальной скорости с высоты/, ([h]) => Math.sqrt(2 * 10 * h)],
  [/^Автомобиль проходит поворот/, ([r, v]) => (v / 3.6) ** 2 / r],
  [/^Брусок массой/, ([m, a]) => m * a],
  [/^Под действием силы/, ([F, a]) => F / a],
  [/^Во сколько раз уменьшится сила притяжения/, ([k]) => k ** 2],
  [/^На тело массой (\d+) кг вдоль/, ([m, a, b, c]) => (a + b - c) / m],
  [/^Ящик массой/, ([m, F, mu]) => (F - mu * m * 10) / m],
  [/^Груз массой (\d+) кг стоит на полу лифта.+направлено (вверх|вниз)/, ([m, a], x) => m * (10 + (x[2] === 'вверх' ? a : -a))],
  [/^Автомобиль массой/, ([m, v]) => (m * v) / 3.6],
  [/^На покоящуюся тележку/, ([, t, F]) => F * t],
  [/^Найди кинетическую энергию/, ([m, v]) => (m * v * v) / 2],
  [/^Тележка массой/, ([a, v, b]) => (a * v) / (a + b)],
  [/^Камень бросили вертикально вверх/, ([v]) => v ** 2 / 20],
  [/^Тело падает без начальной скорости с высоты/, ([H, h]) => Math.sqrt(20 * (H - h))],
  [/^Маятник совершил/, ([k, t]) => t / k],
  [/^Период колебаний равен/, ([T]) => 1 / T],
  [/^Длину нити математического маятника/, ([k]) => Math.sqrt(k)],
  [/^Расстояние между соседними гребнями/, ([l, t, k]) => (l * k) / t],
  [/^Груз массой (\d+) г колеблется/, ([m, k]) => 2 * 3 * Math.sqrt(m / 1000 / k)],
  [/^Эхо от скалы/, ([t]) => (340 * t) / 2],
  [/^Прямой проводник длиной/, ([l, I, B]) => B * I * l],
  [/^На проводник длиной/, ([l, I, F]) => F / (I * l)],
  [/^Угол между падающим лучом и поверхностью/, ([u]) => 180 - 2 * u],
  [/^Радиостанция ведёт/, ([v]) => 3e8 / (v * 1e6)],
  [/^Фокусное расстояние (собирающей|рассеивающей)/, ([F], m) => ((m[1] === 'собирающей' ? 1 : -1) * 100) / F],
  [/^Показатель преломления/, ([k]) => 300000 / k],
  [/^Массовое число ядра/, ([A, Z]) => A - Z],
  [/^В ядре (\d+) протонов/, ([Z, N]) => [Z + N, Z]],
  [/^Ядро с массовым числом A = .+ испытало альфа-распад/, ([A, Z]) => [A - 4, Z - 2]],
  [/^Ядро с A = .+ испытало/, ([A, Z, a, b]) => [A - 4 * a, Z - 2 * a + b]],
  [/^Период полураспада/, ([T, n0, t]) => n0 / 2 ** (t / T)],
  [/^При столкновении/, (n) => { const [a1, z1, a2, z2, a3, z3] = n; return [a1 + a2 - a3, z1 + z2 - z3]; }],
];

const blizko = (a, b, s) => assert.ok(Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)), `${s}: ${a} ≠ ${b}`);

function sverit(z) {
  const s = z.vopros.replace(/−/g, '-');
  let e = null;
  for (const [re, fn] of PRAVILA) {
    const m = s.match(re);
    if (m) e = fn(cisla(s), m, z);
    if (e !== null) break;
  }
  assert.ok(e !== null, `нет правила пересчёта: ${s}`);
  if (z.tipO === 'num') blizko(z.val, e, s);
  else if (z.tipO === 'int') {
    const zn = { '<': (a, b) => a < b, '>': (a, b) => a > b, '≤': (a, b) => a <= b + 1e-9, '≥': (a, b) => a >= b - 1e-9 };
    const u = e.prom.map(([l, k, r]) => [f(l), zn[k], f(r)]);
    const { a, b, la, pa } = z.val;
    for (let k = -200; k <= 200; k += 1) {
      const x = k / 4;
      assert.equal(u.every(([l, ok, r]) => ok(l(x), r(x))), (la ? x >= a : x > a) && (pa ? x <= b : x < b), `${s} при x = ${x}`);
    }
  } else {
    assert.equal(z.val.length, e.length, `${s}: ${z.val} / ${e}`);
    z.val.forEach((v, i) => blizko(v, e[i], s));
  }
}

test('темы: 8 по алгебре, 6 по геометрии, 7 по физике', () => {
  assert.deepEqual(PREDMETY.map((p) => TEMY.filter((t) => t.p === p.k).length), [8, 6, 7]);
});

test(`${RABOT} работ на каждую тему: пересчёт по тексту, свой ответ принят, чужой – нет`, () => {
  for (const t of TEMY) {
    for (let i = 0; i < RABOT; i += 1) {
      const r = rabota(t, i);
      assert.equal(r.zadaniya.length, 6);
      assert.equal(r.maxBally, 9);
      for (const z of r.zadaniya) {
        const text = [z.vopros, z.otvet, z.razbor, z.podskazka].join(' ');
        assert.ok(!/NaN|undefined|null|Infinity|—|\+ −|− −|(?<![\d,{_^])1[xybc](?![а-я])/.test(text), `${t.k}: ${text}`);
        assert.ok(!/[+−] 0(?![,\d])/.test(z.vopros), `нулевое слагаемое: ${z.vopros}`);
        assert.ok(z.razbor.length >= 20 && z.razbor !== z.otvet, `короткое решение: ${z.razbor}`);
        sverit(z);
        assert.ok(proveritOtvet(z.otvet, z), `не принят свой ответ «${z.otvet}»: ${z.vopros}`);
        assert.ok(!proveritOtvet('98765', z), `принят посторонний ответ: ${z.vopros}`);
      }
    }
  }
});

test('четыре варианта одной партии не повторяют заданий, виды заданий у них одинаковые', () => {
  for (const t of TEMY) {
    for (let p = 1; p <= 40; p += 1) {
      const w = [1, 2, 3, 4].map((variant) => sobratRabotu({ predmet: t.p, tema: t.k, variant, partiya: p }));
      assert.equal(new Set(w.flatMap((r) => r.zadaniya.map(klyuch))).size, 24, `${t.k}, партия ${p}`);
      w.forEach((r) => assert.deepEqual(r.zadaniya.map((z) => [z.tipO, z.bally]), w[0].zadaniya.map((z) => [z.tipO, z.bally]), t.k));
    }
  }
});

test('равносильные записи ответа принимаются', () => {
  const da = [
    [{ tipO: 'num', val: -0.8 }, ['-0,8', '−0.8', '-4/5', ' x = -0,8 ']],
    [{ tipO: 'num', val: 200000 }, ['200000', '200 000 км/с']],
    [{ tipO: 'roots', val: [-0.5, 3] }, ['-0,5; 3', '3; −0.5', 'x1 = 3; x2 = -0,5', '3 и -1/2']],
    [{ tipO: 'pair', val: [2, -3] }, ['(2; -3)', 'x = 2, y = -3', '2; −3']],
    [{ tipO: 'int', val: { a: -2, b: 5, la: false, pa: true } }, ['(−2; 5]', '-2 < x <= 5']],
  ];
  for (const [z, a] of da) for (const u of a) assert.ok(proveritOtvet(u, z), `не принято «${u}»`);
  assert.ok(!proveritOtvet('3', { tipO: 'roots', val: [-0.5, 3] }));
  assert.ok(!proveritOtvet('(-3; 2)', { tipO: 'pair', val: [2, -3] }));
});

test('работа из верных ответов – «5», из пустых – «2»', () => {
  for (const t of TEMY) {
    const r = rabota(t, 0);
    assert.equal(proveritRabotu(r, Object.fromEntries(r.zadaniya.map((z) => [z.id, z.otvet]))).otmetka, 5);
    assert.equal(proveritRabotu(r, {}).otmetka, 2);
  }
});

/* ---- чертежи и листы ---- */
const zadevaet = (p, q, b) => {
  let t0 = 0; let t1 = 1;
  const d = [q[0] - p[0], q[1] - p[1]];
  for (const [a, c] of [[-d[0], p[0] - b[0]], [d[0], b[2] - p[0]], [-d[1], p[1] - b[1]], [d[1], b[3] - p[1]]]) {
    if (a === 0) { if (c < 0) return false; } else { if (a < 0) t0 = Math.max(t0, c / a); else t1 = Math.min(t1, c / a); if (t0 > t1) return false; }
  }
  return true;
};
const peresek = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

test('подписи на чертежах не лежат на линиях и друг на друге', () => {
  for (const t of TEMY) {
    for (let i = 0; i < 120; i += 1) {
      for (const z of rabota(t, i).zadaniya) {
        if (!z.chert) continue;
        assert.ok(z.chert.w <= 80 && z.chert.h <= 60, `чертёж велик: ${z.vopros}`);
        const boxes = z.chert.podpisi.map((p) => { const w = shirina(p.t, 4.8); return [p.x - w / 2, p.y - 1.7, p.x + w / 2, p.y + 1.7]; });
        boxes.forEach((b, k) => {
          assert.ok(b[0] >= -0.5 && b[2] <= z.chert.w + 0.5, `подпись за краем «${z.chert.podpisi[k].t}»: ${z.vopros}`);
          for (const l of z.chert.linii) for (let j = 1; j < l.p.length; j += 1) assert.ok(!zadevaet(l.p[j - 1], l.p[j], b), `подпись «${z.chert.podpisi[k].t}» на линии: ${z.vopros}`);
          boxes.slice(k + 1).forEach((c) => assert.ok(!peresek(b, c), `подписи друг на друге: ${z.vopros}`));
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
      assert.ok(q.size >= 4.8 * 0.66 - 0.01, `${imya}: кегль ${q.size}`);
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
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => assert.ok(!peresek(a.b, b.b), `${imya}: наложение «${a.t}» и «${b.t}»`)));
  assert.ok(niz <= 282, `${imya}: низ ${niz.toFixed(1)}`);
  return niz;
}

test('листы А4: низ не ниже 282 мм, без наложений и полупустых листов', () => {
  for (const t of TEMY) {
    for (let p = 1; p <= 25; p += 1) {
      const [a, b] = [1, 2].map((variant) => sobratRabotu({ predmet: t.p, tema: t.k, variant, partiya: p }));
      for (const r of [a, b]) {
        assert.ok(proveritList(rabotaVListy(r)[0], `${r.tema} п${p}`) > 250, `${r.tema}: лист заданий полупустой`);
        assert.ok(proveritList(rabotaVListy(r, true)[0], `${r.tema} п${p}, ответы`) > 150, `${r.tema}: лист ответов полупустой`);
      }
      otvetyDvuh(a, b).forEach((l) => assert.ok(proveritList(l, `${a.tema} п${p}, ответы двух`) > 150, `${a.tema}: ответы двух – лист полупустой`));
    }
  }
});

test('скачивание PDF: один лист, понятное имя файла', async () => {
  let imya = ''; let listov = 0;
  await skachatRabotuPdf(sobratRabotu({ tema: 'alg-urav' }), true, { listyPdf: async (pages) => { listov = pages.length; return new Uint8Array(1); }, shrift: [], savePdf: (b, n) => { imya = n; } });
  assert.equal(listov, 1);
  assert.equal(imya, 'kontrolnaya-9kl-alg-urav-v1-otvety.pdf');
});

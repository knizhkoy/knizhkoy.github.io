// Движок контрольных работ для 5 и 6 классов по математике и русскому языку.
import { drob, plus, minus, umn, delit, sravnit, tochno } from './schet.js';
import {
  CHETVERTI,
  createRng,
  fmtExact,
  fmtNum,
  gcd,
  getOtmetka,
  lcm,
  normText,
  parseNum,
  pick,
  pickName,
  plural,
  randInt,
  svgCoord,
  svgRect,
} from './konr56-data.js';
import { RUS_5 } from './konr56-rus-5.js';
import { RUS_6 } from './konr56-rus-6.js';

export { CHETVERTI };

const isFemale = (n) => ['Лена', 'Оля', 'Катя', 'Света'].includes(n);
const verb = (n, m, f) => (isFemale(n) ? f : m);
const genName = (n) => ({ Коля: 'Коли', Лена: 'Лены', Петя: 'Пети', Оля: 'Оли', Миша: 'Миши', Катя: 'Кати', Света: 'Светы', Игорь: 'Игоря' }[n] || n);

const D = (n, d = 1) => drob(BigInt(n), BigInt(d));

function makeSeed(klass, predmet, chetvert, variant, partiya) {
  const chIdx = Math.max(0, CHETVERTI.findIndex((c) => c.k === chetvert));
  const prIdx = predmet === 'math' ? 1 : 2;
  return (klass * 100000 + prIdx * 10000 + chIdx * 1000 + variant * 100 + partiya * 31) >>> 0;
}

const fmtFracPlain = (d) => {
  const [n, den] = d;
  if (den === 1n) return String(n);
  return `${n}/${den}`;
};

const fr = (d) => {
  const [n, den] = d;
  if (den === 1n) return fmtNum(Number(n));
  return `${n < 0n ? '−' : ''}${n < 0n ? -n : n}/${den}`;
};

/** Число в скобках, если оно отрицательное. */
const sk = (n) => (n < 0 ? `(${fmtNum(n)})` : fmtNum(n));

/** Целое, отличное от уже занятых значений. */
function inoe(rng, a, b, krome) {
  const spisok = [];
  for (let n = a; n <= b; n += 1) if (!krome(n)) spisok.push(n);
  return pick(rng, spisok);
}

/** Числитель правильной несократимой дроби со знаменателем den. */
const chislitel = (rng, den, ot = 1) => inoe(rng, ot, den - 1, (n) => gcd(n, den) !== 1);

/** Перемешивает варианты выбора, чтобы верный не стоял всегда на одном месте. */
function peremeshat(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = randInt(rng, 0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function mnozhiteli(n) {
  const out = [];
  let x = n;
  for (let p = 2; p <= x; p += 1) while (x % p === 0) { out.push(p); x /= p; }
  return out;
}

const kratnye = (bolshee, menshee) => {
  const out = [];
  for (let n = bolshee; ; n += bolshee) {
    out.push(n);
    if (n % menshee === 0) return out;
  }
};

const zadacha = (id, tip, bally, vopros, exact, podskazka, razbor, extra = {}) => ({
  id, tip, bally, vopros, otvet: fr(exact), exact, podskazka, razbor, strok: 2, ...extra,
});
/** То же для ответа в десятичных дробях. */
const zadachaDes = (id, tip, bally, vopros, exact, podskazka, razbor, extra = {}) => ({
  ...zadacha(id, tip, bally, vopros, exact, podskazka, razbor, extra),
  otvet: fmtExact(exact),
});

/* ---------------- МАТЕМАТИКА 5 КЛАСС ---------------- */

function m5q1(rng, variant) {
  const name1 = pickName(rng);
  let name2 = pickName(rng); if (name2 === name1) name2 = name1 === 'Коля' ? 'Оля' : 'Коля';
  const off = variant === 2 ? 17 : 0;

  const a1 = randInt(rng, 240, 680) + off * 3;
  const b1 = randInt(rng, 130, 420) + off * 2;
  const c1 = randInt(rng, 90, 260) + off;
  const ans1 = a1 + b1 - c1;
  const z1 = zadacha('m5q1-1', 'Вычисления', 1,
    `Вычисли: ${fmtNum(a1)} + ${fmtNum(b1)} − ${fmtNum(c1)}.`,
    D(ans1),
    'Выполняй сложение и вычитание слева направо.',
    `1) ${fmtNum(a1)} + ${fmtNum(b1)} = ${fmtNum(a1 + b1)}.\n2) ${fmtNum(a1 + b1)} − ${fmtNum(c1)} = ${fmtNum(ans1)}.`);

  const x2 = randInt(rng, 35, 180) + off;
  const d2 = randInt(rng, 45, 220) + off * 2;
  const s2 = x2 + d2;
  const z2 = variant === 2
    ? zadacha('m5q1-2', 'Уравнение', 2,
      `Реши уравнение: x − ${fmtNum(d2)} = ${fmtNum(x2)}.`,
      D(s2),
      'Чтобы найти неизвестное уменьшаемое, сложи вычитаемое и разность.',
      `1) x = ${fmtNum(x2)} + ${fmtNum(d2)} = ${fmtNum(s2)}.\n2) Проверка: ${fmtNum(s2)} − ${fmtNum(d2)} = ${fmtNum(x2)}.`)
    : zadacha('m5q1-2', 'Уравнение', 2,
      `Реши уравнение: x + ${fmtNum(d2)} = ${fmtNum(s2)}.`,
      D(x2),
      'Чтобы найти неизвестное слагаемое, вычти известное слагаемое из суммы.',
      `1) x = ${fmtNum(s2)} − ${fmtNum(d2)} = ${fmtNum(x2)}.\n2) Проверка: ${fmtNum(x2)} + ${fmtNum(d2)} = ${fmtNum(s2)}.`);

  const n3 = randInt(rng, 1241, 8989) + off * 11;
  const ans3 = Math.round(n3 / 100) * 100;
  const z3 = zadacha('m5q1-3', 'Округление', 1,
    `Округли число ${fmtNum(n3)} до сотен.`,
    D(ans3),
    'Посмотри на цифру в разряде десятков: если она 5 или больше, увеличь число сотен на 1.',
    `В числе ${fmtNum(n3)} в разряде десятков стоит цифра ${Math.floor((n3 % 100) / 10)}, поэтому ${fmtNum(n3)} ≈ ${fmtNum(ans3)}.`,
    { strok: 1 });

  const w4 = randInt(rng, 7, 19) + (variant === 2 ? 2 : 0);
  const h4 = randInt(rng, 4, w4 - 2);
  const p4 = 2 * (w4 + h4);
  const z4 = zadacha('m5q1-4', 'Периметр', 2,
    `Найди периметр прямоугольника со сторонами ${w4}\u00a0см и ${h4}\u00a0см. Ответ запиши в сантиметрах (только число).`,
    D(p4),
    'Периметр равен сумме длин всех четырёх сторон.',
    `1) ${w4} + ${h4} = ${w4 + h4}\u00a0см.\n2) ${w4 + h4} · 2 = ${p4}\u00a0см.`,
    { svg: svgRect(w4, h4, 'см'), geom: { tip: 'pryam', a: w4, b: h4 } });

  const t1 = randInt(rng, 14, 38) + off;
  const diff = randInt(rng, 5, 16);
  const t2 = t1 + diff;
  const sumT = t1 + t2;
  const listov = (n) => plural(n, 'лист', 'листа', 'листьев');
  const z5 = zadacha('m5q1-5', 'Задача', 2,
    `${name1} ${verb(name1, 'собрал', 'собрала')} на прогулке ${t1}\u00a0${listov(t1)}, а ${name2} – на ${diff}\u00a0${listov(diff)} больше. Сколько всего листьев собрали ребята? (Запиши только число.)`,
    D(sumT),
    'Сначала найди, сколько листьев у второго участника, потом сложи оба числа.',
    `1) ${t1} + ${diff} = ${t2} (${listov(t2)}) – у второго участника.\n2) ${t1} + ${t2} = ${sumT} (${listov(sumT)}) – всего.`);

  const eA = randInt(rng, 450, 920) + off * 4;
  const eB = randInt(rng, 120, 260);
  const eC = randInt(rng, 40, 110);
  const ans6 = eA - (eB + eC);
  const z6 = zadacha('m5q1-6', 'Выражение', 1,
    `Найди значение выражения: ${fmtNum(eA)} − (${fmtNum(eB)} + ${fmtNum(eC)}).`,
    D(ans6),
    'Сначала выполни сложение внутри скобок.',
    `1) ${fmtNum(eB)} + ${fmtNum(eC)} = ${fmtNum(eB + eC)}.\n2) ${fmtNum(eA)} − ${fmtNum(eB + eC)} = ${fmtNum(ans6)}.`);

  const k1 = randInt(rng, 12, 24) + off;
  const k2 = k1 + randInt(rng, 6, 12);
  const k3 = randInt(rng, 10, 22);
  const total7 = k1 + k2 + k3;
  const kar = (n) => plural(n, 'карандаш', 'карандаша', 'карандашей');
  const z7 = zadacha('m5q1-7', 'Потруднее', 3,
    `В трёх коробках всего ${total7}\u00a0${kar(total7)}. В первой коробке ${k1}\u00a0${kar(k1)}, во второй – на ${k2 - k1}\u00a0больше, чем в первой. Сколько карандашей в третьей коробке? (Запиши только число.)`,
    D(k3),
    'Найди, сколько карандашей во второй коробке, затем вычти из общего числа первые две коробки.',
    `1) ${k1} + ${k2 - k1} = ${k2} – во второй коробке.\n2) ${k1} + ${k2} = ${k1 + k2} – в первых двух.\n3) ${total7} − ${k1 + k2} = ${k3} – в третьей коробке.`,
    { strok: 3 });

  return [z1, z2, z3, z4, z5, z6, z7];
}

function m5q2(rng, variant) {
  const off = variant === 2 ? 3 : 0;

  const a1 = randInt(rng, 124, 248) + off * 7;
  const b1 = randInt(rng, 14, 29) + off;
  const ans1 = a1 * b1;
  const des = Math.floor(b1 / 10) * 10;
  const ed = b1 % 10;
  const z1 = zadacha('m5q2-1', 'Умножение', 1,
    `Вычисли: ${fmtNum(a1)} · ${b1}.`,
    D(ans1),
    'Выполни умножение в столбик: сначала на единицы, потом на десятки.',
    ed
      ? `1) ${a1} · ${ed} = ${fmtNum(a1 * ed)}.\n2) ${a1} · ${des} = ${fmtNum(a1 * des)}.\n3) ${fmtNum(a1 * ed)} + ${fmtNum(a1 * des)} = ${fmtNum(ans1)}.`
      : `1) ${a1} · ${des / 10} = ${fmtNum(a1 * des / 10)}.\n2) ${fmtNum(a1 * des / 10)} · 10 = ${fmtNum(ans1)}.`);

  const div2 = randInt(rng, 12, 26) + off;
  const q2 = randInt(rng, 18, 45) + off;
  const num2 = div2 * q2;
  const z2 = zadacha('m5q2-2', 'Деление', 1,
    `Найди частное: ${fmtNum(num2)} : ${div2}.`,
    D(q2),
    'Проверь свой ответ обратным действием – умножением.',
    `1) ${fmtNum(num2)} : ${div2} = ${q2}.\n2) Проверка: ${q2} · ${div2} = ${fmtNum(num2)}.`);

  const pA = randInt(rng, 12, 24) + off;
  const pB = randInt(rng, 4, 9);
  const pC = randInt(rng, 15, 45);
  const ans3 = pA * pB + pC;
  const z3 = zadacha('m5q2-3', 'Порядок действий', 2,
    `Найди значение выражения: ${pC} + ${pA} · ${pB}.`,
    D(ans3),
    'Сначала выполняется умножение, затем сложение.',
    `1) ${pA} · ${pB} = ${pA * pB}.\n2) ${pC} + ${pA * pB} = ${ans3}.`);

  const w4 = randInt(rng, 12, 18) + off;
  const h4 = randInt(rng, 5, 11);
  const s4 = w4 * h4;
  const z4 = zadacha('m5q2-4', 'Площадь', 2,
    `Найди площадь прямоугольника со сторонами ${w4}\u00a0см и ${h4}\u00a0см. Ответ запиши в квадратных сантиметрах (только число).`,
    D(s4),
    'Умножь длину прямоугольника на его ширину.',
    `S = ${w4} · ${h4} = ${s4}\u00a0см².`,
    { svg: svgRect(w4, h4, 'см'), geom: { tip: 'pryam', a: w4, b: h4 } });

  const la = randInt(rng, 4, 9);
  const lb = randInt(rng, 3, 7);
  const lc = randInt(rng, 2, 6);
  const vol5 = la * lb * lc;
  const z5 = zadacha('m5q2-5', 'Объём', 2,
    `Длина прямоугольного параллелепипеда ${la}\u00a0см, ширина ${lb}\u00a0см, высота ${lc}\u00a0см. Найди его объём (запиши только число кубических сантиметров).`,
    D(vol5),
    'Объём равен произведению трёх измерений: длины, ширины и высоты.',
    `1) ${la} · ${lb} = ${la * lb}\u00a0см² – площадь основания.\n2) ${la * lb} · ${lc} = ${vol5}\u00a0см³ – объём.`);

  const base6 = randInt(rng, 12, 89) * 9;
  const vybor6 = peremeshat(rng, [base6, base6 + 2, base6 + 4]);
  const summaCifr = [...String(base6)].reduce((s, c) => s + Number(c), 0);
  const z6 = zadacha('m5q2-6', 'Делимость', 1,
    `Какое из чисел делится на 9 без остатка: ${vybor6.join(', ')}? Запиши это число.`,
    D(base6),
    'Число делится на 9, если сумма его цифр делится на 9.',
    `Сумма цифр числа ${base6} равна ${summaCifr}, а ${summaCifr} делится на 9. Значит, ${base6} делится на 9 без остатка.`,
    { strok: 1, otvet: String(base6) });

  const v1 = randInt(rng, 52, 68) + off;
  const v2 = randInt(rng, 42, 51);
  const t7 = randInt(rng, 2, 4);
  const dist = (v1 + v2) * t7;
  const z7 = zadacha('m5q2-7', 'Потруднее', 3,
    `Из двух городов одновременно навстречу друг другу вышли два поезда. Скорость одного ${v1}\u00a0км/ч, другого – ${v2}\u00a0км/ч. Поезда встретились через ${t7}\u00a0часа. Какое расстояние между городами в километрах? (Запиши только число.)`,
    D(dist),
    'Найди скорость сближения (сложи скорости), затем умножь на время.',
    `1) ${v1} + ${v2} = ${v1 + v2}\u00a0км/ч – скорость сближения.\n2) ${v1 + v2} · ${t7} = ${dist}\u00a0км – расстояние между городами.`,
    { strok: 3 });

  return [z1, z2, z3, z4, z5, z6, z7];
}

function m5q3(rng, variant) {
  const name1 = pickName(rng);
  const summa = (x, y) => `${x}/${y}`;

  const den1 = pick(rng, [8, 9, 10, 12, 15]);
  const a1 = randInt(rng, 1, den1 - 4);
  const b1 = randInt(rng, 2, den1 - a1 - 1);
  const ans1 = plus(D(a1, den1), D(b1, den1));
  const sokrashch = (itog, ans) => (itog === fr(ans) ? '' : `\n2) Сокращаем: ${itog} = ${fr(ans)}.`);
  const z1 = zadacha('m5q3-1', 'Сложение дробей', 1,
    `Вычисли и, если можно, сократи дробь: ${a1}/${den1} + ${b1}/${den1}.`,
    ans1,
    'При одинаковых знаменателях складывай только числители, а знаменатель оставь прежним.',
    `1) ${a1}/${den1} + ${b1}/${den1} = ${summa(a1 + b1, den1)}.${sokrashch(summa(a1 + b1, den1), ans1)}`,
    { sokr: true });

  const den2 = pick(rng, [10, 12, 14, 16, 18]);
  const a2 = randInt(rng, Math.floor(den2 / 2) + 1, den2 - 1);
  const b2 = randInt(rng, 1, Math.floor(den2 / 2) - 1);
  const ans2 = minus(D(a2, den2), D(b2, den2));
  const z2 = zadacha('m5q3-2', 'Вычитание дробей', 1,
    `Вычисли и, если можно, сократи дробь: ${a2}/${den2} − ${b2}/${den2}.`,
    ans2,
    'Вычти числители, знаменатель не меняй, затем проверь, можно ли сократить.',
    `1) ${a2}/${den2} − ${b2}/${den2} = ${summa(a2 - b2, den2)}.${sokrashch(summa(a2 - b2, den2), ans2)}`,
    { sokr: true });

  const k3 = randInt(rng, 2, 6);
  const q3 = randInt(rng, 3, 9);
  const p3 = chislitel(rng, q3);
  const z3 = zadacha('m5q3-3', 'Сокращение', 1,
    `Сократи дробь ${p3 * k3}/${q3 * k3} до несократимой.`,
    D(p3, q3),
    'Раздели числитель и знаменатель на их наибольший общий делитель.',
    `Делим числитель и знаменатель на ${k3}: ${p3 * k3}/${q3 * k3} = ${p3}/${q3}.`,
    { strok: 1, sokr: true });

  const den4 = pick(rng, [3, 4, 5, 6, 7]);
  const w4 = randInt(rng, 2, 6) + (variant === 2 ? 1 : 0);
  const r4 = randInt(rng, 1, den4 - 1);
  const num4 = w4 * den4 + r4;
  const z4 = zadacha('m5q3-4', 'Смешанное число', 2,
    `Выдели целую часть из неправильной дроби ${num4}/${den4}. Запиши только целую часть.`,
    D(w4),
    'Раздели числитель на знаменатель с остатком.',
    `1) ${num4} : ${den4} = ${w4} (остаток ${r4}).\n2) Значит, целая часть равна ${w4}, а дробная – ${r4}/${den4}.`,
    { strok: 1 });

  const den5 = pick(rng, [4, 5, 6, 8]);
  const num5 = chislitel(rng, den5);
  const mult5 = randInt(rng, 6, 15);
  const whole5 = den5 * mult5;
  const ans5 = num5 * mult5;
  const str = plural(whole5, 'страница', 'страницы', 'страниц');
  const z5 = zadacha('m5q3-5', 'Задача', 2,
    `В книге ${whole5}\u00a0${str}. ${name1} ${verb(name1, 'прочитал', 'прочитала')} ${num5}/${den5} книги. Сколько страниц прочитано? (Запиши только число.)`,
    D(ans5),
    'Раздели общее число страниц на знаменатель, затем умножь на числитель.',
    `1) ${whole5} : ${den5} = ${mult5}\u00a0с. – одна часть.\n2) ${mult5} · ${num5} = ${ans5}\u00a0с. – прочитано.`);

  const den6 = pick(rng, [3, 4, 5, 7]);
  const num6 = chislitel(rng, den6, 2);
  const unit6 = randInt(rng, 5, 14);
  const part6 = num6 * unit6;
  const ans6 = den6 * unit6;
  const z6 = zadacha('m5q3-6', 'Число по части', 2,
    `${num6}/${den6} пути составляют ${part6}\u00a0км. Найди длину всего пути в километрах (только число).`,
    D(ans6),
    'Сначала найди одну часть делением на числитель, затем умножь на знаменатель.',
    `1) ${part6} : ${num6} = ${unit6}\u00a0км – одна часть.\n2) ${unit6} · ${den6} = ${ans6}\u00a0км – весь путь.`);

  const den7 = pick(rng, [6, 8, 10, 12]);
  const f1 = randInt(rng, 1, Math.floor(den7 / 3));
  const f2 = randInt(rng, 1, Math.floor(den7 / 3));
  const remNum = den7 - f1 - f2;
  const unit7 = randInt(rng, 4, 9);
  const total7 = den7 * unit7;
  const ans7 = remNum * unit7;
  const z7 = zadacha('m5q3-7', 'Потруднее', 3,
    `Длина ленты ${total7}\u00a0м. Сначала от неё отрезали ${f1}/${den7} всей длины, а потом ещё ${f2}/${den7} всей длины. Сколько метров ленты осталось? (Запиши только число.)`,
    D(ans7),
    'Узнай, какую долю ленты отрезали всего, и найди оставшуюся часть.',
    `1) ${f1}/${den7} + ${f2}/${den7} = ${f1 + f2}/${den7} – отрезали.\n2) ${den7}/${den7} − ${f1 + f2}/${den7} = ${remNum}/${den7} – осталось.\n3) ${total7} : ${den7} · ${remNum} = ${ans7}\u00a0м.`,
    { strok: 3 });

  return [z1, z2, z3, z4, z5, z6, z7];
}

function m5q4(rng, variant) {
  const off = variant === 2 ? 1 : 0;

  const a1 = randInt(rng, 12, 65) + off * 3;
  const b1 = randInt(rng, 15, 78);
  const dA1 = D(a1 * 10 + randInt(rng, 1, 9), 10);
  const dB1 = D(b1 * 10 + randInt(rng, 1, 9), 10);
  const ans1 = plus(dA1, dB1);
  const z1 = zadachaDes('m5q4-1', 'Сложение десятичных', 1,
    `Вычисли: ${fmtExact(dA1)} + ${fmtExact(dB1)}.`,
    ans1,
    'Записывай числа запятая под запятой и складывай по разрядам.',
    `${fmtExact(dA1)} + ${fmtExact(dB1)} = ${fmtExact(ans1)}.`);

  const dA2 = D(randInt(rng, 30, 80) * 100 + randInt(rng, 10, 95), 100);
  const dB2 = D(randInt(rng, 5, 25) * 100 + randInt(rng, 10, 95), 100);
  const ans2 = minus(dA2, dB2);
  const z2 = zadachaDes('m5q4-2', 'Вычитание десятичных', 1,
    `Вычисли: ${fmtExact(dA2)} − ${fmtExact(dB2)}.`,
    ans2,
    'Выровняй числа по запятой и выполни вычитание.',
    `${fmtExact(dA2)} − ${fmtExact(dB2)} = ${fmtExact(ans2)}.`);

  const a3 = inoe(rng, 12, 48, (n) => n % 10 === 0) + off * 50;
  const b3 = randInt(rng, 3, 9);
  const dA3 = D(a3, 10);
  const ans3 = umn(dA3, D(b3));
  const z3 = zadachaDes('m5q4-3', 'Умножение десятичных', 2,
    `Найди произведение: ${fmtExact(dA3)} · ${b3}.`,
    ans3,
    'Умножь числа, не глядя на запятую, затем отдели справа один знак.',
    `1) ${a3} · ${b3} = ${a3 * b3}.\n2) Отделяем запятой один знак справа: ${fmtExact(ans3)}.`);

  const div4 = pick(rng, [2, 4, 5, 8]);
  const q4 = inoe(rng, 15, 65, (n) => (n * div4) % 10 === 0 || n % 10 === 0);
  const num4 = D(q4 * div4, 10);
  const ans4 = delit(num4, D(div4));
  const z4 = zadachaDes('m5q4-4', 'Деление десятичных', 2,
    `Вычисли: ${fmtExact(num4)} : ${div4}.`,
    ans4,
    'Когда закончишь делить целую часть, поставь в частном запятую.',
    `1) ${fmtExact(num4)} – это ${q4 * div4} десятых.\n2) ${q4 * div4} : ${div4} = ${q4} десятых, то есть ${fmtExact(ans4)}.`);

  const x5 = D(randInt(rng, 11, 89) * 10 + randInt(rng, 1, 9), 10);
  const k5 = D(randInt(rng, 11, 59) * 10 + randInt(rng, 1, 9), 10);
  const s5 = variant === 2 ? minus(x5, k5) : plus(x5, k5);
  // разность должна быть положительной: меняем уменьшаемое на сумму
  const big5 = variant === 2 && sravnit(s5, D(0)) <= 0 ? plus(x5, k5) : x5;
  const r5 = variant === 2 ? minus(big5, k5) : s5;
  const z5 = variant === 2
    ? zadachaDes('m5q4-5', 'Уравнение', 2,
      `Реши уравнение: x − ${fmtExact(k5)} = ${fmtExact(r5)}.`,
      big5,
      'Чтобы найти уменьшаемое, сложи вычитаемое и разность.',
      `1) x = ${fmtExact(r5)} + ${fmtExact(k5)} = ${fmtExact(big5)}.\n2) Проверка: ${fmtExact(big5)} − ${fmtExact(k5)} = ${fmtExact(r5)}.`)
    : zadachaDes('m5q4-5', 'Уравнение', 2,
      `Реши уравнение: x + ${fmtExact(k5)} = ${fmtExact(r5)}.`,
      x5,
      'Чтобы найти неизвестное слагаемое, вычти известное слагаемое из суммы.',
      `1) x = ${fmtExact(r5)} − ${fmtExact(k5)} = ${fmtExact(x5)}.\n2) Проверка: ${fmtExact(x5)} + ${fmtExact(k5)} = ${fmtExact(r5)}.`);

  const n6 = inoe(rng, 123, 987, (n) => n % 10 === 0);
  const d6 = D(n6, 10);
  const ans6 = Math.round(n6 / 10);
  const z6 = zadacha('m5q4-6', 'Округление', 1,
    `Округли десятичную дробь ${fmtExact(d6)} до целых.`,
    D(ans6),
    'Посмотри на цифру десятых: если она 5 или больше, увеличь целую часть на 1.',
    `Цифра десятых равна ${n6 % 10}, поэтому ${fmtExact(d6)} ≈ ${ans6}.`,
    { strok: 1 });

  const sob = D(randInt(rng, 112, 158), 10);
  const tech = D(randInt(rng, 14, 36), 10);
  const chasy = randInt(rng, 2, 4);
  const po = plus(sob, tech);
  const put = umn(po, D(chasy));
  const z7 = zadachaDes('m5q4-7', 'Потруднее', 3,
    `Собственная скорость лодки ${fmtExact(sob)}\u00a0км/ч, скорость течения реки ${fmtExact(tech)}\u00a0км/ч. Какой путь пройдёт лодка по течению за ${chasy}\u00a0часа? Ответ запиши в километрах (только число).`,
    put,
    'По течению скорости складываются.',
    `1) ${fmtExact(sob)} + ${fmtExact(tech)} = ${fmtExact(po)}\u00a0км/ч – скорость по течению.\n2) ${fmtExact(po)} · ${chasy} = ${fmtExact(put)}\u00a0км – путь.`,
    { strok: 3 });

  return [z1, z2, z3, z4, z5, z6, z7];
}

/* ---------------- МАТЕМАТИКА 6 КЛАСС ---------------- */

/** Сложение или вычитание дробей с разными знаменателями по действиям. */
function razborDrobey(n1, d1, znak, n2, d2, ans) {
  const L = lcm(d1, d2);
  const x = n1 * (L / d1);
  const y = n2 * (L / d2);
  const s = znak === '+' ? x + y : x - y;
  const itog = `${s}/${L}`;
  return `1) Общий знаменатель – ${L}.\n2) ${n1}/${d1} = ${x}/${L}; ${n2}/${d2} = ${y}/${L}.\n3) ${x}/${L} ${znak} ${y}/${L} = ${itog}${itog === fr(ans) ? '' : ` = ${fr(ans)}`}.`;
}

function m6q1(rng, variant) {
  const g1 = pick(rng, [4, 6, 8, 9, 12]);
  const [m1, m2] = pick(rng, [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6], [4, 7]]);
  const a1 = g1 * m1;
  const b1 = g1 * m2;
  const z1 = zadacha('m6q1-1', 'НОД', 1,
    `Найди наибольший общий делитель (НОД) чисел ${a1} и ${b1}.`,
    D(g1),
    'Разложи оба числа на простые множители и перемножь общие множители.',
    `1) ${a1} = ${mnozhiteli(a1).join(' · ')}.\n2) ${b1} = ${mnozhiteli(b1).join(' · ')}.\n3) Перемножаем общие множители: НОД(${a1}, ${b1}) = ${g1}.`);

  const kA = pick(rng, [6, 8, 9, 10, 12, 15]);
  const kB = pick(rng, [4, 6, 10, 12, 14, 18].filter((x) => x !== kA));
  const realL = lcm(kA, kB);
  const [bol, men] = [Math.max(kA, kB), Math.min(kA, kB)];
  const z2 = zadacha('m6q1-2', 'НОК', 2,
    `Найди наименьшее общее кратное (НОК) чисел ${kA} и ${kB}.`,
    D(realL),
    'Найди самое маленькое натуральное число, которое делится и на первое, и на второе.',
    `1) Числа, кратные ${bol}: ${kratnye(bol, men).join(', ')}.\n2) Первое из них, которое делится на ${men}, – ${realL}. Значит, НОК(${kA}, ${kB}) = ${realL}.`);

  const d1 = pick(rng, [3, 4, 5, 6]);
  const d2 = pick(rng, [4, 6, 8, 9, 10].filter((x) => x !== d1));
  const n1 = chislitel(rng, d1);
  const n2 = chislitel(rng, d2);
  const ans3 = plus(D(n1, d1), D(n2, d2));
  const z3 = zadacha('m6q1-3', 'Сложение дробей', 2,
    `Вычисли и, если можно, сократи дробь: ${n1}/${d1} + ${n2}/${d2}.`,
    ans3,
    'Приведи дроби к общему знаменателю с помощью НОК.',
    razborDrobey(n1, d1, '+', n2, d2, ans3),
    { sokr: true });

  const d4a = pick(rng, [2, 3, 4, 5]);
  const d4b = pick(rng, [6, 8, 9, 10, 12]);
  const ans4 = minus(D(d4a - 1, d4a), D(1, d4b));
  const z4 = zadacha('m6q1-4', 'Вычитание дробей', 2,
    `Вычисли и, если можно, сократи дробь: ${d4a - 1}/${d4a} − 1/${d4b}.`,
    ans4,
    'Найди общий знаменатель и умножь числители на дополнительные множители.',
    razborDrobey(d4a - 1, d4a, '−', 1, d4b, ans4),
    { sokr: true });

  const base5 = randInt(rng, 11, 45) * 3 + (variant === 2 ? 3 : 0);
  const vybor5 = peremeshat(rng, [base5, base5 + 1, base5 + 2]);
  const summaCifr = [...String(base5)].reduce((s, c) => s + Number(c), 0);
  const z5 = zadacha('m6q1-5', 'Делимость', 1,
    `Какое из чисел кратно 3: ${vybor5.join(', ')}? Запиши это число.`,
    D(base5),
    'Сложи цифры каждого числа и проверь, делится ли сумма на 3.',
    `Сумма цифр числа ${base5} равна ${summaCifr} и делится на 3. Значит, ${base5} кратно 3.`,
    { strok: 1 });

  const den6 = pick(rng, [7, 9, 11, 13]);
  const x6 = randInt(rng, 1, den6 - 3);
  const add6 = randInt(rng, 1, den6 - x6 - 1);
  const sum6 = D(x6 + add6, den6);
  const ans6 = D(x6, den6);
  const z6 = zadacha('m6q1-6', 'Уравнение', 2,
    `Реши уравнение: x + ${fr(D(add6, den6))} = ${fr(sum6)}.`,
    ans6,
    'Вычти известное слагаемое из суммы.',
    `1) x = ${fr(sum6)} − ${fr(D(add6, den6))}.\n2) x = ${fr(ans6)}.`);

  const [tA, tB] = pick(rng, [[20, 30], [30, 45], [40, 60], [20, 25], [30, 50], [15, 20], [12, 18], [45, 60]]);
  const meet = lcm(tA, tB);
  const z7 = zadacha('m6q1-7', 'Потруднее', 3,
    `Два автобуса одновременно отправились с одной остановки. Первый возвращается на неё каждые ${tA}\u00a0мин, второй – каждые ${tB}\u00a0мин. Через сколько минут они впервые снова встретятся на этой остановке? (Запиши только число.)`,
    D(meet),
    'Нужно найти наименьшее общее кратное двух промежутков времени.',
    `1) Числа, кратные ${tB}: ${kratnye(tB, tA).join(', ')}.\n2) Первое из них, которое делится на ${tA}, – ${meet}.\n3) Автобусы встретятся через ${meet}\u00a0мин.`);

  return [z1, z2, z3, z4, z5, z6, z7];
}

function m6q2(rng, variant) {
  const name1 = pickName(rng);

  const b1 = randInt(rng, 3, 9);
  const a1 = chislitel(rng, b1);
  const d1 = randInt(rng, 3, 10);
  const c1 = chislitel(rng, d1);
  const ans1 = umn(D(a1, b1), D(c1, d1));
  const itog1 = `${a1 * c1}/${b1 * d1}`;
  const z1 = zadacha('m6q2-1', 'Умножение дробей', 1,
    `Вычисли и, если можно, сократи дробь: ${a1}/${b1} · ${c1}/${d1}.`,
    ans1,
    'Перемножь числители отдельно и знаменатели отдельно, потом сократи.',
    `1) Числители: ${a1} · ${c1} = ${a1 * c1}.\n2) Знаменатели: ${b1} · ${d1} = ${b1 * d1}.\n3) Получаем ${itog1}${itog1 === fr(ans1) ? '' : ` = ${fr(ans1)}`}.`,
    { sokr: true });

  const b2 = randInt(rng, 3, 8);
  const a2 = chislitel(rng, b2);
  const d2 = randInt(rng, 3, 7);
  const c2 = chislitel(rng, d2);
  const ans2 = delit(D(a2, b2), D(c2, d2));
  const itog2 = `${a2 * d2}/${b2 * c2}`;
  const z2 = zadacha('m6q2-2', 'Деление дробей', 2,
    `Вычисли и, если можно, сократи дробь: ${a2}/${b2} : ${c2}/${d2}.`,
    ans2,
    'Замени деление умножением на дробь, обратную делителю.',
    `1) ${a2}/${b2} : ${c2}/${d2} = ${a2}/${b2} · ${d2}/${c2}.\n2) Получаем ${itog2}${itog2 === fr(ans2) ? '' : ` = ${fr(ans2)}`}.`,
    { sokr: true });

  const k3 = randInt(rng, 2, 6) + (variant === 2 ? 1 : 0);
  const a3 = randInt(rng, 2, 8);
  const b3 = inoe(rng, 3, 9, (n) => n === a3);
  const c3 = a3 * k3;
  const x3 = b3 * k3;
  const z3 = zadacha('m6q2-3', 'Пропорция', 2,
    `Найди неизвестный член пропорции: ${a3} : ${b3} = ${c3} : x.`,
    D(x3),
    'Произведение крайних членов пропорции равно произведению средних.',
    `1) ${a3} · x = ${b3} · ${c3}.\n2) ${a3} · x = ${b3 * c3}.\n3) x = ${b3 * c3} : ${a3} = ${x3}.`);

  const unit4 = randInt(rng, 3, 8);
  const mA = randInt(rng, 2, 6);
  const rA = mA * unit4;
  const rB = inoe(rng, 2, 7, (n) => n === mA) * unit4;
  const ans4 = D(rA, rB);
  const z4 = zadacha('m6q2-4', 'Отношение', 1,
    `Найди отношение числа ${rA} к числу ${rB}. Запиши результат целым числом или несократимой дробью.`,
    ans4,
    'Раздели первое число на второе и сократи дробь.',
    `${rA} : ${rB} = ${rA}/${rB} = ${fr(ans4)}.`,
    { strok: 1, sokr: true });

  const n5a = randInt(rng, 3, 6);
  const priceUnit = randInt(rng, 25, 60);
  const cost5a = n5a * priceUnit;
  const n5b = n5a + randInt(rng, 2, 5);
  const ans5 = n5b * priceUnit;
  const z5 = zadacha('m6q2-5', 'Задача', 2,
    `${name1} ${verb(name1, 'заплатил', 'заплатила')} за ${n5a}\u00a0${plural(n5a, 'тетрадь', 'тетради', 'тетрадей')} ${cost5a}\u00a0руб. Сколько рублей будут стоить ${n5b}\u00a0таких же тетрадей? (Запиши только число.)`,
    D(ans5),
    'Найди цену одной тетради, затем умножь на новое количество.',
    `1) ${cost5a} : ${n5a} = ${priceUnit}\u00a0руб. – цена тетради.\n2) ${priceUnit} · ${n5b} = ${ans5}\u00a0руб.`);

  const num6 = randInt(rng, 2, 7);
  const den6 = inoe(rng, num6 + 1, 11, (n) => gcd(n, num6) !== 1);
  const ans6 = D(den6, num6);
  const z6 = zadacha('m6q2-6', 'Обратное число', 1,
    `Запиши число, обратное дроби ${num6}/${den6}.`,
    ans6,
    'Поменяй местами числитель и знаменатель.',
    `Меняем местами числитель и знаменатель: ${fr(ans6)}. Проверка: ${num6}/${den6} · ${fr(ans6)} = 1.`,
    { strok: 1 });

  const cm7 = randInt(rng, 3, 9);
  const kmPerCm = pick(rng, [2, 5, 10, 20]);
  const ans7 = cm7 * kmPerCm;
  const z7 = zadacha('m6q2-7', 'Потруднее', 3,
    `Расстояние между двумя посёлками на карте с масштабом 1 : ${fmtNum(kmPerCm * 100000)} равно ${cm7}\u00a0см. Найди настоящее расстояние в километрах (только число).`,
    D(ans7),
    'В одном километре 100\u00a0000 сантиметров.',
    `1) 1\u00a0см на карте – это ${fmtNum(kmPerCm * 100000)}\u00a0см = ${kmPerCm}\u00a0км на местности.\n2) ${cm7} · ${kmPerCm} = ${ans7}\u00a0км.`,
    { strok: 3 });

  return [z1, z2, z3, z4, z5, z6, z7];
}

function m6q3(rng, variant) {
  const name1 = pickName(rng);

  const pct1 = pick(rng, [15, 20, 25, 30, 40]);
  const base1 = pick(rng, [60, 80, 120, 160, 200, 240]);
  const ans1 = (base1 * pct1) / 100;
  const z1 = zadacha('m6q3-1', 'Проценты', 1,
    `Найди ${pct1}% от числа ${base1}.`,
    D(ans1),
    'Раздели число на 100 и умножь на число процентов.',
    `1) ${base1} · ${pct1} = ${fmtNum(base1 * pct1)}.\n2) ${fmtNum(base1 * pct1)} : 100 = ${ans1}.`);

  const pct2 = pick(rng, [20, 25, 50]);
  const part2 = randInt(rng, 12, 40);
  const ans2 = (part2 * 100) / pct2;
  const z2 = zadacha('m6q3-2', 'Число по проценту', 2,
    `Найди число, если ${pct2}% от него равны ${part2}.`,
    D(ans2),
    'Найди, чему равен 1%, и умножь на 100.',
    `1) ${part2} · 100 = ${fmtNum(part2 * 100)}.\n2) ${fmtNum(part2 * 100)} : ${pct2} = ${ans2}.`);

  const m3 = -randInt(rng, 7, 38) - (variant === 2 ? 3 : 0);
  const z3 = zadacha('m6q3-3', 'Модуль числа', 1,
    `Чему равен модуль числа ${fmtNum(m3)}? Запиши число.`,
    D(Math.abs(m3)),
    'Модуль – это расстояние от нуля до точки на координатной прямой; он не бывает отрицательным.',
    `|${fmtNum(m3)}| = ${Math.abs(m3)}.`,
    { strok: 1 });

  const a4 = -randInt(rng, 18, 49);
  const b4 = inoe(rng, 9, 36, (n) => n === -a4);
  const ans4 = a4 + b4;
  const z4 = zadacha('m6q3-4', 'Сложение целых', 1,
    `Вычисли: ${fmtNum(a4)} + ${b4}.`,
    D(ans4),
    'Из большего модуля вычти меньший и поставь знак числа с большим модулем.',
    `1) Модули: ${-a4} и ${b4}; разность модулей равна ${Math.abs(ans4)}.\n2) Ставим знак числа с большим модулем: ${fmtNum(ans4)}.`,
    { strok: 1 });

  const a5 = -randInt(rng, 6, 25);
  const b5 = inoe(rng, 8, 30, (n) => n === -a5) * -1;
  const ans5 = a5 - b5;
  const z5 = zadacha('m6q3-5', 'Вычитание целых', 2,
    `Вычисли: ${fmtNum(a5)} − (${fmtNum(b5)}).`,
    D(ans5),
    'Вычесть отрицательное число – то же самое, что прибавить противоположное ему положительное.',
    `1) ${fmtNum(a5)} − (${fmtNum(b5)}) = ${fmtNum(a5)} + ${-b5}.\n2) ${fmtNum(a5)} + ${-b5} = ${fmtNum(ans5)}.`);

  const whole6 = pick(rng, [20, 40, 60, 80, 120, 200]);
  const pct6 = pick(rng, [10, 15, 20, 25, 30, 40, 50]);
  const part6 = (whole6 * pct6) / 100;
  const z6 = zadacha('m6q3-6', 'Доля в процентах', 2,
    `Сколько процентов составляет число ${part6} от числа ${whole6}? (Запиши только число.)`,
    D(pct6),
    'Раздели часть на целое и умножь результат на 100.',
    `1) ${part6} · 100 = ${fmtNum(part6 * 100)}.\n2) ${fmtNum(part6 * 100)} : ${whole6} = ${pct6}, то есть ${pct6}%.`);

  const tStart = -randInt(rng, 3, 12);
  const drop = randInt(rng, 5, 11);
  const rise = randInt(rng, 8, 16);
  const ans7 = tStart - drop + rise;
  const z7 = zadacha('m6q3-7', 'Потруднее', 3,
    `Вечером термометр за окном у ${genName(name1)} показывал ${fmtNum(tStart)}\u00a0°C. Ночью похолодало на ${drop}\u00a0°C, а к полудню потеплело на ${rise}\u00a0°C. Какую температуру показывал термометр в полдень? (Запиши только число.)`,
    D(ans7),
    'При похолодании вычитай, при потеплении прибавляй.',
    `1) ${fmtNum(tStart)} − ${drop} = ${fmtNum(tStart - drop)}\u00a0°C – ночью.\n2) ${fmtNum(tStart - drop)} + ${rise} = ${fmtNum(ans7)}\u00a0°C – в полдень.`,
    { strok: 3 });

  return [z1, z2, z3, z4, z5, z6, z7];
}

function m6q4(rng, variant) {
  const off = variant === 2 ? 1 : 0;

  const a1 = -randInt(rng, 3, 12) - off;
  const b1 = -randInt(rng, 2, 9);
  const ans1 = a1 * b1;
  const z1 = zadacha('m6q4-1', 'Умножение целых', 1,
    `Вычисли: ${sk(a1)} · ${sk(b1)}.`,
    D(ans1),
    'Произведение двух отрицательных чисел – число положительное.',
    `${sk(a1)} · ${sk(b1)} = ${-a1} · ${-b1} = ${ans1}.`,
    { strok: 1 });

  const q2 = -randInt(rng, 3, 11);
  const b2 = randInt(rng, 3, 9);
  const a2 = q2 * b2;
  const z2 = zadacha('m6q4-2', 'Деление целых', 1,
    `Вычисли: ${sk(a2)} : ${b2}.`,
    D(q2),
    'Частное чисел с разными знаками – число отрицательное.',
    `1) ${-a2} : ${b2} = ${-q2}.\n2) Знаки чисел разные, поэтому ответ ${fmtNum(q2)}.`,
    { strok: 1 });

  const c3 = randInt(rng, 2, 4);
  const a3 = c3 + randInt(rng, 2, 4);
  const x3 = inoe(rng, -6, 8, (n) => n === 0);
  const b3 = inoe(rng, -9, 9, (n) => n === 0 || (a3 - c3) * x3 + n === 0);
  const d3 = (a3 - c3) * x3 + b3;
  const chlen = (n) => (n >= 0 ? `+ ${n}` : `− ${-n}`);
  const z3 = zadacha('m6q4-3', 'Уравнение', 2,
    `Реши уравнение: ${a3}x ${chlen(b3)} = ${c3}x ${chlen(d3)}.`,
    D(x3),
    'Перенеси слагаемые с x в левую часть, а числа – в правую, меняя знаки.',
    `1) ${a3}x − ${c3}x = ${fmtNum(d3)} ${chlen(-b3)}.\n2) ${a3 - c3}x = ${fmtNum(d3 - b3)}.\n3) x = ${fmtNum(d3 - b3)} : ${a3 - c3} = ${fmtNum(x3)}.`);

  const px = pick(rng, [-4, -3, -2, 2, 3, 4]);
  const py = pick(rng, [-4, -3, -2, 2, 3, 4]);
  const quad = px > 0 ? (py > 0 ? 1 : 4) : (py > 0 ? 2 : 3);
  const z4 = zadacha('m6q4-4', 'Координатная плоскость', 2,
    `В какой координатной четверти лежит точка A(${fmtNum(px)}; ${fmtNum(py)})? Запиши номер четверти числом: 1, 2, 3 или 4.`,
    D(quad),
    'В 1-й четверти x > 0 и y > 0; во 2-й x < 0 и y > 0; в 3-й оба отрицательны; в 4-й x > 0 и y < 0.',
    `У точки A абсцисса ${fmtNum(px)}, ордината ${fmtNum(py)}, поэтому она лежит в ${quad}-й координатной четверти.`,
    { svg: svgCoord(px, py), geom: { tip: 'tochka', x: px, y: py }, strok: 1 });

  const m5 = -randInt(rng, 2, 12);
  const n5 = randInt(rng, 2, 14);
  const dist5 = n5 - m5;
  const z5 = zadacha('m6q4-5', 'Координатная прямая', 1,
    `Найди расстояние между точками M(${fmtNum(m5)}) и N(${n5}) на координатной прямой.`,
    D(dist5),
    'Вычти из большей координаты меньшую.',
    `${n5} − (${fmtNum(m5)}) = ${n5} + ${-m5} = ${dist5}.`,
    { strok: 1 });

  const k6a = randInt(rng, 6, 9);
  const k6b = randInt(rng, 2, 5);
  const k6c = randInt(rng, 2, 6);
  const ans6 = k6a - k6b + k6c;
  const z6 = zadacha('m6q4-6', 'Подобные слагаемые', 2,
    `Упрости выражение ${k6a}x − ${k6b}x + ${k6c}x. Чему равен коэффициент при x в ответе?`,
    D(ans6),
    'Сложи и вычти числовые коэффициенты перед буквой x.',
    `1) ${k6a} − ${k6b} + ${k6c} = ${ans6}.\n2) Выражение равно ${ans6}x, коэффициент – ${ans6}.`,
    { strok: 1 });

  const mult7 = randInt(rng, 2, 4);
  const sm7 = randInt(rng, 8, 22);
  const total7 = sm7 * (mult7 + 1);
  const z7 = zadacha('m6q4-7', 'Потруднее', 3,
    `В двух мешках ${total7}\u00a0кг картофеля, причём в первом в ${mult7}\u00a0раза больше, чем во втором. Сколько килограммов картофеля во втором мешке? (Запиши только число.)`,
    D(sm7),
    `Обозначь массу картофеля во втором мешке через x, тогда в первом ${mult7}x.`,
    `1) x + ${mult7}x = ${total7}.\n2) ${mult7 + 1}x = ${total7}.\n3) x = ${total7} : ${mult7 + 1} = ${sm7}\u00a0кг.`,
    { strok: 3 });

  return [z1, z2, z3, z4, z5, z6, z7];
}

function buildMath(klass, chetvert, variant, partiya) {
  const rng = createRng(makeSeed(klass, 'math', chetvert, variant, partiya));
  const map5 = { q1: m5q1, q2: m5q2, q3: m5q3, q4: m5q4 };
  const map6 = { q1: m6q1, q2: m6q2, q3: m6q3, q4: m6q4 };
  const m = klass === 5 ? map5 : map6;

  if (m[chetvert]) {
    return m[chetvert](rng, variant);
  }
  if (chetvert === 'h1') {
    const a = m.q1(rng, variant);
    const b = m.q2(rng, variant);
    return [a[0], a[1], a[3], a[4], b[0], b[3], b[6]];
  }
  // За год: сборка из всех четырёх четвертей
  const a = m.q1(rng, variant);
  const b = m.q2(rng, variant);
  const c = m.q3(rng, variant);
  const d = m.q4(rng, variant);
  return [a[0], b[3], c[0], c[4], d[0], d[2], d[6]];
}

export const slovVTekste = (t) => t.replace(/[«»"'.,!?;:()–\u2014]/g, ' ').trim().split(/\s+/).filter(Boolean).length;

function buildRus(klass, chetvert, variant, partiya, bezTeksta) {
  const pool = klass === 5 ? RUS_5 : RUS_6;
  const texts = pool[chetvert];
  const t = texts[(variant - 1 + partiya - 1) % texts.length];
  return {
    diktant: bezTeksta ? null : { nazv: t.nazv, tekst: t.tekst, slov: slovVTekste(t.tekst) },
    zadaniya: t.zadaniya.map((z) => ({ ...z })),
  };
}

/** Собирает готовую контрольную работу по параметрам. */
export function sobratRabotu({
  klass = 5,
  predmet = 'math',
  chetvert = 'q1',
  variant = 1,
  partiya = 1,
  bezTeksta = false,
} = {}) {
  const k = Number(klass) === 6 ? 6 : 5;
  const pr = predmet === 'rus' ? 'rus' : 'math';
  const ch = CHETVERTI.some((c) => c.k === chetvert) ? chetvert : 'q1';
  const v = Number(variant) === 2 ? 2 : 1;
  const pt = Math.max(1, Math.trunc(Number(partiya) || 1));

  const chNazv = CHETVERTI.find((c) => c.k === ch)?.n ?? '';
  const prNazv = pr === 'math' ? 'Математика' : 'Русский язык';

  let zadaniya = [];
  let diktant = null;

  if (pr === 'math') {
    zadaniya = buildMath(k, ch, v, pt);
  } else {
    const r = buildRus(k, ch, v, pt, bezTeksta);
    zadaniya = r.zadaniya;
    diktant = r.diktant;
  }

  const maxBally = zadaniya.reduce((sum, z) => sum + z.bally, 0);
  return {
    klass: k,
    predmet: pr,
    chetvert: ch,
    variant: v,
    partiya: pt,
    nazv: `Контрольная работа: ${prNazv}, ${k} класс (${chNazv})`,
    diktant,
    zadaniya,
    maxBally,
  };
}

/** Дробь в ответе, которую можно ещё сократить. */
const sokratimaya = (raw) => {
  const m = /(\d+)\s*\/\s*(\d+)/.exec(raw);
  return Boolean(m) && gcd(Number(m[1]), Number(m[2])) > 1;
};

/** Проверяет ответы ученика и возвращает баллы, примерную отметку и разбор. */
export function proveritRabotu(rabota, userAnswers = {}) {
  let nabrano = 0;
  const detali = rabota.zadaniya.map((z) => {
    const raw = String(userAnswers[z.id] ?? '').trim();
    let verno = false;
    if (raw) {
      if (z.exact) {
        const parsed = parseNum(raw);
        if (parsed && sravnit(parsed, z.exact) === 0) verno = true;
        if (!verno && (normText(raw) === normText(fmtFracPlain(z.exact)) || normText(raw) === normText(tochno(z.exact)))) verno = true;
        if (verno && z.sokr && sokratimaya(raw)) verno = false;
      } else {
        const candidates = [z.otvet, ...(z.altOtvety || [])].map(normText);
        verno = candidates.includes(normText(raw));
      }
    }
    if (verno) nabrano += z.bally;
    return {
      id: z.id,
      verno,
      userOtvet: raw,
      otvet: z.otvet,
      bally: verno ? z.bally : 0,
      maxBally: z.bally,
      razbor: z.razbor,
    };
  });

  const { otmetka, poyasnenie } = getOtmetka(nabrano, rabota.maxBally);
  return {
    nabrano,
    maxBally: rabota.maxBally,
    otmetka,
    poyasnenie,
    detali,
  };
}

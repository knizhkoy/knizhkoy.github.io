// Движок генератора примеров для 5 и 6 классов (без DOM).
// Все вычисления ведутся в точных рациональных дробях на BigInt (без ошибок плавающей запятой).
import { nod as bigNod } from './drobi.js';
import { abs, chislo, desyatichnaya, delit, drob, minus, plus, sravnit, umn } from './schet.js';
import { chasti as drobChasti, html as drobHtml, kusochki, shirinaRyada } from './drob-pokaz.js';
import { shirina } from './shirina.js';
import { KLASSY, TEMY, temaNazv, temaPoId } from './prim56-temy.js';

export { KLASSY, TEMY, temaNazv, temaPoId };

const INK = '#222222';
const MUTED = '#555555';
const OTV = '#b30062';

export function skl(n, a, b, c) {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m > 10 && m < 20) return c;
  if (k === 1) return a;
  if (k >= 2 && k <= 4) return b;
  return c;
}

const tys = (s) => (s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') : s);

export const fmtNum = (n) => {
  const v = typeof n === 'bigint' ? n : BigInt(n);
  return `${v < 0n ? '−' : ''}${tys(String(abs(v)))}`;
};

function makeRng(seed) {
  let s = (Number(seed) >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const bi = (n) => BigInt(n);
const gcd = (a, b) => Number(bigNod(bi(Math.abs(a)), bi(Math.abs(b))));
const nok = (a, b) => (a / gcd(a, b)) * b;
const po = (tr, a, b, c) => (tr === 'proshche' ? a : tr === 'trudnee' ? c : b);
/** Повторяет попытки, пока условие не выполнится. */
const poka = (gen, ok) => {
  for (let i = 0; i < 500; i++) {
    const v = gen();
    if (ok(v)) return v;
  }
  throw new Error('не удалось подобрать числа');
};

/** Форматирование точной дроби в строку: смешанное число, обыкновенная дробь или целое. */
export function fmtDrob(q, { smesh = true } = {}) {
  const [n, d] = drob(q[0], q[1]);
  if (d === 1n) return fmtNum(n);
  const znak = n < 0n ? '−' : '';
  const an = abs(n);
  if (smesh && an > d) {
    const w = an / d;
    const r = an % d;
    return `${znak}${tys(String(w))} ${r}/${d}`;
  }
  return `${znak}${an}/${d}`;
}

/** Форматирование точной конечной десятичной дроби (без округления). */
export function fmtDes(q) {
  const d = desyatichnaya(q);
  if (d !== null) return d;
  return fmtDrob(q);
}

/** Целое число с заданным числом знаков после запятой: (470, 2) → «4,70». */
const sNulyami = (v, sc) => {
  const s = String(Math.abs(v)).padStart(sc + 1, '0');
  return `${v < 0 ? '−' : ''}${tys(sc ? s.slice(0, -sc) : s)}${sc ? `,${s.slice(-sc)}` : ''}`;
};

/** HTML с настоящей горизонтальной чертой дроби. */
export function kHtml(t) {
  return drobHtml(kusochki(String(t)));
}

/** Оборачивает отрицательное число в скобки для записи выражения. */
const skob = (s) => (String(s).startsWith('−') ? `(${s})` : String(s));
const sk = (n) => skob(fmtNum(n));

/** Разложение числа на простые множители в строку. */
export function razlozhit(num) {
  let n = Number(num);
  if (n < 2) return String(n);
  const parts = [];
  for (let p = 2; p * p <= n; p++) {
    while (n % p === 0) {
      parts.push(p);
      n /= p;
    }
  }
  if (n > 1) parts.push(n);
  return parts.join(' · ');
}

/** Точное округление конечной десятичной дроби (масштаб 10^scale) до k знаков после запятой (half up). */
export function okruglitTochno(intVal, scale, k) {
  const neg = intVal < 0n;
  const a = abs(intVal);
  let res;
  if (k >= scale) {
    res = a * 10n ** bi(k - scale);
  } else {
    const diff = scale - k;
    const div = 10n ** bi(diff);
    const q = a / div;
    const r = a % div;
    res = r * 2n >= div ? q + 1n : q;
  }
  const s = String(res).padStart(k + 1, '0');
  const cel = tys(k > 0 ? s.slice(0, -k) : s);
  const dr = k > 0 ? s.slice(-k) : '';
  return {
    str: `${neg && res !== 0n ? '−' : ''}${cel}${dr ? `,${dr}` : ''}`,
    rat: drob(neg ? -res : res, 10n ** bi(k)),
  };
}

/** Знак «=» после задания: не нужен там, где уже есть «=» или задание сформулировано словами. */
export const znakPosle = (p) => (/=|\?|Округли|Сократи|Найди|Выдели|Переведи/.test(p.text) ? '' : ' =');

/** Текст задания для страницы: там обращаемся на «вы». */
export const naVy = (s) => String(s).replace(/(Найди|Сократи|Округли|Выдели|Переведи)(?![а-яё])/g, '$1те');

/** Начало строки ответа: «x = », «≈ », «Ответ: » или «= ». */
export const otvetPrefiks = (p) => {
  if (p.approx) return '≈ ';
  if (/(^|[^а-я])x/.test(p.text)) return 'x = ';
  if (/\?|Найди число/.test(p.text)) return 'Ответ: ';
  return '= ';
};

/** Создаёт запись о примере. */
function makeItem(obj) {
  const otvetStr = obj.otvetStr ?? (obj.preferDes ? fmtDes(obj.answer) : fmtDrob(obj.answer, { smesh: obj.smesh !== false }));
  return {
    ...obj,
    otvetStr,
    html: obj.html ?? kHtml(obj.text),
    otvetHtml: obj.otvetHtml ?? kHtml(otvetStr),
    approx: Boolean(obj.approx),
  };
}

const cel = (vid, text, ans, hint, steps, extra = {}) => makeItem({ vid, text, answer: drob(bi(ans)), hint, steps, ...extra });

/* ==================== Генераторы тем 5 класса ==================== */

/** Разрядные слагаемые: 375 → [300, 70, 5]. */
const razryady = (n) => {
  const s = String(n);
  return [...s].map((c, i) => Number(c) * 10 ** (s.length - 1 - i)).filter(Boolean);
};

function genNat5(rng, tr) {
  const op = pick(rng, ['+', '−', '·', ':']);
  const hi = po(tr, 400, 2500, 9500);
  const lo = po(tr, 20, 100, 300);
  if (op === '+' || op === '−') {
    let a;
    let b;
    let ans;
    if (op === '+') {
      a = ri(rng, lo, hi);
      b = poka(() => ri(rng, lo, hi), (v) => v !== a);
      ans = a + b;
    } else {
      b = ri(rng, lo, Math.floor(hi * 0.6));
      ans = poka(() => ri(rng, lo, Math.floor(hi * 0.7)), (v) => v !== b);
      a = b + ans;
    }
    let cur = a;
    const steps = razryady(b).map((r) => {
      const nxt = op === '+' ? cur + r : cur - r;
      const s = `${fmtNum(cur)} ${op} ${fmtNum(r)} = ${fmtNum(nxt)}`;
      cur = nxt;
      return s;
    });
    steps.push(op === '+' ? `Проверка: ${fmtNum(ans)} − ${fmtNum(b)} = ${fmtNum(a)}` : `Проверка: ${fmtNum(ans)} + ${fmtNum(b)} = ${fmtNum(a)}`);
    return cel(
      'nat',
      `${fmtNum(a)} ${op} ${fmtNum(b)}`,
      ans,
      op === '+' ? 'Прибавляйте второе число по разрядам: тысячи, сотни, десятки, единицы.' : 'Вычитайте по разрядам и проверьте результат сложением.',
      steps,
    );
  }
  if (op === '·') {
    const a = tr === 'proshche' ? ri(rng, 12, 85) : tr === 'trudnee' ? ri(rng, 125, 650) : ri(rng, 35, 240);
    const b = tr === 'proshche' ? ri(rng, 3, 9) : poka(() => (tr === 'trudnee' ? ri(rng, 14, 48) : ri(rng, 6, 19)), (v) => v % 10 !== 0);
    const ans = a * b;
    const parts = razryady(b);
    let steps;
    if (parts.length > 1) {
      steps = parts.map((r) => `${fmtNum(a)} · ${r} = ${fmtNum(a * r)}`);
      steps.push(`${parts.map((r) => fmtNum(a * r)).join(' + ')} = ${fmtNum(ans)}`);
    } else {
      steps = razryady(a).map((r) => `${fmtNum(r)} · ${b} = ${fmtNum(r * b)}`);
      steps.push(`${razryady(a).map((r) => fmtNum(r * b)).join(' + ')} = ${fmtNum(ans)}`);
    }
    return cel('nat', `${fmtNum(a)} · ${fmtNum(b)}`, ans, 'Разложите один из множителей на разрядные слагаемые или умножьте в столбик.', steps);
  }
  const b = tr === 'proshche' ? ri(rng, 3, 9) : tr === 'trudnee' ? ri(rng, 12, 36) : ri(rng, 5, 18);
  const ans = tr === 'proshche' ? ri(rng, 12, 95) : tr === 'trudnee' ? ri(rng, 35, 240) : ri(rng, 18, 120);
  const a = b * ans;
  const des = ans - (ans % 10);
  const ed = ans % 10;
  const steps = des && ed
    ? [
      `${b} · ${des} = ${fmtNum(b * des)}`,
      `${fmtNum(a)} − ${fmtNum(b * des)} = ${b * ed}`,
      `${b * ed} : ${b} = ${ed}`,
      `${des} + ${ed} = ${ans}`,
    ]
    : [`${fmtNum(a)} : ${b} = ${ans}, потому что ${ans} · ${b} = ${fmtNum(a)}`];
  return cel('nat', `${fmtNum(a)} : ${fmtNum(b)}`, ans, 'Разделите уголком и не пропустите нуль в частном. Проверьте умножением.', steps);
}

function genPoryadok5(rng, tr) {
  const mode = ri(rng, 1, 3);
  if (mode === 1) {
    const d = tr === 'proshche' ? ri(rng, 2, 6) : ri(rng, 3, 12);
    const q = ri(rng, 4, tr === 'trudnee' ? 25 : 15);
    const s = d * q;
    const b = ri(rng, 2, Math.floor(s * 0.6));
    const c = s - b;
    const a = ri(rng, 10, tr === 'trudnee' ? 180 : 90);
    const ans = a + q;
    return cel('poryadok', `${a} + (${b} + ${c}) : ${d}`, ans, 'Сначала действие в скобках, потом деление, в конце сложение.', [
      `1) ${b} + ${c} = ${s}`,
      `2) ${s} : ${d} = ${q}`,
      `3) ${a} + ${q} = ${ans}`,
    ]);
  }
  if (mode === 2) {
    const x = ri(rng, 12, tr === 'trudnee' ? 80 : 45);
    const y = ri(rng, 3, tr === 'trudnee' ? 30 : 20);
    const z = ri(rng, 2, tr === 'proshche' ? 5 : 9);
    const dif = x + y;
    const prod = dif * z;
    const base = prod + ri(rng, 5, 60);
    const ans = base - prod;
    return cel('poryadok', `${base} − (${x} + ${y}) · ${z}`, ans, 'Сначала сумма в скобках, затем умножение, в конце вычитание.', [
      `1) ${x} + ${y} = ${dif}`,
      `2) ${dif} · ${z} = ${prod}`,
      `3) ${base} − ${prod} = ${ans}`,
    ]);
  }
  const m1 = ri(rng, 4, tr === 'trudnee' ? 18 : 12);
  const m2 = ri(rng, 3, tr === 'trudnee' ? 14 : 9);
  const p = m1 * m2;
  const d = ri(rng, 2, 9);
  const q = poka(() => ri(rng, 3, tr === 'trudnee' ? 20 : 12), (v) => v < p);
  const dv = d * q;
  const add = ri(rng, 10, 80);
  const ans = p - q + add;
  return cel('poryadok', `${m1} · ${m2} − ${dv} : ${d} + ${add}`, ans, 'Сначала умножение и деление, затем вычитание и сложение слева направо.', [
    `1) ${m1} · ${m2} = ${p}`,
    `2) ${dv} : ${d} = ${q}`,
    `3) ${p} − ${q} = ${p - q}`,
    `4) ${p - q} + ${add} = ${ans}`,
  ]);
}

function genUravnenie5(rng, tr) {
  const mode = ri(rng, 1, 5);
  const max = po(tr, 80, 160, 400);
  if (mode === 1) {
    const x = ri(rng, 5, max);
    const a = poka(() => ri(rng, 5, max), (v) => v !== x);
    const b = x + a;
    return cel('uravnenie', `x + ${a} = ${b}`, x, 'Чтобы найти слагаемое, вычтите из суммы известное слагаемое.', [`x = ${b} − ${a}`, `x = ${x}`, `Проверка: ${x} + ${a} = ${b}`]);
  }
  if (mode === 2) {
    const x = ri(rng, 5, Math.floor(max * 0.7));
    const b = poka(() => ri(rng, 5, Math.floor(max * 0.7)), (v) => v !== x);
    const a = x + b;
    return cel('uravnenie', `${a} − x = ${b}`, x, 'Чтобы найти вычитаемое, вычтите из уменьшаемого разность.', [`x = ${a} − ${b}`, `x = ${x}`, `Проверка: ${a} − ${x} = ${b}`]);
  }
  if (mode === 3) {
    const a = ri(rng, 3, tr === 'trudnee' ? 24 : 12);
    const x = ri(rng, 4, tr === 'trudnee' ? 45 : 22);
    const b = a * x;
    return cel('uravnenie', `${a} · x = ${b}`, x, 'Чтобы найти множитель, разделите произведение на известный множитель.', [`x = ${b} : ${a}`, `x = ${x}`, `Проверка: ${a} · ${x} = ${b}`]);
  }
  if (mode === 4) {
    const x = ri(rng, 3, tr === 'trudnee' ? 25 : 14);
    const b = ri(rng, 4, tr === 'trudnee' ? 35 : 18);
    const a = x * b;
    return cel('uravnenie', `${a} : x = ${b}`, x, 'Чтобы найти делитель, разделите делимое на частное.', [`x = ${a} : ${b}`, `x = ${x}`, `Проверка: ${a} : ${x} = ${b}`]);
  }
  const k = ri(rng, 2, tr === 'trudnee' ? 9 : 6);
  const x = ri(rng, 4, tr === 'trudnee' ? 30 : 18);
  const c = ri(rng, 3, tr === 'trudnee' ? 25 : 14);
  const rhs = k * (x + c);
  return cel('uravnenie', `(x + ${c}) · ${k} = ${rhs}`, x, 'Сначала найдите значение скобки (разделите на множитель), потом x.', [
    `x + ${c} = ${rhs} : ${k}`,
    `x + ${c} = ${x + c}`,
    `x = ${x + c} − ${c}`,
    `x = ${x}`,
  ]);
}

function genStepen5(rng, tr) {
  const mode = ri(rng, 1, 3);
  if (mode === 1) {
    const a = ri(rng, 2, po(tr, 9, 12, 15));
    const b = ri(rng, 2, tr === 'proshche' ? 4 : 6);
    const a2 = a * a;
    const b3 = b * b * b;
    return cel('stepen', `${a}² + ${b}³`, a2 + b3, 'Отдельно найдите квадрат (два множителя) и куб (три множителя), затем сложите.', [
      `${a}² = ${a} · ${a} = ${a2}`,
      `${b}³ = ${b} · ${b} · ${b} = ${b3}`,
      `${a2} + ${b3} = ${a2 + b3}`,
    ]);
  }
  if (mode === 2) {
    const a = ri(rng, 4, po(tr, 10, 13, 18));
    const b = ri(rng, 2, a - 1);
    const a2 = a * a;
    const b2 = b * b;
    return cel('stepen', `${a}² − ${b}²`, a2 - b2, 'Возведите каждое число в квадрат, затем найдите разность.', [
      `${a}² = ${a} · ${a} = ${a2}`,
      `${b}² = ${b} · ${b} = ${b2}`,
      `${a2} − ${b2} = ${a2 - b2}`,
    ]);
  }
  const a = ri(rng, 2, po(tr, 4, 5, 7));
  const b = ri(rng, 2, tr === 'proshche' ? 6 : 10);
  const a3 = a * a * a;
  return cel('stepen', `${a}³ + ${b}²`, a3 + b * b, 'Куб – это три одинаковых множителя, квадрат – два.', [
    `${a}³ = ${a} · ${a} · ${a} = ${a3}`,
    `${b}² = ${b} · ${b} = ${b * b}`,
    `${a3} + ${b * b} = ${a3 + b * b}`,
  ]);
}

/** Несократимая правильная дробь со знаменателем до maxZ. */
const pravilnaya = (rng, minZ, maxZ) => {
  const z = ri(rng, minZ, maxZ);
  const c = poka(() => ri(rng, 1, z - 1), (v) => gcd(v, z) === 1);
  return [c, z];
};

function genDrobiSokr5(rng, tr) {
  const [c, z] = pravilnaya(rng, 3, po(tr, 8, 12, 18));
  const k = ri(rng, 2, po(tr, 4, 6, 9));
  if (rng() < 0.25) {
    const sleva = rng() < 0.5;
    const text = sleva ? `${c}/${z} = x/${z * k}` : `${c * k}/${z * k} = ${c}/x`;
    const ans = sleva ? c * k : z;
    return cel('drob', text, ans, 'Числитель и знаменатель умножают или делят на одно и то же число.', sleva
      ? [`Знаменатель умножили на ${k}: ${z} · ${k} = ${z * k}`, `Числитель тоже: x = ${c} · ${k} = ${c * k}`]
      : [`Числитель разделили на ${k}: ${c * k} : ${k} = ${c}`, `Знаменатель тоже: x = ${z * k} : ${k} = ${z}`], { temaKind: 'osn' });
  }
  return makeItem({
    vid: 'drob',
    temaKind: 'sokr',
    text: `Сократи дробь ${c * k}/${z * k}`,
    answer: drob(bi(c), bi(z)),
    hint: 'Найдите наибольшее число, на которое делятся и числитель, и знаменатель.',
    steps: [
      `Числитель и знаменатель делятся на ${k}`,
      `${c * k}/${z * k} = (${c * k} : ${k})/(${z * k} : ${k}) = ${c}/${z}`,
    ],
  });
}

/** Перевод: неправильная дробь в смешанное число и обратно. */
function genPerevod5(rng, tr) {
  const [c, z] = pravilnaya(rng, 3, po(tr, 8, 12, 18));
  const w = ri(rng, 2, po(tr, 5, 9, 15));
  const n = w * z + c;
  if (rng() < 0.5) {
    return makeItem({
      vid: 'drob',
      temaKind: 'vydeli',
      text: `Выдели целую часть: ${n}/${z}`,
      answer: drob(bi(n), bi(z)),
      hint: 'Разделите числитель на знаменатель с остатком: частное – целая часть, остаток – числитель.',
      steps: [`${n} : ${z} = ${w} (остаток ${c})`, `${n}/${z} = ${w} ${c}/${z}`],
    });
  }
  return makeItem({
    vid: 'drob',
    temaKind: 'nepr',
    smesh: false,
    text: `Переведи в неправильную дробь: ${w} ${c}/${z}`,
    answer: drob(bi(n), bi(z)),
    hint: 'Умножьте целую часть на знаменатель и прибавьте числитель, знаменатель оставьте прежним.',
    steps: [`${w} · ${z} + ${c} = ${n}`, `${w} ${c}/${z} = ${n}/${z}`],
  });
}

/** Ответ из числителя и знаменателя: шаги сокращения и выделения целой части. */
const itogDrobi = (num, z) => {
  const ans = drob(bi(num), bi(z));
  const s = fmtDrob(ans);
  return s === `${num}/${z}` ? null : `${num}/${z} = ${s}`;
};

/* 5 класс: только одинаковые знаменатели. */
function genDrobiSlozh5(rng, tr) {
  const op = rng() < 0.55 ? '+' : '−';
  const z = ri(rng, 5, po(tr, 10, 15, 24));
  let a;
  let b;
  [a, b] = poka(
    () => [ri(rng, 1, z - 1), ri(rng, 1, z - 1)],
    ([x, y]) => x !== y && x + y !== z && (tr !== 'proshche' || op === '−' || x + y < z),
  );
  if (op === '−' && a < b) [a, b] = [b, a];
  const raw = op === '+' ? a + b : a - b;
  const steps = [`${a}/${z} ${op} ${b}/${z} = (${a} ${op} ${b})/${z} = ${raw}/${z}`];
  const itog = itogDrobi(raw, z);
  if (itog) steps.push(itog);
  return makeItem({
    vid: 'drob',
    text: `${a}/${z} ${op} ${b}/${z}`,
    answer: drob(bi(raw), bi(z)),
    hint: 'Знаменатель остаётся прежним: сложите или вычтите только числители, потом сократите.',
    steps,
  });
}

function genSmesh5(rng, tr) {
  const op = rng() < 0.5 ? '+' : '−';
  const z = pick(rng, tr === 'proshche' ? [5, 7, 8] : [5, 7, 8, 9, 10, 11, 12]);
  let w1 = ri(rng, 2, tr === 'trudnee' ? 9 : 6);
  const w2 = ri(rng, 1, tr === 'trudnee' ? 6 : 4);
  const [c1, c2] = poka(
    () => [ri(rng, 1, z - 1), ri(rng, 1, z - 1)],
    ([x, y]) => x !== y && x + y !== z && gcd(x, z) === 1 && gcd(y, z) === 1,
  );
  if (op === '−' && w1 <= w2) w1 = w2 + ri(rng, 1, 3);
  const ans = op === '+' ? (w1 + w2) * z + c1 + c2 : (w1 - w2) * z + c1 - c2;
  let steps;
  if (op === '+') {
    steps = [`Целые: ${w1} + ${w2} = ${w1 + w2}`, `Дроби: ${c1}/${z} + ${c2}/${z} = ${c1 + c2}/${z}`];
    const itog = itogDrobi(c1 + c2, z);
    if (itog) steps.push(itog);
  } else if (c1 > c2) {
    steps = [`Целые: ${w1} − ${w2} = ${w1 - w2}`, `Дроби: ${c1}/${z} − ${c2}/${z} = ${c1 - c2}/${z}`];
  } else {
    steps = [
      `Займём 1 у целой части: ${w1} ${c1}/${z} = ${w1 - 1} ${c1 + z}/${z}`,
      `Целые: ${w1 - 1} − ${w2} = ${w1 - 1 - w2}`,
      `Дроби: ${c1 + z}/${z} − ${c2}/${z} = ${c1 + z - c2}/${z}`,
    ];
  }
  steps.push(`Ответ: ${fmtDrob(drob(bi(ans), bi(z)))}`);
  return makeItem({
    vid: 'drob',
    text: `${w1} ${c1}/${z} ${op} ${w2} ${c2}/${z}`,
    answer: drob(bi(ans), bi(z)),
    hint: op === '+' ? 'Сложите отдельно целые и дробные части. Неправильную дробь переведите в смешанное число.' : 'Если первая дробная часть меньше второй, займите 1 у целой части.',
    steps,
  });
}

/** Число с sc знаками после запятой, последняя цифра не 0. */
const desChislo = (rng, sc, lo, hi) => poka(() => ri(rng, lo * 10 ** sc + 1, hi * 10 ** sc), (v) => v % 10 !== 0);

function genDesPlus5(rng, tr) {
  const op = rng() < 0.5 ? '+' : '−';
  const scs = po(tr, [1], [1, 2], [1, 2, 3]);
  const s1 = pick(rng, scs);
  const s2 = pick(rng, scs);
  const scale = Math.max(s1, s2);
  const hi = po(tr, 12, 20, 40);
  const vzyat = () => [desChislo(rng, s1, 0, hi) * 10 ** (scale - s1), desChislo(rng, s2, 0, hi) * 10 ** (scale - s2), s1, s2];
  let [a, b, x1, x2] = poka(vzyat, ([x, y]) => x !== y);
  if (op === '−' && a < b) [a, b, x1, x2] = [b, a, x2, x1];
  const r = op === '+' ? a + b : a - b;
  const qa = drob(bi(a), 10n ** bi(scale));
  const qb = drob(bi(b), 10n ** bi(scale));
  const steps = [];
  if (x1 !== x2) steps.push(`Уравняем число знаков: ${sNulyami(a, scale)} и ${sNulyami(b, scale)}`);
  steps.push(`${sNulyami(a, scale)} ${op} ${sNulyami(b, scale)} = ${fmtDes(drob(bi(r), 10n ** bi(scale)))}`);
  return makeItem({
    vid: 'des',
    preferDes: true,
    text: `${fmtDes(qa)} ${op} ${fmtDes(qb)}`,
    answer: drob(bi(r), 10n ** bi(scale)),
    hint: 'Запишите запятую строго под запятой и при необходимости допишите нули справа.',
    steps,
  });
}

function genDesUmn5(rng, tr) {
  const sc1 = tr === 'proshche' ? 1 : pick(rng, [1, 2]);
  const sc2 = tr === 'proshche' ? 0 : pick(rng, [0, 1]);
  const a = poka(() => ri(rng, 12, tr === 'trudnee' ? 350 : 95), (v) => v % 10 !== 0);
  const b = sc2 === 0 ? ri(rng, 2, tr === 'trudnee' ? 15 : 9) : poka(() => ri(rng, 11, tr === 'trudnee' ? 45 : 29), (v) => v % 10 !== 0);
  const qa = drob(bi(a), 10n ** bi(sc1));
  const qb = drob(bi(b), 10n ** bi(sc2));
  const ans = umn(qa, qb);
  const k = sc1 + sc2;
  return makeItem({
    vid: 'des',
    preferDes: true,
    text: `${fmtDes(qa)} · ${fmtDes(qb)}`,
    answer: ans,
    hint: `Умножьте числа без запятой, затем отделите справа ${k} ${skl(k, 'цифру', 'цифры', 'цифр')}.`,
    steps: [
      `Без запятых: ${a} · ${b} = ${fmtNum(a * b)}`,
      `Отделяем справа ${k} ${skl(k, 'цифру', 'цифры', 'цифр')}: ${fmtDes(ans)}`,
    ],
  });
}

function genDesDel5(rng, tr) {
  const natural = tr === 'proshche' || rng() < 0.35;
  const b = natural ? poka(() => ri(rng, 2, tr === 'trudnee' ? 14 : 9), (v) => v !== 10) : pick(rng, [2, 4, 5, 6, 8, 12, 15, 25]);
  const q = poka(() => ri(rng, 12, tr === 'trudnee' ? 95 : 58), (v) => v % 10 !== 0 && !(natural && (v * b) % 10 === 0));
  const qb = natural ? drob(bi(b)) : drob(bi(b), 10n);
  const qAns = drob(bi(q), 10n);
  const qa = umn(qb, qAns);
  const steps = natural
    ? [`${fmtDes(qa)} : ${b} = ${fmtDes(qAns)}`, `Проверка: ${fmtDes(qAns)} · ${b} = ${fmtDes(qa)}`]
    : [
      `Переносим запятую на 1 знак: ${fmtDes(umn(qa, drob(10n)))} : ${b}`,
      `${fmtDes(umn(qa, drob(10n)))} : ${b} = ${fmtDes(qAns)}`,
    ];
  return makeItem({
    vid: 'des',
    preferDes: true,
    text: `${fmtDes(qa)} : ${fmtDes(qb)}`,
    answer: qAns,
    hint: natural
      ? 'Делите как натуральное число; когда закончится целая часть, поставьте в частном запятую.'
      : 'Перенесите запятую вправо на 1 знак и в делимом, и в делителе.',
    steps,
  });
}

function genDesOkrugl5(rng, tr) {
  const k = tr === 'proshche' ? pick(rng, [0, 1]) : pick(rng, [0, 1, 2]);
  const scale = k + ri(rng, 1, 2);
  const intVal = poka(() => ri(rng, 10 ** scale + 123, 25 * 10 ** scale), (v) => v % 10 !== 0);
  const raw = sNulyami(intVal, scale);
  const r = okruglitTochno(bi(intVal), scale, k);
  const nazv = k === 0 ? 'целых' : k === 1 ? 'десятых' : 'сотых';
  const ostatok = String(intVal % 10 ** (scale - k)).padStart(scale - k, '0');
  const sled = Number(ostatok[0]);
  return makeItem({
    vid: 'okrugl',
    approx: true,
    preferDes: true,
    text: `Округли ${raw} до ${nazv}`,
    answer: r.rat,
    otvetStr: r.str,
    hint: `Посмотрите на первую цифру после разряда ${nazv}: при 0–4 разряд не меняется, при 5–9 увеличивается на 1.`,
    steps: [
      `После разряда ${nazv} стоит цифра ${sled}`,
      sled >= 5 ? `${sled} ≥ 5, увеличиваем разряд на 1` : `${sled} < 5, разряд не меняем`,
      `${raw} ≈ ${r.str}`,
    ],
  });
}

/* ==================== Генераторы тем 6 класса ==================== */

function genNodNok6(rng, tr) {
  const tip = rng() < 0.5 ? 'НОД' : 'НОК';
  const g = ri(rng, 2, po(tr, 6, 9, 12));
  const km = tr === 'trudnee' ? 9 : 6;
  const [k1, k2] = poka(() => [ri(rng, 2, km), ri(rng, 2, km)], ([x, y]) => x !== y && gcd(x, y) === 1);
  const a = g * k1;
  const b = g * k2;
  const ans = tip === 'НОД' ? g : g * k1 * k2;
  const steps = [`${a} = ${razlozhit(a)}`, `${b} = ${razlozhit(b)}`];
  if (tip === 'НОД') steps.push(`Общие множители: ${razlozhit(g)}`, `НОД(${a}, ${b}) = ${g}`);
  else steps.push(`Из разложения ${b} добавляем недостающее: ${razlozhit(k2)}`, `НОК(${a}, ${b}) = ${a} · ${k2} = ${ans}`);
  return cel(
    'nodnok',
    `${tip}(${a}, ${b})`,
    ans,
    tip === 'НОД' ? 'Разложите оба числа на простые множители и перемножьте общие.' : 'Разложите оба числа на простые множители и к первому добавьте недостающие из второго.',
    steps,
  );
}

const deystvie = (op, q1, q2) => (op === '+' ? plus(q1, q2) : op === '−' ? minus(q1, q2) : op === '·' ? umn(q1, q2) : delit(q1, q2));

/** Шаги действия с двумя неправильными или правильными дробями n1/d1 и n2/d2. */
function shagiDrobey(op, n1, d1, n2, d2) {
  const ans = deystvie(op, [bi(n1), bi(d1)], [bi(n2), bi(d2)]);
  const itog = fmtDrob(ans);
  if (op === '+' || op === '−') {
    const ob = nok(d1, d2);
    const m1 = n1 * (ob / d1);
    const m2 = n2 * (ob / d2);
    const r = op === '+' ? m1 + m2 : m1 - m2;
    const perevod = [[n1, d1, m1], [n2, d2, m2]].filter(([, d]) => d !== ob).map(([n, d, m]) => `, ${n}/${d} = ${m}/${ob}`).join('');
    const out = d1 === d2 ? [] : [`Общий знаменатель ${ob}${perevod.replace(', ', ': ')}`];
    const zn = r < 0 ? '−' : '';
    out.push(`${m1}/${ob} ${op} ${m2}/${ob} = ${zn}${Math.abs(r)}/${ob}`);
    if (itog !== `${zn}${Math.abs(r)}/${ob}`) out.push(`${zn}${Math.abs(r)}/${ob} = ${itog}`);
    return out;
  }
  if (op === '·') {
    const t = `(${n1} · ${n2})/(${d1} · ${d2})`;
    return [`${n1}/${d1} · ${n2}/${d2} = ${t}`, `После сокращения: ${itog}`];
  }
  return [`Делим – значит умножаем на обратную: ${n1}/${d1} · ${d2}/${n2}`, `(${n1} · ${d2})/(${d1} · ${n2}) = ${itog}`];
}

function genDrobiAll6(rng, tr) {
  const op = pick(rng, ['+', '−', '·', ':']);
  const dens = tr === 'proshche' ? [2, 3, 4, 5, 6, 8] : [3, 4, 5, 6, 7, 8, 9, 10, 12];
  const [d1, d2] = poka(() => [pick(rng, dens), pick(rng, dens)], ([x, y]) => x !== y && nok(x, y) <= 72);
  let a = [poka(() => ri(rng, 1, d1 - 1), (v) => gcd(v, d1) === 1), d1];
  let b = [poka(() => ri(rng, 1, d2 - 1), (v) => gcd(v, d2) === 1), d2];
  if (op === '−' && a[0] * b[1] < b[0] * a[1]) [a, b] = [b, a];
  const [n1, z1] = a;
  const [n2, z2] = b;
  return makeItem({
    vid: 'drob',
    text: `${n1}/${z1} ${op} ${n2}/${z2}`,
    answer: deystvie(op, [bi(n1), bi(z1)], [bi(n2), bi(z2)]),
    hint: op === ':' ? 'Переверните вторую дробь и замените деление умножением.' : op === '·' ? 'Сократите числители со знаменателями, потом перемножьте.' : 'Приведите дроби к общему знаменателю.',
    steps: shagiDrobey(op, n1, z1, n2, z2),
  });
}

function genDrobiSmesh6(rng, tr) {
  const op = pick(rng, ['·', ':', '+', '−']);
  const vzyat = () => {
    const [c1, z1] = pravilnaya(rng, 2, 6);
    const [c2, z2] = pravilnaya(rng, 2, 6);
    return [ri(rng, 1, tr === 'trudnee' ? 4 : 3), c1, z1, ri(rng, 1, tr === 'trudnee' ? 3 : 2), c2, z2];
  };
  let [w1, c1, z1, w2, c2, z2] = poka(vzyat, (v) => (v[0] * v[2] + v[1]) * v[5] !== (v[3] * v[5] + v[4]) * v[2]);
  if (op === '−' && (w1 * z1 + c1) * z2 < (w2 * z2 + c2) * z1) [w1, c1, z1, w2, c2, z2] = [w2, c2, z2, w1, c1, z1];
  const n1 = w1 * z1 + c1;
  const n2 = w2 * z2 + c2;
  return makeItem({
    vid: 'drob',
    text: `${w1} ${c1}/${z1} ${op} ${w2} ${c2}/${z2}`,
    answer: deystvie(op, [bi(n1), bi(z1)], [bi(n2), bi(z2)]),
    hint: 'Переведите смешанные числа в неправильные дроби, потом выполните действие.',
    steps: [`${w1} ${c1}/${z1} = ${n1}/${z1}, ${w2} ${c2}/${z2} = ${n2}/${z2}`, ...shagiDrobey(op, n1, z1, n2, z2)],
  });
}

function genProporcii6(rng, tr) {
  const k = ri(rng, 2, po(tr, 4, 6, 9));
  const [a, b] = poka(() => [ri(rng, 2, 12), ri(rng, 2, 12)], ([x, y]) => x !== y);
  const A = a * k;
  const B = b * k;
  const [text, ans, pr1, pr2, del] = pick(rng, [
    [`x/${b} = ${A}/${B}`, a, b, A, B],
    [`${a}/${b} = ${A}/x`, B, b, A, a],
    [`${a}/x = ${A}/${B}`, b, a, B, A],
    [`${a}/${b} = x/${B}`, A, a, B, b],
  ]);
  return cel('prop', text, ans, 'Перемножьте два известных числа по диагонали и разделите на третье.', [
    `x · ${del} = ${pr1} · ${pr2}`,
    `x = ${pr1 * pr2} : ${del}`,
    `x = ${ans}`,
  ]);
}

function genProc6(rng, tr) {
  const mode = ri(rng, 1, 3);
  const p = pick(rng, tr === 'proshche' ? [10, 20, 25, 50] : [5, 10, 15, 20, 25, 40, 50, 75, 80]);
  const mult = p % 25 === 0 ? 4 : p % 20 === 0 ? 5 : p % 10 === 0 ? 10 : 20;
  const whole = mult * poka(() => ri(rng, 2, tr === 'trudnee' ? 20 : 10), (v) => mult * v !== 100);
  const part = (whole * p) / 100;
  if (mode === 1) {
    return cel('proc', `Найди ${p}% от ${whole}`, part, 'Разделите число на 100 и умножьте на число процентов.', [
      `1% от ${whole} – это ${fmtDes(drob(bi(whole), 100n))}`,
      `${fmtDes(drob(bi(whole), 100n))} · ${p} = ${part}`,
    ]);
  }
  if (mode === 2) {
    return cel('proc', `${p}% числа равны ${part}. Найди число`, whole, 'Разделите известную часть на число процентов и умножьте на 100.', [
      `1% числа – это ${part} : ${p} = ${fmtDes(drob(bi(part), bi(p)))}`,
      `Всё число: ${fmtDes(drob(bi(part), bi(p)))} · 100 = ${whole}`,
    ]);
  }
  return cel('proc', `Сколько процентов составляет ${part} от ${whole}?`, p, 'Разделите часть на целое и умножьте на 100%.', [
    `${part} : ${whole} = ${fmtDes(drob(bi(part), bi(whole)))}`,
    `${fmtDes(drob(bi(part), bi(whole)))} · 100% = ${p}%`,
  ], { otvetStr: `${p}%` });
}

/** Целое число от −max до max, по модулю не меньше 2. */
const celoe = (rng, max) => ri(rng, 2, max) * (rng() < 0.5 ? -1 : 1);

function genOtrPlus6(rng, tr) {
  const max = po(tr, 20, 45, 95);
  const [a, b] = poka(() => [celoe(rng, max), celoe(rng, max)], ([x, y]) => Math.abs(x) !== Math.abs(y) && (x < 0 || y < 0));
  const op = rng() < 0.5 ? '+' : '−';
  const ans = op === '+' ? a + b : a - b;
  const b2 = op === '+' ? b : -b;
  const steps = [];
  if (op === '−') steps.push(`Заменим вычитание: ${fmtNum(a)} + ${sk(-b)}`);
  const ma = Math.abs(a);
  const mb = Math.abs(b2);
  if ((a < 0) === (b2 < 0)) steps.push(`Знаки одинаковые, складываем модули: ${ma} + ${mb} = ${ma + mb}, знак ${a < 0 ? 'минус' : 'плюс'}`);
  else if (ma !== mb) steps.push(`Знаки разные, из большего модуля вычитаем меньший: ${Math.max(ma, mb)} − ${Math.min(ma, mb)} = ${Math.abs(ans)}, знак ${ans < 0 ? 'минус' : 'плюс'}`);
  steps.push(`Ответ: ${fmtNum(ans)}`);
  return cel('otr', `${fmtNum(a)} ${op} ${sk(b)}`, ans, op === '−' ? 'Замените вычитание прибавлением противоположного числа.' : 'Одинаковые знаки – складывайте модули; разные – вычитайте меньший из большего.', steps);
}

function genOtrUmn6(rng, tr) {
  const op = rng() < 0.5 ? '·' : ':';
  const max = po(tr, 12, 16, 25);
  const [x, y] = poka(() => [celoe(rng, max), celoe(rng, max)], ([u, v]) => (op === '·' ? u < 0 || v < 0 : v < 0 || u < 0) && Math.abs(u) !== Math.abs(v));
  const a = op === '·' ? x : x * y;
  const b = y;
  const ans = op === '·' ? x * y : x;
  return cel('otr', `${sk(a)} ${op} ${sk(b)}`, ans, 'Одинаковые знаки дают плюс, разные – минус.', [
    `Знак результата: ${ans > 0 ? 'плюс' : 'минус'}`,
    `Модули: ${Math.abs(a)} ${op} ${Math.abs(b)} = ${Math.abs(ans)}`,
    `Ответ: ${fmtNum(ans)}`,
  ]);
}

function genRaskrytie6(rng, tr) {
  const max = po(tr, 18, 35, 60);
  const [a, b, c] = poka(() => [celoe(rng, max), celoe(rng, max), celoe(rng, max)], ([, y, z]) => Math.abs(y) !== Math.abs(z));
  const sign = rng() < 0.55 ? '−' : '+';
  const innerSign = rng() < 0.5 ? '−' : '+';
  const inner = innerSign === '+' ? b + c : b - c;
  const ans = sign === '+' ? a + inner : a - inner;
  const eff2 = sign === '+' ? innerSign : innerSign === '+' ? '−' : '+';
  return cel(
    'otr',
    `${fmtNum(a)} ${sign} (${fmtNum(b)} ${innerSign} ${sk(c)})`,
    ans,
    sign === '−' ? 'Перед скобкой минус: поменяйте знаки всех слагаемых внутри.' : 'Перед скобкой плюс: знаки внутри скобки сохраняются.',
    [`Раскрываем скобки: ${fmtNum(a)} ${sign} ${sk(b)} ${eff2} ${sk(c)}`, `Считаем: ${fmtNum(ans)}`],
  );
}

/** Запись слагаемого с x: 1 → x, −1 → −x. */
const sx = (a) => (a === 1 ? 'x' : a === -1 ? '−x' : `${fmtNum(a)}x`);
/** «+ 5» или «− 5». */
const pl = (v) => (v >= 0 ? `+ ${fmtNum(v)}` : `− ${fmtNum(-v)}`);

function genUravnenie6(rng, tr) {
  const mode = ri(rng, 1, 4);
  const x = celoe(rng, tr === 'trudnee' ? 12 : 9);
  const hint = 'Числа перенесите в правую часть, а слагаемые с x – в левую, меняя знак при переносе.';
  if (mode === 1) {
    const a = pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]);
    const b = celoe(rng, 15);
    const c = a * x + b;
    return cel('uravnenie', `${sx(a)} ${pl(b)} = ${fmtNum(c)}`, x, hint, [
      `${sx(a)} = ${fmtNum(c)} ${pl(-b)}`,
      `${sx(a)} = ${fmtNum(c - b)}`,
      `x = ${fmtNum(c - b)} : ${sk(a)} = ${fmtNum(x)}`,
    ]);
  }
  if (mode === 2) {
    const a = ri(rng, 2, tr === 'trudnee' ? 8 : 6);
    const c = poka(() => celoe(rng, 5), (v) => v !== a && v !== a - 1);
    const b = poka(() => celoe(rng, 12), (v) => (a - c) * x + v !== 0);
    const d = (a - c) * x + b;
    return cel('uravnenie', `${sx(a)} ${pl(b)} = ${sx(c)} ${pl(d)}`, x, hint, [
      `${sx(a)} ${pl(-c)}x = ${fmtNum(d)} ${pl(-b)}`,
      `${sx(a - c)} = ${fmtNum(d - b)}`,
      `x = ${fmtNum(d - b)} : ${sk(a - c)} = ${fmtNum(x)}`,
    ]);
  }
  if (mode === 3) {
    const k = pick(rng, [-4, -3, -2, 2, 3, 4, 5]);
    const b = poka(() => celoe(rng, 9), (v) => v !== -x);
    const c = k * (x + b);
    return cel('uravnenie', `${fmtNum(k)}(x ${pl(b)}) = ${fmtNum(c)}`, x, 'Разделите обе части на множитель перед скобкой, затем найдите x.', [
      `x ${pl(b)} = ${fmtNum(c)} : ${sk(k)}`,
      `x ${pl(b)} = ${fmtNum(x + b)}`,
      `x = ${fmtNum(x + b)} ${pl(-b)} = ${fmtNum(x)}`,
    ]);
  }
  const a10 = pick(rng, [2, 3, 4, 5, 6, 8, 12, 15, 25]);
  const b = celoe(rng, 9);
  const c10 = a10 * x + b * 10;
  const a = drob(bi(a10), 10n);
  const c = drob(bi(c10), 10n);
  const r = drob(bi(c10 - b * 10), 10n);
  return cel('uravnenie', `${fmtDes(a)}x ${pl(b)} = ${fmtDes(c)}`, x, 'Перенесите число вправо, потом разделите на коэффициент при x.', [
    `${fmtDes(a)}x = ${fmtDes(c)} ${pl(-b)}`,
    `${fmtDes(a)}x = ${fmtDes(r)}`,
    `x = ${fmtDes(r)} : ${fmtDes(a)} = ${fmtNum(x)}`,
  ]);
}

function genPoryadok6(rng, tr) {
  const max = po(tr, 8, 14, 20);
  const mode = ri(rng, 1, 3);
  const hint = 'Сначала скобки, умножение и деление, потом сложение и вычитание слева направо. Следите за знаками.';
  if (mode === 1) {
    const [a, b, c, d] = poka(
      () => [celoe(rng, max), -ri(rng, 2, 6), celoe(rng, 7), celoe(rng, 9)],
      ([u, v, w, z]) => u + v * w - z !== 0,
    );
    const p = b * c;
    return cel('poryadok', `${fmtNum(a)} + ${sk(b)} · ${sk(c)} − ${sk(d)}`, a + p - d, hint, [
      `1) ${sk(b)} · ${sk(c)} = ${fmtNum(p)}`,
      `2) ${fmtNum(a)} + ${sk(p)} = ${fmtNum(a + p)}`,
      `3) ${fmtNum(a + p)} − ${sk(d)} = ${fmtNum(a + p - d)}`,
    ]);
  }
  if (mode === 2) {
    const [a, b, c, d] = poka(
      () => [celoe(rng, max), celoe(rng, max), celoe(rng, 6), celoe(rng, 20)],
      ([u, v, w, z]) => u !== v && (u < 0 || v < 0 || w < 0) && (u - v) * w + z !== 0,
    );
    const s = a - b;
    return cel('poryadok', `(${fmtNum(a)} − ${sk(b)}) · ${sk(c)} + ${sk(d)}`, s * c + d, hint, [
      `1) ${fmtNum(a)} − ${sk(b)} = ${fmtNum(s)}`,
      `2) ${sk(s)} · ${sk(c)} = ${fmtNum(s * c)}`,
      `3) ${fmtNum(s * c)} + ${sk(d)} = ${fmtNum(s * c + d)}`,
    ]);
  }
  const [q, b, c, d] = poka(
    () => [celoe(rng, 9), celoe(rng, 8), celoe(rng, 7), celoe(rng, 7)],
    ([u, v, w, z]) => (v < 0 || u < 0) && u + w * z !== 0,
  );
  const a = q * b;
  return cel('poryadok', `${fmtNum(a)} : ${sk(b)} + ${sk(c)} · ${sk(d)}`, q + c * d, hint, [
    `1) ${fmtNum(a)} : ${sk(b)} = ${fmtNum(q)}`,
    `2) ${sk(c)} · ${sk(d)} = ${fmtNum(c * d)}`,
    `3) ${fmtNum(q)} + ${sk(c * d)} = ${fmtNum(q + c * d)}`,
  ]);
}

function genModul6(rng, tr) {
  const max = po(tr, 12, 22, 35);
  const [a, b] = poka(() => [-ri(rng, 2, max), celoe(rng, max)], ([x, y]) => Math.abs(x) !== Math.abs(y));
  const op = pick(rng, ['+', '−']);
  const ans = op === '+' ? Math.abs(a) + Math.abs(b) : Math.abs(a) - Math.abs(b);
  return cel('modul', `|${fmtNum(a)}| ${op} |${fmtNum(b)}|`, ans, 'Сначала найдите модуль каждого числа (он не бывает отрицательным), затем выполните действие.', [
    `|${fmtNum(a)}| = ${Math.abs(a)}, |${fmtNum(b)}| = ${Math.abs(b)}`,
    `${Math.abs(a)} ${op} ${Math.abs(b)} = ${fmtNum(ans)}`,
  ]);
}

function genSravnenie6(rng, tr) {
  const pairs = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8], [7, 8]];
  const op = rng() < 0.5 ? '+' : '−';
  const [[n, d], dec] = poka(
    () => [pick(rng, pairs), ri(rng, 3, tr === 'trudnee' ? 49 : 29)],
    ([[u, v], k]) => k % 10 !== 0 && u * 10 !== k * v,
  );
  const q1 = drob(bi(n), bi(d));
  const q2 = drob(bi(dec), 10n);
  const ans = op === '+' ? plus(q1, q2) : minus(q1, q2);
  return makeItem({
    vid: 'drob',
    preferDes: true,
    text: `${n}/${d} ${op} ${fmtDes(q2)}`,
    answer: ans,
    hint: 'Переведите обыкновенную дробь в десятичную, потом посчитайте.',
    steps: [`${n}/${d} = ${fmtDes(q1)}`, `${fmtDes(q1)} ${op} ${fmtDes(q2)} = ${fmtDes(ans)}`],
  });
}

const GEN_MAP = {
  'nat-deystviya': genNat5,
  'poryadok-5': genPoryadok5,
  'uravneniya-5': genUravnenie5,
  'stepen-5': genStepen5,
  'drobi-sokr': genDrobiSokr5,
  'perevod-5': genPerevod5,
  'drobi-slozh': genDrobiSlozh5,
  'smesh-5': genSmesh5,
  'des-plus': genDesPlus5,
  'des-umn': genDesUmn5,
  'des-del': genDesDel5,
  'des-okrugl': genDesOkrugl5,
  'nod-nok': genNodNok6,
  'drobi-all-6': genDrobiAll6,
  'drobi-smesh-6': genDrobiSmesh6,
  'proporcii-6': genProporcii6,
  'procenty-6': genProc6,
  'otr-plus': genOtrPlus6,
  'otr-umn': genOtrUmn6,
  'raskrytie-6': genRaskrytie6,
  'uravneniya-6': genUravnenie6,
  'poryadok-6': genPoryadok6,
  'modul-6': genModul6,
  'sravnenie-6': genSravnenie6,
};

/** Генерирует лист примеров для 5 или 6 класса. */
export function sgenerirovat({ klass = 5, tema = '', trudnost = 'klass', skolko = 12, seed = 101 } = {}) {
  const k = Number(klass) === 6 ? 6 : 5;
  const tObj = temaPoId(k, tema);
  const fn = GEN_MAP[tObj.id] || GEN_MAP[TEMY[k][0].id];
  const n = Math.max(1, Math.min(40, Number(skolko) || 12));
  const tr = trudnost === 'proshche' || trudnost === 'trudnee' ? trudnost : 'klass';
  const rng = makeRng(seed);
  const seen = new Set();
  const items = [];
  let tries = 0;

  while (items.length < n && tries < n * 40) {
    tries++;
    const it = fn(rng, tr);
    if (seen.has(it.text) && tries < n * 30) continue;
    seen.add(it.text);
    items.push({ ...it, id: items.length + 1, tema: tObj.id, temaNazv: tObj.nazv });
  }

  return {
    klass: k,
    tema: tObj.id,
    temaNazv: tObj.nazv,
    podsk: tObj.podsk,
    opis: tObj.opis,
    trudnost: tr,
    seed: Number(seed) || 1,
    items,
  };
}

/** 10 примеров из разных тем класса для режима «Решать на экране». */
export function trenazher10(klass = 5, seed = 500) {
  const k = Number(klass) === 6 ? 6 : 5;
  const rng = makeRng(seed);
  const temy = [...TEMY[k]];
  for (let i = temy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [temy[i], temy[j]] = [temy[j], temy[i]];
  }
  return temy.slice(0, 10).map((t, idx) => {
    const sheet = sgenerirovat({ klass: k, tema: t.id, trudnost: 'klass', skolko: 1, seed: seed * 31 + idx * 17 + 7 });
    return { ...sheet.items[0], id: idx + 1 };
  });
}

/** Проверка ответа ученика: принимает 3/4, 0,75, 0.75, 1 1/2, −5, -5, x = 5, 25%. */
export function proveritOtvet(item, rawInput) {
  let s = String(rawInput ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u2212\u2012\u2013\u2014\u2010\u2011]/g, '-')
    .trim()
    .replace(/^[xх]\s*=\s*/i, '')
    .replace(/^=\s*/, '')
    .replace(/\s*%$/, '')
    .replace(/\s+/g, ' ');
  // «31 200» – пробел между разрядами; в смешанном числе пробел остаётся.
  if (!s.includes('/')) s = s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/^- /, '-');
  if (!s) {
    return { pusto: true, verno: false, msg: 'Сначала впишите ответ.', explain: '' };
  }
  const q = chislo(s);
  if (!q) {
    return {
      pusto: true,
      verno: false,
      msg: 'Не удалось разобрать число. Введите целое, десятичную дробь (0,75), обыкновенную (3/4) или смешанное число (1 1/2).',
      explain: '',
    };
  }
  const eq = sravnit(q, item.answer) === 0;
  const explain = `Верный ответ: ${item.approx ? '≈ ' : ''}${item.otvetStr}.`;
  const ne = (msg) => ({ pusto: false, verno: false, msg, explain });
  const drobnoe = /^[+-]?\s*(?:(\d+) )?(\d+)\s*\/\s*(\d+)$/.exec(s);
  const sokratima = drobnoe && bigNod(bi(drobnoe[2]), bi(drobnoe[3])) > 1n;

  if (eq && item.temaKind === 'sokr') {
    if (!drobnoe) return ne('Запишите ответ обыкновенной дробью.');
    if (sokratima) return ne('Дробь равна верному ответу, но её ещё можно сократить.');
  }
  if (eq && item.temaKind === 'nepr' && (!drobnoe || drobnoe[1])) return ne('Нужна неправильная дробь: только числитель и знаменатель.');
  if (eq && item.temaKind === 'vydeli' && (!drobnoe || !drobnoe[1] || BigInt(drobnoe[2]) >= BigInt(drobnoe[3]))) return ne('Нужно смешанное число: целая часть, пробел и дробь.');

  if (eq) {
    const podskazka = sokratima && item.temaKind !== 'sokr' ? ' Только дробь ещё можно сократить.' : '';
    return { pusto: false, verno: true, msg: `Верно!${podskazka}`, explain };
  }
  return ne('Пока неверно. Посмотрите подсказку или ход решения.');
}

/* ==================== Вёрстка листов А4 (PDF на странице и готовые листы) ==================== */

/** Кегль заданий: цифры в дроби имеют высоту 0,86 от него, то есть не меньше 4,6. */
const KEGL = 5.4;
const MELKIY = 4.6;

const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const liniya = (x1, y1, x2, y2, lw = 0.25, c = '#888888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });

/** Рисует строку с настоящими дробями и возвращает { list, w }. */
export function risovatStrokuDrob(text, x, y, size, o = {}) {
  const res = drobChasti(kusochki(text), x, y, size, o);
  return { list: res.list, w: res.w, vysoko: res.vysoko };
}

const estDrob = (t) => kusochki(t).some((q) => typeof q !== 'string');

/** Переносит строку по словам, не разрывая дроби, смешанные числа и скобки. */
export function razbitDrobi(text, width, size, zhirno = false) {
  const glue = (s) => s.replace(/ /g, '\u0001');
  const skleeno = String(text)
    .replace(/\([^()]*\)(\/(\([^()]*\)|\d+))?/g, (m) => (m.length < 24 ? glue(m) : m))
    .replace(/\d+ \d+\/\d+/g, glue)
    .replace(/ ([=+−·:≥<]) (?=\S)/g, ' $1\u0001');
  const out = [];
  let cur = '';
  for (const slovo of skleeno.split(' ').map((s) => s.replace(/\u0001/g, ' '))) {
    const proba = cur ? `${cur} ${slovo}` : slovo;
    if (cur && shirinaRyada(kusochki(proba), size, zhirno) > width) {
      out.push(cur);
      cur = slovo;
    } else cur = proba;
  }
  if (cur) out.push(cur);
  return out;
}

/** Заголовок, подзаголовок и (на листе заданий) поля «Имя» и «Дата». */
function shapka(nazv, pod, { polya, imya = '', dataStr = '' }) {
  let s = 7;
  while (s > 4.8 && shirina(nazv, s, true) > 186) s -= 0.2;
  const out = [T(nazv, 105, 17, Number(s.toFixed(1)))];
  const stroki = razbitDrobi(pod, 176, MELKIY, true);
  stroki.forEach((t, i) => out.push(T(t, 105, 25 + i * 6, MELKIY, { c: MUTED })));
  let niz = 25 + (stroki.length - 1) * 6;
  if (polya) {
    const y = niz + 11;
    out.push(levo('Имя', 14, y, 4.8), liniya(25, y + 1, 118, y + 1), levo('Дата', 126, y, 4.8), liniya(138, y + 1, 196, y + 1));
    if (imya) out.push(levo(imya, 27, y - 0.3, 4.8, { zhirno: true, c: INK }));
    if (dataStr) out.push(levo(dataStr, 140, y - 0.3, 4.8, { zhirno: true, c: INK }));
    niz = y;
  }
  return { out, niz };
}

const podval = (t) => levo(t, 14, 281, MELKIY, { c: MUTED });
const PODVAL_ZAD = 'Решай аккуратно и проверяй ответы.';
const PODVAL_OTV = 'Если есть ошибки, реши эти примеры ещё раз.';

/** Листы заданий: массив страниц (каждая – список частей). */
export function listyZadaniy(items, { nazv, pod, kol = 2, imya = '', dataStr = '' }) {
  const gapX = 8;
  const colW = (182 - (kol - 1) * gapX) / kol;
  const blok = (p) => {
    const stroki = razbitDrobi(`${p.id}) ${p.text}${znakPosle(p)}`, colW, KEGL);
    return { stroki, h: (stroki.length - 1) * 11 + 10 };
  };
  const bloki = items.map(blok);
  const probnaya = shapka(nazv, `Лист 9 из 9. ${pod}`, { polya: true });
  const verh = probnaya.niz + 14;
  const niz = 273;
  const vysota = niz - verh + 6.5;
  const ryady = (kusok) => {
    const n = Math.ceil(kusok.length / kol);
    const hs = Array.from({ length: n }, (_, r) => Math.max(...Array.from({ length: kol }, (__, c) => kusok[c * n + r]?.h ?? 0)));
    return { n, hs, summa: hs.reduce((a, b) => a + b, 0) };
  };
  let stranic = Math.max(1, Math.ceil(items.length / (kol * 10)));
  let kuski;
  for (;;) {
    const po1 = Math.ceil(items.length / stranic);
    kuski = [];
    for (let i = 0; i < items.length; i += po1) kuski.push([i, Math.min(items.length, i + po1)]);
    const lezet = kuski.every(([a, b]) => {
      const r = ryady(bloki.slice(a, b));
      return r.summa + r.n * 8 <= vysota;
    });
    if (lezet || stranic >= items.length) break;
    stranic += 1;
  }
  return kuski.map(([a, b], nomer) => {
    const podl = kuski.length > 1 ? `Лист ${nomer + 1} из ${kuski.length}. ${pod}` : pod;
    const { out } = shapka(nazv, podl, { polya: true, imya, dataStr });
    const kusok = bloki.slice(a, b);
    const r = ryady(kusok);
    const zazor = Math.min(30, (vysota - r.summa) / r.n);
    kusok.forEach((bl, i) => {
      const c = Math.floor(i / r.n);
      const row = i % r.n;
      const x = 14 + c * (colW + gapX);
      const y = verh + r.hs.slice(0, row).reduce((s, h) => s + h + zazor, 0);
      bl.stroki.forEach((t, j) => out.push(...risovatStrokuDrob(t, x, y + j * 11, KEGL, { c: INK }).list));
      const yl = y + (bl.stroki.length - 1) * 11 + 10;
      out.push(liniya(x + 4, yl, x + colW - 2, yl, 0.22));
    });
    out.push(podval(PODVAL_ZAD));
    return out;
  });
}

/** Строки одного блока листа ответов: задание, ответ и ход решения. */
function blokOtveta(p, colW) {
  const stroki = [];
  const add = (text, size, o = {}, otstup = 0) => {
    for (const t of razbitDrobi(text, colW - otstup, size, o.zhirno)) stroki.push({ t, size, o, otstup, drob: estDrob(t) });
  };
  add(`${p.id}) ${p.text}`, KEGL, { c: INK });
  add(`${otvetPrefiks(p)}${p.otvetStr}`, KEGL, { c: OTV, zhirno: true }, 4);
  for (const s of p.steps ?? []) {
    const hod = s.replace(/^\d\) /, '');
    add(hod, estDrob(hod) ? KEGL : MELKIY, { c: MUTED }, 4);
  }
  let y = 0;
  for (const s of stroki) {
    y += s.drob ? 6.4 : s.size * 0.8;
    s.y = y;
    y += s.drob ? 3.6 : s.size * 0.35;
  }
  return { stroki, h: y };
}

/** Листы ответов: два столбика, блоки распределяются по столбикам поровну. */
export function listyOtvetov(items, { nazv, pod = 'Сверь свои ответы и ход решения' }) {
  const colW = 87;
  const gapX = 8;
  const verh = 32;
  const vysota = 274 - verh;
  const bloki = items.map((p) => blokOtveta(p, colW));
  const razlozhitPo = (limit) => {
    const cols = [[]];
    let h = 0;
    for (const b of bloki) {
      if (h && h + 3 + b.h > limit) {
        cols.push([]);
        h = 0;
      }
      h += (h ? 3 : 0) + b.h;
      cols[cols.length - 1].push(b);
    }
    return cols;
  };
  const stranic = Math.ceil(razlozhitPo(vysota).length / 2);
  let limit = Math.max(...bloki.map((b) => b.h));
  while (limit < vysota && razlozhitPo(limit).length > stranic * 2) limit += 1;
  const cols = razlozhitPo(Math.min(limit, vysota));
  const pages = [];
  for (let i = 0; i < cols.length; i += 2) {
    const nomer = i / 2 + 1;
    const { out } = shapka(`${nazv}: ответы`, stranic > 1 ? `Лист ${nomer} из ${stranic}. ${pod}` : pod, { polya: false });
    cols.slice(i, i + 2).forEach((col, c) => {
      const x = 14 + c * (colW + gapX);
      const summa = col.reduce((s, b) => s + b.h, 0);
      const zazor = col.length > 1 ? Math.min(24, (vysota - summa) / (col.length - 1)) : 0;
      let y = verh;
      for (const b of col) {
        for (const s of b.stroki) out.push(...risovatStrokuDrob(s.t, x + s.otstup, y + s.y, s.size, s.o).list);
        y += b.h + zazor;
      }
    });
    out.push(podval(PODVAL_OTV));
    pages.push(out);
  }
  return pages;
}

/** Собирает страницы А4 для list-pdf.js. */
export function prim56ListyPdf(data, { imya = '', dataStr = '', stolbikov = 2, otvety = false } = {}) {
  const nazv = `${data.klass} класс · ${data.temaNazv}`;
  return otvety
    ? listyOtvetov(data.items, { nazv })
    : listyZadaniy(data.items, { nazv, pod: data.podsk, kol: stolbikov === 3 ? 3 : 2, imya, dataStr });
}

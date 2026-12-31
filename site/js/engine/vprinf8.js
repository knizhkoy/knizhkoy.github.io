// Движок ВПР по информатике 8 класс (2027 год): проверка ответов, оценка, сборка вариантов,
// таблица истинности по шагам, перевод чисел 2–16 и SVG-рисунки к заданиям.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './vprinf8-dannye.js';

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const sklonenie = (n, one, two, five) => {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
};

export const ballySlovo = (n) => `${n} ${sklonenie(n, 'балл', 'балла', 'баллов')}`;

export const ocenkaPoBallam = (n, scale = META.scale) => {
  const x = Number(n);
  if (!Number.isInteger(x) || x < 0 || x > scale[3]) throw new Error('Некорректное число баллов');
  return 2 + scale.findIndex((limit) => x <= limit);
};

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/,/g, '.')
  .replace(/[.!]+$/, '')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true };
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  const verno = u === want;
  return { verno, bally: verno ? task.points : 0, pusto: false };
}

// Итоговый балл по варианту: для задания 12 засчитывается максимум из 12.1 и 12.2
export function itogVariantBally(tasks, scores) {
  let sum = 0;
  let b12_1 = 0;
  let b12_2 = 0;
  tasks.forEach((t, i) => {
    const sc = Number(scores[i]) || 0;
    if (t.type === '12.1') b12_1 = Math.max(b12_1, sc);
    else if (t.type === '12.2') b12_2 = Math.max(b12_2, sc);
    else sum += sc;
  });
  return sum + Math.max(b12_1, b12_2);
}

export const summaBallov = (list) => {
  let sum = 0;
  let b12_1 = 0;
  let b12_2 = 0;
  for (const t of list) {
    if (!t) continue;
    if (t.type === '12.1') b12_1 = Math.max(b12_1, t.points);
    else if (t.type === '12.2') b12_2 = Math.max(b12_2, t.points);
    else sum += t.points;
  }
  return sum + Math.max(b12_1, b12_2);
};

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === type);

export function gotovyyVariant(idx) {
  const i = Math.max(0, Math.min(VARIANTS.length - 1, Number(idx) || 0));
  return VARIANTS[i].map((id) => BY_ID.get(id)).filter(Boolean);
}

function lcg(seed) {
  let s = (Number(seed) >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function sobratVariant(seed) {
  const rnd = seed === undefined ? Math.random : lcg(seed);
  return TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    const pick = Math.floor(rnd() * pool.length);
    return pool[pick];
  });
}

// ---------- SVG-рисунки для Черепахи (чёрно-белые, подходят для печати) ----------
export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  if (task.svgType === 'turtle') {
    const n = Number(task.data.sides) || 4;
    const W = 200;
    const H = 130;
    const cx = 100;
    const cy = 66;
    const r = 56;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (n % 2 ? 0 : Math.PI / n) + (2 * Math.PI * i) / n;
      pts.push(`${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`);
    }
    return `<svg class="vprnf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Правильный ${n}-угольник">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
      <polygon points="${pts.join(' ')}" fill="#fff3c9" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`;
  }
  return '';
}

// ---------- Помощник 4: Таблица истинности по шагам ----------
export function tablicaIstinnosti(exprRaw) {
  const s = String(exprRaw ?? '').trim();
  if (!s) return { error: 'Введите логическое выражение, например: (A И B) ИЛИ НЕ C' };

  // Токенизация (без lookbehind для старых браузеров Safari 15)
  const norm = s
    .replace(/ё/gi, 'е')
    .replace(/¬/g, ' НЕ ')
    .replace(/!/g, ' НЕ ')
    .replace(/∧|&&|&/g, ' И ')
    .replace(/∨|\|\||\|/g, ' ИЛИ ')
    .replace(/\(/g, ' ( ')
    .replace(/\)/g, ' ) ')
    .replace(/\s+/g, ' ')
    .trim();

  const rawTokens = norm.split(' ').filter(Boolean);
  const tokens = [];
  const varSet = new Set();

  for (const tok of rawTokens) {
    const up = tok.toUpperCase();
    if (up === 'НЕ' || up === 'NOT') tokens.push({ t: 'NOT', v: 'НЕ' });
    else if (up === 'И' || up === 'AND') tokens.push({ t: 'AND', v: 'И' });
    else if (up === 'ИЛИ' || up === 'OR') tokens.push({ t: 'OR', v: 'ИЛИ' });
    else if (up === '(') tokens.push({ t: 'LP', v: '(' });
    else if (up === ')') tokens.push({ t: 'RP', v: ')' });
    else if (/^[A-Z]$/.test(up)) {
      tokens.push({ t: 'VAR', v: up });
      varSet.add(up);
    } else if (up === '0' || up === '1') {
      tokens.push({ t: 'CONST', v: up });
    } else {
      return { error: `Непонятный знак «${tok}». Используйте латинские буквы A, B, C, операции И, ИЛИ, НЕ и скобки.` };
    }
  }

  const vars = [...varSet].sort();
  if (vars.length === 0) return { error: 'Добавьте хотя бы одну переменную (например, A или B).' };
  if (vars.length > 4) return { error: 'Поддерживается не более 4 переменных (иначе таблица слишком большая).' };

  // Рекурсивный спуск для построения AST и списка промежуточных подвыражений
  let pos = 0;
  const subExprs = [];
  const subMap = new Map();

  function addSub(label, fn) {
    if (!subMap.has(label)) {
      subMap.set(label, fn);
      subExprs.push({ label, fn });
    }
    return { label, fn };
  }

  function parseOr() {
    let left = parseAnd();
    while (pos < tokens.length && tokens[pos].t === 'OR') {
      pos += 1;
      const right = parseAnd();
      const l = left;
      const r = right;
      const label = `${l.label} ИЛИ ${r.label}`;
      left = addSub(label, (env) => (l.fn(env) || r.fn(env)));
    }
    return left;
  }

  function parseAnd() {
    let left = parseNot();
    while (pos < tokens.length && tokens[pos].t === 'AND') {
      pos += 1;
      const right = parseNot();
      const l = left;
      const r = right;
      const label = `${l.label} И ${r.label}`;
      left = addSub(label, (env) => (l.fn(env) && r.fn(env)));
    }
    return left;
  }

  function parseNot() {
    if (pos < tokens.length && tokens[pos].t === 'NOT') {
      pos += 1;
      const inner = parseNot();
      const needParens = /\s/.test(inner.label) && !inner.label.startsWith('(');
      const label = needParens ? `НЕ (${inner.label})` : `НЕ ${inner.label}`;
      return addSub(label, (env) => !inner.fn(env));
    }
    return parseAtom();
  }

  function parseAtom() {
    if (pos >= tokens.length) throw new Error('Неожиданный конец выражения.');
    const tok = tokens[pos];
    if (tok.t === 'VAR') {
      pos += 1;
      return { label: tok.v, fn: (env) => env[tok.v] };
    }
    if (tok.t === 'CONST') {
      pos += 1;
      const val = tok.v === '1';
      return { label: tok.v, fn: () => val };
    }
    if (tok.t === 'LP') {
      pos += 1;
      const inner = parseOr();
      if (pos >= tokens.length || tokens[pos].t !== 'RP') {
        throw new Error('Не хватает закрывающей скобки «)».');
      }
      pos += 1;
      return { label: `(${inner.label})`, fn: inner.fn };
    }
    throw new Error(`Лишний или неверный знак «${tok.v}».`);
  }

  let root;
  try {
    root = parseOr();
    if (pos !== tokens.length) throw new Error(`Лишняя часть выражения начиная с «${tokens[pos].v}».`);
  } catch (err) {
    return { error: err.message };
  }

  const finalLabel = root.label;
  if (!subMap.has(finalLabel)) subExprs.push({ label: finalLabel, fn: root.fn });

  const total = 1 << vars.length;
  const rows = [];
  for (let mask = 0; mask < total; mask++) {
    const env = {};
    const varVals = vars.map((v, i) => {
      const bit = (mask >> (vars.length - 1 - i)) & 1;
      env[v] = Boolean(bit);
      return bit;
    });
    const stepVals = subExprs.map((se) => (se.fn(env) ? 1 : 0));
    rows.push([...varVals, ...stepVals]);
  }

  return {
    vars,
    headers: [...vars, ...subExprs.map((se) => se.label)],
    rows,
    trueCount: rows.filter((r) => r[r.length - 1] === 1).length,
    falseCount: rows.filter((r) => r[r.length - 1] === 0).length,
  };
}

// ---------- Помощник 5: Перевод чисел из любой системы 2–16 в любую ----------
const DIGITS = '0123456789ABCDEF';

export function perevodChisla(rawStr, fromBase, toBase) {
  const fB = Number(fromBase);
  const tB = Number(toBase);
  if (!Number.isInteger(fB) || fB < 2 || fB > 16 || !Number.isInteger(tB) || tB < 2 || tB > 16) {
    return { error: 'Основание системы счисления должно быть целым числом от 2 до 16.' };
  }
  const clean = String(rawStr ?? '').trim().toUpperCase().replace(/\s+/g, '');
  if (!clean) return { error: 'Введите целое неотрицательное число для перевода.' };

  const allowed = DIGITS.slice(0, fB);
  for (const ch of clean) {
    if (!allowed.includes(ch)) {
      return { error: `Цифра «${ch}» недопустима в системе счисления с основанием ${fB}.` };
    }
  }

  // Перевод в десятичную на BigInt для точности
  let dec = 0n;
  const bFrom = BigInt(fB);
  const expanded = [];
  for (let i = 0; i < clean.length; i++) {
    const dv = BigInt(DIGITS.indexOf(clean[i]));
    const pow = clean.length - 1 - i;
    const term = dv * (bFrom ** BigInt(pow));
    dec += term;
    expanded.push(`${dv} · ${fB}^${pow} = ${term}`);
  }

  // Перевод из десятичной в целевую
  const bTo = BigInt(tB);
  const divSteps = [];
  let res = '';
  if (dec === 0n) {
    res = '0';
    divSteps.push(`0 : ${tB} = 0, остаток 0.`);
  } else {
    let cur = dec;
    while (cur > 0n) {
      const q = cur / bTo;
      const r = Number(cur % bTo);
      const rSym = DIGITS[r];
      divSteps.push(`${cur} : ${tB} = ${q}, остаток ${r}${r >= 10 ? ` (${rSym})` : ''}.`);
      res = rSym + res;
      cur = q;
    }
  }

  return {
    input: clean,
    fromBase: fB,
    toBase: tB,
    decimal: dec.toString(),
    result: res,
    expanded,
    divSteps,
  };
}

// ---------- План подготовки по слабым темам ----------
export function podgotovkaPoTemam(weakTypes, targetDateStr, todayDate = new Date()) {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const items = unique.length ? unique : ['1', '3', '5', '6', '9', '10'];
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  let daysLeft = 14;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const plan = [];
  const totalDays = Math.min(daysLeft, Math.max(items.length, Math.min(21, daysLeft)));
  for (let i = 0; i < totalDays; i++) {
    const tp = items[i % items.length];
    plan.push({
      day: i + 1,
      type: tp,
      title: nameOf(tp),
      note: i < items.length ? 'Разбор правила и 3–4 задачи этого типа.' : 'Повторение и решение без подсказок.',
    });
  }
  return { daysLeft, topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })), plan };
}

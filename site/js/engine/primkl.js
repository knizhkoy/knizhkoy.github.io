// Движок генератора примеров для 2, 3 и 4 классов (без DOM).
import { stolbik } from './stolbik.js';
import { shirina } from './shirina.js';
import { TEMY, temaPoId, temaNazv } from './primkl-temy.js';

export { TEMY, temaPoId, temaNazv };

const INK = '#222222';
const MUTED = '#555555';
const GRID = '#c7d8e7';
const OTV = '#b30062';

export function skl(n, a, b, c) {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m > 10 && m < 20) return c;
  if (k === 1) return a;
  if (k >= 2 && k <= 4) return b;
  return c;
}

export const fmtNum = (n) => {
  const s = String(n);
  if (s.length <= 4) return s;
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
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

function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Безопасный вычислитель выражений с проверкой промежуточных шагов (без eval). */
export function vychislitVyrazhenie(expr) {
  const src = String(expr)
    .replace(/−/g, '-')
    .replace(/[·×]/g, '*')
    .replace(/[:÷]/g, '/')
    .replace(/\u00a0/g, '')
    .replace(/\s+/g, '');
  if (!/^[0-9+\-*/()]+$/.test(src)) return null;
  let i = 0;
  const steps = [];
  let minVal = Infinity;
  let maxVal = -Infinity;

  const track = (v) => {
    if (!Number.isFinite(v) || !Number.isInteger(v)) return false;
    if (v < 0) return false;
    if (v < minVal) minVal = v;
    if (v > maxVal) maxVal = v;
    return true;
  };

  function parsePrimary() {
    if (src[i] === '(') {
      i++;
      const v = parseAddSub();
      if (v === null || src[i] !== ')') return null;
      i++;
      return v;
    }
    const start = i;
    while (i < src.length && src[i] >= '0' && src[i] <= '9') i++;
    if (i === start) return null;
    const n = Number(src.slice(start, i));
    if (!track(n)) return null;
    return n;
  }

  function parseMulDiv() {
    let left = parsePrimary();
    if (left === null) return null;
    while (i < src.length && (src[i] === '*' || src[i] === '/')) {
      const op = src[i++];
      const right = parsePrimary();
      if (right === null) return null;
      let res;
      if (op === '*') {
        res = left * right;
      } else {
        if (right === 0 || left % right !== 0) return null;
        res = left / right;
      }
      if (!track(res)) return null;
      steps.push(`${left} ${op === '*' ? '·' : ':'} ${right} = ${res}`);
      left = res;
    }
    return left;
  }

  function parseAddSub() {
    let left = parseMulDiv();
    if (left === null) return null;
    while (i < src.length && (src[i] === '+' || src[i] === '-')) {
      const op = src[i++];
      const right = parseMulDiv();
      if (right === null) return null;
      const res = op === '+' ? left + right : left - right;
      if (!track(res)) return null;
      steps.push(`${left} ${op === '+' ? '+' : '−'} ${right} = ${res}`);
      left = res;
    }
    return left;
  }

  const val = parseAddSub();
  if (val === null || i !== src.length) return null;
  return { value: val, steps, minVal, maxVal };
}

function hasCarryAdd(a, b) {
  let c = 0;
  let x = a;
  let y = b;
  while (x > 0 || y > 0) {
    const s = (x % 10) + (y % 10) + c;
    if (s >= 10) return true;
    c = Math.floor(s / 10);
    x = Math.floor(x / 10);
    y = Math.floor(y / 10);
  }
  return false;
}

function hasBorrowSub(a, b) {
  let br = 0;
  let x = a;
  let y = b;
  while (x > 0 || y > 0) {
    const d = (x % 10) - (y % 10) - br;
    if (d < 0) return true;
    br = d < 0 ? 1 : 0;
    x = Math.floor(x / 10);
    y = Math.floor(y / 10);
  }
  return false;
}

function makeSimple(a, znak, b, tema, extra = {}) {
  let answer;
  let ostatok = null;
  let explain = '';
  let otvetStr = '';
  if (znak === '+') {
    answer = a + b;
    otvetStr = fmtNum(answer);
    explain = `${fmtNum(a)} + ${fmtNum(b)} = ${otvetStr}`;
  } else if (znak === '−') {
    if (a < b) return null;
    answer = a - b;
    otvetStr = fmtNum(answer);
    explain = `${fmtNum(a)} − ${fmtNum(b)} = ${otvetStr}`;
  } else if (znak === '·') {
    answer = a * b;
    otvetStr = fmtNum(answer);
    explain = `${fmtNum(a)} · ${fmtNum(b)} = ${otvetStr}`;
  } else if (znak === ':') {
    if (b === 0) return null;
    answer = Math.floor(a / b);
    const rem = a % b;
    if (extra.ostatok) {
      ostatok = rem;
      if (rem === 0) return null;
      otvetStr = `${fmtNum(answer)} (ост. ${rem})`;
      explain = `${fmtNum(answer)} · ${b} + ${rem} = ${fmtNum(a)}. Остаток ${rem} меньше делителя ${b}.`;
    } else {
      if (rem !== 0) return null;
      otvetStr = fmtNum(answer);
      explain = `${fmtNum(a)} : ${fmtNum(b)} = ${otvetStr}. Проверка: ${otvetStr} · ${fmtNum(b)} = ${fmtNum(a)}.`;
    }
  } else {
    return null;
  }

  return {
    tema,
    vid: extra.vid || 'stroka',
    text: `${fmtNum(a)} ${znak} ${fmtNum(b)}`,
    key: `${a}${znak}${b}`,
    a,
    b,
    znak,
    answer,
    ostatok,
    otvetStr,
    explain,
    steps: [explain],
    isStolbik: Boolean(extra.isStolbik),
  };
}

/* ---------- Генераторы по темам 2 класса ---------- */
function gen2(tema, trud, rng) {
  const maxSum = trud === 'proshche' ? 60 : trud === 'trudnee' ? 100 : 95;
  switch (tema) {
    case 'slozh-bez': {
      for (let t = 0; t < 50; t++) {
        const a = ri(rng, 11, maxSum - 12);
        const b = ri(rng, 2, Math.min(maxSum - a, trud === 'proshche' ? 35 : 68));
        if (!hasCarryAdd(a, b) && b % 10 !== 0) return makeSimple(a, '+', b, tema);
      }
      return makeSimple(23, '+', 14, tema);
    }
    case 'vych-bez': {
      for (let t = 0; t < 50; t++) {
        const a = ri(rng, 23, maxSum);
        const b = ri(rng, 2, Math.min(a - 1, trud === 'proshche' ? 35 : 68));
        if (!hasBorrowSub(a, b) && b % 10 !== 0 && a !== b) return makeSimple(a, '−', b, tema);
      }
      return makeSimple(48, '−', 15, tema);
    }
    case 'slozh-per': {
      for (let t = 0; t < 80; t++) {
        const a = ri(rng, 14, maxSum - 8);
        const b = trud === 'proshche' ? ri(rng, 5, 9) : ri(rng, 7, Math.min(maxSum - a, 58));
        if (a + b <= 100 && hasCarryAdd(a, b)) return makeSimple(a, '+', b, tema);
      }
      return makeSimple(38, '+', 7, tema);
    }
    case 'vych-per': {
      for (let t = 0; t < 80; t++) {
        const a = ri(rng, 21, maxSum);
        const b = trud === 'proshche' ? ri(rng, 4, 9) : ri(rng, 7, Math.min(a - 1, 58));
        if (hasBorrowSub(a, b) && a - b >= 1) return makeSimple(a, '−', b, tema);
      }
      return makeSimple(52, '−', 8, tema);
    }
    case 'stolbik-plus': {
      for (let t = 0; t < 80; t++) {
        const a = ri(rng, 15, trud === 'proshche' ? 54 : 78);
        const b = ri(rng, 12, Math.min(100 - a, trud === 'trudnee' ? 75 : 59));
        if (a % 10 !== 0 && b % 10 !== 0 && (trud !== 'trudnee' || hasCarryAdd(a, b))) {
          return makeSimple(a, '+', b, tema, { vid: 'stolbik', isStolbik: true });
        }
      }
      return makeSimple(47, '+', 36, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'stolbik-minus': {
      for (let t = 0; t < 80; t++) {
        const a = ri(rng, 32, trud === 'proshche' ? 79 : 99);
        const b = ri(rng, 12, a - 11);
        if (a % 10 !== 0 && b % 10 !== 0 && (trud !== 'trudnee' || hasBorrowSub(a, b))) {
          return makeSimple(a, '−', b, tema, { vid: 'stolbik', isStolbik: true });
        }
      }
      return makeSimple(72, '−', 28, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'skobki-2': {
      for (let t = 0; t < 80; t++) {
        const type = ri(rng, 0, 3);
        let expr;
        if (type === 0) expr = `${ri(rng, 30, 90)} − (${ri(rng, 8, 25)} + ${ri(rng, 5, 25)})`;
        else if (type === 1) expr = `${ri(rng, 20, 70)} + (${ri(rng, 15, 35)} − ${ri(rng, 4, 14)})`;
        else if (type === 2) expr = `(${ri(rng, 15, 45)} + ${ri(rng, 10, 35)}) − ${ri(rng, 5, 25)}`;
        else expr = `${ri(rng, 35, 85)} − (${ri(rng, 20, 45)} − ${ri(rng, 5, 18)})`;
        const ev = vychislitVyrazhenie(expr);
        if (ev && ev.maxVal <= 100 && ev.value >= 1 && ev.value <= 99) {
          return {
            tema,
            vid: 'poryadok',
            text: expr,
            key: expr,
            answer: ev.value,
            ostatok: null,
            otvetStr: String(ev.value),
            steps: ev.steps,
            explain: `По шагам: ${ev.steps.join('; ')}. Ответ: ${ev.value}.`,
            isStolbik: false,
          };
        }
      }
      return gen2('slozh-per', trud, rng);
    }
    case 'umn-2': {
      const k = ri(rng, 1, trud === 'proshche' ? 6 : 10);
      return rng() < 0.5 ? makeSimple(2, '·', k, tema) : makeSimple(k, '·', 2, tema);
    }
    case 'del-2': {
      const k = ri(rng, 1, trud === 'proshche' ? 6 : 10);
      return makeSimple(2 * k, ':', 2, tema);
    }
    case 'umn-3': {
      const k = ri(rng, 1, trud === 'proshche' ? 6 : 10);
      return rng() < 0.5 ? makeSimple(3, '·', k, tema) : makeSimple(k, '·', 3, tema);
    }
    case 'del-3': {
      const k = ri(rng, 1, trud === 'proshche' ? 6 : 10);
      return makeSimple(3 * k, ':', 3, tema);
    }
    default: {
      const pool = ['slozh-bez', 'vych-bez', 'slozh-per', 'vych-per', 'skobki-2', 'umn-2', 'del-2', 'umn-3', 'del-3'];
      return gen2(pick(rng, pool), trud, rng);
    }
  }
}

/* ---------- Генераторы по темам 3 класса ---------- */
function gen3(tema, trud, rng) {
  switch (tema) {
    case 'tab-umn': {
      const lo = trud === 'proshche' ? 2 : trud === 'trudnee' ? 4 : 2;
      const hi = trud === 'proshche' ? 6 : 9;
      return makeSimple(ri(rng, lo, hi), '·', ri(rng, 2, 9), tema);
    }
    case 'tab-del': {
      const lo = trud === 'proshche' ? 2 : trud === 'trudnee' ? 4 : 2;
      const hi = trud === 'proshche' ? 6 : 9;
      const b = ri(rng, lo, hi);
      const q = ri(rng, 2, 9);
      return makeSimple(b * q, ':', b, tema);
    }
    case 'tab-mix': {
      return gen3(rng() < 0.5 ? 'tab-umn' : 'tab-del', trud, rng);
    }
    case 'vnetab-umn': {
      for (let t = 0; t < 60; t++) {
        const a = ri(rng, 12, trud === 'proshche' ? 29 : 49);
        const b = ri(rng, 2, trud === 'proshche' ? 4 : 7);
        if (a % 10 !== 0 && a * b <= 300) {
          return rng() < 0.8 ? makeSimple(a, '·', b, tema) : makeSimple(b, '·', a, tema);
        }
      }
      return makeSimple(24, '·', 3, tema);
    }
    case 'vnetab-del': {
      for (let t = 0; t < 80; t++) {
        if (trud === 'trudnee' && rng() < 0.35) {
          const b = ri(rng, 12, 29);
          const q = ri(rng, 2, 6);
          if (b * q <= 99) return makeSimple(b * q, ':', b, tema);
        }
        const b = ri(rng, 2, trud === 'proshche' ? 5 : 8);
        const q = ri(rng, 11, trud === 'proshche' ? 19 : 29);
        if (b * q <= 99) return makeSimple(b * q, ':', b, tema);
      }
      return makeSimple(78, ':', 6, tema);
    }
    case 'del-ost': {
      for (let t = 0; t < 80; t++) {
        const b = ri(rng, 3, trud === 'proshche' ? 6 : 9);
        const q = ri(rng, 2, trud === 'trudnee' ? 14 : 9);
        const r = ri(rng, 1, b - 1);
        const a = b * q + r;
        if (a <= 100) return makeSimple(a, ':', b, tema, { ostatok: true, vid: 'ostatok' });
      }
      return makeSimple(38, ':', 5, tema, { ostatok: true, vid: 'ostatok' });
    }
    case 'stolbik-3plus': {
      for (let t = 0; t < 80; t++) {
        const a = ri(rng, 124, trud === 'proshche' ? 489 : 769);
        const b = ri(rng, 115, Math.min(999 - a, trud === 'proshche' ? 399 : 689));
        if (a % 10 !== 0 && b % 10 !== 0) {
          return makeSimple(a, '+', b, tema, { vid: 'stolbik', isStolbik: true });
        }
      }
      return makeSimple(358, '+', 247, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'stolbik-3minus': {
      for (let t = 0; t < 80; t++) {
        const a = ri(rng, 321, 998);
        const b = ri(rng, 112, a - 105);
        if (b % 10 !== 0) {
          return makeSimple(a, '−', b, tema, { vid: 'stolbik', isStolbik: true });
        }
      }
      return makeSimple(604, '−', 257, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'stolbik-3umn': {
      for (let t = 0; t < 80; t++) {
        const a = ri(rng, 112, trud === 'proshche' ? 299 : 489);
        const b = ri(rng, 2, trud === 'proshche' ? 4 : 9);
        if (a % 10 !== 0 && a * b < 1000) {
          return makeSimple(a, '·', b, tema, { vid: 'stolbik', isStolbik: true });
        }
      }
      return makeSimple(234, '·', 3, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'kruglye-3': {
      const type = ri(rng, 0, 3);
      if (type === 0) return makeSimple(ri(rng, 2, 7) * 100, '+', ri(rng, 1, 5) * 100, tema);
      if (type === 1) {
        const a = ri(rng, 4, 9) * 100;
        const b = ri(rng, 1, a / 100 - 1) * 100;
        return makeSimple(a, '−', b, tema);
      }
      if (type === 2) return makeSimple(ri(rng, 2, 9) * 10, '·', ri(rng, 2, 9), tema);
      const q = ri(rng, 2, 9);
      const b = ri(rng, 2, 9);
      return makeSimple(q * b * 10, ':', b, tema);
    }
    case 'poryadok-3': {
      for (let t = 0; t < 100; t++) {
        const type = ri(rng, 0, 3);
        let expr;
        if (type === 0) {
          expr = `${ri(rng, 15, 75)} + ${ri(rng, 3, 9)} · ${ri(rng, 2, 9)}`;
        } else if (type === 1) {
          const b = ri(rng, 2, 9);
          const q = ri(rng, 2, 9);
          expr = `${ri(rng, 20, 90)} − ${b * q} : ${b}`;
        } else if (type === 2) {
          const k = ri(rng, 2, 6);
          expr = `(${ri(rng, 5, 18)} + ${ri(rng, 4, 15)}) · ${k}`;
        } else {
          const b = ri(rng, 2, 8);
          const q = ri(rng, 3, 12);
          const s = b * q;
          const x = ri(rng, 5, s - 5);
          expr = `(${s - x} + ${x}) : ${b} + ${ri(rng, 4, 25)}`;
        }
        const ev = vychislitVyrazhenie(expr);
        if (ev && ev.maxVal <= 500 && ev.value >= 1 && ev.value <= 400) {
          return {
            tema,
            vid: 'poryadok',
            text: expr,
            key: expr,
            answer: ev.value,
            ostatok: null,
            otvetStr: String(ev.value),
            steps: ev.steps,
            explain: `По шагам: ${ev.steps.join('; ')}. Ответ: ${ev.value}.`,
            isStolbik: false,
          };
        }
      }
      return gen3('tab-mix', trud, rng);
    }
    default: {
      const pool = ['tab-umn', 'tab-del', 'vnetab-umn', 'vnetab-del', 'del-ost', 'poryadok-3', 'kruglye-3'];
      return gen3(pick(rng, pool), trud, rng);
    }
  }
}

/* ---------- Генераторы по темам 4 класса ---------- */
function genImen(rng) {
  const type = ri(rng, 0, 4);
  if (type === 0) {
    // м и см
    const m1 = ri(rng, 1, 6);
    const c1 = ri(rng, 15, 85);
    const m2 = ri(rng, 1, 4);
    const c2 = ri(rng, 20, 90);
    const total = (m1 * 100 + c1) + (m2 * 100 + c2);
    const ans = `${Math.floor(total / 100)} м ${total % 100} см`.replace(' 0 см', '');
    return {
      tema: 'imen-4', vid: 'imen',
      text: `${m1} м ${c1} см + ${m2} м ${c2} см`,
      key: `ms+${m1}.${c1}+${m2}.${c2}`,
      answer: total, ostatok: null, otvetStr: ans,
      explain: `${m1 * 100 + c1} см + ${m2 * 100 + c2} см = ${total} см = ${ans}.`,
      steps: [`${m1 * 100 + c1} см + ${m2 * 100 + c2} см = ${total} см = ${ans}`],
      isStolbik: false, unit: 'см',
    };
  }
  if (type === 1) {
    // км и м
    const k1 = ri(rng, 3, 9);
    const m1 = ri(rng, 100, 450);
    const k2 = ri(rng, 1, k1 - 2);
    const m2 = ri(rng, 500, 850);
    const diff = (k1 * 1000 + m1) - (k2 * 1000 + m2);
    const ans = `${Math.floor(diff / 1000)} км ${diff % 1000} м`.replace(' 0 м', '');
    return {
      tema: 'imen-4', vid: 'imen',
      text: `${k1} км ${m1} м − ${k2} км ${m2} м`,
      key: `km-${k1}.${m1}-${k2}.${m2}`,
      answer: diff, ostatok: null, otvetStr: ans,
      explain: `${k1 * 1000 + m1} м − ${k2 * 1000 + m2} м = ${diff} м = ${ans}.`,
      steps: [`${k1 * 1000 + m1} м − ${k2 * 1000 + m2} м = ${diff} м = ${ans}`],
      isStolbik: false, unit: 'м',
    };
  }
  if (type === 2) {
    // кг и г
    const k1 = ri(rng, 1, 5);
    const g1 = ri(rng, 200, 800);
    const k2 = ri(rng, 1, 4);
    const g2 = ri(rng, 300, 750);
    const total = (k1 * 1000 + g1) + (k2 * 1000 + g2);
    const ans = `${Math.floor(total / 1000)} кг ${total % 1000} г`.replace(' 0 г', '');
    return {
      tema: 'imen-4', vid: 'imen',
      text: `${k1} кг ${g1} г + ${k2} кг ${g2} г`,
      key: `kg+${k1}.${g1}+${k2}.${g2}`,
      answer: total, ostatok: null, otvetStr: ans,
      explain: `${k1 * 1000 + g1} г + ${k2 * 1000 + g2} г = ${total} г = ${ans}.`,
      steps: [`${k1 * 1000 + g1} г + ${k2 * 1000 + g2} г = ${total} г = ${ans}`],
      isStolbik: false, unit: 'г',
    };
  }
  if (type === 3) {
    // ч и мин (вычитание)
    const h1 = ri(rng, 2, 6);
    const m1 = ri(rng, 10, 35);
    const m2 = ri(rng, 40, 55);
    const diff = (h1 * 60 + m1) - m2;
    const ans = `${Math.floor(diff / 60)} ч ${diff % 60} мин`.replace(' 0 мин', '');
    return {
      tema: 'imen-4', vid: 'imen',
      text: `${h1} ч ${m1} мин − ${m2} мин`,
      key: `hm-${h1}.${m1}-${m2}`,
      answer: diff, ostatok: null, otvetStr: ans,
      explain: `${h1 * 60 + m1} мин − ${m2} мин = ${diff} мин = ${ans}.`,
      steps: [`${h1 * 60 + m1} мин − ${m2} мин = ${diff} мин = ${ans}`],
      isStolbik: false, unit: 'мин',
    };
  }
  // т и кг
  const t1 = ri(rng, 2, 7);
  const kg1 = ri(rng, 250, 750);
  const t2 = ri(rng, 1, 3);
  const kg2 = ri(rng, 350, 650);
  const total = (t1 * 1000 + kg1) + (t2 * 1000 + kg2);
  const ans = `${Math.floor(total / 1000)} т ${total % 1000} кг`.replace(' 0 кг', '');
  return {
    tema: 'imen-4', vid: 'imen',
    text: `${t1} т ${kg1} кг + ${t2} т ${kg2} кг`,
    key: `tk+${t1}.${kg1}+${t2}.${kg2}`,
    answer: total, ostatok: null, otvetStr: ans,
    explain: `${t1 * 1000 + kg1} кг + ${t2 * 1000 + kg2} кг = ${total} кг = ${ans}.`,
    steps: [`${t1 * 1000 + kg1} кг + ${t2 * 1000 + kg2} кг = ${total} кг = ${ans}`],
    isStolbik: false, unit: 'кг',
  };
}

function genDoli(rng) {
  const den = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const q = ri(rng, 3, 25);
  const whole = den * q;
  if (rng() < 0.65) {
    return {
      tema: 'doli-4', vid: 'doli',
      text: `1/${den} от ${whole}`,
      key: `d1/${den}:${whole}`,
      answer: q, ostatok: null, otvetStr: String(q),
      explain: `Чтобы найти 1/${den} от ${whole}, делим: ${whole} : ${den} = ${q}.`,
      steps: [`${whole} : ${den} = ${q}`],
      isStolbik: false,
    };
  }
  return {
    tema: 'doli-4', vid: 'doli',
    text: `1/${den} числа равна ${q}. Найди число`,
    key: `dinv1/${den}:${q}`,
    answer: whole, ostatok: null, otvetStr: String(whole),
    explain: `Чтобы найти всё число по его доле 1/${den}, умножаем: ${q} · ${den} = ${whole}.`,
    steps: [`${q} · ${den} = ${whole}`],
    isStolbik: false,
  };
}

function gen4(tema, trud, rng) {
  switch (tema) {
    case 'mnogo-plus': {
      const lo = trud === 'proshche' ? 1200 : trud === 'trudnee' ? 12000 : 2500;
      const hi = trud === 'proshche' ? 8900 : trud === 'trudnee' ? 480000 : 85000;
      return makeSimple(ri(rng, lo, hi), '+', ri(rng, lo, hi), tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'mnogo-minus': {
      const lo = trud === 'proshche' ? 2500 : trud === 'trudnee' ? 45000 : 5000;
      const hi = trud === 'proshche' ? 9999 : trud === 'trudnee' ? 850000 : 95000;
      const a = ri(rng, lo + 1000, hi);
      const b = ri(rng, Math.floor(lo / 2), a - 400);
      return makeSimple(a, '−', b, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'umn-1': {
      const a = ri(rng, trud === 'proshche' ? 1234 : 2345, trud === 'trudnee' ? 48956 : 19876);
      const b = ri(rng, 2, 9);
      return makeSimple(a, '·', b, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'umn-2': {
      const a = ri(rng, trud === 'proshche' ? 124 : 215, trud === 'trudnee' ? 1987 : 895);
      const b = ri(rng, 12, trud === 'proshche' ? 39 : 89);
      if (b % 10 === 0) return makeSimple(a, '·', b + 3, tema, { vid: 'stolbik', isStolbik: true });
      return makeSimple(a, '·', b, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'umn-3': {
      const a = ri(rng, trud === 'proshche' ? 213 : 324, trud === 'trudnee' ? 987 : 756);
      const b = ri(rng, 112, trud === 'proshche' ? 245 : 438);
      return makeSimple(a, '·', b, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'del-1': {
      const b = ri(rng, 2, 9);
      const q = ri(rng, trud === 'proshche' ? 124 : 205, trud === 'trudnee' ? 4508 : 1896);
      return makeSimple(b * q, ':', b, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'del-2': {
      const b = ri(rng, 12, trud === 'proshche' ? 29 : 48);
      const q = ri(rng, 14, trud === 'trudnee' ? 215 : 86);
      return makeSimple(b * q, ':', b, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'del-3': {
      const b = ri(rng, 112, trud === 'proshche' ? 235 : 389);
      const q = ri(rng, 12, trud === 'trudnee' ? 94 : 45);
      return makeSimple(b * q, ':', b, tema, { vid: 'stolbik', isStolbik: true });
    }
    case 'del-ost-4': {
      const b = trud === 'proshche' ? ri(rng, 4, 9) : ri(rng, 12, 36);
      const q = ri(rng, 15, trud === 'trudnee' ? 214 : 95);
      const r = ri(rng, 1, b - 1);
      return makeSimple(b * q + r, ':', b, tema, { ostatok: true, vid: 'ostatok', isStolbik: true });
    }
    case 'poryadok-4': {
      for (let t = 0; t < 120; t++) {
        const type = ri(rng, 0, 2);
        let expr;
        if (type === 0) {
          const b = ri(rng, 2, 8);
          const q = ri(rng, 12, 35);
          expr = `${ri(rng, 120, 400)} − ${ri(rng, 6, 18)} · ${ri(rng, 3, 9)} + ${b * q} : ${b}`;
        } else if (type === 1) {
          const k = ri(rng, 2, 7);
          const d = ri(rng, 2, 6);
          const m = ri(rng, 4, 15);
          expr = `(${ri(rng, 30, 90)} + ${ri(rng, 20, 70)}) · ${k} − ${d * m} : ${d}`;
        } else {
          const b = ri(rng, 3, 9);
          const q = ri(rng, 10, 25);
          expr = `${ri(rng, 80, 250)} + (${b * q} : ${b} + ${ri(rng, 5, 25)}) · ${ri(rng, 2, 5)} − ${ri(rng, 10, 45)}`;
        }
        const ev = vychislitVyrazhenie(expr);
        if (ev && ev.maxVal <= 5000 && ev.value >= 1 && ev.value <= 3000) {
          return {
            tema,
            vid: 'poryadok',
            text: expr,
            key: expr,
            answer: ev.value,
            ostatok: null,
            otvetStr: fmtNum(ev.value),
            steps: ev.steps,
            explain: `По шагам: ${ev.steps.join('; ')}. Ответ: ${fmtNum(ev.value)}.`,
            isStolbik: false,
          };
        }
      }
      return gen4('umn-1', trud, rng);
    }
    case 'imen-4':
      return genImen(rng);
    case 'doli-4':
      return genDoli(rng);
    default: {
      const pool = ['mnogo-plus', 'mnogo-minus', 'umn-1', 'umn-2', 'del-1', 'del-2', 'del-ost-4', 'poryadok-4', 'imen-4', 'doli-4'];
      return gen4(pick(rng, pool), trud, rng);
    }
  }
}

export function odinPrimer(klass, tema, trud, rng) {
  if (klass === 2) return gen2(tema, trud, rng);
  if (klass === 3) return gen3(tema, trud, rng);
  return gen4(tema, trud, rng);
}

/** Генерирует лист примеров без повторов и (по возможности) без одинаковых соседних ответов. */
export function sgenerirovat({ klass = 2, tema, trudnost = 'klass', skolko = 12, seed = 1 } = {}) {
  const k = [2, 3, 4].includes(Number(klass)) ? Number(klass) : 2;
  const tObj = temaPoId(k, tema);
  const count = Math.max(1, Math.min(40, Number(skolko) || 12));
  const rng = makeRng(seed);
  const items = [];
  const seen = new Set();

  const maxAttempts = count * 80;
  for (let a = 0; a < maxAttempts && items.length < count; a++) {
    const p = odinPrimer(k, tObj.id, trudnost, rng);
    if (!p || !p.text || !p.otvetStr) continue;
    if (seen.has(p.key)) continue;
    if (items.length > 0 && items[items.length - 1].otvetStr === p.otvetStr && a < maxAttempts - 20) continue;
    seen.add(p.key);
    items.push({ ...p, id: items.length + 1 });
  }

  // Добиваем до нужного количества, если в маленькой теме (например, умножение на 2) кончились уникальные пары
  for (let a = 0; a < 200 && items.length < count; a++) {
    const p = odinPrimer(k, tObj.id, trudnost, rng);
    if (!p || !p.text) continue;
    if (items.length > 0 && items[items.length - 1].otvetStr === p.otvetStr) continue;
    items.push({ ...p, id: items.length + 1 });
  }

  return {
    klass: k,
    tema: tObj.id,
    temaNazv: tObj.nazv,
    temaOpis: tObj.opis,
    podsk: tObj.podp,
    trudnost,
    skolko: items.length,
    seed: Number(seed) || 1,
    items,
  };
}

/** 10 примеров подряд для режима «Решать на экране» из разных тем класса. */
export function trenazher10(klass = 2, seed = 1) {
  const k = [2, 3, 4].includes(Number(klass)) ? Number(klass) : 2;
  const rng = makeRng(seed);
  const temy = shuffle(rng, TEMY[k].filter((t) => !t.id.startsWith('smesh')));
  const items = [];
  const seen = new Set();
  for (let i = 0; i < 10; i++) {
    const t = temy[i % temy.length];
    let p = null;
    for (let a = 0; a < 40; a++) {
      const cand = odinPrimer(k, t.id, 'klass', rng);
      if (cand && !seen.has(cand.key)) { p = cand; break; }
    }
    if (!p) p = odinPrimer(k, t.id, 'klass', rng);
    seen.add(p.key);
    items.push({ ...p, id: i + 1, temaNazv: t.nazv });
  }
  return items;
}

/** Проверка ответа ученика для режима «Решать на экране». */
export function proveritOtvet(primer, rawInput) {
  const s = String(rawInput ?? '').trim();
  if (!s) return { pusto: true, verno: false, msg: 'Впишите ответ.' };

  if (primer.ostatok !== null && primer.ostatok !== undefined) {
    const clean = s.toLowerCase().replace(/[(),.;:]/g, ' ').replace(/\s+/g, ' ').trim();
    const m = clean.match(/^(\d+)\s*(?:ост(?:аток)?\.?\s*)?(\d+)$/);
    if (!m) return { pusto: false, verno: false, msg: 'Запишите частное и остаток, например: 5 ост 2.' };
    const q = Number(m[1]);
    const r = Number(m[2]);
    const ok = q === primer.answer && r === primer.ostatok;
    return {
      pusto: false,
      verno: ok,
      msg: ok ? 'Верно!' : `Пока нет. Правильный ответ: ${primer.otvetStr}.`,
      explain: primer.explain,
    };
  }

  if (primer.vid === 'imen') {
    const norm = (x) => String(x).toLowerCase().replace(/\s+/g, '').replace(/[.,]/g, '');
    const ok = norm(s) === norm(primer.otvetStr);
    return {
      pusto: false,
      verno: ok,
      msg: ok ? 'Верно!' : `Пока нет. Правильный ответ: ${primer.otvetStr}.`,
      explain: primer.explain,
    };
  }

  const digits = s.replace(/\u00a0/g, '').replace(/\s+/g, '').replace(/−/g, '-');
  if (!/^-?\d+$/.test(digits)) return { pusto: false, verno: false, msg: 'Впишите целое число.' };
  const n = Number(digits);
  const ok = n === primer.answer;
  return {
    pusto: false,
    verno: ok,
    msg: ok ? 'Верно!' : `Пока нет. Правильный ответ: ${primer.otvetStr}.`,
    explain: primer.explain,
  };
}

/* ---------- Генерация листов А4 (массив частей для list.js и list-pdf.js) ---------- */
const f3 = (n) => Math.round(n * 1000) / 1000;
const T = (t, x, y, size = 4.6, o = {}) => ({ t: String(t), x: f3(x), y: f3(y), size: f3(size), c: o.c ?? INK, sleva: Boolean(o.sleva), zhirno: Boolean(o.zhirno) });
const levo = (t, x, y, size = 4.4, o = {}) => T(t, x, y, size, { ...o, sleva: true });
const line = (x1, y1, x2, y2, lw = 0.3, c = INK) => ({ d: `M${f3(x1)} ${f3(y1)}L${f3(x2)} ${f3(y2)}`, m: [0, 0, 1], fill: 'none', stroke: c, lw });

function drawGrid(x, y, cols, rows, step = 6) {
  let d = '';
  for (let i = 0; i <= cols; i++) d += `M${f3(x + i * step)} ${f3(y)}V${f3(y + rows * step)}`;
  for (let j = 0; j <= rows; j++) d += `M${f3(x)} ${f3(y + j * step)}H${f3(x + cols * step)}`;
  return { d, m: [0, 0, 1], fill: 'none', stroke: GRID, lw: 0.16 };
}

function drawStolbikSolution(a, znak, b, x, y, step = 6, isAns = true) {
  const g = stolbik(String(a), znak, String(b), { rezhim: 'ostatok' });
  let minX = 0;
  let minY = 0;
  let maxX = 0;
  let maxY = 0;
  for (const k of g.kletki) {
    minX = Math.min(minX, k.x); minY = Math.min(minY, k.y);
    maxX = Math.max(maxX, k.x + 1); maxY = Math.max(maxY, k.y + 1);
  }
  for (const l of g.linii) {
    minX = Math.min(minX, l.x1, l.x2); minY = Math.min(minY, l.y1, l.y2);
    maxX = Math.max(maxX, l.x1, l.x2); maxY = Math.max(maxY, l.y1, l.y2);
  }
  const dx = x - minX * step;
  const dy = y - minY * step;
  const out = [];
  if (isAns) {
    for (const l of g.linii) out.push(line(dx + l.x1 * step, dy + l.y1 * step, dx + l.x2 * step, dy + l.y2 * step, 0.45, INK));
    for (const k of g.kletki) {
      const ch = k.vid === 'znak' && k.t === '·' && k.y !== 0 ? '×' : String(k.t);
      const isSmall = k.vid === 'perenos' || k.vid === 'zaem';
      const c = k.vid === 'otvet' ? OTV : isSmall ? MUTED : INK;
      out.push(T(ch, dx + (k.x + 0.5) * step, dy + (k.y + 0.5) * step + step * 0.28, isSmall ? Math.max(3.25, step * 0.62) : Math.max(3.6, step * 0.85), { zhirno: k.vid === 'otvet', c }));
    }
  }
  return { chasti: out, w: maxX - minX, h: maxY - minY, otvet: g.otvet, ostatok: g.ostatok };
}

/** Подпись примера на листе и самый крупный кегль, при котором в столбец влезают и пример, и место для ответа. */
export const podpis = (p, n = p.id) => `${n}) ${p.text}${/число$/.test(p.text) ? ':' : ' ='}`;
export function kegl(items, colW, maks = 6) {
  let k = maks;
  for (const p of items) k = Math.min(k, (colW - 4) / (shirina(podpis(p), 1, false) + Math.max(2.6, shirina(p.otvetStr, 1, true))));
  return Math.max(4, Math.floor(k * 10) / 10);
}

function makeSheetHeader(title, sub, imya = '', dataStr = '', otvety = false) {
  const fit = Math.min(7.2, 172 / Math.max(1, shirina(title, 1, true)));
  const out = [T(title, 105, 18, Math.max(5.4, fit), { zhirno: true })];
  if (sub) out.push(T(sub, 105, 25, 4.2, { c: MUTED }));
  if (!otvety) {
    out.push(
      levo('Имя', 12, 34, 4.3),
      line(22, 35, 118, 35, 0.25, '#888'),
      levo('Дата', 126, 34, 4.3),
      line(138, 35, 196, 35, 0.25, '#888'),
    );
    if (imya) out.push(levo(imya, 24, 34, 4.3, { zhirno: true }));
    if (dataStr) out.push(levo(dataStr, 140, 34, 4.3, { zhirno: true }));
  }
  return out;
}

/** Собирает массив листов А4 (элементы для list.js и listyPdf). */
export function primklListyPdf(data, { imya = '', dataStr = '', stolbikov = 2, zapis = 'stroka', otvety = false } = {}) {
  const items = data.items || [];
  const kol = Number(stolbikov) === 3 ? 3 : 2;
  const title = `${data.klass} класс · ${data.temaNazv}${otvety ? ': ответы' : ''}`;
  const sub = otvety ? 'Сверь ответы и запись решения' : data.podsk;
  const header = () => makeSheetHeader(title, sub, imya, dataStr, otvety);

  // Режим «в столбик», если есть операнды a, b, znak
  const canStolbik = zapis === 'stolbik' && items.every((p) => p.a !== undefined && p.b !== undefined && p.znak);
  if (canStolbik) {
    const step = kol === 3 ? 5.2 : 6;
    const perPage = kol === 3 ? 9 : 8;
    const pages = [];
    for (let s = 0; s < items.length; s += perPage) {
      const chunk = items.slice(s, s + perPage);
      const out = header();
      const gapX = 5;
      const colW = (184 - (kol - 1) * gapX) / kol;
      const rowsPerPage = Math.ceil(perPage / kol);
      const rowH = Math.floor(234 / rowsPerPage);

      chunk.forEach((p, idx) => {
        const c = idx % kol;
        const r = Math.floor(idx / kol);
        const x = 13 + c * (colW + gapX);
        const y = 42 + r * rowH;
        const sol = drawStolbikSolution(p.a, p.znak, p.b, 0, 0, step, false);
        const cols = Math.max(Math.floor(colW / step), sol.w + 1);
        const rows = Math.max(6, Math.floor((rowH - 12) / step));
        out.push(levo(`${p.id}) ${p.text}`, x, y + 4.5, 4.3, { zhirno: true }));
        const gx = x + Math.max(0, (colW - cols * step) / 2);
        const gy = y + 7;
        out.push(drawGrid(gx, gy, cols, rows, step));
        if (otvety) {
          const drawn = drawStolbikSolution(p.a, p.znak, p.b, gx + step * 0.5, gy + step * 0.3, step, true);
          out.push(...drawn.chasti);
          out.push(levo(`Ответ: ${p.otvetStr}`, x, gy + rows * step + 4.5, 4.2, { zhirno: true, c: OTV }));
        }
      });
      out.push(T(`Партия ${data.seed}`, 26, 289, 3.6, { sleva: true, c: MUTED }));
      pages.push(out);
    }
    return pages;
  }

  // Режим «в строку»
  const perPage = kol === 3 ? 30 : 20;
  const pages = [];
  for (let s = 0; s < items.length; s += perPage) {
    const chunk = items.slice(s, s + perPage);
    const out = header();
    const gapX = 5;
    const colW = (184 - (kol - 1) * gapX) / kol;
    const rows = Math.ceil(chunk.length / kol);
    const rowH = Math.min(24, Math.max(12, 232 / Math.max(1, rows)));

    const fs = kegl(items, colW, kol === 3 ? 5.4 : 6);
    chunk.forEach((p, idx) => {
      const c = Math.floor(idx / rows);
      const r = idx % rows;
      const x = 13 + c * (colW + gapX);
      const y = 48 + r * rowH;
      out.push(levo(podpis(p), x, y, fs));
      if (otvety) {
        const wTxt = shirina(podpis(p), fs, false);
        const ax = x + wTxt + 2;
        if (ax + shirina(p.otvetStr, fs, true) < x + colW) {
          out.push(levo(p.otvetStr, ax, y, fs, { zhirno: true, c: OTV }));
        } else {
          out.push(levo(p.otvetStr, x + 6, y + 5.5, 4.2, { zhirno: true, c: OTV }));
        }
      } else {
        const wTxt = shirina(podpis(p), fs, false);
        if (x + wTxt + 14 < x + colW) {
          out.push(line(x + wTxt + 2, y + 1, x + colW - 2, y + 1, 0.25, '#888'));
        } else {
          out.push(line(x + 6, y + 6, x + colW - 2, y + 6, 0.25, '#888'));
        }
      }
    });
    out.push(T(`Партия ${data.seed}`, 26, 289, 3.6, { sleva: true, c: MUTED }));
    pages.push(out);
  }
  return pages;
}

export { drawGrid, drawStolbikSolution };

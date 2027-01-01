// Общие функции генераторов контрольных работ 7–8 классов: случайные числа, запись чисел и формул, проверка ответа.

export const IMENA = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
const DEVOCHKI = new Set(['Лена', 'Оля', 'Катя', 'Света']);
/** Форма глагола по имени: rod('Оля', 'купил', 'купила'). */
export const rod = (imya, m, zh) => (DEVOCHKI.has(imya) ? zh : m);

/** Детерминированный генератор случайных чисел (Mulberry32). */
export function sozdatRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const celoe = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
export const iz = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export const neNol = (rng, min, max) => {
  let v = celoe(rng, min, max);
  while (v === 0) v = celoe(rng, min, max);
  return v;
};
export const peremeshat = (rng, arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const nod = (a, b) => {
  let x = Math.abs(a), y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
};

/** Склонение после целого числа. */
export function sklonit(n, one, two, five) {
  const a = Math.abs(Math.trunc(n)) % 100, b = a % 10;
  if (a >= 11 && a <= 19) return five;
  return b === 1 ? one : b >= 2 && b <= 4 ? two : five;
}

/** Число по-русски: десятичная запятая, минус «−», разряды неразрывным пробелом (с пяти цифр). */
export function fmt(n, znakov = 4) {
  const r = Number(Number(n).toFixed(znakov));
  const [cel, dr] = String(Math.abs(r)).split('.');
  const celFmt = cel.length > 4 ? cel.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') : cel;
  return (r < 0 ? '−' : '') + celFmt + (dr ? `,${dr}` : '');
}
/** Отрицательное число в скобках. */
export const skob = (n) => (n < 0 ? `(${fmt(n)})` : fmt(n));
/** «+ 3» или «− 3». */
export const zn = (n) => (n < 0 ? `− ${fmt(-n)}` : `+ ${fmt(n)}`);

/** Многочлен из пар [коэффициент, буквы]: pol([1,'x^{2}'], [-5,'x'], [6,'']) → «x^{2} − 5x + 6». */
export function pol(...chleny) {
  let s = '';
  for (const [k, b = ''] of chleny) {
    if (!k) continue;
    const m = b && Math.abs(k) === 1 ? '' : fmt(Math.abs(k));
    if (!s) s = `${k < 0 ? '−' : ''}${m}${b}`;
    else s += ` ${k < 0 ? '−' : '+'} ${m}${b}`;
  }
  return s || '0';
}
/** Дробь n/d несократимая: разметкой или целым числом. */
export function drobRazm(n, d) {
  const g = nod(n, d);
  let [a, b] = [n / g, d / g];
  if (b < 0) [a, b] = [-a, -b];
  return b === 1 ? fmt(a) : `${a < 0 ? '−' : ''}{${Math.abs(a)}|${b}}`;
}

/* ---------- разбор ответа ученика ---------- */
export function norm(s) {
  return String(s ?? '').trim().toLowerCase().replace(/\u00a0/g, ' ').replace(/[−–—]/g, '-').replace(/ё/g, 'е').replace(/\s+/g, ' ');
}

/** Значение выражения с буквами: + − · : / ^ √ скобки, неявное умножение. Ошибка записи – NaN. */
export function vychislit(text, peremennye = {}) {
  const s = norm(text).replace(/sqrt|корень( из)?/g, '√').replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4')
    .replace(/(\d),(\d)/g, '$1.$2').replace(/х/g, 'x').replace(/у/g, 'y').replace(/а/g, 'a').replace(/\s/g, '');
  const t = s.match(/\d+(?:\.\d+)?|[a-z]|./g) || [];
  let i = 0;
  const nachaloAtoma = (c) => c !== undefined && /^(\d|[a-z]|\(|√)/.test(c);
  const atom = () => {
    const c = t[i++];
    if (c === '(') { const v = summa(); if (t[i++] !== ')') return NaN; return v; }
    if (c === '√') return Math.sqrt(stepen());
    if (/^\d/.test(c ?? '')) return Number(c);
    if (c in peremennye) return peremennye[c];
    return NaN;
  };
  const stepen = () => {
    const v = atom();
    if (t[i] === '^') { i += 1; return v ** unarnyy(); }
    return v;
  };
  const unarnyy = () => {
    if (t[i] === '-') { i += 1; return -unarnyy(); }
    if (t[i] === '+') { i += 1; return unarnyy(); }
    return stepen();
  };
  const proizv = () => {
    let v = unarnyy();
    for (;;) {
      if (t[i] === '*' || t[i] === '·') { i += 1; v *= unarnyy(); } else if (t[i] === '/' || t[i] === ':') { i += 1; v /= unarnyy(); } else if (nachaloAtoma(t[i])) v *= stepen();
      else return v;
    }
  };
  const summa = () => {
    let v = proizv();
    while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + proizv() : v - proizv();
    return v;
  };
  if (!t.length) return NaN;
  const v = summa();
  return i === t.length ? v : NaN;
}

/** Разметка формул → обычная строка: {a|b} → ((a)/(b)), ^{n} → ^(n), √{a} → √(a). */
export function vStroku(razm) {
  let s = String(razm);
  let prev;
  do {
    prev = s;
    s = s.replace(/√\{([^{}|]*)\}/g, '√($1)').replace(/\^\{([^{}|]*)\}/g, '^($1)').replace(/_\{([^{}|]*)\}/g, '_$1')
      .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '(($1)/($2))');
  } while (s !== prev);
  return s;
}

/** Одно число из ответа: «−3», «0,75», «3/4», «1 1/2», можно с «x =» и единицей измерения. */
export function chislo(raw) {
  let s = norm(raw).replace(/^(ответ:?)/, '').trim().replace(/^[a-zа-я_]{1,4}\s*[=≈]\s*/, '');
  s = s.replace(/(\d),(\d)/g, '$1.$2').replace(/(\d) (?=\d{3}(\D|$))/g, '$1');
  s = s.replace(/\s*(°c|°|%|[а-я]+\.?([ /·*][а-я]+\.?)*([²³]|\^[23])?)\s*$/, '').trim();
  let m = s.match(/^(-)?\s*(\d+) (\d+)\s*\/\s*(\d+)$/);
  if (m) return (m[1] ? -1 : 1) * (Number(m[2]) + Number(m[3]) / Number(m[4]));
  m = s.match(/^(-?)\s*(\d+(?:\.\d+)?)(?:\s*\/\s*(-?\d+(?:\.\d+)?))?$/);
  if (!m) return NaN;
  return (m[1] ? -1 : 1) * (m[3] === undefined ? Number(m[2]) : Number(m[2]) / Number(m[3]));
}

const blizko = (a, b, dop) => Number.isFinite(a) && Math.abs(a - b) <= dop + 1e-9 * Math.max(1, Math.abs(b));
/** Допуск: для бесконечной десятичной дроби принимаем округление до сотых. */
const dopuskDlya = (z, v) => z.dopusk ?? (Math.abs(v * 10000 - Math.round(v * 10000)) > 1e-6 ? 0.005 : 0);

function promezhutok(raw) {
  let s = norm(raw).replace(/х/g, 'x').replace(/>=|=>/g, '≥').replace(/<=|=</g, '≤').replace(/\s/g, '').replace(/(\d),(\d)/g, '$1.$2');
  s = s.replace(/бесконечност[ьи]|беск\.?|infinity|inf|oo/g, '∞').replace(/x(∈|принадлежит)/, '');
  const num = (t) => (/^\+?∞$/.test(t) ? Infinity : t === '-∞' ? -Infinity : chislo(t));
  let m = s.match(/^([([])([^;,]+)[;,]([^;,]+)([)\]])$/);
  if (m) return { a: num(m[2]), b: num(m[3]), la: m[1] === '[', pa: m[4] === ']' };
  m = s.match(/^x([<>≤≥])(.+)$/);
  if (m) return /[<≤]/.test(m[1]) ? { a: -Infinity, b: num(m[2]), la: false, pa: m[1] === '≤' } : { a: num(m[2]), b: Infinity, la: m[1] === '≥', pa: false };
  m = s.match(/^(.+?)([<≤])x([<≤])(.+)$/);
  if (m) return { a: num(m[1]), b: num(m[4]), la: m[2] === '≤', pa: m[3] === '≤' };
  m = s.match(/^(.+?)([<>≤≥])x$/);
  if (m) return /[<≤]/.test(m[2]) ? { a: num(m[1]), b: Infinity, la: m[2] === '≤', pa: false } : { a: -Infinity, b: num(m[1]), la: false, pa: m[2] === '≥' };
  return null;
}

function spisok(raw) {
  let s = norm(raw).replace(/х/g, 'x').replace(/[{}]/g, '').replace(/x\s*[_]?\s*[12₁₂]?\s*=/g, '').trim();
  if (/;| и /.test(s)) s = s.split(/;| и /);
  else if (/,\s/.test(s)) s = s.split(/,\s+/);
  else s = s.split(' ');
  return s.map((x) => x.trim()).filter(Boolean).map(chislo);
}

function para(raw) {
  let s = norm(raw).replace(/х/g, 'x').replace(/у/g, 'y').trim();
  const mx = s.match(/x\s*=\s*(-?\s*[\d./,]*\d)/), my = s.match(/y\s*=\s*(-?\s*[\d./,]*\d)/);
  if (mx && my) return [chislo(mx[1].replace(/[,.]$/, '')), chislo(my[1].replace(/[,.]$/, ''))];
  s = s.replace(/^\((.*)\)$/, '$1');
  const p = /;/.test(s) ? s.split(';') : /,\s/.test(s) ? s.split(/,\s+/) : s.split(' ');
  return p.length === 2 ? p.map((x) => chislo(x.trim())) : null;
}

const TOCHKI = [{ x: 2.3, y: 1.7, a: 3.1, b: 1.9 }, { x: 5.7, y: 2.9, a: 7.3, b: 2.2 }, { x: 11.2, y: 4.1, a: 1.4, b: 5.6 }, { x: -3.6, y: -2.2, a: -4.7, b: -3.3 }];
function vyrazhenie(raw, z) {
  // запись с фигурными скобками (как в разметке) тоже понимаем
  const u = vStroku(norm(raw).replace(/\^\{(-?\d+)\}/g, '^$1')).replace(/^(ответ:?)/, '').replace(/^\s*y\s*=/, '').trim();
  if (!u) return false;
  const et = vStroku(z.val.replace(/\^\{(-?\d+)\}/g, '^$1'));
  if (z.forma === 'raskryt' && /[(:]/.test(u)) return false;
  if (z.forma === 'mnozh') {
    let g = 0, verh = 0;
    for (const c of u) { if (c === '(') g += 1; else if (c === ')') g -= 1; else if (!g && /[+-]/.test(c) && verh) return false; if (!g && c.trim() && c !== '-') verh += 1; }
    if (!/\(/.test(u)) return false;
    for (const vn of u.match(/\([^()]*\)/g) || []) {
      const k = (vn.replace(/\^\s*\d+/g, '').replace(/[+-]/g, (c, i, str) => (/./.test(str[i - 1] ?? '') ? '\u0000' : c)).split('\u0000')).map((t) => Number((t.match(/\d+/) || ['1'])[0]));
      if (k.length > 1 && k.reduce((a, b) => nod(a, b)) > 1) return false;
    }
  }
  if (z.forma === 'sokr') {
    if (!/\^2|²/.test(et) && /\^\s*2|²/.test(u)) return false;
    if ((u.match(/\//g) || []).length > (et.match(/\//g) || []).length) return false;
  }
  if (z.forma === 'koren' && (u.match(/√|sqrt|корень/g) || []).length > 1) return false;
  if (z.forma === 'bezIrr' && /\/|:/.test(u)) return false;
  let sovpalo = 0;
  for (const p of TOCHKI) {
    const e = vychislit(et, p);
    if (!Number.isFinite(e)) continue;
    if (!blizko(vychislit(u, p), e, 1e-7 * Math.max(1, Math.abs(e)))) return false;
    sovpalo += 1;
  }
  return sovpalo >= 2;
}

/** Проверка ответа с учётом вида задания и равносильных записей. */
export function proveritOtvet(raw, z) {
  const u = z.tipO === 'expr' ? norm(raw) : norm(raw).replace(/\{(\d+)\|(\d+)\}/g, '$1/$2');
  if (!u) return false;
  if (z.tipO === 'text') {
    const bez = (s) => norm(s).replace(/[.!]$/, '');
    if (z.varianty && u.replace(/[).]$/, '') === ['а', 'б', 'в', 'г'][z.vernoIdx]) return true;
    return [z.val, ...(z.prinyat || [])].some((p) => bez(p) === bez(u));
  }
  if (z.tipO === 'num') { const v = chislo(u); return blizko(v, z.val, dopuskDlya(z, z.val)); }
  if (z.tipO === 'expr') return vyrazhenie(u, z);
  if (z.tipO === 'roots') {
    const a = spisok(u).sort((x, y) => x - y), b = [...z.val].sort((x, y) => x - y);
    return a.length === b.length && b.every((v, i) => blizko(a[i], v, dopuskDlya(z, v)));
  }
  if (z.tipO === 'pair') { const p = para(u); return Boolean(p) && z.val.every((v, i) => blizko(p[i], v, dopuskDlya(z, v))); }
  if (z.tipO === 'int') {
    const p = promezhutok(u);
    if (!p) return false;
    const e = z.val, ok = (x, y) => (Number.isFinite(y) ? blizko(x, y, 0.001) : x === y);
    return ok(p.a, e.a) && ok(p.b, e.b) && p.la === e.la && p.pa === e.pa;
  }
  return false;
}

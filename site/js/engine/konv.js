// Движок конвертера единиц на точных дробях BigInt (без погрешности 0,30000000000000004).
import { abs, chislo, drob, delit, plus, minus, umn, desyatichnaya } from './schet.js';
import { ED, KAT, ORIENTIRY, TRENAZHER } from './konv-slova.js';

export { ED, KAT, ORIENTIRY, TRENAZHER };

export const KAT_MAP = new Map(KAT.map((k) => [k.id, k]));
export const ED_MAP = new Map(ED.map((e) => [e.id, e]));
export const ED_BY_KAT = new Map(KAT.map((k) => [k.id, ED.filter((e) => e.c === k.id)]));

// Константы для расхода топлива (точные дроби BigInt).
// 1 миля = 1,609344 км; 1 галлон US = 3,785411784 л; 1 галлон UK = 4,54609 л.
// mpg_us = 100 * gal_us / (mi * l100) = (100 * 3.785411784 / 1.609344) / l100
const MPG_US_K = drob(378541178400n, 1609344000n); // ≈ 235,214583333...
const MPG_UK_K = drob(45460900000n, 160934400n);   // ≈ 282,480936331...

const tysyachi = (s) => (s.length > 4 ? s.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : s);

/** Округлить неотрицательную дробь BigInt до k знаков после запятой. */
function roundFrac([num, den], k) {
  const scale = 10n ** BigInt(k);
  const absN = abs(num);
  const q = absN * scale;
  let intPart = q / den;
  const rem = q % den;
  if (rem * 2n >= den) intPart += 1n;
  if (intPart === 0n) return { neg: false, intStr: '0', fracStr: '' };
  const s = String(intPart).padStart(k + 1, '0');
  const intStr = k ? s.slice(0, -k) : s;
  const fracStr = k ? s.slice(-k).replace(/0+$/, '') : '';
  return { neg: num < 0n, intStr, fracStr };
}

/**
 * Форматирование дроби BigInt до maxDigits (по умолчанию 12) значащих цифр.
 * Возвращает { text, exact } – exact = true, если число записано точно без округления.
 */
export function formatKonv(frac, maxDigits = 12) {
  const [n, d] = drob(frac[0], frac[1]);
  if (n === 0n) return { text: '0', exact: true };
  // Проверяем, является ли дробь конечной десятичной.
  const dec = desyatichnaya([n, d]);
  if (dec !== null) {
    const clean = dec.replace(/\u00a0/g, '').replace('−', '');
    const digitsOnly = clean.replace(',', '').replace(/^0+/, '');
    if (digitsOnly.length <= maxDigits) {
      return { text: dec, exact: true };
    }
  }
  const absN = abs(n);
  // Для очень больших или очень маленьких чисел используем удобное число знаков.
  const intLen = absN >= d ? String(absN / d).length : 0;
  let fracDigits = 0;
  if (intLen >= maxDigits) {
    fracDigits = 0;
  } else if (intLen > 0) {
    fracDigits = maxDigits - intLen;
  } else {
    // Находим количество нулей сразу после запятой.
    let z = 0;
    let t = absN * 10n;
    while (t < d && z < 15) { z++; t *= 10n; }
    if (z >= 15) return { text: '≈ 0', exact: false, raw: '0' };
    fracDigits = Math.min(18, z + Math.min(maxDigits, 6));
  }
  const { neg, intStr, fracStr } = roundFrac([n, d], fracDigits);
  const sign = neg ? '−' : '';
  const body = `${sign}${tysyachi(intStr)}${fracStr ? `,${fracStr}` : ''}`;
  // Проверим, не оказалось ли округление точным.
  if (dec !== null) {
    const exactNoSep = dec.replace(/\u00a0/g, '');
    const bodyNoSep = body.replace(/\u00a0/g, '');
    if (exactNoSep === bodyNoSep) return { text: body, exact: true };
  }
  return { text: body, exact: false };
}

/** Красивая строка со знаком: «= 2,54» или «≈ 1,609344». */
export function formatSznakom(frac, exactHint = true, maxDigits = 12) {
  const f = formatKonv(frac, maxDigits);
  const isExact = exactHint && f.exact;
  return `${isExact ? '=' : '≈'} ${f.text}`;
}

/** Перевод температуры со сдвигом. */
function tempToC(frac, id) {
  switch (id) {
    case 'C': return frac;
    case 'F': return umn(minus(frac, [32n, 1n]), [5n, 9n]);
    case 'K': return minus(frac, [27315n, 100n]);
    case 'R': return umn(minus(frac, [49167n, 100n]), [5n, 9n]);
    case 'Re': return umn(frac, [5n, 4n]);
    default: return null;
  }
}

function cToTemp(c, id) {
  switch (id) {
    case 'C': return c;
    case 'F': return plus(umn(c, [9n, 5n]), [32n, 1n]);
    case 'K': return plus(c, [27315n, 100n]);
    case 'R': return plus(umn(c, [9n, 5n]), [49167n, 100n]);
    case 'Re': return umn(c, [4n, 5n]);
    default: return null;
  }
}

/** Перевод расхода топлива (обратная величина). */
function rashodConvert(frac, fromId, toId) {
  if (fromId === toId) return frac;
  if (frac[0] <= 0n) return null; // Для нулевого или отрицательного расхода перевод невозможен.
  let l100;
  if (fromId === 'l100') l100 = frac;
  else if (fromId === 'kml') l100 = delit([100n, 1n], frac);
  else if (fromId === 'mpg_us') l100 = delit(MPG_US_K, frac);
  else if (fromId === 'mpg_uk') l100 = delit(MPG_UK_K, frac);
  else return null;

  if (toId === 'l100') return l100;
  if (toId === 'kml') return delit([100n, 1n], l100);
  if (toId === 'mpg_us') return delit(MPG_US_K, l100);
  if (toId === 'mpg_uk') return delit(MPG_UK_K, l100);
  return null;
}

/**
 * Основная функция перевода.
 * Возвращает { ok, value: [n, d], exact, text, signText, from, to, kat } либо { ok: false, error }.
 */
export function convertUnit(valFrac, fromId, toId, maxDigits = 12) {
  const from = ED_MAP.get(fromId);
  const to = ED_MAP.get(toId);
  if (!from || !to) return { ok: false, error: 'Неизвестная единица измерения.' };
  if (from.c !== to.c) return { ok: false, error: 'Нельзя переводить величины разных видов.' };
  if (!valFrac || valFrac[1] === 0n) return { ok: false, error: 'Введите корректное число.' };

  const kat = KAT_MAP.get(from.c);
  let res;
  let exactHint = from.e && to.e;

  if (fromId === toId) {
    res = drob(valFrac[0], valFrac[1]);
    exactHint = true;
  } else if (kat.special === 'temp') {
    const c = tempToC(valFrac, fromId);
    res = cToTemp(c, toId);
  } else if (kat.special === 'rashod') {
    res = rashodConvert(valFrac, fromId, toId);
    if (!res) return { ok: false, error: 'Расход топлива должен быть больше нуля.' };
  } else {
    const inBase = umn(valFrac, from.k);
    res = delit(inBase, to.k);
  }

  const fmt = formatKonv(res, maxDigits);
  const isExact = exactHint && fmt.exact;
  return {
    ok: true,
    value: res,
    exact: isExact,
    text: fmt.text,
    signText: `${isExact ? '=' : '≈'} ${fmt.text}`,
    from,
    to,
    kat,
  };
}

/** Перевести число во все единицы того же вида. */
export function convertAllInCategory(valFrac, fromId, maxDigits = 10) {
  const from = ED_MAP.get(fromId);
  if (!from) return [];
  const list = ED_BY_KAT.get(from.c) || [];
  return list.map((to) => {
    const r = convertUnit(valFrac, fromId, to.id, maxDigits);
    return { unit: to, ...r };
  });
}

// Нормализация строки для разбора единиц измерения.
function normUnitStr(s) {
  return String(s)
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[−–\u2014]/g, '-')
    .replace(/²/g, '2')
    .replace(/³/g, '3')
    .replace(/°/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Строим индекс псевдонимов от самых длинных к самым коротким.
const ALIAS_LIST = [];
for (const u of ED) {
  const all = new Set([u.s, u.n, ...(u.a || [])]);
  for (const a of all) {
    const k = normUnitStr(a);
    if (k && !k.endsWith(' старин') && !k.endsWith(' кулинарный') && !k.endsWith(' ст')) {
      ALIAS_LIST.push({ k, u });
    }
  }
}
ALIAS_LIST.sort((x, y) => y.k.length - x.k.length);

// Карта точных совпадений.
const ALIAS_EXACT = new Map();
for (const u of ED) {
  if (!ALIAS_EXACT.has(u.s)) ALIAS_EXACT.set(u.s, u);
}
const ALIAS_MAP = new Map();
for (const { k, u } of ALIAS_LIST) {
  if (!ALIAS_MAP.has(k)) ALIAS_MAP.set(k, u);
}

/** Найти единицу измерения по строке (учитывает регистр МВт/мВт, падежи, сокращения, м2/м²/кв. м). */
export function findUnit(raw, preferredCat = null, strictCat = false) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  if (!preferredCat && ALIAS_EXACT.has(trimmed)) return ALIAS_EXACT.get(trimmed);
  const s = normUnitStr(raw);
  if (!s) return null;
  if (preferredCat) {
    const byCat = ED_BY_KAT.get(preferredCat) || [];
    for (const u of byCat) {
      if (u.s === trimmed) return u;
    }
    for (const u of byCat) {
      for (const a of [u.s, u.n, ...(u.a || [])]) {
        if (normUnitStr(a) === s) return u;
      }
    }
    if (strictCat) return null;
  }
  const exact = ALIAS_MAP.get(s);
  if (exact) return exact;
  if (s.endsWith('.')) {
    const noDot = s.slice(0, -1).trim();
    if (ALIAS_MAP.has(noDot)) return ALIAS_MAP.get(noDot);
  }
  return null;
}

/**
 * Разобрать запрос обычными словами: «5 футов в см», «180 фунтов в кг», «6 соток в м2», «100 F в C», «2 атм в бар».
 * Возвращает { ok, value, rawNum, from, to, text } или { ok: false, error }.
 */
export function parseQuery(raw) {
  const s = String(raw || '').trim();
  if (!s) return { ok: false, error: 'Введите запрос, например: «5 футов в см».' };

  // Разделяем на «число + исходная единица» и «целевая единица» по слову «в», «to», «->», «=», «→».
  const cleaned = s.replace(/[−–\u2014]/g, '-').replace(/\s+/g, ' ');
  const m = /^([+-]?\s*(?:\d+\s+)?\d+\s*\/\s*\d+|[+-]?\s*\d+(?:[.,]\d+)?|[+-]?[.,]\d+)\s*(.+?)\s+(?:в|во|to|in|->|→|=)\s+(.+)$/i.exec(cleaned);
  if (!m) {
    // Попробуем вариант без пробела перед единицей, например «100F в C» или «5м в см».
    const m2 = /^([+-]?\s*\d+(?:[.,]\d+)?)\s*([^\s\d]+)\s+(?:в|во|to|in|->|→|=)\s+(.+)$/i.exec(cleaned);
    if (!m2) return { ok: false, error: 'Напишите число, исходную единицу, «в» и нужную единицу. Например: «180 фунтов в кг».' };
    return finishParse(m2[1], m2[2], m2[3]);
  }
  return finishParse(m[1], m[2], m[3]);
}

function finishParse(numStr, fromStr, toStr) {
  const val = chislo(numStr);
  if (!val) return { ok: false, error: `Не удалось понять число «${numStr.trim()}».` };

  const f = findUnit(fromStr);
  if (!f) return { ok: false, error: `Неизвестная единица «${fromStr.trim()}».` };

  let t = findUnit(toStr, f.c);
  if (!t) t = findUnit(toStr);
  if (!t) return { ok: false, error: `Неизвестная единица «${toStr.trim()}».` };

  // Если обе единицы из разных категорий, попробуем найти одноимённую единицу в нужной категории (например, мл/л/м).
  if (f.c !== t.c) {
    const t2 = findUnit(toStr, f.c, true);
    if (t2) t = t2;
    else {
      const f2 = findUnit(fromStr, t.c, true);
      if (f2) return { ok: true, value: val, rawNum: numStr.trim(), from: f2, to: t };
      return { ok: false, error: `Нельзя перевести «${f.n}» (${KAT_MAP.get(f.c).n}) в «${t.n}» (${KAT_MAP.get(t.c).n}).` };
    }
  }
  return { ok: true, value: val, rawNum: numStr.trim(), from: f, to: t };
}

const razSlovo = (t) => {
  const n = Number(t.replace(/\D/g, ''));
  if (t.includes(',')) return 'раза';
  return n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'раза' : 'раз';
};

// Единицы, которые пишем словом: одна, две, пять. Дробное число – как «две с половиной мили».
const SKLON = Object.fromEntries(`акр акра акров;аршин аршина аршин;баррель барреля баррелей;ведро ведра вёдер;век века веков;верста версты вёрст;вершок вершка вершков;гран грана гран;драхма драхмы драхм;дюйм дюйма дюймов;золотник золотника золотников;карат карата карат;линия линии линий;локоть локтя локтей;миля мили миль;пуд пуда пудов;пядь пяди пядей;сажень сажени саженей;точка точки точек;узел узла узлов;унция унции унций;фунт фунта фунтов;фут фута футов;ярд ярда ярдов`.split(';').map((s) => [s.split(' ')[0], s.split(' ')]));

/** Обозначение единицы при числе: 5 футов, 2 фута, 1,5 фута. */
export function edPriChisle(tekst, s) {
  const f = SKLON[s];
  if (!f) return s;
  const t = String(tekst).replace(/\s/g, '');
  if (!/^[-−]?\d+$/.test(t)) return f[1];
  const n = Number(t.slice(-2).replace(/\D/g, ''));
  if (n > 10 && n < 15) return f[2];
  return n % 10 === 1 ? f[0] : n % 10 >= 2 && n % 10 <= 4 ? f[1] : f[2];
}

/** Сравнение величины с привычными предметами («Размеры на глаз»). */
export function compareVisual(valFrac, unitId) {
  const u = ED_MAP.get(unitId);
  if (!u || !valFrac) return [];
  const list = ORIENTIRY[u.c];
  if (!list) return [];
  const kat = KAT_MAP.get(u.c);
  const inBaseRes = convertUnit(valFrac, unitId, kat.base, 12);
  if (!inBaseRes.ok) return [];
  const baseVal = Number(inBaseRes.value[0]) / Number(inBaseRes.value[1]);
  if (!Number.isFinite(baseVal) || baseVal <= 0) return [];

  return list.map(([label, refVal]) => {
    const ratio = baseVal / refVal;
    let desc;
    if (ratio >= 0.95 && ratio <= 1.05) desc = `примерно как ${label}`;
    else if (ratio > 1) desc = `в ${formatNumSimple(ratio)} ${razSlovo(formatNumSimple(ratio))} больше, чем ${label}`;
    else desc = `меньше, чем ${label}: примерно ${formatNumSimple(ratio * 100)} % от неё`;
    return { label, ratio, desc };
  }).filter((x) => x.ratio >= 0.01 && x.ratio <= 10000).slice(0, 4);
}

function formatNumSimple(n) {
  if (n >= 100) return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  if (n >= 10) return String(Math.round(n * 10) / 10).replace('.', ',');
  return String(Math.round(n * 100) / 100).replace('.', ',');
}

/** Таблица перевода от start до end с шагом step (до 100 строк). */
export function buildTable(fromId, toId, start = 1, end = 100, step = 1, maxDigits = 8) {
  const s = Number(start);
  const e = Number(end);
  const st = Number(step);
  if (!Number.isFinite(s) || !Number.isFinite(e) || !Number.isFinite(st) || st <= 0) return [];
  const rows = [];
  for (let i = 0; i < 100; i++) {
    const cur = s + i * st;
    if (cur > e + 1e-12) break;
    const f = chislo(String(Number(cur.toFixed(6))).replace('.', ','));
    if (!f) continue;
    const r = convertUnit(f, fromId, toId, maxDigits);
    if (!r.ok) continue;
    rows.push({
      x: formatKonv(f, 8).text,
      y: r.text,
      exact: r.exact,
      signText: r.signText,
    });
  }
  return rows;
}

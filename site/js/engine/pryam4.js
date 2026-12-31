// Движок страницы «Прямоугольник»: решение по любым двум величинам из (a, b, P, S, d),
// перевод единиц, режим «2–4 класс» и SVG-чертежи (обычный и по клеткам).
import {
  abs,
  chislo,
  chislom,
  desyatichnaya,
  drob,
  esc,
  korenDrobi,
  korenSlovom,
  minus,
  okrugl,
  plus,
  sravnit,
  tochno,
  umn,
  delit,
} from './schet.js';

export const EDINICY = [
  ['mm', 'мм', 1],
  ['cm', 'см', 10],
  ['dm', 'дм', 100],
  ['m', 'м', 1000],
];

const ED_MAP = Object.fromEntries(EDINICY.map(([k, n, mm]) => [k, { k, n, mm }]));

export const VELICHINY = [
  ['a', 'Длина a'],
  ['b', 'Ширина b'],
  ['P', 'Периметр P'],
  ['S', 'Площадь S'],
  ['d', 'Диагональ d'],
];

const D0 = drob(0n);
const D2 = drob(2n);
const D4 = drob(4n);

const isCeloe = (q) => q && q[1] === 1n && q[0] > 0n;
const fmt = (q) => tochno(q);
const fmtNum = (x) => okrugl(x, 2);

/** Точный или приближённый вывод положительной дроби или числа. */
function zapisatVel(q, num) {
  if (q) {
    const d = desyatichnaya(q);
    if (d && (d.split(',')[1]?.length ?? 0) <= 4) return { slovom: d, znak: '=', chislo: chislom(q), tochnoe: true, drob: q };
    return { slovom: okrugl(chislom(q), 2), znak: '≈', chislo: chislom(q), tochnoe: false, drob: q };
  }
  const c = Math.round(num);
  if (Math.abs(num - c) < 1e-9) return { slovom: okrugl(c, 0), znak: '=', chislo: c, tochnoe: true, drob: drob(BigInt(c)) };
  return { slovom: fmtNum(num), znak: '≈', chislo: num, tochnoe: false, drob: null };
}

/** Запись квадратного корня из положительной дроби: точная, если корень целый/дробный, иначе √ и ≈. */
function zapisatKoren(q) {
  const { k, m } = korenDrobi(q);
  const num = Math.sqrt(chislom(q));
  if (m === 1n) {
    const d = desyatichnaya(k);
    if (d && (d.split(',')[1]?.length ?? 0) <= 4) {
      return { slovom: d, znak: '=', chislo: num, tochnoe: true, drob: k, korenStr: d };
    }
    return { slovom: okrugl(num, 2), znak: '≈', chislo: num, tochnoe: false, drob: k, korenStr: korenSlovom({ k, m }) };
  }
  return { slovom: okrugl(num, 2), znak: '≈', chislo: num, tochnoe: false, drob: null, korenStr: korenSlovom({ k, m }) };
}

/** Перевести число (или дробь) из единицы ed1 в единицу ed2. stepen = 1 для длины, 2 для площади. */
export function perevesti(val, ed1, ed2, stepen = 1) {
  const k1 = ED_MAP[ed1]?.mm ?? 10;
  const k2 = ED_MAP[ed2]?.mm ?? 10;
  const mnog = drob(BigInt(k1) ** BigInt(stepen), BigInt(k2) ** BigInt(stepen));
  return umn(val, mnog);
}

/** Таблица перевода площади в другие единицы (мм², см², дм², м²). */
export function perevodPloshchadi(S_num, ed) {
  const k = ED_MAP[ed]?.mm ?? 10;
  const mm2 = S_num * k * k;
  return EDINICY.map(([kod, n, mm]) => ({
    kod,
    n: `${n}²`,
    znachenie: mm2 / (mm * mm),
    slovom: okrugl(mm2 / (mm * mm), kod === 'm' ? 4 : 2),
  }));
}

/**
 * Проверить и разобрать пару величин.
 * @param {string} k1 - первая величина ('a'|'b'|'P'|'S'|'d')
 * @param {string|number} raw1 - значение первой
 * @param {string} k2 - вторая величина
 * @param {string|number} raw2 - значение второй
 * @param {object} opts - { ed: 'cm', nachalnaya: false }
 */
export function reshitPryamoug(k1, raw1, k2, raw2, opts = {}) {
  const ed = ED_MAP[opts.ed] ? opts.ed : 'cm';
  const edN = ED_MAP[ed].n;
  const nach = Boolean(opts.nachalnaya);

  if (k1 === k2) {
    return { oshibka: 'Выберите две разные величины, например длину a и ширину b.' };
  }
  if (nach && (k1 === 'd' || k2 === 'd')) {
    return { oshibka: 'В режиме «2–4 класс» диагональ отключена. Выберите стороны a, b, периметр P или площадь S.' };
  }

  const s1 = String(raw1 ?? '').trim();
  const s2 = String(raw2 ?? '').trim();
  if (!s1 || !s2) {
    return { oshibka: 'Введите оба значения числами. Дробную часть можно писать через запятую или косую черту.' };
  }

  const q1 = chislo(s1);
  const q2 = chislo(s2);
  if (!q1 || !q2) {
    return { oshibka: 'Не получилось прочитать число. Пишите только цифры, например 8 или 2,5.' };
  }
  if (sravnit(q1, D0) <= 0 || sravnit(q2, D0) <= 0) {
    return { oshibka: 'Длина, периметр, площадь и диагональ прямоугольника должны быть больше нуля.' };
  }
  if (chislom(q1) > 1e6 || chislom(q2) > 1e6) {
    return { oshibka: 'Слишком большое число. Введите значение не больше 1 000 000.' };
  }
  if (nach && (!isCeloe(q1) || !isCeloe(q2))) {
    return { oshibka: 'В режиме «2–4 класс» вводят только целые числа больше нуля, например 6 и 4.' };
  }

  // Упорядочим пару по каноническому порядку: a, b, P, S, d
  const order = { a: 0, b: 1, P: 2, S: 3, d: 4 };
  let [x1, v1, x2, v2] = order[k1] <= order[k2] ? [k1, q1, k2, q2] : [k2, q2, k1, q1];
  const para = `${x1}${x2}`;
  const shagi = [];

  let aQ = null, bQ = null, PQ = null, SQ = null, dQ = null;
  let aN = 0, bN = 0, PN = 0, SN = 0, dN = 0;
  let dKoren = null;

  const setAB = (aq, bq, an, bn) => {
    aQ = aq; bQ = bq;
    aN = aq ? chislom(aq) : an;
    bN = bq ? chislom(bq) : bn;
  };

  if (para === 'ab') {
    setAB(v1, v2);
    shagi.push(`Даны стороны: a = ${fmt(aQ)} ${edN}, b = ${fmt(bQ)} ${edN}.`);
    PQ = umn(D2, plus(aQ, bQ));
    PN = chislom(PQ);
    shagi.push(`Периметр: P = 2 · (a + b) = 2 · (${fmt(aQ)} + ${fmt(bQ)}) = 2 · ${fmt(plus(aQ, bQ))} = ${fmt(PQ)} ${edN}.`);
    SQ = umn(aQ, bQ);
    SN = chislom(SQ);
    shagi.push(`Площадь: S = a · b = ${fmt(aQ)} · ${fmt(bQ)} = ${fmt(SQ)} ${edN}².`);
    const d2 = plus(umn(aQ, aQ), umn(bQ, bQ));
    dKoren = zapisatKoren(d2);
    dQ = dKoren.tochnoe ? dKoren.drob : null;
    dN = dKoren.chislo;
    shagi.push(`Диагональ: d = √(a² + b²) = √(${fmt(aQ)}² + ${fmt(bQ)}²) = √${fmt(d2)} ${dKoren.tochnoe ? `= ${dKoren.slovom}` : `= ${dKoren.korenStr} ≈ ${dKoren.slovom}`} ${edN}.`);
  } else if (para === 'aP' || para === 'bP') {
    const known = para === 'aP' ? 'a' : 'b';
    const need = para === 'aP' ? 'b' : 'a';
    const P = v2;
    const halfP = delit(P, D2);
    if (sravnit(halfP, v1) <= 0) {
      return { oshibka: `Периметр слишком мал: полупериметр P : 2 = ${fmt(halfP)} ${edN} должен быть больше стороны ${known} = ${fmt(v1)} ${edN}.` };
    }
    const other = minus(halfP, v1);
    if (para === 'aP') setAB(v1, other); else setAB(other, v1);
    PQ = P; PN = chislom(P);
    shagi.push(`Найдём полупериметр: P : 2 = ${fmt(P)} : 2 = ${fmt(halfP)} ${edN}.`);
    shagi.push(`Неизвестная сторона: ${need} = P : 2 − ${known} = ${fmt(halfP)} − ${fmt(v1)} = ${fmt(other)} ${edN}.`);
    SQ = umn(aQ, bQ); SN = chislom(SQ);
    shagi.push(`Площадь: S = a · b = ${fmt(aQ)} · ${fmt(bQ)} = ${fmt(SQ)} ${edN}².`);
    const d2 = plus(umn(aQ, aQ), umn(bQ, bQ));
    dKoren = zapisatKoren(d2);
    dQ = dKoren.tochnoe ? dKoren.drob : null;
    dN = dKoren.chislo;
    shagi.push(`Диагональ: d = √(a² + b²) = √${fmt(d2)} ${dKoren.tochnoe ? `= ${dKoren.slovom}` : `= ${dKoren.korenStr} ≈ ${dKoren.slovom}`} ${edN}.`);
  } else if (para === 'aS' || para === 'bS') {
    const known = para === 'aS' ? 'a' : 'b';
    const need = para === 'aS' ? 'b' : 'a';
    const S = v2;
    const other = delit(S, v1);
    if (nach && !isCeloe(other)) {
      return { oshibka: `В режиме «2–4 класс» стороны должны быть целыми числами. Площадь ${fmt(S)} не делится нацело на ${fmt(v1)}.` };
    }
    if (para === 'aS') setAB(v1, other); else setAB(other, v1);
    SQ = S; SN = chislom(S);
    shagi.push(`Неизвестная сторона: ${need} = S : ${known} = ${fmt(S)} : ${fmt(v1)} = ${fmt(other)} ${edN}.`);
    PQ = umn(D2, plus(aQ, bQ)); PN = chislom(PQ);
    shagi.push(`Периметр: P = 2 · (a + b) = 2 · (${fmt(aQ)} + ${fmt(bQ)}) = ${fmt(PQ)} ${edN}.`);
    const d2 = plus(umn(aQ, aQ), umn(bQ, bQ));
    dKoren = zapisatKoren(d2);
    dQ = dKoren.tochnoe ? dKoren.drob : null;
    dN = dKoren.chislo;
    shagi.push(`Диагональ: d = √(a² + b²) = √${fmt(d2)} ${dKoren.tochnoe ? `= ${dKoren.slovom}` : `= ${dKoren.korenStr} ≈ ${dKoren.slovom}`} ${edN}.`);
  } else if (para === 'ad' || para === 'bd') {
    const known = para === 'ad' ? 'a' : 'b';
    const need = para === 'ad' ? 'b' : 'a';
    const d = v2;
    if (sravnit(d, v1) <= 0) {
      return { oshibka: `Диагональ (${fmt(d)} ${edN}) должна быть длиннее стороны ${known} (${fmt(v1)} ${edN}).` };
    }
    const diff2 = minus(umn(d, d), umn(v1, v1));
    const kor = zapisatKoren(diff2);
    if (para === 'ad') setAB(v1, kor.tochnoe ? kor.drob : null, chislom(v1), kor.chislo);
    else setAB(kor.tochnoe ? kor.drob : null, v1, kor.chislo, chislom(v1));
    dQ = d; dN = chislom(d); dKoren = { slovom: fmt(d), znak: '=', chislo: dN, tochnoe: true, drob: d, korenStr: fmt(d) };
    shagi.push(`По теореме Пифагора: ${need} = √(d² − ${known}²) = √(${fmt(d)}² − ${fmt(v1)}²) = √${fmt(diff2)} ${kor.tochnoe ? `= ${kor.slovom}` : `= ${kor.korenStr} ≈ ${kor.slovom}`} ${edN}.`);
    if (aQ && bQ) {
      PQ = umn(D2, plus(aQ, bQ)); PN = chislom(PQ);
      SQ = umn(aQ, bQ); SN = chislom(SQ);
      shagi.push(`Периметр: P = 2 · (a + b) = 2 · (${fmt(aQ)} + ${fmt(bQ)}) = ${fmt(PQ)} ${edN}.`);
      shagi.push(`Площадь: S = a · b = ${fmt(aQ)} · ${fmt(bQ)} = ${fmt(SQ)} ${edN}².`);
    } else {
      PN = 2 * (aN + bN);
      SN = aN * bN;
      shagi.push(`Периметр: P = 2 · (a + b) ≈ 2 · (${fmtNum(aN)} + ${fmtNum(bN)}) ≈ ${fmtNum(PN)} ${edN}.`);
      shagi.push(`Площадь: S = a · b ≈ ${fmtNum(aN)} · ${fmtNum(bN)} ≈ ${fmtNum(SN)} ${edN}².`);
    }
  } else if (para === 'PS') {
    const P = v1; const S = v2;
    const p = delit(P, D2);
    const D = minus(umn(p, p), umn(D4, S));
    const maxS = delit(umn(p, p), D4);
    if (sravnit(D, D0) < 0) {
      return {
        oshibka: `Такого прямоугольника нет. Сумма сторон равна P : 2 = ${fmt(p)} ${edN}. При такой сумме самая большая площадь – у квадрата: ${fmt(maxS)} ${edN}², а указано ${fmt(S)} ${edN}².`,
      };
    }
    const sqrtD = zapisatKoren(D);
    shagi.push(`Сумма двух соседних сторон равна полупериметру: a + b = P : 2 = ${fmt(P)} : 2 = ${fmt(p)} ${edN}.`);
    shagi.push(`Произведение этих сторон равно площади: a · b = ${fmt(S)} ${edN}².`);
    shagi.push(`Ищем два числа с суммой ${fmt(p)} и произведением ${fmt(S)}: находим (a − b)² = (a + b)² − 4 · S = ${fmt(p)}² − 4 · ${fmt(S)} = ${fmt(D)}.`);
    if (sqrtD.tochnoe) {
      const diff = sqrtD.drob;
      const a = delit(plus(p, diff), D2);
      const b = delit(minus(p, diff), D2);
      if (nach && (!isCeloe(a) || !isCeloe(b))) {
        return { oshibka: `В режиме «2–4 класс» стороны должны быть целыми. Для P = ${fmt(P)} и S = ${fmt(S)} стороны получаются дробными: ${fmt(a)} и ${fmt(b)}.` };
      }
      setAB(a, b);
      shagi.push(`Разность сторон: a − b = √${fmt(D)} = ${fmt(diff)} ${edN}.`);
      shagi.push(`Большая сторона: a = (${fmt(p)} + ${fmt(diff)}) : 2 = ${fmt(a)} ${edN}.`);
      shagi.push(`Меньшая сторона: b = (${fmt(p)} − ${fmt(diff)}) : 2 = ${fmt(b)} ${edN}.`);
      const d2 = minus(umn(p, p), umn(D2, S));
      dKoren = zapisatKoren(d2);
      dQ = dKoren.tochnoe ? dKoren.drob : null;
      dN = dKoren.chislo;
      shagi.push(`Диагональ: d = √(a² + b²) = √${fmt(d2)} ${dKoren.tochnoe ? `= ${dKoren.slovom}` : `= ${dKoren.korenStr} ≈ ${dKoren.slovom}`} ${edN}.`);
    } else {
      if (nach) {
        return { oshibka: `В режиме «2–4 класс» стороны должны быть целыми. Для P = ${fmt(P)} и S = ${fmt(S)} не нашлось двух целых чисел с суммой ${fmt(p)} и произведением ${fmt(S)}.` };
      }
      const pN = chislom(p);
      const a = (pN + sqrtD.chislo) / 2;
      const b = (pN - sqrtD.chislo) / 2;
      setAB(null, null, a, b);
      shagi.push(`Разность сторон: a − b = √${fmt(D)} = ${sqrtD.korenStr} ≈ ${sqrtD.slovom} ${edN}.`);
      shagi.push(`Большая сторона: a = (${fmt(p)} + √${fmt(D)}) : 2 ≈ ${fmtNum(a)} ${edN}.`);
      shagi.push(`Меньшая сторона: b = (${fmt(p)} − √${fmt(D)}) : 2 ≈ ${fmtNum(b)} ${edN}.`);
      const d2 = minus(umn(p, p), umn(D2, S));
      dKoren = zapisatKoren(d2);
      dQ = dKoren.tochnoe ? dKoren.drob : null;
      dN = dKoren.chislo;
      shagi.push(`Диагональ: d = √(a² + b²) = √${fmt(d2)} ${dKoren.tochnoe ? `= ${dKoren.slovom}` : `= ${dKoren.korenStr} ≈ ${dKoren.slovom}`} ${edN}.`);
    }
    PQ = P; PN = chislom(P);
    SQ = S; SN = chislom(S);
  } else if (para === 'Pd') {
    const P = v1; const d = v2;
    const p = delit(P, D2);
    const d2 = umn(d, d);
    const p2 = umn(p, p);
    const diff2 = minus(umn(D2, d2), p2);
    if (sravnit(d, p) >= 0) {
      return { oshibka: `Такого прямоугольника нет: диагональ d = ${fmt(d)} ${edN} должна быть короче полупериметра P : 2 = ${fmt(p)} ${edN}.` };
    }
    if (sravnit(diff2, D0) < 0) {
      return { oshibka: `Такого прямоугольника нет: при периметре ${fmt(P)} ${edN} самая короткая диагональ – у квадрата (около ${fmtNum(chislom(p) / Math.SQRT2)} ${edN}), а указано ${fmt(d)} ${edN}.` };
    }
    const S = delit(minus(p2, d2), D2);
    const sqrtDiff = zapisatKoren(diff2);
    PQ = P; PN = chislom(P);
    SQ = S; SN = chislom(S);
    dQ = d; dN = chislom(d); dKoren = { slovom: fmt(d), znak: '=', chislo: dN, tochnoe: true, drob: d, korenStr: fmt(d) };
    shagi.push(`Полупериметр: a + b = P : 2 = ${fmt(P)} : 2 = ${fmt(p)} ${edN}.`);
    shagi.push(`Площадь: S = ((P : 2)² − d²) : 2 = (${fmt(p)}² − ${fmt(d)}²) : 2 = ${fmt(S)} ${edN}².`);
    shagi.push(`Разность сторон: a − b = √(2 · d² − (P : 2)²) = √${fmt(diff2)} ${sqrtDiff.tochnoe ? `= ${sqrtDiff.slovom}` : `= ${sqrtDiff.korenStr} ≈ ${sqrtDiff.slovom}`} ${edN}.`);
    if (sqrtDiff.tochnoe) {
      const a = delit(plus(p, sqrtDiff.drob), D2);
      const b = delit(minus(p, sqrtDiff.drob), D2);
      setAB(a, b);
      shagi.push(`Стороны: a = (${fmt(p)} + ${sqrtDiff.slovom}) : 2 = ${fmt(a)} ${edN}, b = (${fmt(p)} − ${sqrtDiff.slovom}) : 2 = ${fmt(b)} ${edN}.`);
    } else {
      const pN = chislom(p);
      const a = (pN + sqrtDiff.chislo) / 2;
      const b = (pN - sqrtDiff.chislo) / 2;
      setAB(null, null, a, b);
      shagi.push(`Стороны: a ≈ ${fmtNum(a)} ${edN}, b ≈ ${fmtNum(b)} ${edN}.`);
    }
  } else if (para === 'Sd') {
    const S = v1; const d = v2;
    const d2 = umn(d, d);
    const twoS = umn(D2, S);
    const diff2 = minus(d2, twoS);
    if (sravnit(diff2, D0) < 0) {
      return { oshibka: `Такого прямоугольника нет: при диагонали ${fmt(d)} ${edN} самая большая площадь – у квадрата: ${fmt(delit(d2, D2))} ${edN}², а указано ${fmt(S)} ${edN}².` };
    }
    const sum2 = plus(d2, twoS);
    const sqrtSum = zapisatKoren(sum2);
    const sqrtDiff = zapisatKoren(diff2);
    SQ = S; SN = chislom(S);
    dQ = d; dN = chislom(d); dKoren = { slovom: fmt(d), znak: '=', chislo: dN, tochnoe: true, drob: d, korenStr: fmt(d) };
    shagi.push(`Найдём (a + b)² = d² + 2 · S = ${fmt(d)}² + 2 · ${fmt(S)} = ${fmt(sum2)}.`);
    shagi.push(`Найдём (a − b)² = d² − 2 · S = ${fmt(d)}² − 2 · ${fmt(S)} = ${fmt(diff2)}.`);
    if (sqrtSum.tochnoe && sqrtDiff.tochnoe) {
      const a = delit(plus(sqrtSum.drob, sqrtDiff.drob), D2);
      const b = delit(minus(sqrtSum.drob, sqrtDiff.drob), D2);
      PQ = umn(D2, sqrtSum.drob); PN = chislom(PQ);
      setAB(a, b);
      shagi.push(`Сумма сторон: a + b = ${sqrtSum.slovom} ${edN}. Периметр: P = 2 · ${sqrtSum.slovom} = ${fmt(PQ)} ${edN}.`);
      shagi.push(`Разность сторон: a − b = ${sqrtDiff.slovom} ${edN}.`);
      shagi.push(`Стороны: a = (${sqrtSum.slovom} + ${sqrtDiff.slovom}) : 2 = ${fmt(a)} ${edN}, b = (${sqrtSum.slovom} − ${sqrtDiff.slovom}) : 2 = ${fmt(b)} ${edN}.`);
    } else {
      const a = (sqrtSum.chislo + sqrtDiff.chislo) / 2;
      const b = (sqrtSum.chislo - sqrtDiff.chislo) / 2;
      PN = 2 * sqrtSum.chislo;
      setAB(null, null, a, b);
      shagi.push(`Сумма сторон: a + b = ${sqrtSum.tochnoe ? sqrtSum.slovom : `√${fmt(sum2)} ≈ ${sqrtSum.slovom}`} ${edN}.`);
      shagi.push(`Периметр: P = 2 · (a + b) ≈ ${fmtNum(PN)} ${edN}.`);
      shagi.push(`Разность сторон: a − b = ${sqrtDiff.tochnoe ? sqrtDiff.slovom : `√${fmt(diff2)} ≈ ${sqrtDiff.slovom}`} ${edN}.`);
      shagi.push(`Стороны: a ≈ ${fmtNum(a)} ${edN}, b ≈ ${fmtNum(b)} ${edN}.`);
    }
  }

  const aRes = zapisatVel(aQ, aN);
  const bRes = zapisatVel(bQ, bN);
  const PRes = zapisatVel(PQ, PN);
  const SRes = zapisatVel(SQ, SN);
  const dRes = dKoren ?? { slovom: fmtNum(dN), znak: '≈', chislo: dN, tochnoe: false, drob: null, korenStr: fmtNum(dN) };

  // Для безопасности: квадрат считается частным случаем прямоугольника
  const kvadrat = Math.abs(aN - bN) < 1e-9;
  const perevody = perevodPloshchadi(SN, ed);

  // Упорядочим для чертежа: не мутируя a, b в ответе
  return {
    oshibka: null,
    ed,
    edN,
    nach,
    kvadrat,
    a: aRes,
    b: bRes,
    P: PRes,
    S: SRes,
    d: dRes,
    shagi,
    perevody,
    risunok: {
      a: aN,
      b: bN,
      aText: `a = ${aRes.slovom} ${edN}`,
      bText: `b = ${bRes.slovom} ${edN}`,
      dText: `d ${dRes.znak} ${dRes.slovom} ${edN}`,
      nach,
    },
  };
}

/**
 * SVG-чертёж прямоугольника по размерам с подписями и прямым углом.
 * При nach=true рисуется клетчатый прямоугольник (площадь видна по клеткам).
 */
export function chertyozhPryamoug({ a, b, aText, bText, dText, nach = false, showD = true }) {
  const W = 340;
  const H = 220;
  const padL = 56;
  const padR = 26;
  const padT = 26;
  const padB = 42;
  const maxW = W - padL - padR;
  const maxH = H - padT - padB;

  const isCell = nach && Number.isInteger(a) && Number.isInteger(b) && a > 0 && b > 0 && a <= 18 && b <= 14;
  let rw, rh;
  if (a >= b) {
    const k = Math.min(maxW / a, maxH / b);
    rw = Math.max(48, a * k);
    rh = Math.max(36, b * k);
  } else {
    const k = Math.min(maxW / a, maxH / b);
    rw = Math.max(36, a * k);
    rh = Math.max(48, b * k);
  }
  const x = padL + (maxW - rw) / 2;
  const y = padT + (maxH - rh) / 2;

  let vnutri = '';
  if (isCell) {
    const cw = rw / a;
    const ch = rh / b;
    for (let i = 1; i < a; i++) {
      vnutri += `<line x1="${(x + i * cw).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + i * cw).toFixed(1)}" y2="${(y + rh).toFixed(1)}" stroke="#6c8eb5" stroke-width="1"/>`;
    }
    for (let j = 1; j < b; j++) {
      vnutri += `<line x1="${x.toFixed(1)}" y1="${(y + j * ch).toFixed(1)}" x2="${(x + rw).toFixed(1)}" y2="${(y + j * ch).toFixed(1)}" stroke="#6c8eb5" stroke-width="1"/>`;
    }
  } else if (showD && !nach) {
    vnutri += `<line x1="${x.toFixed(1)}" y1="${(y + rh).toFixed(1)}" x2="${(x + rw).toFixed(1)}" y2="${y.toFixed(1)}" stroke="#b30062" stroke-width="2" stroke-dasharray="6 4"/>`;
    const mx = x + rw / 2;
    const my = y + rh / 2;
    const ang = -Math.atan2(rh, rw) * (180 / Math.PI);
    vnutri += `<text x="${mx.toFixed(1)}" y="${(my - 7).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#b30062" transform="rotate(${ang.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)})">${esc(dText)}</text>`;
  }

  // Символ прямого угла в левом нижнем углу
  const u = Math.min(12, rw * 0.25, rh * 0.25);
  const ugol = `<path d="M${(x + u).toFixed(1)} ${(y + rh).toFixed(1)}v${(-u).toFixed(1)}h${(-u).toFixed(1)}" fill="none" stroke="#121212" stroke-width="1.5"/>`;

  // Подписи сторон
  const podA = `<text x="${(x + rw / 2).toFixed(1)}" y="${(y + rh + 22).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#121212">${esc(aText)}</text>`;
  const podB = `<text x="${(x - 10).toFixed(1)}" y="${(y + rh / 2 + 5).toFixed(1)}" text-anchor="end" font-size="14" font-weight="700" fill="#121212">${esc(bText)}</text>`;
  const versh = nach ? '' : `<text x="${(x - 7).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="end" font-size="12" font-weight="700" fill="#555">A</text><text x="${(x + rw + 6).toFixed(1)}" y="${(y - 6).toFixed(1)}" font-size="12" font-weight="700" fill="#555">B</text><text x="${(x + rw + 6).toFixed(1)}" y="${(y + rh + 14).toFixed(1)}" font-size="12" font-weight="700" fill="#555">C</text><text x="${(x - 7).toFixed(1)}" y="${(y + rh + 14).toFixed(1)}" text-anchor="end" font-size="12" font-weight="700" fill="#555">D</text>`;
  const kletInfo = isCell ? `<text x="${(x + rw / 2).toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" font-size="12" fill="#444">${a * b} кл. (${a} × ${b})</text>` : '';

  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Прямоугольник ${esc(aText)}, ${esc(bText)}">` +
    `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${isCell ? '#fff8d6' : '#fff3c9'}" stroke="#121212" stroke-width="2.2"/>` +
    vnutri + ugol + podA + podB + versh + kletInfo +
    `</svg>`;
}

/** Привести число из BigInt-дроби к удобной строке с «,» и пробелами тысяч. */
export { fmt, fmtNum, abs };

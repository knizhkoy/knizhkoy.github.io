// Движок калькулятора вкладов: все денежные расчёты в копейках (BigInt), без накопления ошибок округления.

export const KEY_RATE_DEFAULT = '14,00';
export const KEY_RATE_DATE = '30.12.2026';
export const ASV_LIMIT = '1 400 000 ₽';

const KOPECKS = 100n;
const DEN_DAYS = 365n * 366n; // 133590: делится без остатка и на 365, и на 366

/** Деление BigInt с округлением до ближайшего целого (половина вверх). */
export function divRound(num, den) {
  if (den === 0n) throw new Error('Деление на ноль');
  const neg = (num < 0n) !== (den < 0n);
  const a = num < 0n ? -num : num;
  const b = den < 0n ? -den : den;
  const q = (a * 2n + b) / (b * 2n);
  return neg ? -q : q;
}

/** Разобрать положительное или нулевое число (рубли) в копейки BigInt. */
export function parseMoney(raw) {
  if (raw === null || raw === undefined) return { ok: false, error: 'Введите сумму.' };
  const s = String(raw).trim().replace(/[\s\u00a0]/g, '').replace(/[−–—]/g, '-').replace(/,/g, '.');
  if (!s) return { ok: false, error: 'Введите сумму.' };
  if (s.startsWith('-')) return { ok: false, error: 'Сумма не может быть отрицательной.' };
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2 || !/^\d+(\.\d+)?$/.test(parts[0]) || !/^\d+(\.\d+)?$/.test(parts[1])) {
      return { ok: false, error: 'Непонятная сумма. Пример: 100000 или 1500,50.' };
    }
    const r1 = parseDecimal(parts[0]);
    const r2 = parseDecimal(parts[1]);
    if (!r1.ok || !r2.ok || r2.n === 0n) return { ok: false, error: 'Проверьте дробь в сумме.' };
    return { ok: true, value: divRound(r1.n * r2.d * KOPECKS, r1.d * r2.n) };
  }
  const dec = parseDecimal(s);
  if (!dec.ok) return { ok: false, error: 'Непонятная сумма. Введите число, например 100000.' };
  if (dec.n > 10n ** 15n * dec.d) return { ok: false, error: 'Слишком большая сумма (максимум 10¹⁵ ₽).' };
  return { ok: true, value: divRound(dec.n * KOPECKS, dec.d) };
}

/** Разобрать неотрицательную десятичную или обыкновенную дробь в { n, d } (BigInt). */
export function parseDecimal(raw) {
  const s = String(raw).trim().replace(/[\s\u00a0]/g, '').replace(/[−–—]/g, '-').replace(/,/g, '.');
  if (!s || s.startsWith('-')) return { ok: false };
  if (s.includes('/')) {
    const p = s.split('/');
    if (p.length !== 2) return { ok: false };
    const a = parseDecimal(p[0]);
    const b = parseDecimal(p[1]);
    if (!a.ok || !b.ok || b.n === 0n) return { ok: false };
    return { ok: true, n: a.n * b.d, d: a.d * b.n };
  }
  const m = s.match(/^(\d+)(?:\.(\d+))?$/);
  if (!m) return { ok: false };
  const intPart = m[1];
  const fracPart = m[2] ?? '';
  const d = 10n ** BigInt(fracPart.length);
  const n = BigInt(intPart + fracPart);
  return { ok: true, n, d };
}

/** Разобрать годовую ставку (%) в { n, d } (BigInt). */
export function parseRate(raw) {
  if (raw === null || raw === undefined) return { ok: false, error: 'Введите ставку.' };
  const s = String(raw).trim().replace(/%$/g, '').trim();
  if (!s) return { ok: false, error: 'Введите ставку.' };
  if (/^[−–—-]/.test(s)) return { ok: false, error: 'Ставка не может быть отрицательной.' };
  const dec = parseDecimal(s);
  if (!dec.ok) return { ok: false, error: 'Непонятная ставка. Пример: 14,5.' };
  if (dec.n > 1000n * dec.d) return { ok: false, error: 'Ставка должна быть от 0 до 1000 %.' };
  return { ok: true, n: dec.n, d: dec.d };
}

/** Разобрать целое положительное число (срок). */
export function parseIntPos(raw, max = 36500) {
  const s = String(raw ?? '').trim().replace(/[\s\u00a0]/g, '').replace(/[−–—]/g, '-');
  if (!/^\d+$/.test(s)) return { ok: false, error: 'Введите целое положительное число.' };
  const v = Number(s);
  if (v < 1 || v > max) return { ok: false, error: `Введите число от 1 до ${max}.` };
  return { ok: true, value: v };
}

/* ---------- Даты (UTC, без проблем с летним временем) ---------- */
export function isLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

export function daysInYear(y) {
  return isLeapYear(y) ? 366 : 365;
}

export function daysInMonth(y, m) {
  if (m === 2) return isLeapYear(y) ? 29 : 28;
  return [4, 6, 9, 11].includes(m) ? 30 : 31;
}

export function parseDate(str) {
  const m = String(str ?? '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo)) return null;
  return { y, m: mo, d };
}

export function dateToUtcMs(dt) {
  return Date.UTC(dt.y, dt.m - 1, dt.d);
}

export function utcMsToDate(ms) {
  const d = new Date(ms);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
}

export function addDays(dt, n) {
  return utcMsToDate(dateToUtcMs(dt) + n * 86400000);
}

export function diffDays(d1, d2) {
  return Math.round((dateToUtcMs(d2) - dateToUtcMs(d1)) / 86400000);
}

export function addMonths(dt, n) {
  const total = (dt.y * 12 + (dt.m - 1)) + n;
  const y = Math.floor(total / 12);
  const m = (total % 12) + 1;
  const d = Math.min(dt.d, daysInMonth(y, m));
  return { y, m, d };
}

export function formatDate(dt) {
  const p = (x) => String(x).padStart(2, '0');
  return `${p(dt.d)}.${p(dt.m)}.${dt.y}`;
}

export function formatDateIso(dt) {
  const p = (x) => String(x).padStart(2, '0');
  return `${dt.y}-${p(dt.m)}-${p(dt.d)}`;
}

/* ---------- Форматирование ---------- */
export function formatRub(kop, withSign = true) {
  const neg = kop < 0n;
  const a = neg ? -kop : kop;
  const rub = a / 100n;
  const c = a % 100n;
  const rubStr = rub.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const sign = neg ? '−' : '';
  const body = c === 0n ? rubStr : `${rubStr},${String(c).padStart(2, '0')}`;
  return withSign ? `${sign}${body}\u00a0₽` : `${sign}${body}`;
}

export function formatRubExact(kop) {
  const neg = kop < 0n;
  const a = neg ? -kop : kop;
  const rub = a / 100n;
  const c = a % 100n;
  const rubStr = rub.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return `${neg ? '−' : ''}${rubStr},${String(c).padStart(2, '0')}\u00a0₽`;
}

export function formatPct(val, digits = 2) {
  return `${Number(val).toFixed(digits).replace('.', ',')}\u00a0%`;
}

/* ---------- Основной расчёт вклада ---------- */
/**
 * Точный расчёт вклада по дням в копейках (BigInt).
 * Внутри каждого периода начисления проценты копятся со знаменателем DEN_DAYS * 100 * r.d,
 * округление до копейки происходит только в момент выплаты или капитализации.
 */
export function calcVklad(opts = {}) {
  const pSum = parseMoney(opts.summa ?? '100000');
  if (!pSum.ok) return { error: pSum.error };
  const pRate = parseRate(opts.stavka ?? '14');
  if (!pRate.ok) return { error: pRate.error };
  const pPop = opts.popolnenie === undefined || String(opts.popolnenie).trim() === ''
    ? { ok: true, value: 0n }
    : parseMoney(opts.popolnenie);
  if (!pPop.ok) return { error: `Пополнение: ${pPop.error}` };

  const start = parseDate(opts.dataStart ?? '2026-01-01');
  if (!start) return { error: 'Проверьте дату открытия.' };

  const ed = opts.ed ?? 'mes';
  let end;
  if (ed === 'daty') {
    end = parseDate(opts.dataEnd);
    if (!end) return { error: 'Проверьте дату закрытия.' };
    if (diffDays(start, end) < 1) return { error: 'Дата закрытия должна быть позже даты открытия.' };
    if (diffDays(start, end) > 36500) return { error: 'Срок не должен превышать 100 лет.' };
  } else if (ed === 'dni') {
    const pD = parseIntPos(opts.srok, 36500);
    if (!pD.ok) return { error: `Срок: ${pD.error}` };
    end = addDays(start, pD.value);
  } else if (ed === 'gody') {
    const pG = parseIntPos(opts.srok, 50);
    if (!pG.ok) return { error: `Срок: ${pG.error}` };
    end = addMonths(start, pG.value * 12);
  } else {
    const pM = parseIntPos(opts.srok, 600);
    if (!pM.ok) return { error: `Срок: ${pM.error}` };
    end = addMonths(start, pM.value);
  }

  const totalDays = diffDays(start, end);
  if (totalDays > 36500) return { error: 'Срок не должен превышать 100 лет.' };

  const nach = opts.nachislenie ?? 'mes'; // 'konec' | 'mes' | 'kvartal' | 'den'
  const kap = Boolean(opts.kap);
  const principal = pSum.value;
  const pop = pPop.value;

  // Ключевые даты: начисления и пополнения
  const paySet = new Set();
  const popSet = new Set();
  const snapList = []; // границы месяцев для таблицы

  if (nach === 'mes') {
    for (let m = 1; ; m++) {
      const dt = addMonths(start, m);
      if (diffDays(dt, end) <= 0) break;
      paySet.add(formatDateIso(dt));
    }
  } else if (nach === 'kvartal') {
    for (let m = 3; ; m += 3) {
      const dt = addMonths(start, m);
      if (diffDays(dt, end) <= 0) break;
      paySet.add(formatDateIso(dt));
    }
  }
  paySet.add(formatDateIso(end));

  // Пополнения каждый месяц (кроме даты закрытия)
  if (pop > 0n) {
    for (let m = 1; ; m++) {
      const dt = addMonths(start, m);
      if (diffDays(dt, end) <= 0) break;
      popSet.add(formatDateIso(dt));
    }
  }

  // Даты строк таблицы (помесячно)
  const snapMap = new Map();
  for (let m = 1; ; m++) {
    const dt = addMonths(start, m);
    if (diffDays(dt, end) <= 0) break;
    snapMap.set(formatDateIso(dt), m);
  }
  const endIso = formatDateIso(end);
  if (!snapMap.has(endIso)) snapMap.set(endIso, snapMap.size + 1);

  const scaleDen = DEN_DAYS * 100n * pRate.d;
  let balance = principal;
  let totalDeposits = principal;
  let totalInterest = 0n;
  let totalPaidOut = 0n;
  let accruedNum = 0n;
  let weightedBalanceSum = 0n; // для эффективной ставки при пополнениях

  // Переменные текущего месяца таблицы
  let monthInterest = 0n;
  let monthPop = 0n;
  let monthAccruedPrev = 0n;

  let cur = start;
  for (let day = 1; day <= totalDays; day++) {
    cur = addDays(cur, 1);
    const iso = formatDateIso(cur);
    const mult = isLeapYear(cur.y) ? 365n : 366n; // DEN_DAYS / daysInYear

    weightedBalanceSum += totalDeposits;
    accruedNum += balance * pRate.n * mult;

    const isPayDay = nach === 'den' || paySet.has(iso);
    if (isPayDay) {
      const payout = divRound(accruedNum, scaleDen);
      accruedNum = 0n;
      totalInterest += payout;
      monthInterest += payout;
      if (kap) {
        balance += payout;
      } else {
        totalPaidOut += payout;
      }
    }

    if (popSet.has(iso)) {
      balance += pop;
      totalDeposits += pop;
      monthPop += pop;
    }

    if (snapMap.has(iso)) {
      const approxUnpaid = divRound(accruedNum, scaleDen);
      const dispInterest = monthInterest + (isPayDay ? 0n : approxUnpaid - monthAccruedPrev);
      monthAccruedPrev = isPayDay ? 0n : approxUnpaid;
      snapList.push({
        mes: snapMap.get(iso),
        date: formatDate(cur),
        nachisleno: monthInterest > 0n ? monthInterest : dispInterest,
        popolnenie: monthPop,
        ostatok: balance,
        vyplaceno: totalPaidOut,
      });
      monthInterest = 0n;
      monthPop = 0n;
    }
  }

  // Эффективная годовая ставка
  let effStavka = 0;
  if (totalDays > 0 && weightedBalanceSum > 0n) {
    const avgBal = Number(weightedBalanceSum) / totalDays;
    if (avgBal > 0) {
      effStavka = (Number(totalInterest) / avgBal) * (365 / totalDays) * 100;
    }
  }

  return {
    summa: principal,
    vneseno: totalDeposits,
    nachisleno: totalInterest,
    vKonce: balance,
    vyplaceno: totalPaidOut,
    itogoSVyplatami: balance + totalPaidOut,
    effStavka,
    dney: totalDays,
    dataStart: formatDate(start),
    dataEnd: formatDate(end),
    kap,
    nach,
    table: snapList,
  };
}

/* ---------- Второй помощник: «Накопить к дате» ---------- */
export function calcNakopit({ cel, srok, ed = 'mes', stavka, kap = true } = {}) {
  const pCel = parseMoney(cel ?? '300000');
  if (!pCel.ok) return { error: pCel.error };
  const pRate = parseRate(stavka ?? '14');
  if (!pRate.ok) return { error: pRate.error };
  const months = ed === 'gody'
    ? parseIntPos(srok, 50)
    : parseIntPos(srok, 600);
  if (!months.ok) return { error: `Срок: ${months.error}` };
  const m = ed === 'gody' ? months.value * 12 : months.value;
  if (pCel.value === 0n) return { vMesyac: 0n, vneseno: 0n, nachisleno: 0n, vKonce: 0n, months: m };

  // Считаем по месяцам (без дней), точный BigInt бинарным поиском
  const sim = (pmt) => {
    let bal = 0n;
    let totalInt = 0n;
    let accrued = 0n;
    const den = 1200n * pRate.d;
    for (let i = 1; i <= m; i++) {
      // Вносим в начале каждого месяца
      bal += pmt;
      accrued += bal * pRate.n;
      const intr = divRound(accrued, den);
      accrued = 0n;
      totalInt += intr;
      if (kap) bal += intr;
    }
    return { vKonce: kap ? bal : bal + totalInt, nachisleno: totalInt, vneseno: pmt * BigInt(m) };
  };

  let lo = 0n;
  let hi = pCel.value;
  while (lo < hi) {
    const mid = (lo + hi) / 2n;
    if (sim(mid).vKonce >= pCel.value) hi = mid;
    else lo = mid + 1n;
  }
  const res = sim(lo);
  return { vMesyac: lo, vneseno: res.vneseno, nachisleno: res.nachisleno, vKonce: res.vKonce, months: m };
}

/* ---------- Третий помощник: простые и сложные проценты по годам ---------- */
export function calcSravnenie({ summa, gody, stavka } = {}) {
  const pSum = parseMoney(summa ?? '100000');
  if (!pSum.ok) return { error: pSum.error };
  const pRate = parseRate(stavka ?? '14');
  if (!pRate.ok) return { error: pRate.error };
  const pG = parseIntPos(gody ?? '5', 40);
  if (!pG.ok) return { error: `Срок: ${pG.error}` };

  const P = pSum.value;
  const rows = [];
  let compBal = P;
  const den12 = 1200n * pRate.d;

  for (let y = 1; y <= pG.value; y++) {
    // Простые проценты: P * r * y / 100
    const simpleInt = divRound(P * pRate.n * BigInt(y), 100n * pRate.d);
    const simpleTotal = P + simpleInt;

    // Сложные проценты: ежемесячная капитализация
    for (let m = 1; m <= 12; m++) {
      const intr = divRound(compBal * pRate.n, den12);
      compBal += intr;
    }
    const compInt = compBal - P;
    rows.push({
      god: y,
      prostoy: simpleTotal,
      prostoyInt: simpleInt,
      slozhnyy: compBal,
      slozhnyyInt: compInt,
      raznica: compBal - simpleTotal,
    });
  }
  return { summa: P, rows };
}

/* ---------- Четвёртый помощник: налог с процентов по вкладам ---------- */
export function calcNalog({ dohod, klyuch } = {}) {
  const pDoh = parseMoney(dohod ?? '250000');
  if (!pDoh.ok) return { error: pDoh.error };
  const pK = parseRate(klyuch ?? KEY_RATE_DEFAULT);
  if (!pK.ok) return { error: pK.error };

  // Необлагаемая сумма = 1 000 000 ₽ * максимальная ключевая ставка года
  const neobl = divRound(100000000n * pK.n, 100n * pK.d); // 1 000 000 * 100 коп
  const baza = pDoh.value > neobl ? pDoh.value - neobl : 0n;
  const porog = 240000000n; // 2 400 000 ₽ в копейках

  const d13 = baza > porog ? porog : baza;
  const d15 = baza > porog ? baza - porog : 0n;
  const nalog13 = divRound(d13 * 13n, 100n);
  const nalog15 = divRound(d15 * 15n, 100n);
  const nalog = nalog13 + nalog15;

  return {
    dohod: pDoh.value,
    neobl,
    baza,
    d13,
    d15,
    nalog13,
    nalog15,
    nalog,
    chistyy: pDoh.value - nalog,
  };
}

/** Правило 72: примерное число лет для удвоения суммы. */
export function pravilo72(stavka) {
  const r = parseRate(stavka);
  if (!r.ok || r.n === 0n) return null;
  const rateNum = Number(r.n) / Number(r.d);
  return 72 / rateNum;
}

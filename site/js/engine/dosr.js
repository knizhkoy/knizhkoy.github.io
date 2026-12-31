// Движок калькулятора досрочного погашения кредита.
// Деньги считаются в копейках BigInt, проценты – по календарным дням (365 / 366).

import { chislo, chislom } from './schet.js';

const MS_DAY = 86400000;

/** Целое число дней от 1970-01-01 (UTC). */
export const dayNum = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / MS_DAY);

/** Разбор даты «ДД.ММ.ГГГГ» или «ГГГГ-ММ-ДД» в dayNum; при ошибке null. */
export function parseDate(str) {
  const s = String(str ?? '').trim();
  let m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  let y; let mo; let d;
  if (m) {
    d = Number(m[1]); mo = Number(m[2]); y = Number(m[3]);
  } else {
    m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
    if (!m) return null;
    y = Number(m[1]); mo = Number(m[2]); d = Number(m[3]);
  }
  if (y < 1970 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dayNum(y, mo, d);
}

/** dayNum → { y, m, d }. */
export function fromDay(dn) {
  const dt = new Date(dn * MS_DAY);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

/** dayNum → «ДД.ММ.ГГГГ». */
export function fmtDate(dn) {
  const { y, m, d } = fromDay(dn);
  return `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}`;
}

/** dayNum → «ГГГГ-ММ-ДД» для input[type=date]. */
export function isoDate(dn) {
  const { y, m, d } = fromDay(dn);
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Високосный год? */
export const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** Количество дней в году. */
export const daysInYear = (y) => (isLeap(y) ? 366n : 365n);

/** Прибавить k месяцев к дате dayNum с сохранением числа дня (или последний день месяца). */
export function addMonths(dn, k) {
  const { y, m, d } = fromDay(dn);
  const total = y * 12 + (m - 1) + k;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const maxD = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return dayNum(ny, nm, Math.min(d, maxD));
}

/** Сумма в рублях (строка) → копейки BigInt; при ошибке null. */
export function toKop(str) {
  const s = String(str ?? '').trim().replace(/[\s\u00a0]/g, '');
  if (!s) return null;
  const f = chislo(s);
  if (!f || f[0] < 0n) return null;
  const num = f[0] * 100n;
  const den = f[1];
  return (num * 2n + den) / (2n * den);
}

/** Ставка в процентах годовых (строка) → точная дробь [ch, zn] (доля, например 18 % = [18, 100]). */
export function toRate(str) {
  const s = String(str ?? '').trim().replace(/[\s\u00a0%]/g, '');
  if (!s) return null;
  const f = chislo(s);
  if (!f || f[0] < 0n) return null;
  return [f[0], f[1] * 100n];
}

/** Копейки BigInt → «1 234 567,89» (неразрывный пробел между разрядами). */
export function fmtKop(kop, withCents = true) {
  const neg = kop < 0n;
  const v = (neg ? -kop : kop) + (withCents ? 0n : 50n); // без копеек – с округлением
  const rub = v / 100n;
  const c = v % 100n;
  const rubS = String(rub).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  if (!withCents || c === 0n) return `${neg ? '−' : ''}${rubS}`;
  return `${neg ? '−' : ''}${rubS},${String(c).padStart(2, '0')}`;
}

/** Копейки BigInt → «1 234 567,89 руб.». */
export function fmtRub(kop, withCents = true) {
  return `${fmtKop(kop, withCents)}\u00a0руб.`;
}

/** Русское окончание для числа: plural(3, 'месяц', 'месяца', 'месяцев'). */
export function plural(n, one, two, five) {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
}

/** Округление деления BigInt (num >= 0, den > 0) до ближайшего целого. */
export const divRound = (num, den) => (num * 2n + den) / (2n * den);

/** Начисленные проценты (копейки BigInt) с даты d1 (не включительно) по d2 (включительно). */
export function accrueInterest(ostatokKop, rate, d1, d2) {
  if (ostatokKop <= 0n || d2 <= d1 || rate[0] <= 0n) return 0n;
  let total = 0n;
  let cur = d1;
  while (cur < d2) {
    const { y } = fromDay(cur + 1);
    const endOfYear = dayNum(y, 12, 31);
    const segEnd = endOfYear < d2 ? endOfYear : d2;
    const days = BigInt(segEnd - cur);
    const diy = daysInYear(y);
    total += divRound(ostatokKop * rate[0] * days, rate[1] * diy);
    cur = segEnd;
  }
  return total;
}

/** Расчёт аннуитетного платежа (копейки BigInt) по остатку, ставке и числу месяцев. */
export function calcAnnuityPayment(ostatokKop, rate, months) {
  if (months <= 0) return ostatokKop;
  if (ostatokKop <= 0n) return 0n;
  if (rate[0] === 0n) return (ostatokKop + BigInt(months) - 1n) / BigInt(months);
  const r = chislom(rate) / 12;
  const k = Math.pow(1 + r, -months);
  const p = (Number(ostatokKop) * r) / (1 - k);
  return BigInt(Math.max(1, Math.round(p)));
}

/** Оценка оставшегося срока (месяцев) по остатку, ставке и известному ежемесячному платежу. */
export function calcTermFromPayment(ostatokKop, rate, pmtKop) {
  if (ostatokKop <= 0n || pmtKop <= 0n) return 0;
  if (rate[0] === 0n) return Number((ostatokKop + pmtKop - 1n) / pmtKop);
  const r = chislom(rate) / 12;
  const minPmt = Number(ostatokKop) * r;
  const p = Number(pmtKop);
  if (p <= minPmt * 1.0001) return null; // платёж не покрывает проценты
  const n = -Math.log(1 - (Number(ostatokKop) * r) / p) / Math.log(1 + r);
  return Math.max(1, Math.ceil(n));
}

/**
 * Основной расчёт графика погашения с досрочными платежами.
 * @param {object} p
 * @param {bigint} p.ostatok - остаток долга в копейках
 * @param {[bigint, bigint]} p.rate - годовая ставка как дробь [ch, zn]
 * @param {number} p.firstDate - dayNum первого (следующего) платежа
 * @param {number} [p.srokMes] - оставшийся срок в месяцах
 * @param {bigint} [p.platKop] - заданный ежемесячный платёж (для ann)
 * @param {'ann'|'diff'} [p.vid='ann'] - вид платежей
 * @param {Array<{date:number, summa:bigint, rezh:'srok'|'plat'}>} [p.razovye=[]] - разовые досрочные
 * @param {{summa:bigint, rezh:'srok'|'plat', startDate?:number}} [p.ezhem] - ежемесячные досрочные
 * @param {{summa:bigint, rezh:'srok'|'plat', startDate?:number}} [p.godovye] - ежегодные досрочные
 * @param {boolean} [p.pereplatRazn=false] - третий путь «срок или платёж»: разницу между старым и новым платежом снова вносить досрочно
 * @param {number} [p.maxMes=600] - ограничение числа месяцев расчёта
 */
export function rasschitatGrafik(p) {
  const ostatok0 = BigInt(p.ostatok);
  const rate = p.rate;
  const vid = p.vid === 'diff' ? 'diff' : 'ann';
  const firstDate = p.firstDate;
  const maxMes = p.maxMes ?? 600;

  if (ostatok0 <= 0n) {
    return { oshibka: 'Остаток долга должен быть больше нуля.' };
  }
  if (rate[0] < 0n || rate[1] <= 0n) {
    return { oshibka: 'Ставка не может быть отрицательной.' };
  }
  if (firstDate === null || firstDate === undefined || Number.isNaN(firstDate)) {
    return { oshibka: 'Укажите верную дату следующего платежа.' };
  }

  let srok = p.srokMes ? Math.trunc(p.srokMes) : 0;
  let basePmt = p.platKop ? BigInt(p.platKop) : 0n;

  if (vid === 'ann') {
    if (basePmt > 0n) {
      const est = calcTermFromPayment(ostatok0, rate, basePmt);
      if (est === null) return { oshibka: 'Платёж меньше ежемесячных процентов – долг не закроется.' };
      if (!srok) srok = est;
    } else if (srok > 0) {
      basePmt = calcAnnuityPayment(ostatok0, rate, srok);
    } else {
      return { oshibka: 'Укажите оставшийся срок или ежемесячный платёж.' };
    }
  } else {
    if (srok <= 0) return { oshibka: 'Для убывающих платежей укажите оставшийся срок.' };
    basePmt = divRound(ostatok0, BigInt(srok));
  }
  if (srok > maxMes) srok = maxMes;

  const origStart = addMonths(firstDate, -1);
  // Сортируем разовые досрочные
  const razMap = new Map();
  for (const r of p.razovye ?? []) {
    if (!r || !r.summa || r.summa <= 0n || r.date === null || r.date === undefined) continue;
    const key = Math.max(origStart, r.date);
    if (!razMap.has(key)) razMap.set(key, []);
    razMap.get(key).push({ summa: BigInt(r.summa), rezh: r.rezh === 'plat' ? 'plat' : 'srok' });
  }

  const ezhem = p.ezhem && p.ezhem.summa > 0n
    ? { summa: BigInt(p.ezhem.summa), rezh: p.ezhem.rezh === 'plat' ? 'plat' : 'srok', startDate: p.ezhem.startDate ?? firstDate }
    : null;
  const godovye = p.godovye && p.godovye.summa > 0n
    ? { summa: BigInt(p.godovye.summa), rezh: p.godovye.rezh === 'plat' ? 'plat' : 'srok', startDate: p.godovye.startDate ?? firstDate }
    : null;

  const godDates = new Set();
  if (godovye) {
    for (let y = 0; y <= Math.ceil(maxMes / 12) + 1; y++) {
      godDates.add(addMonths(godovye.startDate, y * 12));
    }
  }

  let ostatok = ostatok0;
  let lastDate = origStart;
  let curPmt = vid === 'ann' ? basePmt : divRound(ostatok0, BigInt(srok));
  const origPmt = curPmt;
  let totalProc = 0n;
  let totalTelo = 0n;
  let totalDosr = 0n;
  let nakopProc = 0n;
  const rows = [];

  // Собираем даты платежей и разовых досрочных по шагам месяцев
  for (let m = 0; m < maxMes && ostatok > 0n; m++) {
    const payDate = addMonths(firstDate, m);
    const ostMes = Math.max(1, srok - m);

    // Обрабатываем разовые досрочные между lastDate и payDate (строго до payDate)
    const midDates = [...razMap.keys()].filter((d) => d > lastDate && d < payDate).sort((a, b) => a - b);
    for (const md of midDates) {
      const pr = accrueInterest(ostatok, rate, lastDate, md);
      nakopProc += pr;
      lastDate = md;
      for (const ev of razMap.get(md)) {
        if (ostatok <= 0n) break;
        const dosr = ev.summa >= ostatok ? ostatok : ev.summa;
        ostatok -= dosr;
        totalTelo += dosr;
        totalDosr += dosr;
        // Если долг полностью погашен досрочно
        if (ostatok === 0n) {
          totalProc += nakopProc;
          rows.push({
            nomer: rows.length + 1,
            date: md,
            dateStr: fmtDate(md),
            platezh: dosr + nakopProc,
            telo: dosr,
            proc: nakopProc,
            dosr,
            ostatok: 0n,
            tip: 'dosr',
          });
          nakopProc = 0n;
          break;
        }
        rows.push({
          nomer: rows.length + 1,
          date: md,
          dateStr: fmtDate(md),
          platezh: dosr,
          telo: dosr,
          proc: 0n,
          dosr,
          ostatok,
          tip: 'dosr',
        });
        if (ev.rezh === 'plat') {
          curPmt = vid === 'ann'
            ? calcAnnuityPayment(ostatok, rate, ostMes)
            : divRound(ostatok, BigInt(ostMes));
        }
      }
      razMap.delete(md);
    }
    if (ostatok <= 0n) break;

    // Начисляем проценты до даты регулярного платежа
    const pr = accrueInterest(ostatok, rate, lastDate, payDate);
    nakopProc += pr;
    lastDate = payDate;

    // Обычный ежемесячный платёж
    let telo;
    let proc = nakopProc;
    let dosr = 0n;
    const isLastPlanned = m === srok - 1;
    if (vid === 'ann') {
      const target = curPmt > proc ? curPmt : proc;
      telo = target - proc;
    } else {
      telo = curPmt;
    }
    // Последний платёж или остаток меньше расчётного тела – гасим в ноль
    if (telo >= ostatok || isLastPlanned) {
      telo = ostatok;
    }
    ostatok -= telo;
    totalProc += proc;
    totalTelo += telo;
    nakopProc = 0n;

    // Собираем все досрочные на дату регулярного платежа
    const evsToday = [];
    if (razMap.has(payDate)) {
      evsToday.push(...razMap.get(payDate));
      razMap.delete(payDate);
    }
    if (ezhem && payDate >= ezhem.startDate) {
      evsToday.push({ summa: ezhem.summa, rezh: ezhem.rezh });
    }
    if (godovye && godDates.has(payDate)) {
      evsToday.push({ summa: godovye.summa, rezh: godovye.rezh });
    }
    // Третий путь: разницу между старым и новым обязательным платежом вносим досрочно
    if (p.pereplatRazn && vid === 'ann' && origPmt > curPmt) {
      evsToday.push({ summa: origPmt - curPmt, rezh: 'plat' });
    }

    let recalcPlat = false;
    for (const ev of evsToday) {
      if (ostatok <= 0n) break;
      const dSum = ev.summa >= ostatok ? ostatok : ev.summa;
      ostatok -= dSum;
      totalTelo += dSum;
      totalDosr += dSum;
      dosr += dSum;
      if (ev.rezh === 'plat') recalcPlat = true;
    }

    if (ostatok > 0n && recalcPlat) {
      const remAfter = Math.max(1, srok - m - 1);
      curPmt = vid === 'ann'
        ? calcAnnuityPayment(ostatok, rate, remAfter)
        : divRound(ostatok, BigInt(remAfter));
    }

    rows.push({
      nomer: rows.length + 1,
      date: payDate,
      dateStr: fmtDate(payDate),
      platezh: telo + proc + dosr,
      telo,
      proc,
      dosr,
      ostatok,
      tip: 'reg',
    });
  }

  const endDate = rows.length ? rows[rows.length - 1].date : firstDate;
  const mesyacev = rows.filter((r) => r.tip === 'reg').length || rows.length;

  return {
    oshibka: null,
    rows,
    totalProc,
    totalTelo,
    totalDosr,
    vsego: totalTelo + totalProc,
    firstPmt: rows.length ? rows[0].platezh : 0n,
    origPmt,
    lastPmt: curPmt,
    endDate,
    endDateStr: fmtDate(endDate),
    mesyacev,
    zakrytoVNol: ostatok === 0n,
  };
}

/** Сравнение базового графика и графика с досрочными платежами. */
export function sravnitSDosrochnymi(params) {
  const bez = rasschitatGrafik({ ...params, razovye: [], ezhem: null, godovye: null, pereplatRazn: false });
  if (bez.oshibka) return { oshibka: bez.oshibka };
  const s = rasschitatGrafik(params);
  if (s.oshibka) return { oshibka: s.oshibka };
  const ekonomiya = bez.totalProc > s.totalProc ? bez.totalProc - s.totalProc : 0n;
  const mesRanee = Math.max(0, bez.mesyacev - s.mesyacev);
  return {
    oshibka: null,
    bez,
    s,
    ekonomiya,
    mesRanee,
  };
}

/**
 * Помощник 2 «Срок или платёж»: одна сумма тремя путями.
 * 1) меньше срок; 2) меньше платёж; 3) меньше платёж, но разницу снова вносить досрочно.
 */
export function sravnitSrokIliPlat(params, summaKop) {
  const bez = rasschitatGrafik({ ...params, razovye: [], ezhem: null, godovye: null, pereplatRazn: false });
  if (bez.oshibka) return { oshibka: bez.oshibka };
  const d = BigInt(summaKop);
  if (d <= 0n) return { oshibka: 'Укажите сумму досрочного платежа больше нуля.' };

  const raz = [{ date: params.firstDate, summa: d, rezh: 'srok' }];
  const srok = rasschitatGrafik({ ...params, razovye: raz, ezhem: null, godovye: null, pereplatRazn: false });
  const plat = rasschitatGrafik({ ...params, razovye: [{ date: params.firstDate, summa: d, rezh: 'plat' }], ezhem: null, godovye: null, pereplatRazn: false });
  const tret = rasschitatGrafik({ ...params, razovye: [{ date: params.firstDate, summa: d, rezh: 'plat' }], ezhem: null, godovye: null, pereplatRazn: true });

  return {
    oshibka: null,
    bez,
    srok,
    plat,
    tret,
    ekSrok: bez.totalProc - srok.totalProc,
    ekPlat: bez.totalProc - plat.totalProc,
    ekTret: bez.totalProc - tret.totalProc,
  };
}

/**
 * Помощник 3 «Сколько доплачивать, чтобы закрыть к дате».
 * Подбор ежемесячной доплаты (копейки BigInt) бинарным поиском.
 */
export function skolkoDoplachivat(params, targetDate) {
  const bez = rasschitatGrafik({ ...params, razovye: [], ezhem: null, godovye: null, pereplatRazn: false });
  if (bez.oshibka) return { oshibka: bez.oshibka };
  if (targetDate === null || targetDate === undefined) return { oshibka: 'Укажите целевую дату.' };
  if (targetDate < params.firstDate) return { oshibka: 'Дата закрытия должна быть не раньше следующего платежа.' };
  if (bez.endDate <= targetDate) {
    return { oshibka: null, doplata: 0n, bez, nov: bez, uzheUspet: true };
  }

  let lo = 0n;
  let hi = BigInt(params.ostatok);
  let best = hi;
  for (let i = 0; i < 48 && lo <= hi; i++) {
    const mid = (lo + hi) / 2n;
    const g = rasschitatGrafik({
      ...params,
      razovye: [],
      ezhem: { summa: mid, rezh: 'srok', startDate: params.firstDate },
      godovye: null,
      pereplatRazn: false,
    });
    if (!g.oshibka && g.endDate <= targetDate) {
      best = mid;
      hi = mid - 1n;
    } else {
      lo = mid + 1n;
    }
  }
  // Округляем вверх до целого рубля для удобства
  const bestRub = ((best + 99n) / 100n) * 100n;
  const nov = rasschitatGrafik({
    ...params,
    razovye: [],
    ezhem: { summa: bestRub, rezh: 'srok', startDate: params.firstDate },
    godovye: null,
    pereplatRazn: false,
  });
  return {
    oshibka: null,
    doplata: bestRub,
    bez,
    nov,
    ekonomiya: bez.totalProc > nov.totalProc ? bez.totalProc - nov.totalProc : 0n,
    uzheUspet: false,
  };
}

/**
 * Помощник 4 «Погасить или положить на вклад».
 * Сравнение на горизонте (по умолчанию 12 месяцев) без советов – только числа.
 */
export function pogasitIliVklad(summaKop, kreditRate, vkladRate, nalogProcent) {
  const s = BigInt(summaKop);
  if (s <= 0n) return { oshibka: 'Укажите сумму больше нуля.' };
  const kr = chislom(kreditRate);
  const vk = chislom(vkladRate);
  const nal = Math.max(0, Math.min(100, chislom(nalogProcent)));

  const chistVkladRate = vk * (1 - nal);
  const ekonomKreditYear = divRound(s * kreditRate[0], kreditRate[1]);
  const dohodVkladGross = divRound(s * vkladRate[0], vkladRate[1]);
  const nalogSum = divRound(dohodVkladGross * nalogProcent[0], nalogProcent[1]);
  const dohodVkladNet = dohodVkladGross - nalogSum;
  const razn = dohodVkladNet - ekonomKreditYear;

  return {
    oshibka: null,
    ekonomKreditYear,
    dohodVkladGross,
    nalogSum,
    dohodVkladNet,
    chistVkladPct: chistVkladRate * 100,
    kreditPct: kr * 100,
    vkladPct: vk * 100,
    nalogPct: nal * 100,
    razn,
    chtoVygodnee: razn > 0n ? 'vklad' : razn < 0n ? 'kredit' : 'ravno',
  };
}

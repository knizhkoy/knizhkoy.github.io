// Движок расчёта декретных (255-ФЗ): деньги только в копейках BigInt, без float-ошибок в суммах.
import {
  BAZY_KOP,
  DATA_OBNOVLENIYA,
  MROT_KOP,
  ROZHDENIE_KOP,
  SROKI_BIR,
  UHOD_MIN_FIKS_KOP,
} from './dekret-slova.js';

export { DATA_OBNOVLENIYA, BAZY_KOP, MROT_KOP, ROZHDENIE_KOP, SROKI_BIR, UHOD_MIN_FIKS_KOP };

const NBSP = '\u00a0';

/** Целочисленное деление с математическим округлением (half-up) для неотрицательных BigInt. */
export function delOkrugl(ch, zn) {
  if (zn <= 0n) throw new Error('Знаменатель должен быть больше нуля');
  if (ch < 0n) return -delOkrugl(-ch, zn);
  return (ch * 2n + zn) / (2n * zn);
}

/** Високосный ли год по григорианскому календарю. */
export const visokosnyy = (god) => (god % 4 === 0 && god % 100 !== 0) || god % 400 === 0;

/** Число календарных дней в году. */
export const dneyVGodu = (god) => (visokosnyy(god) ? 366 : 365);

/** Разбор строки суммы в копейки (BigInt). Допускает пробелы, запятую/точку, «руб.». */
export function razborDeneg(t) {
  const s = String(t ?? '')
    .trim()
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, '')
    .replace(/руб\.?$/i, '')
    .replace(/₽$/, '')
    .replace(/[−–\u2014]/g, '-');
  if (s === '') return null;
  if (!/^-?\d+(?:[.,]\d+)?$/.test(s)) return null;
  const znak = s.startsWith('-') ? -1n : 1n;
  const bez = znak < 0n ? s.slice(1) : s;
  const [cel, dr = ''] = bez.split(/[.,]/);
  if (cel.length > 12) return null;
  const kopStr = (dr + '00').slice(0, 2);
  let kop = BigInt(cel) * 100n + BigInt(kopStr);
  if (dr.length > 2 && Number(dr[2]) >= 5) kop += 1n;
  return znak * kop;
}

/** Разбор целого неотрицательного числа дней. */
export function razborDney(t) {
  const s = String(t ?? '').trim().replace(/\s+/g, '');
  if (s === '') return 0;
  if (!/^\d{1,4}$/.test(s)) return null;
  return Number(s);
}

/** Разбор коэффициента (например, районного коэффициента 1,2). Возвращает целое в тысячных (1200n) или null. */
export function razborKoef(t) {
  const s = String(t ?? '').trim().replace(/\s+/g, '').replace(',', '.');
  if (s === '') return 1000n;
  if (!/^\d+(?:\.\d{1,3})?$/.test(s)) return null;
  const [c, d = ''] = s.split('.');
  const v = BigInt(c) * 1000n + BigInt((d + '000').slice(0, 3));
  if (v < 1000n || v > 3000n) return null;
  return v;
}

/** Разбор даты «ДД.ММ.ГГГГ» или «ГГГГ-ММ-ДД» в UTC Date. */
export function razborDaty(t) {
  const s = String(t ?? '').trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  let y, mo, d;
  if (m) {
    y = Number(m[1]);
    mo = Number(m[2]);
    d = Number(m[3]);
  } else {
    m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
    if (!m) return null;
    d = Number(m[1]);
    mo = Number(m[2]);
    y = Number(m[3]);
  }
  if (y < 2015 || y > 2035 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

/** Форматирование UTC Date как «31.12.2026». */
export function formatDaty(dt) {
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  return `${d}.${m}.${dt.getUTCFullYear()}`;
}

/** Форматирование UTC Date как «2026-12-31» для <input type="date">. */
export function formatIso(dt) {
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${m}-${d}`;
}

const MESYACY_ROD = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

/** Форматирование UTC Date как «31 декабря 2026». */
export function formatDatySlovom(dt) {
  return `${dt.getUTCDate()}${NBSP}${MESYACY_ROD[dt.getUTCMonth()]}${NBSP}${dt.getUTCFullYear()}`;
}

/** Сдвиг UTC Date на n календарных дней. */
export function dobavitDni(dt, n) {
  const r = new Date(dt.getTime());
  r.setUTCDate(r.getUTCDate() + n);
  return r;
}

/** Сдвиг UTC Date на n месяцев (с защитой от конца месяца). */
export function dobavitMesyacy(dt, n) {
  const y = dt.getUTCFullYear();
  const m = dt.getUTCMonth() + n;
  const d = dt.getUTCDate();
  const target = new Date(Date.UTC(y, m, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target;
}

/** Разделение разрядов целого числа неразрывным пробелом. */
export function tysyachi(str) {
  return str.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** Форматирование копеек как «124 702,20 руб.» (без лишней точки). */
export function formatRub(kop, sRub = true) {
  if (kop === null || kop === undefined) return 'не утверждено';
  const znak = kop < 0n ? '−' : '';
  const abs = kop < 0n ? -kop : kop;
  const rub = abs / 100n;
  const k = abs % 100n;
  const body = `${znak}${tysyachi(String(rub))},${String(k).padStart(2, '0')}`;
  return sRub ? `${body}${NBSP}руб.` : body;
}

/** Форматирование копеек без «00», если сумма целая. */
export function formatRubKratko(kop) {
  if (kop === null || kop === undefined) return 'не утверждено';
  const znak = kop < 0n ? '−' : '';
  const abs = kop < 0n ? -kop : kop;
  const rub = abs / 100n;
  const k = abs % 100n;
  if (k === 0n) return `${znak}${tysyachi(String(rub))}${NBSP}руб.`;
  return `${znak}${tysyachi(String(rub))},${String(k).padStart(2, '0')}${NBSP}руб.`;
}

/** Склонение слова по числу: sklon(5, 'день', 'дня', 'дней') → 'дней'. */
export function sklon(n, one, two, five) {
  const m = Math.abs(n) % 100;
  const d = m % 10;
  if (m > 10 && m < 20) return five;
  if (d > 1 && d < 5) return two;
  if (d === 1) return one;
  return five;
}

/** Сумма дней и предельная база для двух выбранных лет. */
export function bazaDlyaLeta(god) {
  return BAZY_KOP[god] ?? null;
}

/**
 * Помощник 1: расчёт пособия по беременности и родам (БиР).
 * opts:
 *   dataNachala: Date | string
 *   god1, god2: number (необязательно; по умолчанию два предыдущих года)
 *   dohod1Kop, dohod2Kop: BigInt (копейки)
 *   isklDni: number (исключаемые дни)
 *   dniOtpuska: 140 | 156 | 194
 *   stazhMenshe6: boolean
 *   rkTys: BigInt (районный коэффициент в тысячных, 1000n = 1,0)
 *   mrotKop: BigInt (необязательно; по умолчанию по году начала отпуска)
 */
export function calcBir(opts) {
  const dt = opts.dataNachala instanceof Date ? opts.dataNachala : razborDaty(opts.dataNachala);
  if (!dt) return { oshibka: 'Укажите корректную дату начала отпуска (например, 15.01.2027).' };

  const godNachala = dt.getUTCFullYear();
  const god1 = opts.god1 ?? godNachala - 2;
  const god2 = opts.god2 ?? godNachala - 1;
  const dniOtpuska = Number(opts.dniOtpuska ?? 140);
  if (![140, 156, 194].includes(dniOtpuska)) {
    return { oshibka: 'Выберите продолжительность отпуска: 140, 156 или 194 дня.' };
  }

  const dohod1Kop = opts.dohod1Kop ?? 0n;
  const dohod2Kop = opts.dohod2Kop ?? 0n;
  if (dohod1Kop < 0n || dohod2Kop < 0n) {
    return { oshibka: 'Заработок не может быть отрицательным.' };
  }

  const isklDni = Number(opts.isklDni ?? 0);
  if (!Number.isInteger(isklDni) || isklDni < 0) {
    return { oshibka: 'Число исключаемых дней должно быть целым и не меньше нуля.' };
  }

  const vsegoDney = dneyVGodu(god1) + dneyVGodu(god2);
  if (isklDni >= vsegoDney) {
    return { oshibka: `Исключаемых дней не может быть ${isklDni} или больше: в выбранных годах всего ${vsegoDney}.` };
  }

  const rkTys = opts.rkTys ?? 1000n;
  const stazhMenshe6 = Boolean(opts.stazhMenshe6);
  const mrotBazKop = opts.mrotKop ?? MROT_KOP[godNachala] ?? MROT_KOP[2027];
  const mrotRK = delOkrugl(mrotBazKop * rkTys, 1000n);

  const baza1 = BAZY_KOP[god1];
  const baza2 = BAZY_KOP[god2];
  if (!baza1 || !baza2) {
    return { oshibka: `Для ${god1} и ${god2} годов нет сохранённой предельной базы.` };
  }

  // Максимум СДЗ считается по годам расчётного периода для года начала отпуска
  // (база двух предыдущих лет к году начала отпуска / 730)
  const stdG1 = godNachala - 2;
  const stdG2 = godNachala - 1;
  const maxBaza1 = BAZY_KOP[stdG1] ?? baza1;
  const maxBaza2 = BAZY_KOP[stdG2] ?? baza2;
  const sdzMaxKop = delOkrugl(maxBaza1 + maxBaza2, 730n);
  const sdzMinKop = delOkrugl(mrotRK * 24n, 730n);

  const uchen1Kop = dohod1Kop > baza1 ? baza1 : dohod1Kop;
  const uchen2Kop = dohod2Kop > baza2 ? baza2 : dohod2Kop;
  const summaUchenKop = uchen1Kop + uchen2Kop;
  const dniRasch = vsegoDney - isklDni;

  const sdzFaktKop = delOkrugl(summaUchenKop, BigInt(dniRasch));
  const dniBig = BigInt(dniOtpuska);

  let sdzItogKop;
  let prichina;
  if (stazhMenshe6) {
    sdzItogKop = sdzMinKop;
    prichina = 'mrot_stazh';
  } else if (sdzFaktKop < sdzMinKop) {
    sdzItogKop = sdzMinKop;
    prichina = 'min';
  } else if (sdzFaktKop > sdzMaxKop) {
    sdzItogKop = sdzMaxKop;
    prichina = 'max';
  } else {
    sdzItogKop = sdzFaktKop;
    prichina = 'fakt';
  }

  const summaKop = sdzItogKop * dniBig;
  const minSummaKop = sdzMinKop * dniBig;
  const maxSummaKop = sdzMaxKop * dniBig;
  const konets = dobavitDni(dt, dniOtpuska - 1);

  const shagi = [];
  shagi.push(
    `Расчётный период: ${god1} (${dneyVGodu(god1)} ${sklon(dneyVGodu(god1), 'день', 'дня', 'дней')}) и ${god2} (${dneyVGodu(god2)} ${sklon(dneyVGodu(god2), 'день', 'дня', 'дней')}), всего ${vsegoDney}.`,
  );
  if (isklDni > 0) {
    shagi.push(`Вычитаем исключаемые дни: ${vsegoDney} − ${isklDni} = ${dniRasch}.`);
  }
  shagi.push(
    `Заработок за ${god1} год с учётом предела ${formatRubKratko(baza1)}: ${formatRub(uchen1Kop)}`,
  );
  shagi.push(
    `Заработок за ${god2} год с учётом предела ${formatRubKratko(baza2)}: ${formatRub(uchen2Kop)}`,
  );
  shagi.push(
    `Фактический средний дневной заработок: (${formatRub(uchen1Kop, false)} + ${formatRub(uchen2Kop, false)}) : ${dniRasch} ≈ ${formatRub(sdzFaktKop)}`,
  );
  shagi.push(
    `Нижняя граница по МРОТ (${formatRubKratko(mrotRK)}): ${formatRubKratko(mrotRK, false)} · 24 : 730 ≈ ${formatRub(sdzMinKop)}`,
  );
  shagi.push(
    `Верхняя граница по базам ${stdG1} и ${stdG2} годов: (${formatRubKratko(maxBaza1, false)} + ${formatRubKratko(maxBaza2, false)}) : 730 ≈ ${formatRub(sdzMaxKop)}`,
  );
  if (prichina === 'mrot_stazh') {
    shagi.push(`Стаж меньше 6 месяцев, поэтому берём расчёт по МРОТ: ${formatRub(sdzItogKop)} в день.`);
  } else if (prichina === 'min') {
    shagi.push(`Фактический средний ниже минимального, поэтому берём ${formatRub(sdzItogKop)} в день.`);
  } else if (prichina === 'max') {
    shagi.push(`Фактический средний выше максимального, поэтому ограничиваем суммой ${formatRub(sdzItogKop)} в день.`);
  } else {
    shagi.push(`Средний заработок укладывается в границы: берём ${formatRub(sdzItogKop)} в день.`);
  }
  shagi.push(`Итого за ${dniOtpuska} ${sklon(dniOtpuska, 'день', 'дня', 'дней')}: ${formatRub(sdzItogKop, false)} · ${dniOtpuska} = ${formatRub(summaKop)}`);

  return {
    oshibka: null,
    godNachala,
    god1,
    god2,
    dataNachala: dt,
    dataKonca: konets,
    dniOtpuska,
    vsegoDney,
    isklDni,
    dniRasch,
    baza1,
    baza2,
    dohod1Kop,
    dohod2Kop,
    uchen1Kop,
    uchen2Kop,
    summaUchenKop,
    mrotBazKop,
    mrotRK,
    sdzFaktKop,
    sdzMinKop,
    sdzMaxKop,
    sdzItogKop,
    prichina,
    summaKop,
    minSummaKop,
    maxSummaKop,
    ogranichen1: dohod1Kop > baza1,
    ogranichen2: dohod2Kop > baza2,
    shagi,
  };
}

/** Помощник 2: сравнение замены лет с обычными годами. */
export function calcZamena({ dataNachala, dohodStd1Kop, dohodStd2Kop, isklStd = 0, altGod1, altGod2, dohodAlt1Kop, dohodAlt2Kop, isklAlt = 0, dniOtpuska = 140, rkTys = 1000n, mrotKop }) {
  const std = calcBir({
    dataNachala,
    dohod1Kop: dohodStd1Kop,
    dohod2Kop: dohodStd2Kop,
    isklDni: isklStd,
    dniOtpuska,
    rkTys,
    mrotKop,
  });
  if (std.oshibka) return { oshibka: std.oshibka };
  const alt = calcBir({
    dataNachala,
    god1: Number(altGod1),
    god2: Number(altGod2),
    dohod1Kop: dohodAlt1Kop,
    dohod2Kop: dohodAlt2Kop,
    isklDni: isklAlt,
    dniOtpuska,
    rkTys,
    mrotKop,
  });
  if (alt.oshibka) return { oshibka: alt.oshibka };
  const raznicaKop = alt.summaKop - std.summaKop;
  return {
    oshibka: null,
    std,
    alt,
    raznicaKop,
    vygodno: raznicaKop > 0n,
  };
}

/** Помощник 3: ежемесячное пособие по уходу за ребёнком до 1,5 лет (40 %). */
export function calcUhod({ god = 2027, dohod1Kop, dohod2Kop, isklDni = 0, rkTys = 1000n, fiksMinKop = null, mrotKop = null }) {
  const g = Number(god);
  if (![2026, 2027].includes(g)) return { oshibka: 'Выберите 2026 или 2027 год.' };
  if (dohod1Kop < 0n || dohod2Kop < 0n) return { oshibka: 'Заработок не может быть отрицательным.' };
  const god1 = g - 2;
  const god2 = g - 1;
  const vsegoDney = dneyVGodu(god1) + dneyVGodu(god2);
  if (!Number.isInteger(isklDni) || isklDni < 0 || isklDni >= vsegoDney) {
    return { oshibka: `Исключаемых дней должно быть от 0 до ${vsegoDney - 1}.` };
  }
  const baza1 = BAZY_KOP[god1];
  const baza2 = BAZY_KOP[god2];
  const uchen1 = dohod1Kop > baza1 ? baza1 : dohod1Kop;
  const uchen2 = dohod2Kop > baza2 ? baza2 : dohod2Kop;
  const dniRasch = vsegoDney - isklDni;
  const sdzFakt = delOkrugl(uchen1 + uchen2, BigInt(dniRasch));
  const sdzMax = delOkrugl(baza1 + baza2, 730n);

  // 40 % от СДЗ × 30,4 = СДЗ × 304 × 4 / 1000
  const faktMesKop = delOkrugl(sdzFakt * 304n * 4n, 100n);
  const maxMesKop = delOkrugl(sdzMax * 304n * 4n, 100n);

  const mrotBaz = mrotKop ?? MROT_KOP[g];
  const mrotMinKop = delOkrugl(mrotBaz * 4n * rkTys, 10000n);
  const fiksBaz = fiksMinKop ?? UHOD_MIN_FIKS_KOP[g];
  const fiksRK = fiksBaz !== null ? delOkrugl(fiksBaz * rkTys, 1000n) : null;
  const minMesKop = fiksRK !== null && fiksRK > mrotMinKop ? fiksRK : mrotMinKop;

  let itogMesKop;
  let prichina;
  if (faktMesKop < minMesKop) {
    itogMesKop = minMesKop;
    prichina = 'min';
  } else if (faktMesKop > maxMesKop) {
    itogMesKop = maxMesKop;
    prichina = 'max';
  } else {
    itogMesKop = faktMesKop;
    prichina = 'fakt';
  }

  return {
    oshibka: null,
    god: g,
    god1,
    god2,
    dniRasch,
    sdzFaktKop: sdzFakt,
    sdzMaxKop: sdzMax,
    faktMesKop,
    minMesKop,
    mrotMinKop,
    fiksMinKop: fiksRK,
    maxMesKop,
    itogMesKop,
    prichina,
  };
}

/** Помощник 4: расчёт дат отпуска по предполагаемой дате родов (ПДР). */
export function calcDaty({ pdr, dniOtpuska = 140 }) {
  const dt = pdr instanceof Date ? pdr : razborDaty(pdr);
  if (!dt) return { oshibka: 'Укажите корректную предполагаемую дату родов.' };
  const srok = SROKI_BIR.find((x) => x.dni === Number(dniOtpuska)) ?? SROKI_BIR[0];
  const nachalo = dobavitDni(dt, -srok.doRodov);
  const konets = dobavitDni(dt, srok.posleRodov - 1);
  const krayniySrok = dobavitMesyacy(konets, 6);
  const uhodNachalo = dobavitDni(konets, 1);
  return {
    oshibka: null,
    pdr: dt,
    srok,
    nachalo,
    konets,
    uhodNachalo,
    krayniySrok,
  };
}

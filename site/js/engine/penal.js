// Движок расчёта пеней по налогам и страховым взносам (ст. 75 НК РФ).
// Точная арифметика на BigInt без потерь точности на промежуточных шагах.
import { KLYUCHEVYE_STAVKI, MORATORIY_2022, PRAZDNIKI_RF, PROVERENO } from './penal-slova.js';

const MS_DAY = 86400000;
const NBSP = '\u00a0';

/** Проверка високосного года. */
export const visokosnyy = (god) => (god % 4 === 0 && god % 100 !== 0) || god % 400 === 0;

/** Парсинг даты 'YYYY-MM-DD' или 'DD.MM.YYYY' в UTC-полночь (ms). */
export function parseData(s) {
  if (!s) return null;
  const t = String(s).trim();
  let y;
  let m;
  let d;
  let match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (match) {
    y = Number(match[1]);
    m = Number(match[2]);
    d = Number(match[3]);
  } else {
    match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t);
    if (!match) return null;
    d = Number(match[1]);
    m = Number(match[2]);
    y = Number(match[3]);
  }
  if (y < 2000 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt.getTime();
}

/** Формат UTC-ms -> 'YYYY-MM-DD'. */
export function msToIso(ms) {
  const dt = new Date(ms);
  const y = String(dt.getUTCFullYear());
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Формат 'YYYY-MM-DD' или ms -> 'DD.MM.YYYY'. */
export function fmtDateRu(val) {
  const ms = typeof val === 'number' ? val : parseData(val);
  if (ms === null) return '';
  const dt = new Date(ms);
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const y = String(dt.getUTCFullYear());
  return `${d}.${m}.${y}`;
}

/** Добавление календарных дней. */
export const addDays = (ms, n) => ms + n * MS_DAY;

/** Разность дней (b - a). */
export const diffDays = (a, b) => Math.round((b - a) / MS_DAY);

/** Проверка, является ли день выходным (сб/вс) или федеральным праздником РФ. */
export function vyhodnoy(ms) {
  const dt = new Date(ms);
  const dow = dt.getUTCDay();
  if (dow === 0 || dow === 6) return true;
  const mmdd = `${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
  return PRAZDNIKI_RF.includes(mmdd);
}

/** Перенос срока уплаты с выходного или праздника на ближайший рабочий день (п. 7 ст. 6.1 НК РФ). */
export function sdvigSroka(iso) {
  const ms0 = parseData(iso);
  if (ms0 === null) return null;
  let ms = ms0;
  let sdvinut = false;
  while (vyhodnoy(ms)) {
    ms = addDays(ms, 1);
    sdvinut = true;
  }
  return { ishodnyy: msToIso(ms0), fakt: msToIso(ms), sdvinut, dneySdviga: diffDays(ms0, ms) };
}

/** Разбор суммы денег из строки (поддержка пробелов, запятой, точки). Возвращает копейки (BigInt) или null. */
export function parseSumma(val) {
  if (val === null || val === undefined) return null;
  const s = String(val)
    .trim()
    .replace(/[\s\u00a0]+/g, '')
    .replace(',', '.');
  if (!s || !/^\d+(?:\.\d{1,2})?$/.test(s)) return null;
  const [rub, kop = ''] = s.split('.');
  const kop2 = (kop + '00').slice(0, 2);
  if (rub.length > 13) return null;
  return BigInt(rub) * 100n + BigInt(kop2);
}

/** Разбор ставки (%) в базисные пункты (1% = 100 б.п., 14,25% = 1425n). */
export function parseStavkaBp(val) {
  if (val === null || val === undefined) return null;
  const s = String(val)
    .trim()
    .replace(/[\s\u00a0%]+/g, '')
    .replace(',', '.');
  if (!s || !/^\d+(?:\.\d{1,2})?$/.test(s)) return null;
  const [cel, dr = ''] = s.split('.');
  const dr2 = (dr + '00').slice(0, 2);
  const bp = BigInt(cel) * 100n + BigInt(dr2);
  if (bp < 0n || bp > 10000n) return null;
  return bp;
}

/** Разделение разрядов неразрывным пробелом. */
export function tysyachi(str) {
  return String(str).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** Формат копеек (BigInt) в '1 234,56 руб.' (без второй точки!). */
export function fmtRub(kopeek) {
  const neg = kopeek < 0n;
  const abs = neg ? -kopeek : kopeek;
  const r = abs / 100n;
  const k = String(abs % 100n).padStart(2, '0');
  return `${neg ? '−' : ''}${tysyachi(r.toString())},${k}${NBSP}руб.`;
}

/** Формат ставки в базисных пунктах (1425n -> '14,25%'). */
export function fmtStavkaBp(bp) {
  const c = bp / 100n;
  const d = String(bp % 100n).padStart(2, '0');
  return `${c},${d}%`;
}

/** Склонение слова "день". */
export function sklonDney(n) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return `${n}${NBSP}дней`;
  if (b === 1) return `${n}${NBSP}день`;
  if (b >= 2 && b <= 4) return `${n}${NBSP}дня`;
  return `${n}${NBSP}дней`;
}

const gcd = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a || 1n;
};

/** Сокращение дроби [num, den]. */
export function sokr(num, den = 1n) {
  if (den < 0n) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return [num / g, den / g];
}

/** Сложение двух дробей. */
export const addFrac = ([a, b], [c, d]) => sokr(a * d + c * b, b * d);

/** Округление дроби до ближайшего целого (математическое: 0,5 вверх). */
export function roundHalfUp(num, den) {
  const neg = num < 0n;
  const a = neg ? -num : num;
  const q = a / den;
  const r = a % den;
  const res = r * 2n >= den ? q + 1n : q;
  return neg ? -res : res;
}

const STAVKI_MS = KLYUCHEVYE_STAVKI.map((x) => ({
  ms: parseData(x.s),
  bp: parseStavkaBp(String(x.stavka)),
  stavka: x.stavka,
  s: x.s,
}));

const POSLEDNYAYA_STAVKA_MS = parseData('2026-12-31');
const MOR_START = parseData(MORATORIY_2022.s);
const MOR_END = parseData(MORATORIY_2022.po);
const ORG_TEMP1_START = parseData('2022-03-09');
const ORG_TEMP1_END = parseData('2024-12-31');
const ORG_TEMP2_START = parseData('2025-01-01');
const ORG_TEMP2_END = parseData('2027-12-31');

/** Получить действующую ключевую ставку ЦБ РФ (в б.п.) на указанный день (ms). */
export function stavkaNaDen(ms, novayaStavkaBp = null) {
  if (novayaStavkaBp !== null && ms > POSLEDNYAYA_STAVKA_MS) {
    return novayaStavkaBp;
  }
  let res = STAVKI_MS[0].bp;
  for (let i = 0; i < STAVKI_MS.length; i++) {
    if (STAVKI_MS[i].ms <= ms) res = STAVKI_MS[i].bp;
    else break;
  }
  return res;
}

/**
 * Знаменатель доли ключевой ставки (300 или 150) на конкретный день просрочки.
 * dayIndex: порядковый номер дня просрочки (1, 2, ...).
 * kto: 'fiz' | 'ip' | 'org'.
 */
export function znamenatelDoli(kto, ms, dayIndex) {
  if (kto === 'fiz' || kto === 'ip') return 300n;
  // Организации:
  if (ms >= ORG_TEMP1_START && ms <= ORG_TEMP1_END) {
    return 300n; // временный порядок 2022–2024 гг.
  }
  if (ms >= ORG_TEMP2_START && ms <= ORG_TEMP2_END) {
    if (dayIndex <= 30) return 300n;
    if (dayIndex <= 90) return 150n;
    return 300n; // п. 5.1 ст. 75 НК РФ (продлён на 2027 год Законом № 363-ФЗ)
  }
  // Обычный порядок (до 09.03.2022 и с 2028 года, если не продлят):
  return dayIndex <= 30 ? 300n : 150n;
}

/**
 * Основной расчёт пеней по ст. 75 НК РФ.
 * @param {object} opts
 * @param {string} opts.kto - 'fiz' | 'ip' | 'org'
 * @param {string|number|bigint} opts.summa - сумма налога (руб. или копейки при bigint)
 * @param {string} opts.srok - установленный срок уплаты ('YYYY-MM-DD' или 'DD.MM.YYYY')
 * @param {string} opts.oplata - дата оплаты ('YYYY-MM-DD' или 'DD.MM.YYYY')
 * @param {boolean} [opts.sdvig=true] - переносить срок с выходного/праздника по ст. 6.1 НК РФ
 * @param {boolean} [opts.moratoriy=true] - учитывать мораторий 2022 года (ПП № 497)
 * @param {string|number|null} [opts.novayaStavka=null] - ставка после 31.12.2026 (%)
 * @param {Array<{data: string, summa: string|number|bigint}>} [opts.platezhi=[]] - частичные оплаты (до 8)
 */
export function raschetPeney(opts) {
  const kto = opts.kto === 'org' ? 'org' : opts.kto === 'ip' ? 'ip' : 'fiz';
  const dolgKop = typeof opts.summa === 'bigint' ? opts.summa : parseSumma(opts.summa);
  if (dolgKop === null || dolgKop <= 0n) {
    return { ok: false, oshibka: 'Укажите сумму налога больше нуля.' };
  }

  const srokIshMs = parseData(opts.srok);
  const oplataMs = parseData(opts.oplata);
  if (srokIshMs === null || oplataMs === null) {
    return { ok: false, oshibka: 'Укажите корректные даты срока и оплаты.' };
  }

  const sdvig = opts.sdvig !== false ? sdvigSroka(msToIso(srokIshMs)) : { ishodnyy: msToIso(srokIshMs), fakt: msToIso(srokIshMs), sdvinut: false, dneySdviga: 0 };
  const srokMs = parseData(sdvig.fakt);

  if (oplataMs <= srokMs) {
    return {
      ok: true,
      kto,
      dolgKop,
      srokIsh: sdvig.ishodnyy,
      srokFakt: sdvig.fakt,
      sdvinut: sdvig.sdvinut,
      oplata: msToIso(oplataMs),
      dneyVsego: 0,
      dneyMoratoriy: 0,
      otrezki: [],
      itogExact: [0n, 1n],
      itogKop: 0n,
      summaOtrezkovKop: 0n,
      ostatokKop: 0n,
      ispolzovanaNovayaStavka: false,
      shagi: [
        sdvig.sdvinut
          ? `Срок уплаты ${fmtDateRu(sdvig.ishodnyy)} выпал на выходной или праздник, поэтому по п. 7 ст. 6.1 НК РФ перенесён на ${fmtDateRu(sdvig.fakt)}.`
          : `Срок уплаты: ${fmtDateRu(sdvig.fakt)}.`,
        `Оплата проведена ${fmtDateRu(oplataMs)} – не позднее срока уплаты. Просрочки нет, пени = 0,00${NBSP}руб.`,
      ],
    };
  }

  const novayaStavkaBp =
    opts.novayaStavka !== null && opts.novayaStavka !== undefined && String(opts.novayaStavka).trim() !== ''
      ? parseStavkaBp(opts.novayaStavka)
      : null;

  // Разбор частичных оплат (максимум 8, только даты внутри периода просрочки, отсортированные по дате)
  const platezhiRaw = Array.isArray(opts.platezhi) ? opts.platezhi.slice(0, 8) : [];
  const platezhi = [];
  for (const p of platezhiRaw) {
    if (!p || !p.data || p.summa === undefined || p.summa === '') continue;
    const pMs = parseData(p.data);
    const pKop = typeof p.summa === 'bigint' ? p.summa : parseSumma(p.summa);
    if (pMs !== null && pKop !== null && pKop > 0n) {
      platezhi.push({ ms: pMs, kop: pKop });
    }
  }
  platezhi.sort((a, b) => a.ms - b.ms);

  // Начальный остаток (если были оплаты в день срока или раньше, вычитаем их сразу)
  let tekDolg = dolgKop;
  const platPoDnyam = new Map();
  for (const p of platezhi) {
    if (p.ms <= srokMs) {
      tekDolg = tekDolg > p.kop ? tekDolg - p.kop : 0n;
    } else if (p.ms <= oplataMs) {
      // День оплаты входит по старому остатку, уменьшение наступает со следующего дня
      platPoDnyam.set(p.ms, (platPoDnyam.get(p.ms) || 0n) + p.kop);
    }
  }

  const uchetMoratoriya = opts.moratoriy !== false && srokMs < MOR_START;
  const startMs = addDays(srokMs, 1);
  const dneyVsego = diffDays(startMs, oplataMs) + 1;

  if (dneyVsego > 3660) {
    return { ok: false, oshibka: 'Период просрочки слишком большой (максимум 10 лет).' };
  }

  const otrezki = [];
  let curSeg = null;
  let dneyMoratoriy = 0;
  let ispolzovanaNovayaStavka = false;
  let itogExact = [0n, 1n];

  for (let i = 1; i <= dneyVsego; i++) {
    const ms = addDays(startMs, i - 1);
    const inMor = uchetMoratoriya && ms >= MOR_START && ms <= MOR_END;
    const bp = inMor ? 0n : stavkaNaDen(ms, novayaStavkaBp);
    if (!inMor && ms > POSLEDNYAYA_STAVKA_MS) {
      ispolzovanaNovayaStavka = true;
    }
    const dolyaZnam = inMor ? 300n : znamenatelDoli(kto, ms, i);
    if (inMor) dneyMoratoriy++;

    const key = `${tekDolg}|${bp}|${dolyaZnam}|${inMor ? 1 : 0}`;
    if (curSeg && curSeg.key === key) {
      curSeg.poMs = ms;
      curSeg.dney += 1;
    } else {
      curSeg = {
        key,
        sMs: ms,
        poMs: ms,
        dney: 1,
        dolgKop: tekDolg,
        stavkaBp: bp,
        dolyaZnam,
        moratoriy: inMor,
      };
      otrezki.push(curSeg);
    }

    // Уменьшаем долг со следующего дня после частичной оплаты
    const oplV = platPoDnyam.get(ms);
    if (oplV) {
      tekDolg = tekDolg > oplV ? tekDolg - oplV : 0n;
    }
  }

  let summaOtrezkovKop = 0n;
  for (const s of otrezki) {
    // Точная дробь пени в копейках: dolgKop * stavkaBp * dney / (10000 * dolyaZnam)
    const num = s.dolgKop * s.stavkaBp * BigInt(s.dney);
    const den = 10000n * s.dolyaZnam;
    s.exact = sokr(num, den);
    s.kop = roundHalfUp(s.exact[0], s.exact[1]);
    s.s = msToIso(s.sMs);
    s.po = msToIso(s.poMs);
    delete s.key;
    delete s.sMs;
    delete s.poMs;

    itogExact = addFrac(itogExact, s.exact);
    summaOtrezkovKop += s.kop;
  }

  const itogKop = roundHalfUp(itogExact[0], itogExact[1]);
  const tochnoRavno = itogExact[1] === 1n;

  const shagi = [];
  if (sdvig.sdvinut) {
    shagi.push(`Срок уплаты ${fmtDateRu(sdvig.ishodnyy)} выпал на выходной или праздник, по п. 7 ст. 6.1 НК РФ перенесён на ${fmtDateRu(sdvig.fakt)}.`);
  } else {
    shagi.push(`Срок уплаты: ${fmtDateRu(sdvig.fakt)}.`);
  }
  shagi.push(`Просрочка начинается со следующего дня (${fmtDateRu(startMs)}) и длится по ${fmtDateRu(oplataMs)} включительно: ${sklonDney(dneyVsego)}.`);
  if (kto === 'org') {
    shagi.push('Для организаций по п. 5.1 ст. 75 НК РФ (2025–2027 гг.): 1–30 день по 1/300, 31–90 день по 1/150, с 91-го дня снова по 1/300. В период 09.03.2022–31.12.2024 действовала единая доля 1/300.');
  } else {
    shagi.push('Для физических лиц и ИП по п. 4 ст. 75 НК РФ действует доля 1/300 ключевой ставки ЦБ РФ на весь период.');
  }
  if (dneyMoratoriy > 0) {
    shagi.push(`В расчёт попали дни моратория 2022 года (${sklonDney(dneyMoratoriy)}, ПП РФ № 497): за них пени не начислены.`);
  }
  if (ispolzovanaNovayaStavka && novayaStavkaBp === null) {
    shagi.push(`После даты обновления (${PROVERENO}) взята последняя известная ставка ${fmtStavkaBp(stavkaNaDen(POSLEDNYAYA_STAVKA_MS))}.`);
  }
  shagi.push(`Итоговая сумма пеней ${tochnoRavno ? '=' : '≈'} ${fmtRub(itogKop)}`);

  return {
    ok: true,
    kto,
    dolgKop,
    srokIsh: sdvig.ishodnyy,
    srokFakt: sdvig.fakt,
    sdvinut: sdvig.sdvinut,
    oplata: msToIso(oplataMs),
    dneyVsego,
    dneyMoratoriy,
    otrezki,
    itogExact,
    itogKop,
    summaOtrezkovKop,
    tochnoRavno,
    ostatokKop: tekDolg,
    ispolzovanaNovayaStavka,
    shagi,
  };
}

/** Расчёт пеней в день и за 30 дней (помощник 4). */
export function raschetDnevnyy(summa, kto = 'fiz', stavkaPct = 14) {
  const dolgKop = typeof summa === 'bigint' ? summa : parseSumma(summa);
  const bp = parseStavkaBp(String(stavkaPct));
  if (dolgKop === null || dolgKop <= 0n || bp === null) {
    return { ok: false, oshibka: 'Введите сумму больше нуля и корректную ставку.' };
  }
  const vDen300 = sokr(dolgKop * bp, 10000n * 300n);
  const vDen150 = sokr(dolgKop * bp, 10000n * 150n);
  const den300Kop = roundHalfUp(vDen300[0], vDen300[1]);
  const den150Kop = roundHalfUp(vDen150[0], vDen150[1]);
  const mes300Kop = roundHalfUp(vDen300[0] * 30n, vDen300[1]);
  const mes150Kop = roundHalfUp(vDen150[0] * 30n, vDen150[1]);

  return {
    ok: true,
    kto,
    dolgKop,
    stavkaBp: bp,
    den300Kop,
    den150Kop,
    mes300Kop,
    mes150Kop,
    vDenExact: kto === 'org' ? vDen150 : vDen300,
  };
}

/** Сравнение суммы из требования налоговой с нашим расчётом (помощник 3). */
export function proveritTrebovanie(trebVal, raschetKop) {
  const trebKop = typeof trebVal === 'bigint' ? trebVal : parseSumma(trebVal);
  if (trebKop === null || trebKop < 0n) {
    return { ok: false, oshibka: 'Введите сумму из требования в рублях.' };
  }
  const raznicaKop = trebKop - raschetKop;
  const absRazn = raznicaKop < 0n ? -raznicaKop : raznicaKop;
  let prichiny = [];
  if (absRazn === 0n) {
    prichiny = ['Суммы полностью совпадают.'];
  } else if (raznicaKop > 0n) {
    prichiny = [
      'В требовании учтены другие налоги или прежняя недоимка на ЕНС.',
      'Деньги на единый счёт поступили позже, чем вы заплатили.',
      'Не учтён перенос срока с выходного дня или изменилась ставка.',
    ];
  } else {
    prichiny = [
      'На ЕНС была переплата или зачёт, который уменьшил отрицательное сальдо.',
      'Часть периода могла попасть под льготный порядок или отсрочку.',
      'Дата начала начисления в карточке ИФНС отличается на несколько дней.',
    ];
  }
  return { ok: true, trebKop, raschetKop, raznicaKop, prichiny };
}

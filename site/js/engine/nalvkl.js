// Движок расчёта налога на проценты по вкладам (ст. 214.2 и 224 НК РФ). Все суммы – в копейках (BigInt).
import { BAZA_LIMITA, DATA_OBNOVLENIYA, GODA, STAVKA_NEREZIDENT, STAVKA_NIZ, STAVKA_VERH } from './nalvkl-danni.js';

export { DATA_OBNOVLENIYA, GODA };

const NBSP = '\u00a0';
const absBig = (n) => (n < 0n ? -n : n);

/** Разделить целую часть на разряды неразрывным пробелом. */
export function razryady(s) {
  return String(s).replace(/\B(?=(\d{3})+$)/g, NBSP);
}

/** Копейки (BigInt) в строку «12 345,67 руб.» или «12 345 руб.». */
export function formatRub(kop, sRub = true, vsegdaKop = false) {
  const znak = kop < 0n ? '−' : '';
  const a = absBig(kop);
  const rub = a / 100n;
  const k = a % 100n;
  const rubStr = razryady(rub.toString());
  const kopStr = k > 0n || vsegdaKop ? `,${k.toString().padStart(2, '0')}` : '';
  return `${znak}${rubStr}${kopStr}${sRub ? `${NBSP}руб.` : ''}`;
}

/** Округление дроби BigInt num / den до ближайшего целого (половина вверх). */
export function okruglBig(num, den) {
  if (den <= 0n) return 0n;
  const znak = num < 0n ? -1n : 1n;
  const a = absBig(num);
  return znak * ((a * 2n + den) / (den * 2n));
}

/** Округление копеек до полных рублей (п. 6 ст. 52 НК РФ: 50 копеек и больше округляются вверх). */
export function okruglRubli(kop) {
  const rub = okruglBig(kop, 100n);
  return rub * 100n;
}

/** Разобрать строку суммы в рублях в копейки BigInt. Непонятное → null. */
export function parseRub(val) {
  const s = String(val ?? '').trim().replace(/\s+/g, '').replace(/[−–\u2014‑]/g, '-').replace(',', '.');
  if (!s) return null;
  if (!/^-?\d{1,12}(?:\.\d{1,2})?$/.test(s)) return null;
  const minus = s.startsWith('-');
  const bez = minus ? s.slice(1) : s;
  const [c, d = ''] = bez.split('.');
  const kop = BigInt(c) * 100n + BigInt(d.padEnd(2, '0'));
  return minus ? -kop : kop;
}

/** Разобрать ставку в процентах (например «16,5» или «14.25») в базисные пункты (1650). */
export function parseStavkaBp(val) {
  const s = String(val ?? '').trim().replace(/\s+/g, '').replace(/[−–\u2014‑]/g, '-').replace(',', '.');
  if (!s) return null;
  if (!/^\d{1,3}(?:\.\d{1,2})?$/.test(s)) return null;
  const [c, d = ''] = s.split('.');
  const bp = Number(c) * 100 + Number(d.padEnd(2, '0'));
  if (bp < 0 || bp > 10000) return null;
  return bp;
}

/** Необлагаемая сумма в копейках: 1 000 000 руб. × ключевая ставка (в б.п.). */
export function rasschitatLimit(stavkaCbBp) {
  return (BAZA_LIMITA * BigInt(stavkaCbBp)) / 10000n;
}

/**
 * Помощник 1: расчёт налога по списку вкладов и счетов за год.
 * vklady: [{ nazv, procentyKop, tip: 'obychnyy' | 'malo1' | 'eskrou' }]
 */
export function rasschitatNalog({ god = 2025, vklady = [], stavkaCbBp = null, nerezident = false }) {
  const info = GODA[god] ?? GODA[2025];
  const bp = stavkaCbBp !== null ? stavkaCbBp : info.stavkaCbBp;
  const limitKop = rasschitatLimit(bp);
  const porog15Kop = info.porog15Kop;

  let vsegoKop = 0n;
  let iskluchenoKop = 0n;
  let uchityvaetsyaKop = 0n;
  const stroki = [];

  for (const v of vklady) {
    const p = v.procentyKop ?? 0n;
    if (p < 0n) return { oshibka: 'Сумма процентов не может быть отрицательной.' };
    vsegoKop += p;
    const iskl = v.tip === 'malo1' || v.tip === 'eskrou';
    if (iskl) iskluchenoKop += p;
    else uchityvaetsyaKop += p;
    stroki.push({ ...v, procentyKop: p, iskl });
  }

  const oblagaetsyaKop = uchityvaetsyaKop > limitKop ? uchityvaetsyaKop - limitKop : 0n;
  let nalog13Kop = 0n;
  let nalog15Kop = 0n;
  let nalogTochnyyKop = 0n;

  if (nerezident) {
    nalog15Kop = okruglBig(oblagaetsyaKop * STAVKA_NEREZIDENT, 100n);
    nalogTochnyyKop = nalog15Kop;
  } else {
    const chast13 = oblagaetsyaKop > porog15Kop ? porog15Kop : oblagaetsyaKop;
    const chast15 = oblagaetsyaKop > porog15Kop ? oblagaetsyaKop - porog15Kop : 0n;
    nalog13Kop = okruglBig(chast13 * STAVKA_NIZ, 100n);
    nalog15Kop = okruglBig(chast15 * STAVKA_VERH, 100n);
    nalogTochnyyKop = nalog13Kop + nalog15Kop;
  }

  const nalogRubKop = okruglRubli(nalogTochnyyKop);

  return {
    god: info.god,
    stavkaCbBp: bp,
    stavkaCbText: formatBp(bp),
    limitKop,
    porog15Kop,
    nerezident,
    vsegoKop,
    iskluchenoKop,
    uchityvaetsyaKop,
    oblagaetsyaKop,
    nalog13Kop,
    nalog15Kop,
    nalogTochnyyKop,
    nalogRubKop,
    srokUplaty: info.srokUplaty,
    srokText: info.srokText,
    podtverzhdeno: info.podtverzhdeno,
    stroki,
    predpolozhenie: !info.podtverzhdeno,
  };
}

/** Форматировать базисные пункты: 1650 → «16,5%», 1400 → «14%». */
export function formatBp(bp) {
  const cel = Math.floor(bp / 100);
  const dr = bp % 100;
  if (!dr) return `${cel}%`;
  return `${cel},${String(dr).padStart(2, '0').replace(/0$/, '')}%`;
}

/** Проверка високосного года. */
export function visokosnyy(god) {
  return (god % 4 === 0 && god % 100 !== 0) || god % 400 === 0;
}

/** Количество дней в году. */
export function dneyVGodu(god) {
  return visokosnyy(god) ? 366 : 365;
}

/** Разобрать дату ДД.ММ.ГГГГ или ГГГГ-ММ-ДД в UTC Date. */
export function parseData(s) {
  const t = String(s ?? '').trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  let y, mo, d;
  if (m) {
    y = Number(m[1]); mo = Number(m[2]); d = Number(m[3]);
  } else {
    m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(t);
    if (!m) return null;
    d = Number(m[1]); mo = Number(m[2]); y = Number(m[3]);
  }
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || y < 2000 || y > 2100) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

/** Форматировать UTC Date как ДД.ММ.ГГГГ. */
export function formatData(dt) {
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const y = dt.getUTCFullYear();
  return `${d}.${m}.${y}`;
}

const MS_DEN = 86400000;

/** Прибавить дни к UTC Date. */
function plusDni(dt, n) {
  return new Date(dt.getTime() + n * MS_DEN);
}

/** Разница в днях (b - a). */
function raznicaDney(a, b) {
  return Math.round((b.getTime() - a.getTime()) / MS_DEN);
}

/** Последний день месяца UTC Date. */
function konecMesyaca(y, mo0) {
  return new Date(Date.UTC(y, mo0 + 1, 0));
}

/**
 * Посчитать простые проценты между датами (включая конец, не включая день открытия),
 * с разбивкой по календарным годам (учитывая 365 или 366 дней в каждом году).
 */
export function procentyMezhdu(summaKop, stavkaBp, startDt, endDt) {
  let vsego = 0n;
  const y0 = startDt.getUTCFullYear();
  const y1 = endDt.getUTCFullYear();
  for (let y = y0; y <= y1; y++) {
    const gStart = new Date(Date.UTC(y, 0, 1));
    const gEnd = new Date(Date.UTC(y, 11, 31));
    const s = startDt > gStart ? startDt : gStart;
    const e = endDt < gEnd ? endDt : gEnd;
    let dney = raznicaDney(s, e);
    // если период начинается раньше 1 января этого года, 1 января тоже считается
    if (s.getTime() === gStart.getTime() && startDt < gStart) dney += 1;
    if (dney <= 0) continue;
    const baz = BigInt(dneyVGodu(y));
    const pr = okruglBig(summaKop * BigInt(stavkaBp) * BigInt(dney), 10000n * baz);
    vsego += pr;
  }
  return vsego;
}

/**
 * Помощник 2: расчёт процентов по вкладу с разбивкой по календарным годам выплаты.
 * vyplata: 'konec' (в конце срока) | 'mesyac' (каждый месяц в день открытия или последний день месяца).
 */
export function rasschitatVklad({ summaKop, stavkaBp, dataStart, dataEnd, vyplata = 'konec' }) {
  if (summaKop === null || summaKop <= 0n) return { oshibka: 'Укажите сумму вклада больше нуля.' };
  if (stavkaBp === null || stavkaBp <= 0) return { oshibka: 'Укажите ставку больше нуля.' };
  const s = typeof dataStart === 'string' ? parseData(dataStart) : dataStart;
  const e = typeof dataEnd === 'string' ? parseData(dataEnd) : dataEnd;
  if (!s || !e) return { oshibka: 'Проверьте даты в формате ДД.ММ.ГГГГ.' };
  const dneyVsego = raznicaDney(s, e);
  if (dneyVsego <= 0) return { oshibka: 'Дата закрытия должна быть позже даты открытия.' };
  if (dneyVsego > 3660) return { oshibka: 'Срок вклада слишком большой (не больше 10 лет).' };

  const vyplat = [];
  const poGodamMap = new Map();

  if (vyplata === 'konec') {
    const pr = procentyMezhdu(summaKop, stavkaBp, s, e);
    const god = e.getUTCFullYear();
    vyplat.push({ data: formatData(e), god, dney: dneyVsego, summaKop: pr });
    poGodamMap.set(god, pr);
  } else {
    const denOtkrytiya = s.getUTCDate();
    let tek = s;
    let y = s.getUTCFullYear();
    let mo0 = s.getUTCMonth();
    while (tek < e) {
      mo0 += 1;
      if (mo0 > 11) { mo0 = 0; y += 1; }
      const km = konecMesyaca(y, mo0);
      const sledDen = Math.min(denOtkrytiya, km.getUTCDate());
      let sled = new Date(Date.UTC(y, mo0, sledDen));
      if (sled > e) sled = e;
      const dney = raznicaDney(tek, sled);
      if (dney > 0) {
        const pr = procentyMezhdu(summaKop, stavkaBp, tek, sled);
        const god = sled.getUTCFullYear();
        vyplat.push({ data: formatData(sled), god, dney, summaKop: pr });
        poGodamMap.set(god, (poGodamMap.get(god) ?? 0n) + pr);
      }
      tek = sled;
    }
  }

  let vsegoProcentovKop = 0n;
  const poGodam = [];
  const godaSorted = [...poGodamMap.keys()].sort((a, b) => a - b);
  for (const god of godaSorted) {
    const summaG = poGodamMap.get(god);
    vsegoProcentovKop += summaG;
    poGodam.push({ god, summaKop: summaG });
  }

  return {
    summaKop,
    stavkaBp,
    dataStart: formatData(s),
    dataEnd: formatData(e),
    dneyVsego,
    vyplata,
    vyplat,
    poGodam,
    vsegoProcentovKop,
  };
}

/**
 * Помощник 3: сравнение налога для одного вклада при выплате в конце и ежемесячно.
 */
export function sravnitVyplaty({ summaKop, stavkaBp, dataStart, dataEnd, stavkaCb2027Bp = 1600 }) {
  const konec = rasschitatVklad({ summaKop, stavkaBp, dataStart, dataEnd, vyplata: 'konec' });
  if (konec.oshibka) return konec;
  const mesyac = rasschitatVklad({ summaKop, stavkaBp, dataStart, dataEnd, vyplata: 'mesyac' });
  if (mesyac.oshibka) return mesyac;

  const nalogPoGodam = (poGodam) => {
    let itogo = 0n;
    const detal = [];
    for (const g of poGodam) {
      const info = GODA[g.god];
      const bp = info ? info.stavkaCbBp : stavkaCb2027Bp;
      const r = rasschitatNalog({ god: info ? g.god : 2027, vklady: [{ nazv: 'Вклад', procentyKop: g.summaKop, tip: 'obychnyy' }], stavkaCbBp: bp });
      itogo += r.nalogRubKop;
      detal.push({ god: g.god, procentyKop: g.summaKop, limitKop: r.limitKop, oblagaetsyaKop: r.oblagaetsyaKop, nalogRubKop: r.nalogRubKop });
    }
    return { itogo, detal };
  };

  const nKonec = nalogPoGodam(konec.poGodam);
  const nMesyac = nalogPoGodam(mesyac.poGodam);

  return {
    vkladKonec: konec,
    vkladMesyac: mesyac,
    nalogKonecKop: nKonec.itogo,
    nalogMesyacKop: nMesyac.itogo,
    detalKonec: nKonec.detal,
    detalMesyac: nMesyac.detal,
    raznicaKop: nKonec.itogo - nMesyac.itogo,
  };
}

/**
 * Помощник 4: расчёт вклада на ребёнка или разделения на двоих (по отдельным договорам).
 */
export function rasschitatNaDvoih({ god = 2025, procenty1Kop = 0n, procenty2Kop = 0n, imya1 = 'Родитель', imya2 = 'Ребёнок', stavkaCbBp = null }) {
  if (procenty1Kop < 0n || procenty2Kop < 0n) return { oshibka: 'Сумма процентов не может быть отрицательной.' };
  const r1 = rasschitatNalog({ god, vklady: [{ nazv: imya1, procentyKop: procenty1Kop, tip: 'obychnyy' }], stavkaCbBp });
  const r2 = rasschitatNalog({ god, vklady: [{ nazv: imya2, procentyKop: procenty2Kop, tip: 'obychnyy' }], stavkaCbBp });
  const vmeste = rasschitatNalog({ god, vklady: [{ nazv: 'Всё на одном', procentyKop: procenty1Kop + procenty2Kop, tip: 'obychnyy' }], stavkaCbBp });
  const nalogRazdelno = r1.nalogRubKop + r2.nalogRubKop;
  return {
    r1,
    r2,
    vmeste,
    nalogRazdelnoKop: nalogRazdelno,
    raznicaKop: vmeste.nalogRubKop - nalogRazdelno,
  };
}

/** Правильная русская форма слова после числа (день/дня/дней). */
export function slovoDney(n) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return 'дней';
  if (b === 1) return 'день';
  if (b >= 2 && b <= 4) return 'дня';
  return 'дней';
}

export function esc(t) {
  return String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

/** Убрать неразрывные пробелы и лишнее, чтобы сравнить число в тестах. */
export { plusDni };

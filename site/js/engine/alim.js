// Движок расчёта алиментов на ребёнка. Все деньги – в копейках (BigInt).
import {
  DOLI_SK,
  NEUSTOYKA_CHISL,
  NEUSTOYKA_ZNAM,
  OBSHCH_PREDEL_PROC,
  PREDEL_UDERZH_PROC,
  SHKALA_NDFL,
} from './alim-slova.js';

const NBSP = '\u00a0';
const MINUS_RE = /[−–\u2014‑]/g;
const MAX_KOPEYKI = 100000000000000n; // 1 трлн руб.

export function absBig(n) {
  return n < 0n ? -n : n;
}

/** Целочисленное деление с математическим округлением half-up. Возвращает { znach, tochno }. */
export function delitOkrugl(chisl, znam) {
  if (znam === 0n) throw new Error('Деление на ноль');
  const otr = (chisl < 0n) !== (znam < 0n);
  const a = absBig(chisl);
  const b = absBig(znam);
  const cel = a / b;
  const ost = a % b;
  const dob = ost * 2n >= b ? 1n : 0n;
  const res = cel + dob;
  return { znach: otr ? -res : res, tochno: ost === 0n };
}

/** Разобрать строку суммы в рублях в BigInt копейки. Непонятное или превышение -> null. */
export function razborDeneg(t) {
  if (t === null || t === undefined) return null;
  const s = String(t)
    .trim()
    .replace(MINUS_RE, '-')
    .replace(/[\s\u00a0]+/g, '')
    .replace(/руб\.?$/i, '')
    .replace(/₽$/g, '');
  if (!s) return null;
  const m = /^([+-]?)(\d{1,12})(?:[.,](\d{0,4}))?$/.exec(s);
  if (!m) return null;
  const znak = m[1] === '-' ? -1n : 1n;
  const rub = BigInt(m[2]);
  const drRaw = m[3] || '';
  if (drRaw.length <= 2) {
    const kop = BigInt(drRaw.padEnd(2, '0'));
    const v = znak * (rub * 100n + kop);
    return absBig(v) > MAX_KOPEYKI ? null : v;
  }
  const chisl = rub * 10n ** BigInt(drRaw.length) + BigInt(drRaw);
  const { znach } = delitOkrugl(chisl * 100n, 10n ** BigInt(drRaw.length));
  const v = znak * znach;
  return absBig(v) > MAX_KOPEYKI ? null : v;
}

/** Разобрать положительное дробное число (например, кратность ПМ: «0,5», «1,25», «1/2»). */
export function razborKratnosti(t) {
  if (t === null || t === undefined) return null;
  const s = String(t).trim().replace(MINUS_RE, '-').replace(/\s+/g, '');
  if (!s) return null;
  const md = /^([+-]?)(\d{1,6})\/(\d{1,6})$/.exec(s);
  if (md) {
    const z = BigInt(md[3]);
    if (z === 0n) return null;
    const ch = BigInt(md[2]);
    return { ch: md[1] === '-' ? -ch : ch, zn: z };
  }
  const m = /^([+-]?)(\d{1,6})(?:[.,](\d{1,6}))?$/.exec(s);
  if (!m) return null;
  const d = m[3] || '';
  const ch = BigInt(m[2] + d);
  return { ch: m[1] === '-' ? -ch : ch, zn: 10n ** BigInt(d.length) };
}

/** Разряды числа с неразрывным пробелом. */
export function tysyachi(s) {
  const clean = String(s);
  return clean.length > 3 ? clean.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP) : clean;
}

/** Форматирование копеек в строку вида «18\u00a0371 руб.» или «18\u00a0371,50 руб.». */
export function formatRub(kop, sKopeek = 'auto') {
  const otr = kop < 0n;
  const a = absBig(kop);
  const rub = a / 100n;
  const ost = a % 100n;
  const rubStr = tysyachi(rub.toString());
  const znak = otr ? '−' : '';
  if (sKopeek === 'net' || (sKopeek === 'auto' && ost === 0n)) {
    return `${znak}${rubStr}${NBSP}руб.`;
  }
  return `${znak}${rubStr},${ost.toString().padStart(2, '0')}${NBSP}руб.`;
}

/** Форматирование со знаком «=» для точного значения или «≈» для округлённого. */
export function znakFormat(kop, tochno) {
  return `${tochno ? '=' : '≈'}${NBSP}${formatRub(kop)}`;
}

/** Склонение русских слов по числу (только целые неотрицательные). */
export function sklon(n, odna, dve, pyat) {
  const x = Math.abs(Number(n)) % 100;
  const y = x % 10;
  if (x >= 11 && x <= 14) return pyat;
  if (y === 1) return odna;
  if (y >= 2 && y <= 4) return dve;
  return pyat;
}

/** Високосный год по григорианскому календарю. */
export function visokosnyy(god) {
  const y = Number(god);
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

export function dneyVGodu(god) {
  return visokosnyy(god) ? 366 : 365;
}

/** Число дней в месяце (mesyac: 1..12). */
export function dneyVMesyace(god, mesyac) {
  const m = Number(mesyac);
  if (m === 2) return visokosnyy(god) ? 29 : 28;
  if (m === 4 || m === 6 || m === 9 || m === 11) return 30;
  return 31;
}

/** Разбор даты формата ДД.ММ.ГГГГ или ГГГГ-ММ-ДД с проверкой существования дня. */
export function razborDaty(str) {
  const s = String(str || '').trim();
  let d = 0;
  let m = 0;
  let y = 0;
  let r = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s);
  if (r) {
    d = Number(r[1]);
    m = Number(r[2]);
    y = Number(r[3]);
  } else {
    r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!r) return null;
    y = Number(r[1]);
    m = Number(r[2]);
    d = Number(r[3]);
  }
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > dneyVMesyace(y, m)) return null;
  return { d, m, y };
}

/** Число полных дней между датами (не включая день срока, но включая день просрочки). */
export function dneyMezhdu(nachalo, konec) {
  const a = typeof nachalo === 'string' ? razborDaty(nachalo) : nachalo;
  const b = typeof konec === 'string' ? razborDaty(konec) : konec;
  if (!a || !b) return null;
  const t1 = Date.UTC(a.y, a.m - 1, a.d);
  const t2 = Date.UTC(b.y, b.m - 1, b.d);
  const diff = Math.round((t2 - t1) / 86400000);
  return diff > 0 ? diff : 0;
}

/** Формат даты для людей: ДД.ММ.ГГГГ. */
export function formatDaty(data) {
  const a = typeof data === 'string' ? razborDaty(data) : data;
  if (!a) return '';
  return `${String(a.d).padStart(2, '0')}.${String(a.m).padStart(2, '0')}.${a.y}`;
}

/** Прогрессивный НДФЛ за год (доход в копейках BigInt). */
export function ndflZaGod(dohodKop) {
  if (dohodKop <= 0n) return { nalog: 0n, stupeni: [], tochno: true };
  let ostatok = dohodKop;
  let pred = 0n;
  let summa = 0n;
  let vseTochno = true;
  const stupeni = [];
  for (const s of SHKALA_NDFL) {
    if (ostatok <= 0n) break;
    const shirina = s.porog === null ? ostatok : s.porog - pred;
    const baza = ostatok < shirina ? ostatok : shirina;
    const res = delitOkrugl(baza * s.stavka, 100n);
    if (!res.tochno) vseTochno = false;
    summa += res.znach;
    stupeni.push({ baza, stavka: s.stavka, nalog: res.znach });
    ostatok -= baza;
    if (s.porog !== null) pred = s.porog;
  }
  return { nalog: summa, stupeni, tochno: vseTochno };
}

/** НДФЛ за один месяц при заданном режиме ('auto' | '13' | '15' | '18' | '20' | '22' | 'net'). */
export function ndflMesyac(dohodKop, rezhim = 'auto') {
  if (dohodKop <= 0n) return { nalog: 0n, chistyy: 0n, tochno: true, stavkaText: '0\u00a0%' };
  if (rezhim === 'net') return { nalog: 0n, chistyy: dohodKop, tochno: true, stavkaText: '0\u00a0%' };
  if (rezhim === 'auto') {
    const godovoy = dohodKop * 12n;
    const godRes = ndflZaGod(godovoy);
    const mes = delitOkrugl(godRes.nalog, 12n);
    const tochno = godRes.tochno && mes.tochno;
    const eff = godRes.stupeni.map((s) => `${s.stavka}\u00a0%`).join(' + ');
    return {
      nalog: mes.znach,
      chistyy: dohodKop - mes.znach,
      tochno,
      stavkaText: godRes.stupeni.length === 1 ? `${godRes.stupeni[0].stavka}\u00a0%` : `шкала ${eff}`,
      stupeni: godRes.stupeni,
    };
  }
  const st = BigInt(rezhim);
  if (st !== 13n && st !== 15n && st !== 18n && st !== 20n && st !== 22n) {
    return { nalog: 0n, chistyy: dohodKop, tochno: false, stavkaText: '0\u00a0%' };
  }
  const res = delitOkrugl(dohodKop * st, 100n);
  return {
    nalog: res.znach,
    chistyy: dohodKop - res.znach,
    tochno: res.tochno,
    stavkaText: `${st}\u00a0%`,
  };
}

/** Общая доля по ст. 81 СК РФ для n детей (не больше 1/2). */
export function dolyaPoSK(detey) {
  const n = Math.floor(Number(detey));
  if (n <= 0) return [0n, 1n];
  if (n === 1) return DOLI_SK[1];
  if (n === 2) return DOLI_SK[2];
  return DOLI_SK[3];
}

/**
 * Помощник 1: Расчёт алиментов с зарплаты.
 * dohodKop – доход до вычета НДФЛ (копейки).
 * ndflRezhim – 'auto' | '13' | '15' | '18' | '20' | '22' | 'net'.
 * deteyAlimenty – на скольких детей удерживаются алименты (1..10).
 * vsegoDetey – всего детей у плательщика, включая от других семей (>= deteyAlimenty).
 */
export function raschetSZarplaty({
  dohodKop,
  ndflRezhim = 'auto',
  deteyAlimenty = 1,
  vsegoDetey = null,
}) {
  if (typeof dohodKop !== 'bigint' || dohodKop < 0n) {
    return { oshibka: 'Укажите доход неотрицательным числом в рублях.' };
  }
  const naDetey = Math.max(1, Math.min(10, Math.floor(Number(deteyAlimenty) || 1)));
  const vsego = vsegoDetey === null ? naDetey : Math.max(naDetey, Math.min(10, Math.floor(Number(vsegoDetey) || naDetey)));

  const ndfl = ndflMesyac(dohodKop, ndflRezhim);
  const [obCh, obZn] = dolyaPoSK(vsego);
  // Доля на одного ребёнка при равном распределении между всеми детьми: obCh / (obZn * vsego).
  const naOdnogoCh = obCh;
  const naOdnogoZn = obZn * BigInt(vsego);
  const naRebenkaRes = delitOkrugl(ndfl.chistyy * naOdnogoCh, naOdnogoZn);
  // Общая сумма на указанных детей: obCh * naDetey / (obZn * vsego).
  const itogoCh = obCh * BigInt(naDetey);
  const itogoZn = obZn * BigInt(vsego);
  const itogoRes = delitOkrugl(ndfl.chistyy * itogoCh, itogoZn);

  const ostatok = ndfl.chistyy - itogoRes.znach;
  const predel70 = delitOkrugl(ndfl.chistyy * PREDEL_UDERZH_PROC, 100n).znach;
  const predel50 = delitOkrugl(ndfl.chistyy * OBSHCH_PREDEL_PROC, 100n).znach;

  // Упрощённая запись дроби на одного и на всех получающих.
  const g1 = nodBig(naOdnogoCh, naOdnogoZn);
  const g2 = nodBig(itogoCh, itogoZn);

  return {
    dohodKop,
    ndfl: ndfl.nalog,
    ndflTochno: ndfl.tochno,
    stavkaText: ndfl.stavkaText,
    chistyy: ndfl.chistyy,
    naDetey,
    vsego,
    obshchayaDolya: `${obCh}/${obZn}`,
    dolyaNaOdnogo: `${naOdnogoCh / g1}/${naOdnogoZn / g1}`,
    dolyaItogo: `${itogoCh / g2}/${itogoZn / g2}`,
    naRebenka: naRebenkaRes.znach,
    naRebenkaTochno: ndfl.tochno && naRebenkaRes.tochno,
    itogo: itogoRes.znach,
    itogoTochno: ndfl.tochno && itogoRes.tochno,
    ostatok,
    predel70,
    predel50,
    vPredeleZakona: itogoCh * 2n <= itogoZn, // доля <= 1/2
  };
}

function nodBig(a, b) {
  let x = absBig(a);
  let y = absBig(b);
  while (y !== 0n) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1n;
}

/**
 * Помощник 2: Твёрдая денежная сумма и индексация (ст. 83, 117 СК РФ).
 * kratnost – { ch, zn } (например, 1/2 или 1 или 3/2).
 * pmStaryyKop, pmNovyyKop – прожиточный минимум ребёнка в копейках.
 */
export function raschetTverdoy({ kratnost, pmStaryyKop, pmNovyyKop }) {
  if (!kratnost || kratnost.ch <= 0n || kratnost.zn <= 0n) {
    return { oshibka: 'Укажите долю прожиточного минимума положительным числом (например, 0,5 или 1).' };
  }
  if (typeof pmStaryyKop !== 'bigint' || pmStaryyKop <= 0n || typeof pmNovyyKop !== 'bigint' || pmNovyyKop <= 0n) {
    return { oshibka: 'Укажите прошлый и новый прожиточный минимум положительным числом.' };
  }
  const seychasRes = delitOkrugl(pmStaryyKop * kratnost.ch, kratnost.zn);
  const snizilsya = pmNovyyKop < pmStaryyKop;
  const posleRes = snizilsya
    ? { znach: seychasRes.znach, tochno: seychasRes.tochno }
    : delitOkrugl(pmNovyyKop * kratnost.ch, kratnost.zn);
  const pribavka = posleRes.znach - seychasRes.znach;
  const koef = Number(pmNovyyKop) / Number(pmStaryyKop);
  return {
    kratnost,
    pmStaryyKop,
    pmNovyyKop,
    seychas: seychasRes.znach,
    seychasTochno: seychasRes.tochno,
    posle: posleRes.znach,
    posleTochno: posleRes.tochno,
    pribavka,
    snizilsya,
    koef,
  };
}

/**
 * Помощник 3: Задолженность и неустойка 0,1 % в день (п. 2 ст. 115 СК РФ).
 * stroki – массив { mesyac, nachislenoKop, uplachenoKop, dney }.
 */
export function raschetZadolzhennosti(stroki) {
  if (!Array.isArray(stroki) || stroki.length === 0) {
    return { oshibka: 'Добавьте хотя бы один месяц для расчёта.' };
  }
  let vsegoNach = 0n;
  let vsegoUpl = 0n;
  let vsegoDolg = 0n;
  let vsegoNeust = 0n;
  let vseTochno = true;
  const detali = [];

  for (const s of stroki) {
    const nach = typeof s.nachislenoKop === 'bigint' && s.nachislenoKop > 0n ? s.nachislenoKop : 0n;
    const upl = typeof s.uplachenoKop === 'bigint' && s.uplachenoKop > 0n ? s.uplachenoKop : 0n;
    const dney = Math.max(0, Math.min(36500, Math.floor(Number(s.dney) || 0)));
    const dolg = nach > upl ? nach - upl : 0n;
    const nRes = delitOkrugl(dolg * BigInt(dney) * NEUSTOYKA_CHISL, NEUSTOYKA_ZNAM);
    if (!nRes.tochno) vseTochno = false;
    vsegoNach += nach;
    vsegoUpl += upl;
    vsegoDolg += dolg;
    vsegoNeust += nRes.znach;
    detali.push({
      mesyac: s.mesyac || '',
      nachislenoKop: nach,
      uplachenoKop: upl,
      dolg,
      dney,
      neustoyka: nRes.znach,
      neustTochno: nRes.tochno,
    });
  }

  return {
    detali,
    vsegoNach,
    vsegoUpl,
    vsegoDolg,
    vsegoNeust,
    vseTochno,
    itogoKVyplate: vsegoDolg + vsegoNeust,
  };
}

/**
 * Помощник 4: Сравнение доли от дохода и твёрдой суммы за год при непостоянном доходе.
 * dohodyKop – массив из 12 значений дохода до вычета НДФЛ за каждый месяц.
 */
export function sravnenieZaGod({
  dohodyKop,
  detey = 1,
  kratnost = { ch: 1n, zn: 1n },
  pmKop,
  ndflRezhim = 'auto',
}) {
  if (!Array.isArray(dohodyKop) || dohodyKop.length !== 12) {
    return { oshibka: 'Укажите доход за все 12 месяцев.' };
  }
  if (typeof pmKop !== 'bigint' || pmKop <= 0n) {
    return { oshibka: 'Укажите прожиточный минимум ребёнка положительным числом.' };
  }
  if (!kratnost || kratnost.ch <= 0n || kratnost.zn <= 0n) {
    return { oshibka: 'Укажите долю прожиточного минимума положительным числом.' };
  }
  const nDet = Math.max(1, Math.min(10, Math.floor(Number(detey) || 1)));
  const [obCh, obZn] = dolyaPoSK(nDet);
  const tvRes = delitOkrugl(pmKop * kratnost.ch, kratnost.zn);

  let nakopDohod = 0n;
  let nakopNdfl = 0n;
  let summaDolya = 0n;
  let summaTverd = 0n;
  let mesD = 0;
  let mesT = 0;
  let mesR = 0;
  let vseTochno = tvRes.tochno;
  const mesyacy = [];

  for (let i = 0; i < 12; i++) {
    const d = typeof dohodyKop[i] === 'bigint' && dohodyKop[i] > 0n ? dohodyKop[i] : 0n;
    let ndflMes = 0n;
    let ndflTochno = true;
    if (ndflRezhim === 'auto') {
      const novGod = ndflZaGod(nakopDohod + d);
      ndflMes = novGod.nalog - nakopNdfl;
      ndflTochno = novGod.tochno;
      nakopDohod += d;
      nakopNdfl = novGod.nalog;
    } else {
      const r = ndflMesyac(d, ndflRezhim);
      ndflMes = r.nalog;
      ndflTochno = r.tochno;
      nakopDohod += d;
      nakopNdfl += ndflMes;
    }
    const chistyy = d - ndflMes;
    const alimD = delitOkrugl(chistyy * obCh, obZn);
    if (!ndflTochno || !alimD.tochno) vseTochno = false;
    const alimT = tvRes.znach;
    summaDolya += alimD.znach;
    summaTverd += alimT;
    let bolshe = 'ravno';
    if (alimD.znach > alimT) {
      bolshe = 'dolya';
      mesD++;
    } else if (alimT > alimD.znach) {
      bolshe = 'tverd';
      mesT++;
    } else {
      mesR++;
    }
    mesyacy.push({
      nomer: i + 1,
      dohod: d,
      ndfl: ndflMes,
      chistyy,
      dolya: alimD.znach,
      dolyaTochno: ndflTochno && alimD.tochno,
      tverd: alimT,
      bolshe,
    });
  }

  return {
    dohodZaGod: nakopDohod,
    ndflZaGod: nakopNdfl,
    summaDolya,
    summaTverd,
    raznica: summaDolya - summaTverd,
    mesD,
    mesT,
    mesR,
    dolyaStr: `${obCh}/${obZn}`,
    tverdMesyac: tvRes.znach,
    tverdTochno: tvRes.tochno,
    vseTochno,
    mesyacy,
  };
}

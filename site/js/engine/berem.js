// Движок расчёта срока беременности, ПДР и важных дат.
// Без привязки к DOM: все даты считаются в UTC-днях, чтобы не мешал перевод часов.
import { MESYACY_ROD, VAZHNYE_ETAPY } from './berem-slova.js';

export const MS_V_DNE = 86400000;
export const POLNYY_SROK_DNEY = 280; // 40 акушерских недель
export const OT_ZACHATIYA_DNEY = 266; // 38 недель от зачатия
export const SDVIG_CIKLA_BAZA = 28;
export const MIN_CIKL = 21;
export const MAX_CIKL = 40;

/** Склонение русских существительных: sklon(5, 'неделя', 'недели', 'недель') -> 'недель'. */
export function sklon(n, odin, dva, mnogo) {
  const m = Math.abs(Math.trunc(n)) % 100;
  const k = m % 10;
  if (m >= 11 && m <= 19) return mnogo;
  if (k === 1) return odin;
  if (k >= 2 && k <= 4) return dva;
  return mnogo;
}

/** Разобрать строку даты YYYY-MM-DD или DD.MM.YYYY в объект UTC Date (полночь) или null. */
export function razobratDatu(s) {
  if (s instanceof Date && !Number.isNaN(s.getTime())) {
    return new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate()));
  }
  const t = String(s ?? '').trim();
  let y; let m; let d;
  let match = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (match) {
    y = Number(match[1]);
    m = Number(match[2]);
    d = Number(match[3]);
  } else {
    match = t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!match) return null;
    d = Number(match[1]);
    m = Number(match[2]);
    y = Number(match[3]);
  }
  if (y < 1970 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

/** Сдвиг даты на целое число дней. */
export function dobavitDni(dt, dni) {
  return new Date(dt.getTime() + Math.trunc(dni) * MS_V_DNE);
}

/** Разница в целых днях: b - a. */
export function raznicaDney(a, b) {
  const ua = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
  const ub = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  return Math.round((ub - ua) / MS_V_DNE);
}

/** Формат даты для input[type=date]: YYYY-MM-DD. */
export function formatIso(dt) {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Формат даты для людей: 31.12.2026. */
export function formatRus(dt) {
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const y = dt.getUTCFullYear();
  return `${d}.${m}.${y}`;
}

/** Формат даты словами: 31 декабря 2026 г. */
export function formatSlovo(dt, sGodom = true) {
  const d = dt.getUTCDate();
  const m = MESYACY_ROD[dt.getUTCMonth()];
  const y = dt.getUTCFullYear();
  return sGodom ? `${d} ${m} ${y} г.` : `${d} ${m}`;
}

/** Сегодняшняя дата в UTC-полночь по локальным часам. */
export function segodnya() {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

/** Перевести дни в строку «12 недель 3 дня». */
export function dniVNedeli(dni, korotko = false) {
  const znak = dni < 0 ? '−' : '';
  const abs = Math.abs(Math.trunc(dni));
  const ned = Math.floor(abs / 7);
  const ost = abs % 7;
  if (korotko) return `${znak}${ned} нед. ${ost} дн.`;
  const ch = [];
  if (ned > 0 || ost === 0) ch.push(`${ned} ${sklon(ned, 'неделя', 'недели', 'недель')}`);
  if (ost > 0) ch.push(`${ost} ${sklon(ost, 'день', 'дня', 'дней')}`);
  return `${znak}${ch.join(' ')}`;
}

/** Определить триместр по акушерским дням. */
export function trimestr(akushDni) {
  if (akushDni < 98) return 1; // 0 – 13 нед. 6 дн.
  if (akushDni < 189) return 2; // 14 нед. 0 дн. – 26 нед. 6 дн.
  return 3; // с 27 нед. 0 дн.
}

/** Проверка длины цикла. */
export function proveritCikl(cikl) {
  const n = Number(String(cikl ?? '').replace(',', '.').trim());
  if (!Number.isFinite(n) || !Number.isInteger(n)) return null;
  if (n < MIN_CIKL || n > MAX_CIKL) return null;
  return n;
}

/**
 * Рассчитать базовые опорные даты:
 * - nachalo: условный «день 0» акушерского срока (от которого считается 280 дней)
 * - zachatie: расчётный день зачатия (на 14-й день после nachalo)
 * - pdr: предполагаемая дата родов (nachalo + 280 дней)
 *
 * способ: 'mesyachnye' | 'zachatie' | 'podsadka' | 'uzi'
 */
export function raschetBazovyy(sposob, dataStr, dop = {}) {
  const dt = razobratDatu(dataStr);
  if (!dt) return { oshibka: 'Укажите корректную дату.' };

  let nachalo;
  let popravka = 0;

  if (sposob === 'mesyachnye') {
    const cikl = dop.cikl === undefined || dop.cikl === '' ? SDVIG_CIKLA_BAZA : proveritCikl(dop.cikl);
    if (cikl === null) {
      return { oshibka: `Длина цикла должна быть целым числом от ${MIN_CIKL} до ${MAX_CIKL} дней.` };
    }
    popravka = cikl - SDVIG_CIKLA_BAZA;
    // По формуле Негеле: ПДР = дата ПДПМ + 280 + (цикл − 28).
    // Для согласованного акушерского отсчёта сдвигаем «день 0» на ту же поправку.
    nachalo = dobavitDni(dt, popravka);
    return {
      ok: true,
      sposob,
      ishodnaya: dt,
      cikl,
      popravka,
      nachalo,
      zachatie: dobavitDni(nachalo, 14),
      pdr: dobavitDni(nachalo, POLNYY_SROK_DNEY),
    };
  }

  if (sposob === 'zachatie') {
    nachalo = dobavitDni(dt, -14);
    return {
      ok: true,
      sposob,
      ishodnaya: dt,
      cikl: SDVIG_CIKLA_BAZA,
      popravka: 0,
      nachalo,
      zachatie: dt,
      pdr: dobavitDni(dt, OT_ZACHATIYA_DNEY),
    };
  }

  if (sposob === 'podsadka') {
    const vozrast = Number(dop.embryo === undefined ? 5 : dop.embryo);
    if (vozrast !== 3 && vozrast !== 5) {
      return { oshibka: 'Выберите возраст эмбриона: 3 или 5 дней.' };
    }
    const zachatie = dobavitDni(dt, -vozrast);
    nachalo = dobavitDni(zachatie, -14);
    return {
      ok: true,
      sposob,
      ishodnaya: dt,
      embryo: vozrast,
      cikl: SDVIG_CIKLA_BAZA,
      popravka: 0,
      nachalo,
      zachatie,
      pdr: dobavitDni(nachalo, POLNYY_SROK_DNEY),
    };
  }

  if (sposob === 'uzi') {
    const nedRaw = String(dop.ned ?? '').trim();
    const dniRaw = String(dop.dni ?? '0').trim();
    const ned = Number(nedRaw);
    const dni = dniRaw === '' ? 0 : Number(dniRaw);
    if (!Number.isInteger(ned) || ned < 4 || ned > 42) {
      return { oshibka: 'Срок по УЗИ: недели – целое число от 4 до 42.' };
    }
    if (!Number.isInteger(dni) || dni < 0 || dni > 6) {
      return { oshibka: 'Срок по УЗИ: дни – целое число от 0 до 6.' };
    }
    const srokDney = ned * 7 + dni;
    nachalo = dobavitDni(dt, -srokDney);
    return {
      ok: true,
      sposob,
      ishodnaya: dt,
      uziNed: ned,
      uziDni: dni,
      cikl: SDVIG_CIKLA_BAZA,
      popravka: 0,
      nachalo,
      zachatie: dobavitDni(nachalo, 14),
      pdr: dobavitDni(nachalo, POLNYY_SROK_DNEY),
    };
  }

  return { oshibka: 'Выберите способ расчёта.' };
}

/** Полный расчёт состояния на дату `naDatuStr` (по умолчанию сегодня). */
export function rasschitatSrok(sposob, dataStr, dop = {}, naDatuStr = null) {
  const baza = raschetBazovyy(sposob, dataStr, dop);
  if (!baza.ok) return baza;

  const naDatu = naDatuStr ? razobratDatu(naDatuStr) : segodnya();
  if (!naDatu) return { oshibka: 'Некорректная дата расчёта.' };

  const akushDni = raznicaDney(baza.nachalo, naDatu);
  const otZachatiyaDni = akushDni - 14;
  const ostalosDney = raznicaDney(naDatu, baza.pdr);
  const ned = Math.floor(akushDni / 7);
  const ost = ((akushDni % 7) + 7) % 7;
  const tri = trimestr(akushDni);
  const progress = Math.max(0, Math.min(100, (akushDni / POLNYY_SROK_DNEY) * 100));

  let status = 'ok';
  if (akushDni < 0) status = 'rano';
  else if (akushDni > 294) status = 'pozdno';

  const daty = vazhnyeDaty(baza.nachalo, Boolean(dop.mnogoplod));

  return {
    ...baza,
    naDatu,
    akushDni,
    akushNed: ned,
    akushOst: ost,
    akushTekst: akushDni >= 0 ? dniVNedeli(akushDni) : 'срок ещё не наступил',
    otZachatiyaDni,
    otZachatiyaTekst: otZachatiyaDni >= 0 ? dniVNedeli(otZachatiyaDni) : 'меньше 2 акушерских недель',
    ostalosDney,
    ostalosTekst: ostalosDney > 0 ? dniVNedeli(ostalosDney) : (ostalosDney === 0 ? 'сегодня ПДР' : `прошло ${dniVNedeli(-ostalosDney)} после ПДР`),
    trimestr: tri,
    progress,
    status,
    daty,
  };
}

/** Список важных дат от опорного дня `nachalo`. */
export function vazhnyeDaty(nachalo, mnogoplod = false) {
  return VAZHNYE_ETAPY
    .filter((e) => (mnogoplod ? e.id !== 'dekr30' : e.id !== 'dekr28'))
    .map((e) => {
      const ot = dobavitDni(nachalo, e.ot);
      const doDt = e.do !== null ? dobavitDni(nachalo, e.do) : null;
      return {
        id: e.id,
        nazv: e.nazv,
        prim: e.prim,
        ot,
        do: doDt,
        diapazon: doDt ? `${formatRus(ot)} – ${formatRus(doDt)}` : formatRus(ot),
      };
    });
}

/** Перевод: номер акушерской недели (1–42) → диапазон дат. */
export function nedelyaVDaty(nachalo, nedelya) {
  const n = Number(nedelya);
  if (!Number.isInteger(n) || n < 1 || n > 42) {
    return { oshibka: 'Введите целую неделю от 1 до 42.' };
  }
  const nach = dobavitDni(nachalo, (n - 1) * 7);
  const kon = dobavitDni(nachalo, n * 7 - 1);
  return {
    ok: true,
    nedelya: n,
    ot: nach,
    do: kon,
    diapazon: `${formatRus(nach)} – ${formatRus(kon)}`,
    trimestr: trimestr((n - 1) * 7),
  };
}

/** Перевод: дата → акушерский срок, неделя и триместр. */
export function dataVNedelyu(nachalo, dataStr) {
  const dt = razobratDatu(dataStr);
  if (!dt) return { oshibka: 'Укажите корректную дату.' };
  const dney = raznicaDney(nachalo, dt);
  if (dney < 0) {
    return {
      ok: true,
      data: dt,
      dney,
      doNachala: -dney,
      tekst: `за ${-dney} ${sklon(-dney, 'день', 'дня', 'дней')} до начала отсчёта`,
    };
  }
  const ned = Math.floor(dney / 7);
  const ost = dney % 7;
  return {
    ok: true,
    data: dt,
    dney,
    nedelya: ned + 1,
    polnyhNedel: ned,
    ost,
    trimestr: trimestr(dney),
    tekst: dniVNedeli(dney),
    otZachatiya: dney >= 14 ? dniVNedeli(dney - 14) : 'до 2 акушерских недель',
  };
}

/** Вычисление даты родов по классической формуле Негеле (ПДПМ − 3 мес + 7 дн + (цикл − 28)). */
export function negeleKlassicheskiy(dataStr, cikl = 28) {
  const dt = razobratDatu(dataStr);
  if (!dt) return null;
  const popravka = cikl - 28;
  // +280 дней = точный эквивалент для стандартизированного счёта
  return dobavitDni(dt, POLNYY_SROK_DNEY + popravka);
}

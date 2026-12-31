// Движок калькулятора ОСАГО. Все денежные расчёты ведутся в копейках на BigInt.
import {
  DOLYA_VOZVRATA_PCT,
  GORODA_KT,
  KBM_BEZ_OGRANICHENIY,
  KLASSY_KBM,
  STAZH_KOLONKI,
  TABLICA_KM,
  TABLICA_KS,
  TABLICA_KVS,
  UDERZHANIE_PCT,
  VIDY_TS,
} from './osago-slova.js';

const NBSP = '\u00a0';

/** Округляет BigInt-дробь num / den до ближайшего целого (половина вверх). */
export function okruglBig(num, den) {
  if (den <= 0n) throw new Error('Знаменатель должен быть больше нуля');
  if (num < 0n) return -okruglBig(-num, den);
  return (num * 2n + den) / (den * 2n);
}

/** Разбирает дату ГГГГ-ММ-ДД или ДД.ММ.ГГГГ в UTC-полночь. */
export function razobratDatu(s) {
  if (!s || typeof s !== 'string') return null;
  const t = s.trim();
  let y, m, d;
  let r = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (r) {
    [y, m, d] = [Number(r[1]), Number(r[2]), Number(r[3])];
  } else {
    r = t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!r) return null;
    [d, m, y] = [Number(r[1]), Number(r[2]), Number(r[3])];
  }
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

/** Форматирует дату для людей: 31.12.2026. */
export function formatDatu(dt) {
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  return `${d}.${m}.${dt.getUTCFullYear()}`;
}

/** Число полных лет между датой start и датой naDatu. */
export function polnyhLet(start, naDatu) {
  let let_ = naDatu.getUTCFullYear() - start.getUTCFullYear();
  const mDiff = naDatu.getUTCMonth() - start.getUTCMonth();
  if (mDiff < 0 || (mDiff === 0 && naDatu.getUTCDate() < start.getUTCDate())) {
    let_ -= 1;
  }
  return let_;
}

/** Разница в календарных днях (end - start). */
export function dneyMezhdu(start, end) {
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

/** Проверка високосного года. */
export function visokosnyy(god) {
  return (god % 4 === 0 && god % 100 !== 0) || god % 400 === 0;
}

/** Разбирает положительное число в сотых долях (BigInt). */
export function vSotye(val) {
  if (typeof val === 'bigint') return val;
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return null;
    val = String(val);
  }
  const s = String(val ?? '').trim().replace(/\s+/g, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const [cel, dr = ''] = s.split('.');
  const dr2 = (dr + '00').slice(0, 2);
  let res = BigInt(cel) * 100n + BigInt(dr2);
  if (dr.length > 2 && Number(dr[2]) >= 5) res += 1n;
  return res;
}

/** Разбирает рубли (например «1 399,50») в копейки (BigInt). */
export function vKopeiki(val) {
  return vSotye(val);
}

/** Форматирует BigInt-целое с неразрывными пробелами между разрядами. */
export function formatCel(n) {
  const neg = n < 0n;
  const s = (neg ? -n : n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return neg ? `−${s}` : s;
}

/** Форматирует копейки BigInt в «12 345 руб.» или «12 345,50 руб.» (с округлением при okruglRub). */
export function formatRub(kop, { bezKop = false } = {}) {
  const neg = kop < 0n;
  const abs = neg ? -kop : kop;
  if (bezKop) {
    const r = okruglBig(abs, 100n);
    return `${neg ? '−' : ''}${formatCel(r)}${NBSP}руб.`;
  }
  const rub = abs / 100n;
  const k = abs % 100n;
  if (k === 0n) return `${neg ? '−' : ''}${formatCel(rub)}${NBSP}руб.`;
  return `${neg ? '−' : ''}${formatCel(rub)},${k.toString().padStart(2, '0')}${NBSP}руб.`;
}

/** Форматирует коэффициент из сотых долей: 180n -> «1,80» или 100n -> «1». */
export function formatKoef(k, { vseDva = false } = {}) {
  const cel = k / 100n;
  const dr = k % 100n;
  if (dr === 0n && !vseDva) return cel.toString();
  const drStr = dr.toString().padStart(2, '0');
  return `${cel},${vseDva ? drStr : drStr.replace(/0$/, '')}`;
}

/** Находит КМ по мощности двигателя (л. с.). */
export function naytiKm(moshchnostLs) {
  const p = Number(String(moshchnostLs ?? '').trim().replace(',', '.'));
  if (!Number.isFinite(p) || p <= 0 || p > 5000) return null;
  const row = TABLICA_KM.find((r) => p <= r.maxLs) ?? TABLICA_KM.at(-1);
  return { ...row, p };
}

/** Находит КС по числу месяцев (3–12). */
export function naytiKs(mes) {
  const m = Number(mes);
  if (!Number.isInteger(m) || m < 3 || m > 12) return null;
  return TABLICA_KS.find((r) => m <= r.mes) ?? TABLICA_KS.at(-1);
}

/** Находит строку КБМ по коду класса ('M', '0'..'13'). */
export function naytiKbm(klassId) {
  const id = String(klassId ?? '').trim().toUpperCase().replace('М', 'M');
  return KLASSY_KBM.find((r) => r.id === id) ?? null;
}

/** Находит КВС по возрасту и стажу (целых полных лет). */
export function naytiKvs(vozrast, stazh) {
  if (!Number.isInteger(vozrast) || !Number.isInteger(stazh)) return null;
  if (vozrast < 16 || vozrast > 120 || stazh < 0 || stazh > vozrast - 16) return null;
  const row = TABLICA_KVS.find((r) => vozrast >= r.min && vozrast <= r.max);
  if (!row) return null;
  const colIdx = STAZH_KOLONKI.findIndex((c) => stazh <= c.max);
  if (colIdx < 0) return null;
  let val = row.z[colIdx];
  // Если в редком сочетании (например 16 лет и большой стаж) ячейка null, берём ближайшую допустимую слева.
  let i = colIdx;
  while (val === null && i > 0) {
    i -= 1;
    val = row.z[i];
  }
  if (val === null) return null;
  return { kvs: val, row, col: STAZH_KOLONKI[i] };
}

/** Рассчитывает следующий класс КБМ и сколько лет до минимального класса 13 (0,46). */
export function raschetKbm(klassId, vyplat = 0) {
  const tek = naytiKbm(klassId);
  if (!tek) return { oshibka: 'Выберите класс КБМ от М до 13.' };
  const v = Number(vyplat);
  if (!Number.isInteger(v) || v < 0) return { oshibka: 'Число выплат должно быть целым неотрицательным.' };
  const idxV = Math.min(v, 4);
  const sledId = tek.next[idxV];
  const sled = naytiKbm(sledId);
  const sledIndex = KLASSY_KBM.findIndex((r) => r.id === sled.id);
  const letDo13 = KLASSY_KBM.length - 1 - sledIndex;
  return { tek, sled, vyplat: v, letDo13 };
}

/** Расчёт стоимости ОСАГО по списку коэффициентов в копейках (BigInt). */
export function umnozhitKoef(tbKop, koefs) {
  // Каждый коэффициент задан в сотых долях (100n = 1,00).
  let num = tbKop;
  let den = 1n;
  for (const k of koefs) {
    num *= k;
    den *= 100n;
  }
  return okruglBig(num, den);
}

/**
 * Основной расчёт вилки ОСАГО.
 * @param {object} p
 * @param {string} p.vidId id из VIDY_TS
 * @param {string|bigint} [p.tbMin] пользовательская нижняя граница ТБ (руб.)
 * @param {string|bigint} [p.tbMax] пользовательская верхняя граница ТБ (руб.)
 * @param {string} p.gorodId id из GORODA_KT
 * @param {string|bigint} [p.ktSvoy] свой КТ при gorodId === 'svoy'
 * @param {number|string} p.moshchnost мощность двигателя, л. с.
 * @param {boolean} p.bezOgranicheniy открытый полис без ограничений
 * @param {number} p.srokMes период использования, 3–12 мес.
 * @param {string} [p.naDatu] дата начала полиса (по умолчанию сегодня)
 * @param {Array<{imya?: string, dr?: string, prava?: string, vozrast?: number, stazh?: number, kbmKlass: string}>} [p.voditeli]
 */
export function raschetOsago(p) {
  const vid = VIDY_TS.find((v) => v.id === p.vidId);
  if (!vid) return { oshibka: 'Выберите вид транспорта.' };

  const tbMin = p.tbMin !== undefined && p.tbMin !== '' ? vKopeiki(p.tbMin) : vid.min;
  const tbMax = p.tbMax !== undefined && p.tbMax !== '' ? vKopeiki(p.tbMax) : vid.max;
  if (tbMin === null || tbMax === null || tbMin <= 0n || tbMax <= 0n) {
    return { oshibka: 'Базовая ставка должна быть положительным числом.' };
  }
  if (tbMin > tbMax) {
    return { oshibka: 'Нижняя граница базовой ставки не может быть больше верхней.' };
  }

  let kt = 100n;
  let gorodNazv = '';
  const gorod = GORODA_KT.find((g) => g.id === p.gorodId);
  if (!gorod) return { oshibka: 'Выберите город регистрации собственника.' };
  if (gorod.id === 'svoy') {
    const k = vSotye(p.ktSvoy);
    if (k === null || k < 50n || k > 350n) {
      return { oshibka: 'Впишите КТ из документа (число от 0,5 до 3,5).' };
    }
    kt = k;
    gorodNazv = `свой КТ ${formatKoef(kt)}`;
  } else {
    kt = gorod.kt;
    gorodNazv = gorod.nazv;
  }

  let km = 100n;
  let kmNazv = 'не применяется';
  if (vid.km) {
    const kmObj = naytiKm(p.moshchnost);
    if (!kmObj) return { oshibka: 'Укажите мощность двигателя в лошадиных силах (больше 0).' };
    km = kmObj.km;
    kmNazv = `${kmObj.nazv}`;
  }

  const ksObj = naytiKs(p.srokMes);
  if (!ksObj) return { oshibka: 'Укажите срок использования от 3 до 12 месяцев.' };
  const ks = ksObj.ks;

  const naDatu = p.naDatu ? razobratDatu(p.naDatu) : razobratDatu('2026-12-30');
  if (!naDatu) return { oshibka: 'Проверьте дату начала полиса.' };

  let ko = 100n;
  let kvs = 100n;
  let kbm = 100n;
  let razborVoditeley = [];
  let maxKbmVod = null;
  let maxKvsVod = null;

  if (p.bezOgranicheniy) {
    ko = vid.koBez;
    kbm = KBM_BEZ_OGRANICHENIY;
    kvs = 100n;
  } else {
    const vod = Array.isArray(p.voditeli) ? p.voditeli : [];
    if (!vod.length) return { oshibka: 'Добавьте хотя бы одного водителя или выберите полис без ограничений.' };

    for (let i = 0; i < vod.length; i++) {
      const v = vod[i];
      const imya = (v.imya || `Водитель ${i + 1}`).trim();
      const kbmObj = naytiKbm(v.kbmKlass);
      if (!kbmObj) return { oshibka: `${imya}: выберите класс КБМ от М до 13.` };

      let vozrast = v.vozrast;
      let stazh = v.stazh;
      if (v.dr) {
        const dtR = razobratDatu(v.dr);
        if (!dtR) return { oshibka: `${imya}: проверьте дату рождения.` };
        vozrast = polnyhLet(dtR, naDatu);
      }
      if (v.prava) {
        const dtP = razobratDatu(v.prava);
        if (!dtP) return { oshibka: `${imya}: проверьте дату выдачи прав.` };
        stazh = polnyhLet(dtP, naDatu);
      }
      if (vozrast < 16 || vozrast > 120) {
        return { oshibka: `${imya}: возраст на дату начала полиса должен быть не меньше 16 лет.` };
      }
      if (stazh < 0 || stazh > vozrast - 16) {
        return { oshibka: `${imya}: стаж не может быть отрицательным или превышать возраст минус 16 лет.` };
      }

      let kvsObj = { kvs: 100n };
      if (vid.kvs) {
        kvsObj = naytiKvs(vozrast, stazh);
        if (!kvsObj) return { oshibka: `${imya}: не удалось определить КВС.` };
      }

      const info = {
        imya,
        vozrast,
        stazh,
        kbmKlass: kbmObj.id,
        kbm: kbmObj.kbm,
        kvs: kvsObj.kvs,
        proizv: kbmObj.kbm * kvsObj.kvs,
      };
      razborVoditeley.push(info);
      if (!maxKbmVod || info.kbm > maxKbmVod.kbm) maxKbmVod = info;
      if (!maxKvsVod || info.kvs > maxKvsVod.kvs) maxKvsVod = info;
    }

    kbm = maxKbmVod.kbm;
    kvs = vid.kvs ? maxKvsVod.kvs : 100n;
  }

  const koefs = [kt, kbm, kvs, ko, km, ks];
  const minKop = umnozhitKoef(tbMin, koefs);
  const maxKop = umnozhitKoef(tbMax, koefs);

  return {
    vid,
    gorodNazv,
    kmNazv,
    ksNazv: ksObj.nazv,
    tbMin,
    tbMax,
    kt,
    kbm,
    kvs,
    ko,
    km,
    ks,
    minKop,
    maxKop,
    bezOgranicheniy: Boolean(p.bezOgranicheniy),
    voditeli: razborVoditeley,
    maxKbmVod,
    maxKvsVod,
    shagi: [
      ['Базовая ставка (ТБ)', `от ${formatRub(tbMin, { bezKop: true })} до ${formatRub(tbMax, { bezKop: true })}`],
      ['Территория (КТ)', `${formatKoef(kt)} (${gorodNazv})`],
      ['Бонус-малус (КБМ)', p.bezOgranicheniy ? `${formatKoef(kbm)} (класс 3 для открытого полиса)` : `${formatKoef(kbm)} (наибольший: ${maxKbmVod.imya}, класс ${maxKbmVod.kbmKlass})`],
      ['Возраст и стаж (КВС)', p.bezOgranicheniy ? '1 (не применяется без ограничений)' : vid.kvs ? `${formatKoef(kvs)} (наибольший: ${maxKvsVod.imya}, ${maxKvsVod.vozrast} лет, стаж ${maxKvsVod.stazh})` : '1 (не применяется для юрлица)'],
      ['Ограничение (КО)', p.bezOgranicheniy ? `${formatKoef(ko)} (без ограничений)` : '1 (список водителей)'],
      ['Мощность (КМ)', vid.km ? `${formatKoef(km)} (${kmNazv})` : '1 (не применяется)'],
      ['Срок использования (КС)', `${formatKoef(ks)} (${ksObj.nazv})`],
    ],
  };
}

/** Расчёт возврата при досрочном прекращении договора ОСАГО (п. 4 ст. 10 № 40-ФЗ). */
export function raschetVozvrata({ cenaRub, dataNachala, dataKonca, dataPrekrashcheniya }) {
  const cena = vKopeiki(cenaRub);
  if (cena === null || cena <= 0n) return { oshibka: 'Укажите стоимость полиса больше 0 руб.' };
  const d1 = razobratDatu(dataNachala);
  const d2 = razobratDatu(dataKonca);
  const dp = razobratDatu(dataPrekrashcheniya);
  if (!d1 || !d2 || !dp) return { oshibka: 'Проверьте все три даты (формат ДД.ММ.ГГГГ).' };

  const vsegoDney = dneyMezhdu(d1, d2) + 1;
  if (vsegoDney <= 0) return { oshibka: 'Дата окончания должна быть не раньше даты начала.' };

  if (dp < d1) {
    // Прекращение до начала действия – возврат полной части по закону (обычно расторгают до старта без удержания 23 %).
    return {
      vsegoDney,
      ostalosDney: vsegoDney,
      ispolzovanoDney: 0,
      vozvrKop: cena,
      uderzhKop: 0n,
      doNachala: true,
      visokosnyy: visokosnyy(d1.getUTCFullYear()) || visokosnyy(d2.getUTCFullYear()),
    };
  }
  if (dp > d2) {
    return {
      vsegoDney,
      ostalosDney: 0,
      ispolzovanoDney: vsegoDney,
      vozvrKop: 0n,
      uderzhKop: 0n,
      okonchen: true,
      visokosnyy: visokosnyy(d1.getUTCFullYear()) || visokosnyy(d2.getUTCFullYear()),
    };
  }

  // По правилам ОСАГО неиспользованные дни считаются со дня, следующего за датой прекращения.
  const ostalosDney = Math.max(0, dneyMezhdu(dp, d2));
  const ispolzovanoDney = vsegoDney - ostalosDney;
  // Возврат = цена * 77 / 100 * ostalosDney / vsegoDney (в копейках BigInt).
  const baza77 = okruglBig(cena * DOLYA_VOZVRATA_PCT, 100n);
  const vozvrKop = okruglBig(cena * DOLYA_VOZVRATA_PCT * BigInt(ostalosDney), 100n * BigInt(vsegoDney));
  const uderzhKop = okruglBig(cena * UDERZHANIE_PCT, 100n);

  return {
    cena,
    vsegoDney,
    ostalosDney,
    ispolzovanoDney,
    baza77,
    vozvrKop,
    uderzhKop,
    visokosnyy: visokosnyy(d1.getUTCFullYear()) || visokosnyy(d2.getUTCFullYear()),
  };
}

/** Сравнивает два расчёта («Что изменится») и возвращает разницу нижней и верхней границ. */
export function raznicaRaschetov(baza, novyy) {
  if (baza.oshibka) return baza;
  if (novyy.oshibka) return novyy;
  return {
    minRazn: novyy.minKop - baza.minKop,
    maxRazn: novyy.maxKop - baza.maxKop,
    baza,
    novyy,
  };
}

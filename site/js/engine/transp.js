// Движок калькулятора транспортного налога 2026–2027.
// Все денежные расчёты ведутся в копейках на BigInt.
import { BAZOVYE_STAVKI, REGIONY } from './transp-slova.js';

const MESYACY_ROD = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const DNI_NEDELI = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

export const abs = (n) => (n < 0n ? -n : n);

/** Целочисленное деление с математическим округлением (половина вверх). */
export function divRound(ch, zn) {
  if (zn <= 0n) throw new Error('Знаменатель должен быть больше нуля');
  const znak = ch < 0n ? -1n : 1n;
  const a = abs(ch);
  return znak * ((a * 2n + zn) / (zn * 2n));
}

/** Пробелы между разрядами числа (неразрывный пробел). */
export function tysyachi(s) {
  const znak = s.startsWith('-') || s.startsWith('−') ? s[0] : '';
  const chisto = znak ? s.slice(1) : s;
  return `${znak}${chisto.length > 3 ? chisto.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : chisto}`;
}

/** Разбор положительного числа (запятая или точка, пробелы). Возвращает { ch, zn } на BigInt или null. */
export function parseChislo(t) {
  const s = String(t ?? '').trim().replace(/[\s\u00a0]/g, '').replace(/[\u2212\u2013\u2014]/g, '-');
  if (!s) return null;
  let m = /^([+-]?)(\d{1,12})\/(\d{1,12})$/.exec(s);
  if (m) {
    const z = BigInt(m[3]);
    if (z === 0n) return null;
    const ch = BigInt(m[2]);
    return { ch: m[1] === '-' ? -ch : ch, zn: z };
  }
  m = /^([+-]?)(\d{0,12})(?:[.,](\d{0,6}))?$/.exec(s);
  if (!m || (!m[2] && !m[3])) return null;
  const d = m[3] ?? '';
  const v = BigInt((m[2] || '0') + d);
  return { ch: m[1] === '-' ? -v : v, zn: 10n ** BigInt(d.length) };
}

/** Перевести дробь { ch, zn } в строку с запятой, до k знаков. */
export function fmtDrob(dr, k = 2) {
  const znak = dr.ch < 0n ? '−' : '';
  const a = abs(dr.ch);
  const scale = 10n ** BigInt(k);
  const scaled = divRound(a * scale, dr.zn);
  const cel = scaled / scale;
  const ost = scaled % scale;
  if (ost === 0n || k === 0) return `${znak}${tysyachi(String(cel))}`;
  const drob = String(ost).padStart(k, '0').replace(/0+$/, '');
  return `${znak}${tysyachi(String(cel))},${drob}`;
}

/** Форматирование копеек BigInt в строку «1 234 руб.» или «1 234,50 руб.». */
export function fmtRub(kop, bezKopeekEsliNol = true) {
  const znak = kop < 0n ? '−' : '';
  const a = abs(kop);
  const rub = a / 100n;
  const k = a % 100n;
  if (bezKopeekEsliNol && k === 0n) return `${znak}${tysyachi(String(rub))}\u00a0руб.`;
  return `${znak}${tysyachi(String(rub))},${String(k).padStart(2, '0')}\u00a0руб.`;
}

/** Форматирование копеек BigInt в рубли без слова «руб.» (например для таблиц). */
export function fmtRubChislo(kop) {
  const znak = kop < 0n ? '−' : '';
  const a = abs(kop);
  const rub = a / 100n;
  const k = a % 100n;
  if (k === 0n) return `${znak}${tysyachi(String(rub))}`;
  return `${znak}${tysyachi(String(rub))},${String(k).padStart(2, '0')}`;
}

/** Округление налога до полных рублей (п. 6 ст. 52 НК РФ: менее 50 коп. отбрасываются, 50 коп. и более – вверх). */
export function okruglDoRublya(kop) {
  const znak = kop < 0n ? -1n : 1n;
  const a = abs(kop);
  const rub = a / 100n;
  const ost = a % 100n;
  const itogRub = ost >= 50n ? rub + 1n : rub;
  return znak * itogRub * 100n;
}

/** Перевод кВт в л. с.: 1 кВт = 1,35962 л. с., округление до сотых. Возвращает { ch, zn } (в сотых долях л. с.). */
export function kvtVLs(kvt) {
  // kvt: { ch, zn } -> (kvt * 135962 / 100000), округлить до сотых (знаменатель 100)
  const sotye = divRound(kvt.ch * 135962n * 100n, kvt.zn * 100000n);
  return { ch: sotye, zn: 100n };
}

/** Перевод л. с. в кВт: 1 л. с. = 0,7355 кВт, округление до сотых. */
export function lsVKvt(ls) {
  const sotye = divRound(ls.ch * 7355n * 100n, ls.zn * 10000n);
  return { ch: sotye, zn: 100n };
}

/** Поиск региона по коду. */
export function naytiRegion(kod) {
  return REGIONY.find((r) => r.kod === String(kod)) ?? null;
}

/**
 * Подобрать ставку в копейках BigInt за 1 л. с.
 * Возвращает { stavkaKop, stupen, istochnik, net2027 }.
 */
export function stavkaDlya(regionKod, vid, lsNum, god = 2026, svoyaStavkaKop = null) {
  if (regionKod === 'svoya') {
    if (svoyaStavkaKop === null || svoyaStavkaKop < 0n) {
      return { oshibka: 'Впишите ставку налога в рублях за 1 л. с.' };
    }
    return { stavkaKop: svoyaStavkaKop, stupen: 'ставка вручную', istochnik: 'введено вами', net2027: false };
  }
  if (vid !== 'legkovoy') {
    const tab = BAZOVYE_STAVKI[vid];
    if (!tab) return { oshibka: 'Неизвестный вид транспорта.' };
    for (const [verh, kop, nazv] of tab) {
      if (lsNum <= verh) {
        return { stavkaKop: kop, stupen: nazv, istochnik: 'базовая ставка НК РФ (ст. 361)', net2027: god >= 2027 };
      }
    }
  }
  const reg = naytiRegion(regionKod);
  if (!reg || !reg.stavki) return { oshibka: 'Выберите регион или впишите ставку вручную.' };
  const is2027 = god >= 2027 && Boolean(reg.stavki2027);
  const net2027 = god >= 2027 && !reg.stavki2027;
  const tab = is2027 ? reg.stavki2027 : reg.stavki;
  let pred = 0;
  for (const [verh, kop] of tab) {
    if (lsNum <= verh) {
      const stupen = verh === Infinity
        ? `свыше ${pred} л. с.`
        : pred === 0
          ? `до ${verh} л. с.`
          : `свыше ${pred} до ${verh} л. с.`;
      return {
        stavkaKop: kop,
        stupen,
        istochnik: `${reg.nazv}, ${is2027 ? '2027' : '2026'} г.`,
        net2027,
      };
    }
    pred = verh;
  }
  return { oshibka: 'Не удалось определить ставку.' };
}

/** Разобрать дату ДД.ММ.ГГГГ или ГГГГ-ММ-ДД. */
export function parseData(s) {
  const t = String(s ?? '').trim();
  if (!t) return null;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
  let y; let mo; let d;
  if (m) {
    y = Number(m[1]); mo = Number(m[2]); d = Number(m[3]);
  } else {
    m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t);
    if (!m) return null;
    d = Number(m[1]); mo = Number(m[2]); y = Number(m[3]);
  }
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || y < 1950 || y > 2100) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}

export function fmtData(dt) {
  if (!dt) return '';
  return `${String(dt.d).padStart(2, '0')}.${String(dt.m).padStart(2, '0')}.${dt.y}`;
}

/**
 * Посчитать число полных месяцев владения в указанном году по правилу 15-го числа (п. 3 ст. 362 НК РФ).
 * Если регистрация до 15-го числа включительно – месяц считается полным; с 16-го – не считается.
 * Если снятие с учёта до 15-го числа включительно – месяц не считается; с 16-го – считается.
 */
export function mesyacyVladeniya(god, dataPokupki = null, dataProdazhi = null) {
  const pok = typeof dataPokupki === 'string' ? parseData(dataPokupki) : dataPokupki;
  const prod = typeof dataProdazhi === 'string' ? parseData(dataProdazhi) : dataProdazhi;
  if (pok && prod) {
    const tPok = pok.y * 10000 + pok.m * 100 + pok.d;
    const tProd = prod.y * 10000 + prod.m * 100 + prod.d;
    if (tProd < tPok) return { oshibka: 'Дата продажи раньше даты покупки.' };
  }
  let start = 1;
  let end = 12;
  let nachaloPrichina = 'владели с начала года';
  let konecPrichina = 'владели до конца года';

  if (pok) {
    if (pok.y > god) return { mesyacy: 0, start: 0, end: 0, nachaloPrichina: 'купили позже этого года', konecPrichina: '' };
    if (pok.y === god) {
      if (pok.d <= 15) {
        start = pok.m;
        nachaloPrichina = `регистрация ${fmtData(pok)} (до 15-го включительно) – месяц учтён`;
      } else {
        start = pok.m + 1;
        nachaloPrichina = `регистрация ${fmtData(pok)} (с 16-го числа) – месяц не учтён`;
      }
    }
  }
  if (prod) {
    if (prod.y < god) return { mesyacy: 0, start: 0, end: 0, nachaloPrichina: 'продали раньше этого года', konecPrichina: '' };
    if (prod.y === god) {
      if (prod.d <= 15) {
        end = prod.m - 1;
        konecPrichina = `снятие ${fmtData(prod)} (до 15-го включительно) – месяц не учтён`;
      } else {
        end = prod.m;
        konecPrichina = `снятие ${fmtData(prod)} (с 16-го числа) – месяц учтён`;
      }
    }
  }
  const mesyacy = Math.max(0, end - start + 1);
  return { mesyacy, start, end, nachaloPrichina, konecPrichina };
}

/** Срок уплаты налога физическим лицом за указанный год с переносом выходного дня. */
export function srokUplaty(god) {
  const payYear = god + 1;
  let dt = new Date(Date.UTC(payYear, 11, 1)); // 1 декабря
  const ishodnyyDen = DNI_NEDELI[dt.getUTCDay()];
  let perenos = false;
  if (dt.getUTCDay() === 6) {
    dt = new Date(Date.UTC(payYear, 11, 3));
    perenos = true;
  } else if (dt.getUTCDay() === 0) {
    dt = new Date(Date.UTC(payYear, 11, 2));
    perenos = true;
  }
  const d = dt.getUTCDate();
  const m = dt.getUTCMonth();
  const y = dt.getUTCFullYear();
  return {
    data: `${String(d).padStart(2, '0')}.${String(m + 1).padStart(2, '0')}.${y}`,
    slova: `${d} ${MESYACY_ROD[m]} ${y} года`,
    denNedeli: DNI_NEDELI[dt.getUTCDay()],
    ishodnyyDen,
    perenos,
  };
}

/**
 * Основной расчёт транспортного налога.
 * Все деньги внутри считаются на BigInt в копейках.
 */
export function raschetNaloga({
  regionKod = '77',
  vid = 'legkovoy',
  moshchnost = '120',
  edinica = 'ls',
  god = 2026,
  mesyacy = 12,
  dataPokupki = '',
  dataProdazhi = '',
  rezhimVladeniya = 'mes',
  dolya = '1',
  koef = 1,
  svoyaStavka = '',
} = {}) {
  const mRaw = parseChislo(moshchnost);
  if (!mRaw || mRaw.ch <= 0n) return { oshibka: 'Впишите мощность двигателя больше нуля.' };
  if (Number(mRaw.ch) / Number(mRaw.zn) > 100000) return { oshibka: 'Слишком большая мощность. Проверьте число.' };

  let lsDr;
  let kvtDr;
  if (edinica === 'kvt') {
    kvtDr = mRaw;
    lsDr = kvtVLs(kvtDr);
  } else {
    lsDr = mRaw;
    kvtDr = lsVKvt(lsDr);
  }
  const lsNum = Number(lsDr.ch) / Number(lsDr.zn);

  let svoyaKop = null;
  if (regionKod === 'svoya') {
    const stRaw = parseChislo(svoyaStavka);
    if (!stRaw || stRaw.ch < 0n) return { oshibka: 'Впишите ставку налога в рублях за 1 л. с. (например, 25).' };
    svoyaKop = divRound(stRaw.ch * 100n, stRaw.zn);
  }

  const st = stavkaDlya(regionKod, vid, lsNum, Number(god), svoyaKop);
  if (st.oshibka) return { oshibka: st.oshibka };

  let mCount = Number(mesyacy);
  let vlDetali = null;
  if (rezhimVladeniya === 'daty') {
    vlDetali = mesyacyVladeniya(Number(god), dataPokupki, dataProdazhi);
    if (vlDetali.oshibka) return { oshibka: vlDetali.oshibka };
    mCount = vlDetali.mesyacy;
  } else {
    if (!Number.isInteger(mCount) || mCount < 0 || mCount > 12) {
      return { oshibka: 'Выберите число месяцев от 0 до 12.' };
    }
  }

  const dolyaDr = parseChislo(dolya || '1');
  if (!dolyaDr || dolyaDr.ch <= 0n || dolyaDr.ch > dolyaDr.zn) {
    return { oshibka: 'Доля должна быть больше 0 и не больше 1 (например, 1, 1/2 или 0,5).' };
  }

  const kVal = BigInt(koef === 3 ? 3 : 1);
  // Формула: (мощность * ставка_коп * koef * месяцы * доля_числитель) / (12 * доля_знаменатель * мощность_знаменатель)
  const chislitel = lsDr.ch * st.stavkaKop * kVal * BigInt(mCount) * dolyaDr.ch;
  const znamenatel = lsDr.zn * 12n * dolyaDr.zn;
  const tochnoKop = divRound(chislitel, znamenatel);
  const itogKop = okruglDoRublya(tochnoKop);
  const tochnyyDel = (chislitel * 100n) % (znamenatel * 100n) === 0n;

  const godovoyKop = okruglDoRublya(divRound(lsDr.ch * st.stavkaKop * kVal * dolyaDr.ch, lsDr.zn * dolyaDr.zn));
  const srok = srokUplaty(Number(god));

  const shagi = [];
  if (edinica === 'kvt') {
    shagi.push(`Перевод мощности: ${fmtDrob(kvtDr, 2)} кВт · 1,35962 ≈ ${fmtDrob(lsDr, 2)} л. с.`);
  } else {
    shagi.push(`Мощность: ${fmtDrob(lsDr, 2)} л. с. (≈ ${fmtDrob(kvtDr, 2)} кВт).`);
  }
  shagi.push(`Ставка (${st.istochnik}, ${st.stupen}): ${fmtRub(st.stavkaKop, true)} за 1 л. с.`);
  if (vlDetali) {
    shagi.push(`Месяцы владения за ${god} год: ${mCount} из 12 (${vlDetali.nachaloPrichina}${vlDetali.konecPrichina ? `; ${vlDetali.konecPrichina}` : ''}).`);
  } else {
    shagi.push(`Коэффициент владения: ${mCount} : 12.`);
  }
  if (kVal === 3n) shagi.push('Повышающий коэффициент для дорогого автомобиля: 3.');
  if (dolyaDr.ch !== dolyaDr.zn) shagi.push(`Ваша доля: ${dolyaDr.ch}/${dolyaDr.zn}.`);
  const bazovyyZnak = tochnyyDel ? '=' : '≈';
  shagi.push(`Расчёт: ${fmtDrob(lsDr, 2)} · ${fmtRubChislo(st.stavkaKop)}${kVal === 3n ? ' · 3' : ''} · ${mCount} : 12${dolyaDr.ch !== dolyaDr.zn ? ` · ${dolyaDr.ch}/${dolyaDr.zn}` : ''} ${bazovyyZnak} ${fmtRub(tochnoKop, false)}`);
  if (itogKop !== tochnoKop) {
    shagi.push(`Округление до полных рублей (ст. 52 НК РФ): ${fmtRub(itogKop, true)}`);
  }

  return {
    itogKop,
    tochnoKop,
    godovoyKop,
    lsDr,
    kvtDr,
    stavkaKop: st.stavkaKop,
    stupen: st.stupen,
    istochnik: st.istochnik,
    net2027: st.net2027,
    mesyacy: mCount,
    vlDetali,
    dolyaDr,
    koef: Number(kVal),
    srok,
    god: Number(god),
    shagi,
    tochnyyZnak: tochnoKop === itogKop && tochnyyDel ? '=' : '≈',
  };
}

/** Помощник 2: покупка или продажа в середине года – расчёт за два соседних года. */
export function dvaGodaProdazha(p) {
  const god1 = Number(p.god) || 2026;
  const god2 = god1 + 1;
  const r1 = raschetNaloga({ ...p, god: god1, rezhimVladeniya: 'daty' });
  if (r1.oshibka) return r1;
  const r2 = raschetNaloga({ ...p, god: god2, rezhimVladeniya: 'daty' });
  if (r2.oshibka) return r2;
  return { god1, god2, r1, r2, summaKop: r1.itogKop + r2.itogKop };
}

/** Помощник 3: сравнение ступеней мощности (за год и за 5 лет). */
export function sravnitMoshchnost(regionKod, vid, lsList, god = 2026, svoyaStavka = '') {
  const out = [];
  for (const raw of lsList) {
    const r = raschetNaloga({ regionKod, vid, moshchnost: String(raw), edinica: 'ls', god, mesyacy: 12, dolya: '1', koef: 1, svoyaStavka });
    if (r.oshibka) continue;
    out.push({
      ls: fmtDrob(r.lsDr, 2),
      stupen: r.stupen,
      stavkaKop: r.stavkaKop,
      godKop: r.itogKop,
      pyatLetKop: r.itogKop * 5n,
    });
  }
  return out;
}

/** Помощник 4: проверка суммы из налогового уведомления. */
export function proveritUvedomlenie(raschet, summaStr) {
  if (!raschet || raschet.oshibka) return { oshibka: raschet?.oshibka || 'Сначала проверьте данные расчёта выше.' };
  const sDr = parseChislo(summaStr);
  if (!sDr || sDr.ch < 0n) return { oshibka: 'Впишите сумму из уведомления в рублях.' };
  const uvedKop = divRound(sDr.ch * 100n, sDr.zn);
  const raznica = uvedKop - raschet.itogKop;
  const prichiny = [];
  if (raznica === 0n) {
    return { sovpadaet: true, uvedKop, raschetKop: raschet.itogKop, raznica: 0n, prichiny: [] };
  }
  if (raschet.koef === 1 && abs(uvedKop - raschet.itogKop * 3n) <= 100n) {
    prichiny.push('Сумма ровно в 3 раза больше: возможно, автомобиль попал в перечень Минпромторга (коэффициент 3).');
  }
  if (uvedKop === 0n || abs(raznica) > 0n) {
    if (raschet.mesyacy === 12 && uvedKop < raschet.itogKop && uvedKop > 0n) {
      const mApprox = Math.round((Number(uvedKop) / Number(raschet.itogKop)) * 12);
      if (mApprox >= 1 && mApprox <= 11) {
        prichiny.push(`Сумма похожа на налог за ${mApprox} мес. из 12: проверьте дату постановки или снятия с учёта.`);
      }
    }
    if (uvedKop < raschet.itogKop) {
      prichiny.push('Возможно, налоговая автоматически применила региональную льготу или перерасчёт за прошлые годы.');
    }
    if (uvedKop > raschet.itogKop) {
      prichiny.push('Проверьте точную мощность в ПТС (иногда она дробная или указана в кВт), ставку вашего региона за нужный год и долю владения.');
    }
    if (abs(raznica) <= 200n) {
      prichiny.push('Разница в пределах 1–2 руб.: возможно, иное округление дробной мощности или ставки.');
    }
  }
  return { sovpadaet: false, uvedKop, raschetKop: raschet.itogKop, raznica, prichiny };
}

/** Склонение слова «месяц». */
export function formaMes(n) {
  const k = Math.abs(n) % 100;
  const e = k % 10;
  if (k >= 11 && k <= 19) return `${n} месяцев`;
  if (e === 1) return `${n} месяц`;
  if (e >= 2 && e <= 4) return `${n} месяца`;
  return `${n} месяцев`;
}

// Движок калькулятора взносов ИП за себя (ст. 430, 432, 346.21, 346.51, 346.18 НК РФ).
// Все денежные расчёты выполняются в целых копейках на BigInt без погрешности плавающей точки.

import {
  DATA_OBNOVLENIYA,
  DNI_NEDELI,
  MESYACY,
  MESYACY_KOR,
  MESYACY_ROD,
  PRAZDNIKI_FIX,
  PRICHINY_OSVOBOZHDENIYA,
  REZHIMY,
  STAVKI_PO_GODAM,
} from './vznos-slova.js';

export {
  DATA_OBNOVLENIYA,
  MESYACY,
  MESYACY_KOR,
  MESYACY_ROD,
  PRICHINY_OSVOBOZHDENIYA,
  REZHIMY,
  STAVKI_PO_GODAM,
};

const NBSP = '\u00a0';

/** Проверка високосного года. */
export function visokosnyy(g) {
  return (g % 4 === 0 && g % 100 !== 0) || g % 400 === 0;
}

/** Количество календарных дней в месяце (m: 1..12). */
export function dneyVMesyace(g, m) {
  if (m === 2) return visokosnyy(g) ? 29 : 28;
  return [4, 6, 9, 11].includes(m) ? 30 : 31;
}

/** Проверка корректности даты { g, m, d }. */
export function korrektnaData(dt) {
  if (!dt || !Number.isInteger(dt.g) || !Number.isInteger(dt.m) || !Number.isInteger(dt.d)) return false;
  if (dt.g < 2000 || dt.g > 2100 || dt.m < 1 || dt.m > 12) return false;
  return dt.d >= 1 && dt.d <= dneyVMesyace(dt.g, dt.m);
}

/** Перевод даты в номер дня UTC (для точных вычитаний без часовых поясов). */
export function dataVChislo(dt) {
  return Math.floor(Date.UTC(dt.g, dt.m - 1, dt.d) / 86400000);
}

/** Обратный перевод номера дня UTC в { g, m, d }. */
export function chisloVDatu(n) {
  const u = new Date(n * 86400000);
  return { g: u.getUTCFullYear(), m: u.getUTCMonth() + 1, d: u.getUTCDate() };
}

/** Разбор строки даты: «ДД.ММ.ГГГГ» или «ГГГГ-ММ-ДД». */
export function razobratDatu(s) {
  if (s && typeof s === 'object' && 'g' in s) return korrektnaData(s) ? { g: s.g, m: s.m, d: s.d } : null;
  const t = String(s ?? '').trim();
  if (!t) return null;
  let m = t.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (m) {
    const dt = { d: Number(m[1]), m: Number(m[2]), g: Number(m[3]) };
    return korrektnaData(dt) ? dt : null;
  }
  m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    const dt = { g: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
    return korrektnaData(dt) ? dt : null;
  }
  return null;
}

const dvaZ = (n) => String(n).padStart(2, '0');

/** Формат для людей: 31.12.2026. */
export function formatDatu(dt) {
  if (!dt) return '';
  return `${dvaZ(dt.d)}.${dvaZ(dt.m)}.${dt.g}`;
}

/** Формат словами: 28 декабря 2026 года. */
export function formatDatuSlovo(dt, sGodom = true) {
  if (!dt) return '';
  return `${dt.d} ${MESYACY_ROD[dt.m - 1]}${sGodom ? ` ${dt.g}` : ''}`;
}

/** Прибавить n календарных дней к дате. */
export function pribavitDni(dt, n) {
  return chisloVDatu(dataVChislo(dt) + n);
}

/** День недели (0 – воскресенье, 6 – суббота). */
export function denNedeli(dt) {
  return new Date(Date.UTC(dt.g, dt.m - 1, dt.d)).getUTCDay();
}

/** Проверка выходного или фиксированного праздника. */
export function vyhodnoyLi(dt) {
  const dow = denNedeli(dt);
  if (dow === 0 || dow === 6) return true;
  const key = `${dvaZ(dt.m)}-${dvaZ(dt.d)}`;
  return PRAZDNIKI_FIX.includes(key);
}

/** Перенос срока уплаты на ближайший рабочий день (п. 7 ст. 6.1 НК РФ). */
export function perevodVyhodnogo(dt) {
  let cur = { ...dt };
  let pereneseno = false;
  let guard = 0;
  while (vyhodnoyLi(cur) && guard < 20) {
    cur = pribavitDni(cur, 1);
    pereneseno = true;
    guard++;
  }
  return {
    ishodnaya: dt,
    itog: cur,
    pereneseno,
    denNedeli: DNI_NEDELI[denNedeli(cur)],
  };
}

/** Склонение русских существительных: sklonenie(5, 'день', 'дня', 'дней'). */
export function sklonenie(n, f1, f2, f5) {
  const m = Math.abs(Math.trunc(Number(n))) % 100;
  if (m >= 11 && m <= 19) return f5;
  const k = m % 10;
  if (k === 1) return f1;
  if (k >= 2 && k <= 4) return f2;
  return f5;
}

/** Математическое округление деления положительных/знаковых BigInt: num / den. */
export function delitOkrugl(num, den) {
  if (den === 0n) throw new Error('Деление на ноль');
  const znak = (num < 0n) !== (den < 0n) ? -1n : 1n;
  const a = num < 0n ? -num : num;
  const b = den < 0n ? -den : den;
  const q = a / b;
  const r = a % b;
  const za = r * 2n >= b ? q + 1n : q;
  return znak * za;
}

/** Разбор денежной строки в копейки (BigInt). Принимает пробелы, запятую, точку. */
export function razobratSumu(s) {
  if (typeof s === 'bigint') return s;
  if (typeof s === 'number') {
    if (!Number.isFinite(s)) return null;
    return BigInt(Math.round(s * 100));
  }
  let t = String(s ?? '').trim();
  if (!t) return null;
  t = t.replace(/[\s\u00a0\u202f]/g, '').replace(/руб\.?|₽/gi, '').replace(/−/g, '-');
  if (!t) return null;
  if (t.includes('/')) {
    const ch = t.split('/');
    if (ch.length !== 2) return null;
    const a = razobratSumu(ch[0]);
    const b = razobratSumu(ch[1]);
    if (a === null || b === null || b === 0n) return null;
    return delitOkrugl(a * 100n, b);
  }
  // Если и точка, и запятая – точка считается разделителем тысяч.
  if (t.includes(',') && t.includes('.')) {
    t = t.replace(/\./g, '').replace(',', '.');
  } else {
    t = t.replace(',', '.');
  }
  const m = t.match(/^(-)?(\d+)(?:\.(\d+))?$/);
  if (!m) return null;
  const znak = m[1] ? -1n : 1n;
  const cel = BigInt(m[2]);
  const drobStr = m[3] ?? '';
  if (drobStr.length <= 2) {
    const kop = BigInt(drobStr.padEnd(2, '0'));
    return znak * (cel * 100n + kop);
  }
  // Округляем до ближайшей копейки по 3-му знаку.
  const baza = cel * 100n + BigInt(drobStr.slice(0, 2));
  const dop = Number(drobStr[2]) >= 5 ? 1n : 0n;
  return znak * (baza + dop);
}

/** Разделение разрядов целого BigInt неразрывным пробелом. */
export function gruppyCifr(big) {
  const znak = big < 0n ? '−' : '';
  const s = (big < 0n ? -big : big).toString();
  const out = s.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return znak + out;
}

/** Формат копеек (BigInt) в строку «57 390,00 руб.» или «57 390 руб.». */
export function formatRub(kop, { kopeiki = 'auto', suf = ' руб.' } = {}) {
  const k = typeof kop === 'bigint' ? kop : razobratSumu(kop) ?? 0n;
  const znak = k < 0n ? '−' : '';
  const a = k < 0n ? -k : k;
  const rub = a / 100n;
  const ost = a % 100n;
  const pokazatKop = kopeiki === true || (kopeiki === 'auto' && ost !== 0n);
  const res = pokazatKop
    ? `${znak}${gruppyCifr(rub)},${ost.toString().padStart(2, '0')}`
    : `${znak}${gruppyCifr(rub)}`;
  return suf ? `${res}${suf}` : res;
}

/** Короткая проверка числа для шаблонов: без «руб.» и с точными копейками при наличии. */
export const formatChislo = (kop) => formatRub(kop, { kopeiki: 'auto', suf: '' });

/** Разбивка периода [nachalo, konec] внутри года на месяцы. */
export function razbitPoMesyacam(g, nachalo, konec) {
  const p = dataVChislo(nachalo);
  const k = dataVChislo(konec);
  const mesyacy = [];
  for (let m = 1; m <= 12; m++) {
    const vsegoDney = dneyVMesyace(g, m);
    const ms = dataVChislo({ g, m, d: 1 });
    const me = dataVChislo({ g, m, d: vsegoDney });
    const a = Math.max(p, ms);
    const b = Math.min(k, me);
    if (a > b) {
      mesyacy.push({ m, nazv: MESYACY[m - 1], kor: MESYACY_KOR[m - 1], dney: 0, vsegoDney, polnyy: false });
    } else {
      const dney = b - a + 1;
      mesyacy.push({ m, nazv: MESYACY[m - 1], kor: MESYACY_KOR[m - 1], dney, vsegoDney, polnyy: dney === vsegoDney });
    }
  }
  return mesyacy;
}

/** Ставки на год с учётом пользовательских переопределений. */
export function poluchitStavki(god, svoi = null) {
  const baza = STAVKI_PO_GODAM[god] ?? STAVKI_PO_GODAM[2026];
  const fiksKop = svoi?.fiksKop ?? baza.fiksKop;
  const porogKop = svoi?.porogKop ?? baza.porogKop;
  const predelDopKop = svoi?.predelDopKop ?? baza.predelDopKop;
  return {
    ...baza,
    god,
    fiksKop,
    porogKop,
    predelDopKop,
    srokFiks: { d: 28, m: 12, g: god },
    srokDop: { d: 1, m: 7, g: god + 1 },
  };
}

/**
 * Основной расчёт взносов ИП за себя (помощник 1).
 *
 * Правило ФНС (ст. 430 НК РФ):
 * 1) Полные месяцы: (fiks / 12) * polnyhMesyacev
 * 2) Неполные месяцы: (fiks / 12) * dney / dneyVMesyace (включая день регистрации и день закрытия)
 * 3) Дополнительный взнос: 1 % от (dohod - 300 000), но не выше predelDopKop.
 */
export function raschetVznosov({
  god = 2026,
  dataReg = null,
  dataZak = null,
  dohod = 0n,
  rezhim = 'usn_d',
  fiksKop = null,
  predelDopKop = null,
} = {}) {
  const g = Number(god);
  if (!Number.isInteger(g) || g < 2000 || g > 2100) {
    return { oshibka: 'Укажите год числом от 2000 до 2100.' };
  }
  const st = poluchitStavki(g, {
    fiksKop: fiksKop !== null ? razobratSumu(fiksKop) : null,
    predelDopKop: predelDopKop !== null ? razobratSumu(predelDopKop) : null,
  });
  if (st.fiksKop < 0n || st.predelDopKop < 0n) {
    return { oshibka: 'Суммы взносов не могут быть отрицательными.' };
  }

  const dohodKop = razobratSumu(dohod);
  if (dohodKop === null) {
    return { oshibka: 'Введите доход числом, дробную часть – через запятую.' };
  }
  if (dohodKop < 0n) {
    return { oshibka: 'Доход не может быть отрицательным.' };
  }

  const godNach = { g, m: 1, d: 1 };
  const godKon = { g, m: 12, d: 31 };

  let reg = dataReg ? razobratDatu(dataReg) : godNach;
  let zak = dataZak ? razobratDatu(dataZak) : godKon;
  if (dataReg && !reg) return { oshibka: 'Проверьте дату регистрации (формат ДД.ММ.ГГГГ).' };
  if (dataZak && !zak) return { oshibka: 'Проверьте дату закрытия (формат ДД.ММ.ГГГГ).' };

  if (dataReg && dataZak && dataVChislo(zak) < dataVChislo(reg)) {
    return { oshibka: 'Дата закрытия не может быть раньше даты регистрации.' };
  }

  // Если ИП зарегистрирован после окончания расчётного года или закрыт до его начала.
  const nachalo = dataVChislo(reg) > dataVChislo(godNach) ? reg : godNach;
  const konec = dataVChislo(zak) < dataVChislo(godKon) ? zak : godKon;

  const zakrytVGodu = Boolean(dataZak) && zak.g === g;
  const vesGod = dataVChislo(nachalo) === dataVChislo(godNach) && dataVChislo(konec) === dataVChislo(godKon);

  let mesyacy = [];
  let polnyh = 0;
  let vsegoDney = 0;
  let zaPolnyeKop = 0n;
  let zaNepolnyeKop = 0n;
  let fiksItogoKop = 0n;

  if (dataVChislo(nachalo) <= dataVChislo(konec)) {
    mesyacy = razbitPoMesyacam(g, nachalo, konec);
    for (const row of mesyacy) {
      if (row.dney === 0) {
        row.vznosKop = 0n;
        continue;
      }
      vsegoDney += row.dney;
      if (row.polnyy) {
        polnyh++;
        row.vznosKop = delitOkrugl(st.fiksKop, 12n);
      } else {
        row.vznosKop = delitOkrugl(st.fiksKop * BigInt(row.dney), 12n * BigInt(row.vsegoDney));
      }
    }
    if (vesGod) {
      zaPolnyeKop = st.fiksKop;
      zaNepolnyeKop = 0n;
      fiksItogoKop = st.fiksKop;
    } else {
      zaPolnyeKop = delitOkrugl(st.fiksKop * BigInt(polnyh), 12n);
      // Точная сумма по неполным месяцам по формуле ФНС (округление каждого неполного месяца).
      zaNepolnyeKop = mesyacy.filter((x) => x.dney > 0 && !x.polnyy).reduce((s, x) => s + x.vznosKop, 0n);
      fiksItogoKop = zaPolnyeKop + zaNepolnyeKop;
    }
  } else {
    mesyacy = razbitPoMesyacam(g, godKon, godNach); // все по 0 дней
  }

  // 1 % с превышения 300 000 руб.
  const prevyshenieKop = dohodKop > st.porogKop ? dohodKop - st.porogKop : 0n;
  const dopBezLimitaKop = prevyshenieKop > 0n ? delitOkrugl(prevyshenieKop, 100n) : 0n;
  const obrezano = dopBezLimitaKop > st.predelDopKop;
  const dopItogoKop = obrezano ? st.predelDopKop : dopBezLimitaKop;

  const itogoKop = fiksItogoKop + dopItogoKop;

  // Сроки уплаты с учётом переноса выходного (п. 7 ст. 6.1 НК РФ) и закрытия ИП (п. 5 ст. 432 НК РФ).
  let srokFiksObj;
  let srokDopObj;
  if (zakrytVGodu) {
    const s15 = perevodVyhodnogo(pribavitDni(zak, 15));
    srokFiksObj = { ...s15, prichina: '15 календарных дней после закрытия ИП (п. 5 ст. 432 НК РФ)' };
    srokDopObj = { ...s15, prichina: '15 календарных дней после закрытия ИП (п. 5 ст. 432 НК РФ)' };
  } else {
    srokFiksObj = { ...perevodVyhodnogo(st.srokFiks), prichina: 'единый срок фиксированных взносов (ст. 432 НК РФ)' };
    srokDopObj = { ...perevodVyhodnogo(st.srokDop), prichina: 'срок уплаты 1 % за прошлый год (ст. 432 НК РФ)' };
  }

  const shagi = [];
  if (vesGod) {
    shagi.push({
      zag: 'Полный год работы',
      tekst: `Фиксированные взносы за ${g} год = ${formatRub(st.fiksKop)}`,
    });
  } else if (vsegoDney === 0) {
    shagi.push({
      zag: 'Нет дней работы в году',
      tekst: `В ${g} году статус ИП не действовал, фиксированная часть = 0 руб.`,
    });
  } else {
    shagi.push({
      zag: `Полные месяцы (${polnyh})`,
      tekst: `${formatRub(st.fiksKop, { suf: '' })} : 12 · ${polnyh} ${polnyh === 12 ? '=' : '≈'} ${formatRub(zaPolnyeKop)}`,
    });
    const nepoln = mesyacy.filter((x) => x.dney > 0 && !x.polnyy);
    for (const m of nepoln) {
      shagi.push({
        zag: `Неполный месяц: ${m.nazv}`,
        tekst: `${formatRub(st.fiksKop, { suf: '' })} : 12 : ${m.vsegoDney} · ${m.dney} ≈ ${formatRub(m.vznosKop)} (${m.dney} ${sklonenie(m.dney, 'день', 'дня', 'дней')} из ${m.vsegoDney})`,
      });
    }
    shagi.push({
      zag: 'Постоянная часть итого',
      tekst: `${formatRub(zaPolnyeKop, { suf: '' })} + ${formatRub(zaNepolnyeKop, { suf: '' })} ${vesGod ? '=' : '≈'} ${formatRub(fiksItogoKop)}`,
    });
  }

  if (prevyshenieKop > 0n) {
    shagi.push({
      zag: 'Дополнительный взнос 1 %',
      tekst: `(${formatRub(dohodKop, { suf: '' })} − 300${NBSP}000) · 1 % = ${formatRub(dopBezLimitaKop)}${obrezano ? `, но не выше ${formatRub(st.predelDopKop)}` : ''}`,
    });
  } else {
    shagi.push({
      zag: 'Дополнительный взнос 1 %',
      tekst: `Доход не выше 300${NBSP}000 руб., поэтому 1 % = 0 руб.`,
    });
  }

  shagi.push({
    zag: 'Итого за год',
    tekst: `${formatRub(fiksItogoKop, { suf: '' })} + ${formatRub(dopItogoKop, { suf: '' })} ${vesGod || vsegoDney === 0 ? '=' : '≈'} ${formatRub(itogoKop)}`,
  });

  const nepolnyh = mesyacy.filter((x) => x.dney > 0 && !x.polnyy).length;

  return {
    god: g,
    rezhim,
    vesGod,
    zakrytVGodu,
    nachalo,
    konec,
    polnyh,
    nepolnyh,
    vsegoDney,
    dohodKop,
    prevyshenieKop,
    fiksPolnyyGodKop: st.fiksKop,
    zaPolnyeKop,
    zaNepolnyeKop,
    fiksItogoKop,
    dopBezLimitaKop,
    dopItogoKop,
    predelDopKop: st.predelDopKop,
    obrezano,
    itogoKop,
    srokFiks: srokFiksObj,
    srokDop: srokDopObj,
    kbk: st.kbk,
    mesyacy,
    shagi,
    tochno: vesGod || vsegoDney === 0 || nepolnyh === 0 && (st.fiksKop * BigInt(polnyh)) % 12n === 0n,
  };
}

/**
 * Помощник 2 «Уменьшить налог» (УСН «доходы»).
 * Распределяет годовые взносы нарастающим итогом по кварталам с учётом лимита 100 % (без работников) или 50 % (с работниками).
 */
export function raschetUmensheniya({
  kvartaly = [0n, 0n, 0n, 0n],
  vznosy = 0n,
  sRabotnikami = false,
} = {}) {
  const vznosyKop = razobratSumu(vznosy);
  if (vznosyKop === null || vznosyKop < 0n) {
    return { oshibka: 'Укажите сумму взносов неотрицательным числом.' };
  }
  const nalogi = kvartaly.map((x) => razobratSumu(x));
  if (nalogi.length !== 4 || nalogi.some((x) => x === null || x < 0n)) {
    return { oshibka: 'Укажите налог по каждому из четырёх кварталов.' };
  }

  let ostatok = vznosyKop;
  let vsegoNalog = 0n;
  let vsegoUmensheno = 0n;
  let vsegoKUpalate = 0n;
  const stroki = [];

  for (let i = 0; i < 4; i++) {
    const nalog = nalogi[i];
    const limit = sRabotnikami ? delitOkrugl(nalog, 2n) : nalog;
    const vychet = ostatok < limit ? ostatok : limit;
    const kUpalate = nalog - vychet;
    ostatok -= vychet;
    vsegoNalog += nalog;
    vsegoUmensheno += vychet;
    vsegoKUpalate += kUpalate;
    stroki.push({
      kvartal: i + 1,
      nazv: `${i + 1} квартал`,
      nalogKop: nalog,
      limitKop: limit,
      umenshenoKop: vychet,
      kUplateKop: kUpalate,
    });
  }

  return {
    sRabotnikami: Boolean(sRabotnikami),
    vznosyKop,
    vsegoNalogKop: vsegoNalog,
    vsegoUmenshenoKop: vsegoUmensheno,
    vsegoKUplateKop: vsegoKUpalate,
    neIspolzovanoKop: ostatok,
    stroki,
  };
}

/**
 * Помощник 3 «Отложить по частям»: делит сумму на части по месяцам или кварталам.
 */
export function raschetPoChastyam({ summa = 0n, period = 'kvartal', chastey = null } = {}) {
  const summaKop = razobratSumu(summa);
  if (summaKop === null || summaKop < 0n) {
    return { oshibka: 'Укажите сумму неотрицательным числом.' };
  }
  const n = chastey !== null ? Number(chastey) : (period === 'mesyac' ? 12 : 4);
  if (!Number.isInteger(n) || n < 1 || n > 12) {
    return { oshibka: 'Число частей должно быть от 1 до 12.' };
  }
  const bigN = BigInt(n);
  const baza = summaKop / bigN;
  const ost = summaKop % bigN;
  const spiski = [];
  for (let i = 0; i < n; i++) {
    spiski.push({
      nomer: i + 1,
      podpis: period === 'mesyac' ? `${i + 1}-й месяц` : `${i + 1}-й квартал`,
      summaKop: i === n - 1 ? baza + ost : baza,
    });
  }
  return {
    summaKop,
    period,
    chastey: n,
    bazaKop: baza,
    poslednyayaKop: baza + ost,
    ostatokKop: ost,
    spiski,
  };
}

/**
 * Помощник 4 «Освобождение» (п. 7 ст. 430 НК РФ).
 * Считает, на сколько меньше нужно заплатить фиксированных взносов за указанный период освобождения.
 */
export function raschetOsvobozhdeniya({
  god = 2026,
  nachalo = null,
  konec = null,
  prichina = 'rebenok',
  fiksKop = null,
} = {}) {
  const g = Number(god);
  if (!Number.isInteger(g) || g < 2000 || g > 2100) {
    return { oshibka: 'Укажите год числом от 2000 до 2100.' };
  }
  const dtN = razobratDatu(nachalo);
  const dtK = razobratDatu(konec);
  if (!dtN || !dtK) {
    return { oshibka: 'Укажите обе даты периода освобождения.' };
  }
  if (dataVChislo(dtK) < dataVChislo(dtN)) {
    return { oshibka: 'Дата окончания не может быть раньше даты начала.' };
  }
  const st = poluchitStavki(g, { fiksKop: fiksKop !== null ? razobratSumu(fiksKop) : null });
  const r = raschetVznosov({ god: g, dataReg: dtN, dataZak: dtK, dohod: 0n, fiksKop: st.fiksKop });
  if (r.oshibka) return r;

  const umenshenieKop = r.fiksItogoKop;
  const kUplateKop = st.fiksKop > umenshenieKop ? st.fiksKop - umenshenieKop : 0n;
  const prichinaText = PRICHINY_OSVOBOZHDENIYA.find((x) => x[0] === prichina)?.[1] ?? PRICHINY_OSVOBOZHDENIYA[0][1];

  return {
    god: g,
    prichina,
    prichinaText,
    nachalo: dtN,
    konec: dtK,
    dney: r.vsegoDney,
    polnyhMes: r.polnyh,
    fiksGodKop: st.fiksKop,
    umenshenieKop,
    kUplateKop,
    tochno: r.tochno,
  };
}

// Движок расчёта военной пенсии РФ на 2026–2027 годы. Без DOM.
import {
  MESYACY,
  MESYACY_ROD,
  NADBAVKA_VYSLUGA,
  NORMY,
  PERIODY,
  PRAZDNIKI,
  TARIFY,
  ZVANIYA,
} from './voenpen-slova.js';

export const NBSP = '\u00a0';

/** Разбор числа из пользовательского ввода (запятая или точка, пробелы). */
export function razborChisla(s) {
  if (s === null || s === undefined) return NaN;
  const t = String(s).replace(/[\s\u00a0]/g, '').replace(',', '.');
  if (!t || !/^-?\d+(\.\d+)?$/.test(t)) return NaN;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}

/** Округление до копейки по правилам арифметики. */
export const okrKop = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Форматирование рублей с неразрывным пробелом между разрядами и запятой. */
export function rub(n, sRub = true) {
  const z = n < 0 ? '−' : '';
  const abs = Math.abs(okrKop(n));
  const [cel, kop] = abs.toFixed(2).split('.');
  const celStr = cel.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${z}${celStr},${kop}${sRub ? `${NBSP}руб.` : ''}`;
}

/** Форматирование целого числа или процента без лишних нулей. */
export function chisloStr(n, znakov = 2) {
  const z = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  const s = abs.toFixed(znakov).replace(/\.?0+$/, '').replace('.', ',');
  const [cel, drob] = s.split(',');
  const celStr = cel.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return z + (drob ? `${celStr},${drob}` : celStr);
}

/** Окончание слова «год / года / лет». */
export function sklonLet(n) {
  const m = Math.floor(Math.abs(n));
  if (m % 10 === 1 && m % 100 !== 11) return 'год';
  if (m % 10 >= 2 && m % 10 <= 4 && (m % 100 < 10 || m % 100 >= 20)) return 'года';
  return 'лет';
}

/** Окончание слова «балл / балла / баллов». */
export function sklonBall(n) {
  const m = Math.floor(Math.abs(n));
  if (n !== Math.floor(n)) return 'балла';
  if (m % 10 === 1 && m % 100 !== 11) return 'балл';
  if (m % 10 >= 2 && m % 10 <= 4 && (m % 100 < 10 || m % 100 >= 20)) return 'балла';
  return 'баллов';
}

/** Процент надбавки за выслугу лет к сумме окладов (ФЗ № 306-ФЗ, ч. 13 ст. 2). */
export function nadbavkaVyslugaProcent(letVyslugi) {
  const y = Math.floor(letVyslugi);
  if (y < 2) return 0;
  for (const [ot, doo, p] of NADBAVKA_VYSLUGA) {
    if (y >= ot && y < doo) return p;
  }
  return 40;
}

/** Процент пенсии от денежного довольствия (ст. 14 Закона № 4468-1). */
export function procentPensii(vysluga, smeshannaya = false) {
  const y = Math.floor(vysluga);
  if (smeshannaya) {
    if (y < NORMY.smeshMin) return { procent: 0, bezPredela: 0, oshibka: `Для смешанной пенсии нужен общий стаж не менее ${NORMY.smeshMin} лет.` };
    const raw = NORMY.smeshBaza + (y - NORMY.smeshMin) * NORMY.smeshShag;
    return { procent: Math.min(raw, NORMY.vyslugaPredel), bezPredela: raw, oshibka: '' };
  }
  if (y < NORMY.vyslugaMin) return { procent: 0, bezPredela: 0, oshibka: `Для пенсии за выслугу лет нужно не менее ${NORMY.vyslugaMin} лет службы.` };
  const raw = NORMY.vyslugaBaza + (y - NORMY.vyslugaMin) * NORMY.vyslugaShag;
  return { procent: Math.min(raw, NORMY.vyslugaPredel), bezPredela: raw, oshibka: '' };
}

/** Поиск оклада по коду звания. */
export function okladPoZvaniyu(kod) {
  const z = ZVANIYA.find((x) => x[0] === kod);
  return z ? z[2] : 0;
}

/** Поиск оклада по номеру тарифного разряда (1–50). */
export function okladPoTarifu(razryad) {
  const t = TARIFY.find((x) => x[0] === Number(razryad));
  return t ? t[1] : 0;
}

/** Нахождение периода по id. */
export function naytiPeriod(id) {
  return PERIODY.find((p) => p.id === id) || PERIODY[1];
}

/**
 * Основной расчёт военной пенсии.
 * Все необязательные надбавки по умолчанию выключены и не меняют ответ.
 */
export function raschetPensii({
  ovd,
  ovz,
  vysluga,
  smeshannaya = false,
  rk = 1,
  periodId = '2026_posle',
  uhod80 = false,
  izhdivency = 0,
  invalidnost = 'net',
}) {
  if (!Number.isFinite(ovd) || ovd <= 0) return { oshibka: 'Укажите оклад по должности больше нуля.' };
  if (!Number.isFinite(ovz) || ovz < 0) return { oshibka: 'Оклад по званию не может быть отрицательным.' };
  if (!Number.isFinite(vysluga) || vysluga < 0 || vysluga > 70) return { oshibka: 'Проверьте выслугу: нужно число от 0 до 70 лет.' };
  if (!Number.isFinite(rk) || rk < 1 || rk > 2) return { oshibka: 'Районный коэффициент обычно от 1 до 2.' };

  const pr = procentPensii(vysluga, smeshannaya);
  if (pr.oshibka) return { oshibka: pr.oshibka };

  const period = naytiPeriod(periodId);
  // При индексации оклады округляются вверх до целого рубля
  const ovdI = period.okladK === 1 ? ovd : Math.ceil(ovd * period.okladK);
  const ovzI = period.okladK === 1 ? ovz : Math.ceil(ovz * period.okladK);
  const okSumma = ovdI + ovzI;

  // При смешанной пенсии надбавка за выслугу зависит от календарных лет службы (условно считаем не менее 12,5 лет → 20 %)
  const vyslugaNadb = smeshannaya ? 12.5 : vysluga;
  const nvp = nadbavkaVyslugaProcent(vyslugaNadb);
  const nadbVysluga = okrKop(okSumma * (nvp / 100));
  const dd = okrKop(okSumma + nadbVysluga);

  const bezPk = okrKop(dd * (pr.procent / 100));
  const sPk = okrKop(bezPk * period.pk);
  const sRk = okrKop(sPk * rk);

  // Доплаты от расчётного размера пенсии (РРП)
  const rrp = period.rrp;
  const doplataUhod = uhod80 ? okrKop(rrp * (NORMY.uhodProcent / 100) * rk) : 0;
  const izhK = Math.min(3, Math.max(0, Math.floor(Number(izhdivency) || 0)));
  const doplataIzh = okrKop(rrp * (NORMY.izhdivencyProcent[izhK] / 100) * rk);
  const invProc = NORMY.invalidnostVoenProcent[invalidnost] || 0;
  const doplataInv = okrKop(rrp * (invProc / 100) * rk);
  const doplatySum = okrKop(doplataUhod + doplataIzh + doplataInv);

  const itogo = okrKop(sRk + doplatySum);

  // Сравнение с периодом до 01.10.2026 (93,59 %)
  const doOktyabrya = okrKop(
    okrKop(okrKop(okrKop(ovd + ovz + okrKop((ovd + ovz) * (nvp / 100))) * (pr.procent / 100)) * NORMY.pkDoOktyabrya2026) * rk
  );
  // Прогноз на 01.10.2027 (+4 % к окладам)
  const ovd27 = Math.ceil(ovd * NORMY.indeksOkladov2027);
  const ovz27 = Math.ceil(ovz * NORMY.indeksOkladov2027);
  const dd27 = okrKop(ovd27 + ovz27 + okrKop((ovd27 + ovz27) * (nvp / 100)));
  const posle2027 = okrKop(okrKop(okrKop(dd27 * (pr.procent / 100)) * NORMY.pk2027) * rk);

  const raznicaS2026 = okrKop(sRk - doOktyabrya);
  const raznicaK2027 = okrKop(posle2027 - sRk);

  return {
    oshibka: '',
    period,
    ovdI,
    ovzI,
    okSumma,
    nvp,
    nadbVysluga,
    dd,
    procent: pr.procent,
    bezPredela: pr.bezPredela,
    bezPk,
    pk: period.pk,
    sPk,
    rk,
    sRk,
    rrp,
    doplataUhod,
    doplataIzh,
    doplataInv,
    doplatySum,
    itogo,
    doOktyabrya,
    posle2027,
    raznicaS2026,
    raznicaK2027,
  };
}

/** Сверка фактической выплаты с расчётной. */
export function proveritVyplatu(fakt, raschet) {
  if (!Number.isFinite(fakt) || fakt <= 0) return { oshibka: 'Введите сумму, которая приходит на карту или почту.' };
  const razn = okrKop(fakt - raschet);
  const proc = raschet > 0 ? okrKop((razn / raschet) * 100) : 0;
  const prichiny = [];
  if (Math.abs(razn) < 5) {
    prichiny.push('Сумма почти совпадает с расчётной (разница меньше 5 руб.).');
  } else if (razn > 0) {
    prichiny.push('В выплату может входить районный коэффициент или северная надбавка.');
    prichiny.push('Возможна доплата за возраст 80 лет, иждивенцев или инвалидность.');
    prichiny.push('Проверьте, не суммируете ли вы ЕДВ или вторую страховую пенсию от СФР.');
  } else {
    prichiny.push('Проверьте, не указана ли сумма по старой доле 93,59 % (до 1 октября 2026 года).');
    prichiny.push('Возможно, в расчёт не вошла выслуга в льготном исчислении или неверно выбран тарифный разряд.');
    prichiny.push('Сверьте данные со справкой о назначенной пенсии в пенсионном отделе ведомства.');
  }
  return { oshibka: '', fakt: okrKop(fakt), raschet: okrKop(raschet), razn, proc, prichiny };
}

/** Расчёт второй страховой пенсии от СФР (без фиксированной выплаты). */
export function vtorayaPensiya({ stazh, ipk, god = 2027 }) {
  if (!Number.isFinite(stazh) || stazh < 0 || stazh > 70) return { oshibka: 'Укажите гражданский стаж от 0 до 70 лет.' };
  if (!Number.isFinite(ipk) || ipk < 0 || ipk > 1000) return { oshibka: 'Укажите количество пенсионных баллов от 0 до 1000.' };

  const hvataetStazh = stazh >= NORMY.vtorayaStazhMin;
  const hvataetIpk = ipk >= NORMY.vtorayaIpkMin;
  const pravo = hvataetStazh && hvataetIpk;

  const cena2026 = NORMY.cenaBalla2026;
  const cena2027F = NORMY.cenaBalla2027Fev;
  const cena2027A = NORMY.cenaBalla2027Apr;

  return {
    oshibka: '',
    god: Number(god),
    stazh,
    ipk,
    hvataetStazh,
    hvataetIpk,
    pravo,
    stazhNuzhno: Math.max(0, okrKop(NORMY.vtorayaStazhMin - stazh)),
    ipkNuzhno: Math.max(0, okrKop(NORMY.vtorayaIpkMin - ipk)),
    summa2026: okrKop(ipk * cena2026),
    summa2027Fev: okrKop(ipk * cena2027F),
    summa2027Apr: okrKop(ipk * cena2027A),
    cena2026,
    cena2027Fev: cena2027F,
    cena2027Apr: cena2027A,
  };
}

/** Проверка, является ли дата выходным или федеральным праздником. */
function vyhodnoy(d) {
  const dow = d.getDay();
  if (dow === 0 || dow === 6) return true;
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const spisok = PRAZDNIKI[d.getFullYear()] || [];
  return spisok.includes(`${mm}-${dd}`);
}

/** Перенос даты выплаты на рабочий день накануне. */
export function dataVyplaty(god, mesyac, den) {
  const y = Number(god);
  const m = Number(mesyac);
  const maxD = new Date(y, m, 0).getDate();
  const planD = Math.min(Math.max(1, Math.floor(den)), maxD);
  const d = new Date(y, m - 1, planD);
  let perenos = false;
  while (vyhodnoy(d)) {
    d.setDate(d.getDate() - 1);
    perenos = true;
  }
  return {
    mesyacNazv: MESYACY[m - 1],
    planText: `${planD} ${MESYACY_ROD[m - 1]}`,
    faktText: `${d.getDate()} ${MESYACY_ROD[d.getMonth()]}`,
    perenos,
    dateObj: d,
  };
}

/** График на все 12 месяцев выбранного года. */
export function grafikVyplat(god, den) {
  const d = Math.floor(den);
  if (!Number.isFinite(d) || d < 1 || d > 31) return { oshibka: 'Укажите число месяца от 1 до 31.' };
  const stroki = [];
  for (let m = 1; m <= 12; m++) stroki.push(dataVyplaty(god, m, d));
  return { oshibka: '', god: Number(god), den: d, stroki };
}

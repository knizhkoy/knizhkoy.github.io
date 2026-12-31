// Движок калькулятора налогов 2026–2027. Чистая логика без DOM.
import { MESYACY, MESYACY_IM, PRAZDNIKI, SROKI, STAVKI, VOPROSY } from './nalogi-slova.js';

export { STAVKI, SROKI, VOPROSY, MESYACY_IM };

const NBSP = '\u00a0';
const MAX_SUM = 1e12;

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Разряды числа разделяем неразрывным пробелом; дробная часть через запятую. */
export function fmtNum(n, maxFrac = 2) {
  if (!Number.isFinite(n)) return '0';
  const neg = n < 0;
  const abs = Math.abs(n);
  const rounded = Math.round(abs * (10 ** maxFrac)) / (10 ** maxFrac);
  const [intPart, fracPart] = rounded.toFixed(maxFrac).split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const frac = fracPart ? fracPart.replace(/0+$/, '') : '';
  return `${neg ? '−' : ''}${grouped}${frac ? `,${frac}` : ''}`;
}

/** Сумма в рублях без второй точки в конце. */
export function fmtRub(n, { tochno = false } = {}) {
  const val = Math.round(n * 100) / 100;
  const isInt = Math.abs(val - Math.round(val)) < 1e-9;
  const s = fmtNum(val, isInt ? 0 : 2);
  const znak = tochno || isInt ? '=' : '≈';
  return { tekst: `${s}${NBSP}руб.`, znak, chislo: val, tochno: isInt };
}

/** Склонение русских существительных: plural(5, 'год', 'года', 'лет'). */
export function plural(n, one, two, five) {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
}

/** Разбор числа из строки (пробелы, запятая, точка). */
export function parseNum(raw) {
  if (raw === null || raw === undefined) return { err: 'Впишите число.' };
  const s = String(raw).trim().replace(/[\s\u00a0]+/g, '').replace(/,/g, '.');
  if (!s) return { err: 'Впишите число.' };
  if (/^-/.test(s) || /^−/.test(s)) return { err: 'Число не должно быть отрицательным.' };
  if (!/^\d+(\.\d+)?$/.test(s)) {
    // Поддержка простой дроби вида 1/2 для долей.
    const m = s.match(/^(\d+)\/(\d+)$/);
    if (m) {
      const a = Number(m[1]);
      const b = Number(m[2]);
      if (b === 0) return { err: 'Делить на ноль нельзя.' };
      return { v: a / b };
    }
    return { err: 'Впишите обычное число, дробную часть – через запятую.' };
  }
  const v = Number(s);
  if (!Number.isFinite(v) || v > MAX_SUM) return { err: 'Слишком большое число.' };
  return { v };
}

/** Разбор даты из строки ГГГГ-ММ-ДД или ДД.ММ.ГГГГ. */
export function parseDate(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  let y; let m; let d;
  let match = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    y = Number(match[1]); m = Number(match[2]); d = Number(match[3]);
  } else {
    match = s.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    if (!match) return null;
    d = Number(match[1]); m = Number(match[2]); y = Number(match[3]);
  }
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function fmtDate(dt) {
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  return `${d}.${m}.${dt.getUTCFullYear()}`;
}

export function fmtDateText(dt) {
  return `${dt.getUTCDate()}${NBSP}${MESYACY[dt.getUTCMonth()]}${NBSP}${dt.getUTCFullYear()}`;
}

export function isLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

/**
 * Проверка минимального срока владения день в день (с учётом високосного года).
 * Если дата покупки 29.02 високосного года, в невисокосный год годовщина 01.03
 * (граница срока проходит после последнего дня февраля).
 */
export function srokVladenia(dataPokupki, dataProdazhi, nuzhnoLet) {
  const p = typeof dataPokupki === 'string' ? parseDate(dataPokupki) : dataPokupki;
  const s = typeof dataProdazhi === 'string' ? parseDate(dataProdazhi) : dataProdazhi;
  if (!p || !s) return { err: 'Проверьте даты покупки и продажи.' };
  if (s.getTime() < p.getTime()) return { err: 'Дата продажи раньше даты покупки.' };

  const py = p.getUTCFullYear();
  const pm = p.getUTCMonth();
  const pd = p.getUTCDate();
  const targetY = py + nuzhnoLet;
  let endDate;
  if (pm === 1 && pd === 29 && !isLeapYear(targetY)) {
    endDate = new Date(Date.UTC(targetY, 1, 28));
  } else {
    endDate = new Date(Date.UTC(targetY, pm, pd));
  }
  const proshel = s.getTime() >= endDate.getTime();
  let polnyhLet = s.getUTCFullYear() - py;
  if (s.getUTCMonth() < pm || (s.getUTCMonth() === pm && s.getUTCDate() < pd)) {
    polnyhLet -= 1;
  }
  const dney = Math.round((s.getTime() - p.getTime()) / 86400000);
  return { proshel, polnyhLet, dney, endDate };
}

/** Универсальный расчёт по ступенчатой шкале. */
export function schetPoStupenyam(dohod, stupeni) {
  let prev = 0;
  let itog = 0;
  const chasti = [];
  for (const st of stupeni) {
    if (dohod <= prev) break;
    const verh = Math.min(dohod, st.do);
    const baza = verh - prev;
    const nalog = Math.round(baza * st.stavka);
    itog += nalog;
    chasti.push({
      ot: prev,
      do: verh,
      baza,
      stavka: st.stavka,
      nalog,
      label: st.label,
    });
    prev = st.do;
  }
  return { itog, chasti };
}

/** 1. НДФЛ с дохода по 5-ступенчатой шкале (2026–2027). */
export function raschetNdfl({ dohod, god = 2026 }) {
  const g = god === 2027 ? 2027 : 2026;
  const st = STAVKI[g].ndfl;
  const d = typeof dohod === 'number' ? (Number.isFinite(dohod) && dohod >= 0 ? { v: dohod } : { err: 'Число не должно быть отрицательным.' }) : parseNum(dohod);
  if (d.err) return { err: d.err };
  const val = Math.round(d.v * 100) / 100;
  if (val === 0) {
    return {
      nalog: 0,
      naRuki: 0,
      effStavka: 0,
      chasti: [],
      statya: st.statya,
      shagi: ['Доход 0 руб., налог = 0 руб.'],
      tochno: true,
    };
  }
  const { itog, chasti } = schetPoStupenyam(val, st.stupeni);
  const naRuki = Math.round((val - itog) * 100) / 100;
  const effStavka = (itog / val) * 100;
  const shagi = chasti.map((c) => (
    `Часть ${fmtNum(c.baza)}${NBSP}руб. (${c.label}) × ${Math.round(c.stavka * 100)}${NBSP}% = ${fmtNum(c.nalog)}${NBSP}руб.`
  ));
  shagi.push(`Итого НДФЛ = ${fmtNum(itog)}${NBSP}руб. (${st.statya}).`);
  shagi.push(`На руки = ${fmtNum(val)} − ${fmtNum(itog)} = ${fmtNum(naRuki)}${NBSP}руб.`);
  return { nalog: itog, naRuki, effStavka, chasti, statya: st.statya, shagi, tochno: true };
}

/** 2. Налог самозанятого (НПД): 4 % с физлиц, 6 % с юрлиц/ИП, вычет до 10 000 руб. */
export function raschetNpd({ dohodFl = 0, dohodUl = 0, bonusOstatok = 10000, god = 2026 }) {
  const g = god === 2027 ? 2027 : 2026;
  const st = STAVKI[g].npd;
  const fl = typeof dohodFl === 'number' ? { v: dohodFl } : parseNum(dohodFl);
  const ul = typeof dohodUl === 'number' ? { v: dohodUl } : parseNum(dohodUl);
  const bo = typeof bonusOstatok === 'number' ? { v: bonusOstatok } : parseNum(bonusOstatok);
  if (fl.err) return { err: `Доход от физлиц: ${fl.err}` };
  if (ul.err) return { err: `Доход от компаний: ${ul.err}` };
  if (bo.err) return { err: `Остаток вычета: ${bo.err}` };

  const vsego = fl.v + ul.v;
  const ostatokStart = Math.min(st.vychet, Math.max(0, bo.v));
  const bezVychetaFl = fl.v * st.fl;
  const bezVychetaUl = ul.v * st.ul;
  const bonusFl = Math.min(ostatokStart, fl.v * (st.fl - st.flBonus));
  const bonusUl = Math.min(ostatokStart - bonusFl, ul.v * (st.ul - st.ulBonus));
  const ispolzovano = Math.round((bonusFl + bonusUl) * 100) / 100;
  const nalogFl = Math.round((bezVychetaFl - bonusFl) * 100) / 100;
  const nalogUl = Math.round((bezVychetaUl - bonusUl) * 100) / 100;
  const nalog = Math.round((nalogFl + nalogUl) * 100) / 100;
  const ostatokBonus = Math.round((ostatokStart - ispolzovano) * 100) / 100;
  const prevyshaet = vsego > st.limit;

  const shagi = [];
  if (fl.v > 0) shagi.push(`От физлиц: ${fmtNum(fl.v)} × 4${NBSP}% = ${fmtNum(bezVychetaFl)}${NBSP}руб.`);
  if (ul.v > 0) shagi.push(`От компаний и ИП: ${fmtNum(ul.v)} × 6${NBSP}% = ${fmtNum(bezVychetaUl)}${NBSP}руб.`);
  if (ispolzovano > 0) shagi.push(`Налоговый вычет снижает ставку до 3${NBSP}% и 4${NBSP}%: минус ${fmtNum(ispolzovano)}${NBSP}руб., остаток вычета ${fmtNum(ostatokBonus)}${NBSP}руб.`);
  shagi.push(`Итого НПД к уплате ${fmtRub(nalog).znak} ${fmtNum(nalog)}${NBSP}руб. (${st.statya}).`);
  if (prevyshaet) shagi.push(`Доход выше годового лимита ${fmtNum(st.limit)}${NBSP}руб.: право на НПД утрачивается.`);
  return {
    nalog,
    nalogFl,
    nalogUl,
    vsego,
    ispolzovano,
    ostatokBonus,
    prevyshaet,
    limit: st.limit,
    statya: st.statya,
    shagi,
    naRuki: Math.round((vsego - nalog) * 100) / 100,
  };
}

/** 3. Продажа квартиры или машины. */
export function raschetProdazha({
  tip = 'kvartira', // 'kvartira' | 'avto'
  cenaProdazhi,
  kadastr = 0,
  sposob = 'vychet', // 'vychet' | 'rashody'
  rashody = 0,
  dolya = 1, // например 1 или 0.5
  dataPokupki,
  dataProdazhi,
  edinstvennoe = false,
  god = 2026,
}) {
  const g = god === 2027 ? 2027 : 2026;
  const st = STAVKI[g];
  const cp = typeof cenaProdazhi === 'number' ? { v: cenaProdazhi } : parseNum(cenaProdazhi);
  if (cp.err) return { err: `Цена продажи: ${cp.err}` };
  const kd = typeof kadastr === 'number' ? { v: kadastr } : parseNum(kadastr || 0);
  if (kd.err) return { err: `Кадастровая стоимость: ${kd.err}` };
  const rs = typeof rashody === 'number' ? { v: rashody } : parseNum(rashody || 0);
  if (rs.err) return { err: `Расходы на покупку: ${rs.err}` };
  const dl = typeof dolya === 'number' ? { v: dolya } : parseNum(dolya);
  if (dl.err || dl.v <= 0 || dl.v > 1) return { err: 'Доля собственности должна быть от 0 до 1 (например, 1/2 или 1).' };

  const nuzhnoLet = tip === 'avto'
    ? st.prodazha.srokAvto
    : (edinstvennoe ? st.prodazha.srokZhileLgot : st.prodazha.srokZhile);

  const shagi = [];
  let srokInfo = null;
  if (dataPokupki && dataProdazhi) {
    srokInfo = srokVladenia(dataPokupki, dataProdazhi, nuzhnoLet);
    if (srokInfo.err) return { err: srokInfo.err };
    if (srokInfo.proshel) {
      shagi.push(`Срок владения прошёл: полных лет ${srokInfo.polnyhLet} (нужно ${nuzhnoLet} ${plural(nuzhnoLet, 'год', 'года', 'лет')}).`);
      shagi.push('Налог = 0 руб., декларация 3-НДФЛ не нужна (ст. 217.1 НК РФ).');
      return { nalog: 0, baza: 0, dohodDlyaNaloga: 0, osvobozhden: true, srokInfo, shagi, statya: st.prodazha.statya };
    }
    shagi.push(`Срок владения не прошёл: полных лет ${srokInfo.polnyhLet}, нужно ${nuzhnoLet} ${plural(nuzhnoLet, 'год', 'года', 'лет')}.`);
  }

  let dohodVsego = cp.v;
  if (tip === 'kvartira' && kd.v > 0) {
    const minKadastr = Math.round(kd.v * st.prodazha.kadastrKoef * 100) / 100;
    if (minKadastr > cp.v) {
      dohodVsego = minKadastr;
      shagi.push(`70 % кадастровой стоимости (${fmtNum(minKadastr)}${NBSP}руб.) выше цены в договоре. Налог считают от неё.`);
    }
  }
  const dohodDolya = Math.round(dohodVsego * dl.v * 100) / 100;
  if (dl.v < 1) shagi.push(`Ваша доля: ${fmtNum(dohodVsego)} × ${fmtNum(dl.v, 4)} = ${fmtNum(dohodDolya)}${NBSP}руб.`);

  const maxVychet = tip === 'avto' ? st.prodazha.vychetInoe : st.prodazha.vychetZhile;
  const vychetDolya = Math.round(maxVychet * dl.v * 100) / 100;
  const rashodyDolya = Math.round(rs.v * dl.v * 100) / 100;
  const umenshenie = sposob === 'rashody' ? rashodyDolya : vychetDolya;

  shagi.push(
    sposob === 'rashody'
      ? `Вычитаем расходы на покупку (с учётом доли): ${fmtNum(umenshenie)}${NBSP}руб.`
      : `Применяем имущественный вычет (с учётом доли): ${fmtNum(umenshenie)}${NBSP}руб.`
  );

  const baza = Math.max(0, Math.round((dohodDolya - umenshenie) * 100) / 100);
  if (baza === 0) {
    shagi.push('Налоговая база = 0 руб., налог = 0 руб. Декларацию 3-НДФЛ может понадобиться подать до 30 апреля.');
    return { nalog: 0, baza: 0, dohodDlyaNaloga: dohodDolya, osvobozhden: false, srokInfo, shagi, statya: st.ndflProdazha.statya };
  }

  const { itog, chasti } = schetPoStupenyam(baza, st.ndflProdazha.stupeni);
  for (const c of chasti) {
    shagi.push(`НДФЛ с ${fmtNum(c.baza)}${NBSP}руб. × ${Math.round(c.stavka * 100)}${NBSP}% = ${fmtNum(c.nalog)}${NBSP}руб.`);
  }
  shagi.push(`Итого к уплате = ${fmtNum(itog)}${NBSP}руб. (${st.ndflProdazha.statya}).`);
  if (g === 2027) shagi.push('Посчитано только по этой продаже. Другие доходы за год могут изменить ступень налога.');
  return { nalog: itog, baza, dohodDlyaNaloga: dohodDolya, osvobozhden: false, srokInfo, chasti, shagi, statya: st.ndflProdazha.statya };
}

/** 4. Сдача жилья (сравнение НДФЛ и НПД). */
export function raschetArenda({ vMesyac, mesyacev = 12, sdachaTip = 'fl', god = 2026 }) {
  const vm = typeof vMesyac === 'number' ? { v: vMesyac } : parseNum(vMesyac);
  if (vm.err) return { err: `Сумма в месяц: ${vm.err}` };
  const ms = typeof mesyacev === 'number' ? { v: mesyacev } : parseNum(mesyacev);
  if (ms.err || ms.v < 1 || ms.v > 12) return { err: 'Количество месяцев должно быть от 1 до 12.' };

  const vsego = Math.round(vm.v * Math.round(ms.v) * 100) / 100;
  const ndfl = raschetNdfl({ dohod: vsego, god });
  const npd = raschetNpd({
    dohodFl: sdachaTip === 'fl' ? vsego : 0,
    dohodUl: sdachaTip === 'ul' ? vsego : 0,
    bonusOstatok: 0,
    god,
  });
  const stavkaNpd = sdachaTip === 'fl' ? '4 %' : '6 %';
  const shagi = [
    `Доход за ${Math.round(ms.v)} ${plural(Math.round(ms.v), 'месяц', 'месяца', 'месяцев')} = ${fmtNum(vsego)}${NBSP}руб.`,
    `По НДФЛ (прогрессивная шкала 13–22 %): ${fmtNum(ndfl.nalog)}${NBSP}руб.`,
    `По НПД (${stavkaNpd}, без учёта разового вычета 10 000 руб.): ${fmtNum(npd.nalog)}${NBSP}руб.`,
  ];
  if (npd.prevyshaet) shagi.push('Доход выше 2 400 000 руб. в год: самозанятость не подойдёт.');
  return { vsego, ndfl: ndfl.nalog, npd: npd.nalog, prevyshaetNpd: npd.prevyshaet, shagi };
}

/** 5. Налог на имущество физлиц. */
export function raschetImushchestvo({
  tip = 'kvartira', // 'kvartira' | 'dom' | 'komnata'
  kadastr,
  ploshchad,
  dolya = 1,
  stavka = 0.1,
  proshlyyNalog = 0,
  god = 2026,
}) {
  const g = god === 2027 ? 2027 : 2026;
  const st = STAVKI[g].imushchestvo;
  const kd = typeof kadastr === 'number' ? { v: kadastr } : parseNum(kadastr);
  const pl = typeof ploshchad === 'number' ? { v: ploshchad } : parseNum(ploshchad);
  const dl = typeof dolya === 'number' ? { v: dolya } : parseNum(dolya);
  const sv = typeof stavka === 'number' ? { v: stavka } : parseNum(stavka);
  const pr = typeof proshlyyNalog === 'number' ? { v: proshlyyNalog } : parseNum(proshlyyNalog || 0);
  if (kd.err) return { err: `Кадастровая стоимость: ${kd.err}` };
  if (pl.err || pl.v <= 0) return { err: 'Площадь должна быть больше нуля.' };
  if (dl.err || dl.v <= 0 || dl.v > 1) return { err: 'Доля должна быть от 0 до 1 (например, 1/2 или 1).' };
  if (sv.err || sv.v > 5) return { err: 'Ставка обычно от 0,1 до 2 %.' };
  if (pr.err) return { err: `Прошлогодний налог: ${pr.err}` };

  const vychet = tip === 'dom' ? st.vychetDom : tip === 'komnata' ? st.vychetKomnata : st.vychetKvartira;
  const kadastrZaMetr = kd.v / pl.v;
  const bazaPl = Math.max(0, pl.v - vychet);
  const baza = Math.round(bazaPl * kadastrZaMetr * 100) / 100;
  const bazaDolya = Math.round(baza * dl.v * 100) / 100;
  const polnyy = Math.round(bazaDolya * (sv.v / 100));
  let itog = polnyy;
  let ogranichenie = false;

  const shagi = [
    `Вычет площади: ${vychet} кв. м (ст. 403 НК РФ). Обладаемая площадь: max(0; ${fmtNum(pl.v)} − ${vychet}) = ${fmtNum(bazaPl)} кв. м.`,
    `База с учётом доли ${fmtNum(dl.v, 4)}: ${fmtNum(bazaDolya)}${NBSP}руб.`,
    `Налог по ставке ${fmtNum(sv.v, 3)}${NBSP}% ≈ ${fmtNum(polnyy)}${NBSP}руб.`,
  ];

  if (pr.v > 0) {
    const maxS = Math.round(pr.v * (1 + st.koefRosta));
    if (polnyy > maxS) {
      itog = maxS;
      ogranichenie = true;
      shagi.push(`Ограничение роста 10 % (п. 8.1 ст. 408 НК РФ): не выше ${fmtNum(pr.v)} × 1,1 = ${fmtNum(maxS)}${NBSP}руб.`);
    }
  }
  return { nalog: itog, polnyy, baza: bazaDolya, vychet, ogranichenie, statya: st.statya, shagi };
}

/** 6. Земельный налог. */
export function raschetZemlya({ kadastr, ploshchadSotki, dolya = 1, stavka = 0.3, lgota6 = false, god = 2026 }) {
  const g = god === 2027 ? 2027 : 2026;
  const st = STAVKI[g].zemlya;
  const kd = typeof kadastr === 'number' ? { v: kadastr } : parseNum(kadastr);
  const pl = typeof ploshchadSotki === 'number' ? { v: ploshchadSotki } : parseNum(ploshchadSotki);
  const dl = typeof dolya === 'number' ? { v: dolya } : parseNum(dolya);
  const sv = typeof stavka === 'number' ? { v: stavka } : parseNum(stavka);
  if (kd.err) return { err: `Кадастровая стоимость: ${kd.err}` };
  if (pl.err || pl.v <= 0) return { err: 'Площадь участка должна быть больше нуля.' };
  if (dl.err || dl.v <= 0 || dl.v > 1) return { err: 'Доля должна быть от 0 до 1.' };
  if (sv.err || sv.v > 5) return { err: 'Ставка обычно от 0,3 до 1,5 %.' };

  const vychet = lgota6 ? st.vychetSotki : 0;
  const bazaPl = Math.max(0, pl.v - vychet);
  const bazaDolya = Math.round((kd.v / pl.v) * bazaPl * dl.v * 100) / 100;
  const nalog = Math.round(bazaDolya * (sv.v / 100));
  const shagi = [];
  if (lgota6) {
    shagi.push(`Льготный вычет 6 соток (п. 5 ст. 391 НК РФ): к расчёту ${fmtNum(bazaPl)} сот.`);
  }
  shagi.push(`База с учётом доли ${fmtNum(dl.v, 4)}: ${fmtNum(bazaDolya)}${NBSP}руб.`);
  shagi.push(`Земельный налог по ставке ${fmtNum(sv.v, 3)}${NBSP}% = ${fmtNum(nalog)}${NBSP}руб.`);
  return { nalog, baza: bazaDolya, vychet, statya: st.statya, shagi };
}

/** 7. Налог на выигрыш. */
export function raschetVyigrysh({ summa, tip = 'lotereya', god = 2026 }) {
  const g = god === 2027 ? 2027 : 2026;
  const st = STAVKI[g];
  const sm = typeof summa === 'number' ? { v: summa } : parseNum(summa);
  if (sm.err) return { err: sm.err };
  const neoblag = st.vyigrysh.neoblag;
  const baza = Math.max(0, sm.v - neoblag);
  const shagi = [`Необлагаемый минимум за год = ${fmtNum(neoblag)}${NBSP}руб. (п. 28 ст. 217 НК РФ).`];
  if (baza === 0) {
    shagi.push('Сумма не превышает 4 000 руб., налог = 0 руб.');
    return { nalog: 0, baza: 0, naRuki: sm.v, statya: st.vyigrysh.statya, shagi };
  }
  if (tip === 'reklama') {
    const nalog = Math.round(baza * st.vyigrysh.stavkaReklama);
    shagi.push(`Рекламный приз: (${fmtNum(sm.v)} − ${fmtNum(neoblag)}) × 35${NBSP}% = ${fmtNum(nalog)}${NBSP}руб.`);
    return { nalog, baza, naRuki: Math.round((sm.v - nalog) * 100) / 100, statya: 'п. 2 ст. 224 НК РФ', shagi };
  }
  const res = schetPoStupenyam(baza, st.ndfl.stupeni);
  shagi.push(`Лотерея (шкала 13–22 %): база ${fmtNum(baza)}${NBSP}руб., налог = ${fmtNum(res.itog)}${NBSP}руб.`);
  return { nalog: res.itog, baza, naRuki: Math.round((sm.v - res.itog) * 100) / 100, statya: 'п. 1 ст. 224 НК РФ', shagi };
}

/** 8. УСН «доходы» коротко (ИП без работников). */
export function raschetUsn({ dohod, stavka = 6, umenVznosy = true, god = 2026 }) {
  const g = god === 2027 ? 2027 : 2026;
  const st = STAVKI[g];
  const d = typeof dohod === 'number' ? (Number.isFinite(dohod) && dohod >= 0 ? { v: dohod } : { err: 'Число не должно быть отрицательным.' }) : parseNum(dohod);
  if (d.err) return { err: d.err };
  const sv = typeof stavka === 'number' ? { v: stavka } : parseNum(stavka);
  if (sv.err || sv.v > 15) return { err: 'Ставка УСН «доходы» обычно от 1 до 6 %.' };

  const ischisleno = Math.round(d.v * (sv.v / 100));
  const dopVznos = d.v > st.vznosyIp.porog
    ? Math.min(st.vznosyIp.maxDop, Math.round((d.v - st.vznosyIp.porog) * st.vznosyIp.dopProcent))
    : 0;
  const vznosyVsego = st.vznosyIp.fiks + dopVznos;
  const kUplateUsn = umenVznosy ? Math.max(0, ischisleno - vznosyVsego) : ischisleno;
  const vsegoNalogov = kUplateUsn + vznosyVsego;
  const nuzhenNds = d.v > st.usn.limitNds;
  const vysheLimita = d.v > st.usn.limitDohod;

  const shagi = [
    `Налог по ставке ${fmtNum(sv.v, 2)}${NBSP}%: ${fmtNum(d.v)} × ${fmtNum(sv.v, 2)}${NBSP}% = ${fmtNum(ischisleno)}${NBSP}руб.`,
    `Фиксированные взносы ИП за ${g} год = ${fmtNum(st.vznosyIp.fiks)}${NBSP}руб. (ст. 430 НК РФ).`,
  ];
  if (dopVznos > 0) shagi.push(`Допвзнос 1 % с превышения 300 000 руб. = ${fmtNum(dopVznos)}${NBSP}руб.`);
  if (umenVznosy) shagi.push(`УСН после уменьшения на взносы = ${fmtNum(kUplateUsn)}${NBSP}руб.`);
  shagi.push(`Всего налог и взносы за год = ${fmtNum(vsegoNalogov)}${NBSP}руб.`);
  if (nuzhenNds) shagi.push(`Доход выше ${fmtNum(st.usn.limitNds)}${NBSP}руб.: возникает обязанность по НДС (5 %, 7 % или 22 %).`);
  if (vysheLimita) shagi.push(`Доход выше лимита УСН ${fmtNum(st.usn.limitDohod)}${NBSP}руб.: нужно переходить на ОСНО.`);
  return {
    ischisleno,
    vznosyVsego,
    fiksVznos: st.vznosyIp.fiks,
    dopVznos,
    nalog: kUplateUsn,
    vsegoNalogov,
    naRuki: Math.round((d.v - vsegoNalogov) * 100) / 100,
    nuzhenNds,
    vysheLimita,
    statya: st.usn.statya,
    shagi,
  };
}

/** Помощник 2: сравнение НПД, ИП на УСН 6 % и работы по найму (без совета, что выбрать). */
export function sravnitRezhimy({ vMesyac, god = 2026 }) {
  const vm = typeof vMesyac === 'number' ? { v: vMesyac } : parseNum(vMesyac);
  if (vm.err) return { err: vm.err };
  const godovoy = Math.round(vm.v * 12 * 100) / 100;
  const npdFl = raschetNpd({ dohodFl: godovoy, dohodUl: 0, bonusOstatok: 0, god });
  const npdUl = raschetNpd({ dohodFl: 0, dohodUl: godovoy, bonusOstatok: 0, god });
  const usn = raschetUsn({ dohod: godovoy, stavka: 6, umenVznosy: true, god });
  const naym = raschetNdfl({ dohod: godovoy, god });
  return {
    godovoy,
    npdFl: { nalog: npdFl.nalog, ostatok: npdFl.naRuki, limit: npdFl.prevyshaet },
    npdUl: { nalog: npdUl.nalog, ostatok: npdUl.naRuki, limit: npdUl.prevyshaet },
    usn: { nalog: usn.vsegoNalogov, ostatok: usn.naRuki, nds: usn.nuzhenNds },
    naym: { nalog: naym.nalog, ostatok: naym.naRuki },
  };
}

function isVyhodnoy(dt, god) {
  const wd = dt.getUTCDay();
  if (wd === 0 || wd === 6) return true;
  const iso = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
  return Boolean(PRAZDNIKI[god]?.has(iso));
}

/**
 * Помощник 3: точная дата уплаты с учётом переноса выходного (ст. 6.1 НК РФ).
 * С 2027 года для сроков 28–31 декабря (кроме налоговых уведомлений)
 * перенос идёт на ПРЕДШЕСТВУЮЩИЙ рабочий день (ФЗ от 30.11.2026 № 363-ФЗ).
 */
export function kogdaPlatit({ srokId, god = 2026, mesyac = 1 }) {
  const g = god === 2027 ? 2027 : 2026;
  const item = SROKI.find((x) => x.id === srokId);
  if (!item) return { err: 'Выберите налог или отчёт.' };
  const m = item.m === 0 ? Math.min(12, Math.max(1, Math.round(mesyac))) : item.m;
  const bazovaya = new Date(Date.UTC(g, m - 1, item.d));
  const itogovaya = new Date(bazovaya.getTime());
  let perenos = false;
  let nazad = false;

  if (g >= 2027 && !item.uved && m === 12 && item.d >= 28 && isVyhodnoy(itogovaya, g)) {
    nazad = true;
    while (isVyhodnoy(itogovaya, g)) {
      itogovaya.setUTCDate(itogovaya.getUTCDate() - 1);
      perenos = true;
    }
  } else {
    while (isVyhodnoy(itogovaya, g)) {
      itogovaya.setUTCDate(itogovaya.getUTCDate() + 1);
      perenos = true;
    }
  }
  return {
    name: item.name,
    za: item.za,
    statya: item.statya,
    bazovaya,
    itogovaya,
    perenos,
    nazad,
    dataTekst: fmtDate(itogovaya),
    dataSlovom: fmtDateText(itogovaya),
  };
}

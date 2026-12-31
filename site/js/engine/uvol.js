// Движок страницы «Расчёт при увольнении»: все деньги считаются в копейках (BigInt), без DOM и сети.
// Нормы: ТК РФ (ст. 14, 71, 80, 84.1, 112, 127, 137, 138, 140, 178, 236, 280),
// НК РФ (ст. 52, 217, 224), Постановление Правительства РФ № 540 от 24.04.2025 (коэф. 29,3),
// Правила об очередных и дополнительных отпусках (НКТ СССР от 30.04.1930 № 169, п. 28 и п. 35),
// Постановления Правительства РФ о переносе выходных № 1466 от 24.09.2025 (2026) и № 1187 от 17.09.2026 (2027).

export const MROT_2026_KOP = 2709300n;
export const MROT_2027_KOP = 2893500n;
export const KOEF_293 = 293n; // 29,3 × 10

export const IMENA_SHABLONA = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];

// Нерабочие праздничные и перенесённые выходные дни для пятидневки (2026 и 2027).
export const PRAZDNIKI_2026 = new Set([
  '2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05', '2026-01-06', '2026-01-07', '2026-01-08',
  '2026-01-09',
  '2026-02-23',
  '2026-03-08', '2026-03-09',
  '2026-05-01',
  '2026-05-09', '2026-05-11',
  '2026-06-12',
  '2026-11-04',
  '2026-12-31',
]);

export const PRAZDNIKI_2027 = new Set([
  '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08',
  '2027-02-22', '2027-02-23',
  '2027-03-08',
  '2027-05-01', '2027-05-03',
  '2027-05-09', '2027-05-10',
  '2027-06-12', '2027-06-14',
  '2027-11-04', '2027-11-05',
  '2027-12-31',
]);

export const RABOCHIE_SUBBOTY_2027 = new Set(['2027-02-20']);

export const NORMA_2026 = [15, 19, 21, 22, 19, 21, 23, 21, 22, 22, 20, 22];
export const NORMA_2027 = [15, 19, 22, 22, 19, 21, 22, 22, 22, 21, 20, 22];

// Пятиступенчатая шкала НДФЛ (ст. 224 НК РФ, действует в 2026 и 2027 годах).
export const NDFL_STUPENI = [
  { doKop: 240000000n, stavka: 13n },
  { doKop: 500000000n, stavka: 15n },
  { doKop: 2000000000n, stavka: 18n },
  { doKop: 5000000000n, stavka: 20n },
  { doKop: null, stavka: 22n },
];

export const PRICHINY = [
  { id: 'zhelanie', label: 'По собственному желанию (ст. 80 ТК РФ)' },
  { id: 'soglashenie', label: 'По соглашению сторон (ст. 78 ТК РФ)' },
  { id: 'sokraschenie', label: 'Сокращение штата (ст. 81, 178 ТК РФ)' },
  { id: 'konec', label: 'Истечение срочного договора (ст. 79 ТК РФ)' },
];

const absBig = (n) => (n < 0n ? -n : n);

/** Математическое округление деления num / den для BigInt (half away from zero). */
export function divRound(num, den) {
  if (den === 0n) throw new Error('Деление на ноль');
  const znak = (num < 0n) !== (den < 0n) ? -1n : 1n;
  const a = absBig(num);
  const b = absBig(den);
  const q = (a * 2n + b) / (b * 2n);
  return znak * q;
}

/** Разбор суммы в рублях («50 000», «1234,56», «1234.56») в копейки BigInt. Некорректное -> null. */
export function parseRubKop(str) {
  const s = String(str ?? '').trim().replace(/[\s\u00a0]/g, '').replace(/[−––‑]/g, '-').replace(',', '.');
  if (!s) return null;
  const m = /^([+-]?)(\d{1,12})(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) return null;
  const znak = m[1] === '-' ? -1n : 1n;
  const rub = BigInt(m[2]);
  const kopStr = (m[3] ?? '').padEnd(2, '0');
  const kop = BigInt(kopStr);
  return znak * (rub * 100n + kop);
}

/** Разбор дробного числа (например, дней или ставки): «14,5» -> { num: 145n, den: 10n }. */
export function parseDec(str) {
  const s = String(str ?? '').trim().replace(/[\s\u00a0]/g, '').replace(/[−––‑]/g, '-').replace(',', '.');
  if (!s) return null;
  const m = /^([+-]?)(\d{1,9})(?:\.(\d{1,6}))?$/.exec(s);
  if (!m) return null;
  const znak = m[1] === '-' ? -1n : 1n;
  const d = m[3] ?? '';
  const den = 10n ** BigInt(d.length);
  const num = znak * BigInt(m[2] + d);
  return { num, den };
}

/** Разбор даты YYYY-MM-DD в UTC-объект { y, m, d }. */
export function parseDate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str ?? '').trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, m: mo, d, ts: dt.getTime() };
}

export function formatDateISO(ts) {
  const dt = new Date(ts);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateRu(iso) {
  const p = parseDate(iso);
  if (!p) return String(iso ?? '');
  return `${String(p.d).padStart(2, '0')}.${String(p.m).padStart(2, '0')}.${p.y}`;
}

const tysyachi = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

/** Формат копеек: «12 345,67» или «12 345» (если копейки 00 и bezNuley=true). */
export function fmtKop(kop, bezNuley = false) {
  const znak = kop < 0n ? '−' : '';
  const a = absBig(kop);
  const rub = a / 100n;
  const k = a % 100n;
  const rStr = tysyachi(String(rub));
  if (bezNuley && k === 0n) return `${znak}${rStr}`;
  return `${znak}${rStr},${String(k).padStart(2, '0')}`;
}

/** Формат рублей с одной точкой на конце: «12 345,67 руб.». */
export function fmtRub(kop, bezNuley = false) {
  return `${fmtKop(kop, bezNuley)}\u00a0руб.`;
}

/** Формат числа (до 2 знаков после запятой) с указанием точности: «= 14» или «≈ 23,33». */
export function fmtRavnoDrob(num, den, znaki = 2) {
  const znak = (num < 0n) !== (den < 0n) ? '−' : '';
  const a = absBig(num);
  const b = absBig(den);
  const scale = 10n ** BigInt(znaki);
  const scaled = a * scale;
  const exact = scaled % b === 0n;
  const val = exact ? scaled / b : (scaled * 2n + b) / (b * 2n);
  const intPart = val / scale;
  const fracPart = String(val % scale).padStart(znaki, '0').replace(/0+$/, '');
  const s = `${znak}${tysyachi(String(intPart))}${fracPart ? `,${fracPart}` : ''}`;
  return `${exact ? '=' : '≈'}\u00a0${s}`;
}

/** Чистая строка числа из дроби (без «=» / «≈»). */
export function fmtDrob(num, den, znaki = 2) {
  return fmtRavnoDrob(num, den, znaki).replace(/^[=≈]\u00a0/, '');
}

export function isRabochiyDen(iso) {
  const p = parseDate(iso);
  if (!p) return false;
  if (p.y === 2027 && RABOCHIE_SUBBOTY_2027.has(iso)) return true;
  if (p.y === 2026 && PRAZDNIKI_2026.has(iso)) return false;
  if (p.y === 2027 && PRAZDNIKI_2027.has(iso)) return false;
  const dow = new Date(p.ts).getUTCDay(); // 0 вс, 6 сб
  return dow >= 1 && dow <= 5;
}

/** Количество рабочих дней по пятидневке в месяце (year, month 1..12). */
export function rabochihDneyVMesyace(year, month) {
  if (year === 2026 && month >= 1 && month <= 12) return NORMA_2026[month - 1];
  if (year === 2027 && month >= 1 && month <= 12) return NORMA_2027[month - 1];
  let cnt = 0;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (isRabochiyDen(iso)) cnt++;
  }
  return cnt;
}

/** Рабочие дни в месяце с 1-го числа по указанную дату включительно. */
export function otrabotanoDneyPoDatu(iso) {
  const p = parseDate(iso);
  if (!p) return 0;
  let cnt = 0;
  for (let d = 1; d <= p.d; d++) {
    const cur = `${p.y}-${String(p.m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (isRabochiyDen(cur)) cnt++;
  }
  return cnt;
}

function daysInMonthUTC(y, m) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function addDaysUTC(ts, days) {
  return ts + days * 86400000;
}

/**
 * Стаж для компенсации отпуска (п. 28 и п. 35 Правил НКТ СССР № 169).
 * Дата приёма и дата увольнения считаются включительно.
 */
export function stazhOtpuska(priemIso, uvolIso, godOtpusk = 28) {
  const p1 = parseDate(priemIso);
  const p2 = parseDate(uvolIso);
  if (!p1 || !p2) return { oshibka: 'Укажите обе даты в формате ДД.ММ.ГГГГ.' };
  if (p2.ts < p1.ts) return { oshibka: 'Дата увольнения не может быть раньше даты приёма.' };

  // Считаем полные календарные месяцы включительно:
  // от (y, m, d) до (y, m+1, d-1) считается ровно 1 полный месяц.
  let polnMes = 0;
  let curY = p1.y;
  let curM = p1.m;
  const startDay = p1.d;

  while (true) {
    let nextY = curY;
    let nextM = curM + 1;
    if (nextM > 12) { nextM = 1; nextY++; }
    // Следующая годовщина минус 1 день
    const maxD = daysInMonthUTC(nextY, nextM);
    const annivD = Math.min(startDay, maxD);
    const annivTs = Date.UTC(nextY, nextM - 1, annivD);
    const endOfMonthTs = addDaysUTC(annivTs, -1);
    if (endOfMonthTs <= p2.ts) {
      polnMes++;
      curY = nextY;
      curM = nextM;
    } else {
      break;
    }
  }

  const curMaxD = daysInMonthUTC(curY, curM);
  const curStartTs = Date.UTC(curY, curM - 1, Math.min(startDay, curMaxD));
  const ostDney = Math.round((p2.ts - curStartTs) / 86400000) + 1;

  // п. 35 Правил № 169: меньше половины месяца (< 15 дней) отбрасывается, 15 и больше округляется до полного месяца.
  const okruglenoVverh = ostDney >= 15;
  const vsegoMes = polnMes + (okruglenoVverh ? 1 : 0);
  const gody = Math.floor(vsegoMes / 12);
  const mesOstatok = vsegoMes % 12;

  // п. 28 Правил № 169: за 11 месяцев в последнем рабочем году положена полная компенсация (28 дней).
  const polnyyGodZa11 = mesOstatok === 11;
  const g = BigInt(godOtpusk);
  let polozhenoNum;
  let polozhenoDen;
  if (vsegoMes === 0) {
    polozhenoNum = 0n;
    polozhenoDen = 1n;
  } else if (polnyyGodZa11) {
    polozhenoNum = BigInt(gody + 1) * g;
    polozhenoDen = 1n;
  } else {
    polozhenoNum = BigInt(gody) * g * 12n + BigInt(mesOstatok) * g;
    polozhenoDen = 12n;
  }

  return {
    polnMes,
    ostDney,
    okruglenoVverh,
    vsegoMes,
    gody,
    mesOstatok,
    polnyyGodZa11,
    polozhenoNum,
    polozhenoDen,
    menyePolovinyMesyaca: vsegoMes === 0,
  };
}

/** Расчёт НДФЛ по прогрессивной шкале (ст. 224 НК РФ) с округлением до целых рублей (п. 6 ст. 52 НК РФ). */
export function raschetNdfl(summaKop, godovoyDohodDoKop = 0n) {
  if (summaKop <= 0n) return 0n;
  const bazaStart = godovoyDohodDoKop > 0n ? godovoyDohodDoKop : 0n;
  const bazaEnd = bazaStart + summaKop;
  let pred = 0n;
  let nalogKop = 0n;
  for (const st of NDFL_STUPENI) {
    const verkh = st.doKop === null ? bazaEnd : st.doKop;
    const from = bazaStart > pred ? bazaStart : pred;
    const to = bazaEnd < verkh ? bazaEnd : verkh;
    if (to > from) {
      nalogKop += (to - from) * st.stavka; // храним ×100, чтобы не терять копейки до финального округления
    }
    if (st.doKop === null || bazaEnd <= st.doKop) break;
    pred = st.doKop;
  }
  // nalogKop сейчас в сотых долях копейки; округляем до целых рублей (1 руб. = 10000 этих единиц).
  const ndflRub = divRound(nalogKop, 10000n);
  return ndflRub * 100n;
}

/** НДФЛ с учётом ставки (возвращает и подробности). */
export function raschetNdflPodrobno(summaKop, godovoyDohodDoKop = 0n) {
  const ndflKop = raschetNdfl(summaKop, godovoyDohodDoKop);
  const chastStavok = [];
  if (summaKop > 0n) {
    const bazaStart = godovoyDohodDoKop > 0n ? godovoyDohodDoKop : 0n;
    const bazaEnd = bazaStart + summaKop;
    let pred = 0n;
    for (const st of NDFL_STUPENI) {
      const verkh = st.doKop === null ? bazaEnd : st.doKop;
      const from = bazaStart > pred ? bazaStart : pred;
      const to = bazaEnd < verkh ? bazaEnd : verkh;
      if (to > from) {
        chastStavok.push({ bazaKop: to - from, stavka: Number(st.stavka) });
      }
      if (st.doKop === null || bazaEnd <= st.doKop) break;
      pred = st.doKop;
    }
  }
  return { ndflKop, chastStavok };
}

/**
 * Основной расчёт при увольнении (Помощник 1).
 * Все денежные поля на входе и выходе – в копейках BigInt.
 */
export function raschetUvolneniya({
  priem,
  uvol,
  prichina = 'zhelanie',
  sposob = 'oklad',
  okladKop = 0n,
  sdzKop = 0n,
  ispolzovanoNum = 0n,
  ispolzovanoDen = 1n,
  otrabotanoDney = null,
  normaDney = null,
  dolgDneyNum = 0n,
  dolgDneyDen = 1n,
  godovoyDohodKop = 0n,
  godOtpusk = 28,
}) {
  const stazh = stazhOtpuska(priem, uvol, godOtpusk);
  if (stazh.oshibka) return { oshibka: stazh.oshibka };
  if (sposob === 'oklad' && okladKop < 0n) return { oshibka: 'Оклад не может быть отрицательным.' };
  if (sposob === 'sdz' && sdzKop < 0n) return { oshibka: 'Средний дневной заработок не может быть отрицательным.' };

  const pUvol = parseDate(uvol);
  const norma = normaDney !== null && normaDney > 0 ? normaDney : rabochihDneyVMesyace(pUvol.y, pUvol.m);
  const otrab = otrabotanoDney !== null ? otrabotanoDney : otrabotanoDneyPoDatu(uvol);
  if (otrab < 0 || otrab > norma) {
    return { oshibka: `Отработанных дней должно быть от 0 до ${norma} (норма за этот месяц по пятидневке).` };
  }

  // Средний дневной заработок (Постановление № 540: коэф. 29,3)
  const effectiveSdzKop = sposob === 'sdz'
    ? sdzKop
    : divRound(okladKop * 10n, KOEF_293);

  // Зарплата за последний месяц (если выбран оклад)
  const zarplataKop = sposob === 'oklad'
    ? divRound(okladKop * BigInt(otrab), BigInt(norma))
    : 0n;

  // Остаток отпуска = положено - использовано (в точных дробях BigInt)
  const obshDen = stazh.polozhenoDen * ispolzovanoDen;
  const ostNum = stazh.polozhenoNum * ispolzovanoDen - ispolzovanoNum * stazh.polozhenoDen;

  // Положительный остаток -> компенсация; отрицательный -> отпуск взят вперёд (долг)
  const kompensaciyaDneyNum = ostNum > 0n ? ostNum : 0n;
  const kompensaciyaDneyDen = obshDen;
  const avansDneyNum = ostNum < 0n ? -ostNum : 0n;
  const avansDneyDen = obshDen;

  // Сумма компенсации за неиспользованный отпуск
  const kompensaciyaKop = kompensaciyaDneyNum > 0n
    ? divRound(effectiveSdzKop * kompensaciyaDneyNum, kompensaciyaDneyDen)
    : 0n;

  // Выходное пособие при сокращении (ст. 178 ТК РФ): первый месяц – среднемесячный заработок.
  // Для упрощённой оценки при известном окладе берём оклад, при СДЗ – СДЗ × 21 раб. день.
  const vyhodnoePosobieKop = prichina === 'sokraschenie'
    ? (sposob === 'oklad' ? okladKop : effectiveSdzKop * BigInt(norma))
    : 0n;

  // По п. 1 ст. 217 НК РФ не облагается НДФЛ до 3 среднемесячных заработков (для Крайнего Севера – 6).
  // Выходное пособие за 1-й месяц полностью входит в необлагаемый лимит.
  const neoblPosobieKop = vyhodnoePosobieKop;
  const oblPosobieKop = vyhodnoePosobieKop - neoblPosobieKop;

  // Налоговая база (зарплата + компенсация отпуска + облагаемая часть пособия)
  const nalogBazaKop = zarplataKop + kompensaciyaKop + oblPosobieKop;
  const { ndflKop, chastStavok } = raschetNdflPodrobno(nalogBazaKop, godovoyDohodKop);

  // Всего начислено и сумма до удержания долга за отпуск вперёд
  const nachislenoKop = zarplataKop + kompensaciyaKop + vyhodnoePosobieKop;
  const doUderzhaniyaKop = nachislenoKop - ndflKop;

  // Удержание за отпуск, взятый вперёд (ст. 137 ТК РФ):
  // Если человек явно указал долг в днях – берём его; иначе, если остаток отрицательный – берём разницу.
  const ispolzDolgNum = dolgDneyNum > 0n ? dolgDneyNum : avansDneyNum;
  const ispolzDolgDen = dolgDneyNum > 0n ? dolgDneyDen : avansDneyDen;
  const dolgPolnyyKop = ispolzDolgNum > 0n
    ? divRound(effectiveSdzKop * ispolzDolgNum, ispolzDolgDen)
    : 0n;

  // Ограничение удержания: при сокращении (ст. 137 ТК РФ) удерживать за неотработанные дни отпуска НЕЛЬЗЯ!
  // По другим основаниям (ст. 138 ТК РФ, позиция Минтруда) – не более 20 % от суммы к выплате после НДФЛ.
  const uderzhanieZapresheno = prichina === 'sokraschenie';
  const maxUderzhanieKop = (!uderzhanieZapresheno && doUderzhaniyaKop > 0n)
    ? divRound(doUderzhaniyaKop * 20n, 100n)
    : 0n;
  const uderzhanieKop = uderzhanieZapresheno
    ? 0n
    : (dolgPolnyyKop > maxUderzhanieKop ? maxUderzhanieKop : dolgPolnyyKop);
  const ostatokDolgaKop = dolgPolnyyKop - uderzhanieKop;

  const kVyplateKop = doUderzhaniyaKop - uderzhanieKop;

  // Формируем шаги решения для карточек
  const shagi = [];
  shagi.push([
    'Стаж для отпуска',
    `${stazh.polnMes} полн. мес. и ${stazh.ostDney} дн. (${stazh.okruglenoVverh ? '≥ 15 дн., округляем вверх' : '< 15 дн., отбрасываем'})`,
    `Итого ${stazh.vsegoMes} мес.${stazh.polnyyGodZa11 ? ' (11 мес. = полный год отпуска)' : ''}`,
  ]);
  shagi.push([
    'Дней отпуска',
    `Положено ${fmtRavnoDrob(stazh.polozhenoNum, stazh.polozhenoDen)} дн. − использовано ${fmtRavnoDrob(ispolzovanoNum, ispolzovanoDen)} дн.`,
    ostNum >= 0n
      ? `К компенсации ${fmtRavnoDrob(kompensaciyaDneyNum, kompensaciyaDneyDen)} дн.`
      : `Отпуск вперёд: ${fmtRavnoDrob(avansDneyNum, avansDneyDen)} дн.`,
  ]);
  shagi.push([
    'Средний дневной заработок',
    sposob === 'sdz' ? 'Введён вами напрямую' : `${fmtRub(okladKop, true)} : 29,3`,
    `${sposob === 'sdz' ? '=' : '≈'} ${fmtRub(effectiveSdzKop)}`,
  ]);
  if (sposob === 'oklad') {
    shagi.push([
      'Зарплата за последний месяц',
      `${fmtRub(okladKop, true)} · ${otrab} : ${norma} раб. дн.`,
      `= ${fmtRub(zarplataKop)}`,
    ]);
  }
  if (kompensaciyaDneyNum > 0n) {
    shagi.push([
      'Компенсация отпуска',
      `${fmtRub(effectiveSdzKop)} · ${fmtDrob(kompensaciyaDneyNum, kompensaciyaDneyDen)} дн.`,
      `≈ ${fmtRub(kompensaciyaKop)}`,
    ]);
  }
  if (prichina === 'sokraschenie') {
    shagi.push([
      'Выходное пособие (1-й месяц)',
      'ст. 178 ТК РФ, не облагается НДФЛ (лимит 3 средних заработка, ст. 217 НК РФ)',
      `≈ ${fmtRub(vyhodnoePosobieKop)}`,
    ]);
  }
  shagi.push([
    'НДФЛ',
    `База ${fmtRub(nalogBazaKop)} → ${chastStavok.map((c) => `${c.stavka}%`).join(' + ') || '13%'} (округление до рубля)`,
    `= ${fmtRub(ndflKop, true)}`,
  ]);
  if (dolgPolnyyKop > 0n) {
    shagi.push([
      'Удержание за отпуск вперёд',
      uderzhanieZapresheno
        ? 'При сокращении удерживать нельзя (ст. 137 ТК РФ)'
        : `Долг ${fmtRub(dolgPolnyyKop)}, лимит 20 % = ${fmtRub(maxUderzhanieKop)}`,
      `= ${fmtRub(uderzhanieKop)}`,
    ]);
  }

  return {
    stazh,
    norma,
    otrab,
    effectiveSdzKop,
    zarplataKop,
    kompensaciyaDneyNum,
    kompensaciyaDneyDen,
    avansDneyNum,
    avansDneyDen,
    kompensaciyaKop,
    vyhodnoePosobieKop,
    neoblPosobieKop,
    nalogBazaKop,
    ndflKop,
    chastStavok,
    nachislenoKop,
    dolgPolnyyKop,
    maxUderzhanieKop,
    uderzhanieKop,
    ostatokDolgaKop,
    uderzhanieZapresheno,
    kVyplateKop,
    shagi,
    mrotWarning: sposob === 'oklad' && okladKop > 0n && okladKop < (pUvol.y >= 2027 ? MROT_2027_KOP : MROT_2026_KOP),
    mrotKop: pUvol.y >= 2027 ? MROT_2027_KOP : MROT_2026_KOP,
    godUvol: pUvol.y,
  };
}

/**
 * Помощник 2 «Последний день»: дата заявления -> последний рабочий день
 * при предупреждении за 14 дней (2 недели), 3 дня или 1 месяц (ст. 80, 71, 280 ТК РФ).
 * Течение срока начинается на следующий день после получения заявления.
 */
export function posledniyDen(dataZayavleniya, srok) {
  const p = parseDate(dataZayavleniya);
  if (!p) return { oshibka: 'Укажите дату подачи заявления.' };
  let konecTs;
  let normaTekst;
  if (srok === '3') {
    konecTs = addDaysUTC(p.ts, 3);
    normaTekst = '3 календарных дня (испытательный срок, ст. 71 ТК РФ)';
  } else if (srok === '30' || srok === '1m') {
    // Ровно 1 месяц со следующего дня: та же дата следующего месяца (если в нём меньше дней – последний день месяца)
    let ny = p.y;
    let nm = p.m + 1;
    if (nm > 12) { nm = 1; ny++; }
    const maxD = daysInMonthUTC(ny, nm);
    konecTs = Date.UTC(ny, nm - 1, Math.min(p.d, maxD));
    normaTekst = '1 месяц (руководитель организации, ст. 280 ТК РФ)';
  } else {
    konecTs = addDaysUTC(p.ts, 14);
    normaTekst = '2 недели (14 календарных дней, ст. 80 ТК РФ)';
  }
  const nachaloSrokaIso = formatDateISO(addDaysUTC(p.ts, 1));
  const raschetIso = formatDateISO(konecTs);
  let itogTs = konecTs;
  let perenos = false;
  while (!isRabochiyDen(formatDateISO(itogTs))) {
    itogTs = addDaysUTC(itogTs, 1);
    perenos = true;
  }
  const itogIso = formatDateISO(itogTs);
  return {
    nachaloSrokaIso,
    raschetIso,
    itogIso,
    perenos,
    normaTekst,
  };
}

/**
 * Помощник 3 «Задержали выплату»: проценты по ст. 236 ТК РФ.
 * Формула: сумма × (ставка / 100) × (доляЧислитель / доляЗнаменатель) × дни.
 */
export function raschetZaderzhki(summaKop, dney, dolyaChisl = 1n, dolyaZnam = 150n, stavkaNum = 1600n, stavkaDen = 100n) {
  if (summaKop <= 0n) return { oshibka: 'Укажите сумму долга больше нуля.' };
  if (dney <= 0) return { oshibka: 'Укажите число дней задержки больше нуля.' };
  if (dolyaChisl <= 0n || dolyaZnam <= 0n) return { oshibka: 'Доля должна быть положительной дробью (по закону не ниже 1/150).' };
  if (stavkaNum <= 0n || stavkaDen <= 0n) return { oshibka: 'Укажите ключевую ставку ЦБ РФ больше нуля.' };
  const num = summaKop * stavkaNum * dolyaChisl * BigInt(dney);
  const den = 100n * stavkaDen * dolyaZnam;
  const kompensaciyaKop = divRound(num, den);
  const vDenKop = divRound(summaKop * stavkaNum * dolyaChisl, 100n * stavkaDen * dolyaZnam);
  return {
    kompensaciyaKop,
    vDenKop,
    itogoSDolgomKop: summaKop + kompensaciyaKop,
  };
}

/** Таблица накопленных дней отпуска по месяцам стажа (1..12 мес.) для страницы и листов. */
export function tablicaDneyPoMesyacam(godOtpusk = 28) {
  const rows = [];
  const g = BigInt(godOtpusk);
  for (let m = 1; m <= 12; m++) {
    if (m === 11) {
      rows.push({ mes: m, num: g, den: 1n, primech: 'полный отпуск (п. 28)' });
    } else {
      rows.push({ mes: m, num: BigInt(m) * g, den: 12n, primech: m === 12 ? 'полный рабочий год' : '' });
    }
  }
  return rows;
}

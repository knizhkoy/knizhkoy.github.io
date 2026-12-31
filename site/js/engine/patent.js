// Движок расчёта патента ИП (ПСН) на 2026–2027 годы.
// Без DOM, сети, localStorage и ссылок на podklyuchenie.json.
import { DATA_PROVERKI, NORMY_PSN, PRAZDNIKI_MD } from './patent-slova.js';

export { DATA_PROVERKI, NORMY_PSN };

const NBSP = '\u00a0';

export function dneyVGodu(god) {
  const g = Number(god);
  return (g % 4 === 0 && g % 100 !== 0) || g % 400 === 0 ? 366 : 365;
}

export function normyGoda(god) {
  const g = Number(god);
  return NORMY_PSN.gody[g] ?? {
    limitDohoda: g >= 2028 ? 10000000 : 20000000,
    fiksVznosy: 61154,
    deflator: null,
    dney: dneyVGodu(g),
    nulevayaStavka: false,
  };
}

export function parseChislo(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (raw == null) return null;
  const s = String(raw).trim().replace(/[\s\u00a0\u202f]+/g, '').replace(/−/g, '-');
  if (!s) return null;
  if (s.includes('/')) {
    const chasti = s.split('/');
    if (chasti.length !== 2) return null;
    const a = Number(chasti[0].replace(',', '.'));
    const b = Number(chasti[1].replace(',', '.'));
    if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
    return a / b;
  }
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

export function formatChislo(n) {
  const okr = Math.round(n);
  const znak = okr < 0 ? '−' : '';
  const abs = Math.abs(okr).toString();
  const s = abs.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return znak + s;
}

export function formatRub(n) {
  return `${formatChislo(n)}${NBSP}руб.`;
}

export function parseData(raw) {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return new Date(Date.UTC(raw.getUTCFullYear(), raw.getUTCMonth(), raw.getUTCDate()));
  }
  if (!raw) return null;
  const s = String(raw).trim();
  let d;
  let m;
  let y;
  const m1 = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  const m2 = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m1) {
    d = Number(m1[1]);
    m = Number(m1[2]);
    y = Number(m1[3]);
  } else if (m2) {
    y = Number(m2[1]);
    m = Number(m2[2]);
    d = Number(m2[3]);
  } else {
    return null;
  }
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function formatData(dt) {
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const y = dt.getUTCFullYear();
  return `${d}.${m}.${y}`;
}

export function dobavitDni(dt, dni) {
  const r = new Date(dt.getTime());
  r.setUTCDate(r.getUTCDate() + dni);
  return r;
}

export function raznicaDney(start, end) {
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

function mdKey(dt) {
  return `${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

export function etoVyhodnoy(dt) {
  const dw = dt.getUTCDay();
  if (dw === 0 || dw === 6) return true;
  return PRAZDNIKI_MD.has(mdKey(dt));
}

export function perenosVyhodnogo(dt) {
  let cur = new Date(dt.getTime());
  // Для срока 31 декабря по п. 2 ст. 346.51 НК РФ оплата не позднее 28 декабря.
  if (cur.getUTCMonth() === 11 && cur.getUTCDate() === 31) {
    cur = new Date(Date.UTC(cur.getUTCFullYear(), 11, 28));
  }
  const perenos = [];
  if (dt.getUTCMonth() === 11 && dt.getUTCDate() === 31) {
    perenos.push('31 декабря – оплата не позднее 28 декабря');
  }
  while (etoVyhodnoy(cur)) {
    cur = dobavitDni(cur, 1);
  }
  const sdvig = raznicaDney(dt, cur);
  return {
    ishodnaya: formatData(dt),
    data: cur,
    dataTekst: formatData(cur),
    sdvinuta: sdvig !== 0,
    prichina: perenos.length ? perenos[0] : (sdvig > 0 ? 'перенос с выходного или праздника' : ''),
  };
}

export function konecPatenta(start, mesyacy) {
  const y = start.getUTCFullYear();
  const m = start.getUTCMonth();
  const d = start.getUTCDate();
  const targetMonth = m + mesyacy;
  const targetYear = y + Math.floor(targetMonth / 12);
  const normMonth = targetMonth % 12;
  const maxDay = new Date(Date.UTC(targetYear, normMonth + 1, 0)).getUTCDate();
  const rawEnd = new Date(Date.UTC(targetYear, normMonth, Math.min(d, maxDay)));
  const end = dobavitDni(rawEnd, -1);
  const konecGoda = new Date(Date.UTC(y, 11, 31));
  if (end.getTime() > konecGoda.getTime()) {
    return { konec: konecGoda, obrezan: true };
  }
  return { konec: end, obrezan: false };
}

export function sklMesyac(n) {
  const mod100 = Math.abs(n) % 100;
  const mod10 = mod100 % 10;
  if (mod100 >= 11 && mod100 <= 14) return 'месяцев';
  if (mod10 === 1) return 'месяц';
  if (mod10 >= 2 && mod10 <= 4) return 'месяца';
  return 'месяцев';
}

export function sklDen(n) {
  const mod100 = Math.abs(n) % 100;
  const mod10 = mod100 % 10;
  if (mod100 >= 11 && mod100 <= 14) return 'дней';
  if (mod10 === 1) return 'день';
  if (mod10 >= 2 && mod10 <= 4) return 'дня';
  return 'дней';
}

/** Помощник 1: стоимость патента, вычет взносов и два платежа. */
export function stoimostPatenta({ god, dohod, dataNachala, mesyacy, estRabotniki = false, vznosy = 0 }) {
  const g = parseChislo(god);
  const pvd = parseChislo(dohod);
  const m = parseChislo(mesyacy);
  const vz = vznosy === '' || vznosy == null ? 0 : parseChislo(vznosy);
  const start = parseData(dataNachala);

  if (g === null || g < 2020 || g > 2035) {
    return { oshibka: 'Укажите год числом, например 2027.' };
  }
  if (pvd === null || pvd <= 0) {
    return { oshibka: 'Введите возможный годовой доход больше нуля.' };
  }
  if (m === null || !Number.isInteger(m) || m < 1 || m > 12) {
    return { oshibka: 'Число месяцев – целое от 1 до 12.' };
  }
  if (vz === null || vz < 0) {
    return { oshibka: 'Сумма страховых взносов не может быть отрицательной.' };
  }
  if (!start) {
    return { oshibka: 'Укажите дату начала в формате ДД.ММ.ГГГГ.' };
  }

  const godStart = start.getUTCFullYear();
  const rabGod = godStart;
  const dneyGod = dneyVGodu(rabGod);
  const { konec, obrezan } = konecPatenta(start, m);
  const dney = raznicaDney(start, konec) + 1;

  // Формула п. 1 ст. 346.51 НК РФ: (ПВД / 365(366) * дни) * 6 %.
  const polnyyGod = dney === dneyGod;
  const tochnaya = polnyyGod
    ? pvd * NORMY_PSN.stavka
    : (pvd / dneyGod) * dney * NORMY_PSN.stavka;
  const stoimostDo = Math.round(tochnaya);

  const dolyaVycheta = estRabotniki ? 0.5 : 1;
  const maksVychet = Math.floor(stoimostDo * dolyaVycheta);
  const vychet = Math.min(Math.round(vz), maksVychet);
  const stoimostPosle = Math.max(0, stoimostDo - vychet);

  const platezhi = [];
  if (m < 6) {
    const srok = perenosVyhodnogo(konec);
    platezhi.push({
      nazv: 'Один платёж (100 %)',
      summa: stoimostPosle,
      data: srok.dataTekst,
      ishodnaya: srok.ishodnaya,
      sdvinuta: srok.sdvinuta,
      prichina: srok.prichina,
    });
  } else {
    const pervaya = Math.round(stoimostPosle / 3);
    const vtoraya = stoimostPosle - pervaya;
    const srok1 = perenosVyhodnogo(dobavitDni(start, NORMY_PSN.dneyDlyaPervoyChasti));
    const srok2 = perenosVyhodnogo(konec);
    platezhi.push({
      nazv: 'Первый платёж (1/3)',
      summa: pervaya,
      data: srok1.dataTekst,
      ishodnaya: srok1.ishodnaya,
      sdvinuta: srok1.sdvinuta,
      prichina: srok1.prichina,
    });
    platezhi.push({
      nazv: 'Второй платёж (2/3)',
      summa: vtoraya,
      data: srok2.dataTekst,
      ishodnaya: srok2.ishodnaya,
      sdvinuta: srok2.sdvinuta,
      prichina: srok2.prichina,
    });
  }

  const shagi = [
    polnyyGod
      ? `Патент на весь ${rabGod} год: ${formatRub(pvd)} · 6 % = ${formatRub(stoimostDo)}`
      : `${formatRub(pvd)} : ${dneyGod} · ${dney} ${sklDen(dney)} · 6 % ≈ ${formatRub(stoimostDo)}`,
    `Предел вычета (${estRabotniki ? 'с работниками, до 50 %' : 'без работников, до 100 %'}): ${formatRub(maksVychet)}`,
    `Вычет: меньшее из ${formatRub(vz)} и ${formatRub(maksVychet)} = ${formatRub(vychet)}`,
    `К уплате после вычета: ${formatRub(stoimostDo)} − ${formatRub(vychet)} = ${formatRub(stoimostPosle)}`,
  ];

  const preduprezhdeniya = [];
  if (godStart !== g) {
    preduprezhdeniya.push(`Год в дате начала (${godStart}) отличается от выбранного года (${g}). Расчёт выполнен по ${godStart} году.`);
  }
  if (obrezan) {
    preduprezhdeniya.push(`Патент действует только внутри календарного года, поэтому дата окончания ограничена 31.12.${rabGod}.`);
  }

  return {
    god: rabGod,
    dneyGod,
    dney,
    mesyacy: m,
    nachalo: formatData(start),
    konec: formatData(konec),
    pvd: Math.round(pvd),
    stoimostDo,
    tochnoDo: polnyyGod && Number.isInteger(tochnaya),
    estRabotniki: Boolean(estRabotniki),
    maksVychet,
    vychet,
    stoimostPosle,
    platezhi,
    shagi,
    preduprezhdeniya,
  };
}

/** Помощник 2: сравнение патента и УСН «доходы» 6 %. */
export function sravnitUsn({ dohod, patentDo, vznosy = 0, estRabotniki = false }) {
  const d = parseChislo(dohod);
  const p = parseChislo(patentDo);
  const v = vznosy === '' || vznosy == null ? 0 : parseChislo(vznosy);

  if (d === null || d < 0) return { oshibka: 'Введите ожидаемый доход не меньше нуля.' };
  if (p === null || p < 0) return { oshibka: 'Введите стоимость патента до вычета не меньше нуля.' };
  if (v === null || v < 0) return { oshibka: 'Введите сумму взносов не меньше нуля.' };

  const dolya = estRabotniki ? 0.5 : 1;
  const patentVychet = Math.min(Math.round(v), Math.floor(Math.round(p) * dolya));
  const patentItog = Math.max(0, Math.round(p) - patentVychet);

  const usnDo = Math.round(d * 0.06);
  const usnVychet = Math.min(Math.round(v), Math.floor(usnDo * dolya));
  const usnItog = Math.max(0, usnDo - usnVychet);

  // Доход, при котором УСН 6 % до вычета равна стоимости патента до вычета.
  const tochkaRavenstva = Math.round(p / 0.06);

  let deshevle = 'одинаково';
  if (patentItog < usnItog) deshevle = 'патент';
  else if (usnItog < patentItog) deshevle = 'УСН 6 %';

  return {
    dohod: Math.round(d),
    patentDo: Math.round(p),
    patentVychet,
    patentItog,
    usnDo,
    usnVychet,
    usnItog,
    raznica: Math.abs(patentItog - usnItog),
    deshevle,
    tochkaRavenstva,
  };
}

/** Помощник 3: проверка пределов дохода и численности работников. */
export function proverkaLimita({ god, dohodTekushiy, dohodProshlyy = 0, rabotniki = 0 }) {
  const g = parseChislo(god) ?? 2027;
  const dt = parseChislo(dohodTekushiy);
  const dp = dohodProshlyy === '' || dohodProshlyy == null ? 0 : parseChislo(dohodProshlyy);
  const r = rabotniki === '' || rabotniki == null ? 0 : parseChislo(rabotniki);

  if (dt === null || dt < 0) return { oshibka: 'Введите доход с начала года не меньше нуля.' };
  if (dp === null || dp < 0) return { oshibka: 'Введите доход за прошлый год не меньше нуля.' };
  if (r === null || r < 0 || !Number.isInteger(r)) return { oshibka: 'Число работников – целое не меньше нуля.' };

  const normy = normyGoda(g);
  const limit = normy.limitDohoda;
  const ostalos = limit - dt;
  const prevyshenProshlyy = dp > limit;
  const prevyshenTekushiy = dt > limit;
  const prevyshenRabotniki = r > NORMY_PSN.predelRabotnikov;
  const sletyaet = prevyshenProshlyy || prevyshenTekushiy || prevyshenRabotniki;

  return {
    god: g,
    limit,
    dohodTekushiy: Math.round(dt),
    dohodProshlyy: Math.round(dp),
    ostalos: Math.round(ostalos),
    rabotniki: r,
    predelRabotnikov: NORMY_PSN.predelRabotnikov,
    prevyshenProshlyy,
    prevyshenTekushiy,
    prevyshenRabotniki,
    sletyaet,
  };
}

/** Помощник 4: последний день подачи заявления (за 10 рабочих дней до начала). */
export function srokZayavleniya(rawData) {
  const start = parseData(rawData);
  if (!start) return { oshibka: 'Укажите дату начала в формате ДД.ММ.ГГГГ.' };

  let cur = new Date(start.getTime());
  let ostalos = NORMY_PSN.rabochihDneyZayavleniya;
  while (ostalos > 0) {
    cur = dobavitDni(cur, -1);
    if (!etoVyhodnoy(cur)) ostalos -= 1;
  }
  return {
    nachalo: formatData(start),
    posledniyDen: formatData(cur),
    rabochihDney: NORMY_PSN.rabochihDneyZayavleniya,
  };
}

/** Автотест качества вопросов тренажёра. */
export function proveritBankVoprosov(bank) {
  const oshibki = [];
  const musorRe = /\([^)]{8,}\)/;
  bank.forEach((item, idx) => {
    const num = idx + 1;
    if (!Array.isArray(item.varianty) || item.varianty.length !== 4) {
      oshibki.push(`Вопрос ${num}: должно быть ровно 4 варианта.`);
      return;
    }
    const norm = item.varianty.map((v) => String(v).trim().toLowerCase());
    if (new Set(norm).size !== 4) {
      oshibki.push(`Вопрос ${num}: найдены дублирующиеся варианты.`);
    }
    item.varianty.forEach((v, j) => {
      if (j !== item.verno && musorRe.test(String(v))) {
        oshibki.push(`Вопрос ${num}: в неверном варианте ${j + 1} есть пояснение в скобках.`);
      }
    });
    if (item.verno < 0 || item.verno > 3) {
      oshibki.push(`Вопрос ${num}: индекс верного ответа вне диапазона 0–3.`);
    }
    if (!item.poyasnenie || !String(item.poyasnenie).trim()) {
      oshibki.push(`Вопрос ${num}: пустое пояснение.`);
    }
  });
  return oshibki;
}

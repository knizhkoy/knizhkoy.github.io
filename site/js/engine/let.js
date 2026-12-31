// Движок калькулятора возраста «Сколько лет». Все расчёты на UTC-датах, без часовых поясов.
import { DNI_NEDELI, MESYACY_ROD } from './let-slova.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);

/** Високосный год по григорианскому календарю. */
export const visokosnyy = (g) => (g % 4 === 0 && (g % 100 !== 0 || g % 400 === 0));

/** Число дней в месяце (m: 1–12). */
export function dneyVMesyace(g, m) {
  if (m === 2) return visokosnyy(g) ? 29 : 28;
  if (m === 4 || m === 6 || m === 9 || m === 11) return 30;
  return 31;
}

/** Точное склонение по числу. */
export function sklonit(n, one, two, five) {
  const x = Math.abs(Math.trunc(Number(n)));
  const d100 = x % 100;
  const d10 = x % 10;
  if (d100 >= 11 && d100 <= 14) return five;
  if (d10 === 1) return one;
  if (d10 >= 2 && d10 <= 4) return two;
  return five;
}

export const sklonitGod = (n) => `${n} ${sklonit(n, 'год', 'года', 'лет')}`;
export const sklonitMesyac = (n) => `${n} ${sklonit(n, 'месяц', 'месяца', 'месяцев')}`;
export const sklonitDen = (n) => `${n} ${sklonit(n, 'день', 'дня', 'дней')}`;
export const sklonitNedelya = (n) => `${n} ${sklonit(n, 'неделя', 'недели', 'недель')}`;

export const vUTC = (d) => Date.UTC(d.god, d.mesyac - 1, d.den);

export function izUTC(ms) {
  const dt = new Date(ms);
  return { god: dt.getUTCFullYear(), mesyac: dt.getUTCMonth() + 1, den: dt.getUTCDate() };
}

export const sravnitDaty = (a, b) => {
  const x = vUTC(a);
  const y = vUTC(b);
  return x < y ? -1 : x > y ? 1 : 0;
};

export const raznicaDney = (a, b) => Math.round((vUTC(b) - vUTC(a)) / 86400000);

export const dobavitDni = (d, n) => izUTC(vUTC(d) + Math.round(n) * 86400000);

export const denNedeli = (d) => DNI_NEDELI[new Date(vUTC(d)).getUTCDay()];

export const formatDatu = (d) => `${d.den} ${MESYACY_ROD[d.mesyac - 1]} ${d.god}`;

export const formatKratko = (d) => {
  const dd = String(d.den).padStart(2, '0');
  const mm = String(d.mesyac).padStart(2, '0');
  return `${dd}.${mm}.${d.god}`;
};

export const formatISO = (d) => {
  const dd = String(d.den).padStart(2, '0');
  const mm = String(d.mesyac).padStart(2, '0');
  return `${String(d.god).padStart(4, '0')}-${mm}-${dd}`;
};

export function segodnya() {
  const dt = new Date();
  return { god: dt.getFullYear(), mesyac: dt.getMonth() + 1, den: dt.getDate() };
}

/**
 * Разбор даты из строки:
 *  - 'ГГГГ-ММ-ДД'
 *  - 'ДД.ММ.ГГГГ', 'ДД/ММ/ГГГГ', 'ДД ММ ГГГГ'
 *  - 'ГГГГ' (если razreshitGod = true)
 */
export function razobratDatu(str, razreshitGod = false) {
  const s = String(str ?? '').trim();
  if (!s) return { oshibka: 'Введите дату.' };

  if (razreshitGod && /^\d{4}$/.test(s)) {
    const god = Number(s);
    if (god < 1 || god > 9999) return { oshibka: 'Укажите год от 1 до 9999.' };
    return { god, mesyac: null, den: null, tolkoGod: true };
  }

  let god, mesyac, den;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    god = Number(m[1]);
    mesyac = Number(m[2]);
    den = Number(m[3]);
  } else {
    m = s.match(/^(\d{1,2})[./\s-]+(\d{1,2})[./\s-]+(\d{4})$/);
    if (!m) return { oshibka: razreshitGod ? 'Введите дату в виде ДД.ММ.ГГГГ или только год (например, 1995).' : 'Введите дату в виде ДД.ММ.ГГГГ.' };
    den = Number(m[1]);
    mesyac = Number(m[2]);
    god = Number(m[3]);
  }

  if (god < 1 || god > 9999) return { oshibka: 'Год должен быть от 1 до 9999.' };
  if (mesyac < 1 || mesyac > 12) return { oshibka: 'Месяц должен быть от 1 до 12.' };
  const maxD = dneyVMesyace(god, mesyac);
  if (den < 1 || den > maxD) {
    if (mesyac === 2 && den === 29) return { oshibka: `${god} год не високосный, в феврале только 28 дней.` };
    return { oshibka: `В этом месяце ${god} года не больше ${maxD} дней.` };
  }
  return { god, mesyac, den, tolkoGod: false };
}

/**
 * Дата дня рождения в указанном году.
 * Для рождённых 29 февраля в невисокосный год:
 *  - 'mar1' (по умолчанию): 1 марта
 *  - 'feb28': 28 февраля
 */
export function dataRozhdeniyaVGodu(dr, god, pravilo29 = 'mar1') {
  if (dr.mesyac === 2 && dr.den === 29 && !visokosnyy(god)) {
    return pravilo29 === 'feb28'
      ? { god, mesyac: 2, den: 28 }
      : { god, mesyac: 3, den: 1 };
  }
  const maxD = dneyVMesyace(god, dr.mesyac);
  return { god, mesyac: dr.mesyac, den: Math.min(dr.den, maxD) };
}

/**
 * Основной расчёт возраста на заданную дату.
 */
export function vozrast(dr, naDatu, pravilo29 = 'mar1') {
  if (!dr || !naDatu) return { oshibka: 'Не указана дата.' };

  if (dr.tolkoGod) {
    if (dr.god > naDatu.god) return { oshibka: 'Год рождения позже выбранного года.' };
    const uzheByl = naDatu.god - dr.god;
    const eshcheNeByl = uzheByl - 1;
    return {
      tolkoGod: true,
      godRozhdeniya: dr.god,
      naGod: naDatu.god,
      uzheByl,
      eshcheNeByl: eshcheNeByl >= 0 ? eshcheNeByl : null,
    };
  }

  if (sravnitDaty(dr, naDatu) > 0) {
    return { oshibka: 'Дата рождения позже выбранной даты.' };
  }

  const eto29Fev = dr.mesyac === 2 && dr.den === 29;
  const drVNaGodu = dataRozhdeniyaVGodu(dr, naDatu.god, pravilo29);

  // Полные годы
  let letPolnyh = naDatu.god - dr.god;
  if (sravnitDaty(drVNaGodu, naDatu) > 0) {
    letPolnyh--;
  }

  // Полные месяцы и оставшиеся дни
  let mes = naDatu.mesyac - dr.mesyac;
  let dney = naDatu.den - dr.den;

  let bm = naDatu.mesyac;
  let bg = naDatu.god;
  while (dney < 0) {
    bm--;
    if (bm < 1) { bm = 12; bg--; }
    dney += dneyVMesyace(bg, bm);
    mes--;
  }
  if (mes < 0) {
    mes += 12;
  }

  // Специальный случай для 29 февраля в невисокосный год при правиле 'mar1':
  // если на дату 28 февраля, а годов ещё не прибавили, то прошло 11 месяцев и 28 (или 27) дней.
  if (eto29Fev && !visokosnyy(naDatu.god) && pravilo29 === 'mar1') {
    if (naDatu.mesyac === 2 && naDatu.den === 28) {
      mes = 11;
      dney = 28;
    }
  }
  // Если правило 'feb28' и naDatu === 28 февраля в невисокосный год, день рождения считается наступившим
  if (eto29Fev && !visokosnyy(naDatu.god) && pravilo29 === 'feb28') {
    if (naDatu.mesyac === 2 && naDatu.den === 28) {
      mes = 0;
      dney = 0;
    }
  }
  // Если правило 'mar1' и naDatu === 1 марта в невисокосный год, день рождения наступил сегодня
  if (eto29Fev && !visokosnyy(naDatu.god) && pravilo29 === 'mar1') {
    if (naDatu.mesyac === 3 && naDatu.den === 1) {
      mes = 0;
      dney = 0;
    }
  }

  const vsegoDney = raznicaDney(dr, naDatu);
  const vsegoNedel = Math.floor(vsegoDney / 7);
  const ostatokDney = vsegoDney % 7;
  const vsegoMesyacev = letPolnyh * 12 + mes;

  // Следующий день рождения
  let sledData;
  let ispolnitsya;
  if (sravnitDaty(drVNaGodu, naDatu) > 0) {
    sledData = drVNaGodu;
    ispolnitsya = letPolnyh + 1;
  } else {
    sledData = dataRozhdeniyaVGodu(dr, naDatu.god + 1, pravilo29);
    ispolnitsya = letPolnyh + 1;
  }
  const cherezDney = raznicaDney(naDatu, sledData);
  const segodnyaDR = sravnitDaty(drVNaGodu, naDatu) === 0;

  // 10 000 дней
  const d10k = dobavitDni(dr, 10000);
  const d10kDiff = raznicaDney(naDatu, d10k);

  return {
    tolkoGod: false,
    dr,
    naDatu,
    let: letPolnyh,
    mes,
    dney,
    vsegoDney,
    vsegoNedel,
    ostatokDney,
    vsegoMesyacev,
    eto29Fev,
    pravilo29,
    segodnyaDR,
    sledDR: {
      data: sledData,
      denNedeli: denNedeli(sledData),
      cherezDney,
      ispolnitsya,
    },
    desyatTysyach: {
      data: d10k,
      denNedeli: denNedeli(d10k),
      uzheBylo: d10kDiff < 0,
      segodnya: d10kDiff === 0,
      cherezDney: Math.abs(d10kDiff),
    },
  };
}

/** Разница между двумя датами рождения (всегда положительная или 0). */
export function raznicaVozrastov(dr1, dr2, pravilo29 = 'mar1') {
  const s = sravnitDaty(dr1, dr2);
  const starshiy = s <= 0 ? dr1 : dr2;
  const mladshiy = s <= 0 ? dr2 : dr1;
  const r = vozrast(starshiy, mladshiy, pravilo29);
  return {
    starshiy,
    mladshiy,
    let: r.let,
    mes: r.mes,
    dney: r.dney,
    vsegoDney: r.vsegoDney,
  };
}

/** Расчёт возраста для списка людей (до 8 строк). */
export function vozrastSpisok(zapisi, naDatu, pravilo29 = 'mar1') {
  const rows = [];
  for (const z of zapisi.slice(0, 8)) {
    const imya = String(z.imya ?? '').trim() || 'Человек';
    const dr = razobratDatu(z.data, true);
    if (dr.oshibka) {
      rows.push({ imya, oshibka: dr.oshibka });
      continue;
    }
    const v = vozrast(dr, naDatu, pravilo29);
    rows.push({ imya, dr, vozrast: v, oshibka: v.oshibka });
  }

  // Найти самого старшего и самого младшего среди полных дат
  const polnye = rows.filter((x) => !x.oshibka && x.dr && !x.dr.tolkoGod);
  let raznica = null;
  if (polnye.length >= 2) {
    const sort = [...polnye].sort((a, b) => sravnitDaty(a.dr, b.dr));
    const starshiy = sort[0];
    const mladshiy = sort[sort.length - 1];
    raznica = {
      starshiyImya: starshiy.imya,
      mladshiyImya: mladshiy.imya,
      ...raznicaVozrastov(starshiy.dr, mladshiy.dr, pravilo29),
    };
  }
  return { rows, raznica };
}

/** Обратный расчёт: сколько полных лет и дата -> год рождения (два варианта). */
export function obratnyy(skolkoLet, naDatu) {
  const n = Number(skolkoLet);
  if (!Number.isInteger(n) || n < 0 || n > 150) {
    return { oshibka: 'Введите целое число лет от 0 до 150.' };
  }
  if (!naDatu) return { oshibka: 'Не указана дата.' };
  const godByl = naDatu.god - n;
  const godNeByl = naDatu.god - n - 1;
  return {
    let: n,
    naGod: naDatu.god,
    godByl,
    godNeByl,
  };
}

/** Таблица «год рождения — сколько лет исполнится». */
export function tablicaVozrasta(godSch, ot = 1940, doG = godSch) {
  const out = [];
  for (let g = ot; g <= doG; g++) {
    out.push([g, godSch - g]);
  }
  return out;
}

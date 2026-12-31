// Движок «Калькулятор дней»: целые сутки через Date.UTC, без часового пояса и перехода на летнее время.
import {
  DNI_NEDELI,
  DNI_NEDELI_KOR,
  KOSTOCHKI_MES,
  MESYACY,
  MESYACY_KOR,
  MESYACY_ROD,
  PRAZDNIKI_CELE,
  VOPROSY_TRENAZHERA,
} from './dney-slova.js';

export const MS_DEN = 86400000;
export const GOD_MIN = 1900;
export const GOD_MAX = 2100;

export {
  DNI_NEDELI,
  DNI_NEDELI_KOR,
  KOSTOCHKI_MES,
  MESYACY,
  MESYACY_KOR,
  MESYACY_ROD,
  PRAZDNIKI_CELE,
  VOPROSY_TRENAZHERA,
};

/** Склонение существительного по числу: sklon(5, ['день', 'дня', 'дней']) → 'дней'. */
export function sklon(n, f) {
  const k = Math.abs(Math.trunc(n)) % 100;
  if (k >= 11 && k <= 19) return f[2];
  const m = k % 10;
  if (m === 1) return f[0];
  if (m >= 2 && m <= 4) return f[1];
  return f[2];
}

export const chisloSlovom = (n, f) => `${String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')} ${sklon(n, f)}`;

/** Григорианское правило високосного года: 4 / 100 / 400. */
export function visokosnyy(god) {
  if (god % 400 === 0) return true;
  if (god % 100 === 0) return false;
  return god % 4 === 0;
}

/** Количество дней в году. */
export const dneyVGodu = (god) => (visokosnyy(god) ? 366 : 365);

/** Количество дней в месяце (m от 1 до 12). */
export function dneyVMesyace(god, mes) {
  if (mes === 2) return visokosnyy(god) ? 29 : 28;
  if (mes === 4 || mes === 6 || mes === 9 || mes === 11) return 30;
  return 31;
}

/** Перевод { y, m, d } в метку UTC полуночи. */
export const vUtc = ({ y, m, d }) => Date.UTC(y, m - 1, d);

/** Перевод метки UTC в { y, m, d }. */
export function izUtc(ms) {
  const dt = new Date(ms);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

/** Формат YYYY-MM-DD. */
export function formatDatu({ y, m, d }) {
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Формат «1 января 2027». */
export function dataSlovom({ y, m, d }) {
  return `${d} ${MESYACY_ROD[m - 1]} ${y}`;
}

/** Индекс дня недели: 0 = понедельник … 6 = воскресенье. */
export function denNedeliIndeks(dt) {
  const raw = new Date(vUtc(dt)).getUTCDay(); // 0 = вс
  return (raw + 6) % 7;
}

/** Название дня недели. */
export const denNedeli = (dt) => DNI_NEDELI[denNedeliIndeks(dt)];

/** Номер дня в году (1..366). */
export function denVGodu(dt) {
  const nachalo = Date.UTC(dt.y, 0, 1);
  return Math.round((vUtc(dt) - nachalo) / MS_DEN) + 1;
}

/** Разбор строки YYYY-MM-DD с проверкой границ 1900–2100 и числа дней в месяце. */
export function razobratDatu(s) {
  if (typeof s !== 'string') return { oshibka: 'Выберите дату в формате ГГГГ-ММ-ДД.' };
  const t = s.trim();
  if (!t) return { oshibka: 'Поле даты пустое. Выберите дату.' };
  const m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return { oshibka: 'Непонятная дата. Выберите дату из календаря.' };
  const y = Number(m[1]);
  const mes = Number(m[2]);
  const d = Number(m[3]);
  if (y < GOD_MIN || y > GOD_MAX) {
    return { oshibka: `Год должен быть от ${GOD_MIN} до ${GOD_MAX}.` };
  }
  if (mes < 1 || mes > 12) return { oshibka: 'Месяц должен быть от 1 до 12.' };
  const maks = dneyVMesyace(y, mes);
  if (d < 1 || d > maks) {
    return { oshibka: `В ${MESYACY[mes - 1]} ${y} года всего ${maks} ${sklon(maks, ['день', 'дня', 'дней'])}.` };
  }
  return { y, m: mes, d };
}

/** Подсчёт будних (пн–пт) и выходных (сб–вс) без цикла по сотням лет. */
export function budniIVyhodnye(d1, d2, vklyuch = false) {
  let start = vUtc(d1);
  let end = vUtc(d2);
  if (start > end) {
    const tmp = start;
    start = end;
    end = tmp;
  }
  const dni = Math.round((end - start) / MS_DEN) + (vklyuch ? 1 : 0);
  if (dni <= 0) return { budni: 0, vyhodnye: 0 };
  const polnyeNedeli = Math.floor(dni / 7);
  const ostatok = dni % 7;
  let budni = polnyeNedeli * 5;
  let vyhodnye = polnyeNedeli * 2;
  const startDow = denNedeliIndeks(izUtc(start));
  for (let i = 0; i < ostatok; i++) {
    const dow = (startDow + i) % 7;
    if (dow >= 5) vyhodnye++;
    else budni++;
  }
  return { budni, vyhodnye };
}

/** Календарная разница в годах, месяцах и днях (от меньшей даты к большей). */
function kalendarRaznica(a, b) {
  let y = b.y - a.y;
  let m = b.m - a.m;
  let d = b.d - a.d;
  if (d < 0) {
    m -= 1;
    const predMes = b.m === 1 ? 12 : b.m - 1;
    const predGod = b.m === 1 ? b.y - 1 : b.y;
    d += dneyVMesyace(predGod, predMes);
  }
  if (m < 0) {
    y -= 1;
    m += 12;
  }
  return { gody: y, mesyacy: m, dni: d };
}

/** Разница между двумя датами. */
export function raznicaDat(s1, s2, vklyuch = false) {
  const d1 = razobratDatu(s1);
  if (d1.oshibka) return d1;
  const d2 = razobratDatu(s2);
  if (d2.oshibka) return d2;

  const t1 = vUtc(d1);
  const t2 = vUtc(d2);
  const znak = t2 < t1 ? -1 : 1;
  const [a, b] = t1 <= t2 ? [d1, d2] : [d2, d1];
  const rawDni = Math.round((vUtc(b) - vUtc(a)) / MS_DEN);
  const vsegoDney = rawDni + (vklyuch ? 1 : 0);

  const nedeli = Math.floor(vsegoDney / 7);
  const ostatokDney = vsegoDney % 7;

  // Для календарного разложения (годы, месяцы, дни) с учётом «включительно» прибавляем 1 день к концу.
  const konecKal = vklyuch ? izUtc(vUtc(b) + MS_DEN) : b;
  const kal = kalendarRaznica(a, konecKal);
  const mesyacyVsego = kal.gody * 12 + kal.mesyacy;
  const dniPosleMesyacev = kal.dni;

  const { budni, vyhodnye } = budniIVyhodnye(a, b, vklyuch);
  const chasy = vsegoDney * 24;
  const minuty = chasy * 60;

  const shagi = [
    `От ${dataSlovom(a)} до ${dataSlovom(b)} прошло ${chisloSlovom(rawDni, ['сутки', 'суток', 'суток']).replace('суток', sklon(rawDni, ['день', 'дня', 'дней'])).replace('сутки', 'день')}.`,
  ];
  if (vklyuch) {
    shagi[0] = `Между ${dataSlovom(a)} и ${dataSlovom(b)}: ${rawDni} + 1 = ${chisloSlovom(vsegoDney, ['день', 'дня', 'дней'])} (последний день включён).`;
  }
  shagi.push(`В неделях: ${vsegoDney} : 7 = ${nedeli} ${sklon(nedeli, ['неделя', 'недели', 'недель'])} и ${ostatokDney} ${sklon(ostatokDney, ['день', 'дня', 'дней'])}.`);
  shagi.push(`Будних (пн–пт): ${budni}; суббот и воскресений: ${vyhodnye}.`);

  return {
    ot: a,
    do: b,
    obratno: znak < 0,
    vklyuch: Boolean(vklyuch),
    vsegoDney,
    nedeli,
    ostatokDney,
    gody: kal.gody,
    mesyacy: kal.mesyacy,
    dni: kal.dni,
    mesyacyVsego,
    dniPosleMesyacev,
    budni,
    vyhodnye,
    chasy,
    minuty,
    shagi,
  };
}

/** Прибавить или вычесть N дней, недель или месяцев. Конец месяца прижимается (31 янв + 1 мес = 28/29 фев). */
export function sdvigDaty(s, kolvo, edinica = 'dni', znak = 1) {
  const baza = razobratDatu(s);
  if (baza.oshibka) return baza;
  const raw = String(kolvo).trim().replace(/\s+/g, '');
  if (!raw || !/^\d+$/.test(raw)) {
    return { oshibka: 'Введите целое неотрицательное число (например, 14 или 3).' };
  }
  const n = Number(raw);
  if (!Number.isSafeInteger(n) || n > 100000) {
    return { oshibka: 'Слишком большое число. Введите до 100 000.' };
  }
  const z = znak < 0 ? -1 : 1;
  let rez;
  let prizhat = false;

  if (edinica === 'dni') {
    rez = izUtc(vUtc(baza) + z * n * MS_DEN);
  } else if (edinica === 'nedeli') {
    rez = izUtc(vUtc(baza) + z * n * 7 * MS_DEN);
  } else if (edinica === 'mesyacy') {
    const vsegoMes = baza.y * 12 + (baza.m - 1) + z * n;
    const novY = Math.floor(vsegoMes / 12);
    const novM = ((vsegoMes % 12) + 12) % 12 + 1;
    const maks = dneyVMesyace(novY, novM);
    const novD = Math.min(baza.d, maks);
    prizhat = novD < baza.d;
    rez = { y: novY, m: novM, d: novD };
  } else {
    return { oshibka: 'Выберите единицу: дни, недели или месяцы.' };
  }

  if (rez.y < GOD_MIN || rez.y > GOD_MAX) {
    return { oshibka: `Получившийся год ${rez.y} выходит за границы ${GOD_MIN}–${GOD_MAX}.` };
  }

  const edSlov = edinica === 'dni'
    ? sklon(n, ['день', 'дня', 'дней'])
    : edinica === 'nedeli'
      ? sklon(n, ['неделю', 'недели', 'недель'])
      : sklon(n, ['месяц', 'месяца', 'месяцев']);

  const shagi = [
    `${dataSlovom(baza)} ${z > 0 ? '+' : '−'} ${n} ${edSlov} = ${dataSlovom(rez)} (${denNedeli(rez)}).`,
  ];
  if (prizhat) {
    shagi.push(`В ${MESYACY[rez.m - 1]} ${rez.y} года всего ${dneyVMesyace(rez.y, rez.m)} ${sklon(dneyVMesyace(rez.y, rez.m), ['день', 'дня', 'дней'])}, поэтому число сдвинулось на последний день месяца.`);
  }

  return {
    baza,
    rezultat: rez,
    iso: formatDatu(rez),
    slovom: dataSlovom(rez),
    denNedeli: denNedeli(rez),
    denVGodu: denVGodu(rez),
    prizhat,
    shagi,
  };
}

/** Сколько дней осталось до выбранной даты. Сегодняшняя дата передаётся параметром для повторяемых тестов. */
export function doDaty(cel, segodnyaStr, svoyaStr = '') {
  const seg = razobratDatu(segodnyaStr);
  if (seg.oshibka) return seg;

  let c;
  let nazvanie = '';
  if (cel === 'svoya') {
    c = razobratDatu(svoyaStr);
    if (c.oshibka) return c;
    nazvanie = dataSlovom(c);
  } else {
    const p = PRAZDNIKI_CELE.find((x) => x.id === cel);
    if (!p) return { oshibka: 'Выберите дату из списка или укажите свою.' };
    nazvanie = p.n.replace(/\s*\(.*\)$/, '');
    const tSeg = vUtc(seg);
    c = { y: seg.y, m: p.m, d: p.d };
    if (vUtc(c) < tSeg) {
      c = { y: seg.y + 1, m: p.m, d: p.d };
    }
  }

  const diff = Math.round((vUtc(c) - vUtc(seg)) / MS_DEN);
  const abs = Math.abs(diff);
  const nedeli = Math.floor(abs / 7);
  const ostatok = abs % 7;
  return {
    segodnya: seg,
    cel: c,
    nazvanie,
    ostalosDney: diff,
    nedeli,
    ostatokDney: ostatok,
    denNedeli: denNedeli(c),
    chasy: abs * 24,
    proshel: diff < 0,
  };
}

/** Таблица месяцев с длинами для страницы и листов. */
export function tablicaMesyacev() {
  return MESYACY.map((n, i) => ({
    nomer: i + 1,
    nazv: n,
    dni: dneyVMesyace(2027, i + 1),
    dniVis: dneyVMesyace(2028, i + 1),
  }));
}

/** Четверти (кварталы) и времена года. */
export function vremenaGoda(vis = false) {
  const f = vis ? 29 : 28;
  return [
    ['Зима', 31 + 31 + f],
    ['Весна', 31 + 30 + 31],
    ['Лето', 30 + 31 + 31],
    ['Осень', 30 + 31 + 30],
  ];
}

export function kvartaly(vis = false) {
  const f = vis ? 29 : 28;
  return [
    ['I квартал', 'янв – мар', 31 + f + 31],
    ['II квартал', 'апр – июн', 30 + 31 + 30],
    ['III квартал', 'июл – сен', 31 + 31 + 30],
    ['IV квартал', 'окт – дек', 31 + 30 + 31],
  ];
}

/** Номера дней начала каждого месяца (1-based) для таблицы. */
export function nachalaMesyacev(vis = false) {
  const god = vis ? 2028 : 2027;
  let sum = 1;
  return MESYACY.map((n, i) => {
    const start = sum;
    const len = dneyVMesyace(god, i + 1);
    sum += len;
    return { nomer: i + 1, nazv: n, kor: MESYACY_KOR[i], start, konec: start + len - 1, dni: len };
  });
}

export const voprosyDney = () => VOPROSY_TRENAZHERA;

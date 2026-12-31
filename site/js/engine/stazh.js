// Движок «Калькулятор стажа»: разбор дат, разница с днём увольнения, перевод 30 дней в месяц и 12 месяцев в год, поиск пересечений.

export const MAKS_STROK = 30;
const MS_V_DNE = 86400000;

/** Високосный ли год. */
export const visokosnyy = (g) => (g % 4 === 0 && g % 100 !== 0) || g % 400 === 0;

/** Сколько дней в месяце m (1–12) года g. */
export function dneyVMesyace(g, m) {
  if (m === 2) return visokosnyy(g) ? 29 : 28;
  return [4, 6, 9, 11].includes(m) ? 30 : 31;
}

const dva = (n) => String(n).padStart(2, '0');

/** Проверка существования календарной даты. */
export function proveritDatu(g, m, d) {
  if (!Number.isInteger(g) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
  if (g < 1900 || g > 2100 || m < 1 || m > 12) return false;
  return d >= 1 && d <= dneyVMesyace(g, m);
}

/** Разбор строки ДД.ММ.ГГГГ или ГГГГ-ММ-ДД в { g, m, d }. При ошибке возвращает null. */
export function razborDaty(znach) {
  if (znach && typeof znach === 'object' && 'g' in znach && 'm' in znach && 'd' in znach) {
    return proveritDatu(znach.g, znach.m, znach.d) ? { g: znach.g, m: znach.m, d: znach.d } : null;
  }
  const s = String(znach ?? '').trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    const [g, mes, den] = [Number(m[1]), Number(m[2]), Number(m[3])];
    return proveritDatu(g, mes, den) ? { g, m: mes, d: den } : null;
  }
  m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (m) {
    const [den, mes, g] = [Number(m[1]), Number(m[2]), Number(m[3])];
    return proveritDatu(g, mes, den) ? { g, m: mes, d: den } : null;
  }
  return null;
}

/** Формат ДД.ММ.ГГГГ. */
export const formatDaty = (d) => `${dva(d.d)}.${dva(d.m)}.${d.g}`;

/** Формат ГГГГ-ММ-ДД для поля input[type="date"]. */
export const isoDaty = (d) => `${d.g}-${dva(d.m)}-${dva(d.d)}`;

/** Сравнение двух дат: -1, 0 или 1. */
export function sravnitDaty(a, b) {
  if (a.g !== b.g) return a.g < b.g ? -1 : 1;
  if (a.m !== b.m) return a.m < b.m ? -1 : 1;
  if (a.d !== b.d) return a.d < b.d ? -1 : 1;
  return 0;
}

/** Следующий календарный день. */
export function sleduyushchiyDen(d) {
  if (d.d < dneyVMesyace(d.g, d.m)) return { g: d.g, m: d.m, d: d.d + 1 };
  if (d.m < 12) return { g: d.g, m: d.m + 1, d: 1 };
  return { g: d.g + 1, m: 1, d: 1 };
}

/** Точное число календарных дней между датами включительно (день увольнения входит). */
export function dneyMezhdu(a, b) {
  const e = sleduyushchiyDen(b);
  return Math.round((Date.UTC(e.g, e.m - 1, e.d) - Date.UTC(a.g, a.m - 1, a.d)) / MS_V_DNE);
}

/** Перевод: каждые 30 дней → 1 месяц, каждые 12 месяцев → 1 год. */
export function norma(g, m, d) {
  let dni = Math.max(0, Math.trunc(d));
  let mes = Math.max(0, Math.trunc(m)) + Math.floor(dni / 30);
  dni %= 30;
  const gody = Math.max(0, Math.trunc(g)) + Math.floor(mes / 12);
  mes %= 12;
  return { g: gody, m: mes, d: dni };
}

/** Длительность одного периода [a, b] включительно: полные годы и месяцы по календарю, остаток в днях. */
export function raznica(a, b) {
  const s = razborDaty(a);
  const k = razborDaty(b);
  if (!s || !k) return { oshibka: 'Проверьте формат даты: например, 15.03.2020.' };
  if (sravnitDaty(s, k) > 0) return { oshibka: 'Дата приёма позже даты увольнения.' };

  const e = sleduyushchiyDen(k);
  let g = e.g - s.g;
  let m = e.m - s.m;
  let d = e.d - s.d;

  let curG = e.g;
  let curM = e.m;
  while (d < 0) {
    m -= 1;
    curM -= 1;
    if (curM === 0) {
      curM = 12;
      curG -= 1;
    }
    d += dneyVMesyace(curG, curM);
  }
  if (m < 0) {
    g -= 1;
    m += 12;
  }

  const privedeno = norma(g, m, d);
  return { ...privedeno, vDnyah: dneyMezhdu(s, k) };
}

/** Сложение списка сроков { g, m, d } с переводом 30 дней в месяц и 12 месяцев в год. */
export function slozhit(spisok) {
  let g = 0;
  let m = 0;
  let d = 0;
  for (const x of spisok) {
    if (!x || x.oshibka) continue;
    g += x.g;
    m += x.m;
    d += x.d;
  }
  return norma(g, m, d);
}

/** Склонение числительных: 1 год, 2 года, 5 лет. */
export function sklonenie(n, one, few, many) {
  const abs = Math.abs(Math.trunc(n)) % 100;
  const k = abs % 10;
  if (abs >= 11 && abs <= 19) return many;
  if (k === 1) return one;
  if (k >= 2 && k <= 4) return few;
  return many;
}

/** Строка срока: «2 года 3 месяца 5 дней». */
export function formatSroka(s, kratko = false) {
  if (!s || s.oshibka) return '–';
  const chasti = [];
  if (s.g > 0) chasti.push(kratko ? `${s.g}\u00a0г.` : `${s.g}\u00a0${sklonenie(s.g, 'год', 'года', 'лет')}`);
  if (s.m > 0) chasti.push(kratko ? `${s.m}\u00a0мес.` : `${s.m}\u00a0${sklonenie(s.m, 'месяц', 'месяца', 'месяцев')}`);
  if (s.d > 0 || chasti.length === 0) chasti.push(kratko ? `${s.d}\u00a0дн.` : `${s.d}\u00a0${sklonenie(s.d, 'день', 'дня', 'дней')}`);
  return chasti.join(' ');
}

/** Поиск пересекающихся пар среди проверенных периодов. Возвращает пары [nomer1, nomer2] (нумерация с 1). */
export function naytiPeresecheniya(periody) {
  const pary = [];
  for (let i = 0; i < periody.length; i++) {
    const a = periody[i];
    if (!a.ok) continue;
    for (let j = i + 1; j < periody.length; j++) {
      const b = periody[j];
      if (!b.ok) continue;
      if (sravnitDaty(a.s, b.k) <= 0 && sravnitDaty(b.s, a.k) <= 0) {
        pary.push([a.nomer, b.nomer]);
      }
    }
  }
  return pary;
}

/** Объединение пересекающихся отрезков [s, k], чтобы общие дни считались один раз. */
export function obedinitPeriody(periody) {
  const godnye = periody
    .filter((p) => p.ok)
    .map((p) => ({ s: p.s, k: p.k }))
    .sort((x, y) => sravnitDaty(x.s, y.s) || sravnitDaty(x.k, y.k));

  const out = [];
  for (const cur of godnye) {
    if (!out.length) {
      out.push({ s: cur.s, k: cur.k });
      continue;
    }
    const last = out[out.length - 1];
    if (sravnitDaty(cur.s, last.k) <= 0) {
      if (sravnitDaty(cur.k, last.k) > 0) last.k = cur.k;
    } else {
      out.push({ s: cur.s, k: cur.k });
    }
  }
  return out;
}

/** Главный расчёт стажа по списку строк и переданной сегодняшней дате. */
export function poschitatStazh(vvod, segodnyaVvod) {
  const seg = razborDaty(segodnyaVvod);
  if (!seg) return { oshibka: 'Не удалось определить текущую дату.', stroki: [], peresecheniya: [], shagi: [] };

  const ogranicheno = (Array.isArray(vvod) ? vvod : []).slice(0, MAKS_STROK);
  const stroki = ogranicheno.map((item, idx) => {
    const nomer = idx + 1;
    const mesto = String(item?.mesto ?? '').trim();
    const seychas = Boolean(item?.seychas);
    const sRaw = String(item?.nachalo ?? '').trim();
    const kRaw = seychas ? isoDaty(seg) : String(item?.konec ?? '').trim();

    if (!sRaw && !kRaw && !seychas) {
      return { nomer, mesto, seychas, nachalo: sRaw, konec: kRaw, pustaya: true, ok: false, oshibka: '', peresekaetsya: [] };
    }
    const s = razborDaty(sRaw);
    const k = seychas ? seg : razborDaty(kRaw);
    if (!sRaw) return { nomer, mesto, seychas, nachalo: sRaw, konec: kRaw, ok: false, oshibka: 'Укажите дату приёма на работу.', peresekaetsya: [] };
    if (!s) return { nomer, mesto, seychas, nachalo: sRaw, konec: kRaw, ok: false, oshibka: 'Проверьте дату приёма: такой даты нет в календаре.', peresekaetsya: [] };
    if (!seychas && !kRaw) return { nomer, mesto, seychas, nachalo: sRaw, konec: kRaw, ok: false, oshibka: 'Укажите дату увольнения или отметьте «работаю сейчас».', peresekaetsya: [] };
    if (!k) return { nomer, mesto, seychas, nachalo: sRaw, konec: kRaw, ok: false, oshibka: 'Проверьте дату увольнения: такой даты нет в календаре.', peresekaetsya: [] };
    if (sravnitDaty(s, k) > 0) {
      return { nomer, mesto, seychas, nachalo: sRaw, konec: kRaw, s, k, ok: false, oshibka: seychas ? 'Дата приёма позже сегодняшней даты.' : 'Дата приёма позже даты увольнения.', peresekaetsya: [] };
    }

    const srok = raznica(s, k);
    return { nomer, mesto, seychas, nachalo: sRaw, konec: kRaw, s, k, ok: true, srok, oshibka: '', peresekaetsya: [] };
  });

  const peresecheniya = naytiPeresecheniya(stroki);
  const poNomeru = new Map(stroki.map((st) => [st.nomer, st]));
  for (const [a, b] of peresecheniya) {
    poNomeru.get(a).peresekaetsya.push(b);
    poNomeru.get(b).peresekaetsya.push(a);
  }

  const godnye = stroki.filter((st) => st.ok);
  const bezPeresecheniy = obedinitPeriody(godnye);
  const summaVseh = slozhit(godnye.map((st) => st.srok));
  const slitoSroki = bezPeresecheniy.map((p) => raznica(p.s, p.k));
  const itogo = slozhit(slitoSroki);
  const itogoDney = slitoSroki.reduce((acc, x) => acc + x.vDnyah, 0);

  const shagi = [];
  if (godnye.length) {
    if (peresecheniya.length) {
      const paryTekst = peresecheniya.map(([a, b]) => `строки ${a} и ${b}`).join(', ');
      shagi.push(`Найдено пересечение (${paryTekst}). Общие дни посчитаны один раз.`);
      bezPeresecheniy.forEach((p, idx) => {
        const s = slitoSroki[idx];
        shagi.push(`Отрезок ${formatDaty(p.s)} – ${formatDaty(p.k)}: ${formatSroka(s)} (${s.vDnyah} дн.).`);
      });
    } else {
      godnye.forEach((st) => {
        shagi.push(`Строка ${st.nomer} (${formatDaty(st.s)} – ${formatDaty(st.k)}): ${formatSroka(st.srok)}.`);
      });
      if (godnye.length > 1) {
        const syrG = godnye.reduce((acc, st) => acc + st.srok.g, 0);
        const syrM = godnye.reduce((acc, st) => acc + st.srok.m, 0);
        const syrD = godnye.reduce((acc, st) => acc + st.srok.d, 0);
        shagi.push(`Складываем по отдельности: ${syrG} г., ${syrM} мес., ${syrD} дн.`);
        if (syrD >= 30 || syrM >= 12) {
          shagi.push(`Переводим 30 дней в месяц и 12 месяцев в год: ${formatSroka(itogo)}.`);
        }
      }
    }
  }

  return {
    oshibka: '',
    segodnya: formatDaty(seg),
    stroki,
    godnyeCount: godnye.length,
    peresecheniya,
    estPeresechenie: peresecheniya.length > 0,
    bezPeresecheniy,
    summaVseh,
    itogo,
    itogoDney,
    shagi,
    estOshibki: stroki.some((st) => !st.pustaya && !st.ok),
  };
}

/** Пример, который сразу виден при открытии страницы. */
export const primerPeriody = () => [
  { mesto: 'ООО «Рассвет»', nachalo: '2019-09-02', konec: '2022-06-15', seychas: false },
  { mesto: 'ООО «Заря»', nachalo: '2022-07-01', konec: '2025-11-20', seychas: false },
];

/** Строки сводной таблицы для выгрузки в PDF. */
export function svodkaDlaPdf(res) {
  const rows = [['№', 'Место работы', 'Приём – увольнение', 'Стаж']];
  for (const st of res.stroki) {
    if (!st.ok) continue;
    const period = `${formatDaty(st.s)} – ${formatDaty(st.k)}${st.seychas ? ' (н.в.)' : ''}`;
    rows.push([String(st.nomer), st.mesto || `Период ${st.nomer}`, period, formatSroka(st.srok, true)]);
  }
  return rows;
}

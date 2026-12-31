// Движок «Калькулятор времени». Все вычисления идут в целых секундах.
// Перевод часов на летнее/зимнее время и часовые пояса не учитываются.

const SEK_V_MIN = 60;
const SEK_V_CHAS = 3600;
const SEK_V_SUTKI = 86400;
const MAKS_SEK = 1000000 * SEK_V_CHAS; // безопасный предел

const minus = (s) => String(s).replace(/-/g, '−');
export const chisloFmt = (n, zn = 2) => {
  const f = Number.isInteger(n) ? String(n) : n.toFixed(zn).replace(/\.?0+$/, '');
  const [c, d] = f.replace('-', '').split('.');
  const cel = c.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return (n < 0 ? '−' : '') + cel + (d ? `,${d}` : '');
};

export const pad2 = (n) => String(Math.abs(Math.trunc(n))).padStart(2, '0');

/** Разбор длительности: «2:45», «1:20:30», «2 ч 45 мин», «90 мин», «150 с», «1,5 ч». */
export function razobratDlitelnost(raw) {
  let s = String(raw ?? '').trim().toLowerCase();
  if (!s) return { ok: false, oshibka: 'Введите время, например 2:45, 2 ч 45 мин или 90 мин.' };
  let znak = 1;
  if (s.startsWith('−') || s.startsWith('-')) {
    znak = -1;
    s = s.slice(1).trim();
  } else if (s.startsWith('+')) {
    s = s.slice(1).trim();
  }
  if (!s) return { ok: false, oshibka: 'После знака укажите время, например 1:30 или 45 мин.' };

  // Формат чч:мм или чч:мм:сс (допускаем минуты >= 60 и секунды >= 60)
  const mDvoet = s.match(/^(\d{1,6}):(\d{1,5})(?::(\d{1,5}))?$/);
  if (mDvoet) {
    const ch = Number(mDvoet[1]);
    const mn = Number(mDvoet[2]);
    const sk = mDvoet[3] ? Number(mDvoet[3]) : 0;
    const sek = ch * SEK_V_CHAS + mn * SEK_V_MIN + sk;
    if (!Number.isFinite(sek) || sek > MAKS_SEK) return { ok: false, oshibka: 'Слишком большое значение времени.' };
    return { ok: true, sek: znak * sek, perenos: mn >= 60 || sk >= 60 };
  }

  // Текстовый формат: «2 ч 45 мин 30 с», «90 мин», «1,5 ч», «3 дня 4 ч»
  const ostatok = s.replace(/(\d+(?:[.,]\d+)?)\s*(дн(?:ей|я|\.)?|сут(?:ки|ок|\.)?|д\.?|час(?:а|ов)?|ч\.?|мин(?:ут[ыа]?|\.)?|м\.?|сек(?:унд[ыа]?|\.)?|с\.?)/g, '');
  if (ostatok.trim() !== '') {
    if (/^\d+(?:[.,]\d+)?$/.test(s)) {
      return { ok: false, oshibka: 'Укажите единицу измерения (ч, мин, с) или двоеточие: например 1:30 или 90 мин.' };
    }
    return { ok: false, oshibka: 'Не удалось понять запись. Примеры: 2:45, 1:20:30, 2 ч 45 мин, 90 мин.' };
  }

  let sek = 0;
  let est = false;
  let perenos = false;
  const re = /(\d+(?:[.,]\d+)?)\s*(дн(?:ей|я|\.)?|сут(?:ки|ок|\.)?|д\.?|час(?:а|ов)?|ч\.?|мин(?:ут[ыа]?|\.)?|м\.?|сек(?:унд[ыа]?|\.)?|с\.?)/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    est = true;
    const val = Number(m[1].replace(',', '.'));
    if (!Number.isFinite(val)) return { ok: false, oshibka: 'Проверьте числа в записи времени.' };
    const ed = m[2][0];
    if (ed === 'д' || ed === 'с' && m[2].startsWith('сут')) sek += Math.round(val * SEK_V_SUTKI);
    else if (ed === 'ч') sek += Math.round(val * SEK_V_CHAS);
    else if (ed === 'м') {
      if (val >= 60) perenos = true;
      sek += Math.round(val * SEK_V_MIN);
    } else if (ed === 'с') {
      if (val >= 60) perenos = true;
      sek += Math.round(val);
    }
  }
  if (!est) return { ok: false, oshibka: 'Введите время, например 2 ч 45 мин или 90 мин.' };
  if (sek > MAKS_SEK) return { ok: false, oshibka: 'Слишком большое значение времени.' };
  return { ok: true, sek: znak * sek, perenos };
}

/** Разбор времени суток: 00:00 – 23:59(:59). */
export function razobratVremyaSutok(raw, razreshit24 = false) {
  const s = String(raw ?? '').trim();
  if (!s) return { ok: false, oshibka: 'Введите время суток, например 09:30.' };
  const m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) return { ok: false, oshibka: 'Запишите время суток через двоеточие: например 08:15 или 23:45.' };
  const ch = Number(m[1]);
  const mn = Number(m[2]);
  const sk = m[3] ? Number(m[3]) : 0;
  if (razreshit24 && ch === 24 && mn === 0 && sk === 0) return { ok: true, sek: SEK_V_SUTKI };
  if (ch < 0 || ch > 23) return { ok: false, oshibka: 'Часы должны быть от 0 до 23.' };
  if (mn < 0 || mn > 59) return { ok: false, oshibka: 'Минуты должны быть от 0 до 59.' };
  if (sk < 0 || sk > 59) return { ok: false, oshibka: 'Секунды должны быть от 0 до 59.' };
  return { ok: true, sek: ch * SEK_V_CHAS + mn * SEK_V_MIN + sk };
}

/** Разбор даты: ГГГГ-ММ-ДД или ДД.ММ.ГГГГ (UTC, без перевода часов). */
export function razobratDatu(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return { ok: true, pustaya: true, den: null };
  let g, ms, dn;
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    g = Number(m[1]); ms = Number(m[2]); dn = Number(m[3]);
  } else {
    m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!m) return { ok: false, oshibka: 'Дату укажите в виде ДД.ММ.ГГГГ или ГГГГ-ММ-ДД.' };
    dn = Number(m[1]); ms = Number(m[2]); g = Number(m[3]);
  }
  const dt = new Date(Date.UTC(g, ms - 1, dn));
  if (dt.getUTCFullYear() !== g || dt.getUTCMonth() !== ms - 1 || dt.getUTCDate() !== dn) {
    return { ok: false, oshibka: 'Такой даты в календаре нет.' };
  }
  return { ok: true, pustaya: false, den: Math.round(dt.getTime() / (SEK_V_SUTKI * 1000)) };
}

/** Форматирование длительности в словах: «2 ч 45 мин» или «1 ч 20 мин 30 с». */
export function formatCHMS(sekRaw, sSekundami = false) {
  const sek = Math.round(sekRaw);
  const otr = sek < 0;
  const abs = Math.abs(sek);
  const ch = Math.floor(abs / SEK_V_CHAS);
  const mn = Math.floor((abs % SEK_V_CHAS) / SEK_V_MIN);
  const sk = abs % SEK_V_MIN;
  const chasti = [];
  if (ch > 0) chasti.push(`${ch} ч`);
  if (mn > 0 || (ch === 0 && !sSekundami && sk === 0) || (ch > 0 && sSekundami && sk > 0)) chasti.push(`${mn} мин`);
  if (sSekundami && (sk > 0 || abs === 0)) chasti.push(`${sk} с`);
  else if (!sSekundami && ch === 0 && mn === 0 && sk > 0) chasti.push(`${sk} с`);
  return (otr ? '−' : '') + chasti.join(' ');
}

/** Форматирование длительности как H:MM или H:MM:SS. */
export function formatDvoet(sekRaw, sSekundami = false) {
  const sek = Math.round(sekRaw);
  const otr = sek < 0;
  const abs = Math.abs(sek);
  const ch = Math.floor(abs / SEK_V_CHAS);
  const mn = Math.floor((abs % SEK_V_CHAS) / SEK_V_MIN);
  const sk = abs % SEK_V_MIN;
  const osn = sSekundami || sk > 0 ? `${ch}:${pad2(mn)}:${pad2(sk)}` : `${ch}:${pad2(mn)}`;
  return (otr ? '−' : '') + osn;
}

/** Форматирование времени суток (00:00 – 23:59(:59)). */
export function formatSutki(sekRaw, sSekundami = false) {
  let s = Math.round(sekRaw) % SEK_V_SUTKI;
  if (s < 0) s += SEK_V_SUTKI;
  const ch = Math.floor(s / SEK_V_CHAS);
  const mn = Math.floor((s % SEK_V_CHAS) / SEK_V_MIN);
  const sk = s % SEK_V_MIN;
  return sSekundami || sk > 0 ? `${pad2(ch)}:${pad2(mn)}:${pad2(sk)}` : `${pad2(ch)}:${pad2(mn)}`;
}

/** Точное или округлённое десятичное представление числа часов. */
export function desyatichnyeChasy(sekRaw, zn = 2) {
  const sek = Math.round(sekRaw);
  const tochno = (Math.abs(sek) * (10 ** zn)) % SEK_V_CHAS === 0;
  const val = sek / SEK_V_CHAS;
  return {
    chislo: val,
    tochno,
    znak: tochno ? '=' : '≈',
    stroka: chisloFmt(val, zn),
  };
}

/** Минуты из целых секунд (с точностью до 2 знаков, если есть остаток секунд). */
export function formatMinuty(sekRaw) {
  const sek = Math.round(sekRaw);
  const tochno = Math.abs(sek) % SEK_V_MIN === 0;
  const val = sek / SEK_V_MIN;
  return {
    chislo: val,
    tochno,
    znak: tochno ? '=' : '≈',
    stroka: `${chisloFmt(val, 2)} мин`,
  };
}

/** 1) Сложение и вычитание списка строк (до 20 строк). */
export function slozhitSpisok(stroki) {
  if (!Array.isArray(stroki) || stroki.length === 0) {
    return { ok: false, oshibka: 'Добавьте хотя бы одну строку времени.' };
  }
  const lim = stroki.slice(0, 20);
  let itogo = 0;
  let estSek = false;
  const razbor = [];
  for (let i = 0; i < lim.length; i++) {
    const { znak = '+', tekst = '' } = lim[i];
    if (!String(tekst).trim()) continue;
    const r = razobratDlitelnost(tekst);
    if (!r.ok) return { ok: false, oshibka: `Строка ${i + 1}: ${r.oshibka}` };
    const m = znak === '-' || znak === '−' ? -1 : 1;
    itogo += m * r.sek;
    if (r.sek % SEK_V_MIN !== 0) estSek = true;
    razbor.push({ nomer: i + 1, znak: m < 0 ? '−' : '+', sek: r.sek, chms: formatCHMS(r.sek, r.sek % SEK_V_MIN !== 0) });
  }
  if (razbor.length === 0) return { ok: false, oshibka: 'Заполните хотя бы одно поле времени.' };
  return {
    ok: true,
    sek: itogo,
    chms: formatCHMS(itogo, estSek),
    dvoet: formatDvoet(itogo, estSek),
    minuty: formatMinuty(itogo),
    sekundy: `${chisloFmt(itogo, 0)} с`,
    desyat: desyatichnyeChasy(itogo, 2),
    otricatelno: itogo < 0,
    razbor,
  };
}

/** 2) Сколько прошло от … до … (с переходом через полночь или с датами). */
export function proshloMezhdu(otStr, doStr, dataOt = '', dataDo = '') {
  const rOt = razobratVremyaSutok(otStr, false);
  if (!rOt.ok) return { ok: false, oshibka: `Начало: ${rOt.oshibka}` };
  const rDo = razobratVremyaSutok(doStr, true);
  if (!rDo.ok) return { ok: false, oshibka: `Конец: ${rDo.oshibka}` };
  const dOt = razobratDatu(dataOt);
  if (!dOt.ok) return { ok: false, oshibka: `Дата начала: ${dOt.oshibka}` };
  const dDo = razobratDatu(dataDo);
  if (!dDo.ok) return { ok: false, oshibka: `Дата конца: ${dDo.oshibka}` };

  let sek;
  let cherezPolnoch = false;
  if (!dOt.pustaya && !dDo.pustaya) {
    sek = (dDo.den - dOt.den) * SEK_V_SUTKI + (rDo.sek - rOt.sek);
    cherezPolnoch = dDo.den > dOt.den;
  } else {
    sek = rDo.sek - rOt.sek;
    if (sek < 0) {
      sek += SEK_V_SUTKI;
      cherezPolnoch = true;
    }
  }
  const estSek = sek % SEK_V_MIN !== 0;
  return {
    ok: true,
    sek,
    otricatelno: sek < 0,
    cherezPolnoch,
    chms: formatCHMS(sek, estSek),
    dvoet: formatDvoet(sek, estSek),
    minuty: formatMinuty(sek),
    sekundy: `${chisloFmt(sek, 0)} с`,
    desyat: desyatichnyeChasy(sek, 2),
  };
}

/** 3) Который будет час через … или был раньше. */
export function sdvigVremeni(nachaloStr, sdvigStr, znak = '+') {
  const rN = razobratVremyaSutok(nachaloStr, false);
  if (!rN.ok) return { ok: false, oshibka: `Начало: ${rN.oshibka}` };
  const rS = razobratDlitelnost(sdvigStr);
  if (!rS.ok) return { ok: false, oshibka: `Промежуток: ${rS.oshibka}` };
  const m = znak === '-' || znak === '−' ? -1 : 1;
  const raw = rN.sek + m * rS.sek;
  const dney = Math.floor(raw / SEK_V_SUTKI);
  const estSek = rN.sek % SEK_V_MIN !== 0 || rS.sek % SEK_V_MIN !== 0;
  return {
    ok: true,
    sekRaw: raw,
    sutkiSek: ((raw % SEK_V_SUTKI) + SEK_V_SUTKI) % SEK_V_SUTKI,
    vremya: formatSutki(raw, estSek),
    dney,
    sdvigTekst: formatCHMS(rS.sek, rS.sek % SEK_V_MIN !== 0),
    podpisDney: dney === 0 ? 'в те же сутки' : dney > 0 ? `+${dney} дн.` : `${minus(dney)} дн.`,
  };
}

/** 4) Табель рабочего времени за 7 или 31 день. */
export function poschitatTabel(stroki, stavkaRaw = '') {
  const rezultaty = [];
  let itogoSek = 0;
  let zapolneno = 0;

  for (let i = 0; i < stroki.length; i++) {
    const { den = i + 1, prihod = '', uhod = '', obed = '' } = stroki[i];
    const p = String(prihod).trim();
    const u = String(uhod).trim();
    const o = String(obed).trim();
    if (!p && !u) {
      rezultaty.push({ den, prihod: '', uhod: '', obed: o, sek: 0, chms: '–', dvoet: '–', oshibka: '' });
      continue;
    }
    if (!p || !u) {
      return { ok: false, oshibka: `День ${den}: заполните и приход, и уход.` };
    }
    const rP = razobratVremyaSutok(p, false);
    if (!rP.ok) return { ok: false, oshibka: `День ${den} (приход): ${rP.oshibka}` };
    const rU = razobratVremyaSutok(u, true);
    if (!rU.ok) return { ok: false, oshibka: `День ${den} (уход): ${rU.oshibka}` };
    let rO = { ok: true, sek: 0 };
    if (o) {
      rO = /^\d+(?:[.,]\d+)?$/.test(o)
        ? { ok: true, sek: Math.round(Number(o.replace(',', '.')) * SEK_V_MIN) }
        : razobratDlitelnost(o);
      if (!rO.ok || rO.sek < 0) return { ok: false, oshibka: `День ${den} (обед): укажите минуты, например 45 или 1:00.` };
    }
    let smena = rU.sek - rP.sek;
    if (smena < 0) smena += SEK_V_SUTKI;
    const chisto = smena - rO.sek;
    if (chisto < 0) return { ok: false, oshibka: `День ${den}: обед длиннее смены.` };
    itogoSek += chisto;
    zapolneno++;
    rezultaty.push({
      den,
      prihod: formatSutki(rP.sek),
      uhod: rU.sek === SEK_V_SUTKI ? '24:00' : formatSutki(rU.sek),
      obed: rO.sek ? `${Math.round(rO.sek / SEK_V_MIN)} мин` : '0 мин',
      sek: chisto,
      chms: formatCHMS(chisto),
      dvoet: formatDvoet(chisto),
      oshibka: '',
    });
  }

  let oplata = null;
  const stStr = String(stavkaRaw ?? '').trim().replace(/\s+/g, '').replace(',', '.');
  if (stStr) {
    const st = Number(stStr);
    if (!Number.isFinite(st) || st < 0) return { ok: false, oshibka: 'Ставка за час должна быть неотрицательным числом.' };
    oplata = (itogoSek / SEK_V_CHAS) * st;
  }

  return {
    ok: true,
    dni: rezultaty,
    zapolneno,
    sek: itogoSek,
    chms: formatCHMS(itogoSek),
    dvoet: formatDvoet(itogoSek),
    desyat: desyatichnyeChasy(itogoSek, 2),
    oplata: oplata === null ? null : `${chisloFmt(oplata, 2)} ₽`,
  };
}

/** 5) Перевод часов (или времени) в минуты, секунды, десятичные часы и сутки. */
export function perevestiChasy(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return { ok: false, oshibka: 'Введите число часов (например 2,5) или запись вида 2:30.' };
  let r;
  if (/^-?\d+(?:[.,]\d+)?$/.test(s.replace('−', '-'))) {
    const val = Number(s.replace('−', '-').replace(',', '.'));
    if (!Number.isFinite(val)) return { ok: false, oshibka: 'Проверьте число часов.' };
    const sek = Math.round(val * SEK_V_CHAS);
    if (Math.abs(sek) > MAKS_SEK) return { ok: false, oshibka: 'Слишком большое число часов.' };
    r = { ok: true, sek };
  } else {
    r = razobratDlitelnost(s);
  }
  if (!r.ok) return r;
  const ch = desyatichnyeChasy(r.sek, 2);
  const sutkiVal = r.sek / SEK_V_SUTKI;
  const sutkiTochno = (Math.abs(r.sek) * 100) % SEK_V_SUTKI === 0;
  return {
    ok: true,
    sek: r.sek,
    chms: formatCHMS(r.sek, r.sek % SEK_V_MIN !== 0),
    dvoet: formatDvoet(r.sek, r.sek % SEK_V_MIN !== 0),
    desyat: ch,
    minuty: formatMinuty(r.sek),
    sekundy: `${chisloFmt(r.sek, 0)} с`,
    sutki: {
      chislo: sutkiVal,
      tochno: sutkiTochno,
      znak: sutkiTochno ? '=' : '≈',
      stroka: `${chisloFmt(sutkiVal, 2)} сут.`,
    },
  };
}

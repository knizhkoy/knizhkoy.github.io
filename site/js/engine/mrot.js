// Движок расчётов страницы «МРОТ 2027». Не зависит от DOM и браузера.
import { KALENDAR_2027, MROT_GODY, MROT_REGIONY, NORMA_GOD_2027, VYCHETY_DETI } from './mrot-slova.js';

export const MROT_2026 = 27093;
export const MROT_2027 = 28935;

/** Разбор числа из строки ввода: запятая или точка, пробелы, знак минус. */
export function razobratChislo(s) {
  if (s === null || s === undefined) return null;
  const ch = String(s).trim().replace(/\u00a0/g, '').replace(/\s+/g, '').replace(',', '.').replace(/[−–\u2014‑]/g, '-');
  if (!ch) return null;
  if (!/^-?\d+(?:\.\d+)?$/.test(ch)) return null;
  const n = Number(ch);
  if (!Number.isFinite(n)) return null;
  return n;
}

const razryady = (cel) => cel.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

/** Формат числа с неразрывным пробелом и запятой. */
export function fmtChislo(n, znakov = 2, ubratNuli = true) {
  const otric = n < 0;
  const abs = Math.abs(n);
  const f = abs.toFixed(znakov);
  let [cel, drob = ''] = f.split('.');
  if (ubratNuli && drob) drob = drob.replace(/0+$/, '');
  const znak = otric && Number(f) !== 0 ? '−' : '';
  return `${znak}${razryady(cel)}${drob ? `,${drob}` : ''}`;
}

/** Формат суммы в рублях (всегда с точкой в «руб.» без двойной точки дальше). */
export function fmtRub(n, vsegdaKop = false) {
  const cel = Math.abs(Math.round(n * 100) - Math.round(n) * 100) === 0;
  return `${fmtChislo(n, vsegdaKop || !cel ? 2 : 0, false)}\u00a0руб.`;
}

/** Округление до копеек. */
export const okrKop = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Склонение русских существительных. */
export function sklonenie(n, f1, f2, f5) {
  const m = Math.abs(Math.floor(n)) % 100;
  const k = m % 10;
  if (m > 10 && m < 20) return f5;
  if (k > 1 && k < 5) return f2;
  if (k === 1) return f1;
  return f5;
}

/** Федеральный МРОТ на указанный год (на 2027 и позже возвращается 28 935). */
export function mrotZaGod(god = 2027) {
  const g = Math.floor(Number(god));
  if (!Number.isFinite(g) || g >= 2027) return MROT_GODY[MROT_GODY.length - 1];
  const nayden = [...MROT_GODY].reverse().find((x) => x.god <= g);
  return nayden ?? MROT_GODY[0];
}

/** Рост МРОТ между двумя суммами: в рублях и процентах. */
export function rostMrot(staroe = MROT_2026, novoe = MROT_2027) {
  const rub = okrKop(novoe - staroe);
  const proc = staroe > 0 ? (rub / staroe) * 100 : 0;
  return { rub, proc: okrKop(proc), procToch: proc };
}

/** Помощник 1: проверка зарплаты относительно регионального/федерального МРОТ с учётом доли ставки, РК и СН. */
export function proveritZarplatu({ region = 'rf', oklad, nadbavki = 0, stavka = 1, rk = 1, sn = 0 }) {
  const reg = MROT_REGIONY.find((r) => r.id === region) ?? MROT_REGIONY[0];
  const ok = razobratChislo(oklad);
  const nad = nadbavki === '' || nadbavki === null || nadbavki === undefined ? 0 : razobratChislo(nadbavki);
  const st = razobratChislo(stavka);
  const koef = razobratChislo(rk);
  const sev = sn === '' || sn === null || sn === undefined ? 0 : razobratChislo(sn);

  if (ok === null || ok < 0) return { oshibka: 'Укажите оклад числом не меньше нуля.' };
  if (nad === null || nad < 0) return { oshibka: 'Укажите надбавки числом не меньше нуля.' };
  if (st === null || st <= 0 || st > 2) return { oshibka: 'Доля ставки должна быть от 0,01 до 2.' };
  if (koef === null || koef < 1 || koef > 2.5) return { oshibka: 'Районный коэффициент должен быть от 1 до 2,5.' };
  if (sev === null || sev < 0 || sev > 100) return { oshibka: 'Северная надбавка должна быть от 0 до 100 %.' };
  if (ok > 100000000 || nad > 100000000) return { oshibka: 'Слишком большое число. Проверьте ввод.' };

  const baza = okrKop(reg.summa * st);
  const mnogitel = okrKop(koef + sev / 100);
  const minimum = okrKop(reg.summa * st * (koef + sev / 100));
  const vsego = okrKop(ok + nad);
  const raznica = okrKop(vsego - minimum);
  const doplata = raznica < 0 ? okrKop(-raznica) : 0;
  const hvataet = raznica >= 0;

  return {
    oshibka: null,
    region: reg,
    baza,
    mnogitel,
    minimum,
    vsego,
    raznica,
    doplata,
    hvataet,
    naRukiMin: okrKop(minimum * 0.87),
    naRukiVsego: okrKop(vsego * 0.87),
  };
}

/** Помощник 2: МРОТ в час и в день по месяцу 2027 года и длине недели (40, 36 или 24 часа). */
export function mrotVChas({ mesyac = 0, nedelya = 40, baza = MROT_2027 } = {}) {
  const m = Math.max(0, Math.min(11, Math.floor(Number(mesyac) || 0)));
  const n = [40, 36, 24].includes(Number(nedelya)) ? Number(nedelya) : 40;
  const row = KALENDAR_2027[m];
  const chasyKey = n === 40 ? 'ch40' : n === 36 ? 'ch36' : 'ch24';
  const chasy = row[chasyKey];
  const vChas = baza / chasy;
  const vDen = baza / row.rabDni;
  const godChasy = NORMA_GOD_2027[chasyKey];
  const vChasGod = baza * 12 / godChasy;
  return {
    mesyac: m,
    nazv: row.nazv,
    rabDni: row.rabDni,
    chasy,
    nedelya: n,
    baza,
    vChas: okrKop(vChas),
    vDen: okrKop(vDen),
    vChasToch: vChas,
    vDenToch: vDen,
    godChasy,
    vChasGod: okrKop(vChasGod),
  };
}

/** Таблица МРОТ в час и в день по всем 12 месяцам 2027 года. */
export function tablicaChasy2027(nedelya = 40, baza = MROT_2027) {
  return KALENDAR_2027.map((_, i) => mrotVChas({ mesyac: i, nedelya, baza }));
}

/** Помощник 3: расчёт суммы «на руки» с НДФЛ 13 % и стандартными вычетами на детей (ст. 218 НК РФ). */
export function naRuki({ summa = MROT_2027, deti = 0, detiInvalid = 0, edinstvennyy = false } = {}) {
  const s = razobratChislo(summa);
  const d = Math.max(0, Math.min(10, Math.floor(Number(deti) || 0)));
  const inv = Math.max(0, Math.min(d, Math.floor(Number(detiInvalid) || 0)));
  if (s === null || s < 0) return { oshibka: 'Укажите сумму зарплаты числом не меньше нуля.' };
  if (s > 100000000) return { oshibka: 'Слишком большое число. Проверьте ввод.' };

  let vychetOdnogo = 0;
  if (d >= 1) vychetOdnogo += VYCHETY_DETI.pervyy;
  if (d >= 2) vychetOdnogo += VYCHETY_DETI.vtoroy;
  if (d >= 3) vychetOdnogo += (d - 2) * VYCHETY_DETI.tretiy;
  vychetOdnogo += inv * VYCHETY_DETI.invalid;

  const vychet = edinstvennyy ? vychetOdnogo * 2 : vychetOdnogo;
  const bazaNdfl = Math.max(0, okrKop(s - vychet));
  const ndfl = okrKop(bazaNdfl * 0.13);
  const ndflCelyy = Math.round(bazaNdfl * 0.13);
  const itogo = okrKop(s - ndfl);
  const itogoCelyy = okrKop(s - ndflCelyy);
  const ekonomiya = okrKop(Math.min(s, vychet) * 0.13);

  return {
    oshibka: null,
    summa: okrKop(s),
    vychet,
    bazaNdfl,
    ndfl,
    ndflCelyy,
    itogo,
    itogoCelyy,
    ekonomiya,
    deti: d,
    detiInvalid: inv,
    edinstvennyy: Boolean(edinstvennyy),
  };
}

/** Помощник 4: минимальные расчётные значения для отпуска, больничного и пособия по беременности и родам (БиР). */
export function posobiyaMin(baza = MROT_2027, rk = 1) {
  const koef = razobratChislo(rk);
  const k = koef !== null && koef >= 1 && koef <= 2.5 ? koef : 1;
  const mrotRK = okrKop(baza * k);
  const bolnSrz = okrKop((mrotRK * 24) / 730);
  const otpuskDen = okrKop(mrotRK / 29.3);
  const bir140 = okrKop(((mrotRK * 24) / 730) * 140);
  return {
    baza,
    rk: k,
    mrotRK,
    bolnSrz,
    boln28: okrKop(mrotRK / 28),
    boln30: okrKop(mrotRK / 30),
    boln31: okrKop(mrotRK / 31),
    otpuskDen,
    bir140,
  };
}

/** Проверка банка вопросов на уникальность 4 вариантов и отсутствие мусорных приписок в скобках. */
export function proveritBankVoprosov(bank) {
  const oshibki = [];
  if (!Array.isArray(bank) || !bank.length) {
    oshibki.push('Банк вопросов пуст');
    return oshibki;
  }
  bank.forEach((q, i) => {
    const n = i + 1;
    if (!q.vopros || !q.razbor) oshibki.push(`Вопрос ${n}: нет текста вопроса или разбора`);
    if (!Array.isArray(q.varianty) || q.varianty.length !== 4) {
      oshibki.push(`Вопрос ${n}: должно быть ровно 4 варианта`);
      return;
    }
    const norm = q.varianty.map((v) => String(v).trim().toLowerCase());
    if (new Set(norm).size !== 4) oshibki.push(`Вопрос ${n}: повторяющиеся варианты`);
    if (typeof q.verno !== 'number' || q.verno < 0 || q.verno > 3) {
      oshibki.push(`Вопрос ${n}: неверный индекс ответа`);
    }
    q.varianty.forEach((v, j) => {
      if (j !== q.verno && /\([^)]{4,}\)/.test(String(v))) {
        oshibki.push(`Вопрос ${n}, вариант ${j + 1}: лишнее пояснение в скобках`);
      }
      if (/\u2014/.test(String(v))) oshibki.push(`Вопрос ${n}, вариант ${j + 1}: длинное тире`);
    });
    if (/\u2014/.test(q.vopros) || /\u2014/.test(q.razbor) || /\u2014/.test(q.fraza ?? '')) {
      oshibki.push(`Вопрос ${n}: длинное тире в тексте`);
    }
  });
  return oshibki;
}

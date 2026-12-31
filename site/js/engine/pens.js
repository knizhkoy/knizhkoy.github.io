// Движок расчёта страховой пенсии (без обращения к DOM и сети).
import {
  BAZA_VZNOSOV,
  DLITELNYY_STAZH,
  FV_2026,
  GOD_BAZOVYY,
  IPK_STOIMOST_2026,
  MAX_IPK_GOD,
  MIN_IPK,
  MIN_STAZH,
  OTSR_KOEF,
  SLUZHBA_BALL_GOD,
  UHOD_BALL_GOD,
} from './pens-slova.js';

export const NBSP = '\u00a0';

/** Разбор числа из строки: запятая, точка, пробелы, обычная дробь a/b. */
export function chitatChislo(raw, { pusto = 0, min = null, max = null, imya = 'Значение' } = {}) {
  const s = String(raw ?? '').replace(/[\s\u00a0]/g, '').replace(/−/g, '-').replace(',', '.');
  if (!s) return { ok: true, v: pusto, pusto: true };
  let v;
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) {
    const [a, b] = s.split('/').map(Number);
    if (!b) return { ok: false, oshibka: `${imya}: делить на ноль нельзя.` };
    v = a / b;
  } else if (/^-?\d+(\.\d+)?$/.test(s)) {
    v = Number(s);
  } else {
    return { ok: false, oshibka: `${imya}: впишите число, например 45 или 12,5.` };
  }
  if (!Number.isFinite(v)) return { ok: false, oshibka: `${imya}: слишком большое число.` };
  if (min !== null && v < min) return { ok: false, oshibka: `${imya}: должно быть не меньше ${fmt(min, 0)}.` };
  if (max !== null && v > max) return { ok: false, oshibka: `${imya}: должно быть не больше ${fmt(max, 0)}.` };
  return { ok: true, v, pusto: false };
}

/** Формат числа с неразрывными пробелами в разрядах и запятой. */
export function fmt(n, d = 2) {
  if (!Number.isFinite(n)) return '0';
  const znak = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  const f = abs.toFixed(d);
  const [cel, dr] = f.split('.');
  const celFmt = cel.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  if (!d) return znak + celFmt;
  return `${znak}${celFmt},${dr}`;
}

/** Короткий формат баллов: без лишних нулей, до 3 знаков. */
export function fmtBall(n) {
  const s = fmt(n, 3).replace(/0+$/, '').replace(/,$/, '');
  return s === '−0' ? '0' : s;
}

/** Сумма в рублях без второй точки после «руб.». */
export function fmtRub(n) {
  return `${fmt(n, 2)}${NBSP}руб.`;
}

/** Баллы (ИПК) за один календарный год по ежемесячной зарплате до НДФЛ. */
export function ballyZaGod(zarplataMes, god = GOD_BAZOVYY) {
  const baza = BAZA_VZNOSOV[god] ?? BAZA_VZNOSOV[GOD_BAZOVYY];
  const zp = Math.max(0, Number(zarplataMes) || 0);
  const godovaya = zp * 12;
  const obrezano = godovaya > baza;
  const bazaUchet = Math.min(godovaya, baza);
  const raw = Math.min(MAX_IPK_GOD, (bazaUchet / baza) * MAX_IPK_GOD);
  const bally = Math.round(raw * 1000) / 1000;
  return {
    god: BAZA_VZNOSOV[god] ? god : GOD_BAZOVYY,
    baza,
    zarplataMes: zp,
    godovaya,
    bazaUchet,
    obrezano,
    ballyRaw: raw,
    bally,
    dostigMax: raw >= MAX_IPK_GOD - 1e-12,
  };
}

/** Общеустановленный пенсионный возраст по году рождения и полу (400-ФЗ, прил. 6). */
export function pensionnyyVozrast(godRozhdeniya, pol) {
  const g = Math.floor(Number(godRozhdeniya));
  const m = pol === 'm';
  let vozrast;
  let godVyhoda;
  let perehod = false;
  if (m) {
    if (g <= 1958) { vozrast = 60; godVyhoda = g + 60; }
    else if (g === 1959) { vozrast = 60.5; godVyhoda = 2020; perehod = true; }
    else if (g === 1960) { vozrast = 61.5; godVyhoda = 2022; perehod = true; }
    else if (g === 1961) { vozrast = 63; godVyhoda = 2024; perehod = true; }
    else if (g === 1962) { vozrast = 64; godVyhoda = 2026; perehod = true; }
    else { vozrast = 65; godVyhoda = g + 65; }
  } else {
    if (g <= 1963) { vozrast = 55; godVyhoda = g + 55; }
    else if (g === 1964) { vozrast = 55.5; godVyhoda = 2020; perehod = true; }
    else if (g === 1965) { vozrast = 56.5; godVyhoda = 2022; perehod = true; }
    else if (g === 1966) { vozrast = 58; godVyhoda = 2024; perehod = true; }
    else if (g === 1967) { vozrast = 59; godVyhoda = 2026; perehod = true; }
    else { vozrast = 60; godVyhoda = g + 60; }
  }
  return { vozrast, godVyhoda, perehod, godRozhdeniya: g, pol: m ? 'm' : 'f' };
}

/** Прибавить годы и месяцы к дате (без часовых поясов). */
function pribavitVremya(y, m, d, letPrib, mesPrib = 0) {
  const vsegoMes = y * 12 + (m - 1) + letPrib * 12 + mesPrib;
  const ny = Math.floor(vsegoMes / 12);
  const nm = (vsegoMes % 12) + 1;
  const maxD = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return { y: ny, m: nm, d: Math.min(d, maxD) };
}

export function fmtData(dt) {
  const p = (n) => String(n).padStart(2, '0');
  return `${p(dt.d)}.${p(dt.m)}.${dt.y}`;
}

/** Разбор даты ДД.ММ.ГГГГ или ГГГГ-ММ-ДД. */
export function razobratDatu(raw) {
  const s = String(raw ?? '').trim();
  let y; let m; let d;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    [y, m, d] = s.split('-').map(Number);
  } else if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(s)) {
    [d, m, y] = s.split('.').map(Number);
  } else {
    return { ok: false, oshibka: 'Укажите дату рождения в виде ДД.ММ.ГГГГ.' };
  }
  if (y < 1930 || y > 2015 || m < 1 || m > 12 || d < 1 || d > 31) {
    return { ok: false, oshibka: 'Проверьте дату рождения (год от 1930 до 2015).' };
  }
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return { ok: false, oshibka: 'Такой даты нет в календаре.' };
  }
  return { ok: true, y, m, d };
}

/** Помощник 3: когда на пенсию (общее правило и длительный стаж 37 / 42 года). */
export function kogdaNaPensiyu(dataStr, pol) {
  const dr = razobratDatu(dataStr);
  if (!dr.ok) return { ok: false, oshibka: dr.oshibka };
  const pv = pensionnyyVozrast(dr.y, pol);
  const letV = Math.floor(pv.vozrast);
  const mesV = Math.round((pv.vozrast - letV) * 12);
  const dataObshch = pribavitVremya(dr.y, dr.m, dr.d, letV, mesV);

  const dl = DLITELNYY_STAZH[pv.pol];
  const dataRanshe = pribavitVremya(dataObshch.y, dataObshch.m, dataObshch.d, 0, -DLITELNYY_STAZH.ransheMes);
  const dataMin = pribavitVremya(dr.y, dr.m, dr.d, dl.minVozrast, 0);
  const rKey = dataRanshe.y * 10000 + dataRanshe.m * 100 + dataRanshe.d;
  const mKey = dataMin.y * 10000 + dataMin.m * 100 + dataMin.d;
  const dataDlit = rKey >= mKey ? dataRanshe : dataMin;
  const vozrastDlit = Math.max(dl.minVozrast, pv.vozrast - 2);

  return {
    ok: true,
    pol: pv.pol,
    godRozhdeniya: dr.y,
    vozrast: pv.vozrast,
    perehod: pv.perehod,
    godVyhoda: dataObshch.y,
    dataObshch,
    dataObshchStr: fmtData(dataObshch),
    dlitStazhNuzhno: dl.stazh,
    vozrastDlit,
    dataDlit,
    dataDlitStr: fmtData(dataDlit),
  };
}

/** Баллы и стаж за уход за детьми до 1,5 лет (лимит 6 лет отменён с 01.01.2026). */
export function ballyUhoda(deti1 = 0, deti2 = 0, deti3 = 0) {
  const k1 = Math.max(0, Math.floor(Number(deti1) || 0));
  const k2 = Math.max(0, Math.floor(Number(deti2) || 0));
  const k3 = Math.max(0, Math.floor(Number(deti3) || 0));
  const b1 = k1 * 1.5 * UHOD_BALL_GOD[1];
  const b2 = k2 * 1.5 * UHOD_BALL_GOD[2];
  const b3 = k3 * 1.5 * UHOD_BALL_GOD[3];
  return {
    detey: k1 + k2 + k3,
    stazhLet: (k1 + k2 + k3) * 1.5,
    bally: b1 + b2 + b3,
    razbor: { b1, b2, b3 },
  };
}

/** Помощник 1: примерный размер страховой пенсии в ценах 2026 года. */
export function razmerPensii(vhod) {
  const godRozhdeniya = Math.floor(Number(vhod.godRozhdeniya) || 1980);
  const pol = vhod.pol === 'f' ? 'f' : 'm';
  const ipkEst = Math.max(0, Number(vhod.ipkEst) || 0);
  const stazhEst = Math.max(0, Number(vhod.stazhEst) || 0);
  const zarplataMes = Math.max(0, Number(vhod.zarplataMes) || 0);
  const letRaboty = Math.max(0, Number(vhod.letRaboty) || 0);
  const sluzhbaLet = Math.max(0, Number(vhod.sluzhbaLet) || 0);
  const otsrochkaLet = Math.min(10, Math.max(0, Math.floor(Number(vhod.otsrochkaLet) || 0)));
  const godBazy = BAZA_VZNOSOV[vhod.godBazy] ? vhod.godBazy : GOD_BAZOVYY;

  const pv = pensionnyyVozrast(godRozhdeniya, pol);
  const zaGod = ballyZaGod(zarplataMes, godBazy);
  const ballyOtRaboty = zaGod.ballyRaw * letRaboty;
  const uhod = ballyUhoda(vhod.deti1, vhod.deti2, vhod.deti3);
  const ballyOtSluzhby = sluzhbaLet * SLUZHBA_BALL_GOD;

  const vsegoIpkBezOtsr = ipkEst + ballyOtRaboty + uhod.bally + ballyOtSluzhby;
  const vsegoStazh = stazhEst + letRaboty + uhod.stazhLet + sluzhbaLet;

  const koef = OTSR_KOEF[otsrochkaLet] ?? OTSR_KOEF[0];
  const ipkItog = vsegoIpkBezOtsr * koef.ipk;
  const fvItog = FV_2026 * koef.fv;
  const strahovayaChast = ipkItog * IPK_STOIMOST_2026;
  const pensiya = strahovayaChast + fvItog;

  const hvataetStazha = vsegoStazh >= MIN_STAZH;
  const hvataetIpk = vsegoIpkBezOtsr >= MIN_IPK;
  const hvataetPrava = hvataetStazha && hvataetIpk;

  const shagi = [
    ['Баллы за год работы', `${fmtRub(zaGod.godovaya)} : ${fmtRub(zaGod.baza)} · 10 ≈ ${fmtBall(zaGod.ballyRaw)} балла${zaGod.obrezano ? ' (ограничено предельной базой)' : ''}`],
    ['Будущие баллы за работу', `${fmtBall(zaGod.ballyRaw)} · ${fmt(letRaboty, letRaboty % 1 ? 1 : 0)} ≈ ${fmtBall(ballyOtRaboty)}`],
    ['Всего баллов до отсрочки', `${fmtBall(ipkEst)} + ${fmtBall(ballyOtRaboty)} + ${fmtBall(uhod.bally)} + ${fmtBall(ballyOtSluzhby)} ≈ ${fmtBall(vsegoIpkBezOtsr)}`],
    ['Страховая часть', `${fmtBall(vsegoIpkBezOtsr)} · ${fmt(koef.ipk, koef.ipk === 1 ? 0 : 2)} · ${fmt(IPK_STOIMOST_2026)} ≈ ${fmtRub(strahovayaChast)}`],
    ['Фиксированная выплата', `${fmt(FV_2026)} · ${fmt(koef.fv, koef.fv === 1 ? 0 : 3)} ≈ ${fmtRub(fvItog)}`],
    ['Итого в месяц', `${fmtRub(strahovayaChast)} + ${fmtRub(fvItog)} ≈ ${fmtRub(pensiya)}`],
  ];

  return {
    godBazy,
    vozrast: pv.vozrast,
    godVyhoda: pv.godVyhoda,
    vozrastSOtsr: pv.vozrast + otsrochkaLet,
    godVyhodaSOtsr: pv.godVyhoda + otsrochkaLet,
    otsrochkaLet,
    koef,
    zaGod,
    ballyOtRaboty,
    ballyOtDetey: uhod.bally,
    stazhOtDetey: uhod.stazhLet,
    ballyOtSluzhby,
    vsegoIpkBezOtsr,
    vsegoStazh,
    ipkItog,
    fvItog,
    strahovayaChast,
    pensiya,
    hvataetStazha,
    hvataetIpk,
    hvataetPrava,
    nehvataetStazha: Math.max(0, MIN_STAZH - vsegoStazh),
    nehvataetIpk: Math.max(0, MIN_IPK - vsegoIpkBezOtsr),
    shagi,
  };
}

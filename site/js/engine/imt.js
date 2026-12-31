// Движок страницы «Калькулятор ИМТ»: взрослые (ВОЗ), дети и подростки 5–19 лет (кривые LMS ВОЗ 2007), дневник и SVG-графики.
// Без сети, localStorage, cookies и без зависимости от DOM.
import { LMS_BOYS, LMS_GIRLS, LMS_MAX_MES, LMS_MIN_MES } from './imt-lms.js';
import { chislo, chislom } from './schet.js';

export const VZROSLYE_POROGI = [
  { id: 'def3', min: 0, max: 16, nazv: 'Выраженный дефицит массы тела', korotko: '< 16,0', cvet: '#4d7fb8', vrach: true },
  { id: 'def2', min: 16, max: 17, nazv: 'Умеренный дефицит массы тела', korotko: '16,0–16,9', cvet: '#6c9cd1', vrach: true },
  { id: 'def1', min: 17, max: 18.5, nazv: 'Незначительный дефицит массы тела', korotko: '17,0–18,4', cvet: '#8eb8e5', vrach: false },
  { id: 'norma', min: 18.5, max: 25, nazv: 'Обычный диапазон (нормальная масса тела)', korotko: '18,5–24,9', cvet: '#4aa366', vrach: false },
  { id: 'izbyt', min: 25, max: 30, nazv: 'Избыточная масса тела (предожирение)', korotko: '25,0–29,9', cvet: '#e3b341', vrach: false },
  { id: 'oz1', min: 30, max: 35, nazv: 'Ожирение I степени', korotko: '30,0–34,9', cvet: '#e58a3c', vrach: true },
  { id: 'oz2', min: 35, max: 40, nazv: 'Ожирение II степени', korotko: '35,0–39,9', cvet: '#d96248', vrach: true },
  { id: 'oz3', min: 40, max: 1000, nazv: 'Ожирение III степени', korotko: '≥ 40,0', cvet: '#b33852', vrach: true },
];

export const DETI_NOT = 'Это число смотрит педиатр вместе с ростом и развитием.';
export const VRACH_NOT = 'ИМТ заметно отличается от обычного диапазона – поговорите с врачом.';

/** Формат числа по-русски: запятая и настоящий минус «−». */
/** Число без лишних нулей в конце: 2,8900 → 2,89. */
export function dl(n, z = 4) {
  return fmt(n, z).replace(/0+$/, '').replace(/,$/, '');
}
export function fmt(n, z = 1) {
  const s = Math.abs(n).toFixed(z).replace('.', ',');
  return (n < 0 && Number(s.replace(',', '.')) !== 0 ? '−' : '') + s;
}

/** Разобрать положительное число из текстового поля ввода (запятая, точка, обыкновенная дробь). */
export function razobratChislo(v) {
  const q = chislo(String(v ?? '').trim());
  if (!q) return null;
  const n = chislom(q);
  return Number.isFinite(n) ? n : null;
}

/** Разобрать дату ДД.ММ.ГГГГ (или ГГГГ-ММ-ДД) в UTC Date. */
export function parseRusDate(s) {
  const t = String(s ?? '').trim();
  let d; let m; let y;
  let r = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t);
  if (r) {
    d = Number(r[1]); m = Number(r[2]); y = Number(r[3]);
  } else {
    r = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
    if (!r) return null;
    y = Number(r[1]); m = Number(r[2]); d = Number(r[3]);
  }
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

/** Дата → строка ДД.ММ.ГГГГ. */
export function formatRusDate(dt) {
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const yy = dt.getUTCFullYear();
  return `${dd}.${mm}.${yy}`;
}

/** Возраст в месяцах (ВОЗ: число дней / 30,4375). */
export function monthsBetween(birth, meas) {
  return (meas.getTime() - birth.getTime()) / 86400000 / 30.4375;
}

/** «8 лет 4 мес.» с правильным склонением. */
export function vozrastSlovo(mes) {
  const full = Math.floor(mes + 1e-6);
  const g = Math.floor(full / 12);
  const m = full % 12;
  const gS = g % 10 === 1 && g % 100 !== 11 ? 'год' : g % 10 >= 2 && g % 10 <= 4 && (g % 100 < 10 || g % 100 >= 20) ? 'года' : 'лет';
  return m ? `${g} ${gS} ${m} мес.` : `${g} ${gS}`;
}

/** Классификация ИМТ взрослого по таблице ВОЗ. */
export function kategVzroslyy(imt) {
  return VZROSLYE_POROGI.find((k) => imt >= k.min && imt < k.max) ?? VZROSLYE_POROGI.at(-1);
}

/** Диапазон веса (кг) для роста (см) при ИМТ от 18,5 до 24,9. */
export function diapazonVesa(rostCm) {
  const h = rostCm / 100;
  return [18.5 * h * h, 24.9 * h * h];
}

/** Расчёт ИМТ для взрослых (от 19 лет). */
export function adultBmi(rostRaw, vesRaw) {
  const rost = typeof rostRaw === 'number' ? rostRaw : razobratChislo(rostRaw);
  const ves = typeof vesRaw === 'number' ? vesRaw : razobratChislo(vesRaw);
  if (rost === null || ves === null) return { oshibka: 'Впишите рост в сантиметрах и вес в килограммах. Дробную часть пишите через запятую.' };
  if (rost <= 0 || ves <= 0) return { oshibka: 'Рост и вес должны быть больше нуля.' };
  if (rost < 100 || rost > 250) return { oshibka: 'Проверьте рост: для взрослых обычно от 100 до 250 см.' };
  if (ves < 20 || ves > 300) return { oshibka: 'Проверьте вес: укажите значение от 20 до 300 кг.' };
  const h = rost / 100;
  const h2 = h * h;
  const imt = ves / h2;
  const imtR = Math.round(imt * 10) / 10;
  const k = kategVzroslyy(imt);
  const [vesMin, vesMax] = diapazonVesa(rost);
  return {
    rost,
    ves,
    h,
    h2,
    imt,
    imtR,
    imtStr: fmt(imt, 1),
    kateg: k.nazv,
    kategId: k.id,
    korotko: k.korotko,
    cvet: k.cvet,
    vrach: k.vrach,
    vesMin,
    vesMax,
    vesMinStr: fmt(vesMin, 1),
    vesMaxStr: fmt(vesMax, 1),
    shagi: [
      `Переведём рост в метры: ${fmt(rost, rost % 1 ? 1 : 0)} см : 100 = ${dl(h, 4)} м.`,
      `Возведём рост в квадрат: ${dl(h, 4)}² = ${dl(h, 4)} · ${dl(h, 4)} ${Math.abs(h2 - Number(h2.toFixed(4))) < 1e-9 ? '=' : '≈'} ${dl(h2, 4)} м².`,
      `Разделим вес на квадрат роста: ${fmt(ves, ves % 1 ? 1 : 0)} : ${dl(h2, 4)} ≈ ${fmt(imt, 2)} ≈ ${fmt(imt, 1)} кг/м².`,
    ],
  };
}

/** Значение ИМТ для заданного z по параметрам [L, M, S]. */
export function lmsSd([L, M, S], z) {
  if (Math.abs(L) < 1e-7) return M * Math.exp(S * z);
  return M * Math.pow(1 + L * S * z, 1 / L);
}

/** Параметры LMS ВОЗ 2007 с линейной интерполяцией по месяцам (61–228). */
export function lmsAt(pol, mes) {
  const arr = pol === 'f' ? LMS_GIRLS : LMS_BOYS;
  if (mes < LMS_MIN_MES || mes > LMS_MAX_MES) return null;
  const idx = mes - LMS_MIN_MES;
  const i0 = Math.floor(idx);
  const i1 = Math.min(arr.length - 1, i0 + 1);
  const t = idx - i0;
  return [
    arr[i0][0] + (arr[i1][0] - arr[i0][0]) * t,
    arr[i0][1] + (arr[i1][1] - arr[i0][1]) * t,
    arr[i0][2] + (arr[i1][2] - arr[i0][2]) * t,
  ];
}

/** Z-оценка по методу LMS ВОЗ 2007 с ограничением хвостов |z| > 3. */
export function zFromBmi(bmi, lms) {
  const [L, M, S] = lms;
  const z = Math.abs(L) < 1e-7 ? Math.log(bmi / M) / S : (Math.pow(bmi / M, L) - 1) / (L * S);
  if (z > 3) {
    const sd3 = lmsSd(lms, 3);
    const sd2 = lmsSd(lms, 2);
    return 3 + (bmi - sd3) / (sd3 - sd2);
  }
  if (z < -3) {
    const sd3 = lmsSd(lms, -3);
    const sd2 = lmsSd(lms, -2);
    return -3 + (bmi - sd3) / (sd2 - sd3);
  }
  return z;
}

/** Функция распределения стандартного нормального закона Φ(z) (Абрамовиц и Стегун 26.2.17). */
export function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804 * Math.exp(-z * z / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}

/** Расчёт ИМТ для детей и подростков 5–19 лет (кривые ВОЗ 2007). */
export function childBmi(pol, birthRaw, measRaw, rostRaw, vesRaw) {
  if (pol !== 'm' && pol !== 'f') return { oshibka: 'Выберите пол: мальчик или девочка.' };
  const birth = birthRaw instanceof Date ? birthRaw : parseRusDate(birthRaw);
  const meas = measRaw instanceof Date ? measRaw : parseRusDate(measRaw);
  if (!birth) return { oshibka: 'Впишите дату рождения в формате ДД.ММ.ГГГГ, например 15.04.2016.' };
  if (!meas) return { oshibka: 'Впишите дату измерения в формате ДД.ММ.ГГГГ, например 30.12.2026.' };
  if (meas < birth) return { oshibka: 'Дата измерения не может быть раньше даты рождения.' };
  const mes = monthsBetween(birth, meas);
  if (mes < LMS_MIN_MES) return { oshibka: 'Таблицы ВОЗ 2007 на этой странице рассчитаны от 5 лет 1 месяца (61 мес.) до 19 лет. Для детей младше 5 лет показатель оценивает педиатр по отдельным таблицам.' };
  if (mes > LMS_MAX_MES) return { oshibka: 'Возраст больше 19 лет – воспользуйтесь расчётом для взрослых выше.' };
  const rost = typeof rostRaw === 'number' ? rostRaw : razobratChislo(rostRaw);
  const ves = typeof vesRaw === 'number' ? vesRaw : razobratChislo(vesRaw);
  if (rost === null || ves === null) return { oshibka: 'Впишите рост в сантиметрах и вес в килограммах.' };
  if (rost < 80 || rost > 220) return { oshibka: 'Проверьте рост: для 5–19 лет обычно от 80 до 220 см.' };
  if (ves < 10 || ves > 200) return { oshibka: 'Проверьте вес: укажите значение от 10 до 200 кг.' };
  const h = rost / 100;
  const imt = ves / (h * h);
  const lms = lmsAt(pol, mes);
  const z = zFromBmi(imt, lms);
  const perc = Math.min(99.9, Math.max(0.1, normCdf(z) * 100));
  let kateg; let kategId; let vrach = false;
  if (z < -3) { kateg = 'ниже −3 SD (выраженная недостаточность)'; kategId = 'def3'; vrach = true; } else if (z < -2) { kateg = 'от −3 до −2 SD (недостаточность)'; kategId = 'def2'; vrach = true; } else if (z <= 1) { kateg = 'от −2 до +1 SD (обычный диапазон)'; kategId = 'norma'; } else if (z <= 2) { kateg = 'от +1 до +2 SD (выше обычного)'; kategId = 'izbyt'; } else { kateg = 'выше +2 SD (значительно выше обычного)'; kategId = 'oz'; vrach = true; }
  return {
    pol,
    birth,
    meas,
    mes,
    vozrast: vozrastSlovo(mes),
    rost,
    ves,
    h,
    imt,
    imtStr: fmt(imt, 1),
    lms,
    z,
    zStr: fmt(z, 2),
    perc,
    percStr: fmt(perc, 1),
    kateg,
    kategId,
    vrach,
    sd: {
      m2: lmsSd(lms, -2),
      m1: lmsSd(lms, -1),
      m0: lms[1],
      p1: lmsSd(lms, 1),
      p2: lmsSd(lms, 2),
    },
    shagi: [
      `Возраст на дату измерения: ${vozrastSlovo(mes)} (${fmt(mes, 1)} мес.).`,
      `ИМТ: ${fmt(ves, ves % 1 ? 1 : 0)} : (${fmt(h, 2)}²) ≈ ${fmt(imt, 1)} кг/м².`,
      `По таблице ВОЗ 2007 для этого возраста и пола: медиана ${fmt(lms[1], 1)}, z ≈ ${fmt(z, 2)}, перцентиль ≈ ${fmt(perc, 1)}.`,
    ],
  };
}

/** SVG-шкала ИМТ для взрослых (14–42). */
export function adultScaleSvg(imt) {
  const min = 14; const max = 42;
  const W = 340; const H = 74; const x0 = 14; const x1 = W - 14; const w = x1 - x0;
  const X = (v) => x0 + Math.max(0, Math.min(1, (v - min) / (max - min))) * w;
  const seg = [
    [14, 16, '#4d7fb8', ''],
    [16, 18.5, '#8eb8e5', ''],
    [18.5, 25, '#4aa366', '18,5–24,9'],
    [25, 30, '#e3b341', '25–29,9'],
    [30, 35, '#e58a3c', '30–34,9'],
    [35, 42, '#b33852', '≥35'],
  ];
  const mx = X(imt);
  const ticks = [16, 18.5, 25, 30, 35, 40];
  return `<svg class="im-shkala" viewBox="0 0 ${W} ${H}" role="img" aria-label="Шкала ИМТ, отметка ${fmt(imt, 1)}">
  ${seg.map(([a, b, c]) => `<rect x="${X(a).toFixed(1)}" y="24" width="${(X(b) - X(a)).toFixed(1)}" height="18" fill="${c}" stroke="#121212" stroke-width="1"/>`).join('')}
  ${ticks.map((v) => `<line x1="${X(v).toFixed(1)}" y1="42" x2="${X(v).toFixed(1)}" y2="48" stroke="#121212" stroke-width="1"/><text x="${X(v).toFixed(1)}" y="61" text-anchor="middle" font-size="10.5" fill="#222">${fmt(v, v % 1 ? 1 : 0)}</text>`).join('')}
  <polygon points="${mx.toFixed(1)},22 ${(mx - 6).toFixed(1)},11 ${(mx + 6).toFixed(1)},11" fill="#b30062" stroke="#121212" stroke-width="1"/>
  <text x="${Math.min(W - 22, Math.max(22, mx)).toFixed(1)}" y="9" text-anchor="middle" font-size="11" font-weight="700" fill="#b30062">${fmt(imt, 1)}</text>
</svg>`;
}

/** SVG-график кривых ВОЗ 2007 (5–19 лет) с точкой ребёнка. */
export function childCurveSvg(pol, mes, imt) {
  const arr = pol === 'f' ? LMS_GIRLS : LMS_BOYS;
  const W = 360; const H = 210; const pad = { l: 34, r: 28, t: 14, b: 26 };
  const gw = W - pad.l - pad.r; const gh = H - pad.t - pad.b;
  const yMin = 11; const yMax = 32;
  const X = (m) => pad.l + ((m - LMS_MIN_MES) / (LMS_MAX_MES - LMS_MIN_MES)) * gw;
  const Y = (v) => pad.t + (1 - (Math.max(yMin, Math.min(yMax, v)) - yMin) / (yMax - yMin)) * gh;
  const path = (z) => arr.filter((_, i) => i % 3 === 0 || i === arr.length - 1).map((row, idx, sub) => {
    const m = idx === sub.length - 1 ? LMS_MAX_MES : LMS_MIN_MES + idx * 3;
    return `${idx ? 'L' : 'M'}${X(m).toFixed(1)} ${Y(lmsSd(row, z)).toFixed(1)}`;
  }).join('');
  const lines = [[-2, '#6c9cd1', '−2 SD'], [-1, '#8cb89f', '−1'], [0, '#2e7d32', '0'], [1, '#e3b341', '+1'], [2, '#c4183c', '+2 SD']];
  const gridY = [12, 16, 20, 24, 28, 32];
  const gridX = [6, 8, 10, 12, 14, 16, 18];
  const px = X(mes); const py = Y(imt);
  return `<svg class="im-kriva" viewBox="0 0 ${W} ${H}" role="img" aria-label="Кривые ИМТ ВОЗ 2007, точка ${fmt(imt, 1)}">
  ${gridY.map((v) => `<line x1="${pad.l}" y1="${Y(v).toFixed(1)}" x2="${W - pad.r}" y2="${Y(v).toFixed(1)}" stroke="#e3e3e3" stroke-width="1"/><text x="${pad.l - 5}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#555">${v}</text>`).join('')}
  ${gridX.map((g) => `<line x1="${X(g * 12).toFixed(1)}" y1="${pad.t}" x2="${X(g * 12).toFixed(1)}" y2="${H - pad.b}" stroke="#eee" stroke-width="1"/><text x="${X(g * 12).toFixed(1)}" y="${H - 9}" text-anchor="middle" font-size="10" fill="#555">${g}</text>`).join('')}
  <rect x="${pad.l}" y="${pad.t}" width="${gw}" height="${gh}" fill="none" stroke="#999" stroke-width="1"/>
  ${lines.map(([z, c, lbl]) => {
    const endY = Y(lmsSd(arr.at(-1), z));
    return `<path d="${path(z)}" fill="none" stroke="${c}" stroke-width="${z === 0 ? 2 : 1.4}"/><text x="${W - pad.r + 3}" y="${(endY + 3).toFixed(1)}" font-size="8.5" font-weight="700" fill="${c}">${lbl}</text>`;
  }).join('')}
  <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="#b30062" stroke="#fff" stroke-width="1.5"/>
  <text x="${pad.l + gw / 2}" y="${H - 1}" text-anchor="middle" font-size="9.5" fill="#555">Возраст, лет</text>
</svg>`;
}

/** SVG-график дневника измерений (до 24 точек). */
export function diaryChartSvg(rows) {
  if (!rows.length) return '';
  const sorted = [...rows].sort((a, b) => a.dt.getTime() - b.dt.getTime());
  const W = 360; const H = 190; const pad = { l: 38, r: 16, t: 16, b: 30 };
  const gw = W - pad.l - pad.r; const gh = H - pad.t - pad.b;
  const vals = sorted.map((r) => r.imt);
  const lo = Math.floor(Math.min(...vals) - 1);
  const hi = Math.ceil(Math.max(...vals) + 1);
  const span = Math.max(2, hi - lo);
  const t0 = sorted[0].dt.getTime();
  const tSpan = sorted.length > 1 ? Math.max(86400000, sorted.at(-1).dt.getTime() - t0) : 1;
  const X = (dt) => (sorted.length === 1 ? pad.l + gw / 2 : pad.l + ((dt.getTime() - t0) / tSpan) * gw);
  const Y = (v) => pad.t + (1 - (v - lo) / span) * gh;
  const dPath = sorted.map((r, i) => `${i ? 'L' : 'M'}${X(r.dt).toFixed(1)} ${Y(r.imt).toFixed(1)}`).join('');
  const yTicks = [lo, Math.round((lo + hi) / 2), hi];
  return `<svg class="im-grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="График дневника ИМТ">
  ${yTicks.map((v) => `<line x1="${pad.l}" y1="${Y(v).toFixed(1)}" x2="${W - pad.r}" y2="${Y(v).toFixed(1)}" stroke="#e3e3e3" stroke-width="1"/><text x="${pad.l - 5}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#555">${v}</text>`).join('')}
  <rect x="${pad.l}" y="${pad.t}" width="${gw}" height="${gh}" fill="none" stroke="#999" stroke-width="1"/>
  ${sorted.length > 1 ? `<path d="${dPath}" fill="none" stroke="#b30062" stroke-width="2.2"/>` : ''}
  ${sorted.map((r) => `<circle cx="${X(r.dt).toFixed(1)}" cy="${Y(r.imt).toFixed(1)}" r="4" fill="#b30062" stroke="#fff" stroke-width="1.2"/>`).join('')}
  <text x="${pad.l}" y="${H - 10}" font-size="9.5" fill="#555">${formatRusDate(sorted[0].dt)}</text>
  ${sorted.length > 1 ? `<text x="${W - pad.r}" y="${H - 10}" text-anchor="end" font-size="9.5" fill="#555">${formatRusDate(sorted.at(-1).dt)}</text>` : ''}
</svg>`;
}

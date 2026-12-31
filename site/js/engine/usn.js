// Движок калькулятора УСН 2026–2027 (без обращения к DOM и сети).
import { GODA } from './usn-slova.js';

export { GODA };

const NBSP = '\u00a0';

/** Форматирует целое число с неразрывными пробелами между разрядами. */
export function fmtInt(n) {
  const okr = Math.round(n);
  const znak = okr < 0 ? '−' : '';
  const abs = String(Math.abs(okr)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${znak}${abs}`;
}

/** Форматирует сумму в рублях (с «руб.», без лишней точки после). */
export function fmtRub(n) {
  return `${fmtInt(n)}${NBSP}руб.`;
}

/** Форматирует процент с запятой. */
export function fmtProc(n, znakov = 2) {
  const s = String(Number(Number(n).toFixed(znakov))).replace('.', ',');
  return `${s}${NBSP}%`;
}

/** Разбирает число из текстового поля (пробелы, запятая, точка, минус). */
export function parseChislo(s, { pustoe = 0, minusOk = false, max = 1e12 } = {}) {
  const t = String(s ?? '').replace(/[\s\u00a0]+/g, '').replace(/−/g, '-').replace(',', '.');
  if (t === '') return { ok: true, v: pustoe, pustoe: true };
  if (!/^-?\d+(\.\d+)?$/.test(t)) return { ok: false, oshibka: 'Впишите число цифрами, дробную часть – через запятую.' };
  const v = Number(t);
  if (!Number.isFinite(v)) return { ok: false, oshibka: 'Слишком большое число.' };
  if (!minusOk && v < 0) return { ok: false, oshibka: 'Сумма не может быть отрицательной.' };
  if (Math.abs(v) > max) return { ok: false, oshibka: `Введите число не больше ${fmtInt(max)}.` };
  return { ok: true, v, pustoe: false };
}

/** Расчёт фиксированных взносов ИП (фикс + 1 % с дохода свыше 300 000 руб., с учётом максимума). */
export function vznosyIpZaGod(god, dohodZaGod) {
  const g = GODA[god] ?? GODA[2026];
  const d = Math.max(0, Number(dohodZaGod) || 0);
  const dop = d > g.vznosPorog1 ? Math.min(g.vznos1MaxIp, Math.round((d - g.vznosPorog1) * 0.01)) : 0;
  return { fix: g.vznosFixIp, dop, vsego: g.vznosFixIp + dop };
}

/**
 * Помощник 1: налог УСН по кварталам нарастающим итогом.
 * obyekt: 'dohody' | 'dr'
 * vid: 'ip' | 'ooo'
 * rabotniki: boolean
 * dohod: [q1, q2, q3, q4] (поквартально, не нарастающим)
 * rashod: [q1, q2, q3, q4] (поквартально)
 * vznosy: [q1, q2, q3, q4] (поквартально)
 * stavka: число процентов (опционально)
 */
export function schetUsn({
  god = 2026,
  obyekt = 'dohody',
  vid = 'ip',
  rabotniki = false,
  dohod = [0, 0, 0, 0],
  rashod = [0, 0, 0, 0],
  vznosy = [0, 0, 0, 0],
  stavka,
} = {}) {
  const g = GODA[god] ?? GODA[2026];
  const baseStavka = obyekt === 'dohody' ? g.stavkaDohody : g.stavkaDR;
  const st = typeof stavka === 'number' && Number.isFinite(stavka) && stavka >= 0 && stavka <= 20 ? stavka : baseStavka;
  const stDolya = st / 100;
  const estOgranichenie50 = obyekt === 'dohody' && (vid === 'ooo' || rabotniki);

  const nazv = ['I квартал', 'Полугодие', '9 месяцев', 'Год'];
  let cumD = 0;
  let cumR = 0;
  let cumV = 0;
  let predNalog = 0;
  const kvartaly = [];
  const shagi = [];

  for (let i = 0; i < 4; i++) {
    cumD += Math.max(0, Number(dohod[i]) || 0);
    cumR += Math.max(0, Number(rashod[i]) || 0);
    cumV += Math.max(0, Number(vznosy[i]) || 0);

    let baza = 0;
    let isch = 0;
    let vychet = 0;
    let itog = 0;
    let minNalog = 0;
    let srabotalMin = false;
    let ubytok = false;

    if (obyekt === 'dohody') {
      baza = cumD;
      isch = Math.round(baza * stDolya);
      const maxVychet = estOgranichenie50 ? Math.floor(isch * 0.5) : isch;
      vychet = Math.min(cumV, maxVychet);
      itog = isch - vychet;
    } else {
      const razn = cumD - cumR - cumV;
      if (razn <= 0) {
        baza = 0;
        isch = 0;
        ubytok = razn < 0;
      } else {
        baza = razn;
        isch = Math.round(baza * stDolya);
      }
      itog = isch;
      if (i === 3) {
        minNalog = Math.round(cumD * (g.stavkaMin / 100));
        if (minNalog > itog) {
          srabotalMin = true;
          itog = minNalog;
        }
      }
    }

    const kUplate = itog - predNalog;
    const srok = g.sroki[vid][i === 3 ? (vid === 'ip' ? 4 : 3) : i];
    kvartaly.push({
      nomer: i + 1,
      nazv: nazv[i],
      dohodNar: cumD,
      rashodNar: cumR,
      vznosyNar: cumV,
      baza,
      ischisleno: isch,
      vychet,
      nalogNar: itog,
      minNalog,
      srabotalMin,
      ubytok,
      kUplate,
      uvedomlenie: srok ? srok[1] : '',
      dataUplaty: srok ? srok[2] : '',
    });

    if (i === 3) {
      if (obyekt === 'dohody') {
        shagi.push(`Доход за ${god} год: ${fmtRub(cumD)}.`);
        shagi.push(`Налог по ставке ${fmtProc(st)}: ${fmtRub(cumD)} · ${fmtProc(st)} = ${fmtRub(isch)} (ст. 346.20 НК РФ).`);
        if (estOgranichenie50) {
          shagi.push(`Есть работники или это ООО, поэтому вычет взносов не больше половины налога: до ${fmtRub(Math.floor(isch * 0.5))} (п. 3.1 ст. 346.21 НК РФ).`);
        } else {
          shagi.push(`ИП без работников может уменьшить налог на взносы полностью, до 100 % (п. 3.1 ст. 346.21 НК РФ).`);
        }
        shagi.push(`Принято к вычету взносов: ${fmtRub(vychet)}. Налог за год: ${fmtRub(itog)}.`);
      } else {
        shagi.push(`Доходы за ${god} год: ${fmtRub(cumD)}, расходы: ${fmtRub(cumR)}, страховые взносы в расходах: ${fmtRub(cumV)}.`);
        if (ubytok) {
          shagi.push(`Получен убыток: ${fmtRub(cumD - cumR - cumV)}. Исчисленный налог = 0 руб. (ст. 346.18 НК РФ).`);
        } else {
          shagi.push(`Налоговая база: ${fmtRub(baza)}. Исчисленный налог (${fmtProc(st)}): ${fmtRub(isch)} (ст. 346.20 НК РФ).`);
        }
        shagi.push(`Минимальный налог (1 % от доходов): ${fmtRub(minNalog)} (п. 6 ст. 346.18 НК РФ).`);
        shagi.push(srabotalMin
          ? `Минимальный налог больше исчисленного, поэтому к уплате за год минимальный налог: ${fmtRub(itog)}.`
          : `Исчисленный налог не меньше минимального, поэтому к уплате за год: ${fmtRub(itog)}.`);
      }
      if (predNalog > 0) {
        shagi.push(kUplate >= 0
          ? `За вычетом авансов за 9 месяцев (${fmtRub(predNalog)}) доплата за год: ${fmtRub(kUplate)}.`
          : `Авансы за 9 месяцев (${fmtRub(predNalog)}) превысили годовой налог: переплата ${fmtRub(Math.abs(kUplate))}.`);
      }
    }

    predNalog = itog;
  }

  const itogGod = kvartaly[3];
  const prevysilLimit = cumD > g.limitDohod;
  const nds = proveritNds({ god, dohodProshlyy: 0, dohodTekushchiy: cumD });

  return {
    god,
    obyekt,
    vid,
    rabotniki,
    stavka: st,
    estOgranichenie50,
    dohodZaGod: cumD,
    rashodZaGod: cumR,
    vznosyZaGod: cumV,
    nalogZaGod: itogGod.nalogNar,
    minNalog: itogGod.minNalog,
    srabotalMin: itogGod.srabotalMin,
    ubytok: itogGod.ubytok,
    doplataGod: itogGod.kUplate,
    kvartaly,
    prevysilLimit,
    nds,
    shagi,
  };
}

/**
 * Помощник 2: сравнение «Доходы 6 %» и «Доходы минус расходы 15 %».
 */
export function sravnitUsn({
  god = 2026,
  dohod = 0,
  rashod = 0,
  vznosy = 0,
  vid = 'ip',
  rabotniki = false,
  stavkaD = 6,
  stavkaDR = 15,
} = {}) {
  const d = Math.max(0, Number(dohod) || 0);
  const r = Math.max(0, Number(rashod) || 0);
  const v = Math.max(0, Number(vznosy) || 0);
  const a = schetUsn({ god, obyekt: 'dohody', vid, rabotniki, dohod: [d, 0, 0, 0], rashod: [0, 0, 0, 0], vznosy: [v, 0, 0, 0], stavka: stavkaD });
  const b = schetUsn({ god, obyekt: 'dr', vid, rabotniki, dohod: [d, 0, 0, 0], rashod: [r, 0, 0, 0], vznosy: [v, 0, 0, 0], stavka: stavkaDR });

  const dolyaRashodov = d > 0 ? (r / d) * 100 : 0;
  // Без учёта взносов: sD * D = sDR * (D - R) => R/D = 1 - sD/sDR
  const tochkaRavenstva = stavkaDR > 0 ? Math.max(0, Math.min(100, (1 - stavkaD / stavkaDR) * 100)) : 0;
  const raznica = a.nalogZaGod - b.nalogZaGod;
  const vygodnee = raznica === 0 ? 'ravno' : raznica > 0 ? 'dr' : 'dohody';

  const shagi = [
    `«Доходы» (${fmtProc(stavkaD)}): налог за год = ${fmtRub(a.nalogZaGod)} (вычет взносов ${fmtRub(a.kvartaly[3].vychet)}).`,
    `«Доходы минус расходы» (${fmtProc(stavkaDR)}): налог за год = ${fmtRub(b.nalogZaGod)}${b.srabotalMin ? ' (сработал минимальный налог 1 %)' : ''}.`,
    `Точка равенства без взносов и минимального налога: доля расходов ${fmtProc(tochkaRavenstva, 1)}. Сейчас доля расходов ${fmtProc(dolyaRashodov, 1)}.`,
  ];

  // Данные для мини-графика (доля расходов 0–90 % без взносов).
  const tochki = [];
  for (let p = 0; p <= 90; p += 15) {
    const tD = Math.round(d * (stavkaD / 100));
    const tDR = Math.max(Math.round(d * 0.01), Math.round(d * (1 - p / 100) * (stavkaDR / 100)));
    tochki.push({ dolya: p, nalogD: tD, nalogDR: tDR });
  }

  return {
    god,
    dohod: d,
    rashod: r,
    vznosy: v,
    nalogD: a.nalogZaGod,
    nalogDR: b.nalogZaGod,
    srabotalMin: b.srabotalMin,
    raznica: Math.abs(raznica),
    vygodnee,
    dolyaRashodov,
    tochkaRavenstva,
    tochki,
    shagi,
  };
}

/**
 * Помощник 3: появится ли НДС на УСН.
 */
export function proveritNds({ god = 2026, dohodProshlyy = 0, dohodTekushchiy = 0 } = {}) {
  const g = GODA[god] ?? GODA[2026];
  const dp = Math.max(0, Number(dohodProshlyy) || 0);
  const dt = Math.max(0, Number(dohodTekushchiy) || 0);
  const maxD = Math.max(dp, dt);

  let status = 'osvobozhden';
  let stavkaText = 'без НДС';
  let srokNachala = 'Освобождение действует по ст. 145 НК РФ';
  let poteryaUsn = false;

  if (dt > g.limitDohod) {
    status = 'poterya';
    stavkaText = `общая ставка ${g.ndsObshaya} %`;
    srokNachala = `Доход превысил лимит УСН ${fmtRub(g.limitDohod)}: право на УСН теряется с 1-го числа месяца превышения (п. 4 ст. 346.13 НК РФ).`;
    poteryaUsn = true;
  } else if (maxD > g.ndsPorog) {
    status = 'platelshchik';
    if (dp > g.nds5Proshlyy || dt > g.nds5Limit) {
      stavkaText = `7 % (без вычета) или ${g.ndsObshaya} % (с вычетом)`;
    } else {
      stavkaText = `5 % (без вычета) или ${g.ndsObshaya} % (с вычетом)`;
    }
    srokNachala = dp > g.ndsPorog
      ? `Доход прошлого года превысил ${fmtRub(g.ndsPorog)}: обязанность платить НДС есть с 1 января ${god} года.`
      : `Доход текущего года превысил ${fmtRub(g.ndsPorog)}: обязанность платить НДС возникает с 1-го числа следующего месяца.`;
  }

  const shagi = [
    `Порог освобождения от НДС в ${god} году: ${fmtRub(g.ndsPorog)} (${g.ndsPorogOsnovanie}).`,
    `Доход прошлого года: ${fmtRub(dp)}. Доход ${god} года: ${fmtRub(dt)}.`,
    status === 'osvobozhden'
      ? `Обе суммы не выше ${fmtRub(g.ndsPorog)}: НДС платить не нужно.`
      : status === 'poterya'
        ? srokNachala
        : `${srokNachala} Доступные ставки: ${stavkaText}.`,
  ];

  return {
    god,
    porog: g.ndsPorog,
    nds5Limit: g.nds5Limit,
    nds7Limit: g.nds7Limit,
    limitUsn: g.limitDohod,
    status,
    stavkaText,
    srokNachala,
    poteryaUsn,
    shagi,
  };
}

/**
 * Помощник 4: календарь платежей и отчётности.
 */
export function kalendarUsn(god = 2026, vid = 'ip') {
  const g = GODA[god] ?? GODA[2026];
  const stroki = g.sroki[vid] ?? g.sroki.ip;
  return { god, vid, stroki };
}

/** SVG-график сравнения налогов 6 % и 15 % по доле расходов. */
export function grafikSravneniya(tochki, tekDolya) {
  const w = 320;
  const h = 150;
  const pl = 38;
  const pr = 10;
  const pt = 14;
  const pb = 34;
  const maxY = Math.max(1, ...tochki.flatMap((t) => [t.nalogD, t.nalogDR]));
  const x = (p) => pl + (p / 90) * (w - pl - pr);
  const y = (v) => pt + (1 - v / maxY) * (h - pt - pb);
  const lineD = tochki.map((t, i) => `${i ? 'L' : 'M'}${x(t.dolya).toFixed(1)} ${y(t.nalogD).toFixed(1)}`).join('');
  const lineDR = tochki.map((t, i) => `${i ? 'L' : 'M'}${x(t.dolya).toFixed(1)} ${y(t.nalogDR).toFixed(1)}`).join('');
  const dClamped = Math.max(0, Math.min(90, tekDolya));
  const curX = x(dClamped).toFixed(1);
  const labels = [0, 30, 60, 90].map((p) => `<text x="${x(p).toFixed(1)}" y="${h - 20}" text-anchor="middle" font-size="11" fill="#444">${p}%</text>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Сравнение налога 6 % и 15 % по доле расходов">
    <line x1="${pl}" y1="${h - pb}" x2="${w - pr}" y2="${h - pb}" stroke="#999" stroke-width="1"/>
    <line x1="${pl}" y1="${pt}" x2="${pl}" y2="${h - pb}" stroke="#999" stroke-width="1"/>
    <line x1="${curX}" y1="${pt}" x2="${curX}" y2="${h - pb}" stroke="#888" stroke-dasharray="3 3" stroke-width="1"/>
    <path d="${lineD}" fill="none" stroke="#2a5db0" stroke-width="2.2"/>
    <path d="${lineDR}" fill="none" stroke="#b30062" stroke-width="2.2"/>
    ${labels}
    <text x="${w - pr}" y="${(y(tochki.at(-1).nalogD) - 5).toFixed(1)}" text-anchor="end" font-size="12" fill="#2a5db0" font-weight="700">6 %</text>
    <text x="${pl + 52}" y="${pt + 8}" font-size="12" fill="#b30062" font-weight="700">15 %</text>
    <text x="${w / 2}" y="${h - 5}" text-anchor="middle" font-size="11" fill="#666">доля расходов</text>
  </svg>`;
}

/** Проверка качества банка вопросов (уникальность вариантов, отсутствие скобочных приписок у неверных ответов). */
export function proveritBankVoprosov(bank) {
  const oshibki = [];
  for (const q of bank) {
    if (!q.vopros || !q.razbor) oshibki.push(`${q.id}: пустой вопрос или разбор`);
    if (!Array.isArray(q.varianty) || q.varianty.length !== 4) oshibki.push(`${q.id}: должно быть 4 варианта`);
    const norm = q.varianty.map((v) => String(v).trim().toLowerCase());
    if (new Set(norm).size !== 4) oshibki.push(`${q.id}: есть повторяющиеся варианты`);
    if (q.verno < 0 || q.verno >= 4) oshibki.push(`${q.id}: неверный индекс правильного ответа`);
    q.varianty.forEach((v, idx) => {
      if (idx !== q.verno && /\([^)]{3,}\)/.test(v)) {
        oshibki.push(`${q.id}: пояснение в скобках у неверного варианта «${v}»`);
      }
      if (/\u2014/.test(v)) oshibki.push(`${q.id}: длинное тире в варианте`);
    });
    if (/\u2014/.test(q.vopros) || /\u2014/.test(q.razbor)) oshibki.push(`${q.id}: длинное тире в вопросе или разборе`);
  }
  return oshibki;
}

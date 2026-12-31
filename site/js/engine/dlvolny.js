// Движок страницы «Длина волны»: разбор чисел, перевод единиц, расчёт λ = v · T = v / ν,
// цвет видимого света, SVG-рисунок волны и банк вопросов для тренажёра (≥ 60).
import { CVETA, EDINICY, NAZV_VEL, SHKALA_EM } from './dlvolny-slova.js';

const SUP_MAP = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁻': '-', '⁺': '+',
};
const TO_SUP = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '-': '⁻',
};

const toSup = (n) => String(n).split('').map((c) => TO_SUP[c] || c).join('');
const fromSup = (s) => String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, (c) => SUP_MAP[c] || c);

/** Коэффициент перевода единицы в СИ. */
export function koefEd(vel, edId) {
  const row = EDINICY[vel]?.find((x) => x[0] === edId);
  return row ? row[2] : 1;
}

export function nazvEd(vel, edId) {
  const row = EDINICY[vel]?.find((x) => x[0] === edId);
  return row ? row[1] : '';
}

/** Разобрать пользовательский ввод: «2,5», «1/2», «5*10^14», «5 · 10¹⁴», «3e8». */
export function razobratChislo(raw) {
  if (raw == null) return { err: 'empty' };
  let s = String(raw).trim();
  if (!s) return { err: 'empty' };
  s = s.replace(/\u00a0/g, ' ').replace(/[−–—‑]/g, '-').replace(/,/g, '.');
  // Степени Юникода после 10: «5 · 10¹⁴» → «5*10^14»
  s = s.replace(/10\s*([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g, (_, sup) => `10^${fromSup(sup)}`);
  // Убрать пробелы вокруг знаков степени/умножения/деления
  s = s.replace(/\s*[·×*]\s*/g, '*').replace(/\s*\^\s*/g, '^').replace(/\s*\/\s*/g, '/');
  // Обычные пробелы внутри числа (разделитель тысяч: «300 000»)
  if (/^\d{1,3}(?:\s\d{3})+(?:\.\d+)?$/.test(s)) s = s.replace(/\s+/g, '');

  // Смешанная или обыкновенная дробь: «1 1/2» или «3/4»
  let m = /^([+-]?)\s*(?:(\d{1,12})\s+)?(\d{1,12})\/(\d{1,12})$/.exec(s);
  if (m) {
    const den = Number(m[4]);
    if (!den) return { err: 'zero_div' };
    const val = (Number(m[2] || 0) * den + Number(m[3])) / den;
    return { val: m[1] === '-' ? -val : val };
  }

  // Научная запись через «10^»: «5*10^14» или «10^-9»
  m = /^([+-]?)(?:(\d+(?:\.\d+)?)\*)?10\^([+-]?\d{1,3})$/.exec(s);
  if (m) {
    const mant = m[2] != null ? Number(m[2]) : 1;
    const exp = Number(m[3]);
    if (!Number.isFinite(mant) || !Number.isFinite(exp) || Math.abs(exp) > 40) return { err: 'range' };
    const val = mant * Math.pow(10, exp);
    if (!Number.isFinite(val)) return { err: 'range' };
    return { val: m[1] === '-' ? -val : val };
  }

  // Обычное число или экспонента «5e14» / «5E-7»
  m = /^([+-]?\d+(?:\.\d+)?)(?:[eE]([+-]?\d{1,3}))?$/.exec(s);
  if (!m) return { err: 'syntax' };
  const val = Number(s);
  if (!Number.isFinite(val)) return { err: 'range' };
  return { val };
}

/** Отформатировать число по-русски (обычно или как «5 · 10¹⁴»). */
export function formatChislo(val, { html = false, digits = 3 } = {}) {
  if (!Number.isFinite(val)) return '—';
  if (val === 0) return '0';
  const sign = val < 0 ? '−' : '';
  const a = Math.abs(val);
  if (a >= 0.001 && a < 10000) {
    const fixed = Number(a.toPrecision(digits));
    let s = fixed.toString();
    if (s.includes('e') || s.includes('E')) {
      s = fixed.toFixed(Math.min(6, digits + 2)).replace(/\.?0+$/, '');
    }
    const [intPart, fracPart] = s.split('.');
    const intFmt = intPart.length > 4 ? intPart.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : intPart;
    return `${sign}${intFmt}${fracPart ? `,${fracPart}` : ''}`;
  }
  const exp = Math.floor(Math.log10(a));
  let mant = a / Math.pow(10, exp);
  mant = Number(mant.toPrecision(digits));
  let expAdj = exp;
  if (mant >= 10) {
    mant /= 10;
    expAdj += 1;
  }
  const mantStr = String(mant).replace('.', ',');
  const expStr = html ? `<sup>${expAdj < 0 ? `−${-expAdj}` : expAdj}</sup>` : toSup(expAdj);
  if (mant === 1) return `${sign}10${expStr}`;
  return `${sign}${mantStr} · 10${expStr}`;
}

/** Подобрать удобную единицу для показа величины. */
export function udobnayaEd(vel, valSi) {
  const a = Math.abs(valSi);
  if (vel === 'l') {
    if (a < 1e-6) return ['nm', 'нм', valSi / 1e-9];
    if (a < 1e-3) return ['mkm', 'мкм', valSi / 1e-6];
    if (a < 1e-2) return ['mm', 'мм', valSi / 1e-3];
    if (a < 1) return ['sm', 'см', valSi / 1e-2];
    return ['m', 'м', valSi];
  }
  if (vel === 'nu') {
    if (a >= 1e9) return ['ggz', 'ГГц', valSi / 1e9];
    if (a >= 1e6) return ['mgz', 'МГц', valSi / 1e6];
    if (a >= 1e3) return ['kgz', 'кГц', valSi / 1e3];
    return ['gz', 'Гц', valSi];
  }
  if (vel === 'T') {
    if (a < 1e-3 && a >= 1e-9) return ['mks', 'мкс', valSi / 1e-6];
    if (a < 1 && a >= 1e-3) return ['ms', 'мс', valSi / 1e-3];
    return ['s', 'с', valSi];
  }
  if (vel === 'v') {
    return ['ms', 'м/с', valSi];
  }
  return ['', '', valSi];
}

/** Цвет видимого света по длине волны (в метрах). Возвращает объект цвета или null. */
export function cvetPoDline(lMeters) {
  const nm = lMeters * 1e9;
  if (!Number.isFinite(nm) || nm < 380 || nm > 760) return null;
  for (const c of CVETA) {
    if (nm >= c.ot && (nm < c.do || (c.id === 'krasnyy' && nm <= c.do))) {
      return { ...c, nm };
    }
  }
  return null;
}

/** Решить задачу по двум известным величинам.
 *  vvod: { l: { val, ed }, v: { val, ed }, nu: { val, ed }, T: { val, ed } } (передать любые 2).
 */
export function reshitVolnu(vvod) {
  const keys = ['l', 'v', 'nu', 'T'].filter((k) => vvod[k] && String(vvod[k].val ?? '').trim() !== '');
  if (keys.length < 2) {
    return { oshibka: 'Введите две величины, например скорость и частоту.' };
  }
  if (keys.length > 2) {
    return { oshibka: 'Оставьте заполненными только две величины, остальные две найдутся сами.' };
  }
  const si = {};
  for (const k of keys) {
    const p = razobratChislo(vvod[k].val);
    if (p.err === 'zero_div') return { oshibka: `В поле «${NAZV_VEL[k].nazv}» нельзя делить на ноль.` };
    if (p.err === 'range') return { oshibka: `В поле «${NAZV_VEL[k].nazv}» число слишком большое или слишком маленькое.` };
    if (p.err) return { oshibka: `Не получилось прочитать поле «${NAZV_VEL[k].nazv}». Пишите дробь через запятую (2,5) или степень как 5 · 10¹⁴.` };
    if (p.val <= 0) return { oshibka: `В поле «${NAZV_VEL[k].nazv}» нужно положительное число больше нуля.` };
    const valSi = p.val * koefEd(k, vvod[k].ed);
    if (!Number.isFinite(valSi) || valSi <= 0 || valSi > 1e40 || valSi < 1e-40) {
      return { oshibka: `Значение «${NAZV_VEL[k].nazv}» вышло за разумные границы.` };
    }
    si[k] = valSi;
  }

  const has = (k) => si[k] !== undefined;
  const shagi = [];
  if (has('nu') && has('T')) {
    return {
      oshibka: 'Частота и период связаны между собой (T = 1 : ν). Замените одно из них на скорость или длину волны.',
    };
  }

  if (has('v') && has('nu')) {
    si.l = si.v / si.nu;
    si.T = 1 / si.nu;
    shagi.push(`λ = v : ν = ${formatChislo(si.v)} : ${formatChislo(si.nu)} = ${formatChislo(si.l)} м`);
    shagi.push(`T = 1 : ν = 1 : ${formatChislo(si.nu)} = ${formatChislo(si.T)} с`);
  } else if (has('v') && has('T')) {
    si.l = si.v * si.T;
    si.nu = 1 / si.T;
    shagi.push(`λ = v · T = ${formatChislo(si.v)} · ${formatChislo(si.T)} = ${formatChislo(si.l)} м`);
    shagi.push(`ν = 1 : T = 1 : ${formatChislo(si.T)} = ${formatChislo(si.nu)} Гц`);
  } else if (has('v') && has('l')) {
    si.nu = si.v / si.l;
    si.T = 1 / si.nu;
    shagi.push(`ν = v : λ = ${formatChislo(si.v)} : ${formatChislo(si.l)} = ${formatChislo(si.nu)} Гц`);
    shagi.push(`T = 1 : ν = 1 : ${formatChislo(si.nu)} = ${formatChislo(si.T)} с`);
  } else if (has('l') && has('nu')) {
    si.v = si.l * si.nu;
    si.T = 1 / si.nu;
    shagi.push(`v = λ · ν = ${formatChislo(si.l)} · ${formatChislo(si.nu)} = ${formatChislo(si.v)} м/с`);
    shagi.push(`T = 1 : ν = 1 : ${formatChislo(si.nu)} = ${formatChislo(si.T)} с`);
  } else if (has('l') && has('T')) {
    si.v = si.l / si.T;
    si.nu = 1 / si.T;
    shagi.push(`v = λ : T = ${formatChislo(si.l)} : ${formatChislo(si.T)} = ${formatChislo(si.v)} м/с`);
    shagi.push(`ν = 1 : T = 1 : ${formatChislo(si.T)} = ${formatChislo(si.nu)} Гц`);
  }

  const cvet = cvetPoDline(si.l);
  const res = {
    oshibka: '',
    izvestno: keys,
    si,
    shagi,
    cvet,
    pokaz: {},
  };
  for (const k of ['l', 'v', 'nu', 'T']) {
    const [edId, edNazv, valUdob] = udobnayaEd(k, si[k]);
    res.pokaz[k] = {
      siText: `${formatChislo(si[k])} ${nazvEd(k, NAZV_VEL[k].ed)}`,
      siHtml: `${formatChislo(si[k], { html: true })} ${nazvEd(k, NAZV_VEL[k].ed)}`,
      udobText: `${formatChislo(valUdob)} ${edNazv}`,
      udobHtml: `${formatChislo(valUdob, { html: true })} ${edNazv}`,
      edId,
      edNazv,
      valUdob,
    };
  }
  return res;
}

/** Переход волны из одной среды в другую при постоянной частоте. */
export function perehodSredy(v1, v2, nu) {
  if (!(v1 > 0 && v2 > 0 && nu > 0)) return { oshibka: 'Введите положительные числа.' };
  const l1 = v1 / nu;
  const l2 = v2 / nu;
  return {
    oshibka: '',
    v1, v2, nu, l1, l2,
    raz: v2 / v1,
  };
}

/** Построить SVG волны с подписями λ и A без наложения текста на линии.
 *  count — число полных длин волн (обычно 2–4).
 *  lText — подпись длины волны над скобкой (например, «λ = 0,5 м»).
 *  aText — подпись амплитуды справа (например, «A»).
 *  stroke — цвет кривой волны.
 */
export function risunokVolny({
  count = 2.5,
  lText = 'λ',
  aText = 'A',
  stroke = '#1e5bb8',
  width = 360,
  height = 176,
  amp = 42,
  showAxisLabel = true,
  hideLambdaValue = false,
} = {}) {
  const x0 = 32;
  const x1 = width - 26;
  const yMid = Math.round(height * 0.58);
  const drawW = x1 - x0;
  const lambdaPx = drawW / count;

  // Кривая волны: y(x) = yMid - amp * sin(2π * (x - x0) / lambdaPx)
  // Первый гребень (пик вверх): x = x0 + lambdaPx * 0.25
  // Второй гребень: x = x0 + lambdaPx * 1.25
  const pts = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const x = x0 + (drawW * i) / steps;
    const y = yMid - amp * Math.sin((2 * Math.PI * (x - x0)) / lambdaPx);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const wavePath = pts.join(' ');

  const crest1X = x0 + lambdaPx * 0.25;
  const crest2X = x0 + lambdaPx * 1.25;
  const yCrest = yMid - amp;
  const yLambdaLine = Math.max(28, yCrest - 22);
  const yLambdaText = Math.max(15, yLambdaLine - 10);

  // Амплитуда: на первом гребне (или втором, чтобы было свободно) — вертикальная линия вниз к оси
  const ampX = crest1X;
  const ampLabelX = ampX + 8;
  const ampLabelY = yMid - amp / 2 + 4;

  const escSvg = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const lLabel = hideLambdaValue ? 'λ = ?' : lText;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escSvg(`Волна: ${lLabel}`)}">
  <rect x="0" y="0" width="${width}" height="${height}" rx="6" fill="#fffdf3" stroke="#e0d6b3"/>
  <line x1="${x0 - 12}" y1="${yMid}" x2="${x1 + 10}" y2="${yMid}" stroke="#666" stroke-width="1.2"/>
  <path d="M${x1 + 5} ${yMid - 4}L${x1 + 13} ${yMid}L${x1 + 5} ${yMid + 4}" fill="none" stroke="#666" stroke-width="1.2"/>
  <line x1="${x0}" y1="${yMid + amp + 14}" x2="${x0}" y2="${yCrest - 10}" stroke="#666" stroke-width="1.2"/>
  <path d="M${x0 - 4} ${yCrest - 5}L${x0} ${yCrest - 13}L${x0 + 4} ${yCrest - 5}" fill="none" stroke="#666" stroke-width="1.2"/>
  <path d="${wavePath}" fill="none" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="${crest1X.toFixed(1)}" y1="${yCrest}" x2="${crest1X.toFixed(1)}" y2="${yLambdaLine - 4}" stroke="#b30062" stroke-width="1.2" stroke-dasharray="4 3"/>
  <line x1="${crest2X.toFixed(1)}" y1="${yCrest}" x2="${crest2X.toFixed(1)}" y2="${yLambdaLine - 4}" stroke="#b30062" stroke-width="1.2" stroke-dasharray="4 3"/>
  <line x1="${crest1X.toFixed(1)}" y1="${yLambdaLine}" x2="${crest2X.toFixed(1)}" y2="${yLambdaLine}" stroke="#b30062" stroke-width="1.8"/>
  <path d="M${(crest1X + 6).toFixed(1)} ${yLambdaLine - 4}L${crest1X.toFixed(1)} ${yLambdaLine}L${(crest1X + 6).toFixed(1)} ${yLambdaLine + 4}" fill="none" stroke="#b30062" stroke-width="1.5"/>
  <path d="M${(crest2X - 6).toFixed(1)} ${yLambdaLine - 4}L${crest2X.toFixed(1)} ${yLambdaLine}L${(crest2X - 6).toFixed(1)} ${yLambdaLine + 4}" fill="none" stroke="#b30062" stroke-width="1.5"/>
  <text x="${((crest1X + crest2X) / 2).toFixed(1)}" y="${yLambdaText}" text-anchor="middle" font-size="14" font-weight="700" fill="#b30062">${escSvg(lLabel)}</text>
  <line x1="${ampX.toFixed(1)}" y1="${yMid}" x2="${ampX.toFixed(1)}" y2="${yCrest}" stroke="#1d7a37" stroke-width="2"/>
  <circle cx="${ampX.toFixed(1)}" cy="${yCrest}" r="3.5" fill="#1d7a37"/>
  <text x="${ampLabelX.toFixed(1)}" y="${ampLabelY.toFixed(1)}" text-anchor="start" font-size="13" font-weight="700" fill="#1d7a37">${escSvg(aText)}</text>
  ${showAxisLabel ? `<text x="${x1 + 10}" y="${yMid + 18}" text-anchor="end" font-size="12" fill="#444">x</text>` : ''}
</svg>`;
}

/** Сгенерировать банк вопросов для trenazher.js (строго ≥ 60 уникальных вопросов). */
export function sozdatVoprosy() {
  const Q = [];
  const add = (id, tip, vopros, otvet, nevernye, h, razbor, pole = '') => {
    const vars = [
      { t: otvet, verno: true, h: '' },
      ...nevernye.slice(0, 2).map((t) => ({ t, verno: false, h })),
    ];
    // Детерминированное перемешивание позиции верного ответа по id
    const shift = id % 3;
    const v = [vars[shift], vars[(shift + 1) % 3], vars[(shift + 2) % 3]];
    Q.push({ id, tip, pole, vopros, v, otvet, razbor });
  };
  let i = 1;

  // 1. Найти λ по v и ν (12 вопросов)
  const lPairs = [
    [340, 170, '2 м', ['0,5 м', '4 м']],
    [340, 340, '1 м', ['2 м', '0,5 м']],
    [340, 680, '0,5 м', ['2 м', '1 м']],
    [340, 1000, '0,34 м', ['3,4 м', '34 м']],
    [1500, 500, '3 м', ['0,3 м', '5 м']],
    [1500, 300, '5 м', ['3 м', '0,2 м']],
    [1500, 1500, '1 м', ['2 м', '15 м']],
    [5000, 1000, '5 м', ['0,5 м', '50 м']],
    [5000, 2500, '2 м', ['5 м', '0,5 м']],
    [3e8, 100e6, '3 м', ['30 м', '0,3 м']],
    [3e8, 150e6, '2 м', ['20 м', '5 м']],
    [3e8, 30e6, '10 м', ['1 м', '100 м']],
  ];
  for (const [v, nu, ans, bad] of lPairs) {
    const vTxt = v >= 1e6 ? '3 · 10⁸ м/с' : `${v} м/с`;
    const nuTxt = nu >= 1e6 ? `${nu / 1e6} МГц` : `${nu} Гц`;
    add(
      i++, 'lambda',
      `Скорость волны ${vTxt}, частота ${nuTxt}. Чему равна длина волны λ?`,
      ans, bad,
      'Раздели скорость на частоту: λ = v : ν.',
      `λ = v : ν = ${formatChislo(v)} : ${formatChislo(nu)} = ${ans}.`,
    );
  }

  // 2. Найти λ по v и T (8 вопросов)
  const ltPairs = [
    [340, 0.01, '3,4 м', ['34 м', '0,34 м']],
    [340, 0.005, '1,7 м', ['17 м', '0,17 м']],
    [1500, 0.002, '3 м', ['30 м', '0,3 м']],
    [5000, 0.001, '5 м', ['50 м', '0,5 м']],
    [4, 3, '12 м', ['1,3 м', '7 м']],
    [6, 2, '12 м', ['3 м', '8 м']],
    [5, 4, '20 м', ['1,25 м', '9 м']],
    [2, 5, '10 м', ['2,5 м', '7 м']],
  ];
  for (const [v, T, ans, bad] of ltPairs) {
    add(
      i++, 'lambda',
      `Скорость волны ${v} м/с, период ${formatChislo(T)} с. Найди длину волны λ.`,
      ans, bad,
      'Умножь скорость на период: λ = v · T.',
      `λ = v · T = ${v} · ${formatChislo(T)} = ${ans}.`,
    );
  }

  // 3. Найти частоту ν по v и λ (10 вопросов)
  const nuPairs = [
    [340, 2, '170 Гц', ['680 Гц', '17 Гц']],
    [340, 0.5, '680 Гц', ['170 Гц', '340 Гц']],
    [340, 1, '340 Гц', ['170 Гц', '680 Гц']],
    [1500, 3, '500 Гц', ['450 Гц', '50 Гц']],
    [1500, 5, '300 Гц', ['750 Гц', '30 Гц']],
    [5000, 2, '2500 Гц', ['1000 Гц', '250 Гц']],
    [5000, 10, '500 Гц', ['50 Гц', '5000 Гц']],
    [3e8, 3, '100 МГц', ['10 МГц', '900 МГц']],
    [3e8, 6, '50 МГц', ['18 МГц', '5 МГц']],
    [3e8, 15, '20 МГц', ['45 МГц', '2 МГц']],
  ];
  for (const [v, l, ans, bad] of nuPairs) {
    const vTxt = v >= 1e6 ? '3 · 10⁸ м/с' : `${v} м/с`;
    add(
      i++, 'nu',
      `Скорость волны ${vTxt}, длина волны ${formatChislo(l)} м. Найди частоту ν.`,
      ans, bad,
      'Раздели скорость на длину волны: ν = v : λ.',
      `ν = v : λ = ${formatChislo(v)} : ${formatChislo(l)} = ${ans}.`,
    );
  }

  // 4. Найти период T (6 вопросов)
  const tPairs = [
    ['Частота колебаний 50 Гц. Найди период T.', '0,02 с', ['0,2 с', '50 с'], 'T = 1 : ν = 1 : 50 = 0,02 с.'],
    ['Частота колебаний 100 Гц. Найди период T.', '0,01 с', ['0,1 с', '10 с'], 'T = 1 : 100 = 0,01 с.'],
    ['Частота звука 500 Гц. Найди период T.', '2 мс', ['20 мс', '0,5 мс'], 'T = 1 : 500 = 0,002 с = 2 мс.'],
    ['Частота волны 250 Гц. Найди период T.', '4 мс', ['40 мс', '2,5 мс'], 'T = 1 : 250 = 0,004 с = 4 мс.'],
    ['Волна длиной 12 м бежит со скоростью 4 м/с. Найди период T.', '3 с', ['48 с', '0,33 с'], 'T = λ : v = 12 : 4 = 3 с.'],
    ['Волна длиной 20 м бежит со скоростью 5 м/с. Найди период T.', '4 с', ['100 с', '0,25 с'], 'T = λ : v = 20 : 5 = 4 с.'],
  ];
  for (const [q, ans, bad, r] of tPairs) {
    add(i++, 'T', q, ans, bad, 'Вспомни связь: T = 1 : ν или T = λ : v.', r);
  }

  // 5. Найти скорость v (6 вопросов)
  const vPairs = [
    ['Длина волны 2 м, частота 170 Гц. Найди скорость v.', '340 м/с', ['85 м/с', '172 м/с'], 'v = λ · ν = 2 · 170 = 340 м/с.'],
    ['Длина волны 3 м, частота 500 Гц. Найди скорость v.', '1500 м/с', ['500 м/с', '150 м/с'], 'v = λ · ν = 3 · 500 = 1500 м/с.'],
    ['Длина волны 5 м, частота 1000 Гц. Найди скорость v.', '5000 м/с', ['200 м/с', '500 м/с'], 'v = λ · ν = 5 · 1000 = 5000 м/с.'],
    ['Длина волны 8 м, период 2 с. Найди скорость v.', '4 м/с', ['16 м/с', '6 м/с'], 'v = λ : T = 8 : 2 = 4 м/с.'],
    ['Длина волны 15 м, период 3 с. Найди скорость v.', '5 м/с', ['45 м/с', '12 м/с'], 'v = λ : T = 15 : 3 = 5 м/с.'],
    ['Длина волны 0,5 м, частота 680 Гц. Найди скорость v.', '340 м/с', ['1360 м/с', '680 м/с'], 'v = λ · ν = 0,5 · 680 = 340 м/с.'],
  ];
  for (const [q, ans, bad, r] of vPairs) {
    add(i++, 'v', q, ans, bad, 'Используй формулу v = λ · ν или v = λ : T.', r);
  }

  // 6. Перевод единиц (10 вопросов)
  const convPairs = [
    ['Переведи 500 нм в метры.', '5 · 10⁻⁷ м', ['5 · 10⁻⁹ м', '5 · 10⁻⁶ м'], '1 нм = 10⁻⁹ м, поэтому 500 · 10⁻⁹ = 5 · 10⁻⁷ м.'],
    ['Переведи 2 МГц в герцы.', '2 · 10⁶ Гц', ['2 · 10³ Гц', '2 · 10⁹ Гц'], 'Приставка мега (М) означает 10⁶.'],
    ['Переведи 4 кГц в герцы.', '4000 Гц', ['400 Гц', '40 000 Гц'], 'Приставка кило (к) означает 1000.'],
    ['Переведи 25 см в метры.', '0,25 м', ['2,5 м', '0,025 м'], 'В 1 м ровно 100 см: 25 : 100 = 0,25 м.'],
    ['Переведи 3 мм в метры.', '0,003 м', ['0,03 м', '0,3 м'], 'В 1 м ровно 1000 мм.'],
    ['Переведи 0,5 мкм в нанометры.', '500 нм', ['50 нм', '5000 нм'], '1 мкм = 1000 нм, поэтому 0,5 · 1000 = 500 нм.'],
    ['Переведи 2,4 ГГц в мегагерцы.', '2400 МГц', ['240 МГц', '24 МГц'], '1 ГГц = 1000 МГц.'],
    ['Переведи 50 мс в секунды.', '0,05 с', ['0,5 с', '0,005 с'], '1 мс = 0,001 с, значит 50 мс = 0,05 с.'],
    ['Переведи 10 мкс в секунды.', '10⁻⁵ с', ['10⁻⁶ с', '10⁻⁴ с'], '1 мкс = 10⁻⁶ с, поэтому 10 · 10⁻⁶ = 10⁻⁵ с.'],
    ['Переведи 700 нм в микрометры.', '0,7 мкм', ['7 мкм', '0,07 мкм'], '1 мкм = 1000 нм: 700 : 1000 = 0,7 мкм.'],
  ];
  for (const [q, ans, bad, r] of convPairs) {
    add(i++, 'edinicy', q, ans, bad, 'Проверь множитель приставки (к = 10³, М = 10⁶, м = 10⁻³, мк = 10⁻⁶, н = 10⁻⁹).', r);
  }

  // 7. Прочитай длину волны по рисунку (6 вопросов)
  const picPairs = [
    [2, '0,5 м', ['1 м', '0,25 м'], 'Длина волны – расстояние между двумя соседними гребнями. На отрезке 1 м уложились 2 волны.'],
    [3, '2 м', ['6 м', '3 м'], 'На всём отрезке 6 м поместились 3 полные волны: 6 : 3 = 2 м.'],
    [4, '0,25 м', ['1 м', '0,5 м'], 'На отрезке 1 м поместились 4 волны: 1 : 4 = 0,25 м.'],
    [2, '4 м', ['8 м', '2 м'], 'На отрезке 8 м уложились 2 волны: 8 : 2 = 4 м.'],
    [3, '3 м', ['9 м', '1 м'], 'На отрезке 9 м уложились 3 волны: 9 : 3 = 3 м.'],
    [4, '0,5 м', ['2 м', '1 м'], 'На отрезке 2 м уложились 4 волны: 2 : 4 = 0,5 м.'],
  ];
  for (const [cnt, ans, bad, r] of picPairs) {
    const totalLen = cnt === 2 && ans === '0,5 м' ? '1 м'
      : cnt === 3 && ans === '2 м' ? '6 м'
        : cnt === 4 && ans === '0,25 м' ? '1 м'
          : cnt === 2 && ans === '4 м' ? '8 м'
            : cnt === 3 && ans === '3 м' ? '9 м' : '2 м';
    const svg = risunokVolny({
      count: cnt,
      lText: 'λ = ?',
      aText: 'A',
      width: 320,
      height: 150,
      amp: 34,
      showAxisLabel: false,
      hideLambdaValue: true,
    });
    add(
      i++, 'risunok',
      `Весь нарисованный участок волны имеет длину ${totalLen}. Чему равна одна длина волны λ?`,
      ans, bad,
      'Посчитай, сколько полных волн уложилось на рисунке, и раздели общую длину на это число.',
      r,
      svg,
    );
  }

  // 8. Сравнение волн и порядок шкалы электромагнитных излучений (8 вопросов)
  const cmpPairs = [
    ['Какой свет имеет большую длину волны: красный или фиолетовый?', 'Красный', ['Фиолетовый', 'Одинаковую'], 'Красный: 620–760 нм, фиолетовый: 380–440 нм.'],
    ['Какой свет имеет большую частоту: зелёный или красный?', 'Зелёный', ['Красный', 'Одинаковую'], 'Чем короче волна, тем выше частота. Зелёная короче красной.'],
    ['Какое излучение идёт сразу после видимого света в сторону более коротких волн?', 'Ультрафиолет', ['Инфракрасное', 'Радиоволны'], 'Порядок уменьшения длины волны: радио → ИК → свет → УФ → рентген → гамма.'],
    ['Какое излучение имеет самую маленькую длину волны?', 'Гамма-излучение', ['Рентгеновское', 'Радиоволны'], 'У гамма-излучения длина волны меньше 0,01 нм.'],
    ['Какое излучение имеет самую большую длину волны?', 'Радиоволны', ['Инфракрасное', 'Гамма-излучение'], 'У радиоволн длина волны от 1 мм до десятков километров.'],
    ['Звук перешёл из воздуха (340 м/с) в воду (1500 м/с). Что осталось прежним?', 'Частота', ['Скорость', 'Длина волны'], 'Частоту задаёт источник звука, поэтому она не меняется.'],
    ['Звук перешёл из воздуха в воду. Как изменилась длина волны?', 'Увеличилась', ['Уменьшилась', 'Не изменилась'], 'Скорость выросла в 4,4 раза, значит и λ = v : ν выросла во столько же раз.'],
    ['Что верное про порядок уменьшения длины волны?', 'Радио → свет → рентген', ['Рентген → свет → радио', 'Свет → радио → рентген'], 'Радиоволны самые длинные, видимый свет посередине, рентген короче света.'],
  ];
  for (const [q, ans, bad, r] of cmpPairs) {
    add(i++, 'shkala', q, ans, bad, 'Вспомни порядок шкалы: радио, ИК, свет, УФ, рентген, гамма.', r);
  }

  return Q;
}

export { SHKALA_EM, CVETA };

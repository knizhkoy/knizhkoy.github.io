// Движок округления чисел: точная работа со строкой цифр (без float).

export const RAZRYADY = [
  { p: 6, id: 'mil', nazv: 'до миллионов', korotko: 'миллионы', stepen: '10⁶' },
  { p: 5, id: 'stys', nazv: 'до сотен тысяч', korotko: 'сотни тысяч', stepen: '10⁵' },
  { p: 4, id: 'dtys', nazv: 'до десятков тысяч', korotko: 'десятки тысяч', stepen: '10⁴' },
  { p: 3, id: 'tys', nazv: 'до тысяч', korotko: 'тысячи', stepen: '10³' },
  { p: 2, id: 'sot', nazv: 'до сотен', korotko: 'сотни', stepen: '10²' },
  { p: 1, id: 'des', nazv: 'до десятков', korotko: 'десятки', stepen: '10¹' },
  { p: 0, id: 'ed', nazv: 'до единиц (целых)', korotko: 'единицы', stepen: '10⁰' },
  { p: -1, id: 'd1', nazv: 'до десятых', korotko: 'десятые', stepen: '10⁻¹' },
  { p: -2, id: 'd2', nazv: 'до сотых', korotko: 'сотые', stepen: '10⁻²' },
  { p: -3, id: 'd3', nazv: 'до тысячных', korotko: 'тысячные', stepen: '10⁻³' },
];

export const RAZRYAD_PO_P = Object.fromEntries(RAZRYADY.map((r) => [r.p, r]));

export const MAX_CIFR = 15;

const escSvg = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Разбить целую часть на тройки пробелами. */
export function probely(s) {
  return String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Прибавить 1 к разряду с индексом idx строки цифр (с переносом через девятки). */
function addOneAt(digits, idx) {
  const a = digits.split('');
  let carry = 1;
  for (let i = idx; i >= 0 && carry; i--) {
    const s = Number(a[i]) + carry;
    a[i] = String(s % 10);
    carry = s >= 10 ? 1 : 0;
  }
  return carry ? '1' + a.join('') : a.join('');
}

/** Форматировать неотрицательное округлённое число из строки цифр без десятичной точки. */
function formatScaled(magDigits, p, { keepZeros = true } = {}) {
  let d = magDigits.replace(/^0+(?=\d)/, '') || '0';
  if (p >= 0) {
    if (d === '0') return '0';
    return probely(d + '0'.repeat(p));
  }
  const k = -p;
  if (d.length <= k) d = '0'.repeat(k - d.length + 1) + d;
  const intPart = d.slice(0, d.length - k);
  let fracPart = d.slice(d.length - k);
  if (!keepZeros) fracPart = fracPart.replace(/0+$/, '');
  return fracPart ? `${probely(intPart)},${fracPart}` : probely(intPart);
}

/** Убрать лишние нули в конце дробной части. */
export function bezNuley(s) {
  if (!s.includes(',')) return s;
  return s.replace(/,?0+$/, '');
}

/** Разобрать строку числа без потери точности. */
export function razobratChislo(raw) {
  const t = String(raw ?? '').trim().replace(/\u2212/g, '-').replace(/\u00a0/g, ' ').replace(/\s+/g, '');
  if (!t) return { oshibka: 'Впишите число, например 399,97 или 1 245.' };
  if (t.includes('/')) {
    return { oshibka: 'Обыкновенную дробь сначала запишите десятичной (например, 1/2 = 0,5).' };
  }
  const m = /^([+-]?)(\d*)([.,](\d*))?$/.exec(t);
  if (!m) {
    return { oshibka: 'Не удалось прочитать число. Пишите цифры, при необходимости минус в начале и одну запятую или точку.' };
  }
  const znakStr = m[1];
  const intRaw = m[2] || '';
  const hasSep = Boolean(m[3]);
  const fracRaw = m[4] || '';
  if (!intRaw && !fracRaw) {
    return { oshibka: 'Впишите хотя бы одну цифру.' };
  }
  if (hasSep && !fracRaw && !intRaw) {
    return { oshibka: 'После запятой нужны цифры.' };
  }
  const intClean = intRaw.replace(/^0+(?=\d)/, '') || '0';
  const fracClean = fracRaw.replace(/0+$/, '');
  const znachCifr = (intClean === '0' ? 0 : intClean.length) + fracClean.length;
  const vsegoCifr = Math.max(intClean === '0' && !fracRaw ? 1 : znachCifr, intRaw.replace(/^0+/, '').length + fracRaw.length);
  if (vsegoCifr > MAX_CIFR) {
    return { oshibka: `Слишком длинное число: поддерживается до ${MAX_CIFR} цифр.` };
  }
  const isZero = intClean === '0' && !fracClean;
  const sign = !isZero && znakStr === '-' ? -1 : 1;
  const ishh = `${sign < 0 ? '−' : ''}${probely(intClean)}${fracRaw ? `,${fracRaw}` : ''}`;
  const norm = `${sign < 0 ? '−' : ''}${probely(intClean)}${fracClean ? `,${fracClean}` : ''}`;
  return {
    sign,
    intDigits: intClean,
    fracDigits: fracRaw,
    fracTrim: fracClean,
    isZero,
    ishh,
    norm,
    raw: t,
  };
}

/** Точное положение числа x в [left, right] как число от 0 до 1 (считается на BigInt). */
function dolyaNaOtrezke(parsed, p, floorMagStr) {
  const fracLen = parsed.fracTrim.length;
  const k = Math.max(0, -p, fracLen);
  const scale = (intS, fracS) => BigInt((intS + fracS.padEnd(k, '0')).replace(/^0+(?=\d)/, '') || '0');
  const xMag = scale(parsed.intDigits, parsed.fracTrim);
  const fScaled = p >= 0
    ? BigInt((floorMagStr === '0' ? '0' : floorMagStr + '0'.repeat(p)) + '0'.repeat(k))
    : BigInt(floorMagStr.padEnd(floorMagStr.length + (k - (-p)), '0'));
  const step = 10n ** BigInt(k + p);
  const diff = xMag - fScaled;
  if (diff <= 0n) return parsed.sign < 0 ? 1 : 0;
  if (diff >= step) return parsed.sign < 0 ? 0 : 1;
  const ratio = Number((diff * 1000000n) / step) / 1000000;
  return parsed.sign < 0 ? 1 - ratio : ratio;
}

/** Округлить число до разряда p (6..−3) точно по строке цифр. */
export function okruglit(raw, p = 0) {
  const parsed = typeof raw === 'object' && raw && 'intDigits' in raw ? raw : razobratChislo(raw);
  if (parsed.oshibka) return parsed;
  const info = RAZRYAD_PO_P[p];
  if (!info) return { oshibka: 'Выберите разряд от миллионов до тысячных.' };

  const padLeft = Math.max(0, p + 1 - parsed.intDigits.length);
  const intPadded = '0'.repeat(padLeft) + parsed.intDigits;
  const padRight = Math.max(0, (-p) + 1 - parsed.fracTrim.length);
  const fracPadded = parsed.fracTrim + '0'.repeat(padRight);
  const all = intPadded + fracPadded;
  const decPos = intPadded.length - 1;
  const targetIdx = decPos - p;
  const decideIdx = targetIdx + 1;

  const targetDigit = Number(all[targetIdx]);
  const decideDigit = Number(all[decideIdx]);
  const tail = all.slice(targetIdx + 1);
  const hasTail = /[^0]/.test(tail);
  const exact = !hasTail;
  const upMag = decideDigit >= 5;

  const floorMagStr = all.slice(0, targetIdx + 1).replace(/^0+(?=\d)/, '') || '0';
  const ceilMagStr = addOneAt(all.slice(0, targetIdx + 1), targetIdx).replace(/^0+(?=\d)/, '') || '0';
  const resMagStr = upMag ? ceilMagStr : floorMagStr;

  const resAbs = formatScaled(resMagStr, p, { keepZeros: true });
  const resAbsTrim = bezNuley(resAbs);
  const resZero = resAbsTrim === '0';
  const resSign = resZero ? '' : (parsed.sign < 0 ? '−' : '');
  const otvet = resSign + resAbs;
  const otvetKorotko = resSign + resAbsTrim;
  const znak = exact ? '=' : '≈';

  // Подсчёт перенесённых девяток
  let nines = 0;
  if (upMag) {
    for (let i = targetIdx; i >= 0 && all[i] === '9'; i--) nines++;
  }

  // Соседние круглые числа слева направо (leftVal < rightVal)
  const fFmt = formatScaled(floorMagStr, p, { keepZeros: true });
  const cFmt = formatScaled(ceilMagStr, p, { keepZeros: true });
  const leftVal = parsed.sign < 0 ? (cFmt === '0' ? '0' : `−${cFmt}`) : fFmt;
  const rightVal = parsed.sign < 0 ? (fFmt === '0' ? '0' : `−${fFmt}`) : cFmt;
  const pos = dolyaNaOtrezke(parsed, p, floorMagStr);

  // Середина отрезка между leftVal и rightVal
  const midMag = p - 1;
  const midAbs = formatScaled(floorMagStr + '5', midMag, { keepZeros: true });
  const midVal = parsed.sign < 0 ? `−${midAbs}` : midAbs;

  // Разбивка цифр для подсветки: каждая цифра — { ch, rol: 'cel' | 'resha' | 'otbr' | 'obychno' }
  const chasti = [];
  const pushDigit = (ch, idx) => {
    const rol = idx === targetIdx ? 'cel' : idx === decideIdx ? 'resha' : idx > decideIdx ? 'otbr' : 'obychno';
    chasti.push({ ch, rol });
  };
  for (let i = 0; i < intPadded.length; i++) {
    // Не показываем ведущие добавленные нули, кроме самого целевого разряда
    if (i < padLeft && i < targetIdx) continue;
    pushDigit(intPadded[i], i);
  }
  if (p < 0 || parsed.fracTrim.length > 0) {
    chasti.push({ ch: ',', rol: 'sep' });
    const showFracLen = Math.max(parsed.fracTrim.length, p < 0 ? (-p) + 1 : 1);
    for (let j = 0; j < showFracLen; j++) {
      const ch = j < fracPadded.length ? fracPadded[j] : '0';
      pushDigit(ch, intPadded.length + j);
    }
  }

  // Направление округления (с избытком / с недостатком)
  let napravlenie = 'tochno';
  if (!exact) {
    if (parsed.sign > 0) napravlenie = upMag ? 'izbytok' : 'nedostatok';
    else napravlenie = upMag ? 'nedostatok' : 'izbytok';
  }

  // Пояснение правилом словами
  let pravilo;
  if (exact) {
    pravilo = `Число уже записано точно ${info.nazv}, менять ничего не нужно.`;
  } else if (upMag) {
    const dop9 = nines > 0
      ? ` Так как в этом разряде стоит 9${nines > 1 ? ` (и слева ещё ${nines - 1})` : ''}, прибавляем 1 и переносим единицу в следующий разряд слева.`
      : '';
    const ost = p >= 0 ? 'Остальные цифры справа заменяем нулями.' : 'Все цифры справа отбрасываем.';
    pravilo = `Справа от цифры ${targetDigit} стоит ${decideDigit} (это 5 или больше), поэтому увеличиваем ${targetDigit} на 1.${dop9} ${ost}`;
  } else {
    const ost = p >= 0 ? 'Остальные цифры справа заменяем нулями.' : 'Все цифры справа отбрасываем.';
    pravilo = `Справа от цифры ${targetDigit} стоит ${decideDigit} (это меньше 5), поэтому цифру ${targetDigit} оставляем без изменений. ${ost}`;
  }
  if (parsed.sign < 0 && !exact) {
    pravilo += ' Для отрицательного числа применяем правило к числу без минуса и возвращаем знак «−» (если не получился 0).';
  }

  const strokaResh = `${parsed.ishh} ${znak} ${otvet}`;
  const dopNol = p < 0 && otvet !== otvetKorotko ? ` (в записи ${otvet} последний нуль показывает точность ${info.nazv})` : '';

  return {
    ishh: parsed.ishh,
    norm: parsed.norm,
    otvet,
    otvetKorotko,
    znak,
    exact,
    upMag,
    nines,
    razryad: info,
    p,
    targetDigit,
    decideDigit,
    napravlenie,
    leftVal,
    rightVal,
    midVal,
    pos,
    chasti,
    pravilo,
    strokaResh,
    dopNol,
    sign: parsed.sign,
  };
}

/** Округлить число сразу до всех 10 разрядов (для таблицы). */
export function tablicaRazryadov(raw) {
  const parsed = typeof raw === 'object' && raw && 'intDigits' in raw ? raw : razobratChislo(raw);
  if (parsed.oshibka) return parsed;
  return RAZRYADY.map((r) => okruglit(parsed, r.p));
}

/** Проверка, является ли запись корректным округлением для теста (приближение/сравнение). */
export function okruglitVverh(raw, step) {
  // Для задач с избытком: целые единицы (например автобусы).
  const n = BigInt(raw);
  const s = BigInt(step);
  if (s <= 0n) return 0n;
  return (n + s - 1n) / s;
}

export function okruglitVniz(raw, step) {
  const n = BigInt(raw);
  const s = BigInt(step);
  if (s <= 0n) return 0n;
  return n / s;
}

/** SVG числовой прямой между двумя соседними круглыми числами. */
export function risunokPryamoy(r) {
  if (!r || r.oshibka) return '';
  const W = 340;
  const x0 = 36;
  const x1 = 304;
  const yLine = 48;
  const len = x1 - x0;
  const px = x0 + Math.max(0, Math.min(1, r.pos)) * len;
  const pxMid = x0 + len / 2;
  const roundedIsRight = r.exact ? (r.pos >= 0.5) : ((r.sign > 0 && r.upMag) || (r.sign < 0 && !r.upMag));
  const targetX = r.exact ? px : (roundedIsRight ? x1 : x0);

  const lLen = r.leftVal.length;
  const rLen = r.rightVal.length;
  const maxLen = Math.max(lLen, rLen, r.midVal.length);
  const fEnd = maxLen > 12 ? 9.5 : maxLen > 9 ? 11 : 12.5;
  const fMid = maxLen > 12 ? 8.5 : maxLen > 9 ? 9.5 : 10.5;
  const fTop = r.ishh.length > 12 ? 10.5 : 12;

  // Сдвиг подписи исходного числа, чтобы не выходила за края viewBox
  const estW = r.ishh.length * (fTop * 0.58);
  const topX = Math.max(estW / 2 + 6, Math.min(W - estW / 2 - 6, px));

  // Подписи концов всегда внутри viewBox
  const leftAnchor = lLen > 6 ? 'start' : 'middle';
  const rightAnchor = rLen > 6 ? 'end' : 'middle';
  const lx = lLen > 6 ? 8 : x0;
  const rx = rLen > 6 ? W - 8 : x1;

  // Пунктирная дуга к выбранному круглому числу
  const duga = r.exact
    ? ''
    : `<path d="M ${px.toFixed(1)} ${yLine - 2} Q ${((px + targetX) / 2).toFixed(1)} ${yLine - 18} ${targetX.toFixed(1)} ${yLine - 3}" fill="none" stroke="#b30062" stroke-width="1.8" stroke-dasharray="4 3"/>`;

  return `<svg viewBox="0 0 ${W} 96" role="img" aria-label="Числовая прямая: число ${escSvg(r.ishh)} между ${escSvg(r.leftVal)} и ${escSvg(r.rightVal)}">`
    + `<line x1="16" y1="${yLine}" x2="${W - 14}" y2="${yLine}" stroke="#222" stroke-width="1.8"/>`
    + `<polygon points="${W - 14},${yLine - 4} ${W - 5},${yLine} ${W - 14},${yLine + 4}" fill="#222"/>`
    + `<line x1="${x0}" y1="${yLine - 9}" x2="${x0}" y2="${yLine + 9}" stroke="#222" stroke-width="${!roundedIsRight && !r.exact ? 2.8 : 1.8}"/>`
    + `<line x1="${x1}" y1="${yLine - 9}" x2="${x1}" y2="${yLine + 9}" stroke="#222" stroke-width="${roundedIsRight && !r.exact ? 2.8 : 1.8}"/>`
    + `<line x1="${pxMid}" y1="${yLine - 5}" x2="${pxMid}" y2="${yLine + 5}" stroke="#777" stroke-width="1.2" stroke-dasharray="2 2"/>`
    + duga
    + `<line x1="${px.toFixed(1)}" y1="${26}" x2="${px.toFixed(1)}" y2="${yLine}" stroke="#2a5db0" stroke-width="1.4" stroke-dasharray="2 2"/>`
    + `<circle cx="${px.toFixed(1)}" cy="${yLine}" r="5" fill="#2a5db0" stroke="#fff" stroke-width="1.5"/>`
    + (!r.exact ? `<circle cx="${targetX}" cy="${yLine}" r="4.5" fill="#b30062" stroke="#fff" stroke-width="1.4"/>` : '')
    + `<text x="${topX.toFixed(1)}" y="19" text-anchor="middle" font-size="${fTop}" font-weight="700" fill="#2a5db0">${escSvg(r.ishh)}</text>`
    + `<text x="${lx}" y="76" text-anchor="${leftAnchor}" font-size="${fEnd}" font-weight="${!roundedIsRight && !r.exact ? 700 : 400}" fill="${!roundedIsRight && !r.exact ? '#b30062' : '#222'}">${escSvg(r.leftVal)}</text>`
    + `<text x="${rx}" y="76" text-anchor="${rightAnchor}" font-size="${fEnd}" font-weight="${roundedIsRight && !r.exact ? 700 : 400}" fill="${roundedIsRight && !r.exact ? '#b30062' : '#222'}">${escSvg(r.rightVal)}</text>`
    + `<text x="${pxMid}" y="66" text-anchor="middle" font-size="${fMid}" fill="#666">${escSvg(r.midVal)}</text>`
    + `</svg>`;
}

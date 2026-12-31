// Движок «Формулы тригонометрии»: формулы приведения, поиск остальных функций по одной (точные дроби и корни), численная проверка тождеств.
import { abs, chislo, chislom, delit, drob, koren, minus, plus, sravnit, tochno, umn } from './schet.js';

export const ZNAKI_CHETVERT = {
  sin: [1, 1, -1, -1],
  cos: [1, -1, -1, 1],
  tg: [1, -1, 1, -1],
  ctg: [1, -1, 1, -1],
};

export const KOFUNKC = { sin: 'cos', cos: 'sin', tg: 'ctg', ctg: 'tg' };
export const NAZV_FN = { sin: 'синус', cos: 'косинус', tg: 'тангенс', ctg: 'котангенс' };
export const RIM = ['', 'I', 'II', 'III', 'IV'];

export const OPORNYE = {
  '90': { deg: 90, rad: 'π/2', degT: '90°', vert: true },
  '180': { deg: 180, rad: 'π', degT: '180°', vert: false },
  '270': { deg: 270, rad: '3π/2', degT: '270°', vert: true },
  '360': { deg: 360, rad: '2π', degT: '360°', vert: false },
};

const normOpor = (o) => {
  const s = String(o).trim().toLowerCase().replace(/\s+/g, '').replace(/°/g, '');
  if (s === '90' || s === 'π/2' || s === 'pi/2') return '90';
  if (s === '180' || s === 'π' || s === 'pi') return '180';
  if (s === '270' || s === '3π/2' || s === '3pi/2') return '270';
  if (s === '360' || s === '2π' || s === '2pi') return '360';
  return null;
};

/** Формула приведения: fn(opor ± α) с разбором по шагам. */
export function privedenie(fn, opor, znak = '+') {
  const f = String(fn).trim().toLowerCase();
  if (!ZNAKI_CHETVERT[f]) return { oshibka: 'Выберите функцию: sin, cos, tg или ctg.' };
  const ok = normOpor(opor);
  if (!ok) return { oshibka: 'Выберите опорный угол: 90°, 180°, 270° или 360°.' };
  const z = String(znak).trim().replace(/[−–—]/g, '-');
  if (z !== '+' && z !== '-') return { oshibka: 'Выберите знак: + или −.' };

  const op = OPORNYE[ok];
  const testDeg = op.deg + (z === '+' ? 30 : -30);
  const normDeg = ((testDeg % 360) + 360) % 360;
  const chetvert = Math.floor(normDeg / 90) + 1;
  const znakNum = ZNAKI_CHETVERT[f][chetvert - 1];
  const znakStr = znakNum < 0 ? '−' : '+';
  const menyaetsya = op.vert;
  const itogFn = menyaetsya ? KOFUNKC[f] : f;
  const itog = `${znakNum < 0 ? '−' : ''}${itogFn} α`;
  const zPech = z === '-' ? '−' : '+';
  const virRad = `${f}(${op.rad} ${zPech} α)`;
  const virDeg = `${f}(${op.degT} ${zPech} α)`;

  const oblast = f === 'tg'
    ? `α не должно давать ${op.deg === 90 || op.deg === 270 ? 'πk (где cos опорного ± α = 0)' : 'π/2 + πk (где cos опорного ± α = 0)'}`
    : f === 'ctg'
      ? `α не должно давать ${op.deg === 90 || op.deg === 270 ? 'π/2 + πk (где sin опорного ± α = 0)' : 'πk (где sin опорного ± α = 0)'}`
      : 'любое α';

  const shagi = [
    [
      'Четверть',
      `Считаем α острым углом (от 0° до 90°). Угол ${op.degT} ${zPech} α (${op.rad} ${zPech} α) попадает в ${RIM[chetvert]} четверть.`,
    ],
    [
      'Знак исходной функции',
      `Смотрим знак исходной функции ${f} (а не новой) в ${RIM[chetvert]} четверти: там ${f} ${znakNum < 0 ? 'отрицателен (−)' : 'положителен (+)'}.`,
    ],
    [
      'Меняется ли название',
      menyaetsya
        ? `Опорный угол ${op.rad} (${op.degT}) лежит на вертикальной оси – «лошадь» кивает головой «да». Меняем ${f} на ${itogFn}.`
        : `Опорный угол ${op.rad} (${op.degT}) лежит на горизонтальной оси – «лошадь» мотает головой «нет». Оставляем ${f}.`,
    ],
    [
      'Ответ',
      `${virDeg} = ${virRad} = ${itog}.`,
    ],
  ];

  return {
    fn: f,
    opor: ok,
    znak: z,
    deg: op.deg,
    rad: op.rad,
    degT: op.degT,
    chetvert,
    rim: RIM[chetvert],
    znakNum,
    znakStr,
    menyaetsya,
    itogFn,
    itog,
    virRad,
    virDeg,
    oblast,
    ugolDeg: normDeg,
    shagi,
  };
}

/* ---------- Точная арифметика вида k·√m, где k = [n, d] ---------- */

export const rr = (n, d = 1n, m = 1n) => {
  const k = drob(BigInt(n), BigInt(d));
  if (k[0] === 0n) return { k: [0n, 1n], m: 1n };
  const s = koren(abs(BigInt(m)));
  return { k: drob(k[0] * s.k, k[1]), m: s.m };
};

export const rrFromFrac = (f) => ({ k: drob(f[0], f[1]), m: f[0] === 0n ? 1n : 1n });

export const rrSqrtFrac = (f, sign = 1) => {
  if (f[0] === 0n) return { k: [0n, 1n], m: 1n };
  const { k, m } = koren(abs(f[0]) * f[1]);
  const dr = drob(k, f[1]);
  return { k: sign < 0 ? [-dr[0], dr[1]] : dr, m };
};

export const rrDiv = (a, b) => {
  if (b.k[0] === 0n) return null;
  if (a.k[0] === 0n) return { k: [0n, 1n], m: 1n };
  // (a.k * √a.m) / (b.k * √b.m) = (a.k / b.k) * √(a.m * b.m) / b.m
  const q = delit(a.k, b.k);
  const { k, m } = koren(a.m * b.m);
  return { k: drob(q[0] * k, q[1] * b.m), m };
};

export const rrMul = (a, b) => {
  if (a.k[0] === 0n || b.k[0] === 0n) return { k: [0n, 1n], m: 1n };
  const p = umn(a.k, b.k);
  const { k, m } = koren(a.m * b.m);
  return { k: drob(p[0] * k, p[1]), m };
};

export const rrNum = (r) => chislom(r.k) * Math.sqrt(Number(r.m));

export const rrFormat = (r) => {
  if (!r) return 'не существует';
  const [n, d] = r.k;
  if (n === 0n) return '0';
  if (r.m === 1n) {
    return d === 1n ? `${n < 0n ? '−' : ''}${abs(n)}` : `${n < 0n ? '−' : ''}${abs(n)}/${d}`;
  }
  const znak = n < 0n ? '−' : '';
  const an = abs(n);
  const numPart = `${an === 1n ? '' : an}√${r.m}`;
  return d === 1n ? `${znak}${numPart}` : `${znak}${numPart}/${d}`;
};

export const rrFormatShort = (r) => {
  if (!r) return 'не сущ.';
  return rrFormat(r);
};

/** Найти sin, cos, tg, ctg по одному значению (обыкновенной или десятичной дробью) и четверти. */
export function naytiOstalnye(fn, valStr, chetvert) {
  const f = String(fn).trim().toLowerCase();
  if (!ZNAKI_CHETVERT[f]) return { oshibka: 'Выберите функцию: sin, cos, tg или ctg.' };
  const ch = Number(chetvert);
  if (![1, 2, 3, 4].includes(ch)) return { oshibka: 'Выберите четверть: I, II, III или IV.' };
  const raw = String(valStr).trim();
  if (!raw) return { oshibka: 'Введите число: например 3/5 или −0,6.' };
  const v = chislo(raw);
  if (!v) return { oshibka: 'Непонятное число. Напишите обыкновенную дробь (3/5) или десятичную через запятую (0,6).' };

  const [vn, vd] = v;
  const av = [abs(vn), vd];
  if (vd > 1000000n || abs(vn) > 1000000n) {
    return { oshibka: 'Число слишком велико. Введите простую дробь, например 3/5 или 5/13.' };
  }

  const sSin = ZNAKI_CHETVERT.sin[ch - 1];
  const sCos = ZNAKI_CHETVERT.cos[ch - 1];
  const sFn = ZNAKI_CHETVERT[f][ch - 1];

  if (f === 'sin' || f === 'cos') {
    if (sravnit(av, [1n, 1n]) > 0) {
      return { oshibka: `Для ${f} значение по модулю не может быть больше 1. Вы ввели ${tochno(v)}.` };
    }
    if (vn !== 0n && ((vn > 0n && sFn < 0) || (vn < 0n && sFn > 0))) {
      const nuzh = [1, 2, 3, 4].filter((q) => ZNAKI_CHETVERT[f][q - 1] === (vn > 0n ? 1 : -1)).map((q) => RIM[q]).join(' или ');
      return { oshibka: `В ${RIM[ch]} четверти ${f} ${sFn < 0 ? 'отрицателен' : 'положителен'}, а вы ввели ${tochno(v)}. Выберите ${nuzh} четверть или поменяйте знак.` };
    }
  } else {
    if (vn !== 0n && ((vn > 0n && sFn < 0) || (vn < 0n && sFn > 0))) {
      const nuzh = [1, 2, 3, 4].filter((q) => ZNAKI_CHETVERT[f][q - 1] === (vn > 0n ? 1 : -1)).map((q) => RIM[q]).join(' или ');
      return { oshibka: `В ${RIM[ch]} четверти ${f} ${sFn < 0 ? 'отрицателен' : 'положителен'}, а вы ввели ${tochno(v)}. Выберите ${nuzh} четверть или поменяйте знак.` };
    }
  }

  let sinR, cosR, tgR, ctgR;
  const shagi = [];
  const vRR = rrFromFrac(v);
  const v2 = umn(v, v);

  if (f === 'sin') {
    sinR = vRR;
    const cos2 = minus([1n, 1n], v2);
    cosR = rrSqrtFrac(cos2, sCos);
    tgR = rrDiv(sinR, cosR);
    ctgR = rrDiv(cosR, sinR);
    shagi.push(
      ['Находим cos² α', `Из главного тождества sin² α + cos² α = 1 получаем cos² α = 1 − (${rrFormat(sinR)})² = 1 − ${drobStr(v2)} = ${drobStr(cos2)}.`],
      ['Знак косинуса и cos α', `В ${RIM[ch]} четверти cos α ${sCos < 0 ? 'отрицателен' : 'положителен'}, значит cos α = ${rrFormat(cosR)}.`],
      ['Тангенс', tgR ? `tg α = sin α / cos α = (${rrFormat(sinR)}) / (${rrFormat(cosR)}) = ${rrFormat(tgR)}.` : 'cos α = 0, поэтому tg α не существует.'],
      ['Котангенс', ctgR ? `ctg α = cos α / sin α = (${rrFormat(cosR)}) / (${rrFormat(sinR)}) = ${rrFormat(ctgR)}.` : 'sin α = 0, поэтому ctg α не существует.'],
    );
  } else if (f === 'cos') {
    cosR = vRR;
    const sin2 = minus([1n, 1n], v2);
    sinR = rrSqrtFrac(sin2, sSin);
    tgR = rrDiv(sinR, cosR);
    ctgR = rrDiv(cosR, sinR);
    shagi.push(
      ['Находим sin² α', `Из главного тождества sin² α + cos² α = 1 получаем sin² α = 1 − (${rrFormat(cosR)})² = 1 − ${drobStr(v2)} = ${drobStr(sin2)}.`],
      ['Знак синуса и sin α', `В ${RIM[ch]} четверти sin α ${sSin < 0 ? 'отрицателен' : 'положителен'}, значит sin α = ${rrFormat(sinR)}.`],
      ['Тангенс', tgR ? `tg α = sin α / cos α = (${rrFormat(sinR)}) / (${rrFormat(cosR)}) = ${rrFormat(tgR)}.` : 'cos α = 0, поэтому tg α не существует.'],
      ['Котангенс', ctgR ? `ctg α = cos α / sin α = (${rrFormat(cosR)}) / (${rrFormat(sinR)}) = ${rrFormat(ctgR)}.` : 'sin α = 0, поэтому ctg α не существует.'],
    );
  } else if (f === 'tg') {
    tgR = vRR;
    const sum = plus([1n, 1n], v2);
    const cos2 = delit([1n, 1n], sum);
    cosR = rrSqrtFrac(cos2, sCos);
    sinR = rrMul(tgR, cosR);
    ctgR = vn === 0n ? null : rrFromFrac(delit([1n, 1n], v));
    shagi.push(
      ['Находим cos² α', `По следствию 1 + tg² α = 1 / cos² α получаем 1 + (${rrFormat(tgR)})² = ${drobStr(sum)}, значит cos² α = ${drobStr(cos2)}.`],
      ['Знак косинуса и cos α', `В ${RIM[ch]} четверти cos α ${sCos < 0 ? 'отрицателен' : 'положителен'}, значит cos α = ${rrFormat(cosR)}.`],
      ['Синус', `sin α = tg α · cos α = (${rrFormat(tgR)}) · (${rrFormat(cosR)}) = ${rrFormat(sinR)}.`],
      ['Котангенс', ctgR ? `ctg α = 1 / tg α = ${rrFormat(ctgR)}.` : 'tg α = 0, поэтому ctg α не существует.'],
    );
  } else {
    ctgR = vRR;
    const sum = plus([1n, 1n], v2);
    const sin2 = delit([1n, 1n], sum);
    sinR = rrSqrtFrac(sin2, sSin);
    cosR = rrMul(ctgR, sinR);
    tgR = vn === 0n ? null : rrFromFrac(delit([1n, 1n], v));
    shagi.push(
      ['Находим sin² α', `По следствию 1 + ctg² α = 1 / sin² α получаем 1 + (${rrFormat(ctgR)})² = ${drobStr(sum)}, значит sin² α = ${drobStr(sin2)}.`],
      ['Знак синуса и sin α', `В ${RIM[ch]} четверти sin α ${sSin < 0 ? 'отрицателен' : 'положителен'}, значит sin α = ${rrFormat(sinR)}.`],
      ['Косинус', `cos α = ctg α · sin α = (${rrFormat(ctgR)}) · (${rrFormat(sinR)}) = ${rrFormat(cosR)}.`],
      ['Тангенс', tgR ? `tg α = 1 / ctg α = ${rrFormat(tgR)}.` : 'ctg α = 0, поэтому tg α не существует.'],
    );
  }

  return {
    fn: f,
    val: vRR,
    chetvert: ch,
    rim: RIM[ch],
    sin: sinR,
    cos: cosR,
    tg: tgR,
    ctg: ctgR,
    sinT: rrFormat(sinR),
    cosT: rrFormat(cosR),
    tgT: rrFormat(tgR),
    ctgT: rrFormat(ctgR),
    shagi,
  };
}

const drobStr = ([a, b]) => (b === 1n ? `${a < 0n ? '−' : ''}${abs(a)}` : `${a < 0n ? '−' : ''}${abs(a)}/${b}`);

/** Набор всех тождеств для автоматической проверки на 20 случайных углах. */
export const TOZHDESTVA = [
  ['sin²α + cos²α = 1', (a) => Math.sin(a) ** 2 + Math.cos(a) ** 2 - 1],
  ['tg α = sin α / cos α', (a) => Math.tan(a) - Math.sin(a) / Math.cos(a)],
  ['ctg α = cos α / sin α', (a) => 1 / Math.tan(a) - Math.cos(a) / Math.sin(a)],
  ['tg α · ctg α = 1', (a) => Math.tan(a) * (1 / Math.tan(a)) - 1],
  ['1 + tg²α = 1 / cos²α', (a) => 1 + Math.tan(a) ** 2 - 1 / Math.cos(a) ** 2],
  ['1 + ctg²α = 1 / sin²α', (a) => 1 + (1 / Math.tan(a)) ** 2 - 1 / Math.sin(a) ** 2],
  ['sin(α + β)', (a, b) => Math.sin(a + b) - (Math.sin(a) * Math.cos(b) + Math.cos(a) * Math.sin(b))],
  ['sin(α − β)', (a, b) => Math.sin(a - b) - (Math.sin(a) * Math.cos(b) - Math.cos(a) * Math.sin(b))],
  ['cos(α + β)', (a, b) => Math.cos(a + b) - (Math.cos(a) * Math.cos(b) - Math.sin(a) * Math.sin(b))],
  ['cos(α − β)', (a, b) => Math.cos(a - b) - (Math.cos(a) * Math.cos(b) + Math.sin(a) * Math.sin(b))],
  ['tg(α + β)', (a, b) => Math.tan(a + b) - (Math.tan(a) + Math.tan(b)) / (1 - Math.tan(a) * Math.tan(b))],
  ['tg(α − β)', (a, b) => Math.tan(a - b) - (Math.tan(a) - Math.tan(b)) / (1 + Math.tan(a) * Math.tan(b))],
  ['sin 2α = 2 sin α cos α', (a) => Math.sin(2 * a) - 2 * Math.sin(a) * Math.cos(a)],
  ['cos 2α = cos²α − sin²α', (a) => Math.cos(2 * a) - (Math.cos(a) ** 2 - Math.sin(a) ** 2)],
  ['cos 2α = 2 cos²α − 1', (a) => Math.cos(2 * a) - (2 * Math.cos(a) ** 2 - 1)],
  ['cos 2α = 1 − 2 sin²α', (a) => Math.cos(2 * a) - (1 - 2 * Math.sin(a) ** 2)],
  ['tg 2α = 2 tg α / (1 − tg²α)', (a) => Math.tan(2 * a) - (2 * Math.tan(a)) / (1 - Math.tan(a) ** 2)],
  ['sin²α = (1 − cos 2α)/2', (a) => Math.sin(a) ** 2 - (1 - Math.cos(2 * a)) / 2],
  ['cos²α = (1 + cos 2α)/2', (a) => Math.cos(a) ** 2 - (1 + Math.cos(2 * a)) / 2],
  ['tg²α = (1 − cos 2α)/(1 + cos 2α)', (a) => Math.tan(a) ** 2 - (1 - Math.cos(2 * a)) / (1 + Math.cos(2 * a))],
  ['sin²(α/2) = (1 − cos α)/2', (a) => Math.sin(a / 2) ** 2 - (1 - Math.cos(a)) / 2],
  ['cos²(α/2) = (1 + cos α)/2', (a) => Math.cos(a / 2) ** 2 - (1 + Math.cos(a)) / 2],
  ['tg(α/2) = sin α / (1 + cos α)', (a) => Math.tan(a / 2) - Math.sin(a) / (1 + Math.cos(a))],
  ['tg(α/2) = (1 − cos α) / sin α', (a) => Math.tan(a / 2) - (1 - Math.cos(a)) / Math.sin(a)],
  ['sin α + sin β', (a, b) => Math.sin(a) + Math.sin(b) - 2 * Math.sin((a + b) / 2) * Math.cos((a - b) / 2)],
  ['sin α − sin β', (a, b) => Math.sin(a) - Math.sin(b) - 2 * Math.sin((a - b) / 2) * Math.cos((a + b) / 2)],
  ['cos α + cos β', (a, b) => Math.cos(a) + Math.cos(b) - 2 * Math.cos((a + b) / 2) * Math.cos((a - b) / 2)],
  ['cos α − cos β', (a, b) => Math.cos(a) - Math.cos(b) - (-2 * Math.sin((a + b) / 2) * Math.sin((a - b) / 2))],
  ['tg α + tg β', (a, b) => Math.tan(a) + Math.tan(b) - Math.sin(a + b) / (Math.cos(a) * Math.cos(b))],
  ['tg α − tg β', (a, b) => Math.tan(a) - Math.tan(b) - Math.sin(a - b) / (Math.cos(a) * Math.cos(b))],
  ['sin α sin β', (a, b) => Math.sin(a) * Math.sin(b) - (Math.cos(a - b) - Math.cos(a + b)) / 2],
  ['cos α cos β', (a, b) => Math.cos(a) * Math.cos(b) - (Math.cos(a - b) + Math.cos(a + b)) / 2],
  ['sin α cos β', (a, b) => Math.sin(a) * Math.cos(b) - (Math.sin(a - b) + Math.sin(a + b)) / 2],
];

/** SVG единичной окружности для веб-страницы (подробный, в верном масштабе, подписи не задевают линии). */
export function okruzhnostSvg(res) {
  const cx = 140;
  const cy = 140;
  const R = 90;
  const rad = (res.ugolDeg * Math.PI) / 180;
  const px = cx + R * Math.cos(rad);
  const py = cy - R * Math.sin(rad);
  const opRad = (res.deg * Math.PI) / 180;
  const ox = cx + R * Math.cos(opRad);
  const oy = cy - R * Math.sin(opRad);
  const arcR = 26;
  const startX = cx + arcR;
  const startY = cy;
  const endX = cx + arcR * Math.cos(rad);
  const endY = cy - arcR * Math.sin(rad);
  const large = res.ugolDeg > 180 ? 1 : 0;

  return `<svg viewBox="0 0 280 280" class="tf-krug" role="img" aria-label="Единичная окружность: угол ${res.degT} ${res.znak === '-' ? '−' : '+'} α в ${res.rim} четверти">
    <line x1="18" y1="${cy}" x2="262" y2="${cy}" stroke="#666" stroke-width="1.2"/>
    <line x1="${cx}" y1="262" x2="${cx}" y2="18" stroke="#666" stroke-width="1.2"/>
    <polygon points="266,${cy} 257,${cy - 4} 257,${cy + 4}" fill="#666"/>
    <polygon points="${cx},14 ${cx - 4},23 ${cx + 4},23" fill="#666"/>
    <text x="263" y="${cy + 16}" font-size="12" fill="#444" text-anchor="end">cos</text>
    <text x="${cx + 8}" y="22" font-size="12" fill="#444">sin</text>
    <text x="${cx + 48}" y="${cy - 54}" font-size="14" font-weight="700" fill="${res.chetvert === 1 ? '#b30062' : '#aaa'}" text-anchor="middle">I</text>
    <text x="${cx - 48}" y="${cy - 54}" font-size="14" font-weight="700" fill="${res.chetvert === 2 ? '#b30062' : '#aaa'}" text-anchor="middle">II</text>
    <text x="${cx - 48}" y="${cy + 62}" font-size="14" font-weight="700" fill="${res.chetvert === 3 ? '#b30062' : '#aaa'}" text-anchor="middle">III</text>
    <text x="${cx + 48}" y="${cy + 62}" font-size="14" font-weight="700" fill="${res.chetvert === 4 ? '#b30062' : '#aaa'}" text-anchor="middle">IV</text>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#121212" stroke-width="2"/>
    <path d="M ${startX.toFixed(1)} ${startY.toFixed(1)} A ${arcR} ${arcR} 0 ${large} 0 ${endX.toFixed(1)} ${endY.toFixed(1)}" fill="none" stroke="#b30062" stroke-width="2"/>
    <line x1="${cx}" y1="${cy}" x2="${ox.toFixed(1)}" y2="${oy.toFixed(1)}" stroke="#1f5fae" stroke-width="1.6" stroke-dasharray="4 3"/>
    <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${px.toFixed(1)}" y2="${cy}" stroke="#1d7a37" stroke-width="1.4" stroke-dasharray="3 3"/>
    <line x1="${cx}" y1="${cy}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#b30062" stroke-width="2.2"/>
    <circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="4" fill="#1f5fae"/>
    <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="#b30062"/>
    <text x="${(cx + (R + 24) * Math.cos(rad)).toFixed(1)}" y="${(cy - (R + 20) * Math.sin(rad) + 4).toFixed(1)}" font-size="12" font-weight="700" fill="#b30062" text-anchor="middle">${res.znak === '-' ? '−' : '+'}α</text>
    <text x="${cx + R + 10}" y="${cy - 6}" font-size="11" fill="#1f5fae">2π</text>
    <text x="${cx - 18}" y="${cy - R - 8}" font-size="11" fill="#1f5fae" text-anchor="middle">π/2</text>
    <text x="${cx - R - 10}" y="${cy - 6}" font-size="11" fill="#1f5fae" text-anchor="end">π</text>
    <text x="${cx + 20}" y="${cy + R + 16}" font-size="11" fill="#1f5fae" text-anchor="middle">3π/2</text>
  </svg>`;
}

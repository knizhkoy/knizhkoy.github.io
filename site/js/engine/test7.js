// Движок «Тесты 7 класс»: выбор предметов и тем, проверка ответов, отметка, расчётная сверка и контрольная для PDF.

export const PREDMETY = [
  {
    id: 'fiz',
    n: 'Физика',
    exportName: 'VOPROSY_FIZ',
    temy: [
      ['izmer', 'Измерения и строение вещества'],
      ['dvizh', 'Движение'],
      ['plotn', 'Масса и плотность'],
      ['sily', 'Силы'],
      ['davl', 'Давление'],
      ['rabota', 'Работа и энергия'],
    ],
  },
  {
    id: 'ist',
    n: 'История',
    exportName: 'VOPROSY_IST',
    temy: [
      ['otkr', 'Великие открытия'],
      ['ref', 'Реформация'],
      ['engfr', 'Англия и Франция XVI–XVII вв.'],
      ['rus', 'Россия XVI–XVII вв.'],
    ],
  },
  {
    id: 'bio',
    n: 'Биология',
    exportName: 'VOPROSY_BIO',
    temy: [
      ['sist', 'Систематика растений'],
      ['vodo', 'Водоросли'],
      ['mhi', 'Мхи и папоротники'],
      ['sem', 'Семенные растения'],
      ['bakg', 'Бактерии и грибы'],
    ],
  },
  {
    id: 'geo',
    n: 'География',
    exportName: 'VOPROSY_GEO',
    temy: [
      ['evr', 'Евразия и Африка'],
      ['am', 'Северная и Южная Америка'],
      ['avst', 'Австралия и Антарктида'],
      ['okean', 'Океаны и природа Земли'],
    ],
  },
  {
    id: 'alg',
    n: 'Алгебра',
    exportName: 'VOPROSY_ALG',
    temy: [
      ['vyr', 'Выражения и уравнения'],
      ['step', 'Степени'],
      ['fsu', 'Формулы сокращённого умножения'],
      ['lin', 'Линейная функция'],
      ['sis', 'Системы уравнений'],
    ],
  },
  {
    id: 'geom',
    n: 'Геометрия',
    exportName: 'VOPROSY_GEOM',
    temy: [
      ['ugly', 'Углы'],
      ['rav', 'Равенство треугольников'],
      ['par', 'Параллельные прямые'],
    ],
  },
  {
    id: 'rus',
    n: 'Русский язык',
    exportName: 'VOPROSY_RUS',
    temy: [
      ['prich', 'Причастие'],
      ['deep', 'Деепричастие'],
      ['nar', 'Наречие'],
      ['sluzh', 'Служебные части речи'],
    ],
  },
  {
    id: 'inf',
    n: 'Информатика',
    exportName: 'VOPROSY_INF',
    temy: [
      ['inf', 'Информация, кодирование, алгоритмы'],
    ],
  },
];

export const FORMULY_FIZ = [
  ['Цена деления шкалы', 'c = (b − a) : n', 'деление шкалы'],
  ['Скорость равномерного движения', 'v = s : t', 'м/с'],
  ['Средняя скорость', 'vср = sобщ : tобщ', 'м/с'],
  ['Плотность вещества', 'ρ = m : V', 'кг/м³'],
  ['Сила тяжести и вес', 'F = m · g;  P = m · g', 'Н'],
  ['Сила упругости (закон Гука)', 'F = k · x', 'Н'],
  ['Давление твёрдого тела', 'p = F : S', 'Па'],
  ['Давление столба жидкости', 'p = ρ · g · h', 'Па'],
  ['Архимедова сила', 'FА = ρ · g · V', 'Н'],
  ['Механическая работа', 'A = F · s', 'Дж'],
  ['Мощность', 'N = A : t', 'Вт'],
  ['Потенциальная и кинетическая энергия', 'Eп = m · g · h;  Eк = m · v² : 2', 'Дж'],
];

export const OTMETKI_SHKALA = [
  ['5 (отлично)', 'от 85 % верных ответов', 'например, 17–20 из 20 или 9–10 из 10'],
  ['4 (хорошо)', 'от 70 % до 84 %', 'например, 14–16 из 20 или 7–8 из 10'],
  ['3 (удовлетворительно)', 'от 50 % до 69 %', 'например, 10–13 из 20 или 5–6 из 10'],
  ['2 (нужно повторить)', 'меньше 50 %', 'например, 0–9 из 20 или 0–4 из 10'],
];

export const CHASTYE_OSHIBKI = [
  ['Физика', 'Перевод км/ч в м/с', 'Умножают на 3,6 вместо деления. Запомните: 36 км/ч = 10 м/с.'],
  ['Физика', 'Плотность в г/см³ и кг/м³', 'Забывают умножить на 1000. 1 г/см³ = 1000 кг/м³.'],
  ['Физика', 'Путают массу и вес', 'Масса измеряется в кг, а вес – это сила в ньютонах (Н).'],
  ['Физика', 'Площадь в см² вместо м²', '1 м² = 10 000 см², а не 100 см².'],
  ['Физика', 'Средняя скорость как среднее чисел', 'Нужно делить весь путь на всё время, а не складывать скорости пополам.'],
  ['Алгебра', 'Забывают 2ab в квадрате суммы', '(a + b)² = a² + 2ab + b², а не a² + b².'],
  ['Алгебра', 'Знак перед скобкой', '−(a − b) = −a + b: минус меняет знак у каждого слагаемого.'],
  ['Алгебра', 'Умножение степеней', 'a³ · a² = a⁵ (показатели складываются, а не умножаются).'],
  ['Алгебра', 'Степень произведения', '(2x)³ = 8x³, а не 2x³: в куб возводят и число.'],
  ['Алгебра', 'Перенос через знак «=»', 'При переносе слагаемого в другую часть знак меняется на противоположный.'],
];

const cache = new Map();

export function findPredmet(id) {
  return PREDMETY.find((p) => p.id === id) || PREDMETY[0];
}

export async function zagruzitPredmet(id) {
  const p = findPredmet(id);
  if (cache.has(p.id)) return cache.get(p.id);
  let mod;
  switch (p.id) {
    case 'fiz': mod = await import('./test7-fiz.js'); break;
    case 'ist': mod = await import('./test7-ist.js'); break;
    case 'bio': mod = await import('./test7-bio.js'); break;
    case 'geo': mod = await import('./test7-geo.js'); break;
    case 'alg': mod = await import('./test7-alg.js'); break;
    case 'geom': mod = await import('./test7-geom.js'); break;
    case 'rus': mod = await import('./test7-rus.js'); break;
    case 'inf': mod = await import('./test7-inf.js'); break;
    default: throw new Error(`Неизвестный предмет: ${id}`);
  }
  const list = mod[p.exportName];
  cache.set(p.id, list);
  return list;
}

export function peremesh(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function vzyatVoprosy(spisok, tema = 'vse', skolko = 10, rand = Math.random) {
  const pool = !tema || tema === 'vse' ? spisok : spisok.filter((q) => q.k === tema);
  const count = Math.min(Math.max(1, Number(skolko) || 10), pool.length);
  return peremesh(pool, rand).slice(0, count);
}

export function proveritOtvet(vopros, vybrano) {
  if (Array.isArray(vopros.o)) {
    const a = [...new Set(vybrano)].sort((x, y) => x - y);
    const b = [...vopros.o].sort((x, y) => x - y);
    return a.length === b.length && a.every((x, i) => x === b[i]);
  }
  return Number(vybrano) === vopros.o;
}

export function ocenkaPoVernym(verno, vsego) {
  if (!vsego || vsego <= 0) return 2;
  const dolya = verno / vsego;
  if (dolya >= 0.85) return 5;
  if (dolya >= 0.70) return 4;
  if (dolya >= 0.50) return 3;
  return 2;
}

export function slovoOtmetki(ball) {
  if (ball === 5) return 'Отлично! Тема усвоена уверенно.';
  if (ball === 4) return 'Хорошо! Осталось закрепить пару вопросов.';
  if (ball === 3) return 'Удовлетворительно. Разберите ошибки и попробуйте снова.';
  return 'Пока слабовато. Повторите правила и пройдите тест ещё раз.';
}

function sklon(n, f1, f2, f5) {
  const m = Math.abs(Math.trunc(n)) % 100;
  const k = m % 10;
  if (m >= 11 && m <= 19) return f5;
  if (k === 1) return f1;
  if (k >= 2 && k <= 4) return f2;
  return f5;
}

export const slovoVoprosov = (n) => `${n} ${sklon(n, 'вопрос', 'вопроса', 'вопросов')}`;
export const slovoVariantov = (n) => `${n} ${sklon(n, 'вариант', 'варианта', 'вариантов')}`;
export const slovoBalla = (n) => `${n} ${sklon(n, 'балл', 'балла', 'баллов')}`;

/** Проверка расчётных ответов движком (используется в автотестах). */
export function vychislitCalc(calc) {
  const { fn, args } = calc;
  switch (fn) {
    case 'add': return args[0] + args[1];
    case 'add3': return args[0] + args[1] + args[2];
    case 'sub': return args[0] - args[1];
    case 'mul': return args[0] * args[1];
    case 'mul3': return args[0] * args[1] * args[2];
    case 'div': return args[0] / args[1];
    case 'razn_div': return (args[0] - args[1]) / args[2];
    case 'pow': return Math.pow(args[0], args[1]);
    case 'ke': return (args[0] * args[1] * args[1]) / 2;
    case 'kpd': return (args[0] / args[1]) * 100;
    case 'expr_lin': return args[0] * args[1] + args[2];
    case 'bin': return parseInt(args[0], 2);
    default: throw new Error(`Неизвестная расчётная функция: ${fn}`);
  }
}

export function izvlechChislo(str) {
  const clean = String(str).replace(/[\s\u00a0]/g, '').replace('−', '-').replace(',', '.');
  const m = clean.match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : NaN;
}

export function proveritRaschet(calc) {
  const got = vychislitCalc(calc);
  const exp = izvlechChislo(calc.ans);
  return Number.isFinite(exp) && Math.abs(got - exp) < 1e-6;
}

/* ---------- Контрольная работа для PDF (listyPdf) ---------- */
function wrapText(text, maxChars) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

const BUKVY = ['А', 'Б', 'В', 'Г'];

/** Безопасная замена редких символов для PT Sans в PDF. */
function pdfSafe(s) {
  return String(s)
    .replace(/<[^>]+>/g, '')
    .replace(/\u2014/g, '–')
    .replace(/⊥/g, 'перпенд.')
    .replace(/∥/g, 'паралл.')
    .replace(/△/g, 'треуг.')
    .replace(/‰/g, 'промилле');
}

function makeLine(x1, y1, x2, y2, lw = 0.25, c = '#444444') {
  return { d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw };
}

function makeRect(x, y, w, h, fill = 'none', lw = 0.3, stroke = '#222222') {
  return { d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, ...(lw ? { stroke, lw } : {}) };
}

export function sobratKontrolnuyu(spisok, { predmetNazv, temaNazv, skolko = 10, varianty = 2, rand = Math.random } = {}) {
  const nVar = Math.min(4, Math.max(1, Number(varianty) || 2));
  const pages = [];
  const allKeys = [];
  // Вопросы в вариантах не повторяются, пока их хватает в теме.
  const naVariant = Math.min(spisok.length, Math.max(1, Number(skolko) || 10));
  let zapas = [];

  for (let vi = 1; vi <= nVar; vi++) {
    if (zapas.length < naVariant) zapas = peremesh(spisok, rand);
    const qs = zapas.splice(0, naVariant);
    const elems = [];
    elems.push({ t: `Контрольная работа: ${pdfSafe(predmetNazv)}`, x: 105, y: 16, size: 6.2, zhirno: true });
    elems.push({ t: `Вариант ${vi} | ${pdfSafe(temaNazv)}`, x: 105, y: 23, size: 4.1, c: '#444444' });
    elems.push({ t: 'Фамилия, имя: _________________________________  Класс: 7___  Дата: __________', x: 14, y: 31, size: 3.8, sleva: true });

    let y = 39;
    const keys = [];
    qs.forEach((item, idx) => {
      const qLine = `${idx + 1}. ${pdfSafe(item.fraza ? `${item.fraza} ${item.q}` : item.q)}`;
      const wrapped = wrapText(qLine, 86);
      if (y + wrapped.length * 5.3 + 12 > 282) {
        pages.push(elems.splice(0, elems.length));
        y = 18;
        elems.push({ t: `${pdfSafe(predmetNazv)}, вариант ${vi} (продолжение)`, x: 14, y: 12, size: 3.8, sleva: true, c: '#555555' });
      }
      for (const ln of wrapped) {
        elems.push({ t: ln, x: 14, y, size: 4.4, sleva: true, zhirno: true });
        y += 5.3;
      }
      // Варианты по два в строку
      const opts = item.v.map((t, oi) => `${BUKVY[oi]}) ${pdfSafe(t)}`);
      for (let oi = 0; oi < opts.length; oi += 2) {
        const left = wrapText(opts[oi], 42);
        const right = opts[oi + 1] ? wrapText(opts[oi + 1], 42) : [];
        const rows = Math.max(left.length, right.length);
        for (let r = 0; r < rows; r++) {
          if (left[r]) elems.push({ t: left[r], x: 18, y, size: 4.1, sleva: true });
          if (right[r]) elems.push({ t: right[r], x: 108, y, size: 4.1, sleva: true });
          y += 4.9;
        }
      }
      y += 2.6;
      keys.push(`${idx + 1}–${BUKVY[item.o]}`);
    });
    allKeys.push({ vi, keys });
    pages.push(elems);
  }

  // Бланк ответов
  const blank = [];
  blank.push({ t: `Бланк ответов: ${pdfSafe(predmetNazv)}`, x: 105, y: 18, size: 6.2, zhirno: true });
  blank.push({ t: 'Фамилия, имя: _______________________________  Класс: 7___  Вариант: ___', x: 14, y: 28, size: 4, sleva: true });
  const count = allKeys[0]?.keys.length || 10;
  let by = 40;
  blank.push(makeRect(14, by, 182, 8, '#ffe27a', 0.35));
  blank.push({ t: '№', x: 24, y: by + 5.5, size: 3.8, zhirno: true });
  BUKVY.forEach((b, i) => blank.push({ t: b, x: 52 + i * 32, y: by + 5.5, size: 3.8, zhirno: true }));
  by += 8;
  for (let i = 1; i <= count; i++) {
    if (by > 274) break;
    blank.push(makeRect(14, by, 182, 8, i % 2 === 0 ? '#f6f3e8' : 'none', 0.25, '#666666'));
    blank.push({ t: String(i), x: 24, y: by + 5.5, size: 3.7 });
    for (let j = 0; j < 4; j++) blank.push(makeRect(46 + j * 32, by + 1.5, 12, 5, 'none', 0.25, '#333333'));
    by += 8;
  }
  pages.push(blank);

  // Лист ключей для учителя
  const keyPage = [];
  keyPage.push({ t: `Ответы для учителя: ${pdfSafe(predmetNazv)}`, x: 105, y: 18, size: 6.2, zhirno: true, c: '#b30062' });
  keyPage.push({ t: pdfSafe(temaNazv), x: 105, y: 25, size: 4, c: '#444444' });
  let ky = 38;
  for (const { vi, keys } of allKeys) {
    keyPage.push({ t: `Вариант ${vi}:`, x: 14, y: ky, size: 4.6, sleva: true, zhirno: true, c: '#b30062' });
    ky += 6.5;
    for (const ln of wrapText(keys.join(',  '), 72)) {
      keyPage.push({ t: ln, x: 14, y: ky, size: 4.2, sleva: true });
      ky += 5.8;
    }
    ky += 5;
  }
  pages.push(keyPage);

  return pages;
}

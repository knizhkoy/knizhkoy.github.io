// Движок тренажёра ВПР по математике 5 класс (структура 2027 года). Без DOM.
import { BANK } from './vprma5-zadachi.js';

export { BANK };

export const SPEC = [
  { nomer: 1, part: 1, points: 1, level: 'Б', topic: 'Обыкновенные дроби', opisanie: 'Сложение, вычитание дробей и нахождение части числа' },
  { nomer: 2, part: 1, points: 1, level: 'Б', topic: 'Текстовые задачи на дроби', opisanie: 'Нахождение части от числа и числа по его части' },
  { nomer: 3, part: 1, points: 1, level: 'Б', topic: 'Порядок действий', opisanie: 'Вычисления с натуральными числами и скобками' },
  { nomer: 4, part: 1, points: 2, level: 'Б', topic: 'Чтение таблиц и диаграмм', opisanie: 'Извлечение и сравнение данных (2 пункта по 1 баллу)' },
  { nomer: 5, part: 1, points: 1, level: 'Б', topic: 'Периметр и площадь', opisanie: 'Прямоугольник, квадрат, фигуры на клетчатой бумаге' },
  { nomer: 6, part: 1, points: 1, level: 'Б', topic: 'Координатная прямая', opisanie: 'Определение координаты точки по цене деления' },
  { nomer: 7, part: 1, points: 1, level: 'Б', topic: 'Задачи на движение и покупки', opisanie: 'Связь скорости, времени, пути и стоимости покупки' },
  { nomer: 8, part: 1, points: 1, level: 'Б', topic: 'Объём куба и параллелепипеда', opisanie: 'Вычисление объёма по трём измерениям' },
  { nomer: 9, part: 1, points: 1, level: 'Б', topic: 'Вычисления и уравнения', opisanie: 'Деление с остатком, удобный счёт, простые уравнения' },
  { nomer: 10, part: 1, points: 1, level: 'Б', topic: 'Сравнение и прикидка дробей', opisanie: 'Сравнение, перевод и округление дробей' },
  { nomer: 11, part: 1, points: 1, level: 'П', topic: 'Логические задачи и перебор', opisanie: 'Подсчёт вариантов и задачи на рассуждение' },
  { nomer: 12, part: 2, points: 2, level: 'Б', topic: 'Текстовые задачи (часть 2)', opisanie: 'Полное решение задач на движение, работу и покупки' },
  { nomer: 13, part: 2, points: 2, level: 'Б', topic: 'Вычисления по действиям', opisanie: 'Выражения в 3–4 действия с записью шагов' },
  { nomer: 14, part: 2, points: 2, level: 'Б', topic: 'Единицы измерения', opisanie: 'Перевод длины, массы, объёма и времени' },
  { nomer: 15, part: 2, points: 2, level: 'Б', topic: 'Составные фигуры (площадь и периметр)', opisanie: 'Полное решение для фигуры с вырезанным углом' },
  { nomer: 16, part: 2, points: 2, level: 'П', topic: 'Сложные задачи на дроби', opisanie: 'Многошаговые задачи на доли и остаток' },
  { nomer: 17, part: 2, points: 2, level: 'П', topic: 'Задачи на смекалку и зависимости', opisanie: 'Нестандартные задачи с записью рассуждений' },
];

export const MAX_BALLOV = 24;
export const VREMYA_MIN = 90;
// Верхние границы отметок «2», «3», «4», «5»
export const SCALE = [6, 12, 18, 24];

export const PLAN_6_NEDEL = [
  ['Неделя 1', 'Обыкновенные дроби (№1, №2, №10): сложение, вычитание, сравнение и части числа.'],
  ['Неделя 2', 'Натуральные числа (№3, №9, №13): порядок действий, деление с остатком, удобный счёт.'],
  ['Неделя 3', 'Таблицы, диаграммы и координатная прямая (№4, №6, №14): чтение данных и перевод единиц.'],
  ['Неделя 4', 'Наглядная геометрия (№5, №8, №15): периметр, площадь составных фигур и объём параллелепипеда.'],
  ['Неделя 5', 'Текстовые и логические задачи (№7, №11, №12, №16, №17): движение, работа, покупки и смекалка.'],
  ['Неделя 6', 'Два полных пробных варианта с таймером (по 90 минут) и разбор оставшихся ошибок.'],
];

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const sklonenie = (n, one, two, five) => {
  const k = Math.abs(Math.trunc(n)) % 100;
  const r = k % 10;
  if (k >= 11 && k <= 19) return `${n} ${five}`;
  if (r === 1) return `${n} ${one}`;
  if (r >= 2 && r <= 4) return `${n} ${two}`;
  return `${n} ${five}`;
};

export const sklonenieBall = (n) => sklonenie(n, 'балл', 'балла', 'баллов');

export const ocenkaPoBallam = (n) => {
  if (!Number.isFinite(n) || n < 0 || n > MAX_BALLOV) throw new Error('Неверное число баллов');
  const k = Math.round(n);
  for (let i = 0; i < SCALE.length; i++) if (k <= SCALE[i]) return i + 2;
  return 5;
};

export const summaBallov = (scores, tasks) => tasks.reduce((s, t, i) => {
  const v = Number(scores[i]);
  if (!Number.isFinite(v)) return s;
  return s + Math.max(0, Math.min(t.points, Math.round(v)));
}, 0);

/** Нормализация ответа: пробелы, регистр, ё→е, запятая/точка, двоеточие во времени. */
export const normOtvet = (x) => String(x ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/[.!]+$/g, '')
  .replace(/,/g, '.')
  .replace(/\s*:\s*/g, ':')
  .replace(/\s*\/\s*/g, '/')
  .replace(/(\d)\s+(?=\d)/g, '$1')
  .replace(/\s+/g, ' ');

const parseFraction = (s) => {
  const m = String(s).match(/^(-?\d+)\/(\d+)$/);
  if (!m) return null;
  const num = Number(m[1]);
  const den = Number(m[2]);
  if (!den) return null;
  return [num, den];
};

const ravnyZnacheniya = (userRaw, rightRaw) => {
  const u = normOtvet(userRaw);
  const r = normOtvet(rightRaw);
  if (!u) return false;
  if (u === r) return true;
  // Проверка равенства обыкновенных дробей (например, 2/4 и 1/2)
  const fu = parseFraction(u);
  const fr = parseFraction(r);
  if (fu && fr) return fu[0] * fr[1] === fr[0] * fu[1];
  // Проверка равенства чисел (например, 0.5 и 0,50)
  if (/^-?\d+(\.\d+)?$/.test(u) && /^-?\d+(\.\d+)?$/.test(r)) {
    return Math.abs(Number(u) - Number(r)) < 1e-9;
  }
  return false;
};

/** Проверка задания части 1 (автоматическая). Для части 2 возвращает null (проверка по критериям). */
export const proveritZadanie = (task, userValue) => {
  if (task.part === 2) return null;
  if (Array.isArray(task.otvet)) {
    const arr = Array.isArray(userValue) ? userValue : String(userValue ?? '').split(/[;\n]+/);
    let pts = 0;
    for (let i = 0; i < task.otvet.length; i++) {
      if (ravnyZnacheniya(arr[i] ?? '', task.otvet[i])) pts += 1;
    }
    return Math.min(task.points, pts);
  }
  return ravnyZnacheniya(userValue, task.otvet) ? task.points : 0;
};

/** Форматирование текста с настоящей дробной чертой на экране. */
export const formatTextHtml = (text) => esc(text).replace(/(^|\D)(\d{1,3})\/(\d{1,3})(?!\d)/g,
  '$1<span class="vprma5-drob"><span>$2</span><span>$3</span></span>');

/** Точный SVG-чертёж для заданий №5, 6, 8, 15. */
export function risovatFiguruSvg(fig) {
  if (!fig) return '';
  if (fig.tip === 'rect') {
    const { a, b, edin = 'см' } = fig;
    const scale = Math.min(180 / Math.max(a, b), 22);
    const w = Math.round(a * scale);
    const h = Math.round(b * scale);
    const W = w + 70;
    const H = h + 56;
    const x0 = 24;
    const y0 = 18;
    const labelB = a === b ? '' : `<text x="${x0 + w + 8}" y="${y0 + h / 2 + 5}" font-size="13" fill="#222">${b} ${esc(edin)}</text>`;
    return `<svg class="vprma5-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Прямоугольник ${a} на ${b} ${esc(edin)}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#fff3c9" stroke="#222" stroke-width="2"/><text x="${x0 + w / 2}" y="${y0 + h + 18}" font-size="13" text-anchor="middle" fill="#222">${a} ${esc(edin)}</text>${labelB}</svg>`;
  }
  if (fig.tip === 'lshape') {
    const { W: cwAll, H: chAll, cw, ch } = fig;
    const k = Math.min(200 / cwAll, 140 / chAll, 24);
    const x0 = 26;
    const y0 = 16;
    let grid = '';
    for (let x = 0; x <= cwAll; x++) grid += `<line x1="${x0 + x * k}" y1="${y0}" x2="${x0 + x * k}" y2="${y0 + chAll * k}" stroke="#c6d4e3" stroke-width="0.8"/>`;
    for (let y = 0; y <= chAll; y++) grid += `<line x1="${x0}" y1="${y0 + y * k}" x2="${x0 + cwAll * k}" y2="${y0 + y * k}" stroke="#c6d4e3" stroke-width="0.8"/>`;
    const pts = [
      [0, 0],
      [cwAll - cw, 0],
      [cwAll - cw, ch],
      [cwAll, ch],
      [cwAll, chAll],
      [0, chAll],
    ].map(([px, py]) => `${x0 + px * k},${y0 + py * k}`).join(' ');
    const sw = cwAll * k + 56;
    const sh = chAll * k + 40;
    return `<svg class="vprma5-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sw} ${sh}" role="img" aria-label="Составная фигура ${cwAll} на ${chAll} без угла ${cw} на ${ch}">${grid}<polygon points="${pts}" fill="#cfe3ff" fill-opacity="0.72" stroke="#222" stroke-width="2"/><text x="${x0 + (cwAll * k) / 2}" y="${y0 + chAll * k + 18}" font-size="12" text-anchor="middle" fill="#222">${cwAll}</text><text x="${x0 - 8}" y="${y0 + (chAll * k) / 2 + 4}" font-size="12" text-anchor="end" fill="#222">${chAll}</text></svg>`;
  }
  if (fig.tip === 'ray') {
    const { start, end, step, val, lbl } = fig;
    const n = Math.round((end - start) / step);
    const x0 = 24;
    const x1 = 316;
    const dx = (x1 - x0) / n;
    let ticks = '';
    for (let i = 0; i <= n; i++) {
      const tx = x0 + i * dx;
      ticks += `<line x1="${tx}" y1="30" x2="${tx}" y2="42" stroke="#222" stroke-width="1.5"/>`;
      if (i === 0 || i === 1 || i === n) {
        ticks += `<text x="${tx}" y="58" font-size="12" text-anchor="middle" fill="#222">${start + i * step}</text>`;
      }
    }
    const px = x0 + ((val - start) / step) * dx;
    return `<svg class="vprma5-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 70" role="img" aria-label="Координатная прямая с точкой ${esc(lbl)}"><line x1="14" y1="36" x2="328" y2="36" stroke="#222" stroke-width="2"/><polyline points="322,31 330,36 322,41" fill="none" stroke="#222" stroke-width="2"/>${ticks}<circle cx="${px}" cy="36" r="5" fill="#b30062"/><text x="${px}" y="22" font-size="14" font-weight="700" text-anchor="middle" fill="#b30062">${esc(lbl)}</text></svg>`;
  }
  if (fig.tip === 'box') {
    const { a, b, c } = fig;
    const dx = 40;
    const dy = 24;
    const w = 110;
    const h = 68;
    const x0 = 32;
    const y0 = 44;
    return `<svg class="vprma5-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 135" role="img" aria-label="Параллелепипед ${a} на ${b} на ${c} см"><polygon points="${x0},${y0} ${x0 + dx},${y0 - dy} ${x0 + w + dx},${y0 - dy} ${x0 + w},${y0}" fill="#ffe27a" stroke="#222" stroke-width="1.6"/><polygon points="${x0 + w},${y0} ${x0 + w + dx},${y0 - dy} ${x0 + w + dx},${y0 + h - dy} ${x0 + w},${y0 + h}" fill="#d8e9fa" stroke="#222" stroke-width="1.6"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#fff3c9" stroke="#222" stroke-width="1.8"/><text x="${x0 + w / 2}" y="${y0 + h + 17}" font-size="12" text-anchor="middle" fill="#222">${a} см</text><text x="${x0 + w + dx + 8}" y="${y0 + h / 2 - 4}" font-size="12" fill="#222">${c} см</text><text x="${x0 + w + dx / 2 + 12}" y="${y0 + h - dy / 2 + 14}" font-size="12" fill="#222">${b} см</text></svg>`;
  }
  return '';
}

const prng = (seed) => {
  let s = (Number(seed) || 1) >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Собрать один полный вариант из 17 заданий (ровно 24 балла). */
export function sobratVariant(seed = 1) {
  const rnd = prng(seed);
  const zadaniya = [];
  for (let n = 1; n <= 17; n++) {
    const pool = BANK[String(n)];
    const idx = Math.floor(rnd() * pool.length);
    zadaniya.push(pool[idx]);
  }
  return {
    nomer: seed,
    nazvanie: `Вариант ${seed}`,
    zadaniya,
    max: MAX_BALLOV,
  };
}

/** 8 готовых вариантов, сдвинутых по банку так, чтобы охватить максимум разных задач. */
export const VARIANTY_8 = Array.from({ length: 8 }, (_, v) => ({
  nomer: v + 1,
  nazvanie: `Вариант ${v + 1}`,
  zadaniya: Array.from({ length: 17 }, (_, i) => {
    const pool = BANK[String(i + 1)];
    return pool[(v * 3 + i * 2) % pool.length];
  }),
  max: MAX_BALLOV,
}));

export const izBanka = (nomer) => BANK[String(nomer)] ?? [];
export const dostupnyeNomera = () => SPEC.map((s) => s.nomer);

/** Составить список слабых тем и план по дням до выбранной даты работы. */
export function razborOshibok(oshibkiNomera, dneyDoRaboty) {
  const uniq = [...new Set(oshibkiNomera.map(Number).filter((n) => n >= 1 && n <= 17))].sort((a, b) => a - b);
  const temy = uniq.map((n) => SPEC[n - 1]);
  const dney = Math.max(1, Math.min(90, Math.round(Number(dneyDoRaboty) || 7)));
  const plan = [];
  if (!temy.length) {
    plan.push({ den: 1, tekst: 'Повторите памятку по дробям и формулам площади, затем решите ещё один вариант.' });
    return { temy, plan };
  }
  for (let d = 0; d < Math.min(dney, 14); d++) {
    const t = temy[d % temy.length];
    const den = d + 1;
    plan.push({
      den,
      tekst: `№${t.nomer} – ${t.topic}: решите 3 задания подряд в тренажёре и запишите правило в тетрадь.`,
    });
  }
  return { temy, plan };
}

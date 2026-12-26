// Счёт оценок: средний балл (с весом и без), что получить дальше, шкала для теста, годовая оценка. Всё в целых числах: балл – дробь сумма/вес.

/** «5 4 4 3», «5, 4(2), 3», «544» → [{ o: 5, v: 1 }, …]. Лишнее возвращается в nepon. */
export function razobrat(stroka, max = 5) {
  const spisok = []; const nepon = [];
  const chisto = String(stroka ?? '').replace(/[×xх*]/gi, '*').replace(/\s*\*\s*/g, '*').replace(/\s*\(\s*(\d+)\s*\)/g, '*$1');
  for (const s of chisto.split(/[\s,;/+]+/).filter(Boolean)) {
    const m = s.match(/^(\d+)(?:\*(\d{1,2}))?[-−–]?$/);
    if (!m) { nepon.push(s); continue; }
    const v = m[2] === undefined ? 1 : +m[2];
    // Без пробелов «544» – это три оценки, а при шкале до 10 «10» – одна.
    const cifry = max >= 10 && +m[1] <= max ? [m[1]] : [...m[1]];
    if (v < 1 || cifry.some((c) => +c < 1 || +c > max)) { nepon.push(s); continue; }
    cifry.forEach((c) => spisok.push({ o: +c, v }));
  }
  return { spisok, nepon };
}
export const vStroku = (spisok) => spisok.map(({ o, v }) => (v === 1 ? `${o}` : `${o}(${v})`)).join(' ');

export function sredniy(spisok) {
  const ves = spisok.reduce((n, q) => n + q.v, 0); const summa = spisok.reduce((n, q) => n + q.o * q.v, 0);
  return { ves, summa, ball: ves ? summa / ves : 0 };
}
/** 4.25 → «4,25»; ровные без хвоста. Округление честное: 4.495 не превращается в 4,50 молча – знаков два, вниз не режем. */
export const zapis = (n, z = 2) => { const s = (Math.round((n + 1e-9) * 10 ** z) / 10 ** z).toFixed(z); return s.replace(/0+$/, '').replace(/\.$/, '').replace('.', ','); };
/** Порог 4,5 хранится сотыми: 50 – «от половины». Выходит оценка: целая часть или на одну больше. */
export function vyhodit({ summa, ves }, porog = 50) {
  if (!ves) return null;
  const cel = Math.floor(summa / ves); return (summa - cel * ves) * 100 >= porog * ves ? cel + 1 : cel;
}
const nuzhno = (cel, porog) => cel - 1 + porog / 100;

/**
 * Сколько оценок stavka с весом v получить подряд, чтобы вышла цель. 0 – уже выходит, null – так не получится.
 */
export function skolkoNado(tek, cel, stavka, porog = 50, v = 1) {
  const p = (cel - 1) * 100 + porog; // цель в сотых
  const ne = p * tek.ves - 100 * tek.summa; // сколько не хватает
  if (ne <= 0 && tek.ves) return 0;
  const shag = (100 * stavka - p) * v;
  if (shag <= 0) return null;
  return Math.max(tek.ves ? 0 : 1, Math.ceil(ne / shag));
}
/** Сколько оценок stavka ещё можно получить, чтобы цель не потерять. Infinity – сколько угодно, null – цели уже нет. */
export function zapas(tek, cel, stavka, porog = 50, v = 1) {
  const p = (cel - 1) * 100 + porog; const est = 100 * tek.summa - p * tek.ves;
  if (!tek.ves || est < 0) return null;
  const poterya = (p - 100 * stavka) * v;
  return poterya <= 0 ? Infinity : Math.floor(est / poterya);
}
/** Что изменится, если исправить одну оценку на lushe (плохая заменяется новой). */
export function ispravit(spisok, lushe = 5) {
  const vidno = new Set(); const out = [];
  for (const [i, q] of spisok.entries()) {
    const k = `${q.o}/${q.v}`; if (q.o >= lushe || vidno.has(k)) continue; vidno.add(k);
    out.push({ ...q, na: lushe, ...sredniy(spisok.map((x, j) => (i === j ? { o: lushe, v: x.v } : x))) });
  }
  return out.sort((a, b) => b.ball - a.ball);
}
/** Решение словами для тетради. */
export function reshenie(spisok) {
  const { ves, summa, ball } = sredniy(spisok); const s_vesom = spisok.some((q) => q.v !== 1);
  if (!ves) return [];
  const chast = spisok.map((q) => (s_vesom ? `${q.o} · ${q.v}` : `${q.o}`)).join(' + ');
  return [s_vesom ? `Каждую оценку умножаем на её вес и складываем: ${chast} = ${summa}` : `Складываем оценки: ${chast} = ${summa}`,
    s_vesom ? `Складываем веса: ${spisok.map((q) => q.v).join(' + ')} = ${ves}` : `Считаем, сколько оценок: ${ves}`,
    `Делим: ${summa} : ${ves} ${Math.abs(Math.round(ball * 100) / 100 - ball) < 1e-9 ? '=' : '≈'} ${zapis(ball)}`];
}

export const SHKALY = { strogaya: [95, 80, 60], obychnaya: [90, 70, 50], myagkaya: [85, 65, 45], tret: [80, 60, 40] };
/** Отметка за тест: верных из n, пороги в процентах для 5, 4 и 3. */
export function otmetka(vernyh, n, [p5, p4, p3]) { const d = vernyh * 100; return d >= p5 * n ? 5 : d >= p4 * n ? 4 : d >= p3 * n ? 3 : 2; }
/** Шкала для теста из n вопросов: [[5, от, до], [4, …], [3, …], [2, …]]; пустой отрезок – null. */
export function shkala(n, porogi) {
  const out = []; let verh = n;
  for (const [o, p] of [[5, porogi[0]], [4, porogi[1]], [3, porogi[2]]]) { const ot = Math.ceil((p * n) / 100 - 1e-9); out.push([o, ot <= verh ? ot : null, ot <= verh ? verh : null]); verh = Math.min(verh, ot - 1); }
  out.push([2, verh >= 0 ? 0 : null, verh >= 0 ? verh : null]); return out;
}
export const porogiVerny = (p) => p.length === 3 && p.every((x) => Number.isInteger(x) && x > 0 && x <= 100) && p[0] > p[1] && p[1] > p[2];

/** Склонение: 1 пятёрка, 2 пятёрки, 5 пятёрок. */
const SLOVA = { 5: ['пятёрка', 'пятёрки', 'пятёрок'], 4: ['четвёрка', 'четвёрки', 'четвёрок'], 3: ['тройка', 'тройки', 'троек'], 2: ['двойка', 'двойки', 'двоек'], 1: ['единица', 'единицы', 'единиц'] };
export const forma = (n, [a, b, c]) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
/** vin – «получить пятёрку», а не «пятёрка». */
export const shtuk = (n, o, vin = false) => `${n} ${n % 10 === 1 && n % 100 !== 11 && vin ? SLOVA[o][0].replace(/а$/, 'у') : forma(n, SLOVA[o])}`;
export const NAZV = { 5: 'пятёрка', 4: 'четвёрка', 3: 'тройка', 2: 'двойка' };
export const porogSlovom = (cel, porog) => zapis(nuzhno(cel, porog));

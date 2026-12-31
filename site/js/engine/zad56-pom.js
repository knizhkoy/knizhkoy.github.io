// Помощники для банков сюжетов 5 и 6 классов.
import { fmt, fmtDec, pick, pickTwo, rat, ri, rToNum, rToStr, skl } from './zad56-slova.js';

export { fmt, pick, rat, ri, rToStr };

export const NB = '\u00a0';

const LUDI = [
  ['Коля', 'Коли', 'Коле', true],
  ['Петя', 'Пети', 'Пете', true],
  ['Миша', 'Миши', 'Мише', true],
  ['Игорь', 'Игоря', 'Игорю', true],
  ['Лена', 'Лены', 'Лене', false],
  ['Оля', 'Оли', 'Оле', false],
  ['Катя', 'Кати', 'Кате', false],
  ['Света', 'Светы', 'Свете', false],
].map(([i, r, d, m]) => ({ i, r, d, m }));

export const imya = (rng) => pick(rng, LUDI);
export const dvoe = (rng) => pickTwo(rng, LUDI);
/** Форма слова по роду: rod(кто, 'купил', 'купила'). */
export const rod = (kto, m, zh) => (kto.m ? m : zh);

/** Число с запятой и разрядами. */
export const n = (x) => fmtDec(x, 3);
/** Число с единицей: u(5, 'км'). */
export const u = (x, ed) => `${n(x)}${NB}${ed}`;
/** Число с существительным: sl(2, ['книга', 'книги', 'книг']). */
export const sl = (x, f) => `${fmt(x)}${NB}${skl(x, f)}`;
/** Число в скобках, если отрицательное. */
export const sk = (x) => (x < 0 ? `(${n(x)})` : n(x));
/** Убирает хвосты двоичной арифметики. */
export const okr = (x) => Math.round(x * 10000) / 10000;

export const CHAS = ['час', 'часа', 'часов'];
export const MINUT = ['минуту', 'минуты', 'минут'];
export const DEN = ['день', 'дня', 'дней'];
export const RAZ = ['раз', 'раза', 'раз'];

/** Смешанное число из дроби: 8/5 -> «1 3/5». */
export function smesh(r) {
  const [a, b] = r;
  if (b === 1n || (a < b && -a < b)) return rToStr(r);
  const abs = a < 0n ? -a : a;
  return `${a < 0n ? '−' : ''}${abs / b}${NB}${abs % b}/${b}`;
}

/**
 * Собирает задачу. otv – число или точная дробь [BigInt, BigInt]; full – своя запись ответа;
 * sh – действия без номеров; kr – краткая запись.
 */
export function zd({
  usl, kr, pod, sh, otv, ed = '', full, svg = 'otrezki', m = ['', ''], razm = null, sp2 = '', pribl = false,
}) {
  const drob = Array.isArray(otv);
  const chislo = drob ? rToNum(otv) : okr(otv);
  const zapis = drob ? smesh(otv) : n(chislo);
  return {
    uslovie: usl,
    kratkaya: kr,
    podskazka: pod,
    shagi: sh.map((s, i) => `${i + 1}) ${s}`),
    sposob2: sp2,
    otvet: chislo,
    otvetRat: drob ? otv : rat(Math.round(chislo * 10000), 10000),
    otvetPolnyy: full ?? `${pribl ? `≈${NB}` : ''}${zapis}${ed ? `${ed === '%' ? '' : NB}${ed}` : ''}`,
    priblizitelno: pribl,
    ed,
    svgTip: svg,
    svgMetki: m,
    svgRazm: razm,
  };
}

/** Делает из двенадцати функций тему с постоянными номерами сюжетов. */
export const tema = (prefiks, vid, spisok) => spisok.map((make, i) => ({ id: `${prefiks}-${i + 1}`, vid, ed: '', make }));

/** k чисел со средним ровно avg и разбросом не больше d. */
export function vokrug(rng, avg, k, d) {
  for (;;) {
    const a = Array.from({ length: k - 1 }, () => avg + ri(rng, -d, d));
    const posl = avg * k - a.reduce((s, x) => s + x, 0);
    if (Math.abs(posl - avg) <= d && new Set([...a, posl]).size > 1) return [...a, posl];
  }
}

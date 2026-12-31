// Темы контрольных работ 9 класса и общие мелочи генераторов. Числа, формулы и проверка ответа – из konr78-util.js.
import { fmt } from './konr78-util.js';

export const PREDMETY = [
  { k: 'algebra', n: 'Алгебра' },
  { k: 'geom', n: 'Геометрия' },
  { k: 'fizika', n: 'Физика' },
];

export const TEMY = [
  { k: 'alg-urav', p: 'algebra', n: 'Квадратные и биквадратные уравнения', kor: 'Уравнения' },
  { k: 'alg-drob', p: 'algebra', n: 'Дробно-рациональные уравнения', kor: 'Дробные уравнения' },
  { k: 'alg-sys', p: 'algebra', n: 'Системы уравнений', kor: 'Системы' },
  { k: 'alg-nerav', p: 'algebra', n: 'Неравенства и системы неравенств', kor: 'Неравенства' },
  { k: 'alg-funk', p: 'algebra', n: 'Функции и их свойства', kor: 'Функции' },
  { k: 'alg-prog', p: 'algebra', n: 'Арифметическая и геометрическая прогрессии', kor: 'Прогрессии' },
  { k: 'alg-h1', p: 'algebra', n: 'Полугодовая контрольная', kor: 'Полугодие' },
  { k: 'alg-god', p: 'algebra', n: 'Итоговая контрольная', kor: 'Итоговая' },
  { k: 'geo-sin', p: 'geom', n: 'Теоремы синусов и косинусов', kor: 'Синусы и косинусы' },
  { k: 'geo-vek', p: 'geom', n: 'Векторы', kor: 'Векторы' },
  { k: 'geo-koor', p: 'geom', n: 'Метод координат и окружность', kor: 'Координаты' },
  { k: 'geo-mnog', p: 'geom', n: 'Многоугольники, окружность и круг', kor: 'Многоугольники' },
  { k: 'geo-dvizh', p: 'geom', n: 'Движения: симметрия, перенос, поворот', kor: 'Движения' },
  { k: 'geo-god', p: 'geom', n: 'Итоговая контрольная', kor: 'Итоговая' },
  { k: 'fiz-dvizh', p: 'fizika', n: 'Равноускоренное движение', kor: 'Движение' },
  { k: 'fiz-nyuton', p: 'fizika', n: 'Законы Ньютона и силы', kor: 'Законы Ньютона' },
  { k: 'fiz-imp', p: 'fizika', n: 'Импульс и энергия', kor: 'Импульс и энергия' },
  { k: 'fiz-kol', p: 'fizika', n: 'Колебания и волны', kor: 'Колебания' },
  { k: 'fiz-em', p: 'fizika', n: 'Электромагнитные явления и свет', kor: 'Магнетизм и свет' },
  { k: 'fiz-atom', p: 'fizika', n: 'Строение атома и ядра', kor: 'Атом и ядро' },
  { k: 'fiz-god', p: 'fizika', n: 'Итоговая контрольная', kor: 'Итоговая' },
];

/** Склонение слова «балл». */
export function ballWord(n) {
  const k = Math.abs(Math.round(n)) % 100;
  const m = k % 10;
  if (k >= 11 && k <= 19) return 'баллов';
  if (m === 1) return 'балл';
  if (m >= 2 && m <= 4) return 'балла';
  return 'баллов';
}

/* ---- заготовки заданий по виду ответа ---- */
const zad = (tip, vopros, tipO, val, otvet, razbor, podskazka, dop = {}) => ({ tip, vopros, tipO, val, otvet, razbor, podskazka, ...dop });
/** Ответ – одно число. */
export const chisloZ = (tip, vopros, val, razbor, podskazka, dop) => zad(tip, vopros, 'num', val, dop?.zapis ?? fmt(val), razbor, podskazka, dop);
/** Ответ – все корни, порядок любой. */
export const korniZ = (tip, vopros, val, razbor, podskazka) => {
  const a = [...val].sort((x, y) => x - y);
  return zad(tip, vopros, 'roots', a, a.map((x) => fmt(x)).join('; '), razbor, podskazka);
};
/** Ответ – пара чисел; imena – как подписать: ['x', 'y'] или null для точки и вектора. */
export const paraZ = (tip, vopros, val, imena, razbor, podskazka) => zad(tip, vopros, 'pair', val, imena ? `${imena[0]} = ${fmt(val[0])}, ${imena[1]} = ${fmt(val[1])}` : `(${fmt(val[0])}; ${fmt(val[1])})`, razbor, podskazka);
/** Ответ – промежуток { a, b, la, pa } (la, pa – входят ли концы). */
export const promZ = (tip, vopros, val, razbor, podskazka) => {
  const { a, b, la, pa } = val;
  let otvet = `${la ? '[' : '('}${fmt(a)}; ${fmt(b)}${pa ? ']' : ')'}`;
  if (a === -Infinity) otvet = `x ${pa ? '≤' : '<'} ${fmt(b)}`;
  if (b === Infinity) otvet = `x ${la ? '≥' : '>'} ${fmt(a)}`;
  return zad(tip, vopros, 'int', val, otvet, razbor, podskazka);
};

// Среднее арифметическое, медиана, мода, размах, дисперсия: точно, на дробях.
import { chislom, delit, drob, minus, plus, sravnit, tochno, umn } from './schet.js';

const NOL = [0n, 1n]; const summa = (a) => a.reduce(plus, NOL);
/** chisla – точные дроби. Пустой список → null. */
export function razobratRyad(chisla) {
  const n = chisla.length; if (!n) return null;
  const N = [BigInt(n), 1n]; const s = summa(chisla); const srednee = delit(s, N);
  const ryad = [...chisla].sort(sravnit); const p = n >> 1;
  const mediana = n % 2 ? ryad[p] : delit(plus(ryad[p - 1], ryad[p]), [2n, 1n]);
  const skolko = new Map(); for (const x of ryad) { const k = x.join('/'); skolko.set(k, { x, n: (skolko.get(k)?.n ?? 0) + 1 }); }
  const max = Math.max(...[...skolko.values()].map((q) => q.n));
  const moda = max > 1 && (skolko.size === 1 || [...skolko.values()].some((q) => q.n < max)) ? [...skolko.values()].filter((q) => q.n === max).map((q) => q.x) : [];
  // E(X²) − E(X)² на точных дробях, без возведения общего знаменателя в квадрат на каждом шаге.
  const dispersiya = minus(delit(summa(chisla.map((x) => umn(x, x))), N), umn(srednee, srednee));
  return { n, summa: s, srednee, ryad, mediana, moda, raz: max, min: ryad[0], max: ryad[n - 1], razmah: minus(ryad[n - 1], ryad[0]), dispersiya, otklonenie: Math.sqrt(chislom(dispersiya)) };
}
/** Какое число добавить, чтобы среднее стало равно cel. */
export const kakoeEshche = (chisla, cel) => minus(umn(cel, drob(BigInt(chisla.length + 1))), summa(chisla));
/** «3 + 5 + (−2)» – отрицательные в скобках, кроме первого. */
export const slozhenie = (chisla) => chisla.map((x, i) => { const t = tochno(x); return i && x[0] < 0n ? `(${t})` : t; }).join(' + ');
export const forma = (n, [a, b, c]) => (n % 10 === 1 && n % 100 !== 11 ? a : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? b : c);

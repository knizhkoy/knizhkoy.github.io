// Таблицы Шульте: числа, буквы и красно-чёрная таблица Горбова. Порядок поиска, расстановка вразброс, подсчёт по пяти таблицам.
import { ALFAVIT, peremeshat, sluchay } from './alfavit.js';

const LATINSKIE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const chisla = (n) => Array.from({ length: n }, (_, i) => ({ t: String(i + 1) }));

/** Что ищем, по порядку: [{ t — надпись, k — красная }]. vid: chisla, obratno, gorbov, rus, lat; n — клеток в стороне. */
export function poryadok(vid, n) {
  const m = n * n;
  if (vid === 'gorbov') { // чёрные 1, 2, 3… и красные 24, 23, 22… по очереди
    const krasnyh = (m - 1) / 2;
    return Array.from({ length: m }, (_, i) => (i % 2 ? { t: String(krasnyh - (i - 1) / 2), k: true } : { t: String(i / 2 + 1) }));
  }
  if (vid === 'rus') return ALFAVIT.slice(0, m).map((q) => ({ t: q.b }));
  if (vid === 'lat') return LATINSKIE.slice(0, m).map((t) => ({ t }));
  return vid === 'obratno' ? chisla(m).reverse() : chisla(m);
}

const ryadom = (kl, n) => kl.reduce((s, q, i) => s + (i % n < n - 1 && Math.abs(q.i - kl[i + 1].i) === 1 ? 1 : 0) + (i + n < kl.length && Math.abs(q.i - kl[i + n].i) === 1 ? 1 : 0), 0);
/** Таблица: { vid, n, zerno, kl: [{ t, k, i — какой по счёту }] }. Из сорока раскладок берём ту, где соседние числа реже стоят рядом. */
export function tablica(vid, n, zerno) {
  const r = sluchay(zerno);
  const vse = poryadok(vid, n).map((q, i) => ({ ...q, i }));
  let kl = null;
  let luchshe = Infinity;
  for (let j = 0; j < 40 && luchshe > 0; j++) { const p = peremeshat(vse, r); const s = ryadom(p, n); if (s < luchshe) [kl, luchshe] = [p, s]; }
  return { vid, n, zerno, kl };
}

/** Клетки, на которые смотрят: одна в середине или четыре. */
export const vCentre = (i, n) => [i % n, Math.floor(i / n)].every((v) => v === Math.floor((n - 1) / 2) || v === Math.floor(n / 2));

/** Пять таблиц подряд, секунды: ЭР — среднее, ВР — первая к среднему, ПУ — четвёртая к среднему. */
export function itog(t) {
  const er = t.reduce((a, b) => a + b, 0) / t.length;
  return { er, vr: t[0] / er, pu: t[3] / er };
}

/** Название таблицы и что с ней делать: на экран и на лист. */
export function opisanie({ vid, n }) {
  const vse = poryadok(vid, n);
  const [a, b] = [vse[0].t, vse.at(-1).t];
  if (vid === 'gorbov') return ['Красно-чёрная таблица', `По очереди: 1 чёрная, ${(n * n - 1) / 2} красная, 2 чёрная, ${(n * n - 1) / 2 - 1} красная и так далее`];
  if (vid === 'rus') return ['Таблица Шульте с буквами', `Найдите буквы по алфавиту, от ${a} до ${b}`];
  if (vid === 'lat') return ['Таблица Шульте, английский алфавит', `Найдите буквы по алфавиту, от ${a} до ${b}`];
  return [`Таблица Шульте ${n} × ${n}`, vid === 'obratno' ? `Найдите числа в обратном порядке, от ${a} до ${b}` : `Найдите числа по порядку, от ${a} до ${b}`];
}

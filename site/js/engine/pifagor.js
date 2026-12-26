// Теорема Пифагора: третья сторона, вид треугольника по трём сторонам, пифагоровы тройки.
import { chislom, desyatichnaya, korenDrobi, korenSlovom, minus, okrugl, plus, sravnit, tochno, umn } from './schet.js';

const kv = (x) => umn(x, x);
/** Точная запись корня и приближение: { slovom, chislo, tochnoe }. */
export const izKornya = (x) => { const k = korenDrobi(x); return { slovom: korenSlovom(k), chislo: Math.sqrt(chislom(x)), tochnoe: k.m === 1n }; };
/** chto: 'c' – гипотенуза по катетам, 'a' – катет по гипотенузе x и катету y. Стороны – точные дроби больше нуля. */
export function storona(chto, x, y) {
  if (x[0] <= 0n || y[0] <= 0n) return { oshibka: 'Длина стороны должна быть больше нуля.' };
  if (chto === 'a' && sravnit(x, y) <= 0) return { oshibka: 'Гипотенуза длиннее любого катета. Проверьте числа: может быть, вы поменяли их местами.' };
  const [x2, y2] = [kv(x), kv(y)]; const z2 = chto === 'c' ? plus(x2, y2) : minus(x2, y2); const k = izKornya(z2); const zn = chto === 'c' ? '+' : '−';
  const sk = (q) => (tochno(q).includes('/') ? `(${tochno(q)})` : tochno(q)); const [l, r] = chto === 'c' ? ['c', 'a² + b²'] : ['a', 'c² − b²'];
  const podK = tochno(z2).includes('/') ? `(${tochno(z2)})` : tochno(z2);
  return { z2, ...k, shagi: [`${l}² = ${r}`, `${l}² = ${sk(x)}² ${zn} ${sk(y)}² = ${tochno(x2)} ${zn} ${tochno(y2)} = ${tochno(z2)}`, `${l} = √${podK}${k.slovom === `√${podK}` ? '' : ` = ${k.slovom}`}${k.tochnoe && desyatichnaya(z2) !== null ? '' : ` ≈ ${okrugl(k.chislo, 3)}`}`] };
}
/** Три стороны → прямоугольный, остроугольный, тупоугольный или такого нет. */
export function vidTreugolnika(t) {
  if (t.some((x) => x[0] <= 0n)) return { oshibka: 'Длины сторон должны быть больше нуля.' };
  const [a, b, c] = [...t].sort(sravnit); if (sravnit(plus(a, b), c) <= 0) return { oshibka: `Такого треугольника нет: ${tochno(a)} + ${tochno(b)} не больше ${tochno(c)}.` };
  const [s, q] = [plus(kv(a), kv(b)), kv(c)]; const z = sravnit(s, q);
  return { vid: z ? (z > 0 ? 'остроугольный' : 'тупоугольный') : 'прямоугольный', pryamougolnyy: !z, zapis: `${tochno(a)}² + ${tochno(b)}² = ${tochno(s)}, а ${tochno(c)}² = ${tochno(q)}`, znak: z ? (z > 0 ? 'больше' : 'меньше') : 'столько же' };
}
/** Все тройки с гипотенузой до predel: [a, b, c, основная ли]. */
export function troyki(predel) {
  const g = (a, b) => (b ? g(b, a % b) : a); const out = [];
  for (let c = 5; c <= predel; c++) for (let a = 3; a * a * 2 < c * c; a++) { const b = Math.sqrt(c * c - a * a); if (Number.isInteger(b)) out.push([a, b, c, g(a, b) === 1]); }
  return out;
}
/** Чертёж прямоугольного треугольника в поле 320 × 220: катет a стоит, b лежит. podpisi – { a, b, c }. */
export function chertyozh(a, b, podpisi, esc = (x) => x) {
  const k = Math.min(210 / b, 150 / a); const w = Math.max(56, b * k); const h = Math.max(44, a * k); const x = 60 + (210 - w) / 2; const y = 30 + (150 - h) / 2; const g = 12; const n = (v) => v.toFixed(1);
  return `<svg viewBox="0 0 320 220" role="img" aria-label="Прямоугольный треугольник: катеты a и b, гипотенуза c"><path d="M${n(x)} ${n(y)}V${n(y + h)}H${n(x + w)}Z" fill="#fff3c9" stroke="#121212" stroke-width="2.5" stroke-linejoin="round"/><path d="M${n(x)} ${n(y + h - g)}h${g}v${g}" fill="none" stroke="#121212" stroke-width="1.8"/><g font-size="17" font-weight="700" fill="#121212"><text x="${n(x - 9)}" y="${n(y + h / 2 + 6)}" text-anchor="end">${esc(podpisi.a)}</text><text x="${n(x + w / 2)}" y="${n(y + h + 24)}" text-anchor="middle">${esc(podpisi.b)}</text><text x="${n(x + w / 2 + 10)}" y="${n(y + h / 2 - 8)}" fill="#b30062">${esc(podpisi.c)}</text></g></svg>`;
}

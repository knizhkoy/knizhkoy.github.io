// Общее для школьных калькуляторов: точные дроби [числитель, знаменатель], разбор чисел из поля ввода, запись по-русски, корни.
import { nod } from './drobi.js';

export const abs = (n) => (n < 0n ? -n : n);
export const drob = (a, b = 1n) => { if (b < 0n) { a = -a; b = -b; } const g = nod(abs(a), b) || 1n; return [a / g, b / g]; };
export const plus = (x, y) => drob(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
export const minus = (x, y) => plus(x, [-y[0], y[1]]);
export const umn = (x, y) => drob(x[0] * y[0], x[1] * y[1]);
export const delit = (x, y) => drob(x[0] * y[1], x[1] * y[0]);
export const sravnit = (x, y) => { const d = x[0] * y[1] - y[0] * x[1]; return d < 0n ? -1 : d > 0n ? 1 : 0; };
export function chislom([a, b]) {
  const x = Number(a); const y = Number(b);
  if (Number.isFinite(x) && Number.isFinite(y)) return x / y;
  if (!a) return 0;
  // Сначала делим целые с запасом значащих цифр, затем учитываем масштаб.
  const k = 18 + String(b).length - String(abs(a)).length;
  const m = k >= 0 ? a * 10n ** BigInt(k) / b : a / (b * 10n ** BigInt(-k));
  return Number(`${m}e${-k}`);
}

const MINUS = /[−–—‑]/g;
/** «1,5», «-3», «2/3», «1 1/2» → точная дробь, непонятное → null. До 12 цифр. */
export function chislo(t) {
  const s = String(t).trim().replace(MINUS, '-').replace(/\s*\/\s*/, '/');
  let m = /^([+-]?)\s*(?:(\d{1,12})\s+)?(\d{1,12})\/(\d{1,12})$/.exec(s);
  if (m) { const z = BigInt(m[4]); if (!z) return null; const v = BigInt(m[2] ?? 0) * z + BigInt(m[3]); return drob(m[1] === '-' ? -v : v, z); }
  m = /^([+-]?)\s*(\d{0,12})(?:[.,](\d{0,12}))?$/.exec(s);
  if (!m || (!m[2] && !m[3])) return null;
  const d = m[3] ?? ''; const v = BigInt((m[2] || '0') + d); return drob(m[1] === '-' ? -v : v, 10n ** BigInt(d.length));
}
/** Список чисел через пробел, точку с запятой или запятую с пробелом. «1,5» – дробь, «1,2,3» – три числа. */
export function spisokChisel(t) {
  const chisla = []; const nepon = [];
  const chistyy = String(t).replace(MINUS, '-').replace(/;|,(?=\s|$)/g, ' ')
    .replace(/(^|\s)([+-])\s+(?=[\d.,])/g, '$1$2').replace(/(\d)\s*\/\s*(?=\d)/g, '$1/');
  for (const k of chistyy.split(/\s+/).filter(Boolean)) for (const x of (k.match(/,/g)?.length ?? 0) > 1 ? k.split(',').filter(Boolean) : [k]) { const q = chislo(x); if (q) chisla.push(q); else nepon.push(x); }
  return { chisla, nepon };
}

/** «24 см²», «24 кв. см» → «24»: ученик дописал единицы к ответу. */
export const bezEdinic = (t) => String(t).trim().replace(/\.$/, '').replace(/\s*(?:(?:кв|куб)\.?\s*)?(?:мм|см|дм|км|м)\s*[²³23]?$/i, '');

const tysyachi = (s) => (s.length > 4 ? s.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : s);
/** Конечная десятичная дробь или null, если она бесконечная. */
export function desyatichnaya([a, b]) {
  let z = b; let n2 = 0; let n5 = 0; while (z % 2n === 0n) { z /= 2n; n2++; } while (z % 5n === 0n) { z /= 5n; n5++; }
  if (z !== 1n) return null;
  const k = Math.max(n2, n5); const s = String((abs(a) * 10n ** BigInt(k)) / b).padStart(k + 1, '0');
  return `${a < 0n ? '−' : ''}${tysyachi(k ? s.slice(0, -k) : s)}${k ? `,${s.slice(-k)}` : ''}`;
}
/** Точная запись: целое, короткая десятичная или обыкновенная дробь «2/3». */
export function tochno(x) {
  const d = desyatichnaya(x); if (d && (d.split(',')[1]?.length ?? 0) <= 6) return d;
  return `${x[0] < 0n ? '−' : ''}${tysyachi(String(abs(x[0])))}/${tysyachi(String(x[1]))}`;
}
/** Округлённая запись с запятой. */
export function okrugl(n, k = 2, malye = false) {
  if (!Number.isFinite(n)) return 'вне диапазона';
  const a = Math.abs(n);
  if (a >= 1e21) return `${n < 0 ? '−' : ''}${tysyachi(String(BigInt(a)))}`;
  if (malye && a && a < 0.01) k = Math.min(100, Math.max(k, 2 - Math.floor(Math.log10(a))));
  const t = (k > 6 ? a : Math.round((a + 1e-12) * 10 ** k) / 10 ** k).toFixed(k);
  const [c, d] = t.split('.');
  const drobnoe = d?.replace(/0+$/, '');
  return `${n < 0 && Number(t) ? '−' : ''}${tysyachi(c)}${drobnoe ? `,${drobnoe}` : ''}`;
}
/** «= 4» или «≈ 4,33». */
export const ravno = (x, k = 2) => { const d = desyatichnaya(x); return d && (d.split(',')[1]?.length ?? 0) <= k ? `= ${d}` : `≈ ${okrugl(chislom(x), k, true)}`; };

/** √n = k√m, m без квадратов. Точно для n до 8·10^12: после множителей до 20 000 остаются не больше двух простых. */
export function koren(n) {
  if (n < 2n) return { k: n, m: 1n };
  let k = 1n; let m = 1n; let q = n;
  for (let i = 2n; i < 20000n && i * i <= q; i++) { let s = 0; while (q % i === 0n) { q /= i; s++; } k *= i ** BigInt(s >> 1); if (s & 1) m *= i; }
  const r = BigInt(Math.round(Math.sqrt(Number(q)))); if (r * r === q) k *= r; else m *= q;
  return { k, m };
}
/** √ из дроби: { k: дробь, m: целое }, то есть k·√m. */
export const korenDrobi = ([a, b]) => { const { k, m } = koren(a * b); return { k: drob(k, b), m }; };
export const korenSlovom = ({ k, m }) => { if (m === 1n) return tochno(k); const z = k[1] === 1n ? '' : `/${k[1]}`; return `${k[0] === 1n ? '' : k[0]}√${m}${z}`; };
export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Короткие действия и единицы не рвутся на конце строки: 6 : 2, 98 г/моль, O – II. */
export const nerazryv = (s) => String(s).replace(/ ([·:/]) (?=\S)/g, '\u00a0$1\u00a0').replace(/ – (?=[IVX\d])/g, '\u00a0–\u00a0').replace(/ г\/моль/g, '\u00a0г/\u2060моль').replace(/н\. у\./g, 'н.\u00a0у.').replace(/(\d) (моль|г|л|частиц)(?![а-яё])/g, '$1\u00a0$2');

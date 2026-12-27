// Системы счисления от 2 до 36: перевод целых и дробей по шагам, действия столбиком.
import { nod } from './drobi.js';
import { drob } from './schet.js';

export const CIFRY = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const KIRILL = { А: 'A', В: 'B', С: 'C', Е: 'E', Н: 'H', К: 'K', М: 'M', О: 'O', Р: 'P', Т: 'T', Х: 'X' };
export const NAZV = { 2: 'двоичная', 3: 'троичная', 4: 'четверичная', 5: 'пятеричная', 6: 'шестеричная', 7: 'семеричная', 8: 'восьмеричная', 9: 'девятеричная', 10: 'десятичная', 12: 'двенадцатеричная', 16: 'шестнадцатеричная' };
/** Запись → { minus, cel: [цифры], dr: [цифры] } или { oshibka }. */
export function razobratChislo(t, osn) {
  let s = String(t).replace(/\s+/g, '').toUpperCase().replace(/[АВСЕНКМОРТХ]/g, (c) => KIRILL[c]).replace(/[−–—]/g, '-').replace('.', ',');
  const minus = s[0] === '-'; if (minus || s[0] === '+') s = s.slice(1);
  if (!s || s === ',') return { oshibka: 'Впишите число.' };
  if (s.length > 48) return { oshibka: 'Сократите запись до 48 знаков.' };
  if (s.split(',').length > 2) return { oshibka: 'Запятая в числе может быть только одна.' };
  for (const c of s.replace(',', '')) { const n = CIFRY.indexOf(c); if (n < 0) return { oshibka: `Уберите знак «${c}».` }; if (n >= osn) return { oshibka: `Цифры ${c} здесь нет. Введите цифры от 0 до ${CIFRY[osn - 1]}.` }; }
  const [c, d = ''] = s.split(','); const v = (q) => [...q].map((x) => CIFRY.indexOf(x));
  return { minus, cel: v(c.replace(/^0+(?=.)/, '') || '0'), dr: v(d.replace(/0+$/, '')) };
}
/** Значение – точная дробь без знака. */
export const znachenie = ({ cel, dr }, osn) => { const b = BigInt(osn); const v = [...cel, ...dr].reduce((a, c) => a * b + BigInt(c), 0n); return drob(v, b ** BigInt(dr.length)); };
/** Целое n делим на osn: [[делимое, частное, остаток], …]. */
export function lesenka(n, osn) { const b = BigInt(osn); const out = []; do { out.push([n, n / b, Number(n % b)]); n /= b; } while (n); return out; }
// После сокращения дробь конечна, если все множители знаменателя входят в основание.
function razryady(z, b) {
  let k = 0;
  while (z > 1n) {
    const g = nod(z, b);
    if (g === 1n) return 12;
    z /= g;
    k++;
  }
  return k;
}
/** Дробную часть умножаем на osn: [[что умножали, что вышло, цифра], …], период – с какого шага повтор. */
export function umnozhenie(x, osn, predel = razryady(x[1], BigInt(osn))) {
  const b = BigInt(osn); const out = []; const bylo = new Map(); let [a, z] = x;
  while (a && out.length < predel) { const k = `${a}`; if (bylo.has(k)) return { shagi: out, period: bylo.get(k) }; bylo.set(k, out.length); const v = a * b; const c = v / z; out.push([drob(a, z), drob(v, z), Number(c)]); a = v % z; }
  return { shagi: out, period: a && bylo.has(`${a}`) ? bylo.get(`${a}`) : null, dalshe: Boolean(a) };
}
/** Точная дробь → запись в системе osn: { cel, dr, period, dalshe }. */
export function zapisat(x, osn, predel) {
  const cel = lesenka(x[0] / x[1], osn).map((q) => q[2]).reverse(); const { shagi, period = null, dalshe = false } = umnozhenie([x[0] % x[1], x[1]], osn, predel);
  return { cel, dr: shagi.map((q) => q[2]), period, dalshe };
}
export const strokoy = (c) => c.map((x) => CIFRY[x]).join('');
/** «1011,01», «0,(3)», неполная запись – с многоточием. */
export const vid = ({ cel, dr, period, dalshe }, minus = false) => `${minus ? '−' : ''}${strokoy(cel)}${dr.length ? `,${period != null ? `${strokoy(dr.slice(0, period))}(${strokoy(dr.slice(period))})` : `${strokoy(dr)}${dalshe ? '…' : ''}`}` : ''}`;
/** Число целиком из одной системы в другую; ошибка ввода – { oshibka }. */
export function perevesti(t, iz, v) {
  const q = razobratChislo(t, iz); if (q.oshibka) return q;
  const x = znachenie(q, iz); return { ...q, minus: q.minus && x[0] > 0n, x, itog: zapisat(x, v) };
}
/** Целое число в запись: 10 → «1010». */
export const vSistemu = (n, osn) => BigInt(n).toString(osn).toUpperCase();
/** Группы по k двоичных цифр: [['101','5'], …]; для дробной части нули дописывают справа. */
export function gruppy(cel, dr, k) {
  const c = strokoy(cel); const d = strokoy(dr); const a = c.padStart(Math.ceil(c.length / k) * k, '0'); const b = d.padEnd(Math.ceil(d.length / k) * k, '0');
  const rez = (s) => (s.match(new RegExp(`.{${k}}`, 'g')) ?? []).map((q) => [q, CIFRY[parseInt(q, 2)]]);
  return { cel: rez(a), dr: rez(b) };
}
/** Действие над целыми неотрицательными: a и b – записи в системе osn. Для сложения ещё и переносы над разрядами. */
export function deystvie(t1, t2, osn, znak) {
  const [p, q] = [razobratChislo(t1, osn), razobratChislo(t2, osn)]; const o = p.oshibka ?? q.oshibka; if (o) return { oshibka: o };
  if (p.dr.length || q.dr.length || p.minus || q.minus) return { oshibka: 'Введите целые числа без минуса.' };
  const [a, b] = [znachenie(p, osn)[0], znachenie(q, osn)[0]];
  const r = znak === '+' ? a + b : znak === '−' ? a - b : a * b; const m = r < 0n;
  const out = { a, b, r, minus: m, itog: `${m ? '−' : ''}${(m ? -r : r).toString(osn).toUpperCase()}`, stroki: [strokoy(p.cel), strokoy(q.cel)], perenosy: '' };
  if (znak === '+') { const n = Math.max(p.cel.length, q.cel.length); let per = 0; const s = []; for (let i = 0; i < n; i++) { const v = (p.cel[p.cel.length - 1 - i] ?? 0) + (q.cel[q.cel.length - 1 - i] ?? 0) + per; per = Math.floor(v / osn); s.push(per); } out.perenosy = `${s.reverse().map((x) => (x ? CIFRY[x] : ' ')).join('')} `; }
  return out;
}

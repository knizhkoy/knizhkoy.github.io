// Честная случайность: числа браузерного генератора без перекоса, перемешивание, команды. istochnik(n) отдаёт целое от 0 до n − 1.
const MAX = 2 ** 32;
/** Целое от 0 до n − 1, n до 2^32: хвост, который дал бы перекос, отбрасываем. */
export function izBrauzera(n) { const predel = MAX - (MAX % n); const q = new Uint32Array(1); do globalThis.crypto.getRandomValues(q); while (q[0] >= predel); return q[0] % n; }
export const celoe = (a, b, ist = izBrauzera) => a + ist(b - a + 1);
export function peremeshat(spisok, ist = izBrauzera) { const a = [...spisok]; for (let i = a.length - 1; i > 0; i--) { const j = ist(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const PREDELY = { chislo: 1e9, skolko: 1000 };
/** Числа от a до b: { chisla } или { oshibka }. */
export function chisla(a, b, skolko, bezPovtorov, ist = izBrauzera) {
  if (![a, b, skolko].every(Number.isInteger)) return { oshibka: 'Впишите целые числа.' };
  if (a > b) [a, b] = [b, a]; if (Math.max(Math.abs(a), Math.abs(b)) > PREDELY.chislo) return { oshibka: 'Укажите числа от −1 000 000 000 до 1 000 000 000.' };
  if (skolko < 1 || skolko > PREDELY.skolko) return { oshibka: 'Введите количество от 1 до 1000.' }; const n = b - a + 1;
  if (!bezPovtorov) return { chisla: Array.from({ length: skolko }, () => celoe(a, b, ist)) };
  if (skolko > n) return { oshibka: `Уменьшите количество. От ${a} до ${b} всего ${n} ${n % 10 === 1 && n % 100 !== 11 ? 'число' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'числа' : 'чисел'}.` };
  const vzyato = new Map(); const out = []; for (let i = 0; i < skolko; i++) { const j = i + ist(n - i); const v = vzyato.get(j) ?? j; vzyato.set(j, vzyato.get(i) ?? i); out.push(a + v); } return { chisla: out };
}
/** Имена из поля: с новой строки или через запятую, точку с запятой. */
export const imena = (t) => String(t).split(/[\n;,]+/).map((s) => s.replace(/^\s*\d+[.)]\s+/, '').trim()).filter(Boolean);
/** Поровну, лишние – по одному в первые команды. */
export function komandy(spisok, n, ist = izBrauzera) { const out = Array.from({ length: n }, () => []); peremeshat(spisok, ist).forEach((x, i) => out[i % n].push(x)); return out; }

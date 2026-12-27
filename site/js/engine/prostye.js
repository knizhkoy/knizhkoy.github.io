// Простые числа: проверка, разложение на множители, делители, решето Эратосфена. Числа до 10^12.
export const PREDEL = 1e12;
/** «1 024» → 1024; дробное, отрицательное и слишком большое → null. */
export function natural(t) { const s = String(t).replace(/[\s\u00a0]/g, ''); if (!/^\d{1,13}$/.test(s)) return null; const n = Number(s); return n <= PREDEL ? n : null; }
export function razlozhit(n) {
  const out = []; let q = n; const vzyat = (p) => { let k = 0; while (q % p === 0) { q /= p; k++; } if (k) out.push([p, k]); };
  if (n < 2) return out; vzyat(2); vzyat(3); for (let p = 5; p * p <= q; p += 6) { vzyat(p); vzyat(p + 2); } if (q > 1) out.push([q, 1]); return out;
}
export const naimenshiy = (n) => razlozhit(n)[0]?.[0] ?? null;
export const prostoe = (n) => { const r = razlozhit(n); return r.length === 1 && r[0][1] === 1; };
/** Строки столбика: [что делим, на какое простое]; последняя – [1, '']. */
export const stolbik = (n) => { const out = []; let q = n; for (const [p, k] of razlozhit(n)) for (let i = 0; i < k; i++) { out.push([q, p]); q /= p; } return [...out, [1, '']]; };
export const deliteli = (n) => { let a = [1]; for (const [p, k] of razlozhit(n)) { const b = []; for (let i = 0, m = 1; i <= k; i++, m *= p) b.push(...a.map((x) => x * m)); a = b; } return a.sort((x, y) => x - y); };
export const skolkoDeliteley = (n) => razlozhit(n).reduce((s, [, k]) => s * (k + 1), 1);
export function resheto(n) { const net = new Uint8Array(n + 1); const out = []; for (let i = 2; i <= n; i++) { if (net[i]) continue; out.push(i); for (let j = i * i; j <= n; j += i) net[j] = 1; } return out; }
/** Простые от a до b, не больше skolko штук. */
export function vPromezhutke(a, b, skolko = 500) {
  const out = []; const start = Math.max(2, a);
  if (start > b || skolko <= 0) return out;
  // Сегментированное решето. Даже для всего диапазона храним только один блок.
  const prostye = resheto(Math.floor(Math.sqrt(b)));
  for (let lo = start; lo <= b && out.length < skolko; lo += 32768) {
    const hi = Math.min(lo + 32767, b);
    const net = new Uint8Array(hi - lo + 1);
    for (const p of prostye) {
      if (p * p > hi) break;
      const first = Math.max(p * p, Math.ceil(lo / p) * p);
      for (let n = first; n <= hi; n += p) net[n - lo] = 1;
    }
    for (let n = lo; n <= hi && out.length < skolko; n++) if (!net[n - lo]) out.push(n);
  }
  return out;
}
export const sosedi = (n) => { let a = n - 1; while (a > 1 && !prostoe(a)) a--; let b = n + 1; while (!prostoe(b)) b++; return [a > 1 ? a : null, b]; };
export const tys = (n) => (n > 9999 ? String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') : String(n));
export const zapisat = (n) => razlozhit(n).flatMap(([p, k]) => Array(k).fill(tys(p))).join(' · ');
/** Со степенями: html с <sup>. */
export const soStepenyami = (n) => razlozhit(n).map(([p, k]) => `${tys(p)}${k > 1 ? `<sup>${k}</sup>` : ''}`).join(' · ');

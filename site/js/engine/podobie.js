// «Подобие треугольников»: коэффициент и неизвестные стороны, проверка по трём признакам, высота прямоугольного треугольника, чертежи, задачи.
import { ch, chislo } from './parallelogramm.js';
import { chertezh } from './treugolniki.js';

export { ch, chislo };
const tochno = (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6; const rav = (n) => `${tochno(n) ? '=' : '≈'} ${ch(n)}`;
/** 0,6666… → «2/3 ≈ 0,67» */
export const kak = (v) => { if (tochno(v)) return `= ${ch(v)}`; for (let q = 2; q <= 30; q++) { const p = v * q; if (Math.abs(p - Math.round(p)) < 1e-6 && Math.round(p)) return `= ${Math.round(p)}/${q} ≈ ${ch(v)}`; } return `≈ ${ch(v)}`; };
const drob = (v) => { const m = kak(v).match(/^= (\d+\/\d+)/); return m ? `(${m[1]})` : ch(v); };
export const STOR = ['AB', 'BC', 'AC']; const VEL = [...STOR, 'P', 'S'];
export const nm = (q) => (/^[PSk]/.test(q) ? q.replace('1', '_{1}') : q.endsWith('1') ? `${q[0]}_{1}${q[1]}_{1}` : q);
const estTreugolnik = (s) => { const [a, b, c] = [...s].sort((x, y) => x - y); if (a + b <= c * (1 + 1e-9)) throw new Error(`Треугольника со сторонами ${s.map(ch).join(', ')} нет: сумма двух сторон должна быть больше третьей.`); };
const geron = ([a, b, c]) => { const p = (a + b + c) / 2; return Math.sqrt(p * (p - a) * (p - b) * (p - c)); };

/** dano: { AB, BC, AC, P, S, AB1, …, S1, k } – числа или null. k = AB : A₁B₁. */
export function najti(dano) {
  const K = { k: null, ...Object.fromEntries(VEL.flatMap((q) => [[q, null], [`${q}1`, null]])), ...dano }; const shagi = []; const nashli = [];
  for (const [q, v] of Object.entries(K)) if (v !== null && !(v > 0)) throw new Error(`${nm(q)} – положительное число.`);
  const set = (q, v, t) => { if (!(v > 1e-9) || !Number.isFinite(v)) throw new Error('По этим числам треугольник не получается. Проверьте условие.'); K[q] = v; nashli.push(q); shagi.push(t); };
  const otn = VEL.filter((q) => K[q] && K[`${q}1`]).map((q) => [q, q === 'S' ? Math.sqrt(K.S / K.S1) : K[q] / K[`${q}1`]]);
  const vse = [...otn, ...(K.k ? [['k', K.k]] : [])]; if (vse.some(([, v]) => Math.abs(v / vse[0][1] - 1) > 0.006)) throw new Error(`Отношения разные: ${vse.map(([q, v]) => (q === 'k' ? `k = ${ch(v)}` : q === 'S' ? `√(S : S_{1}) ${kak(v)}` : `${nm(q)} : ${nm(`${q}1`)} ${kak(v)}`)).join(', ')}. Такие треугольники не подобны.`);
  const najtiK = () => { const q = VEL.find((x) => K[x] && K[`${x}1`]); if (!q || K.k) return; const v = q === 'S' ? Math.sqrt(K.S / K.S1) : K[q] / K[`${q}1`]; set('k', v, q === 'S' ? `S : S_{1} = k², поэтому k = √(${ch(K.S)} : ${ch(K.S1)}) ${kak(v)}` : `k = ${nm(q)} : ${nm(`${q}1`)} = ${ch(K[q])} : ${ch(K[`${q}1`])} ${kak(v)}`); };
  for (let i = 0; i < 6; i++) {
    const bylo = nashli.length; najtiK();
    if (K.k) for (const q of VEL) { const r = `${q}1`; const s = q === 'S'; const kk = s ? K.k ** 2 : K.k; const kt = s ? 'k²' : 'k'; const kc = s ? `${drob(K.k)}²` : drob(K.k); if (K[q] && !K[r]) set(r, K[q] / kk, `${nm(r)} = ${nm(q)} : ${kt} = ${ch(K[q])} : ${kc} ${rav(K[q] / kk)}`); else if (!K[q] && K[r]) set(q, K[r] * kk, `${nm(q)} = ${nm(r)} · ${kt} = ${ch(K[r])} · ${kc} ${rav(K[r] * kk)}`); }
    for (const z of ['', '1']) { const s = STOR.map((q) => q + z); const est = s.filter((q) => K[q]); const [P, S] = [`P${z}`, `S${z}`]; if (est.length === 3) estTreugolnik(s.map((q) => K[q]));
      if (est.length === 3 && !K[P]) { const v = s.reduce((a, q) => a + K[q], 0); set(P, v, `${nm(P)} = ${s.map((q) => ch(K[q])).join(' + ')} ${rav(v)}`); break; }
      if (est.length === 2 && K[P]) { const n = s.find((q) => !K[q]); const v = K[P] - est.reduce((a, q) => a + K[q], 0); set(n, v, `${nm(n)} = ${nm(P)} − ${est.map(nm).join(' − ')} = ${ch(K[P])} − ${est.map((q) => ch(K[q])).join(' − ')} ${rav(v)}`); break; }
      if (est.length === 3 && !K[S]) { const v = geron(s.map((q) => K[q])); set(S, v, `Формула Герона, полупериметр p = ${ch(K[P] / 2)}: ${nm(S)} = √(${ch(K[P] / 2)} · ${s.map((q) => ch(K[P] / 2 - K[q])).join(' · ')}) ${rav(v)}`); break; } }
    if (nashli.length === bylo) break;
  }
  const ok = (x, y) => Math.abs(x / y - 1) < 0.01; const plokho = () => { throw new Error('Числа противоречат друг другу: проверьте стороны, периметр и площадь.'); };
  for (const z of ['', '1']) { const s = STOR.map((q) => K[q + z]); if (s.every(Boolean)) { estTreugolnik(s); if ((K[`P${z}`] && !ok(K[`P${z}`], s[0] + s[1] + s[2])) || (K[`S${z}`] && !ok(K[`S${z}`], geron(s)))) plokho(); } }
  if (K.k) for (const q of VEL) if (K[q] && K[`${q}1`] && !ok(K[q] / K[`${q}1`], q === 'S' ? K.k ** 2 : K.k)) plokho();
  return { K, shagi, nashli, polno: Object.values(K).every((v) => v !== null) };
}

const PR = { 1: 'по двум углам (первый признак)', 2: 'по двум сторонам и углу между ними (второй признак)', 3: 'по трём сторонам (третий признак)' };
const blizko = (a, b) => Math.abs(a / b - 1) < 0.002; const po = (a) => [...a].sort((x, y) => x - y); const pol = (a) => { if (a.some((v) => !(v > 0))) throw new Error('Впишите все числа, они больше нуля.'); };
/** vid: 'uu' – [A, B], 'sus' – [b, c, угол], 'sss' – [a, b, c]. */
export function podobny(vid, p, q) {
  pol(p); pol(q);
  if (vid === 'uu') { const t = [p, q].map((u) => { const v = 180 - u[0] - u[1]; if (!(v > 1e-9)) throw new Error(`Сумма двух углов ${ch(u[0] + u[1])}°, а должна быть меньше 180°.`); return [...u, v]; }); const [a, b] = t.map(po); const da = a.every((v, i) => Math.abs(v - b[i]) < 0.011);
    return { da, priznak: da ? 1 : 0, k: null, shagi: [...t.map((u, i) => `Третий угол ${i ? 'второго' : 'первого'} треугольника: 180° − ${ch(u[0])}° − ${ch(u[1])}° = ${ch(u[2])}°`), `Углы: ${a.map((v) => `${ch(v)}°`).join(', ')} и ${b.map((v) => `${ch(v)}°`).join(', ')}`, da ? `Углы попарно равны, треугольники подобны ${PR[1]}.` : 'Углы разные, треугольники не подобны.'] }; }
  const tri = (a, b, priznak, shagi) => { estTreugolnik(a); estTreugolnik(b); const [m, n] = [po(a), po(b)]; const r = m.map((v, i) => v / n[i]); const da = r.every((v) => blizko(v, r[0])); return { da, priznak: da ? priznak : 0, k: da ? r[0] : null, shagi: [...shagi, `Стороны по возрастанию: ${m.map(ch).join(', ')} и ${n.map(ch).join(', ')}`, `Отношения: ${m.map((v, i) => `${ch(v)} : ${ch(n[i])} ${kak(r[i])}`).join('; ')}`, da ? `Отношения равны, треугольники подобны ${PR[priznak]}.` : 'Отношения разные, треугольники не подобны.'] }; };
  if (vid === 'sss') return tri(p, q, 3, []);
  for (const u of [p[2], q[2]]) if (u >= 180) throw new Error('Угол треугольника меньше 180°.'); const [a, b] = [po(p.slice(0, 2)), po(q.slice(0, 2))]; const r = [a[0] / b[0], a[1] / b[1]];
  if (Math.abs(p[2] - q[2]) < 0.011 && blizko(r[0], r[1])) return { da: true, priznak: 2, k: r[0], shagi: [`Углы между сторонами равны: ${ch(p[2])}°`, `Отношения сторон: ${ch(a[0])} : ${ch(b[0])} ${kak(r[0])}; ${ch(a[1])} : ${ch(b[1])} ${kak(r[1])}`, `Отношения равны, треугольники подобны ${PR[2]}.`] };
  const c = (s) => Math.sqrt(s[0] ** 2 + s[1] ** 2 - 2 * s[0] * s[1] * Math.cos((s[2] * Math.PI) / 180)); const [x, y] = [c(p), c(q)];
  return tri([p[0], p[1], x], [q[0], q[1], y], 3, [Math.abs(p[2] - q[2]) < 0.011 ? 'Углы равны, но стороны возле них не пропорциональны.' : 'Углы между данными сторонами разные. Проверим третьи стороны по теореме косинусов.', `Третьи стороны: ${ch(x)} и ${ch(y)}`]);
}

/** Прямоугольный треугольник и высота к гипотенузе: a, b – катеты, c – гипотенуза, h – высота, p и q – проекции катетов a и b. */
export const VYS = { a: ['Катет a', 'a'], b: ['Катет b', 'b'], c: ['Гипотенуза c', 'c'], h: ['Высота h', 'h'], p: ['Проекция катета a', 'a_{c}'], q: ['Проекция катета b', 'b_{c}'] };
const kor = Math.sqrt; const PRAV = [['p', 'q', 'c', (p, q) => p + q, 'a_{c} + b_{c}'], ['c', 'p', 'q', (c, p) => c - p, 'c − a_{c}'], ['c', 'q', 'p', (c, q) => c - q, 'c − b_{c}'], ['a', 'b', 'c', (a, b) => kor(a * a + b * b), '√(a² + b²)'], ['a', 'c', 'p', (a, c) => (a * a) / c, 'a² : c'], ['b', 'c', 'q', (b, c) => (b * b) / c, 'b² : c'], ['p', 'q', 'h', (p, q) => kor(p * q), '√(a_{c} · b_{c})'], ['h', 'p', 'q', (h, p) => (h * h) / p, 'h² : a_{c}'], ['h', 'q', 'p', (h, q) => (h * h) / q, 'h² : b_{c}'], ['a', 'p', 'c', (a, p) => (a * a) / p, 'a² : a_{c}'], ['b', 'q', 'c', (b, q) => (b * b) / q, 'b² : b_{c}'], ['c', 'p', 'a', (c, p) => kor(c * p), '√(c · a_{c})'], ['c', 'q', 'b', (c, q) => kor(c * q), '√(c · b_{c})'], ['a', 'h', 'p', (a, h) => kor(a * a - h * h), '√(a² − h²)'], ['b', 'h', 'q', (b, h) => kor(b * b - h * h), '√(b² − h²)'],
  ['h', 'c', 'p', (h, c) => (c + kor(c * c - 4 * h * h)) / 2, 0, 'a_{c} + b_{c} = c и a_{c} · b_{c} = h². Проекции – корни уравнения t² − ct + h² = 0, больший корень'], ['a', 'q', 'p', (a, q) => (kor(q * q + 4 * a * a) - q) / 2, 0, 'a² = a_{c}(a_{c} + b_{c}) – квадратное уравнение, положительный корень'], ['b', 'p', 'q', (b, p) => (kor(p * p + 4 * b * b) - p) / 2, 0, 'b² = b_{c}(a_{c} + b_{c}) – квадратное уравнение, положительный корень']];
export function vysota(dano) {
  const K = { a: null, b: null, c: null, h: null, p: null, q: null, ...dano }; const shagi = []; const nashli = []; const net = () => { throw new Error('Такого прямоугольного треугольника нет. Гипотенуза длиннее катета, а высота короче катета и не больше половины гипотенузы.'); };
  if (Object.values(K).some((v) => v !== null && !(v > 0))) throw new Error('Впишите положительные числа.');
  for (let i = 0; i < 6; i++) { const r = PRAV.find(([x, y, z]) => K[x] && K[y] && !K[z]); if (!r) break; const [x, y, z, f, t, slova] = r; const v = f(K[x], K[y]); if (!(v > 1e-9) || !Number.isFinite(v)) net(); const im = VYS[z][1];
    shagi.push(slova ? `${slova}: ${im} ${rav(v)}` : `${im} = ${t} = ${t.replace(/a_\{c\}|b_\{c\}|[abch]/g, (m) => ch(K[{ 'a_{c}': 'p', 'b_{c}': 'q' }[m] ?? m]))} ${rav(v)}`); K[z] = v; nashli.push(z); }
  const polno = Object.values(K).every((v) => v !== null); const ok = (x, y) => Math.abs(x / y - 1) < 0.01; if (polno && !(ok(K.a ** 2 + K.b ** 2, K.c ** 2) && ok(K.p + K.q, K.c) && ok(K.p * K.c, K.a ** 2) && ok(K.p * K.q, K.h ** 2))) net();
  return { K, shagi, nashli, polno };
}
export const vysotaPoTeni = (h, t, T) => (h * T) / t;

/* ---------- Чертежи ---------- */
/** Подписи: [P, Q, 'текст', R] – у отрезка PQ с другой стороны от R; ['u', V, P, Q, 'текст'] – в углу V. */
/** Расстояние подписи от вершины угла: дальше, если углы надписи задевают стороны, но не за противоположную сторону. */
function otstup(R0, v, w, s, t, a, b, [hw, hh]) {
  const vne = (n, z) => (n[0] * z[1] - n[1] * z[0]) * Math.sign(n[0] * w[1] - n[1] * w[0]); const d = [b[0] - a[0], b[1] - a[1]]; const z = w[0] * d[1] - w[1] * d[0]; const do_ = z ? ((a[0] - v[0]) * d[1] - (a[1] - v[1]) * d[0]) / z : R0; const max = Math.max(R0, do_ * 0.72);
  let R = R0; while (R < max && [[-1, -1], [1, -1], [-1, 1], [1, 1]].some(([i, j]) => { const u = [w[0] * R + i * hw, w[1] * R + j * hh]; return vne(s, u) < 0.5 || vne(t, u) < 0.5; })) R += 0.4; return Math.min(R, max);
}
export function risunok(f, pod = [], { x = 0, y = 0, k = 1, size = 5, sp = 4.6, lw = 0.55, cvet = true } = {}) {
  const L = chertezh(f, { x, y, k, size, lw, cvet }); const P = (n) => [x + f.t[n][0] * k, y + f.t[n][1] * k]; const c = cvet ? '#1565c0' : '#222222';
  for (const q of pod) {
    if (q[0] === 'u') { const [v, a, b] = [P(q[1]), P(q[2]), P(q[3])]; const e = (m) => { const l = Math.hypot(m[0] - v[0], m[1] - v[1]); return [(m[0] - v[0]) / l, (m[1] - v[1]) / l]; }; const [s, t] = [e(a), e(b)]; const w = [s[0] + t[0], s[1] + t[1]]; const l = Math.hypot(...w) || 1; const R = otstup(sp * (l > 1.5 ? 2.6 : 1.8), v, [w[0] / l, w[1] / l], s, t, a, b, [String(q[4]).length * sp * 0.27, sp * 0.38]); L.push({ t: q[4], x: v[0] + (w[0] / l) * R, y: v[1] + (w[1] / l) * R + sp * 0.36, size: sp, c }); continue; }
    const [a, b, r] = [P(q[0]), P(q[1]), P(q[3])]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let [nx, ny] = [(b[1] - a[1]) / d, (a[0] - b[0]) / d]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if ((r[0] - m[0]) * nx + (r[1] - m[1]) * ny > 0) [nx, ny] = [-nx, -ny]; const t = String(q[2]); const ot = sp * 0.62 + Math.abs(nx) * t.replace(/[_{}]/g, '').length * sp * 0.27; L.push({ t, x: m[0] + nx * ot, y: m[1] + ny * ot + sp * 0.36, size: sp, c });
  }
  return L;
}
const FON = ['#fff3c9', '#e2eefc'];
/** Два подобных треугольника рядом: s1, s2 – стороны [AB, BC, AC]. */
export function dva(s1, s2, { W = 100, H = 38, zazor = 16 } = {}) {
  const f = ([AB, BC, AC]) => { const X = (AB * AB + AC * AC - BC * BC) / (2 * AC); return [[0, 0], [X, kor(Math.max(0, AB * AB - X * X))], [AC, 0]]; }; const m = Math.max(...s1) / Math.max(...s2); const q = m > 2.6 ? m / 2.6 : m < 1 / 2.6 ? m * 2.6 : 1; const T = [f(s1), f(s2.map((v) => v * q))]; const g = T.map((t) => { const xs = t.map((p) => p[0]); return [Math.min(...xs), Math.max(...xs) - Math.min(...xs), t[1][1]]; });
  const k = Math.min((W - zazor) / (g[0][1] + g[1][1]), H / Math.max(g[0][2], g[1][2])); const t = {}; let x = (W - zazor - (g[0][1] + g[1][1]) * k) / 2; T.forEach((p, i) => { ['A', 'B', 'C'].forEach((n, j) => { t[n + (i ? '1' : '')] = [x + (p[j][0] - g[i][0]) * k, H - p[j][1] * k]; }); x += g[i][1] * k + zazor; });
  return { t, otr: [['A', 'B'], ['B', 'C'], ['A', 'C'], ['A1', 'B1'], ['B1', 'C1'], ['A1', 'C1']], fon: [['A', 'B', 'C', FON[0]], ['A1', 'B1', 'C1', FON[1]]] };
}
export const PODP = (s1, s2) => [['A', 'B', s1[0], 'C'], ['B', 'C', s1[1], 'A'], ['A', 'C', s1[2], 'B'], ['A1', 'B1', s2[0], 'C1'], ['B1', 'C1', s2[1], 'A1'], ['A1', 'C1', s2[2], 'B1']].filter((q) => q[2] !== null && q[2] !== '');
/** MN || AC: r = BM : BA. */
export const vnutri = (r) => { const [A, B, C] = [[0, 38], [24, 0], [62, 38]]; const n = (p) => [B[0] + (p[0] - B[0]) * r, B[1] + (p[1] - B[1]) * r]; return { t: { A, B, C, M: n(A), N: n(C) }, otr: [['A', 'B'], ['B', 'C'], ['A', 'C'], ['M', 'N']], fon: [['A', 'B', 'C', FON[0]], ['M', 'B', 'N', FON[1]]], bukvy: { M: [-0.95, -0.55], N: [0.95, -0.55] } }; };
/** Трапеция с диагоналями: BC || AD, r = BC : AD. */
export const trapeciya = (r, boka = true) => { const w = 62; const v = w * r; const [A, D, B, C] = [[0, 38], [w, 38], [(w - v) * 0.4, 0], [(w - v) * 0.4 + v, 0]]; const q = 1 / (1 + r); const O = [A[0] + (C[0] - A[0]) * q, A[1] + (C[1] - A[1]) * q]; return { t: { A, B, C, D, O }, otr: [['B', 'C'], ['A', 'D'], ['A', 'C'], ['B', 'D'], ...(boka ? [['A', 'B'], ['C', 'D']] : [])], fon: [['A', 'O', 'D', FON[0]], ['B', 'O', 'C', FON[1]]], bukvy: { O: [1.15, 0] } }; };
/** Высота CH к гипотенузе AB; q = AH, p = HB. */
export const svysotoy = (q, p) => { const w = 66; const k = w / (p + q); const h = kor(p * q) * k; return { t: { A: [0, h], B: [w, h], C: [q * k, 0], H: [q * k, h] }, otr: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'H']], pr: [['A', 'C', 'B'], ['C', 'H', q < p ? 'B' : 'A']], fon: [['A', 'C', 'H', FON[1]], ['C', 'H', 'B', FON[0]]], bukvy: { H: [0, 1] } }; };
/** Дерево и шест: h, H – высоты, тени t и T. */
export const derevo = () => ({ t: { A: [0, 38], B: [58, 0], C: [58, 38], K: [28, 38], M: [28, 19.7] }, otr: [['A', 'B'], ['A', 'C'], ['B', 'C'], ['K', 'M']], pr: [['A', 'C', 'B'], ['A', 'K', 'M']], fon: [['A', 'B', 'C', FON[0]], ['A', 'M', 'K', FON[1]]], bukvy: { M: [-0.9, -0.6], K: [0, 1] } });

/* ---------- Тренажёр ---------- */
export const ZADANIYA = [['0', 'все подряд'], ['1', 'неизвестная сторона'], ['2', 'какой признак'], ['3', 'периметр и площадь'], ['4', 'параллельная прямая, трапеция'], ['5', 'высота в прямоугольном треугольнике'], ['6', 'тень и высота']];
const FORMY = [[4, 5, 6], [6, 8, 10], [5, 6, 7], [3, 5, 6], [7, 8, 9], [5, 5, 6], [6, 7, 10]]; const VY = [[4, 9, 6], [9, 16, 12], [2, 8, 4], [3, 12, 6], [4, 16, 8], [5, 20, 10], [8, 18, 12], [9, 25, 15], [16, 25, 20]];
export function zadachaPod(vid, rnd = Math.random) {
  const sl = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const vz = (a) => a[Math.floor(rnd() * a.length)]; const v = Number(vid) || sl(1, 6); const chit = (t) => { const s = String(t ?? '').replace(/([сcдm])?[мm]\s*(\^?2|²)?/gi, '').replace(/[a-zа-я=]/gi, ''); const n = chislo(s); return n === null || Number.isNaN(n) ? null : n; }; const otv = (n, ed = '') => ({ verno: (t) => { const q = chit(t); return q !== null && Math.abs(q - n) < 0.011; }, otvet: `${ch(n)}${ed}` });
  if (v === 1) { const s = vz(FORMY); const m = vz([2, 3, 1.5, 0.5, 2.5]); const s1 = s.map((q) => q * m); const [i, j] = vz([[0, 1], [1, 2], [2, 0], [0, 2]]); const n = STOR[i]; const z = STOR[j]; const p1 = [null, null, null]; const p2 = [null, null, null]; p1[i] = ch(s[i]); p1[j] = ch(s[j]); p2[i] = ch(s1[i]); p2[j] = '?';
    return { vopros: `△ABC ~ △A_{1}B_{1}C_{1}. ${n} = ${ch(s[i])} см, ${z} = ${ch(s[j])} см, ${nm(`${n}1`)} = ${ch(s1[i])} см. Найдите ${nm(`${z}1`)}.`, ris: [dva(s, s1), PODP(p1, p2)], ...otv(s1[j], ' см'), razbor: [`${nm(`${n}1`)} : ${n} = ${ch(s1[i])} : ${ch(s[i])} = ${ch(m)}`, `${nm(`${z}1`)} = ${ch(s[j])} · ${ch(m)} = ${ch(s1[j])} см`] }; }
  if (v === 2) { const s = vz(FORMY); const m = vz([2, 3, 1.5, 0.5]); const n = sl(0, 3); const T = ['нет подобия', ...['первый', 'второй', 'третий'].map((q) => `${q} признак`)]; let r; let raz;
    if (n === 1) { const a = 10 * sl(3, 6); const b = 10 * sl(3, 6) + 5; const c = 180 - a - b; r = `∠A = ${a}°, ∠B = ${b}°, ∠A_{1} = ${a}°, ∠C_{1} = ${c}°.`; raz = [`∠B_{1} = 180° − ${a}° − ${c}° = ${b}°`, 'Два угла одного треугольника равны двум углам другого.']; } else if (n === 2) { const u = 10 * sl(4, 11); r = `AB = ${ch(s[0])}, AC = ${ch(s[2])}, ∠A = ${u}°, A_{1}B_{1} = ${ch(s[0] * m)}, A_{1}C_{1} = ${ch(s[2] * m)}, ∠A_{1} = ${u}°.`; raz = [`A_{1}B_{1} : AB = ${ch(m)}, A_{1}C_{1} : AC = ${ch(m)}`, 'Две стороны пропорциональны, углы между ними равны.']; } else { const d = n === 3 ? 0 : 1; const s1 = s.map((q, i) => q * m + (i === 1 ? d : 0)); r = `AB = ${ch(s[0])}, BC = ${ch(s[1])}, AC = ${ch(s[2])}, A_{1}B_{1} = ${ch(s1[0])}, B_{1}C_{1} = ${ch(s1[1])}, A_{1}C_{1} = ${ch(s1[2])}.`; raz = [s.map((q, i) => `${ch(s1[i])} : ${ch(q)} ${kak(s1[i] / q)}`).join('; '), d ? 'Отношения разные, подобия нет.' : 'Три стороны пропорциональны.']; }
    return { vopros: `${r} По какому признаку подобны треугольники? Впишите 1, 2 или 3, а если не подобны – 0.`, verno: (t) => { const q = String(t ?? '').trim().toLowerCase(); const g = /^(0|не)/.test(q) ? 0 : /^(1|перв)/.test(q) ? 1 : /^(2|втор)/.test(q) ? 2 : /^(3|трет)/.test(q) ? 3 : -1; return g === n; }, otvet: `${n}, ${T[n]}`, razbor: raz }; }
  if (v === 3) { const [a, b] = vz([[1, 2], [2, 3], [1, 3], [3, 4], [2, 5], [3, 5]]); const t = sl(2, 6); const vr = sl(0, 2);
    if (vr === 0) return { vopros: `Стороны подобных треугольников относятся как ${a} : ${b}. Площадь меньшего ${a * a * t} см². Найдите площадь большего.`, ...otv(b * b * t, ' см²'), razbor: ['Отношение площадей равно квадрату коэффициента подобия.', `S = ${a * a * t} : ${a * a} · ${b * b} = ${b * b * t} см²`] };
    if (vr === 1) return { vopros: `Стороны подобных треугольников относятся как ${a} : ${b}. Периметр большего ${b * t * 3} см. Найдите периметр меньшего.`, ...otv(a * t * 3, ' см'), razbor: ['Периметры относятся так же, как стороны.', `P = ${b * t * 3} : ${b} · ${a} = ${a * t * 3} см`] };
    return { vopros: `Площади подобных треугольников ${a * a * t} см² и ${b * b * t} см². Сторона меньшего ${a * t} см. Найдите сходственную сторону большего.`, ...otv(b * t, ' см'), razbor: [`k² = ${b * b * t} : ${a * a * t} ${kak((b * b) / (a * a))}, k ${kak(b / a)}`, `${a * t} : ${a} · ${b} = ${b * t} см`] }; }
  if (v === 4) { const [m, n] = vz([[1, 2], [2, 1], [2, 3], [3, 2], [3, 1], [1, 3]]); const t = sl(2, 5); const vr = sl(0, 2);
    if (vr === 0) { const AC = (m + n) * t; const MN = m * t; return { vopros: `MN || AC, BM = ${m * 2} см, MA = ${n * 2} см, AC = ${AC} см. Найдите MN.`, ris: [vnutri(m / (m + n)), [['B', 'M', m * 2, 'N'], ['M', 'A', n * 2, 'C'], ['A', 'C', AC, 'B'], ['M', 'N', '?', 'A']]], ...otv(MN, ' см'), razbor: [`△MBN ~ △ABC, AB = ${m * 2} + ${n * 2} = ${(m + n) * 2} см`, `MN = AC · BM : AB = ${AC} · ${m * 2} : ${(m + n) * 2} = ${MN} см`] }; }
    if (vr === 1) { const NC = n * t; const BN = m * t; return { vopros: `MN || AC, BM = ${m * 3} см, MA = ${n * 3} см, BN = ${BN} см. Найдите NC.`, ris: [vnutri(m / (m + n)), [['B', 'M', m * 3, 'N'], ['M', 'A', n * 3, 'C'], ['B', 'N', BN, 'M'], ['N', 'C', '?', 'A']]], ...otv(NC, ' см'), razbor: ['Параллельная прямая отсекает пропорциональные отрезки: BM : MA = BN : NC.', `NC = ${BN} · ${n * 3} : ${m * 3} = ${NC} см`] }; }
    const [a, b] = m < n ? [m, n] : [n, m]; return { vopros: `В трапеции ABCD диагонали пересекаются в точке O. BC = ${a * t} см, AD = ${b * t} см, CO = ${a * 2} см. Найдите AO.`, ris: [trapeciya(a / b), [['B', 'C', a * t, 'O'], ['A', 'D', b * t, 'O']]], ...otv(b * 2, ' см'), razbor: ['△AOD ~ △COB по двум углам: вертикальные и накрест лежащие.', `AO : CO = AD : BC, AO = ${a * 2} · ${b * t} : ${a * t} = ${b * 2} см`] }; }
  if (v === 5) { const [q, p, h] = vz(VY); const r = [svysotoy(q, p), []]; const vr = sl(0, 2);
    if (vr === 0) return { vopros: `∠C = 90°, CH – высота, AH = ${q} см, HB = ${p} см. Найдите CH.`, ris: [r[0], [['A', 'H', q, 'C'], ['H', 'B', p, 'C']]], ...otv(h, ' см'), razbor: [`CH² = AH · HB = ${q} · ${p} = ${h * h}`, `CH = ${h} см`] };
    if (vr === 1) return { vopros: `∠C = 90°, CH – высота, CH = ${h} см, AH = ${q} см. Найдите HB.`, ris: [r[0], [['A', 'H', q, 'C'], ['C', 'H', h, 'A']]], ...otv(p, ' см'), razbor: ['CH² = AH · HB', `HB = ${h * h} : ${q} = ${p} см`] };
    const [Q, B2] = vz([[9, 16], [16, 9], [4, 12], [2, 6], [3, 9], [5, 15], [4, 5], [18, 32]]); const A = kor(Q * (Q + B2)); return { vopros: `∠C = 90°, CH – высота, AH = ${Q} см, HB = ${B2} см. Найдите катет AC.`, ris: [svysotoy(Q, B2), [['A', 'H', Q, 'C'], ['H', 'B', B2, 'C'], ['A', 'C', '?', 'B']]], ...otv(A, ' см'), razbor: [`AC² = AH · AB = ${Q} · ${Q + B2} = ${ch(A * A)}`, `AC = ${ch(A)} см`] }; }
  const h = vz([1.5, 1.6, 1.8, 2]); const t = vz([1.2, 1.5, 2, 2.4, 3]); const m = sl(3, 9); const T = t * m; return { vopros: `Шест высотой ${ch(h)} м отбрасывает тень ${ch(t)} м. Тень дерева в это же время ${ch(T)} м. Какой высоты дерево?`, ris: [derevo(), [['A', 'K', ch(t), 'B'], ['K', 'M', ch(h), 'A'], ['B', 'C', '?', 'A']]], ...otv(h * m, ' м'), razbor: [`Тень дерева больше в ${ch(T)} : ${ch(t)} = ${m} раз.`.replace(/([34]) раз\./, '$1 раза.'), `${ch(h)} · ${m} = ${ch(h * m)} м`] };
}

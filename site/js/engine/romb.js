// Ромб: по двум величинам – все остальные с решением, чертёж с диагоналями, задачи. ABCD: угол A острый, AC – большая диагональ d₁, BD – меньшая d₂, O – их общая середина.
import { chertezh } from './treugolniki.js';
import { chislo, risunok, tochki } from './parallelogramm.js';
import { ch, dlina, izKornya, TROYKI } from './pryamougolnyy.js';

export { ch, chislo, dlina, tochki };
export const VEL = { d1: ['Большая диагональ', 'd₁'], d2: ['Меньшая диагональ', 'd₂'], a: ['Сторона', 'a'], A: ['Угол', '∠A'], B: ['Тупой угол', '∠B'], S: ['Площадь', 'S'], h: ['Высота', 'h'], P: ['Периметр', 'P'], r: ['Радиус вписанной окружности', 'r'] };
export const VVOD = ['d1', 'd2', 'a', 'A', 'S', 'h', 'P'];
const RAD = Math.PI / 180; const okr = (n) => Math.round(n * 1e9) / 1e9; const tochno = (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6; const e = (n) => `${tochno(n) ? '=' : '≈'} ${ch(n)}`; const g = (n) => `${ch(n)}°`; const sin = (u) => Math.sin(u * RAD); const cos = (u) => Math.cos(u * RAD);
const NE = (t) => { throw new Error(`Такого ромба нет: ${t}`); }; const ug = (n) => (Math.abs(n - Math.round(n)) < 1e-9 ? Math.round(n) : n);
/** Угол по синусу: у высоты и площади синус не больше 1. */
const arcs = (v, t) => { if (v > 1 + 1e-9) NE(t); return ug(Math.asin(Math.min(1, v)) / RAD); };
/** Правила: [что находим, что нужно знать, расчёт → { z, f }]. Первыми берутся те, где всё дано в условии. */
const PRAVILA = [
  ['a', 'P', (k) => ({ z: k.P / 4, f: `Все стороны равны: a = P : 4 = ${ch(k.P)} : 4 ${e(k.P / 4)}` })],
  ['a', 'd1 d2', (k) => ({ z: Math.hypot(k.d1, k.d2) / 2, f: `Половины диагоналей: ${ch(k.d1 / 2)} и ${ch(k.d2 / 2)}. a = √(${ch(k.d1 / 2)}² + ${ch(k.d2 / 2)}²) = ${izKornya(okr((k.d1 ** 2 + k.d2 ** 2) / 4))}` })],
  ['d2', 'a d1', (k) => { if (k.d1 >= 2 * k.a) NE('диагональ короче двух сторон вместе.'); const v = okr(k.a ** 2 - k.d1 ** 2 / 4); return { z: 2 * Math.sqrt(v), f: `d₂ : 2 = √(a² − (d₁ : 2)²) = √(${ch(k.a ** 2)} − ${ch(k.d1 ** 2 / 4)}) = ${izKornya(v)}, d₂ ${e(2 * Math.sqrt(v))}` }; }],
  ['d1', 'a d2', (k) => { if (k.d2 >= 2 * k.a) NE('диагональ короче двух сторон вместе.'); const v = okr(k.a ** 2 - k.d2 ** 2 / 4); return { z: 2 * Math.sqrt(v), f: `d₁ : 2 = √(a² − (d₂ : 2)²) = √(${ch(k.a ** 2)} − ${ch(k.d2 ** 2 / 4)}) = ${izKornya(v)}, d₁ ${e(2 * Math.sqrt(v))}` }; }],
  ['d2', 'S d1', (k) => ({ z: (2 * k.S) / k.d1, f: `S = d₁ · d₂ : 2, поэтому d₂ = 2S : d₁ = ${ch(2 * k.S)} : ${ch(k.d1)} ${e((2 * k.S) / k.d1)}` })],
  ['d1', 'S d2', (k) => ({ z: (2 * k.S) / k.d2, f: `S = d₁ · d₂ : 2, поэтому d₁ = 2S : d₂ = ${ch(2 * k.S)} : ${ch(k.d2)} ${e((2 * k.S) / k.d2)}` })],
  ['a', 'S h', (k) => ({ z: k.S / k.h, f: `S = a · h, поэтому a = S : h = ${ch(k.S)} : ${ch(k.h)} ${e(k.S / k.h)}` })],
  ['a', 'h A', (k) => ({ z: k.h / sin(k.A), f: k.A === 30 ? `Высота лежит против угла 30°, поэтому сторона вдвое длиннее: a = 2 · ${ch(k.h)} ${e(2 * k.h)}` : `a = h : sin A = ${ch(k.h)} : sin ${g(k.A)} ${e(k.h / sin(k.A))}` })],
  ['a', 'S A', (k) => { const v = okr(k.S / sin(k.A)); return { z: Math.sqrt(v), f: `S = a² · sin A, поэтому a = √(S : sin A) = √(${ch(k.S)} : sin ${g(k.A)}) ${e(Math.sqrt(v))}` }; }],
  ['a', 'd2 A', (k) => ({ z: k.d2 / (2 * sin(k.A / 2)), f: k.A === 60 ? `Угол 60°: меньшая диагональ делит ромб на два равносторонних треугольника, a = d₂ = ${ch(k.d2)}` : `Диагональ делит угол пополам: ${g(k.A)} : 2 = ${g(k.A / 2)}. a = (d₂ : 2) : sin ${g(k.A / 2)} = ${ch(k.d2 / 2)} : sin ${g(k.A / 2)} ${e(k.d2 / (2 * sin(k.A / 2)))}` })],
  ['a', 'd1 A', (k) => ({ z: k.d1 / (2 * cos(k.A / 2)), f: `Диагональ делит угол пополам: ${g(k.A)} : 2 = ${g(k.A / 2)}. a = (d₁ : 2) : cos ${g(k.A / 2)} = ${ch(k.d1 / 2)} : cos ${g(k.A / 2)} ${e(k.d1 / (2 * cos(k.A / 2)))}` })],
  ['A', 'd1 h', (k) => { const z = 2 * arcs(k.h / k.d1, 'высота короче диагонали.'); return { z, f: `Высота и большая диагональ – стороны прямоугольного треугольника: sin (A : 2) = h : d₁ = ${ch(k.h)} : ${ch(k.d1)}, ∠A ${e(z)}°` }; }],
  ['A', 'd2 h', (k) => { if (k.h > k.d2) NE('высота короче диагонали.'); const z = ug((2 * Math.acos(Math.min(1, k.h / k.d2))) / RAD); return { z, f: `Высота и меньшая диагональ – стороны прямоугольного треугольника: cos (A : 2) = h : d₂ = ${ch(k.h)} : ${ch(k.d2)}, ∠A ${e(z)}°` }; }],
  ['P', 'a', (k) => ({ z: 4 * k.a, f: `P = 4a = 4 · ${ch(k.a)} ${e(4 * k.a)}` })],
  ['S', 'd1 d2', (k) => ({ z: (k.d1 * k.d2) / 2, f: `S = d₁ · d₂ : 2 = ${ch(k.d1)} · ${ch(k.d2)} : 2 ${e((k.d1 * k.d2) / 2)}` })],
  ['S', 'a h', (k) => ({ z: k.a * k.h, f: `S = a · h = ${ch(k.a)} · ${ch(k.h)} ${e(k.a * k.h)}` })],
  ['S', 'a A', (k) => ({ z: k.a ** 2 * sin(k.A), f: `S = a² · sin A = ${ch(k.a ** 2)} · sin ${g(k.A)} ${e(k.a ** 2 * sin(k.A))}` })],
  ['h', 'S a', (k) => ({ z: k.S / k.a, f: `h = S : a = ${ch(k.S)} : ${ch(k.a)} ${e(k.S / k.a)}` })],
  ['A', 'd1 d2', (k) => { const z = ug((2 * Math.atan(k.d2 / k.d1)) / RAD); return { z, f: `tg (A : 2) = d₂ : d₁ = ${ch(k.d2)} : ${ch(k.d1)}, ∠A ${e(z)}°` }; }],
  ['A', 'h a', (k) => { const z = arcs(k.h / k.a, 'высота не длиннее стороны.'); return { z, f: `sin A = h : a = ${ch(k.h)} : ${ch(k.a)}, ∠A ${e(z)}°` }; }],
  ['d2', 'a A', (k) => ({ z: 2 * k.a * sin(k.A / 2), f: k.A === 60 ? `Угол 60°: меньшая диагональ делит ромб на два равносторонних треугольника, d₂ = a = ${ch(k.a)}` : `d₂ = 2a · sin (A : 2) = ${ch(2 * k.a)} · sin ${g(k.A / 2)} ${e(2 * k.a * sin(k.A / 2))}` })],
  ['d1', 'a A', (k) => ({ z: 2 * k.a * cos(k.A / 2), f: `d₁ = 2a · cos (A : 2) = ${ch(2 * k.a)} · cos ${g(k.A / 2)} ${e(2 * k.a * cos(k.A / 2))}` })],
  ['B', 'A', (k) => ({ z: 180 - k.A, f: `∠B = 180° − ${g(k.A)} = ${g(180 - k.A)}` })],
  ['r', 'h', (k) => ({ z: k.h / 2, f: `r = h : 2 = ${ch(k.h)} : 2 ${e(k.h / 2)}` })],
];
/** Одна диагональ названа большей или меньшей, а числа говорят обратное – меняем название. */
function diagonali(K, bylo, shagi) {
  const odna = K.d1 && !K.d2 ? 'd1' : K.d2 && !K.d1 ? 'd2' : ''; const s = K.a ?? (K.P ? K.P / 4 : 0);
  if (K.d1 && K.d2) { if (K.d2 > K.d1) [K.d1, K.d2] = [K.d2, K.d1]; return; } if (!odna || K.A) return;
  const d = K[odna]; const drugaya = s ? (d < 2 * s ? Math.sqrt(4 * s * s - d * d) : 0) : K.S ? (2 * K.S) / d : K.h && K.h < d ? (K.h * d) / Math.sqrt(d * d - K.h * K.h) : 0;
  if (!drugaya || (odna === 'd1' ? drugaya <= d * (1 + 1e-9) : drugaya >= d * (1 - 1e-9))) return; const nov = odna === 'd1' ? 'd2' : 'd1'; K[nov] = d; delete K[odna]; bylo.delete(odna); bylo.add(nov); shagi.push(`По этим данным диагональ ${ch(d)} – ${nov === 'd1' ? 'большая' : 'меньшая'}: другая ${e(drugaya).replace('=', 'равна')}`);
}
/** dano: { d1, d2, a, A, S, h, P } числами или null. → { K: все величины, shagi: [строки], nashli: [ключи], polno, kvadrat }. */
export function reshit(dano) {
  const K = {}; for (const [k, v] of Object.entries(dano)) if (v !== null && v !== undefined) { if (!(v > 0) || !Number.isFinite(v)) throw new Error(`${VEL[k][0]}: впишите положительное число.`); K[k] = v; } const bylo = new Set(Object.keys(K)); if (bylo.size < 2) throw new Error('Впишите две величины: например, две диагонали или сторону и угол.'); const shagi = [];
  if (K.A !== undefined) { if (K.A >= 180) throw new Error('Угол ромба меньше 180°.'); if (K.A > 90) { shagi.push(`Соседний угол: 180° − ${g(K.A)} = ${g(180 - K.A)}. Дальше считаем через острый угол`); K.B = K.A; K.A = 180 - K.A; bylo.add('B'); bylo.delete('A'); } }
  diagonali(K, bylo, shagi); const est = (nado) => nado.split(' ').every((k) => K[k] !== undefined);
  for (;;) { const p = PRAVILA.filter(([chto, nado]) => K[chto] === undefined && est(nado)); if (!p.length) break; const [chto, , f] = p.find(([, nado]) => nado.split(' ').every((k) => bylo.has(k))) ?? p[0]; const q = f(K); if (!(q.z > 1e-9) || !Number.isFinite(q.z)) NE('проверьте числа.'); K[chto] = chto === 'A' ? q.z : okr(q.z); shagi.push(q.f); }
  const polno = Boolean(K.a && K.A); if (polno) { const T = { P: 4 * K.a, h: K.a * sin(K.A), S: K.a ** 2 * sin(K.A), d1: 2 * K.a * cos(K.A / 2), d2: 2 * K.a * sin(K.A / 2) }; for (const k of bylo) if (T[k] && Math.abs(K[k] - T[k]) > Math.max(0.01 * T[k], 0.02)) throw new Error('Данные не согласуются: по одним числам получается одно, по другим – другое. Оставьте две величины.'); }
  return { K, shagi, nashli: Object.keys(VEL).filter((k) => K[k] !== undefined && !bylo.has(k)), polno, kvadrat: polno && Math.abs(K.A - 90) < 0.005 };
}

/* ---------- Чертёж ---------- */
const mezhdu = (n, p, q) => Math.min(q, Math.max(p, n)); const c2 = (n) => Math.round(n * 100) / 100; export const RAVNY = [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['A', 'D', 1]];
/** Точки: AC лежит, BD стоит. Слишком узкий ромб рисуем полнее, чем он есть. */
export function tochkiR(d1, d2, W = 70, H = 42) { const q = mezhdu(d2 / d1, 0.42, 1); const w = Math.min(W, H / q); const [x, y] = [W / 2, H / 2]; return { A: [x - w / 2, y], B: [x, y - (q * w) / 2], C: [x + w / 2, y], D: [x, y + (q * w) / 2], O: [x, y] }; }
/** Чертёж частями листа. Точки с O – ромб на диагоналях, без O (из tochki) – ромб на стороне, его рисует параллелограмм. o: diag – 'AC', 'BD', 'oba' или '', krug, vysO – перпендикуляр из O, vys – высота BH, pod – подписи { AB, AD, AC, BD, AO, BO, OK, h, A, B, OAB, ABO }, sh, dop – отметки. */
export function risunokR(t, { diag = 'oba', krug = false, vysO = false, vys = false, sh = [], dop = [], pod = {}, x = 0, y = 0, k = 1, size = 5, sp = 4.8, lw = 0.55, cvet = true, fon = '#fff3c9', bezBukv = [], ...ost } = {}) {
  if (!t.O) return risunok(t, { x, y, k, size, sp, lw, cvet, pod, vys, dop, ...(sh.length ? { dopSh: sh } : {}), ...ost });
  const T = { ...t }; const otr = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['A', 'D']]; const pr = []; const bk = {}; const L = []; const cv = cvet ? '#1565c0' : '#222222'; const oba = diag === 'oba'; if (oba || diag === 'AC') otr.push(['A', 'C']); if (oba || diag === 'BD') otr.push(['B', 'D']); if (oba) pr.push(['B', 'O', pod.BO === undefined ? 'A' : 'C']); else if (!krug && !vysO) delete T.O; bk.O = pod.AO === undefined ? [-0.75, 0.8] : [0.75, 0.8];
  const [p, q] = [t.O[0] - t.A[0], t.O[1] - t.B[1]]; const a = Math.hypot(p, q); const r = (p * q) / a; const naKC = (r * q) / a; if (vysO || krug) { T.K = [t.O[0] + naKC, t.O[1] - (r * p) / a]; bk.K = [0.6, -0.8]; otr.push(['O', 'K']); pr.push(['O', 'K', 'C']); }
  L.push(...chertezh({ t: T, otr, pr, sh, du: dop, fon: [['A', 'B', 'C', fon], ['A', 'D', 'C', fon]], bukvy: { A: [-0.95, 0], B: [0, -0.95], C: [0.95, 0], D: [0, 1], ...bk }, bezBukv }, { x, y, k, size, lw, cvet }));
  if (krug) { const [X, Y, R] = [x + (t.O[0] - r) * k, y + t.O[1] * k, r * k]; L.push({ d: `M${c2(X)} ${c2(Y)}a${c2(R)} ${c2(R)} 0 1 0 ${c2(2 * R)} 0a${c2(R)} ${c2(R)} 0 1 0 ${c2(-2 * R)} 0`, m: [0, 0, 1], stroke: cv, lw }); }
  const [ox, oy, w, h] = [x + t.O[0] * k, y + t.O[1] * k, p * k, q * k]; const slovo = (s, X, Y) => L.push({ t: String(s), x: X, y: Y + sp * 0.35, size: sp, c: cv }); const ot = sh.length ? 1.4 : 0;
  for (const [m, s] of Object.entries(pod)) { if (s === '' || s === null || s === undefined) continue; const dl = String(s).length * sp * 0.27; const [nx, ny] = [q / a, p / a]; const ryad = (kx, ky) => slovo(s, ox + kx * (w / 2 + nx * (dl + 1.6 + ot)), oy + ky * (h / 2 + ny * (sp * 0.5 + 1.2 + ot)) );
    if (m === 'AB') ryad(-1, -1); else if (m === 'BC') ryad(1, -1); else if (m === 'CD') ryad(1, 1); else if (m === 'AD') ryad(-1, 1);
    else if (m === 'AC') slovo(s, ox + w * 0.4, oy + sp * 0.72); else if (m === 'BD') slovo(s, ox + dl + 1.6, oy - h * 0.42); else if (m === 'AO') slovo(s, ox - w * 0.38, oy + sp * 0.72); else if (m === 'BO') slovo(s, ox - dl - 1.4, oy - h * 0.4); else if (m === 'OK') slovo(s, ox + naKC * k * 0.5 + dl + 1.6, oy - (r * p * k) / a * 0.42 + 0.6);
    else if (m === 'A') slovo(s, ox - w + mezhdu((sp * 0.42 * w) / h + 1.2, 5.4, w * 0.5) + dl, oy); else if (m === 'B') slovo(s, ox, oy - h + mezhdu((dl * h) / w + sp * 0.75, 6.8, h * 0.9)); else if (m === 'OAB') slovo(s, ox - w + mezhdu(((sp * 0.74 + 2.3) * w) / h, 6.6, w * 0.6) + dl, oy - sp * 0.37 - 0.9); else if (m === 'ABO') slovo(s, ox - dl - 1, oy - h + mezhdu(((2 * dl + 1.6) * h) / w + sp * 0.74, 7.6, h * 0.85) - sp * 0.2);
  } return L;
}

/* ---------- Задачи ---------- */
export const UTVERZHDENIYA = [
  ['Все стороны ромба равны.', 1, 'Это определение ромба.'], ['Диагонали любого ромба равны.', 0, 'Равны они только у квадрата.'], ['Диагонали ромба перпендикулярны.', 1, 'Это свойство ромба.'], ['Диагонали ромба делят его углы пополам.', 1, 'Каждая из них – биссектриса двух углов.'], ['Любой ромб является параллелограммом.', 1, 'У ромба противоположные стороны параллельны.'],
  ['Любой ромб является квадратом.', 0, 'Квадрат – это ромб с прямым углом.'], ['Любой квадрат является ромбом.', 1, 'У квадрата все стороны равны.'], ['Если диагонали четырёхугольника перпендикулярны, это ромб.', 0, 'Они должны ещё и делиться пополам.'], ['Если диагонали параллелограмма перпендикулярны, это ромб.', 1, 'Это признак ромба.'], ['Площадь ромба равна произведению его диагоналей.', 0, 'Она равна половине этого произведения.'],
  ['Площадь ромба равна произведению стороны на высоту.', 1, 'Как у любого параллелограмма.'], ['В любой ромб можно вписать окружность.', 1, 'Её центр – точка пересечения диагоналей.'], ['Вокруг любого ромба можно описать окружность.', 0, 'Из ромбов – только вокруг квадрата.'], ['Сумма двух соседних углов ромба равна 180°.', 1, 'Это углы при параллельных сторонах.'], ['Все углы ромба равны.', 0, 'Равны только противоположные углы.'],
  ['Все высоты ромба равны.', 1, 'h = S : a, а стороны одинаковы.'], ['Меньшая диагональ ромба с углом 60° равна его стороне.', 1, 'Она делит ромб на два равносторонних треугольника.'], ['Любые два ромба с одинаковыми сторонами равны.', 0, 'Углы у них могут быть разными.'], ['Диагонали ромба лежат на его осях симметрии.', 1, 'При сгибе по диагонали половины совпадут.'], ['Периметр ромба равен сумме его диагоналей.', 0, 'Он равен четырём сторонам.'],
];
export const ZADANIYA = [['0', 'все подряд'], ['1', 'площадь'], ['2', 'диагонали и сторона'], ['3', 'углы'], ['4', 'высота и окружность'], ['5', 'верно или неверно']];
const chitat = (t) => { const s = String(t ?? '').replace(/^[a-zа-я∠₁₂ ]+=/i, '').replace(/([сcдm])[мm]\s*(\^?2|²)?/gi, '').replace(/[a-zа-я=²°]/gi, ''); const v = chislo(s); return v === null || Number.isNaN(v) ? null : v; };
const otv = (n, x) => ({ verno: (t) => { const q = chitat(t); return q !== null && Math.abs(q - n) < 0.0051; }, otvet: `${ch(n)}${x}` });
export function zadachaR(vid = 0, rnd = Math.random) {
  const sl = (p, q) => p + Math.floor(rnd() * (q - p + 1)); const vz = (m) => m[Math.floor(rnd() * m.length)]; const v = Number(vid) || sl(1, 5); const [q, p, c] = vz(TROYKI); const [d1, d2] = [2 * p, 2 * q]; const S = 2 * p * q; const t = tochkiR(d1, d2); const R = (pod, o = {}) => ({ t, o: { pod, ...o } }); const n = sl(3, 14);
  if (v === 1) { const w = sl(1, 5);
    if (w === 1) { const [m, k] = [sl(4, 16), sl(5, 20)]; const [x, y] = [Math.max(m, k), Math.min(m, k)]; return { vopros: `Диагонали ромба ${m} см и ${k} см. Найдите площадь.`, ...otv((m * k) / 2, ' см²'), razbor: [`S = d₁ · d₂ : 2 = ${m} · ${k} : 2 = ${ch((m * k) / 2)} (см²)`], ris: { t: tochkiR(x, y), o: { pod: { AC: x, BD: y } } } }; }
    if (w === 2) return { vopros: `Площадь ромба ${S} см², одна диагональ ${d1} см. Найдите другую диагональ.`, ...otv(d2, ' см'), razbor: ['S = d₁ · d₂ : 2, поэтому d₂ = 2S : d₁', `d₂ = ${2 * S} : ${d1} = ${d2} (см)`], ris: R({ AC: d1, BD: '?' }) };
    if (w === 3) { const [a, h] = vz([[10, 8], [12, 7], [15, 9], [9, 6], [20, 13], [14, 11], [8, 5], [16, 12]]); return { vopros: `Сторона ромба ${a} см, высота ${h} см. Найдите площадь.`, ...otv(a * h, ' см²'), razbor: [`S = a · h = ${a} · ${h} = ${a * h} (см²)`], ris: { t: tochki(a, a, Math.asin(h / a) / RAD, 70, 42), o: { vys: true, pod: { AD: a, h } } } }; }
    if (w === 4) { const a = 2 * n; const u = vz([30, 150]); return { vopros: `Сторона ромба ${a} см, один из углов ${u}°. Найдите площадь.`, ...otv((a * a) / 2, ' см²'), razbor: [`S = a² · sin ${u}° = ${a * a} · 0,5 = ${(a * a) / 2} (см²)`], ris: { t: tochki(a, a, 30, 70, 42), o: { pod: { AD: a, ...(u === 30 ? { A: '30°' } : { B: '150°' }) } } } }; }
    return { vopros: `Сторона ромба ${c} см, одна диагональ ${d1} см. Найдите площадь.`, ...otv(S, ' см²'), razbor: [`Половина диагонали ${p} см. Половина другой: √(${c * c} − ${p * p}) = ${q} (см)`, `S = ${d1} · ${d2} : 2 = ${S} (см²)`], ris: R({ AC: d1, AB: c }) }; }
  if (v === 2) { const w = sl(1, 5);
    if (w === 1) return { vopros: `Диагонали ромба ${d1} см и ${d2} см. Найдите сторону.`, ...otv(c, ' см'), razbor: [`Половины диагоналей ${p} см и ${q} см – катеты.`, `a = √(${p * p} + ${q * q}) = √${c * c} = ${c} (см)`], ris: R({ AC: d1, BD: d2, AB: '?' }) };
    if (w === 2) return { vopros: `Сторона ромба ${c} см, одна диагональ ${d2} см. Найдите другую диагональ.`, ...otv(d1, ' см'), razbor: [`Половина диагонали ${q} см.`, `Половина другой: √(${c * c} − ${q * q}) = ${p} (см), вся диагональ ${d1} см`], ris: R({ AC: '?', BD: d2, AB: c }) };
    if (w === 3) return { vopros: `Диагонали ромба ${d1} см и ${d2} см. Найдите периметр.`, ...otv(4 * c, ' см'), razbor: [`Сторона: √(${p}² + ${q}²) = ${c} (см)`, `P = 4 · ${c} = ${4 * c} (см)`], ris: R({ AC: d1, BD: d2 }) };
    if (w === 4) return { vopros: `Острый угол ромба 60°, меньшая диагональ ${n} см. Найдите периметр.`, ...otv(4 * n, ' см'), razbor: ['Треугольник ABD равнобедренный с углом 60°, значит, равносторонний: сторона равна меньшей диагонали.', `P = 4 · ${n} = ${4 * n} (см)`], ris: { t: tochkiR(Math.sqrt(3), 1), o: { diag: 'BD', pod: { A: '60°', BD: n } } } };
    return { vopros: `Сторона ромба ${n}√3, острый угол 60°. Найдите большую диагональ.`, ...otv(3 * n, ''), razbor: [`Меньшая диагональ равна стороне, её половина ${n}√3 : 2.`, `Половина большей: √(${3 * n * n} − ${ch((3 * n * n) / 4)}) = ${ch(1.5 * n)}, вся диагональ ${3 * n}`], ris: { t: tochkiR(Math.sqrt(3), 1), o: { diag: 'AC', pod: { AB: `${n}√3`, AC: '?' } } } }; }
  if (v === 3) { const w = sl(1, 6); const u = vz([17, 22, 24, 28, 31, 33, 36, 38, 41]); const A = 2 * u; const T = tochkiR(1, Math.tan(u * RAD)); const m = vz([2, 3, 4, 5, 8]);
    if (w === 1) return { vopros: `Один из углов ромба ${A}°. Найдите больший угол.`, ...otv(180 - A, '°'), razbor: ['Соседние углы ромба дают в сумме 180°.', `180° − ${A}° = ${180 - A}°`], ris: { t: T, o: { diag: '', pod: { A: `${A}°`, B: '?' } } } };
    if (w === 2) return { vopros: `Диагональ ромба образует со стороной угол ${u}°. Найдите больший угол ромба.`, ...otv(180 - A, '°'), razbor: [`Диагональ делит угол пополам: 2 · ${u}° = ${A}°`, `180° − ${A}° = ${180 - A}°`], ris: { t: T, o: { diag: 'AC', pod: { OAB: `${u}°` }, dop: [['B', 'A', 'C', 1]] } } };
    if (w === 3) return { vopros: `Диагонали ромба ABCD пересекаются в точке O, угол ABO равен ${90 - u}°. Найдите угол BAD.`, ...otv(A, '°'), razbor: [`В треугольнике ABO угол O прямой: ∠BAO = 90° − ${90 - u}° = ${u}°`, `AC делит угол A пополам: ∠BAD = 2 · ${u}° = ${A}°`], ris: { t: T, o: { pod: { ABO: `${90 - u}°` } } } };
    if (w === 4) return { vopros: `Один угол ромба в ${m} раз${m < 5 ? 'а' : ''} больше другого. Найдите меньший угол.`, ...otv(180 / (m + 1), '°'), razbor: [`x + ${m}x = 180°, ${m + 1}x = 180°, x = ${180 / (m + 1)}°`] };
    if (w === 5) return { vopros: 'Меньшая диагональ ромба равна его стороне. Найдите больший угол ромба.', ...otv(120, '°'), razbor: ['Диагональ делит ромб на два равносторонних треугольника, поэтому острый угол 60°.', '180° − 60° = 120°'], ris: { t: tochkiR(Math.sqrt(3), 1), o: { diag: 'BD', sh: [...RAVNY, ['B', 'D', 1]] } } };
    return { vopros: `BH – высота ромба ABCD, проведённая к стороне AD. Угол ABH равен ${90 - A}°. Найдите угол ABC.`, ...otv(180 - A, '°'), razbor: [`В треугольнике ABH угол H прямой: ∠A = 90° − ${90 - A}° = ${A}°`, `∠ABC = 180° − ${A}° = ${180 - A}°`], ris: { t: tochki(1, 1, A, 70, 42), o: { vys: true } } }; }
  if (v === 4) { const w = sl(1, 5); const h = S / c;
    if (w === 1) { const [a, x] = vz([[10, 8], [12, 7], [15, 9], [9, 6], [20, 13], [14, 11], [8, 5], [16, 12]]); return { vopros: `Площадь ромба ${a * x} см², периметр ${4 * a} см. Найдите высоту.`, ...otv(x, ' см'), razbor: [`a = ${4 * a} : 4 = ${a} (см)`, `h = S : a = ${a * x} : ${a} = ${x} (см)`], ris: { t: tochki(a, a, Math.asin(x / a) / RAD, 70, 42), o: { vys: true, pod: { h: '?' } } } }; }
    if (w === 2) return { vopros: `Сторона ромба ${2 * n} см, острый угол 30°. Найдите высоту.`, ...otv(n, ' см'), razbor: ['Высота лежит против угла 30° в треугольнике, где сторона ромба – гипотенуза.', `h = ${2 * n} : 2 = ${n} (см)`], ris: { t: tochki(1, 1, 30, 70, 42), o: { vys: true, pod: { AB: 2 * n, A: '30°', h: '?' } } } };
    if (w === 3) return { vopros: `Диагонали ромба ${d1} см и ${d2} см. Найдите высоту. Если ответ не целый, округлите до сотых.`, ...otv(h, ' см'), razbor: [`S = ${d1} · ${d2} : 2 = ${S} (см²), a = √(${p}² + ${q}²) = ${c} (см)`, `h = S : a = ${S} : ${c} ${e(h)} (см)`], ris: R({ AC: d1, BD: d2 }) };
    if (w === 4) { const rr = sl(3, 12); return { vopros: `Высота ромба ${2 * rr} см. Найдите радиус вписанной окружности.`, ...otv(rr, ' см'), razbor: ['Диаметр вписанной окружности равен высоте ромба.', `r = ${2 * rr} : 2 = ${rr} (см)`], ris: { t: tochkiR(4, 3), o: { krug: true, pod: { OK: '?' } } } }; }
    return { vopros: `Высота BH ромба ABCD делит сторону AD на отрезки AH = ${q} и HD = ${c - q}. Найдите высоту.`, ...otv(p, ''), razbor: [`AB = AD = ${q} + ${c - q} = ${c}`, `BH = √(${c * c} − ${q * q}) = √${p * p} = ${p}`], ris: { t: tochki(1, 1, mezhdu(Math.acos(q / c) / RAD, 30, 72), 70, 42), o: { vys: true, pod: { h: '?' } } } }; }
  const [u, da, po] = vz(UTVERZHDENIYA); return { vopros: `Верно ли утверждение? ${u}`, verno: (s) => (/^\s*(да|да, верно|верно|в|\+|1)\s*\.?\s*$/i.test(s) ? 1 : /^\s*(нет|нет, неверно|неверно|не верно|н|-|–|−|0)\s*\.?\s*$/i.test(s) ? 0 : -1) === da, otvet: da ? 'да, верно' : 'нет, неверно', razbor: [po] };
}

// Площади треугольника, трапеции и других четырёхугольников: точный ответ с корнем, шаги решения, чертёж.
import { chislom, delit, drob, korenDrobi, korenSlovom, minus, okrugl, plus, ravno, sravnit, tochno, umn } from './schet.js';

const D = (a, b = 1) => drob(BigInt(a), BigInt(b)); const DVA = D(2); const POL = D(1, 2); const kv = (x) => umn(x, x);
const sk = (x) => (/[/−]/.test(tochno(x)) ? `(${tochno(x)})` : tochno(x));
/** Ответ k·√m: точная запись, число, целиком ли без корня. */
export const otvet = (k, m = 1n) => { const chislo = chislom(k) * Math.sqrt(Number(m)); const slovom = korenSlovom({ k, m }); return { k, m, slovom, chislo, tochnoe: m === 1n && !slovom.includes('/') }; };
export const priblizhenno = (r, n = 2) => (r.tochnoe ? '' : ` ≈ ${okrugl(r.chislo, n)}`);
const polozhitelnye = (...x) => (x.some((q) => q[0] <= 0n) ? 'Введите размеры больше нуля.' : '');

/** Синус угла в градусах: у 30, 45, 60, 90, 120, 135 и 150 точный, у остальных округляем только пояснение. */
export function sinus(u) {
  const t = { 30: [1n, 1n], 150: [1n, 1n], 45: [1n, 2n], 135: [1n, 2n], 60: [1n, 3n], 120: [1n, 3n], 90: [2n, 1n] }[tochno(u)];
  if (t) { const [k, m] = [drob(t[0], 2n), t[1]]; return { k, m, zapis: `sin ${tochno(u)}° = ${korenSlovom({ k, m })}` }; }
  const rad = chislom(sravnit(u, D(90)) > 0 ? minus(D(180), u) : u) * Math.PI / 180;
  const s = Math.sin(rad);
  // Сохраняем все значащие цифры Number в принятом здесь формате дроби.
  const [mantissa, exp] = s.toExponential(16).split('e');
  const k = drob(BigInt(mantissa.replace('.', '')), 10n ** BigInt(16 - Number(exp)));
  return { k, m: 1n, zapis: `sin ${sk(u)}° ≈ ${okrugl(s, 4, true)}`, primerno: true };
}
const ugolPlokh = (u) => (u[0] <= 0n || sravnit(u, D(180)) >= 0 ? 'Угол должен быть больше 0° и меньше 180°.' : '');

/** Формула Герона: стороны – дроби. */
export function geron(a, b, c) {
  const p = umn(plus(plus(a, b), c), POL); const [x, y, z] = [minus(p, a), minus(p, b), minus(p, c)];
  if ([x, y, z].some((q) => q[0] <= 0n)) { const s = [a, b, c].sort(sravnit); return { oshibka: `Проверьте стороны. Сумма ${tochno(s[0])} + ${tochno(s[1])} должна быть больше ${tochno(s[2])}.` }; }
  const q = umn(umn(p, x), umn(y, z)); const { k, m } = korenDrobi(q); return { ...otvet(k, m), p, raznosti: [x, y, z], pod: q };
}

/* ---------- Чертежи: точки в обычных координатах, поле 320 × 220 ---------- */
const n1 = (v) => v.toFixed(1);
/** T – вершины; storony – подписи сторон по порядку; linii – [[точка, точка, подпись, где на линии 0…1]] пунктиром; pryamoy – номер вершины с прямым углом. */
export function chertyozh(T, { storony = [], linii = [], vershiny = [], pryamye = [], nazv = 'Чертёж фигуры' } = {}, esc = (x) => x) {
  const vse = [...T, ...linii.flatMap((l) => l.slice(0, 2))]; const [x0, x1] = [Math.min(...vse.map((p) => p[0])), Math.max(...vse.map((p) => p[0]))]; const [y0, y1] = [Math.min(...vse.map((p) => p[1])), Math.max(...vse.map((p) => p[1]))];
  const k = Math.min(212 / (x1 - x0 || 1), 142 / (y1 - y0 || 1)); const sx = 160 - ((x0 + x1) / 2) * k; const sy = 108 + ((y0 + y1) / 2) * k; const P = (p) => [sx + p[0] * k, sy - p[1] * k];
  const Q = T.map(P); const cx = Q.reduce((s, p) => s + p[0], 0) / Q.length; const cy = Q.reduce((s, p) => s + p[1], 0) / Q.length; const out = [];
  out.push(`<path d="M${Q.map((p) => p.map(n1).join(' ')).join('L')}Z" fill="#fff3c9" stroke="#121212" stroke-width="2.5" stroke-linejoin="round"/>`);
  for (const [a, b] of pryamye) { const [p, q, r] = [P(a), P(b[0]), P(b[1])]; const e = (u) => { const d = Math.hypot(u[0] - p[0], u[1] - p[1]) || 1; return [((u[0] - p[0]) / d) * 11, ((u[1] - p[1]) / d) * 11]; }; const [e1, e2] = [e(q), e(r)]; out.push(`<path d="M${n1(p[0] + e1[0])} ${n1(p[1] + e1[1])}l${n1(e2[0])} ${n1(e2[1])}l${n1(-e1[0])} ${n1(-e1[1])}" fill="none" stroke="#121212" stroke-width="1.6"/>`); }
  const podpis = (t, x, y, c = '#121212', a = 'middle') => out.push(`<text x="${n1(x)}" y="${n1(y)}" text-anchor="${a}" font-size="17" font-weight="700" fill="${c}">${esc(t)}</text>`);
  for (const [a, b, t, g = 0.5] of linii) { const [p, q] = [P(a), P(b)]; out.push(`<path d="M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}" stroke="#b30062" stroke-width="2" stroke-dasharray="6 5"/>`); if (t) { const [x, y] = [p[0] + (q[0] - p[0]) * g, p[1] + (q[1] - p[1]) * g]; if (Math.abs(q[1] - p[1]) < 0.2 * Math.abs(q[0] - p[0])) podpis(t, x, y - 7, '#b30062'); else podpis(t, x + 8, y + 6, '#b30062', 'start'); } }
  storony.forEach((t, i) => { if (t === '' || t == null) return; const [p, q] = [Q[i], Q[(i + 1) % Q.length]]; let [nx, ny] = [q[1] - p[1], p[0] - q[0]]; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d; const [mx, my] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if ((mx - cx) * nx + (my - cy) * ny < 0) { nx = -nx; ny = -ny; } podpis(t, mx + nx * 13, my + ny * 17 + 6, '#121212', nx > 0.35 ? 'start' : nx < -0.35 ? 'end' : 'middle'); });
  vershiny.forEach((t, i) => { if (!t) return; const [p, d] = [Q[i], Math.hypot(Q[i][0] - cx, Q[i][1] - cy) || 1]; podpis(t, p[0] + ((p[0] - cx) / d) * 16, p[1] + ((p[1] - cy) / d) * 16 + 6); });
  return `<svg viewBox="0 0 320 220" role="img" aria-label="${esc(nazv)}">${out.join('')}</svg>`;
}
const vmeru = (h, a) => Math.min(1.1 * a, Math.max(0.3 * a, h));
const risVysota = (a, h, pa, ph) => { const x = 0.36 * a; const v = vmeru(h, a); return [[[0, 0], [a, 0], [x, v]], { storony: [pa], linii: [[[x, 0], [x, v], ph]], pryamye: [[[x, 0], [[x, 1], [a, 0]]]] }]; };
const poStoronam = (a, b, c) => { const x = (a * a + b * b - c * c) / (2 * a); return [[0, 0], [a, 0], [x, Math.sqrt(Math.max(0, b * b - x * x))]]; };
const trap = (a, b, h, x) => [[0, 0], [a, 0], [x + b, h], [x, h]];

/** Способы: n – что известно, polya – [подпись, пример], schet(дроби) → { oshibka } или ответ с shagi и risunok [точки, подписи]. */
const s2 = (x) => tochno(x);
export const TREUGOLNIK = {
  ah: { n: 'основание и высоту', formula: 'S = a · h : 2', polya: [['Основание a', '8'], ['Высота h', '5']], schet: (a, h) => { const o = polozhitelnye(a, h); if (o) return { oshibka: o }; const p = umn(a, h); const r = otvet(umn(p, POL)); return { ...r, shagi: ['S = a · h : 2', `S = ${s2(a)} · ${s2(h)} : 2 = ${s2(p)} : 2 = ${r.slovom}`], risunok: risVysota(chislom(a), chislom(h), s2(a), s2(h)) }; } },
  kat: { n: 'два катета, треугольник прямоугольный', formula: 'S = a · b : 2', polya: [['Катет a', '6'], ['Катет b', '8']], schet: (a, b) => { const o = polozhitelnye(a, b); if (o) return { oshibka: o }; const p = umn(a, b); const r = otvet(umn(p, POL)); const [x, y] = [chislom(b), chislom(a)]; const v = vmeru(y, x); return { ...r, shagi: ['Один катет – основание, другой – высота: S = a · b : 2', `S = ${s2(a)} · ${s2(b)} : 2 = ${s2(p)} : 2 = ${r.slovom}`], risunok: [[[0, 0], [x, 0], [0, v]], { storony: [s2(b), '', s2(a)], pryamye: [[[0, 0], [[x, 0], [0, v]]]] }] }; } },
  abc: { n: 'три стороны, формула Герона', formula: 'S = √(p(p − a)(p − b)(p − c))', polya: [['Сторона a', '14'], ['Сторона b', '13'], ['Сторона c', '15']], schet: (a, b, c) => { const o = polozhitelnye(a, b, c); if (o) return { oshibka: o }; const r = geron(a, b, c); if (r.oshibka) return r; const [x, y, z] = r.raznosti; return { ...r, shagi: [`Полупериметр: p = (${s2(a)} + ${s2(b)} + ${s2(c)}) : 2 = ${s2(r.p)}`, `Вычитаем стороны: ${s2(r.p)} − ${s2(a)} = ${s2(x)}; ${s2(r.p)} − ${s2(b)} = ${s2(y)}; ${s2(r.p)} − ${s2(c)} = ${s2(z)}`, `S = √(${[r.p, x, y, z].map(sk).join(' · ')}) = √${sk(r.pod)}${r.slovom === `√${sk(r.pod)}` ? '' : ` = ${r.slovom}`}${priblizhenno(r)}`], risunok: [poStoronam(...[a, b, c].map(chislom)), { storony: [s2(a), s2(c), s2(b)] }] }; } },
  abu: { n: 'две стороны и угол между ними', formula: 'S = a · b · sin γ : 2', polya: [['Сторона a', '10'], ['Сторона b', '7'], ['Угол γ, градусов', '30']], schet: (a, b, u) => { const o = polozhitelnye(a, b) || ugolPlokh(u); if (o) return { oshibka: o }; const s = sinus(u); const r = otvet(umn(umn(umn(a, b), POL), s.k), s.m); const f = (chislom(u) * Math.PI) / 180; const [x, y] = [chislom(a), chislom(b)]; return { ...r, ...(s.primerno ? { tochnoe: false, slovom: okrugl(r.chislo, 2, true), okrugleno: true } : {}), shagi: ['S = a · b · sin γ : 2', s.zapis, `S = ${s2(a)} · ${s2(b)} · ${s.primerno ? `sin ${sk(u)}°` : korenSlovom(s).replace(/^(.*[/√].*)$/, '($1)')} : 2 ${s.primerno ? '≈' : '='} ${s.primerno ? okrugl(r.chislo, 2, true) : r.slovom + priblizhenno(r)}`], risunok: [[[0, 0], [x, 0], [y * Math.cos(f), y * Math.sin(f)]], { storony: [s2(a), '', s2(b)], vershiny: [`${s2(u)}°`] }] }; } },
  rav: { n: 'сторону равностороннего треугольника', formula: 'S = a² · √3 : 4', polya: [['Сторона a', '6']], schet: (a) => { const o = polozhitelnye(a); if (o) return { oshibka: o }; const r = otvet(umn(kv(a), D(1, 4)), 3n); const x = chislom(a); return { ...r, shagi: ['S = a² · √3 : 4', `S = ${s2(kv(a))} · √3 : 4 = ${r.slovom}${priblizhenno(r)}`], risunok: [poStoronam(x, x, x), { storony: [s2(a), s2(a), s2(a)] }] }; } },
  xy: { n: 'координаты вершин', formula: 'S = |(x₂ − x₁)(y₃ − y₁) − (x₃ − x₁)(y₂ − y₁)| : 2', polya: [['x₁', '1'], ['y₁', '1'], ['x₂', '7'], ['y₂', '2'], ['x₃', '3'], ['y₃', '6']], lyubye: true, schet: (x1, y1, x2, y2, x3, y3) => { const [a, b, c, d] = [minus(x2, x1), minus(y3, y1), minus(x3, x1), minus(y2, y1)]; let q = minus(umn(a, b), umn(c, d)); if (!q[0]) return { oshibka: 'Точки лежат на одной прямой. Измените координаты одной из них.' }; const z = q; if (q[0] < 0n) q = [-q[0], q[1]]; const r = otvet(umn(q, POL)); const v = [[x1, y1], [x2, y2], [x3, y3]].map((p) => p.map(chislom)); return { ...r, shagi: [`x₂ − x₁ = ${s2(a)}; y₃ − y₁ = ${s2(b)}; x₃ − x₁ = ${s2(c)}; y₂ − y₁ = ${s2(d)}`, `${sk(a)} · ${sk(b)} − ${sk(c)} · ${sk(d)} = ${s2(z)}`, `S = |${s2(z)}| : 2 = ${r.slovom}`], risunok: [v, { vershiny: ['A', 'B', 'C'] }] }; } },
  pr: { n: 'периметр и радиус вписанной окружности', formula: 'S = P : 2 · r', polya: [['Периметр P', '24'], ['Радиус r', '2']], schet: (P, q) => { const o = polozhitelnye(P, q); if (o) return { oshibka: o }; if (sravnit(kv(P), umn(D(108), kv(q))) < 0) return { oshibka: 'Уменьшите радиус. При данном периметре он наибольший у равностороннего треугольника.' }; const p = umn(P, POL); const r = otvet(umn(p, q)); return { ...r, shagi: ['S = p · r, где p – половина периметра', `p = ${s2(P)} : 2 = ${s2(p)}`, `S = ${s2(p)} · ${s2(q)} = ${r.slovom}`] }; } },
  R: { n: 'три стороны и радиус описанной окружности', formula: 'S = a · b · c : (4R)', polya: [['Сторона a', '6'], ['Сторона b', '8'], ['Сторона c', '10'], ['Радиус R', '5']], schet: (a, b, c, R) => { const o = polozhitelnye(a, b, c, R); if (o) return { oshibka: o }; const g = geron(a, b, c); if (g.oshibka) return g; const p = umn(umn(a, b), c);
    if (sravnit(kv(p), umn(umn(D(16), kv(R)), g.pod))) {
      return { oshibka: `Проверьте радиус. Если он округлён, используйте площадь по сторонам. R ≈ ${okrugl(chislom(p) / 4 / g.chislo, 4, true)}, по формуле Герона S = ${g.slovom}${priblizhenno(g)}.` };
    }
    const r = otvet(delit(p, umn(R, D(4))));
    return { ...r, shagi: ['S = a · b · c : (4R)', `S = ${s2(a)} · ${s2(b)} · ${s2(c)} : (4 · ${s2(R)}) = ${s2(p)} : ${sk(umn(R, D(4)))} = ${r.slovom}`] }; } },
};
const ravnye = 'Введите разные основания. Для равных выберите параллелограмм.';
const poBokam = (a, b, c, d) => {
  const o = polozhitelnye(a, b, c, d); if (o) return { oshibka: o }; if (!sravnit(a, b)) return { oshibka: ravnye };
  const zam = sravnit(a, b) < 0; const [B, M, l, p] = zam ? [b, a, c, d] : [a, b, c, d]; const e = minus(B, M); const t = geron(e, l, p); if (t.oshibka) return { oshibka: 'Проверьте основания и боковые стороны. Такая трапеция невозможна.' };
  const r = otvet(umn(t.k, delit(plus(a, b), e)), t.m); const h = otvet(umn(t.k, delit(DVA, e)), t.m); const [x0, y0, z0] = [e, l, p].map(chislom); const x = (x0 * x0 + y0 * y0 - z0 * z0) / (2 * x0);
  return { ...r, h, shagi: [`Сдвинем боковую сторону: получится треугольник со сторонами ${s2(B)} − ${s2(M)} = ${s2(e)}, ${s2(l)} и ${s2(p)}`, `Его площадь по формуле Герона: ${t.slovom}${priblizhenno(t)}`, `Высота: h = 2 · ${t.slovom.includes('/') ? `(${t.slovom})` : t.slovom} : ${sk(e)} = ${h.slovom}${priblizhenno(h)}`, `S = (${s2(a)} + ${s2(b)}) : 2 · h = ${s2(umn(plus(a, b), POL))} · ${h.slovom.includes('/') ? `(${h.slovom})` : h.slovom} = ${r.slovom}${priblizhenno(r)}`], risunok: [trap(chislom(B), chislom(M), h.chislo, x), { storony: [s2(B), s2(p), s2(M), s2(l)] }] };
};
const risTrap = (a, b, h, pod) => { const [B, M] = a >= b ? [a, b] : [b, a]; const v = vmeru(h, B); const x = 0.42 * (B - M); return [trap(B, M, v, x), { storony: [a >= b ? pod[0] : pod[1], '', a >= b ? pod[1] : pod[0]], linii: [[[x, 0], [x, v], pod[2]]], pryamye: [[[x, 0], [[x, 1], [B, 0]]]] }]; };
export const TRAPECIYA = {
  abh: { n: 'два основания и высоту', formula: 'S = (a + b) : 2 · h', polya: [['Основание a', '10'], ['Основание b', '6'], ['Высота h', '4']], schet: (a, b, h) => { const o = polozhitelnye(a, b, h); if (o) return { oshibka: o }; if (!sravnit(a, b)) return { oshibka: ravnye }; const s = plus(a, b); const m = umn(s, POL); const r = otvet(umn(m, h)); return { ...r, shagi: ['S = (a + b) : 2 · h', `(${s2(a)} + ${s2(b)}) : 2 = ${s2(s)} : 2 = ${s2(m)}`, `S = ${s2(m)} · ${s2(h)} = ${r.slovom}`], risunok: risTrap(chislom(a), chislom(b), chislom(h), [s2(a), s2(b), s2(h)]) }; } },
  mh: { n: 'среднюю линию и высоту', formula: 'S = m · h', polya: [['Средняя линия m', '8'], ['Высота h', '4']], schet: (m, h) => { const o = polozhitelnye(m, h); if (o) return { oshibka: o }; const r = otvet(umn(m, h)); const x = chislom(m); const [T, p] = risTrap(1.25 * x, 0.75 * x, chislom(h), ['', '', s2(h)]); const v = T[2][1]; const sr = [[(T[0][0] + T[3][0]) / 2, v / 2], [(T[1][0] + T[2][0]) / 2, v / 2], `m = ${s2(m)}`]; return { ...r, shagi: ['Средняя линия равна половине суммы оснований, поэтому S = m · h', `S = ${s2(m)} · ${s2(h)} = ${r.slovom}`], risunok: [T, { ...p, linii: [[...p.linii[0], 0.24], sr] }] }; } },
  abcd: { n: 'четыре стороны', formula: 'S = (a + b) : 2 · h, высоту находим по сторонам', polya: [['Основание a', '14'], ['Основание b', '4'], ['Боковая c', '6'], ['Боковая d', '8']], schet: poBokam },
  rb: { n: 'стороны равнобедренной трапеции', formula: 'S = (a + b) : 2 · √(c² − ((a − b) : 2)²)', polya: [['Основание a', '16'], ['Основание b', '6'], ['Боковая сторона c', '13']], schet: (a, b, c) => { const o = polozhitelnye(a, b, c); if (o) return { oshibka: o }; if (!sravnit(a, b)) return { oshibka: ravnye }; const [bol, mal] = [a, b].sort(sravnit).reverse(); const e = umn(minus(bol, mal), POL); const q = minus(kv(c), kv(e)); if (q[0] <= 0n) return { oshibka: 'Увеличьте боковую сторону трапеции.' }; const t = korenDrobi(q); const h = otvet(t.k, t.m); const m = umn(plus(a, b), POL); const r = otvet(umn(t.k, m), t.m); const [B, M] = [a, b].map(chislom).sort((x, y) => y - x); return { ...r, h, shagi: [`Опустим высоту. Она отрежет от основания отрезок (${s2(bol)} − ${s2(mal)}) : 2 = ${s2(e)}`, `По теореме Пифагора h = √(${s2(kv(c))} − ${s2(kv(e))}) = √${sk(q)}${h.slovom === `√${sk(q)}` ? '' : ` = ${h.slovom}`}${priblizhenno(h)}`, `S = (${s2(a)} + ${s2(b)}) : 2 · ${h.slovom} = ${s2(m)} · ${h.slovom} = ${r.slovom}${priblizhenno(r)}`], risunok: [trap(B, M, h.chislo, (B - M) / 2), { storony: [sravnit(a, b) < 0 ? s2(b) : s2(a), s2(c), sravnit(a, b) < 0 ? s2(a) : s2(b), s2(c)], linii: [[[(B - M) / 2, 0], [(B - M) / 2, h.chislo], 'h']] }] }; } },
  dd: { n: 'диагонали и угол между ними', formula: 'S = d₁ · d₂ · sin α : 2', polya: [['Диагональ d₁', '10'], ['Диагональ d₂', '8'], ['Угол между ними, градусов', '90']], schet: (a, b, u) => { const r = TREUGOLNIK.abu.schet(a, b, u); if (r.oshibka) return r;
    // Диагонали делятся в отношении 3 : 2. Основания параллельны по подобию.
    const [, [x], [u2, h]] = r.risunok[0];
    // Повернём обе диагонали так, чтобы их концы лежали на горизонтальных основаниях.
    const len = Math.hypot(x - u2, h);
    const v = [x * (x - u2) / len, x * h / len];
    const w = [(u2 * (x - u2) - h * h) / len, v[1]];
    const chast = ([x, y], k) => [x * k, y * k];
    const T = [chast(v, -0.6), chast(w, -0.6), chast(v, 0.4), chast(w, 0.4)];
    return { ...r, shagi: ['S = d₁ · d₂ · sin α : 2', ...r.shagi.slice(1)], risunok: [T, { linii: [[T[0], T[2], ''], [T[1], T[3], `${s2(u)}°`, 0.46]] }] };
  } },
};
const prostoy = (n, formula, polya, f, zapis, ris, proverka) => ({ n, formula, polya, schet: (...x) => { const o = polozhitelnye(...x) || proverka?.(...x); if (o) return { oshibka: o }; const r = otvet(f(...x)); return { ...r, shagi: [formula, `S = ${zapis(...x.map(s2))} = ${r.slovom}`], risunok: ris(...x.map(chislom), ...x.map(s2)) }; } });
const naklon = (a, h, x) => [[0, 0], [a, 0], [a + x, h], [x, h]];
export const DRUGIE = {
  par: prostoy('параллелограмм: сторону и высоту', 'S = a · h', [['Сторона a', '9'], ['Высота h', '4']], umn, (a, h) => `${a} · ${h}`, (a, h, pa, ph) => { const v = vmeru(h, a); const x = 0.3 * a; return [naklon(a, v, x), { storony: [pa], linii: [[[x, 0], [x, v], ph]], pryamye: [[[x, 0], [[x, 1], [a, 0]]]] }]; }),
  paru: { n: 'параллелограмм: две стороны и угол', formula: 'S = a · b · sin α', polya: [['Сторона a', '9'], ['Сторона b', '6'], ['Угол α, градусов', '60']], schet: (a, b, u) => { const o = polozhitelnye(a, b) || ugolPlokh(u); if (o) return { oshibka: o }; const s = sinus(u); const r = otvet(umn(umn(a, b), s.k), s.m); const f = (chislom(u) * Math.PI) / 180; const [x, y] = [chislom(a), chislom(b)]; return { ...r, ...(s.primerno ? { tochnoe: false, slovom: okrugl(r.chislo, 2, true), okrugleno: true } : {}), shagi: ['S = a · b · sin α', s.zapis, `S = ${s2(a)} · ${s2(b)} · ${s.primerno ? `sin ${sk(u)}°` : `(${korenSlovom(s)})`} ${s.primerno ? `≈ ${okrugl(r.chislo, 2, true)}` : `= ${r.slovom}${priblizhenno(r)}`}`], risunok: [naklon(x, y * Math.sin(f), y * Math.cos(f)), { storony: [s2(a), s2(b)], vershiny: [`${s2(u)}°`] }] }; } },
  romb: prostoy('ромб: две диагонали', 'S = d₁ · d₂ : 2', [['Диагональ d₁', '10'], ['Диагональ d₂', '6']], (a, b) => umn(umn(a, b), POL), (a, b) => `${a} · ${b} : 2`, (a, b, pa, pb) => { const v = vmeru(b, a); return [[[0, v / 2], [a / 2, 0], [a, v / 2], [a / 2, v]], { linii: [[[0, v / 2], [a, v / 2], ''], [[a / 2, 0], [a / 2, v], '']], vershiny: ['', `d₂ = ${pb}`, `d₁ = ${pa}`, ''] }]; }),
  rombh: prostoy('ромб: сторону и высоту', 'S = a · h', [['Сторона a', '7'], ['Высота h', '6']], umn, (a, h) => `${a} · ${h}`, (a, h, pa, ph) => { const v = h; const x = Math.sqrt(a * a - v * v); return [naklon(a, v, x), { storony: [pa, pa], linii: [[[x, 0], [x, v], ph]] }]; }, (a, h) => sravnit(h, a) > 0 && 'Введите высоту не больше стороны ромба.'),
  prya: prostoy('прямоугольник: две стороны', 'S = a · b', [['Сторона a', '12'], ['Сторона b', '5']], umn, (a, b) => `${a} · ${b}`, (a, b, pa, pb) => { const v = vmeru(b, a); return [naklon(a, v, 0), { storony: [pa, pb] }]; }),
  kvad: prostoy('квадрат: сторону', 'S = a²', [['Сторона a', '7']], kv, (a) => `${/[/−]/.test(a) ? `(${a})` : a}²`, (a, pa) => [naklon(a, a, 0), { storony: [pa] }]),
  kvadd: prostoy('квадрат: диагональ', 'S = d² : 2', [['Диагональ d', '10']], (d) => umn(kv(d), POL), (d) => `${/[/−]/.test(d) ? `(${d})` : d}² : 2`, (d, pd) => [naklon(d, d, 0), { linii: [[[0, 0], [d, d], pd]] }]),
};
/** Обратные задачи: площадь известна. iskomoe – что найдём. */
const obr = (n, chto, polya, f, shagi, ravny) => ({ n, chto, polya, schet: (...x) => { const o = polozhitelnye(...x); if (o) return { oshibka: o }; const k = f(...x); if (ravny?.(k, ...x)) return { oshibka: ravnye }; if (k[0] <= 0n) return { oshibka: 'С такими числами сторона не получается: проверьте площадь и размеры.' }; const r = otvet(k); return { ...r, shagi: shagi(...x.map(sk)).map((t, i, a) => (i === a.length - 1 ? `${t} ${ravno(k, 4)}` : t)) }; } });
export const OBRATNO = {
  treugolnik: {
    h: obr('высоту по площади и основанию', 'Высота h', [['Площадь S', '24'], ['Основание a', '8']], (S, a) => delit(umn(S, DVA), a), (S, a) => ['h = 2 · S : a', `h = 2 · ${S} : ${a}`]),
    a: obr('основание по площади и высоте', 'Основание a', [['Площадь S', '24'], ['Высота h', '6']], (S, h) => delit(umn(S, DVA), h), (S, h) => ['a = 2 · S : h', `a = 2 · ${S} : ${h}`]),
    kat: obr('второй катет по площади и катету', 'Катет b', [['Площадь S', '30'], ['Катет a', '5']], (S, a) => delit(umn(S, DVA), a), (S, a) => ['b = 2 · S : a', `b = 2 · ${S} : ${a}`]),
  },
  trapeciya: {
    h: obr('высоту по площади и основаниям', 'Высота h', [['Площадь S', '40'], ['Основание a', '12'], ['Основание b', '8']], (S, a, b) => delit(umn(S, DVA), plus(a, b)), (S, a, b) => ['h = 2 · S : (a + b)', `h = 2 · ${S} : (${a} + ${b})`], (h, S, a, b) => !sravnit(a, b)),
    a: obr('основание по площади, высоте и другому основанию', 'Основание a', [['Площадь S', '45'], ['Высота h', '5'], ['Основание b', '7']], (S, h, b) => minus(delit(umn(S, DVA), h), b), (S, h, b) => ['a = 2 · S : h − b', `a = 2 · ${S} : ${h} − ${b}`], (a, S, h, b) => !sravnit(a, b)),
    m: obr('среднюю линию по площади и высоте', 'Средняя линия m', [['Площадь S', '36'], ['Высота h', '4']], (S, h) => delit(S, h), (S, h) => ['m = S : h', `m = ${S} : ${h}`]),
  },
};

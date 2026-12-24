// Рисунки по шагам: помощники для описания рисунка, листы А4 и файл для показа на экране. Поле рисунка 100 × 100.
import { L, P, sheet, text } from './listy.mjs';
import { gotovo as gotovoIz, kadr as kadrIz } from '../../site/js/engine/shagi.js';

const f = (n) => String(Math.round(n * 100) / 100);
const t = ([x, y]) => `${f(x)} ${f(y)}`;
/** «20 40, 30 20!, 50 15» — точки; «!» — острый угол. */
export const tochki = (s) => (Array.isArray(s) ? s : s.split(',').map((q) => { const [x, y] = q.trim().split(/\s+/); return [+x, +y.replace('!', ''), q.includes('!')]; }));
/** Гладкая кривая через точки. k — мягкость: 0 — ломаная, 1 — обычная. */
const kuski = (p, zamk, k = 1) => {
  const n = p.length; const at = (i) => (zamk ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  const kas = (i) => { const [a, b, c] = [at(i - 1), at(i), at(i + 1)]; if (b[2]) return [0, 0]; const [dx, dy] = [c[0] - a[0], c[1] - a[1]]; const d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  return Array.from({ length: zamk ? n : n - 1 }, (_, i) => { const [a, b] = [at(i), at(i + 1)]; const l = (Math.hypot(b[0] - a[0], b[1] - a[1]) / 3) * 1.1 * k; const [u, v] = [kas(i), kas(i + 1)]; return [a, [a[0] + u[0] * l, a[1] + u[1] * l], [b[0] - v[0] * l, b[1] - v[1] * l], b]; });
};
const krivaya = (p, zamk, k) => `M${t(p[0])}${kuski(p, zamk, k).map(([, a, b, c]) => `C${t(a)} ${t(b)} ${t(c)}`).join('')}${zamk ? 'Z' : ''}`;
/** Замкнутая гладкая фигура. */
export const G = (s, k) => krivaya(tochki(s), true, k);
/** Часть края фигуры G: n кусков от точки i. Чтобы пятно легло точно на контур. */
export const kray = (s, i, n) => { const q = kuski(tochki(s), true); return [...q, ...q].slice(i, i + n).map(([, a, b, c]) => `C${t(a)} ${t(b)} ${t(c)}`).join(''); };
/** Незамкнутая линия. */
export const I = (s, k) => krivaya(tochki(s), false, k);
/** Толстая линия с круглым концом: хвост, лапа, хобот. a и b — половина толщины в начале и в конце. */
export const truba = (s, a, b = a, n = 8) => {
  const q = kuski(tochki(s), false); const [lev, prav] = [[], []];
  for (let i = 0; i <= n; i++) {
    const g = (i / n) * q.length; const j = Math.min(q.length - 1, Math.floor(g)); const u = g - j; const [A, B, C, D] = q[j]; const w = 1 - u;
    const xy = [0, 1].map((o) => w ** 3 * A[o] + 3 * w * w * u * B[o] + 3 * w * u * u * C[o] + u ** 3 * D[o]);
    const [dx, dy] = [0, 1].map((o) => w * w * (B[o] - A[o]) + 2 * w * u * (C[o] - B[o]) + u * u * (D[o] - C[o])); const l = Math.hypot(dx, dy) || 1; const r = a + (b - a) * (i / n);
    lev.push([xy[0] + (dy / l) * r, xy[1] - (dx / l) * r]); prav.unshift([xy[0] - (dy / l) * r, xy[1] + (dx / l) * r]);
  }
  return `${krivaya(lev, false)}A${f(b)} ${f(b)} 0 0 1 ${t(prav[0])}${krivaya(prav, false).replace(/^M[^C]*/, '')}A${f(a)} ${f(a)} 0 0 1 ${t(lev[0])}Z`;
};
/** Полоски поперёк той же толстой линии. doli — места от 0 до 1: число — линия, пара чисел — закрашенный поясок. v — выгиб. */
export const poloski = (s, a, b, doli, v = 0.45) => {
  const q = kuski(tochki(s), false);
  const srez = (g0) => { const g = g0 * q.length; const j = Math.min(q.length - 1, Math.floor(g)); const u = g - j; const [A, B, C, D] = q[j]; const w = 1 - u; const r = a + (b - a) * g0;
    const xy = [0, 1].map((o) => w ** 3 * A[o] + 3 * w * w * u * B[o] + 3 * w * u * u * C[o] + u ** 3 * D[o]);
    const d = [0, 1].map((o) => w * w * (B[o] - A[o]) + 2 * w * u * (C[o] - B[o]) + u * u * (D[o] - C[o])); const l = Math.hypot(...d) || 1; const [dx, dy] = d.map((n) => n / l);
    return { l: t([xy[0] + dy * r, xy[1] - dx * r]), p: t([xy[0] - dy * r, xy[1] + dx * r]), m: t([xy[0] - dx * r * v * 2, xy[1] - dy * r * v * 2]) }; };
  return doli.map((g) => { if (!Array.isArray(g)) { const { l, p, m } = srez(g); return `M${l}Q${m} ${p}`; } const kol = 4; const ryad = Array.from({ length: kol + 1 }, (_, i) => srez(g[0] + ((g[1] - g[0]) * i) / kol)); const k = ryad.at(-1); return `M${ryad.map((e) => e.l).join('L')}Q${k.m} ${k.p}L${ryad.slice(0, -1).reverse().map((e) => e.p).join('L')}Q${ryad[0].m} ${ryad[0].l}Z`; }).join('');
};
const otr = (p, os) => p.map(([x, y, u]) => [2 * os - x, y, u]);
/** Симметричная фигура: правая половина сверху вниз, первая и последняя точки на оси. */
export const S = (s, os = 50, k) => { const p = tochki(s); return krivaya([...p, ...otr(p.slice(1, -1), os).reverse()], true, k); };
/** Все точки симметричной фигуры, если край ещё понадобится: G(simm(…)) и kray(simm(…), i, n). */
export const simm = (s, os = 50) => { const p = tochki(s); return [...p, ...otr(p.slice(1, -1), os).reverse()]; };
/** Две зеркальные фигуры или линии сразу. */
export const D2 = (s, os = 50, zamk = true, k) => { const p = tochki(s); return krivaya(p, zamk, k) + krivaya(otr(p, os), zamk, k); };
const pov = ([x, y], cx, cy, a) => { const r = (a * Math.PI) / 180; return [cx + (x - cx) * Math.cos(r) - (y - cy) * Math.sin(r), cy + (x - cx) * Math.sin(r) + (y - cy) * Math.cos(r)]; };
export const oval = (x, y, a, b, ug = 0) => `M${t(pov([x - a, y], x, y, ug))}A${f(a)} ${f(b)} ${ug} 1 1 ${t(pov([x + a, y], x, y, ug))}A${f(a)} ${f(b)} ${ug} 1 1 ${t(pov([x - a, y], x, y, ug))}Z`;
export const krug = (x, y, r) => oval(x, y, r, r);
/** Прямоугольник со скруглением. */
export const pr = (x, y, w, h, r = 0) => (r ? `M${f(x + r)} ${f(y)}H${f(x + w - r)}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}V${f(y + h - r)}Q${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}H${f(x + r)}Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z` : `M${f(x)} ${f(y)}H${f(x + w)}V${f(y + h)}H${f(x)}Z`);
/** Многоугольник из строки точек. */
export const M = (s, zamk = true) => `M${tochki(s).map(t).join('L')}${zamk ? 'Z' : ''}`;
export const zvezda = (x, y, r, n = 5, k = 0.4, a0 = -90) => `M${Array.from({ length: n * 2 }, (_, i) => { const [a, q] = [((a0 + (i * 180) / n) * Math.PI) / 180, i % 2 ? r * k : r]; return t([x + q * Math.cos(a), y + q * Math.sin(a)]); }).join('L')}Z`;
export const serdce = (x, y, w) => { const s = w / 100; const q = (a, b) => `${f(x + a * s)} ${f(y + b * s)}`; return `M${q(0, -28)}C${q(-10, -52)} ${q(-50, -50)} ${q(-50, -16)}C${q(-50, 12)} ${q(-18, 28)} ${q(0, 46)}C${q(18, 28)} ${q(50, 12)} ${q(50, -16)}C${q(50, -50)} ${q(10, -52)} ${q(0, -28)}Z`; };
/** Пушистый круг из прядок: a и b — радиусы, n — сколько прядок, h — длина прядки. */
export const puh = (x, y, a, b, n, h = 0.16, a0 = 0) => { const q = (u, r) => t([x + a * r * Math.cos(u), y + b * r * Math.sin(u)]); const d = (2 * Math.PI) / n; return `M${q(a0, 1)}${Array.from({ length: n }, (_, i) => { const u = a0 + i * d; return `Q${q(u + d * 0.45, 1 + h * 0.55)} ${q(u + d * 0.86, 1 + h)}L${q(u + d, 1)}`; }).join('')}Z`; };
/** Пушистый круг, одинаковый слева и справа: прядки смотрят вниз, n — сколько на каждой стороне. */
export const puh2 = (x, y, a, b, n, h = 0.16) => { const d = Math.PI / n; const q = (u, r, z) => t([x + z * a * r * Math.cos(u), y + b * r * Math.sin(u)]); const u = (i) => i * d - Math.PI / 2; const vniz = Array.from({ length: n }, (_, i) => `Q${q(u(i) + d * 0.45, 1 + h * 0.55, 1)} ${q(u(i) + d * 0.86, 1 + h, 1)}L${q(u(i + 1), 1, 1)}`).join(''); const vverh = Array.from({ length: n }, (_, j) => { const i = n - 1 - j; return `L${q(u(i) + d * 0.86, 1 + h, -1)}Q${q(u(i) + d * 0.45, 1 + h * 0.55, -1)} ${q(u(i), 1, -1)}`; }).join(''); return `M${q(-Math.PI / 2, 1, 1)}${vniz}${vverh}Z`; };
/** Кудрявый круг: край из дужек. */
export const kudri = (x, y, r, n = 9, a0 = 0) => { const q = (i) => { const u = a0 + (i * 2 * Math.PI) / n; return [x + r * Math.cos(u), y + r * Math.sin(u)]; }; const rr = f(r * Math.sin(Math.PI / n) * 1.12); return `M${t(q(0))}${Array.from({ length: n }, (_, i) => `A${rr} ${rr} 0 0 1 ${t(q(i + 1))}`).join('')}Z`; };
/** Острый листик: основание, длина, половина ширины, угол (0 — вправо, −90 — вверх). */
export const list = (x, y, dl, sh, ug) => { const q = (a, b) => t(pov([x + a, y + b], x, y, ug)); return `M${q(0, 0)}Q${q(dl * 0.45, -sh * 2)} ${q(dl, 0)}Q${q(dl * 0.45, sh * 2)} ${q(0, 0)}Z`; };
/** Листики парой: слева и справа от оси. */
export const listy2 = (vse, os = 50) => vse.map(([x, y, dl, sh, ug]) => list(x, y, dl, sh, ug) + list(2 * os - x, y, dl, sh, 180 - ug)).join('');
export const oblako = (x, y, k = 1) => { const p = (a, b) => `${f(x + a * k)} ${f(y + b * k)}`; return `M${p(-11, 4)}C${p(-17, 4)} ${p(-17, -4)} ${p(-10, -4)}C${p(-9, -10)} ${p(0, -11)} ${p(2, -6)}C${p(7, -10)} ${p(13, -5)} ${p(11, -1)}C${p(16, -1)} ${p(16, 4)} ${p(11, 4)}Z`; };
export const volna = (y, x1 = 2, n = 6, w = 16, h = 3.4) => `M${x1} ${y}${Array.from({ length: n }, () => `q${w / 4} ${f(-h * 1.6)} ${w / 2} 0t${w / 2} 0`).join('')}`;
/** Лучи: n линий от r1 до r2 вокруг точки. */
export const luchi = (x, y, r1, r2, n, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = ((a0 + (i * 360) / n) * Math.PI) / 180; return `M${t([x + r1 * Math.cos(a), y + r1 * Math.sin(a)])}L${t([x + r2 * Math.cos(a), y + r2 * Math.sin(a)])}`; }).join('');

/** Сдвинуть, увеличить и повернуть готовый контур: его точка 0, 0 встанет в x, y. */
export const perenos = (d, x, y, k = 1, ug = 0) => {
  let [cx, cy] = [0, 0]; const p = (a, b) => t(pov([x + a * k, y + b * k], x, y, ug));
  return d.replace(/([MLCQTAHVZ])([^A-Za-z]*)/g, (_, c, s) => {
    const n = (s.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (c === 'Z') return c;
    if (c === 'H' || c === 'V') { if (c === 'H') cx = n.at(-1); else cy = n.at(-1); return `L${p(cx, cy)}`; }
    const shag = c === 'A' ? 7 : 2; let o = c;
    for (let i = 0; i < n.length; i += shag) { [cx, cy] = [n[i + shag - 2], n[i + shag - 1]]; o += `${i ? ' ' : ''}${c === 'A' ? `${f(n[i] * k)} ${f(n[i + 1] * k)} ${f(n[i + 2] + ug)} ${n[i + 3]} ${n[i + 4]} ` : ''}${p(cx, cy)}`; }
    return o;
  });
};

/** Контур и его зеркальное отражение: уши, лапы, щёки. */
export const para = (d, os = 50) => {
  const p = perenos(d, 0, 0);
  return p + p.replace(/([MLCQTA])([^A-Za-z]*)/g, (_, c, s) => { const n = s.match(/-?\d*\.?\d+/g).map(Number); const o = []; if (c === 'A') for (let i = 0; i < n.length; i += 7) o.push(f(n[i]), f(n[i + 1]), f(-n[i + 2]), n[i + 3], 1 - n[i + 4], f(2 * os - n[i + 5]), f(n[i + 6])); else for (let i = 0; i < n.length; i += 2) o.push(f(2 * os - n[i]), f(n[i + 1])); return c + o.join(' '); });
};

/* Части рисунка. Порядок — как рисуют; «pod» кладёт часть под уже нарисованное, чтобы ничего не стирать. */
export const na = (d, c, lc) => ({ d, c, lc });
export const pod = (d, c) => ({ d, c, pod: true });
/** Линия; lc — её цвет на готовом рисунке. */
export const lin = (d, lc) => ({ d, lc });
export const podlin = (d, lc) => ({ d, lc, pod: true });
/** Вспомогательная линия: на шаге doShaga её стирают. */
export const vrem = (d, doShaga) => ({ d, doShaga });
export const slovo = (s, x, y, size, c) => ({ s, x, y, size, c });
/** Чёрная мелочь: глаза, нос. */
export const ch = (d, c) => ({ d, c, ch: true });
/** Цвет без линии: виден только на готовом рисунке. */
export const cvet = (d, c) => ({ d, c, cvet: true });
/** Лапа, шея, ухо без линии там, где они растут из тела. d — незамкнутая линия: от одного края до другого. */
export const bezVerha = (d, c, lc) => [{ d: `${d}Z`, c, zapl: true }, lin(d, lc)];
/** Рога, ветки: несколько толстых линий одной фигурой, без линий внутри. spisok — [точки, толщина в начале, в конце]. */
export const vetvi = (spisok, c, T = (d) => d) => [pod(T(spisok.map(([s, a, b]) => truba(s, a, b)).join('')), c), { d: T(spisok.map(([s, a, b]) => truba(s, a - 0.7, b - 0.7)).join('')), c, zapl: true, pod: true }];
/** Части, которых нет в больших рисунках из нескольких: свои облака, вода. */
export const odin = (...chasti) => chasti.flat(9).map((q) => ({ ...q, odin: true }));
/** Цвет всего листа: лежит ниже всех частей. */
export const fon = (c) => ({ d: pr(0, 0, 100, 100, 6), c, cvet: true, fon: true });
export const glaz = (x, y, r) => [ch(krug(x, y, r)), { d: krug(x - r * 0.32, y - r * 0.36, r * 0.34), blik: true }];
/** Дуга улыбкой. */
export const ulybka = (x, y, w, h = w * 0.5) => lin(`M${f(x - w / 2)} ${f(y)}Q${f(x)} ${f(y + h * 2)} ${f(x + w / 2)} ${f(y)}`);
/** Головка тюльпана: середина, размер (1 — двадцать единиц в ширину), наклон. kuda — na или pod. */
export const tyulpan = (x, y, k, c, ug = 0, kuda = na) => { const d = perenos('M-9 -10Q-6 -8 -4.500 -4Q-2.500 -10 0 -13Q2.500 -10 4.500 -4Q6 -8 9 -10C11.500 2 9 10 0 10C-9 10 -11.500 2 -9 -10Z', x, y, k, ug); const l = perenos('M-4.500 -4Q-4.200 1 -2 4.500M4.500 -4Q4.200 1 2 4.500', x, y, k, ug); return kuda === pod ? [pod(d, c), podlin(l)] : [na(d, c), lin(l)]; };
const lepestki = (n, a0, p) => Array.from({ length: n }, (_, i) => p(((a0 + (i * 360) / n) * Math.PI) / 180, a0 + (i * 360) / n)).join('');
/** Цветик с круглыми лепестками: r — весь размер. */
export const cvetik = (x, y, r, c, n = 5, c2 = '#ffcf3d', a0 = -90) => { const s = Math.sin(Math.PI / n); const R = r / (1 + s); return [na(lepestki(n, a0, (a) => krug(x + R * Math.cos(a), y + R * Math.sin(a), R * s)), c), na(krug(x, y, R * (1 - s) * 1.25), c2)]; };
/** Ромашка: узкие лепестки. */
export const romashka = (x, y, r, c = '#fff', n = 9, c2 = '#ffcf3d', a0 = -90) => [na(lepestki(n, a0, (a, u) => oval(x + r * 0.65 * Math.cos(a), y + r * 0.65 * Math.sin(a), r * 0.35, r * 0.21, u)), c), na(krug(x, y, r * 0.34), c2)];
/** Лист с прожилкой. */
export const listok = (x, y, dl, sh, ug, c) => { const [a, b] = pov([x + dl * 0.76, y], x, y, ug); return [na(list(x, y, dl, sh, ug), c), lin(`M${f(x)} ${f(y)}L${f(a)} ${f(b)}`, '#3f8a4f')]; };
export const RUM = (x1, x2, y, r = 2.6) => [x1, x2].map((x) => cvet(oval(x, y, r, r * 0.66), '#ff9d8f'));

/** Части снизу вверх с номером шага. */
export const sloi = (ris) => {
  const vse = ris.shagi.reduce((bylo, [, ...chasti], i) => { const novye = chasti.flat(9).map((q) => ({ ...q, i })); return [...novye.filter((q) => q.pod), ...bylo, ...novye.filter((q) => !q.pod)]; }, []);
  return [...vse.filter((q) => q.fon), ...vse.filter((q) => !q.fon)].map(({ pod: _, ...q }) => q);
};
const KONEC = 'Обведите чёрным и раскрасьте.';
/** «Как нарисовать кота поэтапно», а с придаточным: «Как поэтапно нарисовать кота, который сидит». */
export const kakPoetapno = (ris) => { const s = ris.kak.replace(/: \d.*$/, ' легко'); return s.includes(', котор') ? s.replace(' нарисовать', ' поэтапно нарисовать') : `${s} поэтапно`; };
export const kadrov = (ris) => ris.shagi.length + 1;
export const kadr = (ris, k) => kadrIz(sloi(ris), k, ris.shagi.length);
export const gotovo = (ris, lw) => gotovoIz(sloi(ris), lw);
/** Чёрный контур без цвета. */
const bezCveta = (chasti) => chasti.filter((q) => !q.cvet).map((q) => ({ ...q, ch: q.ch && !q.c, lc: undefined, c: undefined })); // цветная мелочь на раскраске пустая
export const kontur = (ris, lw) => gotovoIz(bezCveta(sloi(ris)), lw);
/** Бледный пунктир, чтобы обвести. */
/** Мелкие слова пунктиром не прочесть: они просто серые. */
export const obvesti = (ris, lw = 0.9) => sloi(ris).filter((q) => !q.doShaga && !q.cvet && !q.blik).map((q) => (q.s && q.size < 12 ? `<text class="b" x="${q.x}" y="${q.y}" font-size="${q.size}" style="fill:#c9ced4">${q.s}</text>` : q.s ? `<text class="b" x="${q.x}" y="${q.y}" font-size="${q.size}" style="fill:#fff;stroke:#8d949c;stroke-width:${f(lw * 0.7)};stroke-dasharray:1.200 1.600">${q.s}</text>` : q.zapl ? `<path d="${q.d}" fill="#fff"/>` : q.ch ? `<path d="${q.d}" fill="#c9ced4"/>` : `<path d="${q.d}" fill="${q.d.includes('Z') ? '#fff' : 'none'}" stroke="#8d949c" stroke-width="${lw}" stroke-linecap="round" stroke-dasharray="1.500 2.200"/>`)).join('');

const nomer = (x, y, n, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#e0254a"/><text class="b" x="${f(x)}" y="${f(y + r * 0.42)}" font-size="${f(r * 1.2)}" style="fill:#fff">${n}</text>`;
const stroki = (s, dlina) => s.split(' ').reduce((r, w) => { if (`${r.at(-1)} ${w}`.trim().length <= dlina) r[r.length - 1] = `${r.at(-1)} ${w}`.trim(); else r.push(w); return r; }, ['']);
/** Сколько столбцов и где стоит кадр i: последний — в середине свободных клеток. На картинке для телефона не больше трёх в ряд. */
const setka = (ris, naListe) => { const n = kadrov(ris); const kol = n === 4 ? (naListe ? 4 : 2) : n > 6 && naListe ? 4 : 3; const ryadov = Math.ceil(n / kol); const pusto = kol * ryadov - n; return { n, kol, ryadov, pusto, mesto: (i) => [(i % kol) + (i === n - 1 ? pusto / 2 : 0), Math.floor(i / kol)] }; };
/** Все шаги одной картинкой. tochek — сторона одного кадра. */
export const vseShagi = (ris, tochek = 400) => {
  const { n, kol, ryadov: r, pusto, mesto } = setka(ris); const [w, h] = [kol * tochek, r * tochek]; const kr = Array.from({ length: n }, (_, i) => mesto(i).map((q) => q * 100));
  return { w, h, svg: `<svg width="${w}" height="${h}" viewBox="0 0 ${kol * 100} ${r * 100}"><rect width="${kol * 100}" height="${r * 100}" fill="#fff"/>${kr.map(([x, y], i) => `<svg x="${x + 7}" y="${y + 7}" width="86" height="86" viewBox="0 0 100 100">${kadr(ris, i)}</svg>${nomer(x + 9, y + 9, i + 1, 5.4)}`).join('')}<path d="${Array.from({ length: kol - 1 }, (_, i) => `M${(i + 1) * 100} 4V${(i >= kol - 1 - pusto ? r - 1 : r) * 100 - 4}`).join('')}${Array.from({ length: r - 1 }, (_, i) => `M4 ${(i + 1) * 100}H${kol * 100 - 4}`).join('')}" stroke="#d5dae0" stroke-width=".6"/></svg>` };
};

/** Лист А4 с шагами и местом для рисунка. */
export const listShagov = (ris) => {
  const { kol, ryadov, mesto } = setka(ris, true); const w = 190 / kol; const h = w + 10.4; const kegl = kol === 3 ? 4.1 : 3.7; const niz = 25 + ryadov * h; const slova = [...ris.shagi.map(([s]) => s), ris.konec ?? KONEC];
  return sheet(P, text(ris.kak, 105, 18, 9) + slova.map((s, i) => { const [a, b] = mesto(i); const [x, y] = [10 + a * w, 25 + b * h]; return `<svg x="${f(x + 2)}" y="${f(y)}" width="${f(w - 4)}" height="${f(w - 4)}" viewBox="0 0 100 100">${kadr(ris, i)}</svg>` + nomer(x + 4.5, y + 4.5, i + 1, 3.4) + stroki(s, Math.floor(w / (kegl * 0.48))).map((q, j) => text(q, f(x + w / 2), f(y + w - 0.2 + j * kegl * 1.14), kegl, '')).join(''); }).join('') + `<path d="M10 ${f(niz + 3)}H200V278H10Z" fill="#fff" stroke="#9aa0a8" stroke-width=".5"/>` + text('Рисуй здесь', 105, f(niz + 9.4), 4.2, 's'));
};
/** Два листа: обвести по пунктиру и раскраска. */
export const listyObvesti = (ris) => [
  sheet(P, text('Обведи и раскрась', 105, 20, 8) + `<svg x="10" y="44" width="190" height="190" viewBox="0 0 100 100">${obvesti(ris)}</svg>`),
  sheet(P, `<svg x="6" y="48" width="198" height="198" viewBox="0 0 100 100">${kontur(ris, 0.75)}</svg>`),
];

/** Большой рисунок из нескольких: sostav — [имя, x, y, размер, поверх всего?]; niz и verh — свои части в миллиметрах листа 297 × 210. */
export const scena = (sc, risunki, cvetnoj, lw = 1.1) => {
  const vid = cvetnoj ? (q) => q : bezCveta;
  const odno = ([k, x, y, w]) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 100 100" overflow="visible">${gotovoIz(vid(sloi(risunki[k]).filter((q) => !q.fon && !q.odin)), (lw * 100) / w)}</svg>`;
  const svoi = (q = []) => gotovoIz(vid(q.flat(9)), lw);
  return svoi(sc.niz) + sc.sostav.filter((q) => !q[4]).map(odno).join('') + svoi(sc.verh) + sc.sostav.filter((q) => q[4]).map(odno).join('');
};
/** Большой рисунок в четыре шага: главный герой, кто рядом, всё вокруг, цвет. */
export const scenaPoShagam = (sc, risunki) => {
  const kadry = [{ ...sc, niz: [], verh: [], sostav: [sc.sostav[sc.glavnyy ?? 0]] }, { ...sc, niz: [] }, sc, sc];
  return { w: 1188, h: 840, svg: `<svg width="1188" height="840" viewBox="0 0 594 420"><rect width="594" height="420" fill="#fff"/>${kadry.map((q, i) => { const [x, y] = [(i % 2) * 297, Math.floor(i / 2) * 210]; return `<svg x="${x + 6}" y="${y + 5}" width="285" height="200" viewBox="0 0 297 210">${scena(q, risunki, i === 3, 1.600)}</svg>${nomer(x + 17, y + 17, i + 1, 11)}`; }).join('')}<path d="M297 6V414M6 210H588" stroke="#b4bac2" stroke-width="1"/></svg>` };
};
export const listSceny = (sc, risunki, cvetnoj) => sheet(L, scena(sc, risunki, cvetnoj));

/** Маленькие рисунки рядами: spisok — [подпись, рисунок]; kegl 0 — без подписей, imena false — линейка вместо подписи, vb — какая часть поля видна. */
export const ryady = (spisok, kak, { kol, dx, dy, w, x0, y0, kegl = 0, imena = true, vb = [0, 0, 100, 100] }) => spisok.map(([slova, r], i) => { const [x, y, h] = [x0 + (i % kol) * dx, y0 + Math.floor(i / kol) * dy, (w * vb[3]) / vb[2]]; return `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" viewBox="${vb.join(' ')}">${kak(r)}</svg>${kegl ? (imena ? `<text class="b" x="${f(x + w / 2)}" y="${f(y + h + kegl * 1.15)}" font-size="${kegl}">${slova}</text>` : `<path d="M${f(x + 2)} ${f(y + h + kegl * 1.2)}H${f(x + w - 2)}" stroke="#b4bac2" stroke-width=".5"/>`) : ''}`; }).join('');

/** Для показа на экране: слова шагов и части с номером шага. */
export const dlyaEkrana = (ris) => ({ kak: ris.kak, shagi: [...ris.shagi.map(([s]) => s), ris.konec ?? KONEC], chasti: sloi(ris).map(({ odin: _, ...q }) => q) });

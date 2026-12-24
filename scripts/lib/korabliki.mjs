// Кораблики из бумаги по шагам: классический из А4 (по пути получается шапка), лодочка и парусник для малышей.
// Сгибы считает skladki.mjs, раскрытый карман рисуется в объёме из тех же слоёв, готовый кораблик — своей картинкой.
import { kartinka, kray, model, polovina, pryam, raskryt, romb, strelka, vmestit } from './skladki.mjs';

const f = (n) => String(Number(n.toFixed(2)));
const TEMN = '#2b2f36';
const put = (p) => `M${p.map((q) => q.map(f).join(' ')).join('L')}Z`;
const KRAY = `stroke="${TEMN}" stroke-width=".85" stroke-linejoin="round"`;

/** Шапка или треугольник с карманом, наполовину раскрытый: n слоёв за карманом. */
const poluraskryt = (st, n, strelki = true) => (m, [lic, izn]) => {
  const [a, y0, b, d] = kray(st); const [c, h] = [(a + b) / 2, d - y0]; const os = [[c, 0], [c, 1]];
  // углы на 3D: верхушка в нуле, L и R сбоку, середины краёв спереди и сзади; все расстояния как на бумаге
  const y1 = 1.17 * h; const y2 = (h * h) / y1; const X = Math.sqrt(2 * h * h - y1 * y1); const Z = Math.sqrt(h * h - y2 * y2);
  const [fi, te] = [0.42, 0.2]; const ekr = ([x, y, z]) => { const [u, w] = [x * Math.cos(fi) + z * Math.sin(fi), z * Math.cos(fi) - x * Math.sin(fi)]; return [u, y * Math.cos(te) - w * Math.sin(te)]; };
  const v3 = (s, z) => ([x, y]) => { const al = Math.abs(x - c) / h; const be = (y - y0) / h - al; return ekr([al * s * X, al * y1 + be * y2, be * z * Z]); };
  const ugl = [ekr([0, 0, 0]), ekr([-X, y1, 0]), ekr([X, y1, 0]), ekr([0, y2, Z]), ekr([0, y2, -Z])]; const [x1, x2, yy1, yy2] = [Math.min(...ugl.map((q) => q[0])), Math.max(...ugl.map((q) => q[0])), Math.min(...ugl.map((q) => q[1])), Math.max(...ugl.map((q) => q[1]))];
  const k = Math.min(66 / (x2 - x1), 62 / (yy2 - yy1)); const na = ([x, y]) => [50 + (x - (x1 + x2) / 2) * k, 46 + (y - (yy1 + yy2) / 2) * k];
  const panel = (list, z, ten) => [-1, 1].map((s) => { const fn = v3(s, z); return list.map((q) => { const p = polovina(q.p, os, -s); if (!p) return ''; const dd = put(p.map((v) => na(fn(v)))); return `<path d="${dd}" fill="${q.lic ? lic : izn}" ${KRAY}/>${ten(s) ? `<path d="${dd}" fill="#1d2f42" opacity="${ten(s)}"/>` : ''}`; }).join(''); });
  const [zl, zp] = panel(st.slice(0, n), -1, () => 0.26); const [pl, pp] = panel(st.slice(n), 1, (s) => (s > 0 ? 0 : 0.08));
  const [, L, R, M] = ugl.map(na); const cc = m === 'chb' ? '#222' : undefined;
  return zl + zp + pl + pp + (!strelki ? '' : strelka([L[0] - 1, L[1] + 5], [M[0] - 15, 95], 0.24, cc) + strelka([R[0] + 1, R[1] + 5], [M[0] + 5, 95], -0.24, cc));
};

/* ---------- Готовый кораблик ---------- */
/** Точки картинки по расчёту: борта отогнуты на 45°, смотрим чуть сверху. T — верхушка паруса, L и R — носы, Ol и Or — углы дна, M и Mz — середины переднего и заднего края. */
export const VID = (() => {
  const [q, al, be, dno, k, y0] = [52.5, (45 * Math.PI) / 180, (21 * Math.PI) / 180, 47, 0.48, 74]; const na = (x, y, z) => [50 + x * k, y0 - (y * Math.cos(be) - z * Math.sin(be)) * k];
  const a = q * Math.SQRT2; const yn = a / Math.hypot(1, Math.cos(al)); const xn = q + yn * Math.cos(al); const [ym, zm] = [q * Math.cos(al), q * Math.sin(al)];
  return { T: na(0, Math.sqrt(a * a - dno * dno), 0), L: na(-xn, yn, 0), R: na(xn, yn, 0), Ol: na(-dno, 0, 0), Or: na(dno, 0, 0), M: na(0, ym, zm), Mz: na(0, ym, -zm) };
})();
/** Матрица, что переносит треугольник abc в ABC. */
const matrica = ([a, b, c], [A, B, D]) => {
  const [x1, y1, x2, y2] = [b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]]; const det = x1 * y2 - x2 * y1; const [X1, Y1, X2, Y2] = [B[0] - A[0], B[1] - A[1], D[0] - A[0], D[1] - A[1]];
  const m = [(X1 * y2 - X2 * y1) / det, (Y1 * y2 - Y2 * y1) / det, (X2 * x1 - X1 * x2) / det, (Y2 * x1 - Y1 * x2) / det];
  return [...m, A[0] - m[0] * a[0] - m[2] * a[1], A[1] - m[1] * a[0] - m[3] * a[1]].map((x) => x.toFixed(4)).join(' ');
};
let nomer = 0;
const klipom = (d, mat, inner) => { const id = `kb${++nomer}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><g transform="matrix(${mat})">${inner}</g></g>`; };
/** okras: { fonBort, bort, fonParus, parus, vnutri } — рисунок в миллиметрах. Борт: x от −105 до 105, y от 0 (верхний край) до 52,5 (дно). Парус: x от −52,5 до 52,5, y от 0 (верхушка) до 52,5. */
export const gotovyy = (okras) => (m, [lic, izn], { voda = false } = {}) => {
  const { T, L, R, Ol, Or, M, Mz } = VID; const ten = (d, o) => (m === 'chb' ? '' : `<path d="${d}" fill="#1d2f42" opacity="${o}"/>`);
  const [mm, ml, mr, ol, or] = [[0, 0], [-105, 0], [105, 0], [-52.5, 52.5], [52.5, 52.5]];
  const grani = [[[mm, mr, or], [M, R, Or], 0], [[mm, ol, ml], [M, Ol, L], 0.1], [[mm, or, ol], [M, Or, Ol], 0.04]];
  const zad = [put([L, Mz, M]), put([R, Mz, M])]; const [Sl, Sr] = [Ol, Or]; const parus = put([T, Sr, Sl]);
  let r = zad.map((d) => `<path d="${d}" fill="${okras ? okras.vnutri ?? okras.fonBort : lic}" ${KRAY}/>${ten(d, 0.3)}`).join('');
  r += `<path d="${parus}" fill="${okras?.fonParus ?? izn}"/>${okras ? klipom(parus, matrica([[0, 0], [52.5, 52.5], [-52.5, 52.5]], [T, Sr, Sl]), okras.parus) : ''}${ten(put([T, [50, Ol[1]], Sl]), 0.08)}<path d="${parus}M${T.map(f).join(' ')}V${f(Ol[1])}" fill="none" ${KRAY}/>`;
  for (const [a, b, o] of grani) { const d = put(b); r += `<path d="${d}" fill="${okras?.fonBort ?? lic}"/>${okras ? klipom(d, matrica(a, b), okras.bort) : ''}${ten(d, o)}`; }
  r += `<path d="${put([M, R, Or, Ol, L])}" fill="none" ${KRAY}/>`;
  return r + (voda ? `<path d="M0 74Q6.250 70.500 12.500 74T25 74T37.500 74T50 74T62.500 74T75 74T87.500 74T100 74V100H0Z" fill="${m === 'chb' ? '#fff' : '#8fd0ee'}" ${m === 'chb' ? KRAY : ''}/>` : `<path d="M24 79Q50 84 76 79" fill="none" stroke="#c4ccd2" stroke-width="1.400" stroke-linecap="round"/>`);
};

/** Классический из А4. m.shapka — номер шага с готовой шапкой. */
export const klassika = () => {
  const os = [[105, 0], [105, 297]]; const [V, N] = [148.5, 253.5]; const niz = [[0, N], [210, N]];
  const m = model(pryam(210, 297), { lic: true });
  m.shag('Положите лист стоя. Согните верхнюю половину вниз', { l: [[0, V], [210, V]], t: [105, 5] });
  m.tuda('Согните вдоль пополам и разогните: это линия середины', { l: os, t: [200, 200] });
  m.shag('Согните верхние углы к середине', [{ l: [[105, V], [0, N]], t: [1, V + 1] }, { l: [[105, V], [210, N]], t: [209, V + 1] }]);
  m.postavit((st) => st.map((q, i) => ({ ...q, telo: i < 2 })));
  const polosa = (q) => q.telo && Math.min(...q.p.map((v) => v[1])) > V + 20;
  // полоску вверх, а то, что выступает за шапку, — назад
  const ugolki = [{ l: [[105, V], [0, N]], t: [1, 211], kak: 'ot' }, { l: [[105, V], [210, N]], t: [209, 211], kak: 'ot' }];
  m.shag('Отогните вверх нижнюю полоску, только верхний слой', { l: niz, t: [105, 290], sloi: (_, i) => i === 1 });
  m.shag('Уголки, которые торчат, загните назад', ugolki.map((u) => ({ ...u, sloi: (q, i) => i === m.st.length - 1 || (polosa(q) && i > 1) })));
  m.perevernut('Переверните');
  const vtoraya = (q) => q.telo && Math.max(...q.p.map((v) => v[1])) > N + 1;
  m.shag('Так же отогните вторую полоску и подверните её уголки', { l: niz, t: [105, 290], sloi: vtoraya });
  const dlina = m.st.length; m.tiho({ ...ugolki[0], sloi: (_, i) => i === dlina - 1 }); m.tiho({ ...ugolki[1], sloi: (q, i) => i === m.st.length - 1 });
  m.vid('Получилась шапка. Её уже можно надеть'); m.shapka = m.shagi.length;
  const n = m.st.findLastIndex((q) => q.telo && Math.min(...q.p.map((v) => v[1])) < V + 1);
  m.shapkaVid = poluraskryt(m.st, n, false);
  m.vid('Раскройте шапку снизу. Сведите левый угол с правым и сложите в квадрат', { svoya: poluraskryt(m.st, n) });
  m.postavit((st) => raskryt(st, n));
  const [, y0, , y1] = kray(m.st); const ser = [[0, (y0 + y1) / 2], [210, (y0 + y1) / 2]];
  m.shag('Согните нижний угол к верхушке, только верхний слой', { l: ser, t: [105, y1 - 1], sloi: (q) => !q.niz });
  m.perevernut('Переверните');
  m.shag('Второй угол тоже согните к верхушке', { l: ser, t: [105, y1 - 1], sloi: (q) => q.niz });
  const n2 = m.st.filter((q) => !q.niz).length;
  m.vid('Снова раскройте снизу и сложите в квадрат', { svoya: poluraskryt(m.st, n2) });
  m.postavit((st) => raskryt(st, n2));
  m.vid('Возьмитесь за верхние уголки слева и справа и потяните в стороны', { pole: 56, sverhu: (na, k, r) => { const [x, y] = na([105, kray(m.st)[1]]); const c = r === 'chb' ? '#222' : undefined; return strelka([x - 3, y + 2], [8, y + 14], 0.3, c) + strelka([x + 3, y + 2], [92, y + 14], -0.3, c); } });
  return m.vid('Расправьте дно пальцем, чтобы кораблик стоял. Готово', { svoya: gotovyy() });
};

/* ---------- Лодочка, которую выворачивают ---------- */
const lodka = (m, [lic]) => {
  // вид сверху-сбоку: острые носы, плоское дно, борта
  const verh = 'M5 47Q26 33 50 33T95 47Q74 57 50 57T5 47Z'; const d = 'M24 47.500Q36 41 50 41T76 47.500Q64 52.500 50 52.500T24 47.500Z'; const bort = 'M5 47Q26 57 50 57T95 47Q84 64 72 70Q50 74 28 70Q16 64 5 47Z'; const t = (p, o) => (m === 'chb' ? '' : `<path d="${p}" fill="#1d2f42" opacity="${o}"/>`);
  return `<path d="${verh}" fill="${lic}" ${KRAY}/>${t(verh, 0.3)}<path d="${d}" fill="${lic}" stroke="${TEMN}" stroke-width=".6"/>${t(d, 0.16)}<path d="M5 47L24 47.500M95 47L76 47.500" stroke="${TEMN}" stroke-width=".6"/><path d="${bort}" fill="${lic}" ${KRAY}/><path d="M50 57V72.500" stroke="${TEMN}" stroke-width=".5" opacity=".5"/><path d="M24 76Q50 82 76 76" fill="none" stroke="#c4ccd2" stroke-width="1.400" stroke-linecap="round"/>`;
};
export const lodochka = () => {
  const os = [[105, 0], [105, 297]]; const m = model(pryam(210, 297));
  m.tuda('Согните лист вдоль пополам и разогните: это линия середины', { l: os, t: [200, 150] });
  m.shag('Согните оба края к середине', [{ l: [[52.5, 0], [52.5, 297]], t: [2, 150] }, { l: [[157.5, 0], [157.5, 297]], t: [208, 150] }]);
  const ug = (sx, sy) => ({ l: [[105, sy ? 297 : 0], [105 + sx * 52.5, sy ? 244.5 : 52.5]], t: [105 + sx * 51, sy ? 296 : 1] });
  m.shag('Согните все четыре угла к середине', [ug(-1, 0), ug(1, 0), ug(-1, 1), ug(1, 1)]);
  m.shag('Согните бока к середине ещё раз', [{ l: [[78.75, 0], [78.75, 297]], t: [54, 150] }, { l: [[131.25, 0], [131.25, 297]], t: [156, 150] }]);
  m.vid('Засуньте большие пальцы в щель посередине и выверните лодочку наизнанку, осторожно, начиная с концов', { sverhu: (na, k, r) => { const [x, y] = na([105, 148]); const c = r === 'chb' ? '#222' : undefined; return strelka([x - 1, y - 6], [x - 26, y - 6], 0.25, c) + strelka([x + 1, y + 6], [x + 26, y + 6], 0.25, c); } });
  return m.vid('Расправьте дно и борта. Лодочка готова', { svoya: lodka });
};

/** Шапка: те же первые шаги, что у кораблика, и готовая шапка в объёме. */
export const shapka = () => { const m = klassika(); return { shagi: [...m.shagi.slice(0, m.shapka - 1), { st: m.shagi[m.shapka - 1].st, sgiby: [], tekst: 'Готово. Раскройте шапку снизу и наденьте', svoya: m.shapkaVid }], sgiby: m.sgiby.filter((q) => q.n < m.shapka) }; };

/** Парусник из двух квадратов: корпус и парус, для самых маленьких. */
export const parusnik = () => {
  const [a, b] = [120, 84]; const D = a / Math.SQRT2; const k0 = vmestit([{ p: romb(D) }], { pole: 78 }).k;
  const korpus = model(romb(D)).shag('Цветной квадрат 12 × 12 см положите цветом вниз, углом вверх. Верхний угол согните к нижнему', { l: [[-D, 0], [D, 0]], t: [0, 1 - D] })
    .shag('Нижний угол подверните назад, до верхнего края. Это корпус', { l: [[-D, D / 2], [D, D / 2]], t: [0, D - 1], kak: 'ot' });
  const parus = model(pryam(b, b)).shag('Второй квадрат, 8 × 8 см, согните наискосок. Это парус', { l: [[0, 0], [b, b]], t: [b - 1, 1] });
  const gotovo = (m, [lic]) => { const zh = m === 'chb' ? '#fff' : '#ffcf4d'; const [x, y, w] = [40, 63, b * 0.5]; return `<path d="M${x} ${y - w - 1}V${y + 4}" stroke="${TEMN}" stroke-width="1.400"/><path d="M${x} ${y - w - 1}h-13l3.500 4.500l-3.500 4.500h13Z" fill="${m === 'chb' ? '#fff' : '#e5484d'}" ${KRAY}/><path d="M${x} ${y - w + 2}V${y + 2}H${x + w}Z" fill="${zh}" ${KRAY}/>` + `<path d="M7.500 ${y}H92.500L71.250 ${y + 21.250}H28.750Z" fill="${lic}" ${KRAY}/>`; };
  return { shagi: [...korpus.shagi, ...parus.shagi.map((s) => ({ tekst: s.tekst, st: s.st, sgiby: [], svoya: (m) => kartinka(s, { m, cvet: 'zheltyy', k0 }) })), { st: korpus.st, sgiby: [], tekst: 'Приклейте парус позади корпуса. Сверху можно добавить флажок', svoya: gotovo }], sgiby: [] };
};

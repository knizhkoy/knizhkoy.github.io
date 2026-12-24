// Лёгкое оригами из квадрата: схемы по шагам. Сгибы считает skladki.mjs. Лист в начале лежит цветом вниз.
// Квадрат углом вверх — romb, половина диагонали D; точки фигурок даны в долях D, поэтому подходят к любому размеру.
import { bumaga, kartinka, kray, model, naList, polovina, pryam, romb, strelka, vmestit } from './skladki.mjs';

export const A = 190;
const D = A / Math.SQRT2;
const f = (n) => String(Number(n.toFixed(2)));
const T22 = Math.tan(Math.PI / 8);
const gr = (a) => (a * Math.PI) / 180;
/** Сгиб в долях: линия через две точки, t — точка на стороне, что двигается. */
const sg = (d, a, b, t, dop = {}) => ({ l: [a, b].map(([x, y]) => [x * d, y * d]), t: [t[0] * d, t[1] * d], ...dop });
/** Такой же сгиб справа и слева. */
const para = (d, a, b, t, dop = {}) => [1, -1].map((s) => sg(d, [s * a[0], a[1]], [s * b[0], b[1]], [s * t[0], t[1]], dop));
/** Угол (1, 0) поднять: сгиб от точки (p, 0), угол поворачивается на a градусов. */
const vverh = (p, a, d = D) => para(d, [p, 0], [p + Math.cos(gr(a / 2)), -Math.sin(gr(a / 2))], [0.99, -0.001]);
const POLOZHITE = 'Положите квадрат цветом вниз, углом вверх.';
const treugolnik = () => model(romb(D)).shag(`${POLOZHITE} Согните нижний угол к верхнему`, sg(D, [-1, 0], [1, 0], [0, 0.99]));

/** Квадрат стороной a, согнутый по диагоналям и поперёк, складывается в двойной треугольник углом вверх. per — ближние слои. */
export const dvoynoy = (a) => (st) => {
  const c = a / 2; const [q] = st;
  const chast = (p, fn, perevorot, per) => ({ ...q, p: p.map(fn), lic: perevorot ? !q.lic : q.lic, cr: [], b: q.b.map(fn), per });
  const [LN, PN] = [([x, y]) => [a - y, a - x], ([x, y]) => [y, x]]; const vniz = ([x, y]) => [x, a - y];
  return [chast([[0, a], [c, c], [a, a]], (p) => p, false, false), chast([[0, c], [c, c], [0, a]], LN, true, false), chast([[0, 0], [c, c], [0, c]], (p) => vniz(PN(p)), false, true),
    chast([[a, c], [a, a], [c, c]], PN, true, false), chast([[a, 0], [a, c], [c, c]], (p) => vniz(LN(p)), false, true), chast([[0, 0], [a, 0], [c, c]], vniz, true, true)];
};
/** Общее начало рыбки, бабочки и ёлки: три шага до двойного треугольника. */
const bomba = (a = A) => model(pryam(a, a))
  .tuda('Положите квадрат цветом вниз. Согните по двум диагоналям и разогните', [{ l: [[0, 0], [a, a]], t: [1, a - 1], dug: 0.12 }, { l: [[a, 0], [0, a]], t: [a - 1, a - 1], dug: -0.12 }])
  .tuda('Согните пополам назад и разогните', { l: [[0, a / 2], [a, a / 2]], t: [a / 2, 1], kak: 'ot', bezStrelki: true }, { sverhu: (na, k, m) => { const c = m === 'chb' ? '#222' : '#2f6fb5'; return strelka(na([a * 0.94, a * 0.12]), na([a * 0.94, a * 0.88]), -0.24, c, { tuda: true, shtrih: true }); } })
  .vid('Сведите середины боков внутрь, верх опустите вниз', { sverhu: (na, k, m) => { const c = m === 'chb' ? '#222' : undefined; return strelka(na([a * 0.03, a * 0.5]), na([a * 0.4, a * 0.86]), 0.25, c) + strelka(na([a * 0.97, a * 0.5]), na([a * 0.6, a * 0.86]), -0.25, c); } })
  .postavit(dvoynoy(a));

/** Квадрат из листа А4: угол к длинному краю, лишнее отрезать. */
export const kvadratIzA4 = () => {
  const m = model(pryam(210, 297)).shag('Положите лист стоя. Согните правый верхний угол к левому краю', { l: [[0, 0], [210, 210]], t: [209, 1] });
  m.vid('Отрежьте полоску внизу', { sverhu: (na, k, r) => { const [a, b] = [na([-14, 210]), na([224, 210])]; const c = r === 'chb' ? '#222' : '#e0354a'; const [x, y] = b; return `<path d="M${a.map(f).join(' ')}L${b.map(f).join(' ')}" stroke="${c}" stroke-width="1.100" stroke-dasharray="3 2"/><g transform="translate(${f(x + 2)} ${f(y)})" fill="none" stroke="${c}" stroke-width="1.300" stroke-linecap="round"><path d="M-9 -3.500L4 2M-9 3.500L4 -2"/><circle cx="6.500" cy="3.200" r="2.400"/><circle cx="6.500" cy="-3.200" r="2.400"/></g>`; } });
  const kv = [{ p: pryam(210, 210), lic: false, cr: [[[0, 0], [210, 210]]] }];
  m.postavit(kv); return m.vid('Разверните. Получился квадрат, и первый сгиб уже есть');
};

/* ---------- Мордочки ---------- */
export const sobaka = () => model(romb(D))
  .shag(`${POLOZHITE} Согните верхний угол к нижнему`, sg(D, [-1, 0], [1, 0], [0, -0.99]))
  .shag('Согните углы справа и слева вниз: это уши', para(D, [0.34, 0], [0.69, 0.31], [0.99, 0.001]))
  .shag('Нижний уголок подверните назад', sg(D, [-1, 0.74], [1, 0.74], [0, 0.99], { kak: 'ot' }));
export const kotik = () => treugolnik()
  .shag('Согните верхний угол вниз, оба слоя', sg(D, [-1, -0.5], [1, -0.5], [0, -0.99]))
  .shag('Согните углы справа и слева вверх: это ушки', vverh(0.25, 78))
  .perevernut('Переверните');
export const mishka = () => treugolnik()
  .shag('Согните верхний угол вниз, оба слоя', sg(D, [-1, -0.5], [1, -0.5], [0, -0.99]))
  .shag('Согните углы справа и слева вверх: это уши', vverh(0.22, 74))
  .shag('Кончики ушей согните к себе, чтобы уши стали круглее', [1, -1].map((s) => sg(D, [0, -0.65], [s, -0.65], [s * 0.43, -0.74], { sloi: (q, i) => i > 3 && q.p.every(([x]) => x * s > 0) })))
  .perevernut('Переверните');
export const lisa = () => treugolnik()
  .shag('Согните верхний угол вниз, оба слоя', sg(D, [-1, -0.56], [1, -0.56], [0, -0.99]))
  .shag('От середины нижнего края согните углы вверх: это уши', vverh(0, 70))
  .perevernut('Переверните');
export const zayac = () => treugolnik()
  .shag('Согните нижний край вверх полоской', sg(D, [-1, -0.17], [1, -0.17], [0, -0.01]))
  .shag('От середины согните обе стороны вверх: это длинные уши', para(D, [0, -0.17], [Math.cos(gr(41)), -0.17 - Math.sin(gr(41))], [0.8, -0.18]))
  .shag('Верхний уголок между ушами согните вниз, нижний вверх', [sg(D, [-1, -0.72], [1, -0.72], [0, -0.99], { sloi: (q, i) => i < 2 }), sg(D, [-1, -0.27], [1, -0.27], [0, -0.18])])
  .perevernut('Переверните');

/* ---------- Птицы, рыбы, бабочка ---------- */
export const pingvin = () => model(romb(D))
  .tuda(`${POLOZHITE} Согните пополам и разогните`, sg(D, [0, -1], [0, 1], [0.99, 0]))
  .shag('Согните бока к середине, но не до конца: это крылья', para(D, [0, -1], [2 * Math.tan(gr(27)), 1], [0.99, 0]))
  .shag('Верхний угол согните вниз: это голова с клювом', sg(D, [-1, -0.46], [1, -0.46], [0, -0.99]))
  .shag('Нижний угол подверните назад, чтобы фигурка стояла', sg(D, [-1, 0.6], [1, 0.6], [0, 0.99], { kak: 'ot' }));
export const ryba = () => {
  const m = bomba(); const h = A / 2; m.povernut(-90, 'Прижмите. Получился двойной треугольник. Поверните его углом влево');
  const u = (x, y) => [A / 4 + x * h, (3 * A) / 4 + y * h];
  m.shag('Верхний угол, только ближний слой, согните вниз от самого носа: это плавник хвоста', { l: [u(0, 0), u(1, -0.2)], t: u(1, -0.99), sloi: (q) => q.per });
  const n = m.st.length - 2; m.shag('Нижний угол так же согните вверх', { l: [u(0, 0), u(1, 0.2)], t: u(1, 0.99), sloi: (q, i) => q.per && i < n });
  return m.perevernut('Переверните', { pole: 62 });
};
export const babochka = () => {
  const m = bomba(); const h = A / 2; m.povernut(180, 'Прижмите. Получился двойной треугольник. Поверните его углом вниз');
  const u = (x, y) => [A / 2 + x * h, A / 2 + y * h];
  m.shag('От середины верхнего края согните углы ближнего слоя вниз: это нижние крылья', [1, -1].map((s) => ({ l: [u(0, 0), u(s * Math.cos(gr(32)), Math.sin(gr(32)))], t: u(s * 0.99, 0.001), sloi: (q) => q.per })));
  const n = m.st.length - 4; m.shag('Нижний угол между крыльями подверните назад', { l: [u(-1, 0.66), u(1, 0.66)], t: u(0, 0.99), kak: 'ot', sloi: (q, i) => i < n });
  return m.tuda('Согните бабочку пополам и чуть расправьте крылья', { l: [u(0, 0), u(0, 1)], t: u(0.9, 0.05) });
};
export const kit = () => model(romb(D))
  .tuda('Положите квадрат цветом вниз, углом вверх. Согните пополам и разогните', sg(D, [-1, 0], [1, 0], [0, -0.99]))
  .shag('Согните два края к середине. Острый угол справа будет хвостом', [1, -1].map((s) => sg(D, [1, 0], [-1, s * 2 * T22], [0.1, s * 0.89])))
  .shag('Левый угол согните внутрь: это нос', sg(D, [-0.68, -1], [-0.68, 1], [-0.99, 0]))
  .shag('Согните пополам: нижнюю половину поднимите вверх', sg(D, [-1, 0], [1, 0], [0, 0.4]))
  .shag('Острый конец согните вверх: это хвост', sg(D, [0.5, 0], [0.5 + Math.cos(gr(36)), -Math.sin(gr(36))], [0.98, -0.001]));

/* ---------- Лебедь ---------- */
export const lebed = () => {
  const m = model(romb(D))
    .tuda('Положите квадрат углом вверх. Согните пополам и разогните', sg(D, [0, -1], [0, 1], [0.99, 0]))
    .shag('Согните два нижних края к середине', para(D, [0, 1], [2 * T22, -1], [0.89, 0.1]))
    .perevernut('Переверните', { pole: 64 })
    .shag('Ещё раз согните длинные края к середине', para(D, [0, 1], [2 * Math.tan(Math.PI / 16), -1], [0.5, -0.38]));
  const ostanutsya = m.st.filter((q) => polovina(q.p, [[-D, 0.04 * D], [D, 0.04 * D]], 1) || polovina(q.p, [[-D, 0.04 * D], [D, 0.04 * D]], -1)).length;
  m.shag('Острый конец согните вверх: это шея', sg(D, [-1, 0.04], [1, 0.04], [0, 0.99]));
  const telo = m.st.length - m.st.filter((q) => q.p.some(([, y]) => y < -0.9 * D) && q.p.every(([x]) => Math.abs(x) < 0.24 * D)).length;
  m.postavit((st) => st.map((q, i) => ({ ...q, chast: i >= telo ? 'sheya' : 'telo' })));
  m.shag('Кончик согните вниз: это голова', sg(D, [-1, -0.68], [1, -0.68], [0, -0.9], { sloi: (q) => q.chast === 'sheya' }));
  m.postavit((st) => st.map((q) => ({ ...q, chast: q.chast === 'sheya' && q.p.every(([, y]) => y >= -0.681 * D) && q.p.some(([, y]) => y < -0.6 * D) && !q.p.some(([, y]) => y > -0.3 * D) ? 'golova' : q.chast })));
  m.shag('Согните пополам назад, шеей наружу', sg(D, [0, -1], [0, 1], [0.5, 0], { kak: 'ot' }));
  m.ostanutsya = ostanutsya;
  return m;
};

/* ---------- Полезное ---------- */
export const stakanchik = () => {
  const m = treugolnik(); const M = [0.4142, -0.5858];
  m.shag('Правый угол согните к левому краю, чтобы верх сгиба лёг ровно', sg(D, [0.1716, 0], M, [0.99, -0.001]));
  m.shag('Левый угол так же согните к правому краю', sg(D, [-0.1716, 0], [-M[0], M[1]], [-0.99, -0.001], { sloi: (q, i) => i < 2 }));
  m.shag('Ближний верхний уголок согните вниз и заправьте в кармашек', sg(D, [-1, M[1]], [1, M[1]], [0, -0.99], { sloi: (q, i) => i === 1, pod: 2 }));
  return m.shag('Дальний уголок отогните назад', sg(D, [-1, M[1]], [1, M[1]], [0, -0.99], { kak: 'ot' }));
};
export const ZAK = 130;
export const zakladka = () => {
  const d = ZAK / Math.SQRT2; const m = model(romb(d)).shag(`${POLOZHITE} Согните нижний угол к верхнему`, sg(d, [-1, 0], [1, 0], [0, 0.99]));
  m.shag('Верхний угол ближнего слоя согните вниз, к середине нижнего края', sg(d, [-1, -0.5], [1, -0.5], [0, -0.99], { sloi: 1 }));
  m.shag('Углы справа и слева согните к верхушке', para(d, [0, 0], [0.5, -0.5], [0.99, -0.001]));
  return m.shag('Верхние уголки согните вниз и спрячьте в кармашек', sg(d, [-1, -0.5], [1, -0.5], [0, -0.99], { sloi: (q, i) => i > 2, pod: 5, bezStrelki: true }), { sverhu: (na, k, r) => { const c = r === 'chb' ? '#222' : undefined; return [1, -1].map((s) => strelka(na([s * 0.12 * d, -0.8 * d]), na([s * 0.2 * d, -0.27 * d]), s * 0.45, c)).join(''); } });
};

/* ---------- Из нескольких квадратов ---------- */
export const [TY, ST] = [120, 150];
export const tyulpan = () => { const d = TY / Math.SQRT2; return model(romb(d)).shag('Цветок, квадрат 12 см. Положите цветом вниз и согните нижний угол к верхнему', sg(d, [-1, 0], [1, 0], [0, 0.99])).shag('Углы справа и слева согните вверх, чтобы стало три лепестка', vverh(0.13, 66, d)); };
export const stebel = () => {
  const d = ST / Math.SQRT2; const m = model(romb(d))
    .shag('Стебель, зелёный квадрат 15 см. Согните два нижних края к середине', para(d, [0, 1], [2 * T22, -1], [0.89, 0.1]))
    .shag('Верхние края тоже согните к середине', para(d, [0, -1], [2 * T22, 1], [0.5, -0.45]));
  m.shag('Согните пополам: нижний конец к верхнему', sg(d, [-1, 0], [1, 0], [0, 0.99]));
  return m.shag('Согните пополам вдоль, назад', sg(d, [0, -1], [0, 1], [0.3, -0.1], { kak: 'ot' }));
};
export const YOLKI = [120, 100, 80];
export const yolka = () => bomba(YOLKI[0]).vid('Прижмите: получился двойной треугольник. Сложите ещё два, из квадратов поменьше', { rost: 1.2 });

/* ---------- Рисунок на бумаге ---------- */
const vnutriP = (p, [x, y]) => { let zn = 0; for (let i = 0; i < p.length; i++) { const [a, b] = [p[i], p[(i + 1) % p.length]]; const k = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (Math.abs(k) < 1e-6) continue; if (zn && Math.sign(k) !== zn) return false; zn = Math.sign(k); } return true; };
/** Какой слой виден в каждой точке рисунка: list — { svg, box: [x1, y1, x2, y2] } в миллиметрах модели. Ответ: для каждого слоя — свои куски.
 *  chast — рисунок только для слоёв с такой пометкой (голова лебедя). obe — рисунок нужен и с обратной стороны фигурки (кит смотрит в обе стороны). */
export const razlozhit = (st, list, obe = false, { k = 1, x0 = 0, y0 = 0 } = {}) => {
  const r = st.map(() => []); const N = 12;
  list.forEach(({ svg, box, chast }) => {
    const nash = (i) => !chast || st[i].chast === chast;
    const [x1, y1, x2, y2] = box.map((v, i) => v * k + (i % 2 ? y0 : x0));
    const est = new Set();
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const t = [x1 + ((x2 - x1) * i) / N, y1 + ((y2 - y1) * j) / N]; const v = st.findLastIndex((q) => vnutriP(q.p, t)); if (v < 0) continue;
      if (st[v].lic && nash(v)) est.add(v); if (obe) { const z = st.findIndex((q) => vnutriP(q.p, t)); if (!st[z].lic && nash(z)) est.add(z); }
    }
    for (const i of est) r[i].push(svg);
  });
  return r.map((q) => q.join(''));
};
const put = (p) => `M${p.map((q) => q.map(f).join(' ')).join('L')}Z`;
let nomer = 0;
const klip = (d, inner) => { const id = `og${++nomer}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
/** Готовая фигурка с рисунком в поле 100 × 100. okr: { fon, vnutri, list, obe }. */
export const figurka = (st, okr, { pole = 82, cy = 50, lw = 0.85, m = 'cvet' } = {}) => {
  const { k, na } = vmestit(st, { pole, cy }); const { k: e = 1, x0 = 0, y0 = 0 } = okr.ed ?? {}; const kuski = razlozhit(st, okr.list, okr.obe, okr.ed); const [ox, oy] = na([x0, y0]);
  return st.map((q, i) => { const d = put(q.p.map(na)); return `<path d="${d}" fill="${q.lic ? okr.fon : okr.vnutri}"/>${kuski[i] && q.lic ? klip(d, `<g transform="matrix(${[k * e, 0, 0, k * e, ox, oy].map((x) => x.toFixed(4)).join(' ')})">${kuski[i]}</g>`) : ''}<path d="${d}" fill="none" stroke="${m === 'chb' ? '#222' : '#2b2f36'}" stroke-width="${lw}" stroke-linejoin="round"/>`; }).join('');
};
/** Тот же рисунок на плоском квадрате, в начальных координатах листа. */
export const naKvadrate = (st, okr) => { const { k = 1, x0 = 0, y0 = 0 } = okr.ed ?? {}; const kuski = razlozhit(st, okr.list, okr.obe, okr.ed); return st.map((q, i) => { if (!kuski[i]) return ''; const { m: [a, b, c, d, e, g], v } = naList(q); return klip(put(q.p.map(v)), `<g transform="matrix(${[a * k, b * k, c * k, d * k, a * x0 + c * y0 + e, b * x0 + d * y0 + g].map((x) => x.toFixed(5)).join(' ')})">${kuski[i]}</g>`); }).join(''); };
export { bumaga, kartinka, kray, vmestit };

// Прыгающая лягушка: схема по шагам. Сгибы считает skladki.mjs. Лист лежит стоя, цветом вниз.
// Стороны 2 : 3, это лист А4 без полоски в 12 мм: тогда задние лапки острые и целиком цветные. Целый А4 тоже складывается, но на лапках виден край изнанки.
import { model, otrazit, polovina, pryam, strelka } from './skladki.mjs';

export const [W, H] = [198, 297];
const c = W / 2;
const gr = (a) => (a * Math.PI) / 180;
/** Нижний край поднимают к передним лапкам, поэтому подворот — половина того, что ниже квадрата. */
const PODVOROT = (H - W) / 2;
const NIZ = H - PODVOROT;
export const PRUZHINA = 16;

/** Верхний квадрат листа складывается в двойной треугольник, низ остаётся ровным. per — ближние слои. */
export const dvoynoyListom = (st) => {
  const [q] = st; const chast = (p, fn, zerk, per) => ({ ...q, p: p.map(fn), lic: zerk ? !q.lic : q.lic, cr: [], b: q.b.map(fn), per });
  const [LN, PN] = [([x, y]) => [W - y, W - x], ([x, y]) => [y, x]]; const vniz = ([x, y]) => [x, W - y];
  return [chast([[0, W], [c, c], [W, W], [W, H], [0, H]], (p) => p, false, false),
    chast([[0, c], [c, c], [0, W]], LN, true, false), chast([[W, c], [W, W], [c, c]], PN, true, false),
    chast([[0, 0], [c, c], [0, c]], (p) => vniz(PN(p)), false, true), chast([[W, 0], [W, c], [c, c]], (p) => vniz(LN(p)), false, true), chast([[0, 0], [W, 0], [c, c]], vniz, true, true)];
};
/** Подвёрнутый низ раскрывается в стороны: углы из-под полосок выходят наружу, получается «лодочка» шире туловища. */
export const vytyanut = (st) => {
  const [xl, xr] = [c / 2, W - c / 2]; const niz = st[0]; const itog = [];
  const os = (s) => (s < 0 ? [[xl, NIZ], [xl + 1, NIZ - 1]] : [[xr, NIZ], [xr - 1, NIZ - 1]]); const os2 = (s) => (s < 0 ? [[xl, NIZ], [xl + 1, NIZ + 1]] : [[xr, NIZ], [xr - 1, NIZ + 1]]);
  const klinya = [];
  st.forEach((q) => {
    if (q === niz) { itog.push({ ...q, p: polovina(q.p, [[0, NIZ], [1, NIZ]], -1), cr: [] }); return; }
    if (!q.p.some(([, y]) => y > NIZ)) { itog.push(q); return; }
    const s = q.p.every(([x]) => x < c + 0.01) ? -1 : 1; const l = os(s);
    itog.push({ ...q, p: polovina(q.p, l, s < 0 ? -1 : 1), cr: [] });
    const klin = polovina(polovina(q.p, l, s < 0 ? 1 : -1), os2(s), s < 0 ? -1 : 1); const o = (x) => otrazit(x, l);
    klinya.push({ ...q, p: klin.map(o), lic: !q.lic, cr: [], b: q.b.map(o), lodka: true, bok: s });
  });
  const o = ([x, y]) => [x, 2 * NIZ - y]; const k = Math.min(PODVOROT, c / 2);
  const lodka = [[xl, NIZ], [xl - k, NIZ + k], [xl - k, H], [xr + k, H], [xr + k, NIZ + k], [xr, NIZ]].filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
  return [...itog, ...klinya, { ...niz, p: lodka.map(o), lic: !niz.lic, cr: [], b: niz.b.map(o), lodka: true }];
};

/** Прыгающая лягушка. lapa — на сколько градусов поднять передние лапки, zad — задние. */
export const lyagushka = ({ lapa = 62, zad = 45, pruzhina = PRUZHINA } = {}) => {
  const m = model(pryam(W, H))
    .tuda('Лист стоя, цветом вниз. Верхние углы согните к краям и разогните', [{ l: [[0, W], [W, 0]], t: [1, 1], dug: -0.14 }, { l: [[0, 0], [W, W]], t: [W - 1, 1], dug: 0.14 }])
    .tuda('Согните верх назад там, где сгибы пересеклись, и разогните', { l: [[0, c], [W, c]], t: [c, 1], kak: 'ot', bezStrelki: true }, { sverhu: (na, k, r) => { const z = r === 'chb' ? '#222' : '#2f6fb5'; return strelka(na([W * 1.05, W * 0.08]), na([W * 1.05, W * 0.92]), -0.24, z, { tuda: true, shtrih: true }); } })
    .vid('Середины боков сведите внутрь, верх опустите вниз', { sverhu: (na, k, r) => { const z = r === 'chb' ? '#222' : undefined; return strelka(na([W * 0.03, c]), na([W * 0.4, W * 0.86]), 0.25, z) + strelka(na([W * 0.97, c]), na([W * 0.6, W * 0.86]), -0.25, z); } })
    .postavit(dvoynoyListom);
  const a = gr(lapa / 2); const p = 0.22 * c;
  m.shag('Прижмите. Углы ближнего слоя согните вверх: это передние лапки', [1, -1].map((s) => ({ l: [[c + s * p, W], [c + s * (p + Math.cos(a) * c), W - Math.sin(a) * c]], t: [c + s * 0.99 * c, W - 0.01], sloi: (q) => q.per })));
  const lap = m.st.filter((q) => q.per).length;
  m.shag('Бока согните к середине, под лапки', [1, -1].map((s) => ({ l: [[c + (s * c) / 2, 0], [c + (s * c) / 2, H]], t: [c + s * 0.99 * c, H - 1], sloi: (q) => !q.per, pod: lap })));
  const doPodvorota = m.st;
  m.shag('Нижний край поднимите к передним лапкам', { l: [[0, NIZ], [W, NIZ]], t: [c, H - 1] });
  m.vid('Два уголка из-под верхнего слоя вытяните в стороны и прижмите', { sverhu: (na, k, r) => { const z = r === 'chb' ? '#222' : undefined; return [1, -1].map((s) => strelka(na([c + s * 0.06 * c, W + 5]), na([c + s * 0.86 * c, W + 1]), s * -0.2, z)).join(''); } });
  m.postavit(() => vytyanut(doPodvorota));
  const b = gr(zad / 2);
  m.shag('Концы согните вниз от середины: это задние лапки', [1, -1].map((s) => ({ l: [[c, W], [c + s * Math.cos(b) * c, W + Math.sin(b) * c]], t: [c + s * 0.8 * c, W + 0.5], sloi: (q) => q.lodka && (q.bok ?? s) === s })));
  const nizhnie = m.st.filter((q) => q.p.some(([, y]) => y < W - 1e-6)).length;
  m.shag('Весь низ поднимите вверх', { l: [[0, W], [W, W]], t: [c, W + 5] });
  m.shag('И согните обратно вниз. Получилась пружинка', { l: [[0, W - pruzhina], [W, W - pruzhina]], t: [c, W - pruzhina - 5], sloi: (q, i) => i >= nizhnie });
  return m.perevernut('Переверните');
};

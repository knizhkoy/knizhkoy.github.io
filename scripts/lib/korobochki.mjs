// Коробочки из бумаги без клея: из листа А4 с бортиками и из квадрата. Плоские шаги считает skladki.mjs, объёмные картинки — obyom() ниже.
// Мир: x вправо, y к зрителю, z вверх, миллиметры.
import { CVETA, model, pryam, romb, sled, sognut, strelka } from './skladki.mjs';

const f = (n) => String(Number(n.toFixed(2)));
const KR = '#e0354a'; const TEMN = '#2b2f36';
const put = (p) => `M${p.map((q) => q.slice(0, 2).map(f).join(' ')).join('L')}Z`;
let nomer = 0;

/* ---------- Объёмная картинка ---------- */
const kamera = (yaw, pitch) => { const [a, b] = [yaw, pitch].map((u) => (u * Math.PI) / 180); const [c, s, cp, sp] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]; return ([x, y, z]) => [x * c - y * s, (x * s + y * c) * sp - z * cp]; };
/** Грани в порядке рисования, дальние первыми: { p — точки, c — цвет, ten — тень 0…1, art — рисунок в миллиметрах грани, ot, u, v — её начало и оси, lw }.
 *  sverhu(na) дорисовывает стрелки, na переводит точку мира в поле 100 × 100. */
export const obyom = (grani, { yaw = 32, pitch = 38, pole = 82, m = 'cvet', lw = 0.85, sverhu, uchest = [] } = {}) => {
  const pr = kamera(yaw, pitch); const t = [...grani.flatMap((g) => g.p), ...uchest].map(pr); const [x1, x2, y1, y2] = [Math.min(...t.map((q) => q[0])), Math.max(...t.map((q) => q[0])), Math.min(...t.map((q) => q[1])), Math.max(...t.map((q) => q[1]))];
  const k = Math.min(pole / (x2 - x1), pole / (y2 - y1)); const na = (p) => { const [x, y] = pr(p); return [50 + (x - (x1 + x2) / 2) * k, 50 + (y - (y1 + y2) / 2) * k]; };
  return grani.map((g) => {
    const d = put(g.p.map(na)); let art = '';
    if (g.art) { const o0 = na(g.ot); const [a, b] = [g.u, g.v].map((w) => { const q = na(g.ot.map((c, i) => c + w[i])); return [q[0] - o0[0], q[1] - o0[1]]; }); const id = `ob${++nomer}`; art = `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><g transform="matrix(${[...a, ...b, ...o0].map((v) => v.toFixed(4)).join(' ')})">${g.art}</g></g>`; }
    return `<path d="${d}" fill="${g.c}"/>${art}${m === 'cvet' && g.ten ? `<path d="${d}" fill="#1c1636" fill-opacity="${g.ten}"/>` : ''}<path d="${d}" fill="none" stroke="${m === 'cvet' ? TEMN : '#222'}" stroke-width="${g.lw ?? lw}" stroke-linejoin="round"/>`;
  }).join('') + (sverhu ? sverhu(na) : '');
};

/* ---------- Готовые коробочки ---------- */
const TEN = { dno: 0.1, zadY: 0.05, zadX: 0.12, bokX: 0.14, bokY: 0.04 };
/** Открытая коробочка w × l × h. okr: { fon — снаружи, vn — внутри, bokX(dl, h), bokY(dl, h) — рисунок стенки: x от середины, y от верхнего края вниз }. shvy — уголки на дне, как у коробочки из квадрата. */
export const otkrytaya = ({ w, l, h }, okr, { z = 0, shvy } = {}) => {
  const [a, b] = [w / 2, l / 2]; const v = [0, 0, -1];
  return [
    { p: [[-a, -b, z], [a, -b, z], [a, b, z], [-a, b, z]], c: okr.vn, ten: TEN.dno, ...(shvy ? { art: `<path d="M${-a} ${-b}L${a} ${b}M${a} ${-b}L${-a} ${b}" stroke="#222" stroke-width="${f(w * 0.008)}"/>`, ot: [0, 0, z], u: [1, 0, 0], v: [0, 1, 0] } : {}) },
    { p: [[-a, -b, z], [a, -b, z], [a, -b, z + h], [-a, -b, z + h]], c: okr.vn, ten: TEN.zadY },
    { p: [[-a, b, z], [-a, -b, z], [-a, -b, z + h], [-a, b, z + h]], c: okr.vn, ten: TEN.zadX },
    { p: [[a, b, z], [a, -b, z], [a, -b, z + h], [a, b, z + h]], c: okr.fon, ten: TEN.bokX, art: okr.bokX?.(l, h), ot: [a, 0, z + h], u: [0, -1, 0], v },
    { p: [[-a, b, z], [a, b, z], [a, b, z + h], [-a, b, z + h]], c: okr.fon, ten: TEN.bokY, art: okr.bokY?.(w, h), ot: [0, b, z + h], u: [1, 0, 0], v },
  ];
};
/** Крышка донышком вверх: verh(w, l) — рисунок крышки от середины. */
export const kryshka = ({ w, l, h }, okr, { z = 0 } = {}) => {
  const [a, b] = [w / 2, l / 2]; const t = z + h; const v = [0, 0, -1];
  return [
    { p: [[a, b, z], [a, -b, z], [a, -b, t], [a, b, t]], c: okr.fon, ten: TEN.bokX, art: okr.bokX?.(l, h), ot: [a, 0, t], u: [0, -1, 0], v },
    { p: [[-a, b, z], [a, b, z], [a, b, t], [-a, b, t]], c: okr.fon, ten: TEN.bokY, art: okr.bokY?.(w, h), ot: [0, b, t], u: [1, 0, 0], v },
    { p: [[-a, -b, t], [a, -b, t], [a, b, t], [-a, b, t]], c: okr.fon, art: okr.verh?.(w, l), ot: [0, 0, t], u: [1, 0, 0], v: [0, 1, 0] },
  ];
};

/* ---------- Из листа А4, с бортиками ---------- */
/** Все размеры готовой коробочки из листа X × Y (X — длинная сторона): сгибы на четвертях, бортик bort. */
export const razmeryA4 = (X, Y) => ({ w: X / 2, l: Y / 2, h: Y / 4, bort: X / 4 - Y / 4 });
/** Белые бортики и швы на стенках. kr — это крышка: бортик у нижнего края. */
export const bortiki = ({ h: H, bort }, kr, c = '#fff', lw = 0.5) => {
  const y = (h) => (kr ? h - bort : 0); const lin = `stroke="#222" stroke-width="${lw}" stroke-linejoin="round"`;
  return {
    x: (dl, h) => `<path d="M${f(-dl / 2)} ${f(y(h))}h${f(dl)}v${f(bort)}h${f(-dl)}Z" fill="${c}" ${lin}/>`,
    y: (dl, h) => [-1, 1].map((s) => `<path d="M${f((s * dl) / 2)} ${kr ? 0 : f(h)}L${f(s * (dl / 2 - H))} ${kr ? f(h) : 0}" fill="none" ${lin}/><path d="M${f((s * dl) / 2)} ${f(y(h))}h${f(-s * H)}v${f(bort)}h${f(s * H)}Z" fill="${c}" ${lin}/>`).join(''),
  };
};
const dveStorony = (cvet, m) => (m === 'chb' ? ['#dcdcdc', '#fff'] : Array.isArray(cvet) ? cvet : CVETA[cvet]);
/** Простая окраска для схем: лицо и изнанка бумаги. */
const okrA4 = (r, kr, [lic, izn]) => { const b = bortiki(r, kr, izn); return { fon: lic, vn: izn, bokX: b.x, bokY: b.y }; };
const vKadre = (grani, dop = {}) => (m) => obyom(grani(m), { m: m === 'chb' ? 'chb' : 'cvet', ...dop });
export const strelkaVBok = (na, ot, kuda, dug, m, o3 = {}) => strelka(na(ot), na(kuda), dug, m === 'chb' ? '#222' : KR, o3);

export function izA4({ X = 297, Y = 210, cvet = 'goluboy' } = {}) {
  const r = razmeryA4(X, Y); const { h, bort } = r; const q = X / 4; const s = X / 2;
  const gor = (y, t, o3) => ({ l: [[0, y], [X, y]], t: [s, t], ...o3 }); const ver = (x, t, o3) => ({ l: [[x, 0], [x, Y]], t: [t, Y / 2], ...o3 });
  const md = model(pryam(X, Y));
  md.tuda('Лист цветом вниз. Сложите пополам снизу вверх и разогните', [gor(Y / 2, Y, { dug: 0.3 })])
    .tuda('Верхний и нижний края согните к середине и разогните', [gor(h, 0, { dug: 0.3 }), gor(Y - h, Y, { dug: 0.3 })])
    .tuda('Сложите пополам слева направо и разогните', [ver(s, 0, { dug: 0.24 })])
    .shag('Левый и правый края согните к середине', [ver(q, 0, { dug: 0.3 }), ver(X - q, X, { dug: 0.3 })]);
  md.postavit((st) => st.map((x) => ({ ...x, kl: x.lic ? (x.p.every(([u]) => u < s + 0.1) ? 'l' : 'p') : '' })));
  const ugol = (x, y, sx, sy) => ({ l: [[x, y + sy * h], [x + sx * h, y]], t: [x + sx, y + sy], bezStrelki: true });
  md.shag('Четыре уголка согните к линиям сгиба', [ugol(q, 0, 1, 1), ugol(X - q, 0, -1, 1), ugol(q, Y, 1, -1), ugol(X - q, Y, -1, -1)], { rost: 1.5 })
    .shag('Полоски в середине отогните наружу, поверх уголков', [ver(q + h, s, { sloi: (x) => x.kl === 'l' && x.lic, dug: 0.4 }), ver(X - q - h, s, { sloi: (x) => x.kl === 'p' && x.lic, dug: 0.4 })], { rost: 1.5 })
    .vid('Возьмитесь за полоски и потяните в стороны', { rost: 1.5, sverhu: (na, k, m) => [-1, 1].map((z) => strelka(na([s + z * (bort * 0.6), Y / 2]), na([s + z * (q + bort * 0.6), Y / 2]), z * 0.0001, m === 'chb' ? '#222' : KR)).join('') })
    .vid('Прижмите углы и сгибы у дна. Коробочка готова', { svoya: vKadre((m) => otkrytaya(r, okrA4(r, false, dveStorony(cvet, m)))) })
    .vid('Из листа чуть больше сложите вторую: это крышка', { svoya: vKadre((m) => { const c = dveStorony(cvet, m); const K = { ...r, w: r.w + 4, l: r.l + 4 }; return [...otkrytaya(r, okrA4(r, false, c)), ...kryshka(K, okrA4(r, true, c), { z: h * 2.3 })]; }) });
  return md;
}

/* ---------- Из квадрата ---------- */
/** Сторона дна и высота коробочки из квадрата со стороной S. */
export const razmeryKv = (S) => { const q = S / Math.SQRT2 / 4; return { w: 2 * q, l: 2 * q, h: q }; };
export function izKvadrata({ S = 200, cvet = 'rozovyy' } = {}) {
  const D = S / Math.SQRT2; const q = D / 4; const gor = (y, o3) => ({ l: [[-1, y], [1, y]], t: [0, y * 1.01 + Math.sign(y)], ...o3 }); const ver = (x, o3) => ({ l: [[x, -1], [x, 1]], t: [x * 1.01 + Math.sign(x), 0], ...o3 });
  const md = model(romb(D));
  md.tuda('Квадрат цветом вниз, углом к себе. Сложите уголок к уголку в обе стороны и разогните', [{ l: [[-1, 0], [1, 0]], t: [0, 1], dug: 0.26 }, { l: [[0, -1], [0, 1]], t: [-1, 0], dug: 0.26 }])
    .shag('Все четыре угла согните к середине', [gor(-2 * q), ver(2 * q), gor(2 * q), ver(-2 * q)])
    .tuda('Верхний и нижний края согните к середине и разогните', [gor(-q, { dug: 0.3 }), gor(q, { dug: 0.3 })], { rost: 1.4 })
    .tuda('Левый и правый края тоже согните к середине и разогните', [ver(-q, { dug: 0.3 }), ver(q, { dug: 0.3 })], { rost: 1.4 })
    .vid('Верхний и нижний уголки разверните обратно', { rost: 1.4, sverhu: (na, k, m) => [-1, 1].map((z) => strelka(na([0, z * q * 0.4]), na([0, z * q * 2.75]), -0.34, m === 'chb' ? '#222' : KR)).join('') });
  // Развёрнутый лист со следами, боковые уголки снова согнуты
  let st = [{ p: romb(D), lic: false, cr: [], b: [[0, 0], [1, 0], [0, 1]] }];
  for (const y of [-3, -2, -1, 0, 1, 2, 3]) st = sled(st, { l: [[-1, y * q], [1, y * q]] });
  for (const x of [-1, 0, 1]) st = sled(st, { l: [[x * q, -1], [x * q, 1]] });
  st = sognut(sognut(st, ver(-2 * q)), ver(2 * q));
  md.postavit(st);
  const lico = (m) => dveStorony(cvet, m);
  const bokovye = (m, zad) => { const [lic, izn] = lico(m); const y0 = zad ? -q : -3 * q; const y1 = zad ? -q : -2 * q; return [
    { p: [[-q, y0, 0], [-q, 3 * q, 0], [-q, 2 * q, q], [-q, y1, q]], c: izn, ten: 0.12 }, { p: [[-q, -q, 0], [-q, q, 0], [-q, 2 * q, q], [-q, y1, q]], c: lic, ten: 0.16 },
    { p: [[q, y0, 0], [q, 3 * q, 0], [q, 2 * q, q], [q, y1, q]], c: lic, ten: 0.14 }]; };
  const ugolki = (m) => { const [lic] = lico(m); return [-1, 1].map((z) => ({ p: [[z * q, -q, 0], [z * q, q, 0], [0, 0, 0]], c: lic, ten: 0.06 })); };
  const pol = (m, y0) => ({ p: [...(y0 ? [[-q, y0, 0], [q, y0, 0]] : [[-q, -3 * q, 0], [0, -4 * q, 0], [q, -3 * q, 0]]), [q, 3 * q, 0], [0, 4 * q, 0], [-q, 3 * q, 0]], c: lico(m)[1], ten: 0.05 });
  const r = razmeryKv(S); const okr = (m) => { const [lic] = lico(m); return { fon: lic, vn: lic }; }; const vidS = { yaw: 14, pitch: 46 };
  md.vid('Правую и левую стенки поднимите', { svoya: vKadre((m) => [pol(m), ...ugolki(m), ...bokovye(m)], vidS) })
    .vid('Дальний край поднимите. Уголки боков встанут внутрь, а острый конец загните через них на дно', { svoya: (m) => obyom([pol(m, -q), ...ugolki(m),
      { p: [[-q, -q, 0], [q, -q, 0], [q, -q, 2 * q], [0, -q, 3 * q], [-q, -q, 2 * q]], c: lico(m)[1] }, { p: [[-q, -q, 0], [0, -q, q], [-q, -q, q]], c: lico(m)[0], ten: 0.06 }, { p: [[q, -q, 0], [0, -q, q], [q, -q, q]], c: lico(m)[0], ten: 0.06 },
      { p: [[-q, -q, q], [q, -q, q], [q, -q, q], [-q, -q, q]], c: 'none' }, ...bokovye(m, true)], { m, ...vidS, sverhu: (na) => strelkaVBok(na, [0, -q, 2.5 * q], [0, -q * 0.35, 0.05 * q], 0.55, m) }) })
    .vid('Ближний край так же: поднимите и загните на дно. Коробочка готова', { svoya: vKadre((m) => otkrytaya(r, okr(m), { shvy: true })) })
    .vid('Из квадрата на полсантиметра больше сложите вторую: это крышка', { svoya: vKadre((m) => [...otkrytaya(r, okr(m), { shvy: true }), ...kryshka({ w: r.w + 3, l: r.l + 3, h: r.h }, okr(m), { z: r.h * 2.2 })]) });
  return md;
}

/* ---------- С клеем, для малышей ---------- */
/** Прямоугольник, четыре надреза: a × b — лист, h — стенка. */
export function sKleem({ a = 200, b = 200, h = 50, cvet = 'zelenyy' } = {}) {
  const [w, l] = [a - 2 * h, b - 2 * h]; const list = pryam(a, b); const razr = [[h, 0, h, h], [a - h, 0, a - h, h], [h, b, h, b - h], [a - h, b, a - h, b - h]];
  const linii = `M${h} 0V${b}M${a - h} 0V${b}M0 ${h}H${a}M0 ${b - h}H${a}`; const nado = (na, d) => d.replace(/([MLHV])([\d.]+)(?: ([\d.]+))?/g, (_, c, x, y) => (c === 'H' ? `H${f(na([Number(x), 0])[0])}` : c === 'V' ? `V${f(na([0, Number(x)])[1])}` : `${c}${na([Number(x), Number(y)]).map(f).join(' ')}`));
  const st = [{ p: list, lic: false, cr: [], b: [[0, 0], [1, 0], [0, 1]] }]; const shtrih = (na, m) => `<path d="${nado(na, linii)}" fill="none" stroke="${m === 'chb' ? '#222' : '#2f6fb5'}" stroke-width=".8" stroke-dasharray="3 1.900"/>`;
  const nadrezy = (na, m) => razr.map(([x1, y1, x2, y2]) => `<path d="M${na([x1, y1]).map(f).join(' ')}L${na([x2, y2]).map(f).join(' ')}" stroke="${m === 'chb' ? '#222' : KR}" stroke-width="1.800" stroke-linecap="round"/>`).join('');
  const md = model(list); const lico = (m) => dveStorony(cvet, m); const [A, B] = [w / 2, l / 2];
  md.postavit(st);
  md.vid(`Квадратный лист цветом вниз. Проведите линии на расстоянии ${h / 10} см от каждого края`, { sverhu: (na, k, m) => shtrih(na, m), razmery: [[[0, b], [h, b], `${h / 10}`, -5]] })
    .vid('Сделайте четыре надреза, только до линии', { sverhu: (na, k, m) => shtrih(na, m) + nadrezy(na, m) })
    .vid('Согните по линиям. Боковые стенки поднимите, уголки поверните внутрь и намажьте клеем', { svoya: (m) => { const [lic, izn] = lico(m); const u = h * 0.8; return obyom([
      { p: [[-A, -B - h, 0], [A, -B - h, 0], [A, B + h, 0], [-A, B + h, 0]], c: izn, ten: 0.05 },
      { p: [[-A, -B, 0], [-A + u, -B + 8, 0], [-A + u, -B + 8, h], [-A, -B, h]], c: izn, ten: 0.02 }, { p: [[A, -B, 0], [A - u, -B + 8, 0], [A - u, -B + 8, h], [A, -B, h]], c: izn, ten: 0.02 },
      { p: [[-A, B, 0], [-A, -B, 0], [-A, -B, h], [-A, B, h]], c: izn, ten: 0.12 }, { p: [[-A, B, 0], [-A + u, B - 8, 0], [-A + u, B - 8, h], [-A, B, h]], c: lic, ten: 0.04 }, { p: [[A, B, 0], [A - u, B - 8, 0], [A - u, B - 8, h], [A, B, h]], c: lic, ten: 0.04 },
      { p: [[A, B, 0], [A, -B, 0], [A, -B, h], [A, B, h]], c: lic, ten: 0.14 }], { m, yaw: 26, pitch: 44, sverhu: (na) => strelkaVBok(na, [0, B + h * 0.8, 0], [0, B + h * 0.1, h], -0.3, m) }); } })
    .vid('Поднимите две другие стенки и прижмите к уголкам. Коробочка готова', { svoya: vKadre((m) => { const [lic, izn] = lico(m); return otkrytaya({ w, l, h }, { fon: lic, vn: izn }); }) });
  return md;
}

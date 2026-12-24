// Складывание бумаги. Лист — стопка многоугольников (снизу вверх), сгиб делит их прямой и отражает одну половину.
// Картинки шагов получаются сами, поэтому углы и размеры настоящие: сложите лист по ним, выйдет то же самое.
// Единицы модели — миллиметры, ось y вниз. Картинка шага — поле 100 × 100.
const E = 1e-6;
const f = (n) => String(Number(n.toFixed(2)));
const krest = ([ax, ay], [bx, by], [x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
const seredina = (list) => [list.reduce((s, q) => s + q[0], 0) / list.length, list.reduce((s, q) => s + q[1], 0) / list.length];
export const otrazit = ([x, y], [a, b]) => { const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy); return [2 * (a[0] + t * dx) - x, 2 * (a[1] + t * dy) - y]; };
/** Часть многоугольника по одну сторону прямой: z = 1 или −1. */
export const polovina = (p, [a, b], z) => {
  const out = [];
  p.forEach((q, i) => {
    const r = p[(i + 1) % p.length]; const [u, v] = [krest(a, b, q) * z, krest(a, b, r) * z];
    if (u >= -E) out.push(q);
    if ((u > E && v < -E) || (u < -E && v > E)) { const t = u / (u - v); out.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); }
  });
  return ploshchad(out) > 0.01 ? out : null;
};
export const ploshchad = (p) => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
/** Часть отрезка по одну сторону прямой. */
const kusok = ([p, q], [a, b], z) => {
  const [u, v] = [krest(a, b, p) * z, krest(a, b, q) * z];
  if (u <= E && v <= E) return null;
  if (u >= -E && v >= -E) return [p, q];
  const t = u / (u - v); const m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  return u > 0 ? [p, m] : [m, q];
};
/** Где прямая проходит внутри многоугольника (выпуклого): отрезок или null. */
const vnutri = (p, [a, b]) => {
  const t = [];
  const d = [b[0] - a[0], b[1] - a[1]]; const dd = d[0] ** 2 + d[1] ** 2; const na = (q) => ((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / dd;
  p.forEach((q, i) => { const r = p[(i + 1) % p.length]; const [u, v] = [krest(a, b, q), krest(a, b, r)]; if (Math.abs(u) < E * Math.sqrt(dd)) t.push(na(q)); else if (u * v < 0) { const k = u / (u - v); t.push(na([q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k])); } });
  if (t.length < 2) return null;
  const [m, n] = [Math.min(...t), Math.max(...t)];
  return n - m < E ? null : [m, n].map((k) => [a[0] + d[0] * k, a[1] + d[1] * k]);
};
const mimo = (p, [a, b]) => { const z = p.map((q) => krest(a, b, q)); return Math.min(...z) > -E * 100 || Math.max(...z) < E * 100; };

/* ---------- Сгибы ---------- */
const kakie = (st, sloi) => (sloi === undefined ? () => true : typeof sloi === 'number' ? (_, i) => (sloi > 0 ? i >= st.length - sloi : i < -sloi) : sloi);
/** sg: l — прямая сгиба [[x, y], [x, y]], t — точка на той стороне, что двигается, kak — 'k' (к себе) или 'ot' (назад),
 *  sloi — сколько верхних слоёв гнуть (минус — нижних) или проверка (слой, номер), pod — под сколько верхних слоёв подсунуть. */
export function sognut(st, { l, t, kak = 'k', sloi, pod = 0 }) {
  const z = Math.sign(krest(l[0], l[1], t)); const nado = kakie(st, sloi);
  const ostalis = []; const poshli = [];
  st.forEach((q, i) => {
    if (!nado(q, i)) { ostalis.push(q); return; }
    const [s, d] = [polovina(q.p, l, -z), polovina(q.p, l, z)];
    const cr = (zz, fn) => q.cr.map((c) => kusok(c, l, zz)).filter(Boolean).map((c) => c.map(fn));
    if (s) ostalis.push({ ...q, p: s, cr: cr(-z, (x) => x) });
    if (d) poshli.push({ ...q, p: d.map((x) => otrazit(x, l)), lic: !q.lic, cr: cr(z, (x) => otrazit(x, l)), b: q.b.map((x) => otrazit(x, l)) });
  });
  if (!poshli.length) throw new Error('Сгиб мимо бумаги');
  poshli.reverse();
  if (kak === 'ot') return pod ? [...ostalis.slice(0, pod), ...poshli, ...ostalis.slice(pod)] : [...poshli, ...ostalis];
  const n = ostalis.length - pod;
  return [...ostalis.slice(0, n), ...poshli, ...ostalis.slice(n)];
}
/** След от сгиба, который разогнули. */
export const sled = (st, { l, sloi }) => { const nado = kakie(st, sloi); return st.map((q, i) => { const c = nado(q, i) && !mimo(q.p, l) && vnutri(q.p, l); return c ? { ...q, cr: [...q.cr, c] } : q; }); };
export const kray = (st) => { const v = st.flatMap((q) => q.p); return [Math.min(...v.map((q) => q[0])), Math.min(...v.map((q) => q[1])), Math.max(...v.map((q) => q[0])), Math.max(...v.map((q) => q[1]))]; };
const vse = (st, fn, perevorot) => { const r = st.map((q) => ({ ...q, p: q.p.map(fn), lic: perevorot ? !q.lic : q.lic, cr: q.cr.map((c) => c.map(fn)), b: q.b.map(fn) })); return perevorot ? r.reverse() : r; };
/** Перевернуть на другую сторону, как страницу. */
export const perevernut = (st) => { const [a, , b] = kray(st); return vse(st, ([x, y]) => [a + b - x, y], true); };
/** Повернуть на столе, градусы по часовой стрелке. */
export const povernut = (st, ug) => { const c = seredina([kray(st).slice(0, 2), kray(st).slice(2)]); const [s, k] = [Math.sin((ug * Math.PI) / 180), Math.cos((ug * Math.PI) / 180)]; return vse(st, ([x, y]) => [c[0] + (x - c[0]) * k - (y - c[1]) * s, c[1] + (x - c[0]) * s + (y - c[1]) * k]); };

/** Треугольник с карманом снизу раскрыть и сложить поперёк в квадрат: верхушка на месте, левый и правый углы сходятся внизу.
 *  n — сколько слоёв лежит за карманом. У слоёв, что ушли назад, появляется niz: true. */
export const raskryt = (st, n) => {
  const [a, y0, b] = kray(st); const c = (a + b) / 2; const K = Math.SQRT1_2; const os = [[c, 0], [c, 1]];
  const chast = (list, levo, zerk) => { const s = levo ? 1 : -1; const fn = ([x, y]) => { const [u, v] = [(x - c) * s, y - y0]; return [c + (u + v) * K * (levo === zerk ? -1 : 1), y0 + (v - u) * K]; };
    return list.flatMap((q) => { const p = polovina(q.p, os, s); return p ? [{ ...q, p: p.map(fn), lic: zerk ? !q.lic : q.lic, cr: q.cr.map((k) => kusok(k, os, s)).filter(Boolean).map((k) => k.map(fn)), b: q.b.map(fn), niz: !levo }] : []; }); };
  const [zad, pered] = [st.slice(0, n), st.slice(n)];
  return [...chast(zad, false, false), ...chast(pered, false, true).reverse(), ...chast(zad, true, true).reverse(), ...chast(pered, true, false)];
};

/* ---------- Модель: шаги по порядку ---------- */
export const pryam = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]];
export const romb = (d) => [[0, -d], [d, 0], [0, d], [-d, 0]];
/** b — куда на рисунке попали точки листа (0, 0), (1, 0) и (0, 1): по ним видно, какое место листа оказалось в этом слое. */
const sloy = (st) => st.map((q) => (q.b ? q : { ...q, b: [[0, 0], [1, 0], [0, 1]] }));
/** Обратно на лист: функция для точек и числа для matrix(). */
export const naList = ({ b: [o, a, b] }) => {
  const [ax, ay, bx, by] = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]]; const det = ax * by - bx * ay;
  const m = [by / det, -ay / det, -bx / det, ax / det]; const [e, g] = [-(m[0] * o[0] + m[2] * o[1]), -(m[1] * o[0] + m[3] * o[1])];
  return { m: [...m, e, g], v: ([x, y]) => [m[0] * x + m[2] * y + e, m[1] * x + m[3] * y + g] };
};
/** Все линии сгиба на развёрнутом листе: { a, b, n — шаг, ot — от себя }. Стороной лица считаем ту, что была сверху в начале. */
export const liniiSgiba = (mod) => mod.sgiby.flatMap(({ st, sg, n, lic0 }) => { const nado = kakie(st, sg.sloi); return st.flatMap((q, i) => { const c = nado(q, i) && !mimo(q.p, sg.l) && vnutri(q.p, sg.l); if (!c) return []; const v = naList(q).v; return [{ a: v(c[0]), b: v(c[1]), n, ot: (sg.kak === 'ot') !== (q.lic !== lic0) }]; }); });
/** p — лист, lic — какой стороной к нам в начале. Возвращает строителя: каждый вызов — картинка «до» и подпись. */
export function model(p, { lic = false } = {}) {
  let st = sloy([{ p, lic, cr: [] }]);
  const shagi = []; const sgiby = []; const lic0 = lic;
  const zapomnit = (sg) => sgiby.push({ st, sg, n: shagi.length, lic0 });
  const m = {
    get st() { return st; },
    shagi,
    /** Все сгибы по порядку: из них получаются линии на листе. */
    sgiby,
    /** Согнуть: sgiby — один или несколько сразу. dop: razmery, metki, dug, bezStrelki. */
    shag(tekst, sgiby, dop = {}) { const list = [sgiby].flat(); shagi.push({ st, sgiby: list, tekst, ...dop }); for (const sg of list) { zapomnit(sg); st = sognut(st, sg); } return m; },
    /** Согнуть и разогнуть: остаётся след. */
    tuda(tekst, sgiby, dop = {}) { const list = [sgiby].flat(); shagi.push({ st, sgiby: list, tekst, razognut: true, ...dop }); for (const sg of list) { zapomnit(sg); st = sled(st, sg); } return m; },
    /** Сгиб без картинки. */
    tiho(...list) { for (const sg of list) { zapomnit(sg); st = sognut(st, sg); } return m; },
    sledy(...list) { for (const sg of list) st = sled(st, sg); return m; },
    perevernut(tekst, dop = {}) { if (tekst) shagi.push({ st, sgiby: [], tekst, znak: 'perevernut', ...dop }); st = perevernut(st); return m; },
    povernut(ug, tekst, dop = {}) { if (tekst) shagi.push({ st, sgiby: [], tekst, znak: 'povernut', ...dop }); st = povernut(st, ug); return m; },
    /** Подставить готовое положение: раскрыли карман, расплющили. */
    postavit(novoe) { st = sloy(typeof novoe === 'function' ? novoe(st) : novoe); return m; },
    /** Картинка без сгиба: готово или пояснение. */
    vid(tekst, dop = {}) { shagi.push({ st, sgiby: [], tekst, ...dop }); return m; },
  };
  return m;
}

/* ---------- Картинка шага ---------- */
export const CVETA = { goluboy: ['#79c1ea', '#eaf6fd'], rozovyy: ['#f59bb6', '#fdeff3'], zelenyy: ['#86cf8d', '#eff9ef'], zheltyy: ['#ffcf4d', '#fff8e1'], siren: ['#b79be6', '#f4effc'], oranzh: ['#ffa765', '#fff1e6'], biryuz: ['#6bcfc6', '#eaf9f7'], krasnyy: ['#f0786f', '#fdeeed'] };
/** cvet — имя из CVETA или своя пара [лицо, изнанка]. */
const dveStorony = (cvet, m) => (m === 'chb' ? ['#dcdcdc', '#fff'] : Array.isArray(cvet) ? cvet : CVETA[cvet]);
const [KRAS, SIN, TEMN, SLED] = ['#e0354a', '#2f6fb5', '#2b2f36', '#9fb0bb'];
const nakonechnik = ([x, y], [ox, oy], c, s = 4.2) => { const u = Math.atan2(y - oy, x - ox); const t = (a, r) => `${f(x - r * Math.cos(u + a))} ${f(y - r * Math.sin(u + a))}`; return `<path d="M${f(x)} ${f(y)}L${t(0.5, s)}L${t(0, s * 0.72)}L${t(-0.5, s)}Z" fill="${c}"/>`; };
/** Дуга-стрелка от точки к точке. dug — куда выгнута и насколько. */
export const strelka = (a, b, dug = 0.28, c = KRAS, { tuda, shtrih } = {}) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const m = [(a[0] + b[0]) / 2 + dy * dug, (a[1] + b[1]) / 2 - dx * dug];
  const [q, r] = [[a, m], [b, m]].map(([v, o]) => { const l = Math.hypot(v[0] - o[0], v[1] - o[1]) || 1; return [v[0] + ((o[0] - v[0]) / l) * 2.6, v[1] + ((o[1] - v[1]) / l) * 2.6]; });
  return `<path d="M${f(tuda ? q[0] : a[0])} ${f(tuda ? q[1] : a[1])}Q${f(m[0])} ${f(m[1])} ${f(r[0])} ${f(r[1])}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"${shtrih ? ' stroke-dasharray="2.6 2.4"' : ''}/>${nakonechnik(b, m, c)}${tuda ? nakonechnik(a, m, c) : ''}`;
};
const put = (p) => `M${p.map((q) => q.map(f).join(' ')).join('L')}Z`;
const nadpis = (t, x, y, k, c = TEMN, ank = 'middle') => `<text x="${f(x)}" y="${f(y)}" font-size="${k}" style="font-family:PT;font-weight:700;text-anchor:${ank};fill:${c}" stroke="#fff" stroke-width="${f(k * 0.28)}" paint-order="stroke" stroke-linejoin="round">${t}</text>`;

/** Масштаб и сдвиг, чтобы стопка встала в поле pole посередине. */
export const vmestit = (st, { pole = 80, bolshe = Infinity, cy = 50 } = {}) => { const [a, b, c, d] = kray(st); const k = Math.min(pole / (c - a), pole / (d - b), bolshe); return { k, na: ([x, y]) => [50 + (x - (a + c) / 2) * k, cy + (y - (b + d) / 2) * k] }; };
/** Сама бумага: слои снизу вверх. m — 'cvet' или 'chb'. */
export const bumaga = (st, na, { cvet = 'goluboy', m = 'cvet', lw = 0.85, uzor } = {}) => {
  const [lic, izn] = dveStorony(cvet, m);
  return st.map((q, i) => { const p = q.p.map(na); return `<path d="${put(p)}" fill="${q.lic ? lic : izn}" stroke="${TEMN}" stroke-width="${lw}" stroke-linejoin="round"/>${uzor ? uzor(q, i, p, na) : ''}${q.cr.map((c) => `<path d="M${c.map((x) => na(x).map(f).join(' ')).join('L')}" fill="none" stroke="${m === 'chb' ? '#999' : SLED}" stroke-width=".45"/>`).join('')}`; }).join('');
};
export function kartinka(s, { cvet = 'goluboy', m = 'cvet', k0, pole = 78 } = {}) {
  if (s.svoya) return s.svoya(m, dveStorony(cvet, m));
  const znak = s.znak; const { k, na } = vmestit(s.st, { pole: s.pole ?? pole, bolshe: k0 ? k0 * (s.rost ?? 1.75) : Infinity, cy: znak ? 45 : 50 });
  let r = bumaga(s.st, na, { cvet, m, uzor: s.uzor });
  const centr = na(seredina([kray(s.st).slice(0, 2), kray(s.st).slice(2)]));
  const strelki = [];
  for (const sg of s.sgiby) {
    const { l, t, kak = 'k', sloi } = sg; const z = Math.sign(krest(l[0], l[1], t)); const nado = kakie(s.st, sloi);
    const dvizh = s.st.filter((q, i) => nado(q, i)).map((q) => polovina(q.p, l, z)).filter(Boolean);
    const otr = s.st.filter((q, i) => nado(q, i) && !mimo(q.p, l)).map((q) => vnutri(q.p, l)).filter(Boolean).flat();
    const c = m === 'chb' ? '#222' : kak === 'ot' ? SIN : KRAS;
    if (otr.length) {
      const d = [l[1][0] - l[0][0], l[1][1] - l[0][1]]; const po = otr.toSorted((a, b) => a[0] * d[0] + a[1] * d[1] - b[0] * d[0] - b[1] * d[1]);
      r += `<path d="M${na(po[0]).map(f).join(' ')}L${na(po.at(-1)).map(f).join(' ')}" fill="none" stroke="${c}" stroke-width="1" stroke-dasharray="${kak === 'ot' ? '4 1.6 .8 1.6' : '3 1.900'}"/>`;
    }
    if (s.bezStrelki || sg.bezStrelki) continue;
    // Стрелка идёт от самых дальних точек туда, где они окажутся
    const dl = Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]); const v = dvizh.flat().map((q) => [q, Math.abs(krest(l[0], l[1], q)) / dl]); const far = Math.max(...v.map((q) => q[1]));
    const ot = sg.ot ?? seredina(v.filter((q) => q[1] > far - 0.5).map((q) => q[0])); const kuda = sg.kuda ?? otrazit(ot, l);
    const [a, b] = [na(ot), na(kuda)]; const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    // выгибаем наружу от середины рисунка, а если путь через середину — вверх или вправо
    const seredinaPuti = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const v2 = (seredinaPuti[0] - centr[0]) * dy - (seredinaPuti[1] - centr[1]) * dx;
    const zn = sg.dug ? Math.sign(sg.dug) : Math.abs(v2) > 40 ? Math.sign(v2) : Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : -Math.sign(dy) || 1;
    strelki.push(strelka(a, b, zn * Math.abs(sg.dug ?? 0.28), c, { tuda: s.razognut, shtrih: kak === 'ot' }));
  }
  r += strelki.join('');
  for (const [a, b, t, sdvig = 6] of s.razmery ?? []) {
    const [p, q] = [na(a), na(b)]; const [dx, dy] = [q[0] - p[0], q[1] - p[1]]; const dl = Math.hypot(dx, dy); const n = [(-dy / dl) * sdvig, (dx / dl) * sdvig]; const [u, v] = [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]]];
    const c = m === 'chb' ? '#222' : SIN; const zub = (w) => `M${f(w[0] - n[0] / 5)} ${f(w[1] - n[1] / 5)}L${f(w[0] + n[0] / 5)} ${f(w[1] + n[1] / 5)}`; const sr = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
    r += `<path d="M${u.map(f).join(' ')}L${v.map(f).join(' ')}${zub(u)}${zub(v)}" fill="none" stroke="${c}" stroke-width=".7"/>` + (Math.abs(dx) > Math.abs(dy) ? nadpis(t, sr[0], sr[1] + (sdvig * -dy + n[1] > 0 ? 6 : -1.8), 5.4, c) : nadpis(t, sr[0] + (n[0] > 0 ? 1.6 : -1.6), sr[1] + 1.8, 5.4, c, n[0] > 0 ? 'start' : 'end'));
  }
  for (const [p, t, dx = 0, dy = 0] of s.metki ?? []) { const [x, y] = na(p); r += nadpis(t, x + dx, y + dy + 2, 6); }
  if (znak) {
    const y = na([0, kray(s.st)[3]])[1] + 5; const c = m === 'chb' ? '#222' : SIN;
    r += znak === 'perevernut' ? strelka([34, y], [66, y], -0.32, c) + nadpis('перевернуть', 50, y + 11, 5, c) : strelka([38, y], [62, y], -0.5, c) + nadpis('повернуть', 50, y + 12, 5, c);
  }
  return r + (s.sverhu ? s.sverhu(na, k, m) : '');
}
/** Все картинки модели одним масштабом (маленькие шаги чуть крупнее). */
export const kartinki = (mod, o = {}) => { const k0 = vmestit(mod.shagi[0].st, { pole: o.pole ?? 78 }).k; return mod.shagi.map((s) => [kartinka(s, { ...o, k0 }), s.tekst]); };

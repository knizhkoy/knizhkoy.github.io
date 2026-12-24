// Коробки по своим размерам: развёртка, складывание по порядку, узор и надпись. Рисует и печатает тот же движок, что и фигуры.
// Размеры внутренние, в миллиметрах. Верх листа у коробки с дном посередине — это её передняя стенка.
import { cm, korobka, listy, vmestit } from './razvertki.js';

const { PI, min, max, abs, cos, sin, hypot, floor } = Math;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const sered = (p) => { const [x0, x1, y0, y1] = korobka(p); return [(x0 + x1) / 2, (y0 + y1) / 2]; };
const ryad = (n) => Array.from({ length: n }, (_, i) => i);

/** Белый лист — это раскраска: узор на нём контуром. Дальше светлый фон, узор и цвет букв. */
export const OKRAS = {
  '': ['', '#ddd8c9', '#222222'],
  zh: ['#fff3b0', '#ffcf33', '#a34a00'],
  g: ['#d6efff', '#6cc8ff', '#0b5a8a'],
  z: ['#def3cf', '#8ed16f', '#2f6b1d'],
  r: ['#ffdcec', '#ff8fc0', '#b30062'],
  k: ['#ffe1dd', '#e5484d', '#a3161b'],
  b: ['#ecd7b4', '#c99c5e', '#5b3a14'],
};
export const UZORY = { '': 'Без узора', goroshek: 'Горошек', poloski: 'Полоски', kletka: 'Клетка', serdechki: 'Сердечки', zvyozdochki: 'Звёздочки', yolochki: 'Ёлочки' };

// ── Из чего собрана развёртка: грани с петлями. kogda — на каком отрезке пути от листа до коробки грань поворачивается
const stenka = (l, h) => [[0, 0], [0, h], [l, h], [l, 0]];
const klapan = (l, k) => { const c = min(k * 0.4, l * 0.22); return [[0, 0], [c, k], [l - c, k], [l, 0]]; };
/** Язычок со скруглёнными углами, чуть уже крышки: он прячется внутрь. */
const yazyk = (l, d, ot) => {
  const r = min(d * 0.8, l * 0.25);
  const ugol = (x, a) => ryad(7).map((i) => { const u = a + (i * PI) / 12; return [x + r * cos(u), d - r + r * sin(u)]; });
  return [[ot, 0], ...ugol(ot + r, PI / 2).reverse(), ...ugol(l - ot - r, 0).reverse(), [l - ot, 0]];
};
const poHodu = (p) => (p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0) < 0 ? [...p].reverse() : p);
function nabor() {
  const G = [];
  const storona = (i, s) => { const [x0, x1, y0, y1] = korobka(G[i].p); return { v: [[x0, y0], [x1, y0], [0, -1]], n: [[x0, y1], [x1, y1], [0, 1]], l: [[x0, y0], [x0, y1], [-1, 0]], p: [[x1, y0], [x1, y1], [1, 0]] }[s]; };
  return {
    G,
    koren: (w, h, o) => G.push({ p: poHodu([[0, 0], [w, 0], [w, h], [0, h]]), petlya: null, ...o }) - 1,
    /** Пристегнуть к стороне s (верх, низ, лево, право) грань с контуром pts: вдоль стороны и наружу. */
    k: (otec, s, pts, ug, kogda, o) => {
      const [a, b, n] = storona(otec, s);
      const e = mul(sub(b, a), 1 / hypot(...sub(b, a)));
      const p = pts.map(([u, w]) => add(a, add(mul(e, u), mul(n, w))));
      return G.push({ p: poHodu(p), petlya: { otec, a: p[0], b: p.at(-1), ug: (ug * PI) / 180, kogda }, ...o }) - 1;
    },
  };
}
const [T1, T2, T3, T4, MESTO] = [[0, 0.28], [0.2, 0.5], [0.4, 0.7], [0.68, 0.92], [0.7, 0.98]];
const skleyka = (b) => min(b / 2 - 0.5, max(10, min(20, b * 0.1))); // 1 см, у больших коробок шире; спереди и сзади они встречаются на одной боковой стенке
/** Дно, четыре стенки и клапаны в углах. krysha — та же деталь, но надетая сверху: низ стенок у неё снаружи. */
function lotok(a, b, h, { imya = 'дно', krysha = false } = {}) {
  const S = nabor();
  const v = (g) => (krysha ? (g + 180) % 360 : g);
  const dno = S.koren(a, b, { imya, v: 0, razm: [['v', a], ['l', b]] });
  const per = S.k(dno, 'v', stenka(a, h), 90, T2, { v: v(0), razm: [['l', h]] });
  const zad = S.k(dno, 'n', stenka(a, h), 90, T2, { v: v(180) });
  const lev = S.k(dno, 'l', stenka(b, h), 90, T3, { v: v(270) });
  const prav = S.k(dno, 'p', stenka(b, h), 90, T3, { v: v(90) });
  for (const w of [per, zad]) for (const [s, k] of [['l', lev], ['p', prav]]) S.k(w, s, klapan(h, skleyka(b)), 90, T1, { za: [k, 1], klej: true });
  return { ...S, dno, per, zad, lev, prav };
}
const pole = (id, imya, znach, o) => ({ id, imya, znach, ...o });
const RAZM = (a, b, h) => [pole('a', 'Длина', a), pole('b', 'Ширина', b), pole('h', 'Высота', h)];
const TOLSHCHINA = { 1.5: '1,5 мм, микрогофрокартон', 2: '2 мм', 3: '3 мм, обычная коробка' };
export const KOROBKI = {
  kryshka: {
    imya: 'С отдельной крышкой', korotko: 'Коробка с крышкой', polya: [...RAZM(80, 60, 40), pole('k', 'Высота крышки', 20), pole('s', 'Из чего', 2, { vybor: { 2: 'Бумага или тонкий картон', 4: 'Картон толщиной до 1 мм' } })],
    detali({ a, b, h, k, s }) {
      const [d, v] = [lotok(a, b, h), lotok(a + s, b + s, min(k, h), { imya: 'крышка', krysha: true })];
      return [{ imya: 'коробка', G: d.G }, { imya: 'крышка', G: v.G, nadpis: v.dno, sloy: [1, 1], mesto: { os: [1, 0, 0], ug: PI, kuda: [0, 0, -h - max(18, min(k, h) * 1.15, (a + b) * 0.2)], kogda: MESTO } }];
    },
  },
  otkid: {
    imya: 'С откидной крышкой', korotko: 'Коробка с откидной крышкой', polya: RAZM(80, 60, 40),
    detali({ a, b, h }) {
      const S = lotok(a, b, h);
      const kr = S.k(S.zad, 'n', stenka(a, b), 26, T4, { imya: 'крышка', v: 0 });
      S.k(kr, 'n', yazyk(a, min(18, h * 0.7), 0.8), 50, T4, { v: 180 });
      return [{ imya: 'коробка', G: S.G, nadpis: kr }];
    },
  },
  pachka: {
    imya: 'Пачка с язычками', korotko: 'Коробка-пачка', polya: [pole('a', 'Ширина', 60), pole('b', 'Толщина', 30), pole('h', 'Высота', 90)],
    detali({ a, b, h }) {
      const S = nabor();
      const per = S.koren(a, h, { v: 0, imya: 'перед', razm: [['v', a], ['l', h]] });
      const lev = S.k(per, 'l', stenka(h, b), 90, T2, { v: 0, razm: [['n', b]] });
      const zad = S.k(lev, 'l', stenka(h, a), 90, T2, { v: 0 });
      const prav = S.k(per, 'p', stenka(h, b - 0.5), 90, T2, { v: 0 });
      S.k(zad, 'l', klapan(h, min(12, b - 2)), 90, T1, { za: [prav, 1], klej: true });
      const [yaz, ush] = [min(16, b * 0.7), min(b * 0.75, a / 2 - 1)];
      for (const [s, ug, uy, uu, kogda, v] of [['v', 40, 62, 34, T4, 180], ['n', 90, 90, 90, T3, 0]]) {
        for (const w of [lev, prav]) S.k(w, s, klapan(w === prav ? b - 0.5 : b, ush).map(([x, y], i) => [i === 0 ? 0.6 : i === 3 ? x - 0.6 : x, y]), uu, T3, { v });
        S.k(S.k(zad, s, stenka(a, b), ug, kogda, { v, imya: s === 'v' ? 'крышка' : 'дно' }), s, yazyk(a, yaz, 0.8), uy, kogda, { v });
      }
      return [{ imya: 'коробка', G: S.G, nadpis: per }];
    },
    niz: undefined,
  },
  korobok: {
    imya: 'Спичечный коробок', korotko: 'Коробок', polya: RAZM(90, 60, 25),
    detali({ a, b, h }) {
      const [B, H] = [b + 1.5, h + 1];
      const S = nabor();
      const niz = S.koren(a, B, { v: 0, razm: [['v', a], ['l', B]] });
      const per = S.k(niz, 'v', stenka(a, H), 90, T2, { v: 0 });
      const verh = S.k(per, 'v', stenka(a, B), 90, T2, { v: 0, imya: 'верх' });
      const zad = S.k(niz, 'n', stenka(a, H), 90, T2, { v: 180, razm: [['l', H]] });
      S.k(zad, 'n', klapan(a, min(12, B - 4)), 90, T1, { za: [verh, 1], klej: true });
      return [{ imya: 'футляр', G: S.G, nadpis: verh, sloy: [0, 2] }, { imya: 'ящичек', G: lotok(a, b, h).G, sloy: [1, 1], mesto: { os: [1, 0, 0], ug: 0, kuda: [a * 0.52, 0, -0.6], kogda: MESTO } }];
    },
  },
  lotok: {
    imya: 'Без крышки', korotko: 'Коробка без крышки', polya: RAZM(90, 60, 30),
    detali({ a, b, h }) { const S = lotok(a, b, h); return [{ imya: 'коробка', G: S.G, nadpis: S.per }]; },
  },
  samosbor: {
    imya: 'Самосборная, без клея', korotko: 'Самосборная коробка', polya: [...RAZM(120, 80, 40), pole('s', 'Толщина картона', 1.5, { vybor: TOLSHCHINA })],
    detali({ a, b, h, s }) {
      // Боковая стенка трёхслойная: снаружи стенка, потом клапан, изнутри вторая стенка с шипами в прорези дна
      const [A, B, H, g] = [a + 5 * s, b + 2 * s, h + s, 2 * s + 0.4];
      const S = nabor();
      const dno = S.koren(A, B, { imya: 'дно', v: 0, razm: [['v', A]] });
      const per = S.k(dno, 'v', stenka(A, H - s * 0.5), 90, T2, { v: 0 });
      const zad = S.k(dno, 'n', stenka(A, H), 90, T2, { v: 180 });
      const shipov = B < 45 ? [0.5] : [0.26, 0.74];
      const sh = min(30, max(8, B * 0.2), B - 4 * s - 2);
      const uho = [[1 + s, 0], [2 + s, min(B / 2 - 1.5, 55)], [H - s - 3, min(B / 2 - 1.5, 55)], [H - s - 1.5, 0]];
      const prorezi = [];
      for (const [s1, v] of [['l', 270], ['p', 90]]) {
        const bok = S.k(dno, s1, stenka(B, H), 90, T3, { v, razm: s1 === 'l' ? [['v', H]] : [] });
        const greb = S.k(bok, s1, [[s, 0], [s, g], [B - s, g], [B - s, 0]], 90, T4, { za: [bok, 3] });
        const l = B - 2 * s; // вдоль гребня
        const ot = s * 0.8;
        const kray = [[ot, 0], [ot, h], ...shipov.flatMap((k) => [[B * k - sh / 2 - s, h], [B * k - sh / 2 - s + 0.6, h + s + 1], [B * k + sh / 2 - s - 0.6, h + s + 1], [B * k + sh / 2 - s, h]]), [l - ot, h], [l - ot, 0]];
        S.k(greb, s1, kray, 90, T4, { za: [bok, 2] });
        for (const w of [per, zad]) S.k(w, s1, w === per ? uho : uho.map(([x, y]) => [H - x, y]).reverse(), 90, T1, { za: [bok, 1] });
        for (const k of shipov) { const x = s1 === 'l' ? g : A - g; const q = s / 2 + 0.3; prorezi.push([[x - q, B * k - sh / 2 - 0.5], [x + q, B * k - sh / 2 - 0.5], [x + q, B * k + sh / 2 + 0.5], [x - q, B * k + sh / 2 + 0.5]]); }
      }
      S.G[dno].prorezi = prorezi;
      const kr = S.k(zad, 'n', stenka(A, B + s), 26, T4, { imya: 'крышка', v: 0, razm: [['l', B + s]] });
      S.k(kr, 'n', yazyk(A, min(h - s, 45), 2.5 * s + 1), 50, T4, { v: 180 });
      return [{ imya: 'коробка', G: S.G, nadpis: kr }];
    },
  },
};
const PREDEL = { min: 10, max: 600 };
export function razmeryKorobki(id, svoi = {}) {
  return Object.fromEntries(KOROBKI[id].polya.map((p) => {
    const v = Number(svoi[p.id]);
    if (p.vybor) return [p.id, v in p.vybor ? v : p.znach];
    return [p.id, Number.isFinite(v) && v > 0 ? min(PREDEL.max, max(PREDEL.min, v)) : p.znach];
  }));
}
export const polyaKorobki = (id, r = razmeryKorobki(id)) => KOROBKI[id].polya.map((p) => (p.vybor
  ? `<label class="full">${p.imya} <select name="${p.id}">${Object.entries(p.vybor).map(([v, t]) => `<option value="${v}"${Number(v) === r[p.id] ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`
  : `<label>${p.imya}, см <input name="${p.id}" value="${cm(r[p.id])}" inputmode="decimal" maxlength="6" autocomplete="off"></label>`)).join('');

// ── Линии листа
const blizko = (a, b) => hypot(...sub(a, b)) < 0.02;
/** Что осталось от ребра a–b, если вычесть лежащие на нём сгибы: по остатку режем. */
function ostatok(a, b, petli) {
  const l = hypot(...sub(b, a));
  const e = mul(sub(b, a), 1 / l);
  let kuski = [[0, l]];
  for (const q of petli) {
    const [u, v] = [q.a, q.b].map((p) => { const d = sub(p, a); return [d[0] * e[0] + d[1] * e[1], abs(d[0] * e[1] - d[1] * e[0])]; });
    if (u[1] > 0.02 || v[1] > 0.02) continue;
    const [m, n] = [min(u[0], v[0]), max(u[0], v[0])];
    kuski = kuski.flatMap(([x, y]) => [[x, min(y, m)], [max(x, n), y]].filter(([p, q2]) => q2 - p > 0.02));
  }
  return kuski.map((k) => k.map((d) => add(a, mul(e, d))));
}
const M = (l) => l.map((p, i) => [i ? 'L' : 'M', p]);
function chertezhKorobki(G) {
  const petli = G.map((g) => g.petlya).filter(Boolean);
  const det = { zalivka: G.map((g) => [...M(g.p), ['Z']]), rez: [], sgib: petli.map((q) => M([q.a, q.b])), slova: [], podpisi: [], oblasti: G.map((g) => g.p), tochki: G.flatMap((g) => g.p) };
  for (const g of G) {
    let hvost = [];
    for (const [a, b] of g.p.flatMap((a, i) => ostatok(a, g.p[(i + 1) % g.p.length], petli))) {
      if (hvost.length && blizko(hvost.at(-1), a)) hvost.push(b);
      else { if (hvost.length) det.rez.push(M(hvost)); hvost = [a, b]; }
    }
    if (hvost.length) det.rez.push(M(hvost));
    for (const p of g.prorezi ?? []) det.rez.push([...M(p), ['Z']]);
    const [x0, x1, y0, y1] = korobka(g.p);
    const c = sered(g.p);
    const vmestilos = (t, l, h, bolshe = 3.8) => min(bolshe, l / (0.58 * t.length), h * 0.55);
    // Клапан под клей: слово вдоль длинной стороны
    if (g.klej) {
      const vdol = y1 - y0 > x1 - x0;
      const size = vmestilos('клей', max(x1 - x0, y1 - y0) * 0.8, min(x1 - x0, y1 - y0), 3.2);
      if (size > 1.9) det.podpisi.push({ t: 'клей', p: c, ug: vdol ? -90 : 0, size, cvet: '#777777' });
    }
    if (g.imya && !g.bezSlov) { const size = vmestilos(g.imya, (x1 - x0) * 0.5, (y1 - y0) * 0.4, 4.4); if (size > 2) det.slova.push({ t: g.imya, p: c, ug: 0, size }); }
    for (const [s, mm] of g.bezSlov ? [] : (g.razm ?? [])) {
      const vbok = s === 'l' || s === 'p';
      const t = `${cm(mm)} см`;
      const size = vmestilos(t, (vbok ? y1 - y0 : x1 - x0) * 0.92, (vbok ? x1 - x0 : y1 - y0) * (g.imya ? 0.42 : 0.9));
      if (size > 1.8) det.slova.push({ t, p: { v: [c[0], y0 + size * 1.1], n: [c[0], y1 - size * 1.1], l: [x0 + size * 1.1, c[1]], p: [x1 - size * 1.1, c[1]] }[s], ug: vbok ? -90 : 0, size });
    }
  }
  return det;
}

// ── Узор и надпись
const krugT = (r) => ryad(16).map((i) => [r * cos((i * PI) / 8), r * sin((i * PI) / 8)]);
const FIGURKI = {
  goroshek: krugT(2.6),
  serdechki: ryad(24).map((i) => { const u = (i * PI) / 12; return [0.2 * 16 * sin(u) ** 3, -0.2 * (13 * cos(u) - 5 * cos(2 * u) - 2 * cos(3 * u) - cos(4 * u)) - 0.5]; }),
  zvyozdochki: ryad(10).map((i) => { const [u, r] = [(i * PI) / 5 - PI / 2, i % 2 ? 1.6 : 3.6]; return [r * cos(u), r * sin(u)]; }),
  yolochki: [[0, -4.2], [1.9, -1.4], [1, -1.4], [2.7, 1.4], [1.4, 1.4], [3.3, 4], [0.6, 4], [0.6, 5], [-0.6, 5], [-0.6, 4], [-3.3, 4], [-1.4, 1.4], [-2.7, 1.4], [-1, -1.4], [-1.9, -1.4]],
};
/** Часть многоугольника внутри выпуклой грани. */
function obrezat(fig, gran) {
  let p = fig;
  const c = sered(gran);
  gran.forEach((a, i) => {
    const b = gran[(i + 1) % gran.length];
    const s = (q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
    const z = Math.sign(s(c));
    p = p.flatMap((q, j) => {
      const n = p[(j + 1) % p.length];
      const [u, v] = [s(q) * z, s(n) * z];
      const mezhdu = () => add(q, mul(sub(n, q), u / (u - v)));
      return u >= 0 ? (v >= 0 ? [q] : [q, mezhdu()]) : v >= 0 ? [mezhdu()] : [];
    });
  });
  return p;
}
const pov = (g) => { const [c, s] = [cos((g * PI) / 180), sin((g * PI) / 180)]; return ([x, y]) => [x * c - y * s, x * s + y * c]; };
const ugolki = (w, h, r = 2.5) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], n) => ryad(5).map((i) => { const u = ((n + i / 4) * PI) / 2; return [x * (w - r) + r * cos(u), y * (h - r) + r * sin(u)]; }));
/** Узор одной грани: фигурки сеткой от середины, целиком и мимо надписи; полоски и клетка до краёв. */
function uzorGrani(g, uzor, okras, tekst) {
  const [x0, x1, y0, y1] = korobka(g.p);
  const c = sered(g.p);
  const kontur = !okras[0];
  // На полосках и клетке буквы терялись бы, поэтому под ними плашка
  const plashka = tekst && !FIGURKI[uzor] ? [{ pp: [ugolki(tekst.w / 2 + 4, tekst.h / 2 + 2.5).map((q) => add(c, pov(g.v ?? 0)(q)))], fill: okras[0] || '#ffffff', ...(kontur && { stroke: '#222222', lw: 0.35 }) }] : [];
  const kak = (fill) => (kontur ? { stroke: '#222222', lw: 0.35 } : { fill });
  if (uzor === 'poloski') {
    const [d, l] = [6, y1 - y0 + 2];
    const ot = floor((x0 - y1) / (2 * d)) * 2 * d;
    const pp = ryad(floor((x1 - y0 - ot) / (2 * d)) + 1).map((i) => ot + i * 2 * d).map((x) => obrezat([[x + y0 - 1, y0 - 1], [x + d + y0 - 1, y0 - 1], [x + d + y0 - 1 + l, y0 - 1 + l], [x + y0 - 1 + l, y0 - 1 + l]], g.p)).filter((p) => p.length > 2);
    return pp.length ? [{ pp, ...kak(okras[1]) }, ...plashka] : [];
  }
  if (uzor === 'kletka') {
    const d = 5;
    const polosy = (ot, k, s) => { const [n0, n1] = [Math.ceil((ot - s - d / 2) / (2 * d)), floor((k - s + d / 2) / (2 * d))]; return ryad(max(0, n1 - n0 + 1)).map((i) => s + (n0 + i) * 2 * d); };
    const [vx, vy] = [polosy(x0, x1, c[0]), polosy(y0, y1, c[1])];
    const pr = (a, b, u, v) => obrezat([[a, b], [u, b], [u, v], [a, v]], g.p);
    const chto = [vx.map((x) => pr(x - d / 2, y0, x + d / 2, y1)), vy.map((y) => pr(x0, y - d / 2, x1, y + d / 2)), vx.flatMap((x) => vy.map((y) => pr(x - d / 2, y - d / 2, x + d / 2, y + d / 2)))].map((l) => l.filter((p) => p.length > 2));
    if (kontur) return [...chto.slice(0, 2).filter((l) => l.length).map((pp) => ({ pp, ...kak() })), ...plashka];
    const svet = (k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(okras[0].slice(i, i + 2), 16) * (1 - k) + parseInt(okras[1].slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
    return [...[[...chto[0], ...chto[1]], chto[2]].map((pp, i) => ({ pp, fill: i ? okras[1] : svet(0.5) })).filter((q) => q.pp.length), ...plashka];
  }
  const fig = FIGURKI[uzor];
  const shag = max(13, Math.sqrt((x1 - x0) * (y1 - y0)) / 13); // на большой грани узор крупнее
  const k = shag / 13;
  const [w, h] = g.v % 180 ? [y1 - y0, x1 - x0] : [x1 - x0, y1 - y0];
  const T = pov(g.v ?? 0);
  const r = 5 * k + 0.6;
  const pp = [];
  const n = Math.ceil(max(w, h) / shag);
  for (let j = -2 * n; j <= 2 * n; j++) for (let i = -n; i <= n; i++) {
    const [x, y] = [(i + (abs(j) % 2) / 2) * shag, (j * shag) / 2];
    if (abs(x) > w / 2 - r + k || abs(y) > h / 2 - r) continue;
    if (tekst && abs(x) < tekst.w / 2 + r && abs(y) < tekst.h / 2 + r) continue;
    pp.push(fig.map(([u, v]) => add(c, T([x + u * k, y + v * k]))));
  }
  return pp.length ? [{ pp, ...kak(okras[1]) }] : [];
}
/** Примерная ширина строки PT Sans Bold в долях кегля. */
const shirina = (t) => [...t].reduce((s, z) => s + (z === ' ' ? 0.28 : /[A-ZА-ЯЁ]/.test(z) ? 0.7 : /[.,:;!ijl1|]/.test(z) ? 0.32 : /[жшщмюыфw@m]/.test(z) ? 0.8 : 0.57), 0);
/** Надпись в прямоугольнике w × h: сама делится на строки так, чтобы буквы вышли крупнее. */
export function stroki(tekst, w, h) {
  const slova = tekst.trim().split(/\s+/);
  let luchshe = null;
  for (let n = 1; n <= min(4, slova.length); n++) {
    // Делим по словам: каждая следующая строка набирается, пока не длиннее средней
    const cel = shirina(slova.join(' ')) / n;
    const l = [''];
    for (const s of slova) { const t = l.at(-1) ? `${l.at(-1)} ${s}` : s; if (l.at(-1) && l.length < n && shirina(t) > cel * 1.12) l.push(s); else l[l.length - 1] = t; }
    const size = min(16, w / max(...l.map(shirina)), h / (l.length * 1.18));
    if (!luchshe || size > luchshe.size + 0.05) luchshe = { l, size };
  }
  return { ...luchshe, w: max(...luchshe.l.map(shirina)) * luchshe.size, h: luchshe.l.length * luchshe.size * 1.18 };
}

/** Коробка целиком: детали на своих местах листа и всё для складывания. */
export function sobratKorobku(id, svoi, { uzor = '', cvet = '', nadpis = '' } = {}) {
  const r = razmeryKorobki(id, svoi);
  const chasti = KOROBKI[id].detali(r);
  const okras = OKRAS[cvet] ?? OKRAS[''];
  // Вторая деталь встаёт правее или ниже первой: смотря как лучше ляжет на А4
  const [k1, k2] = chasti.map((d) => korobka(d.G.flatMap((g) => g.p)));
  const zazor = 4;
  const varianty = !k2 ? [[0, 0]] : [[k1[1] - k2[0] + zazor, (k1[2] + k1[3] - k2[2] - k2[3]) / 2], [(k1[0] + k1[1] - k2[0] - k2[1]) / 2, k1[3] - k2[2] + zazor]];
  const sdvinut = (d, s, ot) => d.G.map((g) => ({ ...g, p: g.p.map((q) => add(q, s)), petlya: g.petlya && { ...g.petlya, otec: g.petlya.otec + ot, a: add(g.petlya.a, s), b: add(g.petlya.b, s) }, ...(g.za && { za: [g.za[0] + ot, g.za[1]] }), ...(d.sloy && { sloy: d.sloy }) }));
  const raskladki = varianty.map((s) => { const G = chasti.flatMap((d, i) => sdvinut(d, i ? s : [0, 0], i ? chasti[0].G.length : 0)); return { G, m: vmestit(G.flatMap((g) => g.p)).masshtab }; });
  const { G, m } = raskladki.sort((p, q) => q.m - p.m)[0];
  const [risunki, nadpisi] = [{}, {}];
  let ot = 0;
  const detali = chasti.map((d) => {
    const nomera = d.G.map((_, i) => i + ot);
    if (d.mesto) {
      const [c, c1] = [sered(G[ot].p), sered(G[0].p)];
      const { kuda, ...q } = d.mesto;
      G[ot].mesto = { ...q, c: [...c, 0], sdvig: [c1[0] - c[0] + kuda[0], c1[1] - c[1] + kuda[1], kuda[2]] };
    }
    let tekst = null;
    if (nadpis.trim() && d.nadpis !== undefined) {
      const g = G[d.nadpis + ot];
      const [x0, x1, y0, y1] = korobka(g.p);
      const bok = g.v % 180;
      const [w, h] = bok ? [y1 - y0, x1 - x0] : [x1 - x0, y1 - y0];
      tekst = stroki(nadpis, w * 0.84, h * 0.74);
      const T = pov(g.v);
      g.bezSlov = true;
      nadpisi[d.nadpis + ot] = tekst.l.map((t, i) => ({ t, p: add(sered(g.p), T([0, (i - (tekst.l.length - 1) / 2) * tekst.size * 1.18])), ug: g.v, size: tekst.size, cvet: okras[2], zhir: true }));
    }
    if (uzor) for (const i of nomera) if (!G[i].klej && !(G[i].za && G[i].za[1] < 3)) risunki[i] = uzorGrani(G[i], uzor, okras, i === d.nadpis + ot ? tekst : null);
    ot += d.G.length;
    return { imya: d.imya, nomera };
  });
  const odnim = m >= 1 || detali.length === 1;
  const kuski = (odnim ? [{ imya: '', nomera: G.map((_, i) => i) }] : detali).map(({ imya, nomera }) => ({ imya, nomera, chert: chertezhKorobki(nomera.map((i) => G[i])) }));
  return { id, r, G, detali, kuski, risunki, nadpisi, okras, uzor, niz: id === 'pachka' ? undefined : 'dno', otkryta: true, m: odnim ? m : min(...kuski.map((k) => vmestit(k.chert.tochki).masshtab)) };
}
/** Листы А4 в натуральную величину. sgib «gost» — линия с двумя точками, как в учебнике. */
export const listyKorobki = (k, { sRazmerami = true, gost = false } = {}) => k.kuski.flatMap(({ imya, nomera, chert }) => listy(chert, {
  cvet: k.okras[0], sRazmerami: sRazmerami && !k.uzor, dash: gost ? [6, 1.6, 0.2, 1.6, 0.2, 1.6] : undefined, risunki: nomera.flatMap((i) => k.risunki[i] ?? []),
  slova: [...chert.podpisi, ...nomera.flatMap((i) => k.nadpisi[i] ?? [])], podpis: podpisKorobki(k) + (imya ? `, ${imya}` : ''),
}));
/** «Коробка с крышкой 8 × 6 × 4 см» — подпись на листе и имя файла. */
export const podpisKorobki = ({ id, r }) => `${KOROBKI[id].korotko} ${cm(r.a)} × ${cm(r.b)} × ${cm(r.h)} см`;
export const rakursKorobki = () => -32;
/** Что важно знать до печати: сколько картона нужно и сколько войдёт. */
export function faktyKorobki({ id, r, detali, G }) {
  const V = (r.a * r.b * r.h) / 1000;
  const litry = V >= 1000 ? `${String(Number((V / 1000).toFixed(1))).replace('.', ',')} л` : `${String(Number(V.toFixed(V < 100 ? 1 : 0))).replace('.', ',')} см³`;
  const kusok = ({ nomera }) => { const [x0, x1, y0, y1] = korobka(nomera.flatMap((i) => G[i].p)); return `${cm(Math.ceil(x1 - x0), 1)} × ${cm(Math.ceil(y1 - y0), 1)} см`; };
  return [
    `Внутри ${cm(r.a)} × ${cm(r.b)} × ${cm(r.h)} см, объём ${litry}`,
    ...detali.map((d) => `${detali.length > 1 ? `${d.imya[0].toUpperCase()}${d.imya.slice(1)}: кусок` : 'Кусок картона'} ${kusok(d)}`),
    ...(id === 'kryshka' ? [`Крышка шире коробки на ${r.s} мм, поэтому наденется`] : []),
  ];
}
/** Во сколько раз уменьшить коробку, чтобы каждая деталь встала на один лист. */
export function korobkaNaA4(id, svoi) {
  const r = razmeryKorobki(id, svoi);
  const lezet = (k) => sobratKorobku(id, Object.fromEntries(KOROBKI[id].polya.map((p) => [p.id, p.vybor ? r[p.id] : r[p.id] * k]))).m >= 1;
  if (lezet(1)) return 1;
  let [a, b] = [0.02, 1];
  for (let i = 0; i < 9; i++) { const s = (a + b) / 2; if (lezet(s)) a = s; else b = s; }
  return a;
}

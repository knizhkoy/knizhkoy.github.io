// Чертежи по настоящим координатам: углы и отношения сторон берутся из условия, подписи ставятся в свободное место.
import { shirina } from './shirina.js';
import { vSvg } from './list.js';

const ok = (v) => Math.round(v * 100) / 100;
const INK = '#222222', ROZ = '#b30062';
const KEGL = 4.8;
const rad = (g) => (g * Math.PI) / 180;
export const luch = (O, grad, r) => [O[0] + r * Math.cos(rad(grad)), O[1] + r * Math.sin(rad(grad))];
/** Пересечение прямых AB и CD. */
export const peresech = (A, B, C, D) => {
  const d = (B[0] - A[0]) * (D[1] - C[1]) - (B[1] - A[1]) * (D[0] - C[0]);
  const t = ((C[0] - A[0]) * (D[1] - C[1]) - (C[1] - A[1]) * (D[0] - C[0])) / d;
  return [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])];
};

const peresekayut = (p, q, box) => {
  // отрезок pq и прямоугольник [x1,y1,x2,y2] (алгоритм отсечения)
  let t0 = 0, t1 = 1;
  const d = [q[0] - p[0], q[1] - p[1]];
  for (const [pp, qq] of [[-d[0], p[0] - box[0]], [d[0], box[2] - p[0]], [-d[1], p[1] - box[1]], [d[1], box[3] - p[1]]]) {
    if (pp === 0) { if (qq < 0) return false; } else {
      const r = qq / pp;
      if (pp < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
      if (t0 > t1) return false;
    }
  }
  return true;
};

/**
 * spec: { t: {A:[x,y]} (ось y вверх), line: [['A','B', 'punktir'?]], circ: [['O', r]],
 *   metki: [['A', подпись?]], storony: [['A','B','5 см', в_сторону_от?]], ugly: [['V','P','Q','40°']], pryam: [['V','P','Q']], shtrih: [['A','B', n]] }
 */
export function chertezh(spec, W = 64, H = 40) {
  const P = spec.t;
  const xs = Object.values(P).map((p) => p[0]), ys = Object.values(P).map((p) => p[1]);
  for (const [o, r] of spec.circ || []) { xs.push(P[o][0] - r, P[o][0] + r); ys.push(P[o][1] - r, P[o][1] + r); }
  const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min(W / Math.max(x2 - x1, 1e-9), H / Math.max(y2 - y1, 1e-9));
  const m = (p) => [(p[0] - x1) * k, (y2 - p[1]) * k];
  const q = Object.fromEntries(Object.entries(P).map(([n, p]) => [n, m(p)]));
  const names = Object.keys(q);
  const C = [names.reduce((a, n) => a + q[n][0], 0) / names.length, names.reduce((a, n) => a + q[n][1], 0) / names.length];

  const linii = []; // ломаные: { p: [[x,y]...], c, lw, punktir }
  const otrezok = (a, b, c = INK, lw = 0.45) => linii.push({ p: [a, b], c, lw });
  for (const [a, b, vid] of spec.line || []) {
    if (vid === 'punktir') {
      const [A, B] = [q[a], q[b]], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L / 3));
      for (let i = 0; i < n; i += 1) {
        const f = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
        otrezok(f(i / n), f((i + 0.6) / n), ROZ, 0.35);
      }
    } else otrezok(q[a], q[b], vid === 'roz' ? ROZ : INK);
  }
  for (const [o, r] of spec.circ || []) {
    const O = q[o], R = r * k;
    linii.push({ p: Array.from({ length: 73 }, (_, i) => [O[0] + R * Math.cos(rad(i * 5)), O[1] + R * Math.sin(rad(i * 5))]), c: INK, lw: 0.45 });
    linii.push({ p: [[O[0] - 0.5, O[1]], [O[0] + 0.5, O[1]]], c: INK, lw: 1 });
  }
  for (const [a, b, n = 1] of spec.shtrih || []) {
    const [A, B] = [q[a], q[b]], L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], nn = [-u[1], u[0]];
    for (let i = 0; i < n; i += 1) {
      const s = L / 2 + (i - (n - 1) / 2) * 1.4;
      const c = [A[0] + u[0] * s, A[1] + u[1] * s];
      otrezok([c[0] + nn[0] * 1.6, c[1] + nn[1] * 1.6], [c[0] - nn[0] * 1.6, c[1] - nn[1] * 1.6], INK, 0.4);
    }
  }
  const napr = (V, A) => Math.atan2(A[1] - V[1], A[0] - V[0]);
  for (const a of spec.tochki || []) linii.push({ p: [[q[a][0] - 0.4, q[a][1]], [q[a][0] + 0.4, q[a][1]]], c: INK, lw: 1.3 });
  const dugi = [];
  for (const [v, a, b, text, r = 5] of spec.ugly || []) {
    const V = q[v];
    const f1 = napr(V, q[a]);
    let d = napr(V, q[b]) - f1;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const n = Math.max(4, Math.round(Math.abs(d) * 8));
    linii.push({ p: Array.from({ length: n + 1 }, (_, i) => [V[0] + r * Math.cos(f1 + (d * i) / n), V[1] + r * Math.sin(f1 + (d * i) / n)]), c: ROZ, lw: 0.35 });
    if (text) dugi.push({ V, sred: f1 + d / 2, d, r, text });
  }
  for (const [v, a, b] of spec.pryam || []) {
    const V = q[v], f1 = napr(V, q[a]), f2 = napr(V, q[b]), s = 3;
    const p1 = [V[0] + s * Math.cos(f1), V[1] + s * Math.sin(f1)], p2 = [V[0] + s * Math.cos(f2), V[1] + s * Math.sin(f2)];
    linii.push({ p: [p1, [p1[0] + p2[0] - V[0], p1[1] + p2[1] - V[1]], p2], c: INK, lw: 0.35 });
  }

  const podpisi = [];
  const korob = (c, t) => { const w = shirina(t, KEGL, false); return [c[0] - w / 2 - 0.4, c[1] - KEGL * 0.4 - 0.3, c[0] + w / 2 + 0.4, c[1] + KEGL * 0.4 + 0.3]; };
  const svobodno = (b) => linii.every((l) => l.p.every((p, i) => !i || !peresekayut(l.p[i - 1], p, b)))
    && podpisi.every((o) => b[2] < o.box[0] || b[0] > o.box[2] || b[3] < o.box[1] || b[1] > o.box[3]);
  const postavit = (t, kandidaty, c) => {
    const mesto = kandidaty.find((p) => svobodno(korob(p, t))) || kandidaty.at(-1);
    podpisi.push({ t, p: mesto, box: korob(mesto, t), c });
  };
  for (const { V, sred, d, r, text } of dugi) {
    const kand = [];
    for (let s = r + 2.4; s <= r + 26; s += 0.6) for (const df of [0, 0.18, -0.18, 0.32, -0.32]) kand.push([V[0] + s * Math.cos(sred + df * d), V[1] + s * Math.sin(sred + df * d)]);
    postavit(text, kand, ROZ);
  }
  for (const [a, b, text, ot] of spec.storony || []) {
    const [A, B] = [q[a], q[b]];
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    let n = [-(B[1] - A[1]) / L, (B[0] - A[0]) / L];
    const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], ref = ot ? q[ot] : C;
    const st = (M[0] - ref[0]) * n[0] + (M[1] - ref[1]) * n[1];
    if (st < -1e-6 || (Math.abs(st) <= 1e-6 && n[1] < 0)) n = [-n[0], -n[1]];
    const kand = [];
    for (const znak of [1, -1]) for (let s = 2.6; s <= 12; s += 0.6) for (const t of [0.5, 0.38, 0.62, 0.25, 0.75]) kand.push([A[0] + (B[0] - A[0]) * t + n[0] * s * znak, A[1] + (B[1] - A[1]) * t + n[1] * s * znak]);
    postavit(text, kand, INK);
  }
  for (const [a, text = a] of spec.metki || []) {
    const A = q[a], f0 = Math.hypot(A[0] - C[0], A[1] - C[1]) < 0.5 ? Math.PI / 2 : Math.atan2(A[1] - C[1], A[0] - C[0]);
    const kand = [];
    for (let s = 3.4; s <= 10; s += 0.8) for (const df of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.14]) kand.push([A[0] + s * Math.cos(f0 + df), A[1] + s * Math.sin(f0 + df)]);
    postavit(text, kand, INK);
  }

  const vseX = [...linii.flatMap((l) => l.p.map((p) => p[0])), ...podpisi.flatMap((p) => [p.box[0], p.box[2]])];
  const vseY = [...linii.flatMap((l) => l.p.map((p) => p[1])), ...podpisi.flatMap((p) => [p.box[1], p.box[3]])];
  const [mx, my] = [Math.min(...vseX) - 0.5, Math.min(...vseY) - 0.5];
  return {
    w: ok(Math.max(...vseX) - mx + 0.5),
    h: ok(Math.max(...vseY) - my + 0.5),
    linii: linii.map((l) => ({ ...l, p: l.p.map((p) => [ok(p[0] - mx), ok(p[1] - my)]) })),
    podpisi: podpisi.map((p) => ({ t: p.t, c: p.c, x: ok(p.p[0] - mx), y: ok(p.p[1] - my) })),
  };
}

/** Части листа с левым верхним углом (x, y). */
export function chertezhChasti(ch, x, y) {
  return [
    ...ch.linii.map((l) => ({ d: l.p.map((p, i) => `${i ? 'L' : 'M'}${ok(p[0] + x)} ${ok(p[1] + y)}`).join(''), m: [0, 0, 1], stroke: l.c, lw: l.lw })),
    ...ch.podpisi.map((p) => ({ t: p.t, x: ok(p.x + x - shirina(p.t, KEGL, false) / 2), y: ok(p.y + y + KEGL * 0.34), size: KEGL, c: p.c, sleva: true })),
  ];
}
export const chertezhSvg = (ch) => `<svg viewBox="0 0 ${ch.w} ${ch.h}" style="width:${Math.round(ch.w * 4)}px" role="img" aria-label="Чертёж к заданию" font-family="PT Sans, sans-serif">${vSvg(chertezhChasti(ch, 0, 0))}</svg>`;

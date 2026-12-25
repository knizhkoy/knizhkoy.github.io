// Развёртки фигур по своим размерам: плоский чертёж, клапаны, складывание в фигуру и листы для печати.
// Размеры в миллиметрах, ось y вниз, z к зрителю. Работает и в браузере, и в генераторе готовых листов.
const { PI, sin, cos, tan, atan2, hypot, min, max, abs, round, sqrt } = Math;
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const mul = (a, k) => a.map((v) => v * k);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const dl = (a) => hypot(...a);
const ed = (a) => mul(a, 1 / dl(a));
const sred = (l) => mul(l.reduce(add), 1 / l.length);
const f = (v) => Number(v.toFixed(2));
const krug = (n, r, z, sdvig = 0) => Array.from({ length: n }, (_, i) => [r * cos(sdvig + (2 * PI * i) / n), r * sin(sdvig + (2 * PI * i) / n), z]);
const ryadom = (n) => Array.from({ length: n }, (_, i) => i);

/** Миллиметры → «5,25»: сантиметры по-русски, без лишних нулей. */
export const cm = (mm, znakov = 2) => String(Number((mm / 10).toFixed(znakov))).replace('.', ',');
const chislo = (v, znakov = 1) => String(Number(v.toFixed(znakov))).replace('.', ',');

// ── Тела: V — вершины, F — грани, derevo — варианты раскладки: к какой грани пристёгнута каждая (−1 у первой)
const cep = (n, seredina) => ryadom(n).map((i) => (i === seredina ? -1 : i < seredina ? i + 1 : i - 1));
function prizma(n, r1, r2, h, sdvig = 0) {
  const [a, b] = [krug(n, r1, 0, sdvig), krug(n, r2, h, sdvig)];
  const bok = ryadom(n).map((i) => [i, (i + 1) % n, n + ((i + 1) % n), n + i]);
  const s = (n - 1) >> 1;
  // Боковые грани цепочкой, основания у средней; или нижнее основание в середине, а боковые вокруг него
  return { V: [...a, ...b], F: [...bok, ryadom(n), ryadom(n).map((i) => n + i)], derevya: [[...cep(n, s), s, s], [...bok.map(() => n), -1, 0]] };
}
function piramida(n, r, h) {
  const bok = ryadom(n).map((i) => [i, (i + 1) % n, n]);
  const s = (n - 1) >> 1;
  return { V: [...krug(n, r, 0), [0, 0, h]], F: [...bok, ryadom(n)], derevya: [[...bok.map(() => n), -1], [...cep(n, s), s]] };
}
function yashchik(a, b, h) {
  const V = [[0, 0, 0], [a, 0, 0], [a, h, 0], [0, h, 0], [0, 0, -b], [a, 0, -b], [a, h, -b], [0, h, -b]];
  // Перед, право, зад, лево, верх, низ
  const F = [[0, 1, 2, 3], [1, 5, 6, 2], [5, 4, 7, 6], [4, 0, 3, 7], [0, 1, 5, 4], [3, 2, 6, 7]];
  return { V, F, derevya: [[-1, 0, 1, 0, 0, 0], [5, 5, 5, 5, 0, -1], [-1, 0, 4, 0, 0, 0]] };
}
const FI = (1 + sqrt(5)) / 2;
/** Грани правильного многогранника: по нормалям собираем самые дальние вершины и обходим их по кругу. */
const grani = (V, N) => N.map((n) => {
  const d = V.map((v) => dot(v, n));
  const verh = max(...d);
  const l = V.map((_, i) => i).filter((i) => d[i] > verh - 1e-6);
  const c = sred(l.map((i) => V[i]));
  const u = ed(sub(V[l[0]], c));
  const w = cross(ed(n), u);
  const ug = (i) => atan2(dot(sub(V[i], c), w), dot(sub(V[i], c), u));
  return l.sort((a, b) => ug(a) - ug(b));
});
const cikl = (l) => l.flatMap(([x, y, z]) => [[x, y, z], [y, z, x], [z, x, y]]);
const IKO = cikl([[0, 1, FI], [0, 1, -FI], [0, -1, FI], [0, -1, -FI]]);
const KUB8 = [1, -1].flatMap((x) => [1, -1].flatMap((y) => [1, -1].map((z) => [x, y, z])));
const DODE = [...KUB8, ...cikl([[0, FI, 1 / FI], [0, FI, -1 / FI], [0, -FI, 1 / FI], [0, -FI, -1 / FI]])];
const sosedi = (F, i) => F.map((_, j) => j).filter((j) => j !== i && F[j].filter((v) => F[i].includes(v)).length === 2);
/** Кольцо граней по порядку: каждая следующая граничит с прошлой. */
const kolco = (F, l) => {
  const r = [l[0]];
  while (r.length < l.length) r.push(l.find((j) => !r.includes(j) && sosedi(F, r.at(-1)).includes(j)));
  return r;
};
function pravilnoe(V0, N, rebro, raskladka) {
  const F = grani(V0, N);
  const k = rebro / dl(sub(V0[F[0][0]], V0[F[0][1]]));
  return { V: V0.map((v) => mul(v, k)), F, derevya: raskladka(F) };
}
const TETRA = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
const OKTA = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const polosa = (F, verh, niz) => {
  // Верхние и нижние грани касаются полюсов, остальные идут полосой; полюсные пристёгнуты к полосе
  const derevo = F.map(() => -1);
  const sr = kolco(F, F.map((_, i) => i).filter((i) => !F[i].includes(verh) && !F[i].includes(niz)));
  sr.forEach((g, i) => i && (derevo[g] = sr[i - 1]));
  F.forEach((k, i) => { if (!sr.includes(i)) derevo[i] = sosedi(F, i).find((j) => sr.includes(j)); });
  return derevo;
};
const RASKLADKI = {
  tetraedr: () => [[-1, 0, 0, 0], [-1, 0, 1, 2]],
  oktaedr: (F) => {
    // Шесть треугольников полосой, ещё по одному сверху и снизу
    const a = 0;
    const b = F.findIndex((k) => !k.some((v) => F[a].includes(v)));
    const p = kolco(F, F.map((_, i) => i).filter((i) => i !== a && i !== b));
    const d = F.map(() => -1);
    p.forEach((g, i) => i && (d[g] = p[i - 1]));
    d[a] = p.slice(1, 4).find((j) => sosedi(F, a).includes(j));
    d[b] = p.slice(2, 5).find((j) => sosedi(F, b).includes(j));
    return [d];
  },
  dodekaedr: (F) => {
    // Два цветка по шесть граней, соединённые лепестками
    const verh = 0;
    const niz = F.findIndex((k) => !k.some((v) => F[verh].includes(v)) && !sosedi(F, verh).some((j) => F[j].some((v) => k.includes(v)) && sosedi(F, j).includes(F.indexOf(k))));
    const d = F.map(() => -1);
    const [sv, sn] = [sosedi(F, verh), sosedi(F, niz)];
    for (const j of sv) d[j] = verh;
    const most = sn.find((j) => sosedi(F, j).includes(sv[0]));
    d[most] = sv[0];
    d[niz] = most;
    for (const j of sn) if (j !== most) d[j] = niz;
    return [d];
  },
  ikosaedr: (F) => [polosa(F, 0, IKO.findIndex((v) => dl(add(v, IKO[0])) < 1e-6))],
};

/** Одиннадцать развёрток куба: клетки [x, y]. */
export const KUB11 = [
  ...[[1, 1], [0, 0], [0, 1], [0, 2], [0, 3], [1, 2]].map(([a, b]) => [[0, 1], [1, 1], [2, 1], [3, 1], [a, 0], [b, 2]]),
  ...[1, 2, 3].map((c) => [[1, 1], [2, 1], [3, 1], [0, 0], [1, 0], [c, 2]]),
  [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
  [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
];

const klyuch = (k) => {
  const [x0, y0] = [0, 1].map((i) => min(...k.map((c) => c[i])));
  return k.map(([x, y]) => `${x - x0},${y - y0}`).sort().join(' ');
};
/** Клетки, повёрнутые на четверть оборота n раз; zerkalo — ещё и отражённые. */
export const povernut = (k, n, zerkalo) => ryadom(n).reduce((l) => l.map(([x, y]) => [-y, x]), zerkalo ? k.map(([x, y]) => [-x, y]) : k);
const oblik = (k) => ryadom(8).map((i) => klyuch(povernut(k, i % 4, i > 3))).sort()[0];
const krugom4 = ([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
/** Все фигуры из шести клеток, их 35. В куб складываются одиннадцать. */
export function shestyorki() {
  let l = [[[0, 0]]];
  for (let n = 1; n < 6; n++) {
    const est = new Map();
    for (const k of l) for (const c of k.flatMap(krugom4)) if (!k.some((q) => q[0] === c[0] && q[1] === c[1])) { const nov = [...k, c]; est.set(oblik(nov), nov); }
    l = [...est.values()];
  }
  return l;
}
/** Какие клетки легли на одно и то же место куба; пусто — развёртка верная. */
export function nalozhilis(kletki) {
  const S = slozhit(izKletok(kletki, 10), 1).map(sred);
  return S.map((_, i) => i).filter((i) => S.some((q, j) => j !== i && dl(sub(q, S[i])) < 0.1));
}
export const nomerRazvertki = (kletki) => KUB11.findIndex((k) => oblik(k) === oblik(kletki)) + 1;
/** Напротив какой клетки окажется каждая. */
export function naprotiv(kletki) {
  const S = slozhit(izKletok(kletki, 10), 1).map(sred);
  const c = sred(S);
  return S.map((p) => S.findIndex((q) => dl(sub(add(p, q), mul(c, 2))) < 0.1));
}
/** Куда можно пристроить шестую клетку, чтобы вышел куб. */
export const shestaya = (pyat) => [...new Map(pyat.flatMap(krugom4).filter((c) => !pyat.some((q) => q[0] === c[0] && q[1] === c[1])).map((c) => [String(c), c])).values()].filter((c) => !nalozhilis([...pyat, c]).length);

// ── Плоская раскладка: грани на листе и петли, по которым они складываются
export function razvernut({ V, F }, derevo) {
  const c = sred(V);
  const G = F.map((k) => {
    let p = k.map((i) => V[i]);
    let n = ed(cross(sub(p[1], p[0]), sub(p[2], p[1])));
    let im = k;
    if (dot(n, sub(sred(p), c)) < 0) [n, im, p] = [mul(n, -1), [...k].reverse(), [...p].reverse()];
    const u = ed(sub(p[1], p[0]));
    const v = cross(n, u);
    return { n, im, q: p.map((t) => [dot(sub(t, p[0]), u), -dot(sub(t, p[0]), v)]) };
  });
  const koren = derevo.indexOf(-1);
  const out = F.map(() => null);
  // Первая грань — самым длинным ребром вниз и ровно по листу
  const g0 = G[koren];
  const dlin = g0.q.map((p, i) => dl(sub(g0.q[(i + 1) % g0.q.length], p)));
  const i0 = dlin.findIndex((d) => d > max(...dlin) - 1e-6);
  const e = sub(g0.q[(i0 + 1) % g0.q.length], g0.q[i0]);
  const ug0 = -atan2(e[1], e[0]);
  out[koren] = { p: g0.q.map(([x, y]) => [x * cos(ug0) - y * sin(ug0), x * sin(ug0) + y * cos(ug0)]), petlya: null };
  const ochered = [koren];
  while (ochered.length) {
    const r = ochered.shift();
    derevo.forEach((otec, i) => {
      if (otec !== r || out[i]) return;
      const [A, B] = G[r].im.map((v, k) => [v, G[r].im[(k + 1) % G[r].im.length], k]).find(([x, y]) => G[i].im.includes(x) && G[i].im.includes(y));
      const na = (v) => out[r].p[G[r].im.indexOf(v)];
      const svoya = (v) => G[i].q[G[i].im.indexOf(v)];
      const [Pa, Pb, ca, cb] = [na(A), na(B), svoya(A), svoya(B)];
      const [d1, d2] = [sub(Pb, Pa), sub(cb, ca)];
      const m = dot(d2, d2);
      const [k, s] = [(d1[0] * d2[0] + d1[1] * d2[1]) / m, (d1[1] * d2[0] - d1[0] * d2[1]) / m];
      out[i] = { p: G[i].q.map((t) => { const [x, y] = sub(t, ca); return [Pa[0] + x * k - y * s, Pa[1] + x * s + y * k]; }), petlya: { otec: r, a: Pa, b: Pb, ug: Math.acos(max(-1, min(1, dot(G[r].n, G[i].n)))) } };
      ochered.push(i);
    });
  }
  return out;
}
/** Повернуть раскладку так, чтобы основание смотрело вниз: конус лежит вершиной вверх, как в учебнике. */
function vershinoyVverh(G, niz) {
  const { a, b, otec } = G[niz].petlya;
  const [x, y] = sub(mul(add(a, b), 0.5), sred(G[otec].p));
  const T = pov(PI / 2 - atan2(y, x));
  return G.map(({ p, petlya: q }) => ({ p: p.map(T), petlya: q && { ...q, a: T(q.a), b: T(q.b) } }));
}
/** Клетки → квадраты с петлями по 90°. Подходит и для шестёрок, которые в куб не складываются. */
export function izKletok(kletki, a) {
  const c = sred(kletki);
  const koren = kletki.map((k, i) => [dl(sub(k, c)), i]).sort((x, y) => x[0] - y[0])[0][1];
  const out = kletki.map(([x, y]) => ({ p: [[x, y], [x, y + 1], [x + 1, y + 1], [x + 1, y]].map((q) => mul(q, a)), petlya: null }));
  const est = new Set([koren]);
  const ochered = [koren];
  while (ochered.length) {
    const r = ochered.shift();
    kletki.forEach(([x, y], i) => {
      const [dx, dy] = [x - kletki[r][0], y - kletki[r][1]];
      if (est.has(i) || abs(dx) + abs(dy) !== 1) return;
      est.add(i);
      const [X, Y] = [max(x, kletki[r][0]), max(y, kletki[r][1])];
      out[i].petlya = { otec: r, a: mul([X, Y], a), b: mul(dx ? [X, Y + 1] : [X + 1, Y], a), ug: PI / 2 };
      ochered.push(i);
    });
  }
  return out;
}

// ── Складывание: t = 0 лист, t = 1 фигура. Возвращает для каждой грани её точки в пространстве
const povorot = (os, ug) => {
  const [x, y, z] = os;
  const [c, s] = [cos(ug), sin(ug)];
  const k = 1 - c;
  return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]];
};
const na3 = (M, v) => M.map((r) => dot(r, v));
/** Какую часть своего пути прошла грань: у коробок сначала гнутся клапаны, потом стенки, крышка последней. */
const hod = (t, k) => (k ? max(0, min(1, (t - k[0]) / (k[1] - k[0]))) : t);
/** Отдельная деталь, крышка или ящичек, встаёт на своё место: поворот вокруг c и сдвиг. */
const naMesto = ({ c, os, ug, sdvig, kogda }, t) => {
  const q = hod(t, kogda);
  const M = povorot(os, ug * q);
  return (v) => add(add(c, na3(M, sub(v, c))), mul(sdvig, q));
};
export function slozhit(G, t) {
  const T = G.map(() => null);
  const preobr = (i) => {
    if (T[i]) return T[i];
    const { petlya: q, p } = G[i];
    if (!q) return (T[i] = G[i].mesto ? naMesto(G[i].mesto, t) : (v) => v);
    const otec = preobr(q.otec);
    const a = [...q.a, 0];
    const os = ed(sub([...q.b, 0], a));
    const c = [...sred(p), 0];
    // Грань уходит от зрителя: напечатанная сторона остаётся снаружи
    const znak = na3(povorot(os, 0.1), sub(c, a))[2] < 0 ? 1 : -1;
    const M = povorot(os, znak * q.ug * hod(t, q.kogda));
    return (T[i] = (v) => otec(add(a, na3(M, sub(v, a)))));
  };
  const out = G.map((g, i) => g.p.map((q) => preobr(i)([...q, 0])));
  out.perenos = (i, q) => preobr(i)([...q, 0]);
  return out;
}
/** Пары рёбер, которые сойдутся после складывания: [[грань, ребро], [грань, ребро]]. */
export function pary(G) {
  const S = slozhit(G, 1);
  const rebra = S.flatMap((p, g) => p.map((a, i) => ({ g, i, a, b: p[(i + 1) % p.length] }))).filter((r) => !naPetle(G, r));
  const out = [];
  const zanyato = new Set();
  rebra.forEach((r, x) => {
    if (zanyato.has(x)) return;
    const y = rebra.findIndex((q, k) => k > x && !zanyato.has(k) && dl(sub(q.a, r.b)) < 0.05 && dl(sub(q.b, r.a)) < 0.05);
    if (y < 0) return;
    zanyato.add(x).add(y);
    out.push([r, rebra[y]].map(({ g, i }) => [g, i]));
  });
  out.bezPary = rebra.length - zanyato.size;
  return out;
}
const blizko = (a, b) => dl(sub(a, b)) < 0.02;
const rebroNa = (G, g, i) => [G[g].p[i], G[g].p[(i + 1) % G[g].p.length]];
function naPetle(G, { g, i }) {
  const [a, b] = rebroNa(G, g, i);
  return G.some((q, k) => q.petlya && (k === g || q.petlya.otec === g) && ((blizko(q.petlya.a, a) && blizko(q.petlya.b, b)) || (blizko(q.petlya.a, b) && blizko(q.petlya.b, a))));
}

// ── Клапаны
export const zadevaet = (a, b, zazor = 0.2) => {
  for (const p of [a, b]) {
    for (let i = 0; i < p.length; i++) {
      const [[x0, y0], [x1, y1]] = [p[i], p[(i + 1) % p.length]];
      const l = hypot(x1 - x0, y1 - y0);
      if (l < 1e-6) continue;
      const [pa, pb] = [a, b].map((t) => t.map(([x, y]) => (x * (y1 - y0) - y * (x1 - x0)) / l));
      if (max(...pa) - zazor <= min(...pb) || max(...pb) - zazor <= min(...pa)) return false;
    }
  }
  return true;
};
// Последние, самые острые, нужны низким широким фигурам: там между гранями узкие щели
const NAKLON = [55, 45, 34, 25, 17, 11].map((g) => 1 / tan((g * PI) / 180));
const SKOSY = NAKLON.flatMap((a, i) => NAKLON.map((b, j) => [a, b, i + j])).sort((x, y) => x[2] - y[2]);
export const korobka = (l) => [0, 1].flatMap((k) => [min(...l.map((p) => p[k])), max(...l.map((p) => p[k]))]);
function klapany(G) {
  const out = [];
  const vse = G.flatMap((g) => g.p);
  for (const para of pary(G)) {
    let luchshiy = null;
    for (const h of [9, 7.5, 6, 4.5, 3.5, 2.7]) {
      for (const [g, i] of para) {
        const [a, b] = rebroNa(G, g, i);
        const d = sub(b, a);
        const l = dl(d);
        const e = mul(d, 1 / l);
        // Наружу от грани
        const n = dot([e[1], -e[0]], sub(sred(G[g].p), a)) > 0 ? [-e[1], e[0]] : [e[1], -e[0]];
        for (const [s1, s2] of SKOSY) {
          if (h * (s1 + s2) > l * 0.8) continue;
          const p = [a, add(add(a, mul(e, h * s1)), mul(n, h)), add(sub(b, mul(e, h * s2)), mul(n, h)), b];
          if (G.some((q) => zadevaet(q.p, p)) || out.some((q) => zadevaet(q.p, p))) continue;
          const [x0, x1, y0, y1] = korobka([...vse, ...p]);
          const cena = (x1 - x0) * (y1 - y0) * (1 + 0.02 * (s1 + s2));
          if (!luchshiy || cena < luchshiy.cena) luchshiy = { p, g, i, cena, para };
          break;
        }
      }
      if (luchshiy) break;
    }
    if (luchshiy) { out.push(luchshiy); vse.push(...luchshiy.p); }
  }
  return out;
}

// ── Круглые фигуры: точный чертёж с дугами
const na = (c, r, ug) => [c[0] + r * cos(ug), c[1] + r * sin(ug)];
const krugD = (c, r) => [['M', na(c, r, 0)], ['A', r, 1, 1, na(c, r, PI)], ['A', r, 1, 1, na(c, r, 2 * PI)], ['Z']];
const lomanaya = (l, zam) => [...l.map((p, i) => [i ? 'L' : 'M', p]), ...(zam ? [['Z']] : [])];
/** Зубчики вдоль края: tochka(s) — точка на расстоянии s, kuda(s) — куда смотрит зубчик. */
function zubcy(L, tochka, kuda, h = 7) {
  const n = max(6, round(L / 9));
  const s = L / n;
  return ryadom(n).flatMap((i) => [tochka(i * s), add(tochka((i + 0.2) * s), mul(kuda((i + 0.2) * s), h)), add(tochka((i + 0.8) * s), mul(kuda((i + 0.8) * s), h))]).concat([tochka(L)]);
}
const doOtrezka = (p, a, b) => {
  const d = sub(b, a);
  const t = max(0, min(1, dot(sub(p, a), d) / (dot(d, d) || 1)));
  return dl(sub(p, add(a, mul(d, t))));
};
const vnutri = (p, l) => l.reduce((r, a, i) => { const b = l[(i + 1) % l.length]; return (a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0] ? !r : r; }, false);
/** Свободное место для кругов рядом с деталью: чтобы всё вместе заняло поменьше листа. */
function pristroit(kontur, krugi) {
  const c = [];
  let tochki = [...kontur];
  for (const r of krugi) {
    const [x0, x1, y0, y1] = korobka(tochki);
    const shag = max(2, (x1 - x0 + y1 - y0 + 4 * r) / 90);
    let luchshiy = null;
    for (let x = x0 - r - 3; x <= x1 + r + 3; x += shag) {
      for (let y = y0 - r - 3; y <= y1 + r + 3; y += shag) {
        const [w, h] = [max(x1, x + r) - min(x0, x - r), max(y1, y + r) - min(y0, y - r)];
        const cena = min(max(w / 190, h / 262), max(w / 277, h / 175)) + (w + h) / 1e5;
        if (luchshiy && cena >= luchshiy.cena) continue;
        if (c.some((q) => dl(sub(q.c, [x, y])) < q.r + r + 3)) continue;
        if (vnutri([x, y], kontur) || kontur.some((p, i) => doOtrezka([x, y], p, kontur[(i + 1) % kontur.length]) < r + 3)) continue;
        luchshiy = { c: [x, y], r, cena };
      }
    }
    c.push(luchshiy);
    tochki = [...tochki, ...ryadom(24).map((i) => na(luchshiy.c, r, (i * PI) / 12))];
  }
  return c;
}
/** Боковая поверхность и круги. l — образующая, R — до мысленной вершины, r1 и r2 — основания; у цилиндра R нет.
    dno: true — оба круга, 'niz' — только нижний, как у стаканчика, false — ни одного. */
function kruglyy({ r1, r2, l, R }, sKlapanami, dno = true) {
  const L = 2 * PI * r1;
  const det = { zalivka: [], rez: [], sgib: [], slova: [], tochki: [] };
  const okruzhnosti = [];
  let kontur;
  if (!R) {
    const pryam = [[0, 0], [L, 0], [L, l], [0, l]];
    det.zalivka.push(lomanaya(pryam, true));
    if (sKlapanami) {
      const k = min(9, l * 0.3);
      const verh = dno === true ? zubcy(L, (s) => [s, 0], () => [0, -1]) : [[0, 0], [L, 0]];
      const niz = dno ? zubcy(L, (s) => [L - s, l], () => [0, 1]) : [[L, l], [0, l]];
      kontur = [...verh, [L + 9, k], [L + 9, l - k], ...niz];
      det.rez.push(lomanaya(kontur, true));
      det.sgib.push(...[[[L, 0], [L, l]], ...(dno === true ? [[[0, 0], [L, 0]]] : []), ...(dno ? [[[0, l], [L, l]]] : [])].map((q) => lomanaya(q)));
    } else {
      kontur = pryam;
      det.rez.push(lomanaya(pryam, true));
      if (dno !== 'niz') okruzhnosti.push({ c: [L / 2, -r1], r: r1 });
      okruzhnosti.push({ c: [L / 2, l + r1], r: r1 });
    }
    det.slova.push({ t: `${cm(L)} см`, p: [L * 0.3, l - 5], ug: 0 }, { t: `${cm(l)} см`, p: [6, l / 2], ug: -90 });
  } else {
    const fi = L / R; // угол сектора в радианах
    const [a, b] = [PI / 2 - fi / 2, PI / 2 + fi / 2];
    const O = [0, 0];
    const Rm = R - l;
    const bolshoy = fi > PI ? 1 : 0;
    const n = (r) => max(12, round((fi * r) / 3));
    const duga = (r, ot, k) => ryadom(n(r) + 1).map((i) => na(O, r, ot + ((k - ot) * i) / n(r)));
    const ostryy = Rm < 0.5;
    const sektor = [['M', ostryy ? O : na(O, Rm, a)], ['L', na(O, R, a)], ['A', R, bolshoy, 1, na(O, R, b)], ...(ostryy ? [] : [['L', na(O, Rm, b)], ['A', Rm, bolshoy, 0, na(O, Rm, a)]]), ['Z']];
    det.zalivka.push(sektor);
    if (sKlapanami) {
      const niz = dno ? zubcy(fi * R, (s) => na(O, R, a + s / R), (s) => na([0, 0], 1, a + s / R)) : duga(R, a, b);
      const verh = ostryy ? [O] : dno !== true ? duga(Rm, b, a) : zubcy(fi * Rm, (s) => na(O, Rm, b - s / Rm), (s) => mul(na([0, 0], 1, b - s / Rm), -1), min(6, Rm * 0.3));
      // Клапан вдоль прямого края: у вершины он начинается там, где не заденет другой край
      const zazor = sin(max(0.12, min(PI / 2, 2 * PI - fi)));
      const k = min(9, l * 0.25);
      const otV = min(Rm + l * 0.75, max(Rm + k, ostryy ? k / zazor + 3 : 0));
      const kray = na([0, 0], 1, b);
      const vbok = [-kray[1], kray[0]];
      const uK = [add(na(O, R - k * 0.8, b), mul(vbok, k)), add(na(O, otV, b), mul(vbok, k))];
      const nach = ostryy ? na(O, max(0, otV - k * 1.2), b) : na(O, Rm, b);
      kontur = [...niz, ...uK, nach, ...verh];
      det.rez.push(lomanaya(kontur, true));
      det.sgib.push(lomanaya([na(O, R, b), nach]));
      if (dno) det.sgib.push([['M', na(O, R, a)], ['A', R, bolshoy, 1, na(O, R, b)]]);
      if (dno === true && !ostryy) det.sgib.push([['M', na(O, Rm, b)], ['A', Rm, bolshoy, 0, na(O, Rm, a)]]);
    } else {
      kontur = [...(ostryy ? [O] : duga(Rm, b, a)), ...duga(R, a, b)];
      det.rez.push(sektor);
      okruzhnosti.push({ c: [0, R + r1], r: r1 });
      if (!ostryy && dno !== 'niz') okruzhnosti.push({ c: [0, Rm - r2], r: r2 });
    }
    // Подпись образующей идёт вдоль правого края, угол стоит у вершины
    const sr = na(O, Rm + l * 0.55, a);
    const vglub = [sin(a) * -1, cos(a)];
    let ug = (a * 180) / PI;
    if (ug > 90) ug -= 180;
    if (ug < -90) ug += 180;
    det.slova.push({ t: `${cm(l)} см`, p: add(sr, mul(vglub, 6)), ug });
    if (ostryy) det.slova.push({ t: `${chislo((fi * 180) / PI)}°`, p: [0, min(l * 0.45, 16 / max(0.3, sin(min(PI / 2, fi / 2))))], ug: 0 });
  }
  if (!dno) okruzhnosti.length = 0;
  else if (sKlapanami) okruzhnosti.push(...pristroit(kontur, dno === 'niz' || (R && R - l < 0.5) ? [r1] : [r1, r2]));
  for (const { c, r } of okruzhnosti) {
    det.zalivka.push(krugD(c, r));
    det.rez.push(krugD(c, r));
    det.slova.push({ t: r < 9 ? cm(2 * r) : `d = ${cm(2 * r)} см`, p: c, ug: 0 });
    det.tochki.push(...ryadom(36).map((i) => na(c, r, (i * PI) / 18)));
  }
  det.tochki.push(...kontur);
  det.oblasti = [kontur, ...okruzhnosti.map(({ c, r }) => ryadom(60).map((i) => na(c, r, (i * PI) / 30)))];
  return det;
}

// ── Фигуры и их поля. Размеры приходят в миллиметрах
const mnogo = (n, a) => a / (2 * sin(PI / n)); // радиус окружности вокруг правильного n-угольника
const vpis = (n, a) => a / (2 * tan(PI / n));
const UGLY = { 3: 'треугольн', 4: 'четырёхугольн', 5: 'пятиугольн', 6: 'шестиугольн', 7: 'семиугольн', 8: 'восьмиугольн' };
const pole = (id, imya, znach) => ({ id, imya, znach });
/** Какой гранью готовая фигура стоит на столе; «v» — стоит на вершине, её так и рисуют в учебниках. Куб сложен уже прямо. */
const NIZ_GRAN = { paral: () => 5, prizma: ({ n }) => n, piramida: ({ n }) => n, uspiramida: ({ n }) => n, cilindr: () => GLADKO, konus: () => GLADKO, uskonus: () => GLADKO, tetraedr: () => 0, dodekaedr: () => 0, oktaedr: () => 'v', ikosaedr: () => 'v' };
const N = { id: 'n', imya: 'Сколько углов в основании', znach: 4, uglov: true };
export const FIGURY = {
  kub: { imya: 'Куб', polya: [pole('a', 'Ребро', 50)] },
  paral: { imya: 'Параллелепипед', polya: [pole('a', 'Длина', 70), pole('b', 'Ширина', 40), pole('h', 'Высота', 50)] },
  prizma: { imya: 'Призма', polya: [{ ...N, znach: 3 }, pole('a', 'Сторона основания', 40), pole('h', 'Высота', 80)] },
  piramida: { imya: 'Пирамида', polya: [N, pole('a', 'Сторона основания', 50), pole('h', 'Высота', 60)] },
  uspiramida: { imya: 'Усечённая пирамида', polya: [N, pole('a', 'Сторона нижнего основания', 60), pole('b', 'Сторона верхнего основания', 30), pole('h', 'Высота', 50)] },
  cilindr: { imya: 'Цилиндр', polya: [pole('d', 'Диаметр основания', 50), pole('h', 'Высота', 80)] },
  konus: { imya: 'Конус', polya: [pole('d', 'Диаметр основания', 70), pole('h', 'Высота', 90)] },
  uskonus: { imya: 'Усечённый конус', polya: [pole('d', 'Диаметр нижнего основания', 70), pole('d2', 'Диаметр верхнего основания', 40), pole('h', 'Высота', 60)] },
  tetraedr: { imya: 'Тетраэдр', polya: [pole('a', 'Ребро', 80)] },
  oktaedr: { imya: 'Октаэдр', polya: [pole('a', 'Ребро', 60)] },
  dodekaedr: { imya: 'Додекаэдр', polya: [pole('a', 'Ребро', 30)] },
  ikosaedr: { imya: 'Икосаэдр', polya: [pole('a', 'Ребро', 40)] },
};
const VYBOR_UGLOV = [3, 4, 5, 6, 7, 8].map((n) => [n, `${n}: ${UGLY[n]}ая`]);
const spisok = (imya, slovo, l, vybran) => `<label class="full">${slovo} <select name="${imya}">${l.map(([v, s]) => `<option value="${v}"${v === vybran ? ' selected' : ''}>${s}</option>`).join('')}</select></label>`;
export const polyaHtml = (id, r = razmery(id)) => [
  ...FIGURY[id].polya.map((p) => (p.uglov ? spisok('n', p.imya, VYBOR_UGLOV, r.n) : `<label>${p.imya}, см <input name="${p.id}" value="${cm(r[p.id])}" inputmode="decimal" maxlength="6" autocomplete="off"></label>`)),
  ...(id === 'kub' ? [spisok('variant', 'Какая из 11 развёрток', KUB11.map((_, i) => [i, i ? `№ ${i + 1}` : '№ 1, крестом']), 0)] : []),
].join('');
const PREDEL = { min: 10, max: 600 };
/** Свои числа поверх размеров по умолчанию, в разумных пределах. */
export function razmery(id, svoi = {}) {
  const r = Object.fromEntries(FIGURY[id].polya.map((p) => {
    const v = Number(svoi[p.id]);
    const [a, b] = p.uglov ? [3, 8] : [PREDEL.min, PREDEL.max];
    return [p.id, Number.isFinite(v) && v > 0 ? min(b, max(a, p.uglov ? round(v) : v)) : p.znach];
  }));
  if (id === 'uspiramida' && r.b > r.a) [r.a, r.b] = [r.b, r.a];
  if (id === 'uskonus' && r.d2 > r.d) [r.d, r.d2] = [r.d2, r.d];
  return r;
}
const GLADKO = 49; // на столько полосок делим круглую сторону, когда складываем её на экране; нечётное число — чтобы одна стояла ровно посередине
const ravnye = (n) => (n === 4 ? PI / 4 : 0);
const telo = {
  paral: ({ a, b, h }) => yashchik(a, b, h),
  prizma: ({ n, a, h }) => prizma(n, mnogo(n, a), mnogo(n, a), h, ravnye(n)),
  piramida: ({ n, a, h }) => piramida(n, mnogo(n, a), h),
  uspiramida: ({ n, a, b, h }) => { const q = prizma(n, mnogo(n, a), mnogo(n, b), h, ravnye(n)); return { ...q, derevya: [...q.derevya].reverse() }; },
  tetraedr: ({ a }) => pravilnoe(TETRA, TETRA.map((v) => mul(v, -1)), a, RASKLADKI.tetraedr),
  oktaedr: ({ a }) => pravilnoe(OKTA, KUB8, a, RASKLADKI.oktaedr),
  dodekaedr: ({ a }) => pravilnoe(DODE, IKO, a, RASKLADKI.dodekaedr),
  ikosaedr: ({ a }) => pravilnoe(IKO, DODE, a, RASKLADKI.ikosaedr),
  cilindr: ({ d, h }) => prizma(GLADKO, d / 2, d / 2, h),
  konus: ({ d, h }) => { const q = piramida(GLADKO, d / 2, h); return { ...q, derevya: [q.derevya[1]] }; },
  uskonus: ({ d, d2, h }) => prizma(GLADKO, d / 2, d2 / 2, h),
};
const KRUGLYE = ['cilindr', 'konus', 'uskonus'];
const ploshchad = (p) => abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;

/** Чертёж фигуры: грани с петлями (для складывания) и линии (для листа). variant — номер развёртки куба, 0–10. */
export function sobrat(id, svoi, { sKlapanami = true, variant = 0, dno = true } = {}) {
  const r = razmery(id, svoi);
  const krugom = KRUGLYE.includes(id);
  const niz = NIZ_GRAN[id]?.(r);
  const varianty = id === 'kub' ? [izKletok(KUB11[variant] ?? KUB11[0], r.a)] : (({ V, F, derevya }) => (krugom ? derevya.slice(0, 1) : derevya).map((d) => razvernut({ V, F }, d)))(telo[id](r));
  if (krugom) {
    const [r1, r2] = [r.d / 2, id === 'konus' ? 0 : (r.d2 ?? r.d) / 2];
    const l = hypot(r1 - r2, r.h);
    const R = r1 - r2 > 0.3 ? (l * r1) / (r1 - r2) : 0;
    return { id, r, niz, G: vershinoyVverh(varianty[0], niz), gladko: GLADKO, chert: kruglyy({ r1, r2: r2 || r1, l, R }, sKlapanami, dno), skryt: dno === 'niz' && id !== 'konus' ? [GLADKO + 1] : dno ? [] : varianty[0].map((_, i) => i).slice(GLADKO), krug: { r1, r2, l, R, ugol: R ? (360 * r1) / R : 0 } };
  }
  // Из раскладок берём ту, что просит меньше места
  const s = varianty.map((G) => ({ id, r, niz, G, chert: chertezh(G, sKlapanami) }));
  const nuzhno = s.map((q) => vmestit(q.chert.tochki).masshtab);
  const pervyy = nuzhno.findIndex((m) => m >= 1);
  return s[pervyy >= 0 ? pervyy : nuzhno.indexOf(max(...nuzhno))];
}
/** Линии гранёной фигуры. dlin — сколько разных рёбер подписать. */
export function chertezh(G, sKlapanami, dlin = 4) {
  const kl = sKlapanami ? klapany(G) : [];
  // У очень низкой широкой фигуры щели между гранями бывают уже любого клапана
  const det = { bezKlapana: sKlapanami ? pary(G).length - kl.length : 0, zalivka: G.map((g) => lomanaya(g.p, true)), rez: [], sgib: [], slova: [], nomera: [], oblasti: [...G, ...kl].map((g) => g.p), tochki: [...G, ...kl].flatMap((g) => g.p) };
  const dliny = [];
  G.forEach((g, k) => g.p.forEach((a, i) => {
    const b = g.p[(i + 1) % g.p.length];
    const petlya = naPetle(G, { g: k, i });
    if (!petlya) det[kl.some((q) => q.g === k && q.i === i) ? 'sgib' : 'rez'].push(lomanaya([a, b]));
    const l = dl(sub(b, a));
    if (!dliny.some((d) => abs(d.l - l) < 0.15)) dliny.push({ l, a, b, c: sred(g.p) });
  }));
  for (const g of G) if (g.petlya) det.sgib.push(lomanaya([g.petlya.a, g.petlya.b]));
  for (const q of kl) det.rez.push(lomanaya(q.p));
  const vnutr = (a, b, c, k, otstup) => {
    const p = add(a, mul(sub(b, a), k));
    const e = ed(sub(b, a));
    const n = dot([-e[1], e[0]], sub(c, p)) > 0 ? [-e[1], e[0]] : [e[1], -e[0]];
    let ug = (atan2(e[1], e[0]) * 180) / PI;
    if (ug > 90.01) ug -= 180;
    if (ug < -89.99) ug += 180;
    return { p: add(p, mul(n, otstup)), ug };
  };
  for (const { l, a, b, c } of dliny.slice(0, dlin)) det.slova.push({ t: `${cm(l)} см`, ...vnutr(a, b, c, 0.5, l < 22 ? 3.4 : 5), melko: l < 22 });
  kl.forEach((q, i) => {
    const [g, j] = q.para.find(([x, y]) => x !== q.g || y !== q.i);
    const [a, b] = rebroNa(G, g, j);
    det.nomera.push({ t: String(i + 1), p: add(sred(q.p), [0, 0]), ug: 0 }, { t: String(i + 1), ...vnutr(a, b, sred(G[g].p), 0.3, 3.6), ug: 0 });
  });
  return det;
}

/** Площадь поверхности и объём, а у конуса и пирамиды ещё то, что нужно для чертежа. Строки готовы для страницы. */
export function svoystva({ id, r, G, krug: q, skryt = [] }) {
  let [S, V] = [0, 0];
  const lishnee = [];
  if (q) {
    S = (skryt.includes(GLADKO) ? 0 : PI * (q.r1 * q.r1 + (skryt.length ? 0 : q.r2 * q.r2))) + PI * q.l * (q.r1 + q.r2);
    V = (PI * r.h * (q.r1 * q.r1 + q.r1 * q.r2 + q.r2 * q.r2)) / 3;
    if (id === 'cilindr') lishnee.push(`Боковая поверхность: прямоугольник ${cm(2 * PI * q.r1)} × ${cm(r.h)} см`);
    else lishnee.push(`Образующая ${cm(q.l)} см`, `Угол сектора ${chislo(q.ugol)}°`);
  } else {
    S = G.reduce((s, g) => s + ploshchad(g.p), 0);
    const T = slozhit(G, 1);
    const c = sred(T.flat());
    V = T.reduce((s, p) => s + p.slice(2).reduce((u, _, i) => u + abs(dot(sub(p[0], c), cross(sub(p[i + 1], c), sub(p[i + 2], c)))) / 6, 0), 0);
    if (id === 'piramida' || id === 'uspiramida') {
      const [ap, reb] = [vpis, mnogo].map((k) => hypot(k(r.n, r.a) - (r.b ? k(r.n, r.b) : 0), r.h));
      lishnee.push(`Апофема ${cm(ap)} см`, `Боковое ребро ${cm(reb)} см`);
    }
  }
  return [...lishnee, `Площадь ${skryt.includes(GLADKO) ? 'боковой ' : skryt.length ? 'дна и боковой ' : ''}поверхности ${chislo(S / 100)} см²`, `Объём ${chislo(V / 1000)} см³`];
}
/** «Куб, ребро 5 см» — подпись на листе и имя файла. */
export function podpis({ id, r }) {
  const { imya } = FIGURY[id];
  const n = r.n && `${UGLY[r.n]}ая`;
  if (id === 'paral') return `${imya} ${cm(r.a)} × ${cm(r.b)} × ${cm(r.h)} см`;
  if (id === 'uspiramida') return `Усечённая ${n} пирамида: основания ${cm(r.a)} и ${cm(r.b)} см, высота ${cm(r.h)} см`;
  if (id === 'uskonus') return `${imya}: диаметры ${cm(r.d)} и ${cm(r.d2)} см, высота ${cm(r.h)} см`;
  if (n) return `${n[0].toUpperCase()}${n.slice(1)} ${imya.toLowerCase()}: сторона основания ${cm(r.a)} см, высота ${cm(r.h)} см`;
  return r.d ? `${imya}: диаметр ${cm(r.d)} см, высота ${cm(r.h)} см` : `${imya}, ребро ${cm(r.a)} см`;
}

/** Поворот, при котором у фигуры видно две боковые грани. */
export const rakurs = ({ id, r = {} }) => (id === 'tetraedr' || (r.n === 3 && id !== 'prizma') ? 20 : r.n === 3 ? -50 : -32);

// ── Листы А4
const POLE = 8;
const NIZ = 17; // внизу отрезок для проверки масштаба и подпись
const oblast = (W, H) => [W - 2 * POLE, H - POLE - NIZ];
const pov = (ug) => { const [c, s] = [cos(ug), sin(ug)]; return ([x, y]) => [x * c - y * s, x * s + y * c]; };
/** Как положить чертёж на один лист: лист стоя или лёжа, при нужде под углом. masshtab ≥ 1 — помещается. */
export function vmestit(tochki) {
  let luchshiy = null;
  for (const grad of [0, 90, ...ryadom(35).map((i) => (i < 17 ? (i + 1) * 5 : (i + 2) * 5))]) {
    const l = tochki.map(pov((grad * PI) / 180));
    const [x0, x1, y0, y1] = korobka(l);
    for (const [W, H] of [[210, 297], [297, 210]]) {
      const [w, h] = oblast(W, H);
      const masshtab = min(w / (x1 - x0), h / (y1 - y0));
      if (!luchshiy || masshtab > luchshiy.masshtab + 1e-6) luchshiy = { W, H, grad, masshtab, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
    }
    if (grad === 0 && luchshiy.masshtab >= 1) return luchshiy;
  }
  return luchshiy;
}
const put = (seg, T) => seg.map(([c, ...v]) => (c === 'Z' ? 'Z' : c === 'A' ? `A${f(v[0])} ${f(v[0])} 0 ${v[1]} ${v[2]} ${T(v[3]).map(f).join(' ')}` : `${c}${T(v[0]).map(f).join(' ')}`)).join('');
const CHERNYY = '#222222';
const SERYY = '#9a9a9a';
/** Попадает ли в прямоугольник хоть кусочек детали: пустой лист печатать незачем. */
const zanyat = (oblasti, [x0, y0, x1, y1]) => oblasti.some((p) => vnutri([(x0 + x1) / 2, (y0 + y1) / 2], p) || p.some((a, i) => {
  const d = sub(p[(i + 1) % p.length], a);
  const n = Math.ceil(dl(d) / 4) || 1;
  return ryadom(n).some((k) => { const [x, y] = add(a, mul(d, k / n)); return x > x0 + 1 && x < x1 - 1 && y > y0 + 1 && y < y1 - 1; });
}));
/** Листы: { W, H, chto — линии и заливки, slova }. Не поместилось — чертёж режется на несколько листов внахлёст. */
export function listy(det, { cvet, risunki = [], slova: svoi = [], dash = [2.4, 1.8], sRazmerami = true, sNomerami = false, podpis: tekst = '' } = {}) {
  const m = vmestit(det.tochki);
  const odin = m.masshtab >= 1;
  let { W, H, grad, x, y, w, h } = m;
  if (!odin) {
    // Большой чертёж кладём прямо и берём стояк или лёжа, где листов меньше
    const [x0, x1, y0, y1] = korobka(det.tochki);
    [grad, x, y, w, h] = [0, (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0];
    [W, H] = [[210, 297], [297, 210]].map((q) => [q, mesta(q).length]).sort((p, q) => p[1] - q[1])[0][0];
  }
  /** Места листов по порядку: ряд j, место i и сдвиг середины чертежа от середины листа. */
  function mesta([a, b]) {
    const [u, v] = oblast(a, b);
    if (odin) return [{ i: 0, j: 0, dx: 0, dy: 0 }];
    const [nx, ny] = [Math.ceil((w - 10) / (u - 10)), Math.ceil((h - 10) / (v - 10))];
    return ryadom(nx * ny).map((k) => ({ i: k % nx, j: Math.floor(k / nx), dx: ((nx - 1) / 2 - (k % nx)) * (u - 10), dy: ((ny - 1) / 2 - Math.floor(k / nx)) * (v - 10) }))
      .filter(({ dx, dy }) => zanyat(det.oblasti, [x - dx - u / 2, y - dy - v / 2, x - dx + u / 2, y - dy + v / 2]));
  }
  const [ow, oh] = oblast(W, H);
  const vse = mesta([W, H]);
  const vsego = vse.length;
  const krutim = pov((grad * PI) / 180);
  return vse.map(({ i, j, dx, dy }, k) => {
    const [sx, sy] = [POLE + ow / 2 + dx, POLE + oh / 2 + dy];
    const T = (p) => { const [a, b] = krutim(p); return [a - x + sx, b - y + sy]; };
    const linii = [
      ...(cvet ? [{ d: det.zalivka.map((s) => put(s, T)).join(''), fill: cvet }] : []),
      ...risunki.map(({ p, l, pp, ...q }) => ({ ...q, d: pp ? pp.map((m) => put(lomanaya(m, true), T)).join('') : put(lomanaya(p ?? l, Boolean(p)), T) })),
      { d: det.sgib.map((s) => put(s, T)).join(''), stroke: '#6b6b6b', lw: 0.3, dash },
      { d: det.rez.map((s) => put(s, T)).join(''), stroke: CHERNYY, lw: 0.45 },
    ].filter((q) => q.d);
    const slovo = (q, size, cv) => ({ t: q.t, x: f(T(q.p)[0]), y: f(T(q.p)[1]), ug: q.ug + (grad > 0 ? (grad > 90 ? grad - 180 : grad) : 0), size: q.size ?? size, cvet: q.cvet ?? cv, ...(q.zhir && { zhir: true }) });
    let slova = [...(sRazmerami ? det.slova.map((q) => slovo(q, q.melko ? 2.8 : 3.8, '#444444')) : []), ...(sNomerami ? (det.nomera ?? []).map((q) => slovo(q, 3, '#b30062')) : []), ...svoi.map((q) => slovo(q))];
    const chto = [];
    if (odin) chto.push(...linii);
    else {
      const ramka = `M0 0l${f(ow)} 0l0 ${f(oh)}l${f(-ow)} 0Z`;
      chto.push({ klip: { d: ramka, x: POLE, y: POLE, k: 1 }, vnutri: linii }, { d: `M${POLE} ${POLE}h${f(ow)}v${f(oh)}h${f(-ow)}Z`, stroke: SERYY, lw: 0.2 });
      // Крупная надпись может прийтись на стык, тогда она нужна на обоих листах
      slova = slova.filter((q) => { const [u, v] = q.zhir ? [-q.size * q.t.length * 0.4, -q.size * q.t.length * 0.4] : [8, 4]; return q.x > POLE + u && q.x < POLE + ow - u && q.y > POLE + v && q.y < POLE + oh - v; });
      slova.push({ t: `Лист ${k + 1} из ${vsego}: ряд ${j + 1}, место ${i + 1}. Листы заходят друг на друга на 1 см`, x: W / 2, y: H - 10.6, ug: 0, size: 3, cvet: '#444444' });
    }
    // Отрезок ровно 5 см: сразу видно, не сжал ли принтер лист
    chto.push({ d: `M${POLE} ${H - 6.5}h50M${POLE} ${H - 8}v3M${POLE + 50} ${H - 8}v3`, stroke: CHERNYY, lw: 0.3 });
    slova.push({ t: 'ровно 5 см', x: POLE + 25, y: H - 9, ug: 0, size: 2.8, cvet: '#444444' });
    slova.push({ t: tekst, x: (POLE + 50 + W - 34) / 2, y: H - 5.6, ug: 0, size: tekst.length * 1.62 > W - 100 ? 2.6 : 3.2, cvet: '#444444' });
    slova.push({ t: 'книжкой.рф', x: W - 19, y: H - 5.6, ug: 0, size: 3.2, cvet: '#444444' });
    return { W, H, chto, slova, vsego };
  });
}
/** Во сколько раз уменьшить фигуру, чтобы она встала на один лист (клапаны при этом не уменьшаются). Помещается — 1. */
export function podListA4(id, svoi, o = {}) {
  const r = razmery(id, svoi);
  const pomeshchaetsya = (k) => vmestit(sobrat(id, Object.fromEntries(Object.entries(r).map(([p, v]) => [p, p === 'n' ? v : v * k])), o).chert.tochki).masshtab >= 1;
  if (pomeshchaetsya(1)) return 1;
  let [a, b] = [0.02, 1];
  for (let i = 0; i < 9; i++) { const s = (a + b) / 2; if (pomeshchaetsya(s)) a = s; else b = s; }
  return a;
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const atr = ({ fill, stroke, lw, dash }) => `fill="${fill ?? 'none'}"${stroke ? ` stroke="${stroke}" stroke-width="${lw}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash.join(' ')}"` : ''}` : ''}`;
/** Лист → внутренность SVG в миллиметрах: и для страницы, и для готовых PDF. nomer — чтобы обрезка соседних листов не путалась. */
export function svgLista({ chto, slova }, nomer = 0) {
  const risovat = (q, i) => (q.klip ? `<clipPath id="raz-${nomer}-${i}"><path d="${q.klip.d}" transform="translate(${q.klip.x} ${q.klip.y})"/></clipPath><g clip-path="url(#raz-${nomer}-${i})">${q.vnutri.map(risovat).join('')}</g>` : `<path d="${q.d}" ${atr(q)}/>`);
  return chto.map(risovat).join('') + slova.map((q) => `<text x="${q.x}" y="${q.y}" style="font-size:${q.size}px;fill:${q.cvet};text-anchor:middle${q.zhir ? ';font-weight:700' : ''}"${q.ug ? ` transform="rotate(${f(q.ug)} ${q.x} ${q.y})"` : ''} dy="${f(q.size * 0.35)}">${esc(q.t)}</text>`).join('');
}

// ── Фигура в пространстве: t от листа (0) до готовой (1)
const ton = (hex, k) => `#${[1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return round(k < 1 ? v * k : v + (255 - v) * (k - 1)).toString(16).padStart(2, '0'); }).join('')}`;
const osnovaniya = new WeakMap();
function naOsnovanie(G, niz) {
  if (niz === 'dno') return { os: [-1, 0, 0], ug: PI / 2 }; // первая грань коробки и есть дно
  if (!osnovaniya.has(G)) {
    const S = slozhit(G, 1);
    const d = ed(sub(niz === 'v' ? S[0][0] : sred(S[niz]), sred(S.map(sred))));
    const os = cross(d, [0, 1, 0]);
    osnovaniya.set(G, { os: dl(os) < 1e-6 ? [0, 0, 1] : ed(os), ug: Math.acos(max(-1, min(1, d[1]))) });
  }
  return osnovaniya.get(G);
}
/** Рисунок в поле w × h. yaw и pitch — поворот готовой фигуры в градусах; лист при t = 0 виден прямо. */
export function vid({ G, niz, gladko = 0, skryt = [], osnova = G, otkryta = false }, { t: t0 = 1, yaw = -32, pitch = 24, w = 100, h = 100, cvet = '#ffd200', cveta = {}, risunki = {}, nadpisi = {}, pole = 6, vniz = false } = {}) {
  // Без дна и у открытой коробки видно, что внутри, поэтому рисуем как почти готовую
  const t = skryt.length || otkryta ? min(t0, 0.994) : t0;
  // По дороге к готовой фигуре ставим её на основание
  const vstat = niz === undefined ? null : naOsnovanie(osnova, niz);
  const M = vstat && povorot(vstat.os, vstat.ug * t);
  const S0 = slozhit(G, t);
  const stoya = (q) => (M ? na3(M, q) : q);
  const S = S0.map((p) => p.map(stoya));
  const vidny = (l) => l.filter((_, i) => !skryt.includes(i)).flat();
  const vse = vidny(S);
  const c = [0, 1, 2].map((k) => (min(...vse.map((p) => p[k])) + max(...vse.map((p) => p[k]))) / 2);
  const [a, b] = [yaw, pitch].map((g) => (g * PI) / 180);
  const [ca, sa, cb, sb] = [cos(a), sin(a), cos(b), sin(b)];
  const kamera = (p) => { const [x, y, z] = sub(p, c); const [X, Z] = [x * ca + z * sa, z * ca - x * sa]; return [X, y * cb + Z * sb, Z * cb - y * sb]; };
  const P = S.map((p) => p.map(kamera));
  const [x0, x1, y0, y1] = korobka(vidny(P));
  const k = min((w - 2 * pole) / (x1 - x0), (h - 2 * pole) / (y1 - y0));
  // vniz — поставить на нижний край поля, иначе по середине
  const E0 = (p) => [(p[0] - (x0 + x1) / 2) * k + w / 2, vniz ? h - pole - (y1 - p[1]) * k : (p[1] - (y0 + y1) / 2) * k + h / 2];
  const E = (p) => E0(p).map(f);
  const lw = max(0.35, w / 260);
  const r0 = (x1 - x0) / 30;
  const norm = P.map((p) => { let n = [0, 0, 0]; p.forEach((q, i) => { n = add(n, cross(q, p[(i + 1) % p.length])); }); return ed(n); });
  // Грани на листе обходятся так, что напечатанная сторона смотрит на зрителя с одним и тем же знаком
  const znak = Math.sign(G[0].p.reduce((s, [x, y], i) => { const [u, v] = G[0].p[(i + 1) % G[0].p.length]; return s + x * v - u * y; }, 0));
  const licom = norm.map((n) => n[2] * znak > 0);
  const svet = ed([-0.35, -0.75, 0.62]);
  const kraya = [];
  const dalyoko = P.map((p) => sred(p)[2]);
  /** Приклеенный клапан лежит вплотную к стенке: снаружи он за ней, изнутри перед ней. */
  const glubina = (i) => { const q = G[i].za; return q && t > 0.55 ? dalyoko[q[0]] + (licom[q[0]] ? -0.01 : 0.01) * q[1] : dalyoko[i]; };
  /** Надпись на грани: буквы ложатся в её плоскость. */
  const slovo = (i) => (q) => {
    const T = (d) => E0(kamera(stoya(S0.perenos(i, add(q.p, d)))));
    const g = (q.ug * PI) / 180;
    const [o, u, v] = [[0, 0], [cos(g), sin(g)], [-sin(g), cos(g)]].map((d) => T(mul(d, q.size)));
    return `<text transform="matrix(${[...sub(u, o), ...sub(v, o)].map((n) => (n / 20).toFixed(5)).join(' ')} ${o.map(f).join(' ')})" y="7" style="font-size:20px;font-weight:700;text-anchor:middle;fill:${q.cvet}">${esc(q.t)}</text>`;
  };
  const kuski = P.map((p, i) => {
    const n = mul(norm[i], znak * (licom[i] ? 1 : -1));
    const yarko = 0.79 + 0.33 * max(0, dot(n, svet));
    const fill = licom[i] ? ton(cveta[i] ?? cvet, yarko) : ton('#f3f0e6', min(1, yarko + 0.02));
    const bok = i < gladko;
    const d = `M${p.map((q) => E(q).join(' ')).join('L')}Z`;
    const s = `<path d="${d}" fill="${fill}" stroke="${bok ? fill : '#222222'}" stroke-width="${f(bok ? lw * 1.4 : lw)}" stroke-linejoin="round"/>`;
    // Рисунок виден только на лицевой стороне грани
    const poverh = licom[i] ? (risunki[i] ?? []).map((q) => { const na2 = (m) => m.map((z) => E(kamera(stoya(S0.perenos(i, z)))).join(' ')).join('L'); if (q.pp) return `<path d="${q.pp.map((m) => `M${na2(m)}Z`).join('')}" fill="${q.fill ? ton(q.fill, min(1, yarko)) : 'none'}"${q.stroke ? ` stroke="${q.stroke}" stroke-width="${f(max(0.15, q.lw * k))}"` : ''}/>`; const o = na2(q.p ?? q.l); return q.l ? `<path d="M${o}" fill="none" stroke="${q.stroke}" stroke-width="${f(q.lw * k)}" stroke-linecap="round"/>` : `<path d="M${o}Z" fill="${q.fill === '#ffffff' && !bok ? fill : ton(q.fill, min(1, yarko))}"${bok ? ` stroke="${ton(q.fill, min(1, yarko))}" stroke-width="${f(lw * 1.4)}" stroke-linejoin="round"` : ''}/>`; }).join('') + (nadpisi[i] ?? []).map(slovo(i)).join('') : '';
    if (bok) {
      // У круглой стороны обводим только края и видимый перегиб
      const storona = (j) => { const q = P[i][j]; const v = P[i][(j + 1) % p.length]; return `<path d="M${E(q).join(' ')}L${E(v).join(' ')}" stroke="#222222" stroke-width="${f(lw)}" stroke-linecap="round"/>`; };
      p.forEach((_, j) => {
        const [u, v] = [G[i].p[j], G[i].p[(j + 1) % p.length]];
        const sosed = G.findIndex((g, x) => x !== i && x < gladko && (g.petlya?.otec === i || G[i].petlya?.otec === x) && [u, v].every((q) => g.p.some((z) => blizko(z, q))));
        const cherez = sosed < 0 && t > 0.995 ? shov(G, i, j, gladko) : sosed;
        if ((cherez < 0 || licom[cherez] !== licom[i]) && (t < 0.995 || licom[i])) kraya.push({ z: t < 0.995 ? sred(p)[2] + (licom[i] ? r0 : 0) : Infinity, s: storona(j) });
      });
    }
    return { sloy: G[i].sloy?.[licom[i] ? 1 : 0] ?? 0, z: glubina(i), s: s + poverh };
  });
  return [...kuski.filter((_, i) => !skryt.includes(i) && (t < 0.995 || licom[i])), ...kraya].sort((p, q) => (p.sloy ?? 0) - (q.sloy ?? 0) || (p.z === q.z ? 0 : p.z - q.z)).map((q) => q.s).join('');
}
/** Шов круглой стороны: у готовой фигуры его не видно. Отдаёт соседнюю полоску, а у края с основанием −1. */
const shvy = new WeakMap();
function shov(G, i, j, gladko) {
  if (!shvy.has(G)) shvy.set(G, new Map(pary(G).filter(([[a], [b]]) => a < gladko && b < gladko).flatMap(([a, b]) => [[String(a), b[0]], [String(b), a[0]]])));
  return shvy.get(G).get(String([i, j])) ?? -1;
}

// Объёмные поделки из бумаги: тело задаётся вершинами и гранями, а развёртка, клапаны и готовый вид считаются сами.
// Тело замкнуто (каждое ребро общее ровно у двух граней), поэтому развёртка обязана сложиться без щелей.
// Оси: x вправо, y вниз, z к зрителю. Размеры в миллиметрах.
const INK = '#222';
const f = (v) => Number(v.toFixed(3));
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (a, k) => a.map((v) => v * k);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const norm = (a) => mul(a, 1 / Math.hypot(...a));
const mean = (list) => mul(list.reduce(add), 1 / list.length);
const put = (p) => `M${p.map((q) => q.map(f).join(' ')).join('L')}Z`;
let ids = 0;

/** Два выпуклых многоугольника заходят друг на друга. */
const zadevaet = (a, b) => {
  for (const p of [a, b]) {
    for (let i = 0; i < p.length; i++) {
      const [[x0, y0], [x1, y1]] = [p[i], p[(i + 1) % p.length]];
      const l = Math.hypot(x1 - x0, y1 - y0);
      const [pa, pb] = [a, b].map((t) => t.map(([x, y]) => (x * (y1 - y0) - y * (x1 - x0)) / l));
      if (Math.max(...pa) - 0.2 <= Math.min(...pb) || Math.max(...pb) - 0.2 <= Math.min(...pa)) return false;
    }
  }
  return true;
};

/**
 * V — вершины { имя: [x, y, z] }, F — грани { имя: [вершины по кругу] }, derevo — к какой грани на листе пристёгнута каждая { грань: сосед }.
 * nabit — грань, которую закрывают последней, после набивки; posle — слово на её клапанах; naKryshke — клапаны держать на ней самой, как у крышки коробочки.
 */
export function telo(V, F, derevo, { klapan = 9, nabit, posle = 'после набивки', naKryshke } = {}) {
  const centr = mean(Object.values(V));
  const G = {};
  for (const [id, krug] of Object.entries(F)) {
    let imena = krug;
    let p = imena.map((i) => V[i]);
    let n = norm(cross(sub(p[1], p[0]), sub(p[2], p[1])));
    if (dot(n, sub(mean(p), centr)) < 0) {
      n = mul(n, -1);
      imena = [...imena].reverse();
      p = [...p].reverse();
    }
    if (p.some((q) => Math.abs(dot(n, sub(q, p[0]))) > 0.02)) throw new Error(`грань «${id}» не плоская`);
    // Своя разметка грани: v — вниз, если смотреть снаружи; у верхней грани — к зрителю
    const niz = Math.abs(n[1]) < 0.97 ? [0, 1, 0] : [0, 0, -Math.sign(n[1])];
    const v = norm(sub(niz, mul(n, dot(niz, n))));
    const u = cross(v, n);
    const q0 = p.map((t) => [dot(t, u), dot(t, v)]);
    const min = [0, 1].map((k) => Math.min(...q0.map((t) => t[k])));
    const q = q0.map((t) => sub(t, min));
    G[id] = { n, u, v, imena, q, o: add(add(mul(u, min[0]), mul(v, min[1])), mul(n, dot(p[0], n))), w: Math.max(...q.map((t) => t[0])), h: Math.max(...q.map((t) => t[1])) };
  }
  const rebra = {};
  for (const [id, g] of Object.entries(G)) g.imena.forEach((a, i) => (rebra[[a, g.imena[(i + 1) % g.imena.length]].map(String).sort().join('|')] ??= []).push({ id, i }));
  for (const [k, l] of Object.entries(rebra)) if (l.length !== 2) throw new Error(`ребро ${k}: граней ${l.length}, а нужно две`);

  // Разворачиваем на плоскость от грани, у которой нет соседа в derevo
  const koren = Object.keys(F).filter((id) => !(id in derevo));
  if (koren.length !== 1) throw new Error(`начальная грань должна быть одна: ${koren}`);
  const N = { [koren[0]]: { a: 0, x: 0, y: 0 } };
  const naList = (id, [u, v]) => { const { a, x, y } = N[id]; return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; };
  const sgiby = new Set();
  for (let zhdut = Object.entries(derevo), n = 0; zhdut.length; n++) {
    if (n > 400) throw new Error(`не к чему пристегнуть: ${zhdut}`);
    const [id, ot] = zhdut.shift();
    if (!N[ot]) { zhdut.push([id, ot]); continue; }
    const [k] = Object.entries(rebra).find(([, l]) => l.some((e) => e.id === id) && l.some((e) => e.id === ot)) ?? [];
    if (!k) throw new Error(`у граней «${id}» и «${ot}» нет общего ребра`);
    sgiby.add(k);
    const [[pa, pb], [qa, qb]] = [ot, id].map((g) => k.split('|').map((v) => G[g].q[G[g].imena.findIndex((x) => String(x) === v)]));
    const [a0, b0] = [naList(ot, pa), naList(ot, pb)];
    const a = Math.atan2(b0[1] - a0[1], b0[0] - a0[0]) - Math.atan2(qb[1] - qa[1], qb[0] - qa[0]);
    N[id] = { a, x: a0[0] - (qa[0] * Math.cos(a) - qa[1] * Math.sin(a)), y: a0[1] - (qa[0] * Math.sin(a) + qa[1] * Math.cos(a)) };
  }
  const M = Object.fromEntries(Object.entries(G).map(([id, g]) => [id, g.q.map((q) => naList(id, q))]));
  const spisok = Object.entries(M);
  spisok.forEach(([a, p], i) => spisok.slice(i + 1).forEach(([b, q]) => { if (zadevaet(p, q)) throw new Error(`на листе грани «${a}» и «${b}» заходят друг на друга`); }));

  // Клапаны: у каждого шва один, на той стороне, где он никому не мешает и меньше раздвигает лист
  const klapany = [];
  const ramkaOf = (list) => { const t = list.flat(); const [x, y] = [0, 1].map((k) => Math.min(...t.map((p) => p[k]))); return { x, y, w: Math.max(...t.map((p) => p[0])) - x, h: Math.max(...t.map((p) => p[1])) - y }; };
  for (const [k, l] of Object.entries(rebra)) {
    if (sgiby.has(k)) continue;
    const est = [];
    for (const { id, i } of l) {
      const [p, q] = [M[id][i], M[id][(i + 1) % M[id].length]];
      const dl = Math.hypot(...sub(q, p));
      const t = mul(sub(q, p), 1 / dl);
      const nn = dot([t[1], -t[0]], sub(mean(M[id]), p)) > 0 ? [-t[1], t[0]] : [t[1], -t[0]];
      for (const g of [klapan, klapan * 0.7, klapan * 0.5]) {
        const s = Math.min(g * 0.85, dl * 0.3);
        const kp = [p, add(add(p, mul(nn, g)), mul(t, s)), add(sub(q, mul(t, s)), mul(nn, g)), q];
        if ([...Object.values(M), ...klapany.map((x) => x.p)].some((z) => zadevaet(kp, z))) continue;
        const r = ramkaOf([...Object.values(M), ...klapany.map((x) => x.p), kp]);
        est.push({ p: kp, id, g, dl, posle: nabit && l.some((e) => e.id === nabit), a: (Math.atan2(t[1], t[0]) * 180) / Math.PI, c: add(mul(add(p, q), 0.5), mul(nn, g / 2)), cena: r.w * r.h - g * 400 - (naKryshke && id === nabit ? 1e6 : 0) });
        break;
      }
    }
    if (est.length) klapany.push(est.sort((a, b) => a.cena - b.cena)[0]);
  }
  const ramka = ramkaOf([...Object.values(M), ...klapany.map((x) => x.p)]);
  const vseGrani = Object.values(M).map(put).join('');

  /** Рисунок на грани: inner в её собственной разметке, верх сверху. */
  const na = (id, inner) => {
    const c = `g${++ids}`;
    return `<g transform="translate(${f(N[id].x)} ${f(N[id].y)}) rotate(${f((N[id].a * 180) / Math.PI)})"><clipPath id="${c}"><path d="${put(G[id].q)}"/></clipPath><g clip-path="url(#${c})">${inner}</g></g>`;
  };

  /** Развёртка: art — рисунок в координатах листа. */
  const razvertka = (art, { podpisi = true } = {}) => {
    const c = `t${++ids}`;
    const segm = (k) => { const [{ id, i }] = rebra[k]; return `M${M[id][i].map(f).join(' ')}L${M[id][(i + 1) % M[id].length].map(f).join(' ')}`; };
    const linii = [...sgiby].map(segm).join('');
    const podK = klapany.map((k) => k.p).map((p) => `M${p[0].map(f).join(' ')}L${p[3].map(f).join(' ')}`).join('');
    const nadpis = (k) => { const t = k.posle ? posle : 'внутрь'; const s = Math.min(3, k.g * 0.42, k.dl / (t.length * 0.72)); const a = ((k.a % 180) + 180) % 180; return s < 1.6 ? '' : `<text class="s" font-size="${f(s)}" transform="translate(${k.c.map(f).join(' ')}) rotate(${f(a > 90 ? a - 180 : a)})" y="${f(s * 0.35)}">${t}</text>`; };
    return klapany.map((k) => `<path d="${put(k.p)}" fill="#fff" stroke="${INK}" stroke-width=".35" stroke-linejoin="round"/>`).join('') + (podpisi ? klapany.map(nadpis).join('') : '') +
      `<clipPath id="${c}"><path d="${vseGrani}"/></clipPath><g clip-path="url(#${c})">${art}</g>` +
      `<path d="${vseGrani}" fill="none" stroke="${INK}" stroke-width=".55" stroke-linejoin="round"/>` +
      `<path d="${linii}${podK}" fill="none" stroke="#fff" stroke-width=".7"/><path d="${linii}${podK}" fill="none" stroke="#444" stroke-width=".5" stroke-dasharray="2.4 1.8"/>`;
  };

  /**
   * Готовая фигура: тот же рисунок, что на листе, перенесён на грани, которые видны зрителю.
   * dop — то, что приклеено сверху: [{ id: грань, glub: на сколько мм вглубь от неё, svg, pod: рисовать позади, ramka: [x0, y0, x1, y1] }].
   */
  const vid = (art, { yaw = 34, pitch = 24, color = true, dop = [], blik = true, tolshina = 1 } = {}) => {
    const [ca, sa, cb, sb] = [Math.cos((yaw * Math.PI) / 180), Math.sin((yaw * Math.PI) / 180), Math.cos((pitch * Math.PI) / 180), Math.sin((pitch * Math.PI) / 180)];
    const glaz = ([x, y, z]) => { const [x1, z1] = [x * ca - z * sa, x * sa + z * ca]; return [x1, y * cb + z1 * sb, z1 * cb - y * sb]; };
    const m = (g, glub = 0) => { const [u, v, o] = [glaz(g.u), glaz(g.v), glaz(sub(g.o, mul(g.n, glub)))]; return `matrix(${[u[0], u[1], v[0], v[1], o[0], o[1]].map((x) => f(x)).join(' ')})`; };
    const svet = norm([-0.35, -0.8, 0.5]);
    const vidno = Object.entries(G).filter(([, g]) => glaz(g.n)[2] > 0.02).sort(([, a], [, b]) => glaz(mean(a.imena.map((i) => V[i])))[2] - glaz(mean(b.imena.map((i) => V[i])))[2]);
    const ekran = (g) => g.imena.map((i) => glaz(V[i]).slice(0, 2));
    const ugly = dop.filter((d) => d.ramka).flatMap(({ id, glub = 0, tochka, ramka: [x0, y0, x1, y1] }) => { if (tochka) { const [x, y] = glaz(tochka); return [[x + x0, y + y0], [x + x1, y + y1]]; } const g = G[id]; const o = sub(g.o, mul(g.n, glub)); return [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => glaz(add(o, add(mul(g.u, x), mul(g.v, y)))).slice(0, 2)); });
    const r = ramkaOf([Object.values(V).map((p) => glaz(p).slice(0, 2)), ugly]);
    const pol = Object.values(G).find((g) => g.n[1] > 0.99);
    const dopSvg = (list) => list.map(({ id, glub = 0, tochka, svg }) => `<g transform="${tochka ? `translate(${glaz(tochka).slice(0, 2).map(f).join(' ')})` : m(G[id], glub)}">${svg}</g>`).join('');
    const svg = (pol && color ? `<path d="${put(ekran(pol))}" fill="#0002" stroke="#0002" stroke-width="3" stroke-linejoin="round" transform="translate(-3.4 3)"/>` : '') + dopSvg(dop.filter((d) => d.pod)) +
      vidno.map(([id, g]) => {
        const c = `v${++ids}`;
        const ten = Math.max(0, Math.min(0.24, 0.2 * (0.8 - dot(g.n, svet))));
        return `<g transform="${m(g)}"><clipPath id="${c}"><path d="${put(g.q)}"/></clipPath><g clip-path="url(#${c})"><g transform="rotate(${f((-N[id].a * 180) / Math.PI)}) translate(${f(-N[id].x)} ${f(-N[id].y)})">${art}</g>` +
          (color ? `<path d="${put(g.q)}" fill="#1c1636" fill-opacity="${f(ten)}"/>` : '') + (color && blik && g.w > 14 && g.h > 14 && g.q.length === 4 ? `<path d="M${f(g.w * 0.07)} ${f(g.h * 0.36)}Q${f(g.w * 0.07)} ${f(g.h * 0.1)} ${f(Math.min(g.w * 0.3, g.h * 0.36))} ${f(g.h * 0.1)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${f(Math.min(g.w, g.h) * 0.045)}" stroke-linecap="round"/>` : '') + '</g></g>' +
          `<path d="${put(ekran(g))}" fill="none" stroke="${INK}" stroke-width="${tolshina}" stroke-linejoin="round"/>`;
      }).join('') + dopSvg(dop.filter((d) => !d.pod));
    return { svg, ...r };
  };
  /**
   * Развёртка, согнутая наполовину: skolko(грань) — от 0 (лежит на столе) до 1 (стоит на месте). Клапаны показаны, кроме bez(грань, сосед).
   * Изнанка белая. Возвращает рисунок и рамку, как vid.
   */
  const skladka = (art, skolko, { yaw = 34, pitch = 24, tolshina = 1, klapany: skl = true, color = true } = {}) => {
    const pov = (R, p) => R.map((r) => dot(r, p));
    const mulM = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
    const T = { [koren[0]]: { R: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], t: [0, 0, 0] } };
    const kuda = (id, [x, y]) => add(pov(T[id].R, [x, y, 0]), T[id].t);
    for (let zhdut = Object.entries(derevo); zhdut.length;) {
      const [id, ot] = zhdut.shift();
      if (!T[ot]) { zhdut.push([id, ot]); continue; }
      const [, l] = Object.entries(rebra).find(([, e]) => e.some((x) => x.id === id) && e.some((x) => x.id === ot));
      const { i } = l.find((e) => e.id === id);
      const [A, B] = [[...M[id][i], 0], [...M[id][(i + 1) % M[id].length], 0]];
      const c = [...mean(M[id].map((q) => [...q, 0]))];
      const os = norm(sub(B, A));
      const ugol = Math.acos(Math.max(-1, Math.min(1, dot(G[id].n, G[ot].n)))) * skolko(id);
      const vrash = (z) => { const [k, s] = [Math.cos(z), Math.sin(z)]; const [x, y, w] = os; return [[k + x * x * (1 - k), x * y * (1 - k) - w * s, x * w * (1 - k) + y * s], [y * x * (1 - k) + w * s, k + y * y * (1 - k), y * w * (1 - k) - x * s], [w * x * (1 - k) - y * s, w * y * (1 - k) + x * s, k + w * w * (1 - k)]]; };
      let R1 = vrash(ugol);
      if (pov(R1, sub(c, A))[2] > 0) R1 = vrash(-ugol); // грань уходит от зрителя: рисунок остаётся снаружи
      const t1 = sub(A, pov(R1, A));
      T[id] = { R: mulM(T[ot].R, R1), t: add(pov(T[ot].R, t1), T[ot].t) };
    }
    const [ca, sa, cb, sb] = [Math.cos((yaw * Math.PI) / 180), Math.sin((yaw * Math.PI) / 180), Math.cos((pitch * Math.PI) / 180), Math.sin((pitch * Math.PI) / 180)];
    const glaz = ([x, y, z]) => { const [x1, z1] = [x * ca - z * sa, x * sa + z * ca]; return [x1, y * cb + z1 * sb, z1 * cb - y * sb]; };
    const kuski = [...Object.keys(G).map((id) => ({ id, p: M[id] })), ...(skl ? klapany.map((k) => ({ id: k.id, p: k.p, kl: true })) : [])].map((k) => {
      const e = k.p.map((q) => glaz(kuda(k.id, q)));
      const o = glaz(kuda(k.id, [0, 0]));
      const [u, v] = [sub(glaz(kuda(k.id, [1, 0])), o), sub(glaz(kuda(k.id, [0, 1])), o)];
      return { ...k, e, m: [u[0], u[1], v[0], v[1], o[0], o[1]], lico: u[0] * v[1] - u[1] * v[0] > 0, z: mean(e)[2] - (k.kl ? 0.5 : 0) };
    }).sort((a, b) => a.z - b.z);
    const r = ramkaOf(kuski.map((k) => k.e.map((q) => q.slice(0, 2))));
    const svg = kuski.map((k) => {
      const d = put(k.e.map((q) => q.slice(0, 2)));
      const c = `s${++ids}`;
      return k.lico && !k.kl
        ? `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})"><g transform="matrix(${k.m.map(f).join(' ')})">${art}</g></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${tolshina}" stroke-linejoin="round"/>`
        : `<path d="${d}" fill="${k.kl ? '#fff' : color ? '#eceaf2' : '#fff'}" stroke="${INK}" stroke-width="${k.kl ? tolshina * 0.7 : tolshina}" stroke-linejoin="round"/>`;
    }).join('');
    return { svg, ...r };
  };
  const vys = Math.max(...Object.values(V).map((p) => p[1])) - Math.min(...Object.values(V).map((p) => p[1]));
  return { G, N, M, klapany, ramka, vys, na, razvertka, vid, skladka };
}

/** Коробка w × h × d. vid: 'krest' — сторона за стороной столбиком, 'pyat' — столбик для длинной коробки, 'ryad' — стенки в ряд. */
export const korobka = (w, h, d, { raskroj = 'krest', ...o } = {}) => {
  const V = {};
  for (const [a, x] of [['l', -w / 2], ['p', w / 2]]) for (const [b, y] of [['v', -h / 2], ['n', h / 2]]) for (const [c, z] of [['b', d / 2], ['d', -d / 2]]) V[a + b + c] = [x, y, z];
  const F = { pered: ['lvb', 'pvb', 'pnb', 'lnb'], zad: ['lvd', 'pvd', 'pnd', 'lnd'], levo: ['lvb', 'lvd', 'lnd', 'lnb'], pravo: ['pvb', 'pvd', 'pnd', 'pnb'], verh: ['lvb', 'pvb', 'pvd', 'lvd'], niz: ['lnb', 'pnb', 'pnd', 'lnd'] };
  const derevo = {
    krest: { verh: 'pered', niz: 'pered', levo: 'pered', pravo: 'pered', zad: 'niz' },
    ryad: { pravo: 'pered', levo: 'pered', zad: 'pravo', verh: 'pered', niz: 'pered' },
    stolb: { verh: 'pered', niz: 'pered', zad: 'verh', levo: 'pered', pravo: 'pered' },
  }[raskroj];
  return telo(V, F, derevo, { nabit: { krest: 'zad', ryad: 'verh', stolb: 'pravo' }[raskroj], ...o });
};

/** Клин: треугольный кусок торта, сыра, пиццы, арбуза. b — ширина корочки, l — боковая сторона, h — высота. Остриё к зрителю. */
export const klin = (b, l, h, o = {}) => {
  const t = Math.sqrt(l * l - (b * b) / 4);
  const [y0, y1, z0, z1] = [-h / 2, h / 2, t / 2, -t / 2];
  const V = { tv: [0, y0, z0], tn: [0, y1, z0], lv: [-b / 2, y0, z1], ln: [-b / 2, y1, z1], pv: [b / 2, y0, z1], pn: [b / 2, y1, z1] };
  const F = { verh: ['tv', 'pv', 'lv'], niz: ['tn', 'pn', 'ln'], zad: ['lv', 'pv', 'pn', 'ln'], pravo: ['tv', 'pv', 'pn', 'tn'], levo: ['tv', 'lv', 'ln', 'tn'] };
  return telo(V, F, { verh: 'zad', niz: 'zad', pravo: 'zad', levo: 'zad' }, { nabit: 'levo', ...o });
};

/** Гранёный шарик из n лепестков: кольца [[радиус, высота], …] снизу вверх, снизу и сверху донышки. */
export const sharik = (n, kolca, o = {}) => {
  const V = {};
  const F = {};
  const derevo = {};
  kolca.forEach(([r, y], k) => { for (let i = 0; i < n; i++) { const a = ((i - 0.5) * 2 * Math.PI) / n; V[`${k}-${i}`] = [r * Math.sin(a), -y, r * Math.cos(a)]; } });
  const krug = (k) => Array.from({ length: n }, (_, i) => `${k}-${i}`);
  F.niz = krug(0);
  for (let k = 1; k < kolca.length; k++) for (let i = 0; i < n; i++) { F[`l${k}-${i}`] = [`${k - 1}-${i}`, `${k - 1}-${(i + 1) % n}`, `${k}-${(i + 1) % n}`, `${k}-${i}`]; derevo[`l${k}-${i}`] = k > 1 ? `l${k - 1}-${i}` : 'niz'; }
  F.verh = krug(kolca.length - 1);
  derevo.verh = `l${kolca.length - 1}-0`;
  return telo(V, F, derevo, { nabit: 'verh', ...o });
};

/** Пирамида из n граней веером: b — сторона основания, s — боковое ребро. */
export const piramida = (n, b, s, o = {}) => {
  const r = b / 2 / Math.sin(Math.PI / n);
  const h = Math.sqrt(s * s - r * r);
  const V = { t: [0, -h / 2, 0] };
  const F = { niz: [] };
  const derevo = {};
  for (let i = 0; i < n; i++) { const a = ((i - 0.5) * 2 * Math.PI) / n; V[i] = [r * Math.sin(a), h / 2, r * Math.cos(a)]; F.niz.push(i); F[`g${i}`] = ['t', i, (i + 1) % n]; }
  const k = Math.ceil(n / 2) - 1; // веер раскрываем в обе стороны от передней грани
  for (let i = 1; i <= k; i++) derevo[`g${i}`] = `g${i - 1}`;
  for (let i = n - 1; i > k; i--) derevo[`g${i}`] = `g${(i + 1) % n}`;
  derevo.niz = 'g0';
  return telo(V, F, derevo, { nabit: 'niz', ...o });
};

/** Карандаш: брусок a × a длиной l, справа остриё длиной k. */
export const karandash = (a, l, k, o = {}) => {
  const [r, x0, x1] = [a / 2, -(l + k) / 2, (l - k) / 2];
  const V = { t: [(l + k) / 2, 0, 0] };
  const ug = [['vb', -r, r], ['vd', -r, -r], ['nd', r, -r], ['nb', r, r]];
  for (const [i, y, z] of ug) { V[`0${i}`] = [x0, y, z]; V[`1${i}`] = [x1, y, z]; }
  const F = { torec: ug.map(([i]) => `0${i}`) };
  const st = { pered: ['vb', 'nb'], verh: ['vb', 'vd'], zad: ['vd', 'nd'], niz: ['nb', 'nd'] };
  const derevo = { torec: 'pered', verh: 'pered', niz: 'pered', zad: 'verh' };
  for (const [id, [p, q]] of Object.entries(st)) { F[id] = [`0${p}`, `0${q}`, `1${q}`, `1${p}`]; F[`nos-${id}`] = [`1${p}`, `1${q}`, 't']; derevo[`nos-${id}`] = id; }
  return telo(V, F, derevo, { nabit: 'torec', ...o });
};

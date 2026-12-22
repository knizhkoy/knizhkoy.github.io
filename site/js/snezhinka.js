// Снежинка из круга, сложенного в 12 слоёв. Узор задан на клине в 30°: ось А — луч, ось Б — промежуток между лучами.
// Каждая прорезь начинается от сгиба, прорези не касаются ни друг друга, ни края — поэтому снежинка всегда остаётся одним куском.
// Без внешнего вида — проверяется автотестом. Нужен и странице, и scripts/make-snezhinki.mjs.

export const R = 94;
const GR = Math.PI / 180;
const [C30, S30] = [Math.cos(30 * GR), 0.5];
const f = (v) => Number(v.toFixed(2));
export const put = (p) => `M${p.map((q) => q.map(f).join(' ')).join('L')}Z`;
const ryad = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));

/** Половинка прорези: точки [вдоль оси, вбок] от ближнего к центру конца до дальнего. l — длина, w — полуширина. */
export const FORMY = {
  romb: (l, w) => [[0, 0], [l * 0.55, w], [l, 0]],
  list: (l, w) => ryad(12, (s) => [l * s, w * Math.sin(Math.PI * s) ** 0.85]),
  kaplya: (l, w) => ryad(14, (s) => [l * s, w * 1.32 * Math.sin(Math.PI * s ** 1.5) ** 0.7 * s ** 0.35]),
  kaplyaN: (l, w) => FORMY.kaplya(l, w).map(([u, v]) => [l - u, v]).reverse(),
  krug: (l, w) => ryad(12, (s) => [(l * (1 - Math.cos(Math.PI * s))) / 2, w * Math.sin(Math.PI * s)]),
  serdce: (l, w) => ryad(18, (s) => { const t = Math.PI * (1 - s); return [(l * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 17)) / 29, w * Math.sin(t) ** 3]; }),
  strela: (l, w) => [[0, 0], [l * 0.55, w], [l, w], [l * 0.45, 0]],
  strelaN: (l, w) => [[l * 0.55, 0], [0, w], [l * 0.45, w], [l, 0]],
  tri: (l, w) => [[0, 0], [l, w], [l, 0]],
  triN: (l, w) => [[0, 0], [0, w], [l, 0]],
  elka: (l, w) => [[0, 0], [0, w * 0.22], [l * 0.13, w * 0.22], [l * 0.13, w], [l * 0.46, w * 0.36], [l * 0.42, w * 0.76], [l * 0.72, w * 0.24], [l * 0.7, w * 0.52], [l, 0]],
  zvezda: (l, w) => ryad(5, (s) => { const i = Math.round(s * 5); const k = i % 2 ? 0.46 : 1; const a = Math.PI * (1 - s); return [(l * (1 + k * Math.cos(a))) / 2, w * k * Math.sin(a)]; }),
};
/** Во сколько раз полуширина меньше длины: от и до. */
const STROJNOST = { romb: [0.32, 0.62], list: [0.24, 0.42], kaplya: [0.3, 0.46], kaplyaN: [0.3, 0.46], krug: [0.5, 0.5], serdce: [0.52, 0.56], strela: [0.6, 1], strelaN: [0.6, 1], tri: [0.42, 0.8], triN: [0.42, 0.8], elka: [0.46, 0.56], zvezda: [0.5, 0.5] };

const polyar = (p) => p.map(([k, a]) => [k * R * Math.cos(a * GR), k * R * Math.sin(a * GR)]);
/** Внешний край на клине: точки в мм от кончика луча к промежутку. g — докуда заходит вырез между лучами (доля радиуса). */
const KRAYA = {
  ostryy: (g) => polyar([[1, 0], [g, 30]]),
  lepestok: (g) => polyar(ryad(12, (s) => [g + (1 - g) * Math.cos((Math.PI / 2) * s) ** 0.75, 30 * s])),
  korona: (g) => polyar([[1, 0], [0.87, 4], [0.95, 9], [0.8, 14], [0.86, 20], [g, 30]]),
  ogonki: (g) => polyar([...ryad(8, (s) => [0.93 + 0.07 * Math.cos(Math.PI * s), 9 * s]).slice(0, 7), [0.8, 10], ...ryad(8, (s) => [0.8 + 0.09 * Math.sin(Math.PI * s), 10 + 11 * s]).slice(1, 8), [g, 30]]),
  zubcy: (g) => polyar([[1, 0], [0.86, 7.5], [0.97, 15], [0.86, 22.5], [g, 30]]),
  oval: (g) => polyar([[1, 0], [0.99, 5], ...ryad(8, (s) => [0.97 - (0.97 - g) * s ** 1.6, 8 + 22 * s])]),
  listya: (g) => polyar([[1, 0], [0.92, 3.6], [0.8, 2.6], [0.88, 11], [0.8, 13], [0.68, 5], [0.77, 17], [0.68, 20], [0.54, 9], [g, 30]]),
  /** Кристалл: s — полуширина луча, t — полуширина веточек, vetki — [откуда растёт, длина] от кончика к центру. */
  kristall: (g, s, t, ...vetki) => {
    const p = [[1, 0], [1 - 1.5 * s, s]];
    for (const [u, l] of vetki) {
      const vetka = (d, storona) => [u + S30 * d + C30 * t * storona, C30 * d - S30 * t * storona];
      p.push(vetka((s + S30 * t) / C30, 1), vetka(l, 1), [u + S30 * (l + 1.4 * t), C30 * (l + 1.4 * t)], vetka(l, -1), vetka((s - S30 * t) / C30, -1));
    }
    return [...p, [g * C30, s], [g * C30, g * S30]].map((q) => q.map((v) => v * R));
  },
  /** На кончиках лучей — сердечки, звёзды или ёлочки: форма, длина и полуширина в мм; s — полуширина луча. */
  konchik: (g, s, forma, l, w) => {
    const p = FORMY[forma](l, w).map(([u, v]) => [R - l + u, v]).reverse();
    let i = p.length - 1;
    while (i && p[i][1] <= s) i--;
    const [a, b] = [p[i], p[i + 1]];
    return [...p.slice(0, i + 1), [a[0] + ((b[0] - a[0]) * (a[1] - s)) / (a[1] - b[1]), s], [g * R * C30, s], [g * R * C30, g * R * S30]];
  },
};

/** Прорезь на оси целиком: форма, расстояние от центра, длина, полуширина. */
const polovinka = ([forma, r, l, w]) => FORMY[forma](l, w).map(([u, v]) => [r + u, Math.max(0, v)]);
const celikom = (p) => [...p, ...p.slice().reverse().filter(([, v]) => v > 0.001).map(([u, v]) => [u, -v])];
const povorot = (p, a) => p.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
/** С оси Б — в клин: отразить относительно биссектрисы. */
const sOsiB = (p) => p.map(([x, y]) => [x * C30 + y * S30, x * S30 - y * C30]);

/** Снежинка целиком и её клин. u: { kray: [вид, …числа], a: [прорези на луче], b: [прорези между лучами], centr: [звезда или круг, радиус] } */
export function snezhinka({ kray, a = [], b = [], centr }) {
  const k = KRAYA[kray[0]](...kray.slice(1));
  const zerkalo = ([x, y]) => [x, -y];
  const vneshniy = Array.from({ length: 6 }, (_, i) => povorot([...k.slice(1).reverse().map(zerkalo), k[0], ...k.slice(1, -1)], i * 60 * GR)).flat();
  const [naA, naB] = [a, b].map((s) => s.map(polovinka));
  const dyry = Array.from({ length: 6 }, (_, i) => [...naA.map((p) => povorot(celikom(p), i * 60 * GR)), ...naB.map((p) => povorot(celikom(p), (i * 60 + 30) * GR))]).flat();
  const c = !centr ? [] : centr[0] === 'zvezda' ? [[centr[1], 0], [centr[1] * 0.55 * C30, centr[1] * 0.55 * S30]] : ryad(3, (s) => [centr[1] * Math.cos(30 * s * GR), centr[1] * Math.sin(30 * s * GR)]);
  if (centr) dyry.push(Array.from({ length: 6 }, (_, i) => povorot([...c.slice(1).reverse().map(zerkalo), ...c.slice(0, -1)], i * 60 * GR)).flat());
  const klin = { kray: [[0, 0], ...k], prorezi: [...naA, ...naB.map(sOsiB), ...(centr ? [[[0, 0], ...c]] : [])] };
  return { vneshniy, dyry, klin };
}

const vnutri = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const chasto = (p, shag = 1.6) => p.slice(0, -1).flatMap(([x, y], i) => { const [X, Y] = p[i + 1]; const n = Math.max(1, Math.ceil(Math.hypot(X - x, Y - y) / shag)); return Array.from({ length: n }, (_, q) => [x + ((X - x) * q) / n, y + ((Y - y) * q) / n]); }).concat([p.at(-1)]);
const ploshad = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [X, Y] = p[(i + 1) % p.length]; return s + x * Y - X * y; }, 0)) / 2;
/** Сколько бумаги вырезано, доля круга. */
export const vyrezano = ({ klin }) => 1 - (ploshad(klin.kray) - klin.prorezi.reduce((s, p) => s + ploshad(p), 0)) / ((Math.PI * R * R) / 12);

export const GOLUBOY = '#bcd9f2';
export const SINIY = '#2f6db5';
/** Лист А4 «сложи и вырежи» в миллиметрах: { risunok: [{ d, fill, stroke, w, dash }], nadpisi: [{ t, x, y, size, cls }] } — одинаковый для готовых PDF и для своей снежинки в браузере. */
export function listSlozhi(u) {
  const s = snezhinka(u);
  const risunok = [];
  const ris = (d, fill, stroke, w, dash) => risunok.push({ d, fill, stroke, w, dash });
  const luch = (x, y, r, g) => [x + r * Math.cos(g * GR), y + r * Math.sin(g * GR)];
  const okr = (x, y, r) => `M${f(x - r)} ${y}A${r} ${r} 0 1 1 ${f(x + r)} ${y}A${r} ${r} 0 1 1 ${f(x - r)} ${y}Z`;
  const sektor = (x, y, r, a0, a1) => `M${x} ${y}L${luch(x, y, r, a0).map(f).join(' ')}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${luch(x, y, r, a1).map(f).join(' ')}Z`;
  const liniya = (x, y, r, g) => `M${x} ${y}L${luch(x, y, r, g).map(f).join(' ')}`;
  /** Клин с узором: вершина в (x, y), луч снежинки вниз, промежуток — правее на 30°. */
  const klin = (x, y, r, w, vyrezan) => {
    const m = (p) => p.map(([a, b]) => [x + (b * r) / R, y + (a * r) / R]);
    const nezamknuto = (p) => put(m(p)).slice(0, -1);
    if (!vyrezan) ris(sektor(x, y, r, 60, 90), GOLUBOY);
    ris(put(m(s.klin.kray)), '#ffffff');
    s.klin.prorezi.forEach((p) => ris(put(m(p)), GOLUBOY));
    s.klin.prorezi.forEach((p, i) => ris(nezamknuto(u.centr && i === s.klin.prorezi.length - 1 ? p.slice(1) : p), undefined, '#444444', w));
    ris(nezamknuto(vyrezan ? s.klin.kray : s.klin.kray.slice(1)) + (vyrezan ? 'Z' : ''), undefined, '#444444', w);
  };
  const [X, Y] = [105, 103];
  klin(X, Y, R, 0.35);
  ris(okr(X, Y, R), undefined, '#444444', 0.45);
  [0, 180, 60, 120, 90].forEach((g) => ris(liniya(X, Y, R, g), undefined, SINIY, 0.35, [3, 2]));
  // готовая снежинка
  const cel = (x, y, r) => { const m = (p) => put(p.map(([a, b]) => [x + (b * r) / R, y + (a * r) / R])); ris(m(s.vneshniy), '#ffffff'); s.dyry.forEach((p) => ris(m(p), SINIY)); };
  ris('M18 212H78A4 4 0 0 1 82 216V276A4 4 0 0 1 78 280H18A4 4 0 0 1 14 276V216A4 4 0 0 1 18 212Z', SINIY);
  cel(48, 246, 31);
  // как сложить
  const yach = (i) => [110 + (i % 3) * 37, 214 + Math.floor(i / 3) * 40];
  const tonko = (d) => ris(d, undefined, '#444444', 0.3);
  const sgib = (d) => ris(d, undefined, SINIY, 0.3, [1.2, 0.9]);
  const shagi = [
    ([x, y]) => { klin(x, y + 12, 12, 0.2); tonko(okr(x, y + 12, 12)); sgib(`M${x - 12} ${y + 12}H${x + 12}`); },
    ([x, y]) => { klin(x, y + 4, 17, 0.2); tonko(sektor(x, y + 4, 17, 0, 180)); [60, 120].forEach((g) => sgib(liniya(x, y + 4, 17, g))); },
    ([x, y]) => { klin(x, y, 24, 0.2); tonko(sektor(x, y, 24, 60, 120)); sgib(liniya(x, y, 24, 90)); },
    ([x, y]) => { klin(x - 6, y, 24, 0.2); tonko(sektor(x - 6, y, 24, 60, 90)); },
    ([x, y]) => klin(x - 6, y, 24, 0.25, true),
    ([x, y]) => { ris(okr(x, y + 12, 13), SINIY); cel(x, y + 12, 12); },
  ];
  shagi.forEach((risuj, i) => risuj(yach(i)));
  const slova = [['1. Вырежьте круг'], ['2. Отогните верх', 'назад по линии 1'], ['3. Отогните края', 'назад по линиям 2'], ['4. Сложите пополам', 'по линии 3'], ['5. Вырежьте', 'закрашенное'], ['6. Разверните']];
  const nadpisi = [
    ...slova.flatMap((l, i) => l.map((t, j) => { const [x, y] = yach(i); return { t, x, y: y + 29.5 + j * 3.9, size: 3.5, cls: 'k' }; })),
    { t: '1', x: X - R + 9, y: Y - 2, size: 5, cls: 'b' }, { t: '1', x: X + R - 9, y: Y - 2, size: 5, cls: 'b' },
    { t: '2', x: X - 45, y: Y + 67, size: 5, cls: 'b' }, { t: '2', x: X + 45, y: Y + 67, size: 5, cls: 'b' }, { t: '3', x: X - 4, y: Y + 84, size: 5, cls: 'b' },
  ];
  return { risunok, nadpisi };
}

export const UROVNI = {
  prostaya: { title: 'Простая', zazor: 8, dliny: [38, 17], shtuk: 4, popytok: 50, dolya: [0.36, 0.62], krai: ['ostryy', 'lepestok', 'oval', 'zubcy', 'lepestok'] },
  srednyaya: { title: 'Красивая', zazor: 5, dliny: [34, 11], shtuk: 7, popytok: 110, dolya: [0.5, 0.7], krai: ['korona', 'ogonki', 'listya', 'kristall', 'ostryy', 'lepestok', 'kristall'] },
  azhurnaya: { title: 'Ажурная', zazor: 3.6, dliny: [30, 7], shtuk: 14, popytok: 220, dolya: [0.58, 0.76], krai: ['kristall', 'korona', 'ogonki', 'kristall', 'listya', 'oval'] },
};
const NABORY = [['romb', 'kaplya'], ['tri', 'romb', 'strela'], ['kaplya', 'krug', 'list'], ['romb', 'triN', 'strelaN'], ['list', 'romb', 'kaplyaN'], ['serdce', 'kaplya'], ['strela', 'romb', 'krug'], ['tri', 'triN'], ['zvezda', 'romb', 'list'], ['kaplyaN', 'krug', 'strelaN']];

/** Случайная снежинка: rnd — числа от 0 до 1, uroven — ключ из UROVNI, tema — форма, которая обязательно будет крупной. */
export function pridumaj(rnd, uroven, tema) {
  const U = UROVNI[uroven];
  const ot = (a, b) => a + (b - a) * rnd();
  const iz = (l) => l[Math.floor(rnd() * l.length)];
  const D = (v, n = 1) => Number(v.toFixed(n));
  const okr = (l) => l.map((v) => (typeof v === 'number' ? D(v, 3) : Array.isArray(v) ? okr(v) : v));
  const novyjKray = (vid) => okr({
    ostryy: () => [vid, ot(0.56, 0.74)],
    lepestok: () => [vid, ot(0.62, 0.8)],
    korona: () => [vid, ot(0.56, 0.7)],
    ogonki: () => [vid, ot(0.6, 0.73)],
    zubcy: () => [vid, 0.97],
    oval: () => [vid, ot(0.68, 0.82)],
    listya: () => [vid, ot(0.42, 0.56)],
    kristall: () => { const [s, t] = [ot(0.05, 0.085), ot(0.036, 0.052)]; const u = ot(0.7, 0.79); const v = u - ot(0.2, 0.26); return [vid, v - ot(0.02, 0.09), s, t, [u, ot(0.13, 0.24)], [v, ot(0.2, 0.36)]]; },
    konchik: () => { const l = ot(30, 38); return [vid, ot(0.55, 0.62), ot(4.5, 6.5), tema, l, l * STROJNOST[tema][1]]; },
  }[vid]());
  for (;;) {
    const kray = novyjKray(tema && rnd() < 0.5 ? 'konchik' : iz(U.krai));
    const k = KRAYA[kray[0]](...kray.slice(1));
    if (k.slice(0, -1).some(([x, y]) => x * S30 - y * C30 < U.zazor * 0.42)) continue; // веточки соседних лучей не должны слипнуться
    const granica = chasto(k);
    const mnogoug = [[0, 0], ...k];
    const centr = rnd() < 0.6 ? [iz(['zvezda', 'krug']), D(ot(U.zazor * 0.9, U.zazor * 0.9 + 4))] : undefined;
    const ot0 = centr ? centr[1] + U.zazor * 0.8 : U.zazor * 1.7;
    const est = [];
    const vyhod = { a: [], b: [] };
    const goditsya = (os, m) => {
      const p = chasto(polovinka(m));
      if (m[1] < ot0 || p.some(([x, y]) => x * S30 - y * C30 < U.zazor * 0.5)) return null;
      const q = os === 'a' ? p : sOsiB(p);
      if (q.some(([x, y]) => !vnutri(mnogoug, x, Math.max(y, 0.01)) && !(os === 'b' && Math.abs(x * S30 - y * C30) < 0.01 && Math.hypot(x, y) < Math.hypot(...k.at(-1))))) return null;
      const blizko = (list) => list.some(([X, Y]) => q.some(([x, y]) => (x - X) ** 2 + (y - Y) ** 2 < U.zazor ** 2));
      if (blizko(granica) || est.some((e) => blizko(e.tochki) || vnutri(e.zamknuto, ...q[Math.floor(q.length / 2)]))) return null;
      return q;
    };
    const nabor = tema ? [tema, ...iz(NABORY)] : iz(NABORY);
    for (let i = 0; i < U.popytok && est.length < U.shtuk; i++) {
      const forma = tema && i < 14 && !est.length ? tema : iz(nabor);
      const os = rnd() < 0.5 ? 'a' : 'b';
      const s = (i / U.popytok) ** 0.8;
      let l = (U.dliny[0] * (1 - s) + U.dliny[1] * s) * ot(0.85, 1.1);
      const h = ot(...STROJNOST[forma]);
      let m = [forma, ot(ot0, R - l - 3), l, l * h];
      let q = goditsya(os, m);
      if (!q) continue;
      for (let n = 0; n < 9; n++) { // подрастить, пока хватает места: так перемычки получаются ровными
        l *= 1.07;
        const bolshe = [forma, m[1] - l * 0.033, l, l * h];
        const Q = l < U.dliny[0] * 1.25 && goditsya(os, bolshe);
        if (!Q) break;
        [m, q] = [bolshe, Q];
      }
      est.push({ tochki: q, zamknuto: q });
      vyhod[os].push(m.map((v) => (typeof v === 'number' ? D(v) : v)));
    }
    const u = { kray, a: vyhod.a, b: vyhod.b, ...(centr && { centr }) };
    if (tema && ![...u.a, ...u.b].some((m) => m[0] === tema && m[2] > 15) && kray[0] !== 'konchik') continue;
    const dolya = vyrezano(snezhinka(u));
    if (u.a.length && u.b.length && dolya >= U.dolya[0] && dolya <= U.dolya[1]) return u;
  }
}

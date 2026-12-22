// Цветок из лепестков: сколько их, какой формы, какого размера и в сколько слоёв. Один расчёт для страницы, PDF и готовых шаблонов (мм).
// Фигуры на листе — { d, x, y, k, fill, stroke, lw }, как у букв: их рисуют vSvg из nadpis.js и figury-pdf.js.

export const FORMY = { kruglye: 'Круглые', uzkie: 'Как у ромашки', ostrye: 'Острые', serdechkom: 'Сердечком', volnistye: 'Волнистые' };
export const CVETA = {
  rozovyy: ['Розовый', '#ff9cc0', '#d9447f'], krasnyy: ['Красный', '#f0544f', '#b3262b'], zheltyy: ['Жёлтый', '#ffd23f', '#c79500'], belyy: ['Белый', '#ffffff', '#6d7f92'],
  oranzhevyy: ['Оранжевый', '#ff9f43', '#c96a10'], goluboy: ['Голубой', '#7cc4f5', '#2f7db5'], siniy: ['Синий', '#4f7de0', '#274a9c'], fioletovyy: ['Фиолетовый', '#a97be0', '#6a3fa8'],
};
export const VIDY = { kontur: 'Только контур', chb: 'Раскраска', cvet: 'Цветной' };

const PI = Math.PI;
/** Правый край лепестка от основания к кончику: [полуширина, высота], обе от 0 до 1. c — где он шире всего, b — ширина у основания. */
const telo = (c, b, verh, n = 12) => [...Array.from({ length: 8 }, (_, i) => { const t = i / 8; return [b + (1 - b) * Math.sin((PI / 2) * t), c * t]; }), ...Array.from({ length: n + 1 }, (_, i) => verh(i / n, c))];
const duga = (t, c) => [Math.cos((PI / 2) * t), c + (1 - c) * Math.sin((PI / 2) * t)];
const KRAY = {
  kruglye: telo(0.6, 0.3, duga),
  uzkie: telo(0.78, 0.5, duga),
  ostrye: telo(0.46, 0.3, (t, c) => [1 - t ** 1.7, c + (1 - c) * t]),
  serdechkom: telo(0.62, 0.26, (t, c) => { const u = PI * t; return [0.5 + 0.5 * Math.cos(u), t < 0.5 ? c + (1 - c) * Math.sin(u) : 0.82 + 0.18 * Math.sin(u)]; }, 18),
  volnistye: telo(0.6, 0.3, (t, c) => { const u = (PI / 2) * t; const r = 0.95 + 0.05 * Math.cos(8 * (PI / 2 - u)); return [r * Math.cos(u), c + (1 - c) * r * Math.sin(u)]; }, 28),
  zubchatye: telo(0.82, 0.2, (t) => [1 - t, t === 0 || t === 1 ? 1 : 0.8 + 0.2 * Math.abs(Math.cos((3 * PI * t) / 2))], 12),
};
const SHIRE = { kruglye: 0.6, uzkie: 0.78, ostrye: 0.46, serdechkom: 0.62, volnistye: 0.6, zubchatye: 0.82 };
/** Во сколько раз лепесток шире своего места в венчике: круглые перекрываются, узкие стоят порознь. */
const PLOTNO = { kruglye: 1.08, uzkie: 0.94, ostrye: 1.05, serdechkom: 1.02, volnistye: 1.12, zubchatye: 0.98 };

/** Лепесток точками: основание в (0, 0), кончик в (0, -L). */
export const lepestok = (forma, L, W) => { const p = KRAY[forma].map(([w, h]) => [(w * W) / 2, -h * L]); return [...p, ...p.filter(([x]) => x > 0.001).map(([x, y]) => [-x, y]).reverse()]; };
export const povorot = (p, grad) => { const [c, s] = [Math.cos((grad * PI) / 180), Math.sin((grad * PI) / 180)]; return p.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
/** Венчик: n лепестков по кругу. R — до кончика, r0 — откуда растут, W — ширина лепестка. */
export const venchik = ({ n, forma, R, r0 = 0, W, a0 = 0 }) => {
  const shire = r0 + (R - r0) * SHIRE[forma];
  const w = W ?? Math.min(2 * shire * Math.sin(PI / n) * PLOTNO[forma], R * 1.15);
  return Array.from({ length: n }, (_, i) => povorot(lepestok(forma, R - r0, w).map(([x, y]) => [x, y - r0]), a0 + (i * 360) / n));
};
const f = (n) => Math.round(n * 100) / 100;
export const put = (p) => `M${p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;
const KRUG = put(Array.from({ length: 40 }, (_, i) => [Math.cos((i * PI) / 20), Math.sin((i * PI) / 20)]));
/** Радиусы слоёв и серединки в долях: чем выше слой, тем он меньше. */
const SLOI = { 1: [1], 2: [1, 0.7], 3: [1, 0.76, 0.52], 4: [1, 0.79, 0.58, 0.38] };
const SEREDINA = 0.24;

const [W, H, POLE, ZAZOR] = [210, 297, 9, 4];
/**
 * Сколько цветков встанет на листы А4. D — ширина цветка в мм. Один слой — лист заполняется одинаковыми цветками;
 * несколько слоёв — на листе все слои по отдельности и серединка, их склеивают стопкой.
 */
export function razlozhit({ n = 6, forma = 'kruglye', D = 80, sloyov = 1 } = {}) {
  const lepestki = venchik({ n, forma, R: 50, r0: 0 });
  // Слой с нечётным номером повёрнут: лепестки ложатся в промежутки нижнего
  const sloy = (r, i) => ({ r, a: i % 2 ? 180 / n : 0 });
  const na = (chto) => ({ W, H, cvetki: chto });
  if (sloyov === 1) {
    const [kol, ryadov] = [W, H - 5].map((v) => Math.max(1, Math.floor((v - 2 * POLE + ZAZOR) / (D + ZAZOR))));
    const [sx, sy] = [(W - 2 * POLE) / kol, (H - 5 - 2 * POLE) / ryadov];
    return { lepestki, listy: [na(Array.from({ length: kol * ryadov }, (_, i) => ({ x: POLE + sx * ((i % kol) + 0.5), y: POLE + sy * (Math.floor(i / kol) + 0.5), ...sloy(D / 2, 0), serdce: true })))], shtuk: kol * ryadov };
  }
  const kuski = [...SLOI[sloyov].map((q, i) => ({ ...sloy((D / 2) * q, i), serdce: false })), { r: (D / 2) * SEREDINA, a: 0, seredina: true }];
  /** Полки: крупное вперёд, каждый кусок — на первую полку, где ему хватает места. */
  const polki = (m) => {
    const p = [];
    for (const q of Array.from({ length: m }, () => kuski).flat().sort((u, v) => v.r - u.r)) {
      const d = q.r * 2;
      const na = p.find((s) => s.w + d <= W - 2 * POLE + 0.01) ?? p[p.push({ w: 0, h: d, q: [] }) - 1];
      na.q.push({ ...q, x: POLE + na.w + q.r });
      na.w += d + ZAZOR;
    }
    return p;
  };
  const VYSOTA = H - 5 - 2 * POLE;
  const vlezet = (p) => p.reduce((n, s) => n + s.h + ZAZOR, -ZAZOR) <= VYSOTA + 0.01;
  // На листе всегда полные наборы: столько цветков, сколько поместится; не помещается и один — листов будет несколько
  let shtuk = 1;
  while (shtuk < 40 && vlezet(polki(shtuk + 1))) shtuk++;
  const listy = [];
  for (const p of polki(shtuk)) {
    const l = listy.find((q) => q.y + p.h <= VYSOTA + 0.01) ?? listy[listy.push({ y: 0, cvetki: [] }) - 1];
    l.cvetki.push(...p.q.map((q) => ({ ...q, y: POLE + l.y + q.r })));
    l.y += p.h + ZAZOR;
  }
  return { lepestki, listy: listy.map((l) => na(l.cvetki)), shtuk };
}

/** Готовый цветок для картинки «так получится»: слои друг на друге, рамка 100 × 100. */
export const sobrannyy = ({ n, sloyov }) => ({ W: 100, H: 100, cvetki: SLOI[sloyov].map((q, i) => ({ x: 50, y: 50, r: 47 * q, a: i % 2 ? 180 / n : 0, serdce: i === sloyov - 1 })) });

/** Что нарисовать на листе. */
export function figury({ cvetki }, lepestki, { vid = 'kontur', cvet = 'rozovyy' } = {}) {
  const [, svet, tem] = CVETA[cvet];
  const zhel = cvet === 'zheltyy' ? ['#ff9f43', '#c96a10'] : ['#ffd23f', '#c79500'];
  const chto = [];
  for (const { x, y, r, a, serdce, seredina } of cvetki) {
    const krug = (rr, o) => ({ d: KRUG, x, y, k: rr, ...o });
    const lw = Math.max(0.35, Math.min(0.8, r / 60));
    if (seredina) { chto.push(krug(r, vid === 'cvet' ? { fill: zhel[0], stroke: zhel[1], lw } : { fill: '#ffffff', stroke: '#222222', lw })); continue; }
    const k = r / 50;
    const put1 = lepestki.map((p) => ({ d: put(povorot(p, a)), x, y, k }));
    const disk = krug(r * SEREDINA, {});
    // Внешний край: сначала всё толстой линией, потом заливка поверх
    const kray = vid === 'cvet' ? tem : '#222222';
    chto.push(...[...put1, disk].map((q) => ({ ...q, fill: kray, stroke: kray, lw: lw * 2 })));
    if (vid === 'kontur') { chto.push(...[...put1, disk].map((q) => ({ ...q, fill: '#ffffff' }))); continue; }
    const zal = vid === 'cvet' ? svet : '#ffffff';
    chto.push(...put1.map((q) => ({ ...q, fill: zal, stroke: kray, lw: lw * 0.7 })));
    chto.push({ ...disk, ...(serdce ? { fill: vid === 'cvet' ? zhel[0] : '#ffffff', stroke: vid === 'cvet' ? zhel[1] : kray, lw } : { fill: zal }) });
  }
  return chto;
}

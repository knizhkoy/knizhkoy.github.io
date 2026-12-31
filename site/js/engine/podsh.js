// Листы А4 страницы «Подготовка к школе»: одни и те же для готовых PDF и для конструктора.
// Лист – { parts: [{ d, m, fill, stroke, lw } | { t, x, y, size, … }], pics: [{ k, x, y, w }], data }.
// Картинки лежат под линиями, поэтому всё, что рисуется поверх картинки, – без заливки.
import { shirina } from './shirina.js';
import {
  DIKIE, DNI, DOMASHNIE, DOROGA, FRUKTY, GOTOVNOST_RAZDELY, LISHNEE, MESTA, mesto, OVOSHCHI, PARY, PERVYE,
  PERVYE_BUKVY, PLAN_8_NEDEL, RYAD_KARTINKI, RYADY, SEZONY, SLOGOVYE, slogov, SLOVA, TVERDYE, ZADACHI,
} from './podsh-slova.js';

export const OTV = '#b30062';
const SIN = '#2563b8';
const ZEL = '#1d8a45';
const KRAS = '#d6343a';
const SERY = '#8a8f98';

export const sklonenie = (n, [one, few, many]) => {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return `${n} ${many}`;
  if (b === 1) return `${n} ${one}`;
  if (b >= 2 && b <= 4) return `${n} ${few}`;
  return `${n} ${many}`;
};

/** Генератор случайных чисел по номеру: один номер – один и тот же лист. */
export const sdelatPartiyu = (seed = 1) => {
  let s = (Math.abs(Math.floor(Number(seed) || 1)) * 2654435761) >>> 0;
  if (!s) s = 123456789;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min, max) => min + Math.floor(next() * (max - min + 1));
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  return { next, int, shuffle, pick: (a) => a[Math.floor(next() * a.length)], some: (a, n) => shuffle(a).slice(0, n) };
};

/* ---------- линии ---------- */
const r2 = (n) => Math.round(n * 100) / 100;
const path = (d, o = {}) => ({ d, m: [0, 0, 1], fill: o.fill ?? 'none', ...(o.stroke === null ? {} : { stroke: o.stroke ?? '#222222', lw: o.lw ?? 0.5 }) });
const poly = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r2(x)} ${r2(y)}`).join('');
const ovalD = (cx, cy, rx, ry = rx) => {
  const kx = rx * 0.5523;
  const ky = ry * 0.5523;
  const n = r2;
  return `M${n(cx - rx)} ${n(cy)}C${n(cx - rx)} ${n(cy - ky)} ${n(cx - kx)} ${n(cy - ry)} ${n(cx)} ${n(cy - ry)}C${n(cx + kx)} ${n(cy - ry)} ${n(cx + rx)} ${n(cy - ky)} ${n(cx + rx)} ${n(cy)}C${n(cx + rx)} ${n(cy + ky)} ${n(cx + kx)} ${n(cy + ry)} ${n(cx)} ${n(cy + ry)}C${n(cx - kx)} ${n(cy + ry)} ${n(cx - rx)} ${n(cy + ky)} ${n(cx - rx)} ${n(cy)}Z`;
};
const rectD = (x, y, w, h) => `M${r2(x)} ${r2(y)}H${r2(x + w)}V${r2(y + h)}H${r2(x)}Z`;
const starPts = (cx, cy, R, r = R * 0.45) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5;
  const q = i % 2 ? r : R;
  return [cx + q * Math.cos(a), cy + q * Math.sin(a)];
});
/** Ломаная пунктиром: черта dash, пробел gap. */
export const dashD = (pts, dash = 2.2, gap = 2) => {
  let d = '';
  let on = true;
  let left = dash;
  let [x, y] = pts[0];
  let pen = false;
  for (const [nx, ny] of pts.slice(1)) {
    let len = Math.hypot(nx - x, ny - y);
    while (len > 0) {
      const step = Math.min(len, left);
      const px = x + ((nx - x) * step) / len;
      const py = y + ((ny - y) * step) / len;
      if (on) {
        if (!pen) d += `M${r2(x)} ${r2(y)}`;
        d += `L${r2(px)} ${r2(py)}`;
        pen = true;
      }
      x = px; y = py; len -= step; left -= step;
      if (left <= 1e-6) { on = !on; left = on ? dash : gap; pen = false; }
    }
  }
  return d;
};

/* ---------- лист ---------- */
const razbit = (t, w, size, zhirno) => {
  const out = [''];
  for (const s of String(t).split(' ')) {
    const p = `${out.at(-1)} ${s}`.trim();
    if (out.at(-1) && shirina(p, size, zhirno) > w) out.push(s);
    else out[out.length - 1] = p;
  }
  return out;
};

function holst(title, sub, cvet, otv, { podval = true } = {}) {
  const parts = [];
  const pics = [];
  const H = {
    parts,
    pics,
    add: (...p) => parts.push(...p),
    text: (t, x, y, size = 5.2, o = {}) => parts.push({ t: String(t), x, y, size, ...o }),
    levo: (t, x, y, size = 5.2, o = {}) => parts.push({ t: String(t), x, y, size, sleva: true, ...o }),
    abzac(t, x, y, w, size = 5.2, o = {}) {
      const st = razbit(t, w, size, o.zhirno);
      st.forEach((s, i) => H.levo(s, x, y + i * size * 1.35, size, o));
      return y + st.length * size * 1.35;
    },
    line: (x1, y1, x2, y2, o = {}) => parts.push(path(`M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}`, o)),
    box: (x, y, w, h, o = {}) => parts.push(path(rectD(x, y, w, h), o)),
    oval: (cx, cy, rx, ry, o = {}) => parts.push(path(ovalD(cx, cy, rx, ry), o)),
    krug: (cx, cy, r, o = {}) => parts.push(path(ovalD(cx, cy, r), o)),
    poly: (pts, o = {}, close = false) => parts.push(path(poly(pts) + (close ? 'Z' : ''), o)),
    path: (d, o = {}) => parts.push(path(d, o)),
    pic: (k, x, y, w) => pics.push({ k, x: r2(x), y: r2(y), w: r2(w) }),
  };
  H.box(7, 6, 196, 276, { stroke: cvet, lw: 1 });
  const nazv = otv ? `${title.replace(/\?$/, '')}: ответы` : title;
  H.text(nazv, 105, 18, Math.min(8, (8 * 182) / shirina(nazv, 8, true)), { c: cvet });
  const st = razbit(otv ? 'подсказка для взрослого' : sub, 184, 5.2);
  st.forEach((s, i) => H.text(s, 105, 26 + i * 6.4, 5.2));
  if (!otv) {
    H.levo('Имя:', 14, 41, 5, { zhirno: true });
    H.line(27, 42, 110, 42, { stroke: SERY, lw: 0.3 });
  }
  if (podval && !otv) {
    H.levo('Раскрась звёздочку, когда закончишь.', 14, 279, 5, { c: '#444444' });
    H.poly(starPts(189, 275.5, 6), { lw: 0.5 }, true);
  }
  return H;
}
/** Пунктирные точки – откуда вести линию. */
const tochka = (H, x, y) => H.krug(x, y, 1.6, { fill: '#222222', stroke: null });
const obvesti = (H, cx, cy, rx, ry = rx) => H.oval(cx, cy, rx, ry, { stroke: OTV, lw: 1.3 });
const kletka = (H, x, y, w, h, o = {}) => H.box(x, y, w, h, { stroke: '#b9bec6', lw: 0.4, ...o });
/** Группа одинаковых картинок по пять в ряд внутри поля w × h, по центру. */
function gruppa(H, k, n, x, y, w, h, max = 24) {
  const vRyad = n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 5;
  const ryadov = Math.ceil(n / vRyad);
  const s = Math.min(max, w / vRyad, h / ryadov);
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / vRyad);
    const v = r === ryadov - 1 ? n - r * vRyad : vRyad;
    H.pic(k, x + (w - v * s) / 2 + (i % vRyad) * s, y + (h - ryadov * s) / 2 + r * s, s);
  }
}

/* ======================= СЧЁТ ======================= */
const SCHETNYE = ['yabloko', 'grusha', 'morkov', 'myach', 'klubnika', 'koshka', 'babochka', 'utka', 'limon', 'zayac', 'muhomor', 'apelsin'];
const max5 = (age) => (age === '6-7' ? 10 : 6);

function pereschitay(rng, age) {
  const nums = age === '6-7' ? rng.some([4, 5, 6, 7, 8, 9, 10], 5) : rng.some([2, 3, 4, 5, 6], 5);
  const ids = rng.some(SCHETNYE, 5);
  return (otv) => {
    const H = holst('Посчитай и запиши', 'Посчитай картинки в каждом ряду и запиши число в окошко.', SIN, otv);
    nums.forEach((n, i) => {
      const y = 47 + i * 45;
      for (let j = 0; j < n; j++) {
        const s = n <= 6 ? 24.5 : 21;
        const vRyad = n <= 6 ? 6 : 5;
        const ryadov = Math.ceil(n / vRyad);
        H.pic(ids[i], 13 + (j % vRyad) * (s + 0.8), y + (42 - ryadov * s) / 2 + Math.floor(j / vRyad) * s, s);
      }
      H.box(168, y + 8, 28, 28, { lw: 0.7 });
      if (otv) H.text(n, 182, y + 28, 16, { c: OTV });
      if (i) H.line(14, y - 1.5, 196, y - 1.5, { stroke: '#d5d9df', lw: 0.3 });
    });
    H.data = { nums };
    return H;
  };
}

function soedini(rng, age) {
  const left = age === '6-7' ? rng.some([4, 5, 6, 7, 8, 9, 10], 5) : rng.some([2, 3, 4, 5, 6], 5);
  let right = rng.shuffle(left);
  if (right.every((v, i) => v === left[i])) right = [...right.slice(1), right[0]];
  const ids = rng.some(SCHETNYE, 5);
  return (otv) => {
    const H = holst('Соедини с числом', 'Посчитай картинки и проведи линию к нужному числу.', SIN, otv);
    left.forEach((n, i) => {
      const y = 47 + i * 45;
      kletka(H, 13, y, 108, 41);
      gruppa(H, ids[i], n, 15, y + 1, 104, 39, 20);
      tochka(H, 127, y + 20.5);
      H.krug(177, y + 20.5, 16, { lw: 0.8 });
      H.text(right[i], 177, y + 26, 15);
      tochka(H, 155, y + 20.5);
      if (otv) H.line(127, y + 20.5, 155, 47 + right.indexOf(n) * 45 + 20.5, { stroke: OTV, lw: 1.1 });
    });
    H.data = { left, right };
    return H;
  };
}

function bolshe(rng, age) {
  const m = age === '6-7' ? 10 : 5;
  const pairs = Array.from({ length: 4 }, () => {
    const a = rng.int(2, m);
    let b = rng.int(2, m - 1);
    if (b >= a) b += 1;
    return [a, b];
  });
  const eq = rng.int(0, 3);
  pairs[eq][1] = pairs[eq][0];
  const ids = rng.some(SCHETNYE, 4);
  const znaki = age === '6-7';
  return (otv) => {
    const H = holst('Где больше?', znaki ? 'Сравни и поставь в окошко знак: больше (>), меньше (<) или равно (=).' : 'Обведи рамку, где картинок больше. Если их поровну, поставь в кружке знак =.', SIN, otv);
    pairs.forEach(([a, b], i) => {
      const y = 48 + i * 56;
      kletka(H, 13, y, 76, 50);
      kletka(H, 121, y, 76, 50);
      gruppa(H, ids[i], a, 16, y + 2, 70, 46, 22);
      gruppa(H, ids[i], b, 124, y + 2, 70, 46, 22);
      if (znaki) H.box(94, y + 14, 22, 22, { lw: 0.7 });
      else H.krug(105, y + 25, 11, { lw: 0.7 });
      if (!otv) return;
      const z = a > b ? '>' : a < b ? '<' : '=';
      if (znaki || z === '=') H.text(z, 105, y + 30, 14, { c: OTV });
      if (!znaki && z !== '=') H.box(z === '>' ? 11 : 119, y - 2, 80, 54, { stroke: OTV, lw: 1.3 });
    });
    H.data = { pairs };
    return H;
  };
}

function sosedi(rng, age) {
  const m = max5(age);
  const vse = Array.from({ length: m - 2 }, (_, i) => i + 2);
  const nums = [...rng.shuffle(vse), ...rng.shuffle(vse)].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4);
  while (nums.length < 4) nums.push(rng.pick(vse));
  return (otv) => {
    const H = holst('Соседи числа', 'Впиши соседей: число, которое идёт перед этим, и число после него.', SIN, otv);
    const ids = ['yabloko', 'grusha', 'myach', 'klubnika'];
    nums.forEach((n, i) => {
      const y = 50 + i * 46;
      H.pic(ids[i], 14, y + 4, 30);
      for (let k = 0; k < 3; k++) {
        const x = 56 + k * 48;
        H.box(x, y, 40, 38, { lw: 0.7, ...(k === 1 ? { fill: '#ffe9a8' } : {}) });
        if (k === 1) H.text(n, x + 20, y + 26, 20);
        else if (otv) H.text(n + k - 1, x + 20, y + 26, 20, { c: OTV });
      }
    });
    H.text('Числовая лента – посчитай по ней:', 105, 242, 5.2);
    const w = 182 / m;
    for (let i = 0; i < m; i++) {
      H.box(14 + i * w, 248, w, 17, { lw: 0.5 });
      H.text(i + 1, 14 + i * w + w / 2, 260, 9);
    }
    H.data = { nums };
    return H;
  };
}

function sostav(rng, age) {
  const sums = age === '6-7' ? [5, 6, 7, 8, 9, 10] : [3, 4, 5, 4, 5, 6];
  const domiki = sums.map((sum) => {
    const n = Math.min(4, sum - 1);
    return { sum, rows: rng.some(Array.from({ length: sum - 1 }, (_, i) => i + 1), n).sort((a, b) => a - b) };
  });
  return (otv) => {
    const H = holst('Числовые домики', 'На каждом этаже два числа вместе дают число на крыше. Впиши недостающее.', SIN, otv);
    const kryshi = ['#ffd1d1', '#ffe9a8', '#cfe8c9', '#cfe0ff', '#ead6ff', '#ffdcc0'];
    domiki.forEach((d, i) => {
      const x = 17 + (i % 3) * 62;
      const y = 47 + Math.floor(i / 3) * 112;
      H.poly([[x - 3, y + 26], [x + 26, y], [x + 55, y + 26]], { fill: kryshi[i], lw: 0.6 }, true);
      H.text(d.sum, x + 26, y + 22, 12);
      d.rows.forEach((a, r) => {
        const ry = y + 26 + r * 19;
        H.box(x, ry, 26, 19, { lw: 0.5 });
        H.box(x + 26, ry, 26, 19, { lw: 0.5 });
        H.text(a, x + 13, ry + 13.5, 10);
        if (otv) H.text(d.sum - a, x + 39, ry + 13.5, 10, { c: OTV });
      });
    });
    H.data = { domiki };
    return H;
  };
}

function zadachi(rng, age) {
  const list = rng.some(ZADACHI.filter((z) => z[0] === age), 4);
  return (otv) => {
    const H = holst('Задачи по картинкам', 'Послушай задачу. Зачеркни или дорисуй картинки и запиши ответ.', SIN, otv);
    list.forEach(([, k, a, d, txt], i) => {
      const y = 49 + i * 55;
      H.abzac(`${i + 1}. ${txt}`, 14, y + 4, 180, 5.2);
      const s = Math.min(22, 128 / a);
      for (let j = 0; j < a; j++) H.pic(k, 14 + j * s, y + 19 + (22 - s) / 2, s);
      H.box(166, y + 17, 28, 26, { lw: 0.7 });
      H.levo('Ответ', 147, y + 33, 5);
      if (otv) {
        H.text(a + d, 180, y + 36, 14, { c: OTV });
        H.levo(`${a} ${d > 0 ? '+' : '–'} ${Math.abs(d)} = ${a + d}`, 14, y + 49, 5.2, { c: OTV, zhirno: true });
      }
      if (i) H.line(14, y - 4, 196, y - 4, { stroke: '#d5d9df', lw: 0.3 });
    });
    H.data = { list };
    return H;
  };
}

function figury(rng) {
  const vagonov = rng.int(2, 3);
  const elok = rng.int(1, 2);
  const solnc = 1;
  const oblakov = rng.int(2, 4);
  const shapes = [];
  const kr = (x, y, r) => shapes.push(['krug', x, y, r]);
  const kv = (x, y, a) => shapes.push(['kvadrat', x, y, a]);
  const tr = (x, y, w, h) => shapes.push(['treugolnik', x, y, w, h]);
  // паровоз и вагоны
  kv(16, 150, 40); tr(16, 150, 40, 24); kr(26, 200, 10); kr(47, 200, 10);
  for (let i = 0; i < vagonov; i++) {
    const x = 61 + i * 46;
    kv(x, 150, 40); kv(x + 11, 160, 18); kr(x + 10, 200, 10); kr(x + 30, 200, 10);
  }
  for (let i = 0; i < solnc; i++) kr(32, 68, 17);
  for (let i = 0; i < oblakov; i++) kr(72 + i * 26, 62 + (i % 2) * 14, 11);
  for (let i = 0; i < elok; i++) {
    const x = 168 - i * 42;
    tr(x, 92, 26, 18); tr(x - 3, 110, 32, 18); kv(x + 8, 110, 10);
  }
  const count = (t) => shapes.filter((s) => s[0] === t).length;
  return (otv) => {
    const H = holst('Раскрась фигуры', 'Круги раскрась красным, квадраты – синим, треугольники – зелёным. Потом посчитай их.', SIN, otv);
    H.line(12, 211, 198, 211, { stroke: SERY, lw: 0.8 });
    H.line(118, 120.4, 198, 120.4, { stroke: SERY, lw: 0.8 });
    for (const [t, x, y, a, b] of shapes) {
      if (t === 'krug') H.krug(x, y, a, { lw: 0.8, ...(otv ? { fill: '#ef7a7a' } : {}) });
      else if (t === 'kvadrat') H.box(x, y, a, a, { lw: 0.8, ...(otv ? { fill: '#8cb4f5' } : {}) });
      else H.poly([[x, y], [x + a / 2, y - b], [x + a, y]], { lw: 0.8, ...(otv ? { fill: '#8fd19e' } : {}) }, true);
    }
    [['krug', 'кругов'], ['kvadrat', 'квадратов'], ['treugolnik', 'треугольников']].forEach(([t, name], i) => {
      const x = 40 + i * 65;
      if (t === 'krug') H.krug(x - 12, 236, 10, { lw: 0.8 });
      else if (t === 'kvadrat') H.box(x - 22, 226, 20, 20, { lw: 0.8 });
      else H.poly([[x - 23, 246], [x - 12, 226], [x - 1, 246]], { lw: 0.8 }, true);
      H.box(x + 3, 225, 22, 22, { lw: 0.7 });
      if (otv) H.text(count(t), x + 14, 241, 12, { c: OTV });
      H.text(`Сколько ${name}?`, x + 2, 257, 5);
    });
    H.data = { shapes, counts: [count('krug'), count('kvadrat'), count('treugolnik')] };
    return H;
  };
}

/* ======================= ЛОГИКА ======================= */
function lishnee(rng, age, o = {}) {
  // во втором готовом листе берутся другие наборы
  const nabory = o.chast === undefined ? rng.some(LISHNEE, 4) : LISHNEE.slice(o.chast * 4, o.chast * 4 + 4);
  const rows = nabory.map((n) => {
    const answer = rng.int(0, 3);
    const items = rng.shuffle(n.grupa);
    items.splice(answer, 0, n.odd);
    return { items, answer, why: n.why };
  });
  return (otv) => {
    const H = holst('Что лишнее?', 'Зачеркни в каждом ряду лишнюю картинку и объясни, почему она лишняя.', ZEL, otv);
    rows.forEach((r, i) => {
      const y = 47 + i * 56;
      r.items.forEach((k, j) => {
        const x = 13 + j * 46.5;
        kletka(H, x, y, 44, otv ? 42 : 50);
        H.pic(k, x + (otv ? 3 : 1), y + (otv ? 2 : 4), otv ? 38 : 42);
        if (otv && j === r.answer) H.line(x + 3, y + 39, x + 41, y + 3, { stroke: OTV, lw: 1.6 });
      });
      if (otv) H.levo(r.why, 14, y + 49, 5, { c: OTV, zhirno: true });
    });
    H.data = { rows };
    return H;
  };
}

function ryad(rng) {
  const rows = rng.shuffle(RYADY).map((r) => {
    const ids = rng.some(RYAD_KARTINKI, 3);
    const k = (c) => ids['ABC'.indexOf(c)];
    const next = k(r.next);
    const drugoy = k(r.next === 'A' ? 'B' : 'A');
    return { seq: [...r.shown].map(k), next, options: rng.shuffle([next, drugoy]) };
  });
  return (otv) => {
    const H = holst('Что дальше?', 'Найди, как повторяются картинки, и обведи справа ту, что должна стоять в пустой клетке.', ZEL, otv);
    rows.forEach((r, i) => {
      const y = 51 + i * 44;
      r.seq.forEach((k, j) => H.pic(k, 10.5 + j * 22, y + 6, 22));
      H.box(122, y + 5, 24, 24, { lw: 0.7, fill: otv ? 'none' : '#fff6cc' });
      if (otv) H.pic(r.next, 123, y + 6, 22);
      else H.text('?', 134, y + 22, 11);
      H.line(150, y, 150, y + 34, { stroke: SERY, lw: 0.5 });
      r.options.forEach((k, j) => {
        H.pic(k, 153 + j * 22.5, y + 6, 22);
        if (otv && k === r.next) obvesti(H, 164 + j * 22.5, y + 17, 12.5);
      });
      if (i) H.line(12, y - 5, 198, y - 5, { stroke: '#d5d9df', lw: 0.3 });
    });
    H.data = { rows };
    return H;
  };
}

/** Две колонки картинок, соединить линией. */
function stolbiki(H, rowsL, rowsR, verh, shag) {
  rowsL.forEach((draw, i) => { draw(verh + i * shag); tochka(H, 66, verh + i * shag + shag / 2 - 2); });
  rowsR.forEach((draw, i) => { draw(verh + i * shag); tochka(H, 144, verh + i * shag + shag / 2 - 2); });
}

function para(rng) {
  const pary = rng.some(PARY, 5);
  let right = rng.shuffle(pary.map((p) => p[1]));
  if (right.every((v, i) => v === pary[i][1])) right = [...right.slice(1), right[0]];
  return (otv) => {
    const H = holst('Найди пару', 'Соедини линией то, что подходит друг другу. Объясни почему.', ZEL, otv);
    const kart = (k, x) => (y) => { kletka(H, x, y, 46, 41); H.pic(k, x + 3.5, y + 1, 39); };
    stolbiki(H, pary.map((p) => kart(p[0], 15)), right.map((k) => kart(k, 149)), 47, 45);
    if (otv) pary.forEach((p, i) => H.line(66, 47 + i * 45 + 20.5, 144, 47 + right.indexOf(p[1]) * 45 + 20.5, { stroke: OTV, lw: 1.1 }));
    H.data = { pary, right };
    return H;
  };
}

/** Лабиринт без петель: между любыми двумя клетками ровно один путь. */
export function sdelatLabirint(rng, cols, rows) {
  const open = new Set();
  const seen = new Set([0]);
  const stack = [0];
  const sosedi = (c) => {
    const x = c % cols;
    const y = Math.floor(c / cols);
    return [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => a >= 0 && a < cols && b >= 0 && b < rows).map(([a, b]) => b * cols + a);
  };
  while (stack.length) {
    const c = stack.at(-1);
    const free = sosedi(c).filter((n) => !seen.has(n));
    if (!free.length) { stack.pop(); continue; }
    const n = rng.pick(free);
    open.add(`${Math.min(c, n)}-${Math.max(c, n)}`);
    seen.add(n);
    stack.push(n);
  }
  return { cols, rows, open };
}
export function reshitLabirint({ cols, rows, open }) {
  const prev = new Map([[0, null]]);
  const q = [0];
  while (q.length) {
    const c = q.shift();
    for (const n of [c - 1, c + 1, c - cols, c + cols]) {
      if (!prev.has(n) && open.has(`${Math.min(c, n)}-${Math.max(c, n)}`)) { prev.set(n, c); q.push(n); }
    }
  }
  const out = [];
  for (let c = cols * rows - 1; c !== null && c !== undefined; c = prev.get(c)) out.push(c);
  return out.reverse();
}

const PUTI = [
  ['zayac', 'morkov', 'Помоги зайцу добраться до морковки: веди линию, не пересекая стенки.'],
  ['pchela', 'romashka', 'Помоги пчеле долететь до ромашки: веди линию, не пересекая стенки.'],
  ['koshka', 'myach', 'Помоги кошке найти мяч: веди линию, не пересекая стенки.'],
  ['belka', 'dub', 'Помоги белке добежать до дуба: веди линию, не пересекая стенки.'],
];
function labirint(rng, age, o = {}) {
  const [a, b, sub] = PUTI[o.put ?? rng.int(0, PUTI.length - 1)];
  const cols = age === '6-7' ? 9 : 7;
  const rows = age === '6-7' ? 13 : 10;
  const lab = sdelatLabirint(rng, cols, rows);
  return (otv) => {
    const H = holst('Лабиринт', sub, ZEL, otv);
    const s = 144 / cols;
    const x0 = 33;
    const y0 = 50;
    const h = rows * s;
    const w = { stroke: '#222222', lw: 1.3 };
    let d = `M${x0} ${y0}H${r2(x0 + cols * s)}V${r2(y0 + h - s)}M${r2(x0 + cols * s)} ${r2(y0 + h)}H${x0}V${r2(y0 + s)}`;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (c < cols - 1 && !lab.open.has(`${i}-${i + 1}`)) d += `M${r2(x0 + (c + 1) * s)} ${r2(y0 + r * s)}v${r2(s)}`;
        if (r < rows - 1 && !lab.open.has(`${i}-${i + cols}`)) d += `M${r2(x0 + c * s)} ${r2(y0 + (r + 1) * s)}h${r2(s)}`;
      }
    }
    H.path(d, w);
    H.pic(a, 9, y0 + s / 2 - 11.5, 23);
    H.pic(b, 178, y0 + h - s / 2 - 11.5, 23);
    const put = reshitLabirint(lab);
    if (otv) {
      const pts = put.map((c) => [x0 + ((c % cols) + 0.5) * s, y0 + (Math.floor(c / cols) + 0.5) * s]);
      H.poly([[x0 - 2, pts[0][1]], ...pts, [x0 + cols * s + 2, pts.at(-1)[1]]], { stroke: OTV, lw: 2 });
    }
    H.data = { lab, put };
    return H;
  };
}

function risunokIstorii(H, vid, step, x, y) {
  // поле 40 × 50 мм
  const o = { lw: 0.7 };
  if (vid === 'snegovik') {
    H.line(x + 2, y + 48, x + 38, y + 48, o);
    H.krug(x + 20, y + 37, 11, o);
    if (step >= 2) H.krug(x + 20, y + 18.5, 7.8, o);
    if (step >= 3) H.krug(x + 20, y + 6, 5, o);
    if (step >= 4) {
      tochka(H, x + 18, y + 5); tochka(H, x + 22, y + 5);
      H.poly([[x + 20, y + 7], [x + 26, y + 8], [x + 20, y + 9]], o, true);
      H.box(x + 16, y - 6, 8, 7, o); H.line(x + 13, y + 1, x + 27, y + 1, o);
      H.line(x + 13, y + 17, x + 2, y + 10, o); H.line(x + 27, y + 17, x + 38, y + 10, o);
    }
  } else if (vid === 'cvetok') {
    H.line(x + 2, y + 40, x + 38, y + 40, o);
    if (step === 1) H.oval(x + 20, y + 44, 3.5, 2.5, { ...o, fill: '#888888' });
    if (step === 2) { H.line(x + 20, y + 40, x + 20, y + 31, o); H.oval(x + 16, y + 31, 4, 2.5, o); H.oval(x + 24, y + 31, 4, 2.5, o); }
    if (step >= 3) {
      H.line(x + 20, y + 40, x + 20, y + 13, o);
      H.oval(x + 13, y + 30, 7, 3.5, o); H.oval(x + 27, y + 25, 7, 3.5, o);
      if (step === 3) H.oval(x + 20, y + 9, 4, 6, o);
      else {
        for (let k = 0; k < 6; k++) H.krug(x + 20 + 8 * Math.cos((k * Math.PI) / 3), y + 9 + 8 * Math.sin((k * Math.PI) / 3), 4.6, o);
        H.krug(x + 20, y + 9, 4, { ...o, fill: '#ffffff' });
      }
    }
  } else {
    H.line(x + 2, y + 48, x + 38, y + 48, o);
    H.box(x + 6, y + 22, 28, 26, o);
    if (step >= 2) H.poly([[x + 2, y + 22], [x + 20, y + 4], [x + 38, y + 22]], o, true);
    if (step >= 3) H.box(x + 11, y + 32, 8, 16, o);
    if (step >= 4) { H.box(x + 23, y + 29, 8, 8, o); H.line(x + 27, y + 29, x + 27, y + 37, o); H.line(x + 23, y + 33, x + 31, y + 33, o); }
  }
}
function poryadok(rng) {
  const rows = rng.shuffle(['snegovik', 'cvetok', 'dom']).map((vid) => {
    let order = rng.shuffle([1, 2, 3, 4]);
    if (order.every((v, i) => v === i + 1)) order = [3, 1, 4, 2];
    return { vid, order };
  });
  return (otv) => {
    const H = holst('Что сначала, что потом', 'Напиши в кружках цифры 1, 2, 3, 4 по порядку. Картинки можно раскрасить.', ZEL, otv);
    rows.forEach(({ vid, order }, i) => {
      const y = 49 + i * 73;
      order.forEach((step, j) => {
        const x = 13 + j * 46.5;
        kletka(H, x, y, 44, 69);
        risunokIstorii(H, vid, step, x + 2, y + 7);
        H.krug(x + 22, y + 63, 5, { lw: 0.6, fill: '#ffffff' });
        if (otv) H.text(step, x + 22, y + 65.5, 7, { c: OTV });
      });
    });
    H.data = { rows };
    return H;
  };
}

/* ======================= ЗВУКИ И БУКВЫ ======================= */
const ZVUK = '#c2185b';
const bukva1 = (k) => SLOVA[k][0].toUpperCase();
/** Шесть клеток 3 ряда × 2. */
const shest = (H, list, verh, draw) => list.forEach((q, i) => {
  const x = 13 + (i % 2) * 93;
  const h = (270 - verh) / 3;
  const y = verh + Math.floor(i / 2) * h;
  kletka(H, x, y, 91, h - 3);
  draw(q, x, y, h - 3);
});

function pervyy(rng) {
  const ids = [];
  for (const k of rng.shuffle(PERVYE)) if (ids.length < 6 && !ids.some((q) => bukva1(q) === bukva1(k))) ids.push(k);
  const list = ids.map((k) => ({ k, vybor: rng.shuffle([bukva1(k), ...rng.some([...PERVYE_BUKVY].filter((b) => b !== bukva1(k)), 2)]) }));
  return (otv) => {
    const H = holst('Первый звук', 'Назови картинку. Обведи букву первого звука.', ZVUK, otv);
    shest(H, list, 46, ({ k, vybor }, x, y) => {
      H.pic(k, x + 21, y + 1, 49);
      vybor.forEach((b, j) => {
        const cx = x + 20 + j * 25.5;
        H.krug(cx, y + 60, 8.5, { lw: 0.6 });
        H.text(b, cx, y + 63.6, 10);
        if (otv && b === bukva1(k)) obvesti(H, cx, y + 60, 10.5);
      });
    });
    H.data = { list };
    return H;
  };
}

function slogi(rng) {
  const po = (n) => SLOGOVYE.filter((k) => slogov(SLOVA[k]) === n);
  const list = rng.shuffle([...rng.some(po(1), 2), ...rng.some(po(2), 2), ...rng.some(po(3), 2)]);
  return (otv) => {
    const H = holst('Сколько слогов?', 'Прохлопай слово по слогам. Раскрась столько кружков, сколько получилось хлопков.', ZVUK, otv);
    shest(H, list, 46, (k, x, y) => {
      H.pic(k, x + 22, y + 1, 47);
      H.text(SLOVA[k], x + 45.5, y + 54, 5.2);
      for (let j = 0; j < 4; j++) H.krug(x + 18 + j * 18.5, y + 63.5, 6.2, { lw: 0.6, ...(otv && j < slogov(SLOVA[k]) ? { fill: OTV } : {}) });
    });
    H.data = { list };
    return H;
  };
}

function tverdo(rng) {
  const t = rng.some(TVERDYE.filter((q) => q[1] === 't'), 3);
  const m = rng.some(TVERDYE.filter((q) => q[1] === 'm'), 3);
  const list = rng.shuffle([...t, ...m]);
  return (otv) => {
    const H = holst('Твёрдый или мягкий?', 'Назови первый звук. Раскрась кружок: твёрдый согласный – синим, мягкий – зелёным.', ZVUK, otv);
    H.krug(122, 39.5, 3, { fill: '#5b8def' }); H.levo('твёрдый', 127, 41, 5);
    H.krug(166, 39.5, 3, { fill: '#4cae6a' }); H.levo('мягкий', 171, 41, 5);
    shest(H, list, 47, ([k, z], x, y) => {
      H.pic(k, x + 8, y + 3, 55);
      H.text(SLOVA[k], x + 36, y + 66, 5.2);
      H.krug(x + 74, y + 36, 11, { lw: 0.8, ...(otv ? { fill: z === 't' ? '#5b8def' : '#4cae6a' } : {}) });
      if (otv) H.text(z === 't' ? 'твёрдый' : 'мягкий', x + 74, y + 56, 5, { c: OTV });
    });
    H.data = { list };
    return H;
  };
}

function gde(rng) {
  const list = [];
  for (const [k, z] of rng.shuffle(MESTA)) {
    if (list.length < 5 && !list.some((q) => q.k === k)) list.push({ k, z, p: mesto(SLOVA[k], z) });
  }
  return (otv) => {
    const H = holst('Где слышен звук?', 'Назови слово. Где в нём звук: в начале, в середине или в конце? Раскрась нужное окошко.', ZVUK, otv);
    ['начало', 'середина', 'конец'].forEach((n, i) => H.text(n, 120 + i * 29, 46, 5));
    list.forEach(({ k, z, p }, i) => {
      const y = 49 + i * 44;
      H.pic(k, 13, y, 40);
      H.levo(SLOVA[k], 55, y + 18, 5.4);
      H.levo(`звук [${z}]`, 55, y + 29, 6.4, { zhirno: true, c: ZVUK });
      for (let j = 0; j < 3; j++) H.box(107 + j * 29, y + 9, 26, 22, { lw: 0.7, ...(otv && j === p ? { fill: OTV } : {}) });
      H.line(107, y + 35, 191, y + 35, { lw: 0.5 });
      for (const cx of [115, 144, 173, 183]) H.krug(cx, y + 37, 2, { lw: 0.5 });
    });
    H.data = { list };
    return H;
  };
}

const KONTUR = {
  А: 'M0 60L22 0H34L56 60H43L39 48H17L13 60ZM21 37H35L28 16Z',
  О: `${ovalD(28, 30, 28, 30)}${ovalD(28, 30, 15, 17)}`,
  У: 'M0 0H14L28 30L42 0H56L30 54Q24 62 8 60V49Q18 51 21 45L22 42Z',
};
function bukva(rng, age, o = {}) {
  const b = o.bukva ?? rng.pick(['А', 'О', 'У']);
  const drugie = [...'АОУМСКПТЛН'].filter((c) => c !== b);
  const nado = rng.int(9, 13);
  const grid = rng.shuffle(Array.from({ length: 35 }, (_, i) => (i < nado ? b : rng.pick(drugie))));
  return (otv) => {
    const H = holst(`Найди букву ${b}`, `Раскрась большую букву ${b}. Потом обведи все буквы ${b} в клетках и посчитай их.`, ZVUK, otv);
    H.parts.push({ d: KONTUR[b], m: [77, 46, 1], fill: 'none', stroke: '#222222', lw: 1 });
    grid.forEach((c, i) => {
      const x = 14 + (i % 7) * 26;
      const y = 115 + Math.floor(i / 7) * 27;
      H.box(x + 1, y, 24, 24, { stroke: '#b9bec6', lw: 0.4 });
      H.text(c, x + 13, y + 17, 13);
      if (otv && c === b) obvesti(H, x + 13, y + 12, 11.5);
    });
    H.levo(`Сколько букв ${b}?`, 56, 262, 6, { zhirno: true });
    H.box(130, 251, 22, 17, { lw: 0.7 });
    if (otv) H.text(nado, 141, 263.5, 10, { c: OTV });
    H.data = { b, nado, grid };
    return H;
  };
}

function soedinibukvu(rng) {
  const ids = [];
  for (const k of rng.shuffle(PERVYE)) if (ids.length < 5 && !ids.some((q) => bukva1(q) === bukva1(k))) ids.push(k);
  let right = rng.shuffle(ids);
  if (right.every((v, i) => v === ids[i])) right = [...right.slice(1), right[0]];
  return (otv) => {
    const H = holst('Буква и картинка', 'Проведи линию от буквы к картинке, название которой начинается с этой буквы.', ZVUK, otv);
    stolbiki(
      H,
      ids.map((k) => (y) => { H.box(17, y + 2, 40, 37, { lw: 0.8, fill: '#fff6cc' }); H.text(bukva1(k), 37, y + 28, 21); }),
      right.map((k) => (y) => { kletka(H, 149, y, 46, 41); H.pic(k, 152.5, y + 1, 39); }),
      47, 45,
    );
    if (otv) ids.forEach((k, i) => H.line(66, 47 + i * 45 + 20.5, 144, 47 + right.indexOf(k) * 45 + 20.5, { stroke: OTV, lw: 1.1 }));
    H.data = { ids, right };
    return H;
  };
}

/* ======================= РУКА ======================= */
const RUKA = '#7b3fc4';
const seriya = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const zig = (t, k) => Math.abs(((t * k) % 1) * 2 - 1) * 2 - 1;

function obvedi(rng) {
  const pary = rng.some([['pchela', 'romashka'], ['zayac', 'morkov'], ['samolyot', 'oblako'], ['koshka', 'myach'], ['belka', 'dub'], ['avtobus', 'el'], ['babochka', 'podsnezhnik']], 5);
  const linii = [
    (t) => [40 + 130 * t, 0],
    (t) => [40 + 130 * t, -9 * Math.sin(t * Math.PI * 4)],
    (t) => [40 + 130 * t, 9 * zig(t, 4)],
    (t) => [40 + 130 * t, 7 - 16 * Math.abs(Math.sin(t * Math.PI * 4))],
    (t) => [44 + 122 * t - 7 * Math.sin(t * Math.PI * 10), 9 * Math.cos(t * Math.PI * 10)],
  ];
  return () => {
    const H = holst('Обведи по пунктиру', 'Веди карандаш по пунктиру слева направо, не отрывая его от бумаги.', RUKA, false);
    linii.forEach((f, i) => {
      const y = 63 + i * 45;
      const pts = seriya(400, f).map(([x, d]) => [x, y + d]);
      H.path(dashD(pts, 2.4, 2.2), { stroke: '#6b7280', lw: 0.9 });
      tochka(H, ...pts[0]);
      H.pic(pary[i][0], 11, y - 14, 28);
      H.pic(pary[i][1], 173, y - 14, 28);
    });
    return H;
  };
}

function dorozhki(rng) {
  const pary = rng.some([['zayac', 'morkov'], ['pchela', 'romashka'], ['koshka', 'myach'], ['avtobus', 'el'], ['yozhik', 'yabloko'], ['belka', 'dub']], 4);
  const f = [() => 0, (t) => 10 * Math.sin(t * Math.PI * 2), (t) => 11 * zig(t, 2), (t) => 9 * Math.sin(t * Math.PI * 4)];
  return () => {
    const H = holst('Дорожки', 'Проведи линию внутри дорожки от картинки к картинке. Постарайся не задевать края.', RUKA, false);
    f.forEach((g, i) => {
      const y = 70 + i * 55;
      for (const dy of [-10, 10]) H.poly(seriya(160, (t) => [40 + 130 * t, y + g(t) + dy]), { lw: 1 });
      H.pic(pary[i][0], 10, y - 15, 29);
      H.pic(pary[i][1], 171, y - 15, 29);
    });
    return H;
  };
}

/** Узоры: точки одного повтора в клетках, ширина повтора – period. */
export const UZORY = [
  { period: 2, pts: [[0, 2], [1, 1], [2, 2]] },
  { period: 2, pts: [[0, 1], [1, 1], [1, 2], [2, 2], [2, 1]] },
  { period: 3, pts: [[0, 3], [0, 1], [2, 1], [2, 3], [3, 3]] },
  { period: 2, pts: [[0, 3], [1, 0], [2, 3]] },
  { period: 3, pts: [[0, 2], [1, 2], [1, 0], [2, 0], [2, 2], [3, 2]] },
  { period: 3, pts: [[0, 2], [2, 0], [3, 2]] },
  { period: 2, pts: [[0, 2], [0, 1], [1, 0], [2, 1], [2, 2]] },
];
function uzor(rng) {
  const list = rng.some(UZORY, 5);
  return () => {
    const H = holst('Узоры по клеточкам', 'Обведи начало узора и продолжи его по клеточкам до конца строчки.', RUKA, false);
    list.forEach(({ period, pts }, i) => {
      const y = 48 + i * 44;
      const x0 = 15;
      for (let c = 0; c <= 18; c++) H.line(x0 + c * 10, y, x0 + c * 10, y + 30, { stroke: '#a9c3e8', lw: 0.3 });
      for (let r = 0; r <= 3; r++) H.line(x0, y + r * 10, x0 + 180, y + r * 10, { stroke: '#a9c3e8', lw: 0.3 });
      const vse = [];
      for (let k = 0; k < 6 / period; k++) pts.forEach(([a, b], j) => { if (!k || j) vse.push([x0 + (a + k * period) * 10, y + b * 10]); });
      H.poly(vse, { stroke: RUKA, lw: 1.2 });
    });
    H.data = { list };
    return H;
  };
}

/** Фигуры «по точкам»: координаты в поле 150 × 170. */
export const TOCHKI = [
  { name: 'ёлочка', pts: [[75, 0], [105, 38], [90, 38], [122, 80], [104, 80], [140, 128], [88, 128], [88, 165], [62, 165], [62, 128], [10, 128], [46, 80], [28, 80], [60, 38], [45, 38]] },
  { name: 'звезда', pts: starPts(75, 85, 74, 32) },
  { name: 'домик', pts: [[75, 5], [105, 33], [105, 12], [120, 12], [120, 47], [145, 70], [125, 70], [125, 155], [25, 155], [25, 70], [5, 70]] },
  { name: 'ракета', pts: [[75, 0], [100, 35], [100, 105], [130, 140], [130, 170], [100, 150], [85, 150], [75, 170], [65, 150], [50, 150], [20, 170], [20, 140], [50, 105], [50, 35]] },
];
function tochki(rng, age, o = {}) {
  const f = TOCHKI[o.figura ?? rng.pick(age === '6-7' ? [0, 3] : [1, 2])];
  return (otv) => {
    const H = holst('Соедини по точкам', `Соедини точки по порядку от 1 до ${f.pts.length}, а потом последнюю с первой. Раскрась, что получилось.`, RUKA, otv);
    const pts = f.pts.map(([x, y]) => [30 + x, 66 + y * 1.08]);
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts.forEach(([x, y], i) => {
      tochka(H, x, y);
      const d = Math.hypot(x - cx, y - cy) || 1;
      H.text(i + 1, x + ((x - cx) / d) * 8, y + ((y - cy) / d) * 8 + 2.3, 6.4, { c: SIN });
    });
    if (otv) {
      H.poly(pts, { stroke: OTV, lw: 1 }, true);
      H.text(`Получилась ${f.name === 'домик' ? 'картинка «домик»' : f.name}.`, 105, 265, 6, { c: OTV });
    }
    H.data = { pts, name: f.name };
    return H;
  };
}

/** Штрихи под углом внутри многоугольника. */
export function shtrihi(pts, ugol, shag) {
  const a = (-ugol * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const rot = pts.map(([x, y]) => [x * c + y * s, -x * s + y * c]);
  const ys = rot.map((p) => p[1]);
  let d = '';
  for (let y = Math.min(...ys) + shag / 2; y < Math.max(...ys); y += shag) {
    const xs = [];
    rot.forEach(([x1, y1], i) => {
      const [x2, y2] = rot[(i + 1) % rot.length];
      if (y1 <= y !== y2 <= y) xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
    });
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) d += `M${r2(xs[i] * c - y * s)} ${r2(xs[i] * s + y * c)}L${r2(xs[i + 1] * c - y * s)} ${r2(xs[i + 1] * s + y * c)}`;
  }
  return d;
}
const KONTURY = {
  dom: [[0, 30], [30, 0], [60, 30], [52, 30], [52, 64], [8, 64], [8, 30]],
  elka: [[30, 0], [46, 20], [39, 20], [52, 40], [43, 40], [60, 58], [36, 58], [36, 66], [24, 66], [24, 58], [0, 58], [17, 40], [8, 40], [21, 20], [14, 20]],
  krug: seriya(40, (t) => [30 + 30 * Math.cos(t * 2 * Math.PI), 32 + 30 * Math.sin(t * 2 * Math.PI)]).slice(1),
  zvezda: starPts(30, 34, 33, 16),
  romb: [[30, 0], [58, 32], [30, 64], [2, 32]],
  korablik: [[0, 42], [28, 42], [28, 0], [54, 36], [32, 36], [32, 42], [60, 42], [48, 64], [12, 64]],
};
function shtrihovka(rng) {
  const figs = rng.some(Object.keys(KONTURY), 3);
  const ugly = rng.shuffle([90, 0, 45]);
  return () => {
    const H = holst('Штриховка', 'Заштрихуй фигуру справа такими же линиями, как слева. Не выходи за край.', RUKA, false);
    figs.forEach((k, i) => {
      const y = 50 + i * 74;
      const pts = (x0) => KONTURY[k].map(([x, q]) => [x0 + x, y + q]);
      H.path(shtrihi(pts(25), ugly[i], 5), { stroke: RUKA, lw: 0.6 });
      H.poly(pts(25), { lw: 1 }, true);
      H.poly(pts(125), { lw: 1 }, true);
      H.line(95, y + 33, 113, y + 33, { stroke: SERY, lw: 1 });
      H.poly([[108, y + 29], [114, y + 33], [108, y + 37]], { stroke: SERY, lw: 1 });
    });
    return H;
  };
}

/** Левые половинки: x от –6 до 0 клеток (0 – ось), y от 0 до 14. */
export const POLOVINKI = [
  { name: 'ёлочку', pts: [[0, 1], [-3, 4], [-1, 4], [-4, 7], [-2, 7], [-5, 11], [-1, 11], [-1, 13], [0, 13]] },
  { name: 'бабочку', pts: [[0, 4], [-2, 2], [-5, 2], [-6, 4], [-4, 7], [-5, 9], [-4, 12], [-2, 12], [0, 9]] },
  { name: 'домик', pts: [[0, 1], [-6, 6], [-5, 6], [-5, 13], [-2, 13], [-2, 9], [0, 9]] },
  { name: 'ракету', pts: [[0, 0], [-2, 3], [-2, 9], [-5, 12], [-5, 14], [-2, 12], [-1, 12], [-1, 13], [0, 13]] },
];
function polovinka(rng) {
  const f = POLOVINKI[rng.int(0, POLOVINKI.length - 1)];
  return (otv) => {
    const H = holst('Дорисуй половинку', `Дорисуй по клеточкам вторую половинку, чтобы получить ${f.name}. Раскрась рисунок.`, RUKA, otv);
    const s = 14;
    const x0 = 105 - 6 * s;
    const y0 = 56;
    for (let c = 0; c <= 12; c++) H.line(x0 + c * s, y0, x0 + c * s, y0 + 14 * s, { stroke: '#a9c3e8', lw: 0.35 });
    for (let r = 0; r <= 14; r++) H.line(x0, y0 + r * s, x0 + 12 * s, y0 + r * s, { stroke: '#a9c3e8', lw: 0.35 });
    H.line(105, y0 - 4, 105, y0 + 14 * s + 4, { stroke: KRAS, lw: 0.9 });
    H.poly(f.pts.map(([x, y]) => [105 + x * s, y0 + y * s]), { lw: 1.6 });
    if (otv) H.poly(f.pts.map(([x, y]) => [105 - x * s, y0 + y * s]), { stroke: OTV, lw: 1.6 });
    H.data = { f };
    return H;
  };
}

/* ======================= ВНИМАНИЕ И ПАМЯТЬ ======================= */
const VNIM = '#d96a0b';
/** Сцены: [картинка, x, y, размер, на что можно заменить] в поле 184 × 106. */
export const SCENY = {
  polyana: {
    name: 'поляна',
    obj: [['solnce', 3, 2, 30, 'arbuz'], ['oblako', 68, 0, 34, 'sova'], ['samolyot', 132, 2, 34, 'vertolyot'], ['dub', 2, 38, 52, 'ryabina'], ['zayac', 52, 70, 32, 'belka'], ['babochka', 66, 38, 26, 'pchela'], ['romashka', 93, 72, 30, 'muhomor'], ['yozhik', 122, 74, 30, 'lyagushka'], ['el', 140, 34, 46, 'beryoza'], ['myach', 101, 42, 24, 'yabloko']],
  },
  komnata: {
    name: 'комната',
    obj: [['chasy', 4, 2, 30, 'globus'], ['lampa', 46, 4, 34, 'chaynik'], ['zont', 96, 0, 34, 'shapka'], ['shkaf', 138, 4, 46, 'sanki'], ['stul', 2, 54, 46, 'velosiped'], ['koshka', 50, 68, 36, 'sobaka'], ['stol', 90, 56, 48, 'baraban'], ['kniga', 96, 40, 28, 'kruzhka'], ['myach', 152, 78, 28, 'kubiki'], ['ryukzak', 148, 49, 28, 'matryoshka']],
  },
};
function otlichiya(rng, age, o = {}) {
  const key = o.scena ?? rng.pick(Object.keys(SCENY));
  const sc = SCENY[key];
  const n = age === '6-7' ? 6 : 4;
  const a = sc.obj.map(([k, x, y, w]) => ({ k, x, y, w }));
  const idx = rng.some(a.map((_, i) => i), n).sort((p, q) => p - q);
  const b = a.map((q) => ({ ...q }));
  idx.forEach((i, j) => {
    if (j % 3 === 0) b[i] = null;
    else if (j % 3 === 1) b[i].k = sc.obj[i][4];
    else b[i] = { k: b[i].k, x: b[i].x + b[i].w * 0.22, y: b[i].y + b[i].w * 0.44, w: b[i].w * 0.56 };
  });
  return (otv) => {
    const H = holst(`Найди отличия: ${sc.name}`, `Найди ${sklonenie(n, ['отличие', 'отличия', 'отличий'])} между картинками и обведи их на нижней.`, VNIM, otv);
    for (const [top, list] of [[48, a], [160, b]]) {
      H.box(13, top, 184, 108, { stroke: '#444444', lw: 0.7 });
      for (const q of list) if (q) H.pic(q.k, 13 + q.x, top + 1 + q.y, q.w);
    }
    if (otv) for (const i of idx) obvesti(H, 13 + a[i].x + a[i].w / 2, 161 + a[i].y + a[i].w / 2, a[i].w * 0.52);
    H.data = { a, b, n };
    return H;
  };
}

const FIG = [
  (H, x, y) => H.krug(x, y, 6, { fill: '#e8505b' }),
  (H, x, y) => H.box(x - 5.5, y - 5.5, 11, 11, { fill: '#4a86e8' }),
  (H, x, y) => H.poly([[x - 6.5, y + 5.5], [x, y - 6.5], [x + 6.5, y + 5.5]], { fill: '#4cae6a' }, true),
  (H, x, y) => H.poly(starPts(x, y, 7.5, 3.4), { fill: '#ffc928' }, true),
];
function takoyzhe(rng) {
  const rows = Array.from({ length: 4 }, () => {
    const sample = rng.shuffle([0, 1, 2, 3]);
    const swaps = rng.some([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], 3);
    const opts = swaps.map(([i, j]) => { const a = [...sample]; [a[i], a[j]] = [a[j], a[i]]; return a; });
    const answer = rng.int(0, 3);
    opts.splice(answer, 0, [...sample]);
    return { sample, opts, answer };
  });
  return (otv) => {
    const H = holst('Найди такую же', 'Посмотри на карточку слева. Найди справа точно такую же и обведи её.', VNIM, otv);
    rows.forEach(({ sample, opts, answer }, i) => {
      const y = 53 + i * 55;
      const kartochka = (x, f) => {
        H.box(x, y, 34, 34, { lw: 0.8 });
        f.forEach((v, q) => FIG[v](H, x + 9 + (q % 2) * 16, y + 9 + Math.floor(q / 2) * 16));
      };
      kartochka(13, sample);
      H.line(52, y - 4, 52, y + 38, { stroke: SERY, lw: 0.9 });
      opts.forEach((f, j) => kartochka(57 + j * 35.5, f));
      if (otv) obvesti(H, 74 + answer * 35.5, y + 17, 23);
    });
    H.data = { rows };
    return H;
  };
}

const PAMYAT = ['yabloko', 'koshka', 'solnce', 'kniga', 'myach', 'zont', 'morkov', 'chaynik', 'babochka', 'sanki', 'klyuch', 'el', 'utka', 'chasy', 'lampa', 'kubiki'];
function zapomni(rng) {
  const vse = rng.some(PAMYAT, 9);
  const byli = vse.slice(0, 6);
  const niz = rng.shuffle(vse);
  return (otv) => {
    const H = holst('Запомни картинки', 'Запомни шесть картинок. Согни лист по пунктиру, спрячь верх и обведи внизу те, что были.', VNIM, otv);
    byli.forEach((k, i) => H.pic(k, 24 + (i % 3) * 61, 45 + Math.floor(i / 3) * 45, 40));
    H.path(dashD([[8, 138], [202, 138]], 4, 3), { stroke: '#444444', lw: 0.6 });
    niz.forEach((k, i) => {
      const x = 24 + (i % 3) * 61;
      const y = 143 + Math.floor(i / 3) * 42;
      H.pic(k, x, y, 40);
      if (otv && byli.includes(k)) obvesti(H, x + 20, y + 20, 20.5);
    });
    H.data = { byli, niz };
    return H;
  };
}

function poisk(rng) {
  const [cel, ...drugie] = rng.some(['zayac', 'belka', 'lisa', 'yozhik', 'koshka', 'sobaka'], 4);
  const n = rng.int(7, 10);
  const grid = rng.shuffle(Array.from({ length: 30 }, (_, i) => (i < n ? cel : drugie[i % 3])));
  const vin = { zayac: 'зайцев', belka: 'белок', lisa: 'лис', yozhik: 'ежей', koshka: 'кошек', sobaka: 'собак' }[cel];
  return (otv) => {
    const H = holst('Найди всех', `Обведи всех таких же, как на образце. Посчитай: сколько здесь ${vin}?`, VNIM, otv);
    H.levo('Образец:', 134, 51, 6, { zhirno: true });
    H.box(164, 37, 26, 26, { lw: 1, stroke: VNIM });
    H.pic(cel, 165, 38, 24);
    grid.forEach((k, i) => {
      const x = 14 + (i % 5) * 36.5;
      const y = 68 + Math.floor(i / 5) * 31.5;
      H.pic(k, x + 2.5, y, 31);
      if (otv && k === cel) obvesti(H, x + 18, y + 15.5, 16);
    });
    H.levo('Всего:', 128, 267, 6, { zhirno: true });
    H.box(150, 257, 22, 14, { lw: 0.7 });
    if (otv) H.text(n, 161, 267.5, 9, { c: OTV });
    H.data = { cel, n, grid };
    return H;
  };
}

/* ======================= МИР ВОКРУГ ======================= */
const MIR = '#0d8a7f';
function vremena(rng) {
  let right = rng.shuffle([0, 1, 2, 3]);
  if (right.every((v, i) => v === i)) right = [2, 0, 3, 1];
  return (otv) => {
    const H = holst('Времена года', 'Соедини каждое время года с тем, что ему подходит. Объясни свой выбор.', MIR, otv);
    stolbiki(
      H,
      SEZONY.map(([k, name]) => (y) => { kletka(H, 13, y, 48, 53); H.pic(k, 15, y + 1, 44); H.text(name, 37, y + 50.5, 5.4); }),
      right.map((i) => (y) => { kletka(H, 149, y, 48, 53); H.pic(SEZONY[i][2], 151, y + 4, 44); }),
      47, 56,
    );
    if (otv) SEZONY.forEach((_, i) => H.line(66, 47 + i * 56 + 26, 144, 47 + right.indexOf(i) * 56 + 26, { stroke: OTV, lw: 1.1 }));
    H.data = { right };
    return H;
  };
}

/** Двенадцать картинок: 3 в ряд, 4 ряда. */
const dvenadcat = (H, list, draw) => list.forEach((k, i) => {
  const x = 14 + (i % 3) * 61.5;
  const y = 47 + Math.floor(i / 3) * 56;
  H.pic(k, x + 7, y, 45);
  H.text(SLOVA[k], x + 29.5, y + 52, 5.2);
  draw(k, x + 29.5, y + 22.5);
});

function zhivotnye(rng) {
  const dom = rng.int(5, 7);
  const list = rng.shuffle([...rng.some(DOMASHNIE, dom), ...rng.some(DIKIE, 12 - dom)]);
  return (otv) => {
    const H = holst('Домашние и дикие', 'Обведи домашних животных. Расскажи, где живут остальные.', MIR, otv);
    dvenadcat(H, list, (k, cx, cy) => { if (otv && DOMASHNIE.includes(k)) obvesti(H, cx, cy, 23.5); });
    H.data = { list };
    return H;
  };
}

function ovoshchi(rng) {
  const list = rng.shuffle([...FRUKTY, ...OVOSHCHI]);
  return (otv) => {
    const H = holst('Овощи и фрукты', 'Каждый фрукт обведи в кружок, а каждый овощ – в квадрат.', MIR, otv);
    dvenadcat(H, list, (k, cx, cy) => {
      if (!otv) return;
      if (FRUKTY.includes(k)) obvesti(H, cx, cy, 23.5);
      else H.box(cx - 24, cy - 22, 48, 45, { stroke: OTV, lw: 1.3 });
    });
    H.data = { list };
    return H;
  };
}

function doroga(rng) {
  const list = rng.shuffle([...rng.some(DOROGA.filter((q) => q[1]), 3), ...rng.some(DOROGA.filter((q) => !q[1]), 3)]);
  return (otv) => {
    const H = holst('Правила дороги', 'Раскрась светофор. Послушай, что делает пешеход, и обведи «да» (так можно) или «нет».', MIR, otv);
    H.box(17, 58, 40, 108, { lw: 1.2 });
    ['#e8505b', '#ffc928', '#4cae6a'].forEach((c, i) => H.krug(37, 76 + i * 36, 14, { lw: 1, ...(otv ? { fill: c } : {}) }));
    H.box(33, 166, 8, 60, { lw: 1 });
    H.line(20, 226, 54, 226, { lw: 1.2 });
    list.forEach(([txt, ok], i) => {
      const y = 49 + i * 31;
      H.abzac(`${i + 1}. ${txt}`, 68, y + 7, 128, 5.4);
      [['да', true], ['нет', false]].forEach(([s, v], j) => {
        const cx = 140 + j * 34;
        H.krug(cx, y + 19, 8, { lw: 0.6 });
        H.text(s, cx, y + 20.8, 5.6);
        if (otv && v === ok) obvesti(H, cx, y + 19, 10);
      });
    });
    H.levo('Нарисуй здесь «зебру»:', 14, 242, 5.2);
    H.box(14, 245, 164, 25, { stroke: SERY, lw: 0.6 });
    H.data = { list };
    return H;
  };
}

/* ======================= ПЛАН И КАРТА ======================= */
function plan() {
  return () => {
    const H = holst('План на 8 недель', 'Один лист в день, с понедельника по пятницу. Сделанное отметь галочкой.', SIN, false, { podval: false });
    PLAN_8_NEDEL.forEach((week, w) => {
      const x = 13 + (w % 2) * 93;
      const y = 46 + Math.floor(w / 2) * 58;
      kletka(H, x, y, 91, 55);
      H.levo(`Неделя ${w + 1}`, x + 4, y + 8, 6, { zhirno: true, c: SIN });
      week.forEach((id, d) => {
        const ry = y + 17 + d * 8.5;
        H.levo(DNI[d], x + 4, ry, 5, { zhirno: true });
        H.levo(TIPY[PLAN_ID[id]?.tip ?? id].kratko + (PLAN_ID[id]?.hvost ?? ''), x + 14, ry, 5);
        H.box(x + 82, ry - 4.6, 5.4, 5.4, { lw: 0.4 });
      });
    });
    return H;
  };
}
const PLAN_ID = {
  'logika-lishnee-2': { tip: 'logika-lishnee', hvost: ' – 2' },
  'logika-labirint-2': { tip: 'logika-labirint', hvost: ' – 2' },
  'vnimanie-otlichiya-1': { tip: 'vnimanie-otlichiya', hvost: ': поляна' },
  'vnimanie-otlichiya-2': { tip: 'vnimanie-otlichiya', hvost: ': комната' },
  'ruka-tochki-2': { tip: 'ruka-tochki', hvost: ' – 2' },
};

function karta() {
  return () => {
    const H = holst('Что уже получается', 'Отметки для взрослого. Это не экзамен: по этому списку в школу не принимают.', SIN, false, { podval: false });
    ['да', 'почти', 'пока нет'].forEach((n, i) => H.text(n, 148 + i * 21, 44, 5));
    let y = 49;
    for (const r of GOTOVNOST_RAZDELY) {
      H.levo(r.title, 14, y + 1, 5.6, { zhirno: true, c: SIN });
      y += 8.6;
      for (const [, , q] of r.voprosy) {
        H.levo(q, 14, y, 5);
        for (let i = 0; i < 3; i++) H.krug(148 + i * 21, y - 1.6, 3.2, { lw: 0.45 });
        H.line(14, y + 2.6, 196, y + 2.6, { stroke: '#d5d9df', lw: 0.25 });
        y += 8.6;
      }
      y += 2;
    }
    return H;
  };
}

/** Все виды листов: раздел, краткое название, генератор. */
export const TIPY = {
  'schet-pereschitay': { r: 'schet', kratko: 'Посчитай', gen: pereschitay },
  'schet-soedini': { r: 'schet', kratko: 'Соедини с числом', gen: soedini },
  'schet-bolshe': { r: 'schet', kratko: 'Где больше', gen: bolshe },
  'schet-sosedi': { r: 'schet', kratko: 'Соседи числа', gen: sosedi },
  'schet-sostav': { r: 'schet', kratko: 'Числовые домики', gen: sostav },
  'schet-zadachi': { r: 'schet', kratko: 'Задачи', gen: zadachi },
  'schet-figury': { r: 'schet', kratko: 'Фигуры', gen: figury },
  'logika-lishnee': { r: 'logika', kratko: 'Что лишнее', gen: lishnee },
  'logika-ryad': { r: 'logika', kratko: 'Что дальше', gen: ryad },
  'logika-para': { r: 'logika', kratko: 'Найди пару', gen: para },
  'logika-labirint': { r: 'logika', kratko: 'Лабиринт', gen: labirint },
  'logika-poryadok': { r: 'logika', kratko: 'По порядку', gen: poryadok },
  'zvuki-pervyy': { r: 'zvuki', kratko: 'Первый звук', gen: pervyy },
  'zvuki-slogi': { r: 'zvuki', kratko: 'Слоги', gen: slogi },
  'zvuki-gde': { r: 'zvuki', kratko: 'Где звук', gen: gde },
  'zvuki-tverdo': { r: 'zvuki', kratko: 'Твёрдый, мягкий', gen: tverdo },
  'zvuki-bukva': { r: 'zvuki', kratko: 'Найди букву', gen: bukva },
  'zvuki-soedini': { r: 'zvuki', kratko: 'Буква и картинка', gen: soedinibukvu },
  'ruka-obvedi': { r: 'ruka', kratko: 'Пунктир', gen: obvedi, bezOtvetov: true },
  'ruka-dorozhki': { r: 'ruka', kratko: 'Дорожки', gen: dorozhki, bezOtvetov: true },
  'ruka-uzor': { r: 'ruka', kratko: 'Узоры по клеткам', gen: uzor, bezOtvetov: true },
  'ruka-tochki': { r: 'ruka', kratko: 'По точкам', gen: tochki },
  'ruka-shtrihovka': { r: 'ruka', kratko: 'Штриховка', gen: shtrihovka, bezOtvetov: true },
  'ruka-polovinka': { r: 'ruka', kratko: 'Половинка', gen: polovinka },
  'vnimanie-otlichiya': { r: 'vnimanie', kratko: 'Отличия', gen: otlichiya },
  'vnimanie-takoy-zhe': { r: 'vnimanie', kratko: 'Найди такую же', gen: takoyzhe },
  'vnimanie-zapomni': { r: 'vnimanie', kratko: 'Запомни', gen: zapomni },
  'vnimanie-poisk': { r: 'vnimanie', kratko: 'Найди всех', gen: poisk },
  'mir-vremena': { r: 'mir', kratko: 'Времена года', gen: vremena },
  'mir-zhivotnye': { r: 'mir', kratko: 'Животные', gen: zhivotnye },
  'mir-ovoshchi': { r: 'mir', kratko: 'Овощи и фрукты', gen: ovoshchi },
  'mir-doroga': { r: 'mir', kratko: 'Дорога', gen: doroga },
  'plan-8-nedel': { r: 'obshee', kratko: 'План', gen: plan, bezOtvetov: true },
  'karta-gotovnosti': { r: 'obshee', kratko: 'Карта умений', gen: karta, bezOtvetov: true },
};

/** Лист по виду, номеру и возрасту: { list, otvety } (otvety – null, где проверять нечего). */
export function sobratList(tip, seed = 1, age = '5-6', opts = {}) {
  const t = TIPY[tip];
  if (!t) throw new Error(`нет листа ${tip}`);
  const draw = t.gen(sdelatPartiyu(seed), age, opts);
  return { tip, list: draw(false), otvety: t.bezOtvetov ? null : draw(true) };
}

/** Набор конструктора: все листы раздела или по одному листу из каждого раздела. Виды не повторяются. */
export function sobratNabor(razdel = 'vse', age = '5-6', nomer = 1) {
  const n = Math.max(1, Math.floor(Number(nomer) || 1));
  const vidy = (r) => Object.keys(TIPY).filter((k) => TIPY[k].r === r);
  const tipy = razdel === 'vse'
    ? ['schet', 'logika', 'zvuki', 'ruka', 'vnimanie', 'mir'].map((r, i) => vidy(r)[(n - 1 + i) % vidy(r).length])
    : vidy(razdel);
  return tipy.map((tip, i) => sobratList(tip, n * 101 + i + (age === '6-7' ? 5000 : 0), age));
}

/** Проверка умений: только отмеченное, без баллов и процентов. */
export function proveritGotovnost(otvety = {}) {
  const itogi = GOTOVNOST_RAZDELY.map((r) => {
    const v = r.voprosy.map(([id]) => otvety[id]).filter(Boolean);
    const poka = v.filter((x) => x === 'poka').length;
    const pochti = v.filter((x) => x === 'pochti').length;
    const umeet = v.filter((x) => x === 'umeet').length;
    const status = !v.length ? 'пока не отмечено' : poka ? 'стоит спокойно повторить' : pochti ? 'почти всё получается' : 'отмеченное получается';
    return { id: r.id, title: r.title, umeet, pochti, poka, status, listy: poka || pochti ? r.listy : [] };
  });
  const otmecheno = itogi.reduce((s, x) => s + x.umeet + x.pochti + x.poka, 0);
  const povtor = itogi.filter((x) => x.poka || x.pochti);
  const sovet = !otmecheno
    ? 'Отметьте то, что видели сами, – здесь появится подсказка, какие листы выбрать.'
    : povtor.length
      ? `Можно вернуться к темам: ${povtor.map((x) => x.title.toLowerCase()).join(', ')}.`
      : 'Всё отмеченное уже получается. Можно просто играть с листами в удовольствие.';
  return { itogi, povtor, sovet, otmecheno, pometka: 'Это не диагностика и не экзамен. В первый класс принимают без испытаний, и школа не решает по этому списку.' };
}

// Фото → контурный рисунок для раскрашивания. Без нейросети и без браузера (чтобы проверять тестом):
// гасим мелкий узор, находим края предметов по яркости и цвету, ведём вдоль них ровную линию
// и отдельно добавляем тёмные чёрточки — глаза, рот, швы.

/** Размытие по Гауссу. За краем картинки — её крайние точки. */
export function blur(src, w, h, sigma) {
  const r = Math.max(1, Math.ceil(sigma * 2.6));
  const k = Float32Array.from({ length: r + 1 }, (_, i) => Math.exp((-i * i) / (2 * sigma * sigma)));
  const sum = k.reduce((s, v, i) => s + (i ? 2 * v : v), 0);
  for (let i = 0; i <= r; i++) k[i] /= sum;
  const a = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const o = y * w;
    for (let x = 0; x < w; x++) {
      let v = src[o + x] * k[0];
      for (let j = 1; j <= r; j++) v += k[j] * (src[o + (x < j ? 0 : x - j)] + src[o + (x + j < w ? x + j : w - 1)]);
      a[o + x] = v;
    }
  }
  const b = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const o = y * w;
    for (let x = 0; x < w; x++) b[o + x] = a[o + x] * k[0];
    for (let j = 1; j <= r; j++) {
      const [u, d, c] = [Math.max(0, y - j) * w, Math.min(h - 1, y + j) * w, k[j]];
      for (let x = 0; x < w; x++) b[o + x] += c * (a[u + x] + a[d + x]);
    }
  }
  return b;
}

/** Среднее по квадрату со стороной 2r + 1 — одинаково быстро при любом r. */
export function box(src, w, h, r) {
  const a = new Float32Array(w * h);
  const at = (i, n) => (i < 0 ? 0 : i < n ? i : n - 1);
  const [plus, minus] = [r, -r - 1].map((d) => Int32Array.from({ length: w }, (_, x) => at(x + d, w))); // кто входит в сумму и кто выходит
  for (let y = 0; y < h; y++) {
    const o = y * w;
    let s = 0;
    for (let i = -r - 1; i < r; i++) s += src[o + at(i, w)];
    for (let x = 0; x < w; x++) {
      s += src[o + plus[x]] - src[o + minus[x]];
      a[o + x] = s;
    }
  }
  const b = new Float32Array(w * h);
  const s = new Float64Array(w);
  const share = 1 / (2 * r + 1) ** 2;
  for (let i = -r - 1; i < r; i++) { const o = at(i, h) * w; for (let x = 0; x < w; x++) s[x] += a[o + x]; }
  for (let y = 0; y < h; y++) {
    const [o, p, m] = [y * w, at(y + r, h) * w, at(y - r - 1, h) * w];
    for (let x = 0; x < w; x++) { s[x] += a[p + x] - a[m + x]; b[o + x] = s[x] * share; }
  }
  return b;
}
/** Среднее по большому кругу: два квадрата подряд. */
const around = (p, w, h, r) => box(box(p, w, h, Math.round(r)), w, h, Math.round(r));

/**
 * Убрать мелкий узор (трава, ткань, шерсть), а края предметов оставить на месте: размываем так, что узор пропал,
 * и несколько раз возвращаем по этой подсказке только то, что крупнее (катящийся управляемый фильтр).
 */
function calm(p, w, h, r, steps = 4) {
  const n = w * h;
  const mp = box(p, w, h, r);
  const g = blur(p, w, h, r * 0.7);
  const [gg, gp] = [new Float32Array(n), new Float32Array(n)];
  for (let step = 0; step < steps; step++) {
    const mg = box(g, w, h, r);
    for (let i = 0; i < n; i++) { gg[i] = g[i] * g[i]; gp[i] = g[i] * p[i]; }
    const [a, b] = [box(gg, w, h, r), box(gp, w, h, r)];
    for (let i = 0; i < n; i++) {
      a[i] = (b[i] - mg[i] * mp[i]) / (Math.max(0, a[i] - mg[i] * mg[i]) + 0.0006);
      b[i] = mp[i] - a[i] * mg[i];
    }
    const [A, B] = [box(a, w, h, r), box(b, w, h, r)];
    for (let i = 0; i < n; i++) g[i] = A[i] * g[i] + B[i];
  }
  return g;
}

/** Края по всем каналам сразу: [поперёк края x, y, сила края]. */
export function edges(channels, w, h, sigma) {
  const [E, F, G, nx, ny, power] = Array.from({ length: 6 }, () => new Float32Array(w * h));
  for (const p of channels) {
    for (let y = 0; y < h; y++) {
      const [m, u, d] = [y * w, Math.max(0, y - 1) * w, Math.min(h - 1, y + 1) * w];
      for (let x = 0; x < w; x++) {
        const l = x ? x - 1 : 0;
        const r = x < w - 1 ? x + 1 : x;
        const gx = p[u + r] + 2 * p[m + r] + p[d + r] - p[u + l] - 2 * p[m + l] - p[d + l];
        const gy = p[d + l] + 2 * p[d + x] + p[d + r] - p[u + l] - 2 * p[u + x] - p[u + r];
        E[m + x] += gx * gx;
        F[m + x] += gx * gy;
        G[m + x] += gy * gy;
      }
    }
  }
  const [e, f, g] = [E, F, G].map((q) => blur(q, w, h, sigma));
  for (let i = 0; i < nx.length; i++) {
    const angle = 0.5 * Math.atan2(2 * f[i], e[i] - g[i]);
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    nx[i] = x;
    ny[i] = y;
    power[i] = Math.sqrt(Math.max(0, E[i] * x * x + 2 * F[i] * x * y + G[i] * y * y));
  }
  return [nx, ny, power];
}

/** Значение между точками. */
export function at(p, w, h, x, y) {
  const cx = x < 0 ? 0 : x > w - 1.001 ? w - 1.001 : x;
  const cy = y < 0 ? 0 : y > h - 1.001 ? h - 1.001 : y;
  const ix = cx | 0;
  const iy = cy | 0;
  const fx = cx - ix;
  const i = iy * w + ix;
  return (p[i] * (1 - fx) + p[i + 1] * fx) * (1 - cy + iy) + (p[i + w] * (1 - fx) + p[i + w + 1] * fx) * (cy - iy);
}

/** Тёмные чёрточки: узкое размытие минус широкое, поперёк края. Плюс — тёмная линия. */
function dashes(p, nx, ny, w, h, sigma) {
  const r = Math.ceil(sigma * 1.6 * 2.2);
  const gauss = (s) => { const g = Array.from({ length: r + 1 }, (_, i) => Math.exp((-i * i) / (2 * s * s))); const sum = g.reduce((q, v, i) => q + (i ? 2 * v : v), 0); return g.map((v) => v / sum); };
  const wide = gauss(sigma * 1.6);
  const k = Float32Array.from(gauss(sigma), (v, i) => wide[i] - v);
  const D = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let v = p[i] * k[0];
      for (let j = 1; j <= r; j++) v += k[j] * (at(p, w, h, x + nx[i] * j, y + ny[i] * j) + at(p, w, h, x - nx[i] * j, y - ny[i] * j));
      D[i] = v;
    }
  }
  return D;
}

/** Усреднить вдоль края: линия становится плавной, а случайные точки гаснут. Слабее low — не считаем, там линии нет. */
export function flow(D, nx, ny, w, h, along, low) {
  const n = Math.ceil(along * 2);
  const q = Float32Array.from({ length: n + 1 }, (_, i) => Math.exp((-i * i) / (2 * along * along)));
  const H = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (D[i] < low) continue;
      let s = D[i];
      let c = 1;
      for (let way = -1; way < 2; way += 2) {
        let px = x;
        let py = y;
        let tx = -ny[i] * way;
        let ty = nx[i] * way;
        for (let j = 1; j <= n; j++) {
          px += tx;
          py += ty;
          if (px < 0 || py < 0 || px > w - 1 || py > h - 1) break;
          const o = Math.round(py) * w + Math.round(px);
          s += D[o] * q[j];
          c += q[j];
          const same = nx[o] * ty - ny[o] * tx < 0 ? -1 : 1; // у направления нет начала и конца — держим своё
          tx = -ny[o] * same;
          ty = nx[o] * same;
        }
      }
      H[i] = s / c;
    }
  }
  return H;
}

/** Оставить связные линии: не короче min точек по большей стороне и хотя бы с одной уверенной точкой (2). */
export function sweep(mask, w, h, min) {
  const seen = new Uint8Array(mask.length);
  const stack = [];
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || seen[start]) continue;
    const part = [start];
    seen[start] = 1;
    stack.push(start);
    let [x1, x2, y1, y2, sure] = [w, 0, h, 0, 0];
    while (stack.length) {
      const i = stack.pop();
      const x = i % w;
      const y = (i / w) | 0;
      if (mask[i] === 2) sure = 1;
      if (x < x1) x1 = x;
      if (x > x2) x2 = x;
      if (y < y1) y1 = y;
      if (y > y2) y2 = y;
      for (let Y = Math.max(0, y - 1); Y <= Math.min(h - 1, y + 1); Y++) {
        for (let X = Math.max(0, x - 1); X <= Math.min(w - 1, x + 1); X++) {
          const j = Y * w + X;
          if (seen[j] || !mask[j]) continue;
          seen[j] = 1;
          part.push(j);
          stack.push(j);
        }
      }
    }
    if (!sure || Math.max(x2 - x1, y2 - y1) < min) for (const i of part) mask[i] = 0;
  }
  return mask;
}

export const ramp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Гребень толщиной в точку — в ровную линию пером толщины thick (на фото в 1200 точек). extra — что нарисовать ещё, 0..1. */
export function pen(mask, w, h, thick, extra) {
  const s = (thick / 2.5) * (Math.max(w, h) / 1200);
  return blur(Float32Array.from(mask, (v) => (v ? 1 : 0)), w, h, s).map((v, i) => Math.max(ramp(((v * s) / 0.183 - 0.7) / 0.6), extra[i]));
}

/** Вдвое меньшая картинка. */
function half(p, w, h) {
  const [W, H] = [w >> 1, h >> 1];
  const o = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = 2 * (y * w + x);
      o[y * W + x] = (p[i] + p[i + 1] + p[i + w] + p[i + w + 1]) / 4;
    }
  }
  return o;
}

/**
 * Подготовить фото один раз. Дальше «больше линий» и «толще» считают только то, что от них зависит.
 * @param rgba точки фото
 * @returns (detail, thick) => Float32Array: 1 — линия, 0 — бумага, между ними — сглаженный край линии;
 *          detail 0 — только главное, 1 — много линий; thick — толщина линии на фото в 1200 точек
 */
export function prepare(rgba, w, h) {
  const n = w * h;
  const k = Math.max(w, h) / 1200;
  const rgb = [0, 1, 2].map((c) => {
    const p = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = rgba[i * 4 + 3] / 255; p[i] = (rgba[i * 4 + c] / 255) * a + 1 - a; } // прозрачное — белое
    return p;
  });
  const sum = (p, a, b, c) => { const v = new Float32Array(p[0].length); for (let i = 0; i < v.length; i++) v[i] = a * p[0][i] + b * p[1][i] + c * p[2][i]; return v; };
  // Яркость и цвет: рыжая собака на зелёной траве по яркости почти не отличается, а по цвету — сразу
  const looks = (p) => [sum(p, 0.3, 0.55, 0.15), sum(p, 0.9, -0.9, 0), sum(p, -0.45, -0.45, 0.9)];

  // Края предметов ищем на вдвое меньшей картинке: это вчетверо быстрее, а линии те же
  const [W, H, K] = [w >> 1, h >> 1, k / 2];
  const small = rgb.map((p) => half(p, w, h));
  const near = (x, y) => Math.min(H - 1, y >> 1) * W + Math.min(W - 1, x >> 1);

  // Тёмные чёрточки — с полной: глаза и рот мельче всего остального
  const [nx, ny] = edges(looks(small).map((p) => blur(p, W, H, 2 * K)), W, H, 3 * K).slice(0, 2).map((p) => {
    const o = new Float32Array(n);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) o[i] = p[near(x, y)];
    return o;
  });
  const lum = calm(sum(rgb, 0.3, 0.55, 0.15), w, h, Math.max(1, Math.round(2.4 * k)), 2);
  const mean = around(lum, w, h, 26 * k);
  const dev = around(lum.map((v, i) => (v - mean[i]) ** 2), w, h, 26 * k);
  const even = lum.map((v, i) => (0.3 * (v - mean[i])) / (Math.sqrt(dev[i]) + 0.14)); // и в тени должно быть видно
  const strokes = dashes(even, nx, ny, w, h, 1.5 * k);
  const soft = flow(strokes, nx, ny, w, h, 5 * k, 0.004);
  const crowd = around(strokes.map((v) => Math.max(0, v)), w, h, 26 * k);

  return (detail = 0.5, thick = 4) => {
    const mix = (few, many) => few * (many / few) ** detail;
    const edge = mix(0.21, 0.075) / K; // какой край уже линия
    const dark = mix(0.042, 0.016); // какая тёмная чёрточка уже линия
    const min = mix(0.06, 0.018) * Math.max(w, h); // короче не рисуем

    // Гребень силы края. Где краёв густо (листва, трава), остаются только самые сильные
    const big = small.map((p) => calm(p, W, H, Math.max(1, Math.round(mix(5, 2) * K))));
    const [ax, ay, raw] = edges(looks(big).map((p) => blur(p, W, H, mix(3, 1.6) * K)), W, H, 3 * K);
    const wave = flow(raw, ax, ay, W, H, 8 * K, edge * 0.2);
    const busy = around(raw, W, H, 26 * K);
    const power = new Float32Array(n);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) power[i] = at(wave, W, H, x / 2 - 0.25, y / 2 - 0.25);
    const mask = new Uint8Array(n);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const j = near(x, y);
        const v = power[i] - 1.3 * busy[j];
        if (v < edge * 0.4 || power[i] < at(power, w, h, x + ax[j], y + ay[j]) || power[i] <= at(power, w, h, x - ax[j], y - ay[j])) continue;
        mask[i] = v > edge ? 2 : 1;
      }
    }
    sweep(mask, w, h, min);
    const thin = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const v = soft[i] - 1.7 * crowd[i]; thin[i] = v > dark ? 2 : v > dark * 0.45 ? 1 : 0; }
    sweep(thin, w, h, min * 0.7);

    const fine = blur(Float32Array.from(thin, (v) => (v ? 1 : 0)), w, h, Math.max(0.6, 0.12 * thick * k));
    return pen(mask, w, h, thick, fine.map((v) => ramp((v - 0.25) / 0.4)));
  };
}
export const kontur = (rgba, w, h, detail, thick) => prepare(rgba, w, h)(detail, thick);

/** Увеличить готовый рисунок для печати: края линий остаются ровными и чёткими. */
export function enlarge(mask, w, h, times) {
  const [W, H] = [w * times, h * times];
  const out = new Uint8ClampedArray(W * H * 4).fill(255);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v = at(mask, w, h, (x + 0.5) / times - 0.5, (y + 0.5) / times - 0.5);
      const c = 255 - 235 * Math.min(1, Math.max(0, (v - 0.5) * 2 + 0.5));
      const i = (y * W + x) * 4;
      out[i] = out[i + 1] = out[i + 2] = c;
    }
  }
  return out;
}

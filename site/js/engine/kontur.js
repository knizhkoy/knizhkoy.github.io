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
  for (let y = 0; y < h; y++) {
    const o = y * w;
    let s = 0;
    for (let i = -r - 1; i < r; i++) s += src[o + at(i, w)];
    for (let x = 0; x < w; x++) {
      s += src[o + at(x + r, w)] - src[o + at(x - r - 1, w)];
      a[o + x] = s;
    }
  }
  const b = new Float32Array(w * h);
  const s = new Float64Array(w);
  const area = (2 * r + 1) ** 2;
  for (let i = -r - 1; i < r; i++) { const o = at(i, h) * w; for (let x = 0; x < w; x++) s[x] += a[o + x]; }
  for (let y = 0; y < h; y++) {
    const [o, p, m] = [y * w, at(y + r, h) * w, at(y - r - 1, h) * w];
    for (let x = 0; x < w; x++) { s[x] += a[p + x] - a[m + x]; b[o + x] = s[x] / area; }
  }
  return b;
}
/** Среднее по большому кругу: два квадрата подряд. */
const around = (p, w, h, r) => box(box(p, w, h, Math.round(r)), w, h, Math.round(r));

/**
 * Убрать мелкий узор (трава, ткань, шерсть), а края предметов оставить на месте: размываем так, что узор пропал,
 * и несколько раз возвращаем по этой подсказке только то, что крупнее (катящийся управляемый фильтр).
 */
function calm(p, w, h, r) {
  const n = w * h;
  const mp = box(p, w, h, r);
  const g = blur(p, w, h, r * 0.7);
  const [gg, gp] = [new Float32Array(n), new Float32Array(n)];
  for (let step = 0; step < 4; step++) {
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
function edges(channels, w, h, sigma) {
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
function at(p, w, h, x, y) {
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
function flow(D, nx, ny, w, h, along, low) {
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

/**
 * @param rgba точки фото  @param detail 0 — только главное, 1 — много линий  @param thick толщина линии на фото в 1200 точек
 * @returns Float32Array: 1 — линия, 0 — бумага, между ними — сглаженный край линии
 */
export function kontur(rgba, w, h, detail = 0.5, thick = 4) {
  const n = w * h;
  const k = Math.max(w, h) / 1200;
  const mix = (few, many) => few * (many / few) ** detail;
  const edge = mix(0.26, 0.1); // какой край уже линия
  const dark = mix(0.05, 0.022); // какая тёмная чёрточка уже линия
  const min = mix(0.06, 0.018) * Math.max(w, h); // короче не рисуем
  const rgb = [0, 1, 2].map((c) => {
    const p = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = rgba[i * 4 + 3] / 255; p[i] = (rgba[i * 4 + c] / 255) * a + 1 - a; } // прозрачное — белое
    return p;
  });
  const sum = (p, a, b, c) => { const v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = a * p[0][i] + b * p[1][i] + c * p[2][i]; return v; };
  const big = rgb.map((p) => calm(p, w, h, Math.max(1, Math.round(mix(5, 2) * k))));
  // Яркость и цвет: рыжая собака на зелёной траве по яркости почти не отличается, а по цвету — сразу
  const looks = [sum(big, 0.3, 0.55, 0.15), sum(big, 0.9, -0.9, 0), sum(big, -0.45, -0.45, 0.9)];
  const [nx, ny, raw] = edges(looks.map((p) => blur(p, w, h, mix(3, 1.6) * k)), w, h, 3 * k);

  // Края предметов — гребень силы края. Где краёв густо (листва, трава), остаются только самые сильные
  const power = flow(raw, nx, ny, w, h, 8 * k, edge * 0.2);
  const busy = around(raw, w, h, 26 * k);
  const mask = new Uint8Array(n);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const v = power[i] - 1.3 * busy[i];
      if (v < edge * 0.4 || power[i] < at(power, w, h, x + nx[i], y + ny[i]) || power[i] <= at(power, w, h, x - nx[i], y - ny[i])) continue;
      mask[i] = v > edge ? 2 : 1;
    }
  }
  sweep(mask, w, h, min);

  // Тёмные чёрточки берём с более подробной картинки: глаза и рот мельче всего остального
  const lum = calm(sum(rgb, 0.3, 0.55, 0.15), w, h, Math.max(1, Math.round(mix(3, 2) * k)));
  const mean = around(lum, w, h, 26 * k);
  const dev = around(lum.map((v, i) => (v - mean[i]) ** 2), w, h, 26 * k);
  const even = lum.map((v, i) => (0.3 * (v - mean[i])) / (Math.sqrt(dev[i]) + 0.14)); // и в тени должно быть видно
  const strokes = dashes(even, nx, ny, w, h, 1.5 * k);
  const soft = flow(strokes, nx, ny, w, h, 5 * k, dark * 0.2);
  const many = around(strokes.map((v) => Math.max(0, v)), w, h, 26 * k);
  const thin = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const v = soft[i] - 1.7 * many[i]; thin[i] = v > dark ? 2 : v > dark * 0.45 ? 1 : 0; }
  sweep(thin, w, h, min * 0.7);

  // Гребень толщиной в точку — в ровную линию нужной толщины
  const s = (thick / 2.5) * k;
  const wide = blur(Float32Array.from(mask, (v) => (v ? 1 : 0)), w, h, s);
  const small = blur(Float32Array.from(thin, (v) => (v ? 1 : 0)), w, h, Math.max(0.6, 0.3 * s));
  const cut = 0.183 / s;
  const ramp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  return wide.map((v, i) => Math.max(ramp((v / cut - 0.7) / 0.6), ramp((small[i] - 0.25) / 0.4)));
}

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

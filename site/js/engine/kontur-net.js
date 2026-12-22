// Фото → контуры нейросетью: что подать на вход и как из ответа сделать ровные линии для раскрашивания.
// Сама нейросеть лежит в vendor/onnx, запускает её kontur-worker.js.
import { at, blur, box, edges, flow, pen, ramp, sweep } from './kontur.js';

export const SIDE = 448; // длинная сторона снимка для нейросети: меньше — пропадают глаза, больше — лишний мех и вдвое дольше

/** Точки снимка → вход нейросети: красный, зелёный и синий слои подряд, 0..1. */
export function input(rgba, w, h) {
  const n = w * h;
  const x = new Float32Array(3 * n);
  for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) x[c * n + i] = rgba[i * 4 + c] / 255;
  return x;
}

/**
 * Ответ нейросети → рисунок W × H: линии ровной толщины, без штриховки и обрывков.
 * @param paper ответ w × h: 1 — бумага, 0 — линия
 * @returns (detail, thick) => Float32Array — как у prepare в kontur.js
 */
export function fromNet(paper, w, h, W, H) {
  const n = W * H;
  const k = Math.max(W, H) / 1200;
  const big = new Float32Array(n);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) big[i] = 1 - at(paper, w, h, ((x + 0.5) * w) / W - 0.5, ((y + 0.5) * h) / H - 0.5);
  const dark = blur(big, W, H, 1.2 * k);
  const [nx, ny] = edges([dark], W, H, 3 * k); // куда поперёк линии
  const soft = flow(dark, nx, ny, W, H, 5 * k, 0.02); // усредняем вдоль линии: шипы и случайные точки гаснут
  const middle = new Uint8Array(n); // середина линии: темнее соседей поперёк неё
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) middle[i] = soft[i] && soft[i] >= at(soft, W, H, x + nx[i], y + ny[i]) && soft[i] > at(soft, W, H, x - nx[i], y - ny[i]) ? 1 : 0;
  const r = Math.round(22 * k);
  const crowd = box(box(dark, W, H, r), W, H, r); // где линий густо (волосы, трава), остаются только сильные
  const fat = box(dark, W, H, Math.round(6.5 * k)).map((v, i) => (v - 0.5 * crowd[i] > 0.35 && dark[i] > 0.3 ? 1 : 0)); // не линия, а пятно: зрачок, нос
  const spots = blur(fat, W, H, 1.2 * k).map((v) => ramp((v - 0.35) / 0.3));
  const pick = (share, sure, maybe, min) => {
    const m = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (middle[i]) { const v = soft[i] - share * crowd[i]; m[i] = v > sure ? 2 : v > maybe ? 1 : 0; }
    return sweep(m, W, H, min);
  };
  return (detail = 0.5, thick = 4) => {
    const mix = (few, many) => few * (many / few) ** detail;
    const cut = mix(0.32, 0.09); // насколько тёмное уже линия
    const lines = pick(0.95, cut, cut * 0.45, mix(0.05, 0.014) * Math.max(W, H)); // короче не рисуем
    const eyes = pick(0.6, mix(0.34, 0.26), mix(0.2, 0.15), 0.011 * Math.max(W, H)); // мелкое, но очень тёмное остаётся всегда: глаза и рот на небольших лицах
    return pen(lines.map((v, i) => v || eyes[i]), W, H, thick, spots);
  };
}

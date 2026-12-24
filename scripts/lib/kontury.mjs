// Общее для страниц «шаблон …»: фигуры из многоугольников и листы — один крупно, разные размеры, много маленьких, гирлянда, трафарет, большой из четырёх листов.
// Фигура: { x, y, w, h, tela, risunok(rezhim, lw) → svg, trafaret(lw) }. Режимы: kontur — только внешний край, chb — чёрно-белый, cvet — цветной. lw — толщина линии в единицах фигуры.
import { L, P, sheet, text } from './listy.mjs';

export const f = (v) => Number(v.toFixed(2));
export const put = (p, zamknut = true) => `M${p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}${zamknut ? 'Z' : ''}`;
/** Квадратичная кривая точками, без первой. */
export const krivaya = (a, b, c, n = 10) => Array.from({ length: n }, (_, i) => naKrivoy(a, b, c, (i + 1) / n));
export const naKrivoy = (a, b, c, t) => [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * b[i] + t * t * c[i]);
export const zerkalo = (p) => p.map(([x, y]) => [-x, y]).reverse();
export const zvezdaT = (x, y, r, n = 5, k = 0.45, a0 = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = ((a0 + (i * 180) / n) * Math.PI) / 180; const q = i % 2 ? r * k : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; });
export const krugT = (x, y, rx, ry = rx, n = 60) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
/** Плавная замкнутая линия через точки. */
export const gladko = (p, n = 8) => p.flatMap((b, i) => { const [a, c, d] = [p.at(i - 1), p[(i + 1) % p.length], p[(i + 2) % p.length]]; return Array.from({ length: n }, (_, j) => { const t = j / n; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)); }); });
/** Облачко в овале rx × ry: n одинаковых дужек по краю. */
export const oblako = (rx, ry, n, x = 0, y = 0, vypukl = 0.42) => {
  const zapas = (vypukl * Math.PI * (rx + ry)) / n * 0.9;
  const kr = krugT(x, y, rx - zapas, ry - zapas, 720);
  const dl = [0];
  for (let i = 1; i <= 720; i++) dl.push(dl[i - 1] + Math.hypot(kr[i % 720][0] - kr[i - 1][0], kr[i % 720][1] - kr[i - 1][1]));
  const uzly = Array.from({ length: n }, (_, i) => kr[dl.findIndex((v) => v >= (dl[720] * i) / n) % 720]);
  return uzly.flatMap((a, i) => { const [dx, dy] = [uzly[(i + 1) % n][0] - a[0], uzly[(i + 1) % n][1] - a[1]]; return Array.from({ length: 9 }, (_, j) => { const [s, h] = [(1 - Math.cos((Math.PI * j) / 9)) / 2, Math.sin((Math.PI * j) / 9) * vypukl]; return [a[0] + dx * s + dy * h, a[1] + dy * s - dx * h]; }); });
};
export const pryam = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const povernut = (p, grad, [cx, cy] = [0, 0]) => { const [c, s] = [Math.cos((grad * Math.PI) / 180), Math.sin((grad * Math.PI) / 180)]; return p.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
export const zvezda = (...a) => put(zvezdaT(...a));
export const krug = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;

/** Скругляет углы многоугольника радиусом r (острее ugol градусов поворота). */
export const skruglit = (pts, r, ugol = 32) => {
  const n = pts.length;
  const s = [0];
  for (let i = 0; i < n; i++) s.push(s[i] + Math.hypot(pts[(i + 1) % n][0] - pts[i][0], pts[(i + 1) % n][1] - pts[i][1]));
  const L = s[n];
  const at = (t0) => { const t = ((t0 % L) + L) % L; let i = 0; while (s[i + 1] < t) i++; const q = (t - s[i]) / (s[i + 1] - s[i] || 1); return [0, 1].map((j) => pts[i][j] + (pts[(i + 1) % n][j] - pts[i][j]) * q); };
  const povorot = (i) => { const [a, b, c] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n]]; let d = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs((d * 180) / Math.PI); };
  const ugly = pts.map((_, i) => i).filter((i) => povorot(i) > ugol);
  if (!ugly.length) return pts;
  const rad = ugly.map((i, k) => { const [a, b] = [ugly[(k + ugly.length - 1) % ugly.length], ugly[(k + 1) % ugly.length]]; const d1 = ((s[i] - s[a] + L) % L) || L; const d2 = ((s[b] - s[i] + L) % L) || L; return Math.min(r, d1 * 0.48, d2 * 0.48); });
  const out = [];
  for (let i = 0; i < n; i++) {
    const k = ugly.indexOf(i);
    if (k >= 0) { const [a, b] = [at(s[i] - rad[k]), at(s[i] + rad[k])]; out.push(a, ...krivaya(a, pts[i], b, 7)); continue; }
    if (ugly.every((u, j) => { const d = Math.abs(s[i] - s[u]); return Math.min(d, L - d) >= rad[j]; })) out.push(pts[i]);
  }
  return out;
};

const tochki = (d) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
/** tela: [{ d — многоугольник, c — цвет, sverhu(rezhim, lw) — рисунок на этом теле }] от дальних к ближним; внешний край общий для всех. detali(rezhim, lw) — рисунок поверх всего. */
export const figura = ({ tela, detali = () => '' }) => {
  const p = tela.flatMap((t) => tochki(t.d));
  const [x, y] = [0, 1].map((i) => Math.min(...p.map((q) => q[i])));
  const [w, h] = [Math.max(...p.map((q) => q[0])) - x, Math.max(...p.map((q) => q[1])) - y];
  const kray = (lw) => `<g fill="#222" stroke="#222" stroke-width="${f(lw * 2)}" stroke-linejoin="round">${tela.map((t) => `<path d="${t.d}"/>`).join('')}</g>`;
  const vnutri = (fill) => `<g fill="${fill}">${tela.map((t) => `<path d="${t.d}"/>`).join('')}</g>`;
  return {
    x, y, w, h, tela,
    risunok: (rezhim, lw) => kray(lw) + (rezhim === 'kontur' ? vnutri('#fff') : tela.map((t) => `<path d="${t.d}" fill="${rezhim === 'cvet' ? t.c : '#fff'}" stroke="#222" stroke-width="${f(lw * 0.75)}" stroke-linejoin="round"/>${t.sverhu ? `${t.sverhu(rezhim, f(lw * 0.75))}<path d="${t.d}" fill="none" stroke="#222" stroke-width="${f(lw * 0.75)}" stroke-linejoin="round"/>` : ''}`).join('') + detali(rezhim, f(lw * 0.75))),
    trafaret: (lw) => kray(lw) + vnutri('#dbe4ec'),
  };
};
/** Полуширина фигуры на каждой высоте — для объёмных картинок и прорезей. */
export const polovina = (fig, shag = 0.75) => {
  const kuski = fig.tela.map((t) => tochki(t.d));
  const out = [];
  for (let y = fig.y; y <= fig.y + fig.h + 0.001; y += shag) {
    let m = 0;
    for (const p of kuski) p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if ((a[1] <= y) !== (b[1] <= y)) m = Math.max(m, a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])); });
    out.push([m, y]);
  }
  return out;
};

/** Фигура внутри прямоугольника: по центру, как можно крупнее. lw — толщина линии в миллиметрах. */
export const vpisat = (fig, x, y, w, h, rezhim, lw = 0.7) => {
  const k = Math.min(w / fig.w, h / fig.h);
  return `<g transform="translate(${f(x + w / 2 - (fig.x + fig.w / 2) * k)} ${f(y + h / 2 - (fig.y + fig.h / 2) * k)}) scale(${Number(k.toFixed(4))})">${rezhim === 'trafaret' ? fig.trafaret(lw / k) : fig.risunok(rezhim, lw / k)}</g>`;
};
/** Один крупно на весь лист. */
export const krupno = (fig, rezhim, lw = 0.9) => sheet(P, vpisat(fig, 9, 9, 192, 272, rezhim, lw));
/** Один и тот же в нескольких размерах: высоты в мм, раскладка по рядам. */
export const razmery = (fig, ryady, rezhim) => {
  let y = 10;
  return sheet(P, ryady.map((ryad) => {
    const shir = ryad.map((h) => (h * fig.w) / fig.h);
    const vsego = shir.reduce((a, b) => a + b, 0);
    const zazor = Math.min(14, (192 - vsego) / Math.max(1, ryad.length - 1));
    if (zazor < 1) throw new Error(`ряд ${ryad} шире листа: ${Math.round(vsego)} мм`);
    let x = 105 - (vsego + zazor * (ryad.length - 1)) / 2;
    const vys = Math.max(...ryad);
    const s = ryad.map((h, i) => { const g = vpisat(fig, x, y + vys - h, shir[i], h, rezhim, 0.6) + text(`${Math.round(h / 10)} см`, f(x + shir[i] / 2), y + vys + 4.6, 3.6, 's'); x += shir[i] + zazor; return g; }).join('');
    y += vys + 9;
    return s;
  }).join(''));
};
/** Сетка: figury повторяются по кругу. */
export const setka = (figury, kol, ryadov, rezhim, lw = 0.6) => {
  const [w, h] = [192 / kol, 274 / ryadov];
  return sheet(P, Array.from({ length: kol * ryadov }, (_, i) => vpisat(figury[i % figury.length], 9 + (i % kol) * w + 2, 8 + Math.floor(i / kol) * h + 2, w - 4, h - 4, rezhim, lw)).join(''));
};
/** Гирлянда: шесть на листе, у каждой ушко с дырочкой. */
export const girlyanda = (figury, rezhim, cvet = '#ffd76b') => sheet(P, Array.from({ length: 6 }, (_, i) => {
  const [x, y] = [55 + (i % 2) * 100, 10 + Math.floor(i / 2) * 93];
  const ushko = `<path d="M${x - 5} ${y + 13}V${y + 5}a5 5 0 0 1 10 0v8Z" fill="${rezhim === 'cvet' ? cvet : '#fff'}" stroke="#222" stroke-width=".6"/><circle cx="${x}" cy="${y + 5}" r="1.8" fill="#fff" stroke="#222" stroke-width=".4"/>`;
  const fig = figury[i % figury.length];
  const k = Math.min(90 / fig.w, 79 / fig.h);
  return ushko + vpisat(fig, x - 45, y + 9, 90, fig.h * k, rezhim, 0.6);
}).join(''));
/** Трафарет: внутренность вырезают, лист прикладывают к стеклу. mesta: [x, y, w, h] */
export const trafaret = (figury, mesta, slova = 'Вырежьте серое. Приложите лист к стеклу и промокните губкой с зубной пастой или искусственным снегом.') => sheet(P, mesta.map((m, i) => vpisat(figury[i % figury.length], ...m, 'trafaret', 0.5)).join('') + text(slova, 105, 285, 3.7, 's'));
/** Большой из четырёх листов: по 10 мм нахлёста, подпись в углу. bok — листы лёжа, для широких фигур. */
export const izChetyryoh = (fig, rezhim, lw = 1.4, bok = false) => [0, 1, 2, 3].map((i) => {
  const [cx, cy] = [i % 2, Math.floor(i / 2)];
  const [W, H, N] = bok ? [287, 200, 10] : [200, 287, 10];
  const [SW, SH] = [2 * W - N, 2 * H - N];
  const kley = (cx ? '' : `<path d="M${5 + W - N} 5V${5 + H}" stroke="#bbb" stroke-width=".25" stroke-dasharray="2 2"/>`) + (cy ? '' : `<path d="M5 ${5 + H - N}H${5 + W}" stroke="#bbb" stroke-width=".25" stroke-dasharray="2 2"/>`);
  return sheet(bok ? L : P, `<svg x="5" y="5" width="${W}" height="${H}" viewBox="${cx * (W - N)} ${cy * (H - N)} ${W} ${H}">${vpisat(fig, 6, 6, SW - 12, SH - 12, rezhim, lw)}</svg>${kley}${text(`${['верхний левый', 'верхний правый', 'нижний левый', 'нижний правый'][i]}, книжкой.рф`, cx ? W - 2 : 12, cy ? H + 2 : 11, 3, 's', ` style="text-anchor:${cx ? 'end' : 'start'}"`)}`, false);
});
/** Картинка карточки: фигура в поле 100 × 100. */
export const kartinka = (fig, rezhim, fon = '#fff', pole = 5, lw = 0.9) => `<rect width="100" height="100" fill="${fon}"/>${vpisat(fig, pole, pole, 100 - 2 * pole, 100 - 2 * pole, rezhim, lw)}`;
/** Картинка карточки: уменьшенный лист, стоячий или лежачий. */
export const listikom = (list, fon = '#eaf3fb') => `<rect width="100" height="100" fill="${fon}"/>${list.startsWith('<svg class="sheet" width="297mm"') ? '<svg x="3" y="16.800" width="94" height="66.400" viewBox="0 0 297 210">' : '<svg x="18" y="4" width="64" height="92" viewBox="0 0 210 297">'}${list.replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</svg>`;

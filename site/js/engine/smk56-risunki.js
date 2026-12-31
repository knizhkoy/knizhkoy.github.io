// Чертежи к заданиям: координатный луч, углы, координатная плоскость, окружность и кольцо.
// Части в миллиметрах от левого верхнего угла, те же, что рисуют vSvg() и list-pdf.js. Поле k – имя линии (по нему чертёж проверяет тест).
import { shirina } from './shirina.js';

const INK = '#222222';
const SETKA = '#bbbbbb';
const KEGL = 4.8;
const n2 = (v) => Math.round(v * 1000) / 1000;
const liniya = (x1, y1, x2, y2, lw = 0.4, c = INK, k = '') => ({ d: `M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}`, m: [0, 0, 1], stroke: c, lw, ...(k ? { k } : {}) });
const slovo = (t, x, y, k = '') => ({ t: String(t), x: n2(x), y: n2(y), size: KEGL, c: INK, sleva: true, ...(k ? { k } : {}) });
const poCentru = (t, x, y, k) => slovo(t, x - shirina(String(t), KEGL) / 2, y, k);
function okr(cx, cy, r, { fill = 'none', lw = 0.4, k = '' } = {}) {
  const tochki = Array.from({ length: 72 }, (_, i) => `${n2(cx + r * Math.cos((i * Math.PI) / 36))} ${n2(cy + r * Math.sin((i * Math.PI) / 36))}`);
  return { d: `M${tochki.join('L')}Z`, m: [0, 0, 1], stroke: INK, lw, fill, ...(k ? { k } : {}) };
}
const tochka = (x, y, k) => ({ ...okr(x, y, 0.8, { fill: INK, lw: 0.2 }), k });

function luch({ s, m, k }) {
  const n = Math.max(m, k) + 1;
  const x0 = 6;
  const u = 140 / n;
  const y = 9;
  const els = [liniya(x0, y, 156, y), liniya(156, y, 152.5, y - 1.5), liniya(156, y, 152.5, y + 1.5)];
  for (let i = 0; i <= n; i += 1) els.push(liniya(x0 + i * u, y - 1.4, x0 + i * u, y + 1.4, 0.35, INK, 'delenie'));
  els.push(poCentru('0', x0, y + 7, 'nol'), poCentru(s * m, x0 + m * u, y + 7, 'metka'));
  els.push(tochka(x0 + k * u, y, 'tochka'), poCentru('A', x0 + k * u, y - 3, 'bukva'));
  return { w: 160, h: 18, els };
}

function ugol({ ves, a }) {
  const x = ves === 180 ? 32 : 18;
  const y = 25;
  const R = 22;
  const na = (g, r) => [x + r * Math.cos((g * Math.PI) / 180), y - r * Math.sin((g * Math.PI) / 180)];
  const luchK = (g, k) => { const [px, py] = na(g, R); return liniya(x, y, px, py, 0.45, INK, k); };
  const duga = (ot, d, r) => {
    const t = Array.from({ length: 25 }, (_, i) => na(ot + ((d - ot) * i) / 24, r).map(n2).join(' '));
    return { d: `M${t.join('L')}`, m: [0, 0, 1], stroke: INK, lw: 0.25, fill: 'none' };
  };
  const podpis = (t, g, r, k) => { const [px, py] = na(g, r); return poCentru(t, px, py + 1.7, k); };
  const els = [luchK(0, 'nachalo'), luchK(a, 'seredina'), luchK(ves, 'konec'), tochka(x, y, 'vershina'),
    duga(0, a, 6), duga(a, ves, 8),
    podpis(`${a}°`, a / 2, a < 40 ? 19 : 14, 'izvestno'), podpis('?', (a + ves) / 2, 14, 'iskomoe')];
  return { w: ves === 180 ? 64 : 48, h: 27, els };
}

/** Клетка координатной плоскости, мм. */
export const KLETKA = 4;
function ploskost({ x, y }) {
  const c = KLETKA;
  const ox = 27;
  const oy = 25;
  const L = 5.5 * c;
  const els = [];
  for (let i = -5; i <= 5; i += 1) {
    els.push(liniya(ox + i * c, oy - 5 * c, ox + i * c, oy + 5 * c, 0.15, SETKA), liniya(ox - 5 * c, oy + i * c, ox + 5 * c, oy + i * c, 0.15, SETKA));
  }
  els.push(liniya(ox - L, oy, ox + L, oy, 0.45, INK, 'osx'), liniya(ox + L, oy, ox + L - 2.4, oy - 1.1), liniya(ox + L, oy, ox + L - 2.4, oy + 1.1));
  els.push(liniya(ox, oy + L, ox, oy - L, 0.45, INK, 'osy'), liniya(ox, oy - L, ox - 1.1, oy - L + 2.4), liniya(ox, oy - L, ox + 1.1, oy - L + 2.4));
  els.push(liniya(ox + c, oy - 1, ox + c, oy + 1), liniya(ox - 1, oy - c, ox + 1, oy - c));
  els.push(slovo('x', ox + L + 0.6, oy - 1), slovo('y', ox + 1.8, oy - L + 2), slovo('0', ox - 3.4, oy + 4.6), poCentru('1', ox + c, oy + 4.6, 'edx'), slovo('1', ox - 3.8, oy - c + 1.7, 'edy'));
  const px = ox + x * c;
  const py = oy - y * c;
  els.push(tochka(px, py, 'tochka'), slovo('A', x > 0 ? px + 1.2 : px - 4.6, y > 0 ? py - 1.2 : py + 4.6, 'bukva'));
  return { w: 54, h: 50, els };
}

function krug({ chto, n }) {
  const c = 14;
  const R = 12.5;
  const els = [okr(c, c, R, { k: 'okruzhnost' }), tochka(c, c, 'centr')];
  els.push(chto === 'r' ? liniya(c, c, c + R, c, 0.4, INK, 'radius') : liniya(c - R, c, c + R, c, 0.4, INK, 'diametr'));
  els.push(poCentru(`${n} см`, chto === 'r' ? c + R / 2 - 1 : c, c - 2, 'razmer'));
  return { w: 28, h: 28, els };
}

function kolco({ R, q }) {
  const c = 14;
  return { w: 28, h: 28, els: [okr(c, c, 12.5, { k: 'bolshaya' }), okr(c, c, (12.5 * q) / R, { k: 'malaya' }), tochka(c, c, 'centr')] };
}

const VIDY = { luch, ugol, ploskost, krug, kolco };
export const risunok = (ris) => VIDY[ris.vid](ris);
/** Сдвинуть части чертежа. */
export const sdvinut = (els, dx, dy) => els.map((e) => (e.d ? { ...e, m: [dx, dy, 1] } : { ...e, x: n2(e.x + dx), y: n2(e.y + dy) }));

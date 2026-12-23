// Рамки на лист А4: середина прозрачная, рисунки по краям. Один рисунок годится и стоя, и лёжа: места считаются от краёв листа.
// m: cvet — цветная, chb — раскраска. Всё в миллиметрах листа.
import { cvetok } from './cvety.mjs';
import { f, gladko, krug, put, vpisat, zvezdaT } from './kontury.mjs';
import { at, det, lin, okrugl } from './podelki.mjs';
import { bant, cv, klip, o, pryanichek, serdce, shar, trostochka, zvyozdochka } from './ukrasheniya.mjs';
import { list as listT, oblako as oblakoT, scena, truba } from './poetapno.mjs';
import { UZOR } from './girlyandy.mjs';
import { risovannaya } from './risovannye.mjs';
import { ris } from './vse-risunki.mjs';

const C = 'cvet';
const sl = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
const cc = (m, c) => (m === C ? c : '#222');

/* ---------- Полоса, окно, герои ---------- */
/** okno — отступы [слева, справа, сверху, снизу]; r — скругление. */
const okno = (W, H, [l, p, v, n], r) => okrugl(l, v, W - l - p, H - v - n, r);
/** Цветная полоса вокруг прозрачной середины; uzor — что нарисовать на полосе. */
const polosa = (W, H, ok, r, c, m, uzor = '') => {
  const d = `M0 0H${W}V${H}H0Z${okno(W, H, ok, r)}`;
  return (m === C ? `<path d="${d}" fill="${c}" fill-rule="evenodd"/>` : '') + (uzor ? klip(d, uzor).replace('<path ', '<path clip-rule="evenodd" ') : '');
};
const kray = (W, H, ok, r, c, lw, m) => `<path d="${okno(W, H, ok, r)}" fill="none" stroke="${cc(m, c)}" stroke-width="${m === C ? lw : 0.8}" stroke-linejoin="round"/>`;

const bely = (s, w) => s.replace(/fill="(?!none)[^"]*"/g, 'fill="#fff"').replace(/stroke="[^"]*"/g, 'stroke="#fff"').replace(/stroke-width="[^"]*"/g, `stroke-width="${f(w)}"`);
/** Рисунок по шагам наклейкой: белая кайма, левый верхний угол квадрата в x, y, сторона w. */
const naklejka = (adres, x, y, w, m, { lw = 0.75, ug = 0, zerk = false, kayma = 1.5 } = {}) => {
  const s = scena({ sostav: [['a', x, y, w]] }, { a: ris(adres) }, m === C, lw);
  const [cx, cy] = [f(x + w / 2), f(y + w / 2)];
  const vse = (kayma ? bely(s, ((lw + 2 * kayma) * 100) / w) : '') + s;
  return ug || zerk ? `<g transform="${ug ? `rotate(${ug} ${cx} ${cy})` : ''}${zerk ? ` translate(${f(2 * x + w)} 0) scale(-1 1)` : ''}">${vse}</g>` : vse;
};
const geroi = {};
const G = (dir, n) => (geroi[`${dir}/${n}`] ??= risovannaya(dir, n));
/** Нарисованный герой: x — середина, y — земля, h — рост. */
const stoit = (dir, n, x, y, h, m, kayma = 1.5) => {
  const fig = G(dir, n); const k = h / fig.h;
  return `<g transform="translate(${f(x - (fig.x + fig.w / 2) * k)} ${f(y - (fig.y + fig.h) * k)}) scale(${Number(k.toFixed(4))})">${kayma ? fig.kayma(kayma / k) : ''}${fig.risunok(m === C ? 'cvet' : 'chb', 0.6 / k)}</g>`;
};
/** Место от угла листа: l/p — слева/справа, v/n — сверху/снизу, s — посередине; dx, dy — отступ от края. */
const mesto = (W, H, ugol, dx, dy, w) => [ugol[0] === 'l' ? dx : ugol[0] === 'p' ? W - dx - w : W / 2 + dx - w / 2, ugol[1] === 'v' ? dy : ugol[1] === 'n' ? H - dy - w : H / 2 + dy - w / 2];
const rasstavit = (W, H, spisok, m) => spisok.map(([adres, ugol, dx, dy, w, more]) => naklejka(adres, ...mesto(W, H, ugol, dx, dy, w), w, m, more)).join('');

/** Точки вдоль скруглённого прямоугольника: [x, y, угол касательной, пройдено 0..1]. */
const poKrayu = (W, H, otstup, r, n, sdvig = 0) => {
  const [w, h] = [W - 2 * otstup - 2 * r, H - 2 * otstup - 2 * r]; const q = (Math.PI * r) / 2;
  const kuski = [[w, (t) => [otstup + r + t, otstup, 0]], [q, (t) => { const a = t / r; return [otstup + r + w + r * Math.sin(a), otstup + r - r * Math.cos(a), (a * 180) / Math.PI]; }], [h, (t) => [W - otstup, otstup + r + t, 90]], [q, (t) => { const a = t / r; return [W - otstup - r + r * Math.cos(a), H - otstup - r + r * Math.sin(a), 90 + (a * 180) / Math.PI]; }], [w, (t) => [W - otstup - r - t, H - otstup, 180]], [q, (t) => { const a = t / r; return [otstup + r - r * Math.sin(a), H - otstup - r + r * Math.cos(a), 180 + (a * 180) / Math.PI]; }], [h, (t) => [otstup, H - otstup - r - t, 270]], [q, (t) => { const a = t / r; return [otstup + r - r * Math.cos(a), otstup + r - r * Math.sin(a), 270 + (a * 180) / Math.PI]; }]];
  const vsego = kuski.reduce((s, [d]) => s + d, 0);
  return Array.from({ length: n }, (_, i) => { let t = (((i + sdvig) / n) * vsego) % vsego; const g = t / vsego; for (const [d, fn] of kuski) { if (t <= d) return [...fn(t), g]; t -= d; } return [...kuski[0][1](0), g]; });
};
const dlina = (W, H, otstup, r) => 2 * (W + H - 4 * otstup - 4 * r) + 2 * Math.PI * r;
const otr = ([x, y], a, d) => [x + d * Math.cos((a * Math.PI) / 180), y + d * Math.sin((a * Math.PI) / 180)];
const xy = (p) => `${f(p[0])} ${f(p[1])}`;

/* ---------- Мелочи ---------- */
const bely_sneg = (n, W, H, m, z = 1, r = 0.6) => (m === C ? Array.from({ length: n }, (_, i) => `<circle cx="${f(sl(i + z) * W)}" cy="${f(sl(i + z + 300) * H)}" r="${f(r + sl(i + z + 600) * r * 1.4)}" fill="#fff"/>`).join('') : '');
/** Снежинка с веточками. vid — какая из трёх. */
const snezhinka = (x, y, r, c, m, vid = 0, ug = 0) => {
  const luch = [[[0.42, 0.24], [0.68, 0.2]], [[0.36, 0.2], [0.58, 0.26], [0.8, 0.14]], [[0.6, 0.32]]][vid];
  const d = Array.from({ length: 6 }, (_, i) => { const a = i * 60 + ug; const p = (q, b, dd) => otr(otr([x, y], a, r * q), a + b, r * dd); return `M${f(x)} ${f(y)}L${xy(otr([x, y], a, r))}` + luch.map(([q, l]) => `M${xy(p(q, 50, l))}L${xy(otr([x, y], a, r * q))}L${xy(p(q, -50, l))}`).join(''); }).join('');
  return `<path d="${d}" fill="none" stroke="${cc(m, c)}" stroke-width="${f(m === C ? Math.max(0.5, r * 0.11) : 0.5)}" stroke-linecap="round" stroke-linejoin="round"/>${vid === 2 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.2)}" fill="${m === C ? c : '#fff'}" stroke="${cc(m, c)}" stroke-width=".5"/>` : ''}`;
};
/** Сугробы внизу листа: высоты у левого края, в середине и у правого. */
const sugrob = (W, H, a, b, c, m, cvet = '#fff') => det(`M-2 ${H + 2}V${f(H - a)}C${f(W * 0.2)} ${f(H - a - 7)} ${f(W * 0.3)} ${f(H - b)} ${f(W / 2)} ${f(H - b)}S${f(W * 0.8)} ${f(H - c - 7)} ${W + 2} ${f(H - c)}V${H + 2}Z`, cvet, m, m === C ? 0.01 : 0.7);
const sosna = (x, y, k, m, c = '#3f9d6b', sneg = true) => at(x, y, det('M-4 -8H4V4H-4Z', '#8a5a3a', m, 0.5 / k) + [[-78, 20], [-58, 27], [-36, 34]].map(([b, w]) => det(`M0 ${b}L${w} ${b + 32}H${-w}Z`, c, m, 0.6 / k) + (sneg ? det(`M0 ${b}L${f(w * 0.45)} ${f(b + 14.4)}Q0 ${b + 20} ${f(-w * 0.45)} ${f(b + 14.4)}Z`, '#fff', m, 0.4 / k) : '')).join(''), 0, k);
/** Лампочка гирлянды: висит из точки x, y под углом a. */
const lampochka = (x, y, a, c, m, k = 1) => at(x, y, (m === C ? `<circle cy="6" r="7.500" fill="${c}" opacity=".22"/>` : '') + det('M-1.700 -1.200H1.700V2H-1.700Z', '#4a5568', m, 0.4) + det('M-1.900 1.800C-5 6 -3.600 11.500 0 13C3.600 11.500 5 6 1.900 1.800Z', c, m, 0.6) + (m === C ? '<path d="M-1.700 5.500Q-2.300 8 -1 10" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".8"/>' : ''), a, k);
const OGNI = ['#ffd23f', '#e5484d', '#4aa8e8', '#4bab78', '#ff9f3b', '#ff8fb0'];
/** Провод волной по краю и лампочки внутрь листа. */
const ogonki = (W, H, m, otstup = 7, shag = 15) => { const n = Math.round(dlina(W, H, otstup, 9) / shag); const p = poKrayu(W, H, otstup, 9, n, 0.5); const pr = p.flatMap(([x, y, a], i) => { const [x2, y2] = [p[(i + 1) % n][0], p[(i + 1) % n][1]]; return [[x, y], otr([(x + x2) / 2, (y + y2) / 2], a - 90, 2.6)]; }); return `<path d="${put(gladko(pr, 6))}" fill="none" stroke="${cc(m, '#3c6e47')}" stroke-width=".9"/>` + p.map(([x, y, a], i) => lampochka(x, y, a, OGNI[i % 6], m)).join(''); };
/** Провод дугами между верхними углами. */
const ogonkiSverhu = (W, y0, provis, dug, m) => { const w = W / dug; const y = (x) => { const t = (x % w) / w; return y0 + provis * 4 * t * (1 - t); }; const n = Math.round(W / 13); return `<path d="M0 ${y0}${Array.from({ length: dug }, (_, i) => `Q${f(i * w + w / 2)} ${f(y0 + provis * 2)} ${f((i + 1) * w)} ${y0}`).join('')}" fill="none" stroke="${cc(m, '#33415c')}" stroke-width=".9"/>` + Array.from({ length: n }, (_, i) => { const x = ((i + 0.5) * W) / n; return lampochka(x, y(x), 0, OGNI[i % 6], m, 0.95); }).join(''); };
/** Флажки на верёвке вдоль верха. */
const flazhki = (W, y0, provis, n, m, cveta = ['#e5484d', '#ffd23f', '#4aa8e8', '#4bab78', '#ff9f3b', '#ff8fb0'], h = 15) => { const y = (x) => y0 + provis * 4 * (x / W) * (1 - x / W); const w = (W - 8) / n; return `<path d="M0 ${y0}Q${f(W / 2)} ${f(y0 + provis * 2)} ${W} ${y0}" fill="none" ${o(0.7)}/>` + Array.from({ length: n }, (_, i) => { const x = 4 + (i + 0.5) * w; const a = (Math.atan((provis * 4 * (1 - (2 * x) / W)) / W) * 180) / Math.PI; return at(x, y(x), det(`M${f(-w * 0.43)} 0H${f(w * 0.43)}L0 ${h}Z`, cveta[i % cveta.length], m, 0.6), a); }).join(''); };
/** Конфетти: цветные кусочки вразброс. */
const konfetti = (n, W, H, m, z = 5, cveta = OGNI) => Array.from({ length: n }, (_, i) => { const [x, y, a, c] = [sl(i + z) * W, sl(i + z + 211) * H, sl(i + z + 407) * 180, cveta[i % cveta.length]]; return i % 3 === 0 ? det(krug(x, y, 1.3), c, m, m === C ? 0.01 : 0.35) : at(x, y, det('M-1.900 -.8H1.900V.8H-1.900Z', c, m, m === C ? 0.01 : 0.35), a); }).join('');

/** Еловая ветка: иголки по обе стороны от линии точек [x, y, угол]. */
const hvoya = (tochki, m, dl = 8.5, gusto = 3) => {
  const cveta = ['#2c7a4b', '#3f9a62', '#5db37d'];
  const d = ['', '', ''];
  tochki.forEach(([x, y, a], i) => { for (let j = 0; j < (m === C ? gusto : 2); j++) { const s = (i + j) % 2 ? 1 : -1; const q = i * 7 + j * 131; const u = a + s * (28 + sl(q) * 42); d[(i + j) % 3] += `M${f(x)} ${f(y)}L${xy(otr([x, y], u, dl * (0.72 + sl(q + 50) * 0.5)))}`; } });
  return m === C ? d.map((s, i) => `<path d="${s}" fill="none" stroke="${cveta[i]}" stroke-width=".75" stroke-linecap="round"/>`).join('') : `<path d="${d.join('')}" fill="none" stroke="#222" stroke-width=".32" stroke-linecap="round"/>`;
};
/** Веточка ёлки: из точки x, y под углом a длиной L. */
const vetka = (x, y, a, L, m, dl = 8) => { const n = Math.round(L / (m === C ? 1.1 : 1.7)); const t = Array.from({ length: n }, (_, i) => { const u = a + 14 * Math.sin((i / n) * 2.2); return [...otr([x, y], u, (i * L) / n), u]; }); return `<path d="M${t.map(xy).join('L')}" fill="none" stroke="${cc(m, '#8a5a3a')}" stroke-width="${m === C ? 1.3 : 0.6}" stroke-linecap="round"/>` + hvoya(t, m, dl, 4); };
const yagody = (x, y, r, m, c = '#e0382f') => [[-0.9, 0.2], [0.9, 0.3], [0, -0.9]].map(([a, b]) => det(krug(x + a * r, y + b * r, r), c, m, 0.5) + (m === C ? `<circle cx="${f(x + a * r - r * 0.3)}" cy="${f(y + b * r - r * 0.35)}" r="${f(r * 0.24)}" fill="#fff"/>` : '')).join('');
/** Угловой букет: ветки ёлки, шары, бант. zx, zy — куда смотрит угол (1 или -1). */
const ugolokNG = (x, y, zx, zy, m, k = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${zx * k} ${zy * k})">${[[4, 62], [26, 48], [48, 40], [70, 52], [88, 62]].map(([a, L]) => vetka(0, 0, a, L, m)).join('')}${shar(28, 9, 6, '#e5484d', m, 0.6)}${shar(10, 30, 6.5, '#4aa8e8', m, 0.6)}${shar(25, 26, 7, '#ffd23f', m, 0.6)}${yagody(41, 20, 2.2, m)}${yagody(17, 45, 2.2, m)}${bant(8, 8, 9, '#e0382f', m, 0.7)}</g>`;

/* ---------- Чем заполнены полосы и что стоит по краям ---------- */
/** Сюжет: цветная полоса с узором, край окна, рисунки по углам. lyozha — кого добавить на листе лёжа. */
const syuzhet = ({ ok, r = 9, fon, kr, uz, geroi, lyozha = [], poverh }) => (W, H, m) => polosa(W, H, ok, r, fon, m, uz ? uz(W, H, m) : '') + kray(W, H, ok, r, kr, 1.6, m) + (poverh ? poverh(W, H, m) : '') + rasstavit(W, H, [...geroi, ...(W > H ? lyozha : [])], m);
const kletka = (c) => (W, H, m) => (m === C ? `<path d="${Array.from({ length: Math.floor(W / 5) }, (_, i) => `M${i * 5 + 5} 0V${H}`).join('')}${Array.from({ length: Math.floor(H / 5) }, (_, i) => `M0 ${i * 5 + 5}H${W}`).join('')}" stroke="${c}" stroke-width=".35" fill="none"/>` : '');
const shahm = (W, H, shag, fn) => { let s = ''; for (let j = 0; j * shag * 0.87 <= H + shag; j++) for (let i = 0; i * shag <= W + shag; i++) s += fn(i * shag + (j % 2 ? shag / 2 : 0), j * shag * 0.87, i, j); return s; };
const lapka = (x, y, k, c, m, ug) => at(x, y, det('M0 -1C4 -1 7 5 4.500 7.500C2.500 9 -2.500 9 -4.500 7.500C-7 5 -4 -1 0 -1Z' + krug(-6.6, -1.6, 2.1) + krug(-2.5, -5.4, 2.3) + krug(2.5, -5.4, 2.3) + krug(6.6, -1.6, 2.1), c, m, m === C ? 0.01 : 0.45 / k), ug, k);
/** Трава с зубчиками вдоль низа листа. */
const trava = (W, H, h, c, m) => { const n = Math.round(W / 3.6); const sh = W / n; return det(`M-2 ${H + 2}V${H - h}${Array.from({ length: n }, (_, i) => `L${f(i * sh + sh * 0.4)} ${f(H - h - 1.5 - sl(i + 3) * 3.5)}L${f(i * sh + sh)} ${f(H - h + 1.6)}`).join('')}V${H + 2}Z`, c, m, m === C ? 0.01 : 0.55); };
const slovoN = (t, x, y, size, c, m, ug = 0) => `<text class="b" transform="translate(${f(x)} ${f(y)}) rotate(${f(ug)})" y="${f(size * 0.36)}" font-size="${size}" style="fill:${m === C ? c : '#fff'};stroke:${m === C ? '#fff' : '#222'};stroke-width:${m === C ? 0.9 : 0.8};paint-order:stroke;stroke-linejoin:round">${t}</text>`;
/** Карандаш торчит из края листа: ug 0 — вверх. */
const karandash = (x, y, ug, dl, s, c, m) => { const [a, t] = [s / 2, s * 1.15]; const n = dl - t; const q = (k) => f(k * a); return at(x, y, det(`M${q(-1)} ${f(-n)}L0 ${f(-dl)}L${q(1)} ${f(-n)}Z`, '#f8dcae', m, 0.5) + det(`M${q(-0.34)} ${f(-n - t * 0.66)}L0 ${f(-dl)}L${q(0.34)} ${f(-n - t * 0.66)}Z`, c, m, 0.4) + det(`M${q(-1)} 3V${f(-n)}Q${q(-0.66)} ${f(-n - 1.9)} ${q(-0.33)} ${f(-n)}Q0 ${f(-n - 1.9)} ${q(0.33)} ${f(-n)}Q${q(0.66)} ${f(-n - 1.9)} ${q(1)} ${f(-n)}V3Z`, c, m, 0.55) + `<path d="M${q(-0.33)} 3V${f(-n + 0.6)}M${q(0.33)} 3V${f(-n + 0.6)}" stroke="${m === C ? '#00000033' : '#222'}" stroke-width=".4" fill="none"/>`, ug); };
const kniga = (x, y, w, h, c, vid, m) => { const l = (d, t) => `<path d="${d}" fill="none" stroke="${m === C ? '#ffffff' : '#222'}" stroke-width="${m === C ? t : 0.4}"${m === C ? ' opacity=".8"' : ''}/>`; const p = (q, t) => l(`M${f(x + 0.5)} ${f(y - h * q)}H${f(x + w - 0.5)}`, t); return det(okrugl(x, y - h, w, h, Math.min(1.4, w / 6)), c, m, 0.7) + [() => p(0.9, 1) + p(0.84, 0.6) + p(0.12, 1), () => p(0.88, 1.6) + p(0.14, 1.6) + det(okrugl(x + w * 0.24, y - h * 0.72, w * 0.52, h * 0.38, 1), '#fff6dc', m, 0.4), () => p(0.8, 2.2) + p(0.2, 2.2), () => p(0.9, 0.8) + p(0.1, 0.8) + det(krug(x + w / 2, y - h * 0.55, w * 0.22), '#fff6dc', m, 0.4)][vid](); };
const ugolnik = (x, y, a, m) => det(`M${x} ${y}V${y - a}L${x + a} ${y}ZM${x + a * 0.2} ${f(y - a * 0.2)}H${f(x + a * 0.52)}L${x + a * 0.2} ${f(y - a * 0.52)}Z`, '#8fd0f0', m, 0.8, ' fill-rule="evenodd"') + lin(Array.from({ length: 16 }, (_, i) => `M${f(x + 4 + i * 2.2)} ${y}v${i % 5 ? -2 : -3.4}`).join(''), 0.35);
const lineyka = (x, y, w, h, ug, m) => at(x, y, det(okrugl(0, 0, w, h, 1.5), '#ffcf5c', m, 0.8) + lin(Array.from({ length: Math.floor((w - 6) / 2) }, (_, i) => `M${f(3 + i * 2)} 0v${i % 5 ? 2.4 : 4.6}`).join(''), 0.4) + Array.from({ length: Math.floor((w - 6) / 10) + 1 }, (_, i) => `<text x="${3.4 + i * 10}" y="10.500" font-size="4.600">${i}</text>`).join(''), ug);
const planeta = (x, y, r, c, c2, m) => det(krug(x, y, r), c, m, 0.8) + klip(krug(x, y, r), [[-0.45, 0.16], [0.05, 0.24], [0.56, 0.13]].map(([q, t], i) => `<path d="M${f(x - r)} ${f(y + q * r)}Q${f(x)} ${f(y + (q + 0.22) * r)} ${f(x + r)} ${f(y + q * r)}" fill="none" stroke="${m === C ? c2 : '#222'}" stroke-width="${m === C ? f(t * r) : 0.45}"${i ? '' : ''}/>`).join('')) + `<path d="${krug(x, y, r)}" fill="none" ${o(0.8)}/>`;
const shtempel = (x, y, r, m) => { const c = cc(m, '#5b7fc4'); return `<g transform="translate(${x} ${y}) rotate(-12)" fill="none" stroke="${c}"><circle r="${r}" stroke-width=".9"/><circle r="${f(r * 0.7)}" stroke-width=".45"/>${[-5, 0, 5].map((d) => `<path d="M${r + 1.5} ${d}q3.500 -2.600 7 0t7 0" stroke-width=".8"/>`).join('')}<text class="b" y="1.900" font-size="5" style="fill:${c};stroke:none">ПОЧТА</text></g>` + [-1, 1].map((s) => at(x, y, `<path d="${put(zvezdaT(0, s * r * 0.45, 1.9, 5, 0.45))}" fill="${c}"/>`, -12)).join(''); };
const kubiki = (x, y, a, m) => [[0, 0, 'А', '#ff8f8a'], [a + 1, 0, 'Б', '#8fd0f0'], [a / 2, -a - 0.4, 'В', '#ffdf7a']].map(([dx, dy, t, c]) => det(okrugl(x + dx, y + dy - a, a, a, 2), c, m, 0.8) + det(okrugl(x + dx + 2.4, y + dy - a + 2.4, a - 4.8, a - 4.8, 1.2), '#fffdf4', m, 0.5) + `<text class="b" x="${f(x + dx + a / 2)}" y="${f(y + dy - a * 0.27)}" font-size="${f(a * 0.62)}" style="fill:${m === C ? '#33415c' : '#fff'};${m === C ? '' : 'stroke:#222;stroke-width:.5'}">${t}</text>`).join('');
const myach = (x, y, r, m) => { const k = krug(x, y, r); return det(k, '#ffffff', m, 0.8) + klip(k, [[-100, -48, '#e5484d'], [-20, 32, '#ffd23f'], [58, 112, '#4aa8e8'], [140, 196, '#4bab78']].map(([a, b, c]) => { const p = (u) => xy(otr([x, y], u, r * 1.3)); return det(`M${x} ${y}Q${xy(otr([x, y], a + 26, r * 0.62))} ${p(a)}L${p(b)}Q${xy(otr([x, y], b + 26, r * 0.62))} ${x} ${y}Z`, c, m, 0.55); }).join('')) + `<path d="${k}" fill="none" ${o(0.8)}/>` + det(krug(x, y, r * 0.16), '#ffffff', m, 0.5); };
const piramidka = (x, y, h, m) => { const c = ['#e5484d', '#ff9f3b', '#ffd23f', '#4bab78', '#4aa8e8']; const v = h * 0.155; return det(okrugl(x - h * 0.34, y - v * 0.7, h * 0.68, v * 0.7, 1.2), '#c98b4a', m, 0.8) + c.map((q, i) => { const w = h * (0.33 - i * 0.045); return det(okrugl(x - w, y - v * 0.7 - (i + 1) * v, 2 * w, v, v * 0.48), q, m, 0.8); }).join('') + det(krug(x, y - v * 0.7 - 5 * v - h * 0.072, h * 0.078), '#ff8fb0', m, 0.8); };
const nota = (x, y, vid, c, m, k = 1) => at(x, y, vid === 2 ? det('M-4.500 -12.600L6.500 -15V-11.400L-4.500 -9ZM-4.500 -10H-3.300V1H-4.500ZM5.300 -13H6.500V-1.400H5.300Z', c, m, m === C ? 0.01 : 0.4) + [[-5.700, 1.300], [4.100, -1.100]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="2.700" ry="2" transform="rotate(-18 ${a} ${b})" fill="${cv(m, c)}"${m === C ? '' : ` ${o(0.5)}`}/>`).join('') : det(`M1.300 -13H2.500V1H1.300Z${vid === 1 ? 'M2.500 -13C3.200 -9.800 7.600 -9.600 5.900 -4.400C6 -7.800 3.600 -8 2.500 -8.600Z' : ''}`, c, m, m === C ? 0.01 : 0.4) + `<ellipse cx="0" cy="1.200" rx="2.900" ry="2.150" transform="rotate(-18 0 1.200)" fill="${cv(m, c)}"${m === C ? '' : ` ${o(0.5)}`}/>`, 0, k);
const KLYUCH = truba('9 31, 12.200 28.400, 15.600 31, 14.800 36, 9.800 37.800, 4.400 34.600, 3.600 27.400, 7.600 20.400, 12.800 14.200, 14.600 8, 12.200 3.200, 9.700 7, 9.800 14.400, 11.900 30, 13.400 41, 11 46.600, 7 45.600', 0.75, 0.95, 60);
const skripichnyy = (x, y, k, m) => at(x, y, `<g transform="translate(-9.500 -30)"><path d="${KLYUCH}" fill="${cc(m, '#33415c')}"/><path d="${krug(7.8, 43.8, 2)}" fill="${cc(m, '#33415c')}"/></g>`, 0, 0.62 * k);
const futbol = (x, y, r, m) => { const k = krug(x, y, r); const p5 = (cx, cy, q, a0) => `M${[0, 1, 2, 3, 4].map((i) => xy(otr([cx, cy], a0 + i * 72, q))).join('L')}Z`; const ch = (d) => `<path d="${d}" fill="#222" stroke="#222" stroke-width=".4" stroke-linejoin="round"/>`; return det(k, '#ffffff', m, 0.8) + klip(k, ch(p5(x, y, r * 0.34, -90)) + [0, 1, 2, 3, 4].map((i) => { const a = -90 + i * 72; const [cx, cy] = otr([x, y], a, r * 1.02); return lin(`M${xy(otr([x, y], a, r * 0.34))}L${xy(otr([x, y], a, r * 0.72))}`, 0.7) + ch(p5(cx, cy, r * 0.33, a + 180)) + lin(`M${xy(otr([cx, cy], a + 180 - 72, r * 0.33))}L${xy(otr([x, y], a - 36, r * 0.74))}M${xy(otr([cx, cy], a + 180 + 72, r * 0.33))}L${xy(otr([x, y], a + 36, r * 0.74))}`, 0.7); }).join('')) + `<path d="${k}" fill="none" ${o(0.8)}/>`; };
const basketbol = (x, y, r, m) => det(krug(x, y, r), '#f0893a', m, 0.8) + klip(krug(x, y, r), lin(`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}${`M${f(x - r * 0.74)} ${f(y - r)}Q${f(x - r * 0.1)} ${y} ${f(x - r * 0.74)} ${f(y + r)}M${f(x + r * 0.74)} ${f(y - r)}Q${f(x + r * 0.1)} ${y} ${f(x + r * 0.74)} ${f(y + r)}`}`, 0.75)) + `<path d="${krug(x, y, r)}" fill="none" ${o(0.8)}/>`;
const voleybol = (x, y, r, m) => { const k = krug(x, y, r); return det(k, '#ffffff', m, 0.8) + klip(k, [0, 120, 240].map((a, i) => { const p = (u, q) => xy(otr([x, y], a + u, r * q)); return det(`M${x} ${y}Q${p(20, 0.6)} ${p(-10, 1.2)}L${p(48, 1.3)}Q${p(62, 0.6)} ${x} ${y}Z`, ['#4aa8e8', '#ffd23f', '#e5484d'][i], m, 0.55) + lin(`M${p(52, 0.42)}Q${p(80, 0.6)} ${p(86, 1.1)}`, 0.5); }).join('')) + `<path d="${k}" fill="none" ${o(0.8)}/>`; };
const tennis = (x, y, r, m) => det(krug(x, y, r), '#d5e84f', m, 0.7) + klip(krug(x, y, r), [-1, 1].map((s) => `<path d="M${f(x + s * r)} ${f(y - r * 0.8)}Q${f(x + s * r * 0.1)} ${y} ${f(x + s * r)} ${f(y + r * 0.8)}" fill="none" stroke="${m === C ? '#ffffff' : '#222'}" stroke-width="${m === C ? 1.2 : 0.5}"/>`).join('')) + `<path d="${krug(x, y, r)}" fill="none" ${o(0.7)}/>`;
const zebra = (x, y, w, m) => Array.from({ length: 5 }, (_, i) => det(okrugl(x - 9, y + 0.6 + (i * w) / 5, 18, w / 5 - 1.3, 0.2), '#ffffff', m, m === C ? 0.01 : 0.4)).join('');
/** Машинка сверху, едет вправо при ug 0. */
const mashina = (x, y, ug, c, vid, m) => { const steklo = (d) => det(d, '#d7effb', m, 0.45); const l = vid === 1 ? 13 : 11.5; return at(x, y, [[-6.5, -5.9], [5, -5.9], [-6.5, 4.4], [5, 4.4]].map(([a, b]) => det(okrugl(a - 1.2, b, 4, 1.5, 0.5), '#33415c', m, 0.4)).join('') + det(okrugl(-l, -5, 2 * l, 10, 3), c, m, 0.65) + (vid === 1 ? det(okrugl(-l + 1, -4.2, 15.5, 8.4, 0.8), '#fffdf4', m, 0.5) + steklo('M6 -3.800Q8.500 0 6 3.800L8.600 3.400Q10.600 0 8.600 -3.400Z') : steklo('M2.500 -3.900Q5 0 2.500 3.900L6 3.500Q8 0 6 -3.500Z') + steklo('M-6.500 -3.600Q-8 0 -6.500 3.600L-4.700 3.200Q-5.800 0 -4.700 -3.200Z') + (vid === 2 ? det(okrugl(-2.6, -2.6, 3.4, 5.2, 0.5), '#ffd23f', m, 0.4) : '')) + det(krug(l - 1.2, -3, 0.8) + krug(l - 1.2, 3, 0.8), '#fff3b0', m, 0.35), ug); };
const svetofor = (x, y, m) => det(`M${x - 0.9} ${y}V${y - 9}h1.800V${y}Z`, '#5b6577', m, 0.5) + det(okrugl(x - 4, y - 26, 8, 18, 1.8), '#33415c', m, 0.7) + [['#e5484d', -22.6], ['#ffd23f', -17], ['#4bab78', -11.4]].map(([c, d]) => det(krug(x, y + d, 2.2), c, m, 0.4)).join('');
const liana = (W, y0, m) => { const y = (x) => y0 + 3 * Math.sin(x / 13); const n = Math.round(W / 9); return `<path d="M${Array.from({ length: 70 }, (_, i) => { const x = (i / 69) * W; return `${f(x)} ${f(y(x))}`; }).join('L')}" fill="none" stroke="${cc(m, '#4f8f45')}" stroke-width="1.200"/>` + Array.from({ length: n }, (_, i) => { const x = (i + 0.5) * (W / n); const s = i % 2 ? 1 : -1; return det(listT(x, y(x), 10 + sl(i) * 3, 2.7, s * 58), ['#6bb05a', '#8ccf6e', '#4f9a4b'][i % 3], m, 0.5); }).join(''); };
const vodorosli = (x, y, h, m) => [[-4, 1, '#3fa876'], [3, 0.72, '#6cc98f'], [8, 0.5, '#2f8f63']].map(([dx, k, c], i) => det(truba(Array.from({ length: 6 }, (_, j) => `${f(x + dx + (j % 2 ? 3.4 : -3.4) * (i % 2 ? -1 : 1))} ${f(y - (j * h * k) / 5)}`).join(', '), 2.6, 1.1, 26), c, m, 0.6)).join('');
const zabor = (W, y, h, m) => { const n = Math.floor(W / 12.5); const s = (W - n * 12.5) / 2; return [0.36, 0.74].map((q) => det(`M-1 ${f(y - h * q)}H${W + 1}v2.600H-1Z`, '#f1d3a4', m, 0.55)).join('') + Array.from({ length: n }, (_, i) => { const x = s + 2 + i * 12.5; return det(`M${f(x)} ${y}V${f(y - h + 4)}L${f(x + 4.2)} ${f(y - h)}L${f(x + 8.4)} ${f(y - h + 4)}V${y}Z`, '#fbe6c3', m, 0.6); }).join(''); };
/** Букет в углу: [цветок, x, y, половина размера]; листья: [x, y, длина, ширина, угол]. Угол листа — в точке 0, 0. */
const BUKET = { bolshoy: { listya: [[12, 40, 24, 4.6, 66], [40, 12, 26, 4.6, 22], [22, 22, 40, 5, 58], [22, 20, 40, 5, 30], [10, 48, 20, 4, 96], [52, 10, 21, 4, -6]], cvety: [['romashka', 54, 14, 8.5], ['nezabudka', 14, 60, 6.5], ['nezabudka', 66, 9, 5], ['yablonya', 12, 45, 9], ['pion', 38, 17, 13], ['roza', 17, 21, 16], ['romashka', 34, 38, 8]] }, malyy: { listya: [[8, 18, 17, 3.6, 66], [18, 8, 17, 3.6, 22], [12, 12, 20, 3.4, 45]], cvety: [['nezabudka', 25, 8.5, 5], ['yablonya', 11, 12, 8.5], ['romashka', 9.5, 27, 5.5]] } };
const tsvetochnaya = (W, H, m, { bolshoy, malyy }, c) => {
  const ugol = (b, x, y, zx, zy) => `<g transform="translate(${x} ${y}) scale(${zx} ${zy})">${b.listya.map(([a, q, L, sh, ug]) => det(listT(a, q, L, sh, ug), '#6cc070', m, 0.5) + `<path d="M${a} ${q}L${xy(otr([a, q], ug, L * 0.74))}" stroke="${cc(m, '#3b9149')}" stroke-width=".4" fill="none"/>`).join('')}${b.cvety.map(([k, a, q, r]) => vpisat(cvetok(k), a - r, q - r, 2 * r, 2 * r, m, 0.45)).join('')}</g>`;
  const l = (a, w) => `<path d="M${a} ${a}H${W - a}V${H - a}H${a}Z" fill="none" stroke="${cc(m, c)}" stroke-width="${w}"/>`;
  return l(10, 0.9) + l(12.6, 0.35) + ugol(malyy, W - 5, 5, -1, 1) + ugol(malyy, 5, H - 5, 1, -1) + ugol(bolshoy, 5, 5, 1, 1) + ugol(bolshoy, W - 5, H - 5, -1, -1);
};
const travinki = (W, H, m) => { const s = ['', '']; for (let i = 0; i < W * 0.95; i++) { const x = sl(i + 70) * W; const h = 9 + sl(i + 170) * 15; const d = (sl(i + 270) - 0.5) * 10; s[i % 2] += `M${f(x)} ${H}Q${f(x)} ${f(H - h * 0.6)} ${f(x + d)} ${f(H - h)}`; } return s.map((d, i) => `<path d="${d}" fill="none" stroke="${cc(m, ['#4fae5a', '#8ccf6e'][i])}" stroke-width="${m === C ? 0.9 : 0.35}" stroke-linecap="round"/>`).join(''); };
const KLYON = (() => { const p = [[0, -1], [0.15, -0.68], [0.35, -0.78], [0.27, -0.34], [0.5, -0.57], [0.56, -0.42], [0.85, -0.48], [0.74, -0.19], [0.88, -0.11], [0.42, 0.24], [0.48, 0.42], [0.04, 0.34]]; return [...p, ...p.slice(1).map(([x, y]) => [-x, y]).reverse()]; })();
const klyon = (x, y, ug, r, c, m) => at(x, y, `<path d="M0 ${f(r * 0.3)}L${f(r * 0.08)} ${f(r * 0.95)}" ${o(0.8)} fill="none"/>` + det(put(KLYON.map(([a, b]) => [a * r, b * r])), c, m, 0.5) + `<path d="M0 ${f(r * 0.34)}V${f(-r * 0.7)}M0 ${f(r * 0.24)}L${f(r * 0.55)} ${f(-r * 0.25)}M0 ${f(r * 0.24)}L${f(-r * 0.55)} ${f(-r * 0.25)}" stroke="${m === C ? '#7a3a1666' : '#222'}" stroke-width=".4" fill="none"/>`, ug);
const DUB = gladko([[0, -1], [0.2, -0.86], [0.16, -0.68], [0.4, -0.58], [0.26, -0.38], [0.52, -0.22], [0.3, -0.04], [0.48, 0.16], [0.22, 0.3], [0.26, 0.52], [0.05, 0.62], [-0.05, 0.62], [-0.26, 0.52], [-0.22, 0.3], [-0.48, 0.16], [-0.3, -0.04], [-0.52, -0.22], [-0.26, -0.38], [-0.4, -0.58], [-0.16, -0.68], [-0.2, -0.86]], 5);
const dub = (x, y, ug, r, c, m) => at(x, y, `<path d="M0 ${f(r * 0.6)}V${f(r)}" ${o(0.8)} fill="none"/>` + det(put(DUB.map(([a, b]) => [a * r, b * r])), c, m, 0.5) + `<path d="M0 ${f(r * 0.6)}V${f(-r * 0.75)}" stroke="${m === C ? '#7a3a1666' : '#222'}" stroke-width=".4" fill="none"/>`, ug);
const ryabina = (x, y, ug, m) => at(x, y, det(listT(0, -5, 9, 2, -150), '#e08a2e', m, 0.45) + det(listT(0, -5, 9, 2, -30), '#c9c04a', m, 0.45) + lin('M0 -7V0M0 -3L-3.500 1M0 -3L3.500 1M0 -2V3', 0.5) + [[-4, 1.6], [4, 1.6], [0, 4.6], [-2.4, 3.8], [2.6, 4], [0, 1]].map(([a, b]) => det(krug(a, b, 2), '#e0382f', m, 0.45)).join(''), ug);
const zhelud = (x, y, ug, m) => at(x, y, det('M-2.700 0C-3 5.500 -1 7.600 0 8.600C1 7.600 3 5.500 2.700 0Z', '#d9a441', m, 0.5) + det('M-3.400 .8C-3.600 -3.600 3.600 -3.600 3.400 .8Z', '#8a5a3a', m, 0.5) + lin('M0 -2.500V-4.600', 0.8), ug);
const lentaUgol = (W, m) => ['#ffffff', '#2456a8', '#d8343a'].map((c, i) => { const [a, b] = [24 + i * 8, 32 + i * 8]; return det(`M0 ${a}L${a} 0H${b}L0 ${b}Z`, c, m, 0.6); }).join('');
const romashechka = (x, y, r, c, c2, m) => [0, 60, 120, 180, 240, 300].map((a) => det(krug(...otr([x, y], a, r * 0.62), r * 0.42), c, m, m === C ? 0.01 : 0.35)).join('') + det(krug(x, y, r * 0.36), c2, m, m === C ? 0.01 : 0.35);
const gvozdiki = (x, y, m) => [[-80, 0], [-62, 2], [-44, 3]].map(([a, d]) => at(x + 34 - d, y - d * 1.4, vpisat(cvetok('gvozdika'), -13, -70, 26, 74, m, 0.55), a)).join('');
const zvezda5 = (x, y, r, m) => { const p = (i) => otr([x, y], -90 + i * 36, i % 2 ? r * 0.42 : r); const vsya = put(Array.from({ length: 10 }, (_, i) => p(i))); return `<path d="${vsya}" fill="${m === C ? '#f2c14e' : '#fff'}" stroke="${m === C ? '#f2c14e' : '#222'}" stroke-width="${m === C ? 3 : 0.8}" stroke-linejoin="round"/>` + Array.from({ length: 10 }, (_, i) => det(`M${x} ${y}L${xy(p(i))}L${xy(p(i + 1))}Z`, i % 2 ? '#c22f38' : '#e5484d', m, m === C ? 0.01 : 0.4)).join(''); };
/** Завитки в углах: росчерк пера переменной толщины. */
const spiral = (cx, cy, r0, r1, a0, povorot, n = 26) => Array.from({ length: n + 1 }, (_, i) => otr([cx, cy], a0 + (povorot * i) / n, r0 + (r1 - r0) * (i / n) ** 0.8));
const ZAVITOK = [truba([[62, 4], [48, 3.4], [34, 3.6], ...spiral(22.5, 10.6, 6.8, 1.1, -90, -590)], 0.32, 0.95, 90), truba([[60, 4.2], [54, 4.4], ...spiral(46, 9.4, 5, 0.9, -70, 470)], 0.3, 0.75, 60), krug(...otr([22.5, 10.6], -680, 1.1), 1.5), krug(...otr([46, 9.4], 400, 0.9), 1.2), krug(35.500, 8.4, 0.9), krug(31.800, 6.6, 0.6)];
const zavitki = (W, H, c, a = 8, linii = true) => { const z = (perev) => ZAVITOK.map((d) => `<path d="${d}" fill="${c}"${perev ? ' transform="matrix(0 1 1 0 0 0)"' : ''}/>`).join(''); const ugol = z(false) + z(true) + `<path d="${listT(17.5, 17.5, 17, 2.7, -135)}${listT(15.5, 15.5, 10, 1.9, -97)}${listT(15.5, 15.5, 10, 1.9, -173)}${krug(20.5, 20.5, 1.3)}" fill="${c}"/>`; return [[a, a, 1, 1], [W - a, a, -1, 1], [a, H - a, 1, -1], [W - a, H - a, -1, -1]].map(([x, y, zx, zy]) => `<g transform="translate(${x} ${y}) scale(${zx} ${zy})">${ugol}</g>`).join('') + (linii ? `<path d="M${a + 61} ${a + 4}H${W - a - 61}M${a + 61} ${H - a - 4}H${W - a - 61}M${a + 4} ${a + 61}V${H - a - 61}M${W - a - 4} ${a + 61}V${H - a - 61}" fill="none" stroke="${c}" stroke-width=".65"/>` : ''); };
/** Узор крестиком: рисунок из букв, х — крестик. Повтор вдоль края, в углах своя звезда. */
const MOTIV = ['......x......', '.....x.x.....', 'x...x.x.x...x', '.x.x.x.x.x.x.', '..x.x.x.x.x..', '.x.x.x.x.x.x.', 'x...x.x.x...x', '.....x.x.....', '......x......'];
const ZVEZDA = ['x...x...x', '.x.xxx.x.', '..xx.xx..', '.xx.x.xx.', 'xx.xxx.xx', '.xx.x.xx.', '..xx.xx..', '.x.xxx.x.', 'x...x...x'];
const SNEZH = ['......x......', '...x..x..x...', '....x.x.x....', 'x....xxx....x', '..xxxx.xxxx..', 'x....xxx....x', '....x.x.x....', '...x..x..x...', '......x......'];
const SNEZHUGOL = ['x...x...x', '.x..x..x.', '..x.x.x..', '...xxx...', 'xxxx.xxxx', '...xxx...', '..x.x.x..', '.x..x..x.', 'x...x...x'];
const vyshivka = (W, H, m, { motiv = MOTIV, zvezda = ZVEZDA, cvet = '#cf2f35', petli = false } = {}) => {
  const c = cc(m, cvet); const [n1, n2] = [Math.round((W - 46) / 26), Math.round((H - 46) / 26)]; const [a, b] = [(W - 46) / n1 / 13, (H - 46) / n2 / 13];
  const krest = (x, y, s) => (petli ? `M${f(x)} ${f(y)}L${f(x + s / 2)} ${f(y + s)}L${f(x + s)} ${f(y)}` : `M${f(x)} ${f(y)}l${f(s)} ${f(s)}M${f(x + s)} ${f(y)}l${f(-s)} ${f(s)}`);
  let d = '';
  const ryad = (n, shag, kuda) => { for (let i = 0; i < n; i++) motiv.forEach((s, j) => [...s].forEach((q, k) => { if (q === 'x') d += kuda((i * 13 + k) * shag, j * 1.72); })); };
  const s = 1.5;
  ryad(n1, a, (t, j) => krest(23 + t + 0.2, 5.4 + j, s) + krest(23 + t + 0.2, H - 5.4 - j - s, s));
  ryad(n2, b, (t, j) => krest(5.4 + j, 23 + t + 0.2, s) + krest(W - 5.4 - j - s, 23 + t + 0.2, s));
  [[5.4, 5.4], [W - 20.6, 5.4], [5.4, H - 20.6], [W - 20.6, H - 20.6]].forEach(([x, y]) => zvezda.forEach((st, j) => [...st].forEach((q, k) => { if (q === 'x') d += krest(x + k * 1.72, y + j * 1.72, s); })));
  const l = (t, w) => `<path d="M${t} ${t}H${W - t}V${H - t}H${t}Z" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  return `<path d="${d}" stroke="${c}" stroke-width="${m === C ? 0.85 : 0.4}" stroke-linecap="round" fill="none"/>` + l(3.6, 0.7) + l(23, 0.7) + l(24.6, 0.3);
};
/** Все цвета — в синие: чем темнее был цвет, тем гуще синий. */
const sinim = (s) => s.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (_, h) => { const q = h.length === 3 ? [...h].map((x) => x + x) : h.match(/../g); const [r, g, b] = q.map((x) => parseInt(x, 16)); const v = (0.3 * r + 0.59 * g + 0.11 * b) / 255; if (v > 0.97) return '#ffffff'; const t = Math.max(0, Math.min(1, (v - 0.13) / 0.8)); return `#${[[14, 206], [58, 228], [158, 255]].map(([a, z]) => Math.round(a + (z - a) * t ** 1.25).toString(16).padStart(2, '0')).join('')}`; });

const mandarin = (x, y, r, m) => det(listT(x + r * 0.1, y - r * 0.8, r * 1.35, r * 0.36, -28), '#4bab58', m, 0.5) + det(krug(x, y, r), '#ff9a2e', m, 0.6) + (m === C ? `<path d="M${f(x - r * 0.62)} ${f(y - r * 0.1)}A${f(r * 0.62)} ${f(r * 0.62)} 0 0 1 ${f(x - r * 0.1)} ${f(y - r * 0.62)}" fill="none" stroke="#fff" stroke-width="${f(r * 0.2)}" stroke-linecap="round" opacity=".75"/>` : '') + `<path d="${put(zvezdaT(x + r * 0.1, y - r * 0.72, r * 0.24, 5, 0.5))}" fill="${cc(m, '#3f8f4b')}"/>`;
const dolki = (x, y, r, m) => det(krug(x, y, r), '#ff9a2e', m, 0.6) + det(krug(x, y, r * 0.82), '#ffe3b3', m, m === C ? 0.01 : 0.35) + Array.from({ length: 8 }, (_, i) => { const p = (a, q) => xy(otr([x, y], i * 45 + a, r * q)); return det(`M${p(22.5, 0.12)}L${p(5, 0.66)}Q${p(22.5, 0.82)} ${p(40, 0.66)}Z`, '#ffab4a', m, m === C ? 0.01 : 0.35); }).join('');
const shishka = (x, y, r, m, ug = 0) => at(x, y, det(`M0 ${f(-r)}C${f(r * 0.95)} ${f(-r * 0.9)} ${f(r * 0.8)} ${f(r * 0.7)} 0 ${f(r * 1.2)}C${f(-r * 0.8)} ${f(r * 0.7)} ${f(-r * 0.95)} ${f(-r * 0.9)} 0 ${f(-r)}Z`, '#a5703f', m, 0.6) + [-0.55, -0.1, 0.35, 0.75].map((q, i) => { const w = [0.62, 0.68, 0.52, 0.3][i] * r; return `<path d="M${f(-w)} ${f(q * r)}Q${f(-w / 2)} ${f((q + 0.34) * r)} 0 ${f(q * r)}Q${f(w / 2)} ${f((q + 0.34) * r)} ${f(w)} ${f(q * r)}" fill="none" stroke="${cc(m, '#6b4423')}" stroke-width=".6"/>`; }).join(''), ug);
/** Домик под снегом: x — левый край, y — земля. */
const domik = (x, y, w, h, c, m, vid) => {
  const k = h * 0.5; const z = (w + 5) / 4;
  const okno1 = (a, b, s) => det(okrugl(a, b, s, s * 1.15, 0.7), '#ffe08a', m, 0.5) + lin(`M${f(a + s / 2)} ${f(b)}v${f(s * 1.15)}M${f(a)} ${f(b + s * 0.55)}h${f(s)}`, 0.4);
  return det(`M${f(x + w * 0.72)} ${f(y - h - k * 0.2)}V${f(y - h - k * 0.98)}h${f(w * 0.14)}V${f(y - h)}Z`, '#b5674d', m, 0.6) + det(`M${f(x)} ${y}V${f(y - h)}H${f(x + w)}V${y}Z`, c, m, 0.7) + det(`M${f(x - 2.5)} ${f(y - h)}L${f(x + w / 2)} ${f(y - h - k)}L${f(x + w + 2.5)} ${f(y - h)}${[0, 1, 2, 3].map(() => `q${f(-z / 2)} ${f(h * 0.13)} ${f(-z)} 0`).join('')}Z`, '#ffffff', m, 0.7) + (vid ? okno1(x + w * 0.16, y - h * 0.72, w * 0.25) + okno1(x + w * 0.59, y - h * 0.72, w * 0.25) + det(`M${f(x + w * 0.38)} ${y}V${f(y - h * 0.34)}q0 ${f(-w * 0.13)} ${f(w * 0.12)} ${f(-w * 0.13)}t${f(w * 0.12)} ${f(w * 0.13)}V${y}Z`, '#8a5a3a', m, 0.5) : okno1(x + w * 0.36, y - h * 0.8, w * 0.28) + det(okrugl(x + w * 0.34, y - h * 0.4, w * 0.32, h * 0.4, 0.6), '#5b7fa8', m, 0.5));
};
const svecha = (x, y, h, m) => det(okrugl(x - 4, y - h, 8, h, 1), '#fff3d6', m, 0.6) + det(`M${f(x - 4)} ${f(y - h + 1)}h8v${f(h * 0.22)}q-1 2.400 -2 0t-2 1.600t-2 -1.200t-2 1.400Z`, '#ffffff', m, 0.45) + (m === C ? `<circle cx="${x}" cy="${f(y - h - 5)}" r="8" fill="#ffd23f" opacity=".28"/>` : '') + lin(`M${x} ${f(y - h)}v-2`, 0.6) + det(`M${x} ${f(y - h - 10)}C${f(x + 4.4)} ${f(y - h - 5)} ${f(x + 2.8)} ${f(y - h - 1.4)} ${x} ${f(y - h - 1.4)}S${f(x - 4.4)} ${f(y - h - 5)} ${x} ${f(y - h - 10)}Z`, '#ffb02e', m, 0.5);

/* ---------- Рамки ---------- */
/** okno для карточек: razdel, name — подпись, alt — картинка словами, polya — где писать текст: [слева, справа, сверху, снизу], cvet — цвет заголовка. */
export const RAMKI = {
  /* Новый год и зима */
  elka: {
    razdel: 'novyy-god', name: 'Еловые ветки и шары', alt: 'еловые ветки, ёлочные шары, пряники и бант', polya: [28, 28, 30, 30], cvet: '#b3202a',
    risuy: (W, H, m) => {
      const n = Math.round(dlina(W, H, 12, 12) / (m === C ? 1.05 : 1.9));
      const t = poKrayu(W, H, 12, 12, n);
      const k = Math.round(dlina(W, H, 12, 12) / 25); const u = poKrayu(W, H, 12.5, 12, k, 0.5);
      return hvoya(t, m, 9.5, 4) + u.map(([x, y], i) => [() => shar(x, y, 5.6, '#e5484d', m, 0.6), () => zvyozdochka(x, y, 6, '#ffd23f', m, 0.6), () => shar(x, y, 5.6, '#4aa8e8', m, 0.6), () => yagody(x, y, 2.3, m), () => pryanichek(x, y, 7, '', m, 0.6), () => shar(x, y, 5.6, '#ffd23f', m, 0.6), () => trostochka(x, y, 7, '#e0382f', m, 0.6)][i % 7]()).join('') + bant(W / 2, 14, 15, '#e0382f', m, 0.8);
    },
  },
  girlyanda: {
    razdel: 'novyy-god', name: 'Гирлянда с огоньками', alt: 'разноцветная гирлянда с лампочками и еловые ветки в углах', polya: [28, 28, 34, 34], cvet: '#2b5f9e',
    risuy: (W, H, m) => ogonki(W, H, m) + ugolokNG(9, 9, 1, 1, m, 0.72) + ugolokNG(W - 9, H - 9, -1, -1, m, 0.72),
  },
  snezhinki: {
    razdel: 'novyy-god', name: 'Снежинки', alt: 'белые снежинки на голубой полосе', polya: [28, 28, 30, 30], cvet: '#2b5f9e',
    risuy: (W, H, m) => { const ok = [20, 20, 21, 21]; const u = poKrayu(W, H, 10, 10, Math.round(dlina(W, H, 10, 10) / 17), 0.3); return polosa(W, H, ok, 9, '#6db3e8', m, bely_sneg(m === C ? 330 : 0, W, H, m, 3, 0.45) + u.map(([x, y], i) => snezhinka(x, y, [8, 5.4, 7][i % 3], '#fff', m, i % 3, sl(i) * 60)).join('')) + kray(W, H, [18.6, 18.6, 19.6, 19.6], 10, '#ffffff', 1.4, m) + kray(W, H, [21, 21, 22, 22], 8, '#3f86c9', 0.9, m); },
  },
  'ded-moroz': {
    razdel: 'novyy-god', name: 'Дед Мороз и Снегурочка', alt: 'Дед Мороз, Снегурочка, зимний лес и гирлянда', polya: [27, 27, 42, 74], cvet: '#b3202a',
    risuy: (W, H, m) => polosa(W, H, [15, 15, 15, 40], 9, '#5a9bd8', m, bely_sneg(230, W, H, m, 9, 0.6) + sosna(8, H - 20, 0.6, m, '#4f9a7b') + sosna(W - 9, H - 20, 0.66, m, '#4f9a7b')) + kray(W, H, [15, 15, 15, 40], 9, '#ffffff', 1.8, m) + ogonkiSverhu(W, 9, 9, W > H ? 4 : 3, m) + sugrob(W, H, 22, 17, 21, m) + sosna(W / 2 - 22, H - 15, 0.36, m) + sosna(W / 2 + 22, H - 14, 0.42, m) + sosna(W / 2, H - 13, 0.52, m) + stoit('dedmoroz', 'ded', 35, H - 6, 70, m) + stoit('dedmoroz', 'snegurochka', W - 33, H - 6, 58, m) + stoit('dedmoroz', 'zayac', W - 72, H - 6, 25, m),
  },
  koza: {
    razdel: 'novyy-god', name: 'Козочки, 2027', alt: 'козочка, козлёнок и овечка, символ 2027 года, флажки', polya: [26, 26, 44, 74], cvet: '#c05a12',
    risuy: (W, H, m) => polosa(W, H, [14, 14, 14, 36], 9, '#ffd9a0', m, UZOR.zvyozdy(W, H, m, 0.5, '#fff3d6')) + kray(W, H, [14, 14, 14, 36], 9, '#f2a03d', 1.4, m) + flazhki(W, 7, 6, W > H ? 15 : 11, m, ['#e5484d', '#4bab78', '#ffd23f', '#4aa8e8']) + sugrob(W, H, 20, 16, 20, m) + stoit('kozy', 'kozlik', 38, H - 6, 66, m) + stoit('kozy', 'ognennaya', W - 34, H - 6, 58, m) + stoit('kozy', 'ovechka', W / 2 + 4, H - 6, 36, m),
  },
  snegovik: {
    razdel: 'novyy-god', name: 'Снеговик', alt: 'снеговик, ёлочка, подарок и снег', polya: [27, 27, 34, 62], cvet: '#2b5f9e',
    risuy: (W, H, m) => polosa(W, H, [16, 16, 18, 34], 10, '#8cc7f0', m, bely_sneg(260, W, H, m, 21, 0.7)) + kray(W, H, [16, 16, 18, 34], 10, '#ffffff', 1.8, m) + ['l', 'p'].map((s, i) => snezhinka(i ? W - 14 : 14, 15, 9.5, '#fff', m, 0)).join('') + [0.3, 0.5, 0.7].map((q, i) => snezhinka(W * q, 9.5, 6.5, '#fff', m, i % 3, 30)).join('') + sugrob(W, H, 21, 16, 21, m) + rasstavit(W, H, [['legkie:yolochka', 'ln', 40, 6, 34], ['legkie:snegovik', 'ln', 2, 4, 54], ['legkie:yolochka', 'pn', 0, 6, 48], ['rozhdenie:podarok', 'pn', 42, 4, 27]], m),
  },
  ledenec: {
    razdel: 'novyy-god', name: 'Полосатый леденец', alt: 'красно-белая полоса, как у леденца, еловые ветки и банты', polya: [28, 28, 30, 30], cvet: '#b3202a',
    risuy: (W, H, m) => { const [a, b] = [8, 17]; const d = okrugl(a, a, W - 2 * a, H - 2 * a, 9) + okrugl(b, b, W - 2 * b, H - 2 * b, 4); const n = Math.ceil((W + H) / 12) + 1; return (m === C ? `<path d="${d}" fill="#fff" fill-rule="evenodd"/>` : '') + klip(d, Array.from({ length: n }, (_, i) => det(`M${i * 12 - H - 4} ${H}L${i * 12 - 4} 0h6L${i * 12 - H + 2} ${H}Z`, '#e0382f', m, m === C ? 0.01 : 0.5)).join('')).replace('<path ', '<path clip-rule="evenodd" ') + `<path d="${d}" fill="none" stroke="${cc(m, '#a3222b')}" stroke-width=".8"/>` + ugolokNG(12, 12, 1, 1, m, 0.62) + ugolokNG(W - 12, H - 12, -1, -1, m, 0.62); },
  },
  shary: {
    razdel: 'novyy-god', name: 'Ёлочные шары', alt: 'ёлочные шары на нитках, звёздочки и еловые ветки', polya: [34, 34, 38, 34], cvet: '#8a5a14',
    risuy: (W, H, m) => { const c = ['#e5484d', '#ffd23f', '#4aa8e8', '#9a7be0', '#4bab78']; const niti = [[11, 0.36, 0.27, 8], [22, 0.2, 0.15, 6.4], [32, 0.1, 0.22, 5.2]]; const odin = (x, y, r, q) => `<path d="M${f(x)} 0V${f(y - r * 1.4)}" stroke="${cc(m, '#c9973a')}" stroke-width=".6"/>` + shar(x, y, r, q, m, 0.7) + bant(x, y - r * 1.5, r * 0.55, '#f2c14e', m, 0.5); return `<path d="${okrugl(6, 6, W - 12, H - 12, 3)}" fill="none" stroke="${cc(m, '#d9ab4c')}" stroke-width="1"/><path d="${okrugl(8.4, 8.4, W - 16.8, H - 16.8, 2)}" fill="none" stroke="${cc(m, '#d9ab4c')}" stroke-width=".4"/>` + niti.map(([x, q, q2, r], i) => odin(x + 4, H * q * (W > H ? 0.8 : 1), r, c[i % 5]) + odin(W - x - 4, H * q2 * (W > H ? 0.72 : 1), r, c[(i + 3) % 5])).join('') + ugolokNG(11, H - 11, 1, -1, m, 0.6) + ugolokNG(W - 11, H - 11, -1, -1, m, 0.6) + [0.4, 0.5, 0.6].map((q, i) => zvyozdochka(W * q, i === 1 ? 15 : 12, i === 1 ? 5 : 3, '#ffd23f', m, 0.5)).join(''); },
  },
  zima: {
    razdel: 'novyy-god', name: 'Зимний лес', alt: 'заснеженные ёлки, зайчик и снегирь на ветке', polya: [27, 27, 40, 66], cvet: '#2b5f9e',
    risuy: (W, H, m) => polosa(W, H, [15, 15, 22, 40], 10, '#a9d5f3', m, bely_sneg(230, W, H, m, 33, 0.7) + [[4, 0.95], [24, 0.7], [W - 5, 1], [W - 26, 0.74]].map(([x, k]) => sosna(x, H - 22, k, m, '#5aa38a')).join('')) + kray(W, H, [15, 15, 22, 40], 10, '#ffffff', 1.8, m) + det(`M-2 10Q${f(W * 0.25)} 6 ${f(W * 0.55)} 13L${f(W * 0.55)} 14.500Q${f(W * 0.25)} 11 -2 15Z`, '#8a5a3a', m, 0.6) + det(`M-2 8Q${f(W * 0.25)} 3 ${f(W * 0.5)} 11.500Q${f(W * 0.25)} 9 -2 12Z`, '#ffffff', m, 0.5) + sugrob(W, H, 22, 15, 24, m) + sosna(30, H - 16, 0.44, m) + sosna(47, H - 14, 0.34, m) + sosna(W - 60, H - 14, 0.4, m) + stoit('dedmoroz', 'snegir', W * 0.34, 24, 22, m) + rasstavit(W, H, [['zayac:belyak', 'pn', 8, 5, 42]], m),
  },

  mandariny: {
    razdel: 'novyy-god', name: 'Мандарины и ёлка', alt: 'мандарины, шишки, ягоды и еловые ветки', polya: [28, 28, 30, 30], cvet: '#c05a12',
    risuy: (W, H, m) => { const n = Math.round(dlina(W, H, 12, 12) / (m === C ? 1.05 : 1.9)); const k = Math.round(dlina(W, H, 12, 12) / 27); return hvoya(poKrayu(W, H, 12, 12, n), m, 9.5, 4) + poKrayu(W, H, 12.5, 12, k, 0.5).map(([x, y], i) => [() => mandarin(x, y, 6.6, m), () => shishka(x, y, 6, m, sl(i) * 50 - 25), () => dolki(x, y, 6.4, m), () => yagody(x, y, 2.4, m), () => mandarin(x, y, 6.6, m), () => zvyozdochka(x, y, 5.6, '#ffd23f', m, 0.6)][i % 6]()).join(''); },
  },
  sviter: {
    razdel: 'novyy-god', name: 'Вязаный узор', alt: 'белые снежинки на красной полосе, как на вязаном свитере', polya: [31, 31, 33, 33], cvet: '#b3202a',
    risuy: (W, H, m) => polosa(W, H, [24.6, 24.6, 24.6, 24.6], 0.1, '#c9343c', m) + vyshivka(W, H, m, { motiv: SNEZH, zvezda: SNEZHUGOL, cvet: '#ffffff', petli: true }),
  },
  domiki: {
    razdel: 'novyy-god', name: 'Зимний городок', alt: 'домики под снегом с тёплыми окнами, месяц и снегопад', polya: [26, 26, 42, 66], cvet: '#2f3f86',
    risuy: (W, H, m) => { const n = W > H ? 9 : 6; const sh = (W - 14) / n; const c = ['#e5826b', '#f2c14e', '#7fb8e0', '#8ccf9a', '#c79be0', '#f2a07a']; return polosa(W, H, [14, 14, 16, 36], 9, '#34488f', m, bely_sneg(280, W, H, m, 61, 0.6)) + kray(W, H, [14, 14, 16, 36], 9, '#ffffff', 1.6, m) + sugrob(W, H, 17, 14, 18, m) + Array.from({ length: n }, (_, i) => domik(7 + i * sh + sh * 0.09, H - 10 - sl(i + 4) * 2, sh * 0.8, [23, 29, 21, 31, 24, 28, 22, 30, 25][i], c[i % 6], m, i % 2)).join('') + sugrob(W, H, 10, 7, 11, m) + rasstavit(W, H, [['legkie:mesyac', 'pv', 3, 3, 42]], m); },
  },
  'zolotye-snezhinki': {
    razdel: 'novyy-god', name: 'Золотые снежинки', alt: 'золотые снежинки и золотые линии, для приказа, грамоты и поздравления', polya: [28, 28, 30, 30], cvet: '#8a5a14',
    risuy: (W, H, m) => { const l = (a, w) => `<path d="${okrugl(a, a, W - 2 * a, H - 2 * a, 0.1)}" fill="none" stroke="${cc(m, '#cf9f3f')}" stroke-width="${w}"/>`; return l(4, 1) + l(20, 0.4) + l(21.6, 1) + poKrayu(W, H, 12, 0.1, 4 * Math.round(dlina(W, H, 12, 0) / 60), 0).map(([x, y], i) => snezhinka(x, y, [6.6, 3.6, 5, 3.6][i % 4], '#cf9f3f', m, [1, 2, 0, 2][i % 4], i % 4 === 2 ? 30 : 0)).join(''); },
  },
  rozhdestvo: {
    razdel: 'novyy-god', name: 'Рождество', alt: 'рождественская звезда, свечи и еловые ветки на синей полосе', polya: [27, 27, 44, 56], cvet: '#2f3f86',
    risuy: (W, H, m) => { const zv = [W / 2, 18]; return polosa(W, H, [15, 15, 22, 22], 9, '#2f4286', m, bely_sneg(120, W, H, m, 17, 0.4) + poKrayu(W, H, 8, 4, Math.round(dlina(W, H, 8, 4) / 13), 0.4).map(([x, y], i) => zvyozdochka(x + (sl(i + 900) - 0.5) * 9, y + (sl(i + 950) - 0.5) * 9, 1.3 + sl(i + 990) * 1.7, '#ffd97a', m, m === C ? 0.01 : 0.35)).join('')) + kray(W, H, [15, 15, 22, 22], 9, '#e0b04a', 1.4, m) + (m === C ? `<circle cx="${zv[0]}" cy="${zv[1]}" r="17" fill="#ffe9a8" opacity=".55"/>` : '') + `<path d="${put(zvezdaT(...zv, 15.5, 8, 0.36))}" fill="${m === C ? '#ffd23f' : '#fff'}" stroke="${cc(m, '#c98f1f')}" stroke-width=".8" stroke-linejoin="round"/><path d="${put(zvezdaT(...zv, 7, 8, 0.45).map(([x, y]) => [x, y]))}" fill="${m === C ? '#fff3b8' : '#fff'}" stroke="${cc(m, '#e0a92e')}" stroke-width=".5"/>` + [[43, 27], [54, 18]].map(([x, h]) => svecha(x, H - 5, h, m) + svecha(W - x, H - 5, h, m)).join('') + ugolokNG(9, H - 9, 1, -1, m, 0.62) + ugolokNG(W - 9, H - 9, -1, -1, m, 0.62); },
  },

  /* Школа и проекты */
  shkola: {
    razdel: 'shkola', name: 'Школа', alt: 'рюкзак, учебник, карандаш и лампочка на фоне тетрадной клетки', polya: [25, 25, 42, 58], cvet: '#2b5f9e',
    risuy: syuzhet({ ok: [14, 14, 18, 32], fon: '#dceefb', kr: '#3b82c4', uz: kletka('#b4d6f2'), geroi: [['legkie:ryukzak', 'ln', 3, 3, 50], ['legkie:knizhka', 'pn', 4, 4, 42, { ug: 8 }], ['legkie:karandash', 'lv', 4, 3, 36, { ug: -32 }], ['legkie:lampochka', 'pv', 4, 3, 33, { ug: 10 }]], lyozha: [['legkie:sovyonok', 'sn', 0, 3, 36]] }),
  },
  karandashi: {
    razdel: 'shkola', name: 'Цветные карандаши', alt: 'цветные карандаши по всем краям листа', polya: [32, 32, 34, 34], cvet: '#2b5f9e',
    risuy: (W, H, m) => {
      const c = ['#e5484d', '#ff9f3b', '#ffd23f', '#8cc573', '#4bab78', '#4aa8e8', '#3f6fc9', '#9a7be0', '#ff8fb0'];
      const [n1, n2] = [Math.round(W / 11), Math.round((H - 52) / 11)]; const [a, b] = [W / n1, (H - 52) / n2]; const dl = (i) => 19 + 4.5 * Math.sin(i * 1.05);
      return Array.from({ length: n2 }, (_, i) => karandash(0, 26 + (i + 0.5) * b, 90, dl(i + 2), b * 0.92, c[(i + 3) % 9], m) + karandash(W, 26 + (i + 0.5) * b, -90, dl(i + 5), b * 0.92, c[(8 - (i % 9) + 4) % 9], m)).join('') + Array.from({ length: n1 }, (_, i) => karandash((i + 0.5) * a, 0, 180, dl(i), a * 0.92, c[i % 9], m) + karandash((i + 0.5) * a, H, 0, dl(i + 3), a * 0.92, c[(i + 4) % 9], m)).join('');
    },
  },
  knigi: {
    razdel: 'shkola', name: 'Книжная полка', alt: 'книги на полке, сова и буквы', polya: [24, 24, 32, 62], cvet: '#8a4a1c',
    risuy: (W, H, m) => {
      const c = ['#e5484d', '#4aa8e8', '#ffd23f', '#4bab78', '#9a7be0', '#ff9f3b', '#3f6fc9', '#ff8fb0', '#7cc4ee'];
      let x = 7; const knigi = [];
      for (let i = 0; x < W - 12; i++) { const w = 8 + sl(i + 3) * 6.5; const kraj = Math.abs((x + w / 2) / W - 0.5) * 2; const h = 21 + kraj ** 2 * 22 + sl(i + 40) * 6; const p = Math.min(w, W - 7 - x); knigi.push(kniga(x, H - 9, p, h, c[i % 9], i % 4, m)); x += p; }
      const bukvy = [...'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ'];
      const u = poKrayu(W, H, 9.5, 6, Math.round(dlina(W, H, 9.5, 6) / 15.5), 0.5).filter(([, y]) => y < H - 58);
      return polosa(W, H, [16, 16, 18, 26], 7, '#fdeccc', m, '') + kray(W, H, [16, 16, 18, 26], 7, '#c98b4a', 1.4, m) + u.map(([a, b], i) => slovoN(bukvy[(i * 5) % bukvy.length], a, b, 10, c[(i * 2) % 9], m, (sl(i + 9) - 0.5) * 34)).join('') + det(`M-1 ${H - 9}H${W + 1}V${H + 1}H-1Z`, '#b7793f', m, 0.8) + knigi.join('') + naklejka('legkie:sovyonok', W * 0.5 - 17, H - 65, 34, m);
    },
  },
  matematika: {
    razdel: 'shkola', name: 'Математика', alt: 'цифры, знаки, линейка и треугольник на клетчатой полосе', polya: [27, 27, 30, 52], cvet: '#3f6fc9',
    risuy: (W, H, m) => {
      const z = [...'1+2−3×4:5=6<7>8%9']; const c = ['#e5484d', '#3f86c9', '#4bab78', '#ff9f3b', '#9a7be0'];
      const u = poKrayu(W, H, 10.5, 8, Math.round(dlina(W, H, 10.5, 8) / 15), 0.4);
      return polosa(W, H, [19, 19, 20, 22], 8, '#eef6ff', m, kletka('#c3dcf4')(W, H, m)) + kray(W, H, [19, 19, 20, 22], 8, '#3f86c9', 1.4, m) + u.filter(([x, y]) => y < H - 40 || (x > 78 && x < W - 78)).map(([x, y], i) => slovoN(z[i % z.length].replace('<', '&lt;').replace('>', '&gt;'), x, y, 13, c[i % 5], m, (sl(i + 4) - 0.5) * 30)).join('') + ugolnik(6, H - 6, 44, m) + lineyka(W - 72, H - 24, 68, 15, -8, m);
    },
  },
  istoriya: {
    razdel: 'shkola', name: 'История', alt: 'греческий узор меандр на светлой полосе', polya: [28, 28, 30, 30], cvet: '#8a4a1c',
    risuy: (W, H, m) => {
      const [a, b] = [5, 19]; const w = b - a; const s = w / 7; const [n1, n2] = [Math.round((W - 2 * b) / w), Math.round((H - 2 * b) / w)];
      const kryuk = (x, y, ug, shag) => at(x, y, `<path d="M0 ${f(6 * s)}H${f(shag)}M${f(s)} ${f(6 * s)}V${f(s)}H${f(shag - s)}V${f(4.4 * s)}H${f(2.8 * s)}V${f(2.7 * s)}H${f(shag - 2.8 * s)}" fill="none" stroke="${cc(m, '#a4622c')}" stroke-width="${f(s * 0.78)}" stroke-linejoin="miter"/>`, ug);
      const [d1, d2] = [(W - 2 * b) / n1, (H - 2 * b) / n2];
      const ugol = (x, y) => det(`M${x} ${y}h${w}v${w}h${-w}Z`, '#e7c48f', m, 0.8) + det(`M${x + w / 2} ${y + 1.8}L${x + w - 1.8} ${y + w / 2}L${x + w / 2} ${y + w - 1.8}L${x + 1.8} ${y + w / 2}Z`, '#a4622c', m, 0.5) + det(krug(x + w / 2, y + w / 2, 2.2), '#fbeed3', m, 0.5);
      return polosa(W, H, [b + 2, b + 2, b + 2, b + 2], 0, '#fbeed3', m) + Array.from({ length: n1 }, (_, i) => kryuk(b + i * d1, a, 0, d1) + kryuk(W - b - i * d1, H - a, 180, d1)).join('') + Array.from({ length: n2 }, (_, i) => kryuk(W - a, b + i * d2, 90, d2) + kryuk(a, H - b - i * d2, -90, d2)).join('') + [[a, a], [W - b, a], [a, H - b], [W - b, H - b]].map(([x, y]) => ugol(x, y)).join('') + `<path d="${okrugl(a - 1.6, a - 1.6, W - 2 * a + 3.2, H - 2 * a + 3.2, 0.1)}${okrugl(b + 1.6, b + 1.6, W - 2 * b - 3.2, H - 2 * b - 3.2, 0.1)}" fill="none" stroke="${cc(m, '#a4622c')}" stroke-width=".9"/>`;
    },
  },
  kosmos: {
    razdel: 'shkola', name: 'Космос', alt: 'ракета, планеты, месяц и звёзды', polya: [26, 26, 46, 60], cvet: '#2f3f86',
    risuy: syuzhet({ ok: [15, 15, 18, 28], fon: '#3b4b9e', kr: '#ffd23f', uz: (W, H, m) => bely_sneg(170, W, H, m, 41, 0.35) + Array.from({ length: 26 }, (_, i) => zvyozdochka(sl(i + 7) * W, sl(i + 77) * H, 1.5 + sl(i + 17) * 1.6, '#ffe27a', m, m === C ? 0.01 : 0.4)).join(''), geroi: [['legkie:raketa', 'ln', 4, 4, 54, { ug: 16 }], ['legkie:planeta', 'pv', 4, 2, 46], ['legkie:mesyac', 'lv', 3, 3, 38]], poverh: (W, H, m) => planeta(W - 27, H - 25, 18, '#ff9f3b', '#ffd6a0', m) + planeta(W - 54, H - 13, 7, '#7cc4ee', '#d5eefc', m) }),
  },
  puteshestvie: {
    razdel: 'shkola', name: 'Путешествия и письма', alt: 'красно-синяя кайма почтового конверта, воздушный шар, самолёт и штемпель', polya: [23, 23, 48, 58], cvet: '#2b5f9e',
    risuy: (W, H, m) => { const [a, b] = [5, 13]; const d = `${okrugl(a, a, W - 2 * a, H - 2 * a, 0.1)}${okrugl(b, b, W - 2 * b, H - 2 * b, 0.1)}`; return klip(d, Array.from({ length: Math.ceil((W + H) / 9) + 1 }, (_, i) => det(`M${i * 9 - H} ${H}L${i * 9} 0h4.500L${i * 9 + 4.5 - H} ${H}Z`, i % 2 ? '#3f86c9' : '#e0483f', m, m === C ? 0.01 : 0.4)).join('')).replace('<path ', '<path clip-rule="evenodd" ') + (m === C ? '' : lin(d, 0.6)) + shtempel(W - 38, 33, 15, m) + `<path d="M${f(W * 0.24)} 27Q${f(W * 0.42)} 12 ${f(W * 0.58)} 24T${f(W * 0.72)} 26" fill="none" stroke="${cc(m, '#8fb9de')}" stroke-width=".9" stroke-dasharray="3 2.600"/>` + rasstavit(W, H, [['23:samolyotik', 'lv', 8, 9, 40], ['legkie:shar', 'pn', 9, 9, 46], ['legkie:pismo', 'ln', 12, 12, 38, { ug: -7 }]], m); },
  },
  'krasnaya-kniga': {
    razdel: 'shkola', name: 'Красная книга', alt: 'амурский тигр, зубр, журавль стерх и бабочка аполлон на красной полосе', polya: [26, 26, 47, 66], cvet: '#b3202a',
    risuy: syuzhet({ ok: [14, 14, 17, 32], fon: '#e0564f', kr: '#a3222b', uz: (W, H, m) => shahm(W, H, 21, (x, y, i) => lapka(x, y, 0.62, '#cf443f', m, (i % 3) * 22 - 20)), geroi: [['krasnaya:amurskiy', 'ln', 3, 3, 58], ['krasnaya:zubr', 'pn', 3, 3, 56], ['krasnaya:sterh', 'pv', 5, 3, 42], ['krasnaya:apollon', 'lv', 5, 4, 34, { ug: -12 }]], lyozha: [['krasnaya:lotos', 'sn', 0, 3, 38]] }),
  },

  /* Детские */
  zveryata: {
    razdel: 'detskie', name: 'Весёлые зверята', alt: 'мордочки котика, медвежонка, лисички, щенка и зайчика', polya: [24, 24, 32, 56], cvet: '#c05a12',
    risuy: (W, H, m) => { const kto = ['kot', 'medved', 'lisa', 'sobaka', 'zayac', ...(W > H ? ['volk', 'olen'] : [])]; const w = (W - 14) / kto.length; return polosa(W, H, [14, 14, 16, 26], 10, '#ffe3b8', m, shahm(W, H, 19, (x, y, i) => lapka(x, y, 0.55, '#ffcf8a', m, (i % 3) * 24 - 24))) + kray(W, H, [14, 14, 16, 26], 10, '#f2a03d', 1.6, m) + kto.map((k, i) => naklejka(`${k}:mordochka`, 7 + i * w - 1.5, H - w - 8 - (i % 2 ? 0 : 4), w + 3, m, { lw: 0.7 })).join(''); },
  },
  raduga: {
    razdel: 'detskie', name: 'Радуга и солнышко', alt: 'радуга, солнышко, облака, цветы и утёнок', polya: [24, 24, 50, 54], cvet: '#2b5f9e',
    risuy: syuzhet({ ok: [13, 13, 17, 27], fon: '#bfe5fb', kr: '#5fb4e8', uz: (W, H, m) => shahm(W, H, 31, (x, y, i) => det(oblakoT(Number(x), Number(y), 0.62 + (i % 3) * 0.14), '#ffffff', m, m === C ? 0.01 : 0.5)), geroi: [], poverh: (W, H, m) => trava(W, H, 15, '#8ccf6e', m) + rasstavit(W, H, [['legkie:raduga', 'lv', 3, -9, 60], ['legkie:solnyshko', 'pv', 3, 2, 44], ['8-marta:cvetok', 'ln', 3, 4, 40], ['legkie:utyonok', 'pn', 6, 4, 38], ['zhivotnye:bozhya-korovka', 'ln', 42, 4, 17], ['8-marta:cvetok', 'pn', 46, 5, 26], ...(W > H ? [['zhivotnye:ulitka', 'sn', 0, 4, 30]] : [])], m) }),
  },
  igrushki: {
    razdel: 'detskie', name: 'Игрушки', alt: 'плюшевый мишка, кубики, мяч и пирамидка', polya: [24, 24, 32, 60], cvet: '#b3202a',
    risuy: (W, H, m) => { const cv5 = ['#ff8fb0', '#7cc4ee', '#ffd23f', '#9ccf76']; const d = okno(W, H, [13, 13, 15, 26], 10); return polosa(W, H, [13, 13, 15, 26], 10, '#fff1c4', m, shahm(W, H, 13, (x, y, i, j) => det(krug(+x, +y, 2.2), cv5[(i + j + 20) % 4], m, m === C ? 0.01 : 0.4))) + `<path d="${d}" fill="none" stroke="${cc(m, '#ff9f3b')}" stroke-width="${m === C ? 1.6 : 0.8}"/>` + naklejka('8-marta:mishka', 4, H - 55, 50, m) + kubiki(W * 0.5 - 30, H - 6, 17, m) + myach(W * 0.5 + 21, H - 17, 11, m) + piramidka(W - 27, H - 6, 40, m) + (W > H ? naklejka('23:korablik', W * 0.5 + 38, H - 44, 38, m) : ''); },
  },
  skazka: {
    razdel: 'detskie', name: 'Русские сказки', alt: 'избушка на курьих ножках, Царевна-лягушка, Жар-птица и Колобок', polya: [25, 25, 46, 64], cvet: '#7a3fa0',
    risuy: syuzhet({ ok: [14, 14, 18, 30], fon: '#dcd0f5', kr: '#9a7be0', uz: (W, H, m) => shahm(W, H, 17, (x, y, i, j) => (((i + j) % 2) ? zvyozdochka(+x, +y, 2.6, '#fff3b0', m, m === C ? 0.01 : 0.4) : det(krug(+x, +y, 1), '#ffffff', m, m === C ? 0.01 : 0.35))), geroi: [], poverh: (W, H, m) => trava(W, H, 15, '#9ccf76', m) + rasstavit(W, H, [['skazka:izbushka', 'ln', 3, 3, 58], ['skazka:carevna-lyagushka', 'pn', 4, 4, 46], ['skazka:zhar-ptica', 'pv', 2, 1, 48], ['skazka:kolobok', 'ln', 62, 4, 26], ...(W > H ? [['skazka:repka', 'pn', 60, 4, 36]] : [])], m) }),
  },
  sladosti: {
    razdel: 'detskie', name: 'Сладости', alt: 'пончик, мороженое, кекс, клубника и какао', polya: [24, 24, 40, 54], cvet: '#c2256b',
    risuy: syuzhet({ ok: [14, 14, 18, 28], fon: '#ffdcea', kr: '#ff8fb0', uz: (W, H, m) => UZOR.goroh(W, H, m, m === C ? 0.01 : 0.4, '#ffffff'), geroi: [['legkie:ponchik', 'lv', 3, 3, 34], ['legkie:klubnika', 'pv', 3, 3, 32], ['legkie:kakao', 'ln', 4, 4, 42], ['legkie:morozhenoe', 'pn', 3, 4, 44], ['rozhdenie:keks', 'sn', 0, 4, 34]], lyozha: [['rozhdenie:kusok', 'sn', -56, 4, 34], ['legkie:arbuz', 'sn', 56, 4, 34]] }),
  },
  muzyka: {
    razdel: 'detskie', name: 'Музыка', alt: 'нотный стан волной и цветные ноты', polya: [25, 25, 46, 46], cvet: '#7a3fa0',
    risuy: (W, H, m) => { const c = ['#e5484d', '#ff9f3b', '#4bab78', '#3f86c9', '#9a7be0', '#ff5f9e']; const volna = (x, y0) => y0 + 5 * Math.sin((x / W) * Math.PI * (W > H ? 4 : 3)); const stan = (y0) => [0, 1, 2, 3, 4].map((k) => `<path d="M${Array.from({ length: 60 }, (_, i) => { const x = (i / 59) * W; return `${f(x)} ${f(volna(x, y0) + k * 3.6)}`; }).join('L')}" fill="none" stroke="${cc(m, '#9aa7c4')}" stroke-width=".55"/>`).join(''); const n = Math.round(W / 21); const noty = (y0, z) => Array.from({ length: n }, (_, i) => { const x = (i + (z ? 0.6 : 1.1)) * (W / n); return x > W - 8 || x < 14 ? '' : nota(x, volna(x, y0) + 7 + (sl(i + z) - 0.5) * 9, i % 3, c[(i + z) % 6], m); }).join(''); return stan(13) + stan(H - 27) + skripichnyy(11, volna(11, 13) + 7.2, 1, m) + skripichnyy(11, volna(11, H - 27) + 7.2, 1, m) + noty(13, 0) + noty(H - 27, 5) + Array.from({ length: Math.round((H - 90) / 24) }, (_, i) => { const y = 52 + i * 24; return nota(11, y, i % 3, c[(i + 2) % 6], m, 0.85) + nota(W - 14, y + 7, (i + 1) % 3, c[(i + 4) % 6], m, 0.85); }).join(''); },
  },
  sport: {
    razdel: 'detskie', name: 'Спорт', alt: 'футбольный, баскетбольный и другие мячи, медаль', polya: [26, 26, 32, 56], cvet: '#1f6b45',
    risuy: (W, H, m) => polosa(W, H, [15, 15, 17, 26], 9, '#bfe6a8', m, Array.from({ length: Math.ceil(W / 24) }, (_, i) => (m === C ? `<path d="M${i * 24} 0h12V${H}h-12Z" fill="#aedb95"/>` : '')).join('') + `<path d="M7.500 7.500H${W - 7.5}V${H - 7.5}H7.500Z" fill="none" stroke="${cc(m, '#ffffff')}" stroke-width="1.100"/>`) + kray(W, H, [15, 15, 17, 26], 9, '#ffffff', 1.8, m) + futbol(24, H - 24, 17, m) + basketbol(W - 24, H - 24, 17, m) + voleybol(W * 0.5 - 24, H - 18, 12, m) + tennis(W * 0.5 + 24, H - 14, 8, m) + naklejka('23:medal', W * 0.5 - 13, H - 37, 32, m) + futbol(12, 14, 8, m) + tennis(W - 12, 13, 6.5, m),
  },
  doroga: {
    razdel: 'detskie', name: 'Дорога и машинки', alt: 'дорога по краю листа, машинки, светофор и переход', polya: [28, 28, 30, 48], cvet: '#33415c',
    risuy: (W, H, m) => { const [a, b] = [4, 21]; const d = okrugl(a, a, W - 2 * a, H - 2 * a, 16) + okrugl(b, b, W - 2 * b, H - 2 * b, 6); const c = ['#e5484d', '#ffd23f', '#4aa8e8', '#4bab78', '#ff9f3b', '#9a7be0']; const n = Math.round(dlina(W, H, 12.5, 11) / 42); const kak = poKrayu(W, H, 12.5, 11, n, 0.35); return `<path d="${d}" fill="${cv(m, '#8b94a6')}" fill-rule="evenodd" ${o(0.7)}/><path d="${okrugl(12.5, 12.5, W - 25, H - 25, 11)}" fill="none" stroke="${cc(m, '#ffffff')}" stroke-width="1" stroke-dasharray="6 4.500"/>` + zebra(W * 0.5, H - b, 17, m) + kak.filter(([x, y]) => !(y > H - 30 && Math.abs(x - W / 2) < 26)).map(([x, y, ug], i) => mashina(x, y, ug, c[i % 6], i % 3, m)).join('') + svetofor(W * 0.5 + 17, H - 23, m); },
  },

  /* Природа и времена года */
  les: {
    razdel: 'priroda', name: 'Лесные звери', alt: 'лисёнок, ёжик, белка, грибы и ёлки', polya: [26, 26, 36, 60], cvet: '#1f6b45',
    risuy: syuzhet({ ok: [15, 15, 18, 32], fon: '#d3ecc2', kr: '#6bb05a', uz: (W, H, m) => [[3, 1.25], [21, 0.85], [W - 4, 1.2], [W - 24, 0.9]].map(([x, k]) => sosna(x, H - 20, k, m, '#8ec48a', false)).join(''), geroi: [], poverh: (W, H, m) => liana(W, 9, m) + trava(W, H, 15, '#7fc265', m) + rasstavit(W, H, [['lisa:sidit', 'ln', 3, 4, 50], ['zhivotnye:belka', 'pn', 3, 4, 46], ['zhivotnye:yozhik', 'sn', 6, 3, 32], ['legkie:grib', 'ln', 49, 4, 20], ['legkie:grib', 'pn', 47, 4, 15], ...(W > H ? [['zayac:sidit', 'ln', 74, 4, 38]] : [])], m) }),
  },
  more: {
    razdel: 'priroda', name: 'Морское дно', alt: 'дельфин, осьминог, рыбка, краб и водоросли', polya: [26, 26, 44, 60], cvet: '#1f6f9e',
    risuy: syuzhet({ ok: [15, 15, 18, 30], fon: '#9ad8f2', kr: '#3f9fd0', uz: (W, H, m) => Array.from({ length: 46 }, (_, i) => `<circle cx="${f(sl(i + 2) * W)}" cy="${f(sl(i + 92) * H)}" r="${f(0.8 + sl(i + 52) * 2.4)}" fill="${m === C ? '#ffffff55' : 'none'}" stroke="${cc(m, '#ffffff')}" stroke-width=".5"/>`).join(''), geroi: [], poverh: (W, H, m) => vodorosli(8, H - 8, 62, m) + vodorosli(W - 9, H - 8, 70, m) + det(`M-2 ${H + 2}V${H - 14}Q${f(W * 0.25)} ${H - 21} ${f(W * 0.5)} ${H - 13}T${W + 2} ${H - 15}V${H + 2}Z`, '#ffe3a8', m, m === C ? 0.01 : 0.7) + rasstavit(W, H, [['zhivotnye:delfin', 'lv', 2, 1, 46], ['zhivotnye:ryba-kloun', 'pv', 4, 5, 34], ['zhivotnye:osminog', 'ln', 8, 4, 46], ['zhivotnye:krab', 'pn', 10, 3, 40], ['zhivotnye:morskaya-zvezda', 'sn', 2, 4, 22], ...(W > H ? [['legkie:cherepashka', 'sn', 44, 4, 34], ['zhivotnye:konyok', 'sn', -48, 6, 36]] : [])], m) }),
  },
  ferma: {
    razdel: 'priroda', name: 'Ферма', alt: 'корова, курочка, поросёнок, солнышко и забор', polya: [25, 25, 40, 60], cvet: '#8a4a1c',
    risuy: syuzhet({ ok: [14, 14, 18, 30], fon: '#cfe9fb', kr: '#7fbfe8', uz: (W, H, m) => shahm(W, H, 37, (x, y) => det(oblakoT(+x, +y, 0.7), '#ffffff', m, m === C ? 0.01 : 0.5)), geroi: [], poverh: (W, H, m) => trava(W, H, 18, '#8ccf6e', m) + zabor(W, H - 13, 26, m) + rasstavit(W, H, [['legkie:solnyshko', 'pv', 3, 2, 38], ['zhivotnye:korova', 'ln', 4, 4, 52], ['zhivotnye:svinka', 'pn', 4, 4, 42], ['zhivotnye:kurochka', 'sn', 8, 4, 30], ...(W > H ? [['zhivotnye:petushok', 'ln', 60, 4, 38], ['zhivotnye:ovechka', 'pn', 50, 4, 40]] : [])], m) }),
  },
  cvety: {
    razdel: 'priroda', name: 'Цветы в углах', alt: 'розы, пионы и ромашки с листьями в углах листа', polya: [27, 27, 34, 34], cvet: '#b8336a',
    risuy: (W, H, m) => tsvetochnaya(W, H, m, BUKET, '#e07aa4'),
  },
  polevye: {
    razdel: 'priroda', name: 'Полевые цветы', alt: 'ромашки, васильки и маки в траве, бабочки', polya: [22, 22, 34, 78], cvet: '#2b5f9e',
    risuy: (W, H, m) => { const kto = ['romashka', 'vasilyok', 'mak', 'romashka', 'nezabudka', 'mak', 'romashka', 'vasilyok']; const n = Math.round(W / 14.5); const st = Array.from({ length: n }, (_, i) => { const x = (i + 0.5) * (W / n); const kr = Math.abs(x / W - 0.5) * 2; const h = 24 + kr ** 2 * 30 + sl(i + 5) * 11; const r = 7 + sl(i + 15) * 3; const q = x + (sl(i + 25) - 0.5) * 7; return [x, h, r, q, kto[i % 8]]; }); return `<path d="${okrugl(8, 8, W - 16, H - 16, 5)}" fill="none" stroke="${cc(m, '#7fb069')}" stroke-width="1"/>` + st.map(([x, h, , q]) => `<path d="M${f(x)} ${H}Q${f(x)} ${f(H - h * 0.5)} ${f(q)} ${f(H - h)}" fill="none" stroke="${cc(m, '#4fae5a')}" stroke-width="1.300"/>` + det(listT(x, H - h * 0.32, 11, 2.6, x % 2 > 1 ? -52 : -128), '#6cc070', m, 0.5)).join('') + st.map(([, h, r, q, k]) => vpisat(cvetok(k), q - r, H - h - r, 2 * r, 2 * r, m, 0.45)).join('') + travinki(W, H, m) + rasstavit(W, H, [['8-marta:babochka', 'pv', 6, 6, 26, { ug: 14 }], ['zhivotnye:babochka', 'lv', 7, 9, 20, { ug: -18 }]], m); },
  },
  listya: {
    razdel: 'priroda', name: 'Зелёные листья', alt: 'зелёная ветка с листьями по краям, божья коровка и бабочка', polya: [26, 26, 28, 28], cvet: '#1f6b45',
    risuy: (W, H, m) => { const n = Math.round(dlina(W, H, 12, 16) / 11); const t = poKrayu(W, H, 12, 16, n); const osi = t.map(([x, y, a], i) => otr([x, y], a - 90, 2.4 * Math.sin(i * 0.9))); const zel = ['#4fae5a', '#7cc46a', '#3b9149', '#9ad07a']; return `<path d="${put(gladko(osi, 6))}" fill="none" stroke="${cc(m, '#3b9149')}" stroke-width="1.100"/>` + t.map(([, , a], i) => { const [x, y] = osi[i]; const s = i % 2 ? 1 : -1; const u = a + s * 48; const dl = 11 + sl(i + 8) * 4; return det(listT(x, y, dl, 2.9, u), zel[i % 4], m, 0.5) + `<path d="M${xy([x, y])}L${xy(otr([x, y], u, dl * 0.74))}" stroke="${cc(m, '#2f7a3e')}" stroke-width=".4" fill="none"/>`; }).join('') + t.filter((_, i) => i % 9 === 4).map(([x, y]) => [0, 72, 144, 216, 288].map((a) => det(krug(...otr([x, y], a, 2.3), 1.9), '#ffffff', m, 0.4)).join('') + det(krug(x, y, 1.5), '#ffd23f', m, 0.4)).join('') + rasstavit(W, H, [['zhivotnye:bozhya-korovka', 'pv', 5, 40, 17, { ug: 24 }], ['zhivotnye:babochka', 'ln', 4, 34, 24, { ug: -14 }], ['zhivotnye:ulitka', 'pn', 26, 3, 22]], m); },
  },
  osen: {
    razdel: 'priroda', name: 'Осень', alt: 'кленовые и дубовые листья, рябина, жёлуди и ёжик', polya: [27, 27, 32, 48], cvet: '#b04a12',
    risuy: (W, H, m) => { const c = ['#f2a03d', '#e5633d', '#ffc83d', '#c9503a', '#e08a2e', '#b9c04a']; const n = Math.round(dlina(W, H, 12, 10) / 15.5); const t = poKrayu(W, H, 12, 10, n, 0.5); return `<path d="${okrugl(12, 12, W - 24, H - 24, 10)}" fill="none" stroke="${cc(m, '#d9a441')}" stroke-width=".9"/>` + t.map(([x, y, a], i) => (i % 5 === 3 ? ryabina(x, y, a + (sl(i) - 0.5) * 40, m) : i % 7 === 5 ? zhelud(x, y, a + 130, m) : i % 2 ? dub(x, y, a + 60 + sl(i + 2) * 200, 9.5 + sl(i + 4) * 2.5, c[(i + 2) % 6], m) : klyon(x, y, a + sl(i) * 320, 9.5 + sl(i + 6) * 3, c[i % 6], m))).join('') + rasstavit(W, H, [['zhivotnye:yozhik', 'pn', 9, 7, 36], ['legkie:grib', 'pn', 46, 7, 21]], m); },
  },

  /* К праздникам */
  'den-rozhdeniya': {
    razdel: 'prazdniki', name: 'День рождения', alt: 'торт, подарок, воздушные шарики и флажки', polya: [25, 25, 48, 58], cvet: '#c2256b',
    risuy: syuzhet({ ok: [13, 13, 15, 26], fon: '#fff1d6', kr: '#ff8fb0', uz: (W, H, m) => konfetti(230, W, H, m), geroi: [], poverh: (W, H, m) => flazhki(W, 6, 6, W > H ? 15 : 11, m) + rasstavit(W, H, [['rozhdenie:shariki', 'lv', 1, 20, 38, { ug: -8 }], ['rozhdenie:shariki', 'pv', 1, 20, 38, { ug: 8 }], ['rozhdenie:tort', 'pn', 4, 4, 50], ['rozhdenie:podarok', 'ln', 4, 4, 42], ['rozhdenie:keks', 'sn', 0, 4, 28], ...(W > H ? [['rozhdenie:kotik', 'ln', 50, 4, 40], ['rozhdenie:edinorog', 'pn', 60, 4, 42]] : [])], m) }),
  },
  '23-fevralya': {
    razdel: 'prazdniki', name: '23 Февраля', alt: 'танк, корабль, самолёт, звёзды и лента триколор', polya: [25, 25, 46, 60], cvet: '#2b5f9e',
    risuy: syuzhet({ ok: [14, 14, 17, 28], fon: '#c9d8a8', kr: '#6f8a45', uz: (W, H, m) => shahm(W, H, 18, (x, y) => zvyozdochka(+x, +y, 3.1, '#b5c78c', m, m === C ? 0.01 : 0.4)), geroi: [], poverh: (W, H, m) => lentaUgol(W, m) + rasstavit(W, H, [['23:samolyot', 'pv', 4, 2, 48], ['23:tank', 'ln', 3, 2, 58], ['23:korabl', 'pn', 3, 2, 56], ...(W > H ? [['23:vertolyot', 'sn', 0, 4, 46]] : [])], m) }),
  },
  '8-marta': {
    razdel: 'prazdniki', name: '8 Марта', alt: 'букет, тюльпаны, птичка и бабочка', polya: [25, 25, 42, 60], cvet: '#c2256b',
    risuy: syuzhet({ ok: [14, 14, 17, 28], fon: '#ffe1ec', kr: '#ff8fb0', uz: (W, H, m) => UZOR.serdca(W, H, m, m === C ? 0.01 : 0.4, '#ffc9dc'), geroi: [['8-marta:ptichka', 'lv', 4, 4, 38], ['8-marta:babochka', 'pv', 5, 4, 30, { ug: 12 }], ['8-marta:buket', 'pn', 3, 3, 54], ['8-marta:tyulpan', 'ln', 2, 3, 48], ['8-marta:tyulpan', 'ln', 31, 3, 36, { zerk: true }]], lyozha: [['8-marta:mimoza', 'sn', 6, 4, 42]] }),
  },
  maslenica: {
    razdel: 'prazdniki', name: 'Масленица', alt: 'солнышко, блины, самовар и матрёшка', polya: [25, 25, 48, 62], cvet: '#b04a12',
    risuy: syuzhet({ ok: [14, 14, 18, 28], fon: '#ffe08a', kr: '#e5633d', uz: (W, H, m) => shahm(W, H, 20, (x, y, i, j) => ((i + j) % 2 ? romashechka(+x, +y, 4, '#fff6d6', '#ff9f3b', m) : det(krug(+x, +y, 1.4), '#e5633d', m, m === C ? 0.01 : 0.4))), geroi: [['maslenica:solnyshko', 'pv', 2, 1, 50], ['maslenica:bliny', 'ln', 3, 3, 52], ['maslenica:samovar', 'pn', 3, 3, 54], ['maslenica:matryoshka', 'sn', 0, 3, 36]], lyozha: [['maslenica:balalayka', 'sn', -58, 3, 44], ['maslenica:petushok', 'sn', 54, 3, 40]] }),
  },
  '9-maya': {
    razdel: 'prazdniki', name: '9 Мая', alt: 'георгиевская лента, гвоздики и звезда', polya: [30, 30, 32, 42], cvet: '#b3202a',
    risuy: (W, H, m) => { const [a, sh] = [8, 13]; const ram = (t) => okrugl(a + sh * t, a + sh * t, W - 2 * (a + sh * t), H - 2 * (a + sh * t), 0.1); const D = [0, 0.07, 0.23, 0.42, 0.58, 0.77, 0.93, 1]; return (m === C ? D.slice(0, -1).map((t, i) => `<path d="${ram(t)}${ram(D[i + 1])}" fill="${i % 2 ? '#3a302c' : '#f7a13c'}" fill-rule="evenodd"/>`).join('') : D.map((t) => lin(ram(t), 0.6)).join('')) + gvozdiki(W - 52, H - 14, m) + zvezda5(25, 25, 17, m); },
  },
  serdechki: {
    razdel: 'prazdniki', name: 'Сердечки', alt: 'розовая полоса с сердечками и бантом', polya: [25, 25, 34, 30], cvet: '#c2256b',
    risuy: (W, H, m) => { const u = poKrayu(W, H, 9.5, 8, Math.round(dlina(W, H, 9.5, 8) / 13.5), 0.5); const c = ['#ffffff', '#e5484d', '#ffffff', '#ff5f8f']; return polosa(W, H, [18, 18, 18, 18], 10, '#ffb8cd', m) + kray(W, H, [17, 17, 17, 17], 10.5, '#ffffff', 1.4, m) + kray(W, H, [19.4, 19.4, 19.4, 19.4], 9, '#e5486f', 0.8, m) + u.map(([x, y], i) => serdce(x, y, 4.6, c[i % 4], m, 0.55)).join('') + bant(W / 2, 13, 14, '#e5484d', m, 0.8); },
  },
  semya: {
    razdel: 'prazdniki', name: 'Семья и дом', alt: 'домик, мама и папа с детьми, сердечки', polya: [25, 25, 34, 62], cvet: '#b04a12',
    risuy: syuzhet({ ok: [14, 14, 16, 28], fon: '#ffe8cc', kr: '#f2a03d', uz: (W, H, m) => shahm(W, H, 16, (x, y, i, j) => serdce(+x, +y, 2.7, (i + j) % 2 ? '#ffc9a8' : '#ffd9b8', m, m === C ? 0.01 : 0.4)), geroi: [], poverh: (W, H, m) => trava(W, H, 13, '#a5d487', m) + rasstavit(W, H, [['legkie:domik', 'ln', 2, 3, 56], ['8-marta:mama-i-ya', 'pn', 3, 4, 50], ...(W > H ? [['sobaka:korgi', 'ln', 62, 4, 44]] : [])], m) + naklejka('23:papa-i-ya', W / 2 + (W > H ? 20 : -24), H - 54, 50, m) }),
  },

  /* Простые, строгие и с орнаментом */
  dvoynaya: {
    razdel: 'strogie', name: 'Двойная линия', alt: 'две чёрные линии, широкая и тонкая', polya: [22, 22, 24, 24], cvet: '#222222',
    risuy: (W, H) => `<path d="M9 9H${W - 9}V${H - 9}H9Z" fill="none" stroke="#222" stroke-width="1.800" stroke-linejoin="miter"/><path d="M12 12H${W - 12}V${H - 12}H12Z" fill="none" stroke="#222" stroke-width=".5"/>`,
  },
  ugolki: {
    razdel: 'strogie', name: 'Чёрные завитки', alt: 'чёрные завитки в углах и тонкая линия', polya: [26, 26, 30, 30], cvet: '#222222',
    risuy: (W, H) => zavitki(W, H, '#222222'),
  },
  zoloto: {
    razdel: 'strogie', name: 'Золотая', alt: 'золотые завитки и двойная золотая линия, как на грамоте', polya: [28, 28, 32, 32], cvet: '#8a5a14',
    risuy: (W, H, m) => polosa(W, H, [13, 13, 13, 13], 0.1, '#fdf3d8', m) + `<path d="M5 5H${W - 5}V${H - 5}H5Z" fill="none" stroke="${cc(m, '#c9973a')}" stroke-width="1.300"/><path d="M13 13H${W - 13}V${H - 13}H13Z" fill="none" stroke="${cc(m, '#c9973a')}" stroke-width=".5"/>` + poKrayu(W, H, 9, 0.1, Math.round(dlina(W, H, 9, 0) / 6.5), 0.5).map(([x, y], i) => det(i % 2 ? krug(x, y, 0.8) : `M${f(x)} ${f(y - 2)}L${f(x + 2)} ${f(y)}L${f(x)} ${f(y + 2)}L${f(x - 2)} ${f(y)}Z`, '#dcb052', m, m === C ? 0.01 : 0.35)).join('') + zavitki(W, H, cc(m, '#c9973a'), 17, false),
  },
  trikolor: {
    razdel: 'strogie', name: 'Российский триколор', alt: 'белая, синяя и красная полосы по краям', polya: [28, 28, 30, 30], cvet: '#1f4e9e',
    risuy: (W, H, m) => { const p = (a) => `M${a} ${a}H${W - a}V${H - a}H${a}Z`; const k = (a, b, c) => (m === C ? `<path d="${p(a)}${p(b)}" fill="${c}" fill-rule="evenodd"/>` : ''); return k(7, 11, '#ffffff') + k(11, 15, '#2456a8') + k(15, 19, '#d8343a') + `<path d="${p(7)}" fill="none" stroke="${cc(m, '#9aa7b8')}" stroke-width=".5"/>` + (m === C ? '' : lin(p(11), 0.5) + lin(p(15), 0.5) + lin(p(19), 0.5)); },
  },
  vyshivka: {
    razdel: 'strogie', name: 'Русская вышивка', alt: 'красный узор крестиком: ромбы и звёзды', polya: [30, 30, 32, 32], cvet: '#b3202a',
    risuy: (W, H, m) => vyshivka(W, H, m),
  },
  gzhel: {
    razdel: 'strogie', name: 'Синие цветы, под гжель', alt: 'синие цветы и листья в углах, как на гжельской посуде', polya: [27, 27, 34, 34], cvet: '#1f4e9e',
    risuy: (W, H, m) => (m === C ? sinim(tsvetochnaya(W, H, m, BUKET, '#3f6fc9')) : tsvetochnaya(W, H, m, BUKET, '#222')),
  },
  goroh: {
    razdel: 'strogie', name: 'В горошек', alt: 'бирюзовая полоса в белый горошек', polya: [25, 25, 27, 27], cvet: '#1f7a7a',
    risuy: (W, H, m) => polosa(W, H, [17, 17, 18, 18], 9, '#5fc4bf', m, UZOR.goroh(W, H, m, m === C ? 0.01 : 0.4, '#ffffff').replaceAll(' stroke-width="0.01"', ' stroke-width="0"')) + kray(W, H, [17, 17, 18, 18], 9, '#ffffff', 2, m) + kray(W, H, [19.5, 19.5, 20.5, 20.5], 8, '#5fc4bf', 0.8, m),
  },
  kletochka: {
    razdel: 'strogie', name: 'В клеточку', alt: 'красная клетка, как на скатерти', polya: [25, 25, 27, 27], cvet: '#b3202a',
    risuy: (W, H, m) => { const s = 6; const pol = (n, d) => Array.from({ length: Math.ceil(n / (2 * s)) + 1 }, (_, i) => d(f(i * 2 * s))).join(''); return polosa(W, H, [18, 18, 18, 18], 0.1, '#ffffff', m, m === C ? `<path d="${pol(W, (x) => `M${x} 0h${s}V${H}h-${s}Z`)}" fill="#e5484d" opacity=".5"/><path d="${pol(H, (y) => `M0 ${y}H${W}v${s}H0Z`)}" fill="#e5484d" opacity=".5"/>` : `<path d="${pol(W, (x) => `M${x} 0V${H}M${+x + s} 0V${H}`)}${pol(H, (y) => `M0 ${y}H${W}M0 ${+y + s}H${W}`)}" fill="none" stroke="#222" stroke-width=".35"/>`) + `<path d="${okrugl(18, 18, W - 36, H - 36, 0.1)}" fill="none" stroke="${cc(m, '#b3202a')}" stroke-width="1"/>`; },
  },
  polosy: {
    razdel: 'strogie', name: 'Цветные линии', alt: 'красная, жёлтая, зелёная и синяя линии по краям листа', polya: [27, 27, 29, 29], cvet: '#2b5f9e',
    risuy: (W, H, m) => ['#e5484d', '#ffb93f', '#4bab78', '#3f86c9'].map((c, i) => `<path d="${okrugl(7 + i * 3.4, 7 + i * 3.4, W - 14 - i * 6.8, H - 14 - i * 6.8, 12 - i * 2)}" fill="none" stroke="${cc(m, c)}" stroke-width="${m === C ? 1.7 : 0.7}"/>`).join(''),
  },
};

/** Окно для фотографии, мм от края [слева, справа, сверху, снизу], лист стоя и лёжа: край снимка прячется под рисунком рамки. */
export const FOTO = {
  'elka': [[12.8, 12.5, 12.6, 12.8], [12.8, 11.5, 12.8, 12.3]],
  'girlyanda': [[13.7, 14.5, 15.7, 14.1], [14.5, 14.7, 14.9, 13.9]],
  'snezhinki': [[20.9, 20.9, 22.1, 22.1], [21.1, 21.1, 21.9, 21.9]],
  'ded-moroz': [[14.5, 14.5, 14.5, 39.5], [14.5, 14.5, 14.5, 39.5]],
  'koza': [[13.5, 13.5, 13.5, 35.5], [13.5, 13.5, 13.5, 35.5]],
  'snegovik': [[15.5, 15.5, 17.5, 33.5], [15.5, 15.5, 17.8, 33.8]],
  'ledenec': [[16, 16, 16, 16], [16, 16, 16, 16]],
  'shary': [[8.3, 8.3, 8.3, 8.3], [8.3, 8.3, 8.3, 8.3]],
  'zima': [[14.5, 14.5, 21.5, 39.5], [14.5, 14.5, 21.5, 39.5]],
  'mandariny': [[11.5, 11.5, 12.4, 12.3], [11.5, 11.5, 12.6, 12.8]],
  'sviter': [[23.5, 23.5, 23.5, 23.5], [23.5, 23.5, 23.5, 23.5]],
  'domiki': [[13.5, 13.5, 15.5, 35.5], [13.5, 13.5, 15.5, 35.5]],
  'zolotye-snezhinki': [[21.6, 21.6, 21.6, 21.6], [21.6, 21.6, 21.6, 21.6]],
  'rozhdestvo': [[14.5, 14.5, 21.5, 21.5], [14.5, 14.5, 21.5, 21.5]],
  'shkola': [[13.5, 13.5, 17.5, 31.5], [13.5, 13.5, 17.5, 31.5]],
  'karandashi': [[2.3, 2.3, 2.5, 2.3], [2, 2.3, 2.5, 2.5]],
  'knigi': [[15.3, 15.3, 17.5, 30], [15.5, 15.3, 17.5, 29.8]],
  'matematika': [[18.5, 18.5, 19.5, 21.5], [18.5, 18.5, 19.5, 21.5]],
  'istoriya': [[19.8, 19.8, 19.8, 19.8], [19.8, 19.8, 19.8, 19.8]],
  'kosmos': [[14.5, 14.5, 17.5, 27.5], [14.5, 14.5, 17.5, 27.5]],
  'puteshestvie': [[12.6, 12.4, 12.6, 12.4], [12.6, 11.7, 12.6, 12.3]],
  'krasnaya-kniga': [[13.5, 13.5, 16.5, 31.5], [13.5, 13.5, 16.5, 31.5]],
  'zveryata': [[13.5, 13.5, 15.5, 25.5], [13.5, 13.5, 15.5, 25.5]],
  'raduga': [[12.5, 12.5, 16.5, 26.5], [12.5, 12.5, 16.5, 26.5]],
  'igrushki': [[12.5, 12.5, 14.5, 25.5], [12.5, 12.5, 14.5, 25.5]],
  'skazka': [[13.5, 13.5, 17.5, 29.5], [13.5, 13.5, 17.5, 29.5]],
  'sladosti': [[13.5, 13.5, 17.5, 27.5], [13.5, 13.5, 17.5, 27.5]],
  'muzyka': [[22, 22, 36, 38], [22, 22, 36, 38]],
  'sport': [[14.5, 14.5, 16.5, 25.5], [14.5, 14.5, 16.5, 25.8]],
  'doroga': [[20, 20, 20, 20], [20, 20, 20, 20]],
  'les': [[14.5, 14.5, 17.5, 31.5], [14.5, 14.5, 17.5, 31.5]],
  'more': [[14.5, 14.5, 17.5, 29.5], [14.5, 14.5, 17.5, 29.5]],
  'ferma': [[13.5, 13.5, 17.5, 31.3], [13.5, 13.5, 17.5, 31.3]],
  'cvety': [[12.5, 12.5, 12.5, 12.5], [12.5, 12.5, 12.5, 12.5]],
  'polevye': [[7.9, 7.9, 7.9, 7.9], [7.9, 7.9, 7.9, 7.9]],
  'listya': [[10, 10, 10, 10], [9.9, 10, 10, 13.8]],
  'osen': [[11.9, 11.9, 11.9, 11.9], [11.9, 11.9, 11.9, 11.9]],
  'den-rozhdeniya': [[12.5, 12.5, 14.5, 25.5], [12.5, 12.5, 14.5, 25.5]],
  '23-fevralya': [[13.5, 13.5, 16.5, 27.5], [13.5, 13.5, 16.5, 27.5]],
  '8-marta': [[13.5, 13.5, 16.5, 27.5], [13.5, 13.5, 16.5, 27.5]],
  'maslenica': [[13.5, 13.5, 17.5, 27.5], [13.5, 13.5, 17.5, 27.5]],
  '9-maya': [[19.8, 19.8, 19.8, 19.8], [19.8, 19.8, 19.8, 19.8]],
  'serdechki': [[19.3, 19.3, 16.8, 16.8], [16.8, 16.8, 19.3, 19.3]],
  'semya': [[13.5, 13.5, 15.5, 27.5], [13.5, 13.5, 15.5, 27.5]],
  'dvoynaya': [[11.9, 11.9, 11.9, 11.9], [11.9, 11.9, 11.9, 11.9]],
  'ugolki': [[26, 26, 30, 30], [30, 30, 26, 26]],
  'zoloto': [[28, 28, 32, 32], [32, 32, 28, 28]],
  'trikolor': [[17.8, 17.8, 17.8, 17.8], [17.8, 17.8, 17.8, 17.8]],
  'vyshivka': [[24.5, 24.5, 22.9, 22.9], [22.9, 22.9, 24.5, 24.5]],
  'gzhel': [[12.5, 12.5, 12.5, 12.5], [12.5, 12.5, 12.5, 12.5]],
  'goroh': [[19.4, 19.4, 17.8, 17.8], [16.8, 16.8, 20.4, 20.4]],
  'kletochka': [[17.3, 17.3, 17.3, 17.3], [17.3, 17.3, 17.3, 17.3]],
  'polosy': [[17.2, 17.2, 17.2, 17.2], [17.2, 17.2, 17.2, 17.2]],
};

export const [SHIR, VYS] = [210, 297];
/** Готовый svg: stoya или лёжа, прозрачный (для PNG) или на белом листе. */
export const ramka = (id, m = C, lezha = false, belyy = false) => {
  const [W, H] = lezha ? [297, 210] : [210, 297];
  return `<svg xmlns="http://www.w3.org/2000/svg" class="sheet" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">${belyy ? `<rect width="${W}" height="${H}" fill="#fff"/>` : ''}<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${RAMKI[id].risuy(W, H, m)}</svg></svg>`;
};

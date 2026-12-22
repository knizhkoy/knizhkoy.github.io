// Рисунки для бумажных сквишей: узоры, мордочки, накладные ушки. Размеры в миллиметрах.
// z(цвет) возвращает сам цвет или белый — так из одного рисунка выходят цветной лист и раскраска.
export const INK = '#222';
export const f = (v) => Number(v.toFixed(2));
export const p = (d, c = 'none', w = 0.5, s = INK) => `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const kr = (x, y, r, c = 'none', w = 0.5, s = INK) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
export const el = (x, y, rx, ry, c = 'none', w = 0.5, a = 0, s = INK) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" stroke="${s}" stroke-width="${w}"${a ? ` transform="rotate(${a} ${f(x)} ${f(y)})"` : ''}/>`;
export const box = (x, y, w, h, c = 'none', r = 0, sw = 0.5, s = INK) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
export const at = (x, y, inner, a = 0, k = 1) => `<g transform="translate(${f(x)} ${f(y)})${a ? ` rotate(${f(a)})` : ''}${k === 1 ? '' : ` scale(${Array.isArray(k) ? k.join(' ') : f(k)})`}">${inner}</g>`;
export const slovo = (t, x, y, size, c = INK, w = 0, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" style="fill:${c};stroke:${w ? c : 'none'};stroke-width:${w};stroke-linejoin:round"${extra}>${t}</text>`;
/** Полые буквы для раскраски, сплошные — для цветного листа. */
export const bukvy = (t, x, y, size, z, c, w = 0.9, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" style="fill:${z(c)};stroke:${z(c) === '#fff' && c !== '#fff' ? INK : c === '#fff' ? (z('#000') === '#fff' ? INK : '#fff') : c};stroke-width:${z('#000') === '#fff' ? 0.55 : w};stroke-linejoin:round;paint-order:stroke"${extra}>${t}</text>`;
export const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const star = (x, y, r, q = 0.45, n = 5) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = (Math.PI * i) / n - Math.PI / 2; const k = i % 2 ? r * q : r; return `${f(x + k * Math.cos(a))} ${f(y + k * Math.sin(a))}`; }).join('L') + 'Z';

/* ---------- Мелочи, из которых складываются узоры: каждая примерно 10 мм, середина в нуле ---------- */
export const melochi = {
  serdce: (z, c = '#ff7f9f') => p('M0 4.4C-7.8 -.8 -4.4 -6 0 -2.2C4.4 -6 7.8 -.8 0 4.4Z', z(c)),
  vishnya: (z) => p('M-2.8 1Q-1.4 -4 2.6 -6M3.2 1Q3.6 -3 2.6 -6', 'none', 0.7) + p('M2.6 -6Q6.4 -8 8 -4.4Q4.4 -3 2.6 -6Z', z('#7cc36a')) + kr(-3.2, 3, 3.1, z('#e8415a')) + kr(3.4, 3.2, 3.1, z('#e8415a')),
  klubnika: (z) => p('M0 5.8C-5.4 2 -5.8 -2.8 -3.2 -3.8Q0 -4.8 3.2 -3.8C5.8 -2.8 5.4 2 0 5.8Z', z('#f2546b')) + p('M-3.8 -3.8L-1.6 -2.2L0 -4L1.6 -2.2L3.8 -3.8Q1.8 -6.2 0 -5.6Q-1.8 -6.2 -3.8 -3.8Z', z('#7cc36a')) + p('M-1.8 -.4v.7M1.8 -.4v.7M0 1.8v.7', 'none', 0.8, z('#fff') === z('#000') ? INK : '#fff3b0'),
  romashka: (z) => Array.from({ length: 8 }, (_, i) => `<ellipse cx="0" cy="-3.7" rx="1.5" ry="2.5" fill="#fff" stroke="${INK}" stroke-width=".4" transform="rotate(${i * 45})"/>`).join('') + kr(0, 0, 1.9, z('#ffcf4a'), 0.4),
  cvetok: (z, c = '#ffa9c6') => Array.from({ length: 5 }, (_, i) => kr(3 * Math.sin((i * 2 * Math.PI) / 5), -3 * Math.cos((i * 2 * Math.PI) / 5), 2.3, z(c), 0.4)).join('') + kr(0, 0, 1.8, z('#ffe07a'), 0.4),
  zvezda: (z, c = '#ffd84f') => p(star(0, 0, 5, 0.5), z(c)),
  lapka: (z, c = '#b0774a') => p('M0 -.6C3 -.6 4.2 2.4 3 4C2 5 1 4.2 0 4.2S-2 5 -3 4C-4.2 2.4 -3 -.6 0 -.6Z', z(c)) + [[-4.2, -1.6], [-1.6, -3.8], [1.6, -3.8], [4.2, -1.6]].map(([x, y]) => el(x, y, 1.2, 1.6, z(c), 0.45)).join(''),
  kotik: (z, c = '#fff') => p('M-5.4 -5.6Q-6.2 -1 -5.2 1.4Q-3.4 4.8 0 4.8T5.2 1.4Q6.2 -1 5.4 -5.6L2.2 -3.6Q0 -4.2 -2.2 -3.6Z', z(c)) + kr(-2.3, 0, 0.75, INK, 0) + kr(2.3, 0, 0.75, INK, 0) + p('M-1.3 1.7Q-.6 2.6 0 1.7Q.6 2.6 1.3 1.7', 'none', 0.5) + p('M-7 .6L-4.4 1M7 .6L4.4 1M-6.8 2.6L-4.2 2.2M6.8 2.6L4.2 2.2', 'none', 0.35),
  planeta: (z, c = '#ffa86b') => kr(0, 0, 3.6, z(c)) + p('M-3.2 1.6C-7.6 3.8 -5.4 5 0 2.2S7 -2.8 3.4 -1.4', 'none', 1.1, z('#ffe9a8') === '#fff' ? INK : '#ffe9a8'),
  luna: (z) => p('M2 -4.6A5 5 0 1 0 4.4 2.8A4.2 4.2 0 0 1 2 -4.6Z', z('#ffe9a8')),
  snezhinka: (z, c = '#fff') => Array.from({ length: 6 }, (_, i) => `<path transform="rotate(${i * 60})" d="M0 0V-5.4M0 -3.2L-1.7 -4.8M0 -3.2L1.7 -4.8" fill="none" stroke="${c}" stroke-width=".9" stroke-linecap="round"/>`).join(''),
  limon: (z) => kr(0, 0, 5, z('#ffd93b')) + kr(0, 0, 3.9, z('#fff6bf'), 0.3) + Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0 -.6L1.1 -3.2Q0 -3.9 -1.1 -3.2Z" fill="${z('#ffe25e')}" stroke="${INK}" stroke-width=".3"/>`).join(''),
  bantik: (z, c = '#ff8fb3') => p('M-1 1L-3.4 6.2L-1.2 5.4L-.2 7L.6 1ZM1 1L3.4 6.2L1.2 5.4L.2 7L-.6 1Z', z(c)) + p('M0 0C-2 -4 -7.4 -5 -7 0C-7.4 4.6 -2 3.6 0 0Z', z(c)) + p('M0 0C2 -4 7.4 -5 7 0C7.4 4.6 2 3.6 0 0Z', z(c)) + kr(0, 0, 1.6, z('#ffc1d6')),
  elochka: (z) => box(-0.9, 4.4, 1.8, 2, z('#a06a3c'), 0, 0.4) + p('M0 -7L-3 -3H-1.4L-4.2 .8H-2L-5 4.6H5L2 .8H4.2L1.4 -3H3Z', z('#4fa866')) + p(star(0, -7, 1.6), z('#ffd84f'), 0.3) + kr(-1, 0, 0.6, z('#e8415a'), 0.25) + kr(1.4, 2.6, 0.6, z('#ffd84f'), 0.25) + kr(-2, 3.2, 0.6, z('#6fb7ee'), 0.25),
  konfeta: (z, c = '#ff7f9f') => p('M-3.4 0L-7 -2.6V2.6ZM3.4 0L7 -2.6V2.6Z', z(c)) + kr(0, 0, 3.6, z('#fff')) + p('M0 0Q-1.6 -3.4 .8 -3.5A3.6 3.6 0 0 1 3.5 -.8Q1.6 -.2 0 0ZM0 0Q1.6 3.4 -.8 3.5A3.6 3.6 0 0 1 -3.5 .8Q-1.6 .2 0 0Z', z(c), 0.35),
  pryanik: (z) => p('M0 -6.4A2.7 2.7 0 0 1 1.9 -1.8Q5 -2.4 5.4 -1T2.4 1.2L3.8 5Q3.8 6.8 2 6.4L0 3L-2 6.4Q-3.8 6.8 -3.8 5L-2.4 1.2Q-5.8 .4 -5.4 -1T-1.9 -1.8A2.7 2.7 0 0 1 0 -6.4Z', z('#c98748')) + kr(-0.9, -4.2, 0.35, INK, 0) + kr(0.9, -4.2, 0.35, INK, 0) + p('M-.9 -3Q0 -2.3 .9 -3', 'none', 0.35) + kr(0, -0.6, 0.5, z('#fff'), 0.25) + kr(0, 1.2, 0.5, z('#fff'), 0.25),
  semechko: () => p('M0 -1.8Q1.7 .8 0 1.8Q-1.7 .8 0 -1.8Z', INK, 0),
  dyrka: (z) => el(0, 0, 3.4, 2.8, z('#e9b23a'), 0.5),
  leopard: (z) => `<ellipse rx="2" ry="1.7" fill="${z('#c4813f')}"/>` + p('M-3.2 -.8Q-2.6 -3.6 .2 -3.2M2 -2.8Q3.9 -.8 2.8 1.5M1.4 3.1Q-1.8 3.7 -3 1.5', 'none', 1.8),
  konfetti: (z, c) => p('M-1.8 0H1.8', 'none', 1.6, z(c) === '#fff' ? INK : c),
};
const PYATNA = ['M-7 -2C-7 -7 0 -8 4 -6S9 0 6 4S-1 5 -4 7S-7 3 -7 -2Z', 'M-5 -4C-1 -8 5 -6 7 -2S4 6 0 6S-9 0 -5 -4Z', 'M-4 -5C0 -6 3 -3 5 -3S7 3 3 5S-5 6 -6 2S-7 -4 -4 -5Z'];
export const pyatno = (g, c = INK) => { const k = 0.6 + g() * 0.6; return `<path d="${PYATNA[Math.floor(g() * 3)]}" transform="scale(${f(k)})" fill="${c}"/>`; };

/* ---------- Узоры на весь лист: r — рамка развёртки ---------- */
export const fon = (r, c) => `<rect x="${f(r.x - 2)}" y="${f(r.y - 2)}" width="${f(r.w + 4)}" height="${f(r.h + 4)}" fill="${c}"/>`;
export const rossyp = (r, shag, draw, seed = 7, povorot = 40) => {
  const g = rnd(seed);
  let s = '';
  for (let y = r.y + shag * 0.35, i = 0, row = 0; y < r.y + r.h + shag * 0.5; y += shag * 0.86, row++) {
    for (let x = r.x + (row % 2 ? shag * 0.75 : shag * 0.25); x < r.x + r.w + shag * 0.5; x += shag, i++) s += at(x + (g() - 0.5) * shag * 0.3, y + (g() - 0.5) * shag * 0.3, draw(g, i), (g() - 0.5) * povorot);
  }
  return s;
};
export const polosy = (r, shag, w, c, a = 45, w2 = 0) => { const d = Math.hypot(r.w, r.h); return `<g transform="translate(${f(r.x + r.w / 2)} ${f(r.y + r.h / 2)}) rotate(${a})">${Array.from({ length: Math.ceil(d / shag) + 1 }, (_, i) => `<rect x="${f(-d / 2 + i * shag)}" y="${f(-d / 2)}" width="${w}" height="${f(d)}" fill="${c}"${w2 ? ` stroke="${INK}" stroke-width="${w2}"` : ''}/>`).join('')}</g>`; };
/** Потёки глазури вдоль верхнего края грани шириной w. */
export const poteki = (w, l, n, c, seed = 5) => {
  const g = rnd(seed);
  const s = w / n;
  let d = `M${w + 1} -1V${f(l * 0.35)}`;
  for (let i = n - 1; i >= 0; i--) { const h = l * (0.75 + g() * 0.75); d += `C${f((i + 1) * s)} ${f(h)} ${f(i * s)} ${f(h)} ${f(i * s)} ${f(l * 0.35)}`; }
  return p(`${d}V-1Z`, c, 0.5);
};

/* ---------- Мордочки ---------- */
export const glaz = (x, y, r = 3.2) => kr(x, y, r, INK, 0) + kr(x - r * 0.32, y - r * 0.36, r * 0.36, '#fff', 0) + kr(x + r * 0.34, y + r * 0.4, r * 0.17, '#fff', 0);
export const schechki = (x, y, d, z, k = 1) => [x - d, x + d].map((v) => el(v, y, 3.2 * k, 2 * k, z('#ff9db0'), z('#000') === '#fff' ? 0.4 : 0)).join('');
export const RTY = {
  w: (z) => p('M-3.4 0Q-3.2 2.5 -1.6 2.5Q0 2.5 0 .2Q0 2.5 1.6 2.5Q3.2 2.5 3.4 0', 'none', 0.9),
  ulybka: () => p('M-3 0Q0 3.4 3 0', 'none', 0.9),
  smeh: (z) => p('M-3.6 0Q0 1 3.6 0Q3.2 4.8 0 4.8Q-3.2 4.8 -3.6 0Z', z('#b5384d'), 0.7) + p('M-1.9 3.9Q0 2.4 1.9 3.9Q1 4.7 0 4.7Q-1 4.7 -1.9 3.9Z', z('#ff9db0'), 0.3),
  o: (z) => el(0, 1.6, 1.4, 1.9, z('#b5384d'), 0.7),
  yazyk: (z) => p('M-1.5 1.7Q-1.6 4.6 0 4.6T1.5 1.7Z', z('#ff9db0'), 0.6) + p('M-3.2 0Q0 3.6 3.2 0', 'none', 0.9),
};
/** Лицо: середина между глазами в нуле. */
export const lico = (z, { d = 9, r = 3.2, rot = 'w', ry = 3.4, sch = 5.4, k = 1 } = {}) => at(0, 0, glaz(-d, 0, r) + glaz(d, 0, r) + schechki(0, r + 2.2, d + sch * 0.62, z) + at(0, ry, RTY[rot](z)), 0, k);

/* ---------- Накладные детали: основание в нуле, вверх — минус y ---------- */
const zerkalo = (s) => at(0, 0, s, 0, [-1, 1]);
export const nakladki = {
  kot: (z, c, c2) => p('M-9 0Q-9.4 -12 -5.4 -18Q-4 -19.6 -2 -18Q6.4 -11.4 9 0Z', z(c), 0.7) + p('M-5.4 -1.6Q-5.8 -9 -3.8 -13Q2.4 -8 4.6 -1.6Z', z(c2), 0.4),
  korgi: (z, c, c2) => p('M-9 0Q-13 -15 -7.4 -25Q-5.4 -28 -3 -25.4Q7.4 -14 9 0Z', z(c), 0.7) + p('M-5.4 -1.8Q-7.8 -12 -5.2 -19.4Q2 -11 4.6 -1.8Z', z(c2), 0.4),
  lisa: (z, c, c2) => p('M-9.4 0Q-10.4 -14 -6 -23Q-4.8 -24.6 -3.4 -23Q6.4 -13 9.4 0Z', z(c), 0.7) + p('M-7.9 -17Q-6.4 -23.4 -4.7 -23.4T.6 -17.4Q-3.8 -14.6 -7.9 -17Z', z('#4a332b'), 0.4) + p('M-5 -1.6Q-5.6 -8.4 -4.2 -12Q1.8 -8 4.4 -1.6Z', z(c2), 0.4),
  krug: (z, c, c2, k = 1) => at(0, 0, p('M-7 0A9.4 9.4 0 1 1 7 0Z', z(c), 0.7) + p('M-3.4 -1A5.2 5.2 0 1 1 3.4 -1Z', z(c2), 0.4), 0, k),
  zayac: (z, c, c2) => p('M-6 0Q-10.6 -21 -4 -33Q0 -37 4 -33Q10.6 -21 6 0Z', z(c), 0.7) + p('M-3 -2.4Q-5.6 -18 -2 -28Q0 -30.4 2 -28Q5.6 -18 3 -2.4Z', z(c2), 0.4),
  svin: (z, c, c2) => p('M-8.4 0Q-11.6 -11 -5.4 -16.4Q-4 -17.4 -2.4 -16Q8.4 -9.6 8.4 0Z', z(c), 0.7) + p('M-3.6 -15Q-2 -9 5.6 -6.6Q1.6 -13.4 -3.6 -15Z', z(c2), 0.4),
  glaza: (z, c) => p('M-9 0V-8.4A9 9 0 0 1 9 -8.4V0Z', z(c), 0.7) + kr(0, -8.2, 6.4, '#fff', 0.5) + glaz(0.4, -7.8, 4.4),
  rog: (z, c) => p('M-4.4 0Q-9.4 -11 1.6 -21Q3.6 -22.4 3.6 -20Q3 -9 4.4 0Z', z(c), 0.7) + p('M-4.6 -5Q0 -3.4 4 -4.6M-4.4 -10Q-.6 -8 3.6 -9.2M-1.8 -15Q.6 -13.4 3.4 -14', 'none', 0.45),
  edinorog: (z) => p('M-5 0L0 -25L5 0Z', z('#ffd86b'), 0.7) + p('M-4 -5L4 -8M-2.8 -11L2.8 -13.6M-1.6 -17L1.6 -18.6', 'none', 0.5),
  panty: (z) => p('M-2.4 0V-9.4L-8.6 -15.4V-21Q-7.2 -23 -5.8 -21V-16.6L-2.2 -13.4L-1.6 -25Q0 -27.4 1.6 -25L1.2 -15.6L6.2 -20V-25Q7.6 -27 9 -25V-18.6L2.6 -11.6V0Z', z('#8a5a34'), 0.7),
  uho: (z, c, c2) => p('M0 0Q-9.4 -4.4 -8.6 -13Q-8 -18.6 0 -20Q8 -18.6 8.6 -13Q9.4 -4.4 0 0Z', z(c), 0.7) + p('M0 -3.6Q-5 -6.6 -4.6 -12Q-4 -15.4 0 -16.4Q4 -15.4 4.6 -12Q5 -6.6 0 -3.6Z', z(c2), 0.4),
  hohol: (z, c) => p('M-5 0Q-10 -7 -6.6 -10.4Q-3.4 -10.6 -2 -6.6Q-3 -15 .6 -15.6Q4 -14.6 2.6 -6.6Q5 -11 7.4 -9Q9 -5 5 0Z', z(c), 0.7),
  mandarin: (z) => p('M-5 0A9.6 9 0 1 1 5 0Z', z('#ff9f3b'), 0.7) + p('M0 -16.4Q3.6 -22.6 9.4 -20.4Q7 -14.6 0 -16.4Z', z('#6dbb5c'), 0.6) + (z('#000') === '#fff' ? '' : p('M-5.6 -9.6h.1M-2.6 -5.4h.1M3 -10.4h.1M5.4 -5.6h.1M0 -8h.1', 'none', 0.9, '#d97a1c')),
  ship: (z, c) => p('M-6 0Q-3.4 -8.4 0 -12.4Q3.4 -8.4 6 0Z', z(c), 0.7),
  pompon: (z, c) => p(Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.68 + (i * 1.64) / 10); return `${i ? 'L' : 'M'}${f(8.6 * Math.cos(a))} ${f(-7.4 + 8.6 * Math.sin(a))}`; }).join('').replace(/L/g, 'A2.7 2.7 0 0 1 ') + 'Z', z(c), 0.7),
  bant: (z, c, c2) => p('M0 -4C-6 -17 -23 -20 -22 -8C-22.6 4 -7 3 0 -4Z', z(c), 0.7) + p('M0 -4C6 -17 23 -20 22 -8C22.6 4 7 3 0 -4Z', z(c), 0.7) + p('M-4 -5.4C-9 -12.4 -17 -14 -17 -8.6C-17 -3.6 -9 -3 -4 -5.4ZM4 -5.4C9 -12.4 17 -14 17 -8.6C17 -3.6 9 -3 4 -5.4Z', z(c2), 0.4) + el(0, -4.4, 4.4, 4.8, z(c), 0.7),
  zvezda: (z) => p(star(0, -9.6, 11.4, 0.5), z('#ffd84f'), 0.7),
  listik: (z) => p('M-1.2 0V-4H1.2V0Z', z('#8a5a34'), 0.5) + p('M0 -3.6Q2 -14.6 15 -13.4Q13.4 -2.6 0 -3.6Z', z('#6dbb5c'), 0.7) + p('M1.4 -4.4Q7 -8.6 12 -11.6', 'none', 0.4),
  trubochka: (z, c) => box(-2.6, -30, 5.2, 30, z(c), 0, 0.6) + [6, 13, 20, 27].map((y) => p(`M-2.6 ${-y}L2.6 ${-y - 3}V${-y - 5.4}L-2.6 ${-y - 2.4}Z`, z('#fff'), 0.3)).join(''),
  petlya: (z) => p('M-1.4 0V-5A5 5 0 1 1 1.4 -5V0M-.9 -5.6', 'none', 2.4, z('#e3b23c') === '#fff' ? INK : '#e3b23c'),
};
export const para = (s) => [s, zerkalo(s)];

// Фигурки ёлочных игрушек: пряники, сладости, ретро, зверята, зима, транспорт, шары, футбол, с именем. Поле примерно 100 × 120, середина x = 50.
// uho — где над фигуркой ушко (по умолчанию посередине), verh — докуда вниз идёт ушко, oborot — другая картинка сзади.
import { f, figura, gladko, krug, krugT, oblako, povernut, pryam, put, skruglit, zvezdaT } from './kontury.mjs';
import { bant, cv, klip, lico, o, serdce, snezhok, zvyozdochka } from './ukrasheniya.mjs';
import { at, det, lin, okrugl, oreol } from './podelki.mjs';
import { elkaF, keks, konfeta, pryanik, sapozhok, sharF, UZOR, zvezdaF } from './girlyandy.mjs';

const C = 'cvet';
const [KR, ZE, SI, ZH, OR, RO, FI, GO, BE] = ['#e5484d', '#4bab78', '#3f86c9', '#ffd23f', '#ff9f3b', '#ff8fb0', '#9a7be0', '#7cc4ee', '#ffffff'];
const [PR, KOR, TEM, ZOL, STEKLO] = ['#cf8f55', '#8a5a3a', '#3f4a55', '#f2c14e', '#cfe5fa'];

/* ---------- Куски ---------- */
const T = (p, r = 3) => put(skruglit(p, r));
const G = (p) => put(gladko(p, 8));
const E = (x, y, rx, ry = rx, a = 0) => put(povernut(krugT(x, y, rx, ry), a, [x, y]));
const Q = (x, y, w, h, r = 2, a = 0) => put(povernut(skruglit(pryam(x, y, w, h), r), a, [x + w / 2, y + h / 2]));
/** Симметричный контур: точки правой половины сверху вниз. */
const S = (p) => [...p, ...p.filter(([x]) => x !== 50).map(([x, y]) => [100 - x, y]).reverse()];
const zer = (p) => p.map(([x, y]) => [100 - x, y]).reverse();
const duga = (cx, cy, rx, ry, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const SERD = (x, y, r) => `M${f(x)} ${f(y + r * 0.95)}C${f(x - r * 1.5)} ${f(y - r * 0.1)} ${f(x - r * 0.8)} ${f(y - r * 1.15)} ${f(x)} ${f(y - r * 0.4)}C${f(x + r * 0.8)} ${f(y - r * 1.15)} ${f(x + r * 1.5)} ${f(y - r * 0.1)} ${f(x)} ${f(y + r * 0.95)}Z`;
const volna = (x1, x2, y, n, a) => `M${x1} ${y}${Array.from({ length: n }, (_, i) => `q${f((x2 - x1) / n / 2)} ${i % 2 ? -a : a} ${f((x2 - x1) / n)} 0`).join('')}`;
/** Белая глазурь; в раскраске — тонкая линия. */
const glaz = (d, m, lw, w = 3.2, shtrih = '') => `<path d="${d}" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${f(m === C ? w : lw)}" stroke-linecap="round" stroke-linejoin="round"${shtrih && m === C ? ` stroke-dasharray="${shtrih}"` : ''}/>`;
const mazok = (d, c, w, m, lw) => `<path d="${d}" fill="none" stroke="#222" stroke-width="${f(w + lw * 2)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${cv(m, c)}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tochki = (list, r, cveta, m, lw) => list.map(([x, y], i) => det(krug(x, y, r), cveta[i % cveta.length], m, lw)).join('');
const kolpak = (x, y, w = 20, h = 14) => ({ d: Q(x - w / 2, y, w, h, 2), c: ZOL, sverhu: (m, lw) => lin(`M${f(x - w * 0.22)} ${y + 2}V${y + h - 2}M${x} ${y + 2}V${y + h - 2}M${f(x + w * 0.22)} ${y + 2}V${y + h - 2}`, lw * 0.8) });
const blik = (d, m, w = 5) => (m === C ? `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity=".75"/>` : '');
/** Глаза, щёки, нос и улыбка зверька. */
const morda = (x, y, s, m, lw, nos = '#5a3a22', razmah = 3) => [-1, 1].map((q) => `<circle cx="${f(x + q * s * razmah)}" cy="${f(y - s * 1.2)}" r="${f(s * 0.8)}" fill="#222"/><circle cx="${f(x + q * s * razmah - s * 0.25)}" cy="${f(y - s * 1.5)}" r="${f(s * 0.27)}" fill="#fff"/><ellipse cx="${f(x + q * s * (razmah + 1))}" cy="${f(y + s * 0.5)}" rx="${f(s * 0.95)}" ry="${f(s * 0.62)}" fill="${cv(m, '#ff9db5')}"${m === C ? '' : ` ${o(lw * 0.7)}`}/>`).join('') + `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s)}" ry="${f(s * 0.72)}" fill="${m === C ? nos : '#222'}" ${o(lw * 0.8)}/>` + lin(`M${f(x)} ${f(y + s * 0.7)}V${f(y + s * 1.4)}M${f(x - s * 1.4)} ${f(y + s * 1.2)}Q${f(x - s * 0.7)} ${f(y + s * 2.2)} ${f(x)} ${f(y + s * 1.4)}Q${f(x + s * 0.7)} ${f(y + s * 2.2)} ${f(x + s * 1.4)} ${f(y + s * 1.2)}`, lw * 1.2);
/** Пояс с узором поперёк шара. */
const poyas = (y, h, c, znak, m, lw, shag = 17) => det(`M-10 ${y}Q50 ${y + 12} 110 ${y}V${y + h}Q50 ${y + h + 12} -10 ${y + h}Z`, c, m, lw) + Array.from({ length: 7 }, (_, i) => { const x = 50 + (i - 3) * shag; return znak(x, f(y + h / 2 + 6 * (1 - ((x - 50) / 60) ** 2))); }).join('');
const okno = (x, y, w, h, m, lw) => det(okrugl(x, y, w, h, 2), '#ffe9a8', m, lw) + lin(`M${f(x + w / 2)} ${y}v${h}M${x} ${f(y + h / 2)}h${w}`, lw);

/* ---------- Пряники ---------- */
const PRYANIKI = [
  pryanik(0),
  figura({ tela: [{ d: Q(67, 6, 13, 34, 2), c: PR }, { d: T([[50, 4], [98, 48], [90, 58], [86, 54], [86, 114], [14, 114], [14, 54], [10, 58], [2, 48]], 5), c: PR }], detali: (m, lw) => glaz('M9 49L50 11.500L91 49', m, lw, 4) + glaz('M20 107H36M64 107H80', m, lw, 3.4, '0 6') + det('M39 114V92a11 11 0 0 1 22 0V114Z', KOR, m, lw) + det(krug(56, 101, 1.8), ZH, m, lw) + [28, 72].map((x) => det(krug(x, 76, 9), '#ffe9a8', m, lw) + lin(`M${x} 67V85M${x - 9} 76H${x + 9}`, lw)).join('') + serdce(50, 50, 9, KR, m, lw) }),
  figura({ tela: [{ d: put(skruglit(zvezdaT(50, 56, 55, 5, 0.55), 11)), c: PR }], detali: (m, lw) => glaz(put(skruglit(zvezdaT(50, 56, 43, 5, 0.55), 8)), m, lw) + lico(50, 55, 6.4, m, lw) + tochki(zvezdaT(50, 56, 31, 5, 0.5).filter((_, i) => i % 2 === 0), 2.8, [KR, ZH, GO, ZE, RO], m, lw) }),
  figura({ tela: [{ d: Q(41, 98, 18, 20, 2), c: PR }, { d: T([[50, 0], [76, 36], [64, 36], [88, 70], [74, 70], [98, 106], [2, 106], [26, 70], [12, 70], [36, 36], [24, 36]], 6), c: PR }], detali: (m, lw) => glaz(volna(37, 63, 29, 4, 5), m, lw) + glaz(volna(26, 74, 61, 6, 6), m, lw) + glaz(volna(15, 85, 96, 8, 7), m, lw) + tochki([[50, 17], [42, 47], [58, 47], [34, 80], [50, 78], [66, 80]], 3.4, [ZH, KR, GO, ZE, RO, KR], m, lw) }),
  { ...figura({ tela: [{ d: G([[50, 108], [17, 76], [2, 44], [10, 16], [32, 8], [50, 23], [68, 8], [90, 16], [98, 44], [83, 76]]), c: PR }], detali: (m, lw) => glaz(SERD(50, 57, 38), m, lw, 3.6, '0 6.4') + serdce(50, 56, 19, KR, m, lw) + snezhok(50, 53, 9, '#fff', m, lw) }), verh: 21 },
  figura({ tela: [{ d: E(50, 106, 11, 10), c: PR }, { d: G(S([[50, 6], [65, 11], [74, 30], [78, 58], [86, 78], [98, 92], [92, 102], [70, 105], [50, 106]])), c: PR }], detali: (m, lw) => glaz(volna(12, 88, 91, 8, 7), m, lw) + glaz('M25 60Q50 68 75 60', m, lw) + glaz('M27 47Q50 55 73 47', m, lw, 3, '0 6') + tochki([[34, 76], [50, 79], [66, 76]], 3.4, [KR, ZH, GO], m, lw) + bant(50, 22, 12, KR, m, lw) }),
];

/* ---------- Сладости ---------- */
const TROST = put(skruglit([[20, 118], ...duga(51, 34, 31, 31, 180, 360), [82, 51], [62, 51], ...duga(51, 34, 11, 11, 360, 180), [40, 118]], 8));
const spiral = (x, y, r, ob) => `M${Array.from({ length: ob * 24 + 1 }, (_, i) => { const t = i / (ob * 24); const a = t * ob * 2 * Math.PI; return `${f(x + t * r * Math.cos(a))} ${f(y + t * r * Math.sin(a))}`; }).join('L')}`;
const SLADOSTI = [
  { ...figura({ tela: [{ d: TROST, c: '#ffffff', sverhu: (m, lw) => klip(TROST, `<g transform="translate(-10 -6) scale(1.35)">${UZOR.poloski(90, 100, m, lw / 1.35, KR)}</g>`) }], detali: (m, lw) => bant(30, 76, 17, ZE, m, lw) }), uho: 51 },
  figura({ tela: [{ d: Q(46, 74, 8, 48, 3), c: '#fff3d9' }, { d: E(50, 42, 39), c: '#ffffff', sverhu: (m, lw) => (m === C ? `<path d="${spiral(50, 42, 37, 3)}" fill="none" stroke="${RO}" stroke-width="6.500" stroke-linecap="round"/>` : lin(spiral(50, 42, 38, 4), lw)) }], detali: (m, lw) => bant(50, 88, 14, SI, m, lw) }),
  konfeta('#ffffff', KR),
  (({ y, h, ...q }) => ({ ...q, y: y - 8, h: h + 8 }))(keks(RO, 0)),
  figura({ tela: [{ d: G(S([[50, 30], [74, 29], [94, 48], [97, 74], [80, 100], [50, 108]])), c: OR }, { d: G([[50, 32], [57, 15], [78, 6], [90, 11], [76, 29]]), c: ZE }, { d: G([[50, 32], [44, 19], [26, 10], [15, 16], [28, 30]]), c: '#5cba88' }], detali: (m, lw) => lin('M52 30Q68 20 84 12M48 30Q36 22 22 17', lw) + lico(50, 66, 8, m, lw) + (m === C ? '<g fill="#e8842a">' + [[20, 60], [80, 58], [28, 88], [72, 90], [50, 96], [16, 74], [84, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.400"/>`).join('') + '</g>' : '') }),
  figura({ tela: [{ d: E(50, 52, 49), c: '#e3ae6b' }, { d: put(oblako(43, 43, 12, 50, 52, 0.3)), c: RO }, { d: E(50, 52, 14), c: '#ffffff' }], detali: (m, lw) => [[50, 24, 20], [70, 32, 70], [77, 54, 10], [68, 74, -40], [48, 81, 15], [28, 72, 60], [22, 50, -20], [32, 31, 40], [62, 20, -30], [84, 66, 80], [36, 84, -70], [16, 62, 30]].map(([x, y, a], i) => at(x, y, det(okrugl(-4, -1.5, 8, 3, 1.5), [ZH, '#ffffff', GO, KR, '#9ccf76'][i % 5], m, lw * 0.8), a)).join('') }),
];

/* ---------- Ретро: как висели у бабушки ---------- */
const SOS = G(S([[50, 12], [65, 17], [71, 34], [67, 56], [59, 84], [53, 108], [50, 124]]));
const SHISHKA = G(S([[50, 11], [71, 19], [82, 42], [77, 72], [64, 99], [50, 115]]));
const RETRO = [
  figura({ tela: [kolpak(50, 1, 18), { d: SOS, c: GO, sverhu: (m, lw) => klip(SOS, Array.from({ length: 9 }, (_, i) => { const y = 14 + i * 13; return det(`M20 ${y + 6}Q50 ${y + 12} 80 ${y - 6}V${y - 1}Q50 ${y + 18} 20 ${y + 12}Z`, i % 2 ? ZH : '#ffffff', m, lw); }).join('')) }] }),
  figura({ tela: [kolpak(50, 0, 18), { d: E(50, 62, 49), c: ZOL }, { d: E(50, 62, 39), c: '#fffaf0' }], detali: (m, lw) => Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; const [s, c] = [Math.sin(a), Math.cos(a)]; const r = i % 3 ? 33 : 30; return lin(`M${f(50 + 36 * s)} ${f(62 - 36 * c)}L${f(50 + r * s)} ${f(62 - r * c)}`, i % 3 ? lw * 1.4 : lw * 3); }).join('') + mazok('M50 62L36.500 38.500', SI, 3.4, m, lw) + mazok('M50 62L49 41', SI, 4.6, m, lw) + det(krug(50, 62, 4.4), KR, m, lw) + zvyozdochka(50, 80, 6.4, KR, m, lw) }),
  figura({ tela: [{ d: Q(67, 6, 13, 32, 2), c: '#c96a4f' }, { d: Q(17, 50, 66, 64, 3), c: '#e8695f' }, { d: Q(62, 0, 23, 11, 5), c: '#ffffff' }, { d: G(S([[50, 3], [74, 22], [97, 45], [94, 58], [84, 55], [74, 64], [62, 56], [50, 65]])), c: '#ffffff' }], detali: (m, lw) => det(krug(50, 36, 8), '#ffe9a8', m, lw) + lin('M50 28V44M42 36H58', lw) + det('M41 114V92a9 9 0 0 1 18 0V114Z', KOR, m, lw) + okno(23, 78, 13, 16, m, lw) + okno(64, 78, 13, 16, m, lw) }),
  figura({ tela: [kolpak(50, 0, 18), { d: SHISHKA, c: '#a8703d', sverhu: (m, lw) => klip(SHISHKA, Array.from({ length: 9 }, (_, r) => Array.from({ length: 8 }, (_, i) => { const [x, y] = [(r % 2 ? 0 : 8) + i * 16 - 6, 112 - r * 12.5]; return det(`M${x - 9.5} ${y - 12}Q${x - 9} ${y + 6} ${x} ${y + 8}Q${x + 9} ${y + 6} ${x + 9.500} ${y - 12}Z`, '#c78f57', m, lw) + (m === C ? `<path d="M${x - 4.5} ${y + 3}Q${x} ${y + 7} ${x + 4.500} ${y + 3}" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>` : ''); }).join('')).join('')) }] }),
  figura({ tela: [{ d: G(S([[50, 54], [64, 57], [66, 84], [74, 104], [64, 113], [50, 114]])), c: '#fff3d9' }, { d: G(S([[50, 4], [75, 12], [93, 34], [98, 55], [84, 66], [50, 68]])), c: KR }], detali: (m, lw) => [[50, 20, 7.5], [28, 34, 7], [72, 34, 7], [48, 45, 6], [14, 53, 4.6], [86, 53, 4.6], [68, 55, 4], [31, 55, 4]].map(([x, y, r]) => det(krug(x, y, r), '#ffffff', m, lw)).join('') + lico(50, 85, 5.4, m, lw) }),
  { ...figura({ tela: [{ d: G([[78, 60], [94, 34], [106, 30], [103, 58], [108, 88], [94, 84]]), c: OR }, { d: G([[30, 38], [44, 14], [58, 10], [72, 22], [72, 44]]), c: OR }, { d: G([[4, 62], [16, 42], [40, 31], [64, 36], [84, 54], [84, 66], [64, 84], [40, 90], [16, 82]]), c: ZH, sverhu: (m, lw) => klip(G([[4, 62], [16, 42], [40, 31], [64, 36], [84, 54], [84, 66], [64, 84], [40, 90], [16, 82]]), Array.from({ length: 5 }, (_, i) => Array.from({ length: 7 }, (_, j) => lin(`M${40 + i * 10} ${26 + j * 11 + (i % 2 ? 5.5 : 0)}q9 5.500 0 11`, lw)).join('')).join('')) }], detali: (m, lw) => det(krug(22, 56, 6.4), '#ffffff', m, lw) + `<circle cx="21" cy="56.500" r="3" fill="#222"/>` + lin('M6 68Q13 73 18 68', lw * 1.3) + det(G([[44, 62], [58, 58], [62, 68], [54, 76]]), OR, m, lw) }), uho: 55 },
];

/* ---------- Зверята ---------- */
const sharfik = (c, y = 86) => [{ d: Q(18, y, 64, 17, 8), c }, { d: T([[58, y + 8], [74, y + 6], [80, y + 33], [62, y + 35]], 3), c }];
const sharfUzor = (y, m, lw) => lin(`M30 ${y + 1}V${y + 16}M42 ${y + 1}V${y + 16}M54 ${y + 1}V${y + 16}M66 ${y + 1}V${y + 16}M61 ${y + 26}L78 ${y + 24}`, lw);
const LISA = G(S([[50, 25], [76, 27], [95, 50], [82, 77], [64, 96], [50, 105]]));
const ZVERYATA = [
  { ...figura({ tela: [{ d: E(20, 26, 16), c: '#b98152' }, { d: E(80, 26, 16), c: '#b98152' }, ...sharfik(KR, 84), { d: E(50, 54, 43, 39), c: '#b98152' }], detali: (m, lw) => [20, 80].map((x) => det(E(x + (x < 50 ? 2 : -2), 25, 8), '#f2c9a0', m, lw)).join('') + det(E(50, 68, 21, 16), '#f6dfc4', m, lw) + morda(50, 62, 5.6, m, lw) + sharfUzor(84, m, lw).replace('M30 85V100', 'M30 91V100').replace('M42 85V100', 'M42 94V100').replace('M54 85V100', 'M54 94V100').replace('M66 85V100', 'M66 92V100') }), verh: 18 },
  { ...figura({ tela: [{ d: E(32, 28, 11, 30, -10), c: '#ffffff' }, { d: E(68, 28, 11, 30, 10), c: '#ffffff' }, ...sharfik(SI, 92), { d: E(50, 74, 38, 32), c: '#ffffff' }], detali: (m, lw) => det(E(32, 30, 5.4, 20, -10), RO, m, lw) + det(E(68, 30, 5.4, 20, 10), RO, m, lw) + morda(50, 76, 5, m, lw, '#ff7fa3') + sharfUzor(92, m, lw).replace('M30 93', 'M30 101').replace('M42 93', 'M42 105').replace('M54 93', 'M54 105').replace('M66 93', 'M66 102') }), verh: 46 },
  { ...figura({ tela: [{ d: T([[6, 2], [44, 28], [12, 56]], 5), c: '#f08a3c' }, { d: T([[94, 2], [88, 56], [56, 28]], 5), c: '#f08a3c' }, { d: LISA, c: '#f08a3c', sverhu: (m, lw) => klip(LISA, det('M50 110Q38 80 20 74Q6 66 0 46Q18 62 34 64Q48 68 50 86Q52 68 66 64Q82 62 100 46Q94 66 80 74Q62 80 50 110Z', '#ffffff', m, lw)) }], detali: (m, lw) => det('M14 12L34 27L17 42Z', KOR, m, lw) + det('M86 12L66 27L83 42Z', KOR, m, lw) + [-1, 1].map((q) => `<circle cx="${50 + q * 19}" cy="55" r="4.600" fill="#222"/><circle cx="${48.6 + q * 19}" cy="53.400" r="1.500" fill="#fff"/>`).join('') + `<ellipse cx="50" cy="97" rx="6.400" ry="5" fill="#222"/>` }), verh: 26 },
  { ...figura({ tela: [{ d: E(34, 114, 14, 6), c: OR }, { d: E(66, 114, 14, 6), c: OR }, { d: G([[16, 58], [2, 78], [4, 96], [20, 88]]), c: '#33415c' }, { d: G(zer([[16, 58], [2, 78], [4, 96], [20, 88]])), c: '#33415c' }, { d: E(50, 70, 38, 43), c: '#3f4f73' }, { d: put(skruglit([[20, 30], ...duga(50, 32, 30, 25, 180, 360), [80, 30]], 2)), c: KR }, { d: Q(15, 25, 70, 11, 5), c: '#ffffff' }, { d: put(oblako(9, 9, 8, 50, 6)), c: '#ffffff' }], detali: (m, lw) => oreol([E(50, 82, 27, 29), E(39, 54, 15, 15), E(61, 54, 15, 15)], '#ffffff', m, lw * 0.5) + [-1, 1].map((q) => `<circle cx="${50 + q * 11}" cy="53" r="4" fill="#222"/><circle cx="${48.8 + q * 11}" cy="51.600" r="1.300" fill="#fff"/>` + det(E(50 + q * 19, 61, 4.4, 2.8), '#ff9db5', m, lw * 0.7)).join('') + det(T([[43, 58], [57, 58], [50, 68]], 2), OR, m, lw) }), verh: 0 },
  { ...figura({ tela: [{ d: Q(34, 106, 12, 12, 4), c: OR }, { d: Q(54, 106, 12, 12, 4), c: OR }, { d: T([[12, 4], [46, 24], [10, 48]], 4), c: '#a88be0' }, { d: T([[88, 4], [90, 48], [54, 24]], 4), c: '#a88be0' }, { d: G(S([[50, 16], [78, 23], [92, 54], [87, 90], [68, 109], [50, 112]])), c: '#a88be0' }, { d: G([[9, 54], [3, 78], [14, 100], [25, 80], [21, 60]]), c: '#8a68cf' }, { d: G(zer([[9, 54], [3, 78], [14, 100], [25, 80], [21, 60]])), c: '#8a68cf' }], detali: (m, lw) => det(E(50, 86, 23, 23), '#efe6ff', m, lw) + klip(E(50, 86, 23, 23), [0, 1, 2, 3].map((r) => lin(volna(20 + (r % 2) * 5, 90 + (r % 2) * 5, 76 + r * 9, 14, 0).replace(/q(\S+) \S+ (\S+) 0/g, 'q$1 7 $2 0'), lw)).join('')) + [-1, 1].map((q) => det(krug(50 + q * 18, 45, 17), '#ffffff', m, lw) + `<circle cx="${50 + q * 16}" cy="46" r="8" fill="#222"/><circle cx="${47 + q * 16}" cy="42.800" r="2.800" fill="#fff"/>`).join('') + det(T([[43, 56], [57, 56], [50, 69]], 2), ZH, m, lw) }), verh: 18 },
  { ...figura({ tela: [...[[[38, 38], [28, 25], [12, 26], [9, 17], [23, 15], [16, 3], [25, 0], [35, 15], [46, 34]]].flatMap((p) => [{ d: T(p, 3), c: KOR }, { d: T(zer(p), 3), c: KOR }]), { d: G([[28, 46], [8, 36], [2, 44], [10, 56], [28, 60]]), c: '#c98f5c' }, { d: G(zer([[28, 46], [8, 36], [2, 44], [10, 56], [28, 60]])), c: '#c98f5c' }, { d: G(S([[50, 32], [68, 36], [76, 56], [73, 80], [78, 98], [67, 113], [50, 116]])), c: '#c98f5c' }], detali: (m, lw) => det(E(50, 99, 24, 15), '#f2d9bd', m, lw) + tochki([[43, 44], [57, 44], [50, 51]], 2.6, ['#f2d9bd'], m, lw * 0.8) + [-1, 1].map((q) => `<circle cx="${50 + q * 14}" cy="66" r="4.800" fill="#222"/><circle cx="${48.5 + q * 14}" cy="64.200" r="1.600" fill="#fff"/>` + det(E(50 + q * 19, 78, 4.6, 3), '#ff9db5', m, lw * 0.7)).join('') + det(E(50, 90, 11, 9), KR, m, lw) + blik('M44 87Q46 84.500 49 84.500', m, 2.4) + lin('M42 104Q50 111 58 104', lw * 1.3) }), verh: 34 },
];

/* ---------- Зимние ---------- */
const VAR = G([[28, 36], [24, 66], [28, 96], [48, 112], [68, 106], [79, 84], [79, 36]]);
const varezhkaF = (c, u, c2) => ({ ...figura({ tela: [{ d: G([[32, 56], [15, 50], [3, 62], [9, 80], [32, 90]]), c }, { d: VAR, c, sverhu: (m, lw) => klip(VAR, at(10, 40, u === 'odna' ? snezhok(42, 34, 21, c2, m, lw) : UZOR[u](80, 80, m, lw, c2))) }, { d: Q(19, 6, 68, 34, 10), c: '#ffffff' }], detali: (m, lw) => lin('M31 13V33M42 11V35M53 11V35M64 11V35M75 13V33', lw) }), uho: 53 });
const palka = (x1, y1, x2, y2, w) => { const a = Math.atan2(y2 - y1, x2 - x1); const [dx, dy] = [Math.cos(a) * w / 2, Math.sin(a) * w / 2]; return put(skruglit([[x1 - dy - dx, y1 + dx - dy], [x2 - dy + dx, y2 + dx + dy], [x2 + dy + dx, y2 - dx + dy], [x1 + dy - dx, y1 - dx - dy]], w * 0.48)); };
const LUCHI = Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3 - Math.PI / 2);
const snezhinkaF = (c) => { const t = (r, a) => [50 + r * Math.cos(a), 56 + r * Math.sin(a)]; const vetki = LUCHI.flatMap((a) => [-1, 1].flatMap((s) => [[27, 17], [40, 10]].map(([r, dl]) => { const [x, y] = t(r, a); return [x, y, x + dl * Math.cos(a + s * 0.85), y + dl * Math.sin(a + s * 0.85)]; }))); return figura({ tela: [...vetki.map((q) => ({ d: palka(...q, 6.4), c })), ...[0, 1, 2].map((i) => ({ d: palka(...t(52, LUCHI[i]), ...t(52, LUCHI[i + 3]), 8.4), c })), { d: E(50, 56, 14), c }], detali: (m, lw) => (m === C ? `<g fill="${c}">${[0, 1, 2].map((i) => `<path d="${palka(...t(50, LUCHI[i]), ...t(50, LUCHI[i + 3]), 6.4)}"/>`).join('')}${vetki.map((q) => `<path d="${palka(...q, 4.6)}"/>`).join('')}</g>` : `<g fill="#fff">${[0, 1, 2].map((i) => `<path d="${palka(...t(51.5, LUCHI[i]), ...t(51.5, LUCHI[i + 3]), 7.6)}"/>`).join('')}${vetki.map((q) => `<path d="${palka(...q, 5.6)}"/>`).join('')}</g>`) + det(krug(50, 56, 12), '#ffffff', m, lw) + zvyozdochka(50, 56.5, 8, KR, m, lw) }); };
const DOM = put(skruglit([...duga(50, 82, 43, 62, 180, 360), [93, 88], [7, 88]], 2));
const shapkaF = (c, c2) => figura({ tela: [{ d: DOM, c, sverhu: (m, lw) => klip(DOM, [36, 52, 68].map((y, i) => glaz(`M0 ${y}${Array.from({ length: 13 }, (_, j) => `l8.400 ${j % 2 ? -8 : 8}`).join('')}`, m, lw, i === 1 ? 4 : 3).replace('#fff', m === C ? c2 : '#222')).join('')) }, { d: put(oblako(16, 16, 9, 50, 15)), c: '#ffffff' }, { d: Q(3, 80, 94, 28, 11), c: '#ffffff' }], detali: (m, lw) => lin([18, 31, 44, 57, 70, 83].map((x) => `M${x} 86Q${x + 3} 94 ${x} 102`).join(''), lw) });
const ZIMA = [
  figura({ tela: [{ d: E(50, 90, 35, 31), c: '#ffffff' }, { d: E(50, 45, 26, 25), c: '#ffffff' }, { d: T([[60, 62], [75, 60], [80, 92], [64, 95]], 3), c: KR }, { d: G([[25, 59], [50, 67], [75, 59], [77, 70], [50, 79], [23, 70]]), c: KR }, { d: Q(33, -4, 34, 28, 3), c: TEM }, { d: Q(22, 20, 56, 8, 3), c: TEM }], detali: (m, lw) => det('M33.500 12H66.500V20H33.500Z', KR, m, lw) + [-1, 1].map((q) => `<circle cx="${50 + q * 8}" cy="39" r="3.200" fill="#222"/><circle cx="${49 + q * 8}" cy="38" r="1" fill="#fff"/>` + det(E(50 + q * 16, 47, 4, 2.6), '#ff9db5', m, lw * 0.7)).join('') + lin('M42 53Q50 60 58 53', lw * 1.6) + det(T([[49, 43], [73, 47], [49, 50]], 1.4), OR, m, lw) + tochki([[46, 88], [46, 100], [46, 112]], 3.2, [TEM], m, lw) + lin('M62 88L79 85', lw) }),
  varezhkaF(KR, 'odna', '#ffffff'),
  shapkaF(SI, '#ffffff'),
  { ...figura({ tela: [{ d: Q(28, 82, 9, 18, 2), c: '#9aa7b3' }, { d: Q(76, 82, 9, 18, 2), c: '#9aa7b3' }, { d: T([[12, 96], [94, 96], [103, 86], [109, 91], [99, 107], [16, 107]], 4), c: '#c9d3dc' }, { d: T([[26, 8], [60, 8], [60, 44], [86, 56], [97, 70], [97, 87], [20, 87], [22, 44]], 9), c: GO }, { d: put(oblako(25, 10, 11, 43, 10)), c: '#ffffff' }], detali: (m, lw) => glaz('M45 27L57 31M45 37L58 41.500M48 47L62 51', m, lw * 1.6, 3.4) + snezhok(40, 64, 12, '#ffffff', m, lw) + lin('M20 79H97', lw) }), uho: 46 },
  { ...sapozhok(ZE, 'sneg', '#ffffff'), uho: 46 },
  snezhinkaF(GO),
];

/* ---------- Транспорт ---------- */
const koleso = (x, y, r, c = ZH) => [{ d: E(x, y, r), c: TEM }, { d: E(x, y, r * 0.52), c }];
const HVOYA = [[2, 13], [33, -3], [31, 5], [61, -7], [59, 3], [90, -9], [90, 34], [59, 23], [61, 32], [31, 21], [33, 29]];
const TRANSPORT = [
  { ...figura({ tela: [{ d: put(oblako(16, 12, 8, 32, 14)), c: '#eaf3fb' }, { d: T([[18, 24], [42, 24], [36, 46], [24, 46]], 2), c: TEM }, { d: Q(6, 72, 96, 11, 3), c: TEM }, { d: Q(10, 42, 58, 33, 12), c: KR }, { d: Q(60, 22, 38, 53, 4), c: SI }, { d: Q(54, 13, 50, 11, 4), c: TEM }, ...koleso(24, 88, 12), ...koleso(51, 88, 12), ...koleso(83, 86, 15)], detali: (m, lw) => det(okrugl(68, 31, 22, 18, 3), STEKLO, m, lw) + lin('M32 42.500V74.500M46 42.500V74.500', lw) + det(krug(13, 58, 5), ZH, m, lw) + zvyozdochka(79, 62, 7, ZH, m, lw) }), uho: 78, verh: 14 },
  figura({ tela: [{ d: Q(86, 7, 14, 11, 2), c: KOR }, { d: T(HVOYA, 2.4), c: ZE }, { d: T([[2, 70], [6, 50], [26, 45], [38, 26], [76, 26], [89, 46], [99, 50], [100, 74], [2, 74]], 7), c: KR }, ...koleso(25, 77, 13, '#ffffff'), ...koleso(78, 77, 13, '#ffffff')], detali: (m, lw) => det(T([[42, 32], [55, 32], [55, 45], [33, 45]], 3), STEKLO, m, lw) + det(T([[60, 32], [73, 32], [81, 45], [60, 45]], 3), STEKLO, m, lw) + tochki([[24, 13], [44, 9], [52, 18], [70, 8], [78, 17]], 3.6, [KR, ZH, GO, RO, ZH], m, lw) + det(krug(6, 58, 4), ZH, m, lw) + lin('M57.500 26V70M62 53H69', lw) }),
  figura({ tela: [{ d: G(S([[50, 90], [61, 94], [64, 106], [55, 113], [50, 126]])), c: OR }, { d: G([[33, 58], [10, 82], [9, 104], [33, 94]]), c: KR }, { d: G(zer([[33, 58], [10, 82], [9, 104], [33, 94]])), c: KR }, { d: G(S([[50, 0], [64, 18], [73, 48], [71, 80], [62, 97], [50, 98]])), c: '#ffffff', sverhu: (m, lw) => klip(G(S([[50, 0], [64, 18], [73, 48], [71, 80], [62, 97], [50, 98]])), det('M0 -5H100V25Q50 33 0 25Z', KR, m, lw) + det('M0 80Q50 90 100 80V104H0Z', SI, m, lw)) }], detali: (m, lw) => det(krug(50, 50, 13.5), ZOL, m, lw) + det(krug(50, 50, 9), STEKLO, m, lw) + zvyozdochka(50, 73, 6.4, ZH, m, lw) + det(G(S([[50, 100], [55, 102], [54, 109], [50, 115]])), ZH, m, lw) }),
  { ...figura({ tela: [{ d: T([[8, 52], [0, 14], [17, 14], [34, 40]], 5), c: KR }, { d: G([[60, 36], [66, 20], [80, 20], [88, 38]]), c: STEKLO }, { d: E(104, 54, 4, 22), c: ZH }, { d: G([[2, 50], [22, 38], [56, 33], [90, 39], [104, 54], [90, 68], [50, 73], [18, 66]]), c: GO }, { d: T([[40, 56], [68, 56], [54, 92], [30, 92]], 7), c: KR }], detali: (m, lw) => tochki([[28, 51], [40, 49], [76, 50], [88, 51]].slice(0, 2), 4.4, [STEKLO], m, lw) + det(krug(83, 52, 5), STEKLO, m, lw) + zvyozdochka(48, 78, 8, ZH, m, lw) + det(krug(104, 54, 3.4), OR, m, lw) }), uho: 50, verh: 36 },
  { ...figura({ tela: [{ d: Q(46.5, 6, 6, 76, 1), c: KOR }, { d: T([[52, 1], [76, 9], [52, 17]], 2), c: KR }, { d: put(skruglit([[51, 18], ...[[66, 30], [80, 48], [92, 74]], [90, 79], [51, 79]], 3)), c: '#ffffff' }, { d: put(skruglit([[48, 24], [48, 79], [10, 79], [9, 74], [22, 54], [36, 36]], 3)), c: ZH }, { d: T([[0, 76], [100, 76], [84, 106], [16, 106]], 7), c: KR }, { d: G([[-2, 104], [10, 98], [22, 104], [36, 98], [50, 104], [64, 98], [78, 104], [90, 98], [102, 104], [98, 116], [50, 118], [2, 116]]), c: GO }], detali: (m, lw) => glaz('M8 84H92', m, lw * 1.4, 4) + tochki([[34, 93], [50, 93], [66, 93]], 4, [STEKLO], m, lw) + zvyozdochka(68, 54, 7, KR, m, lw) }), uho: 50, verh: 8 },
  { ...figura({ tela: [{ d: Q(20, 16, 8, 32, 2), c: TEM }, { d: T([[4, 46], [50, 44], [54, 16], [94, 16], [96, 70], [60, 82], [6, 82]], 6), c: KR }, { d: Q(46, 8, 56, 11, 4), c: ZH }, ...koleso(19, 90, 15), ...koleso(74, 80, 27)], detali: (m, lw) => det(T([[60, 24], [88, 24], [88, 48], [57, 48]], 3), STEKLO, m, lw) + lin('M12 54V72M20 54V72M28 54V72', lw * 1.4) + det(krug(8, 60, 4), ZH, m, lw) + lin(Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; return `M${f(74 + 20 * Math.cos(a))} ${f(80 + 20 * Math.sin(a))}L${f(74 + 25 * Math.cos(a))} ${f(80 + 25 * Math.sin(a))}`; }).join(''), lw * 1.4).replace(/#222/g, m === C ? '#9aa7b3' : '#222') }), uho: 72, verh: 9 },
];

/* ---------- Шары разной формы ---------- */
const forma = (p, c, risunok) => { const d = Array.isArray(p) ? G(S(p)) : p; return figura({ tela: [kolpak(50, 0, 19, 15), { d, c, sverhu: (m, lw) => klip(d, risunok(m, lw)) }] }); };
const [zv, sn, sh, sr, el] = [(c, r = 6) => (m, lw) => (x, y) => zvyozdochka(x, y, r, c, m, lw), (c, r = 6.4) => (m, lw) => (x, y) => snezhok(x, y, r, c, m, lw), (c, r = 3.6) => (m, lw) => (x, y) => det(krug(x, y, r), c, m, lw), (c, r = 5.4) => (m, lw) => (x, y) => serdce(x, y, r, c, m, lw), (c) => (m, lw) => (x, y) => det(`M${x} ${f(y - 8)}l5.500 7h-3l4.500 7h-14l4.500 -7h-3z`, c, m, lw)];
export const FORMY = {
  krug: put(krugT(50, 62, 49, 49, 150)),
  kaplya: [[50, 13], [66, 20], [85, 48], [83, 78], [66, 100], [50, 122]],
  lukovka: [[50, 13], [62, 17], [90, 38], [97, 60], [82, 82], [60, 95], [54, 108], [50, 126]],
  oval: E(50, 66, 38, 53),
  volchok: [[50, 13], [58, 24], [74, 44], [98, 58], [98, 70], [74, 84], [58, 104], [50, 122]],
  bochonok: [[50, 13], [72, 18], [84, 36], [87, 64], [84, 92], [72, 110], [50, 115]],
};
export const sharFormy = (vid, c, risunok) => forma(FORMY[vid], c, risunok);
const SHARY = [
  sharFormy('krug', KR, (m, lw) => poyas(44, 28, '#ffffff', sn(KR, 9)(m, lw), m, lw, 25) + poyas(24, 9, ZH, () => '', m, lw) + poyas(84, 9, ZH, () => '', m, lw)),
  sharFormy('kaplya', SI, (m, lw) => poyas(52, 24, '#eaf3fb', zv(ZH, 8)(m, lw), m, lw, 21) + poyas(34, 7, GO, () => '', m, lw) + poyas(86, 7, GO, () => '', m, lw)),
  sharFormy('lukovka', ZE, (m, lw) => poyas(44, 24, '#fff4dc', el(ZE)(m, lw), m, lw, 17) + poyas(30, 6, KR, () => '', m, lw) + poyas(76, 6, KR, () => '', m, lw)),
  sharFormy('oval', FI, (m, lw) => poyas(30, 14, RO, sh('#ffffff')(m, lw), m, lw, 13) + poyas(56, 16, '#ffffff', sr(RO, 6)(m, lw), m, lw, 15) + poyas(84, 14, RO, sh('#ffffff')(m, lw), m, lw, 13)),
  sharFormy('volchok', OR, (m, lw) => poyas(50, 18, ZH, zv(KR, 6.6)(m, lw), m, lw, 17) + poyas(36, 7, KR, () => '', m, lw) + poyas(76, 7, KR, () => '', m, lw)),
  sharFormy('bochonok', GO, (m, lw) => [20, 38, 56, 74, 92].map((y, i) => poyas(y, 9, i % 2 ? SI : '#ffffff', i % 2 ? sh('#ffffff', 2.4)(m, lw) : sn(SI, 3.6)(m, lw), m, lw, 11)).join('')),
];

/* ---------- Футбол ---------- */
const pyat = (x, y, r, a0) => zvezdaT(x, y, r, 5, 0.809, a0);
const futMyach = (m, lw) => { const napr = Array.from({ length: 5 }, (_, i) => -90 + i * 72); const t = (r, a) => [50 + r * Math.cos((a * Math.PI) / 180), 50 + r * Math.sin((a * Math.PI) / 180)]; const kr = napr.map((a) => { const [x, y] = t(47, a); return [0, 1, 2, 3, 4].map((j) => { const b = ((a + 180 + j * 72) * Math.PI) / 180; return [x + 17 * Math.cos(b), y + 17 * Math.sin(b)]; }); }); return lin(napr.map((a, i) => `M${t(17, a).map(f).join(' ')}L${t(30, a).map(f).join(' ')}M${kr[i][4].map(f).join(' ')}L${kr[(i + 1) % 5][1].map(f).join(' ')}`).join(''), lw * 1.6) + [...kr, napr.map((a) => t(17, a))].map((p) => det(put(p), TEM, m, lw)).join(''); };
const FUTBOLKA = T([[34, 6], [41, 14], [59, 14], [66, 6], [99, 26], [87, 50], [77, 44], [77, 108], [23, 108], [23, 44], [13, 50], [1, 26]], 5);
const BUTSA = T([[6, 28], [32, 22], [44, 38], [70, 50], [96, 58], [101, 76], [94, 87], [6, 87]], 9);
const FUTBOL = [
  figura({ tela: [{ d: E(50, 50, 49), c: '#ffffff', sverhu: (m, lw) => klip(E(50, 50, 49), futMyach(m, lw)) }] }),
  figura({ tela: [{ d: FUTBOLKA, c: KR, sverhu: (m, lw) => klip(FUTBOLKA, det('M-5 20L20 40L8 60L-10 40Z', ZH, m, lw) + det('M105 20L80 40L92 60L110 40Z', ZH, m, lw) + det('M20 100H80V110H20Z', ZH, m, lw)) }], detali: (m, lw) => lin('M34 6Q50 26 66 6', lw) + det(krug(50, 64, 19), '#ffffff', m, lw) + zvyozdochka(50, 33, 5.4, ZH, m, lw), }),
  { ...figura({ tela: [...[12, 30, 64, 82].map((x) => ({ d: Q(x, 82, 10, 13, 2), c: TEM })), { d: BUTSA, c: SI }], detali: (m, lw) => klip(BUTSA, det('M0 78H110V95H0Z', '#ffffff', m, lw)) + glaz('M42 48L49 42M52 53L59 47M62 57.500L69 52', m, lw * 1.6, 3.4) + zvyozdochka(26, 58, 9, ZH, m, lw) }), uho: 46, verh: 42 },
  figura({ tela: [{ d: E(14, 28, 17, 18), c: ZOL }, { d: E(86, 28, 17, 18), c: ZOL }, { d: T([[20, 4], [80, 4], [78, 38], [64, 62], [57, 67], [57, 84], [72, 90], [72, 98], [28, 98], [28, 90], [43, 84], [43, 67], [36, 62], [22, 38]], 5), c: ZOL }, { d: Q(22, 97, 56, 15, 3), c: KOR }], detali: (m, lw) => det(E(12, 28, 9, 10), '#ffffff', m, lw) + det(E(88, 28, 9, 10), '#ffffff', m, lw) + zvyozdochka(50, 30, 14, '#ffffff', m, lw) + blik('M28 14Q28 32 33 42', m, 4) }),
  { ...figura({ tela: [{ d: Q(19, 18, 14, 50, 7, -8), c: ZE }, { d: Q(34, 5, 14, 56, 7, -2), c: ZE }, { d: Q(50, 5, 14, 56, 7, 3), c: ZE }, { d: Q(66, 15, 13, 50, 6.5, 9), c: ZE }, { d: Q(77, 48, 14, 40, 7, 38), c: ZE }, { d: Q(22, 46, 54, 48, 12), c: ZE }, { d: Q(25, 90, 48, 22, 5), c: TEM }], detali: (m, lw) => (m === C ? `<path d="M25 46H73V60H25Z" fill="${ZE}"/><path d="M64 62L76 58V80L70 84Z" fill="${ZE}"/>` : '<path d="M27 47H70V60H27Z" fill="#fff"/>') + det(okrugl(31, 58, 35, 26, 8), '#ffffff', m, lw) + zvyozdochka(48.5, 71, 9, ZH, m, lw) + [[27, 30, -8], [41, 20, -2], [57, 20, 3], [72, 28, 9]].map(([x, y, a]) => at(x, y, det(okrugl(-3.6, 0, 7.2, 22, 3), '#ffffff', m, lw), a)).join('') + lin('M29 98H69', lw * 1.4).replace('#222', m === C ? '#fff' : '#222') }), uho: 49 },
  { ...figura({ tela: [{ d: T([[22, 0], [44, 0], [62, 46], [42, 52]], 2), c: SI }, { d: T([[78, 0], [56, 0], [38, 46], [58, 52]], 2), c: KR }, { d: E(50, 80, 36), c: ZOL }, { d: E(50, 80, 27), c: '#ffe08a' }], detali: (m, lw) => zvyozdochka(50, 81, 18, KR, m, lw) }), verh: 26 },
];

/* ---------- С именем: на лице белая табличка, сзади узор ---------- */
const sImenem = (fig, y, w, h = 22) => ({ ...fig, oborot: fig, risunok: (r, lw) => fig.risunok(r, lw) + det(okrugl(50 - w / 2, y, w, h, 6), '#ffffff', r === 'kontur' ? 'chb' : r, lw * 0.75) + lin(`M${f(50 - w / 2 + 6)} ${y + h - 7}H${f(50 + w / 2 - 6)}`, lw * 0.6).replace('#222', '#999') });
const SERDF = figura({ tela: [{ d: G([[50, 108], [17, 76], [2, 44], [10, 16], [32, 8], [50, 23], [68, 8], [90, 16], [98, 44], [83, 76]]), c: RO, sverhu: (m, lw) => klip(G([[50, 108], [17, 76], [2, 44], [10, 16], [32, 8], [50, 23], [68, 8], [90, 16], [98, 44], [83, 76]]), UZOR.goroh(100, 110, m, lw, '#ffffff')) }] });
const IMENNYE = [
  sImenem(sharF(KR, 'sneg', BE), 46, 74),
  sImenem(figura({ tela: [{ d: put(skruglit(zvezdaT(50, 56, 56, 5, 0.6), 9)), c: ZH, sverhu: (m, lw) => klip(put(skruglit(zvezdaT(50, 56, 56, 5, 0.6), 9)), UZOR.goroh(110, 110, m, lw, OR)) }] }), 46, 62),
  { ...sImenem(SERDF, 36, 72), verh: 21 },
  { ...sImenem(varezhkaF(SI, 'zvyozdy', ZH), 56, 46), uho: 53 },
  sImenem(elkaF(ZE, 0), 78, 62, 20),
  sImenem(sharFormy('kaplya', FI, (m, lw) => UZOR.zvyozdy(100, 126, m, lw, '#ffffff')), 52, 62),
];

export const NABORY_I = { pryaniki: PRYANIKI, sladosti: SLADOSTI, retro: RETRO, zveryata: ZVERYATA, zima: ZIMA, transport: TRANSPORT, shary: SHARY, futbol: FUTBOL, imennye: IMENNYE };
export { E, G, Q, S, T, blik, duga, glaz, kolpak, mazok, poyas, shapkaF, snezhinkaF, varezhkaF, volna, zvezdaF };

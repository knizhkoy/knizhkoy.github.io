// Поделки из сердечек: объёмное, 3D, коробочка, раскладная открытка, ладошки, из полосок, зверята, оригами, айрис-фолдинг. Размеры в миллиметрах.
import { L, P, sheet, text } from './listy.mjs';
import { f, krug, krugT, put, vpisat } from './kontury.mjs';
import { klip, lico, nozhnicy, o, tenPod } from './ukrasheniya.mjs';
import { at, det, kak, lin, okrugl, oreol, sgib, vPole } from './podelki.mjs';
import { obyom2d, UZOR } from './girlyandy.mjs';
import { rukoy } from './valentinki.mjs';
import { bolshoeSoSlovom, C, cv, fon, KR, perimetr, RO, ser, ST, SV } from './serdca.mjs';

const pt = ([x, y]) => `${f(x)} ${f(y)}`;
const tekstS = (slova, x, y, a = 0, size = 3.2) => `<text class="s" font-size="${size}" transform="translate(${f(x)} ${f(y)}) rotate(${a})">${slova}</text>`;
/** Карточка: рисунок [svg, [x, y, w, h]] в квадрате. */
export const kart = (gotov, pole = 6) => (m) => fon(m) + vPole(...gotov(m), pole);

/* ---------- Объёмное из шести сердец ---------- */
export const izShesti = (m) => sheet(P, Array.from({ length: 6 }, (_, i) => { const d = ser(0, 0, 92); return at(57 + (i % 2) * 96, 51 + Math.floor(i / 2) * 89, `<path d="${d}" fill="${cv(m, KR)}"/>` + klip(d, at(-48, -44, UZOR.goroh(96, 88, m, 0.5, '#fff'))) + lin(d, 0.7) + sgib(`M0 ${-0.3 * 92}V${0.46 * 92}`)); }).join('') + text('Согните каждое по пунктиру рисунком внутрь. Склейте половинками по кругу,', 105, 281, 4.1, 's') + text('в середину вложите нитку. Выйдет сердце 9 см.', 105, 286.4, 4.1, 's'));
export const kartIzShesti = (m) => fon(m) + `<path d="M50 -2V30" ${o(0.7)}/>` + obyom2d('serdechki', 50, 54, 41, m);

/* ---------- Сердце 3D: развёртка считается из точек в пространстве ---------- */
const T3 = { N: [0, 15, 0], A: [21, 0, 0], C: [45, 10, 0], D: [49, 34, 0], E: [28, 64, 0], T: [0, 90, 0], P: [25, 28, 20], Q: [0, 48, 15] };
const dl = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
/** Третья вершина на плоскости: по другую сторону от точки ot. */
const lozhim = (a, b, A, B, X, ot) => { const d = dl(A, B); const u = (dl(A, X) ** 2 - dl(B, X) ** 2 + d * d) / (2 * d); const h = Math.sqrt(dl(A, X) ** 2 - u * u); const [ex, ey] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; const v = [1, -1].map((s) => [a[0] + ex * u - ey * h * s, a[1] + ey * u + ex * h * s]); return dl(v[0], ot) > dl(v[1], ot) ? v[0] : v[1]; };
/** Правая половина развёртки: вершина P раскрыта разрезом к C. В середине сердца седло, поэтому левая и правая половины — отдельные детали. */
const razv = (() => {
  const t = T3; const p = { N: [0, 0], Q: [0, dl(t.N, t.Q)] };
  p.P = lozhim(p.N, p.Q, t.N, t.Q, t.P, [-50, 20]);
  p.A = lozhim(p.N, p.P, t.N, t.P, t.A, p.Q);
  p.C1 = lozhim(p.A, p.P, t.A, t.P, t.C, p.N);
  p.E = lozhim(p.Q, p.P, t.Q, t.P, t.E, p.N);
  p.D = lozhim(p.E, p.P, t.E, t.P, t.D, p.Q);
  p.C2 = lozhim(p.D, p.P, t.D, t.P, t.C, p.E);
  p.T = lozhim(p.E, p.Q, t.E, t.Q, t.T, p.P);
  return p;
})();
const ZR = ([x, y]) => [-x, y];
const GRANI = [['N', 'A', 'P'], ['A', 'C1', 'P'], ['C2', 'D', 'P'], ['D', 'E', 'P'], ['E', 'Q', 'P'], ['N', 'P', 'Q'], ['E', 'T', 'Q']];
const PO3 = { C1: 'C', C2: 'C' };
/** Оттенок грани по наклону к свету слева сверху. */
const ottenok = (g, s) => { const [a, b, c] = g.map((n) => { const q = T3[PO3[n] ?? n]; return [q[0] * s, q[1], q[2]]; }); const [u, v] = [b, c].map((q) => q.map((w, i) => w - a[i])); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const r = Math.hypot(...n) * (n[2] < 0 ? -1 : 1); n = n.map((w) => w / r); const svet = -0.5 * n[0] - 0.62 * n[1] + 0.6 * n[2]; const k = Math.max(-1, Math.min(1, (svet - 0.52) * 1.7)); return `rgb(${[232, 65, 90].map((w) => Math.round(k > 0 ? w + (255 - w) * k * 0.55 : w * (1 + k * 0.42))).join(' ')})`; };
const klapan = ([x1, y1], [x2, y2], h = 5, k = 4.6) => { const d = Math.hypot(x2 - x1, y2 - y1); const [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d]; const t = (u, v) => pt([x1 + ux * u + uy * v, y1 + uy * u - ux * v]); return `M${t(0, 0)}L${t(k, h)}L${t(d - k, h)}L${t(d, 0)}Z`; };
/** Четверть сердца: s = −1 — левая; seredina — клапаны по середине, kraj — по наружному краю. */
const detal3d = (m, s, seredina, kraj) => {
  const lw = 0.45; const p = Object.fromEntries(Object.entries(razv).map(([k, q]) => [k, s > 0 ? q : ZR(q)]));
  const kl = [['C2', 'P'], ...(kraj ? [['N', 'A'], ['A', 'C1'], ['C2', 'D'], ['D', 'E'], ['E', 'T']] : []), ...(seredina ? [['Q', 'N'], ['T', 'Q']] : [])].map(([a, b]) => det(klapan(...(s > 0 ? [p[a], p[b]] : [p[b], p[a]])), '#fff', m, lw)).join('');
  const sg = [['A', 'P'], ['N', 'P'], ['P', 'Q'], ['E', 'P'], ['D', 'P'], ['E', 'Q']].map(([a, b]) => `<path d="M${pt(p[a])}L${pt(p[b])}" fill="none" stroke="#222" stroke-width=".35" stroke-dasharray="2.200 1.500"/>`).join('');
  return kl + GRANI.map((g) => `<path d="M${g.map((n) => pt(p[n])).join('L')}Z" fill="${m === C ? ottenok(g, s) : '#fff'}"/>`).join('') + sg + lin(`M${['N', 'A', 'C1', 'P', 'C2', 'D', 'E', 'T', 'Q'].map((n) => pt(p[n])).join('L')}Z`, 0.6);
};
const bukva = ([x, y], s) => `<text class="b" x="${f(x)}" y="${f(y + 2.6)}" font-size="7.4" style="fill:#fff;stroke:#222;stroke-width:.9;paint-order:stroke;stroke-linejoin:round">${s}</text>`;
/** Габарит правой детали с клапанами: [x, y, ширина, высота]; у левой — отражение. */
const GAB3D = (() => { const v = Object.values(razv); const [x1, x2, y1, y2] = [Math.min(...v.map((q) => q[0])) - 5.2, Math.max(...v.map((q) => q[0])) + 5.2, Math.min(...v.map((q) => q[1])) - 5.2, Math.max(...v.map((q) => q[1])) + 3]; return [x1, y1, x2 - x1, y2 - y1]; })();
const K3D = Math.min(93 / GAB3D[2], 131 / GAB3D[3]);
export const serdce3d = (m) => sheet(P, [[-1, true, true, 0, 0, 'А'], [1, false, true, 1, 0, 'Б'], [-1, false, false, 0, 1, 'Г'], [1, true, false, 1, 1, 'В']].map(([s, seredina, kraj, i, j, b]) => { const [gx, gy, gw] = GAB3D; const centr = 57 + i * 96; const c = [0, 1].map((n) => (razv.E[n] + razv.Q[n] + razv.P[n]) / 3); return at(centr - s * (gx + gw / 2) * K3D, 8 + j * 133 - gy * K3D, detal3d(m, s, seredina, kraj) + bukva([c[0] * s, c[1]], b), 0, K3D); }).join('') + text('Пунктир согните от себя, клапаны внутрь. У каждой детали склейте вырез. Соедините А с Б, В с Г,', 105, 280, 4, 's') + text(`потом обе половинки по краю. Выйдет сердце ${Math.round(9.8 * K3D)} см.`, 105, 285.4, 4, 's'));
/** Готовое 3D-сердце спереди, поле 100 × 90 с серединой x = 0. */
export const gotovo3d = (m) => [1, -1].map((s) => GRANI.map((g) => det(`M${g.map((n) => { const [x, y] = T3[PO3[n] ?? n]; return pt([x * s, y]); }).join('L')}Z`, ottenok(g, s), m, 0.7)).join('')).join('') + lin('M0 15L21 0L45 10L49 34L28 64L0 90L-28 64L-49 34L-45 10L-21 0Z', 1.3);

/* ---------- Коробочка с крышкой ---------- */
const [W1, W2, H1, H2] = [84, 88, 34, 16];
const stenka = (x, y, w, h, c, slova, m) => { const l = perimetr(w) / 2; const n = Math.round(l / 7); const s = l / n; return det(`M${x} ${y}H${f(x + l)}l9 3v${h - 6}l-9 3${`l${f(-s / 2)} 7l${f(-s / 2)} -7`.repeat(n)}Z`, c, m, 0.6) + sgib(`M${x} ${y + h}H${f(x + l)}V${y}`) + tekstS(slova, x + l / 2, y + h / 2 + 1.3, 0, 3.6) + tekstS('клей', x + l + 5, y + h / 2, 90, 2.8); };
const goroshek = (x, y, w, m) => klip(ser(x, y, w), at(x - w / 2, y - w / 2, UZOR.goroh(w, w, m, 0.5, '#fff')));
export const korobochka = (m) => sheet(P, det(ser(54, 50, W1), RO, m, 0.7) + tekstS('дно', 54, 50, 0, 4) + det(ser(150, 50, W2), KR, m, 0) + goroshek(150, 50, W2, m) + lin(ser(150, 50, W2), 0.7) + stenka(12, 98, W1, H1, SV, 'стенка дна', m) + stenka(12, 143, W1, H1, SV, 'стенка дна', m) + stenka(12, 188, W2, H2, KR, '', m) + stenka(12, 215, W2, H2, KR, '', m) + [188, 215].map((y) => tekstS('стенка крышки', 80, y + 9.4, 0, 3.6).replace('class="s"', `class="s" style="fill:${m === C ? '#fff' : '#777'}"`)).join('') + kak(['Согните зубчики и клапаны по пунктиру. Стенку ведите от выемки к кончику:', 'зубчики клейте на изнанку сердца. Две стенки сойдутся клапанами.', 'Крышка на четыре миллиметра шире и надевается сверху.'], 12, 250, 4.3, 7));
const telo = (x, y, w, h, c, c2, m) => { const d = Array.from({ length: Math.ceil(h) + 1 }, (_, i) => ser(x, y + h - Math.min(i, h), w)); return oreol(d, c2, m, 0.8) + det(d.at(-1), c, m, 0.8); };
export const gotovaKorobochka = (m) => [tenPod(48, 100, 34, 5) + telo(48, 52, 76, 18, '#c9566c', SV, m) + [[34, 44, 15, '#ffd23f', -12], [54, 40, 16, '#7cc4ee', 10], [44, 58, 15, '#9ccf76', 8], [62, 54, 14, '#ffd6e0', -8]].map(([x, y, w, c, a]) => at(x, y, det(ser(0, 0, w), c, m, 0.7), a)).join('') + at(66, 20, telo(0, 0, 80, 7, KR, '#c22f48', m) + goroshek(0, 0, 80, m) + lin(ser(0, 0, 80), 0.8), 14), [8, -24, 104, 130]];

/* ---------- Раскладная открытка ---------- */
const [OW, OS] = [150, 129];
const peresech = (() => { const x = 50 + OS / OW * 50; const y = []; ST.forEach((a, i) => { const b = ST[(i + 1) % ST.length]; if ((a[0] - x) * (b[0] - x) < 0) y.push(a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])); }); return y.map((v) => ((v - 46) * OW) / 100).sort((a, b) => a - b); })();
const stezhok = (x, y, w, m) => `<path d="${ser(x, y - w * 0.004, w * 0.92)}" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 1.1 : 0.4}" stroke-dasharray="4 3" stroke-linecap="round"/>`;
export const otkrytka = (slovo) => (m) => { const [x1, x2, y] = [148.5 - OS / 2, 148.5 + OS / 2, 84]; const c = '#ff9db5'; return sheet(L, oreol([ser(x1, y, OW), ser(x2, y, OW)], c, m, 0.7) + stezhok(x1, y, OW, m) + (slovo ? bolshoeSoSlovom([slovo], x2, y, OW * 0.985, m, c).replace(/stroke-width="0.9"/, 'stroke-width="0"') : stezhok(x2, y, OW, m)) + sgib(`M148.500 ${f(y + peresech[0])}V${f(y + peresech[1])}`) + text('Вырежьте двойное сердце целиком и согните по пунктиру. Лицо справа, внутри место для письма.', 140, 176, 4.4, 's') + text('Для второго листа обведите готовую открытку на белой бумаге и вклейте внутрь.', 140, 183, 4.4, 's')); };
export const gotovaOtkrytka = (slovo) => (m) => { const w = 84; const pr = w * 0.93 - w / 2; return [at(62, 54, det(ser(0, 0, w), '#fff', m, 0.9) + [-14, -4, 6, 16].map((y, i) => `<path d="M${[-28, -28, -22, -14][i]} ${y}H${[28, 28, 22, 14][i]}" stroke="#8a97a5" stroke-width=".7"/>`).join('')) + `<g transform="translate(${f(62 - pr)} 54) skewY(9) scale(.62 1) translate(${f(-pr)} 0)">${slovo ? bolshoeSoSlovom([slovo], 0, 0, w, m) : det(ser(0, 0, w), '#ff9db5', m, 0.9) + stezhok(0, 0, w, m)}</g>`, [-30, 0, 136, 104]]; };

/* ---------- Ладошки ---------- */
const kapsula = ([x1, y1], [x2, y2], r) => { const a = Math.atan2(y2 - y1, x2 - x1); const pol = (x, y, a0) => Array.from({ length: 13 }, (_, i) => [x + r * Math.cos(a0 + (i * Math.PI) / 12), y + r * Math.sin(a0 + (i * Math.PI) / 12)]); return [...pol(x2, y2, a - Math.PI / 2), ...pol(x1, y1, a + Math.PI / 2)]; };
const LADON = [[[-20, 4], [-23, -10], [-31, -26], [-32, -44], [-30, -56], [-20, -61], [0, -63], [20, -60], [30, -52], [31, -34], [27, -14], [21, 4]], kapsula([-22, -54], [-27, -94], 8), kapsula([-6, -56], [-7, -104], 8.3), kapsula([10, -55], [11.5, -98], 8), kapsula([23, -44], [24, -80], 7.4), kapsula([-22, -22], [-54, -52], 8.6)];
/** Ладошка: запястье в точке 0, пальцы вверх, мизинец справа; s = −1 — вторая рука. */
export const ladon = (m, c = '#ffd9b8', s = 1, lw = 0.7) => oreol(LADON.map((p) => put(p.map(([x, y]) => [x * s, y]))), c, m, lw);
export const ladoshkiKontur = () => sheet(P, [[71.6, 126, 1], [138.4, 126, -1], [71.6, 256, 1], [138.4, 256, -1]].map(([x, y, s]) => at(x, y, ladon('kontur', '#fff', s))).join('') + text('Две пары, ладошка 11 см. Обведите на цветной бумаге или наклейте на картон.', 98, 276, 4.1, 's'));
export const ladoshkaDobra = (m) => sheet(P, text('Ладошка добра', 105, 32, 12) + at(130, 264, ladon(m, '#ffe08a'), 0, 1.88) + det(ser(130, 204, 80), KR, m, 0.9) + rukoy(['Мои', 'добрые', 'дела'], 130, 200, 52, 43, 14, { c: '#fff', m, pustye: true }) + text('Напиши или нарисуй на каждом пальчике доброе дело.', 105, 282, 5.2));
const SG = 28.5; // где у открытки сгиб: край мизинца
const paraLadoshek = (m) => { const d = LADON.map((p) => put(p)); const z = LADON.map((p) => put(p.map(([x, y]) => [2 * SG - x, y]))); return oreol([...d, ...z], '#ffd9b8', m, 0.7); };
const garmoshkoj = (x, y, w, n, m, slova) => { const d = ser(x, y, w); return det(d, KR, m, 0) + (m === C ? klip(d, Array.from({ length: Math.ceil(n / 2) }, (_, i) => `<path d="M${f(x - w / 2 + (2 * i * w) / n)} ${y - w / 2}h${f(w / n)}v${w}h${f(-w / n)}Z" fill="#fff" opacity=".14"/>`).join('')) : '') + rukoy(slova, x, y - w * 0.06, w * 0.68, w * 0.4, w * 0.17, { c: '#fff', m, pustye: true }) + lin(d, 0.8); };
const TEBE = ['Тебе,', 'с любовью!'];
export const ladoshkiOtkrytka = (m) => { const [n, w, y] = [9, 112, 206]; return sheet(P, at(105 - SG, 124, paraLadoshek(m) + sgib(`M${SG} 1V-80`)) + garmoshkoj(105, y, w, n, m, TEBE) + klip(ser(105, y, w), sgib(Array.from({ length: n - 1 }, (_, i) => `M${f(105 - w / 2 + ((i + 1) * w) / n)} ${y - w / 2}V${y + w / 2}`).join(''))) + kak(['Вырежьте ладошки одним куском и согните посередине.', 'Сердце сложите гармошкой по пунктирам. Крайние полоски приклейте к ладошкам:', 'откроете руки, и сердце раскроется.'], 14, 266, 4.3, 6.6)); };
export const gotovyeLadoshki = (m) => { const ruka = (s) => `<g transform="skewY(${s * 7})">${ladon(m, '#ffd9b8', s, 0.8)}</g>`; return [at(-31, 0, ruka(1)) + at(31, 0, ruka(-1)) + garmoshkoj(0, -36, 78, 9, m, TEBE), [-92, -116, 184, 126]]; };

/* ---------- Из полосок ---------- */
const DLINY = [100, 130, 160, 190];
const poloska = (x, y, l, c, i, m) => det(`M${x} ${y}h${l}v15h${-l}Z`, c, m, 0.5) + tekstS(`${i + 1}`, x + 6, y + 9, 0, 4.4).replace('class="s"', `class="b" style="fill:${m === C ? '#fff' : '#222'}"`) + `<path d="M${x + 12} ${y}v15M${x + l - 12} ${y}v15" stroke="${m === C ? '#fff' : '#777'}" stroke-width=".4" stroke-dasharray="1.600 1.200"/>`;
export const izPolosok = (m) => sheet(P, [KR, '#ff7f9f'].map((c, s) => Array.from({ length: 8 }, (_, i) => poloska(10, 9 + (s * 8 + i) * 15.6, DLINY[Math.floor(i / 2)], c, Math.floor(i / 2), m)).join('')).join('') + text('Здесь полоски на два сердца: по две каждого номера.', 105, 268, 4.3, 's') + text('Сложите: 4, 3, 2, 1, 1, 2, 3, 4. Скрепите один конец, разведите полоски в стороны и скрепите второй.', 105, 275, 4.3, 's'));
/** Готовое сердце из полосок: выемка (0, 0), кончик (0, h). */
const petli = (h, m, n = 4, w = 4.6) => Array.from({ length: n }, (_, i) => { const k = 0.4 + (i * 0.6) / (n - 1); return [1, -1].map((s) => { const d = `M0 0C${f(s * h * 0.1 * k)} ${f(-h * 0.42 * k)} ${f(s * h * 0.98 * k)} ${f(-h * 0.36 * k)} ${f(s * h * 0.72 * k)} ${f(h * (0.42 - 0.12 * k))}Q${f(s * h * 0.5 * k)} ${f(h * 0.68)} 0 ${h}`; return `<path d="${d}" fill="none" stroke="#222" stroke-width="${w}"/><path d="${d}" fill="none" stroke="${m === C ? (i % 2 ? '#ff7f9f' : KR) : '#fff'}" stroke-width="${f(w - 1.3)}"/>`; }).join(''); }).reverse().join('') + det(okrugl(-3.4, -5, 6.8, 13, 1.5), KR, m, 0.8) + det(okrugl(-3.4, h - 8, 6.8, 12, 1.5), KR, m, 0.8);
export const gotovoIzPolosok = (m) => [`<path d="M0 -46V-4" ${o(0.8)}/>` + petli(76, m), [-56, -36, 112, 120]];

/* ---------- Зверята и цветы из сердечек ---------- */
const S = (w, c, x, y, a = 0, sverhu, h = w * 0.92) => ({ d: ser(0, 0, w, h), w, h, c, x, y, a, sverhu });
const F = (d, w, h, c, x, y, a = 0, sverhu) => ({ d, w, h, c, x, y, a, sverhu });
const glazik = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#222"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.36)}" fill="#fff"/>`;
const chernym = (d) => (lw) => lin(d, lw * 1.3);
/** Лепесток или крыло: кончик сердца в точке (x, y), само сердце — в сторону угла a (0 — вверх, по часовой). */
const ot = (x, y, w, a, c, sverhu) => { const t = (a * Math.PI) / 180; return S(w, c, f(x + 0.46 * w * Math.sin(t)), f(y - 0.46 * w * Math.cos(t)), a, sverhu); };
const [SER, RYZH, FIO] = ['#b9c6d2', '#ff8f45', '#9a7be0'];
export const IZ_SERDECHEK = {
  babochka: { name: 'Бабочка', alt: 'бабочка', slova: ['Большие сердечки — крылья,', 'жёлтые клеим сверху.', 'Усики нарисуйте.'], chasti: [ot(53, 47, 46, 55, '#ff8fb0'), ot(47, 47, 46, -55, '#ff8fb0'), ot(52, 55, 34, 128, '#b195ef'), ot(48, 55, 34, -128, '#b195ef'), ot(63, 40, 22, 55, '#ffd23f'), ot(37, 40, 22, -55, '#ffd23f'), ot(59, 60, 14, 128, '#ffd23f'), ot(41, 60, 14, -128, '#ffd23f'), F(okrugl(-3.8, -21, 7.6, 42, 3.8), 7.6, 42, '#8a5a3a', 50, 56), F(krug(0, 0, 8), 16, 16, '#ffd9b8', 50, 30, 0, (m, lw) => lico(0, -1, 2.3, m, lw * 0.8))], doris: chernym('M46 23Q42 13 34 13M54 23Q58 13 66 13') },
  myshka: { name: 'Мышка', alt: 'мышка', slova: ['Большое сердце лежит на боку,', 'кончик — это носик.', 'Хвостик и усы нарисуйте.'], chasti: [ot(56, 42, 28, 14, '#94a5b5'), S(64, SER, 55, 57, 90, (m, lw) => glazik(-9, 14, 3.2)), ot(46, 45, 30, -16, SER), ot(46, 42, 18, -16, '#ff9db5'), S(14, '#ff9db5', 49, 85, 180), S(14, '#ff9db5', 69, 90, 180), S(11, KR, 25, 57), S(12, KR, 91, 29, 20)], doris: chernym('M84 62Q97 58 92 36M30 62L16 66M30 64L18 73M30 60L15 58') },
  lisichka: { name: 'Лисичка', alt: 'лисичка', slova: ['Голова — широкое сердце,', 'белое сердечко — щёки.', 'Туловище переверните.'], chasti: [S(36, RYZH, 81, 68, 34), S(16, '#fff', 88, 58, 34), S(46, RYZH, 50, 76, 180), S(24, '#fff', 50, 82, 180), S(24, RYZH, 29, 17, 158), S(24, RYZH, 71, 17, 202), S(12, '#6b4230', 29, 18, 158), S(12, '#6b4230', 71, 18, 202), S(62, RYZH, 50, 38), S(44, '#fff', 50, 46.2, 0, (m, lw) => glazik(-10.5, -5, 2.9) + glazik(10.5, -5, 2.9)), S(11, '#4a2c1d', 50, 62)] },
  sova: { name: 'Сова', alt: 'сова', slova: ['Верх сердца — ушки совы.', 'Глаза, клюв, крылья и лапки', 'тоже сердечки.'], chasti: [S(14, '#ff9f3b', 41, 91, 180), S(14, '#ff9f3b', 59, 91, 180), S(32, '#7b62c9', 20, 56, 16), S(32, '#7b62c9', 80, 56, -16), S(68, FIO, 50, 50, 0, undefined, 80), S(36, '#e4d8fb', 50, 65, 0, (m, lw) => lin('M-9 -6l3 3l3 -3M3 -6l3 3l3 -3M-3 1l3 3l3 -3', lw)), S(27, '#fff', 36.5, 36, 0, () => glazik(1.5, -2, 5.4)), S(27, '#fff', 63.5, 36, 0, () => glazik(-1.5, -2, 5.4)), S(12, '#ff9f3b', 50, 48)] },
  rybka: { name: 'Рыбка', alt: 'рыбка', slova: ['Туловище и хвост лежат на боку,', 'кончиком влево.', 'Маленькие голубые — пузыри.'], chasti: [S(26, '#ffd23f', 50, 22, 24), S(20, '#ffd23f', 53, 82, 156), S(38, '#ffb52e', 80, 52, 90), S(62, '#ff7f5c', 45, 52, 90, (m, lw) => det(krug(-9, 13, 5.4), '#fff', m, lw) + glazik(-9, 13.5, 3)), S(12, '#ffd0a8', 45, 37, 90), S(12, '#ffd0a8', 45, 67, 90), S(12, '#ffd0a8', 56, 52, 90), S(10, KR, 16, 52, 90), S(11, '#7cc4ee', 11, 31, -8), S(9, '#7cc4ee', 19, 18, 10), S(7, '#7cc4ee', 10, 9, -6)] },
  korovka: { name: 'Божья коровка', alt: 'божья коровка', slova: ['Красное сердце переверните', 'кончиком к голове.', 'Усики и лапки нарисуйте.'], chasti: [F(krug(0, 0, 14), 28, 28, '#4a4a4a', 50, 25, 0, (m, lw) => [-5, 5].map((x) => det(krug(x, -3, 3.4), '#fff', m, lw) + `<circle cx="${x}" cy="-3" r="1.500" fill="#222"/>`).join('')), S(74, KR, 50, 59, 180, (m, lw) => lin('M0 34V-22', lw * 1.4)), ...[[33, 50, 13], [67, 50, 13], [29, 69, 14], [71, 69, 14], [42, 78, 10], [58, 78, 10]].map(([x, y, w]) => S(w, '#4a4a4a', x, y))], doris: chernym('M45 12Q42 3 34 3M55 12Q58 3 66 3M17 52L7 47M14 66L4 67M20 80L11 87M83 52L93 47M86 66L96 67M80 80L89 87') },
  cvetok: { name: 'Цветок', alt: 'цветок', slova: ['Шесть лепестков клеим', 'кончиками к середине.', 'Листья — тоже сердечки.'], chasti: [F('M-2.400 -24H2.400V24H-2.400Z', 4.8, 48, '#4bab78', 50, 75), ot(50, 88, 26, -62, '#7ccf94'), ot(50, 80, 26, 62, '#7ccf94'), ...Array.from({ length: 6 }, (_, i) => ot(f(50 + 4 * Math.sin((i * Math.PI) / 3)), f(33 - 4 * Math.cos((i * Math.PI) / 3)), 27, i * 60, i % 2 ? '#ff8fb0' : KR)), F(krug(0, 0, 9), 18, 18, '#ffd23f', 50, 33, 0, (m, lw) => lico(0, -1, 2.6, m, lw * 0.8))] },
  buket: { name: 'Букет', alt: 'букет цветов', slova: ['Сначала нарисуйте стебли,', 'потом клейте кулёк и цветы.', 'Бант — два сердечка.'], chasti: [...[[31, 47, -60], [69, 47, 60]].map(([x, y, a]) => S(19, '#7ccf94', x, y, a)), F('M-27 -20Q0 -12 27 -20L8 22H-8Z', 54, 42, '#ffe0b0', 50, 76, 0, (m, lw) => lin('M-13 -17L-3 22M13 -17L3 22', lw)), S(21, '#ff8fb0', 24, 32, -16), S(21, '#ffb52e', 76, 32, 16), S(21, '#b195ef', 39, 41, -6), S(21, '#7cc4ee', 61, 41, 6), S(23, '#ffd23f', 34, 17, -10), S(23, '#ff7f5c', 66, 17, 10), S(27, KR, 50, 24), ot(50, 79, 17, -90, KR), ot(50, 79, 17, 90, KR)], stebli: chernym('M50 36L50 60M34 27L48 60M66 27L52 60M24 40L46 62M76 40L54 62') },
};
const chast = (p, m, lw, k = 1) => `<g transform="scale(${f(k)})">${det(p.d, p.c, m, lw / k)}${p.sverhu ? p.sverhu(m, lw / k) : ''}</g>`;
const sobrano = (q, m, lw = 0.7) => (q.stebli?.(lw) ?? '') + q.chasti.map((p) => at(p.x, p.y, chast(p, m, lw), p.a)).join('') + (q.doris?.(lw) ?? '');
export const kartIzSerdechek = (q) => (m) => fon(m) + `<g transform="translate(3 2) scale(.94)">${sobrano(q, m, 0.9)}</g>`;
/** Детали рядами: от крупных к мелким, как можно крупнее. */
const razlozhit = (chasti, w, h) => { const po = [...chasti].sort((a, b) => b.h - a.h || b.w - a.w); for (let k = 2.6; k > 0.8; k -= 0.02) { const out = []; let [x, y, vys] = [0, 0, 0]; for (const p of po) { if (x + p.w * k > w) { x = 0; y += vys + 3.4; vys = 0; } out.push([p, x + (p.w * k) / 2, y + (p.h * k) / 2]); x += p.w * k + 3.4; vys = Math.max(vys, p.h * k); } if (y + vys <= h) return { k, out }; } throw new Error('детали не поместились'); };
export const listIzSerdechek = (q) => (m) => { const { k, out } = razlozhit(q.chasti, 190, 188); return sheet(P, `<path d="${okrugl(10, 9, 82, 82, 5)}" fill="${cv(m, '#fdf3e2')}" ${o(0.4)}/><g transform="translate(14 12) scale(.75)">${sobrano(q, m, 0.7)}</g>` + text(q.name, 100, 28, 11, 'b', ' style="text-anchor:start"') + kak(q.slova, 100, 42, 5, 7.4) + kak([`Выйдет картинка ${Math.round(k * 10)} см.`], 100, 72, 5) + out.map(([p, x, y]) => at(10 + x, 97 + y, chast(p, m, 0.6, k))).join('')); };

/* ---------- Оригами ---------- */
const [CV, IZN] = ['#ff8fa6', '#ffffff'];
const LED = '<rect width="100" height="100" fill="#eaf3fb"/>';
const strelka = (d, x, y, a) => `<path d="${d}" fill="none" stroke="#2b5f9e" stroke-width="1.700" stroke-linecap="round"/><path d="M-4 -3.300L1.600 0L-4 3.300Z" fill="#2b5f9e" transform="translate(${x} ${y}) rotate(${a})"/>`;
const ori = (R, cy) => { const t = (x, y) => `${f(50 + x * R)} ${f(cy + y * R)}`; const mn = (p, c, w = 0.8) => `<path d="M${p.map((q) => t(...q)).join('L')}Z" fill="${c}" ${o(w)}/>`; const pk = (p) => `<path d="${p.map(([a, b]) => `M${t(...a)}L${t(...b)}`).join('')}" fill="none" stroke="#222" stroke-width=".8" stroke-dasharray="3 2"/>`; return { t, mn, pk }; };
const VERH = [[-0.5, -0.5], [0.5, -0.5], [0, 0]];
const PRAVO = [[0, 0.25], [0, -0.5], [0.25, -0.75], [0.625, -0.375]];
const levo = (p) => p.map(([x, y]) => [-x, y]);
const ITOG = [[0, 0.25], [0.54, -0.29], [0.54, -0.46], [0.36, -0.64], [0.14, -0.64], [0, -0.5]];
export const ORIGAMI = [
  ['Из листа А4 сделайте квадрат: согните угол к длинному краю, лишнее отрежьте.', () => LED + `<path d="M24 8H76V60H24Z" fill="#fff" ${o(0.8)}/><path d="M24 60H76V82H24Z" fill="#dde3e9" ${o(0.8)}/><path d="M24 8L76 60" fill="none" stroke="#222" stroke-width=".8" stroke-dasharray="3 2"/>` + strelka('M72 14Q36 18 31 52', 30.8, 53, 98) + nozhnicy(82, 60, 180, 0.54)],
  ['Положите квадрат цветом вниз. Согните по двум диагоналям и разогните.', () => { const q = ori(44, 50); return LED + q.mn([[0, -1], [1, 0], [0, 1], [-1, 0]], IZN) + q.pk([[[0, -1], [0, 1]], [[-1, 0], [1, 0]]]); }],
  ['Верхний угол согните к середине.', () => { const q = ori(44, 50); return LED + q.mn([[0, -1], [1, 0], [0, 1], [-1, 0]], IZN) + q.pk([[[-0.5, -0.5], [0.5, -0.5]]]) + strelka('M52 10Q66 28 54 47', 53.4, 48, 122) + '<circle cx="50" cy="50" r="1.300" fill="#222"/>'; }],
  ['Нижний угол поднимите к верхнему краю.', () => { const q = ori(44, 44); return LED + q.mn([[-0.5, -0.5], [0.5, -0.5], [1, 0], [0, 1], [-1, 0]], IZN) + q.mn(VERH, CV) + q.pk([[[-0.75, 0.25], [0.75, 0.25]]]) + strelka('M53 84Q74 54 54 25', 53.4, 24.2, -124); }],
  ['Правую сторону поднимите к середине.', () => { const q = ori(46, 56); return LED + q.mn([[-0.5, -0.5], [0.5, -0.5], [1, 0], [0.75, 0.25], [-0.75, 0.25], [-1, 0]], IZN) + q.mn(VERH, CV) + q.mn([[-0.75, 0.25], [0.75, 0.25], [0, -0.5]], CV) + q.pk([[[0, 0.25], [0.625, -0.375]]]) + strelka('M92 54Q90 26 66 20', 65, 19.6, 196); }],
  ['Так же поднимите левую.', () => { const q = ori(46, 56); return LED + q.mn([[-0.5, -0.5], [0.5, -0.5], [0.625, -0.375], [0, 0.25], [-0.75, 0.25], [-1, 0]], IZN) + q.mn(VERH, CV) + q.mn([[-0.75, 0.25], [0, 0.25], [0, -0.5]], CV) + q.mn(PRAVO, CV) + q.pk([[[0, 0.25], [-0.625, -0.375]]]) + strelka('M8 54Q10 26 34 20', 35, 19.6, -16); }],
  ['Переверните. Четыре уголка согните на себя.', () => { const q = ori(66, 66); const u = [[[0.14, -0.64], [0.36, -0.64]], [[0.54, -0.46], [0.54, -0.29]]]; return LED + [1, -1].map((s) => q.mn([[0, -0.5], [0.25, -0.75], [0.5, -0.5]].map(([x, y]) => [x * s, y]), IZN)).join('') + q.mn([[-0.5, -0.5], [0.5, -0.5], [0.625, -0.375], [0, 0.25], [-0.625, -0.375]], CV) + q.pk([...u, ...u.map(levo)]) + strelka('M66.500 12Q76 14 69 27', 68.4, 28, 116) + strelka('M33.500 12Q24 14 31 27', 31.600, 28, 64); }],
  ['Снова переверните. Сердечко готово!', () => { const q = ori(74, 70); return LED + tenPod(50, 92, 22, 3) + q.mn([...ITOG, ...levo(ITOG).reverse().slice(1, -1)], CV, 1) + lin(`M${q.t(0, -0.5)}L${q.t(0, 0.25)}`, 0.7); }],
];
const poStrokam = (s, dlina) => s.split(' ').reduce((r, w) => { if (`${r.at(-1)} ${w}`.length <= dlina) r[r.length - 1] = `${r.at(-1)} ${w}`.trim(); else r.push(w); return r; }, ['']);
export const shemaOrigami = () => sheet(P, text('Сердечко-оригами', 105, 18, 9) + ORIGAMI.map(([slova, ris], i) => { const [x, y] = [10 + (i % 2) * 98, 27 + Math.floor(i / 2) * 64]; return `<svg x="${x}" y="${y}" width="56" height="56" viewBox="0 0 100 100">${ris()}</svg>` + det(krug(x + 6, y + 6, 4.6), KR, C, 0) + `<text class="b" x="${x + 6}" y="${y + 7.8}" font-size="5.400" style="fill:#fff">${i + 1}</text>` + kak(poStrokam(slova, 17), x + 59, y + 9, 4.4, 5.9); }).join(''));
const KV = 134;
export const kvadratyOrigami = () => {
  const [x, y1, y2] = [105 - KV / 2, 9, 9 + KV + 6];
  const lico1 = (y) => `<path d="M${x} ${y}h${KV}v${KV}h${-KV}Z" fill="${CV}"/>` + klip(`M${x} ${y}h${KV}v${KV}h${-KV}Z`, Array.from({ length: 90 }, (_, i) => `<path d="${ser(x + (i % 10) * 15 + (Math.floor(i / 10) % 2 ? 7.5 : 0), y + 4 + Math.floor(i / 10) * 16, 5)}" fill="#fff" fill-opacity=".7"/>`).join('')) + lin(`M${x} ${y}h${KV}v${KV}h${-KV}Z`, 0.5);
  const R = KV / Math.SQRT2; const l = (n, a, b) => `<path d="M${f(a[0] * R)} ${f(a[1] * R)}L${f(b[0] * R)} ${f(b[1] * R)}" fill="none" stroke="#555" stroke-width=".5" stroke-dasharray="3 2"/>` + (n ? `<g transform="translate(${f(((a[0] + b[0]) / 2) * R)} ${f(((a[1] + b[1]) / 2) * R)})"><circle r="3.200" fill="#fff"/><text class="s" y="1.600" font-size="4.600" transform="rotate(-45)">${n}</text></g>` : '');
  const iznanka = (y) => lin(`M${x} ${y}h${KV}v${KV}h${-KV}Z`, 0.5) + `<g transform="translate(105 ${y + KV / 2}) rotate(45)">${l(1, [0, -1], [0, 0]) + l(0, [0, 0], [0, 1]) + l(1, [-1, 0], [0, 0]) + l(0, [0, 0], [1, 0]) + l(2, [-0.5, -0.5], [-0.05, -0.5]) + l(0, [-0.05, -0.5], [0.5, -0.5]) + l(3, [-0.75, 0.25], [-0.1, 0.25]) + l(0, [-0.1, 0.25], [0.75, 0.25]) + l(4, [0, 0.25], [0.625, -0.375]) + l(4, [0, 0.25], [-0.625, -0.375]) + l(0, [0, 0.25], [0.375, 0.625]) + l(0, [0, 0.25], [-0.375, 0.625])}</g>`;
  return [sheet(P, lico1(y1) + lico1(y2)), sheet(P, iznanka(y1) + iznanka(y2) + tekstS('Оборот: линии сгиба по порядку. Напечатайте с двух сторон.', 24, 148, -90, 4))];
};
export const kartOrigami = () => ORIGAMI[7][1]();
export const kartKvadraty = () => `${fon(C)}<svg x="5" y="5" width="58" height="82" viewBox="0 0 210 297">${kvadratyOrigami()[0].replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</svg><svg x="50" y="26" width="48" height="68" viewBox="0 0 210 297">${kvadratyOrigami()[1].replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}<path d="M0 0H210V297H0Z" fill="none" stroke="#9aa7b3" stroke-width="1"/></svg>`;

/* ---------- Айрис-фолдинг ---------- */
const AI = [KR, '#ff8fb0', '#ffd6e0'];
const [AW, ASH] = [110, 10.5];
/** Полоски по спирали: треугольник вокруг сердца сжимается и поворачивается, номера — в видимой части каждой полоски. */
const POLOSY = (() => {
  const s = AW / 100; const vnutri = ([x, y]) => { let v = false; ST.forEach(([a, b], i) => { const [c, d] = ST[(i + 1) % ST.length]; const [x1, y1, x2, y2] = [(a - 50) * s, (b - 46) * s, (c - 50) * s, (d - 46) * s]; if ((y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) v = !v; }); return v; };
  let t = [[-88, -56], [88, -56], [0, 74]]; const out = [];
  while (dl(t[0], t[1]) > 24) {
    const n = t.map((a, i) => { const b = t[(i + 1) % 3]; const k = ASH / dl(a, b); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; });
    t.forEach((a, i) => { const tr = [a, n[i], n[(i + 2) % 3]]; const est = []; for (let u = 0.04; u < 1; u += 0.04) for (let v = 0.04; u + v < 1; v += 0.04) { const q = [0, 1].map((j) => tr[0][j] * (1 - u - v) + tr[1][j] * u + tr[2][j] * v); if (vnutri(q)) est.push(q); } if (est.length > 12) { const c = [0, 1].map((j) => est.reduce((r, q) => r + q[j], 0) / est.length); out.push({ tr, i, c: est.reduce((r, q) => (dl(q, c) < dl(r, c) ? q : r)) }); } });
    t = n;
  }
  return { out, t };
})();
const ajris = (x, y, m, nomera = true) => at(x, y, klip(ser(0, 0, AW), POLOSY.out.map(({ tr, i }) => `<path d="${put(tr)}" fill="${cv(m, AI[i])}" ${o(0.35)}/>`).join('') + `<path d="${put(POLOSY.t)}" fill="${cv(m, '#ffd23f')}" ${o(0.35)}/>`) + (nomera ? POLOSY.out.map(({ c }, n) => `<text class="b" x="${f(c[0])}" y="${f(c[1] + 1.2)}" font-size="3.600">${n + 1}</text>`).join('') : '') + lin(ser(0, 0, AW), 0.7));
export const listAjris = () => sheet(P, text('Айрис-фолдинг: сердце', 105, 18, 8) + ajris(105, 76, C) + kak(['1. Вырежьте окошко в карточке снизу.', '2. Переверните её и положите на схему: сердце на сердце.', '3. Полоски цветной бумаги 2 см шириной сложите вдоль пополам.', '4. Клейте по номерам сгибом к середине. На каждый цвет своя бумага.', '5. Последним закройте жёлтый треугольник. Переверните: сердце готово.'], 14, 140, 4.4, 6.8) + `<path d="${okrugl(30, 176, 150, 108, 4)}${ser(105, 230, 100)}" fill-rule="evenodd" fill="#d9edfb" ${o(0.6)}/>` + text('окошко, вырезать', 105, 226, 4.4, 's'));
export const kartAjris = () => `<rect width="100" height="100" fill="#fdeef2"/><path d="${okrugl(5, 8, 90, 84, 4)}" fill="#d9edfb" ${o(0.8)}/><g transform="translate(50 51) scale(.7)">${ajris(0, 0, C, false)}</g>`;

/* ---------- Картинки шагов ---------- */
const pol = (x, y, l, c, a = 0) => at(x, y, `<path d="M0 -3H${l}V3H0Z" fill="${c}" ${o(0.7)}/>`, a);
export const shagiPolosok = () => [
  LED + [[4, KR], [3, '#ff7f9f'], [2, KR], [1, '#ff7f9f'], [1, '#ff7f9f'], [2, KR], [3, '#ff7f9f'], [4, KR]].map(([n, c], i) => pol(14, 16 + i * 9.6, 26 + n * 13, c) + `<text class="b" x="9" y="${f(18 + i * 9.6)}" font-size="6">${n}</text>`).join(''),
  LED + [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((k, i) => `<path d="M${f(50 + k * 2.2)} 14V${f(14 + [78, 65, 52, 39, 39, 52, 65, 78][i])}" stroke="#222" stroke-width="2.800"/><path d="M${f(50 + k * 2.2)} 14.500V${f(13.5 + [78, 65, 52, 39, 39, 52, 65, 78][i])}" stroke="${i % 2 === (i > 3 ? 1 : 0) ? KR : '#ff7f9f'}" stroke-width="1.700"/>`).join('') + `<path d="M40 19H60" stroke="#5b6773" stroke-width="1.800"/>` + text('скрепка', 76, 21, 6, 's'),
  LED + at(50, 34, [1, -1].map((s) => [0.55, 0.75, 0.95].map((k) => { const d = `M0 0C${f(s * 6 * k)} ${f(-26 * k)} ${f(s * 52 * k)} ${f(-22 * k)} ${f(s * 42 * k)} ${f(22 * k)}Q${f(s * 38 * k)} ${f(38 * k)} ${f(s * 26 * k)} ${f(46 * k)}`; return `<path d="${d}" fill="none" stroke="#222" stroke-width="3.800"/><path d="${d}" fill="none" stroke="${k === 0.75 ? '#ff7f9f' : KR}" stroke-width="2.500"/>`; }).join('')).join('')) + strelka('M84 22Q94 44 80 66', 79, 67, 122) + strelka('M16 22Q6 44 20 66', 21, 67, 58),
  LED + `<path d="M50 -2V24" ${o(0.8)}/>` + at(50, 28, petli(58, C, 4, 3.8)),
];
const svernut = (x, y, k, s) => at(x, y, `<g transform="scale(${k})">${klip('M-60 -60H0V60H-60Z', det(ser(0, 0, 80), KR, C, 1) + goroshek(0, 0, 80, C) + lin(ser(0, 0, 80), 1))}${s}</g>`);
export const shagiObyom = () => [
  LED + [[28, 30], [72, 30], [28, 72]].map(([x, y]) => det(ser(x, y, 38), KR, C, 0.8) + goroshek(x, y, 38, C) + lin(ser(x, y, 38), 0.8)).join('') + nozhnicy(74, 74, -36, 0.7),
  LED + at(54, 54, klip('M-60 -60H0V60H-60Z', det(ser(0, 0, 80), '#fff', C, 1) + lin(ser(0, 0, 80), 1.2)) + `<g transform="scale(.45 1)">${klip('M0 -60H60V60H0Z', det(ser(0, 0, 80), '#f6d9df', C, 1) + lin(ser(0, 0, 80), 1.2))}</g>` + lin('M0 -24V36.800', 1)) + strelka('M84 22Q66 6 40 14', 39, 14.4, 164),
  LED + `<path d="M50 -2V96" stroke="#8a6b3a" stroke-width="1"/>` + obyom2d('serdechki', 50, 52, 36, C),
  LED + `<path d="M0 8Q50 26 100 8" fill="none" ${o(0.9)}/>` + [[22, 14], [50, 17], [78, 14]].map(([x, y], i) => `<path d="M${x} ${y}V${y + 16}" ${o(0.6)}/>` + obyom2d('serdechki', x, y + (i === 1 ? 44 : 32), i === 1 ? 19 : 15, C, i % 2) + (i === 1 ? `<path d="M50 30V46" ${o(0.6)}/>` : '')).join(''),
];

/* ---------- Большая картинка ---------- */
export const scenaSerdca = () => {
  const m = C;
  const lezhit = (x, y, a, k, inner) => `<g style="filter:drop-shadow(.8px 1.6px 1.4px rgba(90,50,20,.42))">${at(x, y, inner, a, k)}</g>`;
  const iz = (id, x, y, k, a = 0) => lezhit(x, y, a, k, `<path d="${okrugl(-2, -2, 104, 104, 5)}" fill="#fffaf0"/>${sobrano(IZ_SERDECHEK[id], m, 0.8)}`);
  const or = (x, y, a, k) => { const q = ori(74, 18); return lezhit(x, y, a, k, at(-50, 0, q.mn([...ITOG, ...levo(ITOG).reverse().slice(1, -1)], CV, 0.9) + lin(`M${q.t(0, -0.5)}L${q.t(0, 0.25)}`, 0.7))); };
  return '<rect width="540" height="360" fill="#f3dcbd"/>' + [72, 144, 216, 288].map((y) => `<path d="M0 ${y}H540" stroke="#e5c69d" stroke-width="1.6"/>`).join('') +
    lezhit(84, 82, -8, 1, det(ser(0, 0, 128), KR, m, 0.8)) + lezhit(206, 28, 0, 1.12, gotovo3d(m)) + lezhit(296, 26, 0, 1.02, gotovaKorobochka(m)[0]) + iz('babochka', 420, 18, 1.02, 4) +
    lezhit(98, 334, -5, 0.93, gotovyeLadoshki(m)[0]) + lezhit(256, 196, 0, 1.18, petli(76, m)) + or(376, 214, 10, 0.98) + iz('sova', 424, 146, 1, -4) + lezhit(362, 322, -6, 0.8, sNabor(m)) + iz('lisichka', 436, 266, 0.86, 5) + nozhnicy(262, 338, -20, 0.9);
};
const sNabor = (m) => [[-52, 0, '#ffb52e'], [0, 4, '#7cc4ee'], [52, -2, '#9ccf76']].map(([x, y, c]) => det(ser(x, y, 46), c, m, 0.9)).join('');

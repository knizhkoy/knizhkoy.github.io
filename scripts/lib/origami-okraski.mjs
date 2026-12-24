// Мордочки и узоры для оригами. Рисунок задан на готовой фигурке, единица — сотая доля D (или половины квадрата),
// а origami.mjs сам находит, куда он попадёт на плоском листе. Точка отсчёта — та же, что в схеме фигурки.
import { A, ST, TY, YOLKI, ZAK, figurka, kray } from './origami.mjs';
import * as O from './origami.mjs';

const f = (n) => String(Number(n.toFixed(2)));
const C = 'cvet';
const D = A / Math.SQRT2;
const CHERN = '#2b2f36';
/** Помощники одного режима: цвет или контур для раскраски. */
export const ruka = (m) => {
  const cv = (c) => (m === C ? c : '#fff'); const ob = (lw) => (lw ? `stroke="${CHERN}" stroke-width="${f(lw)}" stroke-linejoin="round" stroke-linecap="round"` : '');
  const tolsh = (lw) => (m === C ? lw : Math.max(lw, 0.9)); const el = (svg, x1, y1, x2, y2) => ({ svg, box: [x1, y1, x2, y2] });
  const box = (d) => { const n = d.match(/-?\d+(?:\.\d+)?/g).map(Number); const [x, y] = [n.filter((_, i) => i % 2 === 0), n.filter((_, i) => i % 2)]; return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  return {
    m, el,
    kr: (x, y, r, c, lw = 0.8) => el(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${cv(c)}" ${ob(tolsh(lw))}/>`, x - r, y - r, x + r, y + r),
    ov: (x, y, rx, ry, c, ug = 0, lw = 0.8) => el(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${cv(c)}" ${ob(tolsh(lw))}${ug ? ` transform="rotate(${ug} ${f(x)} ${f(y)})"` : ''}/>`, x - Math.max(rx, ry), y - Math.max(rx, ry), x + Math.max(rx, ry), y + Math.max(rx, ry)),
    /** Путь только из больших букв M L Q C Z: по числам считается рамка. */
    pt: (d, c, lw = 0.8) => el(`<path d="${d}" fill="${cv(c)}" ${ob(tolsh(lw))}/>`, ...box(d)),
    ln: (d, w = 1.2, c = CHERN) => el(`<path d="${d}" fill="none" stroke="${m === C ? c : CHERN}" stroke-width="${f(m === C ? w : Math.min(w, 1.2))}" stroke-linecap="round" stroke-linejoin="round"/>`, ...box(d)),
    chern: (x, y, rx, ry = rx, ug = 0) => el(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${CHERN}"${ug ? ` transform="rotate(${ug} ${f(x)} ${f(y)})"` : ''}/>`, x - rx, y - ry, x + rx, y + ry),
    glaz: (x, y, r) => el(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 0.86)}" ry="${f(r)}" fill="${CHERN}"/><circle cx="${f(x - r * 0.25)}" cy="${f(y - r * 0.4)}" r="${f(r * 0.32)}" fill="#fff"/>`, x - r, y - r, x + r, y + r),
    /** Круглый глаз с цветным ободком. */
    glazz: (x, y, r, c = '#fff', z = 0.52) => el(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${cv(c)}" ${ob(0.9)}/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * z)}" fill="${CHERN}"/><circle cx="${f(x - r * 0.17)}" cy="${f(y - r * 0.2)}" r="${f(r * 0.17)}" fill="#fff"/>`, x - r, y - r, x + r, y + r),
    dva: (fn) => [fn(-1), fn(1)].flat(),
  };
};
const zub = (s, x, y, w, h) => `M${f(s * x)} ${f(y)}L${f(s * (x + w))} ${f(y)}L${f(s * (x + w / 2))} ${f(y + h)}Z`;

/* ---------- Мордочки ---------- */
const usy = (r, y, x1 = 20, x2 = 46) => r.dva((s) => [r.ln(`M${s * x1} ${y}L${s * x2} ${y - 4}`, 0.9), r.ln(`M${s * x1} ${y + 4}L${s * (x2 - 4)} ${y + 5}`, 0.9)]);
const kosha = (r, { grud = '#fff', polosy, ushi = '#f7a8b8', glaza = '#a8d977', nos = '#e8637f' }) => [
  ...r.dva((s) => r.pt(`M${s * 39.5} -52.500L${s * 41.6} -66.500L${s * 50} -52.500Z`, ushi)),
  ...(polosy ? [r.pt('M-3.600 -50L3.600 -50L0 -34Z', polosy, 0), ...r.dva((s) => [r.pt(zub(s, 9, -50, 6.5, 11), polosy, 0), r.pt(`M${s * 60} -28.500L${s * 53.5} -23.200L${s * 43} -29Z`, polosy, 0), r.pt(`M${s * 50} -20.400L${s * 44} -15.500L${s * 37} -21.500Z`, polosy, 0)])] : []),
  ...r.dva((s) => r.el(`<ellipse cx="${s * 23}" cy="-31" rx="7" ry="6.400" fill="${r.m === C ? glaza : '#fff'}" stroke="${CHERN}" stroke-width=".9"/><ellipse cx="${s * 23}" cy="-31" rx="2.300" ry="5.200" fill="${CHERN}"/><circle cx="${s * 23 - 1.2}" cy="-33" r="1.100" fill="#fff"/>`, s * 23 - 7, -38, s * 23 + 7, -24)),
  r.pt('M0 -19Q-9 -22 -15 -14Q-16 -5 -7 -4Q-2 -4 0 -7Q2 -4 7 -4Q16 -5 15 -14Q9 -22 0 -19Z', grud), r.ln('M0 -14L0 -7', 1), r.pt('M-4.500 -19Q0 -21.500 4.500 -19Q3 -14 0 -13.500Q-3 -14 -4.500 -19Z', nos), ...usy(r, -13)];
const MORDY = {
  kotik: (r) => kosha(r, { polosy: '#d9731f' }),
  'kotik-seryy': (r) => kosha(r, { polosy: '#6d7c8b', glaza: '#ffd95c' }),
  tigr: (r) => [r.pt('M-66 -33Q-44 -30 -36 -18Q-30 -6 -25 0L25 0Q30 -6 36 -18Q44 -30 66 -33L25 0L-25 0Z', '#fff', 0), ...kosha(r, { polosy: CHERN, ushi: '#fff', glaza: '#ffd95c', nos: '#e8637f' })],
  mishka: (r) => [...r.dva((s) => r.pt(`M${s * 39} -52.500L${s * 41.5} -62L${s * 47} -62L${s * 52} -52.500Z`, '#e2b98d')), ...r.dva((s) => r.glaz(s * 21, -31, 6)), r.ov(0, -13, 17, 12, '#f0d3ae'), r.ln('M0 -14L0 -8M-6 -6Q-3 -4 0 -8Q3 -4 6 -6', 1.2), r.chern(0, -18, 6, 4.4), r.el('<ellipse cx="-2" cy="-19.500" rx="1.700" ry="1" fill="#fff"/>', -4, -21, 0, -18)],
  panda: (r) => [...r.dva((s) => r.pt(`M${s * 34} -50L${s * 42} -78L${s * 62} -50Z`, '#33383f')), ...r.dva((s) => [r.ov(s * 23, -30, 9.5, 12, '#33383f', s * 28), r.el(`<circle cx="${s * 21}" cy="-31" r="4.200" fill="#fff"${r.m === C ? '' : ` stroke="${CHERN}" stroke-width=".8"`}/><circle cx="${s * 21}" cy="-31" r="2.600" fill="${CHERN}"/><circle cx="${s * 21 - 0.9}" cy="-32" r=".9" fill="#fff"/>`, s * 21 - 4, -35, s * 21 + 4, -27)]), r.ln('M0 -13L0 -8M-6 -6Q-3 -4 0 -8Q3 -4 6 -6', 1.2), r.chern(0, -16, 5.4, 3.8), ...r.dva((s) => r.ov(s * 40, -19, 4.5, 3, '#ffc2cc', 0, 0))],
  lyagushonok: (r) => [...r.dva((s) => [r.kr(s * 45.5, -57.5, 7, '#fff', 0.9), r.kr(s * 45, -57, 3.6, CHERN, 0), r.el(`<circle cx="${s * 45 - 1.2}" cy="-58.600" r="1.200" fill="#fff"/>`, s * 45 - 3, -60, s * 45 + 1, -57)]), ...r.dva((s) => r.chern(s * 5, -34, 1.5, 2.2)), r.ln('M-46 -27Q-26 -9 0 -9Q26 -9 46 -27', 1.8), ...r.dva((s) => r.ov(s * 47, -36, 5, 3.4, '#ff9fae', 0, 0))],
  koala: (r) => [...r.dva((s) => r.pt(`M${s * 39} -52.500L${s * 41.5} -62L${s * 47} -62L${s * 52} -52.500Z`, '#f6cfd8')), ...r.dva((s) => r.glaz(s * 22, -29, 5.6)), r.ov(0, -20, 6.5, 10.5, '#3f4650'), r.ln('M-7 -5Q0 -1.500 7 -5', 1.2), ...r.dva((s) => r.ov(s * 36, -18, 5, 3.4, '#f7bccb', 0, 0))],
  lisa: (r) => lisya(r, '#fff', '#4a3a35'),
  volk: (r) => lisya(r, '#eef1f4', '#4d5863', '#ffd95c'),
  pesets: (r) => lisya(r, '#fff', '#dfe8f0'),
  zayac: (r) => zaychik(r, '#f7a8b8'),
  'zayac-rozovyy': (r) => zaychik(r, '#fff'),
  sobaka: (r) => [...uho(r, '#a2602c'), ...r.dva((s) => r.glaz(s * 15, 22, 6.4)), ...sobachiyNos(r, '#fff'), r.pt('M-4 58Q0 61 4 58L4 66Q0 71 -4 66Z', '#f47f92')],
  dalmatin: (r) => [...uho(r, '#3a3f46'), r.ov(-13, 12, 6, 4.5, '#3a3f46', 20, 0), r.ov(23, 38, 4, 5, '#3a3f46', 0, 0), r.ov(6, 9, 3, 2.6, '#3a3f46', 0, 0), r.ov(-25, 40, 3, 4, '#3a3f46', 0, 0), ...r.dva((s) => r.glaz(s * 14, 23, 6)), ...sobachiyNos(r, '#fff')],
  porosyonok: (r) => [...uho(r, '#f28aa6'), ...r.dva((s) => r.glaz(s * 14, 24, 5.8)), r.ov(0, 46, 15, 11, '#f28aa6'), ...r.dva((s) => r.chern(s * 5, 46, 2.4, 4)), r.ln('M-8 63Q0 69 8 63', 1.3), ...r.dva((s) => r.ov(s * 23, 42, 4, 3, '#f9a9bd', 0, 0))],
};
const uho = (r, c) => r.dva((s) => r.pt(`M${s * 34} 0L${s * 69} 31L${s * 42} 65.500Z`, c));
const sobachiyNos = (r, c) => [r.ov(0, 50, 18, 15, c), r.ln('M0 46L0 55M-9 54Q-4.500 60 0 55Q4.500 60 9 54', 1.3), r.chern(0, 43, 7, 5), r.el('<ellipse cx="-2.500" cy="41.300" rx="2" ry="1.100" fill="#fff"/>', -5, 40, 0, 43)];
const lisya = (r, shcheki, kончик, glaza) => [
  r.pt('M0 0L59 -41.300Q38 -40 29 -26Q17 -19 0 -13Q-17 -19 -29 -26Q-38 -40 -59 -41.300Z', shcheki), ...r.dva((s) => r.pt(`M${s * 26} -59L${s * 34.5} -84L${s * 44} -59Z`, kончик)),
  ...r.dva((s) => (glaza ? r.el(`<ellipse cx="${s * 21}" cy="-33" rx="6.200" ry="4.800" fill="${r.m === C ? glaza : '#fff'}" stroke="${CHERN}" stroke-width=".9" transform="rotate(${s * -14} ${s * 21} -33)"/><circle cx="${s * 21}" cy="-33" r="2.600" fill="${CHERN}"/>`, s * 21 - 7, -39, s * 21 + 7, -27) : r.glaz(s * 21, -34, 6))),
  r.chern(0, -6.5, 5.4, 4.6), r.el('<ellipse cx="-1.800" cy="-8.200" rx="1.500" ry=".9" fill="#fff"/>', -4, -9, 0, -7)];
const zaychik = (r, ushi) => [
  ...r.dva((s) => r.ov(s * 20.5, -90, 5.4, 14, ushi, s * 9)), ...r.dva((s) => r.glaz(s * 17, -55, 5.4)), ...r.dva((s) => r.ov(s * 28, -46, 5, 3.4, '#ffb3c1', 0, 0)),
  r.pt('M-3.500 -47Q0 -49 3.500 -47Q2 -43 0 -42.500Q-2 -43 -3.500 -47Z', '#ef6f8a'), r.ln('M0 -42.500L0 -39M-6 -38Q-3 -36 0 -39Q3 -36 6 -38', 1), r.pt('M-3 -36.500L3 -36.500L3 -30.500L-3 -30.500Z', '#fff'), r.ln('M0 -36.500L0 -30.500', 0.7), ...r.dva((s) => [r.ln(`M${s * 12} -42L${s * 30} -44`, 0.7), r.ln(`M${s * 12} -39.500L${s * 28} -38`, 0.7)])];

/* ---------- Птицы, рыбы, бабочки, кит ---------- */
const perya = (r, c) => r.dva((s) => [0, 1, 2].flatMap((i) => [0, 1].map((j) => r.ln(`M${s * (30 + j * 12 + i * 4)} ${-12 + i * 14 + j * 4}Q${s * (35 + j * 12 + i * 4)} ${-5 + i * 14 + j * 4} ${s * (40 + j * 12 + i * 4)} ${-12 + i * 14 + j * 4}`, 1.3, c))));
const cheshuya = (r, tsveta) => Array.from({ length: 4 }, (_, i) => Array.from({ length: 3 + i * 2 }, (_, j) => { const [x, y] = [-46 - i * 13, (j - 1 - i) * 13]; return r.pt(`M${x} ${y - 6.5}Q${x - 12} ${y} ${x} ${y + 6.5}Z`, tsveta[(i + j) % tsveta.length], 0.7); })).flat();
const RISUNKI = {
  pingvin: (r) => [r.pt('M-13 -18Q0 -22 13 -18L0 8Z', '#ff9f3b'), ...r.dva((s) => r.glazz(s * 10, -31, 6.2, '#fff', 0.55)), ...perya(r, '#6c7d93')],
  sova: (r) => [r.pt('M-7 -20Q0 -25 7 -20L0 -4Z', '#ffb83d'), ...r.dva((s) => r.glazz(s * 10.5, -32, 8.4, '#ffd95c', 0.5)), ...perya(r, '#e9cfa8'), r.ln('M-5 -4L0 3L5 -4', 1.1, '#e9cfa8')],
  ryba: (r) => [r.pt('M-40 -40Q-32 0 -40 40L-54 54Q-44 0 -54 -54Z', '#fff', 0.9), r.pt('M-72 -72Q-60 0 -72 72L-88 88Q-74 0 -88 -88Z', '#fff', 0.9), r.glazz(-24, -8, 5, '#fff', 0.6), r.ln('M-3 3Q-9 8 -14 6', 1.3), ...r.dva((s) => [r.ln(`M-108 ${s * 20}L-124 ${s * 44}`, 1.2, '#1f6fae'), r.ln(`M-108 ${s * 12}L-120 ${s * 26}`, 1.2, '#1f6fae')])],
  'ryba-raduga': (r) => [...cheshuya(r, ['#ffcf4d', '#ff8fb0', '#8fd6f2', '#a8dd8f']), r.ln('M-36 -30Q-28 0 -36 30', 1.4), r.glazz(-22, -6, 5, '#fff', 0.6), r.ln('M-3 3Q-8 7 -13 5', 1.3)],
  babochka: (r) => krylya(r, ['#ffd95c', '#fff3b8', '#e8508a']),
  'babochka-sinyaya': (r) => krylya(r, ['#bfe6fb', '#ffffff', '#2f6fd0']),
  kit: (r) => [r.pt('M-68 0L-68 -13Q-36 -14 0 -9Q30 -5 52 0Z', '#e3f2fb'), ...[-58, -46, -34, -22, -10, 2].map((x) => r.ln(`M${x} 0L${x + 2} ${-9 + (x + 58) * 0.05}`, 0.9, '#8fbfdc')), r.ln('M-68 -17Q-54 -15 -44 -21', 1.4), r.glaz(-41, -29, 4), r.ov(-34, -21.5, 4, 2.6, '#ffb3c1', 0, 0)],
  kosatka: (r) => [r.pt('M-68 0L-68 -16Q-40 -17 -20 -10Q6 -8 16 -14Q24 -6 40 0Z', '#fff'), r.ov(-38, -33, 9, 5, '#fff', -18), r.glaz(-50, -26, 3), r.ln('M-68 -19Q-58 -17 -50 -19', 1.2, '#fff'), r.pt('M2 -40Q14 -36 20 -26Q8 -28 -4 -30Z', '#aab4bf', 0)],
  lebed: (r) => [r.pt('M-14 -56L14 -56L0 -40Z', '#ff8b2e'), r.chern(-3.4, -62, 1.7), r.chern(3.4, -62, 1.7)].map((q) => ({ ...q, chast: 'golova' })),
};
function krylya(r, [a, b, kaim]) {
  const pyatno = (x, y, rad, c1, c2) => [r.kr(x, y, rad, c1), r.kr(x, y, rad * 0.5, c2, 0.6)];
  return [...r.dva((s) => [r.pt(`M${s * 100} 0L${s * 84} 0Q${s * 80} 10 ${s * 90} 10Z`, kaim, 0.6), ...pyatno(s * 59, 14, 10.5, a, b), ...pyatno(s * 34, 9.5, 6.5, b, a), r.kr(s * 77, 7, 4.2, b, 0.7), ...pyatno(s * 42, 45, 10.5, a, b), ...pyatno(s * 23, 28, 5.6, b, a), r.kr(s * 43.5, 65, 5, b, 0.7), r.kr(s * 43.5, 77, 3, b, 0.7)]),
    r.pt('M0 3Q5.500 3 5 16Q5.500 46 0 63Q-5.500 46 -5 16Q-5.500 3 0 3Z', '#4a3a45', 0.8), ...r.dva((s) => r.el(`<circle cx="${s * 2.2}" cy="13" r="1.100" fill="#fff"/>`, s * 2.2 - 1, 12, s * 2.2 + 1, 14))];
}

/* ---------- Стаканчик, закладки, ёлка ---------- */
const STAKAN = {
  'stakanchik-arbuz': (r) => [r.pt('M-42 -21L42 -21L42 5L-42 5Z', '#57b560', 0.8), r.pt('M-42 -21L42 -21L42 -17L-42 -17Z', '#e9f7d8', 0.6), ...[[-26, -47], [-9, -50], [9, -45], [27, -49], [-18, -33], [0, -35], [18, -31]].map(([x, y], i) => r.pt(`M${x} ${y - 4}Q${x + 3.4} ${y + 1} ${x} ${y + 2.4}Q${x - 3.4} ${y + 1} ${x} ${y - 4}Z`, CHERN, i ? 0 : 0))],
  'stakanchik-goroshek': (r) => [...[-52, -40, -28, -16, -4].flatMap((y, i) => Array.from({ length: 7 }, (_, j) => r.kr((j - 3) * 13 + (i % 2 ? 6.5 : 0), y, 3, ['#fff', '#ffe27a'][(i + j) % 2], 0))), r.pt('M-22 -40Q-22 -43 -19 -43L19 -43Q22 -43 22 -40L22 -28Q22 -25 19 -25L-19 -25Q-22 -25 -22 -28Z', '#fff', 0.9), r.ln('M-16 -30L16 -30', 0.6, '#999')],
};
const cherta = (r, c, w = 1) => r.ln('M-50 -50L50 -50', w, c);
export const ZAKLADKI = {
  lisa: { name: 'Лиса', fon: '#f58a3c', r: (r) => [r.pt('M0 0L50 -50Q30 -48 22 -34Q12 -24 0 -18Q-12 -24 -22 -34Q-30 -48 -50 -50Z', '#fff'), ...r.dva((s) => r.glaz(s * 14, -38, 4)), r.chern(0, -7, 5, 4.2)] },
  kotik: { name: 'Котик', fon: '#f7b04a', r: (r) => [r.pt('M-3 -50L3 -50L0 -40Z', '#d9731f', 0), ...r.dva((s) => [r.pt(zub(s, 7, -50, 5, 8), '#d9731f', 0), r.glazz(s * 17, -36, 5, '#a8d977', 0.5)]), r.pt('M-3.600 -27Q0 -29 3.600 -27Q2 -23 0 -22.500Q-2 -23 -3.600 -27Z', '#e8637f'), r.ln('M0 -22.500L0 -19M-7 -17Q-3 -14 0 -19Q3 -14 7 -17', 1), ...r.dva((s) => r.ln(`M${s * 11} -23L${s * 24} -26`, 0.8))] },
  arbuz: { name: 'Арбуз', fon: '#ef5a5f', r: (r) => [r.pt('M-50 -50L50 -50L43.500 -43.500L-43.500 -43.500Z', '#4fae5a', 0.8), r.pt('M-43.500 -43.500L43.500 -43.500L40.500 -40.500L-40.500 -40.500Z', '#eaf8d6', 0.6), ...[[-22, -33], [-7, -34], [8, -33], [23, -34], [-13, -23], [3, -24], [14, -21], [0, -13]].map(([x, y]) => r.pt(`M${x} ${y - 3}Q${x + 2.6} ${y + 1} ${x} ${y + 2}Q${x - 2.6} ${y + 1} ${x} ${y - 3}Z`, CHERN, 0))] },
  pitstsa: { name: 'Пицца', fon: '#ffd15c', r: (r) => [r.pt('M-50 -50L50 -50L42 -42Q36 -39 30 -42Q22 -38 14 -42Q6 -38 -2 -42Q-10 -38 -18 -42Q-26 -38 -34 -42Q-38 -40 -42 -42Z', '#d08a45'), ...[[-15, -32, 6], [11, -30, 6.4], [-1, -16, 5]].map(([x, y, k]) => r.kr(x, y, k, '#e2574c')), ...[[0, -35], [-7, -22], [22, -34], [6, -20]].map(([x, y]) => r.ov(x, y, 3, 1.6, '#5aa650', 30, 0.6))] },
  klubnika: { name: 'Клубника', fon: '#ec4a5d', r: (r) => [r.pt('M-50 -50L50 -50L40 -40L30 -45L20 -35L10 -45L0 -34L-10 -45L-20 -35L-30 -45L-40 -40Z', '#57b560'), ...[[-24, -31], [-8, -29], [9, -28], [25, -31], [-14, -19], [1, -18], [14, -18], [0, -8]].map(([x, y]) => r.ov(x, y, 1.4, 2.4, '#ffe9a8', 0, 0.5))] },
  sova: { name: 'Сова', fon: '#b98455', r: (r) => [...r.dva((s) => r.glazz(s * 13, -36, 10, '#fff', 0.5)), r.pt('M-5 -29Q0 -32 5 -29L0 -18Z', '#ffb83d'), r.ln('M-7 -13L-3.500 -9L0 -13L3.500 -9L7 -13', 1.1, '#f0dcc0'), cherta(r, '#8b5c34', 2.4)] },
  monstr: { name: 'Зелёный монстр', fon: '#7ccf6b', r: (r) => [...Array.from({ length: 9 }, (_, i) => r.pt(`M${-45 + i * 10} -50L${-35 + i * 10} -50L${-40 + i * 10} -42Z`, '#fff', 0.7)), r.glazz(0, -30, 10, '#fff', 0.5), r.kr(-22, -35, 2.4, '#4f9e45', 0), r.kr(21, -32, 3, '#4f9e45', 0), r.kr(12, -16, 2, '#4f9e45', 0), r.kr(-10, -14, 2.4, '#4f9e45', 0)] },
  strashilka: { name: 'Фиолетовый монстр', fon: '#a583e0', r: (r) => [...Array.from({ length: 5 }, (_, i) => r.pt(`M${-40 + i * 16} -50L${-24 + i * 16} -50L${-32 + i * 16} -40Z`, '#fff', 0.7)), ...r.dva((s) => r.glazz(s * 11, -29, 7.4, '#ffe27a', 0.5)), r.ln('M-6 -14Q0 -9 6 -14', 1.4)] },
};
const IGRUSHKI = ['#e5484d', '#ffd23f', '#4aa8e8', '#ff9f3b', '#ff8fb0'];
const yolochnoe = (r, n) => [r.ln(`M-${28 + n * 3} 48Q0 66 ${28 + n * 3} 48`, 1.6, '#ffe9a8'), r.ln('M-74 88Q0 108 74 88', 1.6, '#ffe9a8'), ...[[-16, 40], [15, 36], [-38, 74], [0, 78], [37, 73], [-62, 90], [62, 90]].map(([x, y], i) => r.kr(x, y, 5.6, IGRUSHKI[(i + n) % 5], 0.8))];
const lepestki = (r) => [r.ln('M0 -84Q-7 -50 0 -14M-10 -60Q-13 -40 -9 -22M10 -60Q13 -40 9 -22', 1.2, '#b8283f'), ...r.dva((s) => r.ln(`M${s * 42} -66Q${s * 38} -44 ${s * 26} -26`, 1.2, '#b8283f'))];

/* ---------- Список ---------- */
const [ED, H] = [{ k: D / 100, x0: 0, y0: 0 }, A / 200];
/** Каждая фигурка: схема, имя, цвета бумаги, рисунок. par — фигурки с тем же складыванием. */
export const FIGURKI = {
  sobaka: { shema: 'sobaka', name: 'Собака', fon: '#d98a4a', vn: '#fff4e8' }, dalmatin: { shema: 'sobaka', name: 'Далматинец', fon: '#ffffff', vn: '#eef0f3' }, porosyonok: { shema: 'sobaka', name: 'Поросёнок', fon: '#fbb8c8', vn: '#fff2f5' },
  kotik: { shema: 'kotik', name: 'Рыжий котик', fon: '#f7a64a', vn: '#fff3e2' }, 'kotik-seryy': { shema: 'kotik', name: 'Серый котик', fon: '#a9b6c2', vn: '#f3f6f8' }, tigr: { shema: 'kotik', name: 'Тигр', fon: '#f99a33', vn: '#fff3e2' },
  mishka: { shema: 'mishka', name: 'Медведь', fon: '#a86f42', vn: '#fbeedd' }, panda: { shema: 'mishka', name: 'Панда', fon: '#ffffff', vn: '#eef0f3' }, koala: { shema: 'mishka', name: 'Коала', fon: '#b4bcc6', vn: '#f3f5f7' }, lyagushonok: { shema: 'mishka', name: 'Лягушонок', fon: '#79c850', vn: '#eef8e4', lyagushka: true },
  lisa: { shema: 'lisa', name: 'Лиса', fon: '#f58435', vn: '#fff1e6' }, volk: { shema: 'lisa', name: 'Волк', fon: '#8f9ba8', vn: '#eef1f4' }, pesets: { shema: 'lisa', name: 'Песец', fon: '#f4f8fb', vn: '#dfe8f0' },
  zayac: { shema: 'zayac', name: 'Заяц', fon: '#ccd3db', vn: '#f5f7f9' }, 'zayac-rozovyy': { shema: 'zayac', name: 'Розовый зайка', fon: '#ffc4d2', vn: '#fff4f7' },
  pingvin: { shema: 'pingvin', name: 'Пингвин', fon: '#3f4c60', vn: '#ffffff' }, sova: { shema: 'pingvin', name: 'Сова', fon: '#a8713f', vn: '#fdf1dd' },
  ryba: { shema: 'ryba', name: 'Рыбка полосатая', fon: '#3f9fe0', vn: '#e6f4fd', ed: 'nos' }, 'ryba-raduga': { shema: 'ryba', name: 'Рыбка радужная', fon: '#ffa95c', vn: '#fff1e3', ed: 'nos' },
  kit: { shema: 'kit', name: 'Кит', fon: '#4f9fdc', vn: '#e6f3fc', obe: true }, kosatka: { shema: 'kit', name: 'Косатка', fon: '#333b46', vn: '#eef1f4', obe: true },
  babochka: { shema: 'babochka', name: 'Бабочка розовая', fon: '#f583ae', vn: '#fff0f5', ed: 'krylya' }, 'babochka-sinyaya': { shema: 'babochka', name: 'Бабочка синяя', fon: '#5fa8ee', vn: '#eaf4fe', ed: 'krylya' },
  lebed: { shema: 'lebed', name: 'Лебедь', fon: '#ffffff', vn: '#eef4f9', obe: true },
  'stakanchik-arbuz': { shema: 'stakanchik', name: 'Стаканчик-арбуз', fon: '#f0565c', vn: '#ffecec' }, 'stakanchik-goroshek': { shema: 'stakanchik', name: 'Стаканчик в горошек', fon: '#5bbfc9', vn: '#ecf9fa' },
};
const gotovye = {}; export const mod = (id) => (gotovye[id] ??= O[id]());
const RIS = { ...MORDY, ...RISUNKI, ...STAKAN };
export const okras = (id, m) => {
  const q = FIGURKI[id]; const st = mod(q.shema).st; const [, y1, x2, y2] = kray(st);
  const ed = q.ed === 'nos' ? { k: H, x0: x2, y0: (y1 + y2) / 2 } : q.ed === 'krylya' ? { k: H, x0: (kray(st)[0] + x2) / 2, y0: y1 } : ED;
  return { fon: m === C ? q.fon : '#fff', vnutri: m === C ? q.vn : '#fff', list: RIS[id](ruka(m)), obe: q.obe, ed };
};
export const okrasZakladki = (id, m) => ({ fon: m === C ? ZAKLADKI[id].fon : '#fff', vnutri: '#fff', list: ZAKLADKI[id].r(ruka(m)), ed: { k: ZAK / Math.SQRT2 / 100, x0: 0, y0: 0 } });
export const okrasTyulpana = (m) => ({ fon: m === C ? '#ee4b62' : '#fff', vnutri: '#fdeaee', list: lepestki(ruka(m)), ed: { k: TY / Math.SQRT2 / 100, x0: 0, y0: 0 } });
export const okrasYolki = (m, n) => ({ fon: m === C ? '#3f9d5f' : '#fff', vnutri: '#e6f5ea', list: yolochnoe(ruka(m), n), ed: { k: YOLKI[0] / 200, x0: YOLKI[0] / 2, y0: YOLKI[0] / 2 } });

/* ---------- Готовые картинки, где бумагу расправляют ---------- */
const OBV = `stroke="${CHERN}" stroke-width=".85" stroke-linejoin="round"`;
const poPutu = (p) => `M${p.map((q) => q.map(f).join(' ')).join('L')}Z`;
/** Лебедь: туловище положили набок, шею и голову подняли. */
const lebedVid = (m) => {
  const st = mod('lebed').st; const c = m === C; const rad = (a) => (a * Math.PI) / 180; const pov = ([x, y], [a, b], u) => { const [s, k] = [Math.sin(rad(u)), Math.cos(rad(u))]; return [a + (x - a) * k - (y - b) * s, b + (x - a) * s + (y - b) * k]; };
  const zn = Math.sign(st[0].p.reduce((s, [x]) => s + x, 0)) || 1; const isk = ([x, y]) => [-y, -Math.abs(x) * (zn ? 1 : 1)]; // хвост вправо, сгиб внизу
  const [osn, sheya, golova] = [[0, 0], [-0.04 * D, 0], [0.68 * D, 0]]; const vid = { telo: (p) => pov(p, osn, 8), sheya: (p) => pov(pov(p, sheya, -88), osn, 8), golova: (p) => { const g = pov(p, golova, 58); return pov(pov(g, sheya, -88), osn, 8); } };
  const gr = ['telo', 'sheya', 'golova'].map((ch) => st.filter((q) => (q.chast ?? 'telo') === ch).map((q) => ({ p: q.p.map((v) => vid[ch](isk(v))), lic: q.lic, ch })));
  const v = gr.flat().flatMap((q) => q.p); const [x1, x2, y1, y2] = [Math.min(...v.map((q) => q[0])), Math.max(...v.map((q) => q[0])), Math.min(...v.map((q) => q[1])), Math.max(...v.map((q) => q[1]))]; const k = Math.min(82 / (x2 - x1), 82 / (y2 - y1)); const na = ([x, y]) => [50 + (x - (x1 + x2) / 2) * k, 50 + (y - (y1 + y2) / 2) * k];
  const cherez = (y) => na(vid.golova(isk([0, y * D]))); const klyuv = [[0, -0.44], [0.026, -0.56], [0, -0.56]].map(([x, y]) => na(vid.golova(isk([x * D, y * D])))); const glaz = na(vid.golova(isk([0.026 * D, -0.625 * D])));
  return gr.flat().map((q) => `<path d="${poPutu(q.p.map(na))}" fill="${c ? (q.lic ? '#fff' : '#e4eef6') : '#fff'}" ${OBV}/>`).join('') + `<path d="${poPutu(klyuv)}" fill="${c ? '#ff8b2e' : '#fff'}" ${OBV}/><circle cx="${f(glaz[0])}" cy="${f(glaz[1])}" r="1.300" fill="${CHERN}"/>` + (cherez ? '' : '');
};
const stakanVid = (id, m) => { const st = mod('stakanchik').st; const q = okras(id, m); const { k, na } = O.vmestit(st, { pole: 74, cy: 54 }); const [x1, y1] = na([-0.4142 * D, -0.5858 * D]); const [x2] = na([0.4142 * D, 0]); return `<ellipse cx="50" cy="${f(y1)}" rx="${f((x2 - x1) / 2)}" ry="7.500" fill="${m === C ? q.vnutri : '#fff'}" ${OBV}/><ellipse cx="50" cy="${f(y1 + 0.8)}" rx="${f((x2 - x1) / 2 - 1.5)}" ry="5.800" fill="${m === C ? '#1d2f42' : '#fff'}" opacity=".14"/>` + `<g clip-path="url(#st${id}${m})">${figurka(st, q, { pole: 74, cy: 54, m })}</g><clipPath id="st${id}${m}"><path d="M0 ${f(y1)}A${f((x2 - x1) / 2)} 7.500 0 0 0 100 ${f(y1)}V100H0Z"/></clipPath>`.replace(`M0 ${f(y1)}A${f((x2 - x1) / 2)} 7.500 0 0 0 100 ${f(y1)}`, `M0 ${f(y1)}H${f(x1)}A${f((x2 - x1) / 2)} 7.500 0 0 0 ${f(x2)} ${f(y1)}H100`) + `<path d="M${f(x1)} ${f(y1)}A${f((x2 - x1) / 2)} 7.500 0 0 0 ${f(x2)} ${f(y1)}" fill="none" ${OBV}/>` + (k ? '' : ''); };
const TSV = (inner, x, y, w) => `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(w)}" viewBox="0 0 100 100">${inner}</svg>`;
const tyulpanVid = (m) => { const c = m === C; const z = c ? ['#6cc073', '#4fa65a'] : ['#fff', '#fff']; const l = (a, col) => `<path d="M50 91L61 91L50 36Z" fill="${col}" ${OBV} transform="rotate(${a} 50 91)"/>`; return `<path d="M50 91L39 91L50 40Z" fill="${z[1]}" ${OBV} transform="rotate(-22 50 91)"/>${l(1, z[0])}${TSV(figurka(mod('tyulpan').st, okrasTyulpana(m), { pole: 96, m }), 21, -3, 58)}`; };
const yolkaVid = (m) => { const c = m === C; const yarus = (n, w, y) => TSV(figurka(mod('yolka').st, okrasYolki(m, n), { pole: 100, cy: 50, m, lw: 85 / w }), 50 - w / 2, y - w / 4, w); return `<path d="M45 84H55V95H45Z" fill="${c ? '#9b6a42' : '#fff'}" ${OBV}/>${yarus(0, 82, 46)}${yarus(1, 68, 28)}${yarus(2, 54, 12)}<path d="M50 3.500L52.400 9L58.300 9.500L53.800 13.400L55.200 19.200L50 16.100L44.800 19.200L46.200 13.400L41.700 9.500L47.600 9Z" fill="${c ? '#ffd23f' : '#fff'}" ${OBV}/>`; };
/** Готовая фигурка картинкой 100 × 100. */
export const vid = (id, m = C) => (id === 'lebed' ? lebedVid(m) : id.startsWith('stakanchik') ? stakanVid(id, m) : id === 'tyulpan' ? tyulpanVid(m) : id === 'yolka' ? yolkaVid(m) : figurka(mod(FIGURKI[id].shema).st, okras(id, m), { m }));
export const vidZakladki = (id, m = C, dop = {}) => figurka(mod('zakladka').st, okrasZakladki(id, m), { m, ...dop });

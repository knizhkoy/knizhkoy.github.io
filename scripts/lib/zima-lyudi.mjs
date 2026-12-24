// Дети в зимней одежде: голова, шапка, куртка, рукава, ботинки, коньки, лыжи. Позу задают точки. Поле рисунка 100 × 100.
import { cvet, G, glaz, krug, kudri, lin, na, oval, para, perenos, pod, pr, truba } from './poetapno.mjs';

export const [KOZHA, BEL, KRAS, SIN, TSIN, ZHEL, ZEL, FIOL, ORANZH, BIR, ROZ, SER, SSER, KOR, SKOR, TEMN, SNEG, TEN, LED] = ['#ffdcc0', '#fff', '#e0354a', '#4a86c8', '#3f4f7d', '#ffcf3d', '#6bb36b', '#9a7fc8', '#ff9a3c', '#45b5b0', '#ff8fab', '#9aa6b2', '#d5dde5', '#8a5a3c', '#d9a066', '#444b57', '#f6fbff', '#d3e4f4', '#c9e8f8'];
export const [RUS, SVET, RYZH, KASHT] = ['#b07c43', '#f2cc6b', '#d9682b', '#7a4a2b'];

/** Отражение контура влево-вправо: деталь смотрит в другую сторону. */
export const zerk = (d, os = 0) => para(d, os).slice(perenos(d, 0, 0).length);
/** Деталь из своих координат на место: s = -1 — смотрит влево. */
export const mesto = (d, x, y, k = 1, ug = 0, s = 1) => perenos(s < 0 ? zerk(d) : d, x, y, k, ug);
const tochka = (x, y, k, ug) => (a, b) => { const u = (ug * Math.PI) / 180; return [x + a * k * Math.cos(u) - b * k * Math.sin(u), y + a * k * Math.sin(u) + b * k * Math.cos(u)]; };

/** Голова: krug — лицо кругом, lico — глаза, рот, щёки. dx — куда смотрит (0 — на нас), ug — наклон. */
export const golova = (x, y, k = 1, { dx = 0, ug = 0, rot = 'ulybka' } = {}) => {
  const p = (d) => perenos(d, x, y, k, ug); const q = tochka(x, y, k, ug);
  const guby = { ulybka: lin(p(`M${dx - 2.8} 4.300Q${dx} 7.400 ${dx + 2.8} 4.300`)), smeh: na(p(`M${dx - 3} 3.800H${dx + 3}Q${dx + 2.6} 8 ${dx} 8Q${dx - 2.6} 8 ${dx - 3} 3.800Z`), '#c9445a'), delo: lin(p(`M${dx - 1.8} 5.400H${dx + 1.8}`)) }[rot];
  return { krug: na(p(krug(0, 0, 10)), KOZHA), lico: [glaz(...q(dx - 3.9, 0.8), 1.4 * k), glaz(...q(dx + 3.9, 0.8), 1.4 * k), guby, cvet(p(oval(dx - 6.2, 4.2, 1.9, 1.3) + oval(dx + 6.2, 4.2, 1.9, 1.3)), '#ff9d8f')], p };
};
const OKOLYSH = 'M-11 -6.600Q0 -10.600 11 -6.600Q12.600 -5.800 12.200 -2.800Q11.800 -0.900 10.400 -1.300Q0 -5 -10.400 -1.300Q-11.800 -0.900 -12.200 -2.800Q-12.600 -5.800 -11 -6.600Z';
/** Шапки. p — перенос головы, c — цвет, c2 — отворот и помпон. */
export const SHAPKA = {
  pompon: (p, c, c2) => [na(p(kudri(0, -18, 4.2, 8)), c2), na(p('M-10.600 -4C-12 -19.500 12 -19.500 10.600 -4Q0 -8 -10.600 -4Z'), c), na(p(OKOLYSH), c2)],
  prostaya: (p, c, c2) => [na(p('M-10.600 -4C-12 -19.500 12 -19.500 10.600 -4Q0 -8 -10.600 -4Z'), c), na(p(OKOLYSH), c2)],
  ushanka: (p, c, c2) => [na(p(OKOLYSH), c2), pod(p('M-10.400 -5C-11.500 -19 11.500 -19 10.400 -5Z'), c), pod(p('M-9 -5C-14.500 -3 -15 9 -10 13.500Q-5.500 13 -6 7V-4Z') + p('M9 -5C14.500 -3 15 9 10 13.500Q5.500 13 6 7V-4Z'), c2)],
  /** Капюшон с мехом: ложится под лицо. */
  kapyushon: (p, c, c2 = '#fff4e0') => [pod(p('M0 -16.500C11 -16.500 16.500 -8 15.500 2C15 9 9 14 0 14C-9 14 -15 9 -15.500 2C-16.500 -8 -11 -16.500 0 -16.500Z'), c), pod(p(kudri(0, 0, 12.4, 15)), c2)].reverse(),
  /** Шлем: очки подняты на лоб или без них. */
  shlem: (p, c, c2) => [na(p('M-11 2.500C-15 -18 15 -18 11 2.500L8.800 2C8.600 -4.800 -8.600 -4.800 -8.800 2Z'), c), ...(c2 ? [na(p('M-7.600 -10.400Q0 -12.600 7.600 -10.400Q9.200 -9.600 8.800 -7Q8.200 -4.800 6.400 -5Q0 -6.600 -6.400 -5Q-8.200 -4.800 -8.800 -7Q-9.200 -9.600 -7.600 -10.400Z'), c2)] : []), lin(p('M-8.700 2Q-8 8.500 -3 10.500M8.700 2Q8 8.500 3 10.500'))],
};
/** Косички и хвостики из-под шапки: ложатся под голову. */
export const KOSY = {
  kosy: (p, c, c2 = KRAS) => [pod(p(truba('-9 4, -13 11, -12 19', 2.8, 1.8) + truba('9 4, 13 11, 12 19', 2.8, 1.8)), c), na(p(oval(-12.3, 17, 2.6, 1.3, 10) + oval(12.3, 17, 2.6, 1.3, -10)), c2)],
  dlinnye: (p, c) => [pod(p('M-9.500 -3C-13.500 4 -13 13 -11 17Q0 21 11 17C13 13 13.500 4 9.500 -3Z'), c)],
  /** Волосы летят назад: s = 1 — человек едет вправо. */
  hvost: (p, c, s = 1) => [pod(p(truba(`${-8 * s} 3, ${-17 * s} 3, ${-24 * s} 9`, 3.6, 1.6)), c)],
};
export const chyolka = (p, c) => na(p('M-9.300 -3.400Q-4 1 0 -2.200Q4.500 1 9.300 -3.400Q0 -7.200 -9.300 -3.400Z'), c);
/** Шарф у подбородка; konec: 'vniz' | 'nazad' (летит назад) | ''. */
export const sharf = (p, c, konec = 'vniz', s = 1) => [konec === 'nazad' ? na(p(s > 0 ? 'M-5 10C-12 7 -17 12 -24 8L-25 14C-18 18 -12 14 -5 16Z' : 'M5 10C12 7 17 12 24 8L25 14C18 18 12 14 5 16Z'), c) : konec ? na(p(s > 0 ? 'M2.500 11L8.500 10.500L10 25L3.500 25.500Z' : 'M-2.500 11L-8.500 10.500L-10 25L-3.500 25.500Z'), c) : null, na(p('M-8 7.200Q0 13.600 8 7.200Q11.600 10.500 8.600 14Q0 18.800 -8.600 14Q-11.600 10.500 -8 7.200Z'), c)].filter(Boolean);
/** Куртка: от шеи к поясу, a и b — половина ширины вверху и внизу. */
export const kurtka = (x1, y1, x2, y2, a = 8, b = 11) => {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1; const [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l]; const [nx, ny] = [-uy, ux];
  const q = (u, w, ugol = false) => [x1 + ux * l * u + nx * w, y1 + uy * l * u + ny * w, ugol];
  return G([q(-0.08, 0), q(0.02, a * 0.86), q(0.5, (a + b) * 0.52), q(1, b, true), q(1.03, 0), q(1, -b, true), q(0.5, -(a + b) * 0.52), q(0.02, -a * 0.86)]);
};
/** Рукав и варежка: точки от плеча к кисти. kuda — na (ближняя рука) или pod (дальняя). */
export const ruka = (s, c, cv = KRAS, kuda = na, a = 4.9, b = 4.2, r = 4.4) => {
  const p = s.split(',').map((q) => q.trim().split(/\s+/).map(Number)); const [[x0, y0], [x, y]] = p.slice(-2); const l = Math.hypot(x - x0, y - y0) || 1;
  const kist = [x + ((x - x0) / l) * r * 0.85, y + ((y - y0) / l) * r * 0.85]; const vse = [kuda(truba(s, a, b), c), kuda(krug(...kist, r), cv)]; return kuda === pod ? vse.reverse() : vse;
};
export const noga = (s, c, kuda = pod, a = 5.6, b = 5) => kuda(truba(s, a, b), c);
const BOTINOK = 'M-4.800 -2.500H4.800V3.200C7.600 3.600 10.800 4.600 10.800 7.200V9H-5Z';
export const botinok = (x, y, c = TEMN, { ug = 0, s = 1, k = 1, kuda = na } = {}) => kuda(mesto(BOTINOK, x, y, k, ug, s), c);
/** Конёк: ботинок и лезвие. */
export const konyok = (x, y, c = BEL, { ug = 0, s = 1, k = 1, kuda = na, dlina = 0 } = {}) => { const vse = [kuda(mesto(`M-3 8.500H-0.500V13H-3ZM6 8.500H8.500V13H6Z`, x, y, k, ug, s), SER), kuda(mesto(`M-7 12.300H${9.5 + dlina}Q${12 + dlina} 12.200 ${12.8 + dlina} 9.800L${14.4 + dlina} 10.400Q${13.4 + dlina} 14.200 ${10 + dlina} 14.200H-7Z`, x, y, k, ug, s), SSER), kuda(mesto(BOTINOK, x, y, k, ug, s), c)]; return vse; };
/** Лыжа: x, y — где пятка лыжи, dl — длина, носок загнут вверх. */
export const lyzha = (x, y, dl, c, { ug = 0, s = 1, kuda = na, t = 2.6 } = {}) => kuda(mesto(`M0 0H${dl - 9}Q${dl - 3} 0 ${dl - 0.6} -5.600L${dl + 1.6} -4.600Q${dl - 1} ${t} ${dl - 8} ${t}H0Q-1.300 ${t / 2} 0 0Z`, x, y, 1, ug, s), c);
/** Палка: от руки к снегу, внизу колечко. */
export const palka = (x1, y1, x2, y2, kuda = na) => { const [dx, dy] = [x2 - x1, y2 - y1]; const l = Math.hypot(dx, dy); const ug = (Math.atan2(dy, dx) * 180) / Math.PI; return [kuda(truba(`${x1} ${y1}, ${x2} ${y2}`, 0.9), SER), kuda(oval(x2 - (dx / l) * 4.5, y2 - (dy / l) * 4.5, 1.2, 3.4, ug), TEMN)]; };
/** Санки сбоку: x — левый край, y — снег, dl — длина сиденья, h — его высота. */
export const sanki = (x, y, dl, c = SKOR, kuda = pod, h = 16) => [kuda(pr(x + dl * 0.14, y - h + 4, 3.6, h - 5) + pr(x + dl * 0.72, y - h + 4, 3.6, h - 5), KOR), kuda(truba(`${x - 4} ${y - 1.5}, ${x + dl * 0.5} ${y - 1.5}, ${x + dl + 2} ${y - 1.5}, ${x + dl + 13} ${y - 7}, ${x + dl + 11} ${y - 17}`, 1.8), KRAS), kuda(pr(x, y - h, dl, 5, 2), c)];
export const snezhinka = (x, y, r, c = '#7fb4e6') => lin([0, 60, 120].map((u) => { const a = (u * Math.PI) / 180; const [cx, cy] = [Math.cos(a), Math.sin(a)]; const q = (d, w) => `${(x + cx * d - cy * w).toFixed(1)} ${(y + cy * d + cx * w).toFixed(1)}`; const g = [1, -1].map((z) => `M${q(z * r * 0.5, 0)}L${q(z * r * 0.82, r * 0.26)}M${q(z * r * 0.5, 0)}L${q(z * r * 0.82, -r * 0.26)}`).join(''); return `M${q(-r, 0)}L${q(r, 0)}${r > 5 ? g : ''}`; }).join(''), c);
/** Лоб в шлеме уже занят очками, поэтому шарфа и чёлки у спортсменов нет. */
export const ochki = (p, c = '#7fc4f0', dx = 0) => [na(p(`M${dx - 7.6} -2.600Q${dx} -4.400 ${dx + 7.6} -2.600Q${dx + 9} -1.800 ${dx + 8.6} 1Q${dx + 7.6} 3.800 ${dx + 4.6} 3.600Q${dx} 1.600 ${dx - 4.6} 3.600Q${dx - 7.6} 3.800 ${dx - 8.6} 1Q${dx - 9} -1.800 ${dx - 7.6} -2.600Z`), c)];

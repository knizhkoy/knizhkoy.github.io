// Фонарик из бумаги: из одного листа с жёлтой серединкой, маленькие на ёлку, китайские, со светодиодной свечой внутри, плоские для аппликации.
import { L, P, sheet, text } from './listy.mjs';
import { f, figura, gladko, krug, krugT, put, skruglit, vpisat, zvezdaT } from './kontury.mjs';
import { bant, cv, klip, nozhnicy, o, serdce, snezhok, zvyozdochka } from './ukrasheniya.mjs';
import { at, det, kak, lin, okrugl, sgib } from './podelki.mjs';
import { smesh } from './prostranstvo.mjs';
import { risovannaya } from './risovannye.mjs';
import { elka } from './girlyandy.mjs';
import { lapa } from './igrushki.mjs';

const [C, B, K] = ['cvet', 'chb', 'kontur'];
const [KR, ZE, SI, ZH, OR, RO, FI, GO, BE] = ['#e5484d', '#4bab78', '#3f86c9', '#ffd23f', '#ff9f3b', '#ff8fb0', '#9a7be0', '#7cc4ee', '#ffffff'];
const [KREM, LED, ZOL, NOCH, SAL, SVET] = ['#fff4dc', '#eaf3fb', '#f2c14e', '#2b4a78', '#9ccf76', '#ffe27a'];
const F = (m) => `<rect width="100" height="100" fill="${m === C ? LED : '#fff'}"/>`;
const po = (c, i) => (Array.isArray(c) ? c[i % c.length] : c);
const ryad = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const poly = (p, c, m, lw) => det(put(p), c, m, lw);

/* ---------- Знаки узора: (x, y, размер, цвет, режим, линия) ---------- */
const cvetok = (x, y, r, c, m, lw) => ryad(5, (i) => { const a = ((i * 72 - 90) * Math.PI) / 180; return det(krug(f(x + r * 0.58 * Math.cos(a)), f(y + r * 0.58 * Math.sin(a)), f(r * 0.44)), c, m, lw); }) + det(krug(x, y, f(r * 0.34)), ZH, m, lw);
const uzel = (x, y, r, c, m, lw) => det(krug(x, y, r), c, m, lw) + poly([[x, y - r * 0.74], [x + r * 0.74, y], [x, y + r * 0.74], [x - r * 0.74, y]], ZOL, m, lw) + det(krug(x, y, f(r * 0.24)), c, m, lw);
const ZNAK = { sneg: snezhok, zvezda: zvyozdochka, serdce, cvetok, uzel, elka: (x, y, r, c, m, lw) => elka(x, y, r * 1.12, m, lw, c), tochka: (x, y, r, c, m, lw) => det(krug(x, y, f(r * 0.55)), c, m, lw) };
const medalka = (x, y, r, m, lw) => det(krug(x, y, r), ZOL, m, lw) + det(krug(x, y, r * 0.88), KREM, m, lw * 0.7) + vpisat(risovannaya('kozy', 'golova'), x - r * 0.72, y - r * 0.72, r * 1.44, r * 1.44, m, lw * 0.6);
const OGON = gladko([[0, -10], [3.4, -4.4], [6, 1.6], [5, 7.6], [0, 10], [-5, 7.6], [-6, 1.6], [-3, -3]], 6);
const ogonyok = (x, y, k, m, lw) => at(x, y, det(put(OGON), OR, m, lw / k) + det(put(OGON.map(([a, b]) => [a * 0.5, b * 0.5 + 3.4])), '#fff0a8', m, lw / k), 0, k);

/* ---------- Наряды: кайма, знак на ней, цвета полосок ---------- */
export const NARYADY = {
  yolochki: { kaj: KREM, u: 'elka', c2: ZE, pol: [KR, ZE], p: BE },
  snezhinki: { kaj: NOCH, u: 'sneg', c2: BE, pol: [SI, GO], p: BE },
  kozochka: { kaj: KREM, u: 'zvezda', c2: KR, pol: [KR, ZH], p: BE },
  zvyozdy: { kaj: '#2b5f9e', u: 'zvezda', c2: ZH, pol: [NOCH, FI], p: ZH },
  raduga: { kaj: BE, u: 'tochka', c2: [KR, OR, ZH, SAL, GO, SI, FI, RO], pol: [KR, OR, ZH, SAL, GO, SI, FI, RO], p: BE },
  cvety: { kaj: '#f3fbe9', u: 'cvetok', c2: RO, pol: [RO, SAL], p: BE },
  kitay: { kaj: ZOL, u: 'uzel', c2: KR, pol: [KR], p: ZOL },
};
const PUSTOY = { kaj: BE, pol: [BE] };

/* ---------- Лист: корпус 264 × 150 мм, кайма 24, полоски 102 ---------- */
const W = 264;
const klejT = (x, y) => text('клей', 0, 0, 3.2, 's', ` transform="translate(${x} ${y}) rotate(90)"`);
const korpus = (q, m, n) => {
  const w = W / n;
  const kajma = (y) => `<path d="M0 ${y}H${W}V${y + 24}H0Z" fill="${cv(m, q.kaj)}"/>` + (q.u ? ryad(12, (i) => ZNAK[q.u](11 + i * 22, y + 12, 7.6, po(q.c2, i), m, 0.45)) : '') + lin(`M0 ${y}H${W}V${y + 24}H0Z`, 0.5) + det(`M${W} ${y}l10 3V${y + 21}l-10 3Z`, BE, m, 0.4) + klejT(W + 5.6, y + 12);
  return ryad(n, (i) => det(`M${f(i * w)} 24h${f(w)}v102h${f(-w)}Z`, po(q.pol, i), m, 0.45) + (m === C && q.p ? [38, 52, 66, 84, 98, 112].map((y) => `<circle cx="${f((i + 0.5) * w)}" cy="${y}" r="2" fill="${q.p}"/>`).join('') : '')) + kajma(0) + kajma(126) + `<path d="M0 75H${W}" fill="none" stroke="#222" stroke-width=".7" stroke-dasharray="3 2.2"/>` + text('сгиб', W + 7, 76.2, 3.4, 's') + lin(`M0 0H${W}V150H0Z`, 0.7);
};
const ruchkaL = (q, m) => det(okrugl(0, 0, 200, 14, 3), po(q.pol, 0), m, 0.6) + (m === C && q.p ? ryad(19, (i) => `<circle cx="${10 + i * 10}" cy="7" r="2" fill="${q.p}"/>`) : '') + text('ручка', 213, 8.6, 4.2, 's');
const list1 = (q, m, n) => sheet(L, at(11, 9, korpus(q, m, n)) + at(11, 165, ruchkaL(q, m)) + kak(m === K ? ['Напечатайте эту страницу на красной, синей или зелёной бумаге, вторую на жёлтой.', 'Согните лист по пунктиру линиями наружу и разрежьте от сгиба до каймы. Разверните.'] : ['Согните лист по пунктиру рисунком наружу и разрежьте от сгиба по линиям до каймы. Разверните.', 'Вторая страница: жёлтая серединка, на неё фонарик и клеится.'], 11, 190, 4.3, 7));
const bahroma = (w, h, m) => det(`M0 0H${w}V${h}H0Z`, KR, m, 0.5) + det(`M0 0H${w}V8H0Z`, ZOL, m, 0.5) + lin(Array.from({ length: Math.round(w / 4) - 1 }, (_, i) => `M${(i + 1) * 4} 10V${h}`).join(''), 0.4);
const list2 = (m, vid, ogni = true) => sheet(L, at(11, 9, det('M0 0H262V132H0Z', ZH, m, 0.6) + (ogni ? [44, 68, 92].map((y, r) => ryad(r % 2 ? 10 : 11, (i) => ogonyok(11 + (r % 2 ? 12 : 0) + i * 24, y, 0.9, m, 0.45))).join('') : '') + det('M262 0l10 4V128l-10 4Z', BE, m, 0.4) + klejT(267.6, 66)) + kak(['1. Склейте жёлтый лист трубочкой.', '2. Оберните её листом с прорезями: верхняя кайма вровень с верхним краем.', '3. Нижнюю кайму подтяните к нижнему краю и приклейте. Полоски выгнутся.', { kitay: '4. Приклейте ручку. Бахрому нарежьте, скрутите и подвесьте снизу.', kozochka: '4. Приклейте ручку. Козочек две: одну спереди, другую сзади.' }[vid] ?? '4. Приклейте ручку. Выйдет фонарик 13 см высотой.'], 11, 155, 4.6, 9.4) + (vid === 'kitay' ? at(196, 150, bahroma(84, 40, m)) + text('кисточка', 238, 196, 3.8, 's') : vid === 'kozochka' ? medalka(211, 171, 23, m, 0.7) + medalka(261, 171, 23, m, 0.7) : ''));
export const izLista = (vid, n = 24) => (m) => [list1(NARYADY[vid], m, n), list2(m, vid)];
export const izListaPustoy = (n) => [list1(PUSTOY, K, n), list2(K, '', false)];

/* ---------- Маленькие на ёлку: восемь на листе ---------- */
const OSEM = ['yolochki', 'snezhinki', 'kitay', 'zvyozdy', 'raduga', 'yolochki', 'snezhinki', 'cvety'];
const malyj = (q, m) => {
  const [n, w] = [14, 88 / 14];
  const kajma = (y) => `<path d="M0 ${y}H88V${y + 10}H0Z" fill="${cv(m, q.kaj)}"/>` + (q.u ? ryad(8, (i) => ZNAK[q.u](5.5 + i * 11, y + 5, 3.5, po(q.c2, i), m, 0.35)) : '') + lin(`M0 ${y}H88V${y + 10}H0Z`, 0.45) + det(`M88 ${y}l7 2V${y + 8}l-7 2Z`, BE, m, 0.35);
  return ryad(n, (i) => det(`M${f(i * w)} 10h${f(w)}v42h${f(-w)}Z`, po(q.pol, i), m, 0.4)) + kajma(0) + kajma(52) + sgib('M0 31H88');
};
export const osemMalyh = (m) => sheet(P, OSEM.map((v, i) => at(8 + (i % 2) * 99, 9 + Math.floor(i / 2) * 66, malyj(m === K ? PUSTOY : NARYADY[v], m))).join('') + text('Согните по пунктиру, разрежьте от сгиба до каймы, сверните трубочкой и склейте по белым краям.', 105, 279, 4, 's') + text('Прижмите сверху пальцем: полоски выгнутся. Нитку проденьте через верхнюю кайму.', 105, 285, 4, 's'));

/* ---------- Готовый фонарик: смотрим чуть сверху ---------- */
const NAKLON = 0.16;
/** Полоса вокруг оси: angle — середина, shir — полуширина в мм, prof(t) → [радиус, высота]. */
const lenta = (a, shir, prof, shagov = 16) => { const kraj = (s) => Array.from({ length: shagov + 1 }, (_, j) => { const [r, y] = prof(j / shagov); const u = a + (s * shir) / r; return [r * Math.sin(u), y + r * NAKLON * Math.cos(u)]; }); return [...kraj(-1), ...kraj(1).reverse()]; };
const obruch = (r, y1, y2, c, m, lw) => { const e = f(r * NAKLON); return det(`M${-r} ${y1}A${r} ${e} 0 0 0 ${r} ${y1}V${y2}A${r} ${e} 0 0 1 ${-r} ${y2}Z`, c, m, lw); };
const znakiVokrug = (n, r, y, sdvig, znak) => ryad(n, (i) => { const a = ((i + sdvig) / n) * 2 * Math.PI; const cos = Math.cos(a); return cos < 0.2 ? '' : `<g transform="translate(${f(r * Math.sin(a))} ${f(y + r * NAKLON * cos)}) scale(${f(cos)} 1)">${znak(i)}</g>`; });
/** Ручка-полоска дугой, повёрнута вполоборота. */
const ruchka3 = (r, y, h, sh, c, m, lw) => { const [dx, dy] = [sh * 0.72, sh * 0.11]; const osn = Array.from({ length: 25 }, (_, i) => { const s = (i / 24) * Math.PI; return [-r * 0.78 * Math.cos(s), y + 9 - (h + 9) * Math.sin(s) ** 0.8]; }); const [a, b] = [-1, 1].map((s) => osn.map(([X, Y]) => [X + (s * dx) / 2, Y + (s * dy) / 2])); return osn.slice(1).map((_, i) => `<path d="${put([a[i], a[i + 1], b[i + 1], b[i]])}" fill="${cv(m, smesh(c, i < 12 ? 0.82 : 1))}" stroke="${cv(m, smesh(c, i < 12 ? 0.82 : 1))}" stroke-width="${f(lw * 0.6)}"/>`).join('') + [a, b].map((p) => `<path d="${put(p).replace('Z', '')}" fill="none" ${o(lw)}/>`).join(''); };
const PROFIL = (r, R, y1, y2) => (t) => [r + (R - r) * (1 - Math.abs(2 * t - 1) ** 1.3), y1 + (y2 - y1) * t];
/** Единица — миллиметр: радиус каймы 42, живота 70, высота 132, над ним ручка 60. (x, y) — середина корпуса. */
export const gotov = (x, y, k, vid, m = C, { n = 24, ruchka = true, seredina = true, kist = false, lw = 0.8 } = {}) => {
  const q = vid ? NARYADY[vid] : PUSTOY;
  const [r, R, h, kj, l] = [42, 69, 66, 24, lw / k];
  const polosy = Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * 2 * Math.PI; const cos = Math.cos(a); return { cos, svg: poly(lenta(a, (Math.PI * r) / n, PROFIL(r, R, kj - h, h - kj)), m === C ? smesh(po(q.pol, i), cos > 0 ? 0.8 + 0.2 * cos : 0.55) : cos > 0 ? BE : '#e6eaef', m === C ? C : C, l * 0.8) }; }).sort((p, s) => p.cos - s.cos);
  const kajma = (y1) => obruch(r, y1, y1 + kj, q.kaj, m, l) + (q.u ? znakiVokrug(12, r, y1 + kj / 2, 0.5, (i) => ZNAK[q.u](0, 0, 8, po(q.c2, i), m, l * 0.6)) : '');
  const svet = seredina ? det(`M${-r * 0.97} ${kj - h}V${h - kj}A${r * 0.97} ${r * 0.155} 0 0 0 ${r * 0.97} ${h - kj}V${kj - h}Z`, ZH, m, l * 0.6) : '';
  const verh = `<ellipse cx="0" cy="${-h}" rx="${r}" ry="${r * NAKLON}" fill="${m === C ? (seredina ? '#d9a92a' : smesh(q.kaj, 0.6)) : '#fff'}" ${o(l)}/>`;
  return at(x, y, (kist ? kistochka(0, h + 4, 1, m, l) : '') + polosy.filter((p) => p.cos <= 0).map((p) => p.svg).join('') + svet + polosy.filter((p) => p.cos > 0).map((p) => p.svg).join('') + verh + (ruchka ? ruchka3(r, -h, 60, 15, po(q.pol, 0), m, l) : '') + kajma(-h) + kajma(h - kj) + (vid === 'kozochka' ? medalka(0, 10, 25, m, l) : ''), 0, k);
};
const kistochka = (x, y, k, m, lw) => at(x, y, lin('M0 -8V4', lw) + det(krug(0, 6, 5), ZOL, m, lw) + det('M-6 11H6L9 40Q0 44 -9 40Z', KR, m, lw) + det('M-7 11H7V17H-7Z', ZOL, m, lw) + lin('M-3.5 18L-5 40M0 18V41M3.5 18L5 40', lw * 0.6), 0, k);

/* ---------- Китайский круглый: двенадцать полосок между двумя кругами ---------- */
const POLK = 186;
export const izKrugov = (m) => sheet(P, ryad(12, (i) => at(12, 8 + i * 13.2, det(okrugl(0, 0, POLK, 12, 2), i % 2 ? '#c93a40' : KR, m, 0.6) + ryad(7, (j) => ZNAK.tochka(33 + j * 20, 6, 5.4, ZOL, m, 0.4)) + ryad(6, (j) => poly([[43 + j * 20, 2.6], [46.4 + j * 20, 6], [43 + j * 20, 9.4], [39.6 + j * 20, 6]], ZOL, m, 0.4)) + [0, 174].map((x) => `<path d="${okrugl(x + 0.3, 0.3, 11.4, 11.4, 1.8)}" fill="#fff"/>` + text('клей', x + 6, 7.2, 3.4, 's')).join('') + sgib('M12 0V12M174 0V12') + lin(okrugl(0, 0, POLK, 12, 2), 0.6)))
  + at(36, 190.5, det(krug(0, 0, 23), ZOL, m, 0.7) + uzel(0, 0, 13, KR, m, 0.5)) + at(88, 190.5, det(krug(0, 0, 23), ZOL, m, 0.7) + det(krug(0, 0, 19), KREM, m, 0.5) + vpisat(risovannaya('kozy', 'golova'), -15, -15, 30, 30, m, 0.4)) + text('верх', 36, 218, 3.6, 's') + text('низ', 88, 218, 3.6, 's') + at(116, 170, bahroma(82, 42, m)) + text('кисточка: нарежьте и скрутите', 157, 217, 3.6, 's')
  + [221, 235].map((y) => at(12, y, det('M0 0H152V12H0Z', ZOL, m, 0.6) + ryad(12, (i) => ZNAK.tochka(9 + i * 12, 6, 6, KR, m, 0.4)) + text('клей', 0, 0, 3.2, 's', ' transform="translate(150.6 6) rotate(90)"'))).join('') + text('каёмки', 176, 236, 3.8, 's')
  + kak(['1. Приклейте все полоски концами к изнанке одного круга, как лучи.', '2. Соберите вторые концы и приклейте к другому кругу.', '3. Оберните круги каёмками. Снизу кисточка, сверху нитка. Выйдет фонарик 14 см.'], 12, 259, 4.4, 7.4));
const PROFK = (t) => { const s = Math.sin(Math.PI * t); return [23 + 43 * s ** 0.72, -46 * Math.cos(Math.PI * t)]; };
export const kruglyj = (x, y, k, m = C, { kajma = true, kist = true, lw = 0.8 } = {}) => {
  const l = lw / k;
  const polosy = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; const cos = Math.cos(a); const c = i % 2 ? '#c93a40' : KR; const p = lenta(a, 6, PROFK, 20); return { cos, svg: det(put(p), m === C ? smesh(c, cos > 0 ? 0.82 + 0.18 * cos : 0.55) : cos > 0.01 ? BE : '#e6eaef', C, l * 0.8) + (cos > 0.3 ? klip(put(p), [0.3, 0.42, 0.5, 0.58, 0.7].map((t, j) => { const [r, yy] = PROFK(t); return `<g transform="translate(${f(r * Math.sin(a))} ${f(yy + r * NAKLON * cos)}) scale(${f(cos)} 1)">${j % 2 ? poly([[0, -3.6], [3.4, 0], [0, 3.6], [-3.4, 0]], ZOL, m, l * 0.5) : det(krug(0, 0, 3), ZOL, m, l * 0.5)}</g>`; }).join('')) : '') }; }).sort((p, q) => p.cos - q.cos);
  const krugi = obruch(24.6, -47.5, -45.5, ZOL, m, l) + `<ellipse cx="0" cy="-47.5" rx="24.6" ry="${f(24.6 * NAKLON)}" fill="${cv(m, ZOL)}" ${o(l)}/>` + obruch(24.6, 45, 47.5, ZOL, m, l);
  const obr = (y1) => obruch(23, y1, y1 + 12, ZOL, m, l) + znakiVokrug(12, 23, y1 + 6, 0.5, () => det(krug(0, 0, 3), KR, m, l * 0.6));
  return at(x, y, (kist ? kistochka(0, 56, 0.95, m, l) : '') + polosy.map((p) => p.svg).join('') + (kajma ? `<ellipse cx="0" cy="-55" rx="23" ry="${23 * NAKLON}" fill="${cv(m, '#d9a92a')}" ${o(l)}/>` + obr(-55) + obr(43) : krugi), 0, k);
};

/* ---------- Со свечой внутри: стенки с вырезами ---------- */
const DYRA = '#cfd6dd';
const EL = (x, y, r) => [[0, -1], [0.6, -0.25], [0.32, -0.25], [0.82, 0.6], [0.16, 0.6], [0.16, 0.95], [-0.16, 0.95], [-0.16, 0.6], [-0.82, 0.6], [-0.32, -0.25], [-0.6, -0.25]].map(([a, b]) => [x + a * r, y + b * r]);
const RO4 = (x, y, w, h) => [[x, y - h], [x + w, y], [x, y + h], [x - w, y]];
const vokrug = (n, a0, x, y, r, forma) => Array.from({ length: n }, (_, i) => { const a = ((a0 + (i * 360) / n) * Math.PI) / 180; const [s, c] = [Math.sin(a), Math.cos(a)]; return forma.map(([p, q]) => [x + p * c - (q - r) * s, y + p * s + (q - r) * c]); });
/** Грань 44 × 130: вырезы — точки по контуру. */
const GRANI = [
  () => [EL(22, 74, 20), zvezdaT(22, 29, 11, 5, 0.5), krugT(9, 46, 3.2), krugT(35, 46, 3.2), krugT(9, 112, 3.6), krugT(22, 115, 3.6), krugT(35, 112, 3.6)],
  () => [...vokrug(6, 0, 22, 65, 0, [[0, -2.6], [3.6, -9], [0, -17], [-3.6, -9]]), ...vokrug(6, 30, 22, 65, 15.4, krugT(0, 0, 2.5, 2.5, 16)), RO4(22, 27, 8, 13), RO4(22, 103, 8, 13), krugT(9, 40, 3), krugT(35, 40, 3), krugT(9, 90, 3), krugT(35, 90, 3), krugT(9, 12, 2.6), krugT(35, 12, 2.6), krugT(9, 118, 2.6), krugT(35, 118, 2.6)],
];
const VSEGO = 130;
const gran = (i, m, dyra, lw) => det(`M0 0H44V${VSEGO}H0Z`, i % 2 ? SI : KR, m, lw) + (m === C ? `<rect x="2.6" y="2.6" width="38.800" height="${VSEGO - 5.2}" fill="none" stroke="${ZOL}" stroke-width="1.300"/>` : '') + GRANI[i % 2]().map((p) => `<path d="${put(p)}" fill="${dyra}" ${o(lw * 0.8)}/>`).join('');
const KRYSHA = (() => { const a = (2 * Math.asin(25 / 64) * 180) / Math.PI; const t = (i) => [64 * Math.cos(((i * a - 90 - 3 * a) * Math.PI) / 180), 64 * Math.sin(((i * a - 90 - 3 * a) * Math.PI) / 180)]; return { a, t }; })();
export const granyonyj = (m) => [
  sheet(L, ryad(6, (i) => at(11 + i * 44, 17, det('M3 0L6 -8H38L41 0Z', BE, m, 0.4) + sgib('M0 0H44') + gran(i, m, DYRA, 0.6) + (i ? sgib(`M0 0V${VSEGO}`) : ''))) + at(275, 17, det(`M0 0l10 4V${VSEGO - 4}l-10 4Z`, BE, m, 0.4) + klejT(5.6, VSEGO / 2)) + kak(['1. Вырежьте стенки и всё серое внутри, с ножом работает взрослый.', '2. С изнанки заклейте вырезы калькой или жёлтой салфеткой.', '3. Согните по граням и склейте. Верхние клапаны отогните внутрь.', '4. На клапаны приклейте крышу со второй страницы.'], 11, 160, 4.6, 8.4)),
  sheet(L, at(100, 84, ryad(6, (i) => { const [p, q] = [KRYSHA.t(i), KRYSHA.t(i + 1)]; const s = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return poly([[0, 0], p, q], i % 2 ? '#2b5f9e' : NOCH, m, 0.6) + snezhok(f(s[0] * 0.72), f(s[1] * 0.72), 7, BE, m, 0.5); }) + (() => { const [p, q] = [KRYSHA.t(6), KRYSHA.t(6)]; const n = [-p[1] / 64, p[0] / 64]; return poly([[p[0] * 0.08, p[1] * 0.08], [q[0] * 0.97, q[1] * 0.97], [q[0] * 0.9 + n[0] * 9, q[1] * 0.9 + n[1] * 9], [p[0] * 0.2 + n[0] * 9, p[1] * 0.2 + n[1] * 9]], BE, m, 0.4); })() + sgib(Array.from({ length: 6 }, (_, i) => { const p = KRYSHA.t(i + 1); return `M0 0L${f(p[0])} ${f(p[1])}`; }).join(''))) + kak(['Крыша', '', 'Согните по пунктирам и склейте шатром.', 'В макушку вложите нитку с узелком.', '', 'Дна нет: поставьте фонарик', 'поверх светодиодной свечи.', '', 'Настоящую свечу внутрь не ставьте,', 'бумага загорится.'], 186, 60, 5, 8.2)),
];
/** Стенки призмы: грань рисуем в своих миллиметрах и ставим под углом. */
const steny = (n, a, yaw, risunok) => { const R = a / (2 * Math.sin(Math.PI / n)); const v = (i) => { const t = ((i - 0.5) * 2 * Math.PI) / n + (yaw * Math.PI) / 180; return [R * Math.sin(t), R * Math.cos(t)]; }; return Array.from({ length: n }, (_, i) => { const [[x1, z1], [x2, z2]] = [v(i), v(i + 1)]; const nz = Math.cos((i * 2 * Math.PI) / n + (yaw * Math.PI) / 180); return { z: z1 + z2, svg: `<g transform="matrix(${[(x2 - x1) / a, ((z2 - z1) * NAKLON) / a, 0, 1, x1, z1 * NAKLON].map((q) => Number(q.toFixed(4))).join(' ')})">${risunok(i, nz)}</g>` }; }).sort((p, q) => p.z - q.z).map((q) => q.svg).join(''); };
const ten = (d, nz, m) => (m === C ? `<path d="${d}" fill="#0f2038" opacity="${f(Math.min(0.42, (1 - nz) * 0.5))}"/>` : '');
export const granyonyj3 = (x, y, k, m = C, { krysha = true, podnyat = 0, lw = 0.8 } = {}) => {
  const l = lw / k;
  const [a, h] = [50, 48];
  const v = (i) => { const t = ((i - 0.5) * Math.PI) / 3 + (18 * Math.PI) / 180; return [a * Math.sin(t), a * Math.cos(t)]; };
  const shater = Array.from({ length: 6 }, (_, i) => { const [p, q] = [v(i), v(i + 1)]; return { z: p[1] + q[1], svg: poly([[0, -h], [p[0], p[1] * NAKLON], [q[0], q[1] * NAKLON]], smesh(i % 2 ? '#2b5f9e' : NOCH, 0.8 + 0.25 * Math.max(0, (p[1] + q[1]) / 90)), m, l) }; }).sort((p, q) => p.z - q.z).map((q) => q.svg).join('');
  const d = `M0 0H44V${VSEGO}H0Z`;
  return at(x, y, steny(6, 44, 18, (i, nz) => (nz > 0 ? det(d, i % 2 ? SI : KR, m, l) + ten(d, nz, m) + (m === C ? `<rect x="2.6" y="2.6" width="38.800" height="${VSEGO - 5.2}" fill="none" stroke="${ZOL}" stroke-width="1.300"/>` : '') + GRANI[i % 2]().map((p) => det(put(p), SVET, m, l * 0.7)).join('') : det(d, m === C ? '#e0b54a' : '#e6eaef', C, l))) + (krysha ? at(0, 2 - podnyat, shater + lin(`M0 ${-h}V${-h - 10}`, l)) : ''), 0, k);
};

/* ---------- Домики вокруг свечи: 5 × 53 мм ---------- */
/** Низ дома y = 138. [стена, крыша, высота стены, силуэт крыши от левого угла, окна x y w h, дверь x]. */
const DOMA = [
  [KR, NOCH, 92, [[26.5, -38]], [[8, 58, 13, 17], [32, 58, 13, 17], [8, 86, 13, 17], [32, 86, 13, 17], [20.5, 27, 12, 13]], 21],
  [KREM, KR, 84, [[0, -8], [9, -8], [9, -18], [17, -18], [17, -28], [36, -28], [36, -18], [44, -18], [44, -8], [53, -8]], [[7, 64, 10, 16], [21.5, 64, 10, 16], [36, 64, 10, 16], [7, 90, 10, 16], [36, 90, 10, 16], [21.5, 36, 10, 14]], 21],
  [SI, '#8a4a35', 98, [[10, -24], [43, -24]], [[9, 52, 14, 18], [30, 52, 14, 18], [9, 80, 14, 18], [30, 80, 14, 18]], 21],
  [ZE, NOCH, 86, [[18, -24], [18, -40], [26.5, -50], [35, -40], [35, -24]], [[8, 64, 13, 16], [32, 64, 13, 16], [8, 90, 13, 16], [32, 90, 13, 16], [22, 30, 9, 15]], 21],
  [OR, '#8a4a35', 94, [[26.5, -30]], [[20, 56, 13, 18], [6, 84, 11, 16], [36, 84, 11, 16], [21, 32, 11, 11]], 21],
];
const VD = 138;
const arka = (x, y, w, h) => `M${x} ${y + h}V${f(y + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${x + w} ${f(y + w / 2)}V${y + h}Z`;
const fasad = ([, , h, kr]) => put([[0, VD], [0, VD - h], ...kr.map(([a, b]) => [a, VD - h + b]), [53, VD - h], [53, VD]]);
const dom = (q, m, dyra, lw) => { const [c, kc, h, kr, okna, dv] = q; const y = VD - h; const d = fasad(q); return det(d, c, m, lw) + klip(d, det(put([[-2, y], ...kr.map(([a, b]) => [a, y + b]), [55, y]]), kc, m, lw * 0.8) + (m === C ? `<path d="M0 ${y}${kr.map(([a, b]) => `L${a} ${y + b}`).join('')}L53 ${y}" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>` : '') + det(`M-2 ${VD - 5}Q14 ${VD - 11} 28 ${VD - 5}T56 ${VD - 6}V${VD + 2}H-2Z`, BE, m, lw * 0.8)) + okna.map(([a, b, w, hh]) => `<path d="${arka(a, b, w, hh)}" fill="${dyra}" ${o(lw * 0.8)}/>`).join('') + det(arka(dv, VD - 27, 11, 21), '#8a5a3a', m, lw * 0.8) + det(krug(dv + 8.6, VD - 15, 0.9), ZH, m, lw * 0.5) + lin(d, lw); };
export const domiki = (m) => sheet(L, DOMA.map((q, i) => at(11 + i * 53, 14, dom(q, m, DYRA, 0.6))).join('') + sgib([1, 2, 3, 4].map((i) => `M${11 + i * 53} ${14 + 60}V${14 + VD}`).join('')) + at(276, 14, det(`M0 ${VD - 88}l10 4V${VD - 4}l-10 4Z`, BE, m, 0.4) + klejT(5.6, VD - 44)) + kak(['1. Вырежьте улицу по крышам одним куском, потом серые окошки. С ножом работает взрослый.', '2. Окошки с изнанки заклейте калькой или жёлтой салфеткой.', '3. Согните между домиками, склейте кольцом и поставьте внутрь светодиодную свечу.', 'Настоящую свечу не ставьте, бумага загорится.'], 11, 167, 4.6, 8.4));
export const domiki3 = (x, y, k, m = C, { lw = 0.8 } = {}) => { const l = lw / k; return at(x, y, steny(5, 53, -36, (i, nz) => { const q = DOMA[i]; return nz > 0 ? dom(q, m, m === C ? SVET : '#fff', l) + ten(fasad(q), nz + 0.15, m) + (m === C ? q[4].map(([a, b, w, h]) => det(arka(a, b, w, h), SVET, m, l * 0.8)).join('') : '') : det(fasad(q), m === C ? '#d9a92a' : '#e6eaef', C, l); }), 0, k); };

/* ---------- Плоские: для аппликации, стенда и гирлянды ---------- */
const mk = (d, c, sverhu) => ({ d: put(d), c, ...(sverhu ? { sverhu } : {}) });
const svecha = (x, y, k, m, lw) => at(x, y, det('M-5 0H5V20H-5Z', BE, m, lw / k) + lin('M0 0V-3', lw / k) + det(put(OGON.map(([a, b]) => [a * 0.8, b * 0.9 - 11])), OR, m, lw / k) + det(put(OGON.map(([a, b]) => [a * 0.4, b * 0.45 - 8.4])), '#fff0a8', m, lw / k), 0, k);
const petlya = (y) => mk(krugT(50, y, 7), ZOL, (m, lw) => det(krug(50, y, 3), BE, m, lw));
const rebra = (rx, ry, cy) => (m, lw) => lin([0.34, 0.7].map((k) => `M50 ${cy - ry}A${f(rx * k)} ${ry} 0 0 0 50 ${cy + ry}M50 ${cy - ry}A${f(rx * k)} ${ry} 0 0 1 50 ${cy + ry}`).join(''), lw);
const duga = (rx, ry) => Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (1 + i / 24); return [50 + rx * Math.cos(a), 44 + ry * Math.sin(a)]; });
const PLOSKIE = {
  kitayskiy: figura({ tela: [petlya(8), mk([[45, 112], [55, 112], [60, 146], [40, 146]], KR, (m, lw) => lin('M46 122L44 146M50 122V146M54 122L56 146', lw * 0.7)), mk(krugT(50, 63, 47, 40), KR, (m, lw) => rebra(47, 40, 63)(m, lw) + det(krug(50, 63, 17), ZOL, m, lw) + vpisat(risovannaya('kozy', 'golova'), 37, 50, 26, 26, m, lw * 0.6)), mk(skruglit([[30, 14], [70, 14], [70, 28], [30, 28]], 3), ZOL, (m, lw) => lin('M38 14V28M46 14V28M54 14V28M62 14V28', lw * 0.7)), mk(skruglit([[30, 98], [70, 98], [70, 112], [30, 112]], 3), ZOL, (m, lw) => lin('M38 98V112M46 98V112M54 98V112M62 98V112', lw * 0.7))] }),
  svechka: figura({ tela: [petlya(8), mk(skruglit([[20, 46], [80, 46], [75, 122], [25, 122]], 1), SVET, (m, lw) => lin('M38 46L40 122M62 46L60 122', lw * 0.8) + svecha(50, 92, 1.45, m, lw)), mk(skruglit([[42, 14], [58, 14], [88, 46], [12, 46]], 2), KR, (m, lw) => snezhok(50, 34, 8, BE, m, lw * 0.8) + zvyozdochka(30, 39, 4, ZH, m, lw * 0.7) + zvyozdochka(70, 39, 4, ZH, m, lw * 0.7)), mk(skruglit([[18, 122], [82, 122], [88, 136], [12, 136]], 2), KR)] }),
  ulichnyy: figura({ tela: [mk([[45, 92], [55, 92], [57, 208], [43, 208]], '#5b6b7a'), mk(skruglit([[36, 200], [64, 200], [72, 222], [28, 222]], 3), '#46545f'), mk(skruglit([[24, 42], [76, 42], [65, 92], [35, 92]], 2), SVET, (m, lw) => lin('M42 42L45 92M58 42L55 92', lw * 0.8)), mk(skruglit([[33, 90], [67, 90], [62, 99], [38, 99]], 2), '#46545f'), mk(skruglit([[40, 18], [60, 18], [82, 42], [18, 42]], 2), NOCH), mk(gladko([[50, 6], [64, 14], [78, 30], [84, 40], [74, 41], [66, 35], [57, 41], [46, 34], [36, 41], [26, 36], [16, 40], [22, 29], [36, 14]], 6), BE), mk(gladko([[14, 226], [22, 214], [40, 216], [52, 210], [68, 215], [82, 213], [88, 226]], 6), BE)], detali: (m, lw) => bant(50, 114, 13, KR, m, lw) }),
  poloski: figura({ tela: [mk([...duga(33, 38), ...duga(22, 27).reverse()], ZE), mk([[22, 54], [78, 54], [98, 88], [78, 122], [22, 122], [2, 88]], KR, (m, lw) => ryad(7, (j) => { const [a, b] = [j - 3.5, j - 2.5].map((q) => [50 + q * 8, 50 + (q * 96) / 7]); return poly([[a[0], 54], [b[0], 54], [b[1], 88], [b[0], 122], [a[0], 122], [a[1], 88]], j % 2 ? ZH : KR, m, lw); })), mk(skruglit([[17, 40], [83, 40], [83, 56], [17, 56]], 2), KREM, (m, lw) => [29, 50, 71].map((x) => elka(x, 48, 7, m, lw * 0.8)).join('')), mk(skruglit([[17, 120], [83, 120], [83, 136], [17, 136]], 2), KREM, (m, lw) => [29, 50, 71].map((x) => elka(x, 128, 7, m, lw * 0.8)).join(''))] }),
  zvezda: figura({ tela: [petlya(8), mk(skruglit(zvezdaT(50, 66, 54, 5, 0.56), 5), ZH, (m, lw) => det(krug(50, 68, 24), '#fff6cf', m, lw) + svecha(50, 70, 1, m, lw) + [-90, -18, 54, 126, 198].map((a) => det(krug(f(50 + 40 * Math.cos((a * Math.PI) / 180)), f(66 + 40 * Math.sin((a * Math.PI) / 180)), 3), KR, m, lw * 0.8)).join(''))] }),
  domik: figura({ tela: [petlya(8), mk(skruglit([[60, 18], [72, 18], [72, 44], [60, 34]], 1), '#8a4a35'), mk([[16, 58], [84, 58], [84, 128], [16, 128]], SI, (m, lw) => [[24, 68, 20, 24], [56, 68, 20, 24]].map(([a, b, w, h]) => det(arka(a, b, w, h), SVET, m, lw) + lin(`M${a + w / 2} ${b}V${b + h}M${a} ${b + h * 0.55}H${a + w}`, lw * 0.8)).join('') + det(arka(41, 98, 18, 30), '#8a5a3a', m, lw) + det(krug(55, 114, 1.6), ZH, m, lw * 0.7)), mk(skruglit([[50, 14], [94, 60], [6, 60]], 3), KR, (m, lw) => det(krug(50, 42, 8), SVET, m, lw)), mk(gladko([[50, 13], [60, 22], [78, 41], [95, 58], [86, 63], [74, 52], [63, 44], [56, 30], [50, 34], [44, 30], [37, 44], [26, 52], [14, 63], [5, 58], [22, 41], [40, 22]], 5), BE)] }),
};
export const PLOSK = [['kitayskiy', 'Китайский', 'китайского фонарика'], ['svechka', 'Со свечкой', 'фонарика со свечкой'], ['ulichnyy', 'Уличный в снегу', 'уличного фонаря'], ['poloski', 'С полосками', 'бумажного фонарика'], ['zvezda', 'Звезда', 'фонарика-звезды'], ['domik', 'Домик', 'фонарика-домика']].map(([id, name, kogo]) => ({ id: `fonarik-ploskiy-${id}`, name, kogo, fig: PLOSKIE[id] }));
export const DLYA_NITKI = ['kitayskiy', 'svechka', 'zvezda', 'domik', 'poloski', 'kitayskiy'].map((q) => PLOSKIE[q]);

/* ---------- Картинки карточек и шагов ---------- */
const vecher = (m) => `<rect width="100" height="100" fill="${m === C ? '#223a5e' : '#fff'}"/>` + (m === C ? `<defs><radialGradient id="zarya"><stop offset="0" stop-color="#ffe08a" stop-opacity=".8"/><stop offset=".5" stop-color="#ffd76b" stop-opacity=".3"/><stop offset="1" stop-color="#ffd76b" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="56" r="54" fill="url(#zarya)"/>` : '');
const nit = (x, y0, y1, w = 0.7, c = '#222') => `<path d="M${x} ${y0}V${f(y1)}" stroke="${c}" stroke-width="${w}"/>`;
export const kartIzLista = (vid) => (m) => F(m) + gotov(50, 63.5, 0.455, vid, m, { kist: false });
export const kartPustoy = (n) => () => F(B) + gotov(50, 63.5, 0.455, null, B, { n });
export const kartKitay = (m) => F(m) + gotov(50, 52.6, 0.385, 'kitay', m, { kist: true });
export const kartMalye = (m) => F(m) + `<path d="M-2 8Q50 22 102 8" fill="none" ${o(0.9)}/>` + [[25, 11.5, 'yolochki', 0], [75, 11.5, 'snezhinki', 0], [50, 15, 'zvyozdy', 34]].map(([x, y, v, d]) => nit(x, y, 29 + d) + gotov(x, 43 + d, 0.29, m === K ? null : v, m === K ? B : m, { n: 14, ruchka: false, seredina: false })).join('');
export const kartKruglyj = (m) => F(m) + nit(50, -2, 8) + kruglyj(50, 39.5, 0.58, m);
export const kartGran = (m) => vecher(m) + granyonyj3(50, 36, 0.44, m);
export const kartDomiki = (m) => vecher(m) + domiki3(50, 12, 0.58, m);

const FONs = `<rect width="100" height="100" fill="${LED}"/>`;
const strelka = (d, x, y, a) => `<path d="${d}" fill="none" stroke="#2b5f9e" stroke-width="1.8" stroke-linecap="round"/><path d="M-3.6 -3L1.6 0L-3.6 3Z" fill="#2b5f9e" transform="translate(${x} ${y}) rotate(${a})"/>`;
const truba = (x, y, k) => at(x, y, det('M-42 -66V66A42 6.7 0 0 0 42 66V-66Z', ZH, C, 0.8 / k) + [-38, -6, 26].map((yy, r) => znakiVokrug(12, 41, yy, r % 2 ? 0 : 0.5, () => ogonyok(0, 6, 1, C, 0.5 / k))).join('') + `<ellipse cx="0" cy="-66" rx="42" ry="6.7" fill="#d9a92a" ${o(0.8 / k)}/>`, 0, k);
export const shagiLista = () => [
  FONs + at(9, 11, korpus(NARYADY.yolochki, C, 24), 0, 0.3) + at(9, 62, det(okrugl(0, 0, 200, 14, 3), KR, C, 1), 0, 0.3) + nozhnicy(70, 82, -30, 0.7),
  FONs + det('M13 21H89V57H13Z', '#c9d3dd', C, 0.8) + at(11, 24, ryad(12, (i) => det(`M${f(i * 6.4)} 10h6.4v26h-6.4Z`, i % 2 ? ZE : KR, C, 0.7)) + det('M0 0H76.800V10H0Z', KREM, C, 0.8) + ryad(6, (i) => elka(6.4 + i * 12.8, 5, 3.8, C, 0.4)) + `<path d="M0 36H76.800" stroke="#222" stroke-width="1.6"/>`) + nozhnicy(50.4, 80, -90, 0.72) + text('сгиб', 90, 66, 5.4, 's'),
  FONs + truba(50, 52, 0.56),
  FONs + gotov(50, 63.5, 0.455, 'yolochki'),
];
const luchi = (r1, r2) => ryad(12, (i) => `<g transform="rotate(${i * 30})">${det(`M-3.6 ${-r2}H3.6V${-r1}H-3.6Z`, i % 2 ? '#c93a40' : KR, C, 0.7)}${[0.3, 0.52, 0.74].map((t) => det(krug(0, f(-r1 - (r2 - r1) * t), 1.5), ZOL, C, 0.4)).join('')}</g>`);
export const shagiKitay = () => [
  FONs + ryad(5, (i) => at(8, 10 + i * 9, det(okrugl(0, 0, 60, 7, 1.4), i % 2 ? '#c93a40' : KR, C, 0.7) + ryad(6, (j) => det(krug(10 + j * 8, 3.5, 1.5), ZOL, C, 0.4)))) + at(24, 74, det(krug(0, 0, 13), ZOL, C, 0.8)) + at(84, 24, det(krug(0, 0, 11), ZOL, C, 0.8)) + nozhnicy(66, 76, -30, 0.72),
  FONs + at(50, 50, luchi(8, 46) + det(krug(0, 0, 14), ZOL, C, 0.8) + uzel(0, 0, 8, KR, C, 0.5)),
  FONs + kruglyj(50, 52, 0.66, C, { kajma: false, kist: false }),
  FONs + nit(50, -2, 8, 0.8) + kruglyj(50, 39.5, 0.58),
];
const stoyaka = (x, y) => at(x, y, det('M-10 0V11A10 3 0 0 0 10 11V0Z', BE, C, 0.8) + `<ellipse rx="10" ry="3" fill="#eef2f6" ${o(0.8)}/>` + det('M0 -14Q5 -7 3.600 -1.500A3.600 1.600 0 0 1 -3.600 -1.500Q-4.400 -6 0 -14Z', '#ffe27a', C, 0.7) + '<text x="0" y="21" font-size="4.6" style="fill:#fff">светодиодная</text>');
export const shagiGran = () => [
  FONs + at(9, 14, ryad(6, (i) => at(i * 44, 0, gran(i, C, DYRA, 1.4))), 0, 0.31) + nozhnicy(66, 80, -30, 0.72),
  FONs + granyonyj3(50, 21, 0.5, C, { krysha: false }),
  FONs + granyonyj3(50, 44, 0.41, C, { podnyat: 24 }) + strelka('M84 20V34', 84, 35, 90),
  vecher(C) + stoyaka(17, 78) + granyonyj3(62, 36, 0.44),
];

/* ---------- Большая картинка ---------- */
const zarevo = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#zarevo)"/>`;
export const scenaFonariki = () => `<defs><radialGradient id="zarevo"><stop offset="0" stop-color="#ffe08a" stop-opacity=".75"/><stop offset=".55" stop-color="#ffd76b" stop-opacity=".22"/><stop offset="1" stop-color="#ffd76b" stop-opacity="0"/></radialGradient></defs><rect width="540" height="360" fill="#1f3556"/>` + [[40, 96], [128, 62], [212, 118], [318, 74], [420, 60], [500, 108], [24, 190], [174, 196], [356, 176], [522, 208], [268, 44], [76, 250], [470, 176], [408, 226], [236, 236]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 2.2 : 3}" fill="#fff" opacity=".85"/>`).join('')
  + `<path d="M0 306Q90 288 190 302T380 300T540 296V360H0Z" fill="#dfeaf6"/><path d="M0 330Q130 312 270 328T540 322V360H0Z" fill="#fff"/>`
  + [[84, 148, 96], [214, 122, 82], [326, 142, 96], [456, 126, 84], [130, 262, 96], [398, 262, 96]].map((q) => zarevo(...q)).join('')
  + [[84, 50], [208, 84], [326, 50], [456, 80]].map(([x, y]) => nit(x, 18, y, 1.3, '#c9a24a')).join('')
  + gotov(84, 134, 0.68, 'yolochki', C, { lw: 1.1 }) + kruglyj(456, 122, 0.8, C, { lw: 1.1 }) + gotov(326, 132, 0.66, 'kozochka', C, { lw: 1.1 }) + gotov(208, 112, 0.44, 'snezhinki', C, { lw: 1, n: 14, ruchka: false, seredina: false })
  + domiki3(146, 214, 0.88, C, { lw: 1.1 }) + granyonyj3(410, 238, 0.74, C, { lw: 1.1 }) + gotov(274, 292, 0.52, 'raduga', C, { lw: 1 }) + lapa(-10, 550, 24, 2.6);

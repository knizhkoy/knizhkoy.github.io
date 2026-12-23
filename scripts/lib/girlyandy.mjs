// Гирлянды из бумаги: флажки, цепочка из колечек, хоровод гармошкой, фигурки на нитке, объёмные шарики и ёлочки, бусы.
import { L, P, sheet, text } from './listy.mjs';
import { f, figura, gladko, krug, krugT, put, skruglit, vpisat, zvezdaT } from './kontury.mjs';
import { cv, klip, lico, o, serdce, shar, snezhok, trostochka, zvyozdochka } from './ukrasheniya.mjs';
import { at, det, lin, sgib } from './podelki.mjs';

const C = 'cvet';
export const [KR, ZE, SI, ZH, OR, RO, FI, GO, BE] = ['#e5484d', '#4bab78', '#3f86c9', '#ffd23f', '#ff9f3b', '#ff8fb0', '#9a7be0', '#7cc4ee', '#ffffff'];

/* ---------- Узоры: заполняют поле w × h, лишнее срежет контур ---------- */
export const elka = (x, y, r, m, lw, c = ZE) => det(`M${f(x)} ${f(y - r)}L${f(x + r * 0.62)} ${f(y - r * 0.2)}H${f(x + r * 0.34)}L${f(x + r * 0.85)} ${f(y + r * 0.62)}H${f(x - r * 0.85)}L${f(x - r * 0.34)} ${f(y - r * 0.2)}H${f(x - r * 0.62)}Z`, c, m, lw) + det(`M${f(x - r * 0.14)} ${f(y + r * 0.62)}h${f(r * 0.28)}v${f(r * 0.34)}h${f(-r * 0.28)}Z`, '#9b6a42', m, lw);
const shahmaty = (w, h, shag, risunok) => { let s = ''; for (let j = 0; j * shag * 0.9 <= h + shag; j++) for (let i = -1; i * shag <= w + shag; i++) s += risunok(f(i * shag + (j % 2 ? shag / 2 : 0)), f(j * shag * 0.9), i, j); return s; };
export const UZOR = {
  goroh: (w, h, m, lw, c) => shahmaty(w, h, 13, (x, y) => det(krug(x, y, 3), c, m, lw)),
  poloski: (w, h, m, lw, c) => Array.from({ length: Math.ceil((w + h) / 16) + 1 }, (_, i) => det(`M${i * 16 - h} ${h}L${i * 16} 0h7L${i * 16 + 7 - h} ${h}Z`, c, m, lw)).join(''),
  volny: (w, h, m, lw, c) => Array.from({ length: Math.ceil(h / 14) + 1 }, (_, j) => `<path d="M-6 ${j * 14 + 5}${Array.from({ length: Math.ceil(w / 12) + 2 }, (_, i) => `q3 ${i % 2 ? -7 : 7} 6 0t6 0`).join('')}" fill="none" stroke="${m === C ? c : '#222'}" stroke-width="${m === C ? 2.6 : lw}"/>`).join(''),
  sneg: (w, h, m, lw, c) => shahmaty(w, h, 22, (x, y) => snezhok(x, y, 6, c, m, lw)),
  yolki: (w, h, m, lw, c) => shahmaty(w, h, 21, (x, y) => elka(x, y, 7.5, m, lw, c)),
  zvyozdy: (w, h, m, lw, c) => shahmaty(w, h, 18, (x, y) => zvyozdochka(x, y, 5.4, c, m, lw)),
  serdca: (w, h, m, lw, c) => shahmaty(w, h, 17, (x, y) => serdce(x, y, 5, c, m, lw)),
  shary: (w, h, m, lw, c) => shahmaty(w, h, 21, (x, y, i, j) => shar(x, y, 5.6, [c, ZH, GO][(i + 2 * j + 9) % 3], m, lw)),
  kletka: (w, h, m, lw, c) => Array.from({ length: Math.ceil(w / 14) + 1 }, (_, i) => det(`M${i * 14} 0h5V${h}h-5Z`, c, m, lw)).join('') + (m === C ? `<g opacity=".55">` : '<g>') + Array.from({ length: Math.ceil(h / 14) + 1 }, (_, i) => det(`M0 ${i * 14}H${w}v5H0Z`, c, m, lw)).join('') + '</g>',
  gladkiy: () => '',
};

/* ---------- Флажки ---------- */
const KRAJ = { ugol: (w, h) => `M0 0H${w}L${w / 2} ${h}Z`, hvost: (w, h) => `M0 0H${w}V${h}L${w / 2} ${f(h * 0.76)}L0 ${h}Z`, krug: (w, h) => `M0 0H${w}V${f(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${-w} 0Z` };
/** [фон, узор, цвет узора] */
const flazhok = (x, y, w, h, vid, [c, u, c2], m, klapan = true) => { const d = KRAJ[vid](w, h); return at(x, y, (klapan ? `<path d="M2 0L5 -9H${w - 5}L${w - 2} 0Z" fill="#fff" ${o(0.4)}/>` + sgib(`M2 0H${w - 2}`) : '') + `<path d="${d}" fill="${cv(m, c)}"/>` + klip(d, UZOR[u](w, h, m, 0.45, c2)) + lin(d, 0.8)); };
export const NABORY = {
  ng: [[KR, 'sneg', BE], [ZE, 'zvyozdy', ZH], ['#fff4dc', 'yolki', ZE], [SI, 'sneg', BE], ['#fff4dc', 'shary', KR], [ZH, 'poloski', KR]],
  zima: [[SI, 'sneg', BE], ['#eaf3fb', 'yolki', SI], [GO, 'goroh', BE], ['#eaf3fb', 'sneg', SI], ['#2b5f9e', 'zvyozdy', BE], [GO, 'volny', BE]],
  prazdnik: [[RO, 'goroh', BE], [ZH, 'poloski', OR], [GO, 'zvyozdy', BE], ['#fff4dc', 'serdca', KR], [FI, 'goroh', ZH], ['#9ccf76', 'poloski', BE]],
  den: [[GO, 'goroh', BE], [RO, 'serdca', BE], [ZH, 'zvyozdy', KR], ['#9ccf76', 'goroh', BE], ['#fff4dc', 'shary', RO], [FI, 'zvyozdy', ZH]],
};
export const flazhki = (vid, nabor, m) => { const [w, h] = vid === 'ugol' ? [90, 78] : vid === 'hvost' ? [90, 78] : [84, 78]; return sheet(P, NABORY[nabor].map((q, i) => flazhok(105 - w - 4 + (i % 2) * (w + 8), 20 + Math.floor(i / 2) * 90, w, h, vid, q, m)).join('')); };
export const pustye = (vid) => sheet(P, Array.from({ length: 6 }, (_, i) => { const w = vid === 'krug' ? 84 : 90; return flazhok(105 - w - 4 + (i % 2) * (w + 8), 20 + Math.floor(i / 2) * 90, w, 78, vid, [BE, 'gladkiy', BE], 'kontur'); }).join(''));
/** Ряд флажков на верёвке: для картинок. */
export const naVerevke = (x1, x2, y, provis, vid, nabor, n, w, h, m) => { const yy = (x) => y + provis * 4 * ((x - x1) / (x2 - x1)) * (1 - (x - x1) / (x2 - x1)); return `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + provis * 2} ${x2} ${y}" fill="none" ${o(h * 0.016)}/>` + Array.from({ length: n }, (_, i) => { const x = x1 + ((i + 0.5) * (x2 - x1)) / n; const a = (Math.atan2(yy(x + 1) - yy(x - 1), 2) * 180) / Math.PI; return at(x, f(yy(x)), `<g transform="scale(${f(w / 90)})">${flazhok(-45, 0, 90, 78, vid, NABORY[nabor][i % 6], m, false)}</g>`, f(a)); }).join(''); };

/* ---------- Цепочка из колечек ---------- */
const POLOSKI = {
  ng: [[KR, 'sneg', BE], [ZE, 'goroh', BE], ['#fff4dc', 'yolki', ZE], [ZH, 'poloski', KR], [SI, 'zvyozdy', ZH], ['#fff4dc', 'zvyozdy', KR], [ZE, 'poloski', ZH]],
  zima: [[SI, 'sneg', BE], ['#eaf3fb', 'volny', SI], [GO, 'goroh', BE], ['#eaf3fb', 'sneg', GO], ['#2b5f9e', 'zvyozdy', BE], [GO, 'poloski', BE], ['#eaf3fb', 'yolki', '#2b5f9e']],
  raduga: [[KR, 'goroh', BE], [OR, 'poloski', ZH], [ZH, 'zvyozdy', OR], ['#9ccf76', 'volny', BE], [GO, 'goroh', BE], [SI, 'zvyozdy', BE], [FI, 'serdca', RO]],
};
const poloska = (x, y, w, h, [c, u, c2], m) => { const d = `M0 0H${w}V${h}H0Z`; return at(x, y, `<path d="${d}" fill="${cv(m, c)}"/>` + klip(d, `<g transform="translate(0 ${h / 2 - (['goroh', 'zvyozdy', 'serdca', 'sneg', 'yolki'].includes(u) ? 0 : 0)})"><g transform="scale(.82)">${['goroh', 'zvyozdy', 'serdca', 'sneg', 'yolki', 'shary'].includes(u) ? Array.from({ length: Math.ceil(w / 16) + 1 }, (_, i) => ({ goroh: (a) => det(krug(a, 0, 4), c2, m, 0.45), zvyozdy: (a) => zvyozdochka(a, 0, 7, c2, m, 0.45), serdca: (a) => serdce(a, 0, 6.4, c2, m, 0.45), sneg: (a) => snezhok(a, 0, 7.4, c2, m, 0.45), yolki: (a) => elka(a, 0, 8.6, m, 0.45, c2), shary: (a) => shar(a, 1, 6, c2, m, 0.45) })[u](6 + i * 20)).join('') : at(0, -h, UZOR[u](w * 1.3, h * 2.4, m, 0.45, c2))}</g></g>`) + `<rect x="${w - 12}" width="12" height="${h}" fill="#fff" ${o(0.35)}/><text class="s" x="${w - 6}" y="${h / 2 + 1.2}" font-size="3.4">клей</text>` + lin(d, 0.6)); };
export const kolechki = (nabor, m) => sheet(P, Array.from({ length: 13 }, (_, i) => poloska(9, 9 + i * 20.8, 192, 20, POLOSKI[nabor][i % 7], m)).join(''));
/** Готовая цепочка вдоль дуги. */
export const cepochka = (x1, x2, y, provis, n, r, nabor, m) => { const yy = (x) => y + provis * 4 * ((x - x1) / (x2 - x1)) * (1 - (x - x1) / (x2 - x1)); const list = Array.from({ length: n }, (_, i) => { const x = x1 + ((i + 0.5) * (x2 - x1)) / n; return [x, yy(x), (Math.atan2(yy(x + 1) - yy(x - 1), 2) * 180) / Math.PI, i]; }); const kolco = ([x, y0, a, i], polovina) => { const [c] = POLOSKI[nabor][i % 7]; const plosko = i % 2; const [rx, ry] = plosko ? [r * 1.05, r * 0.42] : [r * 1.05, r * 0.95]; const d = polovina === 'niz' ? `M${-rx} 0A${f(rx)} ${f(ry)} 0 0 0 ${rx} 0` : `M${-rx} 0A${f(rx)} ${f(ry)} 0 0 1 ${rx} 0`; return at(f(x), f(y0), `<path d="${d}" fill="none" stroke="#222" stroke-width="${f(r * 0.42 + r * 0.09)}"/><path d="${d}" fill="none" stroke="${cv(m, c)}" stroke-width="${f(r * 0.42)}"/>`, f(a)); }; return list.map((q) => kolco(q, 'verh')).join('') + list.map((q) => kolco(q, 'niz')).join(''); };

/* ---------- Хоровод гармошкой ---------- */
/** Фигурка на панели w × h: края касаются сгибов, поэтому цепочка не распадается. */
const PANEL = {
  chelovechki: (w, h) => [krugT(w / 2, h * 0.15, h * 0.11), skruglit([[w * 0.4, h * 0.27], [w * 0.6, h * 0.27], [w * 0.68, h * 0.34], [w + 2, h * 0.36], [w + 2, h * 0.46], [w * 0.7, h * 0.46], [w * 0.8, h * 0.7], [w * 0.66, h * 0.7], [w * 0.66, h * 0.97], [w * 0.53, h * 0.97], [w * 0.53, h * 0.71], [w * 0.47, h * 0.71], [w * 0.47, h * 0.97], [w * 0.34, h * 0.97], [w * 0.34, h * 0.7], [w * 0.2, h * 0.7], [w * 0.3, h * 0.46], [-2, h * 0.46], [-2, h * 0.36], [w * 0.32, h * 0.34]], 2)],
  yolochki: (w, h) => [[[w / 2, h * 0.03], [w * 0.74, h * 0.28], [w * 0.62, h * 0.28], [w * 0.9, h * 0.53], [w * 0.74, h * 0.53], [w * 1.12, h * 0.84], [w * 0.58, h * 0.84], [w * 0.58, h * 0.97], [w * 0.42, h * 0.97], [w * 0.42, h * 0.84], [-w * 0.12, h * 0.84], [w * 0.26, h * 0.53], [w * 0.1, h * 0.53], [w * 0.38, h * 0.28], [w * 0.26, h * 0.28]]],
  snegoviki: (w, h) => [krugT(w / 2, h * 0.7, w * 0.54, h * 0.27), krugT(w / 2, h * 0.32, h * 0.155), skruglit([[w * 0.3, h * 0.2], [w * 0.7, h * 0.2], [w * 0.7, h * 0.17], [w * 0.61, h * 0.17], [w * 0.61, h * 0.03], [w * 0.39, h * 0.03], [w * 0.39, h * 0.17], [w * 0.3, h * 0.17]], 1)],
  serdechki: (w, h) => [gladko([[w / 2, h * 0.92], [w * 0.16, h * 0.62], [-w * 0.08, h * 0.36], [w * 0.1, h * 0.12], [w * 0.34, h * 0.1], [w / 2, h * 0.26], [w * 0.66, h * 0.1], [w * 0.9, h * 0.12], [w * 1.08, h * 0.36], [w * 0.84, h * 0.62]], 8)],
  zvyozdochki: (w, h) => [skruglit(zvezdaT(w / 2, h * 0.52, w * 0.62, 5, 0.5).map(([x, y]) => [x, y]), 3)],
  mishki: (w, h) => [krugT(w * 0.27, h * 0.1, h * 0.07), krugT(w * 0.73, h * 0.1, h * 0.07), krugT(w / 2, h * 0.21, h * 0.17, h * 0.15), skruglit([[w * 0.34, h * 0.34], [w * 0.66, h * 0.34], [w + 2, h * 0.38], [w + 2, h * 0.5], [w * 0.78, h * 0.52], [w * 0.82, h * 0.78], [w * 0.86, h * 0.95], [w * 0.55, h * 0.95], [w * 0.52, h * 0.82], [w * 0.48, h * 0.82], [w * 0.45, h * 0.95], [w * 0.14, h * 0.95], [w * 0.18, h * 0.78], [w * 0.22, h * 0.52], [-2, h * 0.5], [-2, h * 0.38]], 4)],
};
const obedinit = (kuski, lw, fill = '#fff') => { const p = kuski.map((q) => put(q)); return `<g fill="#222" stroke="#222" stroke-width="${f(lw * 2)}" stroke-linejoin="round">${p.map((d) => `<path d="${d}"/>`).join('')}</g><g fill="${fill}">${p.map((d) => `<path d="${d}"/>`).join('')}</g>`; };
const vPaneli = (w, h, inner) => klip(`M0 -2H${w}V${h + 2}H0Z`, inner);
export const garmoshka = (vid) => { const [n, w, h] = [6, 46, 88]; return sheet(L, [14, 108].map((y) => at(10.5, y, `<rect width="${n * w}" height="${h}" fill="#fff" stroke="#999" stroke-width=".4"/>` + vPaneli(w, h, obedinit(PANEL[vid](w, h), 0.6)) + sgib(Array.from({ length: n - 1 }, (_, i) => `M${(i + 1) * w} 0V${h}`).join('')) + text('1', w - 4, 5, 3.4, 's'))).join('') + text('Разрежьте лист на две полоски. Сложите гармошкой по пунктирам, рисунок сверху.', 138, 201, 4) + text('Вырежьте по контуру сразу все слои. По сгибам не режьте.', 138, 206, 4)); };
/** Готовая цепочка из одинаковых фигурок — для карточки. */
export const cepFigurok = (vid, n, m) => { const [w, h] = [46, 88]; return [KR, ZE, SI].map((c, r) => at(0, r * 72, Array.from({ length: n }, (_, i) => at(i * w, 0, vPaneli(w, h, obedinit(PANEL[vid](w, h), 0.9, cv(m, c))))).join(''))).slice(0, 2).join(''); };
/** Хоровод уже в цвете: вырезать по контуру без сгибов. */
const LICO = (x, y, s, m) => lico(x, y, s, m, 0.4);
const rebyonok = (w, h, i, m) => { const v = [[KR, '#fff', ZE], [SI, ZH, KR], [ZE, KR, '#fff'], [OR, SI, FI]][i % 4]; const [cx, g] = [w / 2, h * 0.2]; return det(`M${-2} ${h * 0.43}L${w * 0.3} ${h * 0.36}V${h * 0.48}L-2 ${h * 0.55}Z`, v[0], m, 0.5) + det(`M${w + 2} ${h * 0.43}L${w * 0.7} ${h * 0.36}V${h * 0.48}L${w + 2} ${h * 0.55}Z`, v[0], m, 0.5) + [[-1, 0.38], [1, 0.62]].map(([, k]) => det(put(skruglit([[w * k - 6, h * 0.8], [w * k + 6, h * 0.8], [w * k + 7.5, h * 0.98], [w * k - 7.5, h * 0.98]], 2.4)), '#8a5a3a', m, 0.5)).join('') + det(put(skruglit([[w * 0.33, h * 0.34], [w * 0.67, h * 0.34], [w * 0.8, h * 0.82], [w * 0.2, h * 0.82]], 3)), v[0], m, 0.5) + det(`M${cx - 2.4} ${h * 0.36}h4.8V${h * 0.8}h-4.8Z`, v[1], m, 0.45) + det(krug(cx, g + 2, h * 0.13), '#ffdcc2', m, 0.5) + det(put(skruglit([[cx - h * 0.14, g - 1], [cx - h * 0.1, g - h * 0.13], [cx, g - h * 0.165], [cx + h * 0.1, g - h * 0.13], [cx + h * 0.14, g - 1]], 4)), v[2], m, 0.5) + det(put(skruglit([[cx - h * 0.15, g - 3], [cx + h * 0.15, g - 3], [cx + h * 0.15, g + 2], [cx - h * 0.15, g + 2]], 2)), v[1], m, 0.45) + det(krug(cx, g - h * 0.17, 3.4), v[1], m, 0.45) + LICO(cx, g + 5.4, 3, m) + det(put(skruglit([[w * 0.34, h * 0.335], [w * 0.66, h * 0.335], [w * 0.66, h * 0.385], [w * 0.34, h * 0.385]], 1.6)), v[2], m, 0.45); };
const snegov = (w, h, i, m) => { const c = [KR, SI, ZE, FI][i % 4]; const [cx, y2, y1] = [w / 2, h * 0.68, h * 0.33]; return det(put(krugT(cx, y2, w * 0.54, h * 0.28)), '#fff', m, 0.6) + det(krug(cx, y1, h * 0.165), '#fff', m, 0.6) + det(`M${cx - 13} ${y1 + h * 0.13}Q${cx} ${y1 + h * 0.22} ${cx + 13} ${y1 + h * 0.13}V${y1 + h * 0.21}Q${cx} ${y1 + h * 0.3} ${cx - 13} ${y1 + h * 0.21}Z`, c, m, 0.5) + det(`M${cx - 12} ${y1 - h * 0.12}H${cx + 12}V${y1 - h * 0.16}H${cx + 8}V${y1 - h * 0.32}H${cx - 8}V${y1 - h * 0.16}H${cx - 12}Z`, c, m, 0.5) + LICO(cx, y1 - 1, 3.6, m) + det(`M${cx} ${y1 + 2}l11 2.6l-11 1.6Z`, OR, m, 0.45) + [0.64, 0.76, 0.87].map((k) => det(krug(cx, h * k, 2.2), c, m, 0.45)).join(''); };
const yolkaC = (w, h, i, m) => { const d = put(PANEL.yolochki(w, h)[0]); return det(d, [ZE, '#5cba88', '#3f9d6b', '#4bab78'][i % 4], m, 0.6) + zvyozdochka(w / 2, h * 0.06, 5.4, ZH, m, 0.45) + [[0.5, 0.24], [0.4, 0.46], [0.62, 0.47], [0.24, 0.74], [0.5, 0.7], [0.76, 0.75]].map(([a, b], j) => det(krug(w * a, h * b, 3), [KR, ZH, GO, RO, OR, FI][(j + i) % 6], m, 0.45)).join(''); };
const HOROVOD = { rebyata: rebyonok, snegoviki: snegov, yolochki: yolkaC };
export const horovod = (vid, m) => { const [n, w, h] = [4, 69, 88]; return sheet(L, [12, 106].map((y, r) => at(10.5, y, klip(`M-1 -3H${n * w + 1}V${h + 3}H-1Z`, Array.from({ length: n }, (_, i) => at(i * w, 0, klip(`M0 -3H${w}V${h + 3}H0Z`, HOROVOD[vid](w, h, i + r * 2, m)))).join('')))).join('') + text('Вырежьте каждый ряд одним куском: фигурки держатся за руки. Два ряда склейте, выйдет больше полуметра.', 148.5, 204, 4)); };
export const horovodRyad = (vid, n, w, h, m, s = 0) => Array.from({ length: n }, (_, i) => at(i * w, 0, klip(`M0 -3H${w}V${h + 3}H0Z`, HOROVOD[vid](w, h, i + s, m)))).join('');

/* ---------- Фигурки на нитке ---------- */
const SAPOG = gladko([[24, 28], [23, 60], [14, 78], [2, 90], [-2, 104], [8, 114], [30, 116], [52, 112], [64, 98], [66, 74], [68, 50], [68, 28]], 8);
export const sapozhok = (c, u, c2) => figura({ tela: [{ d: put(SAPOG), c, sverhu: (m, lw) => klip(put(SAPOG), at(-6, 24, UZOR[u](80, 98, m, lw, c2))) }, { d: put(skruglit([[16, 6], [76, 6], [76, 34], [16, 34]], 7)), c: '#ffffff' }] });
export const sharF = (c, u, c2) => figura({ tela: [{ d: put(skruglit([[40, 0], [60, 0], [60, 16], [40, 16]], 2)), c: '#f2c14e' }, { d: put(krugT(50, 58, 46)), c, sverhu: (m, lw) => klip(put(krugT(50, 58, 46)), at(4, 12, UZOR[u](92, 92, m, lw, c2))) }] });
const lampa = (c) => figura({ tela: [{ d: put(gladko([[50, 24], [70, 34], [82, 62], [74, 92], [50, 122], [26, 92], [18, 62], [30, 34]], 8)), c, sverhu: (m) => (m === C ? '<path d="M34 50Q30 66 36 84" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>' : '') }, { d: put(skruglit([[36, 4], [64, 4], [67, 30], [33, 30]], 3)), c: '#5b6b7a', sverhu: (m, lw) => lin('M35 13H65M34 21H66', lw) }] });
export const pryanik = (n) => { const golova = krugT(50, 26, 23); const telo = skruglit([[6, 46], [94, 46], [94, 64], [68, 66], [82, 112], [59, 112], [50, 88], [41, 112], [18, 112], [32, 66], [6, 64]], 9); return figura({ tela: [{ d: put(telo), c: '#cf8f55' }, { d: put(golova), c: '#cf8f55' }], detali: (m, lw) => lico(50, 24, 6.4, m, lw) + `<path d="M12 60V50M88 60V50M24 106L38 109M76 106L62 109" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 3 : lw}" stroke-linecap="round"/>` + [58, 70, 82].map((y) => det(krug(50, y, 3.6), [KR, ZE, SI, ZH][n % 4], m, lw)).join('') }); };
export const zvezdaF = (c, n) => figura({ tela: [{ d: put(skruglit(zvezdaT(50, 54, 52, 5, 0.52), 7)), c }], detali: (m, lw) => (n % 2 ? lico(50, 52, 7, m, lw) : snezhok(50, 54, 17, '#fff', m, lw)) });
export const elkaF = (c, n) => { const d = put(skruglit([[50, 2], [74, 36], [62, 36], [86, 68], [70, 68], [96, 104], [4, 104], [30, 68], [14, 68], [38, 36], [26, 36]], 4)); return figura({ tela: [{ d: put(skruglit([[42, 100], [58, 100], [58, 118], [42, 118]], 2)), c: '#9b6a42' }, { d, c }], detali: (m, lw) => [[50, 30], [38, 58], [62, 60], [26, 92], [50, 88], [74, 92]].map(([x, y], i) => det(krug(x, y, 5), [KR, ZH, GO, RO, OR, FI][(i + n) % 6], m, lw)).join('') }); };
export const konfeta = (c, c2) => figura({ tela: [{ d: put(skruglit([[26, 40], [4, 24], [10, 50], [4, 76], [26, 60]], 3)), c: c2 }, { d: put(skruglit([[74, 40], [96, 24], [90, 50], [96, 76], [74, 60]], 3)), c: c2 }, { d: put(krugT(50, 50, 28)), c, sverhu: (m, lw) => klip(put(krugT(50, 50, 28)), at(20, 20, UZOR.poloski(62, 62, m, lw, c2))) }] });
export const keks = (c, n) => figura({ tela: [{ d: put(skruglit([[20, 62], [80, 62], [70, 108], [30, 108]], 4)), c: ['#ff9f3b', GO, '#9ccf76'][n % 3], sverhu: (m, lw) => lin('M34 64L38 106M50 64V106M66 64L62 106', lw) }, { d: put(gladko([[50, 14], [66, 24], [74, 34], [88, 46], [86, 62], [50, 68], [14, 62], [12, 46], [26, 34], [34, 24]], 7)), c }], detali: (m, lw) => det(krug(50, 14, 7), KR, m, lw) + [[34, 44], [52, 36], [66, 48], [44, 54], [24, 54], [76, 57]].map(([x, y], i) => det(krug(x, y, 2.8), [ZH, GO, KR, '#fff', FI, ZE][i], m, lw)).join('') });
const sharik = (c) => figura({ tela: [{ d: put([[50, 104], [44, 114], [56, 114]]), c }, { d: put(gladko([[50, 6], [80, 16], [92, 48], [76, 84], [50, 105], [24, 84], [8, 48], [20, 16]], 8)), c, sverhu: (m) => (m === C ? '<path d="M24 32Q20 46 26 60" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>' : '') }] });
export const FIGURKI = {
  lampochki: [KR, ZH, SI, ZE, OR, FI, KR, ZH, SI, ZE, OR, FI].map(lampa),
  sapozhki: [[KR, 'sneg', BE], [ZE, 'poloski', ZH], [SI, 'zvyozdy', ZH], ['#fff4dc', 'serdca', KR], [KR, 'goroh', BE], [GO, 'yolki', '#2f6b4f']].map((q) => sapozhok(...q)),
  shary: [[KR, 'sneg', BE], [SI, 'zvyozdy', ZH], [ZE, 'goroh', BE], [ZH, 'poloski', KR], [FI, 'serdca', RO], [GO, 'volny', BE]].map((q) => sharF(...q)),
  pryaniki: [0, 1, 2, 3, 4, 5].map(pryanik),
  assorti: [sharF(KR, 'sneg', BE), elkaF(ZE, 0), zvezdaF(ZH, 1), sapozhok(SI, 'zvyozdy', ZH), pryanik(0), konfeta('#ffffff', KR)],
  sladosti: [keks(RO, 0), konfeta('#ffffff', FI), sharik(KR), keks('#fff4dc', 1), sharik(GO), konfeta('#ffffff', OR)],
  zvyozdy: [ZH, GO, RO, '#9ccf76', OR, FI].map((c, i) => zvezdaF(c, i)),
};
/** Сетка фигурок, у каждой ушко с дырочкой. */
export const nanitke = (list, kol, m) => { const ryadov = Math.ceil(list.length / kol); const [w, h] = [192 / kol, 276 / ryadov]; return sheet(P, list.map((fig, i) => { const [x, y] = [9 + (i % kol) * w, 8 + Math.floor(i / kol) * h]; const k = Math.min((w - 8) / fig.w, (h - 17) / fig.h); const verh = y + 11; const cx = x + w / 2; const cent = fig.uho ?? fig.x + fig.w / 2; return `<path d="M${f(cx - 4.4)} ${f(verh + 5)}V${f(verh - 3)}a4.4 4.4 0 0 1 8.8 0V${f(verh + 5)}Z" fill="${cv(m, '#ffd76b')}" ${o(0.55)}/><circle cx="${f(cx)}" cy="${f(verh - 3)}" r="1.7" fill="#fff" ${o(0.4)}/>` + vpisat(fig, cx - (cent - fig.x) * k, verh, fig.w * k, fig.h * k, m, 0.6); }).join('')); };
/** Гирлянда с фигурками на нитке: для картинок. */
export const nitkaS = (x1, x2, y, provis, list, h, m) => { const yy = (x) => y + provis * 4 * ((x - x1) / (x2 - x1)) * (1 - (x - x1) / (x2 - x1)); return `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + provis * 2} ${x2} ${y}" fill="none" ${o(h * 0.02)}/>` + list.map((fig, i) => { const x = x1 + ((i + 0.5) * (x2 - x1)) / list.length; const k = Math.min(h / fig.h, (((x2 - x1) / list.length) * 0.93) / fig.w); return vpisat(fig, x - (fig.w * k) / 2, yy(x) - h * 0.02, fig.w * k, fig.h * k, m, h * 0.014); }).join(''); };

/* ---------- Объёмные ---------- */
const [KRUG12, ELKA12, SERD12] = [krugT(0, 0, 29.5), skruglit([[0, -31], [15, -10], [8, -10], [22, 10], [12, 10], [28, 31], [-28, 31], [-12, 10], [-22, 10], [-8, -10], [-15, -10]], 2), gladko([[0, 29], [-20, 10], [-29, -8], [-23, -24], [-9, -26], [0, -16], [9, -26], [23, -24], [29, -8], [20, 10]], 7)];
export const OBYOM = { shariki: [KRUG12, [[KR, 'sneg', BE], [SI, 'zvyozdy', ZH]]], yolochki: [ELKA12, [[ZE, 'goroh', ZH], ['#3f9d6b', 'sneg', BE]]], serdechki: [SERD12, [[KR, 'goroh', BE], [RO, 'poloski', BE]]],
  kolokolchiki: [gladko([[0, -31], [11, -27], [17, -13], [19, 4], [30, 19], [27, 26], [0, 28], [-27, 26], [-30, 19], [-19, 4], [-17, -13], [-11, -27]], 7), [['#f2c14e', 'zvyozdy', KR], [KR, 'sneg', BE]]],
  zvyozdochki: [skruglit(zvezdaT(0, 3, 32, 5, 0.52), 3), [[ZH, 'goroh', OR], [SI, 'zvyozdy', BE]]],
  kapelki: [gladko([[0, -31], [9, -25], [24, -2], [26, 12], [16, 27], [0, 31], [-16, 27], [-26, 12], [-24, -2], [-9, -25]], 7), [[FI, 'sneg', BE], [ZE, 'serdca', ZH]]] };
export const obyomnye = (vid, m) => { const [p, cveta] = OBYOM[vid]; const d = put(p); return sheet(P, Array.from({ length: 12 }, (_, i) => { const [c, u, c2] = cveta[i < 6 ? 0 : 1]; return at(41 + (i % 3) * 64, 41 + Math.floor(i / 3) * 66, `<path d="${d}" fill="${cv(m, c)}"/>` + klip(d, at(-34, -34, UZOR[u](68, 68, m, 0.45, c2))) + lin(d, 0.7) + sgib('M0 -32V32')); }).join('') + text('Согните все по пунктиру рисунком внутрь и склейте половинками:', 98, 279, 4.2) + text('шесть штук на одну фигурку. Нитку вложите в середину.', 98, 285, 4.2)); };
/** Готовая объёмная фигурка: видны три створки. */
export const obyom2d = (vid, x, y, r, m, n = 0) => { const [p, cveta] = OBYOM[vid]; const [c, u, c2] = cveta[n % 2]; const stv = (kx, ten) => { const d = put(p.map(([a, b]) => [(a * r * kx) / 30, (b * r) / 30])); return `<path d="${d}" fill="${cv(m, c)}"/>` + klip(d, `<g transform="translate(${-r} ${-r}) scale(${f(r / 34)})">${UZOR[u](72, 72, m, 0.7, c2)}</g>` + (m === C && ten ? `<path d="M0 ${-r * 1.2}V${r * 1.2}H${r * 1.2}V${-r * 1.2}Z" fill="#24425c" opacity=".${ten}"/>` : '')) + lin(d, r * 0.025); }; return at(x, y, stv(1, 0) + stv(0.62, 12) + stv(0.24, 18) + lin(`M0 ${-r}V${r}`, r * 0.02)); };

/* ---------- Бусы ---------- */
export const busy = (nabor, m) => { const v = nabor === 'ng' ? [[KR, 'snezh'], [ZE, 'zv'], ['#fff4dc', 'elka'], [SI, 'snezh'], [ZH, 'pol'], ['#fff4dc', 'trost']] : [[RO, 'serd'], [GO, 'zv'], [ZH, 'goroh'], ['#9ccf76', 'cvet'], [FI, 'zv'], [OR, 'pol']]; return sheet(P, Array.from({ length: 24 }, (_, i) => { const [c, u] = v[(i + Math.floor(i / 4)) % 6]; const d = krug(0, 0, 21.5); return at(33 + (i % 4) * 48, 32 + Math.floor(i / 4) * 46, `<path d="${d}" fill="${cv(m, c)}"/>` + klip(d, { snezh: () => snezhok(0, 0, 14, '#fff', m, 0.6), zv: () => zvyozdochka(0, 1, 13, c === ZE ? ZH : '#fff', m, 0.6), elka: () => elka(0, 1, 15, m, 0.6), pol: () => at(-24, -24, UZOR.poloski(48, 48, m, 0.5, c === ZH ? KR : '#fff')), trost: () => trostochka(0, 0, 13, KR, m, 0.5), serd: () => serdce(0, 1, 12, '#fff', m, 0.6), goroh: () => at(-22, -22, UZOR.goroh(44, 44, m, 0.5, '#fff')), cvet: () => Array.from({ length: 6 }, (_, j) => det(krug(f(8 * Math.sin((j * Math.PI) / 3)), f(-8 * Math.cos((j * Math.PI) / 3)), 5), '#fff', m, 0.5)).join('') + det(krug(0, 0, 4.4), ZH, m, 0.5) }[u]()) + lin(d, 0.7)); }).join('')); };

/* ---------- Картинки шагов ---------- */
const FONs = `<rect width="100" height="100" fill="#eaf3fb"/>`;
const kolco3 = (x, y, r, c, a = 0) => at(x, y, `<path d="M${-r} -5A${r} ${r * 0.5} 0 0 1 ${r} -5V5A${r} ${r * 0.5} 0 0 0 ${-r} 5Z" fill="${c}" opacity=".55" ${o(0.7)}/><path d="M${-r} -5A${r} ${r * 0.5} 0 0 0 ${r} -5V7A${r} ${r * 0.5} 0 0 1 ${-r} 7Z" fill="${c}" ${o(0.8)}/>`, a);
export const shagiKolechki = (nozhnicy) => [
  FONs + [[10, KR], [28, ZE], [46, ZH], [64, SI]].map(([y, c]) => det(`M8 ${y}H78V${y + 12}H8Z`, c, C, 0.7)).join('') + nozhnicy(76, 82, -36, 0.7),
  FONs + kolco3(50, 48, 30, KR) + lin('M50 56V76', 0.01) + text('клей', 50, 88, 6, 's'),
  FONs + kolco3(34, 44, 22, KR) + kolco3(66, 54, 22, ZE, 14),
  FONs + cepochka(2, 98, 26, 26, 9, 9.5, 'ng', C),
];
export const shagiObyom = (nozhnicy) => [
  FONs + [[28, 28], [70, 28], [28, 70]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.6)">${det(put(KRUG12), KR, C, 1)}${klip(put(KRUG12), at(-34, -34, UZOR.sneg(68, 68, C, 0.5, BE)))}${sgib('M0 -30V30')}</g>`).join('') + nozhnicy(74, 76, -36, 0.7),
  FONs + at(40, 50, det(`M0 -34A34 34 0 0 1 0 34Z`, KR, C, 0.9) + det('M0 -34A34 34 0 0 0 0 34Z', '#f0797c', C, 0.9)) + `<path d="M22 14Q46 2 66 16" fill="none" stroke="#2b5f9e" stroke-width="1.800" stroke-linecap="round"/><path d="M-3.600 -3L1.600 0L-3.600 3Z" fill="#2b5f9e" transform="translate(67 16.600) rotate(38)"/>`,
  FONs + `<path d="M50 4V94" stroke="#8a6b3a" stroke-width="1"/>` + obyom2d('shariki', 50, 50, 32, C),
  FONs + `<path d="M0 18Q50 36 100 18" fill="none" ${o(0.9)}/>` + [[20, 24], [50, 27], [80, 24]].map(([x, y], i) => `<path d="M${x} ${y}V${y + 12}" ${o(0.6)}/>` + obyom2d(['shariki', 'yolochki', 'shariki'][i], x, y + 26, 14, C, i)).join(''),
];
export const shagiHorovod = (nozhnicy) => { const [w, h] = [22, 42]; const chel = (x) => at(x, 0, klip(`M0 -1H${w}V${h + 1}H0Z`, obedinit(PANEL.chelovechki(w, h), 0.4, '#ffd23f'))); return [
  FONs + at(6, 28, det(`M0 0H88V${h}H0Z`, '#fff', C, 0.6) + klip(`M0 0H${w}V${h}H0Z`, obedinit(PANEL.chelovechki(w, h), 0.4)) + sgib([1, 2, 3].map((i) => `M${i * w} 0V${h}`).join(''))),
  FONs + [0, 1, 2, 3].map((i) => det(`M${18 + i * 15} ${i % 2 ? 24 : 30}l15 ${i % 2 ? 6 : -6}v44l-15 ${i % 2 ? -6 : 6}Z`, i % 2 ? '#e6edf4' : '#fff', C, 0.7)).join(''),
  FONs + at(34, 24, `<g transform="scale(1.3)">${det(`M0 0H${w}V${h}H0Z`, '#fff', C, 0.5)}${klip(`M0 0H${w}V${h}H0Z`, obedinit(PANEL.chelovechki(w, h), 0.4))}</g>`) + nozhnicy(74, 74, -40, 0.72),
  FONs + at(6, 30, [0, 1, 2, 3].map((i) => chel(i * w)).join('')),
]; };

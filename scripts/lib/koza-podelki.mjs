// Поделки «Коза и овечка»: аппликации, стоячие и качалки, из втулки, на прищепках, игрушки на ёлку, выкройки, плакаты.
import { P, sheet, text } from './listy.mjs';
import { f, gladko, krivaya, krugT, oblako, put, skruglit, vpisat } from './kontury.mjs';
import { cv, klip, nozhnicy, o, serdce, snezhok, tenPod, zvyozdochka } from './ukrasheniya.mjs';
import { ADRES, at, det, kak, lin, okrugl, sgib, slovo } from './podelki.mjs';
import { applikaciya, glaz, osnovaA, ovalT } from './applikaciya.mjs';
import { naklejka, naoborot, risovannaya, sUshkom } from './risovannye.mjs';

const C = 'cvet';
const [SHERST, TEN, KOP, ROG, ROZ, LICO, NOGI, KR] = ['#fffdf4', '#e9e2d4', '#9b7a5a', '#ecd2a6', '#ffb3bd', '#ffe0c2', '#f3cba6', '#e5484d'];
const R = Object.fromEntries(['kolokolchik', 'profil', 'ognennaya', 'kozlik', 'golova', 'golova-ognennaya', 'ovechka', 'barashek', 'golova-ovechki'].map((n) => [n, risovannaya('kozy', n)]));
const GOLOVA = { koza: R.golova, ovechka: R['golova-ovechki'], ognennaya: R['golova-ognennaya'] };

/* ---------- Куски ---------- */
const nozhka = (w, h) => [skruglit([[-w / 2, -h / 2], [w / 2, -h / 2], [w * 0.45, h / 2], [-w * 0.45, h / 2]], 3), (m) => det(put(skruglit([[-w * 0.47, h / 2 - h * 0.2], [w * 0.47, h / 2 - h * 0.2], [w * 0.45, h / 2], [-w * 0.45, h / 2]], 2.6)), KOP, m, 0.5)];
const puchki = (list, m) => `<path d="${list.map(([x, y]) => `M${x} ${y}q1.5 4.5 4 1.5q1 3.5 4 .5`).join('')}" fill="none" stroke="${m === C ? '#cfc5b2' : '#222'}" stroke-width=".7" stroke-linecap="round"/>`;
const zavitki = (list, m, r = 5) => `<path d="${list.map(([x, y]) => `M${f(x - r)} ${y}a${r} ${r} 0 0 1 ${2 * r} 0a${f(r * 0.6)} ${f(r * 0.6)} 0 0 1 ${f(-1.2 * r)} 0`).join('')}" fill="none" stroke="${m === C ? '#cfc5b2' : '#222'}" stroke-width=".7" stroke-linecap="round"/>`;
const HVOST = { koza: gladko([[-7, 14], [-11, 3], [-9, -8], [-3, -20], [-1, -9], [5, -16], [6, -4], [12, -7], [11, 5], [7, 14]], 6), ovechka: oblako(13, 12, 7) };
/** Язычки огня, 36 × 47. */
const PLAMYA = [[0, 20], ...krivaya([0, 20], [-19, 19], [-17, 2]), ...krivaya([-17, 2], [-16, -8], [-12, -15]), ...krivaya([-12, -15], [-11, -6], [-6, -4]), ...krivaya([-6, -4], [-6, -16], [2, -27]), ...krivaya([2, -27], [3, -14], [8, -6]), ...krivaya([8, -6], [11, -9], [13, -16]), ...krivaya([13, -16], [18, -6], [18, 3]), ...krivaya([18, 3], [19, 19], [0, 20]).slice(0, -1)];
const plamya = (kx, ky = kx) => PLAMYA.map(([x, y]) => [x * kx, y * ky]);
/** Голова из рисунка как деталь: точки края и сам рисунок, w — ширина в миллиметрах. */
const golova = (n, kto, w, mesta, sdvig) => { const fig = GOLOVA[kto]; const k = w / fig.w; const [cx, cy] = [fig.x + fig.w / 2, fig.y + fig.h / 2]; return [n, fig.tochki.map(([x, y]) => [(x - cx) * k, (y - cy) * k]), null, mesta, (m) => `<g transform="scale(${Number(k.toFixed(5))}) translate(${f(-cx)} ${f(-cy)})">${fig.risunok(m, 0.6 / k)}</g>`, sdvig]; };

/* ---------- Аппликации по номерам ---------- */
const [NK, NKR] = nozhka(16, 46);
const [NO, NOR] = nozhka(14, 42);
const BANT = skruglit([[0, -4.5], [19, -12], [19, 12], [0, 4.5], [-19, 12], [-19, -12]], 3);
const TELO = gladko([[-50, 0], [-43, -21], [-10, -25], [28, -25], [48, -14], [50, 8], [38, 25], [0, 26], [-38, 25]], 8);
const SHARF = skruglit([[-32, -24], [-18, -9], [0, -5], [18, -9], [32, -24], [36, -9], [19, 9], [20, 30], [4, 31], [3, 13], [-19, 9], [-36, -9]], 3);
const yarus = (w, h) => skruglit([[0, -h / 2], [w / 2, h / 2], [w * 0.17, h * 0.4], [0, h / 2], [-w * 0.17, h * 0.4], [-w / 2, h / 2]], 2.4);
const shariki = (list) => (m) => list.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3" fill="${cv(m, c)}" ${o(0.5)}/>`).join('');
const sneg = (list) => (m) => list.map(([x, y, r]) => snezhok(x, y, r, '#fff', m, 0.6)).join('');
export const APPL = {
  kozochka: { name: 'Козочка у ёлки', fon: ['#cfe7fa', '#ffffff', 224], osnova: (m) => sneg([[26, 68, 5.5], [112, 66, 5], [138, 92, 5.5], [122, 116, 4], [190, 70, 5], [140, 62, 3.6], [22, 176, 4.5], [192, 122, 4], [88, 62, 3.6]])(m) + det('M161 204H171V232H161Z', '#9b6a42', m, 0.7), det: [
    [1, yarus(62, 40), '#3f9d6b', [[166, 192]], shariki([[-14, 9, '#ffd23f'], [12, 10, KR]]), [0, 4]],
    [2, yarus(52, 32), '#4bab78', [[166, 164]], shariki([[8, 7, '#4aa8e8']]), [-2, 4]],
    [3, yarus(40, 30), '#5cba88', [[166, 140]], shariki([[-5, 6, KR]]), [2, 5]],
    [4, skruglit(Array.from({ length: 10 }, (_, i) => { const a = ((i * 36 - 90) * Math.PI) / 180; const r = i % 2 ? 5.5 : 11; return [r * Math.cos(a), r * Math.sin(a)]; }), 1.2), '#ffd23f', [[166, 121]], undefined, [0, 2]],
    [5, NK, TEN, [[52, 205], [70, 210], [104, 210], [122, 205]], NKR, [0, 4]],
    [6, HVOST.koza, SHERST, [[138, 146, 30]], undefined, [2, 0]],
    [7, TELO, SHERST, [[88, 166]], (m) => puchki([[10, -10], [28, 2], [2, 8], [22, 15]], m), [22, 3]],
    [8, SHARF, KR, [[62, 152]], (m) => lin('M4 19H19.500M4 23.500H19.500M8 31V27M12 30.500V27M16 30.500V27', 0.6) + (m === C ? '<path d="M-22 -11L-26 1M22 -11L26 1M-9 -6L-10 11" stroke="#fff" stroke-width="2"/>' : ''), [10, 14]],
    golova(9, 'koza', 80, [[62, 117]], [0, 2]),
  ] },
  ognennaya: { name: 'Огненная коза', fon: ['#d3e8fb', '#ffffff', 224], osnova: (m) => [[26, 72, 5], [150, 68, 6], [184, 92, 5], [120, 82, 4.5], [30, 196, 4.5], [186, 60, 3.6], [128, 62, 3.6]].map(([x, y, r]) => zvyozdochka(x, y, r, '#ffd23f', m, 0.5)).join('') + sneg([[104, 68, 4.5], [168, 104, 4.5], [192, 190, 4.5], [22, 150, 4.5]])(m), det: [
    [1, NK, '#f0a058', [[68, 205], [86, 210], [122, 210], [140, 205]], NKR, [0, 4]],
    [2, plamya(1.05, 1.02), '#f0532d', [[166, 136, 14]], undefined, [-9, 14]],
    [3, plamya(0.56, 0.56), '#ffc93c', [[165, 142, 14]], undefined, [0, 3]],
    [4, TELO, '#ffbe78', [[106, 166]], undefined, [26, 2]],
    [5, plamya(2.05, 1.1), '#f0532d', [[76, 158, 180]], undefined, [-22, -2]],
    [6, plamya(1.05, 0.62), '#ffc93c', [[76, 160, 180]], undefined, [0, 5]],
    golova(7, 'ognennaya', 82, [[76, 119]], [0, 6]),
    [8, plamya(0.72, 0.74), '#f0532d', [[76, 88]], undefined, [-6, 5]],
    [9, plamya(0.36, 0.38), '#ffc93c', [[76, 93]], undefined, [0, 3]],
  ] },
  ovechka: { name: 'Овечка', fon: ['#dff0fb', '#cfe9bd', 222], osnova: (m) => [[24, 238, 5], [46, 248, 5], [184, 240, 5.5], [168, 250, 4.5]].map(([x, y, r]) => at(x, y, Array.from({ length: 5 }, (_, i) => `<circle cx="${f(r * Math.sin((i * 2 * Math.PI) / 5))}" cy="${f(-r * Math.cos((i * 2 * Math.PI) / 5))}" r="${f(r * 0.56)}" fill="${cv(m, '#ffb3cf')}" ${o(0.4)}/>`).join('') + `<circle r="${f(r * 0.5)}" fill="${cv(m, '#ffd23f')}" ${o(0.4)}/>`)).join('') + at(172, 74, det(put(oblako(20, 9, 8)), '#ffffff', m, 0.6)) + at(126, 66, det(put(oblako(14, 7, 7)), '#ffffff', m, 0.6)), det: [
    [1, NO, NOGI, [[84, 208], [104, 214], [138, 214], [158, 208]], NOR, [0, 4]],
    [2, HVOST.ovechka, SHERST, [[184, 154]], undefined, [1, 1]],
    [3, oblako(66, 46, 17), SHERST, [[120, 164]], undefined, [22, 24]],
    golova(4, 'ovechka', 88, [[62, 122]], [0, 2]),
    [5, BANT, '#ff8fb0', [[72, 159, 4]], (m) => det(put(ovalT(5, 5)), '#ff8fb0', m, 0.6), [0, -10]],
    [6, ovalT(8.5, 8.5), '#ffffff', [[126, 140], [150, 146], [112, 160], [138, 166], [163, 168], [120, 186]], (m) => zavitki([[0, 1.5]], m, 4.6), [0, 2]],
  ] },
};
const ZAG = { kozochka: ['С НОВЫМ ГОДОМ!', 20.5, KR, 'Подпишите работу внизу первого листа.'], ognennaya: ['ОГНЕННАЯ КОЗА', 21, '#f0532d', 'Из жёлтой фольги огонь получится ярче.'], ovechka: ['ОВЕЧКА', 27, '#ff8fb0', 'Вместо кружков можно взять ватные диски.'] };
export const applikacii = Object.fromEntries(Object.entries(APPL).map(([id, a]) => [id, { listy: (m) => applikaciya(a, m, ZAG[id], ZAG[id][3]), gotov: (m) => [osnovaA(a, m, true), [10, 50, 190, 208]] }]));

/** Кудрявая овечка: кружки под вату, салфетку или пластилин. */
const krugi = (rx, ry, r) => { const out = []; const sh = r * 2.16; for (let j = -8; j <= 8; j++) for (let i = -10; i <= 10; i++) { const [x, y] = [(i + (j % 2 ? 0.5 : 0)) * sh, j * sh * 0.88]; if ((x / (rx - r)) ** 2 + (y / (ry - r)) ** 2 <= 1) out.push([x, y]); } return out; };
const cvetok5 = (x, y, m, c) => at(x, y, Array.from({ length: 5 }, (_, i) => `<circle cx="${f(6 * Math.sin((i * 2 * Math.PI) / 5))}" cy="${f(-6 * Math.cos((i * 2 * Math.PI) / 5))}" r="3.6" fill="${cv(m, c)}" ${o(0.5)}/>`).join('') + `<circle r="3" fill="${cv(m, '#ffd23f')}" ${o(0.5)}/>`);
const kudri = (m, gotovo) => {
  const [x, y, rx, ry, r] = [118, 164, 76, 58, 8.4];
  const d = okrugl(9, 9, 192, 252, 8);
  return klip(d, `<rect x="9" y="9" width="192" height="252" fill="${cv(m, '#dff0fb')}"/><path d="M0 222Q60 212 105 220T210 214V270H0Z" fill="${cv(m, '#bfe3a8')}" ${o(0.7)}/>`) + lin(d, 0.8) +
    slovo('КУДРЯВАЯ ОВЕЧКА', 105, 34, 17.5, m, '#ff8fb0') + cvetok5(24, 240, m, '#ff8fb0') + cvetok5(186, 236, m, '#ffb566') + cvetok5(42, 252, m, '#fff') +
    [[84, 226], [106, 232], [144, 232], [164, 226]].map(([a, b]) => { const [p, r2] = nozhka(15, 40); return at(a, b, det(put(p), NOGI, m, 0.8) + r2(m)); }).join('') + at(x + rx - 2, y - 12, det(put(HVOST.ovechka), gotovo ? '#fff' : '#a9d3f2', m, 0.8)) +
    det(put(oblako(rx + 5, ry + 5, 19, x, y)), '#a9d3f2', m, 0.9) + krugi(rx, ry, r).map(([a, b]) => (gotovo ? det(put(oblako(r * 1.44, r * 1.38, 7, x + a, y + b)), '#fff', m, 0.5) : `<circle cx="${f(x + a)}" cy="${f(y + b)}" r="${r}" fill="#fff" stroke="#6f8ba5" stroke-width=".6" stroke-dasharray="2.2 1.7"/>`)).join('') +
    vpisat(GOLOVA.ovechka, 14, 58, 100, 82, m, 0.8);
};
export const kudryavaya = { listy: (m) => [sheet(P, kudri(m) + text('Приклейте на кружки комочки ваты, кусочки салфетки или шарики из пластилина.', 105, 272, 4.7) + text('А можно ставить точки пальчиком в краске.', 105, 279.5, 4.7) + ADRES, false)], gotov: (m) => [kudri(m, true), [9, 9, 192, 252]] };

/* ---------- Стоит на столе: лист, согнутый по спинке ---------- */
const BOK = 'M12 9H32a3 3 0 0 1 3 3V29a12 12 0 0 0 12 12H121a12 12 0 0 0 12 -12V12a3 3 0 0 1 3 -3H156a3 3 0 0 1 3 3V180a3 3 0 0 1 -3 3H136a3 3 0 0 1 -3 -3V163a12 12 0 0 0 -12 -12H47a12 12 0 0 0 -12 12V180a3 3 0 0 1 -3 3H12a3 3 0 0 1 -3 -3V12a3 3 0 0 1 3 -3Z';
const UZOR = { koza: [puchki, [[24, 116], [52, 124], [80, 114], [108, 126], [134, 116], [66, 138], [96, 140], [20, 138], [140, 138]]], ovechka: [zavitki, [[22, 116], [42, 124], [62, 116], [84, 126], [106, 116], [126, 125], [146, 116], [52, 141], [74, 142], [98, 143], [118, 142], [22, 140], [144, 142]]] };
const KTO = Object.keys(UZOR);
const kopyta = (m) => [9, 133].flatMap((x) => [9, 172].map((y) => `<rect x="${x}" y="${y}" width="26" height="11" fill="${cv(m, KOP)}" ${o(0.6)}/>`)).join('');
const cvetBoka = (kto) => (kto === 'koza' ? SHERST : '#fff8ec');
/** Туловище-развёртка: два бока и спинка между пунктирами. */
export const tulovishche = (kto, m) => { const [uzor, tochki] = UZOR[kto]; return `<path d="${BOK}" fill="${cv(m, cvetBoka(kto))}"/>` + klip(BOK, kopyta(m) + uzor(tochki, m) + `<g transform="translate(0 192) scale(1 -1)">${uzor(tochki, m)}</g>`) + `<path d="${BOK}" fill="none" ${o(0.9)}/>` + sgib('M9 87H159M9 105H159'); };
const FON = (m) => `<rect width="100" height="100" fill="${cv(m, '#eaf3fb')}"/>`;
export const stoyachaya = Object.fromEntries(KTO.map((kto) => [kto, {
  listy: (m) => [sheet(P, tulovishche(kto, m) +
    '<g fill="none" stroke="#999" stroke-width=".4" stroke-dasharray="1.5 1.2"><rect x="13" y="88" width="20" height="16"/><rect x="141" y="88" width="15" height="16"/></g>' + text('шея', 23, 97.6, 4, 's') + text('хвост', 148.5, 97.4, 3.6, 's') +
    det(okrugl(172, 12, 16, 52, 2), cvetBoka(kto), m, 0.8) + sgib('M172 32H188') + text('к спинке', 180, 23.5, 3.2, 's') + text('к голове', 180, 49, 3.2, 's') +
    at(180, 90, det(put(HVOST[kto]), cvetBoka(kto), m, 0.8)) + text('хвостик', 180, 113, 3.6, 's') +
    vpisat(GOLOVA[kto], 9, 190, 92, 78, m, 0.8) +
    kak(['1. Вырежьте все детали.', '2. Согните туловище по двум', '    пунктирам. Оно встанет на ножки.', '3. Согните шею уголком. Короткий', '    край приклейте на спинку,', '    к длинному приклейте голову.', '4. Приклейте хвостик.'], 110, 200, 4.9, 7.8))],
  gotov: (m) => [FON(m) + `<g transform="translate(-1.5 6) scale(.94)">${m === C ? tenPod(62, 85, 38, 5) : ''}${stoit2d(kto, m)}</g>`, [0, 0, 100, 100]],
}]));
/** Как стоит: ближний бок, спинка и дальние ножки в косой проекции. */
const BOK2D = 'M0 0H63V30a1.5 1.5 0 0 1 -1.5 1.5H53.5a1.5 1.5 0 0 1 -1.5 -1.5V23.5a5 5 0 0 0 -5 -5H16a5 5 0 0 0 -5 5V30a1.5 1.5 0 0 1 -1.5 1.5H1.5a1.5 1.5 0 0 1 -1.5 -1.5Z';
export function stoit2d(kto, m, chasti = 'шея голова хвост') {
  const [x, y, dx, dy] = [26, 52, 10, -8];
  const [uzor, tochki] = UZOR[kto];
  const c = cvetBoka(kto);
  const bok = (fill, detali) => `<path d="${BOK2D}" fill="${cv(m, fill)}" ${o(0.8)}/>${klip(BOK2D, `<rect y="27" width="63" height="5" fill="${cv(m, KOP)}" ${o(0.5)}/>${detali ? `<g transform="translate(-3.8 -44.2) scale(.42)">${uzor(tochki, m)}</g>` : ''}`)}<path d="${BOK2D}" fill="none" ${o(0.8)}/>`;
  return `<g transform="translate(${x + dx} ${y + dy})">${bok('#d9cfbd')}</g><path d="M${x} ${y}h63l${dx} ${dy}h-63Z" fill="${cv(m, c)}" ${o(0.8)}/>` + (chasti.includes('хвост') ? at(x + 66, y - 9, det(put(HVOST[kto]), c, m, 1.4), 14, 0.6) : '') + `<g transform="translate(${x} ${y})">${bok(c, true)}</g>` +
    (chasti.includes('шея') ? det(`M${x + 4} ${y - 2}L${x + 8} ${y - 20}h7l-2 18Z`, c, m, 0.7) : '') + (chasti.includes('голова') ? vpisat(GOLOVA[kto], 3, 8, 50, 44, m, 0.7) : '');
}

/* ---------- Качалка: круг, согнутый пополам ---------- */
const POLKRUG = 'M15 99a90 90 0 0 0 180 0Z';
const KOLCO = 'M15 99a90 90 0 0 0 180 0H183a78 78 0 0 1 -156 0Z';
const bochok = (kto, m) => klip(POLKRUG, [66, 144].map((x) => { const d = `M${x - 12} 140Q${x - 12} 128 ${x} 128T${x + 12} 140V200H${x - 12}Z`; return det(d, kto === 'koza' ? TEN : NOGI, m, 0.8) + klip(d, det(KOLCO, KOP, m, 0.8)) + lin(d, 0.8); }).join('') + UZOR[kto][0](kto === 'koza' ? [[40, 112], [64, 114], [92, 110], [104, 134], [122, 114], [150, 112], [98, 158], [172, 112]] : [[36, 114], [56, 112], [78, 118], [100, 112], [122, 119], [144, 112], [166, 114], [92, 138], [114, 142], [102, 164]], m));
export const kachaetsya = (kto, m) => `<path d="M13 86Q18 93 26 95M95 86Q90 93 82 95" fill="none" stroke="#e8415a" stroke-width="1.7" stroke-linecap="round"/><g transform="rotate(-5 54 60)">${at(91, 43, det(put(HVOST[kto]), cvetBoka(kto), m, 1.4), 18, 0.6)}<g transform="translate(9 5.5) scale(.43)"><path d="${POLKRUG}" fill="${cv(m, cvetBoka(kto))}"/>${bochok(kto, m)}<path d="${POLKRUG}" fill="none" ${o(1.9)}/></g>${vpisat(GOLOVA[kto], 3, 9, 52, 46, m, 0.7)}</g>`;
export const kachalka = Object.fromEntries(KTO.map((kto) => [kto, {
  listy: (m) => [sheet(P, `<circle cx="105" cy="99" r="90" fill="${cv(m, cvetBoka(kto))}"/>` + bochok(kto, m) + `<g transform="translate(0 198) scale(1 -1)">${bochok(kto, m)}</g><circle cx="105" cy="99" r="90" fill="none" ${o(0.9)}/>` + sgib('M15 99H195') + text('согнуть пополам', 105, 97.4, 3.6, 's') +
    vpisat(GOLOVA[kto], 9, 194, 92, 80, m, 0.8) + at(186, 210, det(put(HVOST[kto]), cvetBoka(kto), m, 0.8)) +
    kak(['1. Вырежьте круг, голову и хвостик.', '2. Согните круг пополам рисунком', '    наружу.', '3. С одного края приклейте голову,', '    с другого хвостик.', '4. Поставьте на стол и качните.'], 108, 234, 4.9, 7.8))],
  gotov: (m) => [FON(m) + (m === C ? tenPod(54, 91, 26, 3.5) : '') + kachaetsya(kto, m), [0, 0, 100, 100]],
}]));

/* ---------- Из втулки: полоска вокруг втулки и голова ---------- */
const poloska = (kto, m) => {
  const [W, H] = [150, 95];
  const c = cvetBoka(kto);
  const lapa = (s) => at(W / 2 + s * 30, 40, det(put(skruglit([[-8, -16], [8, -16], [7, 18], [-7, 18]], 5)), c, m, 0.7) + det(put(skruglit([[-7.3, 9], [7.3, 9], [7, 19], [-7, 19]], 3)), KOP, m, 0.6), s * 16);
  const stopa = (s) => det(`M${W / 2 + s * 16 - 13} ${H}V${H - 6}a13 11 0 0 1 26 0V${H}Z`, KOP, m, 0.7) + lin(`M${W / 2 + s * 16} ${H - 16.5}V${H - 8}`, 0.6);
  return `<rect width="${W}" height="${H}" fill="${cv(m, c)}" ${o(0.8)}/><path d="M${W} 0L${W + 10} 4V${H - 4}L${W} ${H}Z" fill="#fff" ${o(0.5)}/><text class="s" font-size="3.4" transform="translate(${W + 6.2} ${H / 2}) rotate(90)">клей</text>` + klip(`M0 0H${W}V${H}H0Z`, UZOR[kto][0]([[12, 20], [30, 34], [12, 54], [32, 66], [14, 82], [138, 20], [118, 32], [136, 52], [116, 66], [134, 82]], m) + `<ellipse cx="${W / 2}" cy="62" rx="25" ry="32" fill="${cv(m, kto === 'koza' ? '#fff' : LICO)}" ${o(0.6)}/>` + (kto === 'koza' ? `<path d="M${W / 2 - 30} 0Q${W / 2} 26 ${W / 2 + 30} 0" fill="none" stroke="#222" stroke-width="8.5"/><path d="M${W / 2 - 30} 0Q${W / 2} 26 ${W / 2 + 30} 0" fill="none" stroke="${cv(m, KR)}" stroke-width="7"/>` : serdce(W / 2, 58, 11, KR, m, 0.7)) + lapa(-1) + lapa(1) + stopa(-1) + stopa(1));
};
export const vtulka2d = (kto, x, y, k, m) => { const c = cvetBoka(kto); const d = 'M-24 0V66a24 7 0 0 0 48 0V0Z'; return `<g transform="translate(${x} ${y}) scale(${k})">${at(27, 44, det(put(HVOST[kto]), c, m, 1), 30, 0.8)}<ellipse cx="0" cy="0" rx="24" ry="7" fill="${cv(m, '#d9cfbd')}" ${o(0.9)}/><path d="${d}" fill="${cv(m, c)}"/>${klip(d, `<g transform="translate(-60 -15) scale(.8 .93)">${poloska(kto, m)}</g>`)}<path d="${d}" fill="none" ${o(1)}/>${vpisat(GOLOVA[kto], -33, -37, 66, 52, m, 0.9)}</g>`; };
export const vtulki = {
  listy: (m) => [sheet(P, at(20, 9, poloska('koza', m)) + at(20, 108, poloska('ovechka', m)) + vpisat(GOLOVA.koza, 9, 209, 68, 58, m, 0.7) + vpisat(GOLOVA.ovechka, 80, 209, 74, 58, m, 0.7) + at(170, 226, det(put(HVOST.koza), SHERST, m, 0.7)) + at(187, 252, det(put(HVOST.ovechka), '#fff8ec', m, 0.7)) + text('Оберните втулку полоской и склейте, лишнее отрежьте. Приклейте голову спереди и хвостик сзади.', 12, 277, 4.1, 'l') + text('Без втулки тоже можно: сверните полоску трубочкой.', 12, 283.5, 4.1, 'l'))],
  gotov: (m) => [FON(m) + (m === C ? tenPod(29, 88, 21, 4) + tenPod(72, 92, 21, 4) : '') + vtulka2d('koza', 29, 38, 0.68, m) + vtulka2d('ovechka', 72, 42, 0.68, m), [0, 0, 100, 100]],
};

/* ---------- На прищепках: туловище без ножек, лицо и оборот ---------- */
const bezNozhek = (kto, m, lw = 0.8) => at(85, 36, det(put(HVOST[kto]), cvetBoka(kto), m, lw), 24, 0.8) + (kto === 'koza' ? at(50, 53, det(put(TELO.map(([x, y]) => [x * 0.76, y])), SHERST, m, lw)) + puchki([[52, 42], [66, 54], [48, 62]], m) : det(put(oblako(39, 27, 13, 50, 54)), '#fff8ec', m, lw) + zavitki([[62, 46], [74, 57], [56, 62]], m, 4.4)) + vpisat(GOLOVA[kto], 1, 1, 56, 48, m, lw);
const prishchepka = (x, y, m) => `<g transform="translate(${x} ${y})">${[-1, 1].map((s) => `<path d="M${s * 0.4} -14L${s * 3.8} -14L${s * 4.4} 6L${s * 2.6} 14H${s * 0.6}Z" fill="${cv(m, s > 0 ? '#d9a866' : '#e8bd80')}" ${o(0.6)}/>`).join('')}<rect x="-4.6" y="-3.6" width="9.2" height="2.6" rx="1.2" fill="${cv(m, '#aab4be')}" ${o(0.5)}/></g>`;
export const naPrishchepkah = (kto, x, y, k, m) => `<g transform="translate(${x} ${y}) scale(${k})">${prishchepka(30, 86, m)}${prishchepka(70, 86, m)}${bezNozhek(kto, m, 1)}</g>`;
export const prishchepki = {
  listy: (m) => [sheet(P, KTO.map((kto, r) => at(11, 14 + r * 100, bezNozhek(kto, m)) + `<g transform="translate(199 ${14 + r * 100}) scale(-1 1)">${bezNozhek(kto, m)}</g>`).join('') + kak(['1. Вырежьте обе половинки: они смотрят в разные стороны.', '2. Склейте их белой стороной внутрь. Для прочности вложите картон.', '3. Прицепите снизу две деревянные прищепки. Это ножки.'], 14, 222, 5, 9))],
  gotov: (m) => [FON(m) + (m === C ? tenPod(30, 54, 25, 3) + tenPod(68, 96, 26, 3) : '') + naPrishchepkah('koza', 4, 2, 0.52, m) + naPrishchepkah('ovechka', 41, 42, 0.54, m), [0, 0, 100, 100]],
};

/* ---------- Игрушки на ёлку: две стороны и ушко ---------- */
const NABOR = { 1: ['kolokolchik', 'ognennaya', 'kozlik'], 2: ['ovechka', 'profil', 'barashek'] };
/** Еловая ветка от x1 до x2 и игрушка на нитке под ней. */
export const vetka = (x1, x2, y, m, k = 1) => { const n = Math.round((x2 - x1) / (3.6 * k)); const yy = (x) => y - 5 * k * Math.sin(((x - x1) / (x2 - x1)) * Math.PI); return `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${f(y - 10 * k)} ${x2} ${y}" fill="none" stroke="${m === C ? '#8a5a3a' : '#222'}" stroke-width="${2.4 * k}"/>` + Array.from({ length: n }, (_, i) => { const x = x1 + ((i + 0.5) * (x2 - x1)) / n; return `<path d="M${f(x)} ${f(yy(x))}l${(i % 2 ? 4 : -2) * k} ${(i % 2 ? 7 : -7) * k}" stroke="${m === C ? (i % 3 ? '#3f9d6b' : '#57b384') : '#222'}" stroke-width="${(m === C ? 1.7 : 0.8) * k}" stroke-linecap="round"/>`; }).join(''); };
export const visit = (id, x, y0, y, h, m) => { const fig = R[id]; const k = h / fig.h; return `<path d="M${x} ${y0}V${f(y + (fig.verh - fig.y) * k)}" stroke="${m === C ? '#c9a24a' : '#222'}" stroke-width=".7"/>${naklejka(fig, x + (fig.x + fig.w / 2 - fig.cx) * k, y + h, h, m, 1.2)}`; };
export const igrushki = Object.fromEntries(Object.entries(NABOR).map(([n, list]) => [n, {
  listy: (m) => [sheet(P, list.map((id, r) => sUshkom(R[id], 11, 9 + r * 91, 90, 86, m) + sUshkom(naoborot(R[id]), 109, 9 + r * 91, 90, 86, m)).join('') + text('Вырежьте обе половинки и склейте. Проколите дырочку в ушке и проденьте нитку.', 12, 286, 4.1, 'l'))],
  gotov: (m) => [FON(m) + visit(list[0], 27, 8, 24, 38, m) + visit(list[1], 73, 8, 30, 36, m) + visit(list[2], n === '1' ? 48 : 50, 6, n === '1' ? 54 : 62, n === '1' ? 43 : 35, m) + vetka(-4, 104, 11, m), [0, 0, 100, 100]],
}]));

/* ---------- Выкройка из фетра или фоамирана ---------- */
const TULOV = gladko([[0, -40], [14, -36], [22, -18], [30, 10], [27, 31], [0, 40], [-27, 31], [-30, 10], [-22, -18], [-14, -36]], 6);
const GOLK = gladko([[0, -31], [18, -28], [28, -12], [25, 8], [15, 24], [0, 31], [-15, 24], [-25, 8], [-28, -12], [-18, -28]], 6);
const GOLO = ovalT(27, 32);
const ROGA = gladko([[-8, 15], [-8, 0], [-3, -13], [8, -22], [17, -23], [12, -13], [8, -2], [8, 15]], 6);
const UHO = gladko([[-21, 0], [-12, -8], [4, -10], [17, -5], [23, 2], [14, 7], [0, 9], [-13, 6]], 5);
const UHO2 = UHO.map(([x, y]) => [x * 0.66, y * 0.52]);
const BOROD = gladko([[-9, -9], [0, -11], [9, -9], [7, 3], [1, 16], [-5, 5]], 5);
const shov = (p, k = 0.9) => `<path d="${put(p.map(([x, y]) => [x * k, y * k]))}" fill="none" stroke="#8a8174" stroke-width=".6" stroke-dasharray="2.4 1.8"/>`;
const podpis = (x, y, slova) => slova.map((s, i) => text(s, x, y + i * 5, 3.9, 's')).join('');
const NOS = (m) => `<path d="M-4.4 6H4.4L0 10.6Z" fill="${cv(m, '#ff9db0')}" ${o(0.6)}/>` + lin('M0 10.6Q-1 16.5 -8.5 14M0 10.6Q1 16.5 8.5 14', 0.9);
const vytulka = (kto, m) => {
  const c = cvetBoka(kto);
  const noga = (x, y, a) => at(x, y, det(put(ovalT(9, 17)), kto === 'koza' ? c : NOGI, m, 0.8) + klip(put(ovalT(9, 17)), det('M-20 7H20V30H-20Z', KOP, m, 0.8)) + lin(put(ovalT(9, 17)), 0.8), a);
  const uhi = [-1, 1].map((s) => `<g transform="translate(${s * 38} -10) scale(${s} 1) rotate(10)">${det(put(UHO), c, m, 0.8)}${det(put(UHO2), ROZ, m, 0.6)}</g>`).join('');
  const lico = [-12, 12].map((x) => glaz(x, -4, 4.2)).join('') + NOS(m) + (m === C ? [-1, 1].map((s) => `<ellipse cx="${s * 17}" cy="6" rx="4.4" ry="3" fill="${ROZ}"/>`).join('') : '');
  return at(26, 26, det(put(HVOST[kto]), c, m, 0.8), 62, 0.9) + noga(-19, 42, 6) + noga(19, 42, -6) + det(put(TULOV), c, m, 0.8) + shov(TULOV) + noga(-27, 2, 26) + noga(27, 2, -26) + at(0, -62, kto === 'koza'
    ? [-1, 1].map((s) => `<g transform="translate(${s * 14} -36) scale(${s} 1)">${det(put(ROGA), ROG, m, 0.8)}</g>`).join('') + uhi + at(0, 38, det(put(BOROD), c, m, 0.8)) + det(put(GOLK), c, m, 0.8) + shov(GOLK) + lico
    : uhi + det(put(GOLO), LICO, m, 0.8) + shov(GOLO) + det(put(oblako(33, 17, 9, 0, -26)), '#fff', m, 0.8) + at(0, 4, lico));
};
export const vykroyka = Object.fromEntries(KTO.map((kto) => [kto, {
  listy: () => { const K = 'kontur'; const d = (p, x, y, a = 0, k = 1) => at(x, y, det(put(p.map(([u, v]) => [u * k, v * k])), '#fff', K, 0.7), a); const noga = put(ovalT(10, 19)); return [sheet(P,
    d(TULOV, 46, 56, 0, 1.1) + podpis(46, 54, ['туловище', '2 детали']) + d(kto === 'koza' ? GOLK : GOLO, 118, 48, 0, 1.1) + podpis(118, 46, ['голова', '2 детали']) +
    (kto === 'koza' ? [24, 54].map((x) => d(ROGA, x, 132)).join('') + podpis(39, 156, ['рожки, 2']) + d(BOROD, 84, 128, 0, 1.1) + podpis(84, 156, ['бородка, 1']) + d(HVOST.koza, 114, 130, 0, 1.1) + podpis(114, 156, ['хвостик, 1'])
      : d(oblako(37, 20, 10), 52, 130) + podpis(52, 128, ['кудряшки', '2 детали']) + d(HVOST.ovechka, 112, 130, 0, 1.15) + podpis(112, 154, ['хвостик, 1'])) +
    [28, 56].map((y) => d(UHO, 176, y)).join('') + podpis(176, 74, ['ушки, 2']) + [92, 110].map((y) => d(UHO2, 176, y, 0, 1.06)).join('') + podpis(176, 124, ['серединки ушек, 2', 'из розового']) +
    [24, 50, 76, 102].map((x) => at(x, 186, `<path d="${noga}" fill="#fff" ${o(0.7)}/>`) + klip(`M${x - 12} 193H${x + 12}V210H${x - 12}Z`, at(x, 186, lin(noga, 0.7))) + lin(`M${f(x - 9.3)} 193H${f(x + 9.3)}`, 0.6)).join('') + podpis(63, 212, ['лапки, 4. Ниже черты — копытца, 4 коричневые']) +
    `<g transform="translate(163 210) scale(.5)">${vytulka(kto, m2)}</g>` + text('так получится', 163, 250, 3.8, 's') +
    kak(['1. Вырежьте детали из фетра или фоамирана.', '2. Лицо: глаза-бусинки, нос и улыбка нитками.', '3. Вставьте ушки' + (kto === 'koza' ? ' и рожки' : '') + ' между половинками головы.', '4. Сшейте или склейте половинки, внутрь положите', '    вату. Приклейте голову, лапки и хвостик.'], 14, 232, 4.7, 7.6))]; },
  gotov: () => [FON(C) + tenPod(50, 91, 22, 3) + `<g transform="translate(50 63) scale(.47)">${vytulka(kto, C)}</g>`, [0, 0, 100, 100]],
}]));
const m2 = 'chb';

/* ---------- Плакат «С Новым годом» ---------- */
/** Герой с белой каймой, без тени: тень в PDF превращается в картинку. */
const skaymoj = (fig, x, y, w, h, m, kayma = 2.4) => { const k = Math.min(w / fig.w, h / fig.h); return `<g transform="translate(${f(x + (w - fig.w * k) / 2 - fig.x * k)} ${f(y + (h - fig.h * k) / 2 - fig.y * k)}) scale(${Number(k.toFixed(5))})">${fig.kayma(kayma / k)}${fig.risunok(m, 0.7 / k)}</g>`; };
const elka = (x, y, k, m) => at(x, y, det('M-5 -10H5V6H-5Z', '#9b6a42', m, 0.8) + [[62, 40, -28, '#3f9d6b'], [52, 32, -56, '#4bab78'], [40, 30, -80, '#5cba88']].map(([w, h, dy, c]) => at(0, dy, det(put(yarus(w, h)), c, m, 0.8))).join('') + [[-13, -18, '#ffd23f'], [12, -17, KR], [6, -47, '#4aa8e8'], [-8, -46, '#ff8fb0'], [-3, -73, '#ffd23f']].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="3.2" fill="${cv(m, c)}" ${o(0.6)}/>`).join('') + zvyozdochka(0, -98, 10, '#ffd23f', m, 0.7), 0, k);
const PLAKAT = {
  ognennaya: ['#fff1d2', KR, (m) => vpisat(R.ognennaya, 18, 54, 174, 172, m, 0.9)],
  vmeste: ['#cfe5fa', '#3f86c9', (m) => skaymoj(R.kolokolchik, 16, 52, 130, 128, m) + skaymoj(R.ovechka, 84, 128, 108, 100, m)],
  kozlik: ['#cfe5fa', KR, (m) => elka(43, 214, 1, m) + elka(172, 206, 0.84, m) + skaymoj(R.kozlik, 48, 50, 114, 180, m)],
};
const TOCHKI = [[26, 64, 5], [184, 62, 5.5], [24, 112, 4], [188, 120, 4.5], [30, 178, 4.5], [182, 186, 5], [70, 56, 3.5], [140, 57, 3.5], [22, 232, 5], [188, 236, 5]];
const plakatL = (id, m) => { const [fon, c, geroi] = PLAKAT[id]; const d = okrugl(9, 9, 192, 279, 8); return det(d, fon, m, 0.01) + (id === 'ognennaya' ? TOCHKI.map(([x, y, r], i) => zvyozdochka(x, y, r, i % 2 ? '#ffd23f' : '#ff9f3b', m, 0.5)).join('') : klip(d, `<path d="M0 206Q60 190 110 204T220 196V300H0Z" fill="#fff" ${o(m === C ? 0.01 : 0.6)}/>`) + TOCHKI.slice(0, 8).filter((_, i) => id !== 'vmeste' || ![0, 2, 6].includes(i)).map(([x, y, r]) => snezhok(x, y, r * 1.3, '#fff', m, 0.7)).join('')) + lin(d, 0.8) + slovo('С НОВЫМ ГОДОМ!', 105, 42, 20.5, m, c) + geroi(m) + slovo('2027', 105, 272, 56, m, c); };
/** Картинки к шагам «Коза, которая стоит». */
export const shagiStoit = () => {
  const strelka = (d, [x, y, a]) => `<path d="${d}" fill="none" stroke="#e8415a" stroke-width="1.8" stroke-linecap="round"/><path d="M-3.6 -3L1.6 0L-3.6 3Z" fill="#e8415a" transform="translate(${x} ${y}) rotate(${a})"/>`;
  const telo = (chasti, dy = 4) => FON(C) + `<g transform="translate(-1.5 ${dy}) scale(.94)">${tenPod(62, 85, 38, 5)}${stoit2d('koza', C, chasti)}</g>`;
  return [
    FON(C) + `<g transform="translate(6 12) scale(.4)">${tulovishche('koza', C)}</g>` + vpisat(GOLOVA.koza, 70, 14, 28, 26, C, 0.5) + at(84, 58, det(put(HVOST.koza), SHERST, C, 1), 0, 0.62) + nozhnicy(76, 84, -40, 0.62),
    telo('', 0) + strelka('M10 40Q4 58 14 72', [14.500, 73, 58]) + strelka('M92 30Q99 44 93 58', [92.500, 59, 115]),
    telo('шея', 6) + vpisat(GOLOVA.koza, 3, 3, 42, 37, C, 0.7) + strelka('M52 20Q60 30 48 40', [47, 41, 140]),
    telo('шея голова хвост', 6) + strelka('M88 18Q94 24 91 33', [90.600, 34.500, 105]),
  ];
};
export const plakaty = Object.fromEntries(Object.keys(PLAKAT).map((id) => [id, { listy: (m) => [sheet(P, plakatL(id, m) + ADRES, false)] }]));

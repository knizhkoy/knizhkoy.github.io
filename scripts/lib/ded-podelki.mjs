// Поделки «Дед Мороз и Снегурочка»: из конуса, из втулки, аппликации по номерам, борода из ваты, подвижный, стоячие фигурки, плакат.
import { P, sheet, text } from './listy.mjs';
import { f, gladko, oblako, put, skruglit, vpisat } from './kontury.mjs';
import { cv, klip, nozhnicy, o, snezhok, tenPod, zvyozdochka } from './ukrasheniya.mjs';
import { ADRES, at, det, kak, lin, okrugl, sgib, slovo } from './podelki.mjs';
import { applikaciya, osnovaA, ovalT } from './applikaciya.mjs';
import { risovannaya } from './risovannye.mjs';
import { marka, pechat } from './pisma.mjs';

const C = 'cvet';
export const R = Object.fromEntries(['ded', 'snegurochka', 'golova-deda', 'golova-snegurochki', 'sani', 'zayac', 'snegir', 'terem'].map((n) => [n, risovannaya('dedmoroz', n)]));
const [KR, GOL, SIN, MEH, SER, MESH] = ['#e0382f', '#7cc4ee', '#3f86c9', '#ffffff', '#9b948b', '#ecdcb9'];
/** Чем отличаются дедушка и внучка. */
export const KTO = {
  ded: { golova: R['golova-deda'], shuba: KR, varezhka: SIN, obuv: SER, imya: 'ДЕД МОРОЗ' },
  sneg: { golova: R['golova-snegurochki'], shuba: GOL, varezhka: '#ffffff', obuv: '#ffffff', imya: 'СНЕГУРОЧКА' },
};
const FON = (m) => `<rect width="100" height="100" fill="${cv(m, '#eaf3fb')}"/>`;

/* ---------- Куски ---------- */
const VAREZHKA = gladko([[-7, -9], [6, -9], [8, 0], [6, 9], [-1, 11], [-7, 7], [-12, 3], [-12, -3], [-7, -2]], 5);
const VALENOK = gladko([[-7, -9], [6, -9], [7, 0], [12, 3], [13, 8], [8, 10], [-6, 10], [-8, 4]], 5);
/** Рукав с опушкой и варежкой одним куском, 22 × 62; z — в какую сторону палец. */
const RUKAV = skruglit([[-8, -30], [8, -30], [11, 8], [-11, 8]], 4);
const ruka = (q, m, z = 1) => `<g transform="scale(${z} 1)">${det(put(VAREZHKA.map(([x, y]) => [x, y + 23])), q.varezhka, m, 0.7)}</g>` + det(put(RUKAV), q.shuba, m, 0.7) + snezhok(0, -10, 4.6, '#fff', m, 0.6) + det(okrugl(-13, 5, 26, 9, 4.5), MEH, m, 0.7);
const meshok = (m) => det('M-15 -14Q-22 6 -20 18Q-19 25 0 25T20 18Q22 6 15 -14Z', MESH, m, 0.8) + det(okrugl(-12, -30, 13, 14, 1), '#4bab78', m, 0.6) + lin('M-5.500 -30V-16', 0.6) + det(okrugl(0, -27, 14, 12, 1), '#ffd23f', m, 0.6) + lin('M7 -27V-15', 0.6) + det(gladko([[-17, -14], [-9, -18], [0, -15], [9, -18], [17, -14], [12, -9], [0, -10], [-12, -9]], 5).reduce((s, [x, y], i) => `${s}${i ? 'L' : 'M'}${f(x)} ${f(y)}`, '') + 'Z', MESH, m, 0.7) + lin('M-13 -9Q0 -5 13 -9', 1.4);
const konvertik = (m) => det(okrugl(-17, -12, 34, 24, 1.5), '#fff6df', m, 0.8) + lin('M-17 -11L0 3L17 -11', 0.7) + det(put(ovalT(4, 4, 0, 3)), '#e0382f', m, 0.6);
const uzor = (list, m) => list.map(([x, y, r]) => snezhok(x, y, r, '#fff', m, 0.7)).join('');
const golovaV = (kto, x, y, h, m, lw = 0.7) => { const g = KTO[kto].golova; const w = (g.w * h) / g.h; return vpisat(g, x - w / 2, y, w, h, m, lw); };

/* ---------- Из конуса ---------- */
const kub = (r, a) => [105 + r * Math.cos((a * Math.PI) / 180), 13 + r * Math.sin((a * Math.PI) / 180)];
const konusL = (kto, m) => {
  const q = KTO[kto];
  const d = 'M8 13a97 97 0 0 0 194 0Z';
  const sektor = (r1, r2, a1, a2) => { const t = (r, a) => kub(r, a).map(f).join(' '); return `M${t(r1, a1)}L${t(r2, a1)}A${r2} ${r2} 0 0 1 ${t(r2, a2)}L${t(r1, a2)}A${r1} ${r1} 0 0 0 ${t(r1, a1)}Z`; };
  return `<path d="M110 13L117 5H195L201 13Z" fill="#fff" ${o(0.5)}/>` + text('клей', 156, 10.6, 3.4, 's') + `<path d="${d}" fill="${cv(m, q.shuba)}"/>` + klip(d, det(sektor(84, 98, 0, 180), MEH, m, 0.7) + det(sektor(16, 98, 83, 97), MEH, m, 0.7) + uzor([...[16, 40, 64, 116, 140, 164].map((a) => [...kub(66, a), 7]), ...[28, 58, 122, 152].map((a) => [...kub(42, a), 5])], m)) + `<path d="${d}" fill="none" ${o(0.9)}/>`;
};
export const konus = Object.fromEntries(['ded', 'sneg'].map((kto) => [kto, {
  listy: (m) => { const q = KTO[kto]; return sheet(P, konusL(kto, m) + golovaV(kto, 42, 118, 98, m) + at(92, 152, ruka(q, m, -1)) + at(124, 152, ruka(q, m, 1)) + at(152, 132, det(put(VALENOK), q.obuv, m, 0.8)) + at(182, 132, `<g transform="scale(-1 1)">${det(put(VALENOK), q.obuv, m, 0.8)}</g>`) + at(166, 172, kto === 'ded' ? meshok(m) : konvertik(m), 0, kto === 'ded' ? 1 : 1.15) +
    kak(['1. Вырежьте все детали.', `2. Сверните ${kto === 'ded' ? 'шубу' : 'шубку'} кульком и склейте`, '    по клапану.', '3. Приклейте голову к верхушке,', '    руки по бокам.', kto === 'ded' ? '4. Валенки приклейте снизу,' : '4. Сапожки приклейте снизу,', kto === 'ded' ? '    мешок поставьте рядом.' : '    в руки дайте письмо.'], 84, 214, 5, 8.2)); },
  gotov: (m) => FON(m) + (m === C ? tenPod(50, 92, 34, 4) : '') + stoitKonus(kto, 48, 92, 1, m),
}]));
/** Готовый конус: x — середина, y — низ, k = 1 — рост 86 в поле 100 × 100. */
export const stoitKonus = (kto, x, y, k, m, chasti = 'валенки руки голова ноша') => {
  const q = KTO[kto];
  const d = 'M0 -58L27 -6Q0 4 -27 -6Z';
  const est = (s, chto) => (chasti.includes(s) ? chto : '');
  return at(x, y, est('валенки', [-9, 9].map((s) => `<g transform="translate(${s} -2) scale(${s < 0 ? -0.62 : 0.62} .62)">${det(put(VALENOK), q.obuv, m, 1)}</g>`).join('')) + `<path d="${d}" fill="${cv(m, q.shuba)}"/>` + klip(d, det('M-5 -60H5V4H-5Z', MEH, m, 0.6) + det('M-30 -13Q0 -2 30 -13V8H-30Z', MEH, m, 0.6) + uzor([[-12, -22, 3.4], [12, -22, 3.4]], m)) + `<path d="${d}" fill="none" ${o(0.8)}/>` +
    est('руки', at(-19, -28, ruka(q, m, -1), 24, 0.42) + at(19, -28, ruka(q, m, 1), -24, 0.42)) + est('голова', golovaV(kto, 0, -86, 52, m, 0.7)) + est('ноша', kto === 'ded' ? at(33, -13, meshok(m), 0, 0.5) : at(0, -20, konvertik(m), 0, 0.5)), 0, k);
};
/** Картинки к шагам «Дед Мороз из конуса». */
export const shagiKonus = () => {
  const strelka = (d, [x, y, a]) => `<path d="${d}" fill="none" stroke="#2b5f9e" stroke-width="1.8" stroke-linecap="round"/><path d="M-3.6 -3L1.6 0L-3.6 3Z" fill="#2b5f9e" transform="translate(${x} ${y}) rotate(${a})"/>`;
  const ten = tenPod(50, 92, 34, 4);
  return [
    FON(C) + `<g transform="translate(3 6) scale(.45)">${konusL('ded', C)}</g>` + golovaV('ded', 22, 60, 36, C, 0.5) + at(48, 76, ruka(KTO.ded, C, -1), 0, 0.42) + at(62, 76, ruka(KTO.ded, C, 1), 0, 0.42) + nozhnicy(80, 78, -40, 0.62),
    FON(C) + ten + stoitKonus('ded', 50, 92, 1.25, C, '') + strelka('M20 44Q30 26 46 20', [47, 19.6, -18]) + strelka('M80 44Q70 26 54 20', [53, 19.6, 198]),
    FON(C) + ten + stoitKonus('ded', 50, 92, 1, C, 'руки') + golovaV('ded', 50, 2, 40, C, 0.6) + strelka('M76 20Q82 34 70 42', [69, 42.6, 150]),
    FON(C) + tenPod(48, 92, 34, 4) + stoitKonus('ded', 46, 92, 1, C),
  ];
};

/* ---------- Из втулки ---------- */
const poloska = (kto, m) => {
  const [W, H] = [150, 95];
  const q = KTO[kto];
  return `<rect width="${W}" height="${H}" fill="${cv(m, q.shuba)}" ${o(0.8)}/><path d="M${W} 0L${W + 10} 4V${H - 4}L${W} ${H}Z" fill="#fff" ${o(0.5)}/><text class="s" font-size="3.4" transform="translate(${W + 6.2} ${H / 2}) rotate(90)">клей</text>` +
    klip(`M0 0H${W}V${H}H0Z`, uzor([[14, 20, 6], [34, 42, 6], [14, 62, 6], [136, 20, 6], [116, 42, 6], [136, 62, 6], [54, 64, 5], [96, 64, 5]], m) + det(`M${W / 2 - 7} -2H${W / 2 + 7}V${H}H${W / 2 - 7}Z`, MEH, m, 0.7) + det(`M-2 ${H - 15}H${W + 2}V${H + 2}H-2Z`, MEH, m, 0.7) + (kto === 'ded' ? det(`M-2 48H${W + 2}V56H-2Z`, SIN, m, 0.7) + det(`M${W / 2 - 6} 46H${W / 2 + 6}V58H${W / 2 - 6}Z`, '#ffd23f', m, 0.7) : at(W / 2, 54, konvertik(m), 0, 0.8))) +
    at(W / 2 - 27, 34, ruka(q, m, -1), kto === 'ded' ? 14 : -18, 0.72) + at(W / 2 + 27, 34, ruka(q, m, 1), kto === 'ded' ? -14 : 18, 0.72);
};
const vtulka2d = (kto, x, y, k, m) => { const q = KTO[kto]; const d = 'M-24 0V66a24 7 0 0 0 48 0V0Z'; return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${d}" fill="${cv(m, q.shuba)}"/>${klip(d, `<g transform="translate(-60 -15) scale(.8 .93)">${poloska(kto, m)}</g>`)}<path d="${d}" fill="none" ${o(1)}/>${golovaV(kto, 0, -46, 70, m, 0.9)}</g>`; };
export const vtulki = {
  listy: (m) => sheet(P, at(20, 9, poloska('ded', m)) + at(20, 108, poloska('sneg', m)) + golovaV('ded', 34, 208, 66, m) + golovaV('sneg', 84, 208, 66, m) + kak(['Оберните втулку полоской', 'и склейте, лишнее отрежьте.', 'Приклейте голову спереди.', 'Без втулки тоже можно:', 'сверните полоску трубочкой.'], 114, 222, 5, 9)),
  gotov: (m) => FON(m) + (m === C ? tenPod(28, 91, 20, 4) + tenPod(72, 91, 20, 4) : '') + vtulka2d('ded', 28, 40, 0.7, m) + vtulka2d('sneg', 72, 40, 0.7, m),
};

/* ---------- Аппликации по номерам ---------- */
const SHUBA = gladko([[-20, -37], [0, -39], [20, -37], [34, -8], [50, 35], [0, 39], [-50, 35], [-34, -8]], 8);
const OPUSHKA = skruglit([[-55, -8], [-28, -5], [0, -4], [28, -5], [55, -8], [57, 5], [28, 9], [0, 10], [-28, 9], [-57, 5]], 4);
const RUKAV2 = skruglit([[-9, -23], [9, -23], [12, 20], [-12, 20]], 5);
const POSOH = skruglit([[-2.4, -36], [2.4, -36], [2.4, 48], [-2.4, 48]], 1);
const shubaR = (list) => (m) => det('M-7 -41.500L7 -41.500L8 41L-8 41Z', MEH, m, 0.6) + uzor(list, m);
const rukavR = (m) => det(okrugl(-14, 13, 28, 10, 5), MEH, m, 0.6) + snezhok(0, -4, 5, '#fff', m, 0.6);
const elka = (x, y, k, m) => at(x, y, det('M-3 -4H3V6H-3Z', '#9b6a42', m, 0.7) + [[-58, 15], [-44, 20], [-28, 25]].map(([a, w]) => det(`M0 ${a}L${w} ${a + 25}H${-w}Z`, '#4bab78', m, 0.7)).join(''), 0, k);
const golovaD = (n, kto, h, mesta, sdvig) => { const fig = KTO[kto].golova; const k = h / fig.h; const [cx, cy] = [fig.x + fig.w / 2, fig.y + fig.h / 2]; return [n, fig.tochki.map(([x, y]) => [(x - cx) * k, (y - cy) * k]), null, mesta, (m) => `<g transform="scale(${Number(k.toFixed(5))}) translate(${f(-cx)} ${f(-cy)})">${fig.risunok(m, 0.6 / k)}</g>`, sdvig]; };
const snegA = (m) => [[26, 66, 5], [146, 62, 5], [178, 84, 6], [30, 104, 4.500], [136, 98, 4], [190, 122, 4.500], [160, 122, 4], [52, 60, 4]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, 0.6)).join('');
export const APPL = {
  ded: { name: 'Дед Мороз', fon: ['#cfe5fa', '#ffffff', 226], osnova: (m) => snegA(m) + elka(180, 226, 1.1, m) + elka(156, 222, 0.7, m), det: [
    [1, VALENOK.map(([x, y]) => [x * 1.1, y]), SER, [[108, 238]], undefined, [0, 0]],
    [1, VALENOK.map(([x, y]) => [-x * 1.1, y]).reverse(), SER, [[74, 238]], undefined, [0, 0]],
    [2, POSOH, '#ffd23f', [[30, 176]], undefined, [0, 14]],
    [3, SHUBA, KR, [[91, 184]], shubaR([[-24, 18, 6.5], [24, 18, 6.5], [-17, -10, 5], [17, -10, 5]]), [24, 4]],
    [4, OPUSHKA, MEH, [[91, 226]], undefined, [30, 0]],
    [5, RUKAV2, KR, [[52, 172, 34], [130, 172, -34]], rukavR, [0, -6]],
    [6, VAREZHKA, SIN, [[34, 196, 30], [148, 196, -20]], undefined, [0, 0]],
    [7, skruglit(Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; const r = i % 2 ? 6 : 12; return [r * Math.sin(a), -r * Math.cos(a)]; }), 1), '#9fd6f5', [[30, 134]], (m) => snezhok(0, 0, 7, '#fff', m, 0.6), [0, 2]],
    golovaD(8, 'ded', 92, [[91, 112]], [0, 6]),
  ] },
  sneg: { name: 'Снегурочка', fon: ['#dceefb', '#ffffff', 226], osnova: (m) => snegA(m) + elka(180, 226, 1.1, m) + elka(28, 224, 0.9, m), det: [
    [1, VALENOK.map(([x, y]) => [x * 1.1, y]), '#ffffff', [[120, 238]], undefined, [0, 0]],
    [1, VALENOK.map(([x, y]) => [-x * 1.1, y]).reverse(), '#ffffff', [[86, 238]], undefined, [0, 0]],
    [2, SHUBA, GOL, [[103, 184]], shubaR([[-24, 18, 6.5], [24, 18, 6.5], [-17, -10, 5], [17, -10, 5]]), [24, 6]],
    [3, OPUSHKA, MEH, [[103, 226]], undefined, [30, 0]],
    [4, RUKAV2, GOL, [[78, 176, -6], [128, 176, 6]], rukavR, [0, -6]],
    [5, okrugl2(-19, -13, 38, 26), '#fff6df', [[103, 202]], (m) => lin('M-19 -12L0 3L19 -12', 0.7) + det(put(ovalT(4.4, 4.4, 0, 3)), KR, m, 0.6), [0, 10]],
    [6, VAREZHKA, '#ffffff', [[84, 204, -70], [122, 204, 70]], undefined, [0, 0]],
    golovaD(7, 'sneg', 94, [[103, 112]], [0, 2]),
  ] },
};
function okrugl2(x, y, w, h) { return skruglit([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 2); }
const ZAG = { ded: ['ДЕД МОРОЗ', 24, KR, 'Бороду можно сделать пушистой: приклейте вату.'], sneg: ['СНЕГУРОЧКА', 23, SIN, 'Подпишите работу внизу первого листа.'] };
export const applikacii = Object.fromEntries(Object.entries(APPL).map(([id, a]) => [id, { listy: (m) => applikaciya(a, m, ZAG[id], ZAG[id][3]), gotov: (m) => [osnovaA(a, m, true), [10, 50, 190, 208]] }]));

/* ---------- Борода из ваты ---------- */
const boroda = (m, gotovo) => {
  const fig = R['golova-deda'];
  const [x, y, h] = [105, 20, 236];
  const w = (fig.w * h) / fig.h;
  const d = okrugl(9, 9, 192, 252, 8);
  const r = 7.6;
  const krugi = [];
  for (let j = 0; j < 7; j++) for (let i = -5; i <= 5; i++) { const [u, v] = [(i + (j % 2 ? 0.5 : 0)) * r * 2.14, j * r * 1.9]; if ((u / 52) ** 2 + ((v - 20) / 40) ** 2 <= 1 && !(v < 14 && Math.abs(u) < 24)) krugi.push([x + u, y + h * 0.72 + v]); }
  return klip(d, `<rect x="9" y="9" width="192" height="252" fill="${cv(m, '#cfe5fa')}"/>` + [[26, 34, 7], [184, 32, 7], [22, 90, 5], [188, 96, 6], [24, 160, 6], [186, 168, 5], [30, 226, 7], [180, 232, 7]].map(([a, b, c]) => snezhok(a, b, c, '#fff', m, 0.8)).join('')) + lin(d, 0.8) + vpisat(fig, x - w / 2, y, w, h, m, 0.9) +
    krugi.map(([a, b]) => (gotovo ? `<path d="${put(oblako(r * 1.5, r * 1.42, 8, a, b))}" fill="#fff" stroke="${m === C ? '#a9bccb' : '#222'}" stroke-width=".6"/>` : `<circle cx="${f(a)}" cy="${f(b)}" r="${r}" fill="${m === C ? '#e6f1fa' : '#fff'}" stroke="#6f8ba5" stroke-width=".6" stroke-dasharray="2.2 1.7"/>`)).join('');
};
export const vatnaya = { listy: (m) => sheet(P, boroda(m) + text('Приклейте на кружки комочки ваты, ватные диски или кусочки салфетки.', 105, 272, 4.8) + text('Можно закрутить полоски бумаги на карандаш, получатся кудряшки.', 105, 279.5, 4.8) + ADRES, false), gotov: (m) => [boroda(m, true), [9, 9, 192, 252]] };

/* ---------- Подвижный Дед Мороз ---------- */
const dyrka = (x, y) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff" ${o(0.45)}/>`;
const noga = (m) => det('M-11 -34H11V12H-11Z', KR, m, 0.7) + det(put(VALENOK.map(([x, y]) => [x * 1.5, y * 1.5 + 20])), SER, m, 0.8) + det(okrugl(-14, 2, 28, 9, 4.5), MEH, m, 0.7);
const telo = (m) => det(put(SHUBA.map(([x, y]) => [x * 0.92, y * 1.05])), KR, m, 0.8) + shubaR([[-22, 16, 6], [22, 16, 6], [-16, -10, 5], [16, -10, 5]])(m) + det(put(OPUSHKA.map(([x, y]) => [x * 0.9, y + 42])), MEH, m, 0.8);
const dvigaetsya = (x, y, k, m) => at(x, y, [[-19, 14], [19, -14]].map(([a, u]) => at(a, 58, `<g transform="scale(${a < 0 ? -1 : 1} 1)">${noga(m)}</g>`, u)).join('') + [[-17, 70], [17, -110]].map(([a, u]) => at(a, -26, at(0, 26, ruka(KTO.ded, m, a < 0 ? -1 : 1)), u)).join('') + telo(m) + golovaV('ded', 0, -126, 104, m, 0.8) + [[-17, -26], [17, -26]].map(([a, b]) => dyrka(a, b)).join(''), 0, k);
export const podvizhnyj = {
  listy: (m) => sheet(P, at(62, 62, telo(m) + [[-17, -26], [17, -26], [-19, 28], [19, 28]].map(([a, b]) => dyrka(a, b)).join('')) + golovaV('ded', 156, 12, 118, m) + [[24, -1], [54, 1]].map(([x, z]) => at(x, 156, ruka(KTO.ded, m, z) + dyrka(0, -25))).join('') + [[92, -1], [132, 1]].map(([x, z]) => at(x, 164, `<g transform="scale(${z} 1)">${noga(m)}</g>` + dyrka(0, -28))).join('') + `<g transform="translate(182 172) scale(.26)">${dvigaetsya(0, 0, 1, m)}</g>` + text('так получится', 182, 208, 3.6, 's') +
    kak(['1. Вырежьте детали. Лучше наклеить лист на картон.', '2. Проколите дырочки в кружках.', '3. Руки и ноги положите за шубу и соедините ниткой с узелками,', '    кнопками с пружинкой или проволокой.', '4. Приклейте голову. Руки и ноги двигаются.'], 14, 226, 5, 9)),
  gotov: (m) => FON(m) + (m === C ? tenPod(50, 94, 24, 3) : '') + dvigaetsya(50, 61, 0.345, m),
};

/* ---------- Стоячие фигурки ---------- */
/** Герой с белой каймой, под ним табличка и крылья: крылья загибают назад. x — середина, y — низ. */
export const stoyachij = (fig, imya, x, y, h, m, front) => {
  const k = h / fig.h;
  const w = fig.w * k;
  const [fr, kr, v] = [front ?? Math.max(34, Math.min(w * 0.8, 90)), 22, 12];
  return `<path d="M${f(x - fr / 2 - kr)} ${y - v}H${f(x + fr / 2 + kr)}V${y}H${f(x - fr / 2 - kr)}Z" fill="#fff" ${o(0.5)}/><rect x="${f(x - fr / 2)}" y="${y - v}" width="${f(fr)}" height="${v}" fill="${cv(m, '#3f86c9')}" ${o(0.6)}/>` + sgib(`M${f(x - fr / 2)} ${y - v}V${y}M${f(x + fr / 2)} ${y - v}V${y}`) + [-1, 1].map((s) => text('назад', f(x + s * (fr / 2 + kr / 2)), y - 4.8, 3.4, 's')).join('') +
    `<text x="${x}" y="${y - 4}" font-size="${f(Math.min(5.4, (fr - 4) / (0.66 * imya.length)))}" style="font-weight:700;fill:${m === C ? '#fff' : '#222'}">${imya}</text>` +
    `<g transform="translate(${f(x - (fig.x + fig.w / 2) * k)} ${f(y - v + 1 - (fig.y + fig.h) * k)}) scale(${Number(k.toFixed(5))})">${fig.kayma(2.2 / k)}</g>` + vpisat(fig, x - w / 2, y - v + 1 - h, w, h, m, 0.6) + `<path d="M${f(x - fr / 2 + 0.3)} ${y - v}H${f(x + fr / 2 - 0.3)}" stroke="${m === C ? '#3f86c9' : '#fff'}" stroke-width=".9"/>`;
};
/** Он же на столе: крылья уже загнуты и не видны. */
export const naStole = (fig, imya, x, y, h, m, front) => { const k = h / fig.h; const w = fig.w * k; const v = h * 0.12; const fr = front ?? Math.max(h * 0.4, w * 0.8); return `<path d="M${f(x - fr / 2)} ${f(y - v)}H${f(x + fr / 2)}V${f(y)}H${f(x - fr / 2)}Z" fill="${cv(m, '#3f86c9')}" ${o(h * 0.006)}/><text x="${x}" y="${f(y - v * 0.3)}" font-size="${f(Math.min(v * 0.62, (fr * 0.9) / (0.66 * imya.length)))}" style="font-weight:700;fill:${m === C ? '#fff' : '#222'}">${imya}</text><g transform="translate(${f(x - (fig.x + fig.w / 2) * k)} ${f(y - v - (fig.y + fig.h) * k)}) scale(${Number(k.toFixed(5))})">${fig.kayma((h * 0.018) / k)}</g>` + vpisat(fig, x - w / 2, y - v - h, w, h, m, 0.6); };
const PODPIS = 'Вырежьте по белому краю вместе с полоской, крылья загните назад. Фигурка встанет.';
export const stoyat = {
  listy: (m) => [
    sheet(P, stoyachij(R.ded, 'ДЕД МОРОЗ', 58, 146, 124, m, 56) + stoyachij(R.snegurochka, 'СНЕГУРОЧКА', 160, 146, 118, m) + stoyachij(R.zayac, 'ЗАЙЧИК', 56, 270, 98, m) + stoyachij(risovannaya('kozy', 'kozlik'), 'КОЗЛИК 2027', 156, 270, 100, m) + text(PODPIS, 105, 281, 4.2)),
    sheet(P, stoyachij(R.sani, 'ПОДАРКИ ЕДУТ', 105, 96, 78, m, 100) + stoyachij(R.terem, 'ТЕРЕМ', 105, 196, 84, m, 100) + stoyachij(R.snegir, 'СНЕГИРЬ', 58, 270, 54, m) + stoyachij(risovannaya('kozy', 'ovechka'), 'ОВЕЧКА', 156, 270, 54, m) + text(PODPIS, 105, 281, 4.2)),
  ],
  gotov: (m) => FON(m) + (m === C ? tenPod(50, 95, 44, 4) : '') + naStole(R.terem, 'ТЕРЕМ', 52, 60, 42, m, 40) + naStole(R.ded, 'ДЕД МОРОЗ', 28, 95, 58, m, 34) + naStole(R.snegurochka, 'СНЕГУРОЧКА', 76, 95, 54, m, 30),
};

/* ---------- Плакат ---------- */
const skaymoj = (fig, x, y, w, h, m, kayma = 2.4) => { const k = Math.min(w / fig.w, h / fig.h); return `<g transform="translate(${f(x + (w - fig.w * k) / 2 - fig.x * k)} ${f(y + (h - fig.h * k) / 2 - fig.y * k)}) scale(${Number(k.toFixed(5))})">${fig.kayma(kayma / k)}${fig.risunok(m, 0.7 / k)}</g>`; };
export const plakat = (m) => { const d = okrugl(9, 9, 192, 279, 8); return sheet(P, det(d, '#cfe5fa', m, 0.01) + klip(d, `<path d="M0 214Q60 198 110 212T220 204V300H0Z" fill="#fff" ${o(m === C ? 0.01 : 0.6)}/>` + elka(28, 216, 1.3, m) + elka(188, 212, 1.1, m) + [[24, 64, 6], [186, 62, 6], [104, 58, 4], [20, 112, 5], [190, 118, 5], [104, 90, 4]].map(([x, y, r]) => snezhok(x, y, r, '#fff', m, 0.8)).join('')) + lin(d, 0.8) + slovo('С НОВЫМ ГОДОМ!', 105, 42, 20.5, m, KR) + skaymoj(R.ded, 16, 58, 116, 172, m) + skaymoj(R.snegurochka, 122, 84, 74, 148, m) + slovo('2027', 105, 274, 52, m, KR) + zvyozdochka(24, 262, 6, '#ffd23f', m, 0.6) + zvyozdochka(186, 262, 6, '#ffd23f', m, 0.6) + ADRES, false); };
export const vSceny = { marka, pechat };

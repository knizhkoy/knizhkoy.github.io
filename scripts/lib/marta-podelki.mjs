// Поделки к 8 Марта: рисуем пальчиками, аппликации по номерам, цифра 8, медали, корзинка и кулёк, стенгазеты, плакат, флажки, анкеты, купоны.
import { P, rule, sheet, text } from './listy.mjs';
import { f, figura, krivaya, krug, krugT, krupno, izChetyryoh, povernut, put, razmery, setka, skruglit, vpisat } from './kontury.mjs';
import { bant, cv, klip, lico, o, podarok, serdce, zvyozdochka } from './ukrasheniya.mjs';
import { buketGotov, cvetokG, listV, TYULPAN } from './bukety.mjs';
import { cvetok, dlinnyy, LIST, LIST2, listok, pero, SBOKU_ID, STEB, stebel, telo as T } from './cvety.mjs';
import { povorot3 } from './prostranstvo.mjs';
import { ADRES, at, det, kak, klej, lin, okrugl, oreol, sgib, slovo, tochka, uzor, zerk } from './podelki.mjs';
import { vosem } from './marta-otkrytki.mjs';
import { venchik } from '../../site/js/engine/cvetok.js';

const [K, C] = ['kontur', 'cvet'];
const KR = '#e5484d';
const steb = (d, m, w = 3) => `<path d="${d}" fill="none" stroke="#222" stroke-width="${f(w + 1.2)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${cv(m, STEB)}" stroke-width="${w}" stroke-linecap="round"/>`;
const figT = (tela, m, lw = 0.6) => figura({ tela }).risunok(m, lw);
const ramka = (m, c, inner = '') => { const d = okrugl(9, 9, 192, 279, 7); return det(d, c, m, 0.01) + klip(d, inner) + lin(d, 0.8); };
const PUNKT = 'fill="#fff" stroke="#8a97a3" stroke-width=".6" stroke-dasharray="2.2 2"';
/** Место под отпечаток пунктиром, а на готовой работе — сам отпечаток цвета c. */
const kruzhok = (x, y, r, m, g, c) => (g ? tochka(x, y, r, c, m, 0.5) : `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" ${PUNKT}/>`);
const otKogo = (y) => text('Маме от', 16, y, 6.4, 'l') + rule(42, 118, y + 1) + text('мне', 124, y, 6.4, 'l') + rule(138, 192, y + 1);
/** Отпечаток ладошки: пальцы вверх, высота около 100, середина в нуле. */
const kapsula = (x, y, L, W, a) => povernut([[-W / 2, 8], ...krugT(0, -L + W / 2, W / 2, W / 2, 24).filter(([, v]) => v <= -L + W / 2 + 0.01).sort((p, q) => p[0] - q[0]), [W / 2, 8]], a).map(([u, v]) => [u + x, v + y]);
const RUKA = [kapsula(-13.5, 4, 41, 11, -15), kapsula(-4.5, 0, 50, 11.5, -4), kapsula(5.5, 1, 46, 11, 6), kapsula(15, 6, 35, 10, 18), kapsula(-13, 30, 38, 12, -56)].map((p) => put(p)).concat(okrugl(-20, -4, 40, 50, 17));
const ladon = (x, y, r, m, g, c, a = 0) => (g ? at(x, y, oreol(RUKA, c, m, m === C ? 0.01 : 0.7), a, r / 53) : kruzhok(x, y, r));

/* ---------- Пальчиками и ладошками: для самых маленьких ---------- */
const gorshok = (x, y, w, h, c, m) => { const d = `M${x - w / 2} ${y}H${x + w / 2}L${x + w * 0.4} ${y + h}H${x - w * 0.4}Z`; return det(d, c, m, 0.7) + klip(d, [0.45, 0.75].map((q, j) => Array.from({ length: 8 }, (_, i) => tochka(x - w / 2 + (i + 0.5 * j) * (w / 7), y + h * q + 2, 2.6, '#fff', m)).join('')).join('')) + det(okrugl(x - w / 2 - 3, y, w + 6, h * 0.24, 3), c, m, 0.7); };
const PAL = {
  mimoza: ['Мимоза пальчиками', 'шарики мимозы ребёнок ставит пальчиком', (m, g) => {
    const vetki = ['M112 236Q96 160 104 78', 'M103 176Q74 158 54 112', 'M101 150Q132 132 152 96', 'M105 206Q138 192 164 158', 'M106 200Q72 196 44 170'];
    const s = [[104, 66], [92, 78], [117, 80], [97, 95], [112, 98], [54, 100], [40, 112], [66, 112], [50, 126], [64, 132], [154, 84], [140, 96], [168, 98], [152, 110], [138, 116], [168, 148], [154, 158], [176, 164], [160, 174], [40, 160], [30, 174], [52, 178], [40, 190]];
    return ramka(m, '#eaf5fd') + vetki.map((d) => steb(d, m, 2.6)).join('') + [[104, 190, 62, -62], [106, 214, 62, 62], [100, 128, 46, -84], [103, 116, 46, 84]].map(([x, y, L, a]) => figT(pero(x, y, L, a), m, 0.5)).join('') + s.map(([x, y]) => kruzhok(x, y, 8, m, g, '#ffd23f')).join('') + bant(111, 232, 17, KR, m, 0.7) + slovo('С 8 МАРТА!', 105, 42, 27, m, KR) + otKogo(276);
  }, 'Обмакните пальчик в жёлтую краску и поставьте точку в каждый кружок.'],
  ladoshka: ['Цветок из ладошки', 'отпечаток ладошки становится цветком', (m, g) => ramka(m, '#fff3d6') + slovo('С 8 МАРТА!', 105, 40, 27, m, KR) + steb('M105 222Q101 190 105 158', m, 4.4) + figT([listok(104, 214, 58, 27, -58), listok(105, 206, 58, 27, 58, LIST2)], m) + gorshok(105, 214, 74, 48, '#ff9f43', m) + ladon(105, 106, 56, m, g, '#ff8fb0') + (g ? '' : text('здесь ладошка', 105, 106, 6.4, 's') + text('пальчиками вверх', 105, 114, 5, 's')) + otKogo(276), 'Покрасьте ладошку краской и приложите к листу над стеблем.'],
  buket: ['Букет из ладошек', 'три отпечатка ладошек становятся букетом', (m, g) => ramka(m, '#fdeaf1') + slovo('МАМЕ', 105, 37, 25, m, '#ff8fb0') + steb('M100 214Q74 182 60 134', m, 3.6) + steb('M110 214Q136 182 150 134', m, 3.6) + steb('M105 214V190', m, 3.6) + ladon(57, 92, 43, m, g, '#b491ea', -10) + ladon(153, 92, 43, m, g, '#ff9f43', 10) + ladon(105, 154, 43, m, g, KR) + (g ? '' : [[57, 92], [153, 92], [105, 154]].map(([x, y]) => text('ладошка', x, y + 2, 5.6, 's')).join('')) + figT([listok(96, 212, 40, 18, -58), listok(114, 212, 40, 18, 58, LIST2)], m) + gorshok(105, 208, 66, 54, '#7cc4f5', m) + otKogo(276), 'Три ладошки: мама, папа и малыш. Или одна, но трёх цветов.'],
  tyulpany: ['Тюльпаны вилкой', 'тюльпаны рисуют отпечатком вилки', (m, g) => { const G = [[37, 118], [71, 84], [105, 106], [139, 80], [173, 116]]; return ramka(m, '#eaf5fd', `<path d="M0 240Q60 230 110 240T210 236V300H0Z" fill="${cv(m, '#bfe3b4')}" ${o(0.6)}/>`) + slovo('С 8 МАРТА!', 105, 40, 27, m, KR) + G.map(([x, y], i) => steb(`M${x + (i - 2) * -2} 244Q${x + 3} ${(y + 244) / 2} ${x} ${y + 34}`, m, 3) + figT([dlinnyy(x + (i - 2) * -2 - 1, 246, i ? 74 : 56, 12, -1), dlinnyy(x + (i - 2) * -2 + 1, 246, i > 3 ? 50 : 62, 11, 1, LIST2)], m)).join('') + G.map(([x, y], i) => `<path transform="translate(${x} ${y}) scale(.5)" d="${put(TYULPAN)}" ${g ? `fill="${cv(m, [KR, '#ffc02e', '#ff8fb0', KR, '#b491ea'][i])}" ${o(1)}` : 'fill="#fff" stroke="#8a97a3" stroke-width="1.2" stroke-dasharray="4.4 4"'}/>`).join('') + otKogo(276); }, 'Обмакните вилку в краску и приложите зубчиками вверх: выйдет тюльпан.'],
  vosmyorka: ['Восьмёрка пальчиками', 'цифру восемь заполняют отпечатками пальцев', (m, g) => { const k = 2.2; const ring = (cy, R, n, sh = 0) => Array.from({ length: n }, (_, i) => { const a = ((i + sh) * 2 * Math.PI) / n; return [R * Math.sin(a), cy - R * Math.cos(a)]; }); const t = [...ring(0, 21.4, 15), ...ring(0, 14.6, 10, 0.5), ...ring(45, 26, 18, 0.5), ...ring(45, 18, 12)].filter(([x, y], i, all) => all.findIndex(([a, b]) => Math.hypot(a - x, b - y) < 6.2) === i); return ramka(m, '#eef9ea') + at(105, 82, vos8(m, '#fff', 0.8 / k) + t.map(([x, y], i) => (g ? tochka(x, y, 2.9, ['#ff8fb0', '#ffc02e', '#7cc4f5', KR, '#8fd19e', '#b491ea'][(i * 5) % 6], m, 0.24) : `<circle cx="${f(x)}" cy="${f(y)}" r="2.900" fill="#fff" stroke="#8a97a3" stroke-width=".28" stroke-dasharray="1 .9"/>`)).join(''), 0, k) + [[34, 60], [176, 60], [34, 230], [176, 230]].map(([x, y], i) => cvetokG(['romashka', 'yablonya', 'nezabudka', 'pyat-lepestkov'][i], x, y, 30, m, 0.6)).join('') + otKogo(276); }, 'Заполните кружки пальчиком или ватной палочкой, краски берите разные.'],
  romashki: ['Ромашки пальчиками', 'лепестки ромашек ребёнок ставит пальчиком', (m, g) => { const R = [[60, 102, 1], [150, 90, 1.06], [106, 170, 0.88]]; return ramka(m, '#dcefc9') + slovo('МАМЕ', 105, 38, 26, m, KR) + steb('M60 102Q52 190 98 258', m, 3.4) + steb('M150 90Q162 190 112 258', m, 3.4) + steb('M106 170V258', m, 3.4) + figT([listok(71, 214, 44, 18, -62), listok(143, 208, 44, 18, 62, LIST2)], m) + R.map(([x, y, q]) => Array.from({ length: 10 }, (_, i) => `<ellipse transform="translate(${x} ${y}) rotate(${i * 36})" cx="0" cy="${f(-27 * q)}" rx="${f(7.4 * q)}" ry="${f(11.5 * q)}" ${g ? `fill="#fff" ${o(m === C ? 0.35 : 0.6)}` : PUNKT}/>`).join('') + det(krug(x, y, 13 * q), '#ffd23f', m, 0.7) + lico(x, y - 2, 4.2 * q, m, 0.6)).join('') + otKogo(276); }, 'Каждый лепесток — отпечаток пальчика белой краской.'],
};
export const palchiki = Object.fromEntries(Object.entries(PAL).map(([id, [name, alt, ris, kakS]]) => [id, { name, alt, kak: kakS, listy: (m) => [sheet(P, ris(m) + ADRES, false)], gotov: (m) => [ris(m, true), [9, 9, 192, 279]] }]));

/* ---------- Аппликации по номерам: лист-основа и лист с деталями ---------- */
/** Точки детали или нескольких кусков с общим краем. */
const kuski = (p) => (Array.isArray(p[0][0]) ? p : [p]);
const razmer = (p) => { const t = kuski(p).flat(); const [x, y] = [0, 1].map((i) => Math.min(...t.map((q) => q[i]))); return { x, y, w: Math.max(...t.map((q) => q[0])) - x, h: Math.max(...t.map((q) => q[1])) - y }; };
const ovalT = (rx, ry, x = 0, y = 0) => krugT(x, y, rx, ry, 48);
const lepT = (forma, R, W, a = 0) => povernut(venchik({ n: 1, forma, R, W })[0], a);
const cvT = (R, n = 5) => [...venchik({ n, forma: 'kruglye', R }), ovalT(R * 0.3, R * 0.3)];
const zub = (R, n, a0, a1, q = 0.8) => Array.from({ length: n * 2 + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / (n * 2)) * Math.PI) / 180; const r = i % 2 ? R : R * q; return [r * Math.cos(a), -r * Math.sin(a)]; });
const glaz = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#222"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.34}" fill="#fff"/>`;
const NEBO = ['#eaf5fd', '#cfe9bd', 222];
/** det: [номер, точки, цвет, места на основе [x, y, поворот], рисунок поверх, сдвиг номера]. */
const APPL = {
  tyulpany: { name: 'Тюльпаны в вазе', fon: ['#fff3d6', '#eccfa8', 236], osnova: (m) => steb('M104 176Q84 146 66 122', m) + steb('M105 176V100', m) + steb('M106 176Q126 146 146 122', m), det: [
    [1, lepT('ostrye', 78, 24), LIST, [[96, 182, -44], [114, 182, 44]], undefined, [0, 26]],
    [2, [[-37, -36], [37, -36], [36, -28], ...krivaya([36, -28], [33, 14], [24, 36], 8), [-24, 36], ...krivaya([-24, 36], [-33, 14], [-36, -28], 8)], '#7cc4f5', [[105, 212]], (m) => lin('M-36 -28H36') + det('M-33 -8H33L31 8H-31Z', '#fff', m, 0.5), [0, -15]],
    [3, TYULPAN.map(([x, y]) => [x * 0.44, (y - 50) * 0.44]), KR, [[62, 104], [105, 84], [150, 104]], (m) => lin('M0 -20V18', 0.5)],
    [4, serdT(13), '#ff8fb0', [[105, 213]]],
  ] },
  mimoza: { name: 'Мимоза', fon: ['#eaf5fd', '#eaf5fd', 300], osnova: (m) => steb('M107 236Q94 160 102 92', m) + steb('M101 176Q74 160 58 126', m) + steb('M99 152Q130 138 148 110', m), det: [
    [1, lepT('uzkie', 62, 17), LIST, [[102, 200, -70], [104, 212, 66], [98, 140, -80], [99, 128, 72]], (m) => lin('M0 -6V-54', 0.5), [0, 0]],
    [2, ovalT(9.4, 9.4), '#ffd23f', [[102, 78], [89, 88], [115, 90], [95, 104], [111, 107], [56, 112], [43, 124], [70, 125], [53, 138], [150, 96], [137, 108], [164, 110], [149, 123]]],
    [3, skruglit([[0, -5], [27, -17], [27, 17], [0, 5], [-27, 17], [-27, -17]], 4), KR, [[107, 226]], (m) => det(krug(0, 0, 6), KR, m, 0.6)],
  ] },
  yozhik: { name: 'Ёжик с цветами', fon: NEBO, osnova: () => '', det: [
    [1, zub(66, 13, 16, 200, 0.84).map(([x, y]) => [x, y * 0.92]).concat([[-40, 24], [30, 24]]), '#8a5a3a', [[92, 192]], undefined, [-30, 6]],
    [2, [[-46, 6], ...krivaya([-46, 6], [-40, -22], [0, -22], 8), ...krivaya([0, -22], [26, -22], [50, 6], 8), ...krivaya([50, 6], [54, 14], [44, 16], 5), ...krivaya([44, 16], [10, 24], [-20, 22], 8), ...krivaya([-20, 22], [-44, 22], [-46, 6], 8)], '#f6d3a6', [[116, 206]], (m) => glaz(16, -4, 3.4) + lin('M18 10Q26 14 33 9', 0.8) + `<ellipse cx="8" cy="8" rx="5" ry="3.4" fill="${cv(m, '#ff9db5')}"/>`, [-16, 2]],
    [3, ovalT(6, 5), '#222222', [[167, 209]], undefined, [0, -9]],
    [4, cvT(17), '#ff8fb0', [[62, 142], [98, 126], [134, 142]], undefined, [0, -8]],
    [5, ovalT(6, 6), '#ffd23f', [[62, 142], [98, 126], [134, 142]], undefined, [0, 1.8]],
  ] },
  kotyonok: { name: 'Котёнок с сердцем', fon: ['#fdeaf1', '#ffd3e2', 232], osnova: () => '', det: [
    [1, skruglit([[0, 0], ...krivaya([0, 0], [40, -4], [36, -44], 12), ...krivaya([36, -44], [34, -58], [22, -52], 6), ...krivaya([22, -52], [24, -16], [0, -16], 12)], 3), '#ff9f43', [[132, 236]], undefined, [22, -8]],
    [2, [[-34, 34], ...krivaya([-34, 34], [-40, -30], [0, -34], 12), ...krivaya([0, -34], [40, -30], [34, 34], 12)], '#ffb566', [[105, 208]], undefined, [0, -22]],
    [3, skruglit([[-15, 14], [0, -20], [15, 14]], 3), '#ff9f43', [[76, 98, -24], [134, 98, 24]], (m) => det('M-7 10L0 -8L7 10Z', '#ffd3e2', m, 0.5), [0, 0]],
    [4, ovalT(42, 36), '#ffb566', [[105, 138]], (m) => [-16, 16].map((x) => glaz(x, -4, 5)).join('') + det('M-4 7H4L0 12Z', '#ff8fb0', m, 0.5) + lin('M0 12Q-2 19 -9 17M0 12Q2 19 9 17M-22 9L-38 6M-22 13L-37 15M22 9L38 6M22 13L37 15', 0.7) + lin('M-7 -34L-5 -24M0 -35V-24M7 -34L5 -24', 1), [0, -16]],
    [5, serdT(19), KR, [[105, 208]]],
    [6, ovalT(11, 8), '#ffb566', [[78, 214, 24], [132, 214, -24]]],
  ] },
  babochka: { name: 'Бабочка', fon: ['#eef9ea', '#eef9ea', 300], osnova: () => lin('M105 112Q98 92 84 86M105 112Q112 92 126 86', 1.4) + `<circle cx="83" cy="85" r="3.6"/><circle cx="127" cy="85" r="3.6"/>`, det: [
    [1, lepT('kruglye', 84, 66), '#b491ea', [[103, 152, -58], [107, 152, 58]], undefined, [0, -4]],
    [2, lepT('kruglye', 62, 52), '#ff8fb0', [[103, 160, -128], [107, 160, 128]], undefined, [0, -4]],
    [3, ovalT(15, 15), '#ffd23f', [[52, 118], [158, 118]]],
    [4, ovalT(10, 10), '#fff', [[66, 194], [144, 194]]],
    [5, skruglit([[-8, -40], [8, -40], [6, 44], [-6, 44]], 8), '#5a3a8a', [[105, 152]], undefined, [0, 22]],
    [6, ovalT(13, 13), '#5a3a8a', [[105, 116]], (m) => [-4.6, 4.6].map((x) => `<circle cx="${x}" cy="-1" r="2" fill="${m === C ? '#fff' : '#222'}"/>`).join('') + `<path d="M-4 5Q0 9 4 5" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width=".9" stroke-linecap="round"/>`, [0, -5]],
  ] },
  korovka: { name: 'Божья коровка на ромашке', fon: ['#dff0fb', '#cfe9bd', 236], osnova: (m) => steb('M105 150Q100 206 105 252', m, 4) + figT([listok(103, 240, 44, 20, -58), listok(104, 234, 44, 20, 58, LIST2)], m), det: [
    [1, lepT('uzkie', 66, 36), '#ffffff', Array.from({ length: 8 }, (_, i) => [105, 146, i * 45]), undefined, [0, -14]],
    [2, ovalT(30, 30), '#ffd23f', [[105, 146]], undefined, [0, -20]],
    [3, ovalT(10, 8), '#222222', [[105, 127]], (m) => [-4, 4].map((x) => `<circle cx="${x}" cy="-1.600" r="1.900" fill="#fff"/>`).join(''), [0, -10]],
    [4, ovalT(18, 19), KR, [[105, 150]], () => lin('M0 -19V19', 1) + [[-9, -7], [9, -7], [-9, 6], [9, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.200" fill="#222"/>`).join(''), [-9, 0]],
  ] },
  ulitka: { name: 'Улитка с цветком', fon: NEBO, osnova: () => lin('M158 152Q160 136 168 128M148 154Q146 138 140 130', 1.6) + `<circle cx="168" cy="126" r="3.6"/><circle cx="140" cy="128" r="3.6"/>`, det: [
    [1, [[-78, 28], ...krivaya([-78, 28], [-50, 8], [10, 10], 8), ...krivaya([10, 10], [40, 10], [40, -20], 8), ...krivaya([40, -20], [40, -44], [58, -44], 6), ...krivaya([58, -44], [78, -44], [76, -18], 6), ...krivaya([76, -18], [72, 28], [40, 28], 8)], '#ffd9a0', [[95, 198]], (m) => glaz(62, -26, 2.8) + lin('M60 -16Q65 -12 70 -16', 0.8), [44, 18]],
    [2, ovalT(45, 45), '#e58ab5', [[86, 166]], undefined, [0, -36]],
    [3, ovalT(31, 31), '#ffc2d6', [[86, 166]], undefined, [0, -22]],
    [4, ovalT(17, 17), KR, [[86, 166]], undefined, [0, 2]],
    [5, cvT(17, 6), '#7cc4f5', [[152, 237], [40, 238]], undefined, [0, -8]],
    [6, ovalT(6, 6), '#ffd23f', [[152, 237], [40, 238]], undefined, [0, 1.800]],
  ] },
  ptichka: { name: 'Птичка с сердцем', fon: ['#eaf5fd', '#eaf5fd', 300], osnova: (m) => steb('M12 216Q80 204 198 214', m, 5) + figT([listok(40, 212, 36, 18, -30), listok(168, 212, 36, 18, 30, LIST2), listok(186, 214, 30, 16, 150)], m) + lin('M100 206V194M116 207V194', 1.8) + lin('M175 138V150', 0.8), det: [
    [1, skruglit([[0, 0], [-46, -16], [-52, 4], [-40, 12], [-46, 24], [0, 18]], 4), '#4aa8e8', [[70, 158]], undefined, [-14, 0]],
    [2, [[-52, -8], ...krivaya([-52, -8], [-40, 44], [4, 40], 10), ...krivaya([4, 40], [46, 38], [48, -6], 10), ...krivaya([48, -6], [48, -44], [16, -44], 10), ...krivaya([16, -44], [-8, -44], [-12, -20], 8), ...krivaya([-12, -20], [-28, -2], [-52, -8], 8)], '#7cc4f5', [[108, 156]], () => glaz(22, -20, 4), [18, 16]],
    [3, skruglit([[-28, -12], ...krivaya([-28, -12], [18, -22], [24, 0], 8), ...krivaya([24, 0], [10, 26], [-28, -12], 8)], 4), '#4aa8e8', [[92, 166]]],
    [4, skruglit([[0, -8], [22, 0], [0, 8]], 2), '#ff9f43', [[154, 138]], undefined, [-3, 1.800]],
    [5, serdT(17), KR, [[175, 162]]],
    [6, cvT(15), '#ff8fb0', [[42, 236], [105, 238], [166, 236]], undefined, [0, -7]],
    [7, ovalT(5.4, 5.4), '#ffd23f', [[42, 236], [105, 238], [166, 236]], undefined, [0, 1.800]],
  ] },
};
function serdT(r) { const t = [...Array.from({ length: 40 }, (_, i) => { const a = (i * 2 * Math.PI) / 40; return [(16 * Math.sin(a) ** 3 * r) / 16, (-(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r) / 16]; })]; return t; }
const detal = (p, c, m, lw, sverhu) => { const k = kuski(p).map((q) => put(q)); return (k.length > 1 ? oreol(k, c, m, lw) : det(k[0], c, m, lw)) + (sverhu?.(m) ?? ''); };
const fonA = ([nebo, zem, y], m) => { const d = okrugl(10, 50, 190, 208, 8); return klip(d, `<rect x="10" y="50" width="190" height="208" fill="${cv(m, nebo)}"/>${y < 290 ? `<path d="M10 ${y}Q60 ${y - 7} 105 ${y}T200 ${y - 3}V260H10Z" fill="${cv(m, zem)}" ${o(0.5)}/>` : ''}`) + lin(d, 0.7); };
const osnovaA = (a, m, gotovo) => fonA(a.fon, m) + a.osnova(m) + a.det.map(([, p, c, na, sverhu]) => na.map(([x, y, g = 0]) => at(x, y, gotovo ? detal(p, c, m, 0.7, sverhu) : `<g fill="#fff" fill-opacity=".72" stroke="#777" stroke-width=".5" stroke-dasharray="2 1.6">${kuski(p).map((q) => `<path d="${put(q)}"/>`).join('')}</g>`, g)).join('')).join('') + (gotovo ? '' : a.det.map(([n, p, , na, , [dx, dy] = [0, 2]]) => na.map(([x, y, g = 0]) => { const b = razmer(p); const [[u, v]] = povernut([[b.x + b.w / 2, b.y + b.h / 2]], g); return text(n, f(x + u + dx), f(y + v + dy), 5.6, 's'); }).join('')).join(''));
/** Собранная картинка без фона — для открыток. */
export const sobrana = (id, m, lw = 0.7) => APPL[id].osnova(m) + APPL[id].det.map(([, p, c, na, sverhu]) => na.map(([x, y, g = 0]) => at(x, y, detal(p, c, m, lw, sverhu), g)).join('')).join('');
/** Детали рядами: высокие вперёд, номер слева от каждой. */
const detaliA = (a, m) => {
  const vse = a.det.flatMap(([n, p, c, na, sverhu]) => na.map(() => ({ n, p, c, sverhu, ...razmer(p) }))).sort((u, v) => v.h - u.h);
  const [L, R, NIZ] = [10, 201, 214];
  const ryady = [];
  for (const q of vse) { const w = q.w + 9; const r = ryady.find((s) => s.w + w <= R - L) ?? ryady[ryady.push({ w: 0, h: q.h, q: [] }) - 1]; r.q.push({ ...q, X: L + r.w + 6 }); r.w += w; }
  let y = 10;
  const out = ryady.map((r) => { const s = r.q.map((q) => at(q.X - q.x, y - q.y, detal(q.p, q.c, m, 0.6, q.sverhu)) + text(q.n, q.X - 3.2, f(y + q.h / 2 + 2), 5, 's')).join(''); y += r.h + 5; return s; }).join('');
  if (y > NIZ + 10) throw new Error(`${a.name}: детали не помещаются, ${Math.round(y)} мм`);
  return out;
};
export const applikacii = Object.fromEntries(Object.entries(APPL).map(([id, a]) => [id, { name: a.name, listy: (m) => [
  sheet(P, slovo('С 8 МАРТА!', 105, 38, 27, m, KR) + osnovaA(a, m) + text('Сделал(а)', 14, 277, 5.6, 'l') + rule(41, 150, 278)),
  sheet(P, detaliA(a, m) + kak([m === C ? '1. Вырежьте детали.' : '1. Раскрасьте и вырежьте детали.', '2. Разложите их на первом листе по номерам.', '3. Клейте по порядку: сначала 1, потом 2 и дальше.', '4. Подпишите и подарите маме или бабушке.'], 14, 234, 5.6, 10) + `<g transform="translate(150 218) scale(.25)"><g stroke-width="2">${osnovaA(a, m, true)}</g></g>`),
], gotov: (m) => [osnovaA(a, m, true), [10, 50, 190, 208]] }]));

/* ---------- Цифра 8 ---------- */
const [r1, r2] = [11.5, 14];
const P8 = put(vosem({ R1: 25, R2: 30, D: 45, shov: 4 }));
const D8 = P8 + krug(0, 0, r1) + krug(0, 45, r2);
function vos8(m, c, lw) { return `<path d="${D8}" fill="${cv(m, c)}" fill-rule="evenodd" ${o(lw)}/>`; }
const V8C = ['roza', 'romashka', 'nezabudka', 'pion', 'gerbera', 'yablonya', 'mak', 'romashka-prostaya', 'vasilyok', 'podsolnuh', 'pyat-lepestkov', 'narciss'];
const MESTA8 = [...Array.from({ length: 7 }, (_, i) => { const a = ((i + 1) * Math.PI) / 4; return [18.3 * Math.sin(a), 18.3 * Math.cos(a)]; }), [0, 20.6], ...Array.from({ length: 9 }, (_, i) => { const a = ((i + 1) * Math.PI) / 5; return [22 * Math.sin(a), 45 - 22 * Math.cos(a)]; })];
const f8 = (ris) => ({ x: -30, y: -25, w: 60, h: 100, risunok: ris, trafaret: (lw) => `<path d="${D8}" fill="#dbe4ec" fill-rule="evenodd" ${o(lw)}/><rect x="-1.600" y="-26" width="3.200" height="102" fill="#fff"/>${lin('M-1.600 -24.900V-11.400M1.600 -24.900V-11.400M-1.600 11.400V31.100M1.600 11.400V31.100M-1.600 58.900V74.900M1.600 58.900V74.900', lw)}` });
const V_KONT = f8((m, lw) => vos8(K, '#fff', lw));
const V_CVET = f8((m, lw) => vos8(m, '#a9dba0', lw) + MESTA8.map(([x, y], i) => cvetokG(V8C[(i * 5) % 12], x, y, 15.4, m, lw * 0.7, i * 23)).join(''));
const V_MESTA = f8((m, lw) => vos8(m, '#dff3da', lw) + MESTA8.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="6.200" fill="#fff" stroke="#8a97a3" stroke-width="${f(lw * 0.7)}" stroke-dasharray="${f(lw * 2.4)} ${f(lw * 2.2)}"/>`).join(''));
export { V_KONT, V_CVET };
const L8 = (m, zagolovok) => sheet(P, vpisat(V_MESTA, 30, zagolovok ? 40 : 9, 150, zagolovok ? 226 : 262, m, 0.8) + (zagolovok ? slovo('С 8 МАРТА!', 105, 30, 23, m, KR) : ''));
export const cifra8 = {
  kontur: { name: 'На весь лист', alt: 'Цифра 8: контур на весь лист для вырезания', bez: true, listy: () => [krupno(V_KONT, K)], fig: [V_KONT, K] },
  cvety: { name: 'Из цветов', alt: 'Цифра 8 из цветов, цветная', altB: 'Цифра 8 из цветов, раскраска', listy: (m) => [krupno(V_CVET, m, 0.8)], fig: [V_CVET] },
  applikaciya: { name: 'Аппликация, 2 листа', alt: 'Аппликация «Цифра 8 из цветов»: основа и цветы', altB: 'Аппликация «Цифра 8 из цветов», раскраска', listy: (m) => [L8(m, true), sheet(P, MESTA8.map((_, i) => cvetokG(V8C[(i * 5) % 12], 32 + (i % 4) * 48.5, 30 + Math.floor(i / 4) * 45, 41, m, 0.5)).join('') + kak([m === C ? '1. Вырежьте цветы.' : '1. Раскрасьте и вырежьте цветы.', '2. Наклейте их на пунктирные кружки.', '3. Пустые места заполните листьями', 'или кружками из дырокола.'], 14, 252, 5.2, 8.6) + [0, 1, 2].map((i) => listV(130 + i * 26, 282, 34, 17, 0, i % 2 ? LIST2 : LIST, m, 0.5)).join(''))], fig: [V_CVET] },
  razmery: { name: 'Разные размеры', alt: 'Цифра 8 в разных размерах: шаблон', bez: true, listy: () => [razmery(V_KONT, [[130, 90], [60, 50, 40, 30, 20]], K)] },
  mnogo: { name: 'Двенадцать на листе', alt: 'Двенадцать маленьких восьмёрок на листе: шаблон', bez: true, listy: () => [setka([V_KONT], 4, 3, K)] },
  cvetnye: { name: 'Шесть цветных', alt: 'Шесть цветных восьмёрок из цветов на листе', listy: (m) => [setka([V_CVET], 3, 2, m, 0.5)], altB: 'Шесть восьмёрок из цветов, раскраска' },
  bolshaya: { name: 'Большая, 4 листа', alt: 'Большая цифра 8 на стену, шаблон на четырёх листах', bez: true, listy: () => izChetyryoh(V_KONT, K), na4: V_KONT },
  'bolshaya-iz-cvetov': { name: 'Большая из цветов, 4 листа', alt: 'Большая цифра 8 из цветов на четырёх листах', altB: 'Большая цифра 8 из цветов на четырёх листах, раскраска', listy: (m) => izChetyryoh(V_CVET, m, 1), na4: V_CVET },
  trafaret: { name: 'Трафарет', alt: 'Трафарет цифры 8', bez: true, listy: () => [sheet(P, vpisat(V_KONT, 24, 12, 162, 258, 'trafaret', 0.6) + text('Вырежьте серое. Закрашивайте губкой, почти сухой.', 105, 282, 4, 's') + ADRES, false)] },
};

/* ---------- Медали-розетки ---------- */
const VOLN = (R, n, a) => put(Array.from({ length: n * 8 }, (_, i) => { const u = (i * 2 * Math.PI) / (n * 8); const r = R * (1 + a * Math.cos(n * u)); return [r * Math.sin(u), -r * Math.cos(u)]; }));
const medal = (slova, c, m, id) => {
  const dl = Math.max(...slova.map((s) => s.length), 5);
  const size = Math.min(9.2, 39 / (0.66 * dl));
  return [1, -1].map((s) => `<g transform="scale(${s} 1)">${det('M4 24L19.500 53L11.500 50.500L7 58L-2 30Z', c[0], m)}${lin('M9.500 37L14 49', 0.4)}</g>`).join('') + det(VOLN(31, 18, 0.05), c[0], m, 0.7) + det(krug(0, 0, 26), c[1], m, 0.6) + `<circle r="23.600" fill="none" stroke="${m === C ? c[0] : '#222'}" stroke-width=".5" stroke-dasharray="1.6 1.6"/>` + cvetokG(id, 0, -14.5, 13.5, m, 0.35) + (slova.length ? slova.map((s, i) => text(s, 0, f((slova.length > 1 ? 2.2 : 6) + i * (size + 1.2)), f(size))).join('') : lin('M-17 5H17M-13.500 14H13.500', 0.35));
};
const MC = [['#ff9cc0', '#fff6fa'], ['#ffc02e', '#fff9e4'], ['#b491ea', '#f7f1ff'], ['#7cc4f5', '#f0f9ff'], ['#ff9f7a', '#fff4ee'], ['#8fd19e', '#f1fbf2']];
const MCV = ['roza', 'romashka', 'yablonya', 'nezabudka', 'gerbera', 'pyat-lepestkov'];
const MED = {
  mame: ['Маме и бабушке, 6 штук', 'Медали маме и бабушке на 8 Марта, распечатать', [['ЛУЧШАЯ', 'МАМА'], ['ЛУЧШАЯ', 'БАБУШКА'], ['ЗОЛОТЫЕ', 'РУКИ'], ['САМАЯ', 'ДОБРАЯ'], ['САМАЯ', 'КРАСИВАЯ'], ['МОЁ', 'СОЛНЫШКО']]],
  devochkam: ['Девочкам, 6 штук', 'Медали девочкам в класс на 8 Марта, распечатать', [['САМАЯ', 'УМНАЯ'], ['САМАЯ', 'ВЕСЁЛАЯ'], ['ЛУЧШАЯ', 'ПОДРУГА'], ['МАСТЕРИЦА'], ['ЗВЁЗДОЧКА', 'КЛАССА'], ['САМАЯ', 'ДОБРАЯ']]],
  uchitelyu: ['Учителю, сестре, тёте', 'Медали учителю, воспитателю, сестре и тёте на 8 Марта', [['ЛЮБИМЫЙ', 'УЧИТЕЛЬ'], ['ЛЮБИМЫЙ', 'ВОСПИТАТЕЛЬ'], ['ЛУЧШАЯ', 'СЕСТРА'], ['ЛЮБИМАЯ', 'ТЁТЯ'], ['ЛУЧШАЯ', 'НЯНЯ'], ['ЛУЧШИЙ', 'ТРЕНЕР']]],
  pustye: ['Впиши сам', 'Медали на 8 Марта без надписи, шаблон', [[], [], [], [], [], []]],
};
export const medali = Object.fromEntries(Object.entries(MED).map(([id, [name, alt, list]]) => [id, { name, alt, listy: (m) => [sheet(P, list.map((s, i) => at(57 + (i % 2) * 96, 41 + Math.floor(i / 2) * 95, medal(s, MC[i], m, MCV[i]))).join(''))], gotov: (m) => [medal(list[0], MC[0], m, MCV[0]), [-34, -33, 68, 92]] }]));
export { korzGotova, kulGotov, medal, MC, MCV, flazhok, polyana };

/* ---------- Корзинка и кулёк ---------- */
const [KA, KB, KH] = [64, 80, 50]; // дно, верх стенки, высота
const plet = (m) => { const d = `M${-KA / 2} 0H${KA / 2}L${KB / 2} ${-KH}H${-KB / 2}Z`; return det(d, '#e0b07c', m, 0.6) + klip(d, Array.from({ length: 5 }, (_, r) => Array.from({ length: 8 }, (_, s) => det(okrugl(-46 + s * 13 + (r % 2 ? 6.5 : 0), -9 - r * 9, 12.4, 8, 2.4), r % 2 ? '#c98a4f' : '#eac08f', m, 0.4)).join('')).join('') + det(`M-50 -50H50V-44H-50Z`, '#b87a42', m, 0.5)) + lin(d, 0.6); };
const korzGotova = (m) => {
  const vid = { yaw: 32, pitch: -20 };
  const pr = (p) => povorot3(p, vid);
  const [a, b] = [KA / 2, KB / 2];
  const ugol = (i, t) => { const q = a + (b - a) * t; const y = -KH * t; return [[-q, y, -q], [q, y, -q], [q, y, q], [-q, y, q]][i % 4]; };
  const toch = (i, u, t) => { const [p, q] = [ugol(i, t), ugol(i + 1, t)]; return pr([0, 1, 2].map((j) => p[j] + (q[j] - p[j]) * u)); };
  const pol = (i, u0, u1, t0, t1) => put([toch(i, u0, t0), toch(i, u1, t0), toch(i, u1, t1), toch(i, u0, t1)].map((p) => p.slice(0, 2)));
  const st = [0, 1, 2, 3].map((i) => ({ i, z: toch(i, 0.5, 0.5)[2] })).sort((p, q) => p.z - q.z);
  const [zad, pered] = [st.slice(0, 2), st.slice(2)];
  const stenka = ({ i }, vnutri) => (vnutri ? det(pol(i, 0, 1, 0, 1), '#b98a5a', m, 0.8) : det(pol(i, 0, 1, 0, 1), '#e0b07c', m, 0.8) + Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, s) => { const u = [s / 6 + (r % 2 ? 1 / 12 : 0) + 0.008, (s + 1) / 6 + (r % 2 ? 1 / 12 : 0) - 0.008]; return u[0] > 0.98 ? '' : det(pol(i, u[0], Math.min(1, u[1]), 0.02 + r * 0.215, 0.215 + r * 0.215), r % 2 ? '#c98a4f' : '#eac08f', m, 0.5); }).join('')).join('') + det(pol(i, 0, 1, 0.88, 1), '#b87a42', m, 0.7));
  const [s1, s2] = [toch(0, 0.5, 1), toch(2, 0.5, 1)];
  const duga = `M${f(s1[0])} ${f(s1[1])}C${f(s1[0])} ${f(s1[1] - 74)} ${f(s2[0])} ${f(s2[1] - 86)} ${f(s2[0])} ${f(s2[1])}`;
  const cveta = [['romashka', -26, -66, 34], ['roza', 6, -76, 38], ['nezabudka', 34, -64, 28], ['gerbera', -6, -54, 32], ['yablonya', 24, -50, 26], ['pyat-lepestkov', -36, -50, 24]];
  return zad.map((s) => stenka(s, true)).join('') + `<path d="${duga}" fill="none" stroke="#222" stroke-width="10.6"/><path d="${duga}" fill="none" stroke="${cv(m, '#c98a4f')}" stroke-width="9"/>` + cveta.map((q) => cvetokG(...q, m, 0.8)).join('') + pered.map((s) => stenka(s, false)).join('');
};
export const korzinka = {
  listy: (m) => [sheet(P, at(105, 98, [0, 90, 180, 270].map((a) => `<g transform="rotate(${a}) translate(0 ${-KA / 2})">${a % 180 ? '' : [1, -1].map((s) => det(`M${(s * KA) / 2} -1L${s * (KA / 2 + 9)} -5L${s * (KB / 2 + 8)} ${-KH + 6}L${(s * KB) / 2} ${-KH + 1}Z`, '#fff', m, 0.5) + klej(s * (KA / 2 + 8.2), -KH / 2 + 1, s * 81, 3)).join('')}${plet(m)}</g>`).join('') + det(`M${-KA / 2} ${-KA / 2}H${KA / 2}V${KA / 2}H${-KA / 2}Z`, '#e0b07c', m, 0.4) + sgib(`M${-KA / 2} ${-KA / 2}H${KA / 2}V${KA / 2}H${-KA / 2}Z`) + text('дно', 0, 2, 5, 's')) + at(10, 188, det('M0 0H190V16H0Z', '#c98a4f', m, 0.6) + Array.from({ length: 15 }, (_, i) => det(`M${3 + i * 12.4} 8L${9 + i * 12.4} 2L${15 + i * 12.4} 8L${9 + i * 12.4} 14Z`, '#eac08f', m, 0.4)).join('')) + text('ручка', 105, 209.500, 3.6, 's') + [['romashka', 30, 232, 32], ['roza', 66, 232, 34], ['nezabudka', 101, 232, 28]].map((q) => cvetokG(...q, m, 0.5)).join('') + kak(['1. Вырежьте, согните по пунктиру', 'рисунком наружу.', '2. Приклейте клапаны изнутри.', '3. Приклейте ручку и цветы.'], 14, 257, 4.8, 7.4) + at(162, 268, korzGotova(m).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${f(Number(w) < 2 ? 1 : Number(w))}"`), 0, 0.42))],
  gotov: (m) => [korzGotova(m), [-66, -122, 132, 150]],
};
const [KX, KY, KRR] = [14, 12, 184];
const kulGotov = (m) => { const d = 'M-46 0C-46 14 46 14 46 0L4 150Q0 156 -4 150Z'; return `<ellipse cx="0" cy="0" rx="46" ry="13" fill="${cv(m, '#f3c5d6')}" ${o(0.9)}/>` + [['pion', -24, -22, 44], ['romashka', 22, -24, 42], ['roza', 0, -44, 44], ['nezabudka', -40, -2, 28], ['gerbera', 38, -2, 32], ['tyulpan-g', 0, -8, 34], ['yablonya', 14, 4, 24]].map((q) => cvetokG(...q, m, 0.9)).join('') + det(d, '#ffd3e2', m, 0.9) + uzor(d, [-44, 14, 46, 150], 19, (x, y) => serdce(x, y, 3.6, '#ff8fb0', m, 0.4)) + lin(d, 0.9) + lin('M30 5L2 150', 0.6, ' opacity=".5"') + bant(0, 62, 19, KR, m, 0.9); };
export const kulyok = {
  listy: (m) => {
    const d = `M${KX} ${KY}H${KX + KRR}A${KRR} ${KRR} 0 0 1 ${KX} ${KY + KRR}Z`;
    return [sheet(P, det(`M${KX} ${KY + 22}L${KX - 7} ${KY + 28}V${KY + KRR - 8}L${KX} ${KY + KRR - 2}Z`, '#fff', m, 0.5) + klej(KX - 2.500, 110, -90) + det(d, '#ffd3e2', m, 0.7) + uzor(d, [22, 22, 200, 200], 21, (x, y) => (Math.hypot(x - KX, y - KY) < KRR - 13 ? serdce(x, y, 4.2, '#ff8fb0', m, 0.4) : '')) + klip(d, `<path d="M${KX + KRR - 8} ${KY}A${KRR - 8} ${KRR - 8} 0 0 1 ${KX} ${KY + KRR - 8}" fill="none" stroke="${m === C ? '#ff8fb0' : '#222'}" stroke-width="${m === C ? 3 : 0.5}"/>`) + lin(d, 0.7) + sgib(`M${KX} ${KY + 22}V${KY + KRR - 2}`) + bant(178, 206, 22, KR, m, 0.6) + [['roza', 34, 224, 42], ['romashka', 80, 226, 38], ['nezabudka', 122, 226, 34]].map((q) => cvetokG(...q, m, 0.5)).join('') + kak(['1. Вырежьте и сверните кульком рисунком наружу, край подклейте.', '2. Спереди приклейте бант.', '3. Внутрь положите конфеты или бумажные цветы.'], 14, 260, 4.8, 8.4))];
  },
  gotov: (m) => [kulGotov(m), [-62, -68, 124, 224]],
};

/* ---------- Стенгазеты, плакат, флажки ---------- */
/** Поляна: цветы на стеблях в ряд. */
const polyana = (m, x0, x1, y, vys, id = SBOKU_ID, lw = 0.8) => id.map((n, i) => { const fig = cvetok(n); const h = vys * (0.84 + 0.16 * Math.abs(Math.sin(i * 1.9))); const w = (h * fig.w) / fig.h; const x = x0 + ((i + 0.5) * (x1 - x0)) / id.length; return vpisat(fig, x - w / 2, y - h, w, h, m, lw); }).join('');
const FOTO = (x, y, w, h, m, c, cv1) => det(okrugl(x, y, w, h, 5), '#fff', m, 1) + `<path d="${okrugl(x, y, w, h, 5)}" fill="none" stroke="${m === C ? c : '#222'}" stroke-width="${m === C ? 3.4 : 1}"/>` + text('фото или рисунок', x + w / 2, y + h / 2 + 2, 7, 's') + cvetokG(cv1, x + 5, y + 5, 25, m, 0.8);
const gazMama = (m) => `<rect width="400" height="574" fill="${cv(m, '#fff0f5')}"/>${m === C ? '<path d="M0 506Q100 492 200 506T400 500V574H0Z" fill="#cfe9bd"/>' : ''}` + slovo('С 8 МАРТА!', 200, 92, 78, m, KR) + slovo('НАШИ МАМЫ — САМЫЕ ЛУЧШИЕ!', 200, 128, 21, m, '#ff8fb0') +
  [146, 262].flatMap((y, r) => [14, 142, 270].map((x, i) => FOTO(x, y, 116, 82, m, MC[(r * 3 + i) % 6][0], MCV[(r * 3 + i) % 6]) + rule(x + 8, x + 108, y + 98))).join('') +
  [[14, 'За что мы любим маму'], [206, 'Как мы помогаем маме']].map(([x, t], i) => det(okrugl(x, 382, 180, 92, 7), '#fff', m, 1) + text(t, x + 90, 398, 10) + [414, 430, 446, 462].map((y) => rule(x + 10, x + 170, y)).join('')).join('') + polyana(m, 6, 394, 566, 88);
const okno = (x, y, d, id, m) => { const p = venchik({ n: 9, forma: 'kruglye', R: d / 2, r0: 4 }); return oreol([...p.map((q) => put(q)), krug(x * 0, 0, d * 0.3)], id, m, 1) + p.map((q, i) => { const a = (i * 40 * Math.PI) / 180; return lin(`M${f(d * 0.31 * Math.sin(a))} ${f(-d * 0.31 * Math.cos(a))}L${f(d * 0.41 * Math.sin(a))} ${f(-d * 0.41 * Math.cos(a))}`, 0.6, ' opacity=".5"'); }).join('') + det(krug(0, 0, d * 0.29), '#fff', m, 1) + text('фото', 0, 2, 7, 's'); };
const gazDev = (m) => `<rect width="400" height="574" fill="${cv(m, '#f3f0ff')}"/>${m === C ? '<path d="M0 520Q100 508 200 520T400 514V574H0Z" fill="#cfe9bd"/>' : ''}` + slovo('НАШИ ДЕВОЧКИ', 200, 58, 46, m, '#9a6be0') + slovo('С 8 МАРТА!', 200, 100, 38, m, KR) + Array.from({ length: 12 }, (_, i) => at(52 + (i % 4) * 98.5, 164 + Math.floor(i / 4) * 124, okno(0, 0, 92, MC[(i * 5 + Math.floor(i / 4)) % 6][0], m) + det(okrugl(-34, 47, 68, 13, 4), '#fff', m, 0.8))).join('') + polyana(m, 6, 394, 566, 74);
const gazeta = (ris) => (m) => { const all = ris(m) + text('книжкой.рф', 100, 571.6, 3.6, 's'); return [0, 1].flatMap((r) => [0, 1].map((c) => sheet(P, `<svg x="5" y="5" width="200" height="287" viewBox="${c * 200} ${r * 287} 200 287">${all}</svg>` + text(c ? 'отрежьте это поле' : 'сюда клей', 0, 0, 2.8, 's', ` transform="translate(${c ? 3.6 : 207.6} 148) rotate(-90)"`) + text(r ? 'отрежьте это поле' : 'сюда клей', 105, r ? 3.7 : 295.2, 2.8, 's') + text(`лист ${r * 2 + c + 1}`, r === c ? 20 : 190, r ? 295.2 : 3.7, 2.8, 's'), false))); };
const plakatR = (m) => { const d = okrugl(8, 8, 194, 281, 8); return klip(d, `<rect x="8" y="8" width="194" height="281" fill="${cv(m, '#e3f4fb')}"/>` + (m === C ? Array.from({ length: 18 }, (_, i) => `<path transform="translate(105 176) rotate(${i * 20})" d="M0 0L-18 -230H18Z" fill="#d1ecf8"/>`).join('') : '')) + lin(d, 0.9) + slovo('С 8', 105, 56, 50, m, KR) + slovo('МАРТА!', 105, 100, 45, m, KR) + `<g transform="translate(34 93) scale(.68)">${buketGotov(m, 0.9)}</g>` + [['romashka', 32, 36, 34], ['yablonya', 178, 36, 34], ['nezabudka', 28, 262, 32], ['pyat-lepestkov', 182, 262, 32], ['yablonya', 30, 214, 22], ['romashka-prostaya', 181, 214, 22]].map((q) => cvetokG(...q, m, 0.7)).join(''); };
const FLAG = 'M0 0H92V118L46 138L0 118Z';
const flazhok = (b, i, m) => { const c = MC[i % 6]; return det(FLAG, c[1], m, 0.7) + klip(FLAG, det('M0 12H92V20H0Z', c[0], m, 0.5) + uzor('M0 20H92V140H0Z', [4, 27, 92, 138], 12, (x, y) => (Math.abs(x - 46) < 31 && y > 32 && y < 100 ? '' : tochka(x, y, 1.6, c[0], m, 0.3)))) + slovo(b, 46, 87, 78, m, c[0]) + cvetokG(MCV[i % 6], 46, 116, 25, m, 0.5) + sgib('M0 11H92') + text('подогните и вложите ленту', 46, 7.4, 3.4, 's') + lin(FLAG, 0.7); };
const flazhki = (m) => ['С8МА', 'РТА!'].map((s, l) => sheet(P, [...s].map((b, i) => at(10 + (i % 2) * 98, 8 + Math.floor(i / 2) * 142, flazhok(b, l * 4 + i, m))).join('')));
export const klassu = {
  'stengazeta-mamam': { name: 'Стенгазета мамам, 4 листа', alt: 'Стенгазета на 8 Марта «Наши мамы», шаблон из 4 листов А4', altB: 'Стенгазета на 8 Марта «Наши мамы», раскраска из 4 листов', listy: gazeta(gazMama), gotov: (m) => [gazMama(m), [0, 0, 400, 574]] },
  'stengazeta-devochkam': { name: 'Стенгазета девочкам, 4 листа', alt: 'Стенгазета на 8 Марта девочкам класса: 12 цветов под фото', altB: 'Стенгазета девочкам на 8 Марта, раскраска из 4 листов', listy: gazeta(gazDev), gotov: (m) => [gazDev(m), [0, 0, 400, 574]] },
  plakat: { name: 'Плакат на А4', alt: 'Плакат на 8 Марта с букетом, распечатать на А4', altB: 'Плакат на 8 Марта, раскраска', listy: (m) => [sheet(P, plakatR(m) + ADRES, false)], gotov: (m) => [plakatR(m), [8, 8, 194, 281]] },
  flazhki: { name: 'Флажки «С 8 Марта!»', alt: 'Гирлянда из флажков «С 8 Марта!», распечатать', altB: 'Гирлянда из флажков «С 8 Марта!», раскраска', listy: flazhki, gotov: (m) => [[['С8', 196, 0], ['МАРТА!', 4, 172]].map(([s, x, y], r) => `<path d="M${x - 14} ${y + 6}Q292 ${y + (r ? 40 : 20)} ${584 - x + 14} ${y + 6}" fill="none" stroke="#8a97a3" stroke-width="3.4"/>` + [...s].map((b, i) => { const u = (i + 0.5) / s.length - 0.5; return at(x + i * 97, y + 8 + (r ? 17 : 6) * (1 - 4 * u * u) - u * 5, flazhok(b, r * 2 + i, m), -u * (r ? 13 : 6)); }).join('')).join(''), [-8, 0, 600, 340]] },
};

/* ---------- Анкеты и купоны ---------- */
const anketa = (kto, stroki, oKom) => (m) => ramka(m, '#fffdf6') + slovo(kto, 105, 36, f(Math.min(24, 200 / kto.length)), m, KR) + [['romashka', 26, 27, 24], ['yablonya', 184, 27, 24]].map((q) => cvetokG(...q, m, 0.6)).join('') + det(okrugl(18, 48, 78, 84, 5), '#fff', m, 0.7) + `<path d="${okrugl(18, 48, 78, 84, 5)}" fill="none" stroke="${m === C ? '#ff9cc0' : '#222'}" stroke-width="${m === C ? 2.4 : 0.7}"/>` + text('нарисуй портрет', 57, 92, 5, 's') + [['Её зовут', 24], ['Ей', 9], ['Глаза у неё', 31], ['Волосы', 21], ['Она любит', 30]].map(([s, w], i) => text(s, 104, 60 + i * 16.5, 6, 'l') + (s === 'Ей' ? rule(114, 150, 61 + i * 16.5) + text('лет', 154, 60 + i * 16.5, 6, 'l') : rule(104 + w, 192, 61 + i * 16.5))).join('') + stroki.map(([s, w], i) => text(s, 18, 148 + i * 15.6, 6, 'l') + rule(18 + w, 192, 149 + i * 15.6)).join('') + text(`Про ${oKom} рассказал(а)`, 18, 277, 5.4, 'l') + rule(82, 150, 278) + text('мне', 154, 277, 5.4, 'l') + rule(166, 178, 278) + text('лет', 181, 277, 5.4, 'l');
const ANK = {
  mama: ['Анкета «Моя мама»', 'Анкета «Моя мама»: ребёнок рассказывает, распечатать', anketa('МОЯ МАМА', [['Вкуснее всего она готовит', 73], ['Она смеётся, когда', 54], ['Она сердится, если', 53], ['Мама часто говорит', 54], ['Вместе мы любим', 48], ['Когда мамы нет дома, я', 65], ['Если бы у меня был миллион, я купил(а) бы маме', 135], ['Я люблю маму, потому что', 73]], 'маму')],
  babushka: ['Анкета «Моя бабушка»', 'Анкета «Моя бабушка»: ребёнок рассказывает, распечатать', anketa('МОЯ БАБУШКА', [['Вкуснее всего она готовит', 73], ['Она умеет', 29], ['Она рассказывает мне про', 72], ['Бабушка часто говорит', 63], ['Вместе мы любим', 48], ['У бабушки дома есть', 58], ['Когда я вырасту, подарю бабушке', 91], ['Я люблю бабушку, потому что', 82]], 'бабушку')],
};
export const ankety = Object.fromEntries(Object.entries(ANK).map(([id, [name, alt, ris]]) => [id, { name, alt, listy: (m) => [sheet(P, ris(m) + ADRES, false)], gotov: (m) => [ris(m), [9, 9, 192, 279]] }]));

const IKONKI = {
  posuda: (m) => det(krug(0, 2, 17), '#fff', m, 0.7) + det(krug(0, 2, 11), '#d9f0fd', m, 0.5) + [[-14, -14, 4.4], [-7, -19, 3], [15, -13, 5], [18, 14, 3.4], [-17, 15, 3.6]].map(([x, y, r]) => det(krug(x, y, r), '#bfe4f8', m, 0.5)).join(''),
  zavtrak: (m) => det(krug(0, 0, 19), '#ffd3e2', m, 0.7) + det(put(skruglit([[-13, -5], [-4, -13], [8, -10], [14, 0], [8, 11], [-3, 9], [-12, 8]], 7)), '#fff', m, 0.6) + det(krug(1, -1, 5.6), '#ffc02e', m, 0.6),
  tishina: (m) => det('M6 -19A19 19 0 1 0 16 10A15.500 15.500 0 0 1 6 -19Z', '#ffd23f', m, 0.7) + zvyozdochka(13, -11, 5, '#ffd23f', m, 0.5) + zvyozdochka(19, 1, 3.4, '#ffd23f', m, 0.5) + text('хр-р', 13, 17, 5.4, 's'),
  obnimashki: (m) => serdce(-7, -1, 13, KR, m, 0.7) + serdce(8, 5, 11, '#ff8fb0', m, 0.7),
  uborka: (m) => det('M-1.800 -21H1.800V3H-1.800Z', '#c98a4f', m, 0.6) + det('M-8 3H8L14 20H-14Z', '#ffd23f', m, 0.7) + lin('M-6 9L-9 20M-2 9L-3 20M2 9L3 20M6 9L9 20', 0.5) + det('M-8 1H8V6H-8Z', KR, m, 0.6),
  progulka: (m) => Array.from({ length: 10 }, (_, i) => `<path transform="translate(-2 -3) rotate(${i * 36})" d="M0 -14V-19" ${o(1.2)}/>`).join('') + det(krug(-2, -3, 11.5), '#ffd23f', m, 0.7) + det(put(skruglit([[-6, 18], [-7, 9], [2, 4], [9, 6], [17, 6], [20, 13], [17, 18]], 5)), '#fff', m, 0.7),
  uzhin: (m) => det(okrugl(-15, -4, 30, 21, 4), '#7cc4f5', m, 0.7) + det('M-20 0H-15V5H-20ZM15 0H20V5H15Z', '#7cc4f5', m, 0.6) + det('M-17 -4Q-15 -11 0 -11Q15 -11 17 -4Z', '#d9f0fd', m, 0.7) + det(krug(0, -13, 2.4), KR, m, 0.6) + lin('M-8 -15Q-11 -18 -8 -21M8 -15Q5 -18 8 -21', 0.8),
  zhelanie: (m) => figura({ tela: [podarok(-15, -6, 30, 23, '#b491ea', '#ffd23f')] }).risunok(m, 0.7),
};
const KUP = [['posuda', ['Вымою', 'посуду']], ['zavtrak', ['Завтрак', 'от меня']], ['tishina', ['Час', 'тишины']], ['obnimashki', ['Сто', 'обнимашек']], ['uborka', ['Уберу', 'в комнате']], ['progulka', ['Прогулка', 'вдвоём']], ['uzhin', ['Помогу', 'с ужином']], ['zhelanie', ['Любое', 'желание']]];
const kupon = (id, slova, i, m) => { const c = MC[i % 6]; const d = 'M0 0H93V27A6 6 0 0 0 93 39V66H0V39A6 6 0 0 0 0 27Z'; return det(d, c[1], m, 0.7) + `<path d="${okrugl(4, 4, 85, 58, 4)}" fill="none" stroke="${m === C ? c[0] : '#222'}" stroke-width="${m === C ? 1.4 : 0.4}" stroke-dasharray="3 2.2"/>` + text('КУПОН', 60, 17, 5.4, 'b', m === C ? ` style="fill:#8a5a78"` : '') + (id ? at(22, 34, IKONKI[id](m), 0, 0.8) + slova.map((s, j) => text(s, 62.5, 32 + j * 10, 8.4)).join('') : cvetokG(MCV[i % 6], 23, 33, 26, m, 0.5) + rule(42, 82, 32) + rule(42, 82, 43)) + text('действует всегда', 60, 55, 4, 's'); };
const kuponPravila = (m) => det(okrugl(0, 0, 189, 66, 6), '#fff6dc', m, 0.8) + slovo('КУПОНЫ ДЛЯ МАМЫ', 94.500, 25, 14.4, m, KR) + text('Покажи купон, и желание исполнится. От', 74, 45, 5.6) + rule(130, 176, 46) + [['romashka', 14, 14, 18], ['yablonya', 175, 14, 18], ['nezabudka', 14, 53, 18]].map((q) => cvetokG(...q, m, 0.4)).join('');
export const kupony = {
  listy: (m) => [sheet(P, KUP.map(([id, s], i) => at(10.500 + (i % 2) * 96, 10 + Math.floor(i / 2) * 69, kupon(id, s, i, m))).join('')), sheet(P, at(10.500, 10, kuponPravila(m)) + Array.from({ length: 4 }, (_, i) => at(10.500 + (i % 2) * 96, 79 + Math.floor(i / 2) * 69, kupon(null, [], i + 2, m))).join('') + kak(['1. Разрежьте купоны.', '2. На пустых впишите свои обещания.', '3. Сложите стопкой, сверху обложка, и скрепите степлером.'], 14, 232, 5.2, 9.6))],
  gotov: (m) => [at(6, 34, kupon('tishina', KUP[2][1], 3, m), -7) + at(10, 10, kupon('zhelanie', KUP[7][1], 1, m), 5) + at(0, 24, kupon('obnimashki', KUP[3][1], 0, m), -2), [-4, 4, 112, 96]],
};

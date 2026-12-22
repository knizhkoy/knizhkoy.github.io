// Открытки-поделки к 8 Марта: платье, сумочка, чашка, ваза с секретом, восьмёрка, объёмная и цветок, который раскрывается на воде.
// У каждой: листы для печати и gotov — как выйдет, [рисунок, [x, y, ширина, высота]].
import { P, rule, sheet, text } from './listy.mjs';
import { f, figura, krivaya, krug, krugT, put, skruglit } from './kontury.mjs';
import { bant, cv, klip, nozhnicy, o, serdce } from './ukrasheniya.mjs';
import { cvetokG, listV } from './bukety.mjs';
import { LIST, LIST2, STEB, telo as T } from './cvety.mjs';
import { ADRES, at, det, kak, klej, lin, okrugl, oreol, rez, sgib, slovo, tochka, uzor, vPole, zerk } from './podelki.mjs';
import { venchik } from '../../site/js/engine/cvetok.js';

const C = 'cvet';
const malen = (x, y, k, inner) => at(x, y, inner.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${f(Math.max(Number(w), 0.3 / k))}"`), 0, k);
const podpis = (x, y, w = 58) => text('Сделал(а)', x, y, 4.6, 's') + rule(x - w / 2, x + w / 2, y + 12) + text('книжкой.рф', x, y + 18.5, 2.8, 's');

/* ---------- Платье: перёд и спинка соединены на плечах ---------- */
const YUB = krivaya([19, 62], [42, 80], [72, 124], 14);
const BOK = [[30, 0], ...krivaya([30, 0], [46, 2], [43, 20], 8), ...krivaya([43, 20], [35, 25], [26, 23], 6), ...krivaya([26, 23], [25, 42], [19, 55], 8), [19, 62], ...YUB];
const podol = (dy = 0, n = 9) => { const t = (i) => { const u = 1 - (2 * i) / n; return [(72 + dy * 0.5) * u, 124 + dy + 11 * (1 - u * u)]; }; return Array.from({ length: n }, (_, i) => { const [a, b] = [t(i), t(i + 1)]; return krivaya(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9], b, 6); }).flat(); };
const PLAT = (vyrez) => put([[11, 0], ...BOK, ...podol(), ...zerk(BOK), [-11, 0], ...krivaya([-11, 0], [-10, vyrez], [0, vyrez], 8), ...krivaya([0, vyrez], [10, vyrez], [11, 0], 8)]);
export const PLATYA = {
  krasnoe: { c: '#e5484d', c2: '#ffffff', p: '#ffffff', b: '#ffd23f', cv: ['romashka', 'yablonya'], u: (x, y, m) => tochka(x, y, 2.5, '#fff', m) },
  goluboe: { c: '#7cc4f5', c2: '#d9f0fd', p: '#ffd23f', b: '#ffd23f', cv: ['romashka-prostaya', 'nezabudka'], u: (x, y, m) => cvetokG('romashka-prostaya', x, y, 9.5, m, 0.25) },
  sirenevoe: { c: '#b491ea', c2: '#ffd3e2', p: '#ffd3e2', b: '#ff8fb0', cv: ['pion', 'yablonya'], u: (x, y, m) => serdce(x, y, 3.2, '#fff', m, 0.35) },
  pustoe: { c: '#fff', c2: '#fff', p: '#fff', b: '#fff', cv: ['romashka', 'yablonya'], u: () => '' },
};
const plPered = (m, q) => {
  const d = PLAT(22);
  const rukav = put([[30, 0], ...krivaya([30, 0], [46, 2], [43, 20], 8), ...krivaya([43, 20], [35, 25], [26, 23], 6), ...krivaya([26, 23], [25, 10], [30, 0], 6)]);
  return det(d, q.c, m, 0.7) + klip(d, lin('M-11 62Q-17 84 -36 124M-4 62Q-6 88 -12 130M4 62Q6 88 12 130M11 62Q17 84 36 124', 0.4, ' opacity=".6"') + uzor(d, [-84, 33, 84, 132], 14, (x, y) => q.u(x, y, m)) + det(put([[72, 112], ...podol(-14), [-90, 122], [-90, 150], [90, 150], [90, 122]]), q.c2, m, 0.5)) + det(rukav, q.c2, m, 0.5) + `<g transform="scale(-1 1)">${det(rukav, q.c2, m, 0.5)}</g>` + det('M-19 55H19V62H-19Z', q.p, m, 0.5) + lin(d, 0.7);
};
const plSpina = (m, q) => { const d = PLAT(9); return det(d, q.c, m, 0.7) + klip(d, det(put([[72, 112], ...podol(-14), [-90, 122], [-90, 150], [90, 150], [90, 122]]), q.c2, m, 0.5)) + det('M-19 55H19V62H-19Z', q.p, m, 0.5) + `<path d="${okrugl(-34, 74, 68, 30, 5)}" fill="#fff" ${o(0.4)}/>` + podpis(0, 82) + lin(d, 0.7); };
export const plate = (id) => ({
  listy: (m) => { const q = PLATYA[id]; return [sheet(P, at(105, 148.5, `<g transform="rotate(180)">${plSpina(m, q)}</g>${plPered(m, q)}<path d="M11.500 0H29.500M-29.500 0H-11.500" stroke="${cv(m, q.c)}" stroke-width="1.6"/>${sgib('M11 0H30M-30 0H-11')}`, 0, 0.965) + bant(33, 112, 17, q.b, m, 0.6) + text('бант', 33, 143, 3.6, 's') + cvetokG(q.cv[0], 22, 162, 24, m, 0.5) + cvetokG(q.cv[1], 44, 176, 20, m, 0.5) + cvetokG(q.cv[1], 22, 190, 20, m, 0.5) + kak([...(id === 'pustoe' ? ['1. Придумайте узор', 'и раскрасьте платье.', '2. Вырежьте его вместе', 'со спинкой.'] : ['1. Вырежьте платье', 'вместе со спинкой.', '2. Бант и цветы', 'вырежьте отдельно.']), '3. Согните на плечах', 'рисунком наружу.', '4. На пояс приклейте', 'бант, на юбку цветы.', '5. Внутри напишите', 'поздравление.'], 153, 112, 4.3, 6.3))]; },
  gotov: (m) => { const q = PLATYA[id]; return [plPered(m, q) + bant(0, 59, 12, q.b, m, 0.9) + (id === 'pustoe' ? '' : cvetokG(q.cv[0], -44, 119, 19, m, 0.8) + cvetokG(q.cv[1], 46, 119, 17, m, 0.8)), [-80, -4, 160, 146]]; },
});

/* ---------- Сумочка: полоса «крышка — спинка — перёд», внутри карман ---------- */
const [SW, SH, SK] = [104, 76, 50];
const KRYSH = `M0 0H${SW}V8Q${SW} ${SK} ${SW / 2} ${SK}Q0 ${SK} 0 8Z`;
const sumPered = (m) => { const d = `M0 0H${SW}V${SH}H0Z`; return det(d, '#ff9cc0', m, 0.6) + klip(d, lin(Array.from({ length: 16 }, (_, i) => `M${-76 + i * 16} 0L${i * 16} 76M${i * 16} 0L${-76 + i * 16} 76`).join(''), 0.4, ` opacity="${m === C ? 0.35 : 0.6}"`) + det(`M0 62H${SW}V${SH}H0Z`, '#f07fae', m, 0.5)) + lin(d, 0.6); };
const krysh = (m) => det(KRYSH, '#f07fae', m, 0.6) + lin(`M5 1V8Q5 ${SK - 5} ${SW / 2} ${SK - 5}Q${SW - 5} ${SK - 5} ${SW - 5} 8V1`, 0.5, ' stroke-dasharray="2.6 2"');
const ruchka = (h, m) => det(`M0 0H13V${h}H0Z`, '#f07fae', m, 0.6) + lin(`M2.500 2V${h - 2}M10.500 2V${h - 2}`, 0.4, ' stroke-dasharray="2.6 2"');
const sumGotova = (m) => { const duga = `M22 6C22 -56 82 -56 82 6`; return `<path d="${duga}" fill="none" stroke="#222" stroke-width="11.4" /><path d="${duga}" fill="none" stroke="${cv(m, '#f07fae')}" stroke-width="10"/>${sumPered(m)}${m === C ? `<g transform="translate(0 2.500)" opacity=".18"><path d="${KRYSH}" fill="#24425c"/></g>` : ''}${krysh(m)}${cvetokG('romashka', 52, 42, 30, m, 0.8)}`; };
const heart = (x, y, r, m, c = '#e5484d') => serdce(x, y, r, c, m, 0.5);
const VESCHI = {
  telefon: (m) => det(okrugl(0, 0, 38, 66, 6), '#4a5b70', m) + det(okrugl(3, 6, 32, 52, 2.5), '#e2f4ff', m, 0.5) + heart(19, 21, 8, m) + text('любимая', 19, 40, 6) + text('мама', 19, 47.5, 6) + tochka(19, 62, 1.6, '#fff', m),
  zerkalo: (m) => det(okrugl(17, 36, 8, 32, 3.5), '#ff9cc0', m) + det(krug(21, 21, 20.5), '#ff9cc0', m) + det(krug(21, 21, 15.5), '#e2f4ff', m, 0.5) + lin('M12 20Q13 12 21 10M15 24Q16 18 21 16', 0.6),
  duhi: (m) => det('M13 0H27V10H13Z', '#ffd23f', m) + det('M16 10H24V17H16Z', '#fff', m, 0.5) + det(okrugl(0, 17, 40, 36, 7), '#d9c6f7', m) + det(okrugl(6, 24, 28, 22, 3), '#fff', m, 0.5) + heart(20, 35, 7, m, '#ff8fb0'),
  pomada: (m) => det('M4 24V8Q4 2 12 0L14 4V24Z', '#e5484d', m) + det('M2 24H16V33H2Z', '#ffd23f', m) + det(okrugl(0, 33, 18, 28, 2), '#7c3aa0', m),
  raschyoska: (m) => Array.from({ length: 14 }, (_, i) => det(`M${3 + i * 4.8} 8H${6.2 + i * 4.8}V24Q${4.6 + i * 4.8} 26 ${3 + i * 4.8} 24Z`, '#7cc4f5', m, 0.4)).join('') + det(okrugl(0, 0, 72, 11, 5), '#7cc4f5', m),
  konfeta: (m) => [1, -1].map((s) => `<g transform="translate(30 12) scale(${s} 1)">${det('M13 0L30 -11Q26 0 30 11Z', '#ffd23f', m, 0.5)}${lin('M16 0L26 -5M16 0L26 5', 0.4)}</g>`).join('') + det(okrugl(15, 0, 30, 24, 9), '#ff9f43', m) + lin('M22 1Q18 12 22 23M31 0Q27 12 31 24M40 2Q36 12 40 22', 0.5),
  klyuch: (m) => det('M18 9.500H58V21H51V15H46V19H41V14.500H18Z', '#ffd23f', m) + heart(12, 12, 11, m, '#ffd23f') + `<circle cx="12" cy="10.500" r="3" fill="#fff" ${o(0.5)}/>`,
  zapiska: (m) => det(okrugl(0, 0, 90, 60, 4), '#fff6dc', m) + heart(80, 11, 6, m) + text('Мамочка!', 8, 14, 8, 'b l') + [26, 37, 48].map((y) => rule(8, 82, y)).join(''),
  bilet: (m) => det('M0 0H90V13A5 5 0 0 0 90 23V36H0V23A5 5 0 0 0 0 13Z', '#cdebbf', m) + lin('M20 2V34', 0.5, ' stroke-dasharray="2 2"') + heart(10, 18, 5.5, m) + text('БИЛЕТ', 55, 13, 6.6) + text('на 100 обнимашек', 55, 24, 6.6),
};
export const sumochka = {
  listy: (m) => {
    const [x, y1, y2, y3] = [21, 9 + SK, 9 + SK + SH, 9 + SK + SH * 2];
    const ushi = [[x, -1], [x + SW, 1]].map(([a, q]) => det(`M${a} ${y2 + 3}L${a + q * 10} ${y2 + 9}V${y3 - 9}L${a} ${y3 - 3}Z`, '#fff', m, 0.5) + klej(a + q * 5 + 1, (y2 + y3) / 2, -90) + sgib(`M${a} ${y2 + 3}V${y3 - 3}`)).join('');
    const v = (n, a, b, g = 0, k = 1) => at(a, b, VESCHI[n](m), g, k);
    return [
      sheet(P, ushi + at(x + SW, y1, krysh(m), 180) + det(`M${x} ${y1}H${x + SW}V${y2}H${x}Z`, '#ff9cc0', m, 0.6) + `<path d="${okrugl(x + 18, y1 + 22, 68, 32, 5)}" fill="#fff" ${o(0.4)}/>` + podpis(x + SW / 2, y1 + 31) + at(x + SW, y3, sumPered(m), 180) + sgib(`M${x} ${y1}H${x + SW}M${x} ${y2}H${x + SW}`) + at(145, 9, ruchka(202, m)) + klej(153, 40, -90, 3.4, 'ручка') + cvetokG('romashka', 183, 28, 36, m, 0.6) + text('застёжка', 183, 53, 3.6, 's') + cvetokG('nezabudka', 183, 74, 28, m, 0.5) + cvetokG('yablonya', 183, 106, 28, m, 0.5) + cvetokG('pyat-lepestkov', 183, 138, 28, m, 0.5) + kak(['1. Вырежьте сумочку, ручку и цветы.', '2. Согните по пунктиру рисунком наружу.', '3. Клапаны подверните внутрь и приклейте: выйдет карман.', '4. Концы ручки приклейте изнутри к спинке.', '5. На крышку приклейте цветок-застёжку.', '6. Положите внутрь подарки со второго листа.'], 14, 226, 4.6, 8) + malen(155, 236, 0.4, sumGotova(m))),
      sheet(P, v('telefon', 12, 12) + v('zerkalo', 62, 12) + v('duhi', 116, 14) + v('pomada', 174, 14) + v('raschyoska', 12, 94) + v('konfeta', 98, 96) + v('klyuch', 199, 90, 90) + v('zapiska', 12, 134) + v('bilet', 109, 156) + heart(30, 224, 16, m) + heart(70, 224, 16, m, '#ff8fb0') + cvetokG('gerbera', 118, 224, 40, m, 0.6) + cvetokG('vasilyok', 170, 224, 40, m, 0.6) + kak(['Вырежьте и сложите в сумочку. На записке напишите поздравление.', 'Внутрь поместится и настоящая конфета.'], 14, 262, 5, 8)),
    ];
  },
  gotov: (m) => [sumGotova(m), [-8, -46, 120, 126]],
};

/* ---------- Чашка-кармашек с пакетиком-приглашением ---------- */
const CH = [[-46, 0], ...krivaya([-46, 0], [-45, 44], [-26, 68], 12), [26, 68], ...krivaya([26, 68], [45, 44], [46, 0], 12)];
const CHD = put(skruglit(CH, 3));
const uho = (m, c) => `<path d="${krug(48, 27, 20)}${krug(48, 27, 11)}" fill="${cv(m, c)}" fill-rule="evenodd" ${o(0.7)}/>`;
const chPered = (m) => { const d = CHD; return uho(m, '#ffd3e2') + det(d, '#ffd3e2', m, 0.7) + klip(d, det(put([[-60, 56], ...Array.from({ length: 10 }, (_, i) => krivaya([-60 + i * 12, 56], [-54 + i * 12, 47], [-48 + i * 12, 56], 5)).flat(), [60, 80], [-60, 80]]), '#ff9cc0', m, 0.5)) + [[-33, 13], [33, 13], [-28, 37], [28, 37]].map(([x, y], i) => cvetokG(['yablonya', 'romashka-prostaya'][i % 2], x, y, i > 1 ? 13 : 15, m, 0.35)).join('') + serdce(0, 28, 20, '#fff', m, 0.7) + text('Маме', 0, 31, 10) + lin(d, 0.7); };
const chZad = (m) => uho(m, '#fff') + det(CHD, '#fff', m, 0.7) + sgib(put(CH.map(([x, y]) => [x * 0.88, y * 0.92]), false)) + text('внутренняя сторона', 0, 30, 4, 's') + klej(0, 66, 0, 3.2) + klej(-39.5, 26, 77, 3.2) + klej(39.500, 26, -77, 3.2);
const paketik = (m) => det('M13 0H47L60 13V86H0V13Z', '#fff6dc', m, 0.6) + text('Приглашаю', 30, 16, 7.6) + text('на чай!', 30, 25, 7.6) + ['Когда', 'С чем', 'Твой(я)'].map((s, i) => text(s, 5, 41 + i * 15, 5, 'l') + rule(i === 2 ? 24 : 20, 55, 42 + i * 15)).join('');
const yarlyk = (m) => det('M0 0H28V24L14 32L0 24Z', '#ff9cc0', m, 0.6) + heart(14, 13, 8, m);
export const chashka = {
  listy: (m) => [sheet(P, at(57, 12, chPered(m)) + text('перёд', 57, 87, 3.6, 's') + at(57, 96, chZad(m)) + text('задняя часть', 57, 171, 3.6, 's') + at(138, 12, paketik(m)) + text('пакетик', 168, 105, 3.6, 's') + at(142, 114, yarlyk(m)) + text('ярлычок', 156, 152, 3.6, 's') + cvetokG('romashka', 188, 128, 24, m, 0.5) + kak(['1. Вырежьте детали.', '2. Заднюю часть намажьте по краю клеем, как показано пунктиром:', 'по бокам и снизу. Верх остаётся открытым.', '3. Сверху приложите перёд, рисунком наружу. Получится кармашек.', '4. Впишите в пакетик, когда вы ждёте маму на чай, и вложите в чашку.', '5. Ярлычок привяжите ниткой к пакетику, пусть висит снаружи.', 'Настоящий чайный пакетик тоже поместится.'], 14, 192, 4.8, 8.6) + malen(166, 252, 0.32, chGotova(m)))],
  gotov: (m) => [chGotova(m), [-56, -36, 130, 120]],
};
const chGotova = (m) => `<ellipse cx="0" cy="74" rx="58" ry="9" fill="${cv(m, '#ffd3e2')}" ${o(0.7)}/><ellipse cx="0" cy="72" rx="34" ry="4.600" fill="${cv(m, '#f7bfd3')}" ${o(0.5)}/>${at(-34, -26, paketik(m), -5)}${chPered(m)}<path d="M8 -28C26 -32 40 -14 32 0C28 10 34 14 34 20" fill="none" stroke="#222" stroke-width=".7"/>${at(24, 20, yarlyk(m), 6, 0.86)}`;

/* ---------- Ваза с секретом: за цветы тянут, а на стебле письмо ---------- */
const VZ = [[-47, 0], [47, 0], [45, 9], ...krivaya([45, 9], [41, 60], [31, 100], 10), [-31, 100], ...krivaya([-31, 100], [-41, 60], [-45, 9], 10)];
const vaza = (m) => { const d = put(skruglit(VZ, 3)); return det(d, '#7cc4f5', m, 0.7) + klip(d, det('M-60 9H60V12H-60Z', '#fff', m, 0.4) + det('M-60 34H60V62H-60Z', '#fff', m, 0.4)) + klip(d, [-36, -18, 0, 18, 36].map((x, i) => cvetokG(['yablonya', 'romashka-prostaya'][i % 2], x, 48, 17, m, 0.4)).join('') + [80, 90].map((y, j) => Array.from({ length: 9 }, (_, i) => tochka(-44 + i * 11 + j * 5.5, y, 2.4, '#fff', m)).join('')).join('')) + lin(d, 0.7); };
const BUK = [['pion', -34, -56, 48], ['romashka', 33, -58, 46], ['tyulpan-g', 0, -78, 38], ['nezabudka', -50, -26, 34], ['gerbera', 49, -26, 42], ['roza', 0, -40, 50], ['romashka-prostaya', -25, -16, 32], ['yablonya', 25, -14, 32]];
const LIS = [[-18, -72, 26, 13, -30, LIST], [18, -74, 26, 13, 30, LIST2], [-50, -46, 24, 12, -60, LIST2], [54, -46, 24, 12, 60, LIST]];
const pismo = (m, bez) => oreol([...BUK.map(([, x, y, d]) => krug(x, y, d / 2 + 3)), ...LIS.map(([x, y, L]) => krug(x, y, L * 0.5)), ...(bez ? [] : ['M-29 -20H29V92H-29Z'])], '#dff3da', m) + LIS.map((q) => listV(...q, m, 0.5)).join('') + BUK.map((q) => cvetokG(...q, m, 0.5)).join('') + (bez ? '' : `<path d="M-25 8H25V88H-25Z" fill="#fff"/>` + text('Мамочка!', 0, 18, 8) + [30, 42, 54, 66, 78].map((y) => rule(-23, 23, y)).join(''));
const vazFon = (m, gotov) => {
  const d = okrugl(9, 9, 192, 279, 6);
  return klip(d, `<rect x="9" y="9" width="192" height="279" fill="${cv(m, '#fff3d6')}"/>${m === C ? Array.from({ length: 12 }, (_, i) => `<rect x="${9 + i * 16}" y="9" width="8" height="236" fill="#ffebc0"/>`).join('') : ''}<rect x="8" y="244" width="194" height="50" fill="${cv(m, '#e3bd92')}" ${o(0.7)}/>`) + lin(d, 0.8) + `<ellipse cx="105" cy="270" rx="66" ry="11" fill="${cv(m, '#fff')}" ${o(0.7)}/>` + slovo('С 8 МАРТА!', 105, 45, 27, m, '#e5484d') + [24, 186].map((x, i) => cvetokG(['romashka', 'yablonya'][i], x, 72, 20, m, 0.5)).join('') +
    (gotov ? '' : at(105, 168, `<path d="${put(VZ)}" fill="#fff" fill-opacity=".8" stroke="#777" stroke-width=".6" stroke-dasharray="2.4 2"/>${text('сюда ваза', 0, 44, 6, 's')}${text('клей только', 0, 56, 5, 's')}${text('по бокам и снизу', 0, 63, 5, 's')}`) + text('Потяни', 174, 130, 7) + text('за цветы', 174, 139, 7) + lin('M158 124Q146 118 146 104M141 109L146 102.500L151 109', 0.9));
};
export const vazaSekret = {
  listy: (m) => [sheet(P, vazFon(m) + ADRES, false), sheet(P, at(76, 108, pismo(m)) + at(154, 112, vaza(m)) + kak(['1. Вырежьте вазу. Намажьте клеем бока и низ и приклейте на первый лист.', 'Верх вазы остаётся открытым.', '2. Вырежьте букет вместе с письмом, одним куском.', '3. Напишите поздравление и опустите письмо в вазу:', 'видны только цветы.', '4. Мама потянет за букет, и письмо выйдет.'], 14, 226, 4.8, 8.6) + malen(162, 236, 0.17, vazGotova(m)))],
  gotov: (m) => [vazGotova(m), [9, 9, 192, 279]],
};
const vazGotova = (m) => vazFon(m, true) + at(105, 172, pismo(m, true)) + at(105, 168, vaza(m));

/* ---------- Восьмёрка: открывается, как книжка ---------- */
/** Внешний край цифры 8: два круга и перемычка — дуга радиуса shov, которая касается обоих. Центры колец: 0 и D. */
export const vosem = ({ R1 = 25, R2 = 30, D = 45, n = 60, shov = 4 } = {}) => { const [p, q] = [R1 + shov, R2 + shov]; const y = (p * p - q * q + D * D) / (2 * D); const x = Math.sqrt(p * p - y * y); const [a, b] = [Math.atan2(y, x), Math.atan2(y - D, x)]; const dug = (cx, cy, R, u, w, k = n) => Array.from({ length: k + 1 }, (_, i) => { const t = u + ((w - u) * i) / k; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; }); return [...dug(0, 0, R1, a, -Math.PI - a), ...dug(-x, y, shov, -a, -b, 10), ...dug(0, D, R2, Math.PI - b, b), ...dug(x, y, shov, Math.PI + b, Math.PI + a, 10)]; };
const V8 = { R1: 45, R2: 55, D: 80 };
const [r1, r2, KR] = [18, 23, 41];
const P8 = vosem({ ...V8, shov: 7 }).map(([x, y]) => [Math.max(x, -KR), y]);
const D8 = put(P8) + krug(0, 0, r1) + krug(0, V8.D, r2);
const vos = (m, c) => `<path d="${D8}" fill="${cv(m, c)}" fill-rule="evenodd" ${o(0.7)}/>`;
const vosPered = (m) => vos(m, '#ff9cc0') + klip(put(P8), uzor(put(P8), [-50, -44, 60, 140], 12, (x, y) => (Math.hypot(x, y) < r1 + 3 || Math.hypot(x, y - V8.D) < r2 + 3 ? '' : tochka(x, y, 2, '#fff', m)))) + `<path d="${D8}" fill="none" ${o(0.7)}/>`;
const NA8 = [['roza', 30, 14, 34], ['romashka', -14, 34, 27], ['nezabudka', 10, -33, 22], ['pion', 33, 112, 36], ['yablonya', -24, 121, 24], ['gerbera', 38, 60, 26], ['romashka-prostaya', 6, 128, 20]];
export const vosmyorka = {
  listy: (m) => [sheet(P, at(105, 55, at(KR, 0, vosPered(m)) + `<g transform="translate(${-KR} 0) scale(-1 1)">${vos(m, '#ffd3e2')}</g>` + sgib(`M0 ${f(-Math.sqrt(V8.R1 ** 2 - KR ** 2))}V${f(Math.sqrt(V8.R1 ** 2 - KR ** 2))}M0 ${f(V8.D - Math.sqrt(V8.R2 ** 2 - KR ** 2))}V${f(V8.D + Math.sqrt(V8.R2 ** 2 - KR ** 2))}`) + text('книжкой.рф', -KR, 122, 2.8, 's')) + ['roza', 'pion', 'gerbera', 'romashka', 'yablonya'].map((id, i) => cvetokG(id, [28, 68, 105, 140, 173][i], 222, [36, 38, 32, 30, 28][i], m, 0.5)).join('') + cvetokG('nezabudka', 176, 252, 26, m, 0.5) + cvetokG('romashka-prostaya', 146, 254, 24, m, 0.5) + kak(['1. Вырежьте восьмёрку и круги внутри неё.', '2. Согните пополам по пунктиру.', '3. На обложку приклейте цветы.', '4. Внутри напишите поздравление.'], 14, 253, 4.8, 8.4))],
  gotov: (m) => [`${m === C ? `<path transform="translate(4 4)" d="${D8}" fill="#24425c" fill-rule="evenodd" opacity=".16"/>` : ''}${at(-3.5, 2.5, vos(m, '#fff'))}${vosPered(m)}${NA8.map((q) => cvetokG(...q, m, 0.8)).join('')}`, [-52, -47, 112, 186]],
};

/* ---------- Объёмная: ступеньки, на них встают горшки ---------- */
const FL = 148.5;
const STUP = [[22, 38, 31, 22], [80, 50, 39, 34], [150, 38, 31, 22]]; // x, ширина, высота, вылет
const gorshok = (w, h, c, m) => { const d = `M${-w / 2} 0H${w / 2}L${w * 0.4} ${h}H${-w * 0.4}Z`; return det(d, c, m, 0.6) + klip(d, [0.42, 0.72].map((q, j) => Array.from({ length: 7 }, (_, i) => tochka(-w / 2 + (i + 0.5 * j) * (w / 6), h * q + 3, 2, '#fff', m)).join('')).join('')) + det(okrugl(-w / 2 - 2, 0, w + 4, h * 0.24, 2), c, m, 0.6); };
const GOR = {
  sred: { w: 54, h: 40, c: '#ff9f43', st: [[-19, -20], [19, -22], [0, -34]], cv: [['romashka', -21, -20, 31], ['gerbera', 21, -21, 32], ['roza', 0, -35, 36], ['yablonya', 0, -9, 20]], l: [[-10, 0, 24, 12, -72, LIST], [10, 0, 24, 12, 72, LIST2]] },
  lev: { w: 42, h: 32, c: '#7cc4f5', st: [[-13, -16], [13, -18], [0, -28]], cv: [['tyulpan-g', -14, -17, 22], ['tyulpan-g', 14, -18, 22], ['tyulpan-g', 0, -32, 24]], l: [[-5, 0, 22, 9, -46, LIST], [5, 0, 22, 9, 46, LIST2], [0, -2, 16, 8, -8, LIST]] },
  prav: { w: 42, h: 32, c: '#b491ea', st: [[-13, -16], [13, -18], [0, -28]], cv: [['romashka-prostaya', -15, -16, 24], ['romashka-prostaya', 15, -17, 24], ['nezabudka', 0, -32, 25]], l: [[-7, 0, 18, 10, -74, LIST2], [7, 0, 18, 10, 74, LIST]] },
};
const gorshokS = (id, m) => { const q = GOR[id]; return oreol([...q.cv.map(([, x, y, d]) => krug(x, y, d / 2 + 2.4)), `M${-q.w / 2 - 2} -14H${q.w / 2 + 2}V6H${-q.w / 2 - 2}Z`, `M${-q.w / 2} 0H${q.w / 2}L${q.w * 0.4} ${q.h}H${-q.w * 0.4}Z`], '#e9f7e4', m) + q.st.map(([x, y]) => `<path d="M0 4Q${x * 0.4} ${y * 0.4} ${x} ${y}" fill="none" stroke="#222" stroke-width="3.200"/><path d="M0 4Q${x * 0.4} ${y * 0.4} ${x} ${y}" fill="none" stroke="${cv(m, STEB)}" stroke-width="2.200"/>`).join('') + q.l.map((l) => listV(...l, m, 0.5)).join('') + q.cv.map((c) => cvetokG(...c, m, 0.5)).join('') + at(0, 0, gorshok(q.w, q.h, q.c, m)); };
const stena = (m, h = FL - 9) => `<rect x="9" y="9" width="192" height="${h}" fill="${cv(m, '#ffe9f0')}"/>${m === C ? uzor(`M9 9H201V${9 + h}H9Z`, [14, 16, 200, 9 + h], 18, (x, y) => tochka(x, y, 1.5, '#ffc9da', m)) : ''}`;
export const obyomnaya = {
  listy: (m) => [
    sheet(P, stena(m) + `<rect x="9" y="${FL}" width="192" height="${288 - FL}" fill="${cv(m, '#dff3da')}"/>` + slovo('С 8 МАРТА!', 105, 44, 30, m, '#e5484d') + [[26, 70], [184, 70]].map(([x, y], i) => cvetokG(['yablonya', 'romashka'][i], x, y, 20, m, 0.5)).join('') +
      STUP.map(([x, w, h, d]) => det(`M${x} ${FL - h}H${x + w}V${FL - h + d}H${x}Z`, '#cfeac3', m, 0.01) + det(`M${x} ${FL - h + d}H${x + w}V${FL + d}H${x}Z`, '#b9dfa9', m, 0.01) + text('сюда', x + w / 2, FL + d - h / 2 - 1, 5, 's') + text('горшок', x + w / 2, FL + d - h / 2 + 5, 5, 's') + rez(`M${x} ${FL - h}V${FL + d}M${x + w} ${FL - h}V${FL + d}`) + sgib(`M${x} ${FL - h}H${x + w}M${x} ${FL - h + d}H${x + w}M${x} ${FL + d}H${x + w}`)).join('') + sgib(`M9 ${FL}H20M62 ${FL}H78M132 ${FL}H148M190 ${FL}H201`) + text('Дорогая мама!', 105, 210, 9) + [226, 240, 254, 268].map((y) => rule(24, 186, y)).join('') + ADRES, false),
    sheet(P, at(48, 70, gorshokS('sred', m)) + at(117, 62, gorshokS('lev', m)) + at(172, 62, gorshokS('prav', m)) + det(okrugl(50, 122, 109, 66, 10), '#fff6dc', m, 0.7) + slovo('МАМЕ', 104.500, 163, 24, m, '#ff8fb0') + [[62, 134], [147, 134], [62, 176], [147, 176]].map(([x, y], i) => cvetokG(['romashka-prostaya', 'yablonya'][(i + (i > 1)) % 2], x, y, 17, m, 0.4)).join('') + text('на обложку', 104.500, 194, 3.6, 's') +
      kak(['1. На первом листе прорежьте розовые линии. Это делает взрослый.', '2. Согните лист пополам рисунком внутрь. Полоски вытолкните вперёд:', 'встанут три ступеньки.', '3. Вырежьте горшки с цветами и приклейте на ступеньки.', '4. Закройте открытку, на обложку приклейте «Маме».', '5. Открываешь, и цветы встают.'], 14, 212, 4.8, 8.4) + malen(156, 236, 0.21, obGotova(m))),
  ],
  gotov: (m) => [obGotova(m), [4, 8, 202, 212]],
};
const obGotova = (m, kto = ['lev', 'sred', 'prav']) => {
  const G = 0.46; // насколько пол сжат
  const pol = `M9 ${FL}H201L213 ${f(FL + 139.5 * G)}H-3Z`;
  return stena(m) + lin(`M9 9H201V${FL}H9Z`, 0.9) + slovo('С 8 МАРТА!', 105, 44, 30, m, '#e5484d') + [[26, 70], [184, 70]].map(([x, y], i) => cvetokG(['yablonya', 'romashka'][i], x, y, 20, m, 0.8)).join('') + det(pol, '#dff3da', m, 0.9) +
    [0, 2, 1].map((i) => { const [x, w, h, d] = STUP[i]; const id = ['lev', 'sred', 'prav'][i]; const y = FL + d * G; const k = 1 + d * 0.0009; return `<path d="M${x} ${FL - h}H${x + w}L${x + w} ${y - h}H${x}Z" fill="${cv(m, '#cfeac3')}" ${o(0.7)}/><path d="M${x} ${y - h}H${x + w}V${y}H${x}Z" fill="${cv(m, '#b9dfa9')}" ${o(0.7)}/>${!kto.includes(id) ? '' : `${m === C ? `<path d="M${x - 5} ${y}H${x + w + 5}L${x + w + 9} ${y + 7}H${x - 1}Z" fill="#24425c" opacity=".16"/>` : ''}${at(x + w / 2, y - GOR[id].h, gorshokS(id, m), 0, k)}`}`; }).join('');
};

/* ---------- Цветок, который раскрывается на воде ---------- */
const VODA = [['#ff9cc0', ['Мама,', 'я тебя', 'люблю!']], ['#ffd23f', ['С 8', 'Марта!']], ['#7cc4f5', ['Бабушка,', 'ты самая', 'добрая!']], ['#b491ea', []]];
const vodCvet = (m, c, slova, lw = 0.7) => `${figura({ tela: [...venchik({ n: 8, forma: 'kruglye', R: 47, r0: 15, W: 23 }).map((p) => T(p, c)), T(krugT(0, 0, 20), '#fff')] }).risunok(m, lw)}${slova.length ? slova.map((s, i) => text(s, 0, (slova.length > 2 ? -5 : -1.5) + i * 8.4, 7)).join('') : ''}`;
/** Закрытый: лепестки сложены на середину один за другим. */
const zakryt = (m, c) => `<path d="${krug(0, 0, 21)}" fill="${cv(m, c)}" ${o(0.9)}/>${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M-8.500 -19Q-12 -2 0 4Q12 -2 8.500 -19Q0 -22 -8.500 -19Z" fill="${cv(m, c)}" ${o(0.7)}/>`).join('')}`;
const tarelka = (m) => `<ellipse cx="50" cy="52" rx="49" ry="45" fill="${cv(m, '#e6edf3')}" ${o(0.8)}/><ellipse cx="50" cy="51" rx="42" ry="38" fill="${cv(m, '#bfe4f8')}" ${o(0.6)}/>${lin('M16 40Q22 36 28 40M70 84Q76 80 82 84M20 72Q25 69 30 72', 0.7, ' opacity=".5"')}`;
export const naVode = {
  listy: (m) => [sheet(P, VODA.map(([c, s], i) => at(57 + (i % 2) * 96, 57 + Math.floor(i / 2) * 98, vodCvet(m, c, s))).join('') + kak(['1. Вырежьте цветок. На пустом напишите своё.', '2. Закройте лепестки к середине, один за другим.', '3. Налейте воды в тарелку и положите цветок лепестками вверх.', '4. Бумага намокнет, и цветок сам раскроется.', 'Берите обычную офисную бумагу: на плотной фокус не выйдет.'], 14, 220, 5.2, 10) + malen(182, 236, 0.3, zakryt(m, '#ff9cc0')))],
  gotov: (m) => [`${tarelka(m)}${at(58, 44, vodCvet(m, '#ff9cc0', VODA[0][1], 0.9), 0, 0.64)}${at(27, 72, zakryt(m, '#ffd23f'), 0, 0.6)}`, [0, 6, 100, 92]],
};

/* ---------- Картинки по шагам: [рисунок, [x, y, ширина, высота]] ---------- */
const [SER, OR] = ['#5a6b7a', '#ff7a1a'];
const strelka = (d, x, y, a) => `<path d="${d}" fill="none" stroke="${OR}" stroke-width="4" stroke-linecap="round"/><path transform="translate(${x} ${y}) rotate(${a})" d="M-7 -8L0 0L7 -8" fill="none" stroke="${OR}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
export const shagiObyom = () => [
  [`<svg x="0" y="0" width="210" height="297" viewBox="0 0 210 297">${obyomnaya.listy(C)[0].replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</svg><rect width="210" height="297" fill="none" stroke="${SER}" stroke-width="1.6"/>${STUP.map(([x, w, h, d]) => `<path d="M${x} ${FL - h}V${FL + d}M${x + w} ${FL - h}V${FL + d}" fill="none" stroke="#d6006f" stroke-width="3.4"/>`).join('')}${nozhnicy(130, FL + 100, -90, 2.1)}`, [0, 0, 210, 297]],
  [obGotova(C, []), [-6, 4, 222, 214]],
  [obGotova(C, ['lev', 'prav']) + at(105, 236, gorshokS('sred', C), 0, 1.12) + strelka('M150 236Q176 200 136 176', 136, 176, 116), [-6, 4, 222, 280]],
  [obGotova(C), [-6, 4, 222, 214]],
];
export const shagiSekret = () => [
  [vazFon(C, true) + at(105, 168, vaza(C) + `<path d="M-44 6Q-41 60 -31 98H31Q41 60 44 6" fill="none" stroke="${OR}" stroke-width="3.4" stroke-dasharray="7 6" stroke-linecap="round"/>`), [9, 9, 192, 279]],
  [vazFon(C, true) + at(105, 116, pismo(C)) + at(105, 168, vaza(C)) + strelka('M184 92V140', 184, 142, 0), [9, 9, 192, 279]],
  [vazGotova(C), [9, 9, 192, 279]],
];
export const shagiVoda = () => [
  [vodCvet(C, '#ff9cc0', VODA[0][1]), [-50, -50, 100, 100]],
  [zakryt(C, '#ff9cc0'), [-34, -34, 68, 68]],
  [tarelka(C) + at(50, 50, zakryt(C, '#ff9cc0'), 0, 0.9), [0, 6, 100, 92]],
  [tarelka(C) + at(50, 50, vodCvet(C, '#ff9cc0', VODA[0][1], 0.9), 0, 0.72), [0, 6, 100, 92]],
];
export { obGotova, vazGotova, pismo, vaza, chGotova, sumGotova, tarelka, vodCvet };
export const kvadrat = (g, m, fon = '#eaf3fb', pole = 6) => `<rect width="100" height="100" fill="${m === C ? fon : '#fff'}"/>${vPole(g(m)[0], g(m)[1], pole)}`;

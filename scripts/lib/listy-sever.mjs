// Свои листы темы «Животные Севера»: мамы и малыши, «Узнай по кусочку», раскраска-задание, рисуем по шагам, аппликация. K — модуль karty-sever.mjs, m — цветной лист или контур.
import { applikaciya, glaz, ovalT } from './applikaciya.mjs';
import { chelovek, kvadrat, slova } from './karty.mjs';
import { P, rule, sheet, text } from './listy.mjs';
import { listShagov } from './poetapno.mjs';
import { SEVER } from './sever.mjs';
import { cv, o } from './ukrasheniya.mjs';

const f = (n) => Number(n.toFixed(2));
const imya = (K, id) => [...K.KARTY, ...K.GOSTI].find((q) => q.id === id).name;
const tochka = (x, y) => `<circle cx="${f(x)}" cy="${f(y)}" r="1.7" fill="#222"/>`;

/** Мамы слева, малыши справа вразнобой: [мама, малыш, как его зовут]. */
export const SEMYI = [
  [['medved', 'medvezhonok', 'медвежонок'], ['tyulen', 'belyok', 'белёк'], ['olen', 'olenyonok', 'оленёнок'], ['volk', 'volchonok', 'волчонок']],
  [['morzh', 'morzhonok', 'моржонок'], ['sova', 'sovyonok', 'совёнок'], ['zayac', 'zaychonok', 'зайчонок'], ['beluha', 'belushonok', 'китёнок']],
];
const VRAZNOBOJ = [2, 0, 3, 1];
export const mamy = (K, m) => SEMYI.map((q) => sheet(P, text('Чей малыш?', 105, 21, 9.5) + text('Соедини линией взрослого и малыша', 105, 30, 5.2, '') + q.map(([mama], i) => {
  const y = 36 + i * 61; const [, malysh, kto] = q[VRAZNOBOJ[i]]; const w = 48;
  return kvadrat(chelovek(K, mama, m), 16, y, w) + slova(imya(K, mama).toLowerCase(), 40, y + w + 6.4, 5.4, 52, '') + tochka(16 + w + 9, y + w / 2) + tochka(194 - 40 - 9, y + w / 2) + kvadrat(chelovek(K, malysh, m), 154, y + 5, 39) + slova(kto, 173.5, y + w + 6.4, 5.4, 40, '');
}).join('')));

/** Кружок с кусочком рисунка: [зверь, слева, сверху, сторона]. */
const KUSOCHKI = [['olen', 24, 0, 36], ['pesec', 68, 40, 34], ['tupik', 0, 10, 34], ['morzh', 32, 28, 36], ['kosatka', 36, 4, 36], ['sova', 31, 12, 38], ['narval', -2, 10, 34], ['gornostay', 70, 44, 32], ['ovcebyk', 3, 32, 38], ['medved', 68, 10, 34], ['kit', 0, 32, 40], ['krachka', 0, 30, 32]];
export const kusochki = (K, m) => [sheet(P, text('Узнай зверя по кусочку', 105, 20, 9.5) + text('Посмотри в кружок и напиши, кто там спрятался', 105, 29, 5.2, '') + KUSOCHKI.map(([id, x0, y0, s], i) => {
  const [x, y] = [12 + (i % 3) * 63, 35 + Math.floor(i / 3) * 54]; const [cx, cy, r] = [x + 30, y + 20.5, 20];
  return `<clipPath id="kus${i}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><g clip-path="url(#kus${i})"><rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="${m ? '#d3ebf8' : '#fff'}"/><svg x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" viewBox="${x0} ${y0} ${s} ${s}">${chelovek(K, id, m, 1.3)}</svg></g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#222" stroke-width=".8"/>` + text(String(i + 1), x + 4, y + 6, 6) + rule(x + 4, x + 56, y + 49);
}).join('') + slova('Подсказка: песец, косатка, морж, тупик, кит, белый медведь, полярная сова,', 105, 259, 5, 184, '') + slova('северный олень, нарвал, горностай, овцебык, полярная крачка', 105, 266, 5, 170, ''))];

/** Раскрась только тех, кто живёт на Севере. */
const SMES = ['medved', 'lev', 'olen', 'slon', 'sova', 'zhiraf', 'morzh', 'zebra', 'narval', 'pesec', 'krokodil', 'ovcebyk'];
export const raskras = (K) => [sheet(P, slova('Раскрась тех, кто живёт на Севере', 105, 20, 9.5, 180) + slova('А жителей жарких стран обведи в кружок', 105, 29, 5.6, 170, '') + SMES.map((id, i) => {
  const [x, y] = [12 + (i % 3) * 62, 34 + Math.floor(i / 3) * 62.5];
  return kvadrat(chelovek(K, id, false), x + 6.5, y + 1, 49) + slova(imya(K, id), x + 31, y + 58.4, 5, 54, '');
}).join(''))];

/** Рисуем по шагам: листы А4. */
export const poShagam = () => ['pesec', 'ovcebyk', 'sova', 'kit', 'kosatka', 'narval', 'belyok', 'tupik'].map((id) => listShagov(SEVER[id]));

/* ---------- Аппликация ---------- */
const kontur = (d, m, c, w = 0.7) => `<path d="${d}" fill="${cv(m, c)}" ${o(w)}/>`;
const gora = (x, y, k) => (m) => kontur(`M${x - 34 * k} ${y}L${x - 24 * k} ${y - 26 * k}L${x - 12 * k} ${y - 18 * k}L${x - 2 * k} ${y - 44 * k}L${x + 12 * k} ${y - 26 * k}L${x + 20 * k} ${y - 32 * k}L${x + 34 * k} ${y}Z`, m, '#eef7fc');
const rybaT = Array.from({ length: 41 }, (_, i) => { const u = (i / 40) * 2 * Math.PI; return [15 * Math.cos(u), 6.500 * Math.sin(u)]; });
const APPL = {
  name: 'Белый медведь на льдине', fon: ['#bfe0f5', '#8cc7e8', 160],
  osnova: (m) => gora(46, 159, 0.900)(m) + gora(168, 159, 0.800)(m) + `<circle cx="172" cy="78" r="11" fill="${cv(m, '#ffd34d')}" ${o(0.7)}/><path d="M20 182q5 -5 10 0t10 0M168 186q5 -5 10 0t10 0M16 250q5 -5 10 0t10 0t10 0M150 250q5 -5 10 0t10 0t10 0" fill="none" stroke="${m === 'cvet' ? '#fff' : '#888'}" stroke-width=".9" stroke-linecap="round"/>`,
  det: [
    [1, [[-74, 0], [-66, -9], [66, -9], [74, -1], [64, 13], [-64, 13]], '#eef7fc', [[105, 233]], null],
    [2, ovalT(37, 45), '#ffffff', [[105, 183]], (m) => `<ellipse cx="0" cy="10" rx="20" ry="25" fill="${cv(m, '#e4edf5')}" ${o(0.5)}/>`, [0, 38]],
    [3, ovalT(9.5, 9.5), '#ffffff', [[79, 92], [131, 92]], (m) => `<circle cx="0" cy="0" r="4.8" fill="${cv(m, '#ffc9cf')}" ${o(0.45)}/>`],
    [4, ovalT(34, 29), '#ffffff', [[105, 115]], () => glaz(-12, -5, 2.6) + glaz(12, -5, 2.6), [0, -14]],
    [5, ovalT(13, 10.5), '#e4edf5', [[105, 125]], () => `<ellipse cx="0" cy="-4.5" rx="4.6" ry="3.2" fill="#222"/><path d="M0 -1.500V2.500M-5 2Q-2.500 6 0 2.500Q2.500 6 5 2" fill="none" stroke="#222" stroke-width=".8" stroke-linecap="round"/>`, [0, 2]],
    [6, ovalT(10, 23), '#ffffff', [[69, 172, 24], [141, 172, -24]], null],
    [7, ovalT(16, 13), '#ffffff', [[82, 220], [128, 220]], (m) => `<ellipse cx="0" cy="2.500" rx="6.500" ry="4.600" fill="${cv(m, '#aebfd0')}" ${o(0.45)}/>${[-7, 0, 7].map((x) => `<circle cx="${x}" cy="${x ? -4 : -6.500}" r="2.100" fill="${cv(m, '#aebfd0')}" ${o(0.4)}/>`).join('')}`],
    [8, rybaT.map(([x, y]) => [x, y]).concat([[15, 0], [24, -7], [22, 0], [24, 7], [15, 0]]), '#ff9a3c', [[172, 214, -16]], () => glaz(-9, -1.500, 1.200)],
  ],
};
export const appl = (m) => applikaciya(APPL, m, ['БЕЛЫЙ МЕДВЕДЬ', 17, '#3a6ea5'], 'Нарисуйте волны и снежинки.');

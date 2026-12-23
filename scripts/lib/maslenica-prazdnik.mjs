// Праздник на Масленицу: неделя по дням, украшения, приглашения, медали, игры, картинки по шагам и главная картинка.
import { L, P, rule, sheet, text } from './listy.mjs';
import { f, put, zvezdaT } from './kontury.mjs';
import { cv, klip, nozhnicy, o, tenPod } from './ukrasheniya.mjs';
import { ADRES, at, det, kak, lin, okrugl, sgib, slovo, tochka, uzor } from './podelki.mjs';
import { gazeta } from './marta-podelki.mjs';
import { gotovo, krug } from './poetapno.mjs';
import { RISUNKI } from './risuem-maslenica.mjs';
import * as M from './maslenica-podelki.mjs';

const { blin, lenta, nakl, naklV, ris, romb, KRAS, KRAS2, ORANZH, ZHEL, BLIN, SOLOMA, DEREVO, KREM, BEL, SIN, GOL, NEBO, ZEL, SIREN } = M;
const C = 'cvet';
const CV = [KRAS, ORANZH, ZHEL, ZEL, SIN, SIREN, KRAS2];
const luchiF = (x, y, r, c, n = 18) => Array.from({ length: n }, (_, i) => `<path transform="translate(${x} ${y}) rotate(${(i * 360) / n})" d="M0 0L${f(-r * 0.088)} ${-r}H${f(r * 0.088)}Z" fill="${c}"/>`).join('');
/** Строки не длиннее dl букв. */
const strok = (s, dl) => M.stroki(s, dl);

/* ---------- Неделя по дням ---------- */
/** [день, название, рисунок, что делали, коротко для круга] */
export const DNI = [
  ['Понедельник', 'Встреча', 'chuchelo', 'Наряжают чучело и пекут первые блины'],
  ['Вторник', 'Заигрыши', 'skomoroh', 'Катаются с горок, зовут гостей, смеются со скоморохами'],
  ['Среда', 'Лакомка', 'bliny', 'Пробуют блины со всеми начинками, тёща угощает зятя'],
  ['Четверг', 'Разгуляй', 'loshadka', 'Катаются на лошадях, играют, лезут за подарком на столб'],
  ['Пятница', 'Тёщины вечёрки', 'samovar', 'Теперь зять зовёт тёщу в гости на блины', 'Вечёрки'],
  ['Суббота', 'Золовкины посиделки', 'matryoshka', 'Молодая хозяйка собирает у себя родню мужа', 'Посиделки'],
  ['Воскресенье', 'Прощёное воскресенье', 'koster', 'Просят друг у друга прощения и провожают зиму', 'Прощёное'],
];
const plakat = (m) => {
  const d = okrugl(8, 8, 194, 281, 8);
  return klip(d, `<rect x="8" y="8" width="194" height="281" fill="${cv(m, NEBO)}"/>` + (m === C ? luchiF(105, 30, 330, '#cfe8f8', 22) : '')) + lin(d, 0.9) + slovo('МАСЛЕНИЦА', 105, 34, 22, m, KRAS) + text('неделя по дням', 105, 47, 8.4) + ris('solnyshko', 9, 13, 32, m, 0.6) + ris('solnyshko', 169, 13, 32, m, 0.6) +
    DNI.map(([den, name, r, chto], i) => { const y = 55 + i * 33; return det(okrugl(14, y, 182, 30.5, 5), '#fffaf0', m, 0.6) + klip(okrugl(14, y, 182, 30.5, 5), det(`M14 ${y}H50V${y + 31}H14Z`, CV[i], m, 0.5)) + lin(okrugl(14, y, 182, 30.5, 5), 0.6) + naklV(r, 17.500, y + 0.700, 29, m, 2.600, 0.5) + text(den, 56, y + 8, 5, 's l') + text(name, 56, y + 17.500, 9.400, 'b l') + text(chto, 56, y + 25.500, 5, 'l'); }).join('');
};
/** Большой плакат 400 × 574. */
const plakatB = (m) => `<rect width="400" height="574" fill="${cv(m, NEBO)}"/>` + (m === C ? klip('M0 0H400V574H0Z', luchiF(200, 60, 620, '#cfe8f8', 26)) : '') + slovo('МАСЛЕНИЧНАЯ', 200, 50, 46, m, KRAS) + slovo('НЕДЕЛЯ', 200, 96, 46, m, ORANZH) + ris('solnyshko', 14, 46, 68, m, 1.1) + ris('solnyshko', 318, 46, 68, m, 1.1) +
  DNI.map(([den, name, r, chto], i) => {
    const shir = i === 6;
    const [x, y, w, h] = [shir ? 8 : 8 + (i % 2) * 196, 118 + Math.floor(i / 2) * 112, shir ? 384 : 188, 106];
    const d = okrugl(x, y, w, h, 9);
    const n = strok(name, shir ? 30 : 11);
    const t = strok(chto, shir ? 34 : 21);
    const [xt, y0] = [x + (shir ? 104 : 84), y + (shir ? 34 : n.length > 1 ? 18 : 24)];
    return det(d, '#fffaf0', m, 1) + klip(d, det(`M${x} ${y}H${x + (shir ? 94 : 76)}V${y + h}H${x}Z`, CV[i], m, 0.8)) + lin(d, 1) + naklV(r, x + (shir ? 5 : 1), y + (shir ? 10 : 16), shir ? 86 : 74, m, 2.600, 0.9) + (shir ? ris('bliny', x + w - 96, y + 8, 88, m, 0.9) : '') + text(den, xt, y0, 9, 's l') + n.map((s, j) => text(s, xt, y0 + 15 + j * 14, 14.500, 'b l')).join('') + t.map((s, j) => text(s, xt, y0 + 15 + n.length * 14 + j * 10, 8.600, 'l')).join('');
  }).join('');
const kartochka = (i, m) => {
  const [w, h] = [94, 137];
  const d = okrugl(3, 3, w - 6, h - 6, 5);
  const [den, name, r, chto] = DNI[i] ?? ['неделя по дням', 'Масленица', 'solnyshko', 'Семь карточек: выкладывайте по одной каждый день'];
  const n = strok(name, 13);
  const t = strok(chto, 27);
  return `<path class="cut" d="M0 0H${w}V${h}H0Z"/>` + det(d, CV[i] ?? GOL, m, 0.7) + det(okrugl(8, 17, w - 16, 66, 4), '#fffaf0', m, 0.5) + ris(r, 17, 20, 60, m, 0.7) + det(okrugl(8, 87, w - 16, h - 95, 4), '#fffaf0', m, 0.5) + `<text class="b" x="${w / 2}" y="13" font-size="7.400" style="fill:${m === C && ![2].includes(i) && DNI[i] ? '#fff' : '#222'}">${den}</text>` + n.map((s, j) => text(s, w / 2, f((n.length > 1 ? 96 : 98) + j * 9), n.length > 1 ? 8.400 : 10)).join('') + t.map((s, j) => text(s, w / 2, f((n.length > 1 ? 113.500 : 107.500) + j * 7), 5.400, 'n')).join('');
};
const pol = (r, a) => [r * Math.sin((a * Math.PI) / 180), -r * Math.cos((a * Math.PI) / 180)];
const disk = (m, R = 92) => { const s = 360 / 7; return Array.from({ length: 7 }, (_, i) => { const [a, b] = [pol(R, (i - 0.5) * s), pol(R, (i + 0.5) * s)]; return det(`M0 0L${f(a[0])} ${f(a[1])}A${R} ${R} 0 0 1 ${f(b[0])} ${f(b[1])}Z`, CV[i], m, 0.7) + at(0, 0, det(okrugl(-28, -R + 6, 56, 16.500, 5), '#fffaf0', m, 0.4) + text(DNI[i][0], 0, -R + 12.300, 5.200, 's') + text(DNI[i][4] ?? DNI[i][1], 0, -R + 19.400, 6.600) + naklV(DNI[i][2], -17.500, -67.500, 35, m, 2.600, 0.5), i * s); }).join('') + `<circle r="${R}" fill="none" ${o(0.8)}/>` + det(krug(0, 0, 7), '#fffaf0', m, 0.5); };
const STRELKA = 'M-5 0A5 5 0 0 0 5 0L3 -52H9L0 -68L-9 -52H-3Z';
export const dni = {
  plakat: { name: 'Плакат на А4', alt: 'Масленица по дням: плакат А4 с картинками, что делают каждый день недели', listy: (m) => [sheet(P, plakat(m) + ADRES, false)], gotov: (m) => [plakat(m), [8, 8, 194, 281]] },
  'plakat-bolshoy': { name: 'Большой плакат, 4 листа', alt: 'Масленица по дням: большой плакат из четырёх листов А4', listy: gazeta(plakatB), gotov: (m) => [plakatB(m) + lin('M0 0H400V574H0Z', 2), [0, 0, 400, 574]] },
  kartochki: { name: 'Карточки, 8 штук', alt: 'Масленица по дням: восемь карточек с картинками, по одной на каждый день', listy: (m) => [0, 1].map((l) => sheet(P, [0, 1, 2, 3].map((j) => at(11 + (j % 2) * 94, 9 + Math.floor(j / 2) * 137, kartochka(l * 4 + j - 1, m))).join(''))), kart: (m) => at(5, 12, kartochka(6, m), -8, 0.52) + at(48, 7, kartochka(4, m), 7, 0.52) + at(24, 15, kartochka(0, m), 0, 0.58) },
  'krug-so-strelkoy': { name: 'Круг со стрелкой', alt: 'Круг «Масленица по дням» со стрелкой: какой сегодня день недели', listy: (m) => [sheet(P, at(105, 103, disk(m)) + at(34, 282, det(STRELKA, KRAS, m, 0.7) + `<circle r="1.400" fill="#fff" ${o(0.4)}/>`) + kak(['1. Вырежьте круг и стрелку, наклейте на картон.', '2. Проколите середину и соедините брадсом, кнопкой', '    или проволочкой. Стрелка должна крутиться.', '3. Каждый день поворачивайте стрелку.'], 60, 222, 5.200, 10))], gotov: (m) => [disk(m) + at(0, 0, det(STRELKA, KRAS, m, 1.4) + `<circle r="2.600" fill="${cv(m, ZHEL)}" ${o(0.8)}/>`, 360 / 7), [-93, -93, 186, 186]] },
};

/* ---------- Украшения ---------- */
const FLAG = 'M0 0H92V118L46 138L0 118Z';
const FC = [[KRAS, ZHEL], [ZHEL, KRAS], [SIN, BEL], [ORANZH, BEL]];
const flazhok = (b, i, m) => { const [c, c2] = FC[i % 4]; const bukva = b.length === 1; return det(FLAG, c, m, 0.7) + klip(FLAG, det('M0 12H92V19H0Z', c2, m, 0.5) + (bukva ? '' : det(krug(46, 61, 37), '#fffaf0', m, 0.6)) + `<g>${lenta(-4, 101, 100, 12, m, c2, c, 0.5)}</g>`) + (bukva ? slovo(b, 46, 87, 80, m, c2) : ris(b, 12, 27, 68, m, 0.8)) + sgib('M0 11H92') + text('подогните и вложите ленту', 46, 7.400, 3.400, 's', m === C ? ` style="fill:${c === ZHEL || c === ORANZH ? '#5b4a33' : '#fff'}"` : '') + lin(FLAG, 0.7); };
const FLAGI = [...'МАСЛЕНИЦА', 'solnyshko', 'bliny', 'samovar'];
const kruzhokB = (r, m, R = 40) => det(`M-13 ${-R + 3}V${-R - 9}H13V${-R + 3}Z`, BEL, m, 0.5) + sgib(`M-13 ${-R}H13`) + blin(R, m) + `<circle r="${R - 7}" fill="${m === C ? '#fffaf0' : '#fff'}" ${o(0.4)}/>` + ris(r, -27, -27, 54, m, 0.65);
const GIR = [['solnyshko', 'chuchelo', 'samovar', 'petushok', 'matryoshka', 'bliny'], ['balalayka', 'baranki', 'loshadka', 'kot', 'devochka', 'malchik']];
const TOP = ['solnyshko', 'bliny', 'samovar', 'petushok', 'matryoshka', 'kot', 'chuchelo', 'baranki', 'balalayka'];
const topper = (r, i, m) => { const c = CV[i % 7]; const k = (y, a) => at(0, y, det(krug(0, 0, 21), c, m, 0.6) + det(krug(0, 0, 18), '#fffaf0', m, 0.4) + ris(r, -15.500, -15.500, 31, m, 0.45), a); return k(-20.100, 180) + k(20.100, 0) + sgib('M-6 0H6'); };
const VYV = [['БЛИНЫ', 'bliny', KRAS, 48], ['ЧАЙ', 'samovar', ORANZH, 82], ['БАРАНКИ', 'baranki', SIN, 38], ['СЛАДОСТИ', 'petushok', KRAS, 33]];
const vyveska = ([s, r, c, h], m) => { const d = okrugl(9, 9, 279, 192, 8); return det(d, KREM, m, 0.8) + klip(d, lenta(9, 9, 279, 20, m, ZHEL, KRAS, 0.6) + lenta(9, 181, 279, 20, m, ZHEL, KRAS, 0.6)) + lin(d, 0.8) + ris(r, 13, 50, 106, m, 1) + slovo(s, 201, f(105 + h * 0.35), h, m, c) + text('книжкой.рф', 268, 177, 3, 's'); };
const cennik = (r, m) => `<path class="cut" d="M0 0H95V69H0Z"/>` + det(okrugl(3, 3, 89, 63, 5), KREM, m, 0.6) + klip(okrugl(3, 3, 89, 63, 5), lenta(3, 3, 89, 9, m, ZHEL, KRAS, 0.4)) + lin(okrugl(3, 3, 89, 63, 5), 0.6) + ris(r, 5, 17, 40, m, 0.6) + rule(48, 87, 28) + rule(48, 87, 39) + rule(50, 74, 57) + text('₽', 81, 57, 10);
const bezPodskazki = (g) => g.replace(/<text class="s"[^>]*>подогните и вложите ленту<\/text>/g, '');
export const ukrasheniya = {
  flazhki: { name: 'Флажки «МАСЛЕНИЦА»', alt: 'Гирлянда из флажков «МАСЛЕНИЦА» и три флажка с картинками, распечатать', listy: (m) => [0, 1, 2].map((l) => sheet(P, FLAGI.slice(l * 4, l * 4 + 4).map((b, i) => at(10 + (i % 2) * 98, 8 + Math.floor(i / 2) * 142, flazhok(b, l * 4 + i, m))).join(''))), gotov: (m) => [[['МАСЛЕ', 0], ['НИЦА', 176]].map(([s, y], r) => `<path d="M${-6 + r * 49} ${y + 6}Q${245} ${y + 44} ${496 - r * 49} ${y + 6}" fill="none" stroke="#8a97a3" stroke-width="3.4"/>` + [...s].map((b, i) => { const u = (i + 0.5) / s.length - 0.5; return at(2 + r * 49 + i * 97, y + 8 + 18 * (1 - 4 * u * u) - u * 5, bezPodskazki(flazhok(b, r * 5 + i, m)), -u * 12); }).join('')).join(''), [-8, 0, 506, 344]] },
  girlyanda: { name: 'Гирлянда из блинов', alt: 'Гирлянда на Масленицу: двенадцать бумажных блинов с картинками', listy: (m) => GIR.map((g) => sheet(P, g.map((r, i) => at(57 + (i % 2) * 96, 60 + Math.floor(i / 2) * 91, kruzhokB(r, m))).join(''))), kart: (m) => `<path d="M-4 24Q50 52 104 24" fill="none" stroke="#8a97a3" stroke-width="1"/>` + [['chuchelo', 17, 52.500, -8], ['solnyshko', 50, 57, 0], ['samovar', 83, 52.500, 8]].map(([r, x, y, a]) => at(x, y, kruzhokB(r, m), a, 0.4)).join('') },
  toppery: { name: 'Топперы для блинов', alt: 'Топперы для блинов на Масленицу: девять двусторонних кружков на шпажку', listy: (m) => [sheet(P, TOP.map((r, i) => at(42 + (i % 3) * 63, 52 + Math.floor(i / 3) * 87, topper(r, i, m))).join('') + text('Вырежьте парой, согните посередине и склейте вокруг шпажки или зубочистки.', 105, 279, 4.600, 's'))], kart: (m) => at(50, 74, ris('bliny', -36, -36, 72, m, 0.9)) + [['solnyshko', 24, 24, -10, 0], ['kot', 52, 18, 2, 5], ['petushok', 78, 25, 12, 3]].map(([r, x, y, a, i]) => at(x, y, det('M-.8 10H.8V46H-.8Z', DEREVO, m, 0.4) + det(krug(0, 0, 14.500), CV[i], m, 0.8) + det(krug(0, 0, 12.200), '#fffaf0', m, 0.5) + ris(r, -10.500, -10.500, 21, m, 0.6), a)).join('') },
  vyveski: { name: 'Вывески для ярмарки', alt: 'Вывески для ярмарки на Масленицу: блины, чай, баранки, сладости', listy: (m) => VYV.map((v) => sheet(L, vyveska(v, m), false)), gotov: (m) => [at(0, 0, vyveska(VYV[2], m), -5) + at(26, 96, vyveska(VYV[0], m), 3), [0, -30, 320, 336]] },
  cenniki: { name: 'Ценники', alt: 'Ценники для масленичной ярмарки: восемь на листе, название и цену впишите сами', listy: (m) => [sheet(P, ['bliny', 'baranki', 'petushok', 'samovar', 'blin', 'matryoshka', 'solnyshko', 'kot'].map((r, i) => at(10 + (i % 2) * 95, 9 + Math.floor(i / 2) * 69, cennik(r, m))).join(''))] },
};

/* ---------- Приглашения, медали, грамота ---------- */
const priglas = (zag, stroki, polya, r1, m) => { const d = okrugl(3, 3, 184, 131, 7); return `<path class="cut" d="M0 0H190V137H0Z"/>` + det(d, '#fff6dc', m, 0.7) + klip(d, lenta(3, 3, 184, 12, m, ZHEL, KRAS, 0.5) + lenta(3, 122, 184, 12, m, ZHEL, KRAS, 0.5)) + lin(d, 0.7) + ris(r1, 6, 34, 74, m, 0.8) + zag.map((s, i) => slovo(s, 132, 34 + i * 14, f(Math.min(14, 96 / (0.62 * s.length))), m, KRAS)).join('') + stroki.map((s, i) => text(s, 132, f(31 + zag.length * 14 + i * 7.400), 5.400, 'n')).join('') + polya.map((s, i) => { const y = f((stroki.length ? 32 : 28) + zag.length * 14 + stroki.length * 7.400 + 8 + i * 11); return text(s, 84, y, 5.600, 'b l') + rule(84 + s.length * 3.100 + 3, 180, y + 0.600); }).join(''); };
const PRI = {
  'na-bliny': { name: 'Приглашение на блины', alt: 'Приглашение на блины на Масленицу: самовар и место для имени, дня и адреса', p: [['Приходи', 'на блины!'], [], ['Кого:', 'Когда:', 'Где:', 'От кого:'], 'samovar'] },
  roditelyam: { name: 'Родителям на праздник', alt: 'Приглашение родителям на праздник Масленицы в детский сад и школу', p: [['Дорогие', 'родители!'], ['Приглашаем вас на праздник', 'Масленицы. Будут игры, песни', 'и горячие блины.'], ['Когда:', 'Где:'], 'chuchelo'] },
};
const blinP = (m) => { const R = 66; return det(krug(0, 0, R), BLIN, m, 0.8) + klip(`M-70 -70H70V0H-70Z`, at(0, 0, blin(R, m)) + slovo('ПРИГЛАШЕНИЕ', 0, -16, 13.500, m, KRAS)) + det(`M${-R} 0A${R} ${R} 0 0 0 ${R} 0Z`, '#fffaf0', m, 0.6) + text('Приходи на блины!', 0, 12, 8) + text('Когда', -46, 25, 5.600, 'b l') + rule(-29, 48, 25.600) + text('Где', -42, 37, 5.600, 'b l') + rule(-31, 44, 37.600) + text('Жду тебя!', 0, 48, 5.600, 'b') + rule(-22, 22, 57) + sgib(`M${-R} 0H${R}`); };
const MED = [[['ЛУЧШИЙ', 'БЛИНОПЁК'], 'bliny'], [['САМЫЙ', 'ВЕСЁЛЫЙ'], 'skomoroh'], [['ЗНАТОК', 'МАСЛЕНИЦЫ'], 'matryoshka'], [['ГЛАВНЫЙ', 'ЕДОК'], 'kot'], [['ЛУЧШИЙ', 'ГОСТЬ'], 'samovar'], [['МАСТЕР', 'ИГР'], 'petushok']];
const medal = (slova, r, i, m) => { const c = [KRAS, ORANZH, SIN, ZEL, SIREN, KRAS2][i]; return [-1, 1].map((s) => det(`M${s * 4} 22L${s * 22} 60L${s * 13} 58L${s * 8} 65L${s * -6} 26Z`, c, m, 0.7)).join('') + det(put(zvezdaT(0, 0, 37, 20, 0.86)), ORANZH, m, 0.7) + det(krug(0, 0, 29.500), ZHEL, m, 0.7) + det(krug(0, 0, 26.500), '#fffaf0', m, 0.5) + ris(r, -15, -25, 30, m, 0.5) + text(slova[0], 0, 11.500, 6) + text(slova[1], 0, 18.500, f(Math.min(6, 40 / (0.62 * slova[1].length)))); };
const gramota = (m) => { const d = okrugl(9, 9, 192, 279, 7); return det(d, '#fffaf0', m, 0.8) + klip(d, lenta(9, 9, 192, 17, m, ZHEL, KRAS, 0.5) + lenta(9, 271, 192, 17, m, ZHEL, KRAS, 0.5) + [9, 184].map((x) => `<g transform="translate(${x + 17} 26) rotate(90)">${lenta(0, 0, 245, 17, m, ZHEL, KRAS, 0.5)}</g>`).join('')) + lin(d, 0.8) + slovo('ГРАМОТА', 105, 64, 34, m, KRAS) + text('награждается', 105, 80, 7, 'n') + rule(42, 168, 98) + kak(['за весёлые песни, ловкость в играх', 'и отличный аппетит', 'на празднике Масленицы'], 105, 112, 7.400, 10.500, 'c') + ris('solnyshko', 30, 146, 62, m, 0.9) + ris('chuchelo', 117, 144, 62, m, 0.9) + ris('bliny', 72, 176, 72, m, 0.9) + text('Дата', 36, 256, 5.600, 'l') + rule(50, 92, 257) + text('Подпись', 112, 256, 5.600, 'l') + rule(136, 174, 257); };
export const priglasheniya = {
  ...Object.fromEntries(Object.entries(PRI).map(([id, { name, alt, p }]) => [`priglashenie-${id}`, { name, alt, listy: (m) => [sheet(P, [10, 148].map((y) => at(10, y, priglas(...p, m))).join('') + '', false)], gotov: (m) => [priglas(...p, m), [2, 2, 186, 133]] }])),
  'priglashenie-blin': { name: 'Приглашение-блин', alt: 'Приглашение на Масленицу в виде сложенного блина: два на листе', listy: (m) => [sheet(P, at(105, 76, blinP(m)) + at(105, 214, blinP(m)) + text('Вырежьте, согните пополам блином наружу.', 105, 146.500, 4.400, 's'))], gotov: (m) => [blinP(m), [-67, -67, 134, 134]] },
  medali: { name: 'Медали', alt: 'Медали на Масленицу: лучший блинопёк, самый весёлый, знаток Масленицы', listy: (m) => [sheet(P, MED.map(([s, r], i) => at(57 + (i % 2) * 96, 42 + Math.floor(i / 2) * 93.500, medal(s, r, i, m), 0, 0.9)).join(''))], gotov: (m) => [medal(...MED[0], 0, m), [-38, -38, 76, 104]] },
  gramota: { name: 'Грамота', alt: 'Грамота участнику праздника Масленицы, распечатать', listy: (m) => [sheet(P, gramota(m) + ADRES, false)], gotov: (m) => [gramota(m), [9, 9, 192, 279]] },
};

/* ---------- Игры ---------- */
const PARY = ['solnyshko', 'bliny', 'baranki', 'petushok', 'koster', 'chuchelo', 'samovar', 'matryoshka', 'balalayka', 'skomoroh', 'loshadka', 'izba'];
const rubashka = (m) => { const d = okrugl(2, 2, 59, 65, 5); return det(d, KRAS, m, 0.5) + uzor(d, [2, 2, 61, 67], 10, (x, y) => det(romb(x, y, 3, 3.600), ZHEL, m, 0.3)) + lin(d, 0.5) + det(krug(31.500, 34.500, 15), '#fffaf0', m, 0.5) + ris('solnyshko', 19.500, 22.500, 24, m, 0.4); };
const para12 = (chto) => (m) => sheet(P, PARY.map((r, i) => at(10.500 + (i % 3) * 63, 10 + Math.floor(i / 3) * 69, `<path class="cut" d="M0 0H63V69H0Z"/>${chto(r, m)}`)).join(''));
const parKart = (r, m) => det(okrugl(2, 2, 59, 65, 5), '#fffaf0', m, 0.5) + ris(r, 6.500, 9.500, 50, m, 0.7);

const [KOL, SHAGX, SHAGY] = [7, 39, 42];
const mesto = (n) => { const r = Math.floor((n - 1) / KOL); const q = (n - 1) % KOL; return [31.500 + (r % 2 ? KOL - 1 - q : q) * SHAGX, 178 - r * SHAGY]; };
const OSOB = { 3: ['chuchelo', ['нарядили чучело:', 'вперёд на 1']], 6: ['skomoroh', ['съехали с горки:', 'вперёд на 2']], 11: ['bliny', ['съели лишний блин:', 'пропусти ход']], 14: ['loshadka', ['лошадка мчит:', 'вперёд на 3']], 19: ['samovar', ['чай в гостях:', 'пропусти ход']], 23: ['matryoshka', ['заговорились:', 'назад на 2']], 26: ['koster', ['проводили зиму:', 'брось ещё раз']], 28: ['solnyshko', ['весна!']] };
const pole = (m) => {
  const d = okrugl(6, 6, 285, 198, 8);
  const put1 = Array.from({ length: 28 }, (_, i) => mesto(i + 1)).map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
  return det(d, NEBO, m, 0.8) + (m === C ? klip(d, luchiF(148, 100, 260, '#cfe8f8', 24)) : '') + lin(d, 0.8) + slovo('МАСЛЕНИЧНАЯ НЕДЕЛЯ', 148.500, 25, 17, m, KRAS) +
    `<path d="${put1}" fill="none" stroke="#222" stroke-width="${m === C ? 8.800 : 6.600}" stroke-linejoin="round" stroke-linecap="round"/><path d="${put1}" fill="none" stroke="${m === C ? '#fff3d6' : '#fff'}" stroke-width="${m === C ? 7.600 : 5.600}" stroke-linejoin="round" stroke-linecap="round"/>` +
    Array.from({ length: 28 }, (_, i) => { const n = i + 1; const [x, y] = mesto(n); const os = OSOB[n]; const c = CV[Math.floor(i / 4)]; return at(x, y, os ? det(krug(0, 0, 14.500), c, m, 0.7) + det(krug(0, 0, 12.500), '#fffaf0', m, 0.4) + ris(os[0], -11, -11, 22, m, 0.4) + (n === 28 ? '' : det(krug(-12, -10, 4.600), '#fff', m, 0.5) + text(n, -12, -8.100, 5.400)) + os[1].map((s, j) => text(s, 0, f(17.900 + j * 4), 3.700)).join('') : det(krug(0, 0, 9.500), c, m, 0.6) + det(krug(0, 0, 7.300), '#fffaf0', m, 0.4) + text(n, 0, 3, 8.400)); }).join('') +
    DNI.map(([den], i) => { const [x, y] = mesto(i * 4 + 1); const w = den.length * 2.500 + 6; const yy = i === 5 ? y + 13.400 : y - 13; return det(okrugl(x - w / 2, yy - 3.400, w, 6.800, 3.200), CV[i], m, 0.4) + `<text class="b" x="${f(x)}" y="${f(yy + 1.500)}" font-size="4.300"${m === C && i !== 2 ? ' style="fill:#fff"' : ''}>${den}</text>`; }).join('') + `<text class="b" font-size="4.400" transform="translate(16 178) rotate(-90)">СТАРТ</text>`;
};
const fishka = (r, m) => { const [w, h] = [30, 38]; return at(0, 0, det(`M0 0H${w}V${2 * h}H0Z`, '#fffaf0', m, 0.5) + at(w / 2, h / 2, ris(r, -14, -14, 28, m, 0.5), 180) + ris(r, 1, h + 9, 28, m, 0.5) + det(`M0 0H${w}V-9H0Z`, BEL, m, 0.5) + det(`M0 ${2 * h}H${w}V${2 * h + 9}H0Z`, BEL, m, 0.5) + sgib(`M0 0H${w}M0 ${h}H${w}M0 ${2 * h}H${w}`)); };
const TOCH = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const kubik = (m, A = 30) => { const G = [[1, 0, 1], [0, 1, 2], [1, 1, 3], [2, 1, 5], [1, 2, 6], [1, 3, 4]]; const kl = (x1, y1, x2, y2, nx, ny) => { const [dx, dy] = [(x2 - x1) * 0.15, (y2 - y1) * 0.15]; return `<path d="M${x1} ${y1}L${x1 + dx + nx * 7} ${y1 + dy + ny * 7}L${x2 - dx + nx * 7} ${y2 - dy + ny * 7}L${x2} ${y2}" fill="#fff" ${o(0.4)}/>`; }; return kl(A, A, A, 0, -1, 0) + kl(2 * A, 0, 2 * A, A, 1, 0) + kl(A, 3 * A, A, 2 * A, -1, 0) + kl(2 * A, 2 * A, 2 * A, 3 * A, 1, 0) + kl(A, 4 * A, A, 3 * A, -1, 0) + kl(2 * A, 3 * A, 2 * A, 4 * A, 1, 0) + kl(2 * A, 4 * A, A, 4 * A, 0, 1) + G.map(([i, j, n]) => det(`M${i * A} ${j * A}h${A}v${A}h${-A}Z`, ZHEL, m, 0.5) + TOCH[n].map(([u, v]) => tochka((i + 0.5 + u * 0.26) * A, (j + 0.5 + v * 0.26) * A, A * 0.1, KRAS, m, 0.5)).join('')).join(''); };
const PRAVILA = ['1. Наклейте поле на картон. Кубик и фишки вырежьте и склейте.', '2. Бросайте кубик по очереди и идите по блинам от старта к солнцу.', '3. Попали на картинку: сделайте то, что под ней написано.', '4. Кто первым дошёл до солнца, тот и встретил весну.', 'Играют от двух до четырёх человек.'];

const ZAG = [
  ['Он на солнышко похож,|но его ты в рот возьмёшь:|с мёдом, маслом и сметаной|тает круглый и румяный.', 'blin', 'блин'],
  ['Сам блестящий, с носиком,|пыхтит паровозиком.|Краник повернём —|чаю всем нальём.', 'samovar', 'самовар'],
  ['Раньше всех оно встаёт,|за собой весну ведёт,|на сосульки поглядит —|с крыши капелька летит.', 'solnyshko', 'солнце'],
  ['Вся из ситца и соломы,|в ярком платье и платке.|Провожать её из дома|вышли мы с блином в руке.', 'chuchelo', 'Масленица'],
  ['В ней сестра, а в той другая,|в той ещё одна, смотри!|Только старшая и знает,|сколько спряталось внутри.', 'matryoshka', 'матрёшка'],
  ['Есть и хвост, и гребешок,|только утром не кричит.|Сладкий, красный, как флажок,|он на палочке сидит.', 'petushok', 'петушок-леденец'],
  ['Хвост и грива, быстрый бег,|из-под ног искрится снег.|Сани катятся за ней,|бубенцы звенят звончей.', 'loshadka', 'лошадка'],
  ['Три струны, углом бока,|ждёт весёлого дружка.|Заиграет — и пойдёт|в пляс под окнами народ.', 'balalayka', 'балалайка'],
  ['Не на пальце, а на нитке|эти кольца в дом несут.|К чаю, к мёду и к улыбке|их ломают и грызут.', 'baranki', 'баранки'],
  ['Рыжий зверь трещит и пляшет,|ест дрова, на воду злой.|Рыжей гривою помашет|и уснёт к утру золой.', 'koster', 'костёр'],
];
const zagadka = ([t, r, otv], i, m) => `<path class="cut" d="M0 0H190V54H0Z"/>` + det(okrugl(2, 2, 126, 50, 5), '#fff6dc', m, 0.6) + det(krug(12, 12, 6), CV[i % 7], m, 0.5) + text(i + 1, 12, 14.700, 7.400) + t.split('|').map((s, j) => text(s, 22, 14.500 + j * 9.600, 6.700, 'l')).join('') + `<path class="cut" d="M130 0V54"/>` + det(okrugl(132, 2, 56, 50, 5), '#fffaf0', m, 0.6) + ris(r, 141, 3, 38, m, 0.6) + text(otv, 160, 48, 5.400);
export const igry = {
  'naydi-paru': { name: 'Найди пару', alt: 'Игра «Найди пару» на Масленицу: двенадцать картинок и рубашка карточек', listy: (m) => [para12(parKart)(m).replace('книжкой.рф', 'печатайте два раза, книжкой.рф').replace('x="190"', 'x="176"'), para12((_, q) => rubashka(q))(m)], kart: (m) => [['samovar', 7, 9, -6], ['samovar', 53, 6, 5]].map(([r, x, y, a]) => at(x, y, parKart(r, m), a, 0.63)).join('') + at(10, 53, rubashka(m), 5, 0.6) + at(52, 54, rubashka(m), -5, 0.6) },
  brodilka: { name: 'Бродилка', alt: 'Настольная игра-бродилка «Масленичная неделя»: поле, кубик и фишки', listy: (m) => [sheet(L, pole(m)), sheet(P, at(16, 16, kubik(m)) + ['petushok', 'matryoshka', 'kot', 'loshadka'].map((r, i) => at(128 + (i % 2) * 36, 24 + Math.floor(i / 2) * 104, fishka(r, m))).join('') + text('Масленичная неделя', 105, 238, 9) + kak(PRAVILA, 14, 248, 5, 8.400))], gotov: (m) => [pole(m), [6, 6, 285, 198]] },
  zagadki: { name: 'Загадки с ответами', alt: 'Загадки про Масленицу для детей с ответами: десять карточек с картинками', listy: (m) => [0, 1].map((l) => sheet(P, ZAG.slice(l * 5, l * 5 + 5).map((z, i) => at(10, 9 + i * 54.500, zagadka(z, l * 5 + i, m))).join(''))), gotov: (m) => [at(0, 0, zagadka(ZAG[1], 1, m)) + at(0, 58, zagadka(ZAG[9], 9, m)) + at(0, 116, zagadka(ZAG[2], 2, m)), [0, 0, 190, 170]] },
};

/* ---------- Сковорода с блинами ---------- */
const skov = (R, m) => det(okrugl(-13, R - 10, 26, 78, 11), '#5b636f', m, 0.8) + det(krug(0, R + 54, 4.600), BEL, m, 0.6) + det(krug(0, 0, R), '#3f4650', m, 0.9) + det(krug(0, 0, R - 8), '#5b636f', m, 0.7);
export const skovoroda = {
  name: 'Сковорода с блинами', alt: 'Поделка на Масленицу: сковорода с блинами и маслом из бумаги, шаблон',
  listy: (m) => [sheet(P, at(105, 96, skov(86, m)) + kak(['Вырежьте сковороду. Можно обвести её', 'на чёрной или серой бумаге.'], 16, 268, 5, 8)), sheet(P, at(74, 74, blin(64, m)) + at(136, 200, blin(64, m)) + at(170, 46, maslo(m), 0, 1.300) + at(36, 176, maslo(m), 0, 1.300) + kak(['Вырежьте блины и масло.', 'Верхний блин сложите', 'пополам или уголком.', 'Приклейте на сковороду.'], 12, 214, 5, 8.400))],
  gotov: (m) => [at(0, 0, skov(86, m) + blin(66, m) + at(6, -4, blin(58, m)) + at(4, -8, maslo(m), 0, 1.300), 0), [-88, -88, 176, 246]],
};
function maslo(m) { return det('M-15 -4L2 -12L17 -5V7L0 16L-15 8Z', ZHEL, m, 0.7) + lin('M-15 -4L0 4L17 -5M0 4V16', 0.7); }

export const RAZDELY = [['dni', 'maslenitsa-po-dnyam-', dni], ['ukrasheniya', 'maslenitsa-', ukrasheniya], ['priglasheniya', 'maslenitsa-', priglasheniya], ['igry', 'maslenitsa-', igry], ['bliny', 'bliny-', { 'na-skovorode': skovoroda }]];

/* ---------- Картинки по шагам ---------- */
const CH = RISUNKI.chuchelo.shagi;
const FON = (m = C) => `<rect width="100" height="100" fill="${cv(m, '#eaf3fb')}"/>`;
const solomaB = (d, n, a, b) => det(d, SOLOMA, C, 1.1) + lin(Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; return `M${f(a[0] + (b[0] - a[0]) * t)} ${f(a[1] + (b[1] - a[1]) * t)}l${i % 2 ? 2 : -2} ${i % 3 ? 7 : 5}`; }).join(''), 0.7);
const verevka = (x, y, k = 1) => at(x, y, lin('M-5 -5L5 5M5 -5L-5 5M-5.500 -3L3 5.500M-3 -5.500L5.500 3', 1.6).replace(/#222/g, '#a86f3a'), 0, k);
const palki = (niz = 98) => det(`M47.500 6H52.500V${niz}H47.500Z`, DEREVO, C, 1.1) + det('M6 38.500H94V43.500H6Z', DEREVO, C, 1.1);
const golova = det('M50 6C60 6 65 13 65 22C65 31 59 37.500 50 37.500C41 37.500 35 31 35 22C35 13 40 6 50 6Z', '#efe3cd', C, 1.1);
const strelka = (d, [x, y, a], c = '#2b5f9e') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.800" stroke-linecap="round"/><path d="M-3.600 -3L1.600 0L-3.600 3Z" fill="${c}" transform="translate(${x} ${y}) rotate(${a})"/>`;
const bolshoeChuchelo = () => [
  FON() + palki() + verevka(50, 41, 1.250),
  FON() + palki() + solomaB('M44 44H56L63 84Q50 88 37 84Z', 9, [40, 74], [60, 74]) + [-1, 1].map((s) => `<g transform="translate(50 41) scale(${s} 1) translate(-50 -41)">${solomaB('M54 35.500L82 36L95 31L92 38L98 41L92 44L95 51L82 46L54 46.500Z', 6, [60, 38], [84, 38])}</g>`).join('') + golova + verevka(50, 40, 0.8) + verevka(78, 41, 0.6) + verevka(22, 41, 0.6),
  FON() + `<g transform="translate(50 50) scale(1) translate(-50 -50)">${gotovo({ shagi: [CH[0], ['', CH[1][2]], CH[2], ['', ...CH[5].slice(1, 6), CH[5].at(-1)]] }, 1.300)}</g>` + golova,
  FON() + gotovo(RISUNKI.chuchelo, 1.300),
];
const konusShagi = () => [
  FON() + at(12, 4, `<g transform="scale(.36)">${M.konus.listy(C)[0].replace(/<svg class="sheet"[^>]*><rect[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<text class="l"[\s\S]*?<\/text>/g, '').replace(/<text class="s"[^>]*>книжкой\.рф<\/text>/, '')}</g>`) + nozhnicy(78, 80, -40, 0.56),
  FON() + tenPod(50, 90, 36, 6) + det('M50 14L86 82Q50 98 14 82Z', KRAS, C, 1.200) + klip('M50 14L86 82Q50 98 14 82Z', det('M8 67Q50 84 92 67V80Q50 98 8 80Z', ZHEL, C, 0.9)) + lin('M50 14L62 92', 0.8) + strelka('M12 42Q20 20 40 14', [41, 13.700, -14]),
  FON() + `<g transform="translate(4 2) scale(.9)">${M.konus.gotov(C)[0]}</g>`,
];
const garmShagi = () => {
  const zigzag = (x, y, n, w, h) => Array.from({ length: n }, (_, i) => { const [a, b] = [i % 2 ? 5 : 0, i % 2 ? 0 : 5]; return det(`M${x + i * w} ${y + a}L${x + (i + 1) * w} ${y + b}V${y + b + h}L${x + i * w} ${y + a + h}Z`, i % 2 ? '#eebf3d' : ZHEL, C, 0.9); }).join('');
  return [
    FON() + zigzag(8, 34, 10, 8.400, 30) + strelka('M12 22H34', [35, 22, 0]) + strelka('M88 22H66', [65, 22, 180]),
    FON() + Array.from({ length: 20 }, (_, i) => { const [u, v] = [i, i + 1].map((j) => { const a = (j * Math.PI) / 10; const r = j % 2 ? 24 : 32; return [50 + r * Math.cos(a), 62 + r * 0.42 * Math.sin(a)]; }); return { z: (u[1] + v[1]) / 2, g: det(`M${f(u[0])} ${f(u[1])}L${f(v[0])} ${f(v[1])}V${f(v[1] - 30)}L${f(u[0])} ${f(u[1] - 30)}Z`, i % 2 ? '#eebf3d' : ZHEL, C, 0.9) }; }).sort((p, q) => p.z - q.z).map((q) => q.g).join('') + strelka('M50 4V16', [50, 17, 90]),
    FON() + M.solnyshko.garmoshka.kart(C),
  ];
};
const blinShagi = () => {
  const R = 40;
  const celyj = klip(`M0 0H100V100H0Z`, at(50, 50, blin(R, C)) + det(`M${50 - R} 50A${R} ${R} 0 0 0 ${50 + R} 50Z`, '#fffaf0', C, 0.8) + text('Солнце уже', 50, 64, 6.400) + text('нашло тебя!', 50, 72, 6.400)) + sgib(`M${50 - R} 50H${50 + R}`);
  const pol2 = (y) => `<path d="M${50 - R} ${y}A${R} ${R} 0 0 1 ${50 + R} ${y}Z"`;
  return [
    FON() + celyj + strelka('M94 66Q99 50 94 34', [93.600, 32.500, -100]),
    FON() + `${pol2(72)} fill="#e7b566" ${o(1)}/>` + klip(`M${50 - R} 70A${R} ${R} 0 0 1 ${50 + R} 70Z`, at(50, 70, blin(R, C))) + `${pol2(70)} fill="none" ${o(1)}/>` + sgib(`M50 ${70 - R}V70`) + strelka('M88 26Q70 12 52 20', [51, 20.500, 158]),
    FON() + `<g transform="translate(26 24) rotate(4) scale(1.250)">${['#e7b566', BLIN].map((c, i) => at(i * 1.500, -2 * i, det('M0 0L43 0A43 43 0 0 1 0 43Z', c, C, 0.9))).join('')}${at(1.500, -2, `<path d="M0 0L38 0A38 38 0 0 1 0 38Z" fill="#fde3ac"/>` + [[22, 20, 5, 3.400], [9, 26, 3.400, 2.400], [27, 8, 4, 2.600], [14, 11, 2.600, 1.800]].map(([u, v, p, q]) => `<ellipse cx="${u}" cy="${v}" rx="${p}" ry="${q}" fill="#efb65f"/>`).join('') + lin('M0 0L43 0A43 43 0 0 1 0 43Z', 0.9))}</g>`,
  ];
};
export const SHAGI = () => [['bolshoe-chuchelo', bolshoeChuchelo()], ['kukla-iz-konusa', konusShagi()], ['solnyshko-garmoshkoy', garmShagi()], ['blin-s-pozhelaniem', blinShagi()]].flatMap(([id, l]) => l.map((s, i) => [`${id}-${i + 1}`, s]));

/* ---------- Главная картинка 540 × 360 ---------- */
export const SCENA = () => {
  const veshch = (gotov, X, Y, W, H, ten = true, a = 0) => { const [g, [x, y, w, h]] = gotov; const k = Math.min(W / w, H / h); return `${ten ? `<ellipse cx="${X + W / 2}" cy="${Y + H - 1}" rx="${f(w * k * 0.42)}" ry="6" fill="#24425c" opacity=".16"/>` : ''}<g transform="translate(${f(X + W / 2)} ${f(Y + H / 2)}) rotate(${a}) scale(${Number(k.toFixed(4))}) translate(${f(-(x + w / 2))} ${f(-(y + h / 2))})">${g}</g>`; };
  const v100 = (g) => [g, [0, 0, 100, 100]];
  const tenList = (x, y, w, h, a) => `<rect x="${-w / 2 + 2}" y="${-h / 2 + 3}" width="${w}" height="${h}" rx="4" transform="translate(${x} ${y}) rotate(${a})" fill="#24425c" opacity=".16"/>`;
  return `<rect width="540" height="360" fill="#fff3d6"/>${Array.from({ length: 23 }, (_, i) => `<rect x="${i * 24}" width="12" height="236" fill="#ffeabd"/>`).join('')}<rect y="232" width="540" height="128" fill="#cfe6f7"/><rect y="232" width="540" height="4" fill="#a9cbe4"/>
<path d="M14 10Q270 62 526 10" fill="none" stroke="#8a97a3" stroke-width="1.4"/>${[...'МАСЛЕНИЦА'].map((b, i) => { const t = (i + 0.5) / 9; const x = 22 + i * 55.500; return at(x, 11 + 4 * 25 * t * (1 - t), bezPodskazki(flazhok(b, i, C)), (0.5 - t) * 20, 0.52); }).join('')}
${veshch(M.naPalochke.gotov(C), 20, 112, 124, 190)}${veshch(v100(M.solnyshko.garmoshka.kart(C)), 146, 116, 120, 120, false)}${veshch(M.konus.gotov(C), 404, 118, 132, 140)}${tenList(331, 184, 82, 118, 4)}${veshch(dni.plakat.gotov(C), 290, 124, 82, 118, false, 4)}
${veshch([ris('bliny', 0, 0, 100, C, 1), [4, 10, 92, 86]], 142, 236, 122, 114)}${veshch([M.kartSyurpriz('pozhelaniya')(C), [0, 0, 100, 100]], 268, 244, 104, 104, false)}${veshch(priglasheniya.medali.gotov(C), 384, 262, 66, 90, false, -6)}${veshch(dni['krug-so-strelkoy'].gotov(C), 452, 264, 84, 84, false)}${veshch([M.lica.vesyolaya.fig.risunok(C, 1), [-51, -51, 102, 102]], 5, 284, 68, 68, false)}`;
};

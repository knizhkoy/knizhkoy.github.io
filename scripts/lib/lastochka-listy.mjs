// Листы страницы «Блокадная ласточка»: шаблоны, жетон, ленточка, поделки, листовки, письмо, открытка. Размеры в миллиметрах.
// m — режим: kontur, cvet или chb (раскраска).
import { L, P, rule, sheet, text } from './listy.mjs';
import { f, krug, put, vpisat, zerkalo } from './kontury.mjs';
import { klip } from './ukrasheniya.mjs';
import { ADRES, at, det, kak, lin, okrugl, rez, sgib, slovo } from './podelki.mjs';
import { applikaciya, sobrat as sobratA } from './applikaciya.mjs';
import { naoborot } from './risovannye.mjs';
import { scena } from './poetapno.mjs';
import { NABEREZHNAYA, VESNA, neva } from './leningrad.mjs';
import { BUMAGA, konvert, LASTOCHKA, LETIT, pero, plavno, pyatna, RYZHIJ, SINIJ, SVERHU, SVETLYJ } from './lastochka.mjs';

const C = 'cvet';
const c_ = (m, c) => (m === C ? c : '#fff');
/** Части рисунка (poetapno) в прямоугольнике x, y шириной w: 297 единиц в ширину. */
const chasti = (niz, m, lw = 1.1) => scena({ niz, sostav: [], verh: [] }, {}, m === C, lw);
/** Текст строками по левому краю или по середине. */
const abzac = (stroki, x, y, size, shag, cls = '') => stroki.map((s, i) => text(s, x, f(y + i * shag), size, cls)).join('');

/* ---------- Шаблоны ---------- */
/** Одна на весь лежачий лист. */
export const odna = (fig, m) => sheet(L, vpisat(fig, 9, 9, 279, 184, m, 0.9));
/** Сетка на лежачем листе. */
export const setkaL = (figury, kol, ryadov, m, lw = 0.7) => { const [w, h] = [281 / kol, 188 / ryadov]; return sheet(L, Array.from({ length: kol * ryadov }, (_, i) => vpisat(figury[i % figury.length], 8 + (i % kol) * w + 3, 8 + Math.floor(i / kol) * h + 3, w - 6, h - 6, m, lw)).join('')); };
/** Разные размеры: в ряду ширина каждой в миллиметрах. */
export const razmeryShir = (fig, ryady, m) => {
  let y = 10;
  return sheet(P, ryady.map((ryad) => {
    const vsego = ryad.reduce((a, b) => a + b, 0); const zazor = Math.min(14, (192 - vsego) / Math.max(1, ryad.length - 1));
    if (zazor < 3) throw new Error(`ряд ${ryad} шире листа`);
    let x = 105 - (vsego + zazor * (ryad.length - 1)) / 2; const vys = (Math.max(...ryad) * fig.h) / fig.w;
    const s = ryad.map((w) => { const h = (w * fig.h) / fig.w; const g = vpisat(fig, x, y + (vys - h) / 2, w, h, m, 0.6) + text(`${Math.round(w / 10)} см`, f(x + w / 2), f(y + vys + 4), 3.6, 's'); x += w + zazor; return g; }).join('');
    y += vys + 10;
    return s;
  }).join(''));
};
/** Одна большая и две поменьше, по оси линия сгиба. */
export const vdvoe = (m) => { const odin = (x, y, w, h) => { const k = Math.min(w / SVERHU.w, h / SVERHU.h); const [cx, cy] = [x + w / 2, y + h / 2]; return vpisat(SVERHU, x, y, w, h, m, 0.8) + (m === 'kontur' ? sgib(`M${cx} ${f(cy - (SVERHU.h * k) / 2 + 2)}V${f(cy + (SVERHU.h * k) / 2 - 22 * k)}`) : ''); }; return sheet(P, odin(11, 10, 188, 156) + odin(9, 180, 92, 80) + odin(109, 180, 92, 80) + text('Сложите ласточку пополам по пунктиру и расправьте: крылья приподнимутся.', 105, 276, 4.4, 's')); };

/* ---------- Жетон и ленточка ---------- */
/** Круглый жетон: середина, радиус. vid: zhest — серый, как жестяной, sinij — синий с датой. */
export const zheton = (x, y, r, m, vid = 'zhest') => {
  const [a, b] = vid === 'zhest' ? ['#b9c0c9', '#dfe4ea'] : ['#2f3f66', '#5b7bb8'];
  const bukvy = vid === 'zhest' ? '' : `<text x="${x}" y="${f(y + r * 0.7)}" font-size="${f(r * 0.24)}" style="font-weight:700;fill:${m === C ? '#fff' : '#222'}">27 января</text>`;
  return det(krug(x, y, r), a, m, 0.7) + det(krug(x, y, r * 0.88), b, m, 0.45) + vpisat(LASTOCHKA, x - r * 0.74, y - r * (vid === 'zhest' ? 0.52 : 0.64), r * 1.48, r * 1.04, 'chb', 0.45) + bukvy;
};
export const zhetony = (m) => sheet(P, Array.from({ length: 12 }, (_, i) => zheton(39 + (i % 3) * 66, 40 + Math.floor(i / 3) * 66, 29.5, m, i % 6 < 3 ? 'zhest' : 'sinij')).join('') + text('Вырежьте, наклейте на картон, сзади прикрепите скотчем булавку.', 105, 281, 4.2, 's'));
/** Петля из ленточки, на ней ласточка. Цвета ленты медали «За оборону Ленинграда»: оливковая, посередине зелёная полоска. */
export const [OLIVA, ZELEN] = ['#8c9a52', '#2f7d46'];
export const sLentochkoj = (x, y, k, m, lw = 0.6) => {
  const w = 13; const vsya = 'M-20 45C-9 23 1 10 9 -7C18 -27 13 -42 0 -42C-13 -42 -18 -27 -9 -7C-1 10 9 23 20 45'; const verh = 'M0 -42C-13 -42 -18 -27 -9 -7C-1 10 9 23 20 45';
  const lenta = (d) => `<path d="${d}" fill="none" stroke="#222" stroke-width="${f(w + (lw * 2) / k)}"/><path d="${d}" fill="none" stroke="${c_(m, OLIVA)}" stroke-width="${w}"/><path d="${d}" fill="none" stroke="${m === C ? ZELEN : '#222'}" stroke-width="${m === C ? 1.8 : f(0.35 / k)}"/>`;
  const konec = (z) => `<path d="M${z * 14.300} 47.800L${z * 25.700} 42.200" stroke="#222" stroke-width="${f(lw / k)}" stroke-linecap="round"/>`;
  return at(x, y, lenta(vsya) + lenta(verh) + konec(1) + konec(-1) + vpisat(LASTOCHKA, -44, -31, 88, 58, m, lw / k), 0, k);
};
export const lentochkaLastochka = (m) => sheet(P, Array.from({ length: 6 }, (_, i) => sLentochkoj(56 + (i % 2) * 98, 53 + Math.floor(i / 2) * 91, 0.92, m)).join(''));
/** Полоски настоящей ширины: 24 мм, посередине зелёная 2 мм. */
export const polosy = () => sheet(P, Array.from({ length: 7 }, (_, i) => { const x = 13 + i * 26.5; return `<rect x="${x}" y="10" width="24" height="264" fill="${OLIVA}" stroke="#222" stroke-width=".3"/><rect x="${x + 11}" y="10" width="2" height="264" fill="${ZELEN}"/>`; }).join('') + text('Семь ленточек. Сложите петлёй и закрепите ласточкой.', 105, 283, 4.2, 's'));
/** Рисунок для выдавливания на фольге: зеркальный, потому что давят с изнанки. */
export const folga = () => { const fig = naoborot(LASTOCHKA); return sheet(P, text('ЖЕТОН ИЗ ФОЛЬГИ', 105, 20, 9) + Array.from({ length: 6 }, (_, i) => { const [x, y] = [55 + (i % 2) * 100, 62 + Math.floor(i / 2) * 66]; return lin(krug(x, y, 30), 0.7) + lin(krug(x, y, 26.5), 0.45) + vpisat(fig, x - 22, y - 15.5, 44, 31, 'chb', 0.5); }).join('') + kak(['1. Положите на мягкую салфетку плотную фольгу, сверху этот лист.', '2. Обведите все линии пустой шариковой ручкой, нажимая.', '3. Снимите лист, вырежьте круг и переверните: рисунок выпуклый.', '4. Наклейте на картонный кружок, сзади закрепите булавку.'], 22, 240, 5, 8.2) + text('Рисунок зеркальный: на готовом жетоне ласточка полетит влево.', 22, 275, 4.2, 'l s')); };

/* ---------- Объёмная ---------- */
const TELO = '4 34!, 13 27, 21 20, 34 17, 48 19, 72 24, 104 29, 128 31, 184 21!, 148 37, 181 56!, 124 44, 104 50, 76 54, 48 52, 28 46, 14 39';
const TELO_T = plavno(TELO);
/** Тело сбоку: x от 4 до 184, y от 17 до 57. */
const teloBok = (m, lw = 0.6) => {
  const d = put(TELO_T);
  return det(d, SINIJ, m, lw) + pyatna(d, [['8 41!, 24 40, 44 43, 76 47, 112 43, 134 38!, 140 70!, 8 70!', SVETLYJ], ['6 36!, 22 31, 36 35, 41 43, 34 60!, 4 60!', RYZHIJ]])(m, lw) + det(put(plavno('4 34!, 14 27.500, 18 32, 14 38!')), '#3a3f4d', m, lw) + lin('M4 34H16', lw * 0.8) + `<path d="M130 35L162 28.500M133 39.500L158 46.500" fill="none" stroke="${pero(m)}" stroke-width="${lw}" stroke-linecap="round"/>` + `<circle cx="29" cy="25.500" r="2.900" fill="#fff" stroke="#222" stroke-width="1"/><circle cx="28.600" cy="25.500" r="1.500" fill="#222"/>` + lin(d, lw);
};
const KRYLO_P = '0 -19.500!, 20 -21, 50 -18, 93 9!, 62 7, 38 12, 20 19.500!, 0 19.500!';
const krylya = (m, lw = 0.6) => { const p = plavno(KRYLO_P).slice(0, -10); const d = put([...p, ...zerkalo(p)]); return det(d, SINIJ, m, lw) + [1, -1].map((z) => `<path d="M${z * 16} -12Q${z * 48} -12 ${z * 78} 3M${z * 16} -3Q${z * 40} -4 ${z * 62} 2M${z * 16} 6Q${z * 30} 4 ${z * 44} 5" fill="none" stroke="${pero(m)}" stroke-width="${lw}" stroke-linecap="round"/>`).join('') + sgib('M-4 -18.500V18.500M4 -18.500V18.500').replace('#777', m === C ? '#fff' : '#777'); };
const konvertSkladnoj = (x, y, m) => { const [w, h] = [44, 29]; return det(`M${x} ${y}h${w}v${2 * h}h${-w}Z`, BUMAGA, m, 0.6) + sgib(`M${x} ${y + h}h${w}`) + lin(`M${x} ${y + 2 * h}l${w / 2} ${-h * 0.58}l${w / 2} ${h * 0.58}`, 0.5) + text('Жду письма', x + w / 2, y + h * 0.6, 4.6, '', ` transform="rotate(180 ${x + w / 2} ${y + h * 0.5})"`); };
const PROREZ = 'M60 32.500L101 37.500';
export const obyomnaya = (m) => [
  sheet(P, at(9, 0, teloBok(m) + rez(PROREZ)) + at(203, 50, `<g transform="scale(-1 1)">${teloBok(m) + rez(PROREZ)}</g>`) + at(105, 140, krylya(m)) + konvertSkladnoj(14, 172, m) + konvertSkladnoj(66, 172, m) +
    kak([m === C ? '1. Вырежьте две половинки' : '1. Раскрасьте, вырежьте две', m === C ? 'ласточки, крылья и конверт.' : 'половинки, крылья и конверт.', '2. Склейте половинки спиной', 'к спине, рисунком наружу.', '3. Прорежьте красную линию,', 'проденьте крылья до середины.', '4. Согните их вверх по пунктиру.'], 120, 178, 4.8, 7.2) +
    kak(['5. Конверт сложите пополам, наденьте на клюв и склейте.', '6. Проколите дырочку на спинке, проденьте нитку и подвесьте.'], 14, 246, 4.8, 7.6) + text('Лучше печатать на плотной бумаге. Второй конверт запасной.', 14, 264, 4.2, 'l s')),
];
/** Готовая объёмная: дальнее крыло, тело, ближнее крыло. */
const obyomnayaVid = (m, lw = 0.7) => {
  const p = plavno(KRYLO_P).slice(0, -10);
  const krylo = (x, y, ux, uy, vx, vy) => put(p.map(([u, v]) => [x + u * ux + v * vx, y + u * uy + v * vy]));
  const q = konvert(2, 38, 36, 24, -8);
  return det(krylo(82, 32, 0.42, -0.66, 1, 0.12), '#24314f', m, lw) + teloBok(m, lw) + det(krylo(80, 36, 0.62, -0.52, 1, 0.12), SINIJ, m, lw) + det(q.d, BUMAGA, m, lw) + q.sverhu(m, lw);
};

/* ---------- Стая на нитке ---------- */
/** Точка на спинке над серединой тяжести: здесь дырочка для нитки. */
const [DX, DY] = [99, 48];
const sDyrochkoj = { ...LASTOCHKA, cx: 0, verh: 0, risunok: (r, lw) => LASTOCHKA.risunok(r, lw) + `<circle cx="${DX}" cy="${DY}" r="2.600" fill="#fff" stroke="#222" stroke-width="${f(lw * 0.7)}"/>` };
export const staya = (m) => { const oborot = naoborot(sDyrochkoj); return sheet(L, [0, 1].map((r) => vpisat(sDyrochkoj, 10, 10 + r * 92, 134, 86, m, 0.7) + vpisat(oborot, 153, 10 + r * 92, 134, 86, m, 0.7)).join('') + text('Вырежьте и склейте половинки рисунком наружу. Нитку проденьте в кружок на крыле.', 12, 203, 4.2, 'l s')); };

/* ---------- Аппликация ---------- */
const [AK, AX, AY] = [0.8, 24, 58];
const vA = (s) => plavno(s).map(([x, y]) => [x * AK, y * AK]);
const gorodA = (m) => klip(okrugl(10, 50, 190, 208, 8), `<g transform="translate(10 97.700) scale(.6397)">${chasti([NABEREZHNAYA(210), neva(210, 270)], m, 1)}</g>`) + lin(okrugl(10, 50, 190, 208, 8), 0.7);
const teloA = put(vA(LETIT.telo));
const APPL = {
  name: 'ласточка',
  fon: ['#d9eefa', '', 300],
  osnova: (m) => gorodA(m),
  det: [
    ['1', vA(LETIT.krylo2), SINIJ, [[AX, AY]], null, [-5, -10]],
    ['2', vA(LETIT.hvost), SINIJ, [[AX, AY]], null, [16, 0]],
    ['3', vA(LETIT.telo), SINIJ, [[AX, AY]], (m) => `<g transform="scale(${AK})">${pyatna(put(plavno(LETIT.telo)), [['36 79!, 50 82, 62 84, 82 92, 104 100, 134 107!, 130 126!, 90 124!, 56 112!, 34 90!', SVETLYJ], ['32 77!, 46 78, 58 82, 63 91, 60 104!, 34 90!', RYZHIJ]])(m, 0.75)}<circle cx="51" cy="72" r="3.400" fill="#fff" stroke="#222" stroke-width="1.200"/><circle cx="50.500" cy="72" r="1.800" fill="#222"/></g>${lin(teloA, 0.7)}`, [-14, 1]],
    ['4', vA(LETIT.krylo), SINIJ, [[AX, AY]], null, [6, -6]],
    ['5', [[-13.600, -11.200], [13.600, -11.200], [13.600, 11.200], [-13.600, 11.200]], BUMAGA, [[AX + 15, AY + 71, -12]], (m) => lin('M-13.600 -11.200L0 2L13.600 -11.200', 0.6)],
  ],
};
export const appl = (m) => applikaciya(APPL, m, ['ЛАСТОЧКА С ПИСЬМОМ', 13, SINIJ], 'Напишите на конверте: «Жду письма».');

/* ---------- Картинка: ласточка над Невой ---------- */
/** 297 × 210. */
export const vesna = (m, lw = 1.1) => chasti(VESNA.niz, m, lw) + vpisat(LASTOCHKA, 164, 16, 126, 84, m, lw * 0.95);
export const listVesna = (m) => sheet(L, vesna(m));

/* ---------- К акции ---------- */
const PAMYAT = ['Весной 1942 года многие ленинградцы', 'носили на груди маленький жетон:', 'ласточка летит с письмом в клюве.', 'Он означал: «Жду письма».', 'Город был окружён, а люди ждали', 'добрых вестей и верили в победу.'];
export const listovki = (m) => sheet(P, [0, 1, 2, 3].map((i) => at((i % 2) * 105, Math.floor(i / 2) * 148.5, vpisat(LASTOCHKA, 18, 9, 69, 46, m, 0.6) + slovo('БЛОКАДНАЯ', 52.5, 68, 9, m, SINIJ) + slovo('ЛАСТОЧКА', 52.5, 77.500, 9, m, SINIJ) + abzac(PAMYAT, 52.5, 87, 4.5, 6) + text('27 января 1944 года', 52.5, 126.500, 5) + text('блокаду сняли полностью. Мы помним.', 52.5, 133, 4.5, '') + text('книжкой.рф', 52.5, 141.500, 2.6, 's'))).join('') + '<path class="cut" d="M105 0V297M0 148.500H210"/>', false);
export const plakatLastochka = (m) => sheet(P, slovo('БЛОКАДНАЯ ЛАСТОЧКА', 105, 27, 17.500, m, SINIJ) + vpisat(LASTOCHKA, 22, 36, 166, 110, m, 0.9) + abzac(['Весной 1942 года многие ленинградцы носили', 'на груди маленький жестяной жетон:', 'ласточка летит с письмом в клюве.', 'Он означал: «Жду письма».'], 105, 162, 7, 9.600) + abzac(['Город был окружён врагом. Люди ждали вестей от родных,', 'добрых новостей с фронта и верили в победу.'], 105, 205, 6, 8.400) + det(okrugl(18, 222, 174, 40, 6), '#eef2f8', m, 0.6) + text('27 января 1944 года блокаду сняли полностью.', 105, 237, 7) + text('872 дня. Мы помним.', 105, 251, 9) + ADRES, false);
const DATY = [
  ['8 сентября 1941', ['Враг окружил Ленинград. Началась блокада.']],
  ['20 ноября 1941', ['Самая маленькая норма хлеба: рабочим 250 граммов', 'в день, всем остальным 125.']],
  ['22 ноября 1941', ['По льду Ладожского озера пошли первые машины.', 'Этот путь назвали Дорогой жизни.']],
  ['25 декабря 1941', ['Хлеба впервые прибавили: рабочим до 350 граммов,', 'остальным до 200.']],
  ['Весна 1942', ['Ленинградцы носят жетоны с ласточкой:', '«Жду письма».']],
  ['9 августа 1942', ['В осаждённом городе сыграли Седьмую симфонию', 'Дмитрия Шостаковича.']],
  ['18 января 1943', ['Кольцо блокады прорвали.']],
  ['27 января 1944', ['Блокаду сняли полностью. Вечером в городе салют:', '24 залпа из 324 орудий.']],
];
export const plakatDaty = (m) => { let y = 44; return sheet(P, slovo('БЛОКАДА ЛЕНИНГРАДА', 105, 24, 16, m, SINIJ) + text('872 дня: главные даты', 105, 34, 7) + `<path d="M24 47V245" stroke="${m === C ? SINIJ : '#222'}" stroke-width="1"/>` + DATY.map(([d, t], i) => { const Y = y; y += t.length > 1 ? 30 : 23.500; return det(krug(24, Y + 4, 3.600), i === DATY.length - 1 ? RYZHIJ : i === 4 ? '#5b7bb8' : SINIJ, m, 0.6) + `<text class="b l" x="34" y="${Y + 6}" font-size="7.400">${d}</text>` + t.map((s, j) => text(s, 34, f(Y + 14 + j * 7.200), 6, 'l')).join(''); }).join('') + vpisat(LASTOCHKA, 148, 146, 46, 30, m, 0.55) + ADRES, false); };
/** Бланк: город внизу, ласточка в углу. */
export const pismo = (m) => sheet(P, klip('M0 0H210V297H0Z', `<g transform="translate(0 135.500) scale(.7071)">${chasti([NABEREZHNAYA(196), neva(196, 240)], m, 1)}</g>`) + vpisat(LASTOCHKA, 138, 9, 62, 41, m, 0.6) + slovo('ПИСЬМО', 14, 25, 13, m, SINIJ, ' class="l"') + text('в блокадный Ленинград', 14, 37, 8.600, 'b l') + Array.from({ length: 11 }, (_, i) => rule(14, 196, 62 + i * 11.500)).join('') + text('книжкой.рф', 190, 291.600, 2.8, '', m === C ? ' style="fill:#2f3f66"' : ''), false);

/* ---------- Открытка: лист складывают пополам ---------- */
const oblozhka = (m) => { const d = okrugl(8, 8, 132.5, 194, 5); return klip(d, `<rect x="8" y="8" width="133" height="194" fill="${c_(m, '#d9eefa')}"/><g transform="translate(-.6 66) scale(.7)">${chasti([NABEREZHNAYA(160), neva(160)], m)}</g>`) + vpisat(LASTOCHKA, 15, 45, 92, 60, m, 0.8) + slovo('27 ЯНВАРЯ', 74, 29, 15, m, SINIJ) + text('Мы помним', 74, 39.500, 7) + lin(d, 0.8); };
export const otkrytka = (m) => [
  sheet(L, at(148.5, 0, oblozhka(m)) + vpisat(LASTOCHKA, 54, 52, 40, 27, m, 0.45) + abzac(['27 января — День полного', 'освобождения Ленинграда', 'от фашистской блокады'], 74, 96, 5.6, 8) + text('Ласточка с письмом: знак надежды.', 74, 126, 4.6, 's') + text('Её носили ленинградцы весной 1942 года.', 74, 132.500, 4.6, 's') + text('Сделал(а)', 40, 172, 4.8, 's') + rule(52, 118, 173) + text('книжкой.рф', 74, 197, 2.8, 's') + sgib('M148.500 4V206'), false),
  sheet(L, `<rect x="158" y="12" width="128" height="186" rx="5" fill="none" stroke="${m === C ? SINIJ : '#222'}" stroke-width=".8"/>` + text('Спасибо!', 222, 34, 11) + Array.from({ length: 11 }, (_, i) => rule(168, 276, 54 + i * 12)).join('') + vpisat(LASTOCHKA, 22, 60, 104, 70, m, 0.7) + sgib('M148.500 4V206')),
];
export const kartOtkrytka = (m) => `<rect width="100" height="100" fill="${m === C ? '#e3e9f2' : '#fff'}"/><svg x="19" y="5" width="63" height="90" viewBox="6 6 136.500 198">${oblozhka(m)}</svg>`;

/* ---------- Картинки карточек ---------- */
const pole = (m, inner, fon = '#e3e9f2') => `<rect width="100" height="100" fill="${m === C ? fon : '#fff'}"/>${inner}`;
export const kartObyomnaya = (m) => pole(m, `<path d="M48 0V52" stroke="#777" stroke-width=".6"/><g transform="translate(12 40) scale(.445)">${obyomnayaVid(m, 1.5)}</g>`);
export const kartStaya = (m) => pole(m, [[27, 32], [73, 52], [46, 81]].map(([x, y], _, vse) => (y === 32 ? vse.map(([a, b]) => `<path d="M${a} 0V${b}" stroke="#777" stroke-width=".5"/>`).join('') : '') + vpisat(LASTOCHKA, x - 25, y - 17, 50, 34, m, 0.6)).join(''));
export const kartAppl = (m) => `<rect width="100" height="100" fill="#fff"/><svg x="2" y="0" width="96" height="100" viewBox="6 46 198 216"><path d="${okrugl(10, 50, 190, 208, 8)}" fill="${c_(m, '#d9eefa')}"/>${sobratA(APPL, m, 1)}</svg>`;
export const kartVesna = (m) => `<rect width="100" height="100" fill="#fff"/><svg x="2" y="16" width="96" height="67.900" viewBox="0 0 297 210">${vesna(m, 1.7)}<path d="M.8.8H296.200V209.200H.8Z" fill="none" stroke="#222" stroke-width="1.600"/></svg>`;
export const kartZheton = (m) => pole(m, zheton(35, 36, 29, m, 'zhest') + zheton(68, 68, 27, m, 'sinij'));
export const kartLentochka = (m) => pole(m, sLentochkoj(50, 49, 0.98, m, 0.8));

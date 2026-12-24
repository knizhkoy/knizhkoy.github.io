// Предметы для карточек и игр: вещи людей разных профессий и корм птиц. Поле 100 × 100, те же части, что у рисунков по шагам.
import { ZNAKI } from './gerb-znaki.mjs';
import { KORM } from './korm.mjs';
import { cvet, G, gotovo, kontur, krug, lin, M, na, oval, para, perenos, pr, slovo, truba } from './poetapno.mjs';
import { ris } from './vse-risunki.mjs';
import { EDA, LEMMING } from './sever-eda.mjs';
import { VESHCHI } from './zima-veshchi.mjs';

const [BEL, KRAS, ZHEL, ORANZH, ZEL, GOL, SIN, SER, SER2, CHERN, DEREVO] = ['#fff', '#e0354a', '#ffcf3d', '#ff9a3c', '#8cc573', '#bfe3f7', '#4a86c8', '#d3dae1', '#8d98a6', '#4a4a55', '#c98f5a'];
/** Кольцо: дырка обведена в другую сторону. */
const kolco = (x, y, R, r) => `${krug(x, y, R)}M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
const naklon = (ug, ...chasti) => chasti.map((q) => ({ ...q, d: perenos(q.d, 50, 50, 1, ug) }));

/** Нарисовано здесь. */
const SVOI = {
  piramidka: ['Пирамидка', [na(pr(16, 86, 68, 9, 4), DEREVO), na(pr(14, 70, 72, 16, 8), KRAS), na(pr(21, 54, 58, 16, 8), ORANZH), na(pr(28, 38, 44, 16, 8), ZHEL), na(pr(34, 22, 32, 16, 8), ZEL), na(krug(50, 13, 9.5), SIN)]],
  ognetushitel: ['Огнетушитель', [na(truba('44 25, 24 22, 17 40, 19 60', 2.6, 2.6), CHERN), na(M('13 58, 25 58, 28 74, 10 74'), CHERN), na(pr(43, 19, 14, 14, 2), SER2), na(M('38 20, 72 8, 74 14, 60 21'), CHERN), na(pr(32, 32, 36, 63, 10), KRAS), na(pr(38, 50, 24, 26, 2), BEL), na(G('50 53!, 57 63, 50 73, 43 63'), ORANZH), cvet(pr(36, 40, 4, 48, 2), '#f0707f')]],
  zhezl: ['Жезл', [lin('M20 76C6 78 6 94 18 92C26 91 26 84 21 79'), ...naklon(-46, na(pr(-46, -5.5, 20, 11, 3), CHERN), na(pr(-28, -7.5, 76, 15, 7), BEL), na(pr(-16, -7.5, 11, 15), CHERN), na(pr(6, -7.5, 11, 15), CHERN), na(pr(28, -7.5, 11, 15), CHERN))]],
  binokl: ['Бинокль', [na(pr(40, 34, 20, 15, 3), SER2), na(para(M('19 40, 39 40, 47 62, 8 62')), CHERN), na(para(pr(18, 14, 22, 28, 5)), CHERN), na(para(pr(16, 34, 26, 8, 2)), SER2), na(para(krug(28, 69, 20.5)), CHERN), na(para(krug(28, 69, 13.5)), GOL), cvet(para(oval(23, 64, 4.5, 3, -40)), BEL)]],
  kastryulya: ['Кастрюля', [lin('M36 13Q31 8 36 3M50 11Q45 6 50 1M64 13Q59 8 64 3', SER2), na(pr(4, 51, 16, 9, 4) + pr(80, 51, 16, 9, 4), CHERN), na('M17 43H83V80Q83 92 71 92H29Q17 92 17 80Z', KRAS), cvet(pr(24, 50, 5, 32, 2.5), '#f0707f'), na('M13 43Q16 27 50 27Q84 27 87 43Z', SER), na(krug(50, 22, 6), CHERN)]],
  kirpichi: ['Кирпичи и мастерок', [na(pr(4, 74, 44, 18, 1.5) + pr(52, 74, 44, 18, 1.5), '#e07a4a'), na(pr(28, 53, 44, 18, 1.5), '#e07a4a'), na(M('8 45, 50 24, 54 45'), SER), lin('M52 35H60L64 26H69'), na(pr(66, 19, 28, 13, 6), DEREVO)]],
  nozhnicy: ['Ножницы', [na(para(M('29 4, 38 9, 57 56, 49 63')), SER), na(para(kolco(31, 78, 16, 9)), KRAS), na(para(M('49 55, 55 62, 43 70, 38 63')), KRAS), na(krug(50, 50, 4), SER2)]],
  klyuchg: ['Гаечный ключ', [...naklon(-45, na(`${pr(-30, -6, 62, 12, 3)}`, SER2), na(kolco(-39, 0, 14, 7), SER2), na('M53.200 -6.500A17.500 17.500 0 1 0 53.200 6.500L42 6.500Q36 6.500 36 0Q36 -6.500 42 -6.500Z', SER2), lin('M-16 0H16', SER))]],
  maska: ['Маска сварщика', [na(krug(12, 36, 7) + krug(88, 36, 7), SER2), na('M24 8H76Q86 8 86 20V56C86 80 66 94 50 94C34 94 14 80 14 56V20Q14 8 24 8Z', '#5b6b8c'), na(pr(25, 27, 50, 24, 4), CHERN), na(pr(31, 32, 38, 14, 2), '#2f5a4a'), lin('M36 42L44 34M44 43L50 36', '#9fd3bf'), lin('M36 66H64M39 74H61')]],
  metla: ['Метла', [na(truba('80 4, 47 53', 3, 3), DEREVO), na('M36 47L57 61L46 96Q22 94 8 74Z', '#e8bf6e'), lin('M42 53L18 82M46 56L27 89M50 59L37 94', '#b07f35'), na(M('39 41, 60 55, 55 63, 34 49'), KRAS)]],
  puanty: ['Пуанты', [lin('M24 44C8 30 28 8 50 18M42 42C46 32 40 24 50 18', '#e58aa5'), lin('M76 44C92 30 72 8 50 18M58 42C54 32 60 24 50 18', '#e58aa5'), na(para('M20 44Q32 36 45 44L43 79Q42 95 34 95Q25 95 24 79Z'), '#f7a8bf'), na(para(oval(32.5, 45, 9, 5.5)), '#ffe3ec'), lin('M24 79Q34 74 43 79M76 79Q66 74 57 79'), na(para(G('50 18!, 36 6, 29 15, 37 25')), '#f7a8bf'), na(krug(50, 17, 4.5), '#e58aa5')]],
  chertyozh: ['Чертёж', [na(pr(9, 18, 82, 64), '#dcedf9'), na(pr(3, 13, 11, 74, 5.5) + pr(86, 13, 11, 74, 5.5), GOL), lin('M28 48L50 28L72 48M34 43V66H66V43M45 66V53H55V66', SIN), lin('M34 74H66M34 71V77M66 71V77', KRAS)]],
  kalkulyator: ['Калькулятор', [na(pr(18, 4, 64, 92, 8), '#5b6b8c'), na(pr(26, 13, 48, 20, 3), '#d7ecd0'), slovo('125', 58, 28, 11.5), na([0, 1, 2].flatMap((i) => [0, 1, 2, 3].filter((j) => i < 2 || j < 3).map((j) => pr(26 + i * 18, 41 + j * 13, 12, 9, 2))).join(''), BEL), na(pr(62, 80, 12, 9, 2), ORANZH)]],
  voprosik: ['Вопрос', [na('M24 66C6 66 4 44 20 42C16 20 42 10 54 24C68 12 90 24 82 42C98 46 94 66 78 66Z', GOL), na(krug(30, 80, 6.5), GOL), na(krug(19, 92, 4), GOL), slovo('?', 51, 57, 40, KRAS)]],
  mikrofon: ['Микрофон', [lin('M16 12Q7 26 16 40M84 12Q93 26 84 40', SIN), na(M('37 52, 63 52, 58 96, 42 96'), CHERN), na(oval(50, 26, 21, 23), SER), lin('M34 12L64 43M44 5L70 32M30 22L54 48M66 12L36 43M56 5L30 32M70 22L46 48', SER2), na(pr(32, 45, 36, 10, 4), KRAS), na(krug(50, 68, 4), ORANZH)]],
};
const znak = (id) => ({ shagi: [['', ...ZNAKI[id]]] });
/** id: [название, рисунок]. Часть вещей уже нарисована для гербов и страниц «по шагам». */
export const PREDMETY = {
  ...Object.fromEntries(Object.entries({ ...SVOI, ...KORM, ...EDA }).map(([id, [name, chasti]]) => [id, { name, ris: { shagi: [['', ...chasti]] } }])),
  ...Object.fromEntries([['stetoskop', 'Стетоскоп'], ['globus', 'Глобус'], ['kniga', 'Книга'], ['myach', 'Мяч'], ['nitki', 'Нитки и иголка'], ['vesy', 'Весы'], ['leyka', 'Лейка'], ['rul', 'Руль'], ['yakor', 'Якорь'], ['palitra', 'Краски и кисть'], ['gitara', 'Гитара'], ['kolba', 'Колба'], ['noutbuk', 'Компьютер'], ['kaska', 'Каска'], ['dom', 'Дом'], ['ruki', 'Руки'], ['nota', 'Нота']].map(([id, name]) => [id, { name, ris: znak(id) }])),
  ...Object.fromEntries(Object.entries(VESHCHI).map(([id, q]) => [id, { name: q.name, ris: q }])),
  yolochka: { name: 'Ёлочка', ris: ris('legkie:yolochka') }, kakao: { name: 'Какао', ris: ris('legkie:kakao') }, snegovichok: { name: 'Снеговик', ris: ris('legkie:snegovik') }, ryukzak: { name: 'Рюкзак', ris: ris('legkie:ryukzak') }, zvezda: { name: 'Звезда', ris: znak('zvezda') }, kubok: { name: 'Кубок', ris: znak('kubok') },
  tort: { name: 'Торт', ris: ris('rozhdenie:tort') }, lampochka: { name: 'Лампочка', ris: ris('legkie:lampochka') }, raketa: { name: 'Ракета', ris: ris('legkie:raketa') }, pismo: { name: 'Письмо', ris: ris('legkie:pismo') }, samolyot: { name: 'Самолёт', ris: ris('23:samolyotik') }, shchenok: { name: 'Щенок', ris: ris('sobaka:shchenok') },
  lemmingi: LEMMING, myshka: { name: 'Мышка', ris: ris('zhivotnye:myshka') }, pauchok: { name: 'Паучок', ris: ris('zhivotnye:pauk') }, podsolnuh: { name: 'Подсолнух', ris: znak('podsolnuh') },
};
/** Рисунок без своего фона, облаков и травы: на карточке он стоит один. */
export const odinochkoj = (r) => ({ ...r, shagi: r.shagi.map(([t, ...p]) => [t, ...p.flat(9).filter((q) => !q.fon && !q.odin)]) });
/** Предмет на поле 100 × 100: цветной или контур. */
export const predmet = (id, cvetno = true, lw = 1.7) => (cvetno ? gotovo : kontur)(odinochkoj(PREDMETY[id].ris), lw);

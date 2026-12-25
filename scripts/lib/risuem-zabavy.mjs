// Рисунки «Зимние забавы» и «Зимние виды спорта» по шагам: шестнадцать забав, шестнадцать видов спорта и большие зимние картинки. Дети и спортсмены нарисованы в zabavy.mjs и sport.mjs, фоны — в zima-fony.mjs и pticy-fony.mjs.
import { oblaka, solnce, ves } from './les.mjs';
import { P, sheet, text } from './listy.mjs';
import { cvet, gotovo, kontur, krug, lin, na, perenos, pr, ryady } from './poetapno.mjs';
import { bereza, domSneg, elka, fonar, izba, les, skameyka } from './pticy-fony.mjs';
import { SPORT } from './sport.mjs';
import { ZABAVY } from './zabavy.mjs';
import { arena, flazhki, gora, HLOP, koly, lyzhnya, ogonki, sklon, snezhki, vorotca, zriteli } from './zima-fony.mjs';

export const PAPKA = 'risunok-zimnie-zabavy';
export const PO_SHAGAM = true;
export const RAZDELY = { kataemsya: 'Катаемся с горки', igraem: 'Играем в снегу', gulyaem: 'Гуляем вместе', naldu: 'Спорт на льду', nasnegu: 'Спорт на снегу' };

const GDE = {
  kataemsya: ['sanki', 'gorka', 'ledyanka', 'vatrushka', 'snegokat'],
  igraem: ['snezhki', 'snegovik', 'krepost', 'angel', 'snezhinki'],
  gulyaem: ['konki', 'lyzhi', 'shajba', 'horovod', 'kormushka', 'lopatka'],
  naldu: ['hokkej', 'figurnoe', 'begkonki', 'shorttrek', 'kyorling', 'bobslej', 'sani', 'skeleton'],
  nasnegu: ['lyzhnye', 'biatlon', 'gornye', 'snoubord', 'fristajl', 'tramplin', 'dvoebore', 'skialpinizm'],
};
/** Что сказать в конце и чем удивить: только там, где есть что добавить. */
const SLOVA = {
  sanki: { konec: 'Раскрасьте. Куртку и шапку сделайте такими, как у вас.' },
  gorka: { konec: 'Раскрасьте. Лёд голубой, а край листа внизу оставьте белым.' },
  vatrushka: { konec: 'Раскрасьте. Полосы на ватрушке пусть чередуются.' },
  snezhki: { konec: 'Раскрасьте. Снежки оставьте белыми, а фон сделайте голубым: так их видно.' },
  snegovik: { konec: 'Раскрасьте. Снеговика не закрашивайте, лучше сделайте голубым небо.' },
  angel: { konec: 'Раскрасьте. След на снегу голубой, но очень бледный.' },
  snezhinki: { konec: 'Раскрасьте. На тёмно-синем фоне белые снежинки сияют.' },
  konki: { konec: 'Раскрасьте. Под коньками проведите одну голубую линию: это лёд.' },
  lyzhi: { konec: 'Раскрасьте. Лыжи пусть будут яркими.' },
  horovod: { konec: 'Раскрасьте. Шары на ёлке сделайте разными.' },
  kormushka: { konec: 'Раскрасьте. У синицы грудка жёлтая, у снегиря красная.' },
  hokkej: { fakt: 'У каждой команды на льду шесть человек: пять игроков и вратарь.' },
  figurnoe: { fakt: 'Эта поза называется «ласточка»: спортсменка едет на одной ноге.' },
  begkonki: { fakt: 'Руку убирают за спину, чтобы воздух меньше мешал бежать.' },
  kyorling: { fakt: 'Камень для кёрлинга делают из гранита, весит он почти двадцать килограммов.' },
  biatlon: { fakt: 'На каждом рубеже пять мишеней. За промах почти во всех гонках бегут штрафной круг.' },
  tramplin: { fakt: 'Лыжи в полёте раскрывают буквой V: так прыжок выходит дальше.' },
  skialpinizm: { fakt: 'Самый новый зимний олимпийский вид: он появился на Играх 2026 года.' },
};
/** На карточках помпон или конёк может выйти за поле 100 × 100, а здесь поле обрезано: [вправо, вниз, во сколько раз]. */
const V_POLE = { konki: [4, 4.8, 0.96], lyzhi: [2, 5.500, 0.95], horovod: [1.500, 1.500, 0.97], kormushka: [-1.500, 0, 1], gorka: [-1, 0, 1], figurnoe: [10, 7, 0.92], lyzhnye: [5.600, 8, 0.91], biatlon: [3.300, 4, 0.96], tramplin: [3, 0, 1], dvoebore: [-0.8, 0, 1], begkonki: [5.500, 0, 1], sani: [-8.500, 0, 1], skeleton: [7, 1.500, 0.97], kyorling: [6, 5, 0.94] };
const vPole = (id, r) => {
  if (!V_POLE[id]) return r;
  const [dx, dy, k] = V_POLE[id]; const vniz = Number((dy + k * 95 - 95).toFixed(2));
  const chast = (q) => (q.fon ? q : q.odin ? { ...q, d: perenos(q.d, 0, vniz) } : q.s ? { ...q, x: q.x * k + dx, y: q.y * k + dy, size: q.size * k } : { ...q, d: perenos(q.d, dx, dy, k) });
  return { ...r, shagi: r.shagi.map(([s, ...chasti]) => [s, ...chasti.flat(9).map(chast)]) };
};
const VSE_RIS = Object.fromEntries(Object.entries({ ...ZABAVY, ...SPORT }).map(([id, r]) => [id, vPole(id, r)]));
export const RISUNKI = Object.fromEntries(Object.entries(GDE).flatMap(([razdel, ids]) => ids.map((id) => [id, { razdel, ...VSE_RIS[id], ...SLOVA[id] }])));

/* ---------- Большие рисунки 297 × 210 ---------- */
const [BEL, KRAS, SIN, SNEG, LED, LED2, NEBO, VECHER, TEN, SLED] = ['#fff', '#e0354a', '#4a86c8', '#f6fbff', '#c9e8f8', '#dff3fb', '#d9eefa', '#c9d6f2', '#d3e4f4', '#b9d2e6'];
/** Где у рисунка снег: по этой линии он встаёт на землю. */
const NIZ = { sanki: 91.5, ledyanka: 93, vatrushka: 94, snegokat: 92.4, konki: 95, lyzhi: 92.6, snezhki: 94, snegovik: 95, krepost: 95, lopatka: 94.5, kormushka: 95, horovod: 93, snezhinki: 96, shajba: 94.5, gorka: 96, hokkej: 94.5, figurnoe: 95, lyzhnye: 90.6, biatlon: 91.6 };
const st = (id, x, y, r) => [id, x, Number((y - NIZ[id] * r * 0.01).toFixed(1)), r];
/** Два снежных холма до самого низа листа. */
const holmy = (y, y2 = y + 34) => [na(`M-4 ${y + 6}C40 ${y - 12} 90 ${y - 6} 140 ${y + 4}C190 ${y + 14} 240 ${y - 8} 301 ${y + 2}V214H-4Z`, SNEG), na(`M-4 ${y2}C50 ${y2 - 12} 110 ${y2 + 8} 170 ${y2}C220 ${y2 - 6} 260 ${y2 + 4} 301 ${y2 - 4}V214H-4Z`, BEL)];
const sneg = () => HLOP(46, 170);
/** Месяц и звёзды: на раскраске только месяц. */
const mesyac = (x, y) => [na(`M${x} ${y - 13}A13 13 0 1 0 ${x + 12} ${y + 5}A10.500 10.500 0 0 1 ${x} ${y - 13}Z`, '#ffe08a'), cvet([[30, 20], [84, 34], [120, 14], [176, 28], [210, 12], [150, 46]].map(([a, b]) => krug(a, b, 1.300)).join(''), '#fff3b0')];
/** Подъёмник: трос и две кабинки. */
const podyomnik = [lin('M150 62L301 16', '#5b616e'), ...[[196, 48], [252, 31]].map(([x, y]) => [lin(`M${x} ${y}V${y + 9}`, '#5b616e'), na(pr(x - 10, y + 9, 20, 15, 4), KRAS), na(pr(x - 7, y + 12, 14, 6, 1.500), LED)])];

export const SCENY = {
  dvor: { name: 'Зимний двор', alt: 'Рисунок «Зимние забавы»: дети во дворе катаются с горки, лепят снеговика и играют в снежки', kak: 'Сначала дома: три прямоугольника с окнами. Слева <a href="#gorka">горка</a>, справа <a href="#snegovik">снеговик</a>, впереди <a href="#snezhki">мальчик со снежками</a>. Тот, кто ближе к нам, крупнее и стоит ниже.',
    sostav: [st('gorka', 0, 160, 122), st('snegovik', 188, 174, 106), st('snezhki', 98, 200, 104)],
    niz: [ves(NEBO), domSneg(18, 112, 60, 80, '#f3d3b0', 3, 5), domSneg(104, 108, 84, 60, '#cfe0c4', 4, 3), domSneg(214, 112, 66, 88, '#f7c9c2', 3, 5), holmy(112, 160), sneg()], verh: [] },
  gorka_v_lesu: { name: 'Катаемся с горы', alt: 'Рисунок «Зимние забавы»: дети едут с большой горы на ватрушке и ледянке', kak: 'Гора: одна широкая дуга от края до края. По бокам ёлки: дальние маленькие, ближние большие. <a href="#vatrushka">Ватрушка</a> едет прямо на нас, поэтому она самая крупная, а <a href="#ledyanka">ледянка</a> чуть выше и меньше.',
    sostav: [st('vatrushka', 28, 200, 130), st('ledyanka', 168, 178, 104), ['vatrushka', 104, 56, 34], ['ledyanka', 176, 52, 32]],
    niz: [ves('#e4f3fb'), les(92), na('M-4 112C40 72 100 54 150 54C200 54 256 74 301 108V214H-4Z', SNEG), sneg(), elka(30, 116, 0.900), elka(270, 112, 0.900), lin('M126 86C112 104 92 118 84 128M196 82C204 94 214 98 218 106', SLED), elka(286, 176, 1.350)], verh: [] },
  katok: { name: 'На катке', alt: 'Рисунок «Каток»: девочка катается на коньках, мальчик ведёт шайбу, над льдом горят фонарики', kak: 'Каток: большой голубой овал. Над ним верёвка с фонариками, она провисает посередине. <a href="#konki">Девочка на коньках</a> слева, <a href="#shajba">мальчик с клюшкой</a> справа. На льду хватит трёх коротких линий.',
    sostav: [st('konki', 14, 190, 138), st('shajba', 164, 194, 122)],
    niz: [ves(VECHER), domSneg(6, 112, 62, 78, '#f3d3b0', 3, 5), domSneg(112, 108, 62, 54, '#d9c6ea', 3, 3), domSneg(230, 112, 62, 74, '#f7c9c2', 3, 5), holmy(112, 240), sneg(), elka(92, 118, 0.800), elka(208, 118, 0.900), na('M4 170C4 144 70 136 148 136C226 136 293 144 293 170C293 196 226 206 148 206C70 206 4 196 4 170Z', LED), lin('M120 158H168M26 186H60M150 198H214', '#8cc4e4'), ogonki(16, 14)], verh: [] },
  lyzhnya: { name: 'На лыжах в лесу', alt: 'Рисунок «На лыжах в зимнем лесу»: дети идут по лыжне среди ёлок и берёз', kak: 'Дальний лес: ровный ряд маленьких треугольников. Ближе <a href="../legkie-risunki/#yolochka">ёлки</a> со снегом на лапах и берёза. <a href="#lyzhi">Лыжников</a> двое: ближний в два раза больше дальнего. Лыжня: две линии рядом.',
    sostav: [st('lyzhi', 92, 188, 146), st('lyzhi', 24, 142, 58)],
    niz: [ves(NEBO), solnce(248, 30, 13), les(118), holmy(120, 172), lyzhnya(188), sneg(), bereza(16, 17), elka(58, 128, 0.700), elka(256, 146, 1.300), elka(222, 128, 0.800), elka(284, 178, 1.500), lin('M10 141C40 140 60 142 88 143', SLED)], verh: [] },
  boj: { name: 'Снежный бой', alt: 'Рисунок «Снежки»: мальчик бросает снежок, двое ребят прячутся за снежной крепостью', kak: 'Справа <a href="#krepost">крепость</a>: ряды кирпичей, над стеной две шапки и флаг. Слева <a href="#snezhki">мальчик</a> замахнулся. Между ними летят снежки: это просто кружочки с двумя чёрточками сзади.',
    sostav: [st('snezhki', 8, 194, 132), st('krepost', 154, 180, 136)],
    niz: [ves(NEBO), les(112), holmy(108, 160), sneg(), elka(24, 122, 1), elka(132, 116, 0.750), elka(280, 122, 0.950)], verh: [na(krug(150, 62, 5.500) + krug(182, 48, 5), BEL), lin('M130 65H141M132 60H141M164 52H174M165 47H174', SLED)] },
  u_yolki: { name: 'Хоровод у ёлки', alt: 'Рисунок «Хоровод»: дети водят хоровод вокруг ёлки во дворе, рядом лепят снеговика', kak: 'Ёлка по центру, звезда почти касается гирлянды. <a href="#horovod">Хоровод</a> стоит впереди неё. Справа <a href="#snegovik">снеговик</a>, слева фонарь: они держат картинку по краям.',
    sostav: [st('horovod', 46, 196, 172), st('snegovik', 218, 180, 80)],
    niz: [ves(VECHER), domSneg(-2, 116, 60, 84, '#f3d3b0', 3, 5), domSneg(66, 112, 52, 60, '#cfe0c4', 3, 4), domSneg(184, 112, 50, 62, '#f7c9c2', 3, 4), domSneg(240, 116, 60, 82, '#d9c6ea', 3, 5), holmy(114, 164), sneg(), ogonki(8, 8), fonar(34, 166)], verh: [] },
  vecher: { name: 'Зимний вечер', alt: 'Рисунок «Зимний вечер»: девочка ловит снежинки, мальчик чистит дорожку к дому', kak: 'Небо синее, в нём месяц. В окнах жёлтый свет, на снегу голубые тени. <a href="#snezhinki">Девочка</a> слева подняла руки, <a href="#lopatka">мальчик</a> справа чистит дорожку к дому.',
    sostav: [st('snezhinki', 18, 198, 128), st('lopatka', 146, 200, 118)],
    niz: [ves('#8fa6d8'), mesyac(52, 32), les(116, '#6f86b8'), holmy(112, 168), HLOP(60, 176), na('M196 214C206 190 214 166 224 146H258C252 166 260 190 276 214Z', TEN), izba(240, 146, 1.700), elka(16, 136, 1.050), fonar(150, 172)], verh: [] },
  olimpiada: { name: 'Зимние виды спорта', alt: 'Рисунок «Зимние виды спорта»: лыжник, биатлонист, хоккеист и фигуристка', kak: 'Лист делится пополам: сверху снег и горы, снизу лёд. Наверху <a href="#lyzhnye">лыжник</a> и <a href="#biatlon">биатлонист</a>, внизу <a href="#hokkej">хоккеист</a> и <a href="#figurnoe">фигуристка</a>. Верх украшают флажки.',
    sostav: [st('hokkej', 26, 201, 112), st('figurnoe', 158, 201, 112), st('lyzhnye', 14, 108, 88), st('biatlon', 182, 108, 88)],
    niz: [ves(NEBO), gora(52, 40, 58, 104), gora(238, 30, 70, 104), gora(150, 46, 62, 104), les(102, '#8fb7a8', 20), na('M-4 98C60 88 120 100 180 94S270 90 301 96V214H-4Z', SNEG), na(pr(-6, 116, 309, 100), LED2), na(pr(-6, 116, 309, 7), SIN), lin('M12 196H40M128 200H160M262 192H290', '#8cc4e4'), HLOP(30, 84), flazhki(4, 6)], verh: [] },
  match: { name: 'Хоккейный матч', alt: 'Рисунок «Хоккей»: два хоккеиста в красной и синей форме борются за шайбу, на трибунах зрители', kak: 'Трибуны: ряды цветных кружков, рисовать лица не надо. Ниже белый бортик с красной полосой. <a href="#hokkej">Хоккеист</a> в красном впереди, <a href="#shajba">соперник</a> в синем его догоняет. Справа ворота: рамка и сетка.',
    sostav: [st('hokkej', 92, 200, 138), st('shajba', 2, 184, 112)],
    niz: [ves('#4a5a8c'), zriteli(74, 3), arena(80, KRAS), vorotca(222, 158, 66, 50), lin('M20 200H80M226 186H284M120 150H190', '#8cc4e4')], verh: [] },
  sklon: { name: 'На горном склоне', alt: 'Рисунок «Зимний спорт в горах»: горнолыжник и сноубордистка едут по склону, над ними подъёмник', kak: 'Склон: одна косая линия через весь лист. За ним горы со снежными шапками. <a href="#gornye">Горнолыжник</a> едет первым внизу, <a href="#snoubord">сноубордистка</a> выше. Кабинки подъёмника висят на тросе.',
    sostav: [['snoubord', 14, 31.8, 116], ['gornye', 154, 65.6, 116]],
    niz: [ves(NEBO), solnce(30, 26, 11), gora(80, 44, 74, 150), gora(230, 60, 80, 170), podyomnik, les(150, '#8fb7a8', 26), cvet(pr(-4, 170, 310, 44), '#8fb7a8'), sklon(124, 188), HLOP(40, 120), elka(150, 154, 0.900), elka(284, 186, 1)], verh: [koly([[44, 196], [112, 206]])] },
};
export const LUCHSHIE = ['sanki', 'snezhki', 'konki', 'lyzhi', 'snegovik', 'hokkej'];
export const STOL = [['dvor', 143, 90, 228, -3], ['katok', 396, 88, 228, 3], ['boj', 146, 250, 228, 2], ['olimpiada', 395, 252, 228, -2]];
export const KARANDASHI = [[70, 347, -1, '#e0354a'], [220, 346, 1, '#4a86c8'], [372, 347, -1, '#6bb36b']];

/** Все маленькие рисунки на двух листах: срисовать или вырезать для стенгазеты. */
const bezFona = (r) => ({ shagi: r.shagi.map(([s, ...chasti]) => [s, ...chasti.flat(9).filter((q) => !q.odin && !q.fon)]) });
const podpisi = (razdely) => razdely.flatMap((z) => GDE[z]).map((id) => [RISUNKI[id].name, bezFona(RISUNKI[id])]);
const [ZAB, SPO] = [podpisi(['kataemsya', 'igraem', 'gulyaem']), podpisi(['naldu', 'nasnegu'])];
const nabor = (zag, vse, cvetnoj) => sheet(P, text(zag, 105, 20, 9) + ryady(vse, (r) => (cvetnoj ? gotovo : kontur)(r, 1.700), { kol: 4, dx: 47.500, dy: 62, w: 41, x0: 13, y0: 32, kegl: 4.200 }));
const srisovki = (zag, vse, alt) => ({ slova: '16 рисунков, 2 листа', alt,
  kartinka: () => ({ w: 1200, h: 660, svg: `<svg width="1200" height="660" viewBox="0 0 400 220"><rect width="400" height="220" fill="#fff"/>${ryady(vse, (r) => gotovo(r, 1.900), { kol: 8, dx: 49, dy: 62, w: 42, x0: 7, y0: 8, kegl: 4.200 })}</svg>` }),
  kart: () => ryady(vse.slice(0, 9), (r) => gotovo(r, 2.200), { kol: 3, dx: 32.500, dy: 32.500, w: 29, x0: 3, y0: 3 }),
  listy: () => [nabor(zag, vse, true), nabor(zag, vse, false)] });
export const DOP = {
  'srisovki-zabavy': srisovki('Зимние забавы', ZAB, 'Зимние забавы, рисунки для срисовки: 16 маленьких рисунков на листе, цветной лист и раскраска'),
  'srisovki-sport': srisovki('Зимние виды спорта', SPO, 'Зимние виды спорта, рисунки для срисовки: 16 маленьких рисунков на листе, цветной лист и раскраска'),
};

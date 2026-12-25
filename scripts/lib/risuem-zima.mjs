// Рисунок «Зима» по шагам: простые пейзажи, деревья в снегу, дом и улица, снежинки, птицы и звери, тёплые вещи и большие картинки на лист. Рисунки — в zima-priroda.mjs, птицы — в pticy.mjs, вещи — в zima-veshchi.mjs.
import { ves, zabor } from './les.mjs';
import { domik, isaakij, krepost } from './leningrad.mjs';
import { P, sheet, text } from './listy.mjs';
import { cvet, gotovo, kontur, krug, lin, na, oval, perenos, pr, ryady } from './poetapno.mjs';
import { PTICY } from './pticy.mjs';
import { domSneg, elka, les, suk } from './pticy-fony.mjs';
import { RISUNKI as KOT } from './risuem-kot.mjs';
import { RISUNKI as LEGKIE } from './risuem-legkie.mjs';
import { RISUNKI as LISA } from './risuem-lisa.mjs';
import { RISUNKI as OLEN } from './risuem-olen.mjs';
import { RISUNKI as ZHIV } from './risuem-zhivotnye.mjs';
import { ZABAVY } from './zabavy.mjs';
import { gora } from './zima-fony.mjs';
import { PRIRODA } from './zima-priroda.mjs';
import { VESHCHI } from './zima-veshchi.mjs';

export const PAPKA = 'risunok-zima';
export const PO_SHAGAM = true;
export const RAZDELY = { pejzazhi: 'Простые пейзажи', derevya: 'Деревья в снегу', ulica: 'Дом и улица', sneg: 'Снег и лёд', zveri: 'Птицы и звери', teplo: 'Тёплые вещи' };

const GDE = {
  pejzazhi: ['pejzazh', 'nochka', 'gora', 'rechka', 'siyanie', 'okoshko'],
  derevya: ['elka', 'bereza', 'derevo', 'ryabina'],
  ulica: ['izbushka', 'dom', 'fonar', 'skameyka', 'mostik', 'mashina'],
  sneg: ['snezhinka', 'zvezdochka', 'sosulki'],
  zveri: ['snegir', 'sinica', 'zaychik', 'berloga'],
  teplo: ['shapka', 'varezhki', 'valenki', 'konechki', 'sanochki'],
};
/** Что добавить к рисунку: только там, где есть что сказать. */
const SLOVA = {
  bereza: { fakt: 'В морозный туман каждая веточка обрастает льдинками. Это изморозь, её часто зовут инеем.' },
  snezhinka: { fakt: 'У снежинки-звёздочки шесть лучей: так складываются частички льда.' },
  sosulki: { fakt: 'Сосульки растут, когда солнце греет крышу, а на улице мороз. Под ними не стоят.' },
  snegir: { fakt: 'Красная грудка у самца, а у самочки она серо-бежевая.' },
  zaychik: { fakt: 'Летом этот заяц серо-рыжий, а к зиме белеет весь, кроме кончиков ушей.' },
  berloga: { fakt: 'Медведь спит чутко: если его потревожить, он проснётся и выйдет.' },
};
const VSE_RIS = { ...VESHCHI, ...PTICY, ...PRIRODA };
export const RISUNKI = Object.fromEntries(Object.entries(GDE).flatMap(([razdel, ids]) => ids.map((id) => [id, { razdel, ...VSE_RIS[id], ...SLOVA[id] }])));
/** Кто ещё приходит в большие картинки: их шаги на других страницах. */
export const GOSTI = { kotSpinoj: KOT['so-spiny'], kakao: LEGKIE.kakao, lisa: LISA.idyot, olen: OLEN.severnyy, belka: ZHIV.belka, sanki: ZABAVY.sanki, snegovik: ZABAVY.snegovik, lopatka: ZABAVY.lopatka };

/* ---------- Большие рисунки 297 × 210 ---------- */
const [BEL, KRAS, SNEG, LED, VODA, VOLNA, NEBO, NOCH, NSNEG, TEN, SVET, KOR] = ['#fff', '#e0354a', '#f6fbff', '#c9e8f8', '#9fd0ec', '#5f9fcb', '#d9eefa', '#2f4a86', '#dbe7f7', '#cfe1f0', '#ffe9a3', '#8a5a3c'];
/** Где у рисунка земля: по этой линии он встаёт на снег. */
const NIZ = { elka: 97, bereza: 91, derevo: 91, izbushka: 95, dom: 97, fonar: 94, skameyka: 93, mashina: 90, zaychik: 94, berloga: 95, sanki: 91.5, snegovik: 95, lopatka: 94.5, lisa: 94, olen: 95, belka: 94, kotSpinoj: 94, kakao: 93 };
const st = (id, x, y, r) => [id, x, Number((y - NIZ[id] * r * 0.01).toFixed(1)), r];
/** Два снежных холма до самого низа листа. */
const holmy = (y, y2 = y + 34, c = SNEG, c2 = BEL) => [na(`M-4 ${y + 6}C40 ${y - 12} 90 ${y - 6} 140 ${y + 4}C190 ${y + 14} 240 ${y - 8} 301 ${y + 2}V214H-4Z`, c), na(`M-4 ${y2}C50 ${y2 - 12} 110 ${y2 + 8} 170 ${y2}C220 ${y2 - 6} 260 ${y2 + 4} 301 ${y2 - 4}V214H-4Z`, c2)];
/** Снежный бугорок: прячет низ ствола или стены. */
const kuchka = (x, y, w, c = BEL) => { const niz = Math.min(14, w * 0.28); const verh = `M${x - w / 2} ${y + 3}C${x - w * 0.42} ${y - w * 0.12} ${x - w * 0.16} ${y - w * 0.07} ${x} ${y - w * 0.09}C${x + w * 0.2} ${y - w * 0.14} ${x + w * 0.42} ${y - w * 0.09} ${x + w / 2} ${y + 3}`; return [{ d: `${verh}C${x + w * 0.36} ${y + niz} ${x - w * 0.36} ${y + niz} ${x - w / 2} ${y + 3}Z`, c, zapl: true }, lin(verh)]; };
/** Снегопад без рядов: точки ложатся ровно и вразброс. */
const snezhok = (n = 40, niz = 150) => cvet(Array.from({ length: n }, (_, i) => krug(((i + 1) * 0.7548777 * 297) % 297, ((i + 1) * 0.569840291 * niz) % niz, 1.2 + (i % 4) * 0.35)).join(''), BEL);
const solnce = (x, y, r, c = '#ffd34d') => na(krug(x, y, r), c);
const mesyac = (x, y, k = 1) => na(perenos('M0 -13A13 13 0 1 0 12 5A10.500 10.500 0 0 1 0 -13Z', x, y, k), '#ffe08a');
const zvyozdy = (n = 26, niz = 90) => cvet(Array.from({ length: n }, (_, i) => krug(((i + 1) * 0.7548777 * 297) % 297, ((i + 1) * 0.569840291 * niz) % niz, 0.9 + (i % 3) * 0.35)).join(''), '#fff3b0');
const sledy = (vse, c = TEN) => cvet(vse.map(([x, y]) => oval(x, y, 3.200, 1.900)).join(''), c);

export const SCENY = {
  zimushka: { name: 'Зимушка-зима', alt: 'Рисунок «Зимушка-зима»: домики под снегом, ёлка, берёза в инее и солнце', kak: 'Две волны: дальний холм и ближний. <a href="#izbushka">Домик</a> слева большой, справа вдалеке такой же, но маленький. Между ними <a href="#elka">ёлка</a>, с краю <a href="#bereza">берёза</a>. Из труб идёт дым.',
    sostav: [st('izbushka', 14, 172, 124), st('elka', 114, 164, 84), st('izbushka', 182, 132, 56), st('bereza', 226, 188, 112)],
    niz: [ves(NEBO), solnce(172, 30, 12), les(108), holmy(112, 158), snezhok(46, 170), zabor(166, 252, 160, 24), cvet('M62 214C66 196 74 184 70 172H88C94 184 96 198 104 214Z', TEN)],
    verh: [kuchka(38, 176, 66), kuchka(112, 176, 56), kuchka(156, 166, 44), kuchka(282, 189, 50)] },
  les: { name: 'Зимний лес', alt: 'Рисунок «Зимний лес»: высокие ёлки в снегу, берёза и белый заяц на опушке', kak: 'Дальний лес: зубчики в ряд. Ближние <a href="#elka">ёлки</a> высокие, почти до верха листа, дальние маленькие. Слева <a href="#bereza">берёза</a>, внизу <a href="#zaychik">заяц</a>. За ним цепочка следов.',
    sostav: [st('elka', 176, 192, 156), st('elka', 98, 158, 104), st('bereza', 0, 186, 142), st('zaychik', 104, 202, 82)],
    niz: [ves('#e4f3fb'), solnce(252, 28, 11, '#ffe08a'), les(108), holmy(110, 158), elka(196, 130, 0.750), elka(92, 126, 0.700), elka(280, 134, 0.900), snezhok(56, 180), sledy([[196, 204], [212, 199], [226, 205], [242, 199], [258, 204], [274, 198]])],
    verh: [kuchka(71, 188, 60)] },
  gorod: { name: 'Зима в городе', alt: 'Рисунок «Зима в городе»: дома со снегом на крышах, фонарь, машина под снегом и девочка на санках', kak: '<a href="#dom">Дома</a> стоят в ряд, высокие и пониже, на каждой крыше полоса снега. Впереди <a href="#mashina">машина</a> под сугробом и <a href="../risunok-zimnie-zabavy/#sanki">девочка на санках</a>. <a href="#fonar">Фонарь</a> выше всех: он ближе к нам.',
    sostav: [st('mashina', 14, 196, 92), st('sanki', 116, 202, 82), st('fonar', 206, 190, 128), st('dom', 26, 142, 130), st('dom', 146, 140, 98)],
    niz: [ves('#dfeaf6'), domSneg(-8, 138, 48, 88, '#cfe0c4', 3, 5), domSneg(130, 134, 36, 112, '#d9c6ea', 2, 6), domSneg(228, 138, 44, 72, '#f7dcb4', 3, 4), domSneg(274, 138, 44, 100, '#cfe0f2', 3, 5), holmy(138, 172), snezhok(60, 176)],
    verh: [kuchka(270, 194, 48)] },
  noch: { name: 'Зимняя ночь', alt: 'Рисунок «Зимняя ночь»: домик с жёлтым окошком, ёлки, месяц и звёзды', kak: 'Сначала <a href="#izbushka">домик</a>, по бокам <a href="#elka">ёлки</a> разной высоты. Над лесом месяц. Небо закрасьте синим целиком, а от окошка на снегу оставьте жёлтое пятно.',
    sostav: [st('izbushka', 88, 176, 122), st('elka', 0, 186, 116), st('elka', 206, 182, 100)],
    niz: [ves(NOCH), mesyac(238, 38, 1.300), zvyozdy(34, 100), les(114, '#243a6b'), holmy(116, 164, '#c3d2ea', NSNEG), elka(6, 138, 0.900, '#2f6b52'), elka(208, 132, 0.700, '#2f6b52'), cvet('M136 180H162L182 214H122Z', SVET)],
    verh: [kuchka(112, 180, 60, NSNEG), kuchka(188, 180, 58, NSNEG)] },
  reka: { name: 'Зимняя река', alt: 'Рисунок «Зимняя река»: мостик под снегом, незамёрзшая вода, ёлка и берёза на берегах', kak: 'Река вдали узкая, как лента, а внизу листа широкая. Поперёк неё <a href="#mostik">мостик</a>. Слева <a href="#elka">ёлка</a>, справа <a href="#bereza">берёза</a>: они держат картинку по краям.',
    sostav: [['mostik', 88, 60, 142], st('elka', -14, 192, 116), st('bereza', 212, 178, 118)],
    niz: [ves('#fde6d4'), solnce(148, 66, 15, '#ffb36b'), les(92, '#b7a9c4'), holmy(94, 240, '#f7f3fb'), na(perenos('M136 94C156 98 150 106 142 112C124 128 110 160 96 214H214C196 172 178 140 170 120C166 110 172 100 158 94Z', 11, 0), VODA), lin('M150 182Q160 178 170 182T190 182M134 198Q146 194 158 198', VOLNA), snezhok(40, 90)],
    verh: [kuchka(94, 170, 48, '#f7f3fb'), kuchka(226, 170, 50, '#f7f3fb'), kuchka(271, 182, 48, '#f7f3fb')] },
  park: { name: 'Зима в парке', alt: 'Рисунок «Зима в парке»: скамейка и фонарь под снегом, дерево без листьев и снегирь', kak: '<a href="#skameyka">Скамейка</a> посередине, она самая широкая. Слева <a href="#fonar">фонарь</a>, справа <a href="#derevo">дерево</a>. На спинку сел <a href="#snegir">снегирь</a>: одно красное пятнышко оживит весь лист.',
    sostav: [st('skameyka', 92, 192, 124), st('fonar', 4, 184, 132), st('derevo', 188, 182, 130), ['snegir', 124, 69.500, 50]],
    niz: [ves('#e6e2f4'), les(112, '#b9b3d2'), holmy(114, 166), elka(110, 130, 0.750), elka(140, 126, 0.550), elka(196, 130, 0.700), snezhok(56, 180)],
    verh: [kuchka(70, 187, 56), kuchka(253, 186, 72)] },
  sever: { name: 'Северное сияние', alt: 'Рисунок «Северное сияние»: зелёные и сиреневые ленты в ночном небе, северный олень и ёлки', kak: '<a href="#siyanie">Ленты сияния</a> через всё небо: зелёная пониже, сиреневая повыше. На холме <a href="../kak-narisovat-olenya/#severnyy">северный олень</a>, по бокам тёмные <a href="#elka">ёлки</a>. Ленты растушуйте пальцем вверх.',
    sostav: [st('olen', 104, 188, 100), st('elka', -6, 192, 118), st('elka', 210, 188, 100)],
    niz: [ves('#23406e'), zvyozdy(36, 124), { ...na('M-4 30C36 8 70 40 116 22C160 6 196 34 240 14C262 6 282 8 301 4V26C276 32 258 28 236 38C194 56 158 28 118 44C74 62 36 32 -4 54Z', '#b79bf0'), lc: '#7a5cc0' }, { ...na('M-4 76C34 50 70 88 112 66C154 46 192 86 234 62C260 48 282 52 301 42V80C278 86 262 82 240 96C196 120 158 78 116 98C74 120 32 82 -4 108Z', '#6fe0b0'), lc: '#2f9f78' }, lin('M20 88V66M58 92V70M96 92V70M134 84V62M176 90V68M216 92V68M256 78V56', '#b9f5da'), gora(60, 104, 70, 150, '#5a77a8'), gora(230, 98, 84, 150, '#5a77a8'), holmy(142, 176, '#c3d2ea', NSNEG)],
    verh: [] },
  gory: { name: 'Зима в горах', alt: 'Рисунок «Зима в горах»: снежные вершины, домик на склоне и ёлки', kak: '<a href="#gora">Горы</a>: три острых угла, самый высокий в середине. На склоне <a href="#izbushka">домик</a>, он маленький, и горы кажутся огромными. Впереди <a href="#elka">ёлки</a> во весь рост.',
    sostav: [st('izbushka', 164, 164, 70), st('elka', 0, 200, 124), st('elka', 232, 194, 92)],
    niz: [ves(NEBO), solnce(52, 34, 13), gora(60, 62, 70, 150), gora(248, 54, 80, 150), gora(150, 18, 104, 150, '#8fa9c4'), les(140, '#8fb7a8', 24), na('M-4 150C60 132 130 146 180 142C226 138 262 146 301 134V214H-4Z', SNEG), na('M-4 190C50 172 120 190 190 180C230 174 270 180 301 172V214H-4Z', BEL), snezhok(40, 140), elka(124, 160, 0.700), elka(146, 164, 0.550)],
    verh: [kuchka(182, 168, 34), kuchka(217, 168, 34)] },
  pticy: { name: 'Птицы зимой', alt: 'Рисунок «Птицы зимой»: два снегиря и синица на заснеженной ветке, рядом рябина', kak: 'Ветка идёт через весь лист, на ней полоска снега. <a href="#snegir">Снегирь</a> слева большой, второй за ним поменьше, справа <a href="#sinica">синица</a>. Из угла свисает <a href="#ryabina">рябина</a>.',
    sostav: [['snegir', 6, 50, 118], ['sinica', 112, 74, 88], ['snegir', 200, 72, 86], ['ryabina', 226, -9, 74]],
    niz: [ves(NEBO), les(118, '#b5cfd8', 34), holmy(120, 184), snezhok(60, 180), suk('-6 160, 90 152, 200 156, 303 142', 7, 4.500)],
    verh: [] },
  zveri_zimoj: { name: 'Звери зимой', alt: 'Рисунок «Звери зимой»: медведь спит в берлоге, рядом заяц, лиса и белка', kak: 'Главный тут <a href="#berloga">медведь в берлоге</a>: он в середине и самый крупный. Слева <a href="#zaychik">заяц</a>, справа <a href="../kak-narisovat-lisu/#idyot">лиса</a>, за ней вдалеке <a href="../kak-narisovat-zhivotnyh/#belka">белка</a>. Летом все бегают, а зимой каждый живёт по-своему.',
    sostav: [st('berloga', 78, 184, 134), st('zaychik', 8, 200, 78), st('lisa', 206, 202, 88), st('belka', 246, 142, 44)],
    niz: [ves('#d3e4f4'), les(106), holmy(108, 160), elka(30, 128, 1), elka(62, 122, 0.700), elka(276, 132, 1.100), elka(206, 124, 0.700), snezhok(56, 176)],
    verh: [kuchka(145, 188, 140)] },
  okno: { name: 'Вид из окна зимой', alt: 'Рисунок «Зима за окном»: кот и чашка какао на подоконнике, за окном снежный двор', kak: 'Рама: большой прямоугольник и крест внутри. За стеклом <a href="#izbushka">домик</a>, ёлки и снегопад, всё мелкое. На подоконнике <a href="../kak-narisovat-kota/#so-spiny">кот спиной к нам</a> и <a href="../legkie-risunki/#kakao">какао</a>: они крупные, ведь стоят рядом.',
    sostav: [st('kotSpinoj', 36, 188, 104), st('kakao', 178, 186, 62)],
    niz: [ves('#fbe6cf'), na(pr(40, 12, 217, 166, 3), '#a9c6ea'), les(112, '#8fb1c8'), na('M40 124C80 108 130 116 170 122C206 128 232 114 257 118V178H40Z', BEL), PRIRODA_V(150, 78, 58), elka(86, 122, 0.800), elka(236, 124, 0.750), snezhok(52, 160), cvet(`${pr(-6, -6, 40, 220)}${pr(263, -6, 40, 220)}${pr(-6, 182, 309, 30)}`, '#fbe6cf'), na(`${pr(30, 2, 237, 186, 4)}M44 16V176H253V16Z`, BEL), na(pr(145, 12, 8, 168), BEL), na(pr(42, 66, 214, 7), BEL), na(pr(14, 178, 269, 16, 4), BEL), na('M6 -4H70C66 40 52 84 10 108Z', KRAS), na('M291 -4H227C231 40 245 84 287 108Z', KRAS), na(pr(-6, -6, 309, 13, 4), KOR), na(pr(-6, 194, 309, 24), '#f2cfa8')],
    verh: [] },
  piter: { name: 'Зима в Санкт-Петербурге', alt: 'Рисунок «Зима в Санкт-Петербурге»: Петропавловская крепость, Исаакиевский собор, Нева во льду и фонарь', kak: 'Город: ряд домов вдоль воды. Из них поднимаются шпиль крепости и купол собора. Нева под снегом, на ней несколько голубых полос. Впереди <a href="#fonar">фонарь</a> и гранитный берег в снежной шапке.',
    sostav: [st('fonar', 206, 198, 132)],
    niz: [ves('#e3def2'), solnce(118, 36, 12, '#ffc38f'), domik(-8, 128, 34, 40, '#f7d9c4', 3, 3, { sneg: true }), isaakij(62, 128, 0.850), domik(98, 128, 30, 34, '#dfe6c9', 3, 3, { sneg: true }), krepost(172, 128, 0.850), domik(244, 128, 32, 42, '#f7e3b0', 3, 3, { sneg: true }), domik(276, 128, 30, 36, '#e6d6ea', 3, 3, { sneg: true }), na('M-4 128H301V214H-4Z', '#eaf4fb'), na('M20 142C60 134 110 144 150 138C190 134 230 142 270 138C240 148 200 150 160 148C110 150 60 152 20 142Z', LED), na('M-4 160C40 152 90 166 140 158C180 152 230 162 280 156C250 170 190 172 140 170C90 174 40 172 -4 168Z', LED), na(pr(-6, 186, 309, 30), '#b9b6b8'), lin('M46 194V214M112 194V214M178 194V214', '#8f8c92'), na('M-4 190C-6 180 20 176 44 180C80 174 120 182 160 178C200 174 240 182 272 178C290 176 303 180 301 190C270 194 230 188 190 193C140 196 90 188 44 193C24 195 6 194 -4 190Z', BEL), snezhok(56, 170)],
    verh: [kuchka(272, 200, 52)] },
};
/** Домик за окном: один, без своего сугроба. */
function PRIRODA_V(x, y, r) { const k = r / 100; return PRIRODA.izbushka.shagi.flatMap(([, ...q]) => q).flat(9).filter((q) => !q.odin).sort((a, b) => (b.pod ? 1 : 0) - (a.pod ? 1 : 0)).map((q) => ({ ...q, pod: false, d: perenos(q.d, x, y, k) })); }

export const LUCHSHIE = ['pejzazh', 'elka', 'izbushka', 'snezhinka', 'nochka', 'zaychik'];
export const STOL = [['zimushka', 143, 90, 228, -3], ['noch', 396, 88, 228, 3], ['les', 146, 250, 228, 2], ['pticy', 395, 252, 228, -2]];
export const KARANDASHI = [[70, 347, -1, '#4a86c8'], [220, 346, 1, '#4f9a5b'], [372, 347, -1, '#ffb36b']];

/** Все маленькие рисунки на двух листах: срисовать или вырезать. */
const bezFona = (r) => ({ shagi: r.shagi.map(([s, ...chasti]) => [s, ...chasti.flat(9).filter((q) => !q.odin)]) });
const VSE = Object.values(RISUNKI).map((r) => [r.korotko ?? r.name, bezFona(r)]);
const nabor = (vse, cvetnoj) => sheet(P, text('Зима', 105, 20, 10) + ryady(vse, (r) => (cvetnoj ? gotovo : kontur)(r, 1.700), { kol: 4, dx: 47.500, dy: 62, w: 41, x0: 13, y0: 32, kegl: 4.200 }));
export const DOP = {
  srisovki: { slova: `${VSE.length} рисунков, 4 листа`, alt: `Рисунки зимы для срисовки: ${VSE.length} маленьких картинок, цветные листы и раскраски`,
    kartinka: () => ({ w: 1200, h: 720, svg: `<svg width="1200" height="720" viewBox="0 0 400 240"><rect width="400" height="240" fill="#fff"/>${ryady(VSE, (r) => gotovo(r, 1.900), { kol: 10, dx: 39.400, dy: 77, w: 34, x0: 5, y0: 8, kegl: 3.800 })}</svg>` }),
    kart: () => ryady(VSE.slice(0, 9), (r) => gotovo(r, 2.200), { kol: 3, dx: 32.500, dy: 32.500, w: 29, x0: 3, y0: 3 }),
    listy: () => [nabor(VSE.slice(0, 16), true), nabor(VSE.slice(16), true), nabor(VSE.slice(0, 16), false), nabor(VSE.slice(16), false)] },
};

// Картинки проекта «Тайна имени»: обложка с сундуком букв, откуда пришли имена, значки к карточкам и флаги.
// Сцены: миллиметры листа 297 × 181, ноги стоят на линии 168; обложка 297 × 210. Значки: поле 100 × 100.
import { ZNAKI } from './gerb-znaki.mjs';
import { derevo, elka, oblaka, solnce, trava, ves, zabor } from './les.mjs';
import { ch, cvet, cvetik, G, krug, lin, list, listok, M, na, oblako, oval, perenos, pr, serdce, slovo, truba, zvezda } from './poetapno.mjs';
import { odinochkoj, PREDMETY } from './predmety.mjs';
import { cvety, luzhayka, okno } from './risuem-semya.mjs';
import { ris } from './vse-risunki.mjs';

const [BEL, KRAS, ROZ, ZHEL, ORANZH, ZEL, ZEL2, GOL, SIN, SIREN, NEBO, KOR, KOR2, DEREVO, SER, SER2, CHERN] = ['#fff', '#e0354a', '#ff8fab', '#ffcf3d', '#ff9a3c', '#8cc573', '#4f9a6b', '#bfe3f7', '#4a86c8', '#b89be0', '#dff0fb', '#8a5a3c', '#a9764b', '#e3b98a', '#d3dae1', '#8d98a6', '#4a4a55'];
const [PESOK, KAMEN, KAMEN2] = ['#f3dfae', '#f0dcb4', '#d9bd8a'];

/* ---------- Люди: те же части, что в сборщике семьи ---------- */
const chel = (telo, volosy, cv, odezhda, co, dop = []) => ({ telo, volosy, cv, odezhda, co, dop, rost: telo === 'd' ? 84 : 118 });
const [CHYORN, KASHTAN, RUS, SVET, RYZH, SED] = ['#3a3336', '#7a4a2b', '#b07c43', '#f2cc6b', '#d9682b', '#dfe5ea'];
const ANYA = chel('d', 'hvostiki', KASHTAN, 'plate', '#ff8fab');
const VANYA = chel('d', 'vihry', RUS, 'futbolka', '#ffd84d');
const MAMA = chel('zh', 'dlinnye', KASHTAN, 'plate', SIREN);
const PAPA = chel('m', 'nabok', '#5c3a28', 'rubashka', SIN);
const BABUSHKA = chel('zh', 'puchok', SED, 'fartuk', '#ff8fab', ['ochki']);
const UCHITEL = chel('zh', 'kare', RYZH, 'bluzka', '#6fbfa8', ['ochki']);
const RYZHIK = chel('d', 'yozhik', RYZH, 'futbolka', '#8cc573', ['vesnushki']);
const MILA = chel('d', 'kosy', SVET, 'yubka', '#8fc1ea');
const TIMUR = chel('d', 'kudryashki', CHYORN, 'kofta', '#e0354a');

/* ---------- Кирпичики ---------- */
/** Облачко со словами: w × h, хвостик от (bx) к (kx, ky). */
const rech = (x, y, w, h, bx, kx, ky, c = BEL) => na(`M${x + 6} ${y}H${x + w - 6}Q${x + w} ${y} ${x + w} ${y + 6}V${y + h - 6}Q${x + w} ${y + h} ${x + w - 6} ${y + h}H${bx + 5}L${kx} ${ky}L${bx - 5} ${y + h}H${x + 6}Q${x} ${y + h} ${x} ${y + h - 6}V${y + 6}Q${x} ${y} ${x + 6} ${y}Z`, c);
const skazal = (t, x, y, kx, size = 11.5, c = BEL) => { const w = t.length * size * 0.62 + 12; return [rech(x - w / 2, y, w, 21, kx > x ? x + 4 : x - 4, kx, y + 31, c), slovo(t, x, y + 14.6, size, '#222')]; };
const dumaet = (x, y, [[ax, ay], [bx, by]]) => [na(oblako(x, y, 2.2), BEL), na(krug(ax, ay, 3.6) + krug(bx, by, 2.2), BEL)];
const bukvyVverh = (vse) => vse.map(([b, x, y, size, c]) => slovo(b, x, y, size, c));
const palma = (x, y, h, k = 1) => { const [vx, vy] = [x + 6 * k, y - h]; return [na(truba(`${x} ${y}, ${x - 1} ${y - h * 0.5}, ${vx} ${vy}`, 3.6 * k, 2.4 * k), '#c99a63'), na([[-168, 24], [-140, 27], [-108, 24], [-72, 24], [-40, 27], [-12, 24], [168, 17], [12, 17]].map(([u, dl]) => list(vx, vy, dl * k, 3.6 * k, u)).join(''), ZEL2), na(krug(vx - 3 * k, vy + 3 * k, 2.6 * k) + krug(vx + 3 * k, vy + 3.6 * k, 2.6 * k), KOR)]; };
const arka = (x, y, w, h) => `M${x} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y - h + w / 2}V${y}Z`;
const zemlya = (y, c) => na(`M-4 ${y + 6}C60 ${y - 6} 130 ${y + 4} 190 ${y - 2}C240 ${y - 7} 280 ${y} 303 ${y - 4}V214H-4Z`, c);
const zvyozdochki = (vse, c = '#ffe27a') => ch(vse.map(([x, y, r]) => zvezda(x, y, r, 5, 0.45)).join(''), c);

/* ---------- Сундук с буквами ---------- */
const sundukSzadi = (x, y, k = 1) => { const T = (d) => perenos(d, x, y, k); return [cvet(T(M('-46 -6, -96 -150, 96 -150, 46 -6')), '#fff8d6'), na(T('M-59 0L-55 -40Q0 -60 55 -40L59 0Z'), KOR), na(T('M-49 -2L-46 -34Q0 -50 46 -34L49 -2Z'), '#6d4630'), na(T(oval(0, 0, 57, 9)), '#ffe98a')]; };
const sundukSperedi = (x, y, k = 1) => { const T = (d) => perenos(d, x, y, k); return [na(T(pr(-62, 2, 124, 56, 4)), KOR2), lin(T('M-62 21H62M-62 39H62'), '#7d5233'), na(T(pr(-49, 2, 12, 56)) + T(pr(37, 2, 12, 56)), ZHEL), na(T(pr(-66, -4, 132, 9, 3)), KOR), na(T(pr(-12, 6, 24, 25, 4)), ZHEL), ch(T(krug(0, 15.500, 3.4)) + T(M('-1.6 16, 1.6 16, 3.2 25, -3.2 25')))]; };
const oblozhka = (lyudi, x, bukvy, zvyozdy = []) => ({
  razmer: [297, 210], lyudi, sostav: [],
  niz: [ves('#e6dcf7'), na('M-4 172C80 164 200 166 301 172V214H-4Z', '#c9b4ea'), sundukSzadi(x, 142, 1), zvyozdochki([[18, 22, 5], [276, 20, 6], [60, 14, 3.4], [286, 84, 4], [236, 14, 3.4], ...zvyozdy], '#ffd75e'), bukvyVverh(bukvy), sundukSperedi(x, 142, 1)],
  verh: [],
});

/* ---------- Откуда пришли имена ---------- */
const kolonna = (x, y, h) => [na(pr(x, y, 10, h), BEL), na(pr(x - 2, y - 4, 14, 4, 1) + pr(x - 2, y + h, 14, 4, 1), KAMEN), lin(`M${x + 3.4} ${y}V${y + h}M${x + 6.8} ${y}V${y + h}`, '#c3b79a')];
const amfora = (x, y, k) => { const T = (d) => perenos(d, x, y, k); return [lin(T('M-7 -38C-20 -40 -20 -24 -12 -20M7 -38C20 -40 20 -24 12 -20'), KOR), na(T('M-7 -44H7L6 -34C18 -28 18 -10 5 0H-5C-18 -10 -18 -28 -6 -34Z'), '#d9824a'), lin(T('M-13 -22Q0 -17 13 -22M-13 -15Q0 -10 13 -15'), KOR)]; };
const korabl = [ // драккар
  na('M58 86C58 116 72 130 98 132H202C228 130 240 114 240 82C250 116 238 152 202 158H98C62 154 48 120 58 86Z', KOR2), lin('M64 122C78 142 90 146 104 146H198C216 146 230 138 238 118', '#7d5233'),
  na('M232 92C234 78 226 66 234 56C242 46 262 50 268 58L256 63L268 68C262 74 252 72 248 74C250 82 250 88 246 96Z', KOR2), ch(krug(247, 58, 1.8)), lin('M234 56C230 50 232 45 236 42', KOR), na(truba('60 98, 52 84, 60 72', 4, 2.6), KOR2),
  na(pr(146, 22, 6, 112, 1), KOR), na('M100 34Q149 24 198 34L206 96Q149 112 92 96Z', BEL),
  na('M118 30.800Q126 29.400 134 28.600L131 106.200Q121 105 111 102.600ZM149 27.800Q157 27.800 165 28.500L170 106Q160 107 149 107.200ZM180 30.400Q190 32 198 34L206 96Q198 99.500 189 102.400Z', KRAS), na(pr(92, 28, 114, 5, 2), KOR),
  [98, 119, 140, 161, 182, 203].map((x, i) => [na(krug(x, 132, 10), [KRAS, ZHEL, SIN][i % 3]), na(krug(x, 132, 3.4), SER)]),
];
const bashnya = (x, y, w, h, c, krysha) => [na(pr(x, y, w, h), c), na(M(`${x - 5} ${y}, ${x + w / 2} ${y - w * 1.15}, ${x + w + 5} ${y}`), krysha)];
const zubcy = (x, y, n, w) => Array.from({ length: n }, (_, i) => pr(x + i * w * 2, y, w, w)).join('');
const kniga = (x, y, k) => { const T = (d) => perenos(d, x, y, k); return [na(T('M-52 -26Q-26 -34 0 -24Q26 -34 52 -26V14Q26 6 0 16Q-26 6 -52 14Z'), '#b5533c'), na(T('M-48 -31Q-24 -38 0 -28V11Q-24 1 -48 8Z') + T('M48 -31Q24 -38 0 -28V11Q24 1 48 8Z'), '#fff6dd'), lin(T('M-40 -24Q-24 -28 -8 -22M-40 -15Q-24 -19 -8 -13M-40 -6Q-24 -10 -8 -4M40 -24Q24 -28 8 -22M40 -15Q24 -19 8 -13M40 -6Q24 -10 8 -4'), '#c9a77a')]; };
const pero = (x, y, k, ug) => { const T = (d) => perenos(d, x, y, k, ug); return [na(T('M0 0L-3 -14C-14 -34 -10 -56 4 -70C14 -54 14 -32 3 -14Z'), BEL), lin(T('M0 0C2 -24 3 -44 4 -66M-7 -26L1 -20M-8 -40L2 -34M10 -30L2 -24M11 -44L3 -38'), SER2)]; };
const chernilnica = (x, y, k) => { const T = (d) => perenos(d, x, y, k); return [na(T('M-13 0Q-18 -18 -7 -20H7Q18 -18 13 0Z'), SIN), na(T(pr(-8, -26, 16, 7, 2)), ZHEL)]; };
const svecha = (x, y, h) => [na(pr(x - 5, y - h, 10, h, 1.5), '#fff6dd'), na(`M${x} ${y - h - 18}C${x + 9} ${y - h - 8} ${x + 5} ${y - h - 1} ${x} ${y - h - 1}C${x - 5} ${y - h - 1} ${x - 9} ${y - h - 8} ${x} ${y - h - 18}Z`, ORANZH), na(oval(x, y, 17, 5), ZHEL)];
const polkaKnig = (x, y, w, c0 = 0) => [Array.from({ length: Math.floor(w / 9) }, (_, i) => { const h = [26, 30, 22, 28, 24, 31, 27][(i + c0) % 7]; return na(pr(x + 3 + i * 9, y - h, 8, h, 0.8), [KRAS, SIN, ZHEL, ZEL, SIREN, ORANZH, '#4fb3a5'][(i * 3 + c0) % 7]); }), na(pr(x, y, w, 4.5, 1), DEREVO)];

const izbushka = [
  na(M('78 70, 78 42, 90 42, 90 80'), '#c9705a'), na([92, 102, 112, 122, 132, 142].map((y) => krug(16, y + 5, 5) + krug(106, y + 5, 5)).join(''), '#f0cf9f'), na([92, 102, 112, 122, 132, 142].map((y) => pr(16, y, 90, 10, 3)).join(''), '#dba466'),
  na(M('24 92, 61 58, 98 92'), '#f0cf9f'), na(M('4 98, 61 44, 118 98, 111 104, 61 57, 11 104'), '#b5533c'), na(pr(57, 40, 8, 20, 2), '#e8894f'), na(krug(61, 78, 7), GOL), lin('M61 71V85M54 78H68'),
  [22, 72].map((x) => [na(pr(x - 6, 109, 6, 24, 1) + pr(x + 22, 109, 6, 24, 1), SIN), na(pr(x, 108, 22, 26, 1), BEL), na(pr(x + 3, 111, 16, 20), GOL), lin(`M${x + 11} 111V131M${x + 3} 120H${x + 19}`), na(M(`${x - 4} 108, ${x + 11} 100, ${x + 26} 108`), BEL)]),
  na(pr(51, 112, 17, 40, 1), '#7a5238'), ch(krug(64, 133, 1.2), '#ffe27a'), na(pr(45, 152, 29, 6, 1) + pr(41, 158, 37, 6, 1), KOR2),
];
const beryozka = (x, y) => [na(truba(`${x} ${y}, ${x + 1} ${y - 50}, ${x - 1} ${y - 92}`, 3.4, 1.8), BEL), ch(`M${x - 3} ${y - 14}h4v2.400h-4ZM${x} ${y - 26}h3.500v2.200h-3.500ZM${x - 2.5} ${y - 38}h3.600v2.200h-3.600Z`), na(G(`${x} ${y - 108}, ${x + 13} ${y - 98}, ${x + 19} ${y - 78}, ${x + 17} ${y - 52}, ${x + 9} ${y - 44}, ${x + 2} ${y - 52}, ${x - 8} ${y - 42}, ${x - 17} ${y - 54}, ${x - 19} ${y - 78}, ${x - 12} ${y - 98}`), ZEL), lin(`M${x - 9} ${y - 84}q3 5 0 10M${x + 6} ${y - 90}q4 5 1 11M${x + 9} ${y - 68}q3 5 0 9M${x - 6} ${y - 66}q3 4 0 9`, ZEL2)];
const GDE = {
  'otkuda-gr': { niz: [ves(NEBO), solnce(36, 30, 12), oblaka([[238, 24, 1.3], [96, 20, 0.9]]), na('M-4 92H303V150H-4Z', '#7fbfe6'), lin('M8 104h26M44 114h20M230 104h26M262 114h28M14 126h22', BEL), zemlya(128, '#d8d59a')], sostav: [], verh: [na(pr(64, 138, 150, 8) + pr(71, 130, 136, 8), KAMEN), na(pr(82, 74, 114, 56), '#cfa66a'), [76, 97, 118, 150, 171, 192].map((x) => kolonna(x, 76, 50)), na(pr(125, 88, 28, 42), '#7a5238'), na(pr(68, 60, 142, 12, 1), KAMEN), na(M('62 60, 139 26, 216 60'), KAMEN), na(M('82 55, 139 34, 196 55'), '#e8894f'), na(truba('250 152, 246 128, 254 104', 5, 3.4), '#9b7650'), na(G('224 100, 228 78, 246 66, 268 70, 284 84, 280 104, 258 114, 238 112'), '#a9bd7a'), na([[238, 92], [252, 80], [268, 90], [256, 102], [242, 106]].map(([x, y]) => oval(x, y, 2.6, 4, 20)).join(''), '#5b6b3a'), amfora(32, 164, 1.05), trava([[60, 172], [120, 168], [186, 174], [236, 168], [280, 172]])] },
  'otkuda-lat': { niz: [ves(NEBO), solnce(256, 28, 12), oblaka([[52, 24, 1.3], [180, 16, 0.8]]), zemlya(142, '#c9d79a')], sostav: [], verh: [na(truba('34 148, 32 112, 36 74', 4, 3), '#9b7650'), na(G('4 66, 14 50, 36 44, 60 50, 68 66, 52 74, 20 74'), ZEL2), na(truba('270 148, 268 118, 272 86', 4, 3), '#9b7650'), na(G('242 80, 250 66, 272 60, 292 66, 300 80, 286 88, 256 88'), ZEL2), na('M62 150V66Q104 54 150 54V40Q196 40 238 56V150Q150 164 62 150Z', KAMEN), lin('M62 92Q150 80 238 92M62 120Q150 112 238 120M150 54Q196 54 238 66', KAMEN2), na([0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 70 + i * 24; const v = Math.abs(i - 3) * 1.6; return arka(x, 86 + v * 0.7 - 2, 13, 20) + arka(x, 114 + v * 0.5 - 1, 13, 21) + arka(x, 147 + 6 - v * 1.6, 13, 27); }).join(''), '#8a6a4a'), trava([[20, 170], [84, 172], [150, 175], [214, 172], [280, 170]])] },
  'otkuda-evr': { niz: [ves('#fdf1d6'), solnce(44, 32, 13), na('M-4 96C50 70 90 88 140 74C200 58 250 84 303 70V150H-4Z', '#ecd3a0'), zemlya(140, PESOK)], sostav: [], verh: [na(pr(58, 84, 52, 62), KAMEN), na(pr(104, 62, 58, 84), '#f7e8c8'), na(`M112 62C112 44 124 36 133 34C142 36 154 44 154 62Z`, '#e8b96a'), na(pr(158, 90, 46, 56), KAMEN), na(pr(198, 74, 40, 72), '#f7e8c8'), na(zubcy(58, 78, 4, 7.4) + zubcy(198, 68, 3, 8), KAMEN), na(arka(74, 146, 20, 34) + arka(123, 146, 22, 42) + arka(172, 146, 18, 30) + arka(210, 146, 16, 28), '#8a6a4a'), na(arka(70, 104, 8, 12) + arka(90, 104, 8, 12) + arka(114, 92, 9, 14) + arka(142, 92, 9, 14) + arka(168, 110, 8, 12) + arka(188, 110, 8, 12) + arka(206, 96, 8, 12) + arka(222, 96, 8, 12), '#6d8fa8'), palma(28, 156, 74, 1.1), palma(262, 156, 84, 1.2), na(`M128 172C128 162 168 162 168 172Q168 178 148 178Q128 178 128 172Z`, SER), na(oval(148, 169, 17, 4), SIN)] },
  'otkuda-egip': { niz: [ves('#fdf1d6'), solnce(250, 32, 14), zemlya(112, PESOK)], sostav: [], verh: [na(M('16 122, 84 34, 152 122'), '#ecc77e'), na(M('84 34, 108 122, 152 122'), '#d9ab5c'), lin('M70 52H92M58 68H96M45 84H100M33 100H104', '#c4964a'), na(M('140 122, 196 52, 252 122'), '#ecc77e'), na(M('196 52, 215 122, 252 122'), '#d9ab5c'), lin('M184 68H202M172 83H206M160 99H210', '#c4964a'), na('M-4 134C70 126 200 138 303 128V160C200 168 90 156 -4 166Z', '#7fbfe6'), lin('M20 146h24M70 152h18M232 142h26M190 154h20', BEL), na(M('130 98, 130 138, 100 138'), BEL), lin('M130 94V146', KOR), na('M94 142H170C166 154 156 158 146 158H118C106 158 98 152 94 142Z', KOR2), palma(272, 160, 72, 1.1), na('M-4 200V170C60 164 140 172 303 166V200Z', '#c9d79a'), lin('M20 172C18 160 24 152 20 142M30 174C32 160 28 152 34 146M42 172C40 162 46 156 44 150', ZEL2)] },
  'otkuda-slav': { niz: [ves(NEBO), solnce(172, 28, 11), oblaka([[30, 26, 1], [206, 22, 1.1]]), [[122, 96, 0.8], [140, 98, 0.6], [160, 96, 0.9], [178, 98, 0.7]].map(([x, y, k]) => elka(x, y, k, '#8bbd8f')), na('M-4 98C80 88 200 94 303 96V200H-4Z', '#a9d08e'), na('M118 97C140 108 190 112 170 128C146 144 120 150 128 204H214C196 160 214 146 226 130C240 112 190 106 158 97Z', '#7fbfe6'), lin('M150 116h14M160 136h20M150 156h18M158 174h22', BEL)], sostav: [['teremok', 204, 32, 96]], verh: [izbushka, beryozka(134, 152), zabor(214, 303, 128, 26), cvety([[16, 160, KRAS], [40, 168, ZHEL], [94, 163, ROZ], [106, 172, KRAS], [234, 170, ZHEL], [262, 162, KRAS], [286, 170, ROZ]]), trava([[28, 176], [84, 177], [222, 164], [276, 176]])] },
  'otkuda-skan': { niz: [ves(NEBO), solnce(30, 28, 11), oblaka([[78, 22, 1], [254, 26, 1.2]]), na(M('-10 128, 34 58, 62 92, 84 70, 120 128'), '#9db4c9'), na(M('34 58, 46 73, 38 76, 32 72, 24 74') + M('84 70, 94 86, 86 84, 80 87, 74 80'), BEL), na(M('180 128, 226 62, 250 90, 274 54, 310 128'), '#8aa5bd'), na(M('226 62, 238 76, 230 80, 224 75, 215 79') + M('274 54, 285 74, 276 74, 270 78, 263 70'), BEL), na('M-4 118H303V200H-4Z', '#6fb1dc')], sostav: [], verh: [korabl, na(`M-4 156${Array.from({ length: 11 }, () => 'q7 -9 14 0t14 0').join('')}V200H-4Z`, '#8fc8ea'), lin(`M-10 172${Array.from({ length: 11 }, () => 'q7 -7 14 0t14 0').join('')}`, BEL)] },
  'otkuda-zamok': { niz: [ves(NEBO), solnce(32, 28, 12), oblaka([[106, 24, 1.05], [272, 22, 1.1]]), na('M-4 126C50 96 100 118 150 112C210 104 260 112 303 100V200H-4Z', '#a9d08e'), derevo(20, 126, 1.1, '#8cc573'), derevo(280, 122, 1.2, '#8cc573')], sostav: [], verh: [bashnya(130, 46, 38, 60, '#d5d0e6', SIN), na(pr(74, 84, 150, 62), '#e6e2f0'), na(zubcy(74, 76, 10, 7.9), '#e6e2f0'), bashnya(52, 66, 32, 84, '#d5d0e6', KRAS), bashnya(214, 66, 32, 84, '#d5d0e6', KRAS), na(arka(134, 146, 30, 44), '#7a5238'), lin('M144 104V146M154 103V146M135 122H163', '#c99c69'), na(arka(144, 70, 10, 16) + arka(63, 96, 10, 16) + arka(225, 96, 10, 16) + arka(100, 116, 9, 15) + arka(188, 116, 9, 15), GOL), lin('M149 2V-10M68 29V14M230 29V14', KOR), na(M('68 14, 84 19, 68 24') + M('230 14, 246 19, 230 24'), ZHEL), na('M128 146H170L186 200H112Z', KAMEN2), trava([[24, 164], [62, 170], [100, 164], [200, 168], [242, 164], [280, 170]]), cvety([[40, 160, KRAS], [82, 172, ZHEL], [216, 172, ROZ], [262, 160, KRAS]])] },
  'otkuda-vostok': { niz: [ves('#e3f3fb'), solnce(276, 28, 11), oblaka([[86, 26, 1.1], [210, 20, 0.95]]), zemlya(140, PESOK)], sostav: [], verh: [na(pr(42, 44, 17, 106), '#f0d9a8'), na(pr(238, 44, 17, 106), '#f0d9a8'), na(pr(39, 38, 23, 8, 2) + pr(235, 38, 23, 8, 2) + pr(40, 84, 21, 6, 1) + pr(236, 84, 21, 6, 1), '#4fb3b8'), na('M43 38C42 26 48 20 50.500 14C53 20 59 26 58 38Z' + 'M239 38C238 26 244 20 246.500 14C249 20 255 26 254 38Z', '#4fb3b8'), na(pr(72, 92, 153, 58), '#f7e8c8'), na('M112 58C98 40 122 26 148.500 8C175 26 199 40 185 58Z', '#4fb3b8'), lin('M130 58C124 42 134 26 148.500 8M167 58C173 42 163 26 148.500 8M148.500 8V58', '#2f8a90'), na(pr(112, 56, 73, 12, 1), KAMEN), na(pr(106, 68, 85, 82), KAMEN), na(pr(113, 75, 71, 75), '#3f8fc4'), na('M122 150V104C122 92 138 86 148.500 78C159 86 175 92 175 104V150Z', '#f7e8c8'), na('M133 150V118C133 110 142 106 148.500 101C155 106 164 110 164 118V150Z', '#7a5238'), na(arka(80, 142, 18, 34) + arka(199, 142, 18, 34), '#4fb3b8'), ch([[117.500, 84], [179.500, 84], [117.500, 98], [179.500, 98]].map(([x, y]) => zvezda(x, y, 3.2, 8, 0.6)).join(''), '#ffe27a'), palma(20, 160, 60, 0.9), palma(276, 162, 66, 1), na('M118 156H179L196 176H101Z', SER), na('M122 159.500H175L187 172.500H110Z', SIN), lin('M126 164h12M150 163h14M132 169h16M160 169h10', BEL), trava([[40, 174], [82, 176], [220, 172], [250, 177]])] },
};
const STOL = (c = DEREVO) => [na(pr(-6, 132, 309, 12, 2), c), na('M-4 144H303V200H-4Z', '#c99c69'), lin('M-4 160H303', '#a97c4f')];
const NATYURMORTY = {
  otkuda: { niz: [ves('#f4ecdc'), polkaKnig(10, 44, 120), polkaKnig(168, 44, 120, 3), polkaKnig(10, 92, 60, 5), STOL()], sostav: [['z-globus', 206, 50, 88]], verh: [na(pr(14, 104, 74, 34, 1), '#fff6dd'), na(pr(8, 100, 10, 42, 5) + pr(84, 100, 10, 42, 5), '#e8c98a'), lin('M26 114H76M26 122H70M26 130H74', '#c9a77a'), kniga(148, 128, 1.05), slovo('А', 124, 122, 17, KRAS), slovo('Я', 172, 122, 17, SIN), chernilnica(98, 160, 0.9), pero(101, 143, 0.95, -22)] },
  istoriya: { niz: [ves('#e8c79a'), Array.from({ length: 7 }, (_, i) => na(pr(-6, -6 + i * 21, 309, 21, 9), i % 2 ? '#dcb380' : '#e3bd8c')), okno(112, 16, 74, 60, '#4a5a8c', [ch(zvezda(130, 34, 3.4, 5, 0.45) + zvezda(164, 30, 2.8, 5, 0.45) + zvezda(156, 58, 3, 5, 0.45), '#ffe9a8'), na('M172 40C166 42 166 52 173 54C168 58 160 53 160 47C160 41 166 37 172 40Z', '#ffe9a8')]), STOL('#b98a5a')], sostav: [], verh: [na('M22 112C40 106 90 110 116 106L122 146C92 152 50 146 18 152Z', '#f0d3a4'), lin('M26 112L30 118M52 109L50 115M84 109L86 114M108 107L106 113M24 146L30 141M58 147L60 141M96 148L94 142', KOR), slovo('АЗ БУКИ', 69, 126, 12.5, KOR), slovo('ВЕДИ', 69, 141, 12.5, KOR), svecha(169, 144, 38), na(pr(192, 108, 84, 30, 3), '#8f3a3a'), na(pr(196, 113, 82, 21, 1), '#fff6dd'), lin('M200 119H276M200 124H276M200 129H276', '#d9c49a'), na(pr(210, 104, 9, 38, 1) + pr(250, 104, 9, 38, 1), ZHEL), na(pr(188, 92, 80, 15, 2), SIN), na(pr(192, 95, 78, 9, 1), '#fff6dd'), chernilnica(132, 170, 1), pero(135, 151, 1, 6)] },
};

/* ---------- Имя в жизни ---------- */
const dvor = (solnyshko, tuchki = []) => [ves(NEBO), solnyshko ? solnce(...solnyshko) : [], oblaka(tuchki), derevo(8, 120, 1.1, '#a8d39c'), derevo(290, 120, 1.1, '#b9dcb2'), luzhayka(132)];
const KLUMBA = [cvety([[14, 170, KRAS], [38, 176, ZHEL], [76, 172, ROZ], [148, 177, KRAS], [220, 172, ZHEL], [262, 177, ROZ], [286, 170, KRAS]]), trava([[26, 179], [57, 176], [112, 179], [184, 179], [241, 176], [274, 180]])];
const formy = (rebyonok, drug) => ({ niz: dvor([105, 26, 9]), sostav: [], lyudi: [[UCHITEL, 36, 168, 116], [rebyonok, 112, 168, 110], [drug, 186, 168, 104], [BABUSHKA, 260, 168, 114]], verh: [rech(6, 8, 78, 24, 44, 38, 44), rech(128, 20, 66, 24, 178, 186, 56), rech(213, 8, 78, 24, 252, 258, 44, '#ffe3ea'), KLUMBA] });
/** Где на рисунках стоит само имя: [что, середина, низ букв, размер, не шире]. Без имени эти места пустые: впишут ручкой. */
const V_OBLACHKAH = [['polno', 45, 24.6, 13, 68], ['korotko', 161, 36.6, 13, 56], ['laskovo', 252, 24.6, 13, 68]];
export const GDE_IMYA = { 'formy-d': V_OBLACHKAH, 'formy-m': V_OBLACHKAH, pochemu: [['vopros', 109, 31, 12, 46], ['otvet', 184, 33, 12, 46]], vyvod: [['polno', 148.5, 90, 21, 108]] };

export const SCENY = {
  'oblozhka-d': oblozhka([[ANYA, 62, 202, 150]], 204, [['А', 204, 86, 34, KRAS], ['Н', 162, 84, 26, SIN], ['Я', 244, 82, 28, ZEL2], ['И', 138, 54, 26, ORANZH], ['М', 184, 50, 28, '#8a5cc2'], ['Е', 226, 44, 26, KRAS], ['В', 264, 56, 26, SIN], ['О', 112, 34, 22, ZEL2], ['Л', 206, 22, 20, ORANZH]], [[36, 38, 4], [90, 24, 4]]),
  'oblozhka-m': oblozhka([[VANYA, 62, 202, 150]], 204, [['И', 204, 86, 34, SIN], ['В', 162, 84, 26, KRAS], ['Н', 244, 82, 28, ORANZH], ['А', 138, 54, 26, ZEL2], ['М', 184, 50, 28, '#8a5cc2'], ['Р', 226, 44, 26, SIN], ['К', 264, 56, 26, KRAS], ['Е', 112, 34, 22, ORANZH], ['Л', 206, 22, 20, ZEL2]], [[36, 38, 4], [90, 24, 4]]),
  oblozhka: oblozhka([[ANYA, 47, 202, 118], [VANYA, 250, 202, 118]], 148.5, [['И', 148.5, 86, 34, KRAS], ['М', 110, 82, 28, SIN], ['Я', 188, 80, 28, ZEL2], ['А', 90, 52, 26, ORANZH], ['Н', 130, 48, 28, '#8a5cc2'], ['Е', 168, 44, 26, KRAS], ['В', 206, 52, 26, SIN], ['О', 114, 22, 20, ZEL2], ['Л', 186, 20, 20, ORANZH]], [[36, 58, 4], [60, 40, 4], [252, 48, 4]]),
  chto: { niz: dvor([148.5, 26, 9]), sostav: [], lyudi: [[MILA, 42, 168, 104], [TIMUR, 113, 168, 98], [ANYA, 184, 168, 104], [RYZHIK, 255, 168, 98]], verh: [skazal('Мила', 42, 16, 46), skazal('Тимур', 108, 26, 112), skazal('Аня', 186, 16, 188), skazal('Лев', 252, 26, 254), KLUMBA] },
  pochemu: { niz: dvor(null, [[28, 28, 1], [264, 26, 1.1]]), sostav: [], lyudi: [[MAMA, 62, 168, 128], [PAPA, 236, 168, 132], [{ celyy: 'kolyaska', co: '#8fc1ea' }, 148.5, 172, 96]], verh: [dumaet(110, 28, [[91, 49], [84, 55]]), dumaet(185, 30, [[205, 50], [212, 56]]), na(serdce(148.5, 62, 17), KRAS), KLUMBA] },
  'formy-d': formy(ANYA, VANYA),
  'formy-m': formy(VANYA, MILA),
  vyvod: { niz: dvor([148.5, 24, 11], [[70, 28, 1.1], [228, 24, 1.2]]), sostav: [], lyudi: [[ANYA, 47, 168, 116], [VANYA, 250, 168, 116]], verh: [na(truba('87 128, 88 96, 88 50', 2.4), KOR2), na(truba('210 128, 209 96, 209 50', 2.4), KOR2), na('M84 48Q148.500 59 213 48V100Q148.500 111 84 100Z', BEL), slovo('Меня зовут', 148.5, 69, 11.5, '#222'), lin('M98 94Q148.500 101 199 94', SER2), zvyozdochki([[97, 63, 5], [200, 63, 5]]), na(krug(87.5, 114, 4.4) + krug(209.5, 114, 4.4), '#ffdcc0'), KLUMBA] },
  ...GDE, ...NATYURMORTY,
};

/* ---------- Значки ---------- */
const odno = (imya, x = 3, y = 3, k = 94) => ({ niz: [], sostav: [[imya, x, y, k]], verh: [] });
const chasti = (...p) => ({ niz: p, sostav: [], verh: [] });
/** Флаг на древке: полотнище 76 × 50. */
const [FX, FY, FW, FH] = [17, 12, 78, 52];
const polotno = (...p) => chasti(na(pr(9, 8, 6, 88, 2), KOR2), na(krug(12, 7, 5), ZHEL), ...p);
const polosy = (cveta, stoyat) => { const s = cveta.reduce((a, [, n = 1]) => a + n, 0); let g = 0; return cveta.map(([c, n = 1]) => { const [a, b] = [g / s, n / s]; g += n; return na(stoyat ? pr(FX + FW * a, FY, FW * b, FH) : pr(FX, FY + FH * a, FW, FH * b), c); }); };
const diagonal = (w) => { const [x2, y2] = [FX + FW, FY + FH]; return M(`${FX} ${FY}, ${FX + w} ${FY}, ${x2} ${y2 - w * 0.66}, ${x2} ${y2}, ${x2 - w} ${y2}, ${FX} ${FY + w * 0.66}`) + M(`${x2} ${FY}, ${x2 - w} ${FY}, ${FX} ${y2 - w * 0.66}, ${FX} ${y2}, ${FX + w} ${y2}, ${x2} ${FY + w * 0.66}`); };
const FLAGI = {
  fr: polotno(polosy([['#2f55a5'], [BEL], [KRAS]], true)), it: polotno(polosy([['#3f9a5a'], [BEL], [KRAS]], true)), es: polotno(polosy([[KRAS], [ZHEL, 2], [KRAS]])),
  de: polotno(polosy([['#3a3a42'], [KRAS], [ZHEL]])), pl: polotno(polosy([[BEL], [KRAS]])), hu: polotno(polosy([[KRAS], [BEL], ['#3f9a5a']])),
  cz: polotno(polosy([[BEL], [KRAS]]), na(M(`${FX} ${FY}, ${FX + 38} ${FY + FH / 2}, ${FX} ${FY + FH}`), '#2f55a5')),
  sv: polotno(na(pr(FX, FY, FW, FH), '#2f6fb5'), na(`M${FX + 22} ${FY}H${FX + 33}V${FY + 20.500}H${FX + FW}V${FY + 31.500}H${FX + 33}V${FY + FH}H${FX + 22}V${FY + 31.500}H${FX}V${FY + 20.500}H${FX + 22}Z`, ZHEL)),
  gr: polotno(polosy(Array.from({ length: 9 }, (_, i) => [i % 2 ? BEL : SIN])), na(pr(FX, FY, (FH * 5) / 9, (FH * 5) / 9), SIN), na(`M${FX + 11.500} ${FY}H${FX + 17.400}V${FY + 11.500}H${FX + 28.900}V${FY + 17.400}H${FX + 17.400}V${FY + 28.900}H${FX + 11.500}V${FY + 17.400}H${FX}V${FY + 11.500}H${FX + 11.500}Z`, BEL)),
  tr: polotno(na(pr(FX, FY, FW, FH), KRAS), na('M58 24A15.500 15.500 0 1 0 58 52A12.400 12.400 0 1 1 58 24Z', BEL), na(zvezda(64, 38, 8, 5, 0.4, -36), BEL)),
  en: polotno(na(pr(FX, FY, FW, FH), '#2f4f9a'), na(diagonal(11), BEL), cvet(diagonal(4.6), KRAS), na(`M${FX + 31} ${FY}H${FX + 47}V${FY + 18}H${FX + FW}V${FY + 34}H${FX + 47}V${FY + FH}H${FX + 31}V${FY + 34}H${FX}V${FY + 18}H${FX + 31}Z`, BEL), na(`M${FX + 34.500} ${FY}H${FX + 43.500}V${FY + 21.500}H${FX + FW}V${FY + 30.500}H${FX + 43.500}V${FY + FH}H${FX + 34.500}V${FY + 30.500}H${FX}V${FY + 21.500}H${FX + 34.500}Z`, KRAS)),
};
const lico = (x, y, k, c, veselo) => { const T = (d) => perenos(d, x, y, k); return [na(T('M-24 -24Q0 -14 24 -24C28 6 18 28 0 32C-18 28 -28 6 -24 -24Z'), c), na(T('M-15 -6Q-9 -13 -3 -6Q-9 -2 -15 -6Z') + T('M15 -6Q9 -13 3 -6Q9 -2 15 -6Z'), CHERN), veselo ? na(T('M-13 6Q0 12 13 6Q9 22 0 22Q-9 22 -13 6Z'), KRAS) : na(T('M-12 20Q0 4 12 20Q0 12 -12 20Z'), SIN)]; };
export const ZNACHKI = {
  ...Object.fromEntries(['kniga', 'pero', 'nota', 'kubok', 'korona', 'shlem', 'bashnya', 'palitra', 'dom', 'kolba', 'zvezda', 'globus', 'molotok', 'yakor', 'myach', 'yabloko', 'gitara', 'gora', 'stetoskop', 'chasy', 'serdce', 'mayak', 'podsolnuh', 'shesteryonka', 'noutbuk', 'shahmaty'].map((id) => [id, { niz: ZNAKI[id], sostav: [], verh: [] }])),
  derevo: { niz: ZNAKI.dub, sostav: [], verh: [] },
  ...Object.fromEntries(['samolyot', 'raketa', 'puanty', 'mikrofon', 'lampochka', 'kalkulyator', 'korabl', 'medved', 'zontik'].map((id) => [id, odno(`p-${id}`)])),
  kino: chasti(na(pr(8, 38, 84, 54, 4), CHERN), na(M('8 38, 92 38, 92 52, 8 52'), BEL), na(M('12 38, 24 38, 18 52, 8 52, 8 47') + M('38 38, 52 38, 46 52, 32 52') + M('66 38, 80 38, 74 52, 60 52'), CHERN), na(M('8 34, 88 10, 92 23, 12 47'), BEL), na(M('22 30, 36 25.600, 34 40, 20 44') + M('50 21.500, 64 17, 62 31.800, 48 36'), CHERN), na(krug(13, 40, 4), ZHEL), na(M('42 60, 64 72, 42 84'), ZHEL)),
  maska: chasti(lico(64, 58, 1.08, SIREN, false), lico(35, 40, 1.12, ZHEL, true)),
  cvetok: chasti(lin('M50 52V94', ZEL2), na(list(50, 84, 30, 7, -32) + list(50, 88, 30, 7, -148), ZEL), cvetik(50, 34, 29, KRAS, 6, ZHEL)),
  more: chasti(na(pr(4, 4, 92, 92, 10), NEBO), na(krug(70, 28, 12), ZHEL), na('M4 58Q15 49 27 58T50 58T73 58T96 58V86Q96 96 86 96H14Q4 96 4 86Z', '#6fb1dc'), lin('M10 72Q20 64 30 72T50 72T70 72T90 72M16 84Q25 77 34 84T52 84T70 84T86 84', BEL), na(M('36 16, 36 44, 16 44'), BEL), na('M14 47H52Q48 57 40 57H24Q16 57 14 47Z', KRAS)),
  reka: chasti(na(pr(4, 4, 92, 92, 10), NEBO), na('M4 44Q26 24 50 40Q74 22 96 42V86Q96 96 86 96H14Q4 96 4 86Z', ZEL), na('M50 40Q60 50 44 58C22 68 26 82 30 96H76C68 82 74 72 62 64C54 58 72 52 58 38Z', SIN), lin('M46 66H56M40 80H56M50 52H56', BEL), na(krug(24, 20, 9), ZHEL)),
  most: chasti(na(pr(4, 4, 92, 92, 10), NEBO), na('M4 76H96V86Q96 96 86 96H14Q4 96 4 86Z', '#6fb1dc'), na(`M4 48H96V84H84V74A13 13 0 0 0 58 74V84H42V74A13 13 0 0 0 16 74V84H4Z`, KAMEN2), na(pr(2, 42, 96, 8, 2), KAMEN), lin('M12 42V30M31 42V30M50 42V30M69 42V30M88 42V30M4 30H96', KOR), lin('M22 90H36M62 90H78', BEL)),
  listok: chasti(listok(18, 84, 88, 21, -48, ZEL), lin('M18 84L8 94', ZEL2), lin('M36 64L38 46M36 64L54 64M52 46L54 28M52 46L70 46', '#3f8a4f')),
  cifry: chasti(na(pr(6, 40, 42, 42, 7), KRAS), na(pr(52, 40, 42, 42, 7), SIN), na(pr(29, 4, 42, 42, 7), ZHEL), slovo('1', 50, 36, 31, BEL), slovo('2', 27, 72, 31, BEL), slovo('3', 73, 72, 31, BEL), lin('M8 92H92', SER2)),
  morze: chasti(na(pr(6, 80, 88, 14, 4), KOR2), na(pr(66, 60, 10, 20, 1) + pr(24, 68, 8, 12, 1), SER2), na(M('14 62, 86 54, 87 61, 15 69'), ZHEL), na(krug(20, 52, 12), CHERN), na(krug(14, 20, 7), KRAS), na(pr(28, 14, 26, 12, 5), KRAS), na(krug(68, 20, 7), KRAS), na(pr(80, 14, 17, 12, 5), KRAS)),
  zerkalo: chasti(na(pr(44, 72, 12, 24, 4), ZHEL), na(oval(50, 40, 34, 38), ZHEL), na(oval(50, 40, 26, 30), GOL), lin('M36 40L52 20M40 54L62 27M52 60L66 42', BEL), na(oval(50, 95, 22, 4), KOR2)),
  pasport: chasti(na(pr(20, 5, 62, 90, 5), '#c0445c'), na(krug(51, 40, 19), ZHEL), lin('M51 21V59M32 40H70M51 21C38 30 38 50 51 59C64 50 64 30 51 21M35 30H67M35 50H67', '#c0445c'), na(pr(34, 70, 34, 6, 2) + pr(40, 81, 22, 5, 2), ZHEL)),
  ...Object.fromEntries(Object.entries(FLAGI).map(([k, v]) => [`flag-${k}`, v])),
};
/** Рисунки, которые стоят в сценах и на значках. */
export const RISUNKI = {
  'z-globus': { shagi: [['', ...ZNAKI.globus]] }, teremok: odinochkoj(ris('skazka:teremok')),
  ...Object.fromEntries(['samolyot', 'raketa', 'puanty', 'mikrofon', 'lampochka', 'kalkulyator'].map((id) => [`p-${id}`, odinochkoj(PREDMETY[id].ris)])),
  'p-korabl': odinochkoj(ris('23:korablik')), 'p-medved': odinochkoj(ris('medved:mordochka')), 'p-zontik': odinochkoj(ris('legkie:zontik')),
};

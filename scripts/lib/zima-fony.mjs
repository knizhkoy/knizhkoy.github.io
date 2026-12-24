// Где играют и соревнуются зимой: картинки 297 × 181 мм для карточек «Зимние забавы» и «Зимние виды спорта».
import { solnce, ves } from './les.mjs';
import { cvet, krug, lin, M, na, oval, perenos, pr, truba } from './poetapno.mjs';
import { bereza, domSneg, elka, fonar, izba, les, shapki, skameyka, snegovik, snezhok, sugroby, zabor, zima } from './pticy-fony.mjs';
import { SPORT } from './sport.mjs';
import { ZABAVY } from './zabavy.mjs';
import { VESHCHI } from './zima-veshchi.mjs';

const [BEL, KRAS, ZHEL, SIN, KOR, SER, NEBO, SNEG, LED, LED2, TEN] = ['#fff', '#e0354a', '#ffcf3d', '#4a86c8', '#8a5a3c', '#9aa6b2', '#d9eefa', '#f6fbff', '#c9e8f8', '#dff3fb', '#d3e4f4'];
export const RISUNKI = { ...VESHCHI, ...ZABAVY, ...SPORT };

/** Где у рисунка снег или лёд: по этой линии он встаёт на землю картинки. */
const NIZ = { sanki: 91.5, ledyanka: 93, vatrushka: 94, snegokat: 92.4, konki: 95, lyzhi: 92.6, snezhki: 94, snegovik: 95, krepost: 95, lopatka: 94.5, kormushka: 95, horovod: 93, snezhinki: 96, shajba: 94.5, gorka: 96, hokkej: 94.5, figurnoe: 95, lyzhnye: 90.6, biatlon: 91.6, dvoebore: 91, begkonki: 92, shorttrek: 95.5, bobslej: 90, sani: 88, skeleton: 87.4, kyorling: 90 };
const st = (id, x, y, r) => [id, x, Number((y - (NIZ[id] ?? 94) * r * 0.01).toFixed(1)), r];

/* ---------- Из чего собраны ---------- */
export const HLOP = (n = 34, niz = 150) => snezhok(n, niz);
/** Гора с белой шапкой: x — вершина, y — вершина, низ всегда у дальнего леса. */
export const gora = (x, y, sh, niz = 140, c = '#a9bfd4') => { const h = niz - y; const k = 0.3; return [na(M(`${x - sh} ${niz}, ${x} ${y}, ${x + sh} ${niz}`), c), na(M(`${x} ${y}, ${x + sh * k} ${y + h * k}, ${x + sh * k * 0.45} ${y + h * k * 1.12}, ${x + sh * 0.04} ${y + h * k * 0.8}, ${x - sh * k * 0.4} ${y + h * k * 1.18}, ${x - sh * k} ${y + h * k}`), BEL)]; };
export const gory = (niz = 140, c) => [gora(40, 34, 74, niz, c), gora(236, 22, 88, niz, c), gora(140, 52, 80, niz, c)];
export const sklon = (y1, y2, c = SNEG) => na(`M-4 ${y1}L301 ${y2}V214H-4Z`, c);
/** Каток во дворе: снег по краям, лёд овалом. */
export const katok = (y, c = LED) => [na(oval(148, y, 146, 22), c), lin(`M40 ${y + 6}H96M190 ${y + 9}H258M120 ${y - 10}H160`, '#8cc4e4')];
/** Лёд стадиона с бортиком: y — верх бортика. */
export const arena = (y, polosa = SIN) => [na(pr(-6, y + 26, 309, 170), LED2), na(pr(-6, y, 309, 27), BEL), na(pr(-6, y + 17, 309, 10), polosa)];
/** Зрители: ряды цветных кружков. */
const CV = ['#ff8fab', '#ffcf3d', '#8cc573', '#4a86c8', '#ff9a3c', '#b89be0', '#e0354a'];
export const zriteli = (y, ryadov = 3, fon = '#4a5a8c') => [cvet(pr(-6, -6, 309, y + 8), fon), Array.from({ length: ryadov }, (_, j) => Array.from({ length: 16 }, (_, i) => { const x = i * 20 - 6 + (j % 2) * 10; const yy = y - (ryadov - 1 - j) * 20; return [na(`M${x - 9} ${yy + 14}V${yy + 2}Q${x - 9} ${yy - 7} ${x} ${yy - 7}Q${x + 9} ${yy - 7} ${x + 9} ${yy + 2}V${yy + 14}Z`, CV[(i * 3 + j * 2) % 7]), na(krug(x, yy - 11, 6.4), '#ffe3cc')]; }))];
/** Флажки на верёвке. */
export const flazhki = (y, dy = 10) => { const t = (x) => y + dy * Math.sin((Math.PI * x) / 297); return [lin(`M-4 ${y}Q148.500 ${y + dy * 2} 301 ${y}`, '#7a8794'), na(Array.from({ length: 12 }, (_, i) => { const x = 8 + i * 25; return i % 3 === 0 ? `M${x} ${t(x).toFixed(1)}H${x + 14}L${x + 7} ${(t(x) + 15).toFixed(1)}Z` : ''; }).join(''), KRAS), na(Array.from({ length: 12 }, (_, i) => { const x = 8 + i * 25; return i % 3 === 1 ? `M${x} ${t(x).toFixed(1)}H${x + 14}L${x + 7} ${(t(x) + 15).toFixed(1)}Z` : ''; }).join(''), ZHEL), na(Array.from({ length: 12 }, (_, i) => { const x = 8 + i * 25; return i % 3 === 2 ? `M${x} ${t(x).toFixed(1)}H${x + 14}L${x + 7} ${(t(x) + 15).toFixed(1)}Z` : ''; }).join(''), SIN)]; };
/** Фонарики на проводе. */
export const ogonki = (y, dy = 12) => [lin(`M-4 ${y}Q148.500 ${y + dy * 2} 301 ${y}`, '#5b616e'), CV.map((c, k) => na(Array.from({ length: 16 }, (_, i) => (i % 7 === k ? oval(8 + i * 19, y + 6 + dy * Math.sin((Math.PI * (8 + i * 19)) / 297), 4, 5.4) : '')).join(''), c))];
/** Лыжня: две линии вдаль. */
export const lyzhnya = (y) => lin(`M-4 ${y}C80 ${y - 4} 200 ${y + 4} 301 ${y - 2}M-4 ${y + 6}C80 ${y + 2} 200 ${y + 10} 301 ${y + 4}`, '#b9d2e6');
/** Ледяной жёлоб: стенка и дно. */
const zhelob = (y1, y2, dno = 158) => [na(`M-4 ${y1}C90 ${y1 + 22} 200 ${y2 + 22} 301 ${y2}V214H-4Z`, '#d9f0fb'), lin(`M-4 ${y1 + 12}C90 ${y1 + 34} 200 ${y2 + 34} 301 ${y2 + 12}`, KRAS), na(`M-4 ${dno}C90 ${dno + 5} 200 ${dno + 5} 301 ${dno}V214H-4Z`, LED), lin(`M20 ${dno + 14}H100M170 ${dno + 16}H270`, '#8cc4e4')];
export const kusty = (vse) => vse.map(([x, y, k]) => elka(x, y, k));
export const koly = (vse, c = KRAS) => vse.map(([x, y]) => [na(pr(x - 1.200, y - 34, 2.400, 34), KOR), na(`M${x + 1.200} ${y - 34}L${x + 17} ${y - 28}L${x + 1.200} ${y - 22}Z`, c)]);
export const snezhki = (x, y, k = 1) => na([[0, 0], [14, 0], [28, 0], [7, -12], [21, -12], [14, -24]].map(([a, b]) => krug(x + a * k, y + (b - 7) * k, 7 * k)).join(''), BEL);
/** Хоккейные ворота. */
export const vorotca = (x, y, w, h) => [lin(Array.from({ length: 6 }, (_, i) => `M${x + ((i + 1) * w) / 7} ${y - h}V${y}`).join('') + Array.from({ length: 4 }, (_, i) => `M${x} ${y - ((i + 1) * h) / 5}H${x + w}`).join(''), '#b4bac2'), na(truba(`${x} ${y}, ${x} ${y - h}`, 2) + truba(`${x + w} ${y}, ${x + w} ${y - h}`, 2) + truba(`${x} ${y - h}, ${x + w} ${y - h}`, 2), KRAS)];
/** Круги для кёрлинга. */
export const dom = (x, y, r) => [na(oval(x, y, r, r * 0.26), SIN), na(oval(x, y, r * 0.66, r * 0.172), BEL), na(oval(x, y, r * 0.32, r * 0.083), KRAS)];

/* ---------- Места ---------- */
export const MESTA = {
  sanki: { niz: [zima(NEBO, 116), elka(30, 148, 1.250), elka(262, 134, 1), snegovik(254, 166, 1.250)], sostav: [st('sanki', 66, 170, 156)] },
  ledyanka: { niz: [ves(NEBO), les(92), na('M-4 96C40 60 100 44 150 44C200 44 256 62 301 92V214H-4Z', SNEG), HLOP(), elka(36, 122, 0.950), elka(268, 118, 1.050), lin('M112 62C96 90 76 120 58 184M186 62C202 90 222 120 240 184', '#b9d2e6')], sostav: [['ledyanka', 206, 44, 44], st('ledyanka', 74, 174, 150)] },
  vatrushka: { niz: [ves('#e4f3fb'), les(86), na('M-4 90C60 58 160 50 301 76V214H-4Z', SNEG), HLOP(), izba(250, 86, 0.700), elka(28, 126, 1), elka(280, 140, 1.150), lin('M196 70C182 96 206 130 236 184M150 62C120 92 84 130 60 184', '#b9d2e6')], sostav: [['vatrushka', 30, 74, 46], st('vatrushka', 74, 176, 150)] },
  snegokat: { niz: [ves('#fdf0dc'), solnce(44, 34, 13), les(118, '#e3cdb0'), sklon(128, 152, SNEG), HLOP(), elka(268, 158, 1.350), elka(232, 140, 0.850), elka(26, 146, 0.900)], sostav: [st('snegokat', 62, 172, 156)], verh: [lin('M8 164H40M2 172H34', '#b9d2e6')] },
  konki: { niz: [ves('#cfdcf4'), domSneg(4, 104, 60, 82, '#f3d3b0', 3, 5), domSneg(236, 104, 62, 68, '#f7c9c2', 3, 4), sugroby(100), HLOP(), elka(212, 118, 0.800), katok(150), ogonki(14)], sostav: [st('konki', 62, 172, 152)] },
  lyzhi: { niz: [zima('#e4f3fb', 122), bereza(22, 15), elka(62, 134, 0.850), elka(250, 142, 1.300), elka(284, 154, 1), lyzhnya(172)], sostav: [st('lyzhi', 70, 172, 154)] },
  snezhki: { niz: [ves(NEBO), domSneg(-8, 112, 66, 88, '#f7dcb4', 3, 5), domSneg(66, 108, 54, 58, '#cfe0c4', 3, 3), sugroby(112), HLOP(), elka(276, 122, 0.900)], sostav: [st('krepost', 186, 154, 106), st('snezhki', 22, 174, 148)] },
  snegovik: { niz: [ves(NEBO), les(116), izba(44, 122, 1.150), sugroby(112), HLOP(), zabor(132), shapki(132), sugroby(150)], sostav: [st('snegovik', 74, 172, 156)] },
  krepost: { niz: [zima('#dff0f4', 118), elka(26, 146, 1.200), elka(270, 140, 1.100)], sostav: [st('krepost', 68, 172, 156)], verh: [snezhki(14, 176, 0.900), snezhki(244, 178, 1)] },
  angel: { niz: [ves('#eaf3fb'), cvet([[20, 60, 9, 5], [34, 74, 9, 5], [22, 92, 9, 5], [38, 106, 9, 5], [26, 124, 9, 5], [42, 138, 9, 5]].map(([x, y, a, b]) => oval(x, y, a * 0.7, b, 20)).join(''), TEN), cvet(krug(268, 30, 12) + krug(250, 160, 9) + krug(30, 24, 10) + krug(276, 110, 7), BEL)], sostav: [['angel', 70, 10, 160]] },
  lopatka: { niz: [ves(NEBO), les(112), sugroby(108), HLOP(), izba(244, 132, 1.500), elka(24, 138, 1.150), na('M150 190C170 170 196 150 224 134H264C246 152 240 170 240 190Z', TEN)], sostav: [st('lopatka', 44, 174, 152)] },
  kormushka: { niz: [zima(NEBO, 118), bereza(26, 17), elka(278, 148, 1.200), skameyka(196, 140, 70)], sostav: [st('kormushka', 60, 172, 156)] },
  horovod: { niz: [ves('#c9d6f2'), domSneg(2, 108, 62, 82, '#f3d3b0', 3, 5), domSneg(232, 108, 64, 70, '#d9c6ea', 3, 4), sugroby(104), HLOP(), ogonki(10, 8)], sostav: [st('horovod', 70, 167, 154)] },
  snezhinki: { niz: [ves('#b9c8ea'), les(112, '#8fa6d0'), sugroby(108, '#e6eefa'), HLOP(60, 170), fonar(44, 150), skameyka(214, 156, 78)], sostav: [st('snezhinki', 72, 174, 158)] },
  shajba: { niz: [ves(NEBO), les(90), domSneg(6, 92, 62, 70, '#f7c9c2', 3, 4), domSneg(228, 92, 66, 78, '#f3d3b0', 3, 5), arena(88, KRAS), HLOP(30, 84), vorotca(214, 134, 56, 34), lin('M20 150H84M200 166H276', '#8cc4e4')], sostav: [st('shajba', 50, 172, 154)] },
  gorka: { niz: [ves(NEBO), domSneg(240, 110, 58, 84, '#cfe0c4', 3, 5), sugroby(110), HLOP(), elka(26, 124, 0.950), fonar(222, 146)], sostav: [st('gorka', 62, 174, 158)] },

  hokkej: { niz: [zriteli(66), arena(72, KRAS), vorotca(206, 136, 74, 46), lin('M16 148H70M180 170H270', '#8cc4e4')], sostav: [st('hokkej', 42, 172, 158)] },
  figurnoe: { niz: [zriteli(66, 3, '#6a5a9c'), arena(72, '#b89be0'), lin('M30 164C90 176 200 176 262 158M46 144H100', '#8cc4e4')], sostav: [st('figurnoe', 72, 172, 158)] },
  lyzhnye: { niz: [zima(NEBO, 116), elka(26, 134, 1), elka(276, 138, 1.150), elka(244, 128, 0.800), lyzhnya(168), koly([[238, 150]])], sostav: [st('lyzhnye', 14, 138, 62), st('lyzhnye', 76, 168, 156)] },
  biatlon: { niz: [zima('#e4f3fb', 116), elka(24, 142, 1.150), elka(278, 138, 1.050), lyzhnya(168)], sostav: [st('biatlon', 66, 170, 156)] },
  gornye: { niz: [ves(NEBO), gory(136), les(132, '#8fb7a8', 26), cvet(pr(-4, 150, 310, 40), '#8fb7a8'), sklon(101, 178), HLOP(), elka(26, 100, 0.850), elka(272, 164, 0.900)], sostav: [['gornye', 60, 6, 152]] },
  snoubord: { niz: [ves(NEBO), solnce(108, 26, 11), gory(132), les(130, '#8fb7a8', 26), cvet(pr(-4, 150, 310, 40), '#8fb7a8'), sklon(128, 174), HLOP(), elka(24, 126, 1.050), elka(274, 160, 0.950)], sostav: [['snoubord', 66, 10, 150]] },
  fristajl: { niz: [ves('#cfe6f7'), gory(150), les(152, '#8fb7a8', 26), sugroby(150), HLOP(), na('M-4 190V122H18C40 126 52 140 66 164L74 190Z', TEN)], sostav: [['fristajl', 74, 2, 152]] },
  tramplin: { niz: [ves(NEBO), les(134, '#a9cbd8'), na('M-4 30H26V44C34 96 70 116 112 120V134H-4Z', SER), lin('M2 132L16 48M34 132L22 62M66 132L42 96', '#5b616e'), na('M-4 134H112C160 138 220 172 301 176V214H-4Z', SNEG), HLOP(), elka(276, 170, 0.800), elka(246, 166, 0.650), koly([[168, 154], [204, 164]])], sostav: [['tramplin', 92, 4, 150]] },
  dvoebore: { niz: [zima('#e4f3fb', 122), elka(268, 146, 1.200), elka(238, 134, 0.800), lyzhnya(172)], sostav: [st('dvoebore', 66, 172, 158)] },
  begkonki: { niz: [zriteli(60, 2), arena(66, '#ff9a3c'), lin('M-4 142H301M-4 178H301', KRAS)], sostav: [st('begkonki', 66, 170, 158)] },
  shorttrek: { niz: [zriteli(60, 2, '#3f7a86'), arena(66, SIN), na([[30, 150], [64, 168], [236, 172], [270, 154]].map(([x, y]) => oval(x, y, 7, 3.400)).join(''), '#444b57')], sostav: [st('shorttrek', 196, 124, 66), st('shorttrek', 46, 172, 154)] },
  bobslej: { niz: [ves(NEBO), les(60), HLOP(30, 60), zhelob(44, 24, 156), flazhki(6, 6)], sostav: [st('bobslej', 58, 160, 178)] },
  sani: { niz: [ves(NEBO), les(64, '#a9cbd8'), HLOP(30, 60), elka(40, 52, 0.700), elka(256, 46, 0.700), zhelob(52, 38, 156)], sostav: [st('sani', 58, 162, 178)] },
  skeleton: { niz: [ves('#e4f3fb'), gory(80), HLOP(30, 60), zhelob(40, 56, 156)], sostav: [st('skeleton', 60, 162, 178)] },
  kyorling: { niz: [zriteli(56, 2, '#5b6b8c'), arena(62, '#45b5b0'), dom(236, 158, 58), lin('M-4 128H301', KRAS)], sostav: [st('kyorling', 34, 170, 158)] },
  skialpinizm: { niz: [ves('#cfe6f7'), gory(150), les(150, '#8fb7a8', 24), sklon(182, 53), HLOP(), elka(270, 72, 0.700), elka(24, 170, 0.800)], sostav: [['skialpinizm', 62, 8, 150]] },

  // поля для игры «Где соревнуются?» и сцены для счёта
  'pole-lyod': { razmer: [281, 84], niz: [zriteli(26, 1), arena(32, SIN), dom(226, 72, 34), lin('M20 74H90M110 68H160', '#8cc4e4')], sostav: [['figurnoe', 60, 14, 58], ['begkonki', 128, 16, 54]] },
  'pole-gora': { razmer: [281, 84], niz: [ves(NEBO), gory(66), les(64, '#8fb7a8', 14), sklon(44, 78), snezhok(30, 80), elka(262, 74, 0.500), elka(20, 48, 0.500)], sostav: [['lyzhnye', 196, 28, 46], ['gornye', 84, 7, 62]] },
  'pole-zhelob': { razmer: [281, 84], niz: [ves('#e4f3fb'), les(22), zhelob(18, 14, 70), flazhki(2, 3)], sostav: [st('bobslej', 104, 74, 74), st('sani', 18, 74, 66), st('skeleton', 196, 74, 66)] },
  'schyot-zima-1': { razmer: [281, 128], niz: [ves(NEBO), les(48), izba(34, 58, 0.650), sugroby(46), snezhok(40, 120), elka(262, 66, 0.700), elka(82, 56, 0.450)], sostav: [st('sanki', 108, 66, 42), st('sanki', 160, 70, 42), st('sanki', 208, 64, 42), st('lyzhi', 14, 98, 44), st('lyzhi', 64, 104, 44), st('konki', 116, 118, 44), st('konki', 160, 108, 44), st('konki', 204, 120, 44), st('konki', 238, 104, 40)] },
  'schyot-zima-2': { razmer: [281, 128], niz: [ves('#e4f3fb'), les(40, '#b5cfd8', 22), sugroby(36), snezhok(40, 120)], sostav: [...[6, 54, 102, 150, 198, 240].map((x, i) => st('konki', x, i % 2 ? 46 : 43, 38)), ...[8, 60, 112, 164, 216].map((x, i) => st('sanki', x, i % 2 ? 86 : 83, 40)), ...[8, 82, 156, 230].map((x, i) => st('snezhki', x, i % 2 ? 124 : 122, 33)), ...[46, 120, 194].map((x, i) => st('lyzhi', x, i % 2 ? 122 : 125, 33))] },
};

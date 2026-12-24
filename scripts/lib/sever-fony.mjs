// Где живут звери Севера: льды, море, тундра зимой и летом. Картинки 297 × 181 мм для карточек «Животные Севера».
import { elkaSneg, solnce, ves } from './les.mjs';
import { ch, cvet, krug, lin, M, na, oval, perenos, pr, truba } from './poetapno.mjs';
import { les, snezhok, sugroby } from './pticy-fony.mjs';
import { PTICY } from './pticy.mjs';
import { SEVER } from './sever.mjs';
import { ris } from './vse-risunki.mjs';
import { gory } from './zima-fony.mjs';

const [BEL, LED, TEN, NEBO, NOCH, MORE, GLUB, VOLNA, ZEL, KOR, KRAS] = ['#fff', '#eef7fc', '#c3dcec', '#d3e9f7', '#4b5f95', '#8cc7e8', '#7cc0e3', '#5b9fd0', '#a9c48a', '#8a6a4a', '#e0354a'];

/** Тот же рисунок другими красками: cveta — {было: стало}. */
const drugoy = (r, cveta, name, kak) => ({ ...r, name, kak: kak ?? r.kak, shagi: r.shagi.map(([t, ...p]) => [t, ...p.flat(9).map((q) => ({ ...q, ...(cveta[q.c] ? { c: cveta[q.c] } : {}), ...(cveta[q.lc] ? { lc: cveta[q.lc] } : {}) }))]) });
/** Без частей, на которые показывает funkciya. */
const bez = (r, kakie) => ({ ...r, shagi: r.shagi.map(([t, ...p]) => [t, ...p.flat(9).filter((q) => !kakie(q))]) });

export const VZROSLYE = {
  medved: ris('medved:belyy'), morzh: ris('krasnaya:morzh'), tyulen: ris('zhivotnye:tyulen'), olen: ris('olen:severnyy'), zayac: ris('zayac:belyak'), kuropatka: PTICY.kuropatka,
  volk: drugoy(ris('volk:stoit'), { '#9aa1ad': '#fff', '#6d7480': '#d5dde6' }, 'Полярный волк'),
  ...SEVER,
};
export const MALYSHI = {
  medvezhonok: drugoy(ris('medved:medvezhonok'), { '#c08350': '#fff', '#f3d8ae': '#e4edf5', '#8f5c35': '#dfe9f3' }, 'Медвежонок'),
  belyok: SEVER.belyok,
  olenyonok: bez(ris('olen:olenyonok'), (q) => q.c === '#fff' && (q.d?.match(/A/g)?.length ?? 0) >= 4),
  volchonok: drugoy(ris('volk:volchonok'), { '#9aa1ad': '#dfe5ec', '#6d7480': '#b3bdc9' }, 'Волчонок'),
  sovyonok: drugoy(ris('legkie:sovyonok'), { '#b89be0': '#b9c1cb' }, 'Совёнок'),
  zaychonok: ris('zayac:zaychik'),
  morzhonok: bez(ris('krasnaya:morzh'), (q) => q.c === '#fff' && q.d?.startsWith('M53 40')),
  belushonok: drugoy(SEVER.beluha, { '#fff': '#8fa3bb', '#dfe9f3': '#73889f' }, 'Китёнок белухи'),
};
export const YUZHNYE = { lev: ris('zhivotnye:lev'), slon: ris('zhivotnye:slon'), zhiraf: ris('zhivotnye:zhiraf'), zebra: ris('zhivotnye:zebra'), obezyana: ris('zhivotnye:obezyana'), krokodil: ris('zhivotnye:krokodil'), begemot: ris('zhivotnye:begemot'), pingvin: ris('legkie:pingvin') };
export const RISUNKI = { ...VZROSLYE, ...MALYSHI, ...YUZHNYE };

/** Где у рисунка земля: по этой линии он встаёт на снег, льдину или траву. */
const NIZ = { medved: 88, morzh: 95, tyulen: 88, olen: 94, volk: 95, pesec: 90.5, ovcebyk: 94, rosomaha: 91, zayac: 95, gornostay: 94, lemming: 91, sova: 93, kuropatka: 95.5, tupik: 96, belyok: 91, lev: 96, slon: 96, zhiraf: 96, zebra: 96, pingvin: 97 };
const st = (id, x, y, r, verh) => [id, x, Number((y - (NIZ[id] ?? 94) * r * 0.01).toFixed(1)), r, ...(verh ? [true] : [])];

/* ---------- Из чего собраны ---------- */
export const volny = (vse, c = BEL) => lin(vse.map(([x, y]) => `M${x} ${y}q5 -4.500 10 0t10 0`).join(''), c);
export const more = (y, c = MORE) => na(pr(-6, y, 309, 214 - y), c);
/** Айсберг: x — середина, y — вода, k — размер. */
export const aisberg = (x, y, k = 1) => { const p = (d) => perenos(d, x, y, k); return [na(p('M-40 0L-30 -26L-18 -20L-6 -46L10 -30L20 -36L38 0Z'), LED), cvet(p('M-6 -46L10 -30L20 -36L38 0H4L-2 -18Z'), TEN), lin(p('M-6 -46L-2 -18L4 0M20 -36L16 -14'), '#9fc2d8')]; };
/** Льдина: x, y — верх слева, w — ширина. */
export const ldina = (x, y, w, h = 13) => [na(`M${x} ${y + 7}L${x + w * 0.05} ${y}H${x + w * 0.93}L${x + w} ${y + 6}L${x + w * 0.94} ${y + 7 + h}H${x + w * 0.04}Z`, TEN), na(`M${x} ${y + 7}L${x + w * 0.05} ${y}H${x + w * 0.93}L${x + w} ${y + 6}Q${x + w * 0.5} ${y + 13} ${x} ${y + 7}Z`, BEL)];
/** Северное сияние: полотнища на ночном небе. */
export const siyanie = [cvet('M-4 60C40 22 70 66 112 34C150 6 180 52 224 26C254 10 280 22 301 14V52C276 58 256 48 226 64C184 88 152 44 114 72C74 100 44 62 -4 96Z', '#7fdcc0'), cvet('M-4 74C40 42 72 84 114 54C152 28 182 70 226 46C256 32 278 42 301 36V52C276 58 256 48 226 64C184 88 152 44 114 72C74 100 44 62 -4 96Z', '#b7a6ec')];
export const zvyozdy = (n = 30, niz = 90) => cvet(Array.from({ length: n }, (_, i) => krug((i * 73 + 17) % 297, (i * 41 + 5) % niz, 0.8 + (i % 3) * 0.35)).join(''), BEL);
/** Кустик ивы на снегу. */
export const kustik = (x, y, k = 1) => [lin(perenos('M0 0C-2 -12 -8 -22 -16 -30M0 0C1 -16 0 -28 -2 -40M0 0C4 -14 10 -22 18 -30M-6 -14C-12 -16 -18 -16 -24 -18M6 -15C12 -17 18 -16 24 -19', x, y, k), KOR), na([[-16, -32], [-2, -42], [18, -32], [-25, -19], [25, -20], [-9, -24], [9, -24]].map(([a, b]) => perenos(oval(a, b, 2, 3.200, 12), x, y, k)).join(''), '#c99a63')];
/** Летняя тундра: холмы, озерко, пушица. */
export const tundra = (y, c = ZEL, c2 = '#b9d29a') => [na(`M-4 ${y}C40 ${y - 16} 90 ${y - 10} 140 ${y}C190 ${y + 10} 240 ${y - 12} 301 ${y - 4}V214H-4Z`, c), na(`M-4 ${y + 30}C60 ${y + 16} 120 ${y + 34} 180 ${y + 28}C230 ${y + 22} 260 ${y + 32} 301 ${y + 24}V214H-4Z`, c2)];
export const ozero = (x, y, a, b) => [na(oval(x, y, a, b), MORE), lin(`M${x - a * 0.5} ${y}h${a * 0.4}M${x + a * 0.1} ${y + b * 0.4}h${a * 0.4}`, BEL)];
export const pushica = (vse) => vse.flatMap(([x, y, k = 1]) => [lin(perenos('M0 0Q-2 -14 -7 -24M0 0Q1 -16 3 -30M0 0Q4 -12 11 -20', x, y, k), '#6f8f4f'), na([[-7, -27], [3, -33], [11, -23]].map(([a, b]) => perenos(krug(a, b, 3.800), x, y, k)).join(''), BEL)]);
const travka = (vse, c = '#5f8f4a') => lin(vse.map(([x, y]) => `M${x - 4} ${y}q-1 -6 -4 -9M${x} ${y}V${y - 12}M${x + 4} ${y}q1 -6 4 -9`).join(''), c);
const yagody = (vse) => na(vse.map(([x, y]) => krug(x, y, 2.200) + krug(x + 6, y + 2, 2.200) + krug(x + 2, y + 5, 2.200)).join(''), KRAS);
/** Чум у края картинки. */
export const chum = (x, y, k = 1) => [lin(perenos('M-6 -62L4 -48M6 -62L-4 -48M0 -64V-50', x, y, k), KOR), na(perenos('M0 -54L32 0H-32Z', x, y, k), '#e2c9a8'), na(perenos('M0 -34L9 0H-9Z', x, y, k), KOR), lin(perenos('M-22 -17Q0 -10 22 -17', x, y, k), KRAS)];
/** Под водой: лёд сверху, лучи, пузыри, водоросли. */
const podVodoy = [ves(GLUB), cvet('M40 0L10 190H70L74 0ZM150 0L130 190H190L186 0ZM240 0L246 190H300L276 0Z', '#90cdea'), na('M-4 -6H92L84 14L58 9L34 18L12 11L-4 16Z', LED), na('M128 -6H301V13L276 20L248 11L214 18L186 9L158 16L138 9Z', LED)];
const puzyri = (vse) => lin(vse.map(([x, y, r = 3]) => krug(x, y, r)).join(''), BEL);
const vodorosli = (vse) => vse.map(([x, h]) => na(truba(`${x} 190, ${x - 6} ${190 - h * 0.35}, ${x + 6} ${190 - h * 0.7}, ${x} ${190 - h}`, 4, 1.600), '#5fae8c'));
const skala = na('M-6 214V70L18 58L40 66L58 92L96 104L112 134L176 146L206 164L222 214Z', '#a9b3bd');
const zimnyayaTundra = (nebo = NEBO, y = 118) => [ves(nebo), gory(y, '#b9cbdc'), sugroby(y - 4), snezhok(34, y)];

/* ---------- Места ---------- */
export const MESTA = {
  medved: { niz: [ves(NEBO), solnce(40, 36, 13), aisberg(66, 96, 1), aisberg(246, 94, 1.150), aisberg(168, 92, 0.600), more(92), ldina(26, 150, 244, 16)], sostav: [st('medved', 66, 163, 160)], verh: [volny([[20, 120], [262, 124], [120, 108], [6, 190], [140, 186], [250, 188]])] },
  morzh: { niz: [ves('#e3eefa'), aisberg(52, 88, 1.150), aisberg(250, 86, 0.900), more(84), ldina(40, 150, 214, 16)], sostav: [st('morzh', 72, 167, 150)], verh: [volny([[14, 112], [258, 110], [30, 140], [262, 138], [10, 188], [256, 186]])] },
  tyulen: { niz: [ves(NEBO), aisberg(232, 92, 1.300), aisberg(30, 90, 0.700), more(88), ldina(34, 150, 230, 16)], sostav: [st('tyulen', 66, 164, 156)], verh: [volny([[14, 116], [254, 122], [18, 142], [190, 100], [8, 188], [252, 188]])] },
  olen: { niz: [ves('#e4f1f7'), gory(108, '#b9c9c4'), tundra(104), ozero(236, 128, 38, 8), pushica([[24, 158, 1.100], [270, 166, 1.200], [46, 172, 0.900]]), travka([[14, 132], [92, 176], [214, 176], [284, 146]])], sostav: [st('olen', 62, 172, 164)] },
  volk: { niz: [ves(NOCH), siyanie, zvyozdy(), na(krug(252, 34, 12), '#fff3c4'), sugroby(112, '#dfe8f5', '#f2f6fc'), kustik(24, 160, 0.900), kustik(272, 154, 0.800)], sostav: [st('volk', 66, 170, 156)] },
  pesec: { niz: [ves('#5a6ca6'), siyanie, zvyozdy(), sugroby(108, '#dfe8f5', '#f2f6fc'), kustik(262, 158, 1)], sostav: [st('pesec', 64, 168, 160)] },
  ovcebyk: { niz: [zimnyayaTundra(NEBO, 116), kustik(20, 156, 0.900), kustik(276, 162, 1)], sostav: [st('ovcebyk', 62, 172, 162)] },
  rosomaha: { niz: [ves(NEBO), les(100, '#9fc0c0', 40), sugroby(106), snezhok(), elkaSneg(30, 142, 1.150), elkaSneg(270, 148, 1.300), elkaSneg(236, 126, 0.700)], sostav: [st('rosomaha', 62, 172, 160)] },
  zayac: { niz: [zimnyayaTundra('#cfe3f5', 118), kustik(44, 160, 1.300), kustik(254, 156, 1.200)], sostav: [st('zayac', 72, 172, 154)] },
  gornostay: { niz: [ves('#cfe3f5'), les(104, '#a9c8d6', 36), sugroby(108), snezhok(), elkaSneg(32, 140, 1.050), kustik(262, 160, 1.200)], sostav: [st('gornostay', 58, 172, 158)] },
  lemming: { niz: [ves('#e4f1f7'), tundra(84, ZEL, '#c3d9a4'), ozero(60, 104, 34, 6), pushica([[262, 136, 1.300], [282, 168, 1.100], [20, 150, 1.200]]), travka([[42, 172], [238, 172], [252, 116], [100, 112]]), yagody([[34, 136], [230, 134], [16, 170]])], sostav: [st('lemming', 70, 174, 152)] },
  narval: { niz: [podVodoy, vodorosli([[24, 46], [42, 30], [270, 52]]), puzyri([[40, 60], [30, 44, 2], [262, 60], [272, 46, 2], [130, 40, 2]])], sostav: [['narval', 52, 24, 178]] },
  beluha: { niz: [podVodoy, vodorosli([[270, 40], [252, 26]]), puzyri([[50, 52], [40, 36, 2], [60, 36, 2], [258, 52]])], sostav: [['beluha', 58, 20, 172]] },
  kosatka: { niz: [ves(NEBO), aisberg(40, 74, 0.900), aisberg(258, 72, 0.800), more(70, GLUB)], sostav: [['kosatka', 56, 18, 172]], verh: [volny([[16, 92], [262, 96], [20, 150], [256, 160], [60, 172], [190, 176]]), puzyri([[34, 118, 2.400], [26, 106, 1.800]])] },
  kit: { niz: [ves('#e3eefa'), solnce(248, 32, 12), aisberg(262, 84, 0.700), more(80, GLUB)], sostav: [['kit', 56, 26, 174]], verh: [volny([[14, 104], [264, 108], [18, 154], [258, 162], [80, 178], [180, 176]])] },
  sova: { niz: [zimnyayaTundra('#cfe3f5', 122), na('M52 190C74 156 110 142 150 142C190 142 226 158 246 190Z', BEL), kustik(30, 158, 0.900), kustik(272, 160, 1)], sostav: [st('sova', 74, 158, 150)] },
  kuropatka: { niz: [zimnyayaTundra(NEBO, 116), kustik(26, 158, 1.200), kustik(268, 150, 1.300), kustik(236, 134, 0.700)], sostav: [st('kuropatka', 66, 172, 158)] },
  tupik: { niz: [ves(NEBO), aisberg(256, 100, 0.700), more(98), skala, na('M40 190C60 164 100 154 150 154C200 154 240 166 262 190Z', '#8f9ba7'), cvet(oval(86, 176, 16, 3) + oval(214, 178, 14, 2.600), '#7f8b97')], sostav: [st('tupik', 72, 162, 154)], verh: [volny([[230, 122], [262, 140], [196, 112]])] },
  gaga: { niz: [ves('#e3eefa'), na('M-4 88C30 70 70 74 104 88V110H-4Z', '#a9b3bd'), na('M190 88C230 72 270 76 303 84V110H190Z', '#b9c3cc'), more(86)], sostav: [['gaga', 66, 14, 158]], verh: [na(`M-6 146${'q8 -8 16 0t16 0'.repeat(10)}V214H-6Z`, GLUB), volny([[20, 116], [250, 118], [30, 166], [120, 172], [220, 168]])] },
  krachka: { niz: [ves(NEBO), aisberg(48, 140, 1), aisberg(240, 138, 0.800), more(136), ldina(96, 156, 120, 9)], sostav: [['krachka', 58, 14, 172]], verh: [volny([[14, 160], [240, 164], [40, 174]])] },
  belyok: { niz: [ves(NEBO), aisberg(50, 90, 1), aisberg(246, 88, 1.100), more(86), na(pr(-6, 134, 309, 80), BEL), lin('M20 150h40M210 158h54M90 176h60', TEN)], sostav: [st('belyok', 68, 170, 160)] },

  // поля для игр: лёд, море, тундра, Север и жаркие страны
  'pole-led': { razmer: [281, 84], niz: [ves(NEBO), aisberg(24, 46, 0.550), aisberg(256, 44, 0.600), more(44), ldina(16, 66, 250, 10)], sostav: [st('medved', 24, 73, 66), st('morzh', 108, 74, 62), st('tyulen', 188, 73, 64)] },
  'pole-more': { razmer: [281, 84], niz: [ves(GLUB), na('M-4 -6H285V8L250 14L210 7L170 13L120 7L74 14L30 8L-4 12Z', LED), puzyri([[92, 30, 2], [182, 26, 2], [270, 30, 2]])], sostav: [['narval', 6, 12, 78], ['kosatka', 102, 14, 76], ['kit', 198, 10, 78]] },
  'pole-tundra': { razmer: [281, 84], niz: [ves(NEBO), gory(46, '#b9cbdc'), sugroby(42), snezhok(30, 60), kustik(100, 70, 0.500), kustik(270, 66, 0.500)], sostav: [st('ovcebyk', 12, 78, 72), st('olen', 108, 78, 72), st('pesec', 200, 78, 62)] },
  'pole-sever': { razmer: [281, 84], niz: [ves(NEBO), aisberg(30, 40, 0.500), aisberg(238, 40, 0.550), more(38), na(pr(-6, 58, 293, 40), BEL), lin('M20 70h30M130 74h40', TEN)], sostav: [st('medved', 14, 76, 68), st('olen', 104, 78, 74), st('sova', 200, 78, 66)] },
  'pole-yug': { razmer: [281, 84], niz: [ves('#ffeec2'), solnce(142, 16, 9), na('M-4 50C60 40 150 44 285 48V90H-4Z', '#f3cf7f'), [[86, 62], [262, 58]].map(([x, y]) => [na(truba(`${x} ${y}, ${x + 3} ${y - 22}, ${x} ${y - 38}`, 3, 2), '#a9764b'), na([[-170, 22], [-130, 18], [-50, 18], [-10, 22]].map(([u, d]) => perenos(`M0 0Q${d * 0.5} -7 ${d} 2Q${d * 0.5} 3 0 0Z`, x, y - 38, 1, u)).join(''), '#6fae5f')])], sostav: [st('lev', 8, 78, 66), st('slon', 104, 78, 68), st('zhiraf', 188, 80, 74)] },
  'schyot-led': { razmer: [281, 128], niz: [ves(NEBO), aisberg(40, 36, 0.600), aisberg(146, 34, 0.500), aisberg(250, 36, 0.650), more(34), ldina(8, 60, 124, 7), ldina(150, 60, 124, 7), ldina(30, 112, 222, 8)], sostav: [st('medved', 12, 66, 52), st('medved', 70, 66, 52), st('morzh', 160, 67, 46), st('morzh', 214, 67, 46), st('tyulen', 36, 118, 46), st('tyulen', 82, 118, 46), st('belyok', 130, 118, 38), st('belyok', 170, 118, 38), st('belyok', 210, 118, 38)] },
  'schyot-tundra': { razmer: [281, 128], niz: [ves(NEBO), gory(44, '#b9cbdc'), sugroby(40), snezhok(30, 60), kustik(272, 84, 0.500)], sostav: [st('olen', 10, 72, 52), st('olen', 62, 78, 52), st('olen', 214, 74, 52), st('ovcebyk', 118, 72, 46), st('ovcebyk', 166, 78, 46), ...[6, 52, 98, 144].map((x, i) => st('pesec', x, i % 2 ? 124 : 120, 40)), ...[186, 218, 248].map((x, i) => st('sova', x, i % 2 ? 124 : 121, 36))] },
};

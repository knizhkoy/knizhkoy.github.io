// Картинки к «Семейным традициям»: семья за разными делами. Поле листа 297 × 181 мм, у сцен со страницы «Моя семья» — 297 × 210.
import { derevo, elka, grib, oblaka, solnce, trava, ves } from './les.mjs';
import { ch, cvetik, G, krug, lin, list, M, na, oval, pr, serdce, truba, volna, zvezda } from './poetapno.mjs';
import { cvety, kartina, komnata, luzhayka, okno, SCENY } from './risuem-semya.mjs';

const [BEL, KRAS, ROZ, ROZ2, ZHEL, ORANZH, ZEL, ZEL2, GOL, SIN, SIREN, NEBO, KOR, KOR2, DEREVO, SER, SER2, KREM, NOCH] = ['#fff', '#e0354a', '#ff8fab', '#ffd9e2', '#ffcf3d', '#ffb52e', '#8cc573', '#5f9f6a', '#bfe3f7', '#4a86c8', '#b89be0', '#dff0fb', '#8a5a3c', '#a9764b', '#e3b98a', '#d3dae1', '#8d98a6', '#fff8ec', '#4a5a8c'];

/* ---------- Люди: из тех же частей, что в сборщике «Моей семьи» ---------- */
const chel = (telo, volosy, cv, odezhda, co, dop = []) => ({ telo, volosy, cv, odezhda, co, dop });
const [CHYORN, KASHTAN, RUS, SVET, SED] = ['#3a3336', '#7a4a2b', '#b07c43', '#f2cc6b', '#dfe5ea'];
const PAPA = chel('m', 'nabok', '#5c3a28', 'rubashka', SIN);
const MAMA = chel('zh', 'dlinnye', KASHTAN, 'plate', SIREN);
const MAMA2 = chel('zh', 'hvost', KASHTAN, 'fartuk', '#b89be0');
const SYN = chel('d', 'vihry', RUS, 'futbolka', '#ffd84d');
const DOCHKA = chel('d', 'hvostiki', KASHTAN, 'plate', ROZ);
const BABUSHKA = chel('zh', 'puchok', SED, 'fartuk', '#ff8a75', ['ochki']);
const BABUSHKA2 = chel('zh', 'puchok', SED, 'plate', '#4fb3a5', ['ochki']);
const DEDUSHKA = chel('m', 'lysina', SED, 'zhilet', KOR2, ['usy']);
const DEDUSHKA2 = chel('m', 'nabok', SED, 'zhilet', '#7a9a5b', ['kepka', 'usy']);

/* ---------- Мелочи ---------- */
/** Стол во всю ширину со скатертью: верхний край y. */
const stol = (y, c = KREM, kayma = KRAS) => [na(`M-4 ${y}H303V188H-4Z`, c), lin(`M-4 ${y + 7}H303`, kayma), ch(Array.from({ length: 17 }, (_, i) => krug(6 + i * 18, y + 17 + (i % 2) * 7, 2.2)).join(''), kayma)];
const chashka = (x, y, c) => [na(`M${x - 7} ${y - 10}H${x + 7}C${x + 7} ${y - 3} ${x + 4} ${y} ${x} ${y}C${x - 4} ${y} ${x - 7} ${y - 3} ${x - 7} ${y - 10}Z`, c), lin(`M${x + 6.5} ${y - 8}C${x + 12} ${y - 9} ${x + 11} ${y - 3} ${x + 4.5} ${y - 3}`)];
const tarelka = (x, y, r, c = BEL) => [na(oval(x, y, r, r * 0.3), c), na(oval(x, y - 0.4, r * 0.68, r * 0.19), GOL)];
const par = (x, y) => lin(`M${x} ${y}q-5 -5 0 -10t0 -10`, SER2);
const flazhki = (y, dy = 14, cveta = [KRAS, ZHEL, SIN, ZEL]) => { const g = (x) => y + dy * Math.sin((Math.PI * x) / 297); return [lin(`M-4 ${y}Q148.5 ${y + dy * 2} 301 ${y}`, SER2), cveta.map((c, k) => na(Array.from({ length: 12 }, (_, i) => { const x = 6 + i * 25; return i % 4 === k ? `M${x} ${g(x).toFixed(1)}H${x + 17}L${x + 8.5} ${(g(x + 8) + 17).toFixed(1)}Z` : ''; }).join(''), c))]; };
const sharik = (x, y, r, c, niz) => [lin(`M${x} ${y + r * 1.2}Q${x - 5} ${(y + niz) / 2} ${x + 2} ${niz}`, SER2), na(oval(x, y, r, r * 1.16), c), na(`M${x - 2.4} ${y + r * 1.3}L${x} ${y + r * 1.12}L${x + 2.4} ${y + r * 1.3}Z`, c)];
const kolpak = (x, y, c, c2) => [na(M(`${x - 12} ${y}, ${x} ${y - 28}, ${x + 12} ${y}`), c), lin(`M${x - 8} ${y - 9}H${x + 8}M${x - 4.5} ${y - 18}H${x + 4.5}`, c2), na(krug(x, y - 29, 3.4), c2)];
const yaico = (x, y, c, uzor, k = 1) => [na(`M${x} ${y - 13 * k}C${x + 7 * k} ${y - 13 * k} ${x + 9 * k} ${y - 3 * k} ${x + 8.4 * k} ${y}C${x + 7.6 * k} ${y + 6 * k} ${x - 7.6 * k} ${y + 6 * k} ${x - 8.4 * k} ${y}C${x - 9 * k} ${y - 3 * k} ${x - 7 * k} ${y - 13 * k} ${x} ${y - 13 * k}Z`, c), uzor(x, y - 2 * k, k)];
const uzTochki = (x, y, k) => ch(krug(x - 3.6 * k, y - 2 * k, 1.1 * k) + krug(x + 3.6 * k, y - 2 * k, 1.1 * k) + krug(x, y + 2 * k, 1.1 * k) + krug(x, y - 6 * k, 1.1 * k), BEL);
const uzVolna = (x, y, k) => lin(`M${x - 7.6 * k} ${y}q${2.5 * k} ${-4 * k} ${5 * k} 0t${5 * k} 0t${5 * k} 0`, BEL);
const uzCvet = (x, y, k) => cvetik(x, y, 4 * k, BEL, 5, ZHEL);
const svecha = (x, y, h, c) => [na(pr(x - 1.6, y - h, 3.2, h, 0.6), c), na(`M${x} ${y - h - 7}C${x + 3.4} ${y - h - 3} ${x + 2} ${y - h} ${x} ${y - h}C${x - 2} ${y - h} ${x - 3.4} ${y - h - 3} ${x} ${y - h - 7}Z`, ORANZH)];
const kniga = (x, y, w, h, c) => [na(`M${x} ${y}C${x - w * 0.16} ${y - h * 0.16} ${x - w * 0.36} ${y - h * 0.16} ${x - w / 2} ${y - h * 0.06}V${y + h}C${x - w * 0.36} ${y + h * 0.88} ${x - w * 0.16} ${y + h * 0.88} ${x} ${y + h * 1.06}C${x + w * 0.16} ${y + h * 0.88} ${x + w * 0.36} ${y + h * 0.88} ${x + w / 2} ${y + h}V${y - h * 0.06}C${x + w * 0.36} ${y - h * 0.16} ${x + w * 0.16} ${y - h * 0.16} ${x} ${y}Z`, c)];
const shtory = (x, y, w, c) => na(`M${x - 6} ${y - 6}H${x + 14}C${x + 14} ${y + 20} ${x + 6} ${y + 40} ${x - 6} ${y + 52}ZM${x + w + 6} ${y - 6}H${x + w - 14}C${x + w - 14} ${y + 20} ${x + w - 6} ${y + 40} ${x + w + 6} ${y + 52}Z`, c);
const kruzhkiZvyozd = (vse, c = '#ffe9a8') => ch(vse.map(([x, y, r = 1.6]) => krug(x, y, r)).join(''), c);
const pelmen = (x, y, k = 1) => [na(`M${x - 8 * k} ${y}C${x - 8 * k} ${y - 9 * k} ${x + 8 * k} ${y - 9 * k} ${x + 8 * k} ${y}C${x + 5 * k} ${y + 4 * k} ${x - 5 * k} ${y + 4 * k} ${x - 8 * k} ${y}Z`, '#fff1cf'), lin(`M${x - 4.6 * k} ${y - 0.5 * k}Q${x} ${y - 4 * k} ${x + 4.6 * k} ${y - 0.5 * k}`)];
const udochka = (x, y, x2, y2, niz) => [na(truba(`${x} ${y}, ${(x + x2) / 2 - 3} ${(y + y2) / 2 - 6}, ${x2} ${y2}`, 1.7, 0.6), KOR), lin(`M${x2} ${y2}V${niz}`, SER2), na(krug(x2, niz, 2.8), KRAS)];
const korzinka = (x, y, k = 1, vnutri = []) => [lin(`M${x - 13 * k} ${y}C${x - 13 * k} ${y - 26 * k} ${x + 13 * k} ${y - 26 * k} ${x + 13 * k} ${y}`, KOR), vnutri, na(`M${x - 16 * k} ${y}H${x + 16 * k}L${x + 11.5 * k} ${y + 17 * k}H${x - 11.5 * k}Z`, '#d9a05b'), lin(`M${x - 14.5 * k} ${y + 6 * k}H${x + 14.5 * k}M${x - 13 * k} ${y + 11.5 * k}H${x + 13 * k}M${x - 7 * k} ${y}V${y + 17 * k}M${x} ${y}V${y + 17 * k}M${x + 7 * k} ${y}V${y + 17 * k}`, KOR)];
const romashka = (x, y, r) => cvetik(x, y, r, BEL, 8, ZHEL);
const buket = (x, y, k = 1) => [lin(`M${x} ${y}L${x - 7 * k} ${y - 14 * k}M${x} ${y}L${x} ${y - 16 * k}M${x} ${y}L${x + 7 * k} ${y - 14 * k}`, ZEL2), romashka(x - 8 * k, y - 16 * k, 6 * k), romashka(x + 8 * k, y - 16 * k, 6 * k), romashka(x, y - 21 * k, 6.6 * k)];
const polka = (x, y, w, chto) => [chto.map(([dx, kw, kh, c]) => na(pr(x + dx, y - kh, kw, kh, 0.8), c)), na(pr(x, y, w, 5, 1), DEREVO)];
const KNIGI = [[4, 8, 24, KRAS], [13, 7, 28, SIN], [21, 9, 22, ZHEL], [32, 7, 26, ZEL], [40, 8, 24, SIREN]];
const BANKI = [[6, 13, 20, '#ff9d8f'], [24, 13, 17, ZHEL], [42, 13, 22, ZEL], [60, 12, 18, SIREN]];

const SEMYA = (id) => ({ ...SCENY[id], razmer: [297, 210] });
/** Где стоят ноги. */
const NIZ = 170;

/** Лица над столом, поэтому люди «сидят»: ноги закрыты скатертью. */
export const TRADICII = {
  chaepitie: SEMYA('stol'), progulka: SEMYA('park'), 'novyy-god': SEMYA('yolka'), dacha: SEMYA('dacha'), more: SEMYA('more'), pohod: SEMYA('pohod'),

  uzhin: {
    niz: [komnata('#fdeadb', 140), okno(112, 8, 74, 50, NOCH, [na(krug(132, 26, 7), '#ffe9a8'), kruzhkiZvyozd([[158, 22], [170, 40], [146, 42]])]), shtory(112, 8, 74, ROZ), kartina(20, 14, 38, 30, KRAS), polka(226, 40, 60, [[4, 12, 18, '#ff9d8f'], [20, 12, 15, ZHEL], [38, 12, 20, ZEL]]), lin('M148 -4V8', SER2)],
    sostav: [], lyudi: [[PAPA, 40, 196, 160], [SYN, 98, 192, 122], [MAMA, 206, 196, 156], [DOCHKA, 262, 192, 120]],
    verh: [stol(136), tarelka(40, 152, 17), tarelka(98, 152, 15), tarelka(206, 152, 17), tarelka(262, 152, 15), na(oval(40, 149, 9, 3) + oval(98, 149, 8, 2.8) + oval(206, 149, 9, 3) + oval(262, 149, 8, 2.8), ORANZH), par(146, 100), par(158, 96), na('M130 116H174V134Q174 144 164 144H140Q130 144 130 134Z', KRAS), na(oval(152, 116, 22, 5), ORANZH), na(pr(121, 120, 10, 6, 3) + pr(173, 120, 10, 6, 3), KRAS), na(oval(236, 146, 13, 4), '#f3cf97'), na(oval(231, 142, 7, 4) + oval(242, 142, 7, 4), '#c98a4f')],
  },
  skazka: {
    niz: [komnata('#dfe3f6', 146), okno(22, 12, 62, 54, NOCH, [na('M62 22C52 24 50 38 58 44C48 46 40 38 42 29C44 23 53 18 62 22Z', '#ffe9a8'), kruzhkiZvyozd([[34, 26], [72, 32], [70, 52], [34, 52]])]), shtory(22, 12, 62, SIREN), polka(206, 44, 76, KNIGI.concat([[56, 12, 15, ROZ]])), na(pr(104, 84, 12, 74, 3), KOR2), na(pr(116, 92, 92, 40, 8), BEL)],
    sostav: [], lyudi: [[MAMA, 74, 176, 152], [DOCHKA, 150, 171, 102]],
    verh: [na('M106 128C140 118 200 118 282 130V166H106Z', '#8fc1ea'), na('M106 128C140 118 200 118 282 130V141C200 129 140 129 106 139Z', BEL), ch([[130, 150], [156, 154], [182, 149], [208, 155], [234, 150], [260, 156]].map(([x, y]) => zvezda(x, y, 5)).join(''), '#ffe9a8'), na(pr(102, 156, 184, 14, 3), KOR2), na(pr(278, 104, 10, 66, 3), KOR2), na(pr(108, 168, 8, 10) + pr(272, 168, 8, 10), KOR2), kniga(92, 108, 44, 24, '#fffdf5'), lin('M77 114H88M77 120H88M97 114H108M97 120H108', SER2), na(krug(71, 122, 4.6) + krug(113, 122, 4.6), '#ffdcc0')],
  },
  pelmeni: {
    niz: [komnata('#fff1d6', 140), okno(112, 8, 74, 48, NEBO, [oblaka([[142, 32, 0.9]])]), shtory(112, 8, 74, '#ffd9a8'), polka(18, 46, 76, BANKI), lin('M224 20H288M234 20V32M254 20V30M274 20V32', SER2), na(krug(234, 38, 7) + pr(250, 30, 8, 17, 3) + krug(274, 38, 7), SER)],
    sostav: [], lyudi: [[BABUSHKA, 50, 196, 156], [SYN, 116, 192, 122], [MAMA2, 184, 196, 156], [DOCHKA, 250, 192, 120]],
    verh: [na('M-4 138H303V188H-4Z', DEREVO), lin('M-4 146H303', KOR2), na(oval(148, 162, 52, 13), BEL), [[116, 158], [138, 156], [160, 156], [181, 159], [127, 168], [149, 170], [171, 168]].map(([x, y]) => pelmen(x, y)), na(oval(50, 158, 28, 8), '#fff6e0'), na(pr(26, 146, 48, 7, 3.5), '#d9a05b'), na(pr(18, 147.5, 9, 4, 2) + pr(73, 147.5, 9, 4, 2), KOR), na('M226 146H274Q272 168 250 168Q228 168 226 146Z', SIN), na(oval(250, 146, 24, 6), '#e8a08a')],
  },
  igry: {
    niz: [komnata('#e6f0fb', 140), kartina(24, 14, 46, 36, KRAS), polka(210, 44, 74, KNIGI), lin('M148 -4V12', SER2), na('M124 32L136 12H160L172 32Z', ZHEL)],
    sostav: [], lyudi: [[PAPA, 38, 196, 158], [DOCHKA, 102, 192, 122], [SYN, 194, 192, 122], [BABUSHKA2, 258, 196, 154]],
    verh: [na('M-4 136H303V188H-4Z', DEREVO), lin('M-4 144H303', KOR2), na(M('92 146, 204 146, 222 176, 74 176'), '#fffdf5'), lin('M101 172C96 160 118 166 118 158C118 150 140 152 140 160C140 170 164 172 166 162C168 152 186 150 194 158C200 166 196 172 206 172', KOR2), [[101, 171, KRAS], [116, 160, ZHEL], [128, 152.5, SIN], [140, 161, ZEL], [153, 169.5, KRAS], [166, 162, ZHEL], [180, 153, SIN], [194, 158.5, ZEL], [205, 171, KRAS]].map(([x, y, c]) => na(krug(x, y, 4.6), c)), na(M('112 156, 116 143, 120 156') + krug(116, 142, 3.4), KRAS), na(M('176 149, 180 136, 184 149') + krug(180, 135, 3.4), SIN), na(pr(226, 154, 15, 15, 3), BEL), ch(krug(229.6, 157.6, 1.4) + krug(233.5, 161.5, 1.4) + krug(237.4, 165.4, 1.4)), na(pr(28, 152, 20, 26, 2), ROZ2), na(serdce(38, 165, 11), KRAS), chashka(262, 160, GOL)],
  },
  kino: {
    ...SEMYA('doma'),
    verh: [...SCENY.doma.verh, na('M130 160H168L163 186H135Z', KRAS), na('M137 160H143L144.5 186H140ZM149 160H155L153.5 186H148.5ZM161 160H168L163 186H157.5Z', BEL), na([[133, 157], [141, 153], [149, 151], [157, 153], [165, 157], [145, 158], [154, 158]].map(([x, y]) => krug(x, y, 5.4)).join(''), '#fff3c4')],
    sostav: SCENY.doma.sostav.filter(([k]) => k !== 'spit').concat([['spit', 206, 134, 56, true]]),
  },
  'den-rozhdeniya': {
    niz: [komnata('#fff0f3', 140), flazhki(6), okno(118, 34, 62, 44, NEBO, [oblaka([[142, 56, 0.8]])]), sharik(18, 48, 11, KRAS, 130), sharik(80, 58, 10, ZHEL, 130), sharik(279, 48, 11, SIN, 130), sharik(216, 58, 10, ZEL, 130)],
    sostav: [], lyudi: [[MAMA, 48, 196, 156], [DOCHKA, 110, 192, 118], [SYN, 188, 192, 122], [PAPA, 250, 196, 160]],
    verh: [kolpak(110, 90, SIREN, ZHEL), kolpak(188, 86, KRAS, ZHEL), kolpak(48, 53, SIN, BEL), stol(138, KREM, ROZ), na(oval(149, 162, 40, 8), GOL), na(pr(119, 138, 60, 23, 4), ROZ), na('M119 142Q119 136 125 136H173Q179 136 179 142V146Q174 152 169 146Q164 152 159 146Q154 152 149 146Q144 152 139 146Q134 152 129 146Q124 152 119 146Z', BEL), [[129, KRAS], [139, ZHEL], [149, SIN], [159, ZEL], [169, SIREN]].map(([x, c]) => svecha(x, 137, 12, c)), na(pr(18, 146, 30, 24, 2), ZEL), na(pr(30, 146, 6, 24), KRAS), na(oval(27, 143, 6, 3.6, 20) + oval(39, 143, 6, 3.6, -20), KRAS), chashka(84, 164, ZHEL), chashka(214, 164, ZHEL), na(pr(252, 150, 28, 20, 2), SIREN), na(pr(263, 150, 6, 20), ZHEL), na(oval(260, 147, 6, 3.6, 20) + oval(272, 147, 6, 3.6, -20), ZHEL)],
  },
  maslenica: {
    niz: [komnata('#fff1d6', 140), okno(112, 8, 74, 50, GOL, [na('M112 58V44Q130 34 149 42T186 40V58Z', BEL), kruzhkiZvyozd([[126, 20], [146, 28], [168, 18], [174, 34], [134, 36]], BEL)]), shtory(112, 8, 74, KRAS), polka(18, 46, 76, BANKI), na(krug(256, 34, 17), ZHEL), lin(Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `M${(256 + 20 * Math.cos(a)).toFixed(1)} ${(34 + 20 * Math.sin(a)).toFixed(1)}L${(256 + 27 * Math.cos(a)).toFixed(1)} ${(34 + 27 * Math.sin(a)).toFixed(1)}`; }).join(''), ORANZH), ch(krug(250, 31, 2) + krug(262, 31, 2)), lin('M249 39Q256 45 263 39')],
    sostav: [['samovar', 122, 84, 62, true]], lyudi: [[BABUSHKA, 50, 196, 156], [DOCHKA, 104, 194, 114], [SYN, 206, 194, 116], [DEDUSHKA, 262, 196, 158]],
    verh: [stol(140), na(oval(54, 168, 32, 7), GOL), [162, 158, 154, 150].map((y) => na(oval(54, y, 26, 6), '#f2b95c')), na(oval(54, 149, 19, 3.8), '#ffd98a'), na(pr(49, 143, 10, 6, 1), '#fff3b0'), na('M88 158H108Q107 172 98 172Q89 172 88 158Z', BEL), na(oval(98, 158, 10, 3), KRAS), na('M196 158H218Q217 173 207 173Q197 173 196 158Z', SIN), na(oval(207, 158, 11, 3.2), '#fffdf5'), chashka(238, 168, ZHEL), chashka(268, 166, ROZ2)],
  },
  pasha: {
    niz: [komnata('#eaf5df', 140), okno(112, 8, 74, 50, NEBO, [solnce(168, 24, 6), oblaka([[134, 34, 0.8]])]), shtory(112, 8, 74, ZHEL), kartina(22, 14, 42, 34, ROZ), polka(224, 44, 62, KNIGI.slice(0, 3)), lin('M268 44V30M276 44V26M284 44V32', ZEL2), na(krug(268, 27, 4) + krug(276, 23, 4) + krug(284, 29, 4), ZHEL)],
    sostav: [], lyudi: [[MAMA2, 46, 196, 156], [SYN, 106, 192, 122], [DOCHKA, 190, 192, 122], [BABUSHKA, 252, 196, 154]],
    verh: [stol(138, KREM, ZEL2), na('M133 152H165V131H133Z', '#e8a85c'), na('M129 133C127 118 171 118 169 133C171 140 163 141 161 136C158 142 152 142 149 136C146 142 140 142 137 136C135 141 127 140 129 133Z', BEL), ch(krug(138, 127, 1.4) + krug(146, 124, 1.4) + krug(155, 126, 1.4) + krug(162, 129, 1.4), KRAS), ch(krug(142, 130, 1.4) + krug(150, 128.5, 1.4) + krug(158, 131.5, 1.4), SIN), na(oval(149, 156, 25, 5), GOL), [[36, 164, KRAS, uzTochki], [56, 166, SIN, uzVolna], [76, 164, ZHEL, uzCvet], [212, 164, ZEL, uzTochki], [232, 166, SIREN, uzCvet], [252, 164, ORANZH, uzVolna]].map(([x, y, c, u]) => yaico(x, y, c, u, 1.05)), na('M98 150H114Q114 168 106 168Q98 168 98 150Z', BEL), na(oval(106, 150, 8, 2.6), KRAS), na('M182 150H198Q198 168 190 168Q182 168 182 150Z', BEL), na(oval(190, 150, 8, 2.6), SIN), na(truba('112 148, 124 132', 1.2), KOR), na(truba('196 148, 208 132', 1.2), KOR), na(oval(125, 130, 2.4, 4.4, 38), KRAS), na(oval(209, 130, 2.4, 4.4, 38), SIN)],
  },
  'den-pobedy': {
    niz: [ves('#46558a'), kruzhkiZvyozd([[20, 60], [60, 20], [150, 14], [118, 62], [278, 70], [226, 20], [186, 66]]), [[52, 46, KRAS], [148, 40, ZHEL], [244, 48, ZEL]].map(([x, y, c]) => [lin(Array.from({ length: 14 }, (_, i) => { const a = (i * Math.PI) / 7; return `M${(x + 9 * Math.cos(a)).toFixed(1)} ${(y + 9 * Math.sin(a)).toFixed(1)}L${(x + 26 * Math.cos(a)).toFixed(1)} ${(y + 26 * Math.sin(a)).toFixed(1)}`; }).join(''), c), ch(Array.from({ length: 14 }, (_, i) => { const a = (i * Math.PI) / 7; return krug(x + 31 * Math.cos(a), y + 31 * Math.sin(a), 2); }).join(''), c)]), na([[-4, 34, 74], [34, 30, 58], [68, 30, 80], [106, 34, 52], [150, 30, 66], [186, 36, 84], [226, 32, 60], [262, 40, 76]].map(([x, w, h]) => pr(x, 150 - h, w, h)).join(''), '#33406b'), ch([[8, 92], [18, 104], [42, 104], [76, 84], [88, 98], [76, 112], [116, 110], [158, 96], [170, 110], [196, 80], [208, 94], [196, 108], [236, 102], [246, 114], [272, 88], [286, 102]].map(([x, y]) => pr(x, y, 5, 6)).join(''), '#ffe9a8'), na('M-4 146H303V188H-4Z', '#6d7ba8')],
    sostav: [], lyudi: [[MAMA, 44, NIZ, 134], [DEDUSHKA, 112, NIZ, 134], [SYN, 172, NIZ, 104], [PAPA, 236, NIZ, 138]],
    verh: [na(M('97 91, 102 89, 104 99, 99 101') , ORANZH), na(krug(101, 104, 4), ZHEL), na(zvezda(101, 104, 3), KRAS), buket(196, 112, 0.9), na(krug(196, 113, 3.6), '#ffdcc0')],
  },
  'zavtrak-mame': {
    niz: [komnata('#fdeef2', 146), okno(24, 12, 60, 50, NEBO, [solnce(66, 28, 6), oblaka([[46, 44, 0.7]])]), shtory(24, 12, 60, ZHEL), kartina(214, 14, 48, 36, KRAS), na(oval(150, 168, 128, 12), '#cfe6f6')],
    sostav: [], lyudi: [[MAMA, 224, NIZ + 2, 142], [PAPA, 56, NIZ + 2, 144], [DOCHKA, 126, NIZ + 2, 110]],
    verh: [na(pr(94, 118, 68, 6, 3), KOR2), chashka(108, 118, BEL), na(oval(132, 116, 13, 3.6), BEL), na(oval(132, 113, 10, 3.4), '#f2b95c'), na(krug(132, 111.5, 3), KRAS), na('M147 104H157L155 118H149Z', GOL), lin('M152 104V94', ZEL2), na('M146 88C146 82 149 86 152 80C155 86 158 82 158 88C158 95 146 95 146 88Z', KRAS), na(krug(96, 123, 4.4) + krug(160, 123, 4.4), '#ffdcc0'), na(serdce(186, 60, 13), KRAS), na(serdce(170, 46, 8), ROZ)],
  },
  'den-semi': {
    niz: [ves(NEBO), solnce(150, 28, 13), oblaka([[60, 28, 1.4], [232, 24, 1.2]]), derevo(18, 112, 1.3, '#a8d39c'), derevo(280, 112, 1.4, '#a8d39c'), luzhayka(112), [[70, 122], [86, 116], [150, 118], [196, 116], [214, 124], [40, 124], [250, 122]].map(([x, y]) => romashka(x, y, 3.4))],
    sostav: [], lyudi: [[PAPA, 60, NIZ - 4, 142], [DOCHKA, 124, NIZ, 108], [MAMA, 188, NIZ - 4, 138], [SYN, 246, NIZ, 108]],
    verh: [buket(152, 122, 1), na(krug(152, 123, 3.8), '#ffdcc0'), [[14, 158], [34, 170], [92, 172], [152, 166], [168, 176], [216, 174], [276, 170], [290, 156]].map(([x, y]) => [lin(`M${x} ${y}V${y + 10}`, ZEL2), romashka(x, y, 6)])],
  },
  rybalka: {
    niz: [ves(NEBO), solnce(44, 28, 11), oblaka([[110, 24, 1.3], [210, 20, 1]]), [[196, 78, 0.9], [220, 76, 1.1], [246, 78, 0.8], [274, 77, 1]].map(([x, y, k]) => elka(x, y, k, '#8bbd8f')), na('M-4 86C80 80 170 90 303 82V100H-4Z', '#a9d08e'), na('M-4 94H303V188H-4Z', '#7fbfe6'), lin(volna(112, 170, 3, 40, 3) + volna(134, 186, 3, 34, 3) + volna(158, 200, 2, 40, 3), BEL)],
    sostav: [], lyudi: [[DEDUSHKA2, 48, NIZ - 8, 138], [SYN, 130, NIZ + 2, 100]],
    verh: [na('M-4 158C50 148 120 150 160 160C176 164 172 176 158 188H-4Z', '#a9d08e'), udochka(75, 112, 190, 14, 118), udochka(162, 126, 254, 74, 142), na(krug(76, 112, 4.4) + krug(163, 126, 3.8), '#ffdcc0'), na('M14 152H38L35 174H17Z', SER), na(oval(26, 152, 12, 3.4), GOL), lin('M14 152C14 138 38 138 38 152'), lin('M170 176V152M176 178V146M182 180V156', ZEL2), na(oval(176, 148, 2.2, 6), KOR), na('M224 160C232 152 244 152 250 160L258 154V170L250 164C244 170 232 170 224 160Z', ORANZH), ch(krug(231, 159, 1.3))],
  },
  derevo: {
    niz: [ves(NEBO), solnce(250, 28, 12), oblaka([[60, 26, 1.4], [162, 22, 1.1]]), derevo(18, 114, 1.4, '#a8d39c'), derevo(272, 116, 1.1, '#b9dcb2'), luzhayka(116)],
    sostav: [], lyudi: [[PAPA, 78, NIZ - 4, 142], [SYN, 206, NIZ, 110], [MAMA, 258, NIZ - 4, 136]],
    verh: [na(oval(146, 164, 30, 8), KOR), na('M143 162C144 130 143 108 145 82H149C151 108 150 130 151 162Z', KOR2), na([[146, 104, 20, 5.5, -150], [148, 98, 20, 5.5, -30], [146, 88, 18, 5, -140], [148, 84, 18, 5, -46], [147, 84, 18, 5, -92], [145, 118, 16, 4.6, -160], [149, 114, 16, 4.6, -22]].map((q) => list(...q)).join(''), ZEL), na(truba('112 78, 108 156', 1.7), DEREVO), na('M99 152H116L113 172Q107 178 101 172Z', SER2), na(krug(111, 100, 4.6), '#ffdcc0'), na('M160 128H184V150H160Z', SIN), na(truba('162 146, 152 138, 148 142', 2.2), SIN), lin('M184 132C194 132 194 146 184 146'), ch(krug(147, 148, 1.6) + krug(143, 152, 1.4) + krug(151, 154, 1.4), GOL), trava([[30, 172], [66, 176], [222, 178], [284, 172]])],
  },
  snegovik: {
    niz: [ves('#dcebf8'), [[20, 116, 1.4], [56, 110, 1.1], [244, 110, 1.2], [280, 118, 1.5]].map(([x, y, k]) => elka(x, y, k, '#8fbfa0')), na('M-4 118C70 104 180 122 303 110V188H-4Z', BEL), ch([[20, 30], [48, 54], [84, 22], [116, 48], [150, 18], [186, 40], [214, 20], [262, 44], [284, 20], [240, 64], [72, 78], [204, 78]].map(([x, y]) => krug(x, y, 2.4)).join(''), BEL)],
    sostav: [], lyudi: [[chel('m', 'nabok', '#5c3a28', 'sviter', SIN, ['shapka']), 60, NIZ - 2, 138], [chel('d', 'hvostiki', KASHTAN, 'kofta', KRAS, ['shapka']), 218, NIZ, 108], [chel('d', 'vihry', RUS, 'kofta', '#4fb3a5', ['shapka']), 262, NIZ - 2, 102]],
    verh: [na(krug(146, 142, 28), BEL), na(krug(146, 98, 20.5), BEL), na(krug(146, 64, 15.5), BEL), na('M133 53H159L156 34H136Z', SIN), na(pr(130, 50, 32, 5, 2), SIN), ch(krug(140, 62, 1.8) + krug(152, 62, 1.8) + krug(146, 92, 1.8) + krug(146, 100, 1.8) + krug(146, 108, 1.8)), na(M('146 65, 164 69, 146 71'), ORANZH), lin('M139 72Q145 77 151 73'), na('M131 78Q146 86 161 78L162 84Q146 93 130 84Z', KRAS), na('M152 85L160 84L163 102L154 103Z', KRAS), na(truba('166 94, 184 84, 194 74', 1.4), KOR), na(truba('126 94, 110 88, 100 78', 1.4), KOR), na(krug(28, 162, 9) + krug(180, 170, 7) + krug(192, 174, 5), BEL)],
  },
  rost: {
    niz: [komnata('#fff1d6', 146), na(pr(96, 6, 104, 146), '#cfe0ee'), na(pr(104, 14, 88, 138), '#eaf3fa'), na(pr(84, 0, 16, 154, 1) + pr(196, 0, 16, 154, 1) + pr(84, -2, 128, 12, 1), DEREVO), kartina(20, 18, 44, 34, KRAS), polka(228, 48, 62, KNIGI.slice(0, 4))],
    sostav: [], lyudi: [[PAPA, 262, NIZ + 2, 144], [SYN, 148, NIZ + 2, 112], [BABUSHKA2, 38, NIZ + 2, 136]],
    verh: [na(pr(122, 60, 52, 9, 1.5), KRAS), lin('M122 65H174', BEL), lin('M198 66H210M198 77H210M198 89H210M198 102H210M198 116H210', KOR), na('M176 62.5H190V67.5H176Z', ZHEL), na('M190 62.5L197 65L190 67.5Z', '#ffe7b5')],
  },
  albom: {
    niz: [komnata('#fbeedd', 140), okno(120, 8, 60, 44, NOCH, [na(krug(136, 24, 6), '#ffe9a8'), kruzhkiZvyozd([[160, 20], [168, 36], [146, 38]])]), shtory(120, 8, 60, '#8fc9b8'), na([[18, 12], [56, 20], [220, 12], [256, 22]].map(([x, y]) => pr(x, y, 26, 32, 1)).join(''), '#e9b65b'), na([[18, 12], [56, 20], [220, 12], [256, 22]].map(([x, y]) => pr(x + 3, y + 3, 20, 26)).join(''), BEL), [[31, 28, KASHTAN], [69, 36, SED], [233, 28, SVET], [269, 38, CHYORN]].map(([x, y, c]) => [na(krug(x, y, 6.5), '#ffdcc0'), na(`M${x - 6.7} ${y - 1}C${x - 7} ${y - 9} ${x + 7} ${y - 9} ${x + 6.7} ${y - 1}Q${x} ${y - 5} ${x - 6.7} ${y - 1}Z`, c), ch(krug(x - 2.2, y + 1, 0.8) + krug(x + 2.2, y + 1, 0.8)), lin(`M${x - 2} ${y + 3.4}Q${x} ${y + 5} ${x + 2} ${y + 3.4}`)])],
    sostav: [], lyudi: [[DEDUSHKA, 46, 196, 158], [DOCHKA, 110, 192, 122], [SYN, 188, 192, 122], [BABUSHKA2, 252, 196, 154]],
    verh: [stol(138, '#e7f0f6', SIN), kniga(149, 146, 112, 30, '#fffdf5'), lin('M149 146V178'), na(pr(100, 147, 20, 13, 0.8) + pr(124, 149, 18, 12, 0.8) + pr(156, 149, 18, 12, 0.8) + pr(178, 147, 20, 13, 0.8), NEBO), na(serdce(110, 155, 8) + serdce(165, 156, 7), KRAS), na(krug(133, 155, 3.6) + krug(188, 154, 3.6), ZHEL), lin('M102 167H140M158 167H196', SER2), chashka(38, 164, ZHEL), chashka(256, 164, ROZ2)],
  },
  griby: {
    niz: [ves('#e4f1e0'), oblaka([[70, 22, 1.2], [214, 20, 1.3]]), [[14, 112, 1.6], [70, 106, 1.3], [150, 104, 1.2], [226, 106, 1.4], [284, 112, 1.6]].map(([x, y, k]) => elka(x, y, k, '#7fb08a')), luzhayka(114, '#b5cf8a')],
    sostav: [], lyudi: [[chel('zh', 'platok', SED, 'yubka', '#ff8a75'), 74, NIZ - 4, 136], [chel('d', 'hvostiki', KASHTAN, 'kofta', KRAS), 150, NIZ, 108], [chel('m', 'yozhik', RUS, 'sviter', '#7a9a5b', ['kepka']), 226, NIZ - 4, 142]],
    verh: [korzinka(113, 124, 0.95, [grib(106, 124, 0.9, '#c97b3d'), grib(120, 124, 0.9, '#d98a4a')]), korzinka(188, 132, 0.8, [grib(183, 132, 0.8, '#c97b3d'), grib(193, 132, 0.8, '#d98a4a')]), grib(24, 172, 1.5, '#c97b3d'), grib(42, 176, 1, '#d98a4a'), grib(274, 174, 1.5, '#c97b3d'), grib(256, 178, 0.9, '#d98a4a'), trava([[12, 160], [56, 172], [120, 178], [196, 178], [290, 158]]), na(list(130, 174, 12, 3.4, 20) + list(202, 168, 12, 3.4, 160), ORANZH)],
  },
  pesni: {
    niz: [ves('#5f73ab'), na(krug(250, 28, 11), '#ffe9a8'), kruzhkiZvyozd([[24, 20], [60, 40], [104, 18], [146, 34], [188, 16], [216, 44], [284, 58], [36, 62]], '#ffe9a8'), [[16, 114, 1.5], [96, 106, 1.2], [206, 106, 1.2], [282, 114, 1.6]].map(([x, y, k]) => elka(x, y, k, '#3f7a63')), luzhayka(114, '#7fb27a')],
    sostav: [], lyudi: [[MAMA, 40, NIZ - 4, 138], [DOCHKA, 98, NIZ, 108], [DEDUSHKA2, 214, NIZ - 4, 138], [SYN, 268, NIZ, 108]],
    verh: [na('M196 106C190 102 182 108 186 116C178 120 180 134 192 134C204 136 210 124 204 118C210 112 204 104 196 106Z', '#d9903f'), na(krug(194, 122, 5), KOR), na(truba('200 114, 232 92', 2), KOR), na(pr(230, 86, 10, 6, 1), KOR), lin('M190 126L232 92'), na(krug(208, 109, 4) + krug(191, 113, 4), '#ffdcc0'), na('M150 176C140 166 146 156 150 144C158 152 160 158 158 164C162 162 164 158 164 154C172 164 168 174 158 178Z', ORANZH), na('M153 176C149 170 152 165 155 160C160 166 162 172 157 177Z', ZHEL), na(truba('134 180, 174 172', 2.6) + truba('136 172, 174 181', 2.6), KOR), ch(krug(120, 70, 3) + krug(134, 62, 3) + krug(170, 60, 3), BEL), lin('M123 70V54M137 62V46L148 50M173 60V44L182 48', BEL)],
  },
  dobroe: {
    niz: [ves('#dcebf8'), [[18, 112, 1.3], [282, 112, 1.4]].map(([x, y, k]) => elka(x, y, k, '#8fbfa0')), na('M-4 116C70 104 180 120 303 108V188H-4Z', BEL), ch([[34, 30], [64, 54], [120, 20], [98, 66], [190, 22], [226, 50], [262, 28], [284, 66]].map(([x, y]) => krug(x, y, 2.4)).join(''), BEL), na('M136 188V60L128 24H138L146 52L154 20H164L160 60V188Z', KOR2), na(truba('158 70, 196 52, 236 50', 4, 2), KOR2)],
    sostav: [], lyudi: [[chel('m', 'nabok', '#5c3a28', 'sviter', '#4fb3a5', ['shapka']), 74, NIZ - 2, 140], [chel('d', 'hvostiki', KASHTAN, 'kofta', ROZ, ['shapka']), 238, NIZ, 110]],
    verh: [lin('M204 54V74', KOR), na(M('180 90, 204 72, 228 90'), KRAS), na(pr(184, 88, 5, 26) + pr(219, 88, 5, 26), DEREVO), na(pr(178, 112, 52, 7, 1), DEREVO), na(oval(204, 111, 13, 3.4), ZHEL), na('M193 108C188 100 196 92 204 96C210 98 214 104 218 106C212 112 198 114 193 108Z', KRAS), na(krug(196, 98, 5.4), SER2), ch(krug(194.6, 97, 1)), na(M('190.8 98, 186 100, 191 101'), ZHEL), na('M168 34C164 28 170 22 176 25C182 27 186 32 190 34C184 39 172 40 168 34Z', ZHEL), na(krug(171, 27, 4.6), SIN), ch(krug(169.8, 26, 0.9)), na(M('166.6 27, 162.6 28.6, 167 29.6'), CHYORN)],
  },
  /* Для общих листов */
  vmeste: {
    niz: [ves('#fff4d6'), na([[20, 26, 13], [60, 16, 8], [98, 28, 10], [150, 18, 15], [200, 30, 9], [240, 14, 8], [276, 28, 13], [40, 52, 7], [258, 54, 7]].map(([x, y, w]) => serdce(x, y, w)).join(''), '#ffc1cf'), na('M-4 146H303V188H-4Z', '#ffe08a'), na(oval(148, 168, 138, 11), '#ffd15c')],
    sostav: [], lyudi: [[BABUSHKA2, 34, NIZ - 4, 124], [PAPA, 86, NIZ - 6, 138], [MAMA, 204, NIZ - 6, 134], [DEDUSHKA, 258, NIZ - 4, 130], [SYN, 126, NIZ + 2, 102], [DOCHKA, 166, NIZ + 2, 102]], verh: [],
  },
  starshie: {
    niz: [komnata('#e9e2f4', 146), kartina(24, 16, 40, 32, KRAS), okno(118, 10, 62, 50, NEBO, [oblaka([[142, 34, 0.9]])]), shtory(118, 10, 62, ZEL), polka(222, 46, 68, KNIGI), na(oval(148, 168, 120, 12), '#cdbbe6')],
    sostav: [['kotyonok', 118, 112, 60, true]], lyudi: [[BABUSHKA2, 84, NIZ, 142], [DEDUSHKA, 214, NIZ, 146]], verh: [na(serdce(149, 84, 13), KRAS)],
  },
};
void [G, SVET];

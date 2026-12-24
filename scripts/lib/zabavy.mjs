// Зимние забавы по шагам: дети на санках, коньках, лыжах, со снежками и у кормушки. Поле рисунка 100 × 100.
import { ch, cvet, D2, fon, G, krug, lin, M, na, odin, oval, perenos, pod, podlin, pr, S, truba } from './poetapno.mjs';
import { BEL, BIR, botinok, chyolka, FIOL, golova, KASHT, konyok, KOR, KOSY, KRAS, kurtka, LED, lyzha, mesto, noga, ORANZH, palka, ROZ, ruka, RUS, RYZH, sanki, SER, SHAPKA, sharf, SIN, SKOR, SNEG, snezhinka, SSER, SVET, TEMN, TEN, TSIN, ZEL, ZHEL } from './zima-lyudi.mjs';

const NEBO = '#e3f2fc';
const sneg = (y = 93, c = SNEG) => odin(pod(`M-2 ${y}C20 ${y - 3} 60 ${y + 3} 102 ${y - 1}V102H-2Z`, c));
const hlopya = (...m) => odin({ ...cvet(m.map(([x, y, r = 1.6]) => krug(x, y, r)).join(''), BEL), pod: true });
const FON = [hlopya([10, 14], [26, 6], [88, 12], [94, 34], [8, 46], [74, 5], [92, 58, 1.3]), fon(NEBO)];

/** Птичка у кормушки: x, y — где лапки, s — куда смотрит. */
const ptichka = (x, y, s, [spina, grud, shapka]) => { const p = (d) => mesto(d, x, y, 1, 0, s); return [na(p('M-9 -3C-9 -10 -2 -12.500 3 -12C8 -11.500 9 -6 6 -3C2 1 -5 1 -9 -3Z'), spina), na(p('M9 -7C9 -3 4 0.500 -1 0C1 -4 3 -8 6.500 -9.500Z'), grud), na(p(krug(5.5, -11.5, 4)), shapka), ch(p(krug(6.6, -12, 0.7))), na(p('M9 -12.600L12.600 -11L9 -10Z'), '#f0b840'), na(p('M-8 -5L-16 -3L-15 0L-7 -1.500Z'), spina)]; };

export const ZABAVY = {
  sanki: (() => { const g = golova(47, 26, 1, { dx: 1.6, rot: 'smeh' }); return { name: 'Санки', kak: 'Как нарисовать девочку на санках', shagi: [
    ['Лицо: круг. На нём шапка с помпоном.', g.krug, SHAPKA.pompon(g.p, KRAS, BEL)],
    ['Глаза, рот, чёлка и косы.', g.lico, chyolka(g.p, RUS), KOSY.kosy(g.p, RUS, ZHEL)],
    ['Куртка: сверху узкая, внизу шире.', pod(kurtka(44, 38, 39, 65, 8, 11), SIN), sharf(g.p, ZHEL, 'nazad')],
    ['Ноги вытянуты вперёд, ботинки носками вверх.', noga('40 65, 56 64, 70 66', TSIN, pod, 6, 5.2), botinok(70.5, 66, KOR, { ug: -78 })],
    ['Санки: доска, ножки и полоз с загнутым носом.', sanki(20, 91, 54, SKOR, pod, 20.5)],
    ['Рука держит верёвочку.', ruka('45 44, 55 53, 65 52', SIN, KRAS), lin('M69.500 52.500Q80 56 85 72', KOR), sneg(), FON],
  ] }; })(),
  ledyanka: (() => { const g = golova(50, 33, 1.05, { rot: 'smeh' }); return { name: 'Ледянка', kak: 'Как нарисовать малыша на ледянке', shagi: [
    ['Лицо и капюшон с мехом.', g.krug, SHAPKA.kapyushon(g.p, ORANZH)],
    ['Глаза, рот и чёлка.', g.lico, chyolka(g.p, KASHT)],
    ['Комбинезон: большая груша.', pod(S('50 42, 60 45, 65 58, 66 74, 50 78'), ORANZH), lin('M50 50V68'), na(pr(47.6, 52, 4.8, 3.4, 1), ZHEL)],
    ['Руки подняты: ура, поехали!', ruka('41 51, 30 45, 22 34', ORANZH, SIN, pod), ruka('59 51, 70 45, 78 34', ORANZH, SIN, pod)],
    ['Ботинки подошвами к нам.', na(oval(39, 80, 7.6, 9.2, -8) + oval(61, 80, 7.6, 9.2, 8), TEMN), lin('M34 75.500L43.500 74M33.500 80L44.500 79M34.500 85L44 84.500M66 75.500L56.500 74M66.500 80L55.500 79M65.500 85L56 84.500', SER)],
    ['Ледянка: овал под ним. Из-под неё летит снег.', pod(oval(50, 84, 34, 9), KRAS), podlin('M19 88Q50 101 81 88', '#9c1f33'), odin(na('M12 90C4 90 4 80 11 80C10 72 20 72 21 79C27 80 27 88 21 90Z', BEL), na('M88 90C96 90 96 80 89 80C90 72 80 72 79 79C73 80 73 88 79 90Z', BEL)), sneg(92), FON],
  ] }; })(),
  vatrushka: (() => { const g = golova(50, 25, 1, { rot: 'smeh' }); return { name: 'Ватрушка', kak: 'Как нарисовать девочку на ватрушке', shagi: [
    ['Лицо, шапка и помпон.', g.krug, SHAPKA.pompon(g.p, BIR, BEL)],
    ['Глаза, рот, длинные волосы.', g.lico, KOSY.dlinnye(g.p, SVET), chyolka(g.p, SVET)],
    ['Куртка и шарф.', pod(kurtka(50, 36, 50, 66, 8.5, 12), ROZ), sharf(g.p, BIR, 'vniz')],
    ['Ноги согнуты, ботинки впереди.', noga('43 64, 35 69, 36 76', TSIN, na, 6, 5.4), noga('57 64, 65 69, 64 76', TSIN, na, 6, 5.4), na(oval(36, 80, 7, 8, -6) + oval(64, 80, 7, 8, 6), KOR), lin('M31.500 77L41 76M31.500 82L41 81.500M68.500 77L59 76M68.500 82L59 81.500', SKOR)],
    ['Ватрушка: большой овал, в нём овал поменьше.', pod(oval(50, 75, 42, 19), SIN), pod('M9.500 70Q13 62 20 60.500L30.500 65.500Q27 67 26 70Z', ZHEL), pod('M90.500 70Q87 62 80 60.500L69.500 65.500Q73 67 74 70Z', ZHEL), pod('M20 88.500L29 76.200Q34 77.600 38.500 78.200Q36 86 37.600 93Q28 92 20 88.500Z', ZHEL), pod('M80 88.500L71 76.200Q66 77.600 61.500 78.200Q64 86 62.400 93Q72 92 80 88.500Z', ZHEL), pod(oval(50, 68, 24, 9.5), '#2f5f96')],
    ['Руки держатся за бока.', ruka('43 43, 31 50, 23 60', ROZ, KRAS), ruka('57 43, 69 50, 77 60', ROZ, KRAS), sneg(94), FON],
  ] }; })(),
  snegokat: (() => { const g = golova(42, 21, 1, { dx: 1.8 }); return { name: 'Снегокат', kak: 'Как нарисовать мальчика на снегокате', shagi: [
    ['Лицо и шапка-ушанка.', g.krug, SHAPKA.ushanka(g.p, KOR, '#f3dfc2')],
    ['Глаза и улыбка.', g.lico],
    ['Куртка с шарфом.', pod(kurtka(41, 33, 35, 58, 8, 11), ZEL), sharf(g.p, ORANZH, 'nazad')],
    ['Нога согнута в колене, ботинок на подножке.', noga('37 59, 54 58, 58 74', TSIN, pod, 6, 5.2), botinok(58.5, 76, TEMN)],
    ['Снегокат: сиденье, рама и руль.', pod(pr(18, 65, 36, 7.5, 3.5), KRAS), pod(truba('32 72, 50 86, 74 86', 2.2) + truba('26 72, 22 88', 2) + truba('81 88, 73 66, 68 50', 2), SER), na(oval(68, 48, 3.4, 9.5, -24), TEMN)],
    ['Лыжи снизу: две сзади, одна впереди.', pod(mesto('M0 0H42Q48 0 50 -5L52 -4Q50 3.400 43 3.400H0Q-1.500 1.700 0 0Z', 8, 89), ZHEL), pod(mesto('M0 0H22Q28 0 30 -6L32.200 -5Q30 3.400 23 3.400H0Q-1.500 1.700 0 0Z', 66, 89), ZHEL)],
    ['Рука на руле.', ruka('42 39, 54 47, 63 47', ZEL, KRAS), sneg(94), FON],
  ] }; })(),
  konki: (() => { const g = golova(58, 20, 1, { dx: 1.8 }); return { name: 'Коньки', kak: 'Как нарисовать девочку на коньках', shagi: [
    ['Лицо и шапочка.', g.krug, SHAPKA.pompon(g.p, FIOL, BEL)],
    ['Глаза, улыбка, чёлка. Хвостик летит назад.', g.lico, chyolka(g.p, KASHT), KOSY.hvost(g.p, KASHT)],
    ['Куртка чуть наклонена вперёд. Юбочка.', pod(kurtka(55, 32, 48, 54, 7.6, 9.6), KRAS), sharf(g.p, BEL, ''), pod(G('38 50!, 58.500 56!, 63 64!, 55 67!, 46 66!, 37 64!, 31 59!', 0.6), '#c22840')],
    ['Одна нога едет, другая поднята назад.', noga('48 60, 52 70, 50 80', TSIN, pod, 5.2, 4.4), noga('42 58, 31 66, 21 63', TSIN, pod, 5.2, 4.4)],
    ['Коньки: ботинок, а под ним лезвие.', konyok(50, 81, BEL), konyok(19, 63, BEL, { ug: 100 })],
    ['Руки в стороны, чтобы не упасть.', ruka('57 39, 69 43, 80 38', KRAS, FIOL), ruka('49 40, 37 40, 27 33', KRAS, FIOL, pod)],
    ['Лёд: овал под коньком и следы.', odin(pod(oval(50, 94, 47, 8), LED), lin('M14 95H34M58 97.500H84', '#8cc4e4')), FON],
  ] }; })(),
  lyzhi: (() => { const g = golova(60, 19, 1, { dx: 1.6 }); return { name: 'Лыжи', kak: 'Как нарисовать мальчика на лыжах', shagi: [
    ['Лицо и шапка с помпоном.', g.krug, SHAPKA.pompon(g.p, SIN, ZHEL)],
    ['Глаза, улыбка и чёлка.', g.lico, chyolka(g.p, RYZH)],
    ['Куртка наклонена вперёд.', pod(kurtka(57, 31, 48, 57, 8, 10.5), ZHEL), sharf(g.p, KRAS, 'nazad')],
    ['Шаг: одна нога впереди, другая сзади.', noga('49 58, 61 66, 60 80', SIN, pod, 5.8, 4.8), noga('46 58, 42 70, 31 79', SIN, pod, 5.8, 4.8)],
    ['Ботинки и лыжи с загнутыми носами.', botinok(60.5, 81, TEMN), botinok(29, 80, TEMN, { ug: 14, kuda: pod }), lyzha(36, 90, 62, KRAS), lyzha(3, 86.3, 54, KRAS, { ug: 5, kuda: pod })],
    ['Руки с палками.', palka(82, 41, 77, 90), ruka('59 39, 70 45, 79 41', ZHEL, SIN), palka(26, 51, 9, 84, pod), ruka('51 40, 40 47, 30 50', ZHEL, SIN, pod)],
    ['Снег и ёлочка вдали.', sneg(94), odin(pod('M12 58L20 44H16L22 33L28 44H24L32 58Z', '#a9cbb8')), FON],
  ] }; })(),
  snezhki: (() => { const g = golova(46, 24, 1, { dx: 1.6, rot: 'smeh' }); return { name: 'Снежки', kak: 'Как нарисовать мальчика, который играет в снежки', shagi: [
    ['Лицо и шапка.', g.krug, SHAPKA.prostaya(g.p, ZEL, ZHEL)],
    ['Глаза, рот и чёлка.', g.lico, chyolka(g.p, RUS)],
    ['Куртка и шарф.', pod(kurtka(45, 36, 43, 65, 8.5, 11.5), ORANZH), sharf(g.p, ZEL, 'vniz', -1), lin('M46 53L52 52M33 53L39 54')],
    ['Ноги широко, так удобнее бросать.', noga('39 65, 34 75, 31 83', TSIN, pod, 6, 5.2), noga('48 65, 54 75, 57 83', TSIN, pod, 6, 5.2), botinok(30, 85, KOR, { s: 1 }), botinok(57.5, 85, KOR)],
    ['Одна рука показывает вперёд, другая замахнулась.', ruka('51 43, 63 46, 74 40', ORANZH, ZEL), ruka('38 43, 26 38, 20 25', ORANZH, ZEL, pod)],
    ['Снежки: в руке, в полёте и горкой.', na(krug(17, 14, 6.4), BEL), na(krug(90, 26, 5.4), BEL), lin('M80 24H73M81 29H75', '#8cb8dc'), na(krug(78, 88, 6.4) + krug(91, 88, 6.4), BEL), na(krug(84.500, 78, 6.4), BEL), sneg(94), fon('#cfe6f7')],
  ] }; })(),
  snegovik: (() => { const g = golova(25, 45, 0.8, { dx: 1.6 }); return { name: 'Снеговик', kak: 'Как нарисовать девочку и снеговика', shagi: [
    ['Снеговик: три круга один на другом.', na(krug(66, 77, 18), BEL), pod(krug(66, 49, 14.5), BEL), pod(krug(66, 26, 10.5), BEL)],
    ['Ведро, нос-морковка, глаза, пуговицы и руки-ветки.', na('M57.500 19.500L59.500 5H72.500L74.500 19.500Q66 22 57.500 19.500Z', SIN), na('M64.500 26.500L51 29.500L65 30.500Z', ORANZH), ch(krug(62.500, 22.900, 1.300) + krug(70, 22.900, 1.300)), ch(krug(66, 46, 1.400) + krug(66, 53, 1.400) + krug(66, 71, 1.500) + krug(66, 79, 1.500)), podlin('M79 45L93 34M88 38L95 41M53 45L46 40', KOR)],
    ['Девочка рядом: лицо, шапка, глаза и улыбка.', g.krug, SHAPKA.pompon(g.p, ZHEL, KRAS), g.lico, chyolka(g.p, KASHT), KOSY.kosy(g.p, KASHT, KRAS)],
    ['Куртка, ноги и ботинки.', pod(kurtka(24, 54, 23, 76, 7, 9.5), FIOL), noga('20 76, 19.500 84', TSIN, pod, 4.8, 4.4), noga('27 76, 28 84', TSIN, pod, 4.8, 4.4), botinok(19, 86, KOR, { k: 0.8 }), botinok(28.500, 86, KOR, { k: 0.8 })],
    ['Одна рука гладит снеговика, в другой лопатка.', ruka('28 60, 36 64, 44 63', FIOL, KRAS, na, 4.2, 3.6, 3.7), pod(pr(9.3, 60, 2.400, 24, 1), SKOR), pod('M5 82H16V92Q10.500 96.500 5 92Z', KRAS), ruka('19 60, 13 66, 11 72', FIOL, KRAS, na, 4.2, 3.6, 3.7), sneg(95), FON],
  ] }; })(),
  krepost: (() => { const [a, b] = [golova(27, 38, 0.86, { dx: 1.2, rot: 'smeh' }), golova(74, 38, 0.86, { dx: -1.2 })]; const kir = (y, sd) => Array.from({ length: 6 }, (_, i) => 6 + sd + i * 17.6).filter((x) => x > 7 && x < 93).map((x) => `M${x.toFixed(1)} ${y}V${y + 11}`).join(''); return { name: 'Снежная крепость', kak: 'Как нарисовать снежную крепость', shagi: [
    ['Стена: длинный прямоугольник.', na('M5 60H95V95H5Z', BEL)],
    ['Зубцы сверху.', na(pr(5, 50, 13, 10) + pr(43.500, 50, 13, 10) + pr(82, 50, 13, 10), BEL)],
    ['Кирпичики из снега: ряд за рядом.', lin(`M5 72H95M5 84H95${kir(60, 8)}${kir(72.5, 0)}${kir(84, 8)}`, '#9fc1de')],
    ['Флаг в середине.', pod(truba('50 50, 50 8', 1.2), KOR), pod('M50.500 8Q62 4 74 11Q66 15 74 22Q62 18 50.500 23Z', KRAS)],
    ['За стеной двое детей: лица и шапки.', pod(a.p(krug(0, 0, 10)), '#ffdcc0'), pod(b.p(krug(0, 0, 10)), '#ffdcc0'), a.lico, b.lico, SHAPKA.pompon(a.p, SIN, BEL), SHAPKA.prostaya(b.p, ZEL, ZHEL)],
    ['Куртки и варежки на стене. В руке снежок.', pod(kurtka(27, 48, 27, 72, 7.4, 10), ORANZH), pod(kurtka(74, 48, 74, 72, 7.4, 10), FIOL), na(krug(37, 58, 4) + krug(64, 58, 4), KRAS), na(krug(64, 50, 4.600), BEL), sneg(94), fon('#cfe6f7')],
  ] }; })(),
  angel: (() => { const g = golova(50, 27, 1); return { name: 'Снежный ангел', kak: 'Как нарисовать снежного ангела', shagi: [
    ['Лицо и шапка. Девочка лежит на снегу.', g.krug, SHAPKA.pompon(g.p, KRAS, BEL)],
    ['Глаза, улыбка и чёлка.', g.lico, chyolka(g.p, SVET)],
    ['Комбинезон.', pod(S('50 36, 58 39, 62 52, 61 68, 50 70'), BIR), lin('M50 44V64'), sharf(g.p, ZHEL, '')],
    ['Руки широко в стороны.', ruka('42 44, 30 41, 18 34', BIR, KRAS, pod), ruka('58 44, 70 41, 82 34', BIR, KRAS, pod)],
    ['Ноги врозь.', noga('45 68, 39 78, 34 86', BIR, pod, 6.2, 5.4), noga('55 68, 61 78, 66 86', BIR, pod, 6.2, 5.4), na(oval(31.5, 91, 6, 6.6, 28) + oval(68.5, 91, 6, 6.6, -28), KOR)],
    ['Следы на снегу: крылья от рук и юбочка от ног.', pod('M44 40L13 22C4 36 4 54 13 66C22 66 34 62 41 58Z', TEN), pod('M56 40L87 22C96 36 96 54 87 66C78 66 66 62 59 58Z', TEN), pod('M41 64L20 92C36 101 64 101 80 92L59 64Z', TEN), odin(snezhinka(12, 82, 6), snezhinka(90, 82, 5.500), snezhinka(24, 9, 5.500), snezhinka(78, 10, 6)), fon('#f1f7fd')],
  ] }; })(),
  lopatka: (() => { const g = golova(34, 23, 1, { dx: 1.8 }); return { name: 'Уборка снега', kak: 'Как нарисовать мальчика с лопатой', shagi: [
    ['Лицо и шапка-ушанка.', g.krug, SHAPKA.ushanka(g.p, SIN, '#e9eef5')],
    ['Глаза и улыбка.', g.lico],
    ['Куртка с шарфом.', pod(kurtka(34, 35, 31, 64, 8.4, 11.4), KRAS), sharf(g.p, ZHEL, 'vniz', -1)],
    ['Ноги и ботинки.', noga('27 64, 22 75, 21 84', TSIN, pod, 6, 5.2), noga('36 64, 43 73, 44 84', TSIN, pod, 6, 5.2), botinok(20.5, 85, KOR), botinok(44.500, 85, KOR)],
    ['Лопата: длинная ручка и широкий ковш.', na(truba('40 44, 72 78', 1.7), SKOR), na(mesto('M-3 -10H16Q19 -10 19 -7V7Q19 10 16 10H-3Q-6 0 -3 -10Z', 74, 80, 1, 40), ZHEL)],
    ['Руки держат ручку.', ruka('37 42, 44 48, 46 50', KRAS, SIN), ruka('30 43, 40 56, 53 57', KRAS, SIN)],
    ['Снег в ковше и сугроб.', na('M72 70C72 62 84 60 87 67C95 68 95 78 88 82Q78 82 72 70Z', BEL), odin(na('M62 95C66 86 76 88 80 86C86 84 96 86 101 92V101H60Z', BEL)), sneg(94), FON],
  ] }; })(),
  kormushka: (() => { const g = golova(28, 32, 0.95, { dx: 1.8 }); return { name: 'Кормим птиц', kak: 'Как нарисовать девочку, которая кормит птиц', shagi: [
    ['Кормушка: столбик, дощечка и крыша.', na(pr(72, 62, 5, 33), KOR), na(pr(53, 57, 43, 5.500, 1), SKOR), pod(pr(57, 40, 3, 18) + pr(89, 40, 3, 18), SKOR), na('M50 42L74.500 24L99 42L96 45.500L74.500 30L53 45.500Z', KRAS)],
    ['Птички: снегирь на дощечке, синица на крыше.', ptichka(76, 57, -1, ['#7c8aa0', '#e8505f', '#333b49']), ptichka(84, 30, -1, ['#7fae5c', '#ffd84d', '#333b49'])],
    ['Девочка: лицо, шапка, глаза, улыбка.', g.krug, SHAPKA.pompon(g.p, ROZ, BEL), g.lico, chyolka(g.p, RYZH), KOSY.kosy(g.p, RYZH, BIR)],
    ['Пальто и шарф.', pod(kurtka(27, 43, 25, 73, 8, 13), BIR), sharf(g.p, ROZ, ''), na([54, 61, 68].map((y) => krug(27, y, 1.2)).join(''), ZHEL)],
    ['Ноги и сапожки.', noga('20 72, 19.500 84', TSIN, pod, 5, 4.6), noga('31 72, 32 84', TSIN, pod, 5, 4.6), botinok(19, 86, KOR, { k: 0.95 }), botinok(32, 86, KOR, { k: 0.95 })],
    ['Рука с ведёрком зёрен.', ruka('32 49, 40 53, 47 50', BIR, KRAS), ruka('20 48, 12.5 56, 9 65', BIR, KRAS, pod), na('M43 40H57L55 52H45Z', ZHEL), na(oval(50, 40, 7, 2.200), '#c98f3a'), sneg(94), FON],
  ] }; })(),
  horovod: (() => { const deti = [[17, 57, 0.62, SIN, ZHEL, KRAS, RUS], [50, 62, 0.62, KRAS, BEL, ZEL, SVET], [83, 57, 0.62, ZEL, ORANZH, FIOL, KASHT]]; const g = deti.map(([x, y, k], i) => golova(x, y, k, { dx: [1, 0, -1][i], rot: i === 1 ? 'smeh' : 'ulybka' })); const k = deti.map(([x, y, , , , c], i) => [noga(`${x - 3.2} ${y + 22}, ${x - 3.4} ${y + 30}`, TSIN, na, 3.4, 3.2), noga(`${x + 3.2} ${y + 22}, ${x + 3.4} ${y + 30}`, TSIN, na, 3.4, 3.2), na(kurtka(x, y + 7.5, x, y + 23, 5.4, 8), c), botinok(x - 3.6, y + 31, KOR, { s: -1, k: 0.55 }), botinok(x + 3.6, y + 31, KOR, { k: 0.55 }), i]); return { name: 'Хоровод', kak: 'Как нарисовать хоровод у ёлки', shagi: [
    ['Ёлка: три треугольника и ствол.', na(pr(46, 70, 8, 14), KOR), na('M50 34L78 72Q50 80 22 72Z', '#4f9a6b'), na('M50 20L71 52Q50 59 29 52Z', '#4f9a6b'), na('M50 5L64 32Q50 38 36 32Z', '#4f9a6b')],
    ['Звезда, шары и бусы.', na('M50 0.500L52 5.300L57 5.700L53.200 9L54.400 14L50 11.300L45.600 14L46.800 9L43 5.700L48 5.300Z', ZHEL), na(krug(42, 28, 2.6) + krug(36, 46, 2.6) + krug(64, 48, 2.6), KRAS), na(krug(57, 26, 2.6) + krug(50, 42, 2.6) + krug(28, 67, 2.6), ZHEL), lin('M38 31Q50 37 61 27M31 51Q50 58 68 47', '#ffe28a')],
    ['Трое детей: лица и шапки.', g.map((q, i) => [q.krug, SHAPKA.pompon(q.p, deti[i][3], deti[i][4]), q.lico, chyolka(q.p, deti[i][6])])],
    ['Куртки, ноги, ботинки.', k.map((q) => q.slice(0, 5))],
    ['Все держатся за руки.', na(truba('22 67, 28 71, 32 72.500', 2.8, 2.5), KRAS), na(truba('45 72, 40 74, 36 73.500', 2.8, 2.5), ZEL), na(truba('55 72, 60 74, 64 73.500', 2.8, 2.5), ZEL), na(truba('78 67, 72 71, 68 72.500', 2.8, 2.5), FIOL), na(krug(34, 73, 3) + krug(66, 73, 3), ZHEL), ruka('12.500 68, 7 64, 4.500 57', KRAS, ZHEL, na, 2.8, 2.5, 3), ruka('87.500 68, 93 64, 95.500 57', FIOL, ZHEL, na, 2.8, 2.5, 3), sneg(88), FON],
  ] }; })(),
  snezhinki: (() => { const g = golova(50, 36, 1.05, { rot: 'smeh', ug: 0 }); return { name: 'Ловим снежинки', kak: 'Как нарисовать девочку, которая ловит снежинки', shagi: [
    ['Лицо и шапка.', g.krug, SHAPKA.pompon(g.p, ZHEL, BEL)],
    ['Глаза, рот и язычок, косы.', g.lico, na('M47.800 44Q50 41.500 52.200 44V46.500Q50 49.800 47.800 46.500Z', ROZ), chyolka(g.p, KASHT), KOSY.kosy(g.p, KASHT, SIN)],
    ['Пальто колокольчиком.', pod(S('50 45, 58 48, 63 62, 69 79, 50 82'), KRAS), na([58, 66, 74].map((y) => krug(50, y, 1.4)).join(''), ZHEL), sharf(g.p, SIN, '')],
    ['Руки подняты ладошками вверх.', ruka('42 52, 29 49, 20 38', KRAS, SIN, pod), ruka('58 52, 71 49, 80 38', KRAS, SIN, pod)],
    ['Ноги и сапожки.', noga('44 79, 43.500 86', TSIN, pod, 5, 4.6), noga('56 79, 56.500 86', TSIN, pod, 5, 4.6), botinok(43.5, 87, KOR, { s: -1, k: 0.95 }), botinok(56.500, 87, KOR, { k: 0.95 })],
    ['Большие снежинки со всех сторон.', snezhinka(17, 20, 9), snezhinka(83, 19, 9), snezhinka(12, 62, 7), snezhinka(88, 64, 7), snezhinka(35, 9, 5.5), snezhinka(66, 8, 5.5), sneg(95), fon('#e3f2fc')],
  ] }; })(),
  shajba: (() => { const g = golova(44, 21, 1, { dx: 1.6 }); return { name: 'Хоккей во дворе', kak: 'Как нарисовать мальчика с клюшкой', shagi: [
    ['Лицо и шапка.', g.krug, SHAPKA.prostaya(g.p, KRAS, SIN)],
    ['Глаза, улыбка и чёлка.', g.lico, chyolka(g.p, SVET)],
    ['Широкий свитер с полосками.', pod(kurtka(42, 32, 38, 60, 9.4, 12), SIN), na('M28.600 47.500L50.500 51L50 56L27.600 52.500Z', BEL), sharf(g.p, KRAS, '')],
    ['Ноги согнуты, он катится вперёд.', noga('43 60, 53 68, 50 79', TSIN, pod, 6.2, 5), noga('34 59, 30 70, 20 77', TSIN, pod, 6.2, 5)],
    ['Коньки.', konyok(50.5, 80, KOR), konyok(18, 78, KOR, { ug: 22, kuda: pod })],
    ['Клюшка и шайба.', na(truba('52 38, 78 87', 1.7), SKOR), na('M76 85.500L80 83.800L83 88.500H96Q98 88.500 98 90.500V93Q98 94.500 96 94.500H80Q78 94.500 77.300 92.500Z', SKOR), na('M85 98H98V95.800Q91.500 94 85 95.800Z', TEMN)],
    ['Обе руки на клюшке.', ruka('46 40, 52 44, 54 43', SIN, KRAS), ruka('37 40, 48 54, 60 56', SIN, KRAS), odin(pod(oval(52, 95, 50, 7), LED)), FON],
  ] }; })(),
  gorka: (() => { const g = golova(55, 30, 0.86, { dx: 1.4, rot: 'smeh' }); return { name: 'Ледяная горка', kak: 'Как нарисовать ледяную горку', shagi: [
    ['Горка: длинный спуск вправо.', na('M4 46H30C44 48 58 70 78 84Q88 90 99 90V96H4Z', LED)],
    ['Лесенка слева и перила.', na('M4 96V46H14V56H9V66H9V96Z', SKOR), lin('M4 56H14M4 66H12M4 76H14M4 86H14'), na(truba('8 46, 8 30', 1.4) + truba('26 46, 26 30', 1.4) + truba('6 30, 28 30', 1.4), SKOR)],
    ['Лицо и шапка.', g.krug, SHAPKA.pompon(g.p, ORANZH, BEL), g.lico, chyolka(g.p, RUS)],
    ['Куртка, ноги вперёд.', pod(kurtka(53, 41, 48, 60, 7, 9.6), KRAS), noga('49 60, 60 65, 70 73', TSIN, na, 5, 4.4), botinok(71, 74, KOR, { ug: -38, k: 0.85 })],
    ['Руки вверх!', ruka('48 45, 40 36, 38 26', KRAS, SIN, pod, 4.2, 3.6, 3.8), ruka('58 45, 68 40, 74 31', KRAS, SIN, na, 4.2, 3.6, 3.8)],
    ['Санки-картонка под ним и снег.', pod('M36 57L42 53L82 80L77 84.500Z', ZHEL), sneg(94), FON],
  ] }; })(),
};

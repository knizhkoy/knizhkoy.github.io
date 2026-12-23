// Валентинки: сердечки, складные открытки, «кому», поделки и почта для класса. Размеры в миллиметрах.
// У поделки: listy(m) — листы для печати, gotov(m) — [рисунок, [x, y, ширина, высота]], как выйдет.
import { L, P, rule, sheet, text } from './listy.mjs';
import { f, krug, povernut, vpisat } from './kontury.mjs';
import { cv, klip, lico, nozhnicy, o, ZHEL } from './ukrasheniya.mjs';
import { ADRES, at, det, kak as spisokShagov, lin, okrugl, rez, sgib, vPole } from './podelki.mjs';
import { otkrytka } from './otkrytka.mjs';
import { MINIBOOK8_LAYOUT } from '../../site/js/engine/layouts.js';
import { slovami } from './nadpis-ng.mjs';
import { obyomnayaO } from './ng-otkrytki.mjs';
import { BO, C, E, G, KR, malenkaya, NABORY, RO, rukoy, ser, SV, VESHCHI } from './valentinki.mjs';

/** Шаги; пробелы в начале строки остаются отступом. */
const kak = (list, ...a) => spisokShagov(list.map((s) => s.replace(/^ +/, (q) => '\u00a0'.repeat(q.length))), ...a);
/** Фон из мелких сердечек строго внутри контура d. */
const serdechkami = (d, kol, ryadov, x0, y0, dx, dy, w, c) => klip(d, Array.from({ length: kol * ryadov }, (_, i) => `<path d="${ser(x0 + (i % kol) * dx + (Math.floor(i / kol) % 2 ? dx / 2 : 0), y0 + Math.floor(i / kol) * dy, w)}" fill="${c}"/>`).join(''));

/* ---------- Сердечки ---------- */
const SVET = [['#ff7f9f', '#fff'], ['#ffd6e0', BO], ['#e8415a', '#fff'], ['#ffe3b8', '#9a4a12'], ['#e4d8fb', '#5b3a93'], ['#d3ebfb', '#23527c']];
/** Сердце с пунктирной строчкой; sverhu — рисунок внутри. */
const serdechko = (x, y, w, i, m, sverhu = '') => { const [c, t] = SVET[i % 6]; return det(ser(x, y, w), c, m, 0.6) + `<path d="${ser(x, y - w * 0.004, w * 0.92, w * 0.838)}" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${f(m === C ? Math.max(0.4, w / 110) : 0.35)}" stroke-dasharray="${f(w / 32)} ${f(w / 46)}" stroke-linecap="round"/>` + sverhu; };
const vSerdechke = (stroki, x, y, w, i, m) => rukoy(stroki, x, y - w * 0.07, w * 0.63, w * 0.5, w * 0.18, { c: SVET[i % 6][1], m });
const SHEST = [[57, 52], [153, 52], [57, 145], [153, 145], [57, 238], [153, 238]];
const poShest = (spisok, sdelat) => Array.from({ length: Math.ceil(spisok.length / 6) }, (_, l) => sheet(P, spisok.slice(l * 6, l * 6 + 6).map((q, i) => sdelat(q, ...SHEST[i], (i + l * 2) % 6)).join('')));
const FRAZY = [['Люблю', 'тебя'], ['Ты чудо!'], ['Обнимаю'], ['Скучаю', 'по тебе'], ['Моё', 'солнышко'], ['Ты лучше', 'всех!'], ['Думаю', 'о тебе'], ['Мне с тобой', 'хорошо'], ['Ты моя', 'радость'], ['Спасибо,', 'что ты есть'], ['Сердце', 'моё — твоё'], ['Чмок!']];
const KTO = [[G.kotik, 'Мур!'], [G.mishka, 'Обнял!'], [G.zayka, 'Скок!'], [G.lyagushka, 'Ква!'], [G.lisyonok, 'Тебе!'], [G.edinorog, 'Чудо!'], [G.sova, 'Угу!'], [G.ezhik, 'Фыр!'], [G.dinozavr, 'Ррр!'], [G.kapibara, 'Ура!'], [G.korgi, 'Гав!'], [G.osminog, 'Буль!']];
const SLOVA = ['люблю', 'мур', 'чмок', 'чудо', 'солнце', 'лучик', 'обнял', 'радость', 'улыбка', 'супер', 'друг', 'ура!', 'тепло', 'счастье', 'мечта', 'смех', 'вместе', 'сюрприз', 'космос', 'огонь!', 'вау!', 'дружба', 'нежно', 'моё'];
const soZveryom = (q, x, y, i, m) => serdechko(x, y, 94, i, m, (m === C ? `<path d="${ser(x, y - 2, 80)}" fill="#fff" fill-opacity=".5"/>` : '') + vpisat(q[0], x - 23, y - 26, 46, 42, m, 0.6) + det(okrugl(x - 15.500, y + 14, 31, 11.500, 5.700), '#fff', m, 0.5) + rukoy([q[1]], x, y + 19.700, 27, 11, 8.600, { m }));
const DVE = 86; // шаг между половинками складного сердечка
const [SG1, SG2] = [-43 + 8.6, -43 + 48.9]; // где они срослись, от середины сердца шириной 100
const skladnoe = (x, y, i, m, sverhu) => { const q = [ser(x - DVE / 2, y, 100, 92), ser(x + DVE / 2, y, 100, 92)]; const [c] = SVET[i]; return `<g fill="#222" stroke="#222" stroke-width="1.2" stroke-linejoin="round">${q.map((d) => `<path d="${d}"/>`).join('')}</g><g fill="${cv(m, c)}">${q.map((d) => `<path d="${d}"/>`).join('')}</g>` + sverhu + sgib(`M${x} ${f(y - 3 + SG1)}V${f(y - 3 + SG2)}`); };
const SKL = [[['Открой!'], 2, G.kotik], [['Тебе'], 1, G.zayka], [['Тсс! Секрет'], 4, G.lisyonok]];
const stezhok = (x, y, m) => `<path d="${ser(x, y, 90, 82)}" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 0.8 : 0.35}" stroke-dasharray="3 2.1" stroke-linecap="round"/>`;
export const SERDECHKI = {
  's-frazami': { name: 'С фразами, 12 штук', alt: 'Валентинки-сердечки с фразами, 12 штук на двух листах', listy: (m) => poShest(FRAZY, (q, x, y, i) => serdechko(x, y, 94, i, m, vSerdechke(q, x, y, 94, i, m))) },
  'so-zveryatami': { name: 'Со зверятами, 12 штук', alt: 'Валентинки-сердечки со зверятами, 12 штук на двух листах', listy: (m) => poShest(KTO, (q, x, y, i) => soZveryom(q, x, y, i, m)) },
  skladnye: { name: 'Складные, внутри письмо', alt: 'Валентинка-сердечко складная, раскрывается как книжка', listy: (m) => [
    sheet(P, SKL.map(([t, i, g], r) => { const y = 55 + r * 93.500; return skladnoe(105, y, i, m, stezhok(105 - DVE / 2, y - 0.4, m) + stezhok(105 + DVE / 2, y - 0.4, m) + vpisat(g, 105 + DVE / 2 - 20, y - 27, 40, 38, m, 0.6) + rukoy(t, 105 + DVE / 2, y + 18.500, 40, 14, 10.500, { c: SVET[i][1], m }) + rukoy(['От кого'], 105 - DVE / 2, y - 17, 40, 12, 8, { c: SVET[i][1], m }) + `<path d="${okrugl(105 - DVE / 2 - 27, y - 9, 54, 14, 5)}" fill="#fff" fill-opacity="${m === C ? 0.85 : 1}"${m === C ? '' : ' stroke="#222" stroke-width=".35"'}/>`); }).join(''), false),
    sheet(P, SKL.map(([, i], r) => { const y = 55 + r * 93.500; return [0, 1].map((s) => { const x = 105 + (s ? 1 : -1) * (DVE / 2); return [-22, -10, 2, 14].map((d, n) => rule(x - [33, 33, 29, 18][n], x + [33, 33, 29, 18][n], y + d)).join(''); }).join('') + (r === 0 ? text('внутренняя сторона: напечатайте на обороте или пишите от руки', 105, 8, 3.4, 's') : ''); }).join(''), false),
  ] },
  malenkie: { name: 'Маленькие, 24 штуки', alt: 'Маленькие сердечки со словами, 24 штуки на листе', listy: (m) => [sheet(P, SLOVA.map((s, i) => { const [x, y] = [33 + (i % 4) * 48, 31 + Math.floor(i / 4) * 46.500]; const n = (i + Math.floor(i / 4) * 3) % 6; return serdechko(x, y, 45.500, n, m, rukoy([s], x, y - 3, 30.500, 14, 9, { c: SVET[n][1], m })); }).join(''))] },
  pustye: { name: 'Для своих слов, 6 штук', alt: 'Валентинки-сердечки с линейками, 6 штук на листе', listy: (m) => poShest(Array(6).fill(0), (_, x, y, i) => serdechko(x, y, 94, [1, 0, 3, 4, 5, 2][i], m, (m === C ? `<path d="${ser(x, y - 2, 78)}" fill="#fff" fill-opacity=".8"/>` : '') + [-20, -9, 2, 13].map((d, n) => rule(x - [27, 29, 25, 16][n], x + [27, 29, 25, 16][n], y + d)).join(''))) },
};
/** Сердечки веером на карточку. */
export const kartSerdechek = (id, m) => { const r = { 's-frazami': [[30, 30, 0, 0], [71, 38, 2, 4], [46, 72, 5, 1]], 'so-zveryatami': [[29, 30, 0, 1], [71, 36, 1, 3], [48, 72, 5, 4]] }[id]; const s = (x, y, k, inner) => at(x, y, `<g transform="scale(${k})">${inner}</g>`); const fon = `<rect width="100" height="100" fill="${m === C ? '#fdeef2' : '#fff'}"/>`; if (r) return fon + r.map(([x, y, n, i]) => s(x, y, 0.5, id === 's-frazami' ? serdechko(0, 0, 94, i, m, vSerdechke(FRAZY[n], 0, 0, 94, i, m)) : soZveryom(KTO[n], 0, 0, i, m))).join(''); const l = SERDECHKI[id].listy(m)[0].replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>'); return fon + `<svg x="4" y="4" width="92" height="92" viewBox="${{ skladnye: '6 4 198 198', malenkie: '8 5 194 194', pustye: '6 5 198 198' }[id]}">${l}</svg>`; };

/* ---------- Складные открытки: лист вчетверо ---------- */
const stoit = (fig, x, y, h, m, lw = 0.6) => { const w = (fig.w * h) / fig.h; return vpisat(fig, x - w / 2, y - h, w, h, m, lw); };
const fonO = (c, m) => `<rect x="7" y="7" width="91" height="134.500" rx="5" fill="${cv(m, c)}"/>` + (m === C ? [[16, 48, 5], [89, 44, 6], [13, 92, 4], [92, 88, 4], [18, 126, 5], [88, 128, 5]].map(([x, y, w]) => `<path d="${ser(x, y, w)}" fill="#fff" fill-opacity=".9"/>`).join('') : '') + `<path d="${okrugl(10, 10, 85, 128.500, 4)}" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 0.8 : 0.4}" stroke-dasharray="2.6 1.8" stroke-linecap="round"/>`;
const risO = ([slova, fig], m) => rukoy(slova, 52.5, slova.length > 1 ? 30 : 27, 78, 26, 15, { m }) + (typeof fig === 'function' ? fig(m) : stoit(fig, 52.5, 134, Math.min(84, (78 * fig.h) / fig.w), m));
const slozhit = (q) => (m) => otkrytka({ title: '', fon: fonO(q[2], m), art: risO(q, m), start: q[3], podpis: q[4] ?? 'С любовью,' });
const bolshoeSerdce = (m) => serdechko(52.5, 88, 74, 2, m, rukoy(['Люблю', 'тебя'], 52.5, 82, 52, 36, 17, { c: '#fff', m }));
export const OTKRYTKI = {
  kotik: [['Мур тебе!'], G.kotik, '#ffd6e0', 'Хочу тебе сказать:'],
  mishka: [['Обнимаю!'], G.mishka, '#ffeac6', 'Обнимаю тебя, потому что'],
  pingviny: [['Вместе тепло'], G.pingviny, '#d9edfb', 'Мне с тобой тепло, потому что'],
  kapibara: [['С тобой', 'спокойно'], G.kapibara, '#dcf2dd', 'Мне с тобой хорошо, потому что'],
  edinorog: [['Ты — чудо!'], G.edinorog, '#ebe2fb', 'Ты чудо, потому что'],
  serdce: [['С любовью'], bolshoeSerdce, '#ffd6e0', 'Хочу тебе сказать:'],
};
export const KOMU = {
  mame: ['Маме', [['Мамочке'], G.mishka, '#ffd6e0', 'Мамочка, я тебя люблю!']],
  pape: ['Папе', [['Папе'], G.dinozavr, '#d9edfb', 'Папа, я тебя люблю!']],
  babushke: ['Бабушке', [['Бабушке'], G.kotik, '#ffeac6', 'Бабушка, я тебя люблю!']],
  dedushke: ['Дедушке', [['Дедушке'], G.ezhik, '#dcf2dd', 'Дедушка, я тебя люблю!']],
  sestre: ['Сестре', [['Сестрёнке'], G.zayka, '#ebe2fb', 'Сестрёнка, мне с тобой весело!']],
  bratu: ['Брату', [['Братику'], G.lyagushka, '#fff3c0', 'Братик, мне с тобой весело!']],
  podruge: ['Подруге', [['Подруге'], G.edinorog, '#ffe1d3', 'Мне с тобой хорошо, потому что', 'С теплом,']],
  drugu: ['Другу', [['Другу'], G.korgi, '#d6f3f0', 'Спасибо, что ты есть!', 'С теплом,']],
  uchitelyu: ['Учителю', [['Учителю'], G.sova, '#ebe2fb', 'Спасибо Вам за всё, чему учите!', 'С уважением,']],
  vospitatelyu: ['Воспитателю', [['Воспитателю'], G.osminog, '#d9edfb', 'Вас хватает на всех! Спасибо!', 'С уважением,']],
  lyubimomu: ['Любимому', [['Любимому'], G.pingviny, '#ffd6e0', 'Мне с тобой тепло, потому что']],
  lyubimoj: ['Любимой', [['Любимой'], G.lisyonok, '#ffeac6', 'Скажу без хитростей:']],
};
export const listOtkrytki = (q) => (m) => slozhit(q)(m);
export const kartOtkrytki = (q) => (m) => `<rect width="100" height="100" fill="${m === C ? '#fdeef2' : '#fff'}"/>` + listOtkrytki(q)(m).replace(/<svg class="sheet"[^>]*>/, '<svg x="16.5" y="3" width="67" height="94" viewBox="105.5 149 104 146">') + `<path d="M16.500 3H83.500V97H16.500Z" fill="none" stroke="${m === C ? '#e7b9c5' : '#777'}" stroke-width=".4"/>`;

/* ---------- Обнимашка: сердце с руками-гармошками ---------- */
const ZV = 11.5; // шаг сгибов
const ladoshka = (m) => det('M0 0H8C10 -7 17 -10 21 -8C24 -6.500 23 -3 19 -1C25 -1 29 3 29 9.500C29 17 24 21.500 16 21.500C10 21.500 7 20.500 6 19H0Z', SV, m, 0.7) + lin('M22 6.500C24.500 7 26 8 26.500 9.500M21 11.500C23.500 12 25 13 25.500 14.500', 0.4);
/** Рука слева направо: 14 звеньев и ладошка; levaya — ладошка слева. */
const ruka = (slova, levaya, m) => { const n = 14; const w = n * ZV; const bukvy = [...slova]; return at(levaya ? 29 : 0, 0, det(`M0 0H${w}V19H0Z`, RO, m, 0.7) + bukvy.map((c, i) => (c === ' ' ? '' : rukoy([c], (i * 2 + (levaya ? 0.5 : 1.5)) * ZV, 9.2, 9.6, 17, 13, { c: '#fff', m }))).join('') + sgib(Array.from({ length: n - 1 }, (_, i) => `M${f((i + 1) * ZV)} 0V19`).join('')) + (levaya ? `<g transform="scale(-1 1)">${ladoshka(m)}</g>` : at(w, 0, ladoshka(m)))); };
const telo = (x, y, w, m) => serdechko(x, y, w, 2, m, lico(x, y - w * 0.13, w * 0.085, m, 0.6) + rukoy(['Я тебя', 'люблю'], x, y + w * 0.17, w * 0.44, w * 0.24, w * 0.12, { c: '#fff', m }));
const rukaGotova = (slova, m, s = 8.2, n = 14, n0 = 0) => { return Array.from({ length: n }, (_, i) => { const [a, b] = i % 2 ? [4, 0] : [0, 4]; const d = `M${f(i * s)} ${a}L${f((i + 1) * s)} ${b}V${b + 19}L${f(i * s)} ${a + 19}Z`; const c = (i - n0) % 2 ? null : slova[(i - n0) / 2]; return det(d, i % 2 ? '#ff7f9f' : RO, m, 0.6) + (c && c !== ' ' ? rukoy([c], (i + 0.5) * s, 11.5, s * 0.9, 16, 11, { c: '#fff', m }) : ''); }).join(''); };
const obnimashka = {
  listy: (m) => [sheet(P, telo(105, 62, 112, m) + at(10, 124, ruka('ВОТ ТАК', true, m)) + at(10, 156, ruka('СИЛЬНО!', false, m)) +
    kak(['1. Вырежьте сердце и две руки.', '2. Сложите руки гармошкой по пунктирам.', '3. Приклейте руки сзади по бокам сердца:', '    слева «ВОТ ТАК», справа «СИЛЬНО!».', '4. Сожмите гармошки и вручите.', '    Потянут за ладошки, прочитают!'], 14, 204, 5, 9) + `<g transform="translate(137 222) scale(.265)">${vRyad(m)}</g>` + text('так получится', 163, 262, 3.8, 's'))],
  gotov: (m) => { const [s, n] = [6.2, 17]; const w = s * n; return [`<g transform="translate(34 -12) rotate(-64)">${at(0, -11.5, rukaGotova('СИЛЬНО!', m, s, n, 3))}${at(w, -9.5, ladoshka(m))}</g>` + `<g transform="translate(-34 -12) rotate(64)">${at(-w, -11.5, rukaGotova('ВОТ ТАК', m, s, n, 1))}<g transform="translate(${-w} -9.500) scale(-1 1)">${ladoshka(m)}</g></g>` + telo(0, 0, 92, m), [-108, -147, 216, 192]]; },
};
function vRyad(m) { return at(-128, 58, rukaGotova('ВОТ ТАК', m)) + `<g transform="translate(-128 62) scale(-1 1)">${ladoshka(m)}</g>` + at(98, 58, rukaGotova('СИЛЬНО!', m)) + at(213, 60, ladoshka(m)) + telo(42.5, 62, 120, m); }

/* ---------- Сердце-конверт: письмо внутри, кончик — крышка ---------- */
const KW = 190; const KU = KW / 100;
const [KY, KRY, LOP] = [100, 100 - 24.3 * KU, 100 + 10.85 * KU]; // середина, сгиб крышки, сгиб верхушек
const uzorS = (m) => (m === C ? Array.from({ length: 63 }, (_, i) => `<path d="${ser(14 + (i % 9) * 23 + (Math.floor(i / 9) % 2 ? 11 : 0), 16 + Math.floor(i / 9) * 28, 6)}" fill="#fff" fill-opacity=".55"/>`).join('') : '');
const pechat = (x, y, w, m) => det(ser(x, y, w), KR, m, 0.6) + (m === C ? `<path d="M${f(x - w * 0.3)} ${f(y - w * 0.12)}Q${f(x - w * 0.3)} ${f(y - w * 0.28)} ${f(x - w * 0.18)} ${f(y - w * 0.3)}" fill="none" stroke="#fff" stroke-width="${f(w * 0.06)}" stroke-linecap="round"/>` : '');
const adres = (x, y, w, h, m) => `<path d="${okrugl(x, y, w, h, 5)}" fill="#fff" ${o(0.4)}/>` + rukoy(['Кому'], x + 14, y + h * 0.36, 20, 12, 8.4, { m }) + rule(x + 27, x + w - 6, y + h * 0.4) + rukoy(['От кого'], x + 18, y + h * 0.72, 28, 12, 8.4, { m }) + rule(x + 36, x + w - 6, y + h * 0.76);
/** То же сердце кончиком вверх. */
const vverh = (x, y, w) => `<g transform="translate(${x} ${y}) scale(1 -1)">`;
const konvert = {
  listy: (m) => { const d = ser(0, 0, KW); return [sheet(P, vverh(105, KY) + det(d, RO, m, 0.7) + klip(d, `<g transform="translate(-105 -100)">${uzorS(m)}</g>`) + lin(d, 0.7) + '</g>' + adres(62, KRY + 6, 86, LOP - KRY - 12, m) + pechat(105, 34, 17, m) + sgib(`M${105 - 25 * KU} ${f(KRY)}V186M${105 + 25 * KU} ${f(KRY)}V186M57.500 ${f(KRY)}H152.500M57.500 ${f(LOP)}H152.500`) +
    [0, 1, 2].map((i) => pechat(30 + i * 24, 214, 19, m)).join('') + text('наклейки, чтобы запечатать', 54, 231, 3.6, 's') + kak(['1. Вырежьте сердце. На белой стороне', '    напишите письмо.', '2. Положите рисунком вниз, кончиком', '    от себя. Согните бока к середине.', '3. Согните вверх нижнюю часть.', '4. Опустите кончик: это крышка.', '    Заклейте наклейкой.'], 104, 209, 4.7, 8) + `<g transform="translate(20 240) scale(.52)">${konvert.gotov(m)[0]}</g>`)]; },
  gotov: (m) => [`<g transform="translate(-57 ${f(-KRY)})">` + `<path d="M${105 - 25 * KU} ${f(KRY)}H${105 + 25 * KU}V${f(LOP)}H${105 - 25 * KU}Z" fill="${cv(m, RO)}" ${o(0.9)}/>` + (m === C ? [[66, 80], [84, 104], [126, 104], [144, 80], [68, 112], [142, 112], [105, 114]].map(([x, y]) => `<path d="${ser(x, y, 6)}" fill="#fff" fill-opacity=".55"/>`).join('') : '') + det(`M${105 - 25 * KU} ${f(KRY)}Q${105 - 14} ${f(KRY + 24)} 105 ${f(KRY + 41)}Q${105 + 14} ${f(KRY + 24)} ${105 + 25 * KU} ${f(KRY)}Z`, '#ff7f9f', m, 0.9) + pechat(105, KRY + 38, 19, m) + '</g>', [-1.500, -2, 99, 70]],
};
/** Толстая стрелка: путь, конец и поворот наконечника. */
const strelka = (d, [x, y, a]) => `<path d="${d}" fill="none" stroke="#ff7a1a" stroke-width="5" stroke-linecap="round"/><path transform="translate(${x} ${y}) rotate(${a})" d="M-10 -9L0 0L-10 9" fill="none" stroke="#ff7a1a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Шаги конверта: лист, бока, верхушки, крышка. */
export const shagiKonverta = () => {
  const [a, b] = [105 - 25 * KU, 105 + 25 * KU]; const d = ser(0, 0, KW); const belo = '#fff7f9'; const q = (s) => `<rect width="100" height="100" fill="#fdeef2"/>${vPole(s, [4, 6, 202, 190], 4)}`;
  const serd = (c, extra = '') => vverh(105, KY) + det(d, c, C, 1.4) + extra + '</g>';
  const pismo = [0, 1, 2, 3, 4].map((i) => `<path d="M${66 + i} ${78 + i * 11}H${144 - i * 2}" stroke="#b9a3ab" stroke-width="1.6"/>`).join('');
  const boka = (x1, s) => klip(`M${s < 0 ? 0 : b} 0H${s < 0 ? a : 220}V200H${s < 0 ? 0 : b}Z`, serd(RO));
  const zagib = (s) => `<g transform="translate(${s < 0 ? 2 * a : 2 * b} 0) scale(-1 1)">${boka(0, s)}</g>`;
  const sred = klip(`M${a} 0H${b}V200H${a}Z`, serd(belo)) + zagib(-1) + zagib(1) + lin(`M${a} ${f(KRY)}V186M${b} ${f(KRY)}V186`, 1.4);
  const bezNiza = klip(`M${a - 2} 0H${b + 2}V${f(LOP)}H${a - 2}Z`, sred) + lin(`M${a} ${f(LOP)}H${b}`, 1.4);
  const podnyat = `<g transform="translate(0 ${f(2 * LOP)}) scale(1 -1)">${klip(`M${a} ${f(LOP)}H${b}V200H${a}Z`, serd('#ffb3c6'))}</g>` + lin(`M${a} ${f(KRY + 2)}V${f(LOP)}H${b}V${f(KRY + 2)}`, 1.4);
  return [
    q(serd(RO) + pechat(105, 34, 17, C) + adres(62, KRY + 6, 86, LOP - KRY - 12, C)),
    q(serd(belo) + pismo + lin(`M${a} ${f(KRY)}V186M${b} ${f(KRY)}V186`, 0.8, ' stroke-dasharray="5 4"') + strelka('M26 112Q50 74 86 104', [86, 104, 44]) + strelka('M184 112Q160 74 124 104', [124, 104, 136])),
    q(bezNiza + podnyat + strelka('M166 158Q186 120 158 92', [158, 92, 226])),
    q(`<g transform="translate(${f(105 - 1.7 * 47.5)} 50) scale(1.7)">${konvert.gotov(C)[0]}</g>`),
  ];
};

/* ---------- Гармошка из сердец ---------- */
const GW = 66; const GS = GW * 0.86; const GH = GW * 0.92;
const ryadSerdec = (x, y, n0, slova, m, yazyk) => { const c = [0, 1, 2].map((i) => [x + GW / 2 + i * GS, y + GH / 2]); const d = c.map((p) => ser(...p, GW)); const [y1, y2] = [y + 0.0935 * GH, y + 0.5315 * GH]; return (yazyk ? det(`M${f(c[2][0] + GW * 0.44)} ${f(y1 + 6)}H${f(c[2][0] + GW * 0.44 + 13)}V${f(y2 - 6)}H${f(c[2][0] + GW * 0.44)}Z`, '#fff', m, 0.4) + `<text class="s" font-size="3" transform="translate(${f(c[2][0] + GW * 0.5 + 6.500)} ${f((y1 + y2) / 2)}) rotate(90)">клей</text>` : '') + `<g fill="#222" stroke="#222" stroke-width="1.2" stroke-linejoin="round">${d.map((q) => `<path d="${q}"/>`).join('')}</g>` + d.map((q, i) => klip(`M${f(i ? c[i][0] - GS / 2 : -9)} 0H${f(i < 2 ? c[i][0] + GS / 2 : 230)}V300H${f(i ? c[i][0] - GS / 2 : -9)}Z`, `<path d="${q}" fill="${cv(m, SVET[(n0 + i) % 6][0])}"/>`) + (slova ? rukoy(slova[i], c[i][0], c[i][1] - 5, 44, 30, 11, { c: SVET[(n0 + i) % 6][1], m }) : '')).join('') + sgib([0, 1].map((i) => `M${f(c[i][0] + GS / 2)} ${f(y1)}V${f(y2)}`).join('')); };
const GSL = [[['Тебе'], ['Ты моё', 'солнышко,'], ['моя', 'радость,']], [['мой', 'праздник,'], ['моё', 'тепло.'], ['Люблю', 'тебя!']]];
const garmoshka = {
  listy: (m) => [sheet(P, ryadSerdec(10, 9, 1, GSL[0], m, true) + ryadSerdec(10, 73, 4, GSL[1], m) + ryadSerdec(10, 141, 0, null, m, true) + ryadSerdec(10, 205, 3, null, m) + kak(['Вырежьте ряды целиком, не разрезая сердца между собой. Склейте по два ряда, сложите гармошкой.', 'Второй ряд пустой: напишите свои слова или приклейте маленькие фотографии.'], 12, 275, 4, 6.6))],
  gotov: (m) => [[0, 1, 2, 3].map((i) => { const x = i * 38; return `<g transform="translate(${x} ${i % 2 ? 9 : 0}) skewY(${i % 2 ? -13 : 13}) scale(.72 1)">${serdechko(33, 40, GW, [1, 4, 3, 2][i], m, rukoy([['Тебе'], ['Ты моё', 'солнышко'], ['моя', 'радость'], ['Люблю!']][i], 33, 35, 44, 30, 12, { c: SVET[[1, 4, 3, 2][i]][1], m }))}</g>`; }).join(''), [-3, 2, 168, 96]],
};

/* ---------- Книжечка на один лист: почему я тебя люблю ---------- */
const [BW, BH] = [74.25, 105];
const STR = [
  ['#ff9db5', ['Почему', 'я тебя', 'люблю'], G.kotik], ['#ffeac6', ['С тобой', 'весело'], G.dinozavr], ['#d9edfb', ['С тобой', 'тепло'], G.pingviny], ['#dcf2dd', ['Ты умеешь', 'слушать'], G.zayka],
  ['#ebe2fb', ['Ты даёшь', 'мудрые советы'], G.sova], ['#ffe1d3', ['Ты всегда', 'рядом'], G.korgi], ['#fff3c0', ['А ещё', 'потому, что'], null], ['#ffd6e0', ['Просто', 'люблю!'], G.mishka],
];
const stranichka = ([c, slova, fig], i, m) => `<rect width="${BW}" height="${BH}" fill="${cv(m, c)}"/><path d="${okrugl(5, 5, BW - 10, BH - 10, 5)}" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 0.8 : 0.4}" stroke-dasharray="2.6 1.8" stroke-linecap="round"/>` + rukoy(slova, BW / 2, i ? 23 : 28, 56, i ? 24 : 38, i ? 10.500 : 13, { c: i ? BO : '#fff', pustye: !i, m }) + (fig ? stoit(fig, BW / 2, 96, Math.min(i ? 56 : 46, (56 * fig.h) / fig.w), m) : [46, 58, 70, 82].map((y) => rule(13, BW - 13, y)).join(''));
const knizhka = {
  listy: (m) => [sheet(L, MINIBOOK8_LAYOUT.map(({ position, col, row, rotate }) => `<g transform="translate(${col * BW} ${row * BH})${rotate ? ` rotate(180 ${BW / 2} ${BH / 2})` : ''}">${stranichka(STR[position - 1], position - 1, m)}</g>`).join('') + sgib(`M${BW} 0V210M${BW * 2} 0V210M${BW * 3} 0V210M0 ${BH}H${BW}M${BW * 3} ${BH}H297`) + rez(`M${BW} ${BH}H${BW * 3}`), false)],
  gotov: (m) => [at(60, 3, `<g transform="skewY(-7)">${stranichka(STR[1], 1, m)}<path d="M0 0H${BW}V${BH}H0Z" fill="none" ${o(0.9)}/></g>`) + at(0, 0, `${stranichka(STR[0], 0, m)}<path d="M0 0H${BW}V${BH}H0Z" fill="none" ${o(0.9)}/>`), [-2, -8, 140, 118]],
};

/* ---------- Пазл ---------- */
/** Край кусочка от a до b с замочком в сторону s. */
const zamok = ([ax, ay], [bx, by], s) => { const [dx, dy] = [bx - ax, by - ay]; const t = (u, v) => `${f(ax + dx * u - dy * v * s)} ${f(ay + dy * u + dx * v * s)}`; return `M${t(0, 0)}C${t(0.2, 0)} ${t(0.5, -0.1)} ${t(0.4, 0.1)}C${t(0.3, 0.3)} ${t(0.7, 0.3)} ${t(0.6, 0.1)}C${t(0.5, -0.1)} ${t(0.8, 0)} ${t(1, 0)}`; };
const PK = 4; const PW = 192; const PH2 = PW * 0.92;
const liniiPazla = (x, y) => { const [w, h] = [PW / PK, PH2 / PK]; const out = []; for (let r = 0; r < PK; r++) for (let c = 0; c < PK; c++) { if (r === 0 && c === 1) out.push(`M${f(x + 2 * w)} ${f(y + PH2 * 0.17)}V${f(y + h)}`); else if (c < PK - 1 && (r < PK - 1 || c === 1)) out.push(zamok([x + (c + 1) * w, y + r * h], [x + (c + 1) * w, y + (r + 1) * h], (r + c) % 2 ? 1 : -1)); if (r < PK - 1) out.push(zamok([x + c * w, y + (r + 1) * h], [x + (c + 1) * w, y + (r + 1) * h], (r + c) % 2 ? -1 : 1)); } return out.join(''); };
const pazlRis = (m, linii = true) => { const d = ser(105, 98, PW); return det(d, '#ff9db5', m, 0.8) + klip(d, `<g transform="translate(0 0)">${uzorS(m)}</g>` + (m === C ? `<path d="${ser(105, 92, 128)}" fill="#fff" fill-opacity=".6"/>` : lin(ser(105, 92, 128), 0.5)) + vpisat(G.pingviny, 58, 42, 94, 84, m, 0.7) + rukoy(['Мы подходим', 'друг другу'], 105, 144, 78, 28, 14, { m }) + (linii ? `<path d="${liniiPazla(105 - PW / 2, 98 - PH2 / 2)}" fill="none" stroke="${m === C ? '#8f1f3f' : '#222'}" stroke-width=".55"/>` : '')) + lin(d, 0.9); };
export const pazlLinii = () => `<path d="${ser(105, 98, PW)}" fill="#fff" stroke="#000" stroke-width=".4"/>` + klip(ser(105, 98, PW), `<path d="${liniiPazla(105 - PW / 2, 98 - PH2 / 2)}" fill="none" stroke="#000" stroke-width=".4"/>`);
const pazl = {
  listy: (m) => [sheet(P, pazlRis(m) + kak(['1. Наклейте лист на тонкий картон и вырежьте сердце.', '2. На обороте напишите письмо. Прочитать его можно, только когда соберёшь.', '3. Разрежьте по линиям и сложите кусочки в конверт.', 'Кусочков 14: такой пазл соберёт и дошкольник.'], 14, 212, 5, 10))],
  gotov: (m) => [pazlRis(m), [6, 6, 198, 184]],
};

/* ---------- Колесо комплиментов ---------- */
const KR8 = [['Ты моё', 'солнышко'], ['С тобой', 'весело'], ['Ты чудо!'], ['У тебя', 'золотое', 'сердце'], ['С тобой', 'тепло'], ['Ты моя', 'радость'], ['Ты лучше', 'всех!'], ['Люблю', 'тебя!']];
const R = 92; const [R1, R2] = [40, 84];
const sektor = (r1, r2, a) => { const t = (r, u) => `${f(r * Math.sin((u * Math.PI) / 180))} ${f(-r * Math.cos((u * Math.PI) / 180))}`; return `M${t(r1, -a)}L${t(r2, -a)}A${r2} ${r2} 0 0 1 ${t(r2, a)}L${t(r1, a)}A${r1} ${r1} 0 0 0 ${t(r1, -a)}Z`; };
const osnova = (m, slova = true) => det(krug(0, 0, R), '#fff', m, 0.8) + KR8.map((s, i) => `<g transform="rotate(${i * 45})">${det(sektor(18, R - 1, 22.5), ['#ffd6e0', '#ffeac6', '#dcf2dd', '#d9edfb', '#ebe2fb', '#ffe1d3', '#d6f3f0', '#fff3c0'][i], m, 0.5)}${slova ? rukoy(s, 0, -63, 38, 30, 9.500, { m }) : ''}</g>`).join('') + det(krug(0, 0, 18), '#ff9db5', m, 0.6) + '<circle r="1.200" fill="#222"/>';
const krishka = (m, okno) => { const d = krug(0, 0, R); return `<path d="${d}${okno ? sektor(R1, R2, 20) : ''}" fill="${cv(m, '#ff9db5')}" fill-rule="evenodd" ${o(0.8)}/>` + (m === C ? Array.from({ length: 24 }, (_, i) => { const a = 36 + (i * 288) / 23; return `<path d="${ser(...povernut([[0, -84]], a)[0], 6)}" fill="#fff" fill-opacity=".8"/>`; }).join('') : '') + (okno ? '' : det(sektor(R1, R2, 20), '#fff', m, 0.6) + text('вырезать', 0, -60, 5, 's')) + vpisat(G.lisyonok, -29, 9, 58, 66, m, 0.7) + rukoy(['Крути!'], -52, -16, 40, 16, 13, { c: '#fff', pustye: true, m }) + rukoy(['Читай!'], 52, -16, 40, 16, 13, { c: '#fff', pustye: true, m }) + det(krug(0, 0, 4.6), ZHEL, m, 0.5) + '<circle r="1.200" fill="#222"/>'; };
const koleso = {
  listy: (m) => [
    sheet(P, at(105, 104, osnova(m)) + kak(['1. Вырежьте оба круга. В верхнем вырежьте окошко.', '2. Положите круг с окошком сверху и проколите середину обоих.', '3. Скрепите: подойдёт гвоздик-кнопка для бумаги, кусочек проволоки', '    или нитка с двумя пуговицами.', '4. Крутите нижний круг, в окошке будут новые слова.'], 14, 216, 5, 10)),
    sheet(P, at(105, 104, krishka(m, false)) + text('верхний круг: окошко вырезать', 105, 206, 4, 's')),
    sheet(P, at(105, 104, osnova(m, false)) + rukoy(['Своё колесо'], 105, 212, 80, 14, 11, { m }) + kak(['Этот круг пустой. Напишите комплименты сами, по одному в каждом секторе.', 'Начинайте строчку от левого края сектора, слова ставьте ближе к краю круга.'], 24, 230, 5, 9)),
  ],
  gotov: (m) => [`<g transform="rotate(45)">${osnova(m)}</g>` + krishka(m, true), [-95, -95, 190, 190]],
};

/* ---------- Закладки-уголки ---------- */
const UA = 35; // сторона квадрата
const UG = [['Тебе', 0], ['Мур!', 1], ['Люблю', 2], ['Ура!', 3], ['Читай!', 4], ['Моё', 5]];
const ugolok = ([slovo, i], m) => { const [c, t] = SVET[i]; const a = UA; const lob = `M0 0A${a / 2} ${a / 2} 0 0 1 ${a} 0V${a}H0A${a / 2} ${a / 2} 0 0 1 0 0Z`; return det(`M${a} 0L${2 * a} ${a}H${a}Z`, '#fff', m, 0.5) + det(`M0 ${a}L${a} ${2 * a}V${a}Z`, '#fff', m, 0.5) + det(lob, c, m, 0.7) + sgib(`M${a} 0V${a}H0`) + `<g transform="translate(${a / 2} ${a / 2}) rotate(-45)">${lico(0, -9, 3.6, m, 0.5)}${rukoy([slovo], 0, 4.500, 27, 11, 8, { c: t, m })}</g>` + `<text class="s" font-size="2.8" x="${a + 11}" y="${a - 5}">клей</text>`; };
const ugolki = {
  listy: (m) => [sheet(P, UG.map((q, i) => at(28 + (i % 2) * 97, 27 + Math.floor(i / 2) * 82, ugolok(q, m))).join('') + kak(['Вырежьте вместе с белыми треугольниками. Согните их назад и склейте друг с другом:', 'получится кармашек. Наденьте его на уголок страницы, сердечко окажется сверху.'], 12, 272, 4.4, 7.4))],
  gotov: (m) => [`<path d="M8 6H92V96H8Z" fill="${cv(m, '#fffdf6')}" ${o(1)}/>` + lin('M20 24H60M20 34H80M20 44H80M20 54H80M20 64H70M20 74H56', 1.6).replaceAll('#222', '#b9b4a6') + `<g transform="translate(92 96) scale(1.050) translate(-${UA} -${UA})">${det(`M0 0A${UA / 2} ${UA / 2} 0 0 1 ${UA} 0V${UA}H0A${UA / 2} ${UA / 2} 0 0 1 0 0Z`, SVET[2][0], m, 0.9)}<g transform="translate(${UA / 2} ${UA / 2}) rotate(-45)">${lico(0, -9, 3.6, m, 0.5)}${rukoy(['Люблю'], 0, 4.500, 27, 11, 8, { c: '#fff', m })}</g></g>`, [6, 4, 90, 95]],
};

/* ---------- Для леденца на палочке ---------- */
const LED = [['Сладкой', 'жизни!'], ['Ты просто', 'конфетка'], ['Сладкий', 'привет!'], ['Съешь', 'меня!'], ['Моей', 'сластёне'], ['Чтобы', 'улыбаться']];
const palochka = (x, y1, y2) => `<path d="M${x} ${y1}V${y2}" stroke="#222" stroke-width="4.400" stroke-linecap="round"/><path d="M${x} ${y1}V${y2}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
const ledenec = (x, y, m) => det(krug(x, y, 14), '#ff9f3b', m, 0.8) + (m === C ? `<path d="M${x - 8} ${y - 3}Q${x - 6} ${y - 9} ${x} ${y - 9}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` : '');
const podLedenec = (q, x, y, i, m, est) => serdechko(x, y, 92, i, m, rukoy([q[0]], x - 21.500, y - 22.500, 29, 12, 8.200, { c: SVET[i][1], m }) + rukoy([q[1]], x + 21.500, y - 22.500, 29, 12, 8.200, { c: SVET[i][1], m }) + (est ? '' : `<circle cx="${x}" cy="${y - 1}" r="13" fill="none" stroke="${m === C ? '#fff' : '#777'}" stroke-width=".5" stroke-dasharray="2 1.6"/>` + rez(`M${x - 6} ${y + 15}H${x + 6}M${x - 6} ${y + 27}H${x + 6}`)));
const ledency = {
  listy: (m) => [sheet(P, LED.map((q, i) => podLedenec(q, ...SHEST[i], i, m)).join('') + text('Прорежьте розовые чёрточки и проденьте в них палочку леденца.', 105, 288.500, 3.8, 's'), true)],
  gotov: (m) => [podLedenec(LED[0], 50, 50, 0, m, true) + palochka(50, 60, 97) + `<path d="M44 65H56V77H44Z" fill="${cv(m, SVET[0][0])}"/>` + rez('M44 65H56M44 77H56') + ledenec(50, 49, m), [2, 5, 96, 96]],
};

/* ---------- Плетёное сердце ---------- */
const PL = 57;
const polosa = (c, c2, m) => { const d = `M0 ${PL / 2}A${PL / 2} ${PL / 2} 0 0 1 ${PL} ${PL / 2}V${PL * 2.5}A${PL / 2} ${PL / 2} 0 0 1 0 ${PL * 2.5}Z`; return det(d, c, m, 0.7) + klip(d, Array.from({ length: 36 }, (_, i) => `<path d="${ser(9.5 + (i % 3) * 19, 8 + Math.floor(i / 3) * 14, 5)}" fill="${m === C ? c2 : 'none'}"${m === C ? '' : ' stroke="#222" stroke-width=".3"'}/>`).join('')) + lin(d, 0.7) + sgib(`M0 ${PL * 1.5}H${PL}`) + rez([1, 2].map((i) => `M${f((i * PL) / 3)} ${PL / 2 - 1.5}V${PL * 2.5 + 1.5}`).join('')); };
const pletyonoeGotovo = (m) => { const a = 60; const k = a / 3; return `<g transform="translate(60 26) rotate(45)">` + det(`M0 0A${a / 2} ${a / 2} 0 0 0 0 ${a}Z`, '#ffd6e0', m, 0.8) + det(`M0 0A${a / 2} ${a / 2} 0 0 1 ${a} 0Z`, KR, m, 0.8) + Array.from({ length: 9 }, (_, i) => det(`M${(i % 3) * k} ${Math.floor(i / 3) * k}h${k}v${k}h${-k}Z`, i % 2 ? KR : '#ffd6e0', m, 0.7)).join('') + '</g>'; };
const pletyonoe = {
  listy: (m) => [sheet(P, at(12, 11, polosa(KR, '#ff8fa0', m)) + at(76, 11, polosa('#ffd6e0', '#fff', m)) + `<g transform="translate(139 16) scale(.52)">${pletyonoeGotovo(m)}</g>` + text('так получится', 170, 84, 3.8, 's') +
    kak(['Это сердце', 'ещё и кармашек:', 'внутрь поместится', 'записка или', 'конфета.'], 142, 98, 4.5, 7.5) + kak(['1. Вырежьте две детали. Каждую сложите пополам по пунктиру, рисунком наружу.', '2. Прорежьте розовые линии сразу через два слоя.', '3. Возьмите детали уголком: круглые края смотрят от вас, сгибы друг к другу.', '4. Первую полоску проденьте внутрь первой петли, следующая петля ложится внутрь неё.', '    Так до конца: то внутрь, то снаружи.', '5. Со второй полоской наоборот: сначала снаружи. С третьей снова как с первой.', '6. Подвиньте полоски к краям, и сердце раскроется, как мешочек.'], 12, 200, 4.5, 9))],
  gotov: (m) => [pletyonoeGotovo(m), [-7, -12, 134, 126]],
};

/* ---------- Сердце с дверцами для фото ---------- */
const FX = 105; const FY = 219; const FW = 112;
const stvorka = 0.36 * FW;
const FH = FW * 0.92;
/** Высота края сердца над и под линией x = ±0.36 ширины. */
const [DV, DN] = [FY - 0.5 * FH, FY + 0.1815 * FH];
const dverca = (m) => det(ser(FX, FY, FW), KR, m, 0.7) + rukoy(['Кто'], FX - 21, FY - 13, 31, 20, 13, { c: '#fff', m }) + rukoy(['там?'], FX + 21, FY - 13, 31, 20, 13, { c: '#fff', m }) + lin(`M${FX} ${f(FY - FH * 0.326)}V${f(FY + FH / 2)}`, 0.5) + [-1, 1].map((s) => det(krug(FX + s * 6, FY + 6, 2.6), ZHEL, m, 0.5)).join('');
/** Что резать: верх и низ сердца между сгибами и середина. */
const rezDveri = () => klip(`M${f(FX - stvorka)} 140H${f(FX + stvorka)}V297H${f(FX - stvorka)}Z`, rez(ser(FX, FY, FW)).replace(/stroke-width="[^"]*"/, 'stroke-width=".9"')) + rez(`M${FX} ${f(FY - FH * 0.326)}V${f(FY + FH / 2)}`);
const fonF = (m) => klip(okrugl(9, 150, 192, 138, 5), `<rect x="9" y="150" width="192" height="138" fill="${cv(m, '#ffd6e0')}"/>` + (m === C ? Array.from({ length: 40 }, (_, i) => `<path d="${ser(18 + (i % 8) * 25 + (Math.floor(i / 8) % 2 ? 12 : 0), 162 + Math.floor(i / 8) * 28, 6)}" fill="#fff" fill-opacity=".8"/>`).join('') : '')) + lin(okrugl(9, 150, 192, 138, 5), 0.8);
const dveri = {
  listy: (m) => [
    sheet(P, fonF(m) + dverca(m) + stoit(G.korgi, 30, 284, 46, m) + stoit(G.kotik, 180, 284, 46, m) + rukoy(['В моём сердце живёт…'], 105, 160, 150, 14, 11, { m }) + sgib(`M${f(FX - stvorka)} ${f(DV + 1)}V${f(FY + FH * 0.19)}M${f(FX + stvorka)} ${f(DV + 1)}V${f(FY + FH * 0.19)}M9 148.500H201`) + rezDveri() + `<g transform="rotate(180 105 74.25)">${rukoy(['Кому'], 40, 60, 40, 12, 9, { m })}${rule(58, 168, 63)}${rukoy(['От кого'], 44, 82, 44, 12, 9, { m })}${rule(68, 168, 85)}</g>` + ADRES, false),
    sheet(P, det(ser(105, 74, 124), '#fff', m, 0.6) + text('сюда фото', 105, 66, 8, 's') + text('или рисунок', 105, 78, 8, 's') + kak(['1. Согните первый лист пополам: спереди сердце, сзади «Кому».', '2. Прорежьте только розовые линии. Пунктиры по бокам не режьте:', '    на них держатся створки. Это делает взрослый.', '3. Согните створки наружу по пунктирам.', '4. Вырежьте фото по сердцу с этого листа. Приклейте его внутри открытки, за дверцами.', '5. Закройте створки. Кто в сердце? Открой и увидишь!'], 14, 160, 4.9, 10) + `<g transform="translate(118 220) scale(.36)"><g transform="translate(0 -148)">${dveriGotovo(m)}</g></g>`),
  ],
  gotov: (m) => [dveriGotovo(m), [6, 147, 198, 144]],
};
function dveriGotovo(m) { const mezhdu = (x1, x2, s) => klip(`M${f(Math.min(x1, x2))} 140H${f(Math.max(x1, x2))}V297H${f(Math.min(x1, x2))}Z`, s); const skl = (s) => { const x = FX + s * stvorka; return `<g transform="translate(${f(x)} 0) scale(-.55 1) translate(${f(-x)} 0)">${mezhdu(x, FX, det(ser(FX, FY, FW), '#fff', m, 1) + lin(`M${FX} ${f(FY - FH * 0.326)}V${f(FY + FH / 2)}M${f(x)} ${f(DV)}V${f(DN)}`, 1.8))}</g>`; }; return fonF(m) + det(ser(FX, FY, FW), KR, m, 0.8) + mezhdu(FX - stvorka, FX + stvorka, det(ser(FX, FY, FW), '#fff7e0', m, 0.8) + klip(ser(FX, FY, FW), stoit(G.kapibara, FX, FY + 40, 70, m)) + lin(ser(FX, FY, FW), 0.8)) + skl(-1) + skl(1) + stoit(G.korgi, 30, 284, 46, m) + stoit(G.kotik, 180, 284, 46, m) + rukoy(['В моём сердце живёт…'], 105, 160, 150, 14, 11, { m }); }

/* ---------- Объёмная со ступеньками ---------- */
const serdca = (list) => (m) => list.map(([x, y, w, c]) => det(ser(x, y, w), c, m, 0.5)).join('');
const obyomnaya = obyomnayaO({
  name: 'Пингвины и зверята', stena: ['#ff8fb0', '#ffe6ec'], pol: ['#fff1f4', '#ffd9e3'], titul: 'ЛЮБЛЮ ТЕБЯ!', oblozhka: ['ЛЮБЛЮ', 'ТЕБЯ!'], slovo: 'Почему я тебя люблю',
  melochi: serdca([[24, 60, 12, '#fff'], [186, 60, 12, '#fff'], [46, 78, 9, '#ffd6e0'], [164, 78, 9, '#ffd6e0'], [62, 54, 8, '#fff'], [148, 54, 8, '#fff'], [22, 96, 8, '#ffd6e0'], [188, 96, 8, '#ffd6e0']]),
  znak: (x, y, r, c, m, lw) => det(ser(x, y, r * 1.8), '#fff', m, lw),
  figury: [[G.ezhik, 56], [G.pingviny, 76], [G.zayka, 66]], zad: () => '',
});

export const PODELKI = {
  obnimashka: ['Обнимашка', 'Валентинка-обнимашка: сердце с руками-гармошками, шаблон', obnimashka],
  konvert: ['Сердце-конверт', 'Сердце-конверт: валентинка из бумаги, шаблон', konvert],
  garmoshka: ['Гармошка из сердец', 'Валентинка-гармошка: шесть сердечек, шаблон', garmoshka],
  knizhka: ['Книжечка «Почему я тебя люблю»', 'Книжечка «Почему я тебя люблю»: из одного листа А4', knizhka],
  pazl: ['Пазл с письмом', 'Валентинка-пазл: сердце с письмом на обороте, 14 кусочков', pazl],
  koleso: ['Колесо комплиментов', 'Колесо комплиментов: валентинка с окошком, шаблон', koleso],
  dveri: ['Сердце с дверцами для фото', 'Валентинка с фото: в сердце открываются дверцы, шаблон', dveri],
  obyomnaya: ['Объёмная открытка', 'Объёмная валентинка: фигурки встают, когда открываешь, шаблон', obyomnaya],
  pletyonoe: ['Плетёное сердце', 'Плетёное сердце из бумаги: две детали, шаблон', pletyonoe],
  ledency: ['Для леденца на палочке', 'Валентинки для леденца: сердечки с прорезями, 6 штук', ledency],
  ugolki: ['Закладки-уголки', 'Закладка-уголок «Сердечко»: 6 штук на листе, шаблон', ugolki],
};

/* ---------- Почта валентинок ---------- */
const bukvy = (ryady, x, y, w, h, m) => slovami(ryady, 'gladkie', x, y, w, h, m, 0.8);
const vyveska = (m) => sheet(L, `<path d="${okrugl(6, 6, 285, 198, 8)}" fill="${cv(m, '#ffe3ea')}" ${o(0.8)}/>` + (m === C ? serdechkami(okrugl(6, 6, 285, 198, 8), 9, 6, 22, 20, 32, 34, 8, '#ffc2d0') : '') + bukvy(['ПОЧТА'], 62, 18, 173, 52, m) + bukvy(['ВАЛЕНТИНОК'], 20, 78, 257, 42, m) + stoit(G.sova, 148.5, 200, 72, m) + stoit(G.korgi, 62, 200, 66, m) + stoit(G.kotik, 236, 200, 66, m));
const korobka = (m) => sheet(P, `<path d="${okrugl(9, 9, 192, 279, 8)}" fill="${cv(m, '#ff9db5')}" ${o(0.8)}/>` + (m === C ? serdechkami(okrugl(9, 9, 192, 279, 8), 6, 10, 20, 22, 34, 29, 8, '#ffb8c9') : '') + `<path d="${okrugl(30, 24, 150, 18, 9)}" fill="#fff" ${o(0.7)}/>` + rez('M42 33H168') + text('прорежьте щель', 105, 39.500, 3.8, 's') + det('M98 47H112V58H120L105 72L90 58H98Z', ZHEL, m, 0.8) + bukvy(['ПОЧТА', 'ВАЛЕНТИНОК'], 26, 78, 158, 62, m) + serdechko(105, 214, 148, 1, m, vpisat(G.korgi, 67, 157, 76, 92, m, 0.8)));
const znachok = (x, y, fig, c, m) => det(krug(x, y, 44), c, m, 0.8) + `<circle cx="${x}" cy="${y}" r="40.500" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 0.9 : 0.4}" stroke-dasharray="2.6 1.8"/>` + vpisat(fig, x - 27, y - 37, 54, 50, m, 0.7) + det(okrugl(x - 38, y + 14, 76, 15, 5), '#fff', m, 0.6) + rukoy(['Почтальон'], x, y + 21.500, 66, 13, 11.500, { m });
const znachki = (m) => sheet(P, [[G.korgi, '#ffd6e0'], [G.sova, '#ebe2fb'], [G.zayka, '#d9edfb'], [G.lisyonok, '#ffeac6'], [G.kotik, '#dcf2dd'], [G.mishka, '#fff3c0']].map(([g, c], i) => znachok(56 + (i % 2) * 98, 54 + Math.floor(i / 2) * 93, g, c, m)).join(''));
const PRAVILA = ['Напиши валентинку. Подпиши, кому она.', 'Не хочешь подписываться? Можно без имени.', 'Опусти в коробку до большой перемены.', 'Почтальоны разнесут всё в конце дня.', 'Пишем только добрые слова.', 'Валентинку получает каждый в классе!'];
const pravila = (m) => sheet(P, `<path d="${okrugl(9, 9, 192, 279, 8)}" fill="${cv(m, '#d9edfb')}" ${o(0.8)}/>` + `<path d="${okrugl(18, 62, 174, 150, 7)}" fill="#fff" ${o(0.6)}/>` + bukvy(['ПРАВИЛА', 'ПОЧТЫ'], 40, 14, 130, 44, m) + PRAVILA.map((s, i) => det(ser(30, 76 + i * 23.500, 12), KR, m, 0.6) + `<text x="30" y="${77.500 + i * 23.5}" font-size="5.6" class="b" style="fill:${m === C ? '#fff' : '#222'}">${i + 1}</text>` + text(s, 41, 78 + i * 23.5, 6.8, 'l')).join('') + stoit(G.ulitka, 62, 282, 60, m) + stoit(G.osminog, 148, 282, 60, m));
export const POCHTA = {
  vyveska: ['Вывеска', 'Почта валентинок: вывеска на стену, лист А4', vyveska],
  korobka: ['На коробку', 'Почта валентинок: оформление коробки с прорезью, лист А4', korobka],
  znachki: ['Значки почтальонов', 'Значки «Почтальон» для почты валентинок, 6 штук', znachki],
  pravila: ['Правила почты', 'Правила почты валентинок для класса, лист А4', pravila],
};
const vRamke = (s, m) => { const lezha = s.includes('width="297mm"'); return `<rect width="100" height="100" fill="${m === C ? '#fdeef2' : '#fff'}"/><svg x="${lezha ? 3 : 18}" y="${lezha ? 17 : 4}" width="${lezha ? 94 : 64}" height="${lezha ? 66.5 : 92}" viewBox="0 0 ${lezha ? '297 210' : '210 297'}">${s.replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</svg>`; };
export const kartLista = (ris) => (m) => vRamke(ris(m), m);
export const kartPodelki = (q) => (m) => `<rect width="100" height="100" fill="${m === C ? '#fdeef2' : '#fff'}"/>${vPole(...q.gotov(m), 5)}`;

/* ---------- Купоны ---------- */
export const KUPONY = [[G.mishka, ['Обнимашки', 'без очереди']], [VESHCHI.chashka, ['Завтрак', 'в постель']], [G.sova, ['Кино', 'выбираешь', 'ты']], [E.picca, ['Ужин', 'на твой', 'вкус']], [VESHCHI.chasy, ['Гуляем,', 'сколько', 'захочешь']], [G.kapibara, ['Выходной', 'от домашних', 'дел']], [VESHCHI.lampochka, ['Исполняю', 'одно твоё', 'желание']], [VESHCHI.kosmos, ['Целый день', 'без споров']]];

/* ---------- Главная картинка 540 × 360: валентинки на столе ---------- */
export const scenaValentinki = () => {
  const m = C;
  const lezhit = (x, y, a, k, inner) => `<g style="filter:drop-shadow(.8px 1.6px 1.4px rgba(90,50,20,.42))">${at(x, y, inner, a, k)}</g>`;
  const otkr = (q) => '<path d="M0 0H105V148.500H0Z" fill="#fff"/>' + fonO(q[2], m) + lin(okrugl(7, 7, 91, 134.500, 5), 0.8) + risO(q, m);
  const mal = (nabor, n, i) => malenkaya(NABORY[nabor][2][n], i, m);
  const slovo = (x, y, a, i, s) => lezhit(x, y, a, 1, serdechko(0, 0, 44, i, m, rukoy([s], 0, -3, 30, 14, 9, { c: SVET[i][1], m })));
  return '<rect width="540" height="360" fill="#f3dcbd"/>' + [72, 144, 216, 288].map((y) => `<path d="M0 ${y}H540" stroke="#e5c69d" stroke-width="1.6"/>`).join('') +
    lezhit(26, 32, -6, 1.16, otkr(OTKRYTKI.pingviny)) + lezhit(172, 20, 4, 1.06, mal('vkusnye', 1, 0)) + lezhit(290, 30, -5, 1.06, mal('veshchi', 1, 3)) + lezhit(414, 14, 5, 1.06, mal('zveryata', 2, 2)) +
    lezhit(238, 166, -5, 1.16, soZveryom(KTO[0], 0, 0, 1, m)) + lezhit(320, 116, 5, 1.32, konvert.gotov(m)[0]) + lezhit(506, 128, 12, 1, serdechko(0, 0, 44, 0, m, rukoy(['люблю'], 0, -3, 30, 14, 9, { c: '#fff', m }))) +
    lezhit(16, 232, -4, 1.18, ledency.gotov(m)[0]) + lezhit(142, 226, 4, 0.66, pazlRis(m)) + lezhit(334, 284, 0, 0.56, koleso.gotov(m)[0]) + lezhit(446, 311, 0, 0.8, obnimashka.gotov(m)[0]) + slovo(170, 128, -14, 4, 'чмок') + nozhnicy(284, 336, -24, 0.9);
};

// Валентинки: маленькие по 8 на листе, оборот «Кому — От кого», предметы-шутки. Размеры в миллиметрах.
// Герои — рисунки Gemini 23.12.2026 (scripts/risunki/valentinki/), еда — из сквишей. Слова — рукописный шрифт Windows «Segoe Print», поэтому запускать на Windows.
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { P, rule, sheet, text } from './listy.mjs';
import { f, krug, vpisat } from './kontury.mjs';
import { cv, klip, lico, o, serdce, zvyozdochka } from './ukrasheniya.mjs';
import { at, det, lin, okrugl } from './podelki.mjs';
import { risovannaya } from './risovannye.mjs';

export const C = 'cvet';
export const [KR, RO, SV, BO] = ['#e8415a', '#ff8fb0', '#ffd6e0', '#8f1f3f'];

/* ---------- Слова от руки ---------- */
const SHRIFT = fontkit.create(readFileSync('C:/Windows/Fonts/segoeprb.ttf'));
const shir = (s) => SHRIFT.layout(s).advanceWidth / SHRIFT.unitsPerEm;
/** Строки по центру прямоугольника w × h с серединой (x, y); размер подбирается, но не крупнее max. pustye — полые буквы для раскраски. */
export const rukoy = (stroki, x, y, w, h, max, { c = BO, pustye = false, m = C } = {}) => {
  const size = Math.min(max, w / Math.max(...stroki.map(shir)), h / (stroki.length * 1.3));
  const vid = pustye && m !== C ? `fill:#fff;stroke:#222;stroke-width:${f(size / 11)};paint-order:stroke;stroke-linejoin:round` : `fill:${m === C ? c : '#222'}`;
  return stroki.map((s, i) => `<text x="${f(x)}" y="${f(y + (i - (stroki.length - 1) / 2) * size * 1.3 + size * 0.3)}" font-size="${f(size)}" style="font-family:'Segoe Print';font-weight:700;${vid}">${s}</text>`).join('');
};

/* ---------- Сердце ---------- */
const SR = [[50, 92], [20, 68], [0, 48], [0, 27], [0, 10], [13, 0], [27, 0], [37, 0], [46, 6], [50, 16], [54, 6], [63, 0], [73, 0], [87, 0], [100, 10], [100, 27], [100, 48], [80, 68], [50, 92]];
/** Контур сердца шириной w и высотой h с серединой (x, y). */
export const ser = (x, y, w, h = w * 0.92) => { const q = SR.map(([a, b]) => `${f(x + ((a - 50) * w) / 100)} ${f(y + ((b - 46) * h) / 92)}`); return `M${q[0]}C${q.slice(1).join(' ')}Z`; };

/* ---------- Герои ---------- */
const est = (n) => { try { return risovannaya('valentinki', n); } catch { return null; } };
export const G = Object.fromEntries(['kotik', 'ezhik', 'pingviny', 'dinozavr', 'ulitka', 'osminog', 'lyagushka', 'sova', 'mishka', 'zayka', 'lisyonok', 'kapibara', 'korgi', 'krabik', 'edinorog', 'pchyolka'].map((n) => [n, est(n)]).filter((q) => q[1]));
let nomer = 0;
/** Плоский сквиш как фигура: у него свой белый край, поэтому смотрится наклейкой. */
const skvish = (name) => {
  const q = JSON.parse(readFileSync(`scripts/risunki/skvishi/${name}.json`, 'utf8'));
  const jpg = `data:image/jpeg;base64,${readFileSync(`scripts/risunki/skvishi/${name}.jpg`).toString('base64')}`;
  const p = (d, extra) => `<path transform="scale(${Number((1 / q.k).toFixed(5))})" d="${d}" ${extra}/>`;
  const t = [...q.cut.matchAll(/(-?\d+) (-?\d+)/g)].map((v) => [v[1] / q.k, v[2] / q.k]);
  const [x, y] = [0, 1].map((i) => Math.min(...t.map((v) => v[i])));
  const [w, h] = [Math.max(...t.map((v) => v[0])) - x, Math.max(...t.map((v) => v[1])) - y];
  return {
    x, y, w, h, tela: [], cx: x + w / 2, verh: y,
    risunok: (m) => { if (m !== C) return p(q.cut, 'fill="#fff"') + p(q.d, 'fill="#111" fill-rule="evenodd"'); const id = `vs${++nomer}`; return `<clipPath id="${id}">${p(q.cut, '')}</clipPath><image href="${jpg}" width="${q.w}" height="${q.h}" clip-path="url(#${id})"/>`; },
    kayma: (r) => p(q.cut, `fill="#fff" stroke="#fff" stroke-width="${f(2 * r * q.k)}" stroke-linejoin="round"`),
  };
};
export const E = Object.fromEntries(['avokado', 'ponchik', 'pelmen', 'morozhenoe', 'klubnika', 'picca', 'burger', 'kartoshka', 'babl-ti', 'keks', 'kapibara', 'korgi', 'kotik', 'snegovik'].map((n) => [n, skvish(n)]));
const KOZY = Object.fromEntries(['kozlik', 'ovechka'].map((n) => [n, risovannaya('kozy', n)]));

/* ---------- Предметы-шутки: поле 100 × 100 ---------- */
const V = (risunok, [x, y, w, h] = [0, 0, 100, 100]) => ({ x, y, w, h, tela: [], cx: x + w / 2, verh: y, risunok: (m, lw) => risunok(m, lw * 1.5), kayma: () => '' });
/** Толстая цветная линия с чёрным краем. */
const tolstaya = (d, w, c, m, lw) => `<path d="${d}" fill="none" stroke="#222" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${cv(m, c)}" stroke-width="${f(w - 2 * lw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const NOSOK = 'M0 0H26V42Q26 50 34 54L42 58Q52 63 48 72Q44 81 32 77L10 69Q0 65 0 54Z';
const nosok = (c, c2, m, lw) => det(NOSOK, c, m, lw) + klip(NOSOK, [44, 58].map((y) => det(`M-6 ${y}L60 ${y + 18}V${y + 24}L-6 ${y + 6}Z`, c2, m, lw * 0.7)).join('')) + lin(NOSOK, lw) + det(okrugl(-2.5, -4, 31, 13, 4), c2, m, lw) + lico(13, 24, 4.4, m, lw * 0.8);
export const VESHCHI = {
  batareyka: V((m, lw) => tolstaya('M24 58Q12 52 12 38M76 58Q88 52 88 38', 4.4, '#7ed08a', m, lw) + serdce(12, 31, 7, KR, m, lw) + serdce(88, 31, 7, KR, m, lw) + det(okrugl(40, 3, 20, 14, 4), '#ffd23f', m, lw) + det(okrugl(24, 13, 52, 84, 11), '#8edb98', m, lw) + klip(okrugl(24, 13, 52, 84, 11), det('M20 68H80V100H20Z', '#4bab78', m, lw)) + lin(okrugl(24, 13, 52, 84, 11), lw) + det('M54 71L42 85H50L46 95L60 80H52Z', '#ffd23f', m, lw * 0.8) + lico(50, 43, 7.4, m, lw * 0.8)),
  magnit: V((m, lw) => det('M12 22H36V52A14 14 0 0 0 64 52V22H88V52A38 38 0 0 1 12 52Z', KR, m, lw) + det('M12 22H36V38H12Z', '#e3eaf0', m, lw) + det('M64 22H88V38H64Z', '#e3eaf0', m, lw) + lico(50, 76, 5.6, m, lw * 0.8) + serdce(50, 24, 10, RO, m, lw) + serdce(31, 9, 5.4, RO, m, lw) + serdce(70, 10, 6, RO, m, lw) + lin('M4 18Q8 10 15 8M96 18Q92 10 85 8', lw * 0.9)),
  pazl: V((m, lw) => det('M50 32H66A7.500 7.500 0 1 1 77 32H93V80H50Z', '#7cc4ee', m, lw) + det('M7 32H23A7.500 7.500 0 1 1 34 32H50V50A7.500 7.500 0 1 1 50 62V80H7Z', RO, m, lw) + lico(28, 56, 5, m, lw * 0.8) + lico(77, 57, 5, m, lw * 0.8) + serdce(50, 13, 7.4, KR, m, lw), [2, 2, 96, 82]),
  svyaz: V((m, lw) => [[60, KR], [42, '#ff6f91'], [24, RO]].map(([r, c]) => tolstaya(`M${f(50 - r * 0.72)} ${f(80 - r * 0.694)}A${r} ${r} 0 0 1 ${f(50 + r * 0.72)} ${f(80 - r * 0.694)}`, 10, c, m, lw)).join('') + serdce(50, 80, 13, KR, m, lw), [2, 13, 96, 82]),
  chashka: V((m, lw) => tolstaya('M72 50H80A11 11 0 0 1 80 74H70', 8.4, '#ff9ab5', m, lw) + det('M4 92Q4 98 14 98H78Q88 98 88 92Z', '#ffd6e0', m, lw) + det('M15 40H75V66Q75 93 53 93H37Q15 93 15 66Z', '#ff9ab5', m, lw) + det('M15 40H75V47H15Z', '#ffd6e0', m, lw) + lico(45, 64, 6.6, m, lw * 0.8) + serdce(30, 25, 7, KR, m, lw) + serdce(48, 13, 8, KR, m, lw) + serdce(64, 27, 6, KR, m, lw), [0, 2, 96, 98]),
  kosmos: V((m, lw) => { const kol = (d) => `<g transform="translate(50 54) rotate(-17)">${tolstaya(d, 8, '#ffd23f', m, lw)}</g>`; return zvyozdochka(13, 17, 8, '#ffe27a', m, lw) + zvyozdochka(88, 88, 7, '#ffe27a', m, lw) + zvyozdochka(85, 14, 5.4, '#ffe27a', m, lw) + kol('M-46 0A46 13 0 0 1 46 0') + det(krug(50, 54, 31), '#b195ef', m, lw) + klip(krug(50, 54, 31), [[30, 36, 7], [70, 78, 8], [74, 40, 4]].map(([x, y, r]) => det(krug(x, y, r), '#9a7be0', m, lw * 0.7)).join('')) + lin(krug(50, 54, 31), lw) + kol('M-46 0A46 13 0 0 0 46 0') + lico(50, 44, 6.4, m, lw * 0.8); }),
  kaktus: V((m, lw) => tolstaya('M36 50H28Q20 50 20 42V34M64 44H72Q80 44 80 36V28', 13, '#7ccf94', m, lw) + det(okrugl(33, 15, 34, 54, 17), '#7ccf94', m, lw) + lin('M40 55l2 3M50 58v4M60 55l-2 3M41 26l1 3M59 26l-1 3M20 40v3M80 34v3', lw * 0.8) + lico(50, 40, 5.8, m, lw * 0.8) + serdce(50, 12, 9, RO, m, lw) + det('M31 70H69L64 97H36Z', '#e98a5f', m, lw) + det(okrugl(27, 63, 46, 12, 4), '#f4a27b', m, lw)),
  lampochka: V((m, lw) => lin('M8 42H2M92 42H98M20 13L15 8M80 13L85 8M50 2V-4', lw * 1.3) + det('M50 8C29 8 16 23 16 41C16 54 24 60 30 68C33 72 34 75 34 79H66C66 75 67 72 70 68C76 60 84 54 84 41C84 23 71 8 50 8Z', '#ffe27a', m, lw) + det(okrugl(34, 78, 32, 8, 3), '#d5dde4', m, lw) + det(okrugl(37, 86, 26, 8, 3), '#b9c4ce', m, lw) + lico(50, 44, 7, m, lw * 0.8), [0, -6, 100, 102]),
  noski: V((m, lw) => `<g transform="translate(48 16) scale(-1 1)">${nosok('#ff8fb0', '#e8415a', m, lw)}</g>` + at(52, 16, nosok('#7cc4ee', '#3f86c9', m, lw)) + serdce(50, 7, 6, KR, m, lw), [-3, 0, 106, 98]),
  karandash: V((m, lw) => at(56, 50, det('M-15 -26H15V26H-15Z', '#ffd23f', m, lw) + lin('M-6 6V26M6 6V26', lw * 0.7) + det(okrugl(-15, -45, 30, 15, 7), RO, m, lw) + det('M-16 -33H16V-24H-16Z', '#d5dde4', m, lw) + det('M-15 26H15L0 49Z', '#f6dcb8', m, lw) + det('M-5.200 41H5.200L0 49Z', KR, m, lw * 0.8) + lico(0, -9, 5.6, m, lw * 0.8), 20) + serdce(18, 82, 9, KR, m, lw) + serdce(15, 58, 5.400, RO, m, lw), [4, 2, 84, 98]),
  klyuch: V((m, lw) => det('M45 46H55V94H45Z', '#ffd23f', m, lw) + det('M55 68H71V76H55ZM55 82H67V90H55Z', '#ffd23f', m, lw) + det(ser(50, 29, 58), '#ffd23f', m, lw) + det(ser(50, 27, 25), KR, m, lw), [18, 0, 64, 97]),
  chasy: V((m, lw) => [-1, 1].map((s) => det(`M${50 + s * 30} 50C${50 + s * 44} 28 ${50 + s * 56} 34 ${50 + s * 50} 46C${50 + s * 58} 50 ${50 + s * 52} 60 ${50 + s * 44} 58C${50 + s * 42} 66 ${50 + s * 34} 64 ${50 + s * 30} 58Z`, '#ffffff', m, lw) + tolstaya(`M${50 + s * 20} 84L${50 + s * 26} 94`, 6, '#3f86c9', m, lw) + det(krug(50 + s * 19, 22, 11), '#ffd23f', m, lw)).join('') + det(okrugl(46, 11, 8, 14, 3), '#d5dde4', m, lw) + det(krug(50, 56, 34), '#7cc4ee', m, lw) + det(krug(50, 56, 26), '#ffffff', m, lw) + lin('M50 33V37M50 75V79M27 56H31M69 56H73', lw) + lin('M50 56V42M50 56L60 50', lw * 2) + `<circle cx="50" cy="56" r="2.600" fill="#222"/>` + lico(50, 62, 3.6, m, lw * 0.6), [-4, 9, 108, 90]),
};

/* ---------- Маленькие, 95 × 70, восемь на листе ---------- */
const [W, H] = [95, 70];
const FON = [['#ffd6e0', '#ffb3c6'], ['#ffeac6', '#ffd08a'], ['#dcf2dd', '#aeddb8'], ['#d9edfb', '#a9d5f3'], ['#ebe2fb', '#cbb6f3'], ['#ffe1d3', '#ffbfa3'], ['#d6f3f0', '#a0ddd5'], ['#fff3c0', '#f8df76']];
const MELKIE = [[49, 9, 2], [90, 8, 2.6], [47, 60, 2.6], [89, 61, 2], [8, 9, 2.2], [9, 60, 2]];
const kletka = (i, m) => `<rect width="${W}" height="${H}" fill="${cv(m, FON[i % 8][0])}"/>` + (m === C ? MELKIE.map(([x, y, r]) => `<path d="${ser(x, y, r * 2)}" fill="${FON[i % 8][1]}"/>`).join('') : '') + `<path d="${okrugl(3, 3, W - 6, H - 6, 5)}" fill="none" stroke="${m === C ? '#fff' : '#222'}" stroke-width="${m === C ? 0.8 : 0.4}" stroke-dasharray="2.6 1.8" stroke-linecap="round"/>`;
const kray = `<path d="M0 0H${W}V${H}H0Z" fill="none" stroke="#999" stroke-width=".25"/>`;
const vSerdce = (fig, x, y, w, h, m, i) => `<path d="${ser(x, y, w * 1.16, h * 0.98)}" fill="${m === C ? '#fff' : 'none'}"${m === C ? ' fill-opacity=".75"' : ' stroke="#222" stroke-width=".35"'}/>` + vpisat(fig, x - w / 2, y - h / 2, w, h, m, 0.6);
/** q: [фигура, строки]; картинка то слева, то справа. Без строк — линейки для своих слов. */
export const malenkaya = (q, i, m) => { const s = (i + Math.floor(i / 2)) % 2 ? 1 : 0; const x = s ? 26 : 69; return kletka(i, m) + vSerdce(q[0], s ? 70 : 25, 35.500, 38, 55, m, i) + (q[1] ? rukoy(q[1], x, 35, 41, 50, 11.500, { m }) : [24, 35, 46].map((y) => rule(x - 20, x + 20, y)).join('')) + kray; };
const oborot = (i, m) => kletka(i, m) + `<path d="${okrugl(9, 9, W - 18, H - 18, 6)}" fill="#fff" fill-opacity=".85"/>` + rukoy(['Кому'], 22, 25, 22, 12, 8, { m }) + rule(35, 80, 28) + rukoy(['От кого'], 26, 44, 30, 12, 8, { m }) + rule(44, 80, 47) + serdce(80, 17, 3.4, KR, m, 0.4) + kray;
const mesto = (i) => [10 + (i % 2) * W, 8.5 + Math.floor(i / 2) * H];
export const POLE = text('книжкой.рф', 189, 292.4, 2.8, 's');
/** Два листа: лицо и оборот; на обороте столбцы наоборот, чтобы цвет совпал при печати с двух сторон. */
export const malenkie = (spisok, m, slova = true) => [
  sheet(P, spisok.map((q, i) => at(...mesto(i), malenkaya(slova ? q : [q[0]], i, m))).join('') + POLE, false),
  sheet(P, spisok.map((_, i) => at(...mesto(i), oborot(i % 2 ? i - 1 : i + 1, m))).join('') + POLE, false),
];
/** Картинка набора: две карточки, чтобы шутка читалась. */
export const kartMalenkih = (spisok, m, slova = true, kto = [0, 1]) => `<rect width="100" height="100" fill="${m === C ? '#fdeef2' : '#fff'}"/>` + kto.map((n, i) => `<g transform="translate(${i ? 27.500 : 2.500} ${i ? 50.500 : 2}) scale(.7)" >${malenkaya(slova ? spisok[n] : [spisok[n][0]], n, m)}</g>`).join('');

const T = VESHCHI;
export const NABORY = {
  vkusnye: ['Вкусные', 'с едой: пончик, пицца, авокадо, пельмень', [[E.avokado, ['Мы — две', 'половинки']], [E.ponchik, ['Без тебя', 'во мне', 'дырка']], [E.pelmen, ['Мы слеплены', 'друг', 'для друга']], [E.morozhenoe, ['Таю', 'от тебя']], [E.klubnika, ['Мы одного', 'поля', 'ягоды']], [E.picca, ['Тебе —', 'последний', 'кусок']], [E.burger, ['С тобой', 'всё', 'вкуснее']], [E.kartoshka, ['Люблю тебя', 'в любом', 'виде']]]],
  zveryata: ['Зверята', 'со зверятами: котик, сова, лягушка, динозаврик', [[G.kotik ?? E.kotik, ['Мур тебе!']], [G.ulitka, ['Лечу', 'к тебе!']], [G.dinozavr, ['Обнял бы,', 'да лапки', 'коротки']], [G.lyagushka, ['Ква-', 'лентинка!']], [G.sova, ['Не сплю,', 'думаю', 'о тебе']], [G.pingviny, ['С тобой', 'тепло и', 'на льдине']], [G.ezhik ?? G.mishka, ['С тобой', 'я совсем', 'не колючий']], [G.korgi ?? E.korgi, ['Лапа', 'и сердце —', 'твои']]]],
  veshchi: ['Весёлые предметы', 'с шутками: батарейка, магнит, пазл, кактус', [[T.batareyka, ['Ты меня', 'заряжаешь!']], [T.magnit, ['Меня', 'к тебе', 'тянет']], [T.pazl, ['Мы подходим', 'друг другу']], [T.svyaz, ['Между нами', 'есть связь']], [T.chashka, ['С тобой', 'теплее']], [T.kosmos, ['Ты просто', 'космос!']], [T.kaktus, ['Обними.', 'Я почти', 'не колюсь']], [T.klyuch, ['Ключ', 'от сердца', 'у тебя']]]],
  obnimashki: ['Обнимашки', 'с обнимашками: мишка, зайка, осьминожек, капибара', [[G.mishka, ['Обнимаю', 'крепко-', 'крепко']], [G.osminog, ['Обнимаю', 'восемь раз']], [G.zayka, ['Скок —', 'и к тебе!']], [G.lisyonok, ['Скажу без', 'хитростей:', 'люблю']], [G.kapibara ?? E.kapibara, ['С тобой', 'спокойно']], [KOZY.kozlik, ['Ме-е-ечтаю', 'о тебе']], [KOZY.ovechka, ['Бе-е-ерегу', 'тебя!']], [E.snegovik, ['Рядом', 'с тобой', 'таю']]]],
  druzyam: ['Другу и подруге', 'для друзей: без слов о любви', [[T.noski, ['Мы', 'отличная', 'пара друзей']], [T.karandash, ['С тобой', 'ярче!']], [G.pingviny, ['Мы с тобой', 'не разлей', 'вода']], [E['babl-ti'], ['Дружим', 'до последней', 'капли']], [E.kapibara, ['С тобой', 'и помолчать', 'хорошо']], [E.keks, ['Ты —', 'вишенка', 'на торте']], [E.snegovik, ['Наша', 'дружба', 'не растает']], [E.korgi, ['Лучший', 'друг —', 'это ты']]]],
  klass: ['Одноклассникам', 'для класса: весёлые и без слов о любви', [[E.kotik, ['Ты просто', 'класс!']], [G.osminog, ['Дай пять!', 'А лучше', 'восемь']], [T.chasy, ['С тобой', 'время', 'летит']], [G.lyagushka, ['Улыбнись!', 'Квак я!']], [T.lampochka, ['Светлая', 'голова —', 'это ты']], [G.ulitka, ['Не спеши,', 'всё', 'получится']], [E.ponchik, ['Сладкого', 'тебе дня!']], [G.sova, ['Мудрая', 'мысль:', 'улыбнись']]]],
  english: ['На английском', 'на английском для урока: Be my Valentine', [[G.kotik ?? E.kotik, ['Be my', 'Valentine!']], [E.ponchik, ['You are', 'so sweet!']], [G.sova, ['Owl always', 'love you']], [G.dinozavr, ['You are', 'dino-mite!']], [G.lyagushka, ['Hoppy', "Valentine's", 'Day!']], [E.avokado, ['You are my', 'other half']], [G.osminog, ['Hugs, hugs', 'and hugs']], [E.picca, ['You have', 'a pizza', 'my heart']]]],
};
/** Герои для листа «свои слова». */
export const SVOI = [G.mishka, G.pingviny, G.zayka, G.sova, G.lisyonok, G.ulitka, G.dinozavr, G.osminog].map((g) => [g]);

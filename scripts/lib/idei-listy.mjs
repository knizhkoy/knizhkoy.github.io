// Листы к странице «Что нарисовать»: кубики идей, полоски для банки, 30 рисунков на месяц, главная картинка.
import { fit, P, sheet, text } from './listy.mjs';
import { gotovo, oblako } from './poetapno.mjs';
import { karandash, listok, stol } from './stol.mjs';

const MODULI = Object.fromEntries(await Promise.all(['legkie', 'kot', 'rozhdenie', '23', '8-marta'].map(async (m) => [m, (await import(`./risuem-${m}.mjs`)).RISUNKI])));
const ris = (adres) => { const [m, id] = adres.split(':'); if (!MODULI[m]?.[id]) throw new Error(`нет рисунка ${adres}`); return MODULI[m][id]; };
const kartinka = (adres, x, y, w, lw) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 100 100">${gotovo(ris(adres), lw)}</svg>`;

/* Кубики: крестовая развёртка, грань 55 мм, семь клапанов. Строки на грани: до двух. */
export const KUBIKI = [
  ['Кто', [['legkie:kit', 'кит'], ['legkie:panda', 'панда'], ['kot:kotyonok', 'котёнок'], ['legkie:lyagushonok', 'лягушонок'], ['rozhdenie:edinorog', 'единорог'], ['legkie:pingvin', 'пингвин']]],
  ['Что делает', [['legkie:shar', 'летит', 'на шаре'], ['legkie:picca', 'ест пиццу'], ['legkie:knizhka', 'читает книжку'], ['legkie:zontik', 'прячется', 'под зонтиком'], ['23:korablik', 'плывёт', 'на кораблике'], ['legkie:karandash', 'рисует', 'карандашом']]],
  ['Где', [['legkie:planeta', 'в космосе'], ['legkie:raduga', 'на радуге'], ['legkie:tuchka', 'под дождём'], ['legkie:grib', 'в лесу'], ['rozhdenie:tort', 'на дне', 'рождения'], ['legkie:kaktus', 'в пустыне']]],
  ['Свой кубик', Array.from({ length: 6 }, () => null)],
];
const A = 55; // грань, мм
const X0 = 105 - A / 2;
const Y0 = 33;
const MESTA = [[0, 0], [0, 1], [0, 2], [0, 3], [-1, 1], [1, 1]];
const klapan = (x1, y1, x2, y2, nx, ny) => { const [dx, dy] = [(x2 - x1) * 0.15, (y2 - y1) * 0.15]; return `<path d="M${x1} ${y1}L${x1 + dx + nx * 9} ${y1 + dy + ny * 9}L${x2 - dx + nx * 9} ${y2 - dy + ny * 9}L${x2} ${y2}" fill="#fff" stroke="#222" stroke-width=".45" stroke-linejoin="round"/>`; };
const gran = (g, [i, j]) => {
  const [x, y] = [X0 + i * A, Y0 + j * A];
  const vnutri = !g ? `<path d="M${x + 9} ${y + 48}H${x + A - 9}" stroke="#9aa0a8" stroke-width=".4" stroke-dasharray="1.500 1.500"/>` : kartinka(g[0], x + (A - (g.length > 2 ? 34 : 38)) / 2, y + 3.500, g.length > 2 ? 34 : 38, 1.900) + g.slice(1).map((s, k) => text(s, x + A / 2, y + (g.length > 2 ? 43.500 : 49.500) + k * 5.800, 5.400)).join('');
  return `<rect x="${x}" y="${y}" width="${A}" height="${A}" fill="#fff" stroke="#222" stroke-width=".45"/>${vnutri}`;
};
const kubik = ([imya, grani], n) => {
  const [l, r] = [X0, X0 + A];
  const y = (k) => Y0 + k * A;
  const klapany = [klapan(l, y(1), l, y(0), -1, 0), klapan(r, y(0), r, y(1), 1, 0), klapan(l, y(3), l, y(2), -1, 0), klapan(r, y(2), r, y(3), 1, 0), klapan(l, y(4), l, y(3), -1, 0), klapan(r, y(3), r, y(4), 1, 0), klapan(r, y(4), l, y(4), 0, 1)].join('');
  return sheet(P, text(`Кубики идей: ${imya.toLowerCase()}`, 105, 17, 7.500) + text(n < 3 ? 'Вырежьте по внешнему краю, согните по линиям, намажьте клапаны клеем.' : 'Нарисуйте или впишите на гранях своё, потом вырежьте и склейте.', 105, 25, 4.200, 's') + klapany + MESTA.map((m, k) => gran(grani[k], m)).join(''));
};

/* Банка идей: полоски вырезают, складывают и тянут по одной. */
export const BANKA = ['Кит в вязаной шапке', 'Домик, в котором живут носки', 'Пицца едет в отпуск', 'Робот поливает цветы', 'Кот боится мышку', 'Планета из мороженого', 'Улитка с рюкзаком туриста', 'Что лежит в кармане у великана', 'Зонтик, под которым всегда лето', 'Дракон печёт блины', 'Чашка, а внутри целое море', 'Твоё имя из животных', 'Рыбка на велосипеде', 'Дерево, на котором растут пончики', 'Ночной город и летающие машины', 'Портрет друга в короне', 'Ёжик идёт на день рождения', 'Подводный автобус', 'Монстрик чистит зубы', 'Дом на дереве', 'Торт выше тебя', 'Снеговик на пляже', 'Сова учит считать до десяти', 'Твоя игрушка ожила', 'Обложка книги, которой ещё нет', 'Космонавт завтракает на Луне', 'Карта острова с кладом', 'Черепаха на скейте',
  'Дождь из конфет', 'Кактус мечтает обняться', 'Вид из твоего окна', 'Мороженое с лицом', 'Лев в парикмахерской', 'Замок из песка, где живут крабы', 'Пингвин открыл кафе', 'Твоя комната глазами муравья', 'Ракета из коробок', 'Лягушка читает сказку лягушатам', 'Самые длинные в мире носки', 'Панда учится плавать', 'Капли всех цветов радуги', 'Вулкан, из которого летят цветы', 'Чемодан, в который поместился лес', 'Пчела везёт мёд на грузовике', 'Твоя семья, и все коты', 'Луна надела пижаму', 'Кролик достаёт из шляпы фокусника', 'Осьминог моет посуду', 'Гонки улиток', 'Воздушный шар в форме рыбы', 'Яблоко с дверью и окнами', 'Привидение боится темноты', 'Мышка едет верхом на кошке', 'Вещь, которую изобретёшь ты', 'Жираф в очень длинном шарфе', 'Зима и лето на одном листе'];
const poloski = (spisok) => sheet(P, spisok.map((s, i) => { const [x, y] = [10 + (i % 2) * 95, 12 + Math.floor(i / 2) * 19.500]; return `<rect x="${x}" y="${y}" width="95" height="19.500" class="cut"/>` + text(s, x + 47.500, y + 11.500, fit(s, 5.800, 95)); }).join(''));
const etiketka = () => sheet(P, `<rect x="10" y="14" width="190" height="86" rx="8" fill="#fff6d9" stroke="#222" stroke-width=".8"/>` + text('Банка идей', 105, 44, 19) + text('Вытяни полоску и нарисуй!', 105, 56, 7) + ['legkie:kit', 'legkie:kaktus', 'legkie:picca', 'legkie:planeta', 'legkie:panda', 'legkie:zontik'].map((r, i) => kartinka(r, 18 + i * 30, 65, 26, 2)).join('') + text('Наклейка на банку или коробку. Ниже полоски для своих идей.', 105, 109, 4.200, 's') + Array.from({ length: 16 }, (_, i) => { const [x, y] = [10 + (i % 2) * 95, 116 + Math.floor(i / 2) * 19.500]; return `<rect x="${x}" y="${y}" width="95" height="19.500" class="cut"/><path d="M${x + 7} ${y + 13}H${x + 88}" stroke="#b9bec5" stroke-width=".4"/>`; }).join(''));

/* Месяц рисунков: 30 окошек, в каждом задание и место. */
export const DNEJ_30 = ['солнышко с улыбкой', 'любимая еда', 'кит', 'что-нибудь круглое', 'твой завтрак', 'кактус в горшке', 'смешная шапка', 'рыбка', 'дом мечты', 'планета', 'гриб', 'что-нибудь красное', 'сова', 'твой друг', 'зонтик', 'кружка', 'монстрик', 'дерево', 'ракета', 'кроссовки', 'торт', 'жук или бабочка', 'буква с лицом', 'погода за окном', 'машинка', 'мороженое', 'зверь на твою букву', 'ночное небо', 'подарок', 'автопортрет'];
const mesyac = () => sheet(P, text('30 рисунков за 30 дней', 105, 18, 9) + text('Каждый день одно окошко. Пропустил день? Нарисуй два.', 105, 25.500, 4.400, 's') + DNEJ_30.map((s, i) => { const [x, y] = [10 + (i % 5) * 38, 30 + Math.floor(i / 5) * 42.500]; return `<rect x="${x + 0.8}" y="${y + 0.8}" width="36.400" height="40.900" rx="2" fill="#fff" stroke="#222" stroke-width=".5"/><circle cx="${x + 5.300}" cy="${y + 5.300}" r="3.100" fill="#ffd200"/>` + text(String(i + 1), x + 5.300, y + 6.600, 3.700) + text(s, x + 19, y + 39.300, fit(s, 4.300, 41), ''); }).join(''));

const polveka = (s) => s.replace(/<svg class="sheet"[^>]*>/, '<svg width="100" height="100" viewBox="0 0 210 210">');
export const LISTY = {
  kubiki: { slova: 'Кубики идей, 4 листа', alt: 'Кубики идей: кто, что делает, где. Три кубика из бумаги и один чистый', listy: () => KUBIKI.map(kubik), kart: () => kuby([[28, 62, 27, 0], [72, 62, 27, 1], [50, 24.500 + 4, 27, 2]].map(([x, y, a, n]) => [x, y, a * 0.94, n])) },
  banka: { slova: 'Банка идей: 56 полосок', alt: 'Банка идей: 56 заданий, что нарисовать, полоски вырезать и тянуть', listy: () => [poloski(BANKA.slice(0, 28)), poloski(BANKA.slice(28)), etiketka()], kart: () => banka(50, 60, 0.880) },
  '30-dnej': { slova: '30 рисунков за 30 дней', alt: '30 рисунков за 30 дней: лист с заданиями на месяц', listy: () => [mesyac()], kart: () => polveka(mesyac()) },
};

/** Кубик в три грани: x, y — ближний угол верхней грани, a — ребро; n — номер кубика, ot — с какой грани начать. */
function kub(x, y, a, n, ot = 0) {
  const k = a / 100;
  const [c, s] = [0.866 * k, 0.5 * k];
  const g = (i, m, ten) => { const q = KUBIKI[n][1][(ot + i) % 6]; return `<g transform="matrix(${m.map((v) => v.toFixed(4)).join(' ')})"><path d="M0 0H100V100H0Z" fill="#fff" stroke="#222" stroke-width="2.600" stroke-linejoin="round"/><svg x="13" y="11" width="74" height="74" viewBox="0 0 100 100">${gotovo(ris(q[0]), 2.200)}</svg><path d="M0 0H100V100H0Z" fill="#3b2f1c" opacity="${ten}"/></g>`; };
  return g(0, [c, s, 0, k, x - 0.866 * a, y - 0.5 * a], 0.040) + g(1, [c, -s, 0, k, x, y], 0.130) + g(2, [c, -s, c, s, x - 0.866 * a, y - 0.5 * a], 0);
}
function kuby(spisok) { return spisok.map(([x, y, a, n, ot]) => kub(x, y, a, n, ot)).join(''); }
/** Стеклянная банка с полосками, середина в точке x, y. */
function banka(x, y, k) {
  const pol = [[-14, -2, -24, '#ffd9df'], [6, -5, 12, '#d8ecfa'], [-4, 7, 38, '#fff1b8'], [12, 9, -32, '#dff0cf'], [-13, 15, 8, '#e6dcf6'], [5, 20, -10, '#ffe2c2'], [-2, -13, -48, '#dff0cf'], [14, -15, 58, '#ffd9df']];
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26 -30H26V-26C34 -22 36 -16 36 -8V32Q36 42 26 42H-26Q-36 42 -36 32V-8C-36 -16 -34 -22 -26 -26Z" fill="#eef7fc" stroke="#222" stroke-width="2"/>${pol.map(([a, b, u, c]) => `<g transform="translate(${a} ${b + 2}) rotate(${u})"><rect x="-15" y="-4" width="30" height="8" fill="${c}" stroke="#222" stroke-width="1"/><path d="M-10 0H10" stroke="#8c8577" stroke-width="1.300" stroke-dasharray="5 1.500 3 1.500"/></g>`).join('')}<path d="M-29 -41H29V-30H-29Z" fill="#e0354a" stroke="#222" stroke-width="2" stroke-linejoin="round"/><path d="M-31 -4V24" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><g transform="rotate(-7) translate(0 -52)"><rect x="-22" y="-5" width="44" height="10" fill="#fff" stroke="#222" stroke-width="1.200"/><path d="M-16 0H16" stroke="#555" stroke-width="1.500" stroke-dasharray="7 2 5 2 9 2"/></g></g>`;
}

/** Рисунок «панда летит на воздушном шаре на радуге»: шар из трёх частей, панда в корзине. Поле 200 × 200. */
function primer() {
  const o = 'stroke="#222" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"';
  return `<rect width="200" height="200" fill="#dff1fb"/><svg x="6" y="70" width="188" height="188" viewBox="0 0 100 100">${gotovo(ris('legkie:raduga'), 1.500)}</svg>
<path d="${oblako(38, 34, 1.500)}" fill="#fff" ${o}/><path d="${oblako(172, 52, 1.250)}" fill="#fff" ${o}/>
<path d="M86 104L80 132M114 104L120 132" fill="none" ${o}/><path d="M100 10C141 10 163 37 160 68C157 93 128 90 117 106H83C72 90 43 93 40 68C37 37 59 10 100 10Z" fill="#b89be0" ${o}/><path d="M100 10C134 29 136 68 110 106H90C64 68 66 29 100 10Z" fill="#ffd34d" ${o}/>
<defs><clipPath id="v-korzine"><rect x="60" y="96" width="80" height="41"/></clipPath></defs><g clip-path="url(#v-korzine)"><svg x="74.500" y="99.500" width="51" height="51" viewBox="0 0 100 100">${gotovo(ris('legkie:panda'), 3.500)}</svg></g>
<path d="M74 134H126Q128 134 127.500 137L124 158Q123 163 118 163H82Q77 163 76 158L72.500 137Q72 134 74 134Z" fill="#d79a58" ${o}/><path d="M74.500 144H125.500M76 153.500H124M88 134V163M100 134V163M112 134V163" fill="none" stroke="#8a5a3a" stroke-width="1.600"/>`;
}
export const glavnaya = () => stol(`${listok(388, 176, 262, 262, 3, `<svg x="-122" y="-122" width="244" height="244" viewBox="0 0 200 200">${primer()}</svg>`)}${[72, 208].map((x) => `<path d="M${x - 67.5} 215V253L${x} 292L${x + 72} 253V215Z" fill="#5b4a33" opacity=".2"/>`).join('')}${kuby([[72, 208, 78, 2, 4], [208, 208, 78, 1, 4], [140, 104, 78, 0, 5]])}${karandash(214, 334, -4, '#e0354a')}${karandash(60, 332, 5, '#4a86c8')}`);

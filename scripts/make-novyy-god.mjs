// Новогодние листы: site/shablony/pismo-dedu-morozu/ и site/shablony/novyy-god/.
// Запуск: node scripts/make-novyy-god.mjs (нужен установленный Edge).
import { P, pic, text, rule, sheet, publish, fillCards } from './lib/listy.mjs';

const left = ' style="text-anchor:start"';
const lines = (x1, x2, from, to, step) => {
  let s = '';
  for (let y = from; y <= to; y += step) s += rule(x1, x2, y);
  return s;
};

/* ---------- письма ---------- */
const frame = (color) => `<rect x="8" y="8" width="194" height="276" rx="7" fill="none" stroke="${color ? '#e0334c' : '#222'}" stroke-width="1.6"/><rect x="12" y="12" width="186" height="268" rx="5" fill="none" stroke="${color ? '#4ea35c' : '#222'}" stroke-width=".7" stroke-dasharray="4 3"/>`;

const letter = (mode) =>
  sheet(P, frame(mode === 'color') + pic('dedmoroz', 17, 17, 42, mode) + pic('elka', 151, 17, 42, mode) +
    text('Письмо', 105, 34, 14) + text('Деду Морозу', 105, 49, 14) +
    text('Здравствуй, Дедушка Мороз!', 20, 78, 9, 'b', left) + lines(20, 190, 92, 214, 11) +
    text('Меня зовут', 20, 230, 6, 'r', left) + rule(52, 124, 231) + text('мне', 128, 230, 6, 'r', left) + rule(140, 158, 231) + text('лет', 161, 230, 6, 'r', left) +
    text('Мой адрес', 20, 243, 6, 'r', left) + rule(50, 190, 244) + pic('podarok', 24, 249, 27, mode) + pic('snegovik', 91, 248, 28, mode) + pic('varezhka', 158, 249, 27, mode));

const smile = (d, f) => `<circle cx="100" cy="100" r="84" fill="${f}"/><circle class="k" cx="70" cy="84" r="8"/><circle class="k" cx="130" cy="84" r="8"/><path d="${d}" fill="none"/>`;
const small = () =>
  sheet(P, frame(true) + pic('dedmoroz', 17, 17, 38) + pic('elka', 155, 17, 38) + text('Письмо', 105, 33, 13) + text('Деду Морозу', 105, 47, 13) +
    text('Меня зовут', 20, 72, 8, 'b', left) + rule(66, 132, 73) + text('Мне', 137, 72, 8, 'b', left) + rule(155, 172, 73) + text('лет', 176, 72, 8, 'b', left) +
    text('Какое у меня сегодня настроение? Обведи', 20, 90, 7, 'b', left) +
    pic(smile('M60 118 Q100 162 140 118', '#ffd23c'), 34, 95, 32) + pic(smile('M66 130 H134', '#ffe9a8'), 89, 95, 32) + pic(smile('M62 140 Q100 108 138 140', '#cfe0f2'), 144, 95, 32) +
    text('Я мечтаю о подарке. Нарисуй или приклей картинку', 20, 141, 7, 'b', left) + '<rect x="20" y="147" width="170" height="92" rx="4" fill="none" stroke="#e0334c" stroke-width=".8" stroke-dasharray="3 2.4"/>' +
    text('А тебе, Дедушка Мороз, я желаю', 20, 253, 7, 'b', left) + rule(20, 152, 264) + rule(20, 152, 275) + pic('podarok', 160, 252, 24));

const stamp = (x, y) =>
  `<g transform="rotate(-14 ${x} ${y})"><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#2f6fb5" stroke-width="1.1"/><circle cx="${x}" cy="${y}" r="14.5" fill="none" stroke="#2f6fb5" stroke-width=".5"/><text x="${x}" y="${y - 1}" font-size="5" style="font-weight:700;fill:#2f6fb5">ПОЧТА</text><text x="${x}" y="${y + 5}" font-size="3.7" style="font-weight:700;fill:#2f6fb5">ДЕДА МОРОЗА</text></g>`;
const FROM = [
  'Пишет тебе Дедушка Мороз. Твоё письмо я получил',
  'и перечитал дважды, так оно мне понравилось.',
  '',
  'Этот год был у тебя большим: новые друзья, новые дела,',
  'новые победы. Снежинки мне обо всём рассказали,',
  'и я очень за тебя рад.',
  '',
  'В новом году желаю тебе здоровья, верных друзей',
  'и интересных открытий. Помогай близким, не бойся',
  'трудных дел и почаще улыбайся.',
  '',
  'Подарок ищи под ёлкой. До встречи через год!',
];
const fromFrost = (filled) =>
  sheet(P, frame(true) + pic('elka', 17, 17, 40) + pic('snegovik', 153, 17, 40) + text('Письмо', 105, 34, 14) + text('от Деда Мороза', 105, 49, 14) +
    text('Здравствуй,', 22, 80, 9.5, 'b', left) + rule(76, 186, 82) +
    (filled ? FROM.map((t, i) => text(t, 22, 98 + i * 10.6, 6.7, 'r', left)).join('') : lines(22, 188, 98, 218, 11)) +
    text('Твой Дедушка Мороз', 22, 240, 9, 'b', left) + stamp(160, 238) + pic('podarok', 24, 248, 28) + pic('shar', 91, 248, 28) + pic('varezhka', 156, 248, 28));

/* ---------- конверт: лист А4 складывается в конверт 162 × 114 мм ---------- */
const envelope = () => {
  const x = 24;
  const w = 162;
  const y = 46;
  const h = 114;
  const addr = ['Кому: Деду Морозу', 'Куда: Вологодская область,', 'г. Великий Устюг,', 'Дом Деда Мороза'];
  return sheet(P, `<path d="M${x} ${y} L${x + 22} 10 H${x + w - 22} L${x + w} ${y} L${x + w + 18} ${y + 8} V${y + h - 8} L${x + w} ${y + h} V${y + 2 * h} H${x} V${y + h} L${x - 18} ${y + h - 8} V${y + 8} Z" fill="#fff" stroke="#222" stroke-width=".7"/>` +
    `<path class="cut" d="M${x} ${y} H${x + w} M${x} ${y + h} H${x + w} M${x} ${y} V${y + h} M${x + w} ${y} V${y + h}"/>` +
    `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="4" fill="none" stroke="#e0334c" stroke-width="1"/>` +
    text('От кого', x + 12, y + 18, 5.4, 'r', left) + rule(x + 32, x + 92, y + 19) + text('Откуда', x + 12, y + 28, 5.4, 'r', left) + rule(x + 32, x + 92, y + 29) + rule(x + 12, x + 92, y + 39) + text('Индекс', x + 12, y + 49, 5.4, 'r', left) + rule(x + 32, x + 60, y + 50) +
    `<rect x="${x + w - 38}" y="${y + 11}" width="26" height="32" fill="none" stroke="#777" stroke-width=".4" stroke-dasharray="2 1.6"/>` + text('место', x + w - 25, y + 26, 4.4, 's') + text('для марки', x + w - 25, y + 32, 4.4, 's') +
    addr.map((t, i) => text(t, x + 72, y + 66 + i * 9, 6, i ? 'r' : 'b', left)).join('') + text('162390', x + 72, y + 103, 8, 'b', left) + pic('dedmoroz', x + 12, y + 56, 46) +
    text('Здесь сгиб: верхний клапан закрывает конверт', x + w / 2, 40, 3.6, 's') + text('клей', x - 9, y + h / 2, 4, 's', ` transform="rotate(-90 ${x - 9} ${y + h / 2})"`) + text('клей', x + w + 9, y + h / 2, 4, 's', ` transform="rotate(90 ${x + w + 9} ${y + h / 2})"`) +
    text('Обратная сторона. Вырежьте по сплошной линии, согните по пунктиру,', x + w / 2, y + h + 50, 4.4, 's') + text('боковые клапаны заверните внутрь и приклейте к ним эту часть.', x + w / 2, y + h + 57, 4.4, 's') + `<g transform="rotate(180 ${x + w / 2} ${y + h + 82})">${pic('elka', x + w / 2 - 16, y + h + 66, 32)}</g>`);
};

/* ---------- раскраски, окна, бирки ---------- */
const COLOR = [['dedmoroz', 'Дед Мороз'], ['elka', 'Ёлка'], ['snegovik', 'Снеговик'], ['podarok', 'Подарок'], ['shar', 'Ёлочный шар'], ['varezhka', 'Варежка'], ['shapka', 'Шапка'], ['domoy', 'Домик']];
const coloring = COLOR.map(([n, t]) => sheet(P, pic(n, 12, 22, 186, 'line') + text(t, 105, 250, 24, 'hollow')));

const hole = (d) => `<path d="${d}" fill="#c4c4c4" stroke="#222" stroke-width="1"/>`;
const shape = (d) => `<path d="${d}" fill="#fff" stroke="#222" stroke-width="1.6"/>`;
const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c4c4c4" stroke="#222" stroke-width="1"/>`;
const starPath = (x, y, R, q = 0.45, n = 5) => `M${Array.from({ length: 2 * n }, (_, i) => {
  const a = (Math.PI * i) / n - Math.PI / 2;
  const r = i % 2 ? R * q : R;
  return `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;
}).join(' L')} Z`;
const note = text('Вырежьте фигуру по контуру, потом вырежьте всё серое внутри', 105, 288, 4.6, 's');
/** Месяц — круг R86 без круга R70; вырезы ставим по середине полосы, до края остаётся не меньше 6 мм. */
const moon = () => {
  const [cx, cy, R, ix, iy, r] = [98, 142, 86, 140, 126, 70];
  const axis = Math.atan2(cy - iy, cx - ix);
  const holes = [0, 33, -33, 60, -60, 82, -82].map((deg, i) => {
    const a = axis + (deg * Math.PI) / 180;
    const [vx, vy] = [Math.cos(a), Math.sin(a)];
    const [dx, dy] = [cx - ix, cy - iy];
    const b = dx * vx + dy * vy;
    const inner = -b + Math.sqrt(b * b - dx * dx - dy * dy + r * r);
    const mid = (Math.max(inner, 0) + R) / 2;
    const size = Math.min(17, (R - Math.max(inner, 0)) / 2 - 6);
    return i < 3 ? hole(starPath(cx + mid * vx, cy + mid * vy, size)) : dot(cx + mid * vx, cy + mid * vy, Math.min(9, size));
  });
  return shape('M120 58.8 A86 86 0 1 0 169.8 189.4 A70 70 0 1 1 120 58.8 Z') + holes.join('') + shape(starPath(148, 122, 32, 0.48)) + hole(starPath(148, 122, 13, 0.48)) + text('звезда — отдельно', 150, 160, 4.4, 's');
};
const windows = [
  shape('M105 16 L150 88 H128 L172 160 H144 L192 240 H120 V274 H90 V240 H18 L66 160 H38 L82 88 H60 Z') + hole(starPath(105, 62, 15)) + dot(88, 116, 9) + dot(122, 116, 9) + hole(starPath(105, 144, 13)) + dot(64, 218, 10) + dot(105, 190, 11) + dot(146, 218, 10) + hole(starPath(84, 200, 8)) + hole(starPath(126, 200, 8)),
  shape(starPath(105, 140, 102, 0.5)) + hole(starPath(105, 140, 34, 0.5)) + [0, 1, 2, 3, 4].map((i) => {
    const a = ((i * 72 - 90) * Math.PI) / 180;
    return dot(105 + 62 * Math.cos(a), 140 + 62 * Math.sin(a), 8) + dot(105 + 80 * Math.cos(a), 140 + 80 * Math.sin(a), 4);
  }).join(''),
  shape('M90 24 H120 V46 A92 92 0 1 1 90 46 Z') + hole('M32 106 L52 92 L72 106 L92 92 L112 106 L132 92 L152 106 L172 94 L178 104 L152 122 L132 108 L112 122 L92 108 L72 122 L52 108 L34 118 Z') + [0, 1, 2, 3, 4].map((i) => hole(starPath(45 + i * 30, 146, 11))).join('') + hole('M32 176 L52 162 L72 176 L92 162 L112 176 L132 162 L152 176 L174 164 L170 180 L152 192 L132 178 L112 192 L92 178 L72 192 L52 178 L40 186 Z') + dot(105, 34, 5),
  shape('M105 22 L196 118 H176 V252 H34 V118 H14 Z') + hole('M84 70 H126 V104 H84 Z') + hole('M50 134 H92 V176 H50 Z') + hole('M118 134 H160 V176 H118 Z') + hole('M84 196 H126 V244 H84 Z') + hole(starPath(58, 218, 12)) + hole(starPath(152, 218, 12)),
  shape('M105 20 A18 18 0 0 1 118 50 Q168 70 168 160 Q170 206 190 224 H128 A23 23 0 0 1 82 224 H20 Q40 206 42 160 Q42 70 92 50 A18 18 0 0 1 105 20 Z') + dot(105, 38, 7) + [62, 90, 120, 148].map((x) => hole(starPath(x, 128, 11))).join('') + hole('M58 158 H152 L154 170 H56 Z') + dot(64, 194, 8) + dot(91, 194, 8) + dot(119, 194, 8) + dot(146, 194, 8),
  moon(),
].map((inner) => sheet(P, inner + note));

const tags = () => {
  const names = ['elka', 'snegovik', 'podarok', 'shar', 'varezhka', 'dedmoroz', 'shapka', 'domoy'];
  return [sheet(P, names.map((n, i) => {
    const x = 10 + (i % 2) * 97;
    const y = 10 + Math.floor(i / 2) * 68;
    return `<rect x="${x}" y="${y}" width="93" height="62" rx="6" fill="#fff" stroke="#e0334c" stroke-width="1"/><circle cx="${x + 8}" cy="${y + 8}" r="2.6" fill="none" stroke="#666" stroke-width=".4"/>` + pic(n, x + 8, y + 11, 38) + text('Кому', x + 50, y + 23, 5.4, 'r', left) + rule(x + 50, x + 88, y + 33) + text('От кого', x + 50, y + 43, 5.4, 'r', left) + rule(x + 50, x + 88, y + 53);
  }).join(''))];
};

await publish('site/shablony/pismo-dedu-morozu/', {
  'pismo-dedu-morozu': [letter('color')],
  'pismo-dedu-morozu-raskraska': [letter('line')],
  'pismo-dedu-morozu-dlya-malyshey': [small()],
  'pismo-ot-deda-moroza': [fromFrost(true)],
  'pismo-ot-deda-moroza-pustoe': [fromFrost(false)],
  'konvert-dedu-morozu': [envelope()],
});
await publish('site/shablony/novyy-god/', {
  'novogodnie-raskraski': coloring,
  'novogodnie-uzory-na-okna': windows,
  'birki-na-podarki': tags(),
});

fillCards('site/shablony/pismo-dedu-morozu/index.html', {
  pisma: [
    ['pismo-dedu-morozu', 'Письмо с рисунками', 'для тех, кто пишет сам', 'Цветной бланк со строчками: имя, возраст, адрес и место для желания.'],
    ['pismo-dedu-morozu-raskraska', 'Письмо-раскраска', 'чёрно-белое', 'Те же строчки, а рисунки ребёнок раскрасит сам.'],
    ['pismo-dedu-morozu-dlya-malyshey', 'Письмо для малышей', '3–6 лет', 'Обвести настроение и нарисовать подарок. Писать почти не нужно.'],
  ],
  otvet: [
    ['pismo-ot-deda-moroza', 'Письмо от Деда Мороза, с текстом', 'для родителей', 'Осталось вписать имя. Текст подходит и мальчику, и девочке.'],
    ['pismo-ot-deda-moroza-pustoe', 'Письмо от Деда Мороза, пустое', 'для родителей', 'Те же рисунки и печать, а текст ваш.'],
    ['konvert-dedu-morozu', 'Конверт Деду Морозу', 'сложить из листа А4', 'Адрес уже напечатан. Печатайте в масштабе 100 %, без подгонки: между сгибами будет 162 × 114 мм, письмо входит сложенным вчетверо.'],
  ],
}, 'шаблон распечатать бесплатно');
const SAD = '../detskiy-sad/';
const PISMO = '../pismo-dedu-morozu/';
fillCards('site/shablony/novyy-god/index.html', {
  raskraski: [
    ['novogodnie-raskraski', 'Новогодние раскраски', '8 листов А4', 'Дед Мороз, ёлка, снеговик, подарок, шар, варежка, шапка, домик. Крупный контур для детей от 3 лет.'],
    [`${SAD}raskraska-novyy-god`, 'Книжка-раскраска «С Новым годом!»', 'один лист А4', 'Складывается в маленькую книжку на 8 страниц. Можно подарить.'],
    ['../knizhka-malyshka-novyy-god-v-moey-seme', 'Книжка «Новый год в моей семье»', '1–4 класс', 'Страницы подписаны, ребёнок рисует и пишет сам.'],
  ],
  ukrasit: [
    [`${SAD}girlyanda-s-novym-godom`, 'Флажки «С Новым годом»', 'гирлянда, 7 листов', 'Буквы и картинки: раскрасить, вырезать, повесить на верёвку.'],
    ['novogodnie-uzory-na-okna', 'Узоры на окна', '6 листов А4', 'Ёлка, звезда, шар, домик, колокольчик, месяц. Вырезать серое и приклеить на стекло мыльной водой.'],
    ['birki-na-podarki', 'Бирки на подарки', '8 штук на листе', 'Кому и от кого. Вырезать, проколоть дырочку, привязать лентой.'],
  ],
  napisat: [
    [`${PISMO}pismo-dedu-morozu`, 'Письмо Деду Морозу', 'шаблон со строчками', 'Есть ещё раскраска, бланк для малышей и конверт с адресом.'],
    [`${PISMO}pismo-ot-deda-moroza`, 'Письмо от Деда Мороза', 'для родителей', 'Готовый текст, осталось вписать имя.'],
    [`${SAD}priglashenie-na-utrennik`, 'Приглашение на утренник', '4 штуки на листе', 'Вписать день, время и место.'],
  ],
}, 'распечатать бесплатно');
console.log('  карточки обновлены');

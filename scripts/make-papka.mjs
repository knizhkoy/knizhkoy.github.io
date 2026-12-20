// «Папка воспитателя» — листы А4 к странице site/shablony/detskiy-sad/: карточки, лото, шкафчики, погода, дежурство,
// дорожки для руки, эмоции, найди пару, гирлянда. Рисунки — scripts/lib/risunki.mjs.
// Запуск: node scripts/make-papka.mjs (нужен установленный Edge).
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { PIC, BOOKS } from './lib/risunki.mjs';

const DIR = 'site/shablony/detskiy-sad/';
const font = (f) => readFileSync(`site/fonts/${f}`).toString('base64');
const CSS = `@font-face{font-family:PT;font-weight:400;src:url(data:font/ttf;base64,${font('PTSans-Regular.ttf')})}
@font-face{font-family:PT;font-weight:700;src:url(data:font/ttf;base64,${font('PTSans-Bold.ttf')})}
body{margin:0;background:#fff}.sheet{display:block;page-break-after:always}
.pic *{stroke:#222;stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round}.pic .k{fill:#222}.pic .z{stroke-width:11}
.line [fill]:not([fill=none]):not(.k){fill:#fff}
text{font-family:PT;text-anchor:middle;fill:#222}.b{font-weight:700}.s{fill:#777}
.cut{fill:none;stroke:#999;stroke-width:.25;stroke-dasharray:2 1.5}.box{fill:#fff;stroke:#555;stroke-width:.5}.row{fill:none;stroke:#8a8a8a;stroke-width:1.1;stroke-dasharray:2.4 2.6;stroke-linecap:round}`;

const pic = (name, x, y, size, mode = 'color') => `<svg class="pic ${mode}" x="${x}" y="${y}" width="${size}" height="${size}" viewBox="-4 -4 208 208">${typeof name === 'string' && PIC[name] ? PIC[name] : name}</svg>`;
const text = (t, x, y, size, cls = 'b', extra = '') => `<text class="${cls}" x="${x}" y="${y}" font-size="${size}"${extra}>${t}</text>`;
const P = { w: 210, h: 297 };
const L = { w: 297, h: 210 };
const FOOT = 'книжкой.рф';
const sheet = (o, inner) => `<svg class="sheet" width="${o.w}mm" height="${o.h}mm" viewBox="0 0 ${o.w} ${o.h}"><rect width="${o.w}" height="${o.h}" fill="#fff"/>${inner}${text(FOOT, o.w - 20, o.h - 7.4, 3, 's')}</svg>`;
const fit = (t, max, width) => Math.min(max, width / (0.6 * t.length));

/* ---------- содержание листов ---------- */
const set = (id) => BOOKS.find((b) => b.id === id).pages.filter(([n]) => n);

/** Карточки: картинка и слово, 2 × 3 на листе, режутся по пунктиру. */
const cards = (list) =>
  sheet(P, list.map(([name, word, figure], i) => {
    const x = 8 + (i % 2) * 97;
    const y = 8 + Math.floor(i / 2) * 91.5;
    const w = word[0].toUpperCase() + word.slice(1);
    return `<rect class="cut" x="${x}" y="${y}" width="97" height="91.5"/>${pic(name, figure ? x + 30 : x + 16, y + (figure ? 9 : 5), figure ? 60 : 65)}${figure ? pic(figure, x + 5, y + 5, 24) : ''}${text(w, x + 48.5, y + 86, fit(w, 11, 84))}`;
  }).join(''));

const LOTO = ['elka', 'koshka', 'morkov', 'mashina', 'filin', 'podarok', 'sobaka', 'yabloko', 'svetofor', 'tigr', 'snegovik', 'korova', 'tykva', 'avtobus', 'medved', 'varezhka', 'kurica', 'grusha', 'velosiped', 'sterh', 'shar', 'krolik', 'limon', 'svinya'];
const loto = () => {
  const boards = [0, 1, 2, 3].map((b) => LOTO.slice(b * 6, b * 6 + 6));
  const board = (list, y) => `<rect class="box" x="15" y="${y}" width="180" height="120" rx="3"/>` + list.map((n, i) => `<rect class="box" x="${15 + (i % 3) * 60}" y="${y + Math.floor(i / 3) * 60}" width="60" height="60"/>${pic(n, 20 + (i % 3) * 60, y + 5 + Math.floor(i / 3) * 60, 50)}`).join('');
  // Карточки вперемешку, того же размера, что и клетки поля
  const order = LOTO.map((_, i) => LOTO[(i * 7) % 24]);
  const small = (list) => sheet(P, list.map((n, i) => `<rect class="cut" x="${15 + (i % 3) * 60}" y="${22 + Math.floor(i / 3) * 60}" width="60" height="60"/>${pic(n, 20 + (i % 3) * 60, 27 + Math.floor(i / 3) * 60, 50)}`).join('') + text('Карточки ведущего: разрежьте по пунктиру', 105, 15, 5, 's'));
  return [
    sheet(P, text('Лото: поля для игроков', 105, 14, 6) + board(boards[0], 22) + board(boards[1], 156)),
    sheet(P, text('Лото: поля для игроков', 105, 14, 6) + board(boards[2], 22) + board(boards[3], 156)),
    small(order.slice(0, 12)),
    small(order.slice(12)),
  ];
};

const LOCKERS = ['koshka', 'sobaka', 'korova', 'svinya', 'kurica', 'krolik', 'tigr', 'medved', 'filin', 'sterh', 'zubr', 'vyhuhol', 'yabloko', 'grusha', 'limon', 'morkov', 'ogurec', 'tykva', 'n2', 'elka', 'snegovik', 'podarok', 'shar', 'varezhka', 'leto', 'osen', 'vesna', 'mashina', 'avtobus', 'velosiped', 'zvezda', 'krug', 'svetofor', 'oval', 'pryamougolnik', 'dedmoroz'];
const lockers = () =>
  [0, 1, 2].map((s) =>
    sheet(P, LOCKERS.slice(s * 12, s * 12 + 12).map((n, i) => {
      const x = 10.5 + (i % 3) * 63;
      const y = 8 + Math.floor(i / 3) * 68.5;
      return `<rect class="cut" x="${x}" y="${y}" width="63" height="68.5"/>${pic(n, x + 8, y + 3, 47)}<path d="M${x + 8} ${y + 63} H${x + 55}" stroke="#888" stroke-width=".4"/>`;
    }).join('')),
  );

const sun = PIC.leto.split('<path d="M14 184')[0];
const ICON = {
  oblako: '<path d="M50 140 Q14 138 20 106 Q28 76 62 84 Q78 34 126 46 Q160 56 160 88 Q194 90 188 122 Q182 142 156 140 Z" fill="#dfeaf2"/>',
  dozhd: '<path d="M50 112 Q14 110 20 78 Q28 48 62 56 Q78 10 126 22 Q160 32 160 62 Q194 64 188 94 Q182 114 156 112 Z" fill="#bcd3e6"/><path d="M60 128 l-12 34 M94 128 l-12 34 M128 128 l-12 34 M160 128 l-12 34" fill="none"/>',
  sneg: '<path d="M50 104 Q14 102 20 70 Q28 40 62 48 Q78 2 126 14 Q160 24 160 54 Q194 56 188 86 Q182 106 156 104 Z" fill="#eef4f8"/>' + [[56, 132], [100, 140], [144, 132], [78, 168], [122, 168]].map(([x, y]) => `<path d="M${x - 10} ${y} h20 M${x - 5} ${y - 9} l10 18 M${x + 5} ${y - 9} l-10 18" fill="none"/>`).join(''),
  veter: '<path d="M16 72 H128 Q154 72 152 50 Q146 32 128 42 M16 100 H160 Q186 102 182 124 Q174 140 158 130 M16 128 H108 Q130 130 126 150 Q118 162 106 154" fill="none"/>',
  posuda: '<circle cx="100" cy="104" r="62" fill="#fff"/><circle cx="100" cy="104" r="40" fill="#cfe6f5"/><path d="M16 50 V90 M26 50 V90 M6 50 V82 Q6 94 16 94 Q26 94 26 82 M16 94 V160" fill="none"/><path d="M180 160 V50 Q196 66 192 104 H180" fill="#fff"/>',
  leyka: '<path d="M60 80 H134 L128 160 H66 Z" fill="#5aa9e6"/><path d="M134 128 L184 78 M172 66 L196 90" fill="none"/><path d="M60 92 Q18 92 22 124 Q28 148 64 142" fill="none"/><path d="M72 80 Q98 40 124 80" fill="none"/>',
  knigi: '<path d="M100 60 Q64 36 20 48 V150 Q64 140 100 162 Q136 140 180 150 V48 Q136 36 100 60 Z" fill="#fff3dc"/><path d="M100 60 V162 M36 72 Q62 68 84 80 M36 96 Q62 92 84 104 M164 72 Q138 68 116 80 M164 96 Q138 92 116 104" fill="none"/>',
};
const weather = () => {
  const days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница'];
  const cell = (x, y, w, h) => `<rect class="box" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`;
  const icons = [[sun, 'солнце'], [ICON.oblako, 'облака'], [ICON.dozhd, 'дождь'], [ICON.sneg, 'снег'], [ICON.veter, 'ветер']];
  return [
    sheet(L, text('Календарь погоды на неделю', 148.5, 20, 11) + days.map((d, i) => cell(12 + i * 54.8, 32, 52, 110) + text(d, 38 + i * 54.8, 42, 6.4) + `<rect class="cut" x="${18 + i * 54.8}" y="50" width="40" height="40"/>` + text('Сколько градусов?', 38 + i * 54.8, 104, 4, 's') + `<path d="M${22 + i * 54.8} 120 H${54 + i * 54.8}" stroke="#888" stroke-width=".4"/>`).join('') + text('Мы заметили:', 12, 162, 6, 'b', ' style="text-anchor:start"') + '<path d="M54 163 H285 M12 178 H285 M12 193 H262" stroke="#888" stroke-width=".4"/>'),
    sheet(P, text('Значки для календаря: разрежьте, хватит на неделю', 105, 14, 5, 's') + [0, 1, 2, 3, 4].flatMap((row) => [0, 1, 2, 3, 4].map((col) => `<rect class="cut" x="${10 + col * 38}" y="${24 + row * 48}" width="38" height="38"/>${pic(icons[row][0], 13 + col * 38, 25.5 + row * 48, 32)}`)).join('')),
  ];
};

const duty = () => {
  const rows = [[ICON.posuda, 'Столовая', 'разложить салфетки'], [ICON.leyka, 'Цветы', 'полить вместе со взрослым'], [ICON.knigi, 'Занятия', 'раздать карандаши']];
  return [sheet(L, text('Мы дежурим', 148.5, 24, 14) + rows.map(([ic, t, job], i) => {
    const y = 36 + i * 54;
    return `<rect class="box" x="14" y="${y}" width="268" height="48" rx="3"/>${pic(ic, 20, y + 4, 40)}${text(t, 95, y + 24, 10)}${text(job, 95, y + 33, 4.4, 's')}` + [0, 1].map((k) => `<rect class="cut" x="${134 + k * 74}" y="${y + 6}" width="66" height="36"/>` + text('имя или фото', 167 + k * 74, y + 25.5, 4, 's')).join('');
  }).join(''))];
};

const tracks = () => {
  const list = [
    ['krolik', 'morkov', 'M58 Y H152'],
    ['mashina', 'svetofor', 'M58 Y q12 -22 24 0 t24 0 t24 0 t22 0'],
    ['snegovik', 'elka', 'M58 Y l12 -18 l12 36 l12 -36 l12 36 l12 -36 l12 36 l12 -36 l10 18'],
    ['medved', 'n4', 'M58 Y c10 -30 26 -30 20 0 c-4 18 -14 4 -2 -6 c16 -24 32 -22 26 6 c-4 18 -14 4 -2 -6 c16 -24 32 -22 26 6 c-4 18 -14 4 -2 -6 c10 -16 20 -10 28 6'],
  ];
  const names = ['Проведи зайку к морковке', 'Машина едет к светофору', 'Снеговик спешит к ёлке', 'Медведь идёт к рыбкам'];
  return [sheet(P, text('Дорожки для руки', 105, 18, 10) + list.map(([a, b, d], i) => {
    const y = 56 + i * 64;
    return text(names[i], 105, y - 27, 5.5, 's') + pic(a, 12, y - 22, 44, 'line') + pic(b, 154, y - 22, 44, 'line') + `<path class="row" d="${d.replace('Y', y)}"/>`;
  }).join(''))];
};

const faceOf = (extra, f = '#ffd98a') => `<circle cx="100" cy="100" r="84" fill="${f}"/>${extra}`;
const eye = (x, y, r = 7) => `<circle class="k" cx="${x}" cy="${y}" r="${r}"/>`;
const EMO = [
  ['радость', faceOf(eye(70, 82) + eye(130, 82) + '<path d="M56 112 Q100 172 144 112 Z" fill="#fff"/>')],
  ['грусть', faceOf(eye(70, 88) + eye(130, 88) + '<path d="M54 66 L84 58 M146 66 L116 58 M66 142 Q100 112 134 142" fill="none"/><path d="M64 104 Q54 122 64 128 Q74 122 64 104 Z" fill="#9fd0f0"/>', '#cfe0f2')],
  ['злость', faceOf(eye(72, 92) + eye(128, 92) + '<path d="M50 62 L88 80 M150 62 L112 80 M66 144 Q100 118 134 144" fill="none"/>', '#ffb3a0')],
  ['удивление', faceOf('<circle cx="70" cy="84" r="15" fill="#fff"/><circle cx="130" cy="84" r="15" fill="#fff"/>' + eye(70, 84, 6) + eye(130, 84, 6) + '<path d="M52 54 Q70 42 86 54 M114 54 Q130 42 148 54" fill="none"/><ellipse cx="100" cy="138" rx="14" ry="19" fill="#fff"/>')],
  ['страх', faceOf('<circle cx="70" cy="88" r="17" fill="#fff"/><circle cx="130" cy="88" r="17" fill="#fff"/>' + eye(70, 88, 5) + eye(130, 88, 5) + '<path d="M50 60 L82 52 M150 60 L118 52 M62 142 q10 -12 19 0 t19 0 t19 0 t19 0" fill="none"/>', '#d9d2ee')],
  ['спокойствие', faceOf('<path d="M56 86 Q70 98 84 86 M116 86 Q130 98 144 86 M74 130 Q100 146 126 130" fill="none"/>', '#cdeac0')],
];

const pairs = () => {
  const left = ['koshka', 'yabloko', 'mashina', 'elka', 'zvezda'];
  const right = ['elka', 'koshka', 'zvezda', 'yabloko', 'mashina'];
  return [sheet(P, text('Найди пару и соедини', 105, 18, 10) + left.map((n, i) => pic(n, 18, 28 + i * 51, 46, 'line') + pic(right[i], 146, 28 + i * 51, 46, 'line') + `<circle cx="72" cy="${51 + i * 51}" r="1.6" fill="#222"/><circle cx="138" cy="${51 + i * 51}" r="1.6" fill="#222"/>`).join(''))];
};

const garland = () => {
  const items = [...'СНОВЫМ', '*elka', ...'ГОДОМ', '*dedmoroz', '*snegovik'];
  const flag = (it, x) => `<path d="M${x} 12 H${x + 130} V150 L${x + 65} 196 L${x} 150 Z" fill="#fff" stroke="#222" stroke-width="1"/><path d="M${x} 24 H${x + 130}" class="cut"/><circle cx="${x + 14}" cy="18" r="2" fill="none" stroke="#777" stroke-width=".4"/><circle cx="${x + 116}" cy="18" r="2" fill="none" stroke="#777" stroke-width=".4"/>` +
    (it[0] === '*' ? pic(it.slice(1), x + 15, 34, 100, 'line') : `<text x="${x + 65}" y="138" font-size="128" style="font-weight:700;fill:#fff;stroke:#222;stroke-width:1.4">${it}</text>`);
  const out = [];
  for (let i = 0; i < items.length; i += 2) out.push(sheet(L, flag(items[i], 12) + (items[i + 1] ? flag(items[i + 1], 155) : '') + (i + 2 >= items.length ? text('Порядок: С, пропуск, НОВЫМ, ёлка, ГОДОМ, Дед Мороз, снеговик. Прокалывает дырочки и вешает гирлянду взрослый.', 120, 203, 4.2, 's') : '')));
  return out;
};

/** Шаги по порядку: шесть или восемь картинок с номерами. */
const steps = (title, list, cols) => {
  const w = 270 / cols;
  return sheet(L, text(title, 148.5, 20, 11) + list.map(([n, t, sub], i) => {
    const x = 13.5 + (i % cols) * w;
    const y = 30 + Math.floor(i / cols) * 86;
    return `<rect class="box" x="${x + 2}" y="${y}" width="${w - 4}" height="82" rx="3"/>${pic(n, x + (w - 54) / 2, y + 8, 54)}<circle cx="${x + 10}" cy="${y + 8.5}" r="5.5" fill="#ffd200" stroke="#333" stroke-width=".4"/>${text(i + 1, x + 10, y + 10.8, 6.4)}${text(t, x + w / 2, y + (sub ? 70.5 : 75), fit(t, 8, w - 10))}${sub ? text(sub, x + w / 2, y + 77.5, 4.2, 's') : ''}`;
  }).join(''));
};
const WASH = [['kran', 'Открой воду'], ['voda', 'Намочи руки'], ['mylo', 'Возьми мыло'], ['ladoni', 'Три 20 секунд', 'ладони, тыльную сторону, между пальцами'], ['voda', 'Смой пену', 'и закрой кран'], ['polotence', 'Вытри руки']];
const nowThen = () => {
  const list = [['myach', 'Игра'], ['zavtrak', 'Завтрак'], ['zanyatie', 'Занятие'], ['progulka', 'Прогулка'], ['obed', 'Обед'], ['son', 'Сон']];
  return [
    sheet(L, text('Сейчас — потом', 148.5, 24, 13) + [['Сейчас', 16], ['Потом', 153]].map(([t, x]) => `<rect class="box" x="${x}" y="36" width="128" height="152" rx="5"/>${text(t, x + 64, 54, 12)}<rect class="cut" x="${x + 14}" y="66" width="100" height="108"/>${text('сюда кладём карточку', x + 64, 122, 5, 's')}`).join('') + '<path d="M144 112 h8 m-3 -3 l3 3 l-3 3" stroke="#333" stroke-width="1" fill="none"/>'),
    cards(list),
  ];
};
const DRESS = [['kolgotki', 'Колготки'], ['shtany', 'Штаны'], ['kofta', 'Кофта'], ['botinki', 'Ботинки'], ['shapka', 'Шапка'], ['kurtka', 'Куртка']];
const DAY = [['zaryadka', 'Зарядка'], ['zavtrak', 'Завтрак'], ['zanyatie', 'Занятие'], ['progulka', 'Прогулка'], ['obed', 'Обед'], ['son', 'Сон'], ['yabloko', 'Полдник'], ['domoy', 'Домой']];

const medals = () => {
  const list = [['n6', 'За доброту'], ['leto', 'За улыбку'], ['filin', 'За любознательность'], ['zanyatie', 'За фантазию'], ['yabloko', 'За помощь'], ['zvezda', 'Молодец!']];
  return [sheet(P, list.map(([n, t], i) => {
    const cx = 55 + (i % 2) * 100;
    const cy = 50 + Math.floor(i / 2) * 94;
    const rays = Array.from({ length: 24 }, (_, j) => {
      const a = (Math.PI * 2 * j) / 24;
      return `<circle cx="${(cx + 41 * Math.cos(a)).toFixed(1)}" cy="${(cy + 41 * Math.sin(a)).toFixed(1)}" r="5.6" fill="#ffd200" stroke="#333" stroke-width=".4"/>`;
    }).join('');
    return `${rays}<circle cx="${cx}" cy="${cy}" r="41" fill="#ffd200"/><circle cx="${cx}" cy="${cy}" r="37" fill="#fff" stroke="#333" stroke-width=".5"/>${pic(n, cx - 22, cy - 32, 44)}${text(t, cx, cy + 21, fit(t, 8, 60))}<path d="M${cx - 22} ${cy + 28} H${cx + 22}" stroke="#888" stroke-width=".3"/>`;
  }).join(''))];
};

const diploma = () => {
  const one = (y) => `<rect x="10" y="${y + 8}" width="190" height="128" rx="5" fill="#fffdf4" stroke="#b30062" stroke-width="1.6"/><rect x="14" y="${y + 12}" width="182" height="120" rx="3" fill="none" stroke="#ffd200" stroke-width="1.6"/>` +
    pic('zvezda', 20, y + 17, 30) + pic('zvezda', 160, y + 17, 30) + text('ГРАМОТА', 105, y + 42, 17) + text('награждается', 105, y + 54, 6, 's') +
    [68, 88, 102].map((dy) => `<path d="M34 ${y + dy} H176" stroke="#666" stroke-width=".4"/>`).join('') + text('за', 27, y + 88, 7) +
    `<path d="M34 ${y + 121} H84 M126 ${y + 121} H176" stroke="#666" stroke-width=".4"/>` + text('дата', 59, y + 127, 4, 's') + text('воспитатель', 151, y + 127, 4, 's');
  return [sheet(P, one(0) + '<path class="cut" d="M0 148.5 H210"/>' + one(148.5))];
};

const invite = () => {
  const one = (x, y) => `<rect x="${x + 5}" y="${y + 5}" width="95" height="134" rx="4" fill="#fff" stroke="#4ea35c" stroke-width="1.4"/>` + pic('elka', x + 31, y + 9, 43) +
    text('Дорогие близкие!', x + 52.5, y + 62, 6.6) + text('Приглашаю вас', x + 52.5, y + 72, 5.4, 'r') + text('на новогодний утренник', x + 52.5, y + 79.5, 5.4, 'r') +
    ['Когда', 'Во сколько', 'Где'].map((t, i) => text(t, x + 12, y + 94 + i * 12, 5, 's', ' style="text-anchor:start"') + `<path d="M${x + 38} ${y + 94.6 + i * 12} H${x + 93}" stroke="#888" stroke-width=".3"/>`).join('') +
    pic('snegovik', x + 12, y + 120, 16) + pic('podarok', x + 77, y + 120, 16) + `<path d="M${x + 32} ${y + 132} H${x + 73}" stroke="#888" stroke-width=".3"/>`;
  return [sheet(P, one(0, 0) + one(105, 0) + one(0, 145) + one(105, 145) + '<path class="cut" d="M105 0 V290 M0 145 H210"/>')];
};

const SHEETS = {
  'odevaemsya-na-progulku': [steps('Одеваемся на прогулку', DRESS, 3)],
  'rasporyadok-dnya': [steps('Наш день', DAY, 4)],
  'moem-ruki': [steps('Моем руки', WASH, 3)],
  'seychas-potom': nowThen(),
  medalki: medals(),
  gramota: diploma(),
  'priglashenie-na-utrennik': invite(),
  'kartochki-domashnie-zhivotnye': [cards(set('domashnie-zhivotnye'))],
  'kartochki-ovoshchi-i-frukty': [cards(set('ovoshchi-i-frukty'))],
  'kartochki-krasnaya-kniga': [cards(set('krasnaya-kniga'))],
  'kartochki-figury': [cards(set('figury'))],
  'kartochki-doroga': [cards(set('doroga-i-svetofor'))],
  'kartochki-novyy-god': [cards(set('novyy-god'))],
  'kartochki-emocii': [cards(EMO.map(([w, art]) => [art, w]))],
  loto: loto(),
  'kartinki-na-shkafchiki': lockers(),
  'kalendar-pogody': weather(),
  'ugolok-dezhurstva': duty(),
  'dorozhki-dlya-ruki': tracks(),
  'naydi-paru': pairs(),
  'girlyanda-s-novym-godom': garland(),
};

const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage();
const only = process.argv[2];
for (const [name, sheets] of Object.entries(SHEETS)) {
  if (only && name !== only) continue;
  // Книжная и альбомная страницы в одном файле: печатаем каждую отдельно и складываем вместе.
  const doc = await PDFDocument.create();
  doc.setTitle(`Книжкой — ${name}`);
  for (const s of sheets) {
    const [, w, h] = s.match(/width="([\d.]+)mm" height="([\d.]+)mm"/);
    await page.setContent(`<style>${CSS}@page{size:${w}mm ${h}mm;margin:0}</style>${s}`);
    await page.evaluate(() => document.fonts.ready);
    const one = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
    doc.addPage((await doc.copyPages(one, [0]))[0]);
  }
  const bytes = await doc.save();
  writeFileSync(`${DIR}${name}.pdf`, bytes);
  // Картинка первого листа для страницы
  const [, w, h] = sheets[0].match(/width="([\d.]+)mm" height="([\d.]+)mm"/).map(Number);
  const vh = 448;
  const vw = Math.round((vh * w) / h);
  await page.setViewportSize({ width: 640, height: vh });
  await page.setContent(`<style>${CSS}body{background:#e9e6dc;display:flex;justify-content:center;align-items:center;height:${vh}px}</style>${sheets[0].replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${vw > 640 ? 600 : vw - 20}" height="${vw > 640 ? Math.round((600 * h) / w) : vh - 28}"`)}`);
  await page.evaluate(() => document.fonts.ready);
  const png = (await page.screenshot()).toString('base64');
  const data = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', 0.82).split(',')[1];
  }, png);
  writeFileSync(`${DIR}${name}.webp`, Buffer.from(data, 'base64'));
  console.log(`  ${name}.pdf — ${sheets.length} л., ${Math.round(bytes.length / 1024)} КБ`);
}
await browser.close();

// Карточки на странице, по разделам
const META = {
  prazdnik: [
    ['girlyanda-s-novym-godom', 'Гирлянда «С Новым годом»', 'раскраска, 7 листов', 'Флажки с буквами и картинками. Раскрасить, вырезать, загнуть верх по пунктиру и надеть на верёвку.'],
    ['priglashenie-na-utrennik', 'Приглашение на утренник', '4 штуки на листе', 'Вписать день, время и место, разрезать и раздать родителям.'],
    ['raskraska-novyy-god', 'Книжка-раскраска «С Новым годом!»', '3–6 лет', 'Ёлка, снеговик, подарок, шар, варежка, Дед Мороз. Можно подарить родителям на утреннике.'],
    ['kartochki-novyy-god', 'Новогодние карточки', '3–6 лет', 'Шесть цветных карточек со словами.'],
  ],
  kartochki: [
    ['kartochki-domashnie-zhivotnye', 'Домашние животные', '3–6 лет', 'Кошка, собака, корова, свинья, курица, кролик.'],
    ['kartochki-ovoshchi-i-frukty', 'Овощи и фрукты', '3–6 лет', 'Морковь, огурец, тыква, яблоко, груша, лимон.'],
    ['kartochki-figury', 'Фигуры', '3–6 лет', 'Фигура и похожий предмет рядом: круг и часы, квадрат и окно, овал и яйцо.'],
    ['kartochki-doroga', 'Дорога и транспорт', '4–7 лет', 'Светофор, зебра, знак перехода, машина, автобус, велосипед. Правило: остановись, посмотри, переходи со взрослым, когда машины остановились.'],
    ['kartochki-krasnaya-kniga', 'Животные Красной книги', '5–8 лет', 'Тигр, белый медведь, филин, зубр, стерх, выхухоль.'],
    ['kartochki-emocii', 'Эмоции', '3–7 лет', 'Радость, грусть, злость, удивление, страх, спокойствие. Покажи, какое у тебя сейчас настроение.'],
  ],
  igry: [
    ['loto', 'Лото', '3–6 лет, 4 листа', 'Четыре поля по шесть картинок и 24 карточки ведущего. Играют от двух до четырёх детей.'],
    ['naydi-paru', 'Найди пару', '3–5 лет', 'Соединить линией одинаковые картинки, потом раскрасить.'],
    ['dorozhki-dlya-ruki', 'Дорожки для руки', '4–6 лет', 'Прямая, волна, зигзаг и петли: провести карандашом от картинки к картинке.'],
  ],
  gruppa: [
    ['kartinki-na-shkafchiki', 'Картинки на шкафчики', '36 штук, 3 листа', 'Звери, овощи, игрушки, машины. Под каждой — место для имени.'],
    ['kalendar-pogody', 'Календарь погоды', '2 листа', 'Неделя с понедельника по пятницу и 25 значков: солнце, облака, дождь, снег, ветер.'],
    ['rasporyadok-dnya', 'Распорядок дня', '3–5 лет', 'Восемь картинок по порядку: от зарядки до «домой». Ребёнок видит, что будет дальше.'],
    ['seychas-potom', 'Сейчас — потом', '3–5 лет, 2 листа', 'Доска на две карточки и шесть карточек: игра, завтрак, занятие, прогулка, обед, сон. Помогает ребёнку понять, что будет дальше.'],
    ['sobiraemsya-v-sad', 'Собираемся в сад', 'для дома, лист А4', 'Восемь картинок с квадратиками: положил и поставил галочку. Раздать родителям новичков.'],
    ['plan-nedeli-gruppy', 'План недели', 'лист А4, лёжа', 'Пять дней: тема, занятия, материалы и что принести из дома. Повесить в раздевалке.'],
    ['esli-poteryalsya', 'Если ты потерялся', '4–7 лет', 'Четыре шага и место для имени, телефонов и адреса. Прочитать и разыграть вместе.'],
    ['moem-ruki', 'Моем руки', '3–5 лет', 'Шесть картинок по порядку. Повесить над раковиной.'],
    ['odevaemsya-na-progulku', 'Одеваемся на прогулку', '3–5 лет', 'Шесть картинок с номерами: колготки, штаны, кофта, ботинки, шапка, куртка. Это пример порядка, в вашей группе он может быть другим.'],
    ['medalki', 'Медальки', '6 штук на листе', 'За доброту, за улыбку, за любознательность, за фантазию, за помощь, молодец. Внизу место для имени.'],
    ['gramota', 'Грамота', '2 штуки на листе', 'Пустые строки: кого награждаем и за что. Размер каждой — половина листа А4.'],
    ['ugolok-dezhurstva', 'Мы дежурим', 'уголок дежурства', 'Столовая, цветы, занятия: что сделать и по два места для имени или фото.'],
  ],
};
let html = readFileSync(`${DIR}index.html`, 'utf8');
for (const [group, list] of Object.entries(META)) {
  const inner = list.map(([file, h, who, about]) =>
    `  <div class="tpl">\n    <a href="${file}.pdf" download tabindex="-1" aria-hidden="true"><img src="${file}.webp" width="640" height="448" alt="${h}: распечатать для детского сада" loading="lazy"></a>\n` +
    `    <h3>${h}</h3>\n    <p class="who">${who}</p>\n    <p class="pages">${about}</p>\n    <p><a class="btn primary" href="${file}.pdf" download>Скачать PDF</a></p>\n  </div>`).join('\n');
  const re = new RegExp(`<!-- papka:${group} -->[\\s\\S]*?<!-- /papka:${group} -->`);
  if (!re.test(html)) throw new Error(`нет меток papka:${group}`);
  html = html.replace(re, () => `<!-- papka:${group} -->\n  <div class="tpls">\n${inner}\n  </div>\n  <!-- /papka:${group} -->`);
}
writeFileSync(`${DIR}index.html`, html);
console.log('  index.html — карточки обновлены');

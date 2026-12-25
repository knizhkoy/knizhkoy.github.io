// Готовые календари на 2027 год — site/shablony/kalendari-2027/. Запуск: node scripts/make-kalendari.mjs [имя] (нужен Edge).
// Дни, выходные и переносы — из site/js/engine/calendar.js, там же проверка в test/calendar.test.js.
import { existsSync, readFileSync } from 'node:fs';
import { P, L, pic, text, rule, sheet, minibook, publish, fillCards } from './lib/listy.mjs';
import { MONTHS, daysOff, monthWeeks, yearNorm } from '../site/js/engine/calendar.js';

const Y = 2027;
const OFF = daysOff(Y);
const NORM = yearNorm(Y);
const hours = (w) => String(NORM.hours(w)).replace('.', ',');
const WEEK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const RED = '#d0103a';
const left = 'text-anchor:start';
const key = (m, d) => `${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const style = (s) => ` style="${s}"`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// Картинка и цвет каждого месяца
const ART = ['snegovik', 'varezhka', 'vesna', 'skvorechnik', 'babochka', 'leto', 'korablik', 'grusha', 'yabloko', 'osen', 'filin', 'elka'];
const TONE = ['#cfe6f7', '#dfe3fb', '#dff3d8', '#c9ecd9', '#fde3ec', '#fff1b8', '#ffe3b0', '#ffdcc2', '#ffd5c9', '#f7dcb4', '#e4ddd3', '#d3ebdd'];

/** Номер недели по ГОСТ ИСО 8601: первая неделя — с первым четвергом года. */
function isoWeek(m, d) {
  const t = new Date(Date.UTC(Y, m, d));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
}

/** Месяц сеткой. mode: red — выходные красным, grey — на сером (для чёрно-белой печати). */
function month(m, x, y, w, h, { mode = 'red', tone = '', weeks = false, short = false, title = MONTHS[m], rows = 6 } = {}) {
  const side = weeks ? w * 0.1 : 0;
  const col = (w - side) / 7;
  const lh = h / (rows + 2);
  const size = Math.min(lh * 0.74, col * 0.58);
  const at = (r) => y + lh * r + lh / 2 + size * 0.36;
  const cx = (i) => x + side + col * (i + 0.5);
  let s = tone ? `<rect x="${x}" y="${y}" width="${w}" height="${lh * 0.98}" rx="1.4" fill="${tone}"/>` : '';
  s += text(title, x + w / 2, at(0) + size * 0.05, size * 1.18);
  s += WEEK.map((d, i) => text(d, cx(i), at(1), size * 0.78, 'r', style(`fill:${i > 4 && mode === 'red' ? RED : '#666'}`))).join('');
  monthWeeks(Y, m).forEach((week, r) => {
    if (weeks) s += text(isoWeek(m, week.find(Boolean)), x + side / 2, at(r + 2), size * 0.8, 's');
    week.forEach((d, i) => {
      if (!d) return;
      const off = OFF.has(key(m, d));
      if (off && mode === 'grey') s += `<rect x="${cx(i) - col * 0.46}" y="${y + lh * (r + 2) + lh * 0.06}" width="${col * 0.92}" height="${lh * 0.88}" rx="${lh * 0.14}" fill="#d9d9d9"/>`;
      s += text(d, cx(i), at(r + 2), size, off ? 'b' : 'r', off && mode === 'red' ? style(`fill:${RED}`) : '');
      if (short && NORM.short.includes(key(m, d))) s += text('*', cx(i) + size * (d > 9 ? 0.72 : 0.5), at(r + 2) - size * 0.08, size * 0.9, 'b');
    });
  });
  return s;
}
/** Сетка из месяцев list в cols столбцов. */
function grid(list, cols, x, y, w, h, gx, gy, opt = {}) {
  const rows = Math.ceil(list.length / cols);
  const cw = (w - gx * (cols - 1)) / cols;
  const ch = (h - gy * (rows - 1)) / rows;
  return list.map((m, i) => month(m, x + (i % cols) * (cw + gx), y + Math.floor(i / cols) * (ch + gy), cw, ch, { ...opt, tone: opt.tones ? TONE[m] : '' })).join('');
}
const ALL = MONTHS.map((_, i) => i);

// Один лист на год
const year = (opt, y = 48) => text(Y, 105, 35, 30) + grid(ALL, 3, 12, y, 186, 284 - y, 8, 4, opt);
const holidays = [
  ['1–8 января', 'новогодние каникулы, 7 января — Рождество (всего отдыхаем по 10 января)'],
  ['23 февраля', 'День защитника Отечества, отдыхаем 21–23 февраля, суббота 20 февраля рабочая'],
  ['8 марта', 'Международный женский день, отдыхаем 6–8 марта'],
  ['1 мая', 'Праздник Весны и Труда, отдыхаем 1–3 мая'],
  ['9 мая', 'День Победы, отдыхаем 8–10 мая'],
  ['12 июня', 'День России, отдыхаем 12–14 июня'],
  ['4 ноября', 'День народного единства, отдыхаем 4–7 ноября'],
  ['31 декабря', 'выходной'],
];
const withList = text(Y, 105, 28, 24) + grid(ALL, 3, 12, 36, 186, 190, 8, 3) +
  text('Праздники и длинные выходные', 12, 237, 5.4, 'b', style(left)) +
  holidays.map(([d, t], i) => text(d, 12, 245 + i * 5.6, 3.9, 'b', style(`${left};fill:${RED}`)) + text(t, 41, 245 + i * 5.6, 3.9, 'r', style(left))).join('');

// Картинка у каждого месяца
const withArt = (mode) => text('Мой 2027 год', 105, 23, 15) + range(12, (m) => {
  const x = 10 + (m % 3) * 65;
  const y = 32 + Math.floor(m / 3) * 64;
  return `<rect x="${x}" y="${y}" width="60" height="60" rx="3" fill="${mode === 'color' ? TONE[m] : '#fff'}" stroke="#333" stroke-width=".5"/>` +
    pic(ART[m], x + 2.5, y + 2, 17, mode) + text(MONTHS[m], x + 38, y + 12.5, 6.6) + month(m, x + 3, y + 13.5, 54, 45, { title: '', mode: mode === 'color' ? 'red' : 'grey' }).replace(/<text[^>]*><\/text>/, '');
});
const newYear = `<rect x="5" y="5" width="200" height="287" rx="6" fill="none" stroke="#2f8a57" stroke-width="1.6"/><rect x="7.5" y="7.5" width="195" height="282" rx="5" fill="none" stroke="${RED}" stroke-width=".6"/>` +
  pic('elka', 14, 11, 34) + pic('snegovik', 162, 11, 34) + text('2027', 105, 33, 25, 'b', style(`fill:${RED}`)) + text('С Новым годом!', 105, 43, 7) + grid(ALL, 3, 14, 50, 182, 232, 8, 3, { tones: true }) + text('книжкой.рф', 105, 286.4, 3, 's');

// Производственный: кварталы и нормы часов
function work() {
  const ch = 57;
  let s = text('Производственный календарь 2027', 105, 18, 10.5) + text('Россия, пятидневная рабочая неделя', 105, 25, 4.6, 's');
  for (let q = 0; q < 4; q++) {
    const y = 30 + q * (ch + 2.5);
    s += [0, 1, 2].map((i) => month(q * 3 + i, 8 + i * 50, y, 46, ch, { short: true })).join('');
    const n = NORM.months.slice(q * 3, q * 3 + 3).reduce((a, b) => a.map((v, i) => v + b[i]), [0, 0, 0]);
    s += `<rect x="158" y="${y}" width="45" height="${ch - 2}" rx="2.5" fill="#f3f1ea" stroke="#999" stroke-width=".3"/>` + text(`${q + 1} квартал`, 180.5, y + 8, 5.4) +
      [['Всего дней', n[0] + n[1]], ['Рабочих', n[0]], ['Нерабочих', n[1]], ['Часов, 40 ч в неделю', n[2]]].map(([a, b], i) => text(a, 161, y + 18 + i * 9.5, i === 3 ? 3.2 : 4, 'r', style(left)) + text(b, 200, y + 18 + i * 9.5, 4.6, 'b', style('text-anchor:end'))).join('');
  }
  return s + text(`За год: ${NORM.work} рабочих дней, ${NORM.off} выходных и праздничных.`, 105, 270, 4.6) + text(`Норма часов: ${hours(40)} при 40-часовой неделе, ${hours(36)} при 36-часовой, ${hours(24)} при 24-часовой.`, 105, 276, 4, 'r') +
    text('* день короче на час. Выходные перенесены: со 2 января на 5 ноября, с 3 января на 31 декабря, с 20 февраля на 22 февраля.', 105, 281.5, 3.5, 's');
}

// По месяцам
function cells(m, x, y, w, h, { mode = 'red', tone = '', size = 8 } = {}) {
  const weeks = monthWeeks(Y, m);
  const col = w / 7;
  const head = 9;
  const rh = (h - head) / weeks.length;
  let s = tone ? `<rect x="${x}" y="${y}" width="${w}" height="${head}" fill="${tone}"/>` : '';
  s += WEEK.map((d, i) => text(d, x + col * (i + 0.5), y + 6.4, 5, 'b', i > 4 && mode === 'red' ? style(`fill:${RED}`) : '')).join('');
  weeks.forEach((week, r) => week.forEach((d, i) => {
    const off = d && OFF.has(key(m, d));
    s += `<rect x="${x + col * i}" y="${y + head + rh * r}" width="${col}" height="${rh}" fill="${off && mode === 'grey' ? '#ebebeb' : '#fff'}" stroke="#8c8c8c" stroke-width=".3"/>`;
    if (d) s += text(d, x + col * i + 2, y + head + rh * r + size * 0.95, size, off ? 'b' : 'r', style(`${left}${off && mode === 'red' ? `;fill:${RED}` : ''}`));
  }));
  return s;
}
const wall = (m) => sheet(L, text(MONTHS[m], 12, 21, 15, 'b', style(left)) + text(Y, 285, 21, 11, 's', style('text-anchor:end')) + cells(m, 12, 28, 273, 169, { tone: '#f0eee6' }));
const notes = (m) => sheet(P, text(MONTHS[m], 14, 28, 18, 'b', style(left)) + text(Y, 196, 28, 13, 's', style('text-anchor:end')) + cells(m, 14, 36, 182, 128, { size: 7 }) + text('Заметки', 14, 178, 7, 'b', style(left)) + range(10, (i) => rule(14, 196, 190 + i * 9.4)));
const painted = (m) => sheet(P, `<rect x="12" y="12" width="186" height="118" rx="6" fill="${TONE[m]}"/>` + pic(ART[m], 56, 22, 98) + text(MONTHS[m], 14, 150, 17, 'b', style(left)) + text(Y, 196, 150, 12, 's', style('text-anchor:end')) + cells(m, 14, 157, 182, 122, { tone: TONE[m], size: 7 }));
// Раскраски по месяцам: рисунки лежат в scripts/risunki/mesyacy/01.svg … 12.svg
const scene = (m) => `scripts/risunki/mesyacy/${String(m + 1).padStart(2, '0')}.svg`;
const big = (m, x, y, w, h) => readFileSync(scene(m), 'utf8').replace(/<svg[^>]*viewBox="([^"]+)"[^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="$1" preserveAspectRatio="xMidYMid meet">`);
const coloring = (m) => sheet(P, big(m, 12, 8, 186, 166) + text(MONTHS[m], 14, 188, 14, 'b', style(left)) + text(Y, 196, 188, 10, 's', style('text-anchor:end')) + cells(m, 14, 192, 182, 92, { mode: 'grey', size: 6 }));

// Необычные
const half = (n) => sheet(P, text(`2027 год, ${n ? 'второе' : 'первое'} полугодие`, 105, 22, 11) + grid(ALL.slice(n * 6, n * 6 + 6), 2, 12, 32, 186, 252, 12, 7));
const quarter = (q) => sheet(P, text(`${q + 1} квартал 2027`, 105, 18, 10) + grid([0, 1, 2].map((i) => q * 3 + i), 1, 22, 25, 166, 260, 0, 5, { tones: true }));
const small = (w, h, opt) => text(Y, w / 2, h * 0.115, h * 0.085) + text('книжкой.рф', w * 0.94, h * 0.115, h * 0.018, 's', style('text-anchor:end')) + grid(ALL, 3, w * 0.06, h * 0.145, w * 0.88, h * 0.82, w * 0.045, h * 0.012, opt);
const tile = (cols, rows, o) => {
  const [w, h] = [o.w / cols, o.h / rows];
  return sheet(o, range(cols * rows, (i) => `<g transform="translate(${(i % cols) * w} ${Math.floor(i / cols) * h})">${small(w, h)}</g>`) +
    range(cols - 1, (i) => `<path class="cut" d="M${w * (i + 1)} 0 V${o.h}"/>`) + range(rows - 1, (i) => `<path class="cut" d="M0 ${h * (i + 1)} H${o.w}"/>`), false);
};
// Домик: клапан 27 мм, две стороны и дно по 90 мм. Конёк — между сторонами, поэтому верхняя сторона на листе вверх ногами.
const face = (n) => text(`2027: ${n ? 'июль — декабрь' : 'январь — июнь'}`, 105, 9.5, 6) + grid(ALL.slice(n * 6, n * 6 + 6), 3, 12, 12.5, 186, 73, 9, 2);
const house = sheet(P, text('клей', 105, 15, 5, 's') + `<g transform="rotate(180 105 72)">${'<g transform="translate(0 27)">'}${face(0)}</g></g><g transform="translate(0 117)">${face(1)}</g>` +
  text('Дно', 105, 226, 8) + ['Согните лист по трём пунктирным линиям рисунком наружу.', 'Намажьте клеем полоску с надписью «клей».', 'Приклейте её к краю дна изнутри: получится домик.'].map((t, i) => text(`${i + 1}. ${t}`, 105, 240 + i * 9, 5, 'r')).join('') + text('книжкой.рф', 105, 278, 4, 's') +
  [27, 117, 207].map((y) => `<path class="cut" d="M0 ${y} H210"/>`).join(''), false);
const book = minibook([
  text(Y, 37, 46, 24) + text('календарь', 37, 57, 7.5) + pic('elka', 22, 62, 30) + text('книжкой.рф', 37, 100.5, 2.6, 's'),
  ...range6((i) => grid([i * 2, i * 2 + 1], 1, 7, 6, 60, 91, 0, 4, { tones: true })),
  text('Праздники', 37, 14, 6.4) + holidays.map(([d, t], i) => text(d, 8, 23 + i * 9.4, 3.9, 'b', style(`${left};fill:${RED}`)) + text(t.split(/[,(]/)[0].trim(), 8, 27 + i * 9.4, 3.1, 'r', style(left))).join(''),
]);
function range6(f) {
  return Array.from({ length: 6 }, (_, i) => f(i));
}
const line = () => {
  const [x, y, cw, ch] = [33, 32, 8.1, 13.6];
  let s = text('План на 2027 год', 148.5, 20, 11) + range(31, (d) => text(d + 1, x + cw * (d + 0.5), y - 2, 4));
  for (let m = 0; m < 12; m++) {
    s += text(MONTHS[m], 10, y + ch * m + 8.6, 4.8, 'b', style(left));
    const weeks = monthWeeks(Y, m).flat();
    const shift = weeks.indexOf(1);
    for (let d = 1; d <= 31; d++) {
      const i = weeks[shift + d - 1] === d ? (shift + d - 1) % 7 : -1;
      if (i < 0) continue;
      const off = OFF.has(key(m, d));
      s += `<rect x="${x + cw * (d - 1)}" y="${y + ch * m}" width="${cw}" height="${ch}" fill="${off ? '#ffe0e6' : '#fff'}" stroke="#999" stroke-width=".25"/>` + text(WEEK[i].toLowerCase(), x + cw * (d - 0.5), y + ch * m + 3.4, 2.7, 'r', style(`fill:${off ? RED : '#777'}`));
    }
  }
  return sheet(L, s);
};
const habits = () => {
  const [x, y, cw, ch] = [68, 42, 7.05, 14.4];
  let s = text('Трекер привычек', 12, 20, 11, 'b', style(left)) + text('Месяц', 200, 20, 5.4, 'r', style(left)) + rule(218, 285, 21) + text('Привычка', 12, 38, 5, 's', style(left)) + range(31, (d) => text(d + 1, x + cw * (d + 0.5), 38, 4));
  for (let r = 0; r < 10; r++) s += rule(12, 64, y + ch * (r + 1) - 3) + range(31, (d) => `<rect x="${x + cw * d + 0.5}" y="${y + ch * r + 3.6}" width="${cw - 1}" height="${cw - 1}" rx="1" fill="#fff" stroke="#777" stroke-width=".35"/>`);
  return sheet(L, s);
};
const birthdays = (mode) => sheet(L, text('Дни рождения', 148.5, 20, 13) + range(12, (m) => {
  const [x, y] = [10 + (m % 4) * 70, 28 + Math.floor(m / 4) * 57];
  return `<rect x="${x}" y="${y}" width="66" height="53" rx="3" fill="${mode === 'color' ? TONE[m] : '#fff'}" stroke="#333" stroke-width=".5"/>` + pic(ART[m], x + 2, y + 2, 15, mode) + text(MONTHS[m], x + 40, y + 11.5, 6.6) + range(5, (i) => rule(x + 4, x + 62, y + 23 + i * 6.4));
}));

const EN = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const sets = {
  'kalendar-2027-a4': [sheet(P, year())],
  'kalendar-2027-s-prazdnikami': [sheet(P, withList)],
  'kalendar-2027-cherno-belyy': [sheet(P, year({ mode: 'grey' }))],
  'kalendar-2027-albomnyy': [sheet(L, text(Y, 148.5, 24, 20) + grid(ALL, 4, 12, 32, 273, 168, 9, 4))],
  'kalendar-2027-krupnyy': [half(0), half(1)],
  'kalendar-2027-s-nomerami-nedel': [sheet(P, year({ weeks: true }) + text('Слева серым — номер недели', 12, 290.5, 3.4, 's', style(left)))],
  'proizvodstvennyy-kalendar-2027': [sheet(P, work())],
  'plan-na-2027-god': [line()],
  'kalendar-2027-po-kvartalam': [0, 1, 2, 3].map(quarter),
  'kalendar-2027-po-mesyacam': ALL.map(wall),
  'kalendar-2027-s-zametkami': ALL.map(notes),
  'kalendar-2027-s-kartinkami': ALL.map(painted),
  'kalendar-2027-detskiy': [sheet(P, withArt('color'))],
  'kalendar-2027-raskraska': [sheet(P, withArt('line'))],
  'kalendar-2027-novogodniy': [sheet(P, newYear, false)],
  'dni-rozhdeniya': [birthdays('color')],
  'dni-rozhdeniya-raskraska': [birthdays('line')],
  'kalendar-2027-karmannyy': [tile(3, 3, P)],
  'kalendar-2027-a6': [tile(2, 2, P)],
  'kalendar-2027-a5': [tile(2, 1, L)],
  'kalendar-2027-domik': [house],
  'kalendar-2027-knizhka-malyshka': book.sheets,
  'treker-privychek': [habits()],
  ...Object.fromEntries(ALL.map((m) => [`kalendar-${EN[m]}-2027`, [wall(m)]])),
};
const drawn = ALL.every((m) => existsSync(scene(m)));
if (drawn) sets['kalendar-2027-raskraska-po-mesyacam'] = ALL.map(coloring);
await publish('site/shablony/kalendari-2027/', sets, process.argv[2], { 'kalendar-2027-knizhka-malyshka': book });

const page = 'site/shablony/kalendari-2027/index.html';
if (existsSync(page)) {
  fillCards(page, {
    god: [
      ['kalendar-2027-a4', 'Простой, на одном листе', 'лист А4, книжный', 'Весь год, выходные и праздники красным.'],
      ['kalendar-2027-s-prazdnikami', 'С праздниками', 'лист А4, книжный', 'Внизу список праздников: когда и сколько дней отдыхаем.'],
      ['kalendar-2027-cherno-belyy', 'Чёрно-белый', 'для любого принтера', 'Выходные на сером фоне, их видно без цветной краски.'],
      ['kalendar-2027-albomnyy', 'Альбомный', 'лист А4, лёжа', 'Под стекло или на стену над столом.'],
      ['kalendar-2027-krupnyy', 'Крупные цифры', '2 листа А4', 'По полугодию на листе, видно издалека.'],
      ['kalendar-2027-novogodniy', 'Новогодний', 'цветной, лист А4', 'С ёлкой и снеговиком, можно подарить.'],
    ],
    rabota: [
      ['proizvodstvennyy-kalendar-2027', 'Производственный', 'лист А4', `Рабочие дни, выходные и норма часов по кварталам. За год ${NORM.work} рабочих дней, ${NORM.hours(40)} часа.`],
      ['plan-na-2027-god', 'План на год', 'лист А4, лёжа', 'Одна строка — один месяц. Для отпусков, дежурств и сроков.'],
      ['kalendar-2027-po-kvartalam', 'По кварталам', '4 листа А4', 'Три месяца на листе.'],
      ['kalendar-2027-s-nomerami-nedel', 'С номерами недель', 'лист А4', 'Для учёбы и работы, где считают недели.'],
    ],
    mesyacy: [
      ['kalendar-2027-po-mesyacam', 'На стену, с клетками', '12 листов А4, лёжа', 'В каждой клетке есть место для записи.'],
      ['kalendar-2027-s-zametkami', 'С заметками', '12 листов А4', 'Сверху месяц, снизу строки.'],
      ['kalendar-2027-s-kartinkami', 'С картинками', '12 листов А4, цветной', 'Рисунок по времени года на каждый месяц.'],
      ...(drawn ? [['kalendar-2027-raskraska-po-mesyacam', 'Раскраска', '12 листов А4', 'Каждый месяц — новая картинка. Раскрасить и повесить.']] : []),
    ],
    detyam: [
      ['kalendar-2027-detskiy', 'Детский', 'цветной, лист А4', 'У каждого месяца своя картинка.'],
      ['kalendar-2027-raskraska', 'Раскраска на одном листе', 'чёрно-белый, лист А4', 'Двенадцать маленьких картинок.'],
      ['dni-rozhdeniya', 'Дни рождения', 'для группы, класса, семьи', 'Без года: вписать имена и даты, хватит на много лет.'],
      ['dni-rozhdeniya-raskraska', 'Дни рождения, раскраска', 'чёрно-белый, лист А4', 'То же самое, дети раскрасят сами.'],
    ],
    malenkie: [
      ['kalendar-2027-karmannyy', 'Карманный', '9 штук на листе А4', 'Размер 7 × 9,9 см. Для кошелька и пенала.'],
      ['kalendar-2027-knizhka-malyshka', 'Книжка-малышка', '8 страниц из одного листа', 'По два месяца на странице, сзади праздники. Сложить и сделать один надрез.'],
      ['kalendar-2027-domik', 'Домик на стол', 'лист А4, нужен клей', 'С одной стороны первое полугодие, с другой второе. На плотной бумаге, 120–160 г/м², стоит крепче.'],
      ['kalendar-2027-a6', 'Открытка', '4 штуки на листе А4', 'Размер А6, вложить в ежедневник.'],
      ['kalendar-2027-a5', 'Половина листа', '2 штуки на листе А4', 'Размер А5, на холодильник.'],
      ['treker-privychek', 'Трекер привычек', 'на любой месяц, лист А4', 'Десять строк, 31 день. Сделал — закрасил клетку.'],
    ],
  }, 'календарь распечатать');
  console.log('  карточки обновлены');
}

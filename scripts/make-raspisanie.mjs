// Расписание уроков — site/shablony/raspisanie-urokov/. Запуск: node scripts/make-raspisanie.mjs (нужен Edge).
import { P, L, pic, text, rule, sheet, publish, fillCards } from './lib/listy.mjs';

const left = ' style="text-anchor:start"';
const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const HEAD = ['#ffd9dd', '#ffe9b8', '#dff0c8', '#cfe9f7', '#e6dbf5', '#f3e2d0'];

/** Шесть блоков по дням, в каждом — строки уроков. */
function days(x0, y0, w, h, rows, color, k = 1) {
  const bw = (w - 10 * k) / 3;
  const bh = (h - 5 * k) / 2;
  return DAYS.map((d, i) => {
    const x = x0 + (i % 3) * (bw + 5 * k);
    const y = y0 + Math.floor(i / 3) * (bh + 5 * k);
    const head = 10 * k;
    const step = (bh - head) / rows;
    let s = `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="${3 * k}" fill="#fff" stroke="#333" stroke-width=".6"/><path d="M${x} ${y + head} V${y + 3 * k} a${3 * k} ${3 * k} 0 0 1 ${3 * k} ${-3 * k} H${x + bw - 3 * k} a${3 * k} ${3 * k} 0 0 1 ${3 * k} ${3 * k} V${y + head} Z" fill="${color ? HEAD[i] : '#fff'}" stroke="#333" stroke-width=".6"/>` + text(d, x + bw / 2, y + 7 * k, 6 * k);
    for (let r = 0; r < rows; r++) {
      const ry = y + head + step * (r + 1);
      s += text(r + 1, x + 5 * k, ry - step * 0.3, 4.4 * k, 's') + (r < rows - 1 ? rule(x, x + bw, ry) : '');
    }
    return s + `<path class="rule" d="M${x + 10 * k} ${y + head} V${y + bh}"/>`;
  }).join('');
}
const full = (title, art, color) =>
  sheet(L, pic(art[0], 12, 5, 32, color ? 'color' : 'line') + pic(art[1], 253, 5, 32, color ? 'color' : 'line') + text(title, 148.5, 20, 13) + text('Имя', 98, 32, 5, 'r', left) + rule(109, 200, 33) + days(12, 40, 273, 158, 7, color));

const bells = () => {
  const x = 14;
  const cols = [0, 14, 52, ...[0, 1, 2, 3, 4].map((i) => 52 + (i + 1) * 43.4)];
  const y = 36;
  const row = 19.5;
  let s = text('Расписание уроков и звонков', 148.5, 22, 12);
  for (let r = 0; r <= 8; r++) s += `<path d="M${x} ${y + r * row} H${x + 269}" stroke="#333" stroke-width="${r < 2 ? 0.8 : 0.4}"/>`;
  for (const c of cols) s += `<path d="M${x + c} ${y} V${y + 8 * row}" stroke="#333" stroke-width=".5"/>`;
  s += text('№', x + 7, y + 12.5, 6) + text('Время', x + 33, y + 12.5, 6) + DAYS.slice(0, 5).map((d, i) => text(d, x + 52 + 43.4 * i + 21.7, y + 12.5, 6)).join('');
  for (let r = 1; r < 8; r++) s += text(r, x + 7, y + r * row + 12.5, 7) + text('—', x + 33, y + r * row + 12, 6, 's');
  return sheet(L, s);
};
const small = () => [0, 148.5].map((dy) => `<g transform="translate(0 ${dy})">` + pic('filin', 10, 4, 18) + pic('zanyatie', 182, 4, 18) + text('Расписание уроков', 105, 16, 8.5) + days(10, 26, 190, 112, 6, true, 0.7) + '</g>').join('') + '<path class="cut" d="M0 148.5 H210"/>';

await publish('site/shablony/raspisanie-urokov/', {
  'raspisanie-urokov-zveri': [full('Расписание уроков', ['koshka', 'filin'], true)],
  'raspisanie-urokov-mashiny': [full('Расписание уроков', ['mashina', 'avtobus'], true)],
  'raspisanie-urokov-cvety': [full('Расписание уроков', ['vesna', 'n6'], true)],
  'raspisanie-urokov-raskraska': [full('Расписание уроков', ['sobaka', 'zanyatie'], false)],
  'raspisanie-urokov-so-zvonkami': [bells()],
  'raspisanie-urokov-malenkoe': [sheet(P, small())],
});
fillCards('site/shablony/raspisanie-urokov/index.html', {
  blanki: [
    ['raspisanie-urokov-zveri', 'С кошкой и совой', 'цветное, лист А4', 'Шесть дней, по семь уроков, место для имени.'],
    ['raspisanie-urokov-mashiny', 'С машинами', 'цветное, лист А4', 'Те же шесть дней и семь уроков.'],
    ['raspisanie-urokov-cvety', 'С цветами', 'цветное, лист А4', 'Подснежники и ромашки по углам.'],
    ['raspisanie-urokov-raskraska', 'Раскраска', 'чёрно-белое, лист А4', 'Напечатать на любом принтере и раскрасить самому.'],
    ['raspisanie-urokov-so-zvonkami', 'Со звонками', 'для класса или на холодильник', 'Таблица: номер урока, время начала и конца, пять дней недели.'],
    ['raspisanie-urokov-malenkoe', 'Маленькое', '2 штуки на листе А4', 'По шесть уроков в день, для коротких названий. В дневник, папку или на стену у стола.'],
  ],
}, 'шаблон расписания уроков распечатать');
console.log('  карточки обновлены');

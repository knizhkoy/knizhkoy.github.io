// Грамоты, дипломы и благодарности — site/shablony/gramoty/. Запуск: node scripts/make-gramoty.mjs [имя] (нужен Edge).
// Пустые рамки fon-*.pdf и fon-*.svg нужны странице: на них js/gramoty.js впечатывает имя прямо в браузере.
import { existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { P, pic, text, rule, sheet, publish, fillCards } from './lib/listy.mjs';

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const frame = (m, color, w, r = 0) => `<rect x="${m}" y="${m}" width="${210 - 2 * m}" height="${297 - 2 * m}" rx="${r}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
/** Узор по краю листа: рисунок draw(x, y, номер) через равные промежутки. */
function edge(m, nx, ny, draw) {
  const [w, h] = [210 - 2 * m, 297 - 2 * m];
  const pts = [];
  for (let i = 0; i < nx; i++) pts.push([m + (w * i) / nx, m]);
  for (let i = 0; i < ny; i++) pts.push([210 - m, m + (h * i) / ny]);
  for (let i = 0; i < nx; i++) pts.push([210 - m - (w * i) / nx, 297 - m]);
  for (let i = 0; i < ny; i++) pts.push([m, 297 - m - (h * i) / ny]);
  return pts.map(([x, y], i) => draw(+x.toFixed(2), +y.toFixed(2), i)).join('');
}
const star = (x, y, r, fill, stroke = 'none') => {
  const d = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    const k = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * k).toFixed(2)} ${(y + Math.sin(a) * k).toFixed(2)}`;
  }).join('L');
  return `<path d="M${d}Z" fill="${fill}" stroke="${stroke}" stroke-width=".5" stroke-linejoin="round"/>`;
};
// Лавровая ветвь и кубок
const laurel = (cx, cy, k, fill, stroke) => [-1, 1].map((s) => `<g transform="translate(${cx} ${cy}) scale(${s * k} ${k})"><path d="M2 22 Q26 18 25 -14" fill="none" stroke="${stroke}" stroke-width="1"/>${range(7, (i) => {
  const a = 1.45 - i * 0.36;
  return `<ellipse cx="${(Math.cos(a) * 24).toFixed(1)}" cy="${(Math.sin(a) * 24).toFixed(1)}" rx="5.4" ry="2.3" transform="rotate(${(a * 57.3 + 60).toFixed(0)} ${(Math.cos(a) * 24).toFixed(1)} ${(Math.sin(a) * 24).toFixed(1)})" fill="${fill}" stroke="${stroke}" stroke-width=".6"/>`;
})}</g>`).join('');
const cup = (cx, cy, k, fill, stroke) => `<g transform="translate(${cx} ${cy}) scale(${k})" fill="${fill}" stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round"><path d="M-11 -12 Q-22 -12 -20 -3 Q-18 5 -8 5" fill="none" stroke-width="2"/><path d="M11 -12 Q22 -12 20 -3 Q18 5 8 5" fill="none" stroke-width="2"/><path d="M-13 -16 H13 Q13 8 3 10 V16 H8 V21 H-8 V16 H-3 V10 Q-13 8 -13 -16 Z"/></g>`;
const ribbon = (cx, cy, k, main, dark) => `<g transform="translate(${cx} ${cy}) scale(${k})"><path d="M-9 8 L-15 32 L-7 27 L-1 33 L2 10 Z M9 8 L15 32 L7 27 L1 33 L-2 10 Z" fill="${dark}"/><path d="M${Array.from({ length: 32 }, (_, i) => `${(Math.cos((i * Math.PI) / 16) * (i % 2 ? 14 : 16)).toFixed(2)} ${(Math.sin((i * Math.PI) / 16) * (i % 2 ? 14 : 16)).toFixed(2)}`).join('L')}Z" fill="${main}"/><circle r="10.5" fill="#fff"/>${star(0, 0.6, 7.5, main)}</g>`;

// Рамки: цвет заголовка, рисунок по краям. Середина (x 32–178, y 78–255) всегда свободна под текст.
const DESIGNS = {
  klassika: { name: 'Классика', ink: '#8a6414', svg: () => frame(9, '#b8892b', 2.2) + frame(13, '#b8892b', 0.5) + edge(16.5, 22, 32, (x, y, i) => `<path d="M${x} ${y - 2} L${x + 2} ${y} L${x} ${y + 2} L${x - 2} ${y} Z" fill="${i % 2 ? '#d9b45c' : '#b8892b'}"/>`) + frame(20, '#b8892b', 0.5) + laurel(105, 48, 0.95, '#e6c878', '#8a6414') + star(105, 48, 10, '#d9b45c', '#8a6414') },
  strogaya: { name: 'Строгая синяя', ink: '#1d3f72', svg: () => `<g transform="translate(8 8)"><path d="M0 0 H62 L0 62 Z M194 281 H132 L194 219 Z" fill="#1d3f72"/><path d="M67 0 H73 L0 73 V67 Z M127 281 H121 L194 208 V214 Z" fill="#c9a24a"/></g>` + frame(15, '#1d3f72', 0.8) + ribbon(105, 44, 1, '#c9a24a', '#1d3f72') },
  zvezdy: { name: 'Звёзды', ink: '#b3134f', svg: () => frame(8, '#ffd23c', 3, 8) + edge(8, 8, 12, (x, y, i) => star(x, y, 5.6, ['#ff8fa3', '#7cc7f0', '#ffd23c', '#9ad67a'][i % 4], '#333')) + pic('molodec', 83, 22, 44) },
  shkola: { name: 'Школьная', ink: '#1f6b45', svg: () => frame(8, '#1f6b45', 1.6, 5) + frame(11, '#9ccfb2', 0.6, 4) + pic('filin', 82, 18, 46) + pic('zanyatie', 18, 22, 30) + pic('yabloko', 162, 22, 30) + pic('osen', 16, 256, 26) + pic('osen', 168, 256, 26) },
  sport: { name: 'Спортивная', ink: '#b0341c', svg: () => range(5, (i) => `<rect x="${8 + i * 3.6}" y="8" width="1.9" height="281" fill="${i % 2 ? '#f0a23a' : '#d8472b'}"/><rect x="${200.1 - i * 3.6}" y="8" width="1.9" height="281" fill="${i % 2 ? '#f0a23a' : '#d8472b'}"/>`) + laurel(105, 46, 1.05, '#9ad67a', '#2f6b34') + cup(105, 46, 0.95, '#ffd23c', '#8a6414') + pic('myach', 26, 258, 22) + pic('velosiped', 162, 258, 22) },
  novyygod: { name: 'Новогодняя', ink: '#1f6b45', svg: () => frame(8, '#2f8a57', 1.8, 8) + frame(11, '#d0103a', 0.6, 6) + pic('dedmoroz', 82, 16, 46) + pic('elka', 16, 18, 34) + pic('snegovik', 160, 18, 34) + pic('podarok', 16, 254, 26) + pic('shar', 168, 254, 26) },
  vypusk: { name: 'Выпускной в саду', ink: '#7a3fa0', svg: () => frame(8, '#c9a6e8', 2.4, 10) + pic('raketa', 82, 16, 46) + pic('n5', 14, 16, 42) + pic('n5', 154, 16, 42) + pic('babochka', 18, 256, 24) + pic('zvezda', 168, 256, 24) },
  raskraska: { name: 'Раскраска', ink: '#222', svg: () => frame(8, '#222', 0.8, 8) + edge(8, 8, 12, (x, y) => star(x, y, 5.6, '#fff', '#222')) + pic('n6', 82, 20, 46, 'line') },
};
const left = ' style="text-anchor:start"';
const FOOT = text('книжкой.рф', 105, 273.5, 3, 's');
/** Готовый бланк: заголовок и строчки, чтобы заполнить ручкой. */
const blank = (key, title, kind = 'Награждается', why = 'за') => {
  const d = DESIGNS[key];
  return sheet(P, d.svg() + text(title, 105, 101, Math.min(21, 150 / (0.62 * title.length)), 'b', ` style="fill:${d.ink}"`) + text(kind, 105, 122, 8, 'r') + rule(38, 172, 142) + rule(38, 172, 156) + text(why, 38, 173, why.length > 4 ? 7 : 8, 'r', left) + (why.length > 4 ? '' : rule(50, 172, 174)) + rule(38, 172, 188) + rule(38, 172, 202) + text('Дата', 38, 240, 5.4, 'r', left) + rule(52, 92, 241) + text('Подпись', 112, 240, 5.4, 'r', left) + rule(135, 172, 241) + FOOT, false);
};

const backs = Object.fromEntries(Object.entries(DESIGNS).map(([k, d]) => [`fon-${k}`, [sheet(P, d.svg() + FOOT, false)]]));
await publish('site/shablony/gramoty/', {
  ...backs,
  'gramota-klassicheskaya': [blank('klassika', 'ГРАМОТА')],
  'pochetnaya-gramota': [blank('strogaya', 'ПОЧЁТНАЯ ГРАМОТА')],
  'gramota-detskaya': [blank('zvezdy', 'ГРАМОТА')],
  'pohvalnaya-gramota': [blank('shkola', 'ПОХВАЛЬНАЯ ГРАМОТА')],
  'gramota-sport': [blank('sport', 'ГРАМОТА')],
  'gramota-novogodnyaya': [blank('novyygod', 'НОВОГОДНЯЯ ГРАМОТА')],
  'diplom': [blank('klassika', 'ДИПЛОМ')],
  'diplom-vypusknika': [blank('vypusk', 'ДИПЛОМ ВЫПУСКНИКА', 'Вручается', 'в связи с окончанием детского сада')],
  'diplom-sport': [blank('sport', 'ДИПЛОМ')],
  'blagodarnost': [blank('strogaya', 'БЛАГОДАРНОСТЬ', 'Объявляется')],
  'blagodarnost-roditelyam': [blank('shkola', 'БЛАГОДАРНОСТЬ', 'Объявляется')],
  'sertifikat-uchastnika': [blank('strogaya', 'СЕРТИФИКАТ УЧАСТНИКА', 'Выдан')],
  'gramota-raskraska': [blank('raskraska', 'ГРАМОТА')],
}, process.argv[2]);
// Предпросмотр на странице: та же рамка картинкой
const CSS = 'text{font-family:sans-serif;text-anchor:middle;fill:#777}.pic *{stroke:#222;stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round}.pic .k{fill:#222}.pic .z{stroke-width:11}.line [fill]:not([fill=none]):not(.k){fill:#fff}';
for (const [k, d] of Object.entries(DESIGNS)) {
  writeFileSync(`site/shablony/gramoty/fon-${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297"><style>${CSS}</style><rect width="210" height="297" fill="#fff"/>${d.svg()}${FOOT}</svg>`);
  rmSync(`site/shablony/gramoty/fon-${k}.webp`, { force: true });
}
const page = 'site/shablony/gramoty/index.html';
if (existsSync(page) && readFileSync(page, 'utf8').includes('papka:blanki')) {
  fillCards(page, {
    blanki: [
      ['gramota-klassicheskaya', 'Грамота классическая', 'цветная, лист А4', 'Золотая рамка. Для школы, работы и конкурса.'],
      ['pochetnaya-gramota', 'Почётная грамота', 'цветная, лист А4', 'Строгая, синяя с золотом.'],
      ['pohvalnaya-gramota', 'Похвальная грамота', 'для школы', 'С совой и книжкой.'],
      ['gramota-detskaya', 'Детская грамота', 'для детского сада', 'Яркая рамка со звёздами.'],
      ['gramota-sport', 'Спортивная грамота', 'для соревнований', 'С кубком. Место и вид спорта вписать от руки.'],
      ['gramota-novogodnyaya', 'Новогодняя грамота', 'для утренника', 'С Дедом Морозом, ёлкой и снеговиком.'],
      ['diplom', 'Диплом', 'цветной, лист А4', 'Для конкурса, олимпиады, юбилея.'],
      ['diplom-sport', 'Диплом спортивный', 'для соревнований', 'С кубком и лавровой веткой.'],
      ['diplom-vypusknika', 'Диплом выпускника', 'для детского сада', 'С ракетой и шариками.'],
      ['blagodarnost', 'Благодарность', 'для работы', 'Строгая, синяя с золотом.'],
      ['blagodarnost-roditelyam', 'Благодарность родителям', 'для школы и сада', 'С совой. Подойдёт и учителю, и помощникам.'],
      ['sertifikat-uchastnika', 'Сертификат участника', 'для конкурса и кружка', 'Чтобы никто не ушёл без награды.'],
      ['gramota-raskraska', 'Грамота-раскраска', 'чёрно-белая, лист А4', 'Напечатать на любом принтере, дети раскрасят сами.'],
    ],
  }, 'шаблон распечатать');
  console.log('  карточки обновлены');
}

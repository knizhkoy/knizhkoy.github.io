// Листы для группы: сборы в сад, «если потерялся», план недели — site/shablony/detskiy-sad/. Запуск: node scripts/make-gruppa.mjs (нужен Edge).
// Карточки на странице — в META в scripts/make-papka.mjs.
import { P, L, pic, text, rule, sheet, publish } from './lib/listy.mjs';

const left = ' style="text-anchor:start"';
const THINGS = [['kofta', 'Кофта'], ['shtany', 'Штаны'], ['kolgotki', 'Колготки'], ['botinki', 'Сменная обувь'], ['shapka', 'Шапка'], ['kurtka', 'Куртка'], ['polotence', 'Платочек'], ['myach', 'Любимая игрушка']];
const pack = sheet(P, text('Собираемся в сад', 105, 24, 13) + text('Положил — поставь галочку', 105, 33, 5, 's') + THINGS.map(([a, t], i) => {
  const [x, y] = [12 + (i % 2) * 95, 40 + Math.floor(i / 2) * 59];
  return `<rect class="box" x="${x}" y="${y}" width="91" height="54" rx="3"/>` + pic(a, x + 5, y + 7, 40) + `<rect x="${x + 62}" y="${y + 10}" width="16" height="16" rx="2" fill="#fff" stroke="#222" stroke-width=".9"/>` + text(t, x + 70, y + 42, Math.min(6.2, 36 / (0.56 * t.length)));
}).join(''));

const STEPS = [['Стой там, где потерялся', 'Не уходи и не прячься. Мама вернётся сюда.'], ['Громко позови маму или папу', 'Зови по имени: «Мама Аня!» Кричать можно.'], ['Попроси помощи', 'У продавца, охранника, полицейского или у мамы с детьми.'], ['Назови имя, фамилию и телефон', 'С чужими не уходи, даже если зовут к маме.']];
const lost = sheet(P, text('Если ты потерялся', 105, 25, 14) + STEPS.map(([t, d], i) => {
  const y = 36 + i * 43;
  return `<rect x="12" y="${y}" width="186" height="38" rx="4" fill="${['#fff1b8', '#dff3d8', '#cfe6f7', '#fde3ec'][i]}" stroke="#333" stroke-width=".5"/><circle cx="31" cy="${y + 19}" r="11" fill="#fff" stroke="#222" stroke-width=".8"/>` + text(i + 1, 31, y + 23.6, 13) + text(t, 49, y + 16, 8, 'b', left) + text(d, 49, y + 27, 5, 'r', left);
}).join('') + text('Выучи и впиши со взрослым', 105, 220, 7) + ['Меня зовут', 'Телефон мамы', 'Телефон папы', 'Мой адрес'].map((t, i) => text(t, 14, 235 + i * 13, 5.4, 'r', left) + rule(52, 196, 236 + i * 13)).join(''));

const DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница'];
const COLS = [['День', 38], ['Тема', 55], ['Чем занимаемся', 72], ['Материалы', 54], ['Что принести из дома', 54]];
const plan = () => {
  let s = text('План недели', 12, 20, 12, 'b', left) + text('Группа', 110, 20, 5.4, 'r', left) + rule(128, 186, 21) + text('Неделя', 194, 20, 5.4, 'r', left) + rule(213, 285, 21);
  let x = 12;
  for (const [t, w] of COLS) {
    s += `<rect x="${x}" y="28" width="${w}" height="12" fill="#f0eee6" stroke="#555" stroke-width=".4"/>` + text(t, x + w / 2, 35.8, 4.8) + DAYS.map((d, i) => `<rect x="${x}" y="${40 + i * 31}" width="${w}" height="31" fill="#fff" stroke="#555" stroke-width=".4"/>` + (t === 'День' ? text(d, x + w / 2, 57 + i * 31, 5.4) : '')).join('');
    x += w;
  }
  return sheet(L, s);
};
await publish('site/shablony/detskiy-sad/', { 'sobiraemsya-v-sad': [pack], 'esli-poteryalsya': [lost], 'plan-nedeli-gruppy': [plan()] });

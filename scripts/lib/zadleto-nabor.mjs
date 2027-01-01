// Листы А4 «Задания на лето»: 6 общих и по 10 недель на каждый класс (задания и отдельный лист с ответами).
import { KLASSY, PAPKI, PLAN_NEDEL, SOVETY_LETA } from '../../site/js/engine/zadleto.js';
import { listNedeli } from '../../site/js/engine/zadleto-list.js';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const ZEL = '#1d7a37';
const LX = 12;
const luchi = (r) => Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  const tochka = (k) => `${(Math.cos(a) * r * k).toFixed(2)} ${(Math.sin(a) * r * k).toFixed(2)}`;
  return `M${tochka(1.25)}L${tochka(1.65)}`;
}).join('');
const solnce = (x, y, r) => ({ d: `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z${luchi(r)}`, m: [x, y, 1], fill: '#ffd200', stroke: '#222222', lw: 0.5 });
const znak = (pod) => `<g transform="translate(60 40)"><path d="M-13 0A13 13 0 1 0 13 0A13 13 0 1 0 -13 0Z${luchi(13)}" fill="#ffd200" stroke="#222" stroke-width="2" stroke-linecap="round"/></g><text x="60" y="76" font-size="10" font-weight="700" text-anchor="middle" fill="#b30062">${pod}</text>`;

/* ---------- Общие листы ---------- */

const treker = () => {
  const out = zagolovok('Трекер: 40 летних дней', 'Сделал задания за день – закрась квадратик. Пропустил неделю – просто иди дальше.');
  out.push(levo('Имя', LX, 35, 5), liniya(26, 36, 112, 36), levo('После какого класса', 120, 35, 5), liniya(166, 36, 198, 36));
  PLAN_NEDEL.forEach(([n, tema], i) => {
    const y = 42 + i * 23.8;
    out.push(pole(LX, y, 186, 21.6, i % 2 ? '#fff8dc' : '#ffffff', 0.35));
    out.push(levo(`Неделя ${n}. ${tema}`, 16, y + 8, 5.2, { zhirno: true }), levo('Лучшее за неделю', 16, y + 17, 4.2, { c: '#555555' }), liniya(52, y + 18, 120, y + 18, 0.25, '#888888'));
    for (let d = 0; d < 4; d++) out.push(pole(126 + d * 17.6, y + 3.8, 14, 14, '#ffffff', 0.4), T(String(i * 4 + d + 1), 133 + d * 17.6, y + 12.8, 5.4, { c: '#777777' }));
  });
  return out;
};

const gramota = () => [
  pole(12, 14, 186, 264, '#fffdf3', 0.9), pole(16, 18, 178, 256, 'none', 0.4),
  solnce(105, 52, 15),
  T('ГРАМОТА', 105, 98, 19, { c: OTV }), T('за летнюю тетрадь', 105, 112, 8.5),
  T('Эту грамоту получает', 105, 132, 5.6, { c: '#444444' }), liniya(36, 150, 174, 150, 0.4), T('имя и фамилия', 105, 156, 4.2, { c: '#666666' }),
  ...['Все летние дела позади: задачи решены, рассказы прочитаны,', 'птицы сосчитаны, а каникулы не испорчены. Так держать!'].map((t, i) => T(t, 105, 173 + i * 8.5, 5.6)),
  levo('Сделано дней', 30, 202, 5.4), liniya(66, 203, 88, 203), levo('из 40', 91, 202, 5.4),
  levo('Прочитано книг', 122, 202, 5.4), liniya(163, 203, 180, 203),
  levo('Самое интересное за лето', 30, 219, 5.4), liniya(97, 220, 180, 220), liniya(30, 232, 180, 232),
  levo('Дата', 30, 256, 5.4), liniya(44, 257, 90, 257), levo('Подпись взрослого', 100, 256, 5.4), liniya(149, 257, 180, 257),
];

const dnevnik = () => {
  const out = zagolovok('Дневник летних наблюдений', 'Одна строчка – один день. Хватит двух-трёх слов.');
  const tb = tablica(LX, 32, [24, 46, 58, 58], 15.5, [['Дата', 'Погода', 'Кого или что увидел', 'Что удивило'], ...Array.from({ length: 11 }, () => ['', '', '', ''])], { shapka: 10, size: 4.4, shs: 4.6 });
  out.push(...tb.chasti, pole(LX, tb.niz + 5, 186, 280 - tb.niz - 5, '#ffffff', 0.35), levo('Нарисуй самую интересную находку: лист, жука, облако или ракушку', 16, tb.niz + 13, 4.8, { zhirno: true, c: OTV }));
  return out;
};

const plan = () => {
  const out = zagolovok('План на 10 недель', '4 дня в неделю, 10–15 минут в день');
  PLAN_NEDEL.forEach(([n, tema, chto], i) => {
    const y = 32 + i * 24.8;
    out.push(pole(LX, y, 186, 22.4, i % 2 ? '#fff8dc' : '#ffffff', 0.35), pole(LX, y, 20, 22.4, '#ffe27a', 0.35), T(String(n), 22, y + 14.4, 9));
    out.push(levo(tema, 37, y + 7.2, 5.8, { zhirno: true, c: OTV }), ...abzac(chto, 37, y + 13.6, 156, 5, { shag: 5.8 }).chasti);
  });
  return out;
};

const DELA = [
  ['Тень-великан', 'Измерь шагами свою тень утром и в полдень. Не забудь панаму.'],
  ['Счёт птиц', 'Посчитай во дворе птиц за 10 минут. Кого больше всех?'],
  ['Компот', 'Помой ягоды и отмерь воду кружкой. Варить будет взрослый.'],
  ['Карта двора', 'Нарисуй двор сверху: дом, дорожки, деревья, скамейки.'],
  ['Пять звуков', 'Посиди три минуты тихо и назови пять разных звуков.'],
  ['Лист под бумагой', 'Положи лист дерева под бумагу и заштрихуй карандашом.'],
  ['Новые знакомые', 'Узнай названия двух растений, которые растут рядом с домом.'],
  ['Театр', 'Покажи близким сказку. Актёрами будут игрушки или ложки.'],
  ['Книга под деревом', 'Возьми плед и почитай на улице, в тени.'],
  ['Доброе дело', 'Помоги дома без просьбы и никому не говори. Заметят ли?'],
];
const bezEkrana = () => {
  const out = zagolovok('10 летних дел без экрана', 'Сделал – поставь галочку. Начни с любого.');
  DELA.forEach(([n, t], i) => {
    const y = 32 + i * 24.8;
    out.push(pole(LX, y, 186, 22.4, i % 2 ? '#edf6e8' : '#ffffff', 0.35), pole(17, y + 5.2, 12, 12, '#ffffff', 0.5));
    out.push(levo(n, 36, y + 9, 5.8, { zhirno: true, c: ZEL }), ...abzac(t, 36, y + 16.6, 158, 5.2, { shag: 6 }).chasti);
  });
  return out;
};

const pamyatka = () => {
  const out = zagolovok('Лето с тетрадью: памятка для взрослых', 'Повесьте на холодильник рядом с трекером');
  let y = 40;
  SOVETY_LETA.forEach(([z, t], i) => {
    out.push(T(String(i + 1), 19, y + 3, 9, { c: OTV }), levo(z, 30, y, 6.4, { zhirno: true }));
    const a = abzac(t, 30, y + 8.4, 166, 5.4, { shag: 7.4 });
    out.push(...a.chasti);
    y = a.niz + 7;
  });
  const ry = y - 2;
  const dni = [['Понедельник', 'первый день: три коротких задания'], ['Вторник', 'второй день'], ['Среда', 'отдых'], ['Четверг', 'третий день и диктант'], ['Пятница', 'четвёртый день и дело без бумаги'], ['Выходные', 'отдых, прогулка, книга перед сном']];
  const shag = Math.min(14, (279 - ry - 22) / dni.length);
  out.push(pole(LX, ry, 186, 279 - ry, '#fff8dc', 0.4), levo('Как может выглядеть неделя', 18, ry + 11, 6.2, { zhirno: true, c: OTV }));
  dni.forEach(([d, t], i) => out.push(levo(d, 18, ry + 22 + i * shag, 5.4, { zhirno: true }), levo(t, 62, ry + 22 + i * shag, 5.4)));
  return out;
};

const obshchiy = nabor(PAPKI[0], [
  { id: 'treker', n: 'Трекер на 40 летних дней', alt: 'десять недель по четыре квадратика, их закрашивают после каждого дня', t: 'Трекер на 40 дней', listy: listy(treker) },
  { id: 'gramota', n: 'Грамота за летнюю тетрадь', alt: 'грамота с солнцем, местом для имени и подписи', t: 'Грамота за лето', listy: listy(gramota) },
  { id: 'dnevnik', n: 'Дневник летних наблюдений', alt: 'таблица для погоды и находок и место для рисунка', t: 'Дневник наблюдений', listy: listy(dnevnik) },
  { id: 'plan', n: 'План на 10 недель лета', alt: 'темы десяти недель: река, велосипед, ягоды, дача, поезд и другие', t: 'План на 10 недель', listy: listy(plan) },
  { id: 'bez-ekrana', n: '10 летних дел без экрана', alt: 'десять коротких дел с местом для галочки', t: 'Дела без экрана', listy: listy(bezEkrana) },
  { id: 'pamyatka', n: 'Памятка для взрослых: лето с тетрадью', alt: 'пять правил и распорядок недели', t: 'Памятка для взрослых', listy: listy(pamyatka) },
], [0, 1, 2, ZEL], ['Задания на лето', '1–4 класс, PDF', znak('10 недель')]);

/* ---------- Листы по классам ---------- */

const CVETA = [ZEL, '#2a5db0', '#b36b00', '#b30062'];
const klassy = Object.fromEntries(KLASSY.map((g) => [`zadleto${g}`, nabor(PAPKI[g], PLAN_NEDEL.map(([w, tema]) => ({
  id: `nedelya-${w}`,
  n: `Лето после ${g} класса, неделя ${w}: ${tema.toLowerCase()}`,
  alt: `задания на 4 дня и лист с ответами, диктантом и рассказом, неделя ${w}, после ${g} класса`,
  t: `Неделя ${w}: ${tema.toLowerCase()}`,
  listy: listy(() => listNedeli(g, w, false), () => listNedeli(g, w, true)),
})), [0, 1, 2, CVETA[g - 1]], [`Лето после ${g} класса`, '10 недель с ответами', znak(`${g} класс`)])]));

export const NABORY = { zadleto: obshchiy, ...klassy };

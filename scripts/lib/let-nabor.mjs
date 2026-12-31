// Наборы листов А4 для страницы «Сколько лет».
// Все листы собираются только через listy из chasti-lista.mjs и nabor из shkola-listy.mjs.
import { MESYACY, ZADACHI_LIST_U1, ZADACHI_LIST_U2 } from '../../site/js/engine/let-slova.js';
import { tablicaVozrasta } from '../../site/js/engine/let.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const SER = '#888';

/* 1. Таблица возраста на 2027 год (годы рождения 1940–2027, 4 столбца × 22 строки) */
const tablica2027 = () => {
  const pary = tablicaVozrasta(2027, 1940, 2027);
  const blok = 22;
  const out = [...zagolovok('Таблица возраста на 2027 год', 'год рождения и сколько полных лет исполнится в 2027 году')];
  const shir = [22, 18];
  const otstup = 12;
  const gap = 8;
  let niz = 0;
  for (let b = 0; b < 4; b++) {
    const stroki = [['Год', 'Лет'], ...pary.slice(b * blok, (b + 1) * blok).map(([g, l]) => [g, l])];
    const t = tablica(otstup + b * (shir[0] + shir[1] + gap), 36, shir, 9.6, stroki, {
      shapka: 10, levyy: [], size: 4.7, shs: 4.3, cveta: (i, j) => (j === 1 ? OTV : null),
    });
    out.push(...t.chasti);
    niz = Math.max(niz, t.niz);
  }
  out.push(
    levo('Если день рождения в 2027 году ещё не наступил, вычти 1 из числа в колонке «Лет».', 12, niz + 10, 4.2),
    levo('Пример: 2015 год рождения – в 2027 году исполнится 12 лет (до дня рождения ещё 11 лет).', 12, niz + 18, 4.2, { c: '#444' }),
  );
  return out;
};

/* 2. Семейная таблица дней рождения (для заполнения) */
const semeynayaTablica = () => {
  const out = [
    ...zagolovok('Семейная таблица дней рождения', 'запиши родных и друзей, чтобы не забыть поздравить'),
    levo('Семья / группа:', 12, 34, 4.4, { zhirno: true }),
    liniya(46, 35, 198, 35, 0.3, SER),
  ];
  const shapka = [['Кто', 'Дата рождения', 'Лет в 2027', 'День недели', 'Заметка']];
  const pustye = Array.from({ length: 16 }, () => ['', '', '', '', '']);
  const t = tablica(12, 41, [44, 34, 24, 30, 54], 13.4, [...shapka, ...pustye], {
    shapka: 10, levyy: [0], size: 4.2, shs: 3.9,
  });
  out.push(...t.chasti);
  out.push(levo('Подсказка: в колонке «Лет в 2027» запиши 2027 минус год рождения.', 12, t.niz + 8, 4.2, { c: '#444' }));
  return out;
};

/* 3. Календарь дней рождения класса или семьи по месяцам */
const kalendarDney = () => {
  const out = [
    ...zagolovok('Календарь дней рождения по месяцам', 'впиши число и имя в нужный месяц'),
    levo('Класс / семья:', 12, 33, 4.3, { zhirno: true }),
    liniya(44, 34, 198, 34, 0.3, SER),
  ];
  const w = 90;
  const h = 36;
  const gapX = 6;
  const gapY = 3.5;
  for (let m = 0; m < 12; m++) {
    const col = m % 2;
    const row = Math.floor(m / 2);
    const x = 12 + col * (w + gapX);
    const y = 39 + row * (h + gapY);
    out.push(
      pole(x, y, w, h, '#fff', 0.4),
      pole(x, y, w, 8, '#ffe27a', 0.4),
      levo(MESYACY[m][0].toUpperCase() + MESYACY[m].slice(1), x + 4, y + 5.7, 4.5, { zhirno: true }),
      liniya(x + 4, y + 16, x + w - 4, y + 16, 0.2, SER),
      liniya(x + 4, y + 24, x + w - 4, y + 24, 0.2, SER),
      liniya(x + 4, y + 32, x + w - 4, y + 32, 0.2, SER),
    );
  }
  out.push(levo('Сложи всех по месяцам – узнаешь, в каком месяце больше всего праздников.', 12, 281, 4.2, { c: '#444' }));
  return out;
};

/* 4. Задачи про возраст двух уровней с ответами */
const zadachiList = (uroven, otvety) => {
  const nazv = uroven === 1 ? 'Задачи про возраст: уровень 1' : 'Задачи про возраст: уровень 2';
  const pod = uroven === 1 ? 'простые задачи на сложение и вычитание лет' : 'разница в возрасте, сумма лет и 29 февраля';
  const zad = uroven === 1 ? ZADACHI_LIST_U1 : ZADACHI_LIST_U2;
  const strok = uroven === 1 ? 2 : 3;
  const shag = uroven === 1 ? 9.5 : 9.2;
  const out = zadaniya(nazv, pod, zad, { otvety, strok, size: 4.5, verh: 38, shag });
  if (otvety) {
    out.push(
      pole(12, 240, 186, 36, '#fff3c9', 0.35),
      levo('Как проверять задачи про возраст', 18, 250, 4.8, { zhirno: true, c: OTV }),
      ...abzac('1) Разница в возрасте между двумя людьми не меняется со временем. 2) Если в задаче «было» и «станет», сначала найди возраст сейчас.', 18, 259, 174, 4.3).chasti,
    );
  } else if (uroven === 1) {
    out.push(
      pole(12, 252, 186, 26, '#fff3c9', 0.35),
      levo('Подсказка: «через 6 лет» – прибавляем; «4 года назад» – вычитаем.', 18, 264, 4.3, { zhirno: true }),
      levo('Запиши решение и ответ на строчках под каждой задачей.', 18, 272, 4.1, { c: '#444' }),
    );
  }
  return out;
};

/* 5. «Мой возраст в днях» — лист для ребёнка */
const moyVozrastVDnyah = () => {
  const out = [
    ...zagolovok('Мой возраст в днях', 'запиши свои данные и посчитай, сколько дней ты уже живёшь'),
    pole(12, 34, 186, 48, '#fffdf3', 0.4),
    levo('Меня зовут', 18, 46, 5, { zhirno: true }),
    liniya(49, 47, 190, 47, 0.3, SER),
    levo('Я родился (родилась)', 18, 60, 5, { zhirno: true }),
    liniya(72, 61, 134, 61, 0.3, SER),
    levo('Сегодня', 140, 60, 5, { zhirno: true }),
    liniya(162, 61, 190, 61, 0.3, SER),
    levo('Мой возраст сейчас:', 18, 74, 5, { zhirno: true }),
    liniya(68, 75, 190, 75, 0.3, SER),

    levo('Посчитай и запиши', 12, 95, 5.4, { zhirno: true, c: OTV }),
    ...tablica(12, 100, [86, 100], 14, [
      ['Что считаем', 'Мой ответ'],
      ['Полных лет', ''],
      ['Полных месяцев всего (лет · 12 + мес.)', ''],
      ['Примерно дней (полных лет · 365)', ''],
      ['Сколько полных недель в 100 днях?', ''],
      ['Через сколько дней следующий ДР?', ''],
    ], { shapka: 10, levyy: [0], size: 4.5, shs: 4.2 }).chasti,

    levo('Лента времени: важные даты в днях', 12, 199, 5.4, { zhirno: true, c: OTV }),
    liniya(22, 217, 188, 217, 0.7, '#222'),
  ];

  const tochki = [
    [22, '0 дней', 'рождение'],
    [77, '1 000 дней', '≈ 2 года 9 мес.'],
    [132, '5 000 дней', '≈ 13 лет 8 мес.'],
    [188, '10 000 дней', '≈ 27 лет 4 мес.'],
  ];
  for (const [tx, verh, niz] of tochki) {
    out.push(
      liniya(tx, 212, tx, 222, 0.7, OTV),
      T(verh, tx, 208, 4.2, { zhirno: true }),
      T(niz, tx, 228, 3.6, { c: '#444' }),
    );
  }

  out.push(
    pole(12, 238, 186, 40, '#fff3c9', 0.35),
    levo('Мой план на следующий день рождения', 18, 248, 4.8, { zhirno: true }),
    liniya(18, 259, 190, 259, 0.25, SER),
    liniya(18, 270, 190, 270, 0.25, SER),
  );
  return out;
};

const letNabor = nabor('skolko-let', [
  { id: 'tablica-2027', n: 'Таблица возраста на 2027 год', alt: 'годы рождения 1940–2027 и сколько лет исполнится', t: 'Таблица 1940–2027 на одном листе', listy: listy(tablica2027) },
  { id: 'semeynaya-tablica', n: 'Семейная таблица дней рождения', alt: 'бланк для записи дат рождения родных и друзей', t: 'Семейная таблица для заполнения', listy: listy(semeynayaTablica) },
  { id: 'kalendar-dney-rozhdeniya', n: 'Календарь дней рождения по месяцам', alt: 'двенадцать месяцев для дней рождения класса или семьи', t: 'Календарь класса и семьи', listy: listy(kalendarDney) },
  { id: 'zadachi', n: 'Задачи про возраст: два уровня с ответами', alt: 'простые и сложные задачи на возраст и листы ответов', t: 'Задачи двух уровней с ответами', listy: listy(() => zadachiList(1, false), () => zadachiList(1, true), () => zadachiList(2, false), () => zadachiList(2, true)) },
  { id: 'moy-vozrast-v-dnyah', n: 'Мой возраст в днях: лист для ребёнка', alt: 'рабочий лист с таблицей и лентой времени в днях', t: 'Рабочий лист для ребёнка', listy: listy(moyVozrastVDnyah) },
], [0, 2, 4, '#2a5db0'], ['Сколько лет', 'таблица и задачи', `<rect x="24" y="26" width="72" height="50" rx="4" fill="#ffe27a" stroke="#222" stroke-width="1.8"/><path d="M24 40H96" stroke="#222" stroke-width="1.6"/>${text('2027', 60, 36, 9, 'b')}${text('12 лет', 60, 62, 13, 'b').replace('<text', '<text style="fill:#b30062"')}`]);

export const NABORY = { let: letNabor };

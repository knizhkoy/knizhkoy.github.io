// Наборы листов А4 для страницы «Калькулятор баллов ЕГЭ».
import { PREDMETY } from '../../site/js/engine/balege-slova.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const SER = '#777';

/** Лист 1: Таблица перевода по русскому языку и профильной математике (шкала 2026 года). */
const tablicaPerevoda = () => {
  const ru = PREDMETY.russkiy.shkala;
  const ma = PREDMETY.matematika.shkala;

  // Русский язык: 2 пары колонок (0–25 и 26–50)
  const ruRows1 = [['Перв.', 'Тест'], ...Array.from({ length: 26 }, (_, i) => [i, ru[i]])];
  const ruRows2 = [['Перв.', 'Тест'], ...Array.from({ length: 25 }, (_, i) => [i + 26, ru[i + 26]])];
  const tRu1 = tablica(12, 42, [19, 19], 8.2, ruRows1, { shapka: 8.5, levyy: [], size: 4.2, shs: 3.7, cveta: (i) => (i === 11 || i === 16 ? OTV : null) });
  const tRu2 = tablica(52, 42, [19, 19], 8.2, ruRows2, { shapka: 8.5, levyy: [], size: 4.2, shs: 3.7 });

  // Математика профильная: 2 пары колонок (0–16 и 17–32)
  const maRows1 = [['Перв.', 'Тест'], ...Array.from({ length: 17 }, (_, i) => [i, ma[i]])];
  const maRows2 = [['Перв.', 'Тест'], ...Array.from({ length: 16 }, (_, i) => [i + 17, ma[i + 17]])];
  const tMa1 = tablica(110, 42, [20, 20], 9.4, maRows1, { shapka: 8.5, levyy: [], size: 4.3, shs: 3.7, cveta: (i) => (i === 6 ? OTV : null) });
  const tMa2 = tablica(152, 42, [20, 20], 9.4, maRows2, { shapka: 8.5, levyy: [], size: 4.3, shs: 3.7 });

  const p = abzac(
    'Выделены пороги: по русскому 10 перв. (24 тест.) для аттестата и 15 перв. (36 тест.) для вузов; по профильной математике 5 перв. (27 тест.) для аттестата и вузов. В вузах Минобрнауки на 2027/28 год порог 40 тестовых баллов по обоим предметам.',
    110,
    tMa1.niz + 10,
    84,
    4.2
  );
  const baza = abzac('Порог базовой математики для аттестата: от 7 до 11 – «3», от 12 до 16 – «4», от 17 до 21 – «5».', 110, p.niz + 3, 84, 4.2);

  return [
    ...zagolovok('Шкала перевода ЕГЭ (2026)', 'русский язык (0–50) и профильная математика (0–32)'),
    T('Русский язык', 51, 37, 5, { c: OTV }),
    T('Математика (профиль)', 151, 37, 5, { c: OTV }),
    ...tRu1.chasti,
    ...tRu2.chasti,
    ...tMa1.chasti,
    ...tMa2.chasti,
    ...p.chasti,
    ...baza.chasti,
  ];
};

/** Лист 2: Таблица «Мои пробники» с графиком для заполнения. */
const moiProbniki = () => {
  const rows = [
    ['№', 'Дата', 'Русский', 'Предмет 2', 'Предмет 3', 'Сумма', 'Заметка'],
    ...Array.from({ length: 10 }, (_, i) => [i + 1, '', '', '', '', '', '']),
  ];
  const t = tablica(12, 42, [10, 24, 24, 26, 26, 24, 52], 11, rows, { shapka: 9.5, levyy: [6], size: 4.3, shs: 3.6 });

  const gx = 24;
  const gy = 178;
  const gw = 172;
  const gh = 80;
  const setka = [];
  for (let b = 0; b <= 100; b += 20) {
    const y = gy + gh - (b / 100) * gh;
    setka.push(liniya(gx, y, gx + gw, y, b === 0 ? 0.5 : 0.2, b === 0 ? '#222' : '#ccc'));
    setka.push(T(String(b), gx - 6, y + 1.5, 4, { c: '#333' }));
  }
  for (let i = 0; i < 10; i++) {
    const x = gx + (i / 9) * gw;
    setka.push(liniya(x, gy, x, gy + gh, i === 0 ? 0.5 : 0.2, i === 0 ? '#222' : '#ccc'));
    setka.push(T(String(i + 1), x, gy + gh + 6, 4, { c: '#333' }));
  }

  return [
    ...zagolovok('Мои пробники ЕГЭ', 'записывай тестовые баллы и отмечай рост на графике'),
    levo('Имя:', 12, 35, 4.4, { zhirno: true }),
    liniya(25, 36, 98, 36, 0.3, SER),
    levo('Предметы 2 и 3:', 106, 35, 4.4, { zhirno: true }),
    liniya(140, 36, 198, 36, 0.3, SER),
    ...t.chasti,
    levo('График баллов по пробникам (ставь точки разного цвета для каждого предмета):', 12, 169, 4.3, { zhirno: true, c: OTV }),
    ...setka,
    T('Номер пробника', gx + gw / 2, gy + gh + 14, 4.2, { c: '#333' }),
    levo('Цвета:  Русский ____   Предмет 2 ____   Предмет 3 ____', 24, 281, 4.2, { c: '#333' }),
  ];
};

/** Лист 3: План суммы баллов на три вуза. */
const planTriVuza = () => {
  const blok = (n, y) => {
    const rows = [
      ['Что считаешь', 'Твоя цель', 'Сейчас', 'Запас / долг'],
      ['Русский язык', '', '', ''],
      ['Предмет 2: ________________', '', '', ''],
      ['Предмет 3: ________________', '', '', ''],
      ['Индивид. достижения (до 10)', '', '', ''],
      ['Итого сумма', '', '', ''],
    ];
    const t = tablica(12, y + 10, [74, 36, 36, 40], 9.5, rows, { shapka: 8.5, levyy: [0], size: 4.1, shs: 3.6 });
    return [
      pole(12, y, 186, 8, '#fff3c9', 0.3),
      levo(`Вуз ${n}:`, 16, y + 5.7, 4.5, { zhirno: true, c: OTV }),
      liniya(32, y + 6.5, 118, y + 6.5, 0.25, SER),
      levo('Проходной:', 124, y + 5.7, 4.2),
      liniya(150, y + 6.5, 192, y + 6.5, 0.25, SER),
      ...t.chasti,
    ];
  };

  return [
    ...zagolovok('План суммы баллов на три вуза', 'сравнивай текущие пробники с нужным проходным баллом'),
    ...abzac('Впиши три направления и ориентиры из правил приёма прошлого года. Помни: каждый год проходной балл меняется.', 12, 34, 172, 4.2).chasti,
    ...blok(1, 48),
    ...blok(2, 122),
    ...blok(3, 196),
    levo('Что подтянуть в первую очередь:', 12, 272, 4.4, { zhirno: true, c: OTV }),
    liniya(12, 281, 198, 281, 0.3, SER),
  ];
};

export const NABORY = {
  balege: nabor(
    'kalkulyator-ballov-ege',
    [
      {
        id: 'tablica-perevoda',
        n: 'Шкала перевода ЕГЭ: русский и математика',
        alt: 'таблица перевода первичных баллов в тестовые по русскому языку и профильной математике',
        t: 'Таблица перевода на одном листе А4',
        listy: listy(tablicaPerevoda),
      },
      {
        id: 'moi-probniki',
        n: 'Мои пробники ЕГЭ: таблица и график',
        alt: 'таблица на десять пробников с графиком для отслеживания роста баллов',
        t: 'Таблица пробников с графиком',
        listy: listy(moiProbniki),
      },
      {
        id: 'plan-tri-vuza',
        n: 'План суммы баллов на три вуза',
        alt: 'бланк для расчёта и сравнения суммы баллов ЕГЭ на три вуза',
        t: 'План суммы баллов на три вуза',
        listy: listy(planTriVuza),
      },
    ],
    [0, 1, 2, '#b30062'],
    [
      'Баллы ЕГЭ',
      'шкала и план поступления',
      `<rect x="20" y="22" width="80" height="52" rx="4" fill="#fff3c9" stroke="#222" stroke-width="1.8"/>` +
        `<path d="M28 66H92M28 66V30" stroke="#222" stroke-width="1.5"/>` +
        `<path d="M28 66H40V56H52V48H66V38H78V31H90" fill="none" stroke="#b30062" stroke-width="2.4"/>` +
        text('100', 78, 36, 8.5, 'b'),
    ]
  ),
};

// Общие данные, список тем, нормы оценок и вспомогательные функции для контрольных работ 7–9 классов.

export const IMENA = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];

export const TEMY = {
  7: [
    { k: 'q1', n: '1 четверть (диктант и задания)', kor: '1 четв.', tip: 'dikt', list: true },
    { k: 'q2', n: '2 четверть (диктант и задания)', kor: '2 четв.', tip: 'dikt', list: true },
    { k: 'q3', n: '3 четверть (диктант и задания)', kor: '3 четв.', tip: 'dikt', list: true },
    { k: 'q4', n: '4 четверть (диктант и задания)', kor: '4 четв.', tip: 'dikt', list: true },
    { k: 'god', n: 'Итоговая за год (диктант и задания)', kor: 'За год', tip: 'dikt', list: true },
    { k: 'povt', n: 'Повторение 5–6 класса (тест)', kor: 'Повтор.', tip: 'test', list: false },
    { k: 'prich', n: 'Причастие и причастный оборот (тест)', kor: 'Причаст.', tip: 'test', list: true },
    { k: 'nn', n: 'Одна и две н (тест)', kor: 'Н и нн', tip: 'test', list: true },
    { k: 'deepr', n: 'Деепричастие и оборот (тест)', kor: 'Дееприч.', tip: 'test', list: true },
    { k: 'narech', n: 'Наречие (тест)', kor: 'Наречие', tip: 'test', list: false },
    { k: 'kat', n: 'Категория состояния и служебные части речи (тест)', kor: 'Служебн.', tip: 'test', list: false },
    { k: 'predl', n: 'Предлог и союз (тест)', kor: 'Предл./союз', tip: 'test', list: false },
    { k: 'chast', n: 'Частица: не и ни (тест)', kor: 'Частица', tip: 'test', list: false },
  ],
  8: [
    { k: 'q1', n: '1 четверть (диктант и задания)', kor: '1 четв.', tip: 'dikt', list: true },
    { k: 'q2', n: '2 четверть (диктант и задания)', kor: '2 четв.', tip: 'dikt', list: true },
    { k: 'q3', n: '3 четверть (диктант и задания)', kor: '3 четв.', tip: 'dikt', list: true },
    { k: 'q4', n: '4 четверть (диктант и задания)', kor: '4 четв.', tip: 'dikt', list: true },
    { k: 'god', n: 'Итоговая за год (диктант и задания)', kor: 'За год', tip: 'dikt', list: true },
    { k: 'slovosoch', n: 'Словосочетание (тест)', kor: 'Словосоч.', tip: 'test', list: false },
    { k: 'glav', n: 'Главные члены, тире (тест)', kor: 'Главн. чл.', tip: 'test', list: true },
    { k: 'vtor', n: 'Второстепенные члены (тест)', kor: 'Втор. чл.', tip: 'test', list: false },
    { k: 'odnosost', n: 'Односоставные предложения (тест)', kor: 'Односост.', tip: 'test', list: true },
    { k: 'odnor', n: 'Однородные члены (тест)', kor: 'Однород.', tip: 'test', list: false },
    { k: 'obosobl', n: 'Обособленные члены (тест)', kor: 'Обособл.', tip: 'test', list: true },
    { k: 'vvodn', n: 'Вводные слова и обращения (тест)', kor: 'Вводные', tip: 'test', list: false },
    { k: 'pryam', n: 'Прямая речь (тест)', kor: 'Прям. речь', tip: 'test', list: false },
  ],
  9: [
    { k: 'q1', n: '1 четверть (диктант и задания)', kor: '1 четв.', tip: 'dikt', list: true },
    { k: 'q2', n: '2 четверть (диктант и задания)', kor: '2 четв.', tip: 'dikt', list: true },
    { k: 'q3', n: '3 четверть (диктант и задания)', kor: '3 четв.', tip: 'dikt', list: true },
    { k: 'q4', n: '4 четверть (диктант и задания)', kor: '4 четв.', tip: 'dikt', list: true },
    { k: 'god', n: 'Итоговая за год (диктант и задания)', kor: 'За год', tip: 'dikt', list: true },
    { k: 'ssp', n: 'Сложносочинённое предложение (тест)', kor: 'ССП', tip: 'test', list: true },
    { k: 'spp', n: 'Сложноподчинённое предложение (тест)', kor: 'СПП', tip: 'test', list: true },
    { k: 'nesk', n: 'Несколько придаточных (тест)', kor: 'Неск. прид.', tip: 'test', list: false },
    { k: 'bsp', n: 'Бессоюзное сложное предложение (тест)', kor: 'БСП', tip: 'test', list: true },
    { k: 'razn', n: 'Разные виды связи (тест)', kor: 'Разн. связь', tip: 'test', list: false },
    { k: 'kosv', n: 'Прямая и косвенная речь (тест)', kor: 'Косв. речь', tip: 'test', list: false },
    { k: 'orf', n: 'Повторение орфографии (тест)', kor: 'Орфограф.', tip: 'test', list: false },
  ],
};

export const OTMETKI_DIKT = [
  ['«5»', '0/0 или одна негрубая ошибка: 1/0, 0/1'],
  ['«4»', '2/2, 1/3, 0/4'],
  ['«3»', '4/4, 3/5, 0/7'],
  ['«2»', '7/7, 6/8, 5/9, 8/6 и более'],
];

export const OTMETKI_TEST = [
  ['«5»', 'от 90% баллов'],
  ['«4»', 'от 70% баллов'],
  ['«3»', 'от 50% баллов'],
  ['«2»', 'меньше 50% баллов'],
];

export const SLOV_GRANICY = {
  7: [110, 120],
  8: [120, 140],
  9: [140, 160],
};

/** Подсчёт слов в тексте (самостоятельные и служебные). */
export const slovVTekste = (t) => String(t ?? '')
  .replace(/[«»"'.,!?;:()–\u2014]/g, ' ')
  .trim()
  .split(/\s+/)
  .filter(Boolean).length;

/** Нормализация ответа ученика для нестрогого сравнения. */
export const normText = (s) => String(s ?? '')
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/[«»"'`]/g, '')
  .replace(/[\u2013\u2014]/g, '-')
  .replace(/\s+/g, ' ')
  .replace(/[.;!?]+$/, '')
  .trim();

/** Склонение слова по числу. */
export function plural(n, one, few, many) {
  const m100 = Math.abs(n) % 100;
  const m10 = m100 % 10;
  if (m100 >= 11 && m100 <= 14) return many;
  if (m10 === 1) return one;
  if (m10 >= 2 && m10 <= 4) return few;
  return many;
}

/** Ориентировочная отметка по доле набранных баллов. */
export function getOtmetka(nabrano, maxBally) {
  const dolya = maxBally > 0 ? nabrano / maxBally : 0;
  if (dolya >= 0.9) return { otmetka: '5', poyasnenie: 'Отличный результат: почти все задания выполнены верно.' };
  if (dolya >= 0.7) return { otmetka: '4', poyasnenie: 'Хороший результат. Повторите темы, где встретились ошибки.' };
  if (dolya >= 0.5) return { otmetka: '3', poyasnenie: 'Основа усвоена, но стоит разобрать правила по ошибкам ниже.' };
  return { otmetka: '2', poyasnenie: 'Повторите правила и попробуйте решить другой вариант.' };
}

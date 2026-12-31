// Справочные таблицы для страницы «Размеры детской одежды».
// Ориентир: ГОСТ 17916-86 (девочки), ГОСТ 17917-86 (мальчики), ГОСТ 11373-88 (обувь), ГОСТ 8541-2014 (носки и колготки).

export const SETKA_ROSTA = [
  { rost: 50, vozrast: '0–1 мес.', ru: 18, bukva: 'NB', grud: [38, 42], taliya: [38, 42], bedra: [38, 42] },
  { rost: 56, vozrast: '1–2 мес.', ru: 18, bukva: 'NB', grud: [40, 44], taliya: [40, 44], bedra: [40, 44] },
  { rost: 62, vozrast: '2–3 мес.', ru: 20, bukva: '3M', grud: [42, 46], taliya: [42, 46], bedra: [42, 46] },
  { rost: 68, vozrast: '3–6 мес.', ru: 22, bukva: '6M', grud: [44, 48], taliya: [44, 48], bedra: [44, 48] },
  { rost: 74, vozrast: '6–9 мес.', ru: 22, bukva: '9M', grud: [46, 50], taliya: [46, 49], bedra: [46, 50] },
  { rost: 80, vozrast: '9–12 мес.', ru: 24, bukva: '12M', grud: [48, 52], taliya: [47, 50], bedra: [48, 52] },
  { rost: 86, vozrast: '1–1,5 года', ru: 24, bukva: '18M', grud: [48, 54], taliya: [45, 51], bedra: [50, 54] },
  { rost: 92, vozrast: '1,5–2 года', ru: 26, bukva: '2T', grud: [50, 55], taliya: [46, 52], bedra: [52, 56] },
  { rost: 98, vozrast: '2–3 года', ru: 26, bukva: '3T', grud: [52, 57], taliya: [48, 54], bedra: [54, 58] },
  { rost: 104, vozrast: '3–4 года', ru: 28, bukva: 'XXS', grud: [54, 59], taliya: [50, 55], bedra: [56, 60] },
  { rost: 110, vozrast: '4–5 лет', ru: 28, bukva: 'XXS', grud: [56, 61], taliya: [51, 57], bedra: [58, 63] },
  { rost: 116, vozrast: '5–6 лет', ru: 30, bukva: 'XS', grud: [58, 63], taliya: [52, 58], bedra: [60, 65] },
  { rost: 122, vozrast: '6–7 лет', ru: 30, bukva: 'XS', grud: [60, 65], taliya: [53, 60], bedra: [62, 68] },
  { rost: 128, vozrast: '7–8 лет', ru: 32, bukva: 'S', grud: [62, 67], taliya: [55, 62], bedra: [65, 71] },
  { rost: 134, vozrast: '8–9 лет', ru: 34, bukva: 'S', grud: [64, 70], taliya: [56, 64], bedra: [68, 74] },
  { rost: 140, vozrast: '9–10 лет', ru: 34, bukva: 'M', grud: [67, 73], taliya: [58, 66], bedra: [71, 77] },
  { rost: 146, vozrast: '10–11 лет', ru: 36, bukva: 'M', grud: [70, 76], taliya: [60, 68], bedra: [74, 81] },
  { rost: 152, vozrast: '11–12 лет', ru: 38, bukva: 'L', grud: [73, 79], taliya: [62, 70], bedra: [77, 85] },
  { rost: 158, vozrast: '12–13 лет', ru: 40, bukva: 'L', grud: [76, 82], taliya: [64, 72], bedra: [80, 88] },
  { rost: 164, vozrast: '13–14 лет', ru: 42, bukva: 'XL', grud: [79, 86], taliya: [66, 75], bedra: [83, 92] },
  { rost: 170, vozrast: '14–15 лет', ru: 44, bukva: 'XL', grud: [82, 90], taliya: [68, 78], bedra: [86, 95] },
  { rost: 176, vozrast: '15–16 лет', ru: 44, bukva: 'XL', grud: [85, 92], taliya: [70, 80], bedra: [89, 98] },
];

// Различия в типовых обхватах для мальчиков и девочек (ГОСТ 17917-86 и ГОСТ 17916-86) от 128 см.
export const POPRAVKA_POL = {
  dev: { taliya: -1, bedra: 2, grud: 0 },
  mal: { taliya: 1, bedra: -1, grud: 0 },
};

// Группы детской обуви по ГОСТ 11373-88 (мм) и примерное соответствие штрихмассовому размеру.
export const GRUPPY_OBUVI = [
  { nazv: 'пинетки', ot: 95, do_: 125 },
  { nazv: 'ясельная', ot: 105, do_: 140 },
  { nazv: 'малодетская', ot: 145, do_: 165 },
  { nazv: 'дошкольная', ot: 170, do_: 200 },
  { nazv: 'школьная', ot: 205, do_: 240 },
  { nazv: 'подростковая', ot: 245, do_: 280 },
];

// Шапки по обхвату головы (см).
export const SHAPKI = [
  { ot: 34, do_: 36, razmer: 35, vozrast: '0–1 мес.' },
  { ot: 37, do_: 39, razmer: 38, vozrast: '1–2 мес.' },
  { ot: 40, do_: 41, razmer: 40, vozrast: '2–3 мес.' },
  { ot: 42, do_: 43, razmer: 42, vozrast: '3–6 мес.' },
  { ot: 44, do_: 45, razmer: 44, vozrast: '6–9 мес.' },
  { ot: 46, do_: 47, razmer: 46, vozrast: '9–12 мес.' },
  { ot: 48, do_: 48, razmer: 48, vozrast: '1–1,5 года' },
  { ot: 49, do_: 49, razmer: 49, vozrast: '1,5–2 года' },
  { ot: 50, do_: 50, razmer: 50, vozrast: '2–3 года' },
  { ot: 51, do_: 51, razmer: 51, vozrast: '3–4 года' },
  { ot: 52, do_: 52, razmer: 52, vozrast: '4–5 лет' },
  { ot: 53, do_: 53, razmer: 53, vozrast: '5–6 лет' },
  { ot: 54, do_: 54, razmer: 54, vozrast: '6–7 лет' },
  { ot: 55, do_: 55, razmer: 55, vozrast: '7–8 лет' },
  { ot: 56, do_: 56, razmer: 56, vozrast: '9–10 лет' },
  { ot: 57, do_: 57, razmer: 57, vozrast: '11–12 лет' },
  { ot: 58, do_: 60, razmer: 58, vozrast: 'от 12 лет' },
];

// Варежки и перчатки по обхвату ладони без большого пальца (см).
export const VAREZHKI = [
  { obhvat: 10, mezhd: '–', vozrast: '0–6 мес.' },
  { obhvat: 11, mezhd: '0', vozrast: '6–12 мес.' },
  { obhvat: 12, mezhd: '1', vozrast: '1–2 года' },
  { obhvat: 13, mezhd: '2', vozrast: '2–3 года' },
  { obhvat: 14, mezhd: '3', vozrast: '4–6 лет' },
  { obhvat: 15, mezhd: '4', vozrast: '7–8 лет' },
  { obhvat: 16, mezhd: '5', vozrast: '9–10 лет' },
  { obhvat: 17, mezhd: '6', vozrast: '11–12 лет' },
  { obhvat: 18, mezhd: '7', vozrast: '13–14 лет' },
];

// Детские носки по ГОСТ 8541-2014 (длина стопы в см).
export const NOSKI_GOST = [
  { razmer: '7–8', stopa: '7–8 см', obuv: '–', vozrast: '0–3 мес.' },
  { razmer: '9–10', stopa: '9–10 см', obuv: '16–17', vozrast: '3–6 мес.' },
  { razmer: '11–12', stopa: '11–12 см', obuv: '18–19', vozrast: '6–12 мес.' },
  { razmer: '12–14', stopa: '12–14 см', obuv: '20–22', vozrast: '1–2 года' },
  { razmer: '14–16', stopa: '14–16 см', obuv: '23–25', vozrast: '3–4 года' },
  { razmer: '16–18', stopa: '16–18 см', obuv: '26–28', vozrast: '4–6 лет' },
  { razmer: '18–20', stopa: '18–20 см', obuv: '29–31', vozrast: '6–7 лет' },
  { razmer: '20–22', stopa: '20–22 см', obuv: '32–34', vozrast: '7–9 лет' },
  { razmer: '22–24', stopa: '22–24 см', obuv: '35–38', vozrast: '10–13 лет' },
];

// Колготки детские (рост в см).
export const KOLGOTKI = [
  { rost: '56–62', vozrast: '0–3 мес.' },
  { rost: '68–74', vozrast: '3–9 мес.' },
  { rost: '80–86', vozrast: '1–1,5 года' },
  { rost: '92–98', vozrast: '2–3 года' },
  { rost: '104–110', vozrast: '4–5 лет' },
  { rost: '116–122', vozrast: '6–7 лет' },
  { rost: '128–134', vozrast: '8–9 лет' },
  { rost: '140–146', vozrast: '10–11 лет' },
  { rost: '152–158', vozrast: '12–13 лет' },
  { rost: '164–170', vozrast: '14–15 лет' },
];

export const NOVOROZHDENNOMU = [
  ['Боди с коротким рукавом', '5–6 шт.', 'размер 56 или 62'],
  ['Боди с длинным рукавом', '4–5 шт.', 'размер 56 и 62'],
  ['Слипы (комбинезоны)', '5–6 шт.', 'удобны на кнопках спереди'],
  ['Ползунки и распашонки', '3–4 пары', 'на первое время'],
  ['Чепчик и шапочка', '2–3 шт.', 'обхват 35–38 см'],
  ['Носочки', '3–4 пары', 'размер 7–8 или 9–10'],
  ['Царапки', '2 пары', 'если нет отворотов на рукавах'],
  ['Тёплый комбинезон', '1 шт.', 'на размер больше для слоя одежды'],
];

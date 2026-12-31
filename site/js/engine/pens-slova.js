// Официальные числа и правила для расчёта страховой пенсии (2026–2027 гг.).
// Источники проверены 30.12.2026 (sfr.gov.ru, publication.pravo.gov.ru, 400-ФЗ).

export const DATA_OBNOVLENIYA = '30.12.2026';
export const GOD_BAZOVYY = 2026;

export const IPK_STOIMOST_2026 = 156.76; // руб. за 1 ИПК с 01.01.2026
export const FV_2026 = 9584.69; // руб. фиксированная выплата с 01.01.2026

export const BAZA_VZNOSOV = {
  2026: 2979000, // ПП РФ от 31.10.2025 № 1705
  2027: 3311000, // ПП РФ от 23.11.2026 № 1558
};

export const NSV_2026 = 477235.8; // 2 979 000 · 0,30 · 0,534 (СФР)
export const MAX_IPK_GOD = 10;
export const MAX_IPK_RAB_PENS = 3;

export const MIN_STAZH = 15;
export const MIN_IPK = 30;

export const INDEKS_2027 = {
  fevral: 6.8,
  aprel: 3.3,
  ipkAprelOrientir: 172.6,
  fvFevralOrientir: 10200,
};

export const UHOD_BALL_GOD = {
  1: 1.8, // первый ребёнок до 1,5 лет (2,7 за 1,5 года)
  2: 3.6, // второй ребёнок до 1,5 лет (5,4 за 1,5 года)
  3: 5.4, // третий и последующие дети до 1,5 лет (8,1 за 1,5 года)
};

export const SLUZHBA_BALL_GOD = 1.8;

export const OTSR_KOEF = {
  0: { ipk: 1, fv: 1 },
  1: { ipk: 1.07, fv: 1.056 },
  2: { ipk: 1.15, fv: 1.12 },
  3: { ipk: 1.24, fv: 1.19 },
  4: { ipk: 1.34, fv: 1.27 },
  5: { ipk: 1.45, fv: 1.36 },
  6: { ipk: 1.59, fv: 1.46 },
  7: { ipk: 1.74, fv: 1.58 },
  8: { ipk: 1.9, fv: 1.73 },
  9: { ipk: 2.09, fv: 1.9 },
  10: { ipk: 2.32, fv: 2.11 },
};

export const DLITELNYY_STAZH = {
  m: { stazh: 42, minVozrast: 60 },
  f: { stazh: 37, minVozrast: 55 },
  ransheMes: 24,
};

export const VOZRAST_PO_GODAM = [
  ['до 1958 / до 1963', '60', '55'],
  ['1959 / 1964', '60,5', '55,5'],
  ['1960 / 1965', '61,5', '56,5'],
  ['1961 / 1966', '63', '58'],
  ['1962 / 1967', '64', '59'],
  ['с 1963 / с 1968', '65', '60'],
];

export const VOZRAST_VYHODA_TABL = [
  ['1962 / 1967', '2026 (64 / 59)', '64 / 59'],
  ['–', '2027 (пауза)', 'нет'],
  ['1963 / 1968', '2028 (65 / 60)', '65 / 60'],
  ['1964 / 1969', '2029 (65 / 60)', '65 / 60'],
  ['1965 / 1970', '2030 (65 / 60)', '65 / 60'],
];

export const SSYLKI = {
  ipk: 'https://sfr.gov.ru/grazhdanam/pensionnoe_obespechenie/ipk/',
  fv: 'https://sfr.gov.ru/grazhdanam/pensionres/Fixed_payment_amount/',
  otsrochka: 'https://sfr.gov.ru/grazhdanam/pensionnoe_obespechenie/uvelichenie_pri_naznachenii_posle_vozniknoveniya_prava_na_pensiyu/',
  stazh3742: 'https://sfr.gov.ru/grazhdanam/pensionnoe_obespechenie/strahovaya_pensiya_po_starosti/dosrochnaya/stazh_muzhchiny_42_goda_zhenshchiny_37_let/',
  deti2026: 'https://sfr.gov.ru/grazhdanam/pensioneram/pereraschet_strahovoj_pensii/bolshe_5_detey/',
  baza2026: 'http://publication.pravo.gov.ru/document/0001202511010039',
  baza2027: 'http://publication.pravo.gov.ru/document/0001202611260044',
  byudzhet2027: 'http://publication.pravo.gov.ru/document/0001202611300103',
  news2026: 'https://sfr.gov.ru/branches/spb/news/~2026/12/22/287731',
  news2027: 'https://sfr.gov.ru/branches/lipeck/news/~2026/12/18/287624',
  vozrast2027: 'https://sfr.gov.ru/branches/orel/info/~2026/12/18/15715?info_category=1',
  dosrochnye: 'https://sfr.gov.ru/grazhdanam/pensionnoe_obespechenie/strahovaya_pensiya_po_starosti/dosrochnaya/',
};

export const ZARPLATY_TABL = [30000, 50000, 75000, 100000, 150000, 200000, 250000, 300000];

export const DOKUMENTY_SPISOK = [
  'Паспорт гражданина РФ (или вид на жительство для иностранцев).',
  'СНИЛС (карточка или уведомление о регистрации).',
  'Трудовая книжка и (или) сведения о трудовой деятельности (ЭТК).',
  'Справки о стаже и заработке до 2002 года, если они не отражены в выписке СФР.',
  'Военный билет (если была срочная служба).',
  'Свидетельства о рождении детей (если был уход до 1,5 лет).',
  'Документы о смене фамилии, если она менялась.',
  'Реквизиты счёта (или выбор доставки через почту) для получения выплат.',
];

export const SHAGI_VYHODA = [
  'За год до возраста выхода: закажи выписку о состоянии лицевого счёта на Госуслугах или в СФР.',
  'Проверь весь стаж, особенно до 2002 года, службу и периоды ухода за детьми.',
  'Если какого-то периода не хватает: собери справки у работодателей или в архиве и подай в СФР.',
  'За месяц до дня рождения: проверь ещё раз стаж и баллы (нужно не меньше 15 лет и 30 баллов).',
  'Подготовь заявление о назначении пенсии (на Госуслугах, в МФЦ или в клиентской службе СФР).',
  'Укажи способ доставки пенсии: банковская карта «Мир», счёт или отделение почты.',
  'Сохрани расписку или номер заявления и дождись решения СФР (обычно до 10 рабочих дней).',
];

// Официальные параметры налога на проценты по вкладам (ст. 214.2 и ст. 224 НК РФ).
export const DATA_OBNOVLENIYA = '30.12.2026';

export const BAZA_LIMITA = 100000000n; // 1 000 000 руб. в копейках

/** Параметры по налоговым годам: ставка ЦБ (в базисных пунктах, 21% = 2100), порог 15% в копейках, срок уплаты. */
export const GODA = {
  2023: {
    god: 2023,
    stavkaCbBp: 1500, // 15%
    limitKop: 15000000n,
    porog15Kop: 500000000n, // 5 000 000 руб.
    srokUplaty: '02.12.2024',
    srokText: '2 декабря 2024 года',
    podtverzhdeno: true,
    primechanie: 'Максимальная ключевая ставка на 1-е число месяцев 2023 года была 15%.',
  },
  2024: {
    god: 2024,
    stavkaCbBp: 2100, // 21%
    limitKop: 21000000n,
    porog15Kop: 500000000n, // 5 000 000 руб.
    srokUplaty: '01.12.2025',
    srokText: '1 декабря 2025 года',
    podtverzhdeno: true,
    primechanie: 'Максимальная ключевая ставка на 1-е число месяцев 2024 года была 21%.',
  },
  2025: {
    god: 2025,
    stavkaCbBp: 2100, // 21%
    limitKop: 21000000n,
    porog15Kop: 240000000n, // 2 400 000 руб.
    srokUplaty: '01.12.2026',
    srokText: '1 декабря 2026 года',
    podtverzhdeno: true,
    primechanie: 'С 2025 года порог для ставки 15% снижен с 5 млн до 2,4 млн руб.',
  },
  2026: {
    god: 2026,
    stavkaCbBp: 1600, // 16%
    limitKop: 16000000n,
    porog15Kop: 240000000n, // 2 400 000 руб.
    srokUplaty: '01.12.2027',
    srokText: '1 декабря 2027 года',
    podtverzhdeno: true,
    primechanie: 'На 1 января и 1 февраля 2026 года ключевая ставка была 16%.',
  },
  2027: {
    god: 2027,
    stavkaCbBp: 1600, // пока предположение (16% как максимум 2026 года по новому порядку ФНС)
    limitKop: 16000000n,
    porog15Kop: 240000000n,
    srokUplaty: '01.12.2028',
    srokText: '1 декабря 2028 года',
    podtverzhdeno: false,
    primechanie: 'Пока предположение: итоговое значение ключевой ставки и детали расчёта за 2027 год уточняются.',
  },
};

export const STAVKA_NIZ = 13n; // 13%
export const STAVKA_VERH = 15n; // 15%
export const STAVKA_NEREZIDENT = 15n; // 15% для нерезидентов

/** Выписка ключевой ставки ЦБ РФ по состоянию на 1-е число каждого месяца (2025–2026). */
export const STAVKA_PO_MESYACAM = [
  { god: 2025, mesyac: 'Январь – май', stavka: '21%' },
  { god: 2025, mesyac: 'Июнь', stavka: '21%' },
  { god: 2025, mesyac: 'Июль', stavka: '20%' },
  { god: 2025, mesyac: 'Август – сентябрь', stavka: '18%' },
  { god: 2025, mesyac: 'Октябрь', stavka: '17%' },
  { god: 2025, mesyac: 'Ноябрь – декабрь', stavka: '16,5%' },
  { god: 2026, mesyac: 'Январь – февраль', stavka: '16%' },
  { god: 2026, mesyac: 'Март', stavka: '15,5%' },
  { god: 2026, mesyac: 'Апрель', stavka: '15%' },
  { god: 2026, mesyac: 'Май – июнь', stavka: '14,5%' },
  { god: 2026, mesyac: 'Июль', stavka: '14,25%' },
  { god: 2026, mesyac: 'Август – декабрь', stavka: '14%' },
];

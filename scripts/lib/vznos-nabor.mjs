// Печатные листы А4 к странице «Калькулятор взносов ИП за себя 2026–2027».
// Наборы: календарь платежей с галочками, бланк расчёта, таблица взносов по месяцам работы.
import { formatRub, MESYACY, raschetVznosov, STAVKI_PO_GODAM } from '../../site/js/engine/vznos.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const KAL_STROKI = [
  ['Событие', 'Срок', 'Сумма', 'Оплачено'],
  ['Фикс. часть 2026', '28.12.2026', '57\u00a0390 руб.', '[ ]'],
  ['1 % свыше 300\u00a0000 (2026)', '01.07.2027', 'до 321\u00a0818 руб.', '[ ]'],
  ['Фикс. часть 2027', '28.12.2027', '61\u00a0154 руб.', '[ ]'],
  ['1 % свыше 300\u00a0000 (2027)', '03.07.2028', 'до 342\u00a0923 руб.', '[ ]'],
  ['Закрытие ИП', '15 дней после ЕГРИП', 'по расчёту', '[ ]'],
];

const KV_STROKI = [
  ['Откладываю на ЕНС', '2026 год', '2027 год', 'Отметка'],
  ['1 квартал (до 31 марта)', '14\u00a0347,50 руб.', '15\u00a0288,50 руб.', '[ ]'],
  ['2 квартал (до 30 июня)', '14\u00a0347,50 руб.', '15\u00a0288,50 руб.', '[ ]'],
  ['3 квартал (до 30 сентября)', '14\u00a0347,50 руб.', '15\u00a0288,50 руб.', '[ ]'],
  ['4 квартал (до 28 декабря)', '14\u00a0347,50 руб.', '15\u00a0288,50 руб.', '[ ]'],
];

const kalendarList = () => {
  const out = [
    ...zagolovok('Календарь взносов ИП: 2026–2027', 'отмечай галочкой каждый платёж на единый налоговый счёт'),
    levo('1. Основные сроки уплаты (ст. 432 НК РФ)', 12, 36, 4.8, { zhirno: true, c: OTV }),
  ];
  const t1 = tablica(12, 41, [66, 44, 48, 28], 13, KAL_STROKI, { shapka: 10, levyy: [0], size: 4.1, shs: 3.9 });
  out.push(...t1.chasti);

  const p1 = abzac('Пояснение: 1 июля 2028 года выпадает на субботу, поэтому срок уплаты 1 % за 2027 год переносится на понедельник 03.07.2028 (п. 7 ст. 6.1 НК РФ).', 12, t1.niz + 8, 172, 4.2);
  out.push(...p1.chasti);

  const y2 = p1.niz + 8;
  out.push(levo('2. План по кварталам (чтобы не платить всё сразу)', 12, y2, 4.8, { zhirno: true, c: OTV }));
  const t2 = tablica(12, y2 + 5, [66, 46, 46, 28], 12.5, KV_STROKI, { shapka: 10, levyy: [0], size: 4.1, shs: 3.9 });
  out.push(...t2.chasti);

  const y3 = t2.niz + 9;
  out.push(levo('3. Личные пометки и номера платёжек', 12, y3, 4.8, { zhirno: true, c: OTV }));
  for (let i = 0; i < 4; i++) {
    out.push(liniya(12, y3 + 10 + i * 11, 198, y3 + 10 + i * 11, 0.25, '#888'));
  }

  const yRamka = y3 + 44;
  const pRamka = abzac('КБК для единого налогового платежа: 182 0 10 61201 01 0000 510. Уведомление по взносам ИП за себя подавать не нужно.', 18, yRamka + 7, 166, 4.2, { zhirno: true });
  const hRamka = Math.max(18, (pRamka.niz - yRamka) + 4);
  out.push(pole(12, yRamka, 186, hRamka, '#fff3c9', 0.35), ...pRamka.chasti);
  return out;
};

const blankList = (otvety) => {
  const prim = raschetVznosov({ god: 2026, dataReg: '01.04.2026', dohod: 130000000n });
  const out = [
    ...zagolovok(otvety ? 'Бланк расчёта взносов ИП: образец' : 'Бланк расчёта взносов ИП за себя', otvety ? 'пример для Коли: регистрация 01.04.2026, доход 1\u00a0300\u00a0000 руб.' : 'заполни свои даты и доход, затем сверь итог в личном кабинете'),
  ];
  const stroki = [
    ['1. Расчётный год', otvety ? '2026' : ''],
    ['2. Дата регистрации ИП', otvety ? '01.04.2026' : ''],
    ['3. Дата закрытия (если закрыт)', otvety ? 'работает весь остаток года' : ''],
    ['4. Фиксированная сумма за полный год', otvety ? formatRub(STAVKI_PO_GODAM[2026].fiksKop) : ''],
    ['5. Число полных месяцев работы', otvety ? `${prim.polnyh}` : ''],
    ['6. Сумма за полные месяцы (фикс : 12 · мес.)', otvety ? formatRub(prim.zaPolnyeKop) : ''],
    ['7. Неполные месяцы (дни из числа дней месяца)', otvety ? 'нет' : ''],
    ['8. Сумма за неполные месяцы', otvety ? formatRub(prim.zaNepolnyeKop) : ''],
    ['9. Итого постоянная часть (стр. 6 + стр. 8)', otvety ? formatRub(prim.fiksItogoKop) : ''],
    ['10. Годовой доход для расчёта 1 %', otvety ? formatRub(prim.dohodKop) : ''],
    ['11. Превышение над 300\u00a0000 руб.', otvety ? formatRub(prim.prevyshenieKop) : ''],
    ['12. Дополнительный взнос 1 % (не выше потолка)', otvety ? formatRub(prim.dopItogoKop) : ''],
    ['13. ИТОГО К УПЛАТЕ (стр. 9 + стр. 12)', otvety ? formatRub(prim.itogoKop) : ''],
    ['14. Срок фиксированной части', otvety ? '28.12.2026' : ''],
    ['15. Срок дополнительного взноса 1 %', otvety ? '01.07.2027' : ''],
  ];

  const t = tablica(12, 36, [116, 70], 13.5, [['Показатель', 'Значение'], ...stroki], {
    shapka: 10,
    levyy: [0],
    size: 4.1,
    shs: 4.1,
    cveta: (i, j) => (otvety && j === 1 ? OTV : null),
  });
  out.push(...t.chasti);

  const pod = abzac(
    otvety
      ? 'Проверка: 57\u00a0390 : 12 · 9 = 43\u00a0042,50 руб.; (1\u00a0300\u00a0000 − 300\u00a0000) · 1 % = 10\u00a0000 руб.; всего 53\u00a0042,50 руб.'
      : 'Подсказка: день регистрации и день закрытия ИП всегда включаются в расчёт неполного месяца.',
    12,
    t.niz + 9,
    172,
    4.2,
  );
  out.push(...pod.chasti);
  const yEnd = pod.niz + 6;
  out.push(levo('Дата заполнения: ___________________    Подпись: ___________________', 12, Math.min(278, yEnd + 8), 4.1));
  return out;
};

const tablicaMesyacev = () => {
  const out = [
    ...zagolovok('Взносы ИП по месяцам работы', 'сколько составляет фиксированная часть за полные месяцы (2026 и 2027)'),
  ];
  const rows = [['Кол-во мес.', 'Месяцы', '2026 год (руб.)', '2027 год (руб.)']];
  for (let n = 1; n <= 12; n++) {
    const r26 = raschetVznosov({ god: 2026, dataReg: '01.01.2026', dataZak: `${n === 2 ? 28 : [4, 6, 9, 11].includes(n) ? 30 : 31}.${String(n).padStart(2, '0')}.2026`, dohod: 0n });
    const r27 = raschetVznosov({ god: 2027, dataReg: '01.01.2027', dataZak: `${n === 2 ? 28 : [4, 6, 9, 11].includes(n) ? 30 : 31}.${String(n).padStart(2, '0')}.2027`, dohod: 0n });
    rows.push([
      `${n}`,
      n === 1 ? 'январь' : `янв. – ${MESYACY[n - 1].slice(0, 3)}.`,
      formatRub(r26.fiksItogoKop, { suf: '' }),
      formatRub(r27.fiksItogoKop, { suf: '' }),
    ]);
  }
  const t = tablica(12, 36, [30, 56, 50, 50], 14.5, rows, {
    shapka: 11,
    levyy: [1],
    size: 4.3,
    shs: 4.0,
  });
  out.push(...t.chasti);

  const p = abzac('Для неполного месяца раздели сумму за 1 месяц на число календарных дней в этом месяце (28, 30 или 31) и умножь на число дней в статусе ИП.', 12, t.niz + 9, 172, 4.2);
  out.push(...p.chasti);

  const p2 = abzac('Потолок дополнительного взноса 1 %: в 2026 году – 321\u00a0818 руб., в 2027 году – 342\u00a0923 руб. (ст. 430 НК РФ).', 12, p.niz + 5, 172, 4.2, { zhirno: true });
  out.push(...p2.chasti);
  return out;
};

export const NABORY = {
  vznos: nabor(
    'kalkulyator-vznosov-ip',
    [
      {
        id: 'kalendar',
        n: 'Календарь платежей взносов ИП на 2026–2027 год',
        alt: 'сроки уплаты фиксированных взносов и 1 % с галочками для отметок',
        t: 'Календарь платежей с галочками',
        listy: listy(kalendarList),
      },
      {
        id: 'blank',
        n: 'Бланк расчёта взносов ИП за себя',
        alt: 'пустой бланк для расчёта взносов и заполненный образец',
        t: 'Бланк расчёта с образцом',
        listy: dva(blankList),
      },
      {
        id: 'tablica',
        n: 'Таблица взносов ИП по месяцам работы',
        alt: 'суммы фиксированных взносов за 1–12 полных месяцев в 2026 и 2027 году',
        t: 'Таблица по месяцам (2026 и 2027)',
        listy: listy(tablicaMesyacev),
      },
    ],
    [0, 1, 2, '#1e6b52'],
    [
      'Взносы ИП 2026–2027',
      'календарь, бланк и таблица',
      `<rect x="26" y="22" width="68" height="50" rx="5" fill="#fff3c9" stroke="#222" stroke-width="1.8"/>` +
      `<path d="M26 36H94" stroke="#222" stroke-width="1.4"/>` +
      text('57 390', 60, 56, 11.2, 'b'),
    ],
  ),
};

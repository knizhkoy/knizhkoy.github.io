// Наборы листов А4 для страницы «Калькулятор дней»: 5 наборов, адресация на «ты».
import { nachalaMesyacev, tablicaMesyacev } from '../../site/js/engine/dney.js';
import { text } from './listy.mjs';
import {
  abzac,
  levo,
  liniya,
  listy,
  OTV,
  pole,
  T,
  tablica,
  zadaniya,
  zagolovok,
} from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const put = (d, o = {}) => ({ d, m: [0, 0, 1], ...o });

/* ---------- 1. Календарь-отсчёт на 30 дней ---------- */
function listOtschet30() {
  const out = [
    ...zagolovok('Календарь-отсчёт на 30 дней', 'зачёркивай по одной клетке каждый день'),
    levo('Цель:', 12, 39, 4.8, { zhirno: true }),
    liniya(28, 40, 198, 40, 0.3, '#666'),
    levo('Старт:', 12, 50, 4.6),
    liniya(28, 51, 95, 51, 0.3, '#666'),
    levo('Финиш:', 108, 50, 4.6),
    liniya(128, 51, 198, 51, 0.3, '#666'),
  ];

  // Сетка 5 столбцов × 6 строк = 30 крупных клеток (12..198 по x, 62..254 по y).
  const cols = 5;
  const cw = 34;
  const ch = 29;
  const gapX = 4;
  const gapY = 4;
  const x0 = 12;
  const y0 = 62;

  for (let i = 0; i < 30; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = x0 + c * (cw + gapX);
    const y = y0 + r * (ch + gapY);
    const krup = (i + 1) % 7 === 0 || i + 1 === 30;
    out.push(pole(x, y, cw, ch, krup ? '#fff3c9' : '#ffffff', 0.4));
    out.push(T(String(i + 1), x + cw / 2, y + 17, 7.6, { c: krup ? OTV : '#222' }));
    if ((i + 1) % 7 === 0) {
      out.push(T(`${(i + 1) / 7} нед.`, x + cw / 2, y + 25.5, 3.6, { c: '#555' }));
    } else if (i + 1 === 30) {
      out.push(T('финиш', x + cw / 2, y + 25.5, 3.6, { c: OTV }));
    }
  }

  out.push(
    pole(12, 263, 186, 18, '#f6f3e8', 0.3),
    levo('Подсказка: жёлтые клетки отмечают каждую полную неделю (7, 14, 21, 28) и 30-й день.', 16, 271, 4.2, { c: '#333' }),
    levo('Счёт: 30 дней = 4 полные недели и 2 дня.', 16, 277.5, 4.2, { zhirno: true, c: '#222' }),
  );
  return out;
}

/* ---------- 2. Календарь-отсчёт на 100 дней ---------- */
function listOtschet100() {
  const out = [
    ...zagolovok('Календарь-отсчёт на 100 дней', 'зачёркивай клетку каждый день и следи за прогрессом'),
    levo('Моя цель:', 12, 39, 4.8, { zhirno: true }),
    liniya(36, 40, 198, 40, 0.3, '#666'),
    levo('Начало:', 12, 50, 4.5),
    liniya(32, 51, 96, 51, 0.3, '#666'),
    levo('100-й день:', 108, 50, 4.5),
    liniya(136, 51, 198, 51, 0.3, '#666'),
  ];

  // Сетка 10 × 10: x0=15, шаг 18 мм (ширина 180 мм, поля по 15 мм), y0=60, высота клетки 18 мм.
  const x0 = 15;
  const y0 = 60;
  const cell = 18;
  const otmetki = new Set([25, 50, 75, 100]);

  for (let i = 0; i < 100; i++) {
    const c = i % 10;
    const r = Math.floor(i / 10);
    const x = x0 + c * cell;
    const y = y0 + r * cell;
    const n = i + 1;
    const fill = otmetki.has(n) ? '#ffe27a' : (r % 2 === 1 ? '#f9f7f0' : '#ffffff');
    out.push(pole(x, y, cell, cell, fill, 0.3));
    out.push(T(String(n), x + cell / 2, y + 11.2, 5.2, { c: otmetki.has(n) ? OTV : '#222' }));
  }

  out.push(pole(x0, y0, cell * 10, cell * 10, 'none', 0.6));

  const etapy = [
    ['25 дней', 'четверть пути'],
    ['50 дней', 'половина пути'],
    ['75 дней', 'три четверти'],
    ['100 дней', '14 нед. и 2 дня'],
  ];
  etapy.forEach(([z, p], i) => {
    const ex = 15 + i * 46;
    out.push(pole(ex, 249, 42, 22, '#fffdf3', 0.35));
    out.push(T(z, ex + 21, 258, 4.6, { c: OTV }));
    out.push(T(p, ex + 21, 265.5, 3.8, { c: '#444' }));
  });
  out.push(levo('Жёлтые клетки отмечают 25, 50, 75 и 100 дней. 100 = 14 · 7 + 2.', 15, 281, 4.2, { c: '#333' }));
  return out;
}

/* ---------- 3. Таблица номеров дней в году ---------- */
function listNomeraDney() {
  const ob = nachalaMesyacev(false);
  const vi = nachalaMesyacev(true);
  const stroki = [
    ['Месяц', 'Дней (об.)', 'Номера (об.)', 'Дней (вис.)', 'Номера (вис.)'],
    ...ob.map((m, i) => [
      m.nazv[0].toUpperCase() + m.nazv.slice(1),
      String(m.dni),
      `${m.start}–${m.konec}`,
      String(vi[i].dni),
      `${vi[i].start}–${vi[i].konec}`,
    ]),
  ];

  const t = tablica(12, 37, [44, 28, 43, 28, 43], 13.8, stroki, {
    shapka: 11,
    size: 4.5,
    shs: 3.8,
    levyy: [0],
    cveta: (i, j) => (i && j >= 3 ? (i === 2 ? OTV : null) : null),
  });

  return [
    ...zagolovok('Номера дней в году', 'сравни обычный год (365 дней) и високосный (366 дней)'),
    ...t.chasti,
    pole(12, 224, 186, 56, '#fffdf3', 0.4),
    levo('Как узнать номер любой даты', 18, 234, 5.2, { zhirno: true, c: OTV }),
    ...abzac(
      'Возьми первый номер нужного месяца, прибавь число дня и вычти 1.',
      18, 243, 174, 4.4,
    ).chasti,
    levo('Пример 1 (обычный год): 1 марта = 60 + 1 − 1 = 60-й день.', 18, 255, 4.4, { zhirno: true }),
    levo('Пример 2 (високосный год): 1 марта = 61 + 1 − 1 = 61-й день.', 18, 263, 4.4, { zhirno: true }),
    levo('Пример 3 (обычный год): 15 мая = 121 + 15 − 1 = 135-й день.', 18, 271, 4.4, { zhirno: true }),
  ];
}

/* ---------- 4. Счёт по косточкам кулака ---------- */
function listKostochki() {
  const out = [
    ...zagolovok('Счёт дней по косточкам кулака', 'косточка – 31 день; ямка – 30 дней (в феврале 28 или 29)'),
  ];

  const intro = abzac(
    'Сожми обе руки в кулаки и положи рядом. Считай слева направо по косточкам и ямкам между ними.',
    12, 36, 186, 4.5,
  );
  out.push(...intro.chasti);

  const risRuka = (poz, baseY) => {
    const res = [];
    const pts = poz.map(([x, , , up]) => [x, up ? baseY - 14 : baseY + 2]);
    const path = `M${pts[0][0] - 8} ${baseY + 12}` +
      pts.map(([px, py]) => `L${px} ${py}`).join('') +
      `L${pts.at(-1)[0] + 8} ${baseY + 12}Z`;
    res.push(put(path, { fill: '#f6f3e8', stroke: '#222', lw: 0.55 }));

    for (const [x, nazv, dni, up] of poz) {
      const cy = up ? baseY - 14 : baseY + 2;
      const r = up ? 5.2 : 3.4;
      const krugPath = `M${x - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
      res.push(put(krugPath, { fill: up ? '#ffe27a' : '#ffffff', stroke: '#222', lw: 0.45 }));
      if (up) {
        res.push(T(nazv, x, baseY - 26, 4.6, { c: '#222' }));
        res.push(T(dni, x, cy + 1.7, 4.2, { c: OTV }));
      } else {
        res.push(T(nazv, x, baseY + 21, 4.5, { c: '#222' }));
        res.push(T(dni, x, baseY + 27.5, 4.0, { c: '#444' }));
      }
    }
    return res;
  };

  out.push(
    levo('Левая рука: январь – июль', 12, 53, 4.8, { zhirno: true, c: OTV }),
    ...risRuka([
      [27, 'Янв', '31', true],
      [53, 'Фев', '28/29', false],
      [79, 'Мар', '31', true],
      [105, 'Апр', '30', false],
      [131, 'Май', '31', true],
      [157, 'Июн', '30', false],
      [183, 'Июл', '31', true],
    ], 84),
    levo('Правая рука: август – декабрь', 12, 128, 4.8, { zhirno: true, c: OTV }),
    ...risRuka([
      [35, 'Авг', '31', true],
      [70, 'Сен', '30', false],
      [105, 'Окт', '31', true],
      [140, 'Ноя', '30', false],
      [175, 'Дек', '31', true],
    ], 160),
  );

  const mes = tablicaMesyacev();
  const t = tablica(
    12, 200,
    [32, 30, 32, 30, 32, 30], 11.2,
    [
      ['Месяц', 'Дней', 'Месяц', 'Дней', 'Месяц', 'Дней'],
      ...Array.from({ length: 4 }, (_, i) => [
        mes[i].nazv[0].toUpperCase() + mes[i].nazv.slice(1),
        mes[i].nomer === 2 ? '28 / 29' : String(mes[i].dni),
        mes[i + 4].nazv[0].toUpperCase() + mes[i + 4].nazv.slice(1),
        String(mes[i + 4].dni),
        mes[i + 8].nazv[0].toUpperCase() + mes[i + 8].nazv.slice(1),
        String(mes[i + 8].dni),
      ]),
    ],
    { shapka: 9.5, size: 4.3, shs: 3.8, levyy: [0, 2, 4] },
  );
  out.push(...t.chasti);

  out.push(
    pole(12, 261, 186, 20, '#fff3c9', 0.35),
    levo('Обрати внимание: июль и август идут подряд на двух косточках – в обоих по 31 дню.', 16, 269.5, 4.2, { zhirno: true }),
    levo('В феврале 28 дней в обычном году и 29 дней в високосном.', 16, 276.5, 4.2, { c: '#333' }),
  );
  return out;
}

/* ---------- 5. Задачи на дни и недели (с ответами, НЕ повторяются с тренажёром) ---------- */
const ZADACHI_LIST = [
  ['Коля копил на самокат 4 недели и 3 дня. Сколько всего дней он копил?', '4 · 7 + 3 = 31 день.'],
  ['Каникулы начались 24 марта и закончились 1 апреля включительно. Сколько дней длились каникулы?', 'В марте 31 день: с 24 по 31 марта – 8 дней, плюс 1 апреля = 9 дней.'],
  ['Лена начала читать повесть в среду и закончила через 12 дней. В какой день недели она закончила?', '12 = 7 + 5; через 5 дней после среды наступает понедельник.'],
  ['Петя записался в бассейн на 60 дней. Сколько это полных недель и сколько ещё дней?', '60 : 7 = 8 недель и 4 дня.'],
  ['В школьном лагере смена длилась с 1 июля по 21 июля включительно. Сколько дней была смена?', '21 − 1 + 1 = 21 день (ровно 3 недели).'],
  ['Сколько часов в 5 сутках и ещё в 6 часах?', '5 · 24 + 6 = 126 часов.'],
  ['Оля посадила семена 27 апреля. Всходы появились через 8 дней. Какого числа это случилось?', 'В апреле 30 дней: 27 + 3 = 30 апреля; 8 − 3 = 5 мая.'],
  ['Света и Игорь поехали к дедушке на 2 недели и 6 дней, а Миша – на 18 дней. Кто гостил дольше и на сколько?', '2 · 7 + 6 = 20 дней; 20 − 18 = 2 дня. Света и Игорь гостили дольше на 2 дня.'],
];

const listZadachi = (otvety) => {
  const base = zadaniya(
    'Задачи на дни и недели',
    'сделай краткую запись, посчитай в тетради и запиши ответ',
    ZADACHI_LIST,
    { otvety, strok: 2, size: 4.4, verh: 36, shag: 8.5 },
  );
  if (!otvety) return base;
  return [
    ...base,
    pole(12, 224, 186, 54, '#fffdf3', 0.4),
    levo('Памятка для самопроверки', 18, 235, 5.2, { zhirno: true, c: OTV }),
    levo('1 неделя = 7 дней; 1 сутки = 24 часа.', 18, 245, 4.4, { zhirno: true }),
    levo('Без последнего дня: разность дат. Включительно: разность дат + 1.', 18, 254, 4.3),
    levo('Чтобы перевести дни в недели, раздели на 7 с остатком.', 18, 263, 4.3),
    levo('Обычный год = 365 дней; високосный = 366 дней (29 февраля).', 18, 272, 4.3),
  ];
};

const SVG_ICON = `<rect x="20" y="20" width="80" height="62" rx="4" fill="#fff3c9" stroke="#222" stroke-width="2"/>` +
  `<rect x="20" y="20" width="80" height="18" rx="2" fill="#ffe27a" stroke="#222" stroke-width="2"/>` +
  `<line x1="36" y1="12" x2="36" y2="26" stroke="#222" stroke-width="4" stroke-linecap="round"/>` +
  `<line x1="84" y1="12" x2="84" y2="26" stroke="#222" stroke-width="4" stroke-linecap="round"/>` +
  `${text('31', 60, 65, 22, 'b')}`;

export const NABORY = {
  dney: nabor(
    'kalkulyator-dney',
    [
      {
        id: 'otschet-30',
        n: 'Календарь-отсчёт на 30 дней',
        alt: 'сетка из тридцати крупных клеток для зачёркивания дней',
        t: 'Календарь-отсчёт на 30 дней',
        listy: listy(listOtschet30),
      },
      {
        id: 'otschet-100',
        n: 'Календарь-отсчёт на 100 дней',
        alt: 'сетка десять на десять клеток для зачёркивания ста дней',
        t: 'Календарь-отсчёт на 100 дней',
        listy: listy(listOtschet100),
      },
      {
        id: 'nomera-dney',
        n: 'Таблица номеров дней в году',
        alt: 'номера первого и последнего дня каждого месяца в обычном и високосном году',
        t: 'Номера дней в году: таблица',
        listy: listy(listNomeraDney),
      },
      {
        id: 'kostochki',
        n: 'Счёт дней по косточкам кулака',
        alt: 'схема двух кулаков с подписями месяцев и таблица длин месяцев',
        t: 'Счёт по косточкам кулака',
        listy: listy(listKostochki),
      },
      {
        id: 'zadachi-dney',
        n: 'Задачи на дни и недели',
        alt: 'восемь задач на дни, недели и часы с листом ответов',
        t: 'Задачи на дни и недели с ответами',
        listy: dva(listZadachi),
      },
    ],
    [0, 3, 2, '#b30062'],
    ['Калькулятор дней', 'счёт дней, недели, листы', SVG_ICON],
  ),
};

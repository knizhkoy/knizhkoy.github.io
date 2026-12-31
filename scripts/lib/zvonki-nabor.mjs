// Наборы листов А4 для страницы «Расписание звонков»: 6 самых ходовых расписаний.
// В каждом листе – один крупный вариант и четыре маленьких для вырезания.
import { dlitSlovo, sostavit, zagotovka } from '../../site/js/engine/zvonki.js';
import { text } from './listy.mjs';
import { bezPovtorov, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { naStole, vpisat } from './listy-teksta.mjs';
import { karandash, stol } from './stol.mjs';

const nabor = (id, L, gl, k) => {
  bezPovtorov(L);
  const glavnaya = (a, b, c, cvet) => () => {
    const odin = (i, idx = 0) => L[i].listy()[idx];
    return stol(`${naStole(446, 196, 188, 6, odin(b))}${naStole(100, 196, 188, -6, odin(a))}${naStole(272, 188, 226, 1, odin(c))}${karandash(18, 336, -14, cvet)}`);
  };
  const karta = (nazv, pod, vnutri) => () =>
    `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${vnutri}${vpisat(nazv, 60, 90, 9.6, 94)}${vpisat(pod, 60, 102, 7.4, 94, 's')}</svg>`;
  return {
    id,
    LISTY: L.map((q) => ({ r: 'listy', ...q, id: `${id}-${q.id}` })),
    svgGlavnaya: glavnaya(...gl),
    svgKarty: karta(...k),
  };
};

/** Пунктирная рамка для вырезания. */
const ramkaRez = (x, y, w, h) => {
  const seg = [];
  const dash = 2.4;
  const gap = 1.8;
  for (let px = x; px < x + w; px += dash + gap) seg.push(liniya(px, y, Math.min(px + dash, x + w), y, 0.25, '#888'));
  for (let px = x; px < x + w; px += dash + gap) seg.push(liniya(px, y + h, Math.min(px + dash, x + w), y + h, 0.25, '#888'));
  for (let py = y; py < y + h; py += dash + gap) seg.push(liniya(x, py, x, Math.min(py + dash, y + h), 0.25, '#888'));
  for (let py = y; py < y + h; py += dash + gap) seg.push(liniya(x + w, py, x + w, Math.min(py + dash, y + h), 0.25, '#888'));
  return seg;
};

/** Строит один лист А4: сверху крупная таблица, снизу 4 карточки для вырезания. */
const listRaspisaniya = (zgId, zag, podzag) => () => {
  const cfg = zagotovka(zgId);
  const r = sostavit(cfg);
  const strokiBig = [
    ['Урок', 'Начало', 'Конец', 'Перемена'],
    ...r.uroki.map((u) => [
      `${u.n}`,
      u.nachStr,
      u.konStr,
      u.peremena ? (u.bolshaya ? `${u.peremena} мин (большая)` : `${u.peremena} мин`) : 'конец',
    ]),
  ];
  const vysBig = r.chislo <= 4 ? 18 : r.chislo <= 5 ? 14 : r.chislo <= 6 ? 12 : 10.5;
  const tBig = tablica(12, 34, [24, 42, 42, 78], vysBig, strokiBig, {
    shapka: 10,
    levyy: [],
    size: 4.8,
    shs: 4.3,
    cveta: (i, j) => (j === 3 && r.uroki[i - 1]?.bolshaya ? OTV : null),
  });

  const itogY = tBig.niz + 8;
  const itog = [
    levo(`Начало: ${r.nachaloStr}   Окончание: ${r.konecStr}   Всего в школе: ${dlitSlovo(r.vsegoMin)}`, 12, itogY, 4.3, { zhirno: true }),
    levo('Вырежи карточки по пунктиру и положи в дневник или на парту:', 12, itogY + 11, 4.1, { c: '#444' }),
  ];

  const cardTop = itogY + 16;
  const cardGapX = 8;
  const cardGapY = 7;
  const cardW = 89;
  const cardH = Math.min(72, Math.floor((280 - cardTop - cardGapY) / 2));
  const rowH = Math.min(6.8, (cardH - 17) / r.chislo);
  const fontCard = r.chislo >= 7 ? 3.5 : 3.9;

  const cards = [];
  for (let idx = 0; idx < 4; idx++) {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = 12 + col * (cardW + cardGapX);
    const cy = cardTop + row * (cardH + cardGapY);
    cards.push(pole(cx, cy, cardW, cardH, '#fffdf3', 0));
    cards.push(...ramkaRez(cx, cy, cardW, cardH));
    cards.push(T(cfg.nazv, cx + cardW / 2, cy + 7.2, 4.2, { c: OTV }));
    const strokiSm = [
      ['Урок', 'Время', 'Пер.'],
      ...r.uroki.map((u) => [`${u.n}`, `${u.nachStr}–${u.konStr}`, u.peremena ? `${u.peremena}` : '–']),
    ];
    cards.push(...tablica(cx + 4, cy + 10, [14, 48, 19], rowH, strokiSm, {
      shapka: 6.2,
      shs: 3.4,
      levyy: [],
      size: fontCard,
      polosy: true,
      cveta: (i, j) => (j === 2 && r.uroki[i - 1]?.bolshaya ? OTV : null),
    }).chasti);
  }

  return [
    ...zagolovok(zag, podzag),
    ...tBig.chasti,
    ...itog,
    ...cards,
  ];
};

const zvonki = nabor(
  'raspisanie-zvonkov',
  [
    {
      id: '40-800',
      n: 'Расписание звонков: 40 минут с 8:00',
      alt: 'семь уроков по 40 минут с 8:00, крупная таблица и четыре карточки',
      t: '40 мин с 8:00 (крупно + 4 карточки)',
      listy: listy(listRaspisaniya('u40-800', 'Расписание звонков: 40 минут с 8:00', '7 уроков, две большие перемены по 20 минут')),
    },
    {
      id: '40-830',
      n: 'Расписание звонков: 40 минут с 8:30',
      alt: 'семь уроков по 40 минут с 8:30, крупная таблица и четыре карточки',
      t: '40 мин с 8:30 (крупно + 4 карточки)',
      listy: listy(listRaspisaniya('u40-830', 'Расписание звонков: 40 минут с 8:30', '7 уроков, две большие перемены по 20 минут')),
    },
    {
      id: '40-900',
      n: 'Расписание звонков: 40 минут с 9:00',
      alt: 'шесть уроков по 40 минут с 9:00, крупная таблица и четыре карточки',
      t: '40 мин с 9:00 (крупно + 4 карточки)',
      listy: listy(listRaspisaniya('u40-900', 'Расписание звонков: 40 минут с 9:00', '6 уроков, две большие перемены по 20 минут')),
    },
    {
      id: '45-800',
      n: 'Расписание звонков: 45 минут с 8:00',
      alt: 'семь уроков по 45 минут с 8:00, крупная таблица и четыре карточки',
      t: '45 мин с 8:00 (крупно + 4 карточки)',
      listy: listy(listRaspisaniya('u45-800', 'Расписание звонков: 45 минут с 8:00', '7 уроков, две большие перемены по 20 минут')),
    },
    {
      id: '45-830',
      n: 'Расписание звонков: 45 минут с 8:30',
      alt: 'семь уроков по 45 минут с 8:30, крупная таблица и четыре карточки',
      t: '45 мин с 8:30 (крупно + 4 карточки)',
      listy: listy(listRaspisaniya('u45-830', 'Расписание звонков: 45 минут с 8:30', '7 уроков, две большие перемены по 20 минут')),
    },
    {
      id: '1-klass-35',
      n: 'Расписание звонков: 1 класс по 35 минут',
      alt: 'четыре урока по 35 минут с 8:30 и динамическая пауза 40 минут',
      t: '1 класс, 35 мин (крупно + 4 карточки)',
      listy: listy(listRaspisaniya('kl1-35', 'Расписание звонков: 1 класс по 35 минут', '4 урока, динамическая пауза 40 минут после 2-го')),
    },
  ],
  [0, 3, 1, '#2a5db0'],
  [
    'Расписание звонков',
    'составить и распечатать',
    `<rect x="26" y="24" width="68" height="48" rx="4" fill="#fffdf3" stroke="#222" stroke-width="1.6"/>` +
      `<path d="M26 36H94" stroke="#222" stroke-width="1.4"/>` +
      `<rect x="27" y="25" width="66" height="10" rx="2" fill="#ffe27a"/>` +
      `${text('8:30–9:10', 60, 49, 10, 'b')}` +
      `${text('9:20–10:00', 60, 62, 10, 'b').replace('<text', '<text style="fill:#b30062"')}`,
  ],
);

export const NABORY = { zvonki };

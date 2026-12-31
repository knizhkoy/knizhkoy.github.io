// Листы А4 для страницы «Генератор текста»: карточки, бланк рассказа, предложения для разбора и лист для почерка.
import { razborPredlozheniya, vseZavyazki } from '../../site/js/engine/gtext.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, zadaniya, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const ZAV = vseZavyazki();

/** Одна страница из 10 карточек (2 столбца × 5 рядов). */
const stranicaKartochek = (nomerStr) => {
  const start = nomerStr * 10;
  const out = [...zagolovok(`Карточки для рассказа (лист ${nomerStr + 1} из 4)`, 'вырежи карточки по рамке, вытяни по одной или используй целиком')];
  const cardW = 89;
  const cardH = 46;
  const gapX = 8;
  const gapY = 4;
  const startX = 12;
  const startY = 32;

  for (let i = 0; i < 10; i += 1) {
    const idx = start + i;
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);
    out.push(pole(x, y, cardW, cardH, row % 2 === 0 ? '#fffdf3' : '#f6f3e8', 0.4));
    out.push(levo(`Карточка ${idx + 1}`, x + 4, y + 6, 3.6, { zhirno: true, c: OTV }));
    const stroki = [
      `Герой: ${ZAV.geroy[idx]}`,
      `Место: ${ZAV.mesto[idx]}`,
      `Предмет: ${ZAV.predmet[idx]}`,
      `Помеха: ${ZAV.pomeha[idx]}`,
    ];
    let ty = y + 11.5;
    for (const s of stroki) {
      const a = abzac(s, x + 4, ty, cardW - 10, 3.5, { shag: 4.3 });
      out.push(...a.chasti);
      ty = a.niz + 0.3;
    }
  }
  out.push(levo('На листе 10 карточек. Распечатай все 4 листа, чтобы получить полную колоду из 40 карточек.', 12, 282, 3.6, { c: '#555' }));
  return out;
};

/** Бланк рассказа с опорами. */
const blankRasskaza = () => {
  const out = [...zagolovok('Бланк рассказа с опорами', 'придумай название, выпиши опоры и напиши свою историю')];
  out.push(levo('Название:', 12, 38, 4.6, { zhirno: true }), liniya(36, 39, 198, 39, 0.3, '#444'));
  out.push(levo('Автор:', 12, 48, 4.6, { zhirno: true }), liniya(30, 49, 128, 49, 0.3, '#444'));
  out.push(levo('Дата:', 134, 48, 4.6, { zhirno: true }), liniya(149, 49, 198, 49, 0.3, '#444'));

  // Рамка с 4 опорами
  out.push(pole(12, 56, 186, 36, '#fffdf3', 0.4));
  out.push(levo('Герой:', 17, 65, 4.4, { zhirno: true, c: OTV }), liniya(35, 66, 102, 66, 0.25, '#888'));
  out.push(levo('Место:', 108, 65, 4.4, { zhirno: true, c: OTV }), liniya(126, 66, 193, 66, 0.25, '#888'));
  out.push(levo('Предмет:', 17, 81, 4.4, { zhirno: true, c: OTV }), liniya(40, 82, 102, 82, 0.25, '#888'));
  out.push(levo('Помеха:', 108, 81, 4.4, { zhirno: true, c: OTV }), liniya(129, 82, 193, 82, 0.25, '#888'));

  const bloki = [
    ['1. Начало (кто и где оказался)', 104, 4],
    ['2. Что случилось (как нашёлся предмет и какая помеха)', 156, 5],
    ['3. Чем закончилась история', 218, 5],
  ];
  for (const [z, y0, n] of bloki) {
    out.push(levo(z, 12, y0, 4.5, { zhirno: true }));
    for (let i = 0; i < n; i += 1) {
      out.push(liniya(12, y0 + 10 + i * 9.5, 198, y0 + 10 + i * 9.5, 0.22, '#888'));
    }
  }
  out.push(levo('Перечитай текст вслух: проверь, есть ли в нём начало, основная часть и концовка.', 12, 279, 4, { c: '#555' }));
  return out;
};

/** 8 уникальных предложений для разбора по членам + подробный лист ответов. */
const ZAD_UNIK = [];
const uzhePred = new Set();
for (const tip of ['prostoe', 'prostoe', 'odnorodnye', 'odnorodnye', 'obrashchenie', 'obrashchenie', 'slozhnoe', 'slozhnoe']) {
  for (let n = 1; n < 200; n += 1) {
    const r = razborPredlozheniya({ tip, nomer: n * 3 + ZAD_UNIK.length });
    if (!uzhePred.has(r.predlozhenie)) {
      uzhePred.add(r.predlozhenie);
      const poSl = r.chasti.map((c) => `${c.t} (${c.ch})`).join(', ');
      ZAD_UNIK.push([
        r.predlozhenie,
        `Основа: ${r.osnova.join(', ')}. Схема: ${r.shema} ${poSl}.`,
      ]);
      break;
    }
  }
}

/** Лист для тренировки почерка. */
const POCHERK_STROKI = [
  'Тёплый ветер мягко качает ветки берёзы.',
  'Коля быстро решил трудную задачу.',
  'Утром Лена нарисовала яркий плакат.',
  'Петя бережно сложил бумажный кораблик.',
  'В саду созрели сладкие яблоки.',
  'Оля прочитала интересную книгу вечером.',
  'Катя аккуратно полила зелёные ростки.',
];

const listPocherka = () => {
  const out = [...zagolovok('Лист для тренировки почерка', 'перепиши каждую фразу аккуратно на строчках ниже')];
  let y = 37;
  for (const s of POCHERK_STROKI) {
    out.push(levo(s, 12, y, 4.8, { zhirno: true, c: '#333' }));
    out.push(liniya(12, y + 9, 198, y + 9, 0.28, '#555'));
    out.push(liniya(12, y + 18, 198, y + 18, 0.28, '#555'));
    out.push(liniya(12, y + 27, 198, y + 27, 0.16, '#bbb'));
    y += 33.5;
  }
  out.push(levo('Держи спину ровно, не спеши и оставляй одинаковые пробелы между словами.', 12, 279, 4, { c: '#555' }));
  return out;
};

export const NABORY = {
  gtext: nabor(
    'generator-teksta',
    [
      {
        id: 'kartochki',
        n: '40 карточек для рассказа',
        alt: 'герой, место, предмет и помеха на четырёх листах А4 для вырезания',
        t: 'Карточки для вырезания, 4 листа',
        listy: listy(
          () => stranicaKartochek(0),
          () => stranicaKartochek(1),
          () => stranicaKartochek(2),
          () => stranicaKartochek(3),
        ),
      },
      {
        id: 'blank-rasskaza',
        n: 'Бланк рассказа с опорами',
        alt: 'бланк для сочинения с полями героя, места, предмета и помехи',
        t: 'Бланк для сочинения со строчками',
        listy: listy(blankRasskaza),
      },
      {
        id: 'razbor',
        n: 'Предложения для разбора',
        alt: 'восемь предложений с заданиями на разбор по членам и лист ответов',
        t: 'Разбор предложений, с ответами',
        listy: dva((o) => zadaniya(
          'Разбор предложений по членам',
          'найди основу и укажи схему каждого предложения',
          ZAD_UNIK,
          { otvety: o, strok: 2, shir: 172 },
        )),
      },
      {
        id: 'pocherk',
        n: 'Лист для тренировки почерка',
        alt: 'простые предложения с линейками для аккуратного переписывания',
        t: 'Семь фраз и линейки для письма',
        listy: listy(listPocherka),
      },
    ],
    [0, 1, 2, '#b30062'],
    [
      'Генератор текста',
      'рыба, слова, завязки и разбор',
      `<rect x="20" y="20" width="80" height="58" rx="4" fill="#fff3c9" stroke="#222" stroke-width="1.8"/>` +
      `<path d="M29 33H91M29 44H86M29 55H78M29 66H64" stroke="#222" stroke-width="2.4" stroke-linecap="round"/>` +
      text('Абв', 82, 68, 9, 'b').replace('<text', '<text style="fill:#b30062"'),
    ],
  ),
};

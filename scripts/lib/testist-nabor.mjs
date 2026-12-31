// Листы А4 для страницы «Тесты по истории»: 5 наборов с ответами.
// Все вопросы берутся из движков testist-*.js, листы собираются только функциями listy и dva.

import { DATY } from '../../site/js/engine/testist-daty.js';
import { VOPROSY as MIR } from '../../site/js/engine/testist-mir.js';
import { VOPROSY as RUS } from '../../site/js/engine/testist-rus.js';
import { VOPROSY as XIX } from '../../site/js/engine/testist-xix.js';
import { VOPROSY as XX } from '../../site/js/engine/testist-xx.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const BUKVY = ['А', 'Б', 'В', 'Г'];
const SHIR_VOPR = 172;

/** Форматирование листа теста с вариантами А–Г в два ровных столбца. */
function listTesta(nazv, pod, spisok, otvety = false) {
  const out = [...zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? '' : pod)];
  let y = 34;
  const shagVopr = otvety ? 4.6 : 4.8;
  const shagVar = otvety ? 4.5 : 4.6;
  spisok.forEach((q, i) => {
    const a = abzac(`${i + 1}. ${q.vopros}`, 12, y, SHIR_VOPR, 4.1, { shag: shagVopr });
    out.push(...a.chasti);
    y = a.niz + 0.5;
    if (otvety) {
      const b = abzac(`Ответ: ${BUKVY[q.otv]} – ${q.varianty[q.otv].replace(/\.$/, '')}. ${q.poyasnenie}`, 16, y, SHIR_VOPR - 4, 3.85, { zhirno: false, c: OTV, shag: 4.5 });
      out.push(...b.chasti);
      y = b.niz + 3.2;
    } else {
      const left1 = abzac(`А. ${q.varianty[0]}`, 16, y, 82, 3.85, { shag: shagVar });
      const right1 = abzac(`Б. ${q.varianty[1]}`, 104, y, 82, 3.85, { shag: shagVar });
      out.push(...left1.chasti, ...right1.chasti);
      y = Math.max(left1.niz, right1.niz) + 0.4;
      const left2 = abzac(`В. ${q.varianty[2]}`, 16, y, 82, 3.85, { shag: shagVar });
      const right2 = abzac(`Г. ${q.varianty[3]}`, 104, y, 82, 3.85, { shag: shagVar });
      out.push(...left2.chasti, ...right2.chasti);
      y = Math.max(left2.niz, right2.niz) + 1.2;
      out.push(liniya(12, y, 198, y, 0.15, '#ddd'));
      y += 4.2;
    }
  });
  const podvalY = Math.max(255, Math.min(278, y + 6));
  if (!otvety) {
    out.push(pole(12, podvalY - 6, 186, 12, '#fff3c9', 0.35));
    out.push(levo('Ответы записывай в тетрадь или обводи букву рядом с вопросом.', 16, podvalY + 1, 4));
  } else {
    out.push(levo('Ключ: ' + spisok.map((q, i) => `${i + 1}-${BUKVY[q.otv]}`).join(', '), 12, Math.max(252, Math.min(278, y + 4)), 3.9, { zhirno: true, c: OTV }));
  }
  return out;
}

const RF_V1 = [RUS[1], RUS[5], RUS[19], RUS[23], RUS[27], RUS[30], RUS[32], RUS[41], RUS[45], XIX[0]];
const RF_V2 = [RUS[2], RUS[6], RUS[18], RUS[26], RUS[28], RUS[34], RUS[39], RUS[40], RUS[46], XIX[6]];
const VOV_10 = XX.filter((q) => q.tema === 'vov').slice(0, 10);
const MIR_10 = [MIR[0], MIR[2], MIR[10], MIR[16], MIR[24], MIR[30], MIR[36], MIR[44], MIR[60], MIR[67]];

/** Лист карточек дат для вырезания (12 карточек на лист А4: 2 x 6). */
function kartochkiDat(otvety = false) {
  const vybr = DATY.filter((_, i) => i % 10 === 0).slice(0, 12);
  const out = [...zagolovok(otvety ? 'Карточки дат: ответы' : 'Карточки дат для вырезания', otvety ? 'разрежь и приклей или сверь ответы' : 'вырежи по рамке, напиши год на обороте')];
  const cw = 90;
  const ch = 39;
  const gx = 12;
  const gy = 34;
  vybr.forEach(([god, sob], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = gx + col * (cw + 6);
    const y = gy + row * (ch + 3);
    out.push(pole(x, y, cw, ch, otvety ? '#fffdf3' : '#fff', 0.35));
    const a = abzac(sob, x + 5, y + 10, cw - 20, 4.1, { zhirno: false });
    out.push(...a.chasti);
    if (otvety) {
      out.push(T(god, x + cw / 2, y + ch - 8, 5.8, { c: OTV }));
    } else {
      out.push(liniya(x + 12, y + ch - 9, x + cw - 12, y + ch - 9, 0.25, '#888'));
      out.push(T('год', x + cw / 2, y + ch - 4, 3.4, { c: '#666' }));
    }
  });
  return out;
}

/** Лента времени с пропусками: 12 ключевых событий России и мира в таблице. */
function lentaVremeni(otvety = false) {
  const sobytiya = [
    ['862', 'Призвание варягов в Новгород'],
    ['988', 'Крещение Руси'],
    ['1242', 'Ледовое побоище на Чудском озере'],
    ['1380', 'Куликовская битва'],
    ['1492', 'Открытие Америки Колумбом'],
    ['1547', 'Венчание Ивана IV на царство'],
    ['1649', 'Соборное уложение'],
    ['1703', 'Основание Санкт-Петербурга'],
    ['1789', 'Взятие Бастилии во Франции'],
    ['1812', 'Отечественная война и Бородино'],
    ['1861', 'Отмена крепостного права'],
    ['1945', 'Окончание Великой Отечественной войны'],
  ];
  const stroki = [
    ['Год', 'Событие на ленте времени'],
    ...sobytiya.map(([g, s]) => [otvety ? g : '________', s]),
  ];
  const tab = tablica(12, 36, [36, 150], 17.5, stroki, {
    shapka: 11,
    levyy: [1],
    size: 4.5,
    cveta: (i, j) => (otvety && j === 0 ? OTV : null),
  });
  const out = [
    ...zagolovok(otvety ? 'Лента времени: ответы' : 'Лента времени с пропусками', otvety ? '' : 'впиши пропущенные годы по порядку от древности к XX веку'),
    ...tab.chasti,
  ];
  out.push(levo(otvety ? 'Проверь свои записи и отметь даты, которые стоит повторить.' : 'Подсказка: все события идут строго от раннего к позднему.', 12, Math.min(276, tab.niz + 12), 4.1));
  return out;
}

const ikonka = `<rect x="24" y="22" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><path d="M36 38H84M36 50H84M36 62H68" stroke="#222" stroke-width="3" stroke-linecap="round"/>${text('1812', 60, 74, 9.2, 'b')}`;

export const NABORY = {
  testist: nabor('testy-po-istorii', [
    {
      id: 'istoriya-rossii',
      n: 'Тест по истории России: 2 варианта',
      alt: 'два варианта теста по истории России с ответами',
      t: 'Два варианта по 10 вопросов с ответами',
      listy: listy(
        () => listTesta('История России: вариант 1', 'выбери один верный ответ', RF_V1, false),
        () => listTesta('История России: вариант 1', '', RF_V1, true),
        () => listTesta('История России: вариант 2', 'выбери один верный ответ', RF_V2, false),
        () => listTesta('История России: вариант 2', '', RF_V2, true),
      ),
    },
    {
      id: 'vov',
      n: 'Великая Отечественная война: тест',
      alt: 'десять вопросов о Великой Отечественной войне и ответы',
      t: '10 вопросов о ВОВ с ответами',
      listy: dva((o) => listTesta('Великая Отечественная война', 'выбери один верный ответ', VOV_10, o)),
    },
    {
      id: 'vseobshchaya',
      n: 'Всеобщая история: тест',
      alt: 'десять вопросов по всеобщей истории и лист ответов',
      t: 'Всеобщая история: 10 вопросов',
      listy: dva((o) => listTesta('Всеобщая история', 'выбери один верный ответ', MIR_10, o)),
    },
    {
      id: 'kartochki-dat',
      n: 'Карточки дат для вырезания',
      alt: 'двенадцать карточек с главными датами для вырезания',
      t: '12 карточек дат с ответами',
      listy: dva((o) => kartochkiDat(o)),
    },
    {
      id: 'lenta-vremeni',
      n: 'Лента времени с пропусками',
      alt: 'таблица с двенадцатью событиями для заполнения дат',
      t: 'Лента времени: впиши годы',
      listy: dva((o) => lentaVremeni(o)),
    },
  ], [0, 2, 4, '#b30062'], ['Тесты по истории', 'даты, варианты и ответы', ikonka]),
};

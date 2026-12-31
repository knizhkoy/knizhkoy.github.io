// Наборы печатных листов А4 для страницы ВПР по русскому языку 8 класс (по описанию 2027 года).
import { gotovyyVariant, MAX_BALL, PLAN_6_NEDEL, PRAVILA_8KLASS, shemaSvg5, ZADANIYA_META } from '../../site/js/engine/vpru8.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { listyOtvetov } from './vpr-potok.mjs';
import { listyVarianta, sBolshoy, tekstPoNomeram, zadanie } from './vpru-listy.mjs';

const SHIR = 172;
const X0 = 19; // (210 - 172) / 2 = 19 мм

function moiBallyPage() {
  const out = [...zagolovok('Бланк «Мои баллы»', 'отмечай свой результат по каждому заданию')];
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'Мой балл'],
    ...ZADANIYA_META.map((m) => [String(m.num), m.tema, String(m.ball), '']),
    ['', 'Итого баллов', String(MAX_BALL), '']
  ];
  const tb = tablica(X0, 36, [12, 108, 22, 30], 11, rows, { shapka: 10, levyy: [1], size: 4.2 });
  out.push(...tb.chasti);
  let y = tb.niz + 12;
  out.push(levo('Шкала перевода первичных баллов в отметку (2027 год):', X0, y, 4.5, { zhirno: true }));
  y += 8;
  const sc = tablica(X0, y, [43, 43, 43, 43], 12, [['«2»', '«3»', '«4»', '«5»'], ['0–16', '17–21', '22–27', '28–34']], { shapka: 10, levyy: [], size: 4.8 });
  out.push(...sc.chasti);
  y = sc.niz + 12;
  out.push(levo('Дата работы:', X0, y, 4.4), liniya(X0 + 34, y + 1, X0 + 88, y + 1, 0.3), levo('Отметка:', X0 + 98, y, 4.4), liniya(X0 + 122, y + 1, X0 + SHIR, y + 1, 0.3));
  y += 14;
  out.push(levo('Что нужно повторить до следующей попытки:', X0, y, 4.3, { zhirno: true }));
  for (let k = 0; k < 3; k++) out.push(liniya(X0, y + 9 + k * 9, X0 + SHIR, y + 9 + k * 9, 0.2, '#777'));
  return out;
}

function pamyatkaPage() {
  return pamyatka(
    'Памятка по русскому языку · 8 класс',
    PRAVILA_8KLASS.map((p) => [p.tema, [p.tekst]]),
    { size: 4.3, verh: 34, niz: 280 }
  );
}

function planPage() {
  const out = [...zagolovok('План подготовки на 6 недель', 'занимайся спокойно по 20–30 минут в день')];
  let y = 38;
  PLAN_6_NEDEL.forEach((p, i) => {
    out.push(pole(X0, y - 5, SHIR, 29, i % 2 === 0 ? '#fff3c9' : '#f6f3e8', 0.3));
    const a = abzac(p, X0 + 4, y + 2, SHIR - 8, 4.3, { shag: 6 });
    out.push(...a.chasti);
    y += 35;
  });
  out.push(levo('Полезно помнить: обе части ВПР длятся по 45 минут (всего 34 балла).', X0, 260, 4.2, { zhirno: true }));
  out.push(levo('На листе отмечай галочкой выполненную неделю и возвращайся к ошибкам.', X0, 270, 4.2, { c: '#444' }));
  return out;
}

// Вариант: тексты целиком, под каждым заданием – место для ответа.
function variant8(vi) {
  const v = gotovyyVariant(vi); const z = (n, o) => { const t = v.tasks[n - 1]; return zadanie({ n, b: t.ball, uslovie: t.prompt, spisok: t.options, ...o }); };
  return listyVarianta(8, vi + 1, [
    [z(1, { uslovie: 'Перепиши текст, раскрывая скобки, вставляя, где это необходимо, пропущенные буквы и знаки препинания.', tekst: v.spisyv.gapped, krupno: true, strok: 13 }),
      z(2, { polya: v.tasks[1].fields }), z(3, { polya: v.tasks[2].fields }), z(4, { strok: 1 }), z(5, { risunok: shemaSvg5(v.tasks[4].scheme), strok: 1 }), z(6, { strok: 3 }), z(7, { strok: 7 })],
    [tekstPoNomeram(v.chtenie.tema, v.chtenie.predlozheniya, '8–11'), z(8, { strok: 1 }), z(9, { strok: 1 }), z(10, { strok: 1 }), z(11, { strok: 9 }), z(12, { strok: 2 })],
  ]);
}
const otvet8 = (t, v) => {
  if (t.num === 1) return v.spisyv.full ?? v.spisyv.clean ?? v.spisyv.polnyy ?? v.spisyv.etalon;
  if (t.num === 2) return t.answer.join('; ');
  if (t.num === 3) return `${sBolshoy(t.answer[0])}; ${t.answer[1].toUpperCase()}`;
  if (t.num === 12) return `Предложение ${t.answerNum}. ${t.corrected} ${t.errorNote ?? ''}`;
  return t.sample ?? t.answer;
};
const variantyPages = [0, 1, 2, 3].flatMap((vi) => variant8(vi).map((l) => () => l));
const otvetyPages = [0, 1, 2, 3].flatMap((vi) => { const v = gotovyyVariant(vi); return listyOtvetov(
  v.tasks.map((t) => ({ type: String(t.num), points: t.ball, auto: [2, 3, 4, 5, 8, 9, 10].includes(t.num), displayAnswer: otvet8(t, v) })),
  { nazv: `Ответы и баллы · Вариант ${vi + 1}`, pod: 'Максимум 34 балла · 0–16: «2», 17–21: «3», 22–27: «4», 28–34: «5»', itog: 'Твой итог: ____ из 34 баллов · отметка: ____', klyuch: `Ключ к варианту ${vi + 1}` },
).map((l) => () => l); });

export const vpru8 = nabor(
  'vpr-po-russkomu-yazyku-8-klass',
  [
    {
      id: 'varianty',
      n: 'ВПР русский 8 класс: 4 варианта для печати',
      alt: 'четыре чёрно-белых варианта с местом для ответов',
      t: '4 варианта для печати (А4)',
      listy: listy(...variantyPages)
    },
    {
      id: 'otvety',
      n: 'ВПР русский 8 класс: ответы ко всем 4 вариантам',
      alt: 'ответы, образцы и критерии к четырём вариантам',
      t: 'Ответы и критерии (4 варианта)',
      listy: listy(...otvetyPages)
    },
    {
      id: 'moi-bally',
      n: 'Бланк «Мои баллы» ВПР русский 8 класс',
      alt: 'таблица баллов и шкала перевода в отметку',
      t: 'Бланк «Мои баллы» и шкала',
      listy: listy(moiBallyPage)
    },
    {
      id: 'pamyatka',
      n: 'Памятка по русскому языку для 8 класса',
      alt: 'краткие правила по всем темам ВПР 8 класса',
      t: 'Памятка с правилами 8 класса',
      listy: listy(pamyatkaPage)
    },
    {
      id: 'plan',
      n: 'План подготовки к ВПР 8 класс на 6 недель',
      alt: 'недельный план подготовки по русскому языку',
      t: 'План подготовки на 6 недель',
      listy: listy(planPage)
    }
  ],
  [0, 3, 2, '#1d7a37'],
  ['ВПР 2027 · 8 класс', 'русский язык: 12 заданий', `${text('34 балла', 60, 44, 15, 'b')}${text('2 части · 90 мин', 60, 62, 8.5, 's')}`]
);

export const NABORY = { vpru8 };

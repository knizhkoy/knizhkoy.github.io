// Листы А4 к странице «Тесты по обществознанию»: 5 наборов, все с ответами.
import { text } from './listy.mjs';
import { abzac, levo, liniya, OTV, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { SUZHDENIYA_VAR, vybratSuzhdeniya, vybratVoprosy } from '../../site/js/engine/testobsh.js';

const BUKVY = ['А', 'Б', 'В', 'Г'];

/** Лист теста: вопросы шириной не больше 172 мм, варианты А–Г в два ровных столбца. */
function testList(nazv, pod, voprosy, otvety) {
  const out = [...zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? '' : pod)];
  let y = 34;
  voprosy.forEach((q, i) => {
    const a = abzac(`${i + 1}. ${q.v}`, 14, y, 156, 4.3, { zhirno: true, shag: 5.6 });
    out.push(...a.chasti);
    y = a.niz + 0.6;
    if (otvety) {
      const b = abzac(`${BUKVY[q.p]}. ${q.var[q.p].replace(/\.$/, '')}. ${q.ob}`, 18, y, 150, 4.1, { zhirno: false, c: OTV, shag: 4.9 });
      out.push(...b.chasti);
      y = b.niz + 3.2;
    } else {
      for (let r = 0; r < 2; r++) {
        const l1 = abzac(`${BUKVY[r * 2]}) ${q.var[r * 2]}`, 18, y, 72, 4, { shag: 5 });
        const l2 = abzac(`${BUKVY[r * 2 + 1]}) ${q.var[r * 2 + 1]}`, 106, y, 74, 4, { shag: 5 });
        out.push(...l1.chasti, ...l2.chasti);
        y = Math.max(l1.niz, l2.niz) + 0.8;
      }
      out.push(liniya(14, y + 1.2, 196, y + 1.2, 0.18, '#ccc'));
      y += 7;
    }
  });
  // Нижняя рамка для записи итогов (не ниже 282 мм).
  const ry = Math.max(y + 4, 250);
  if (!otvety) {
    out.push(pole(14, ry, 182, 26, '#fffdf3', 0.35));
    out.push(levo('Твои ответы (запиши буквы А, Б, В или Г):', 18, ry + 8, 4.0, { zhirno: true }));
    voprosy.forEach((_, i) => {
      const x = 18 + i * 24;
      out.push(levo(`${i + 1})`, x, ry + 18, 4.0, { zhirno: true }), liniya(x + 6, ry + 19, x + 19, ry + 19, 0.25, '#555'));
    });
  } else {
    out.push(pole(14, Math.max(y + 4, 254), 182, 20, '#fff3c9', 0.35));
    out.push(levo(`Ключ: ${voprosy.map((q, i) => `${i + 1}–${BUKVY[q.p]}`).join('   ')}`, 18, Math.max(y + 4, 254) + 12, 4.3, { zhirno: true, c: OTV }));
  }
  return out;
}

/** Лист «Суждения А и Б» с ответами. */
function suzhList(nazv, pary, otvety) {
  const out = [...zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? '' : 'выбери один из четырёх ответов: 1 – А, 2 – Б, 3 – оба, 4 – оба неверны')];
  let y = 34;
  pary.forEach((s, i) => {
    const a = abzac(`${i + 1}. А: ${s.a}  Б: ${s.b}`, 14, y, 156, 4.2, { zhirno: true, shag: 5.4 });
    out.push(...a.chasti);
    y = a.niz + 0.6;
    if (otvety) {
      const b = abzac(`${s.p + 1}) ${SUZHDENIYA_VAR[s.p]}. ${s.ob}`, 18, y, 150, 4, { c: OTV, shag: 4.8 });
      out.push(...b.chasti);
      y = b.niz + 3.2;
    } else {
      out.push(levo('Ответ: ________   (1 – только А,  2 – только Б,  3 – оба,  4 – оба неверны)', 18, y + 3.6, 3.8, { c: '#444' }));
      out.push(liniya(14, y + 7.2, 196, y + 7.2, 0.18, '#ccc'));
      y += 13;
    }
  });
  const ry = Math.max(y + 2, 256);
  out.push(pole(14, ry, 182, 18, otvety ? '#fff3c9' : '#fffdf3', 0.35));
  out.push(levo(otvety ? `Ключ: ${pary.map((s, i) => `${i + 1}–${s.p + 1}`).join('   ')}` : 'Проверь себя: сначала оцени А отдельно, потом Б отдельно.', 18, ry + 10.5, 4.0, { zhirno: true, c: otvety ? OTV : '#222' }));
  return out;
}

const V_CHEL = vybratVoprosy('chelovek', 7, 11);
const V_EKO = vybratVoprosy('ekonomika', 7, 23);
const V_PRAVO_1 = vybratVoprosy('pravo', 7, 31);
const V_SUZH = vybratSuzhdeniya(8, 17);

const PONYATIYA = [
  ['Индивид', 'Отдельный человек с природными чертами'],
  ['Личность', 'Человек с социальными качествами и ролями'],
  ['Социализация', 'Усвоение знаний, норм и правил жизни'],
  ['Спрос', 'Готовность купить товар по данной цене'],
  ['Предложение', 'Готовность продать товар по данной цене'],
  ['Инфляция', 'Устойчивый рост общего уровня цен'],
  ['Дефицит', 'Расходы больше доходов или нехватка товара'],
  ['Профицит', 'Превышение доходов над расходами'],
  ['Суверенитет', 'Верховенство и независимость власти'],
  ['Правоспособность', 'Способность иметь права (с рождения)'],
  ['Дееспособность', 'Способность самому осуществлять права'],
  ['Эмансипация', 'Полная дееспособность с 16 лет (ст. 27 ГК РФ)'],
  ['Эмпатия', 'Сопереживание чувствам другого человека'],
  ['Компромисс', 'Решение спора через взаимные уступки'],
];

const ponyatiyaList = (otvety) => {
  const rows = [['Понятие', 'Краткое определение'], ...PONYATIYA.map(([t, d]) => [t, otvety ? d : ''])];
  const tb = tablica(14, 34, [48, 134], 15.2, rows, { shapka: 10, size: 3.9, levyy: [0, 1], cveta: (_, j) => (otvety && j === 1 ? OTV : null) });
  return [
    ...zagolovok(otvety ? 'Понятия и определения: ответы' : 'Понятия и определения', otvety ? '' : 'впиши определение своими словами, потом сверь с ответами'),
    ...tb.chasti,
    pole(14, tb.niz + 6, 182, 16, '#fff3c9', 0.35),
    levo(otvety ? 'Сравни смысл каждого определения со своей записью.' : 'Совет: в определении сначала назови общий род, потом главный признак.', 18, tb.niz + 15.5, 4.0, { zhirno: true }),
  ];
};

const naborTestobsh = nabor(
  'testy-po-obshchestvoznaniyu',
  [
    {
      id: 'chelovek-i-obshchestvo',
      n: 'Тест: человек и общество',
      alt: 'семь вопросов про личность, потребности и деятельность с ответами',
      t: 'Человек и общество: тест с ответами',
      listy: dva((o) => testList('Человек и общество', 'выбери один верный вариант из четырёх', V_CHEL, o)),
    },
    {
      id: 'ekonomika',
      n: 'Тест: экономика и рынок',
      alt: 'семь вопросов про спрос, предложение и факторы производства с ответами',
      t: 'Экономика и рынок: тест с ответами',
      listy: dva((o) => testList('Экономика и рынок', 'выбери один верный вариант из четырёх', V_EKO, o)),
    },
    {
      id: 'pravo',
      n: 'Тест: право и отрасли права',
      alt: 'семь вопросов по отраслям права и ответственности с ответами',
      t: 'Право и отрасли права: тест с ответами',
      listy: dva((o) => testList('Право и отрасли права', 'выбери один верный вариант из четырёх', V_PRAVO_1, o)),
    },
    {
      id: 'suzhdeniya',
      n: 'Суждения А и Б по обществознанию',
      alt: 'восемь пар суждений А и Б с разбором ответов',
      t: 'Суждения А и Б: 8 пар с разбором',
      listy: dva((o) => suzhList('Суждения А и Б', V_SUZH, o)),
    },
    {
      id: 'ponyatiya',
      n: 'Понятия и определения: таблица',
      alt: 'четырнадцать главных терминов обществознания для заполнения и лист ответов',
      t: 'Понятия и определения: 14 терминов',
      listy: dva(ponyatiyaList),
    },
  ],
  [0, 1, 2, '#1f5fae'],
  [
    'Тесты по обществознанию',
    '300 вопросов и 80 суждений',
    `<rect x="28" y="20" width="64" height="54" rx="4" fill="#fff3c9" stroke="#222" stroke-width="1.6"/>${text('А Б', 60, 42, 13, 'b')}${text('В Г', 60, 62, 13, 'b').replace('<text', '<text style="fill:#b30062"')}`,
  ],
);

export const NABORY = { testobsh: naborTestobsh };

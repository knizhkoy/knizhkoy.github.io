// Листы А4 для страниц «Тесты по литературному чтению 2, 3 и 4 класс».
import { KLASSY, sobratTest, tekstyKlassa, voprosyRazdela } from '../../site/js/engine/chtkl.js';
import { abzac, levo, liniya, listy, OTV, pole, T, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const BUKVY = ['А', 'Б', 'В', 'Г'];

const podpisi = () => [
  levo('Имя', 12, 34, 4.3),
  liniya(22, 35, 118, 35),
  levo('Дата', 128, 34, 4.3),
  liniya(140, 35, 196, 35),
];

// Универсальный лист из вопросов с вариантами А–Г в 2 ровных столбца (или в 1 столбец, если длинные).
const listVoprosov = (nazv, pod, voprosy, { otvety = false } = {}) => {
  const out = [...zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? 'Проверь свои ответы и прочитай короткие разборы' : pod)];
  if (!otvety) out.push(...podpisi());
  const verh = otvety ? 36 : 44;
  const dostupno = 278 - verh;
  const shag = dostupno / voprosy.length;

  voprosy.forEach((q, i) => {
    const y = verh + i * shag;
    const a = abzac(`${i + 1}. ${q.vopros}`, 12, y, 172, otvety ? 4.2 : 4.3, { zhirno: true, shag: 5.8 });
    out.push(...a.chasti);
    if (otvety) {
      const otvText = `${BUKVY[q.verno]}) ${q.otvety[q.verno]}. ${q.poyasnenie}`;
      const b = abzac(otvText, 16, a.niz + 0.8, 170, 4.2, { zhirno: false, c: OTV, shag: 5.6 });
      out.push(...b.chasti);
    } else {
      const maxLen = Math.max(...q.otvety.map((x) => x.length));
      const dlin = maxLen > 34;
      const qLines = Math.round((a.niz - y) / 5.8);
      const ny = a.niz + (qLines > 1 ? 0.6 : 1.2);
      const stepV = Math.max(4.4, Math.min(5.2, (y + shag - 6.0 - ny) / 3));
      if (dlin) {
        q.otvety.forEach((txt, k) => {
          const line = abzac(`${BUKVY[k]}) ${txt}`, 16, ny + k * stepV, 168, 4.2, { shag: 4.4 });
          out.push(...line.chasti);
        });
      } else {
        q.otvety.forEach((txt, k) => {
          const xx = k % 2 ? 105 : 16;
          const yy = ny + (k > 1 ? 5.8 : 0);
          out.push(levo(`${BUKVY[k]}) ${txt}`, xx, yy, 4.2));
        });
      }
    }
    if (i < voprosy.length - 1) {
      out.push(liniya(12, y + shag - 4.4, 196, y + shag - 4.4, 0.15, '#bbb'));
    }
  });
  // Нижняя строка, чтобы лист был аккуратно заполнен
  out.push(levo(otvety ? 'Оцени свою работу: отметь трудные вопросы и перечитай нужный рассказ.' : 'Обведи букву верного ответа в каждом задании.', 12, 281, 4.2, { c: '#555' }));
  return out;
};

// Лист с авторским текстом и 6 вопросами на понимание (и отдельный лист ответов).
const listTeksta = (klass, idx) => (otvety = false) => {
  const t = tekstyKlassa(klass)[idx];
  const nazv = `${t.nazv} (${klass} класс)`;
  if (otvety) {
    return listVoprosov(nazv, '', t.voprosy, { otvety: true });
  }
  const out = [...zagolovok(nazv, 'Прочитай текст внимательно и обведи верный ответ на каждый вопрос')];
  out.push(...podpisi());
  const txtSize = klass === 2 ? 4.4 : klass === 3 ? 4.2 : 4.2;
  const txtBox = abzac(t.tekst, 16, 44, 168, txtSize, { shag: klass === 2 ? 6.2 : klass === 3 ? 5.6 : 5.2 });
  const ramkaH = txtBox.niz - 44 + 6;
  out.push(pole(12, 39, 184, ramkaH, '#fffdf3', 0.35), ...txtBox.chasti);

  const startY = 39 + ramkaH + 7;
  const shag = (275 - startY) / t.voprosy.length;
  t.voprosy.forEach((q, i) => {
    const y = startY + i * shag;
    const a = abzac(`${i + 1}. ${q.vopros}`, 12, y, 172, 4.2, { zhirno: true, shag: 5.2 });
    out.push(...a.chasti);
    const dlin = Math.max(...q.otvety.map((x) => x.length)) > 30;
    const ny = a.niz + 0.8;
    if (dlin) {
      q.otvety.forEach((txt, k) => {
        out.push(levo(`${BUKVY[k]}) ${txt}`, 16, ny + k * 4.5, 4.2));
      });
    } else {
      q.otvety.forEach((txt, k) => {
        const xx = k % 2 ? 105 : 16;
        const yy = ny + (k > 1 ? 5.2 : 0);
        out.push(levo(`${BUKVY[k]}) ${txt}`, xx, yy, 4.2));
      });
    }
    if (i < t.voprosy.length - 1) out.push(liniya(12, y + shag - 4.0, 196, y + shag - 4.0, 0.15, '#bbb'));
  });
  out.push(levo('После ответа проверь себя по листу с разборами.', 12, 281, 4.2, { c: '#555' }));
  return out;
};

// Лист «Литературные термины»: короткая памятка сверху + 6 вопросов + лист ответов.
const listTerminov = (klass) => (otvety = false) => {
  const v = voprosyRazdela(klass, 'terminy').slice(0, 6);
  const nazv = `Литературные термины (${klass} класс)`;
  if (otvety) return listVoprosov(nazv, '', v, { otvety: true });
  const out = [...zagolovok(nazv, 'Запомни короткие определения и выполни задания ниже')];
  out.push(pole(12, 32, 184, 58, '#fff3c9', 0.35));
  const pam = klass === 2
    ? [
        'Рифма – созвучие концов строк в стихотворении.',
        'Олицетворение – неживому предмету дают действия живого существа.',
        'Сравнение – сопоставление предметов со словами «как», «словно».',
        'Басня – короткая поучительная история чаще всего в стихах.',
        'Мораль – главный совет или вывод в басне.',
      ]
    : klass === 3
      ? [
          'Эпитет – яркое художественное определение предмета.',
          'Олицетворение – оживление природы и предметов в речи.',
          'Сюжет – порядок событий: завязка, кульминация и развязка.',
          'Диалог – разговор двух или нескольких героев произведения.',
          'План – короткие пункты, которые помогают пересказать текст.',
        ]
      : [
          'Метафора – скрытое сравнение без слов «как», «словно».',
          'Гипербола – художественное преувеличение ради яркого образа.',
          'Композиция – порядок расположения частей произведения.',
          'Пейзаж – описание природы, портрет – описание героя.',
          'Эпос, лирика и драма – три основных рода литературы.',
        ];
  let py = 40;
  pam.forEach((s) => {
    const a = abzac(`• ${s}`, 16, py, 172, 4.3, { shag: 5.8 });
    out.push(...a.chasti);
    py = a.niz + 2.2;
  });

  const startY = 98;
  const shag = (275 - startY) / v.length;
  v.forEach((q, i) => {
    const y = startY + i * shag;
    const a = abzac(`${i + 1}. ${q.vopros}`, 12, y, 172, 4.3, { zhirno: true, shag: 5.6 });
    out.push(...a.chasti);
    const dlin = Math.max(...q.otvety.map((x) => x.length)) > 30;
    const ny = a.niz + 1.0;
    if (dlin) {
      q.otvety.forEach((txt, k) => {
        out.push(levo(`${BUKVY[k]}) ${txt}`, 16, ny + k * 4.8, 4.2));
      });
    } else {
      q.otvety.forEach((txt, k) => {
        const xx = k % 2 ? 105 : 16;
        const yy = ny + (k > 1 ? 5.8 : 0);
        out.push(levo(`${BUKVY[k]}) ${txt}`, xx, yy, 4.2));
      });
    }
    if (i < v.length - 1) out.push(liniya(12, y + shag - 4.2, 196, y + shag - 4.2, 0.15, '#bbb'));
  });
  out.push(levo('Выучи определения из рамки: они пригодятся в проверочной работе.', 12, 281, 4.2, { c: '#555' }));
  return out;
};

const sobratPodbor = (g, razdely, seed) => {
  const pool = [];
  for (const r of razdely) {
    const arr = voprosyRazdela(g, r);
    pool.push(arr[seed % arr.length], arr[(seed + 3) % arr.length]);
  }
  return pool.slice(0, 8).map((q, i) => ({ ...q, n: i + 1 }));
};

const znak = (g) => `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="42" font-size="11" font-weight="700" text-anchor="middle" fill="#222">ЧТЕНИЕ</text><text x="60" y="62" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">${g} класс</text>`;

const sdelatNabor = (g) => {
  const r1 = sobratPodbor(g, ['folklor', 'skazki', 'krylov', 'pushkin'], 0);
  const r2 = sobratPodbor(g, ['tolstoy', 'priroda', 'chehov', 'mamin'], 1);
  const r3 = sobratPodbor(g, ['kuprin', 'zhivotnye', 'deti', 'zarubezh'], 2);
  const iv1 = sobratTest(g, 'vse', 10, 11 + g * 3).slice(0, 8).map((q, i) => ({ ...q, n: i + 1 }));
  const iv2 = sobratTest(g, 'vse', 10, 47 + g * 5).slice(0, 8).map((q, i) => ({ ...q, n: i + 1 }));

  return nabor(`testy-po-chteniyu-${g}-klass`, [
    {
      id: 'razdely-1',
      n: `Чтение, ${g} класс: фольклор, сказки, Крылов и Пушкин`,
      alt: `восемь вопросов по четырём разделам для ${g} класса и лист ответов`,
      t: 'Фольклор, сказки, Крылов, Пушкин',
      listy: dva((o) => listVoprosov(`Фольклор, сказки, басни и Пушкин (${g} кл.)`, 'Обведи букву верного ответа в каждом вопросе', r1, { otvety: o })),
    },
    {
      id: 'razdely-2',
      n: `Чтение, ${g} класс: Толстой, поэты о природе, Чехов и Мамин-Сибиряк`,
      alt: `восемь вопросов по классикам и природе для ${g} класса и ответы`,
      t: 'Толстой, природа, Чехов, Мамин-Сибиряк',
      listy: dva((o) => listVoprosov(`Толстой, природа, Чехов и Мамин-Сибиряк (${g} кл.)`, 'Прочитай вопрос внимательно и выбери один верный ответ', r2, { otvety: o })),
    },
    {
      id: 'razdely-3',
      n: `Чтение, ${g} класс: Куприн, о животных, о детях и зарубежные сказки`,
      alt: `восемь вопросов для ${g} класса по рассказам и сказкам и ответы`,
      t: 'Куприн, животные, дети, сказки мира',
      listy: dva((o) => listVoprosov(`Куприн, животные, дети, сказки (${g} кл.)`, 'Отметь один правильный вариант в каждом задании', r3, { otvety: o })),
    },
    {
      id: 'tekst-1',
      n: `Чтение, ${g} класс: текст для понимания №1`,
      alt: `авторский текст и шесть вопросов для ${g} класса с ответами`,
      t: 'Текст для чтения №1 с вопросами',
      listy: dva(listTeksta(g, 0)),
    },
    {
      id: 'tekst-2',
      n: `Чтение, ${g} класс: текст для понимания №2`,
      alt: `второй авторский текст и шесть вопросов для ${g} класса с ответами`,
      t: 'Текст для чтения №2 с вопросами',
      listy: dva(listTeksta(g, 1)),
    },
    {
      id: 'terminy',
      n: `Чтение, ${g} класс: литературные термины`,
      alt: `памятка по терминам и шесть заданий для ${g} класса с ответами`,
      t: 'Памятка по терминам и задания',
      listy: dva(listTerminov(g)),
    },
    {
      id: 'itog-v1',
      n: `Итоговый тест по чтению, ${g} класс: вариант 1`,
      alt: `восемь итоговых вопросов для ${g} класса, вариант 1, и ответы`,
      t: 'Итоговая работа: вариант 1',
      listy: dva((o) => listVoprosov(`Итоговая работа (${g} класс, вариант 1)`, 'Выполни работу без подсказок и проверь себя по ответам', iv1, { otvety: o })),
    },
    {
      id: 'itog-v2',
      n: `Итоговый тест по чтению, ${g} класс: вариант 2`,
      alt: `восемь итоговых вопросов для ${g} класса, вариант 2, и ответы`,
      t: 'Итоговая работа: вариант 2',
      listy: dva((o) => listVoprosov(`Итоговая работа (${g} класс, вариант 2)`, 'Выполни второй вариант и сравни результаты', iv2, { otvety: o })),
    },
  ], [0, 3, 6, '#b30062'], [`Чтение ${g} кл.`, 'тесты и тексты', znak(g)]);
};

export const NABORY = Object.fromEntries(KLASSY.map((g) => [`chtkl${g}`, sdelatNabor(g)]));

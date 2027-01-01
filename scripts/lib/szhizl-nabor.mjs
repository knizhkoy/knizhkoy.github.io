// Набор печатных листов А4 для страницы «Сжатое изложение ОГЭ»: 15 файлов, 18 листов.
import {
  EXAM_2027,
  LISTENING_TIPS,
  RAZBOR,
  STUDY_PLAN,
  TEKSTY,
  TIPI_SZHATIYA,
  UPRAZHNENIYA,
  countWords,
  slovaSkl,
  splitParagraphs
} from '../../site/js/engine/szhizl.js';
import { OTV, T, abzac, levo, liniya, listy, pole, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

/** Лист и его пара: бланк и чистовик, задания и ответы. */
const dva = (f) => listy(() => f(false), () => f(true));

const X0 = 16;
const SHIR = 178;
const NIZ = 280;
const SER = '#444';

/** Печатает блоки сверху вниз; vse({ k }) строит лист при множителе шага k. Берём самый просторный шаг, при котором лист помещается. */
const vmestit = (nazv, vse, bolshe = 1.45, menshe = 1.08) => {
  for (let k = bolshe; k >= menshe - 0.001; k -= 0.01) {
    const { chasti, niz } = vse(k);
    if (niz <= NIZ) return chasti;
  }
  throw new Error(`${nazv}: лист не помещается, низ ${vse(menshe).niz.toFixed(0)}`);
};
/** Перо: копит части листа и помнит, где закончило. */
const pero = (nach, y, k) => {
  const chasti = [...nach];
  const q = {
    y,
    chasti,
    abz(t, size = 4.2, o = {}) {
      const x = o.x ?? X0;
      const a = abzac(t, x, q.y, SHIR - (x - X0) - (o.sprava ?? 0), size, { shag: size * k, ...(o.zhirno ? { zhirno: true } : {}), ...(o.c ? { c: o.c } : {}) });
      chasti.push(...a.chasti);
      q.y = a.niz + (o.posle ?? size * k * 0.25);
      return q;
    },
    zag(t, size = 4.7, c = OTV) {
      chasti.push(levo(t, X0, q.y, size, { zhirno: true, c }));
      q.y += size * k * 1.12;
      return q;
    },
    vniz(n) { q.y += n * k; return q; },
    /** Блок в рамке: fn печатает содержимое. */
    ramka(fn, fon = '#fffdf3') {
      const mesto = chasti.length;
      const verh = q.y;
      q.y += 6.2;
      fn();
      chasti.splice(mesto, 0, pole(X0, verh, SHIR, q.y - verh - 1.4, fon, 0.3));
      q.y += 2.4 * k;
      return q;
    },
    gotovo: () => ({ chasti, niz: q.y - 4.2 * k })
  };
  return q;
};

/** Текст для чтения вслух, микротемы и два образца на одном листе. */
const listTeksta = (t, num) => () => vmestit(t.id, (k) => {
  const q = pero(zagolovok(t.title, `Сжатое изложение ОГЭ · тренировочный текст ${num} · ${slovaSkl(countWords(t.text))}`), 34, k);
  q.zag('Текст для чтения вслух (два раза)');
  splitParagraphs(t.text).forEach((p) => q.abz(p));
  q.vniz(2).zag('Микротемы');
  t.microthemes.forEach((m) => q.abz(`${m.num}. ${m.summary}`, 4.2, { posle: 0.3 }));
  q.vniz(2.4).zag(`Короткий образец, ${slovaSkl(countWords(t.shortSample))}`);
  splitParagraphs(t.shortSample).forEach((p) => q.abz(p, 4.2, { posle: 0.6 }));
  q.vniz(2.2).zag(`Подробный образец, ${slovaSkl(countWords(t.fullSample))}`);
  splitParagraphs(t.fullSample).forEach((p) => q.abz(p, 4.2, { posle: 0.6 }));
  return q.gotovo();
});

/** Бланк: первый лист – черновик, второй – чистовик. */
const listBlanka = (chistovik) => {
  if (!chistovik) {
    const out = [...zagolovok('Сжатое изложение: черновик', 'Заметки на слух и план сжатия')];
    out.push(levo('Текст', X0, 36, 4.4), liniya(X0 + 14, 37, X0 + 110, 37), levo('Дата', X0 + 118, 36, 4.4), liniya(X0 + 130, 37, X0 + SHIR, 37));
    out.push(levo('1. Заметки во время чтения', X0, 48, 4.8, { zhirno: true, c: OTV }));
    ['Микротема 1', 'Микротема 2', 'Микротема 3'].forEach((n, i) => {
      const y = 52 + i * 42;
      out.push(pole(X0, y, SHIR, 39, '#fff', 0.35), levo(n, X0 + 3, y + 6, 4.2, { zhirno: true, c: SER }));
      for (let j = 0; j < 3; j++) out.push(liniya(X0 + 3, y + 15 + j * 9, X0 + SHIR - 3, y + 15 + j * 9, 0.22, '#8c99a6'));
    });
    const y0 = 192;
    out.push(levo('2. Как сжать каждую часть', X0, 186, 4.8, { zhirno: true, c: OTV }));
    out.push(pole(X0, y0, SHIR, 82, '#fff', 0.35), pole(X0, y0, SHIR, 10, '#ffe27a', 0.35));
    [['Исключить', 38], ['Обобщить', 90], ['Упростить', 146]].forEach(([n, x]) => out.push(T(n, X0 + x, y0 + 6.7, 4.3, { zhirno: true })));
    [12, 64, 118].forEach((x) => out.push(liniya(X0 + x, y0, X0 + x, y0 + 82)));
    [1, 2, 3].forEach((n) => {
      const y = y0 + 10 + (n - 1) * 24;
      if (n > 1) out.push(liniya(X0, y, X0 + SHIR, y));
      out.push(T(n, X0 + 6, y + 14, 5.4, { zhirno: true }));
    });
    return out;
  }
  const out = [...zagolovok('Сжатое изложение: чистовик', 'Каждую микротему начинайте с красной строки')];
  for (let y = 40; y <= 256; y += 9) out.push(liniya(X0, y, X0 + SHIR, y, 0.25, '#8c99a6'));
  out.push(levo('Слов (не менее 70):', X0, 272, 4.6, { zhirno: true }), liniya(X0 + 46, 273, X0 + 76, 273), levo('Абзацев (микротем 3):', X0 + 92, 272, 4.6, { zhirno: true }), liniya(X0 + 144, 273, X0 + SHIR, 273));
  return out;
};

const listPamyatka = () => vmestit('памятка', (k) => {
  const q = pero(zagolovok('Сжатое изложение: памятка', 'По демоверсии ОГЭ 2027 года (ФИПИ)'), 35, k);
  q.zag('Три приёма сжатия', 5);
  TIPI_SZHATIYA.forEach((x) => q.abz(`${x.name}. ${x.desc}`, 4.4));
  q.vniz(3).zag(`Критерии, до ${EXAM_2027.maxPointsIK} баллов`, 5);
  EXAM_2027.criteria.forEach((kr) => {
    q.abz(`${kr.code}. ${kr.name}`, 4.5, { zhirno: true, posle: 0.4 });
    kr.levels.forEach(([b, t]) => q.abz(`${b} – ${t}`, 4.3, { x: X0 + 4, posle: 0.5 }));
    q.vniz(1.4);
  });
  q.vniz(2).zag('Правила', 5);
  [
    'Текст прослушивается 2 раза. Пишите от того же лица, что и в исходном тексте.',
    'Объём – не менее 70 слов. Если слов меньше, за изложение ставят 0 баллов.',
    'Цифры не считают: «5 лет» – одно слово. «Всё-таки» – одно слово, «всё же» – два.',
    `Грамотность и факты оценивают вместе с сочинением: до ${EXAM_2027.maxPointsLiteracy} баллов, если в двух работах не менее ${EXAM_2027.minWordsBoth} слов.`,
    `На всю работу – ${EXAM_2027.durationLabel}. Разрешён орфографический словарь.`
  ].forEach((t) => q.abz(`• ${t}`, 4.4, { posle: 0.8 }));
  return q.gotovo();
}, 1.62);

const BUKVY = ['А', 'Б', 'В', 'Г'];
const listUprazhneniy = (nazv, zad) => (otvety) => vmestit(nazv, (k) => {
  const q = pero(zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? '' : 'Выберите вариант, в котором предложение сжато верно'), otvety ? 32 : 34, k);
  zad.forEach((u, i) => {
    if (otvety) {
      q.abz(`${i + 1}. ${BUKVY[u.correct]}) ${u.options[u.correct]}`, 4.3, { zhirno: true, c: OTV, posle: 0.4 });
      q.abz(u.explanation, 4.3, { x: X0 + 5, posle: 4 * k });
    } else {
      q.abz(`${i + 1}. ${u.source}`, 4.2, { zhirno: true, posle: 0.2 });
      u.options.forEach((o, j) => q.abz(`${BUKVY[j]}) ${o}`, 4.2, { x: X0 + 5, posle: 0 }));
      q.vniz(1.6);
    }
  });
  return q.gotovo();
}, 1.62);

const listKakZapisyvat = () => vmestit('как записывать', (k) => {
  const q = pero(zagolovok('Как записывать текст на слух', 'Что делать до, во время и после двух чтений'), 34, k);
  LISTENING_TIPS.forEach(([a, b, c], i) => q.ramka(() => {
    q.abz(`${i + 1}. ${a} – ${b}`, 4.7, { zhirno: true, x: X0 + 4, posle: 0.8 });
    q.abz(c, 4.6, { x: X0 + 4, sprava: 4, posle: 0 });
  }));
  q.vniz(4).zag('Попробуйте: три части для заметок', 5);
  const verh = q.y;
  for (let i = 0; i < 3; i++) {
    const y = verh + i * 27;
    q.chasti.push(pole(X0, y, SHIR, 25, '#fff', 0.35), levo(String(i + 1), X0 + 3, y + 8, 5, { zhirno: true, c: SER }), liniya(X0 + 12, y + 11, X0 + SHIR - 4, y + 11, 0.22, '#8c99a6'), liniya(X0 + 12, y + 20, X0 + SHIR - 4, y + 20, 0.22, '#8c99a6'));
  }
  return { chasti: q.chasti, niz: verh + 79 };
}, 1.6);

const listRazbor = () => vmestit('разбор', (k) => {
  const q = pero(zagolovok('Разбор изложения с ошибками', `Учебная работа по тексту «${RAZBOR.sourceTitle}»`), 35, k);
  q.zag(`С ошибками, ${slovaSkl(countWords(RAZBOR.badText))}`, 4.8, '#c4183c');
  q.vniz(-2).ramka(() => q.abz(RAZBOR.badText, 4.4, { x: X0 + 4, sprava: 4, posle: 0 }), '#fdecef');
  q.vniz(4).zag('Почему снижены баллы', 4.8);
  RAZBOR.issues.forEach(([kr, b, t]) => {
    q.abz(`${kr}: ${b}`, 4.4, { zhirno: true, posle: 0.2 });
    q.abz(t, 4.4, { posle: 1.8 * k });
  });
  q.vniz(3).zag(`После правки, ${slovaSkl(countWords(RAZBOR.goodText))}`, 4.8, '#1d7a37');
  q.vniz(-2).ramka(() => splitParagraphs(RAZBOR.goodText).forEach((p) => q.abz(p, 4.4, { x: X0 + 4, sprava: 4, posle: 0.8 })), '#e6f5ea');
  q.vniz(4).zag('Что изменилось', 4.8);
  RAZBOR.goodChanges.forEach((c) => q.abz(`• ${c}`, 4.4, { posle: 0.8 }));
  return q.gotovo();
}, 1.6);

const listSamoproverka = () => vmestit('самопроверка', (k) => {
  const q = pero(zagolovok('Самопроверка и план на 4 недели', 'Проверьте черновик, прежде чем переписывать начисто'), 36, k);
  [
    'Переданы все три микротемы, у каждой свой абзац.',
    'Нет событий, имён и выводов, которых не было в тексте.',
    'Каждая часть сжата: подробности исключены, перечисления обобщены, фразы упрощены.',
    'Мысли идут в том же порядке, предложения связаны между собой.',
    'Рассказ ведётся от того же лица, что и в исходном тексте.',
    'В работе не менее 70 слов (цифры не считаются).',
    'Орфография проверена по словарю, знаки препинания – по правилам.',
    'Почерк разборчивый, номер задания записан.'
  ].forEach((c) => {
    q.chasti.push(pole(X0, q.y - 4.2, 5.4, 5.4, '#fff', 0.4));
    q.abz(c, 4.6, { x: X0 + 9, posle: 2.6 * k });
  });
  q.vniz(4).zag('План на 4 недели', 5);
  STUDY_PLAN.forEach(([a, b, c]) => q.ramka(() => {
    q.abz(`${a}. ${b}`, 4.6, { zhirno: true, x: X0 + 4, posle: 0.6 });
    q.abz(c, 4.5, { x: X0 + 4, sprava: 4, posle: 0 });
  }));
  return q.gotovo();
}, 1.6);

const poPriemu = (...tipy) => UPRAZHNENIYA.filter((u) => tipy.includes(u.type));

const LISTY_SPISOK = [
  ...TEKSTY.slice(0, 8).map((t, i) => ({
    id: `tekst-${i + 1}`,
    n: `Изложение ОГЭ: «${t.title}»`,
    alt: `текст «${t.title}» для сжатого изложения, микротемы и два образца`,
    t: `Изложение ОГЭ: «${t.title}»`,
    listy: listy(listTeksta(t, i + 1))
  })),
  {
    id: 'blank-izlozheniya',
    n: 'Бланк сжатого изложения: черновик и чистовик',
    alt: 'бланк для сжатого изложения с местом для заметок и таблицей приёмов сжатия',
    t: 'Изложение ОГЭ: бланк, 2 листа',
    listy: dva(listBlanka)
  },
  {
    id: 'pamyatka-priemy',
    n: 'Памятка: приёмы сжатия и критерии ИК1–ИК3',
    alt: 'памятка по сжатому изложению: три приёма сжатия и критерии ОГЭ 2027 года',
    t: 'Изложение ОГЭ: памятка',
    listy: listy(listPamyatka)
  },
  {
    id: 'uprazhneniya-1',
    n: 'Упражнения: исключение и обобщение',
    alt: 'восемь упражнений на исключение и обобщение, ответы на втором листе',
    t: 'Приёмы сжатия: исключение и обобщение',
    listy: dva(listUprazhneniy('Исключение и обобщение', poPriemu('isklyuchenie', 'obobshchenie')))
  },
  {
    id: 'uprazhneniya-2',
    n: 'Упражнения: упрощение',
    alt: 'восемь упражнений на упрощение предложений, ответы на втором листе',
    t: 'Приёмы сжатия: упрощение',
    listy: dva(listUprazhneniy('Упрощение', poPriemu('uproshchenie')))
  },
  {
    id: 'kak-zapisyvat',
    n: 'Как записывать текст на слух',
    alt: 'шесть шагов записи текста на слух и место для заметок',
    t: 'Изложение ОГЭ: как записывать',
    listy: listy(listKakZapisyvat)
  },
  {
    id: 'razbor-oshibok',
    n: 'Разбор изложения с ошибками',
    alt: 'сжатое изложение с ошибками, разбор по критериям и исправленная работа',
    t: 'Изложение ОГЭ: разбор ошибок',
    listy: listy(listRazbor)
  },
  {
    id: 'samoproverka',
    n: 'Самопроверка и план на 4 недели',
    alt: 'список для самопроверки изложения и план подготовки на четыре недели',
    t: 'Изложение ОГЭ: самопроверка и план',
    listy: listy(listSamoproverka)
  }
];

const ikonka = '<rect x="28" y="20" width="64" height="58" rx="4" fill="#fffdf3" stroke="#222" stroke-width="2.5"/><path d="M38 36H82M38 48H82M38 60H66" stroke="#b30062" stroke-width="3" stroke-linecap="round"/><circle cx="76" cy="60" r="5" fill="#ffd200" stroke="#222" stroke-width="1.8"/>';

export const NABORY = {
  szhizl: nabor(
    'szhatoe-izlozhenie-oge',
    LISTY_SPISOK,
    [0, 8, 9, '#b30062'],
    ['Изложение ОГЭ', '9 класс · 18 листов', ikonka]
  )
};

// Печатные наборы А4 для страницы ВПР по русскому языку 6 класс (по описанию 2027 года).
import { abzac, levo, liniya, listy, OTV, pamyatka, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { abzacD } from './vpr-potok.mjs';
import { listyVarianta, naTy, zadanie } from './vpru-listy.mjs';
import { MAX_SCORE, SCALE, TASK_META, TOPIC_ADVICE, VARIANTS } from '../../site/js/engine/vpru6.js';

const SHIR = 172;
const X0 = 12;
const SER = '#777';

function drawLines(out, yStart, count, step = 7.4) {
  let y = yStart;
  for (let i = 0; i < count; i++) {
    out.push(liniya(X0 + 2, y + 4.5, X0 + SHIR, y + 4.5, 0.25, SER));
    y += step;
  }
  return y + 2;
}

function addBlock(out, y, title, body, opts = {}) {
  if (title) {
    const t = abzac(title, X0, y, SHIR, opts.tsize ?? 4.4, { zhirno: true, c: opts.tc ?? '#222' });
    out.push(...t.chasti);
    y = t.niz + 0.5;
  }
  for (const kus of naTy(body).split(/\n+/)) { // абзацы текста сохраняем: по ним считают микротемы
    const b = abzacD(`${opts.krasnaya ? '\u00a0\u00a0\u00a0\u00a0' : ''}${kus}`, X0, y, SHIR, opts.size ?? 4.2, { c: opts.c ?? '#222', shag: opts.shag ?? 5.9 });
    out.push(...b.chasti);
    y = b.niz;
  }
  return y;
}

function part1Page(v, otvety) {
  const out = [...zagolovok(
    otvety ? `ВПР 2027 · Вариант ${v.id} · Часть 1: ответы` : `ВПР 2027 · Вариант ${v.id} · Часть 1`,
    otvety ? `6 класс · ${v.tema}` : '6 класс · Русский язык · Задания 1–5 (45 минут)',
  )];
  let y = 34;

  if (!otvety) {
    y = addBlock(out, y, '1. Перепиши текст, раскрой скобки, вставь буквы и знаки препинания (9 баллов).', v.copyText, { size: 4.2, shag: 5.8 });
    y = drawLines(out, y + 1, 7, 7.2);
  } else {
    y = addBlock(out, y, '1. Образец верной записи (до 9 баллов: К1 – 4 б., К2 – 3 б., К3 – 2 б.):', v.copyClean, { size: 4.2, shag: 5.8, c: OTV });
    y += 4;
  }

  const t2b = otvety ? v.t2.sample : v.t2.prompt;
  y = addBlock(out, y + 1, otvety ? '2. Разборы (до 9 баллов, по 3 балла за критерий):' : '2. Выполни разборы слов из текста (9 баллов).', t2b, { size: 4.2, shag: 5.7, c: otvety ? OTV : '#222' });
  if (!otvety) y = drawLines(out, y + 1, 4, 7); else y += 4;

  const t3b = otvety ? v.t3.sample : v.t3.prompt;
  y = addBlock(out, y + 1, otvety ? '3. Фонетический анализ (до 2 баллов):' : '3. Фонетический анализ (2 балла).', t3b, { size: 4.2, shag: 5.7, c: otvety ? OTV : '#222' });
  if (!otvety) y = drawLines(out, y + 1, 3, 7); else y += 4;

  const t4b = otvety ? `Ответ: ${v.t4.answer}. ${v.t4.razbor}` : v.t4.prompt;
  y = addBlock(out, y + 1, otvety ? '4. Синтаксический анализ (1 балл):' : '4. Синтаксический анализ (1 балл).', t4b, { size: 4.2, shag: 5.7, c: otvety ? OTV : '#222' });
  if (!otvety) y = drawLines(out, y + 1, 1, 7.5); else y += 4;

  const wordsPlain = v.t5.words.map((w) => w.word).join(', ');
  const wordsAns = v.t5.words.map((w) => w.stress).join(', ');
  const t5b = otvety ? `Ответ: ${wordsAns}. (4 верных – 2 б., 2–3 – 1 б., 0–1 – 0 б.)` : `Поставь ударение в словах: ${wordsPlain}.`;
  y = addBlock(out, y + 1, otvety ? '5. Ударение (до 2 баллов):' : '5. Постановка ударения (2 балла).', t5b, { size: 4.2, shag: 5.7, c: otvety ? OTV : '#222' });
  if (!otvety) y = drawLines(out, y + 1, 1, 7.5);

  if (y < 252) {
    out.push(liniya(X0, 252, X0 + SHIR, 252, 0.25, '#bbb'));
    out.push(levo(otvety ? 'Сверь каждый критерий по описанию ВПР 2027 года.' : 'Заметки к части 1. После перерыва переходи к части 2.', X0, 263, 4.2, { c: '#444' }));
    out.push(liniya(X0, 272, X0 + SHIR, 272, 0.2, '#bbb'));
    out.push(liniya(X0, 280, X0 + SHIR, 280, 0.2, '#bbb'));
  }
  return out;
}

// Часть 1 для ученика: сколько нужно листов, чтобы хватило строчек на весь текст
const part1Listy = (v) => listyVarianta(6, v.id, [[
  zadanie({ n: 1, b: 9, uslovie: 'Перепиши текст, раскрой скобки, вставь пропущенные буквы и знаки препинания.', tekst: v.copyText, krupno: true, strok: 13 }),
  zadanie({ n: 2, b: 9, uslovie: 'Выполни разборы слов из текста.', tekst: naTy(v.t2.prompt), strok: 9 }),
  zadanie({ n: 3, b: 2, uslovie: v.t3.prompt, strok: 5 }), zadanie({ n: 4, b: 1, uslovie: v.t4.prompt, strok: 1 }),
  zadanie({ n: 5, b: 2, uslovie: 'Поставь ударение в словах.', tekst: v.t5.words.map((w) => w.word).join(',   ') }),
]]).map((l) => () => l);

function part2aPage(v) {
  const out = [...zagolovok(`ВПР 2027 · Вариант ${v.id} · Часть 2 (лист 1)`, '6 класс · Русский язык · Текст и задания 6–7')];
  let y = 34;
  y = addBlock(out, y, 'Прочитай текст и выполни задания 6–9.', v.readText, { size: 4.3, shag: 6.1, krasnaya: true });
  y += 6;
  y = addBlock(out, y, '6. План текста (3 балла).', v.t6.prompt, { size: 4.3, shag: 6.0 });
  y = drawLines(out, y + 2, 5, 7.6);
  y += 4;
  y = addBlock(out, y, '7. Вопрос по тексту (2 балла).', v.t7.prompt, { size: 4.3, shag: 6.0 });
  y = drawLines(out, y + 2, 4, 7.6);
  const fy = Math.min(Math.max(y + 4, 256), 266);
  out.push(liniya(X0, fy, X0 + SHIR, fy, 0.25, '#bbb'));
  out.push(levo('Переверни лист или перейди к следующему листу для заданий 8–11.', X0, fy + 11, 4.2, { c: '#444' }));
  return out;
}

function part2bPage(v) {
  const out = [...zagolovok(`ВПР 2027 · Вариант ${v.id} · Часть 2 (лист 2)`, '6 класс · Русский язык · Задания 8–11')];
  let y = 36;
  y = addBlock(out, y, '8. Лексический анализ и выразительность речи (3 балла).', v.t8.prompt, { size: 4.3, shag: 6.1 });
  y = drawLines(out, y + 2, 4, 7.2);
  y += 4;
  y = addBlock(out, y, '9. Функционально-смысловой тип речи (1 балл).', v.t9.prompt, { size: 4.3, shag: 6.0 });
  y = drawLines(out, y + 2, 2, 7.2);
  y += 4;
  y = addBlock(out, y, '10. Фразеологизм (4 балла).', v.t10.prompt, { size: 4.3, shag: 6.0 });
  y = drawLines(out, y + 2, 4, 7.2);
  y += 4;
  const t11q = v.t11.fields.map((f) => f.label).join('  ');
  y = addBlock(out, y, '11. Исправь ошибки в формах слов (2 балла).', t11q, { size: 4.3, shag: 6.0 });
  y = drawLines(out, y + 2, 2, 7.2);

  const footY = Math.min(Math.max(y + 4, 250), 260);
  out.push(liniya(X0, footY, X0 + SHIR, footY, 0.3, '#bbb'));
  out.push(levo('Проверь себя: все ли задания части 2 выполнены и записаны аккуратно.', X0, footY + 9, 4.2, { c: '#444' }));
  out.push(levo('Твой результат: ______ баллов из 38.   Отметка: ______.', X0, footY + 19, 4.5, { zhirno: true }));
  return out;
}

function part2AnswersPage(v) {
  const out = [...zagolovok(`ВПР 2027 · Вариант ${v.id} · Часть 2: ответы`, `6 класс · ${v.tema}`)];
  let y = 36;
  y = addBlock(out, y, '6. Микротемы и план (до 3 баллов):', v.t6.sample, { size: 4.3, shag: 6.0, c: OTV });
  y += 6;
  y = addBlock(out, y, '7. Ответ по тексту (до 2 баллов):', v.t7.sample, { size: 4.3, shag: 6.0, c: OTV });
  y += 6;
  y = addBlock(out, y, '8. Лексика и тропы (до 3 баллов):', v.t8.sample, { size: 4.3, shag: 6.0, c: OTV });
  y += 6;
  y = addBlock(out, y, '9. Тип речи (1 балл):', `Ответ: ${v.t9.answer}. ${v.t9.razbor}`, { size: 4.3, shag: 6.0, c: OTV });
  y += 6;
  y = addBlock(out, y, '10. Фразеологизм (до 4 баллов):', v.t10.sample, { size: 4.3, shag: 6.0, c: OTV });
  y += 6;
  const t11a = v.t11.fields.map((f, i) => `${i + 1}) ${f.answer} (${f.note})`).join(' ');
  y = addBlock(out, y, '11. Грамматические нормы (до 2 баллов):', t11a, { size: 4.3, shag: 6.0, c: OTV });

  out.push(liniya(X0, 250, X0 + SHIR, 250, 0.3, '#bbb'));
  out.push(levo(`Шкала перевода (максимум ${MAX_SCORE} б.):`, X0, 261, 4.4, { zhirno: true }));
  out.push(levo('0–18 баллов: «2»   ·   19–24 балла: «3»   ·   25–31 балл: «4»   ·   32–38 баллов: «5»', X0, 271, 4.3, { c: '#222' }));
  out.push(levo('Запиши набранные баллы в бланк «Мои баллы», чтобы увидеть темы для повторения.', X0, 280, 4.2, { c: '#444' }));
  return out;
}

function variantSet(v) {
  return {
    id: `variant-${v.id}`,
    n: `ВПР 2027 · Вариант ${v.id} и ответы`,
    t: `Вариант ${v.id} (и ответы)`,
    alt: `вариант ${v.id} ВПР по русскому языку 6 класс: две части и ответы А4`,
    listy: (listy(
      ...part1Listy(v),
      () => part2aPage(v),
      () => part2bPage(v),
      () => part1Page(v, true),
      () => part2AnswersPage(v),
    )),
  };
}

const blankBallov = (o) => {
  const out = [...zagolovok(o ? 'Бланк «Мои баллы»: образец' : 'Бланк «Мои баллы»', 'ВПР по русскому языку · 6 класс · 2027 год · максимум 38 баллов')];
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'Твои б.'],
    ...TASK_META.map((m) => [String(m.n), m.topic, String(m.points), o ? String(m.n === 5 ? 1 : m.points) : '']),
    ['Σ', 'Всего за работу', String(MAX_SCORE), o ? '37' : ''],
  ];
  const t = tablica(X0, 36, [12, 106, 24, 30], 13.5, rows, { size: 4.2, levyy: [1], shapka: 11, shs: 4.2, cveta: (_, j) => (o && j === 3 ? OTV : null) });
  out.push(...t.chasti);
  const scaleText = `Шкала отметок: 0–${SCALE[0]} «2» · ${SCALE[0] + 1}–${SCALE[1]} «3» · ${SCALE[1] + 1}–${SCALE[2]} «4» · ${SCALE[2] + 1}–${SCALE[3]} «5».`;
  const a = abzac(scaleText, X0, t.niz + 10, SHIR, 4.4, { zhirno: true });
  out.push(...a.chasti);
  const b = abzac(o ? 'В образце ученик набрал 37 баллов из 38 – это отметка «5». Отметь темы с потерями.' : 'После проверки запиши сюда баллы за каждое задание, посчитай сумму и найди свою отметку.', X0, a.niz + 6, SHIR, 4.2, { c: '#444' });
  out.push(...b.chasti);
  out.push(levo('Темы, которые нужно повторить:', X0, b.niz + 12, 4.4, { zhirno: true }));
  drawLines(out, b.niz + 16, 3, 8);
  return out;
};

const pamyatka6 = () => pamyatka('Памятка · ВПР 6 класс', [
  ['Устройство работы 2027', [
    '11 заданий, 2 части по 45 минут, все базового уровня, максимум 38 баллов.',
    'Шкала: 0–18 «2», 19–24 «3», 25–31 «4», 32–38 «5».',
  ]],
  ['Орфография (задание 1)', [
    'Корень -кас-/-кос-: а, если после корня есть суффикс -а-. Приставки пре- (очень / пере-) и при- (близость, действие).',
    'Пол- через дефис перед гласной, л и прописной буквой; полу- всегда слитно.',
    'Исключения н/нн: стеклянный, оловянный, деревянный, ветреный.',
  ]],
  ['Разборы и фонетика (задания 2–4)', [
    'Морфемы и способы: приставочный, суффиксальный, приставочно-суффиксальный, бессуффиксный, сложение.',
    'Е, ё, ю, я дают 2 звука в начале слова, после гласной и после ъ, ь.',
    'В словосочетании главное слово – то, от которого задают вопрос к зависимому.',
  ]],
  ['Ударение и нормы (задания 5, 11)', [
    'Запомни: звони́т, то́рты, балова́ть, краси́вее, щаве́ль, столя́р, катало́г, догово́р, свёкла, кварта́л, ба́нты.',
    'Собирательные числительные (двое, трое) не сочетаются с существительными женского рода. Правильно: две подруги, обоих учеников, обеих девочек.',
  ]],
  ['Текст и речь (задания 6–10)', [
    'Типы речи: повествование (события), описание (признаки), рассуждение (причины и вывод).',
    'Тропы: эпитет (образное определение), метафора (скрытое сравнение), олицетворение (свойства живого).',
    'Фразеологизм – устойчивый оборот; объясняй его смысл простыми словами и подбирай уместную ситуацию.',
  ]],
], { size: 5.4, verh: 34, niz: 280 });

const plan6 = () => {
  const out = [...zagolovok('План подготовки на 6 недель', 'ВПР по русскому языку · 6 класс · по 20–30 минут в день')];
  const weeks = [
    ['1 неделя', 'Списывание (№ 1): -кас-/-кос-, пре-/при-, н/нн, пол-/полу-.'],
    ['2 неделя', 'Разборы (№ 2): морфемный, словообразовательный, морфологический.'],
    ['3 неделя', 'Фонетика (№ 3), синтаксис (№ 4) и ударение (№ 5) каждый день.'],
    ['4 неделя', 'Текст (№ 6, 7, 9): микротемы, план, ответы по фактам, типы речи.'],
    ['5 неделя', 'Лексика и тропы (№ 8), фразеологизмы (№ 10), нормы (№ 11).'],
    ['6 неделя', 'Реши 2–3 полных варианта по 45 мин на часть, разбери ошибки.'],
  ];
  const t = tablica(X0, 36, [30, 142], 20, [['Неделя', 'Что повторить и потренировать'], ...weeks], { size: 4.3, levyy: [1], shapka: 11, shs: 4.3 });
  out.push(...t.chasti);
  let y = t.niz + 9;
  out.push(levo('Твои отметки о выполнении (ставь галочку после каждой недели):', X0, y, 4.4, { zhirno: true }));
  y += 10;
  for (let i = 1; i <= 6; i++) {
    out.push(levo(`[  ] Неделя ${i}: дата ______________, разобрано заданий: _____`, X0, y, 4.2));
    y += 9.5;
  }
  const advice = abzac(naTy(`Главный совет: ${TOPIC_ADVICE[1]}`), X0, Math.min(y + 4, 266), SHIR, 4.2, { c: '#444' });
  out.push(...advice.chasti);
  return out;
};

const LISTY = [
  variantSet(VARIANTS[0]),
  variantSet(VARIANTS[1]),
  variantSet(VARIANTS[2]),
  variantSet(VARIANTS[3]),
  {
    id: 'moi-bally',
    n: 'Бланк «Мои баллы»',
    t: 'Бланк «Мои баллы»',
    alt: 'бланк для записи баллов ВПР по русскому языку 6 класс с образцом А4',
    listy: (dva(blankBallov)),
  },
  {
    id: 'pamyatka',
    n: 'Памятка по всем темам ВПР 6 класса',
    t: 'Памятка правил',
    alt: 'памятка с правилами ВПР по русскому языку 6 класс А4',
    listy: (listy(pamyatka6)),
  },
  {
    id: 'plan-6-nedel',
    n: 'План подготовки на 6 недель',
    t: 'План на 6 недель',
    alt: 'план подготовки к ВПР по русскому языку 6 класс на 6 недель А4',
    listy: (listy(plan6)),
  },
];

export const NABORY = {
  vpru6: nabor(
    'vpr-po-russkomu-yazyku-6-klass',
    LISTY,
    [0, 5, 4, '#b30062'],
    ['ВПР 2027 · 6 класс', 'Русский язык · 11 заданий', '<rect x="28" y="20" width="64" height="54" rx="4" fill="#fff3c9" stroke="#222" stroke-width="2"/><text x="60" y="54" font-size="22" font-weight="700" text-anchor="middle" fill="#b30062">38</text>'],
  ),
};

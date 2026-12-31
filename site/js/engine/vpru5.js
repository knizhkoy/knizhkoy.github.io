// Движок ВПР по русскому языку 5 класс (по описанию ВПР 2027 года).
// Чистая логика без DOM: подсчёт баллов, проверка ответов с частичными баллами, сборка вариантов и план подготовки.
import { CHAST1, UDARENIYA } from './vpru5-slova.js';
import { CHAST2 } from './vpru5-teksty.js';

export const MAX_SCORE = 35;
export const SCALE = [17, 23, 29, 35]; // 0–17 «2», 18–23 «3», 24–29 «4», 30–35 «5»
export const VOWELS = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ';

export const TASKS_META = [
  { num: 1, part: 1, max: 9, kind: 'self', topic: 'Списывание текста (орфография и пунктуация)', short: 'Списывание 90–100 слов' },
  { num: 2, part: 1, max: 9, kind: 'self', topic: 'Языковые разборы (фонетический, морфологический, синтаксический)', short: 'Три разбора' },
  { num: 3, part: 1, max: 3, kind: 'self', topic: 'Простое и сложное предложение, грамматические основы', short: 'Основы и запятые' },
  { num: 4, part: 1, max: 2, kind: 'stress', topic: 'Орфоэпия: постановка ударения в словах', short: 'Ударение' },
  { num: 5, part: 2, max: 3, kind: 'self', topic: 'План прочитанного текста', short: 'План текста' },
  { num: 6, part: 2, max: 1, kind: 'auto', topic: 'Тема и главная мысль текста', short: 'Главная мысль' },
  { num: 7, part: 2, max: 2, kind: 'self', topic: 'Развёрнутый ответ на вопрос по тексту', short: 'Ответ по тексту' },
  { num: 8, part: 2, max: 2, kind: 'pair', topic: 'Лексическое значение слова, синонимы и антонимы', short: 'Значение и синоним' },
  { num: 9, part: 2, max: 3, kind: 'self', topic: 'Однозначные/многозначные слова, прямое/переносное значение', short: 'Значение и пример' },
  { num: 10, part: 2, max: 1, kind: 'auto', topic: 'Функционально-смысловой тип речи', short: 'Тип речи' },
];

export const PLAN_6_NEDEL = [
  'Неделя 1: повтори орфограммы в корне и окончаниях (№ 1), потренируйся аккуратно списывать тексты 90–100 слов.',
  'Неделя 2: отработай фонетический, морфологический и синтаксический разборы по школьному алгоритму (№ 2).',
  'Неделя 3: различай простые предложения с однородными членами и сложные предложения (№ 3), запомни ударения (№ 4).',
  'Неделя 4: учись делить текст на микротемы, составлять план (№ 5), находить главную мысль (№ 6) и отвечать на вопросы (№ 7).',
  'Неделя 5: тренируй лексическое значение, синонимы, антонимы, прямое и переносное значение (№ 8–9) и типы речи (№ 10).',
  'Неделя 6: реши два полных варианта на время (45 + 45 минут), выпиши частые ошибки и повтори только их.',
];

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const pointsLabel = (n) => {
  const a = Math.abs(Number(n) || 0) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return `${n} баллов`;
  if (b === 1) return `${n} балл`;
  if (b >= 2 && b <= 4) return `${n} балла`;
  return `${n} баллов`;
};

export const mark = (n, scale = SCALE) => {
  const val = Number(n);
  if (!Number.isInteger(val) || val < 0 || val > scale[3]) {
    throw new Error('Проверьте число баллов.');
  }
  return 2 + scale.findIndex((x) => val <= x);
};

export const total = (scores, tasks) =>
  tasks.reduce((sum, t, idx) => {
    const raw = Number(scores[idx]);
    const safe = Number.isFinite(raw) ? raw : 0;
    return sum + Math.max(0, Math.min(t.max, Math.round(safe)));
  }, 0);

export const normText = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'`.,!?;:()–\u2014-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const isVowel = (ch) => VOWELS.includes(ch);

export const markStress = (word, pos) => {
  if (pos < 0 || pos >= word.length) return word;
  return word.slice(0, pos + 1) + '\u0301' + word.slice(pos + 1);
};

export const countWords = (text) =>
  String(text ?? '')
    .replace(/\(\d+\)/g, ' ')
    .replace(/[«».,!?:;()–\u2014]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

export function buildTask(num, i1, i2, i4) {
  const c1 = CHAST1[i1 % CHAST1.length];
  const c2 = CHAST2[i2 % CHAST2.length];
  const ud = UDARENIYA[i4 % UDARENIYA.length];
  const meta = TASKS_META[num - 1];

  if (num === 1) {
    return {
      ...meta,
      id: '1',
      textTitle: c1.title,
      contextLabel: 'Текст для списывания (часть 1)',
      context: c1.gapped,
      prompt: 'Перепиши текст, раскрывая скобки и вставляя, где это необходимо, пропущенные буквы и знаки препинания.',
      hint: 'Вспомни безударные гласные в корне, непроизносимые согласные, предлоги, чередование гласных и запятые перед союзами «и», «а», «но», «поэтому» в сложных предложениях.',
      steps: '1) Прочитай весь текст целиком. 2) Объясни каждую скобку и орфограмму (проверяемую, непроверяемую или чередующуюся). 3) Проверь границы простых частей внутри сложного предложения и прямую речь. 4) Перечитай свой вариант слово в слово.',
      sample: c1.full,
      criteria: [
        { key: 'k1', label: 'К1. Орфография (0 ошибок – 4 б., 1 – 3 б., 2 – 2 б., 3 – 1 б., 4+ – 0 б.)', max: 4 },
        { key: 'k2', label: 'К2. Пунктуация (0 ошибок – 3 б., 1 – 2 б., 2 – 1 б., 3+ – 0 б.)', max: 3 },
        { key: 'k3', label: 'К3. Списывание без пропусков, искажений и описок (0 – 2 б., 1–2 – 1 б., 3+ – 0 б.)', max: 2 },
      ],
      note: `Орфограммы: ${c1.orthNote} Пунктуация: ${c1.punctNote}`,
    };
  }
  if (num === 2) {
    return {
      ...meta,
      id: '2',
      textTitle: c1.title,
      contextLabel: 'Опорный текст (часть 1)',
      context: c1.full,
      prompt: 'Выполни указанные виды языковых разборов по тексту задания 1.',
      fields: [
        { key: 'phon', label: `Фонетический разбор слова «${c1.t2.phonWord}»`, prompt: c1.t2.phonPrompt, rows: 3 },
        { key: 'morph', label: `Морфологический разбор слова «${c1.t2.morphWord}»`, prompt: c1.t2.morphPrompt, rows: 3 },
        { key: 'synt', label: 'Синтаксический разбор предложения', prompt: c1.t2.syntPrompt, rows: 3 },
      ],
      hint: 'В фонетическом разборе не путай буквы и звуки, мягкость и звонкость. В морфологическом – сначала назови часть речи и начальную форму. В синтаксическом – начни с грамматической основы.',
      steps: '1) Запиши транскрипцию, слоги и характеристику каждого звука. 2) Укажи постоянные и непостоянные признаки слова и его роль в предложении. 3) Подчеркни главные и второстепенные члены, дай характеристику предложения.',
      sample: `1) Фонетический: ${c1.t2.phonSample}\n2) Морфологический: ${c1.t2.morphSample}\n3) Синтаксический: ${c1.t2.syntSample}`,
      criteria: [
        { key: 'k1', label: 'Фонетический разбор выполнен верно', max: 3 },
        { key: 'k2', label: 'Морфологический разбор выполнен верно', max: 3 },
        { key: 'k3', label: 'Синтаксический и пунктуационный разбор выполнен верно', max: 3 },
      ],
    };
  }
  if (num === 3) {
    return {
      ...meta,
      id: '3',
      textTitle: c1.title,
      contextLabel: 'Предложение из текста',
      context: c1.t3.sent,
      prompt: c1.t3.prompt,
      fields: [
        { key: 'type', label: 'Вид предложения (простое или сложное)', rows: 1 },
        { key: 'bases', label: 'Грамматическая основа (основы)', rows: 1 },
        { key: 'punct', label: 'Объяснение знака препинания (или его отсутствия)', rows: 2 },
      ],
      hint: 'Посчитай, сколько в предложении пар «подлежащее + сказуемое», относящихся к разным предметам или лицам. Одна основа – простое, две и более – сложное.',
      steps: '1) Найди все подлежащие и сказуемые. 2) Определи количество основ. 3) Объясни, зачем стоит (или не стоит) запятая перед союзом.',
      sample: `Вид: ${c1.t3.type}. Основы: ${c1.t3.bases}. Пояснение: ${c1.t3.punctExplain}`,
      criteria: [
        { key: 'k1', label: 'Верно определён вид предложения (простое/сложное)', max: 1 },
        { key: 'k2', label: 'Верно выписаны все грамматические основы', max: 1 },
        { key: 'k3', label: 'Дано точное объяснение постановки/отсутствия знака препинания', max: 1 },
      ],
    };
  }
  if (num === 4) {
    return {
      ...meta,
      id: '4',
      prompt: 'Поставь знак ударения в каждом слове: нажми на ударную гласную букву.',
      words: ud,
      hint: 'Произнеси слово вслух так, как говорят по нормам литературного языка. В глаголах прошедшего времени женского рода (-ла) ударение часто падает на окончание.',
      steps: 'Отметь по одной ударной гласной в каждом из четырёх слов, затем нажми «Проверить». За 4 верных слова – 2 балла, за 3 – 1 балл, за 0–2 – 0 баллов.',
      sample: ud.map((x) => x.note).join('; '),
    };
  }
  if (num === 5) {
    return {
      ...meta,
      id: '5',
      textTitle: c2.title,
      contextLabel: 'Текст для чтения (часть 2)',
      context: c2.text,
      prompt: c2.t5.prompt,
      hint: c2.t5.hint,
      steps: c2.t5.steps,
      sample: c2.t5.sample,
      criteria: [
        { key: 'k1', label: 'Выделены все смысловые части (микротемы) текста', max: 2 },
        { key: 'k2', label: 'Пункты плана точны, не искажают смысл и не повторяются', max: 1 },
      ],
    };
  }
  if (num === 6) {
    return {
      ...meta,
      id: '6',
      textTitle: c2.title,
      contextLabel: 'Текст для чтения (часть 2)',
      context: c2.text,
      prompt: c2.t6.prompt,
      answer: c2.t6.answer,
      accept: c2.t6.accept,
      hint: c2.t6.hint,
      steps: c2.t6.steps,
      sample: `Ответ: предложение ${c2.t6.answer}.`,
    };
  }
  if (num === 7) {
    return {
      ...meta,
      id: '7',
      textTitle: c2.title,
      contextLabel: 'Текст для чтения (часть 2)',
      context: c2.text,
      prompt: c2.t7.prompt,
      hint: c2.t7.hint,
      steps: c2.t7.steps,
      sample: c2.t7.sample,
      criteria: [
        { key: 'k1', label: 'Дан точный и полный ответ по содержанию текста', max: 1 },
        { key: 'k2', label: 'Предложение построено грамотно, без речевых и фактических ошибок', max: 1 },
      ],
    };
  }
  if (num === 8) {
    return {
      ...meta,
      id: '8',
      textTitle: c2.title,
      contextLabel: 'Текст для чтения (часть 2)',
      context: c2.text,
      prompt: 'Выполни оба пункта задания по тексту.',
      fields: [
        { key: 'a', label: `Пункт А. ${c2.t8.promptA}`, rows: 1 },
        { key: 'b', label: `Пункт Б. ${c2.t8.promptB}`, rows: 1 },
      ],
      answerA: c2.t8.answerA,
      acceptA: c2.t8.acceptA,
      answerB: c2.t8.answerB,
      acceptB: c2.t8.acceptB,
      hint: c2.t8.hint,
      steps: c2.t8.steps,
      sample: `А: ${c2.t8.answerA} (возможны: ${c2.t8.acceptA.join(', ')}). Б: ${c2.t8.answerB} (возможны: ${c2.t8.acceptB.join(', ')}).`,
    };
  }
  if (num === 9) {
    return {
      ...meta,
      id: '9',
      textTitle: c2.title,
      contextLabel: 'Текст для чтения (часть 2)',
      context: c2.text,
      prompt: c2.t9.prompt,
      fields: [
        { key: 'kind', label: 'Прямое или переносное значение и пояснение', rows: 2 },
        { key: 'sent', label: 'Своё предложение со словом в другом значении', rows: 2 },
      ],
      hint: c2.t9.hint,
      steps: c2.t9.steps,
      sample: c2.t9.sample,
      criteria: [
        { key: 'k1', label: 'Верно определено значение (прямое или переносное)', max: 1 },
        { key: 'k2', label: 'Объяснён смысл выражения из текста', max: 1 },
        { key: 'k3', label: 'Составлено грамотное предложение с другим значением слова', max: 1 },
      ],
    };
  }
  return {
    ...meta,
    id: '10',
    textTitle: c2.title,
    contextLabel: 'Текст для чтения (часть 2)',
    context: c2.text,
    prompt: c2.t10.prompt,
    answer: c2.t10.answer,
    accept: c2.t10.accept,
    hint: c2.t10.hint,
    steps: c2.t10.steps,
    sample: `Ответ: ${c2.t10.answer}.`,
  };
}

export function buildVariant(i1, i2, i4, title) {
  const tasks = [];
  for (let n = 1; n <= 10; n++) {
    tasks.push(buildTask(n, i1, i2, i4));
  }
  return {
    id: `v-${i1 + 1}-${i2 + 1}-${i4 + 1}`,
    title: title || `Вариант ${i1 + 1}`,
    indices: [i1, i2, i4],
    part1Title: CHAST1[i1 % CHAST1.length].title,
    part2Title: CHAST2[i2 % CHAST2.length].title,
    tasks,
  };
}

export function getVariants(count = 8) {
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push(buildVariant(i, i, i, `Вариант ${i + 1}`));
  }
  return list;
}

export function randomVariant(rng = Math.random) {
  const r = (n) => Math.floor(rng() * n);
  const i1 = r(CHAST1.length);
  const i2 = r(CHAST2.length);
  const i4 = r(UDARENIYA.length);
  return buildVariant(i1, i2, i4, 'Собранный вариант');
}

export function getBankByNumber(num) {
  if (num >= 1 && num <= 3) return CHAST1.map((_, i) => buildTask(num, i, 0, 0));
  if (num === 4) return UDARENIYA.map((_, i) => buildTask(4, 0, 0, i));
  return CHAST2.map((_, i) => buildTask(num, 0, i, 0));
}

export function checkTask(task, value) {
  if (task.kind === 'stress') {
    const picks = Array.isArray(value) ? value : [];
    let right = 0;
    const perWord = task.words.map((w, idx) => {
      const ok = Number(picks[idx]) === w.pos;
      if (ok) right++;
      return { word: w.w, picked: picks[idx], expected: w.pos, ok, note: w.note };
    });
    const score = right === 4 ? 2 : right === 3 ? 1 : 0;
    return { score, max: task.max, right, total: task.words.length, perWord };
  }

  if (task.kind === 'pair') {
    const a = normText(value?.a ?? '');
    const b = normText(value?.b ?? '');
    const okA = task.acceptA.some((x) => normText(x) === a);
    const okB = task.acceptB.some((x) => normText(x) === b);
    return { score: (okA ? 1 : 0) + (okB ? 1 : 0), max: task.max, okA, okB };
  }

  if (task.kind === 'auto') {
    const v = normText(value);
    const ok = v.length > 0 && task.accept.some((x) => {
      const nx = normText(x);
      return v === nx || (task.num === 6 && v === `предложение ${nx}`);
    });
    return { score: ok ? task.max : 0, max: task.max, ok };
  }

  // Развёрнутые задания с самооценкой по критериям
  if (value && typeof value === 'object' && task.criteria) {
    let score = 0;
    for (const c of task.criteria) {
      const v = Number(value[c.key] ?? 0);
      score += Number.isFinite(v) ? Math.max(0, Math.min(c.max, Math.round(v))) : 0;
    }
    return { score: Math.min(task.max, score), max: task.max, self: true };
  }
  const raw = Number(value ?? 0);
  return { score: Math.max(0, Math.min(task.max, Number.isFinite(raw) ? Math.round(raw) : 0)), max: task.max, self: true };
}

export function buildStudyPlan(weakNums, examDateStr, today = new Date()) {
  const cleanNums = [...new Set((weakNums || []).map(Number).filter((n) => n >= 1 && n <= 10))].sort((a, b) => a - b);
  const topics = cleanNums.length ? cleanNums : [1, 2, 3, 4, 5, 8];
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(String(examDateStr || ''))
    ? new Date(`${examDateStr}T12:00:00`)
    : null;
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0, 0);
  let daysLeft = 14;
  if (parsed && !Number.isNaN(parsed.getTime())) {
    daysLeft = Math.round((parsed.getTime() - base.getTime()) / 86400000);
  }
  if (daysLeft < 1) {
    return {
      daysLeft: Math.max(0, daysLeft),
      summary: daysLeft === 0 ? 'Работа сегодня – повтори главные правила без перегрузки.' : 'Дата уже прошла – выбери будущую дату работы.',
      days: [{ day: 1, date: formatRuDate(base), topic: 'Спокойное повторение памяток и одного задания на ударение (№ 4).' }],
    };
  }
  const count = Math.min(daysLeft, 14);
  const days = [];
  for (let d = 0; d < count; d++) {
    const dt = new Date(base.getTime() + d * 86400000);
    const num = topics[d % topics.length];
    const meta = TASKS_META[num - 1];
    days.push({
      day: d + 1,
      date: formatRuDate(dt),
      num,
      topic: d === count - 1
        ? 'Лёгкое повторение: просмотри свои заметки и выспись перед работой.'
        : `Задание № ${num} (${meta.short}): ${meta.topic}.`,
    });
  }
  return {
    daysLeft,
    summary: `До работы осталось ${daysLeft} ${daysWord(daysLeft)}. Ниже план на ближайшие ${count} ${daysWord(count)} по выбранным темам.`,
    days,
  };
}

export function formatRuDate(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

function daysWord(n) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return 'дней';
  if (b === 1) return 'день';
  if (b >= 2 && b <= 4) return 'дня';
  return 'дней';
}

export const BANK_COUNTS = {
  chast1: CHAST1.length,
  chast2: CHAST2.length,
  udareniya: UDARENIYA.length,
};

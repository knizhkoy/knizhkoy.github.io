// Движок страницы «ВПР по русскому языку 7 класс 2027».
// Устройство строго по официальному описанию 2027 года: 13 заданий, 35 баллов, 2 части по 45 мин.
// Совместим с Safari 15 (без ретроспективных проверок, structuredClone и \b на кириллице).

import { SPIS_TEKSTY, CHT_TEKSTY } from './vpru7-teksty.js';
import { BANKS } from './vpru7-slova.js';

export const MAX_BALLOV = 35;
export const SHKALA = [16, 22, 29, 35]; // 0–16 «2», 17–22 «3», 23–29 «4», 30–35 «5»
export const VREMYA_CHAST = 45;
export const VREMYA_VSEGO = 90;
export const VOWELS = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ';

export const SPEC = [
  { num: 1, part: 1, points: 9, mode: 'self', short: 'Списывание текста', topic: 'Орфография, пунктуация, списывание текста (110–120 слов)', tip: 'Переписывайте по предложениям, проверяйте причастия, деепричастия и производные предлоги.' },
  { num: 2, part: 1, points: 3, mode: 'self', short: 'Морфологический анализ', topic: 'Морфологический анализ причастий, деепричастий, наречий, предлогов, союзов, частиц', tip: 'Выпишите постоянные и непостоянные признаки и укажите роль слова в предложении.' },
  { num: 3, part: 1, points: 2, mode: 'fields', short: 'Производные предлоги', topic: 'Производные предлоги и их правописание', tip: 'Повторите пары: в течение / в течении, вследствие / в следствие, несмотря на / не смотря.' },
  { num: 4, part: 1, points: 2, mode: 'fields', short: 'Союзы и правописание', topic: 'Союзы, разряды и правописание', tip: 'Тренируйте проверку слитного и раздельного написания: чтобы, тоже, также, зато, притом, причём.' },
  { num: 5, part: 1, points: 2, mode: 'self', short: 'Знаки при оборотах', topic: 'Пунктуационный анализ (причастный, деепричастный обороты)', tip: 'Всегда находите определяемое слово для причастного оборота и глагол-сказуемое для деепричастного.' },
  { num: 6, part: 1, points: 1, mode: 'stress', short: 'Ударение в словах', topic: 'Постановка ударения в причастиях, деепричастиях, наречиях', tip: 'Проговаривайте вслух трудные формы из словарика ударений: по пять слов в день.' },
  { num: 7, part: 1, points: 2, mode: 'self', short: 'Грамматические нормы', topic: 'Грамматические нормы с оборотами и предлогами', tip: 'Повторите падежи с предлогами «благодаря», «согласно», «вопреки», «по» и связь деепричастия с подлежащим.' },
  { num: 8, part: 2, points: 2, mode: 'self', short: 'Тема и главная мысль', topic: 'Понимание текста: тема и главная мысль', tip: 'Формулируйте тему кратко («о чём»), а главную мысль – полным предложением («что хотел сказать автор»).' },
  { num: 9, part: 2, points: 2, mode: 'digits', short: 'Главная и второстепенная информация', topic: 'Фактическая, главная и второстепенная информация текста', tip: 'Сверяйте каждое утверждение с текстом и следите за словами-ловушками «только», «всегда», «никогда».' },
  { num: 10, part: 2, points: 1, mode: 'word', short: 'Лексический анализ', topic: 'Лексическое значение слова по контексту', tip: 'Подставляйте синоним прямо в предложение и проверяйте, сохранился ли смысл.' },
  { num: 11, part: 2, points: 2, mode: 'digits', short: 'Задача автора', topic: 'Публицистический стиль и задача автора', tip: 'Выделяйте основную цель автора: убедить, объяснить, призвать задуматься.' },
  { num: 12, part: 2, points: 2, mode: 'fields', short: 'Средства выразительности', topic: 'Языковые средства выразительности в тексте', tip: 'Различайте эпитет, метафору, сравнение и олицетворение на примерах из текста.' },
  { num: 13, part: 2, points: 5, mode: 'self', short: 'Развёрнутый ответ', topic: 'Собственное высказывание с опорой на текст', tip: 'Пишите по схеме: тезис (позиция) – пример/аргумент из текста – краткий вывод.' },
];

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const countWords = (text) =>
  String(text ?? '')
    .replace(/[–\u2014«»().,:;!?"']/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

export const normText = (s) =>
  String(s ?? '')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'.,;:!?()–\u2014]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const normDigits = (s) => {
  const digits = String(s ?? '').match(/[1-9]/g) || [];
  const uniq = Array.from(new Set(digits)).sort();
  return uniq.join('');
};

export function pointsLabel(n) {
  const a = Math.abs(Number(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return `${n} баллов`;
  if (b === 1) return `${n} балл`;
  if (b >= 2 && b <= 4) return `${n} балла`;
  return `${n} баллов`;
}

export function mark(score, scale = SHKALA) {
  const n = Number(score);
  if (!Number.isInteger(n) || n < 0 || n > scale[3]) {
    throw new Error(`Проверьте число баллов (от 0 до ${scale[3]}).`);
  }
  const idx = scale.findIndex((x) => n <= x);
  return 2 + idx;
}

export function total(scores, tasks) {
  return tasks.reduce((sum, t, i) => {
    const val = Math.max(0, Math.min(t.points, Number(scores[i]) || 0));
    return sum + val;
  }, 0);
}

/** Проверка одного ответа (автоматические задания № 3, 4, 6, 9, 10, 11, 12). */
export function checkTask(task, userValue) {
  const max = task.points;
  if (task.mode === 'digits') {
    const gotStr = normDigits(Array.isArray(userValue) ? userValue.join('') : userValue);
    const wantStr = normDigits(task.answer);
    const got = new Set(gotStr.split('').filter(Boolean));
    const want = new Set(wantStr.split('').filter(Boolean));
    let errors = 0;
    for (const x of got) if (!want.has(x)) errors++;
    for (const x of want) if (!got.has(x)) errors++;
    if (!gotStr.length && wantStr.length) errors = want.size;
    const score = errors === 0 ? max : errors === 1 ? Math.max(0, max - 1) : 0;
    return {
      score,
      max,
      ok: score === max,
      errors,
      message:
        score === max
          ? 'Верно!'
          : score === 1
            ? `Частично верно: 1 ошибка (лишняя или пропущенная цифра). Ваш ответ: ${gotStr || 'пусто'}, верный: ${wantStr}.`
            : `Пока неверно. Ваш ответ: ${gotStr || 'пусто'}, верный: ${wantStr}.`,
    };
  }

  if (task.mode === 'fields') {
    const vals = Array.isArray(userValue) ? userValue : [String(userValue ?? '')];
    let score = 0;
    const parts = [];
    task.fields.forEach((_, i) => {
      const got = normText(vals[i] ?? '');
      const allowed = (task.accept?.[i] || [task.answers[i]]).map(normText);
      const hit = got !== '' && allowed.includes(got);
      if (hit) score += 1;
      parts.push({ index: i, ok: hit, expected: task.answers[i] });
    });
    const clamped = Math.min(max, score);
    return {
      score: clamped,
      max,
      ok: clamped === max,
      parts,
      message:
        clamped === max
          ? 'Оба пункта верны!'
          : clamped > 0
            ? `Верно ${clamped} из ${max}. Сверьте второй пункт с разбором.`
            : 'Оба пункта пока не совпали. Посмотрите разбор ниже.',
    };
  }

  if (task.mode === 'word') {
    const got = normText(Array.isArray(userValue) ? userValue[0] : userValue);
    if (!got) {
      return { score: 0, max, ok: false, message: 'Впишите синоним или краткое значение слова.' };
    }
    const allowed = (task.accept || [task.answer]).map(normText);
    const gotWords = got.split(' ');
    const hit = allowed.some((a) => {
      if (got === a) return true;
      const aWords = a.split(' ');
      if (aWords.length === 1) return gotWords.includes(a);
      return got.includes(a) || (gotWords.length >= 2 && a.includes(got));
    });
    return {
      score: hit ? max : 0,
      max,
      ok: hit,
      message: hit
        ? 'Верно! Значение передано точно.'
        : `Ответ не совпал с ключом. Ожидаемое значение: «${task.answer}».`,
    };
  }

  if (task.mode === 'stress') {
    const picks = Array.isArray(userValue) ? userValue.map((x) => (x === '' || x === null || x === undefined ? -1 : Number(x))) : [];
    const results = task.words.map((w, i) => picks[i] === w.stress);
    const rightCount = results.filter(Boolean).length;
    const allOk = rightCount === task.words.length;
    return {
      score: allOk ? max : 0,
      max,
      ok: allOk,
      results,
      rightCount,
      message: allOk
        ? 'Все ударения расставлены верно!'
        : `Верно ${rightCount} из ${task.words.length} слов. Для балла в № 6 нужны все слова без ошибок.`,
    };
  }

  return { score: 0, max, ok: false, message: 'Сверьте ответ с образцом и выставьте баллы по критериям.' };
}

/** Оформление слова со знаком ударения (заглавной ударной гласной) для разбора. */
export function formatStressWord(wordObj) {
  return [...wordObj.word]
    .map((ch, idx) => (idx === wordObj.stress ? ch.toUpperCase() : ch))
    .join('');
}

function hydrateTask(num, idx) {
  const spec = SPEC[num - 1];
  const bank = BANKS[num];
  const item = bank[idx % bank.length];
  return { ...item, num, part: spec.part, mode: spec.mode, short: spec.short, topic: spec.topic, tip: spec.tip, bankIndex: idx % bank.length };
}

/** 8 готовых вариантов без пересечений по текстам (№ 1–2 и № 8–13) и по заданиям № 3–7. */
export function getVariant(index = 0) {
  const v = ((Number(index) || 0) % 8 + 8) % 8;
  const tasks = SPEC.map((s) => hydrateTask(s.num, v));
  return {
    id: `v${v + 1}`,
    title: `Вариант ${v + 1}`,
    spisText: SPIS_TEKSTY[v],
    readText: CHT_TEKSTY[v],
    tasks,
    max: MAX_BALLOV,
    scale: SHKALA,
  };
}

export function getAllVariants() {
  return Array.from({ length: 8 }, (_, i) => getVariant(i));
}

/** Детерминированный генератор (LCG) для сборки новых вариантов без повторов. */
function makeRng(seed) {
  let s = (Number(seed) || 1) >>> 0;
  return (n) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s % n;
  };
}

export function buildRandomVariant(seed = Date.now()) {
  const rnd = makeRng(seed);
  const spisIdx = rnd(SPIS_TEKSTY.length);
  const readIdx = rnd(CHT_TEKSTY.length);
  const tasks = SPEC.map((s) => {
    if (s.num === 1 || s.num === 2) return hydrateTask(s.num, spisIdx);
    if (s.num >= 8) return hydrateTask(s.num, readIdx);
    return hydrateTask(s.num, rnd(BANKS[s.num].length));
  });
  return {
    id: `rnd-${Math.abs(Number(seed) || 1)}`,
    title: `Собранный вариант № ${Math.abs(Number(seed) || 1) % 10000}`,
    spisText: SPIS_TEKSTY[spisIdx],
    readText: CHT_TEKSTY[readIdx],
    tasks,
    max: MAX_BALLOV,
    scale: SHKALA,
  };
}

export function getTasksByNum(num) {
  const n = Number(num);
  if (!BANKS[n]) return [];
  return BANKS[n].map((_, i) => hydrateTask(n, i));
}

/** План повторения по выбранным номерам с ошибками и дате работы. */
export function getRecommendations(weakNums = [], targetDateStr = '') {
  const unique = Array.from(new Set(weakNums.map(Number).filter((x) => x >= 1 && x <= 13))).sort((a, b) => a - b);
  const topics = unique.map((n) => SPEC[n - 1]);
  let days = 14;
  if (targetDateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(targetDateStr + 'T00:00:00');
    if (!Number.isNaN(target.getTime())) {
      const diff = Math.ceil((target.getTime() - today.getTime()) / 86400000);
      if (diff >= 1 && diff <= 180) days = diff;
    }
  }
  const plan = [];
  if (topics.length) {
    const totalDays = Math.min(days, Math.max(topics.length, 7));
    for (let d = 1; d <= totalDays; d++) {
      const item = topics[(d - 1) % topics.length];
      plan.push({
        day: d,
        num: item.num,
        title: `Задание ${item.num}: ${item.short}`,
        action: item.tip,
      });
    }
  }
  return { days, topics, plan };
}

export { SPIS_TEKSTY, CHT_TEKSTY, BANKS };

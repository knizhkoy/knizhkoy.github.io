// Движок страницы ВПР по русскому языку для 6 класса (по описанию 2027 года).
import { MAX_SCORE, PARTS, SCALE, TASK_META, TOPIC_ADVICE, VARIANTS_1_4 } from './vpru6-slova.js';
import { EXTRA_TASKS, VARIANTS_5_8 } from './vpru6-slova2.js';

export { MAX_SCORE, PARTS, SCALE, TASK_META, TOPIC_ADVICE };
export const VARIANTS = [...VARIANTS_1_4, ...VARIANTS_5_8];
export const VOWELS = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ';

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const norm = (s) => String(s ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/[,;]+/g, ' ')
  .replace(/[.!?«»"()]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

export const wordCount = (s) => String(s ?? '')
  .replace(/[–\u2014.,!?;:()«»"]/g, ' ')
  .trim()
  .split(/\s+/)
  .filter(Boolean).length;

export function mark(n) {
  const x = Number(n);
  if (!Number.isInteger(x) || x < 0 || x > MAX_SCORE) {
    throw new Error('Проверьте число баллов (от 0 до 38).');
  }
  return 2 + SCALE.findIndex((limit) => x <= limit);
}

export const pointsLabel = (n) => {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return `${n} баллов`;
  if (b === 1) return `${n} балл`;
  if (b >= 2 && b <= 4) return `${n} балла`;
  return `${n} баллов`;
};

export const total = (scores) => TASK_META.reduce((sum, meta, i) => {
  const raw = Number(scores[i]);
  const safe = Number.isFinite(raw) ? raw : 0;
  return sum + Math.max(0, Math.min(meta.points, Math.round(safe)));
}, 0);

export function checkShort(task, value) {
  const given = norm(value);
  if (!given) return { score: 0, max: task.points, ok: false };
  const accepted = (task.accept ?? [task.answer]).map(norm);
  const ok = accepted.includes(given);
  return { score: ok ? task.points : 0, max: task.points, ok };
}

export function checkMulti(task, values) {
  const fields = task.fields ?? [];
  const arr = Array.isArray(values) ? values : String(values ?? '').split('\n');
  let score = 0;
  const details = fields.map((f, i) => {
    const given = norm(arr[i] ?? '');
    const accepted = (f.accept ?? [f.answer]).map(norm);
    const ok = !!given && accepted.includes(given);
    if (ok) score += 1;
    return { ok, answer: f.answer, note: f.note };
  });
  return { score: Math.min(task.points, score), max: task.points, details };
}

export function checkStress(task, selectedIndices) {
  const words = task.words ?? [];
  const arr = Array.isArray(selectedIndices) ? selectedIndices : [];
  let right = 0;
  const details = words.map((w, i) => {
    const ok = Number(arr[i]) === w.vowelIndex;
    if (ok) right += 1;
    return { ok, stress: w.stress, note: w.note };
  });
  // Официально 2 балла за задание 5: 4 верных -> 2 б., 2–3 верных -> 1 б., 0–1 -> 0 б.
  const score = right === words.length ? 2 : right >= 2 ? 1 : 0;
  return { score, max: task.points, right, total: words.length, details };
}

export function checkTask(task, value) {
  if (task.kind === 'short') return checkShort(task, value);
  if (task.kind === 'multi') return checkMulti(task, value);
  if (task.kind === 'stress') return checkStress(task, value);
  return { score: 0, max: task.points, manual: true };
}

export function buildVariantTasks(v) {
  return [
    {
      n: 1, part: 1, points: 9, kind: 'open', topic: TASK_META[0].topic,
      prompt: 'Перепишите текст, раскрывая скобки, вставляя, где это необходимо, пропущенные буквы и знаки препинания.',
      text: v.copyText,
      sample: v.copyClean,
      hint: 'Сначала прочитайте весь текст целиком. Проверьте приставки пре-/при-, чередование -кас-/-кос-, н и нн в прилагательных, слитное и дефисное написание пол-/полу-, не со словами.',
      criteria: [
        { label: 'К1. Соблюдение орфографических норм', max: 4 },
        { label: 'К2. Соблюдение пунктуационных норм', max: 3 },
        { label: 'К3. Списывание без пропусков, замен и искажений', max: 2 },
      ],
    },
    { n: 2, part: 1, points: 9, kind: 'open', topic: TASK_META[1].topic, ...v.t2,
      criteriaList: [
        { label: 'К1. Морфемный и словообразовательный разбор', max: 3 },
        { label: 'К2. Морфологический разбор первого слова', max: 3 },
        { label: 'К3. Морфологический разбор второго слова', max: 3 },
      ],
    },
    { n: 3, part: 1, points: 2, kind: 'open', topic: TASK_META[2].topic, ...v.t3,
      criteriaList: [{ label: 'Фонетический анализ слова', max: 2 }],
    },
    { n: 4, part: 1, points: 1, kind: 'short', topic: TASK_META[3].topic, ...v.t4 },
    { n: 5, part: 1, points: 2, kind: 'stress', topic: TASK_META[4].topic, ...v.t5 },
    { n: 6, part: 2, points: 3, kind: 'open', topic: TASK_META[5].topic, ...v.t6,
      criteriaList: [
        { label: 'Количество микротем (абзацев)', max: 1 },
        { label: 'Точность и логичность плана', max: 2 },
      ],
    },
    { n: 7, part: 2, points: 2, kind: 'open', topic: TASK_META[6].topic, ...v.t7,
      criteriaList: [{ label: 'Полнота и точность ответа по тексту', max: 2 }],
    },
    { n: 8, part: 2, points: 3, kind: 'open', topic: TASK_META[7].topic, ...v.t8,
      criteriaList: [
        { label: 'Лексический анализ слова', max: 1 },
        { label: 'Средство выразительности и его роль', max: 2 },
      ],
    },
    { n: 9, part: 2, points: 1, kind: 'short', topic: TASK_META[8].topic, ...v.t9 },
    { n: 10, part: 2, points: 4, kind: 'open', topic: TASK_META[9].topic, ...v.t10,
      criteriaList: [
        { label: 'Фразеологизм и объяснение значения', max: 2 },
        { label: 'Ситуация употребления', max: 2 },
      ],
    },
    { n: 11, part: 2, points: 2, kind: 'multi', topic: TASK_META[10].topic, ...v.t11 },
  ];
}

// Простой детерминированный генератор (для тестов и повторяемых вариантов).
function lcg(seed) {
  let s = Math.abs(Math.floor(seed)) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function randomVariant(seed = Date.now()) {
  const rnd = lcg(seed);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const vCopy = pick(VARIANTS);
  const vRead = pick(VARIANTS);
  const v5 = pick(VARIANTS);
  const v10 = pick(VARIANTS);
  const v11 = pick(VARIANTS);
  const base = {
    id: `gen-${seed}`,
    tema: `${vCopy.tema} / ${vRead.tema}`,
    copyText: vCopy.copyText,
    copyClean: vCopy.copyClean,
    readText: vRead.readText,
    t2: vCopy.t2,
    t3: vCopy.t3,
    t4: vCopy.t4,
    t5: v5.t5,
    t6: vRead.t6,
    t7: vRead.t7,
    t8: vRead.t8,
    t9: vRead.t9,
    t10: v10.t10,
    t11: v11.t11,
  };
  return { ...base, tasks: buildVariantTasks(base) };
}

export function topicBank(n) {
  const num = Number(n);
  const fromVars = VARIANTS.map((v) => {
    const tasks = buildVariantTasks(v);
    const t = tasks[num - 1];
    return { ...t, variantTema: v.tema, contextText: num <= 4 ? v.copyText : (num >= 6 && num <= 9 ? v.readText : '') };
  });
  const extras = (EXTRA_TASKS[num] ?? []).map((e, idx) => {
    const meta = TASK_META[num - 1];
    return {
      n: num,
      part: meta.part,
      points: meta.points,
      kind: meta.kind,
      topic: meta.topic,
      ...e,
      extraId: idx + 1,
      contextText: e.copyText ?? '',
    };
  });
  return [...fromVars, ...extras];
}

export function weakTopics(scores) {
  return TASK_META
    .map((m, i) => {
      const got = Math.max(0, Math.min(m.points, Number(scores[i]) || 0));
      const lost = m.points - got;
      return { n: m.n, topic: m.topic, got, max: m.points, lost, advice: TOPIC_ADVICE[m.n] };
    })
    .filter((x) => x.lost > 0)
    .sort((a, b) => b.lost - a.lost || a.n - b.n);
}

export function planByDays(weakList, daysLeft) {
  const d = Math.max(1, Math.min(90, Math.floor(Number(daysLeft) || 7)));
  if (!weakList.length) {
    return [{ day: 1, title: 'Повторение', text: 'Все задания выполнены на максимум. Решите ещё один вариант для закрепления.' }];
  }
  const days = [];
  for (let i = 0; i < Math.min(d, Math.max(weakList.length, 3)); i++) {
    const item = weakList[i % weakList.length];
    days.push({
      day: i + 1,
      title: `День ${i + 1}: задание № ${item.n}`,
      text: `${item.topic}. ${item.advice}`,
    });
  }
  return days;
}

// Движок тренажёра «ВПР по английскому языку 5, 6, 7, 8 класс 2027».
// Только чистая логика и ссылки на данные классов (без DOM).

import { KL5_META, KL5_TASKS, KL5_VARIANTS } from './vprang58-kl5.js';
import { KL6_META, KL6_TASKS, KL6_VARIANTS } from './vprang58-kl6.js';
import { KL7_META, KL7_TASKS, KL7_VARIANTS } from './vprang58-kl7.js';
import { KL8_META, KL8_TASKS, KL8_VARIANTS } from './vprang58-kl8.js';

export const CLASSES = [5, 6, 7, 8];

export const META_BY_GRADE = {
  5: KL5_META,
  6: KL6_META,
  7: KL7_META,
  8: KL8_META
};

const TASKS_BY_GRADE = {
  5: KL5_TASKS,
  6: KL6_TASKS,
  7: KL7_TASKS,
  8: KL8_TASKS
};

const VARIANTS_BY_GRADE = {
  5: KL5_VARIANTS,
  6: KL6_VARIANTS,
  7: KL7_VARIANTS,
  8: KL8_VARIANTS
};

export const SOURCES = [
  {
    name: 'Рособрнадзор: описания контрольных измерительных материалов ВПР 2027 (5–8 классы, английский язык)',
    url: 'https://obrnadzor.gov.ru/',
    note: 'Описания для 5, 6, 7 и 8 классов (ФГОС ООО № 287, ФОП ООО № 370).'
  },
  {
    name: 'ФИОКО: официальный портал ВПР',
    url: 'http://www.fioco.ru/',
    note: 'Разбивка задания 4 по критериям на странице учебная: в описаниях ВПР 2027 её нет.'
  }
];

function normGrade(grade) {
  const g = Number(grade);
  return CLASSES.includes(g) ? g : 5;
}

export function getMeta(grade) {
  return META_BY_GRADE[normGrade(grade)];
}

export function getTasks(grade) {
  return TASKS_BY_GRADE[normGrade(grade)];
}

export function getVariants(grade) {
  return VARIANTS_BY_GRADE[normGrade(grade)];
}

export function zadaniyaPoTipu(grade, type) {
  const t = String(type);
  return getTasks(grade).filter(z => String(z.type) === t);
}

export function findTaskById(grade, id) {
  const arr = getTasks(grade);
  return arr.find(z => z.id === id) || null;
}

export function gotovyyVariant(grade, idx) {
  const g = normGrade(grade);
  const vars = getVariants(g);
  const i = Math.abs(Math.floor(Number(idx) || 0)) % vars.length;
  const ids = vars[i];
  const map = new Map(getTasks(g).map(t => [t.id, t]));
  return ids.map(id => map.get(id)).filter(Boolean);
}

// Детерминированный генератор псевдослучайных чисел (Mulberry32)
function makeRng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sobratVariant(grade, seed) {
  const g = normGrade(grade);
  const rng = makeRng(seed);
  const types = ['1', '2', '3', '4'];
  const result = [];
  for (const tp of types) {
    const pool = zadaniyaPoTipu(g, tp);
    if (!pool.length) continue;
    const pick = Math.floor(rng() * pool.length);
    result.push(pool[pick]);
  }
  return result;
}

export function normOtvet(raw) {
  return String(raw ?? '')
    .replace(/\u2019/g, "'")
    .replace(/\u2018/g, "'")
    .replace(/[`´]/g, "'")
    .replace(/ё/g, 'е')
    .replace(/Ё/g, 'Е')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function parseParts(raw) {
  if (Array.isArray(raw)) {
    return raw.map(x => String(x ?? '').trim());
  }
  const s = String(raw ?? '').trim();
  if (!s) return [];
  if (/[;,|]/.test(s)) {
    return s.split(/[;,|]+/).map(x => x.trim());
  }
  if (/^[1-5]{5}$/.test(s.replace(/\s+/g, ''))) {
    return s.replace(/\s+/g, '').split('');
  }
  return s.split(/\s+/).map(x => x.trim());
}

export function proveritOtvet(task, raw) {
  if (!task) {
    return { ok: false, ball: 0, max: 0, parts: [], manual: false, message: 'Задание не найдено.' };
  }
  const max = Number(task.maxPoints) || 0;

  if (task.kind === 'open') {
    const num = Number(raw);
    if (raw !== '' && raw !== null && raw !== undefined && Number.isFinite(num)) {
      const ball = Math.max(0, Math.min(max, Math.round(num)));
      return {
        ok: ball === max,
        ball,
        max,
        parts: [],
        manual: true,
        message: `Самооценка: ${ball} из ${max} ${ballySlovo(max)}.`
      };
    }
    return {
      ok: false,
      ball: 0,
      max,
      parts: [],
      manual: true,
      message: 'Задание 4 оценивается по критериям. Выберите баллы самооценки от 0 до 10.'
    };
  }

  const items = Array.isArray(task.items) ? task.items : [];

  if (task.kind === 'match5') {
    const userArr = Array.isArray(raw) ? raw : parseParts(raw);
    const parts = [];
    let ball = 0;
    for (let i = 0; i < items.length; i++) {
      const expected = String(items[i].ans).trim();
      const got = String(userArr[i] ?? '').replace(/[^\d]/g, '');
      const hit = got !== '' && got === expected;
      if (hit) ball += 1;
      parts.push({ index: i + 1, ok: hit, got, expected });
    }
    return {
      ok: ball === max,
      ball,
      max,
      parts,
      manual: false,
      message: ball === max
        ? `Верно! ${ball} из ${max} ${ballySlovo(max)}.`
        : `Верных пунктов: ${ball} из ${max}.`
    };
  }

  if (task.kind === 'words5') {
    const userArr = Array.isArray(raw) ? raw : parseParts(raw);
    const parts = [];
    let ball = 0;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const allowed = [item.ans, ...(Array.isArray(item.alts) ? item.alts : [])]
        .map(normOtvet)
        .filter(Boolean);
      const gotRaw = String(userArr[i] ?? '').trim();
      const gotNorm = normOtvet(gotRaw);
      const hit = gotNorm !== '' && allowed.includes(gotNorm);
      if (hit) ball += 1;
      parts.push({ index: i + 1, ok: hit, got: gotRaw, expected: item.ans });
    }
    return {
      ok: ball === max,
      ball,
      max,
      parts,
      manual: false,
      message: ball === max
        ? `Верно! ${ball} из ${max} ${ballySlovo(max)}.`
        : `Верных слов: ${ball} из ${max}.`
    };
  }

  const ok = normOtvet(raw) === normOtvet(task.answer);
  return { ok, ball: ok ? max : 0, max, parts: [], manual: false, message: ok ? 'Верно.' : 'Есть ошибка.' };
}

export function ocenkaPoBallam(n, grade = 5) {
  const m = getMeta(grade);
  const score = Math.max(0, Math.min(m.maxPoints, Math.floor(Number(n) || 0)));
  const [s2, s3, s4] = m.scale;
  if (score <= s2) return { ocenka: 2, label: '«2»', range: `0–${s2}` };
  if (score <= s3) return { ocenka: 3, label: '«3»', range: `${s2 + 1}–${s3}` };
  if (score <= s4) return { ocenka: 4, label: '«4»', range: `${s3 + 1}–${s4}` };
  return { ocenka: 5, label: '«5»', range: `${s4 + 1}–${m.maxPoints}` };
}

export function summaBallov(list) {
  if (!Array.isArray(list)) return 0;
  return list.reduce((sum, x) => sum + (Number(x) || 0), 0);
}

export function countWords(text) {
  const clean = String(text ?? '')
    .replace(/\u2019/g, "'")
    .replace(/[\r\n]+/g, ' ')
    .trim();
  if (!clean) return 0;
  const tokens = clean.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
  return tokens ? tokens.length : 0;
}

export function sklonenie(n, one, two, five) {
  const abs = Math.abs(Math.floor(Number(n) || 0));
  const m100 = abs % 100;
  const m10 = abs % 10;
  if (m100 >= 11 && m100 <= 19) return five;
  if (m10 === 1) return one;
  if (m10 >= 2 && m10 <= 4) return two;
  return five;
}

export function ballySlovo(n) {
  return sklonenie(n, 'балл', 'балла', 'баллов');
}

export function podgotovkaPoTemam(weakTypes, targetGrade, dateStr, nowDate = new Date()) {
  const target = Math.max(3, Math.min(5, Number(targetGrade) || 4));
  const minScore = target === 5 ? 22 : target === 4 ? 15 : 10;
  const selected = Array.isArray(weakTypes) ? weakTypes.map(String) : [];

  const topicInfo = {
    '1': { name: 'Задание 1 (аудирование)', gain: 5, advice: 'Слушайте короткие диалоги и выписывайте ключевые слова до прослушивания: время, числа, места.' },
    '2': { name: 'Задание 2 (чтение)', gain: 5, advice: 'Читайте сначала вопросы, затем ищете точные факты в тексте без додумывания.' },
    '3': { name: 'Задание 3 (грамматика и лексика)', gain: 5, advice: 'Тренируйте времена глаголов, степени сравнения, множественное число и словообразование.' },
    '4': { name: 'Задание 4 (личное письмо)', gain: 10, advice: 'Отрабатывайте шаблон письма: обращение с запятой, благодарность, ответы на вопросы, подпись на отдельной строке и проверку объёма.' }
  };

  const priority = (selected.length ? selected : ['4', '3', '2', '1'])
    .filter(k => topicInfo[k])
    .sort((a, b) => topicInfo[b].gain - topicInfo[a].gain);

  let weeks = 8;
  if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const end = new Date(dateStr + 'T12:00:00');
    const diffDays = Math.ceil((end.getTime() - nowDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > 7) {
      weeks = Math.max(2, Math.min(16, Math.round(diffDays / 7)));
    } else if (diffDays >= 0) {
      weeks = 1;
    }
  }

  const plan = [];
  for (let w = 1; w <= weeks; w++) {
    const focusKey = priority[(w - 1) % priority.length];
    const info = topicInfo[focusKey];
    let action = `Повторите правило и решите 2 задания по теме «${info.name}».`;
    if (w === weeks) {
      action = 'Решите один полный вариант за 45 минут с таймером и проверьте ошибки.';
    } else if (w === weeks - 1 && weeks >= 3) {
      action = 'Напишите 2 письма по критериям и разберите частые ошибки в задании 3.';
    }
    plan.push({
      week: w,
      topic: info.name,
      gain: info.gain,
      action
    });
  }

  return {
    targetGrade: target,
    minScore,
    weeks,
    priority: priority.map(k => ({ type: k, ...topicInfo[k] })),
    potentialGain: priority.reduce((s, k) => s + topicInfo[k].gain, 0),
    plan
  };
}

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

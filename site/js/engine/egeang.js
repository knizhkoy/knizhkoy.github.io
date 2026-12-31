// Движок страницы «ЕГЭ по английскому языку 2027»: проверка ответов, шкала, варианты, SVG-диаграммы и план.
import { AUDCHT_TASKS } from './egeang-audcht.js';
import { READING_TASKS } from './egeang-chtenie.js';
import { INTERVIEW_TASKS } from './egeang-intervyu.js';
import { GRAMLEK_TASKS } from './egeang-gramlek.js';
import { COMMON_ERRORS, FAQ, META, STRUCTURE, TYPE_ORDER, WEEKLY_PLAN, WORD_FORMATION } from './egeang-meta.js';
import { OPEN_TASKS } from './egeang-otkrytye.js';
import { TEXT_TASKS } from './egeang-teksty.js';

export { COMMON_ERRORS, FAQ, META, STRUCTURE, TYPE_ORDER, WEEKLY_PLAN, WORD_FORMATION };

export const TASKS = [...AUDCHT_TASKS, ...INTERVIEW_TASKS, ...READING_TASKS, ...GRAMLEK_TASKS, ...TEXT_TASKS, ...OPEN_TASKS];
const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
const BY_TYPE = new Map();
for (const tp of TYPE_ORDER) BY_TYPE.set(tp, []);
for (const t of TASKS) {
  if (BY_TYPE.has(t.type)) BY_TYPE.get(t.type).push(t);
}

// Номера с общим текстом или интервью (3–9, 12–36) в варианте берутся из одного набора (поле group).
const variantPool = (tp) => {
  const pool = BY_TYPE.get(tp) ?? [];
  const grouped = pool.filter((t) => t.group);
  return grouped.length ? grouped : pool;
};
// Вид задания внутри варианта: общий текст показывается один раз (поле vv).
const inVariant = (t) => (t?.vv ? { ...t, ...t.vv } : t);

// 8 готовых вариантов: для части 1 (36 номеров) задания не повторяются между вариантами.
export const VARIANTS = Array.from({ length: 8 }, (_, vi) => TYPE_ORDER.map((tp) => {
  const pool = variantPool(tp);
  return pool[vi % pool.length].id;
}));

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const sklonenie = (n, one, two, five) => {
  const abs = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const last = abs % 10;
  if (abs >= 11 && abs <= 14) return five;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return two;
  return five;
};

export const ballySlovo = (n) => `${n} ${sklonenie(n, 'балл', 'балла', 'баллов')}`;
export const slovoSlov = (n) => `${n} ${sklonenie(n, 'слово', 'слова', 'слов')}`;

export function testovyyBall(primary) {
  const p = Number(primary);
  if (!Number.isFinite(p) || p < 0 || p > META.maxPoints || Math.floor(p) !== p) {
    throw new RangeError(`Неверный первичный балл: ${primary}`);
  }
  return META.scale[p];
}

export function ocenkaPoBallam(primaryOrTest, isTest = false) {
  const test = isTest ? Number(primaryOrTest) : testovyyBall(primaryOrTest);
  for (const [lo, hi, mark] of META.gradeScale) {
    if (test >= lo && test <= hi) return mark;
  }
  throw new RangeError(`Неверный тестовый балл: ${test}`);
}

export function normOtvet(raw) {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[’'`]/g, "'")
    .replace(/\s+/g, ' ');
}

export function normDigits(raw) {
  return String(raw ?? '').replace(/[\s,.;:\-––]+/g, '');
}

export function podschetSlov(text) {
  const s = String(text ?? '').trim();
  if (!s) return 0;
  // По правилам ФИПИ краткие формы (don't, I'm) считаются одним словом, числа тоже считаются.
  const cleaned = s.replace(/[’'`]/g, "'");
  const matches = cleaned.match(/[A-Za-zА-Яа-яЁё0-9]+(?:'[A-Za-z]+)?/g);
  return matches ? matches.length : 0;
}

export function proveritOtvet(task, raw) {
  if (!task) return { ok: false, bally: 0, maxPoints: 0, manual: false, msg: 'Задание не найдено' };
  if (task.part === 2) {
    return { ok: false, bally: 0, maxPoints: task.maxPoints, manual: true, msg: 'Оценивается по критериям (самооценка)' };
  }
  const max = Number(task.maxPoints) || 1;
  if (task.kind === 'match') {
    const got = normDigits(raw);
    const want = normDigits(task.answer);
    if (!got) return { ok: false, bally: 0, maxPoints: max, manual: false, msg: 'Ответ не введён' };
    if (!/^\d+$/.test(got)) return { ok: false, bally: 0, maxPoints: max, manual: false, msg: 'Введите цифры подряд без пробелов' };
    // По спецификации лишние символы – 0 баллов; недостающая позиция считается одной ошибкой.
    if (got.length > want.length) {
      return { ok: false, bally: 0, maxPoints: max, manual: false, msg: `Ожидалось ${want.length} ${sklonenie(want.length, 'цифра', 'цифры', 'цифр')}, а введено ${got.length}` };
    }
    let errs = 0;
    for (let i = 0; i < want.length; i += 1) {
      if (got[i] !== want[i]) errs += 1;
    }
    const bally = Math.max(0, max - errs);
    return {
      ok: errs === 0,
      bally,
      maxPoints: max,
      manual: false,
      errs,
      msg: errs === 0 ? 'Верно!' : bally > 0 ? `Частичный балл: ${bally} из ${max} (ошибок: ${errs})` : `Неверно (ошибок: ${errs})`,
    };
  }
  if (task.kind === 'choice') {
    const got = normDigits(raw);
    const want = normDigits(task.answer);
    const ok = got === want && got !== '';
    return {
      ok,
      bally: ok ? max : 0,
      maxPoints: max,
      manual: false,
      msg: !got ? 'Выберите вариант ответа' : ok ? 'Верно!' : `Неверно. Правильный ответ: ${want}`,
    };
  }
  // word (grammar / word formation)
  const got = normOtvet(raw).replace(/\s+/g, '');
  const allowed = [task.answer, ...(task.accept ?? [])].map((x) => normOtvet(x).replace(/\s+/g, ''));
  const ok = got !== '' && allowed.includes(got);
  return {
    ok,
    bally: ok ? max : 0,
    maxPoints: max,
    manual: false,
    msg: !got ? 'Введите слово или форму' : ok ? 'Верно!' : `Неверно. Правильный ответ: ${task.answer}`,
  };
}

export const summaBallov = (list) => list.reduce((acc, t) => acc + (Number(t?.maxPoints) || 0), 0);
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (tp) => (BY_TYPE.get(String(tp)) ?? []).slice();

export function gotovyyVariant(idx) {
  const safe = Math.max(0, Math.min(VARIANTS.length - 1, Number(idx) || 0));
  return VARIANTS[safe].map((id) => inVariant(BY_ID.get(id))).filter(Boolean);
}

// Простой детерминированный генератор (Mulberry32) без Math.random().
function makeRng(seed) {
  let a = (Number(seed) || 1) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sobratVariant(seed = 1) {
  const rng = makeRng(seed);
  const chosen = new Map();
  return TYPE_ORDER.map((tp) => {
    const pool = variantPool(tp);
    const block = pool[0].group?.split('-')[0];
    if (!block) return pool[Math.floor(rng() * pool.length)];
    if (!chosen.has(block)) chosen.set(block, Math.floor(rng() * pool.length));
    return inVariant(pool[chosen.get(block)]);
  });
}

// Свой чистый SVG для диаграммы задания 38: только rect, line, polyline, polygon, circle, path, text.
// Без aria-label и без подсказок ответа.
export function svgDiagramma(chart) {
  if (!chart || !Array.isArray(chart.labels) || !Array.isArray(chart.values)) return '';
  const n = chart.labels.length;
  const maxVal = Math.max(...chart.values, 40);
  const topTick = Math.ceil(maxVal / 10) * 10;
  const W = 440;
  const H = 225;
  const padL = 44;
  const padR = 16;
  const padT = 32;
  const padB = 54;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const barStep = plotW / n;
  const barW = Math.max(24, Math.min(48, barStep * 0.56));

  const parts = [];
  parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff" stroke="#dddddd" stroke-width="1"/>`);
  parts.push(`<text x="${W / 2}" y="19" font-size="13" font-weight="700" text-anchor="middle" fill="#222222">${esc(chart.title)}</text>`);

  // Сетка и ось Y
  const steps = 4;
  for (let i = 0; i <= steps; i += 1) {
    const val = Math.round((topTick / steps) * i);
    const y = padT + plotH - (plotH * i) / steps;
    parts.push(`<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${i === 0 ? '#222222' : '#d8d8d8'}" stroke-width="${i === 0 ? 1.4 : 0.8}"/>`);
    parts.push(`<text x="${padL - 7}" y="${(y + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#444444">${val}</text>`);
  }
  parts.push(`<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#222222" stroke-width="1.4"/>`);

  // Столбцы и подписи
  const fills = ['#ffd200', '#e8a800', '#c78c00', '#8c8c8c', '#555555'];
  chart.labels.forEach((lbl, i) => {
    const val = Number(chart.values[i]) || 0;
    const h = (val / topTick) * plotH;
    const cx = padL + barStep * (i + 0.5);
    const x = cx - barW / 2;
    const y = padT + plotH - h;
    parts.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" fill="${fills[i % fills.length]}" stroke="#222222" stroke-width="1"/>`);
    parts.push(`<text x="${cx.toFixed(1)}" y="${(y - 5).toFixed(1)}" font-size="11" font-weight="700" text-anchor="middle" fill="#222222">${val}${esc(chart.unit || '')}</text>`);

    const words = String(lbl).split(' ');
    if (words.length >= 2 && lbl.length > 10) {
      const mid = Math.ceil(words.length / 2);
      const line1 = words.slice(0, mid).join(' ');
      const line2 = words.slice(mid).join(' ');
      parts.push(`<text x="${cx.toFixed(1)}" y="${padT + plotH + 16}" font-size="10.5" text-anchor="middle" fill="#222222">${esc(line1)}</text>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${padT + plotH + 29}" font-size="10.5" text-anchor="middle" fill="#222222">${esc(line2)}</text>`);
    } else {
      parts.push(`<text x="${cx.toFixed(1)}" y="${padT + plotH + 18}" font-size="10.5" text-anchor="middle" fill="#222222">${esc(lbl)}</text>`);
    }
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>`;
}

export function displayAnswerText(task) {
  if (!task) return '';
  if (task.part === 2) {
    if (task.sample) return String(task.sample).replace(/\n+/g, ' ');
    return 'См. критерии оценивания';
  }
  if (task.kind === 'choice' && Array.isArray(task.options)) {
    const i = Number(task.answer) - 1;
    const opt = task.options[i] ?? '';
    return `${task.answer} (${opt})`;
  }
  return String(task.answer ?? '');
}

export function podgotovkaPoTemam(weakTypes = [], targetTest = 70, targetDateStr = '', todayDate = new Date()) {
  const goal = Math.max(22, Math.min(100, Number(targetTest) || 70));
  let goalPrimary = 0;
  for (let p = 0; p <= META.maxPoints; p += 1) {
    if (META.scale[p] >= goal) {
      goalPrimary = p;
      break;
    }
  }
  const weakSet = new Set(weakTypes.map(String));
  const priorityRows = STRUCTURE
    .filter(([num]) => weakSet.has(num))
    .sort((a, b) => Number(b[2]) - Number(a[2]));
  const potentialGain = priorityRows.reduce((s, r) => s + Number(r[2]), 0);

  let weeks = 8;
  if (targetDateStr) {
    const d = new Date(`${targetDateStr}T00:00:00`);
    if (!Number.isNaN(d.getTime())) {
      const diffDays = Math.ceil((d.getTime() - todayDate.getTime()) / 86400000);
      weeks = Math.max(2, Math.min(24, Math.ceil(diffDays / 7)));
    }
  }
  const calendar = [];
  for (let w = 0; w < Math.min(weeks, 8); w += 1) {
    const [label, desc] = WEEKLY_PLAN[w];
    calendar.push({ week: label, text: desc });
  }
  return {
    targetTest: goal,
    targetPrimary: goalPrimary,
    potentialGain,
    priority: priorityRows.map(([num, topic, pts]) => ({ num, topic, pts })),
    weeks,
    calendar,
  };
}

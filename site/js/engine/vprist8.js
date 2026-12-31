// Движок страницы «ВПР по истории 8 класс 2027»: проверка ответов, частичные баллы, варианты, шкала и SVG.
import {
  DATES_TABLE, META, SCALE, STRUCTURE, TASKS_1, TASKS_2, TASKS_3, TASKS_4,
  TERMS_TABLE, TYPE_ORDER, VARIANTS, WEEKLY_PLAN,
} from './vprist8-dannye-a.js';
import {
  TASKS_5, TASKS_6, TASKS_7, TASKS_8, TASKS_9, TASKS_10,
} from './vprist8-dannye-b.js';
import {
  buildMapSvg, mapDistancePx, MONUMENT_NAMES, projectLonLat,
  renderMonumentSvg, renderSource2Svg, renderTask10Svg, unprojectXY,
} from './vprist8-svgs.js';

export {
  DATES_TABLE, META, MONUMENT_NAMES, projectLonLat, SCALE, STRUCTURE,
  TERMS_TABLE, TYPE_ORDER, unprojectXY, VARIANTS, WEEKLY_PLAN,
};

export const TASKS = [
  ...TASKS_1, ...TASKS_2, ...TASKS_3, ...TASKS_4,
  ...TASKS_5, ...TASKS_6, ...TASKS_7, ...TASKS_8, ...TASKS_9, ...TASKS_10,
];

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export function sklonenie(n, one, few, many) {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return few;
  return many;
}

export const ballySlovo = (n) => `${n}\u00a0${sklonenie(n, 'балл', 'балла', 'баллов')}`;

export function zadaniyaPoTipu(tp) {
  const k = String(tp);
  return TASKS.filter((t) => t.type === k);
}

export function gotovyyVariant(idx) {
  const v = VARIANTS[idx];
  if (!v) throw new Error(`Нет варианта ${idx}`);
  return TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    const t = pool[v[tp]];
    if (!t) throw new Error(`Нет задания ${tp}[${v[tp]}]`);
    return t;
  });
}

export function sobratVariant(seed = null) {
  let s = seed === null ? (Date.now() & 0x7fffffff) : (Math.abs(Math.trunc(seed)) + 1);
  const rnd = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x80000000;
  };
  return TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    return pool[Math.floor(rnd() * pool.length)];
  });
}

export function summaBallov(variant) {
  return variant.reduce((acc, t) => acc + t.maxPoints, 0);
}

export function ocenkaPoBallam(b) {
  if (typeof b !== 'number' || Number.isNaN(b) || b < 0 || b > META.maxPoints) {
    throw new Error(`Балл вне шкалы 0..${META.maxPoints}: ${b}`);
  }
  const row = SCALE.find((r) => b >= r.min && b <= r.max);
  return row ? row.mark : 2;
}

export function normOtvet(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[,.;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normDigits(s) {
  return String(s ?? '').replace(/[^\d]/g, '');
}

/**
 * Проверка ответа на краткое задание (№ 1, 2, 3, 7, 8).
 * В № 7 предусмотрены частичные баллы (0/1/2): порядок цифр не важен.
 */
export function proveritOtvet(task, rawInput) {
  const max = task.maxPoints;
  const userDigits = normDigits(rawInput);

  if (task.type === '7') {
    const target = [...new Set(normDigits(task.answer).split(''))];
    const given = [...new Set(userDigits.split(''))];
    if (!given.length) return { score: 0, maxPoints: max, exact: false, partial: false, feedback: 'Введите две цифры (например, 12).' };
    let errors = 0;
    for (const d of target) if (!given.includes(d)) errors += 1;
    for (const d of given) if (!target.includes(d)) errors += 1;
    const score = errors === 0 ? 2 : errors === 1 ? 1 : 0;
    return {
      score,
      maxPoints: max,
      exact: score === 2,
      partial: score === 1,
      feedback: score === 2 ? 'Верно (2 из 2)!' : score === 1 ? 'Частично верно (1 из 2): допущена одна ошибка.' : 'Неверно (0 из 2).',
    };
  }

  if (task.type === '1') {
    const target = normDigits(task.answer);
    const ok = userDigits === target;
    return {
      score: ok ? 1 : 0,
      maxPoints: max,
      exact: ok,
      partial: false,
      feedback: ok ? 'Верно!' : 'Пока нет. Проверьте порядок событий по годам.',
    };
  }

  if (task.type === '2' || task.type === '3' || task.type === '8') {
    const target = normDigits(task.answer);
    const norm = normOtvet(rawInput);
    const ok = userDigits === target || norm === normOtvet(task.answer);
    return {
      score: ok ? 1 : 0,
      maxPoints: max,
      exact: ok,
      partial: false,
      feedback: ok ? 'Верно!' : 'Пока нет. Сверьте с разбором.',
    };
  }

  // Для открытых и картографических заданий эта функция не используется напрямую
  return { score: 0, maxPoints: max, exact: false, partial: false, feedback: '' };
}

/**
 * Проверка контурной карты (№ 4) с допуском в пикселях SVG (0, 1 или 2 балла).
 * userPoints: массив [{ lon, lat }, ...] (обычно 2 точки).
 */
export function proveritKartu(task, userPoints = []) {
  const tol = task.tolerancePx ?? 24;
  const targets = task.targets ?? [];
  const pts = (userPoints ?? []).filter((p) => p && typeof p.lon === 'number' && typeof p.lat === 'number');
  if (!pts.length) {
    return { score: 0, maxPoints: 2, hits: targets.map(() => false), feedback: 'Отметьте на карте две точки.' };
  }
  const used = new Set();
  const hits = targets.map((tg) => {
    let bestIdx = -1;
    let bestDist = Infinity;
    pts.forEach((p, i) => {
      if (used.has(i)) return;
      const d = mapDistancePx([p.lon, p.lat], [tg.lon, tg.lat]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    });
    if (bestIdx >= 0 && bestDist <= tol) {
      used.add(bestIdx);
      return true;
    }
    return false;
  });
  const score = hits.filter(Boolean).length;
  const msg = score === 2
    ? 'Оба объекта отмечены верно (2 из 2)!'
    : score === 1
      ? 'Верно отмечен 1 объект из 2 (1 балл).'
      : 'Пока ни один объект не попал в допуск (0 из 2).';
  return { score, maxPoints: 2, hits, feedback: msg };
}

/**
 * Рекомендации для помощника «Мой план».
 */
export function podgotovkaPoTemam(doneTypes = [], targetMark = 4) {
  const done = new Set(doneTypes.map(String));
  const row = SCALE.find((r) => r.mark === Number(targetMark)) ?? SCALE[2];
  const need = row.min;
  const already = STRUCTURE
    .filter(([tp]) => done.has(tp))
    .reduce((acc, r) => acc + r[2], 0);
  const missing = Math.max(0, need - already);
  const remaining = STRUCTURE
    .filter(([tp]) => !done.has(tp))
    .map(([tp, title, pts, lvl]) => ({ type: tp, title, pts, level: lvl }))
    .sort((a, b) => (b.pts - a.pts) || (Number(a.type) - Number(b.type)));
  const pick = [];
  let sum = 0;
  for (const r of remaining) {
    if (sum >= missing && pick.length >= 2) break;
    pick.push(r);
    sum += r.pts;
  }
  return { targetMark: row.mark, need, already, missing, pick, totalPickPts: sum };
}

/**
 * Генерация SVG для задания (№ 2, 3, 4, 10).
 * Для № 4 можно передать { userPoints, showAnswers }.
 */
export function svgZadaniya(task, extra = {}) {
  if (task.svgKind === 'source2') return renderSource2Svg(task.svgKey);
  if (task.svgKind === 'task10') return renderTask10Svg(task.svgKey);
  if (task.svgKind === 'map') return buildMapSvg(task.mapOpts ?? {});
  if (task.type === '4') {
    const showAns = !!extra.showAnswers;
    return buildMapSvg({
      refs: task.mapRefs ?? [],
      userPoints: extra.userPoints ?? [],
      targetPoints: showAns
        ? (task.targets ?? []).map((t, i) => ({ lon: t.lon, lat: t.lat, num: i + 1, label: t.label }))
        : [],
      showLegend: showAns
        ? 'Правильное положение объектов 1 и 2'
        : 'Нажмите на карту, чтобы поставить метки 1 и 2',
    });
  }
  return '';
}

export function monumentSvgs(task) {
  if (!task.monuments) return [];
  return task.monuments.map((key, idx) => ({
    num: idx + 1,
    key,
    name: MONUMENT_NAMES[key] ?? key,
    svg: renderMonumentSvg(key),
  }));
}

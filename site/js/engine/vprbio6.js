// Движок страницы «ВПР по биологии 6 класс» (2027): проверка, баллы, варианты, схемы SVG, план.
import { svgZadaniya } from './vprbio6-svg.js';
import { META, TASKS, TYPE_ORDER, TYPE_POINTS, VARIANTS } from './vprbio6-dannye.js';

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));

export { svgZadaniya };

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const sklonenie = (n, one, two, five) => {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
};

export const ballySlovo = (n) => `${n} ${sklonenie(n, 'балл', 'балла', 'баллов')}`;

export const ocenkaPoBallam = (n, scale = META.scale) => {
  const v = Math.max(0, Math.min(META.maxPoints, Math.round(Number(n) || 0)));
  for (const row of scale) if (v >= row.min && v <= row.max) return row.mark;
  return 2;
};

export const normOtvet = (raw) => String(raw ?? '')
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/,/g, '.')
  .replace(/\s+/g, ' ')
  .replace(/[.!;:«»"'()]+/g, ' ')
  .trim()
  .replace(/\s+/g, ' ');

export const normPosled = (raw) => String(raw ?? '')
  .replace(/[^0-9]/g, '');

// Расстояние для последовательности цифр (замена 1 цифры, 1 лишняя или 1 пропущенная = 1 ошибка)
function chisloOshibok(want, got) {
  if (want === got) return 0;
  if (got.length === 0) return 9;
  // точная длина: считаем число несовпавших позиций
  if (got.length === want.length) {
    let diff = 0;
    for (let i = 0; i < want.length; i++) if (want[i] !== got[i]) diff += 1;
    return diff;
  }
  // длина отличается на 1: проверяем, получено ли добавлением/удалением одной цифры
  if (Math.abs(got.length - want.length) === 1) {
    const longer = got.length > want.length ? got : want;
    const shorter = got.length > want.length ? want : got;
    let i = 0;
    let j = 0;
    let skipped = 0;
    while (i < longer.length && j < shorter.length) {
      if (longer[i] === shorter[j]) { i += 1; j += 1; } else { skipped += 1; i += 1; }
    }
    return skipped + (longer.length - i);
  }
  return 9;
}

export function proveritOtvet(task, raw) {
  if (!task.auto) return { verno: false, bally: 0, oshibok: null };
  if (task.kind === 'seq') {
    const want = normPosled(task.answer);
    const got = normPosled(raw);
    const err = chisloOshibok(want, got);
    if (task.points === 2) {
      const bally = err === 0 ? 2 : err === 1 ? 1 : 0;
      return { verno: err === 0, bally, oshibok: err };
    }
    return { verno: err === 0, bally: err === 0 ? task.points : 0, oshibok: err };
  }
  const got = normOtvet(raw);
  const candidates = [task.answer, ...(task.accept || [])].map(normOtvet);
  const ok = got.length > 0 && candidates.includes(got);
  return { verno: ok, bally: ok ? task.points : 0, oshibok: ok ? 0 : 1 };
}

export function itogVariantBally(tasks, scores) {
  let sum = 0;
  for (let i = 0; i < tasks.length; i++) {
    const maxP = tasks[i]?.points ?? 0;
    const val = Number(scores[i]) || 0;
    sum += Math.max(0, Math.min(maxP, val));
  }
  return Math.min(META.maxPoints, sum);
}

export const summaBallov = (list) => list.reduce((s, t) => s + (t?.points ?? 0), 0);

export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === type);

export function gotovyyVariant(idx) {
  const safe = ((Math.trunc(idx) % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
  const map = VARIANTS[safe];
  return TYPE_ORDER.map((tp) => BY_ID.get(map[tp]));
}

function lcg(seed) {
  let s = (Number(seed) || 1) >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function sobratVariant(seed = 1) {
  const rnd = lcg(seed);
  const ris = new Set();
  return TYPE_ORDER.map((tp) => {
    const vse = zadaniyaPoTipu(tp);
    const svoi = vse.filter((t) => !t.svgType || !ris.has(t.svgType));
    const list = svoi.length ? svoi : vse;
    const t = list[Math.floor(rnd() * list.length)];
    if (t.svgType) ris.add(t.svgType);
    return t;
  });
}

export function podgotovkaPoTemam(weakTypes) {
  const unique = [...new Set(weakTypes)].filter((t) => TYPE_POINTS[t] !== undefined);
  const items = unique.map((tp) => ({
    type: tp,
    points: TYPE_POINTS[tp],
    topic: zadaniyaPoTipu(tp)[0]?.topic || `Задание ${tp}`,
  }));
  items.sort((a, b) => b.points - a.points);
  const totalGain = items.reduce((s, x) => s + x.points, 0);
  return { items, totalGain };
}

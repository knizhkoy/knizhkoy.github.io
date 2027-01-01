// Движок ЕГЭ по биологии 2027: проверка ответов, частичные баллы, шкала, варианты и SVG-схемы.
import {
  GENETIC_CODE, META, SCALE_2026, STRUCTURE, TASKS_PART_A, TYPE_ORDER, WEEKLY_PLAN,
} from './egebio-dannye-1.js';
import { TASKS_PART_B, VARIANTS } from './egebio-dannye-2.js';

export { GENETIC_CODE, META, SCALE_2026, STRUCTURE, TYPE_ORDER, VARIANTS, WEEKLY_PLAN };
export const TASKS = [...TASKS_PART_A, ...TASKS_PART_B];

const TASK_BY_ID = new Map(TASKS.map((t) => [t.id, t]));
const BY_TYPE = new Map(TYPE_ORDER.map((tp) => [tp, TASKS.filter((t) => t.type === tp)]));

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export function sklonenie(n, f1, f2, f5) {
  const a = Math.abs(Math.trunc(Number(n))) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return f5;
  if (b === 1) return f1;
  if (b >= 2 && b <= 4) return f2;
  return f5;
}

export const ballySlovo = (n) => `${n}\u00a0${sklonenie(n, 'балл', 'балла', 'баллов')}`;

export function normOtvet(raw) {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/−/g, '-')
    .replace(/\./g, ',')
    .replace(/\s+/g, '')
    .trim();
}

function normDigits(raw) {
  return normOtvet(raw).replace(/[^0-9]/g, '');
}

/**
 * Проверка одного задания строго по разделу 10 спецификации ege27.txt.
 * Возвращает { points, maxPoints, ok, status: 'full'|'partial'|'zero'|'self' }.
 */
export function proveritOtvet(task, userRaw) {
  const maxPoints = task.maxPoints;
  if (!task.auto || task.checkMode === 'self') {
    return { points: 0, maxPoints, ok: false, status: 'self' };
  }
  const u = normOtvet(userRaw);
  const a = normOtvet(task.answer);
  if (!u) return { points: 0, maxPoints, ok: false, status: 'zero' };

  if (task.checkMode === 'exact') {
    // дефис внутри слова не важен; accept: равноправные термины
    const bezDefisa = (s) => s.replace(/-(?=[а-я])/g, (m, i, str) => (/[а-я]/.test(str[i - 1] ?? '') ? '' : m));
    const ok = [a, ...(task.accept ?? []).map(normOtvet)].some((x) => bezDefisa(x) === bezDefisa(u));
    return { points: ok ? maxPoints : 0, maxPoints, ok, status: ok ? 'full' : 'zero' };
  }

  const ud = normDigits(u);
  const ad = normDigits(a);

  // ordered2: № 2, 6, 10, 14, 19, 20. Полный балл за совпадение, 1 балл за 1 неверную позицию. Лишние символы = 0.
  if (task.checkMode === 'ordered2') {
    if (ud.length !== ad.length) return { points: 0, maxPoints, ok: false, status: 'zero' };
    let diff = 0;
    for (let i = 0; i < ad.length; i += 1) {
      if (ud[i] !== ad[i]) diff += 1;
    }
    const pts = diff === 0 ? 2 : diff === 1 ? 1 : 0;
    return { points: pts, maxPoints, ok: pts === maxPoints, status: pts === 2 ? 'full' : pts === 1 ? 'partial' : 'zero' };
  }

  // set2: № 7, 11, 15, 17, 18. Порядок не важен; 1 балл за 1 лишний, 1 недостающий или 1 заменённый символ.
  if (task.checkMode === 'set2') {
    const uArr = [...ud];
    const uSet = new Set(uArr);
    const aSet = new Set([...ad]);
    if (uArr.length !== uSet.size) {
      // повторяющиеся цифры считаем как лишние
      const extraCount = uArr.length - uSet.size + [...uSet].filter((c) => !aSet.has(c)).length;
      const missingCount = [...aSet].filter((c) => !uSet.has(c)).length;
      const pts = (extraCount === 1 && missingCount === 0) ? 1 : 0;
      return { points: pts, maxPoints, ok: false, status: pts === 1 ? 'partial' : 'zero' };
    }
    const missing = [...aSet].filter((c) => !uSet.has(c)).length;
    const extra = [...uSet].filter((c) => !aSet.has(c)).length;
    const err = Math.max(missing, extra);
    const pts = (missing === 0 && extra === 0) ? 2 : (err === 1 && missing <= 1 && extra <= 1) ? 1 : 0;
    return { points: pts, maxPoints, ok: pts === maxPoints, status: pts === 2 ? 'full' : pts === 1 ? 'partial' : 'zero' };
  }

  // seq2: № 8, 12, 16. Порядок важен; 1 балл если <= 2 неверных позиций; если длина больше эталона, штраф 1 балл (не ниже 0).
  if (task.checkMode === 'seq2') {
    let diff = 0;
    for (let i = 0; i < ad.length; i += 1) {
      if (ud[i] !== ad[i]) diff += 1;
    }
    if (ud.length < ad.length) return { points: 0, maxPoints, ok: false, status: 'zero' };
    let pts = diff === 0 ? 2 : diff <= 2 ? 1 : 0;
    if (ud.length > ad.length) pts = Math.max(0, pts - 1);
    return { points: pts, maxPoints, ok: pts === maxPoints, status: pts === 2 ? 'full' : pts === 1 ? 'partial' : 'zero' };
  }

  return { points: 0, maxPoints, ok: false, status: 'zero' };
}

export const zadaniePoId = (id) => TASK_BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (tp) => BY_TYPE.get(String(tp)) ?? [];

export function gotovyyVariant(idx) {
  const i = Math.max(0, Math.min(VARIANTS.length - 1, Math.trunc(Number(idx)) || 0));
  return VARIANTS[i].map((id) => zadaniePoId(id)).filter(Boolean);
}

function lcg(seed) {
  let s = (Math.abs(Math.trunc(seed)) || 1) % 2147483647;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function sobratVariant(seed = 1) {
  const rnd = lcg(seed);
  return TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    const pick = Math.floor(rnd() * pool.length);
    return pool[pick];
  });
}

export function summaBallov(variant, answers = {}, selfScores = {}) {
  let part1 = 0;
  let part2 = 0;
  const details = variant.map((t) => {
    if (t.auto) {
      const r = proveritOtvet(t, answers[t.id] ?? '');
      part1 += r.points;
      return { id: t.id, type: t.type, part: 1, points: r.points, maxPoints: t.maxPoints, status: r.status };
    }
    const raw = Number(selfScores[t.id] ?? 0);
    const pts = Math.max(0, Math.min(t.maxPoints, Number.isFinite(raw) ? Math.trunc(raw) : 0));
    part2 += pts;
    return { id: t.id, type: t.type, part: 2, points: pts, maxPoints: t.maxPoints, status: pts === t.maxPoints ? 'full' : pts > 0 ? 'partial' : 'zero' };
  });
  const total = part1 + part2;
  return { part1, part2, total, max: META.maxPoints, testScore: testovyyBall(total), details };
}

export function testovyyBall(primary) {
  const p = Math.trunc(Number(primary));
  if (!Number.isFinite(p) || p < 0 || p > META.maxPoints) {
    throw new RangeError(`первичный балл вне 0–${META.maxPoints}: ${primary}`);
  }
  return SCALE_2026[p];
}

export function ocenkaPoBallam(primary) {
  const t = testovyyBall(primary);
  if (t < 36) return 2;
  if (t < 60) return 3;
  if (t < 81) return 4;
  return 5;
}

export function podgotovkaPoTemam(targetTest = 70, weakTypes = []) {
  const weakSet = new Set(weakTypes.map(String));
  const items = STRUCTURE.map(([num, topic, pts, part, , level]) => ({
    num,
    topic,
    pts,
    part,
    level,
    priority: (weakSet.has(num) ? 10 : 0) + (part === 1 ? 3 : 2) + pts,
  }));
  items.sort((a, b) => b.priority - a.priority || Number(a.num) - Number(b.num));
  const neededPrimary = SCALE_2026.findIndex((x) => x >= Number(targetTest));
  return {
    targetTest: Number(targetTest),
    neededPrimary: neededPrimary === -1 ? META.maxPoints : neededPrimary,
    order: items,
  };
}

export function compDnaToMrna(dna35) {
  const map = { А: 'У', Т: 'А', Г: 'Ц', Ц: 'Г' };
  return String(dna35).toUpperCase().replace(/[^АТГЦ]/g, '').split('').map((c) => map[c] ?? '').join('');
}

export function mrnaToProtein(mrna53) {
  const clean = String(mrna53).toUpperCase().replace(/[^АУГЦ]/g, '');
  const out = [];
  for (let i = 0; i + 2 < clean.length; i += 3) {
    const cod = clean.slice(i, i + 3);
    const aa = GENETIC_CODE[cod];
    if (!aa || aa === 'Стоп') break;
    out.push(aa);
  }
  return out.join('-');
}

export function hardyWeinberg(q2) {
  const q = Math.sqrt(q2);
  const p = 1 - q;
  return {
    p: Number(p.toFixed(4)),
    q: Number(q.toFixed(4)),
    p2: Number((p * p).toFixed(4)),
    pq2: Number((2 * p * q).toFixed(4)),
    q2: Number(q2.toFixed(4)),
  };
}

export function strokiLista(prompt) {
  return String(prompt ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
}

/**
 * Простые чёрно-белые SVG-схемы только из rect, line, polyline, polygon, circle, path, text.
 * Без ellipse, без aria-label и без текстовых подсказок ответа (только цифры).
 */
export function svgZadaniya(task) {
  const type = typeof task === 'string' ? task : task?.svgType;
  if (!type) return '';

  const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
  const num = (x, y, n) => `<text x="${x}" y="${y}" font-size="14" text-anchor="middle" fill="#222">${n}</text>`;

  if (type === 'cell_plant') {
    return wrap(280, 150, [
      '<path d="M24 20 L250 14 L266 70 L252 137 L34 139 L12 78 Z" fill="#e6e6e6" stroke="#222" stroke-width="2.5"/>',
      '<path d="M32 28 L243 22 L257 70 L245 129 L40 131 L22 78 Z" fill="#fff" stroke="#222" stroke-width="1.2"/>',
      '<circle cx="70" cy="76" r="22" fill="#e6e6e6" stroke="#222" stroke-width="1.4"/>',
      '<circle cx="74" cy="80" r="7" fill="#bbb" stroke="#222" stroke-width="1"/>',
      '<path d="M122 40 C150 28 212 28 230 46 C244 62 238 88 214 95 C186 103 142 102 120 91 C104 80 104 50 122 40 Z" fill="#f1f1f1" stroke="#222" stroke-width="1.3"/>',
      '<path d="M114 117 C114 105 162 105 162 117 C162 129 114 129 114 117 Z" fill="#ccc" stroke="#222" stroke-width="1.2"/>',
      '<path d="M126 113 H132 M126 117 H132 M126 121 H132 M136 112 H142 M136 116 H142 M136 120 H142 M146 113 H152 M146 117 H152 M146 121 H152" fill="none" stroke="#222" stroke-width="1.4"/>',
      '<path d="M182 115 C182 104 228 104 228 115 C228 126 182 126 182 115 Z" fill="#fff" stroke="#222" stroke-width="1.2"/>',
      '<path d="M187 115 L193 109 L198 120 L204 109 L210 120 L216 109 L223 115" fill="none" stroke="#222" stroke-width="1.2"/>',
      '<line x1="251" y1="18" x2="264" y2="10" stroke="#222" stroke-width="1"/>',
      num(271, 13, '1'),
      num(70, 47, '2'),
      num(174, 71, '3'),
      num(104, 122, '4'),
      num(237, 120, '5'),
    ].join(''));
  }

  if (type === 'mitosis') {
    const cell = (cx, inner, label) => [
      `<circle cx="${cx}" cy="64" r="28" fill="#fff" stroke="#222" stroke-width="1.5"/>`,
      inner,
      num(cx, 114, label),
    ].join('');
    return wrap(280, 130, [
      cell(38, '<path d="M26 52 L34 62 M34 50 L26 64 M42 62 L50 74 M50 62 L42 74" fill="none" stroke="#222" stroke-width="1.8"/>', '1'),
      cell(104, '<line x1="104" y1="36" x2="104" y2="92" stroke="#888" stroke-width="1" stroke-dasharray="3,2"/><path d="M98 48 L110 56 M110 48 L98 56 M98 66 L110 74 M110 66 L98 74" fill="none" stroke="#222" stroke-width="1.8"/>', '2'),
      cell(170, '<path d="M154 50 L160 58 M154 70 L160 64 M186 50 L180 58 M186 70 L180 64" fill="none" stroke="#222" stroke-width="1.8"/>', '3'),
      cell(236, '<circle cx="222" cy="64" r="10" fill="#efefef" stroke="#222" stroke-width="1.2"/><circle cx="250" cy="64" r="10" fill="#efefef" stroke="#222" stroke-width="1.2"/>', '4'),
    ].join(''));
  }

  if (type === 'flower') {
    return wrap(260, 150, [
      '<line x1="130" y1="138" x2="130" y2="98" stroke="#222" stroke-width="2.5"/>',
      '<polygon points="100,104 130,98 84,84" fill="#e6e6e6" stroke="#222" stroke-width="1.3"/>',
      '<polygon points="160,104 130,98 176,84" fill="#e6e6e6" stroke="#222" stroke-width="1.3"/>',
      '<path d="M122 98 C80 76 68 40 94 28 C110 24 122 52 126 98" fill="#f7f7f7" stroke="#222" stroke-width="1.4"/>',
      '<path d="M138 98 C180 76 192 40 166 28 C150 24 138 52 134 98" fill="#f7f7f7" stroke="#222" stroke-width="1.4"/>',
      '<path d="M118 98 C116 74 124 66 124 44 L136 44 C136 66 144 74 142 98 Z" fill="#ddd" stroke="#222" stroke-width="1.5"/>',
      '<line x1="112" y1="92" x2="106" y2="48" stroke="#222" stroke-width="1.3"/>',
      '<rect x="101" y="42" width="10" height="7" fill="#555" stroke="#222" stroke-width="1"/>',
      '<line x1="148" y1="92" x2="154" y2="48" stroke="#222" stroke-width="1.3"/>',
      '<rect x="149" y="42" width="10" height="7" fill="#555" stroke="#222" stroke-width="1"/>',
      '<line x1="88" y1="92" x2="58" y2="112" stroke="#222" stroke-width="1"/>',
      num(48, 118, '1'),
      '<line x1="82" y1="54" x2="48" y2="46" stroke="#222" stroke-width="1"/>',
      num(38, 50, '2'),
      '<line x1="130" y1="44" x2="130" y2="20" stroke="#222" stroke-width="1"/>',
      num(130, 15, '3'),
      '<line x1="158" y1="45" x2="204" y2="38" stroke="#222" stroke-width="1"/>',
      num(214, 42, '4'),
    ].join(''));
  }

  if (type === 'leaf') {
    return wrap(280, 145, [
      '<rect x="30" y="20" width="200" height="16" fill="#e6e6e6" stroke="#222" stroke-width="1.4"/>',
      '<rect x="30" y="36" width="200" height="36" fill="#fff" stroke="#222" stroke-width="1.2"/>',
      '<line x1="63" y1="36" x2="63" y2="72" stroke="#222" stroke-width="1"/>',
      '<line x1="96" y1="36" x2="96" y2="72" stroke="#222" stroke-width="1"/>',
      '<line x1="130" y1="36" x2="130" y2="72" stroke="#222" stroke-width="1"/>',
      '<line x1="163" y1="36" x2="163" y2="72" stroke="#222" stroke-width="1"/>',
      '<line x1="196" y1="36" x2="196" y2="72" stroke="#222" stroke-width="1"/>',
      '<rect x="30" y="72" width="200" height="40" fill="#f7f7f7" stroke="#222" stroke-width="1.2"/>',
      '<circle cx="62" cy="92" r="10" fill="#fff" stroke="#222" stroke-width="1.1"/>',
      '<circle cx="105" cy="90" r="11" fill="#fff" stroke="#222" stroke-width="1.1"/>',
      '<circle cx="152" cy="95" r="9" fill="#fff" stroke="#222" stroke-width="1.1"/>',
      '<circle cx="195" cy="89" r="11" fill="#fff" stroke="#222" stroke-width="1.1"/>',
      '<rect x="30" y="112" width="84" height="16" fill="#e6e6e6" stroke="#222" stroke-width="1.4"/>',
      '<rect x="146" y="112" width="84" height="16" fill="#e6e6e6" stroke="#222" stroke-width="1.4"/>',
      '<circle cx="119" cy="120" r="5" fill="#bbb" stroke="#222" stroke-width="1.1"/>',
      '<circle cx="141" cy="120" r="5" fill="#bbb" stroke="#222" stroke-width="1.1"/>',
      num(248, 33, '1'),
      num(248, 59, '2'),
      num(248, 97, '3'),
      num(130, 141, '4'),
    ].join(''));
  }

  if (type === 'fungus') {
    return wrap(240, 150, [
      '<path d="M56 64 C56 20 184 20 184 64 Z" fill="#ddd" stroke="#222" stroke-width="1.8"/>',
      '<rect x="104" y="64" width="32" height="50" fill="#fff" stroke="#222" stroke-width="1.6"/>',
      '<line x1="20" y1="114" x2="220" y2="114" stroke="#222" stroke-width="1.4" stroke-dasharray="4,3"/>',
      '<polyline points="112,114 96,128 74,136" fill="none" stroke="#222" stroke-width="1.3"/>',
      '<polyline points="120,114 122,132 146,140" fill="none" stroke="#222" stroke-width="1.3"/>',
      '<polyline points="128,114 152,126 178,136" fill="none" stroke="#222" stroke-width="1.3"/>',
      num(196, 46, '1'),
      num(156, 92, '2'),
      num(196, 134, '3'),
    ].join(''));
  }

  if (type === 'heart') {
    return wrap(240, 150, [
      '<path d="M56 34 C68 12 106 14 120 30 C134 14 172 12 184 34 C202 64 186 108 128 143 C62 112 40 66 56 34 Z" fill="#fff" stroke="#222" stroke-width="2.5"/>',
      '<path d="M58 35 C70 15 105 16 118 31 L125 139 C64 110 43 66 58 35 Z" fill="#e9e9e9" stroke="none"/>',
      '<path d="M186 68 C181 94 163 116 133 134" fill="none" stroke="#bbb" stroke-width="9"/>',
      '<path d="M119 30 L126 136" fill="none" stroke="#222" stroke-width="4"/>',
      '<path d="M50 64 L78 68 M96 69 L121 66 M121 66 L148 69 M166 68 L191 64" fill="none" stroke="#222" stroke-width="2"/>',
      num(86, 50, '1'),
      num(154, 50, '2'),
      num(92, 98, '3'),
      num(147, 98, '4'),
    ].join(''));
  }

  if (type === 'reflex') {
    return wrap(290, 140, [
      '<rect x="16" y="34" width="38" height="24" fill="#e6e6e6" stroke="#222" stroke-width="1.4"/>',
      '<polyline points="54,46 112,46" fill="none" stroke="#222" stroke-width="1.8"/>',
      '<circle cx="150" cy="70" r="36" fill="#f7f7f7" stroke="#222" stroke-width="1.6"/>',
      '<polygon points="134,54 150,42 166,54 158,70 166,88 150,98 134,88 142,70" fill="#ddd" stroke="#222" stroke-width="1.2"/>',
      '<polyline points="112,46 138,56" fill="none" stroke="#222" stroke-width="1.5"/>',
      '<line x1="146" y1="58" x2="146" y2="82" stroke="#222" stroke-width="2"/>',
      '<polyline points="138,84 112,96 54,96" fill="none" stroke="#222" stroke-width="1.5"/>',
      '<rect x="16" y="84" width="38" height="24" fill="#e6e6e6" stroke="#222" stroke-width="1.4"/>',
      '<line x1="146" y1="76" x2="150" y2="111" stroke="#222" stroke-width="1"/>',
      num(35, 26, '1'),
      num(88, 38, '2'),
      num(150, 124, '3'),
      num(88, 114, '4'),
      num(35, 126, '5'),
    ].join(''));
  }

  if (type === 'eye') {
    return wrap(280, 140, [
      '<circle cx="136" cy="70" r="50" fill="#fff" stroke="#222" stroke-width="1.8"/>',
      '<path d="M90 50 C76 62 76 78 90 90" fill="#efefef" stroke="#222" stroke-width="1.8"/>',
      '<path d="M104 52 C98 62 98 78 104 88 C112 78 112 62 104 52 Z" fill="#ddd" stroke="#222" stroke-width="1.4"/>',
      '<path d="M136 26 C168 26 180 48 180 70 C180 92 168 114 136 114" fill="none" stroke="#222" stroke-width="2.2" stroke-dasharray="4,2"/>',
      '<rect x="184" y="64" width="44" height="12" fill="#e6e6e6" stroke="#222" stroke-width="1.4"/>',
      '<line x1="80" y1="60" x2="46" y2="54" stroke="#222" stroke-width="1"/>',
      num(36, 58, '1'),
      '<line x1="104" y1="52" x2="104" y2="18" stroke="#222" stroke-width="1"/>',
      num(104, 14, '2'),
      '<line x1="173" y1="44" x2="212" y2="26" stroke="#222" stroke-width="1"/>',
      num(222, 28, '3'),
      '<line x1="210" y1="76" x2="244" y2="96" stroke="#222" stroke-width="1"/>',
      num(254, 102, '4'),
    ].join(''));
  }

  return '';
}

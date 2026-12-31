// Движок страницы «ЕГЭ по географии 2027»: варианты, проверка, частичные баллы, SVG-графики и карта.
import {
  ERRORS, FAQ, FORMULAS, META, READING_TEXTS, SCALE_EGE, STRUCTURE, TASKS_1, TYPE_ORDER, WEEKLY_PLAN,
} from './egegeo-dannye-1.js';
import { TASKS_1B, TASKS_2, VARIANTS } from './egegeo-dannye-2.js';
import { kartaMira } from './karta-mira.js';

export {
  ERRORS, FAQ, FORMULAS, META, READING_TEXTS, SCALE_EGE, STRUCTURE, TYPE_ORDER, VARIANTS, WEEKLY_PLAN,
};

export const TASKS = [...TASKS_1, ...TASKS_1B, ...TASKS_2];
const TASK_MAP = new Map(TASKS.map((t) => [t.id, t]));

export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
})[c]);

export function sklonenie(n, f1, f2, f5) {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return f5;
  if (b === 1) return f1;
  if (b >= 2 && b <= 4) return f2;
  return f5;
}

export const ballySlovo = (n) => `${n} ${sklonenie(n, 'балл', 'балла', 'баллов')}`;

export function testovyyBall(primary) {
  const p = Math.trunc(Number(primary));
  if (!Number.isFinite(p) || p < 0 || p > META.maxPoints) {
    throw new RangeError(`Недопустимый первичный балл: ${primary}`);
  }
  return SCALE_EGE[p];
}

export function ocenkaPoBallam(primary) {
  const t = testovyyBall(primary);
  if (t >= 68) return 5;
  if (t >= 51) return 4;
  if (t >= 37) return 3;
  return 2;
}

export function zadaniyaPoTipu(tp) {
  const key = String(tp);
  return TASKS.filter((t) => t.type === key);
}

export function gotovyyVariant(idx) {
  const i = Math.abs(Math.trunc(idx)) % VARIANTS.length;
  return VARIANTS[i].map((id) => TASK_MAP.get(id)).filter(Boolean);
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
  let textKey = null; // № 21–23 выполняются по одному тексту
  return TYPE_ORDER.map((tp) => {
    let pool = zadaniyaPoTipu(tp);
    if (tp === '22' || tp === '23') pool = pool.filter((t) => t.textKey === textKey);
    const pick = pool[Math.floor(rnd() * pool.length)];
    if (tp === '21') textKey = pick.textKey;
    return pick;
  });
}

export function summaBallov(list) {
  return list.reduce((s, t) => s + (t ? t.maxPoints : 0), 0);
}

export function normOtvet(raw) {
  let s = String(raw ?? '').trim().toLowerCase();
  s = s.replace(/ё/g, 'е').replace(/−/g, '-').replace(/–/g, '-').replace(/\u00a0/g, ' ');
  s = s.replace(/,/g, '.');
  s = s.replace(/\s*(тыс\.?\s*чел\.?|человек|чел\.?|км²?|млн\s*т|млрд\s*м³|мм|ч\.?|%|г\/м³)\s*$/g, '');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function normDigits(raw) {
  return String(raw ?? '').replace(/[^0-9]/g, '');
}

export function proveritOtvet(task, raw) {
  if (!task) return { ok: false, bally: 0, max: 0, manual: false };
  if (task.part === 2) return { ok: false, bally: 0, max: task.maxPoints, manual: true };

  const max = task.maxPoints;
  if (task.kind === 'word') {
    const got = normOtvet(raw).replace(/\s+/g, ' ');
    const valid = [task.answer, ...(task.alts ?? [])].map((x) => normOtvet(x).replace(/\s+/g, ' '));
    const ok = got.length > 0 && valid.includes(got);
    return { ok, bally: ok ? max : 0, max, manual: false };
  }

  if (task.kind === 'num') {
    const cleaned = normOtvet(raw).replace(/\s+/g, '');
    if (!cleaned || cleaned === '-') return { ok: false, bally: 0, max, manual: false };
    const g = Number(cleaned);
    const w = Number(String(task.answer).replace(',', '.').replace('−', '-'));
    const ok = Number.isFinite(g) && Number.isFinite(w) && Math.abs(g - w) < 1e-6;
    return { ok, bally: ok ? max : 0, max, manual: false };
  }

  if (task.kind === 'order') {
    const got = normDigits(raw);
    const want = normDigits(task.answer);
    const ok = got === want;
    return { ok, bally: ok ? max : 0, max, manual: false };
  }

  if (task.kind === 'match') {
    const got = normDigits(raw);
    const want = normDigits(task.answer);
    if (got.length !== want.length) return { ok: false, bally: 0, max, manual: false };
    let diffs = 0;
    for (let i = 0; i < want.length; i++) if (got[i] !== want[i]) diffs += 1;
    if (diffs === 0) return { ok: true, bally: max, max, manual: false };
    if (max === 2 && diffs === 1) return { ok: false, bally: 1, max, manual: false };
    return { ok: false, bally: 0, max, manual: false };
  }

  if (task.kind === 'multi') {
    const gotArr = [...normDigits(raw)];
    const wantArr = [...normDigits(task.answer)];
    const gotSet = new Set(gotArr);
    const wantSet = new Set(wantArr);
    const sortedGot = [...gotSet].sort().join('');
    const sortedWant = [...wantSet].sort().join('');
    // exact match (with no duplicate extra symbols)
    if (gotArr.length === gotSet.size && sortedGot === sortedWant) {
      return { ok: true, bally: max, max, manual: false };
    }
    if (max === 2) {
      let missing = 0;
      let extra = 0;
      for (const c of wantSet) if (!gotSet.has(c)) missing += 1;
      for (const c of gotSet) if (!wantSet.has(c)) extra += 1;
      if (gotArr.length === gotSet.size && (missing + extra === 1 || (missing === 1 && extra === 1))) {
        return { ok: false, bally: 1, max, manual: false };
      }
    }
    return { ok: false, bally: 0, max, manual: false };
  }

  return { ok: false, bally: 0, max, manual: false };
}

export function podgotovkaPoTemam(weakTypes = [], targetTest = 60, examDateStr = '2027-06-01', nowDate = new Date()) {
  const weakSet = new Set(weakTypes.map(String));
  const exam = new Date(examDateStr);
  const diffDays = Number.isNaN(exam.getTime()) ? 56 : Math.max(7, Math.round((exam - nowDate) / 86400000));
  const weeks = Math.max(2, Math.min(12, Math.round(diffDays / 7)));
  let targetPrimary = META.maxPoints;
  for (let p = 0; p <= META.maxPoints; p++) {
    if (SCALE_EGE[p] >= targetTest) {
      targetPrimary = p;
      break;
    }
  }
  const priority = STRUCTURE
    .filter(([tp]) => weakSet.has(tp))
    .map(([tp, name, pts]) => ({ type: tp, name, points: pts }));
  const fallback = priority.length
    ? priority
    : STRUCTURE.slice(0, 6).map(([tp, name, pts]) => ({ type: tp, name, points: pts }));
  const gain = fallback.reduce((s, r) => s + r.points, 0);
  const calendar = WEEKLY_PLAN.slice(0, Math.min(WEEKLY_PLAN.length, weeks)).map(([w, txt], idx) => [
    w,
    idx === 0 && priority.length ? `Сначала повторите: № ${priority.map((x) => x.type).join(', ')}. ${txt}` : txt,
  ]);
  return {
    targetTest,
    targetPrimary,
    weeks,
    priority: fallback,
    gain,
    calendar,
  };
}

const PUNKT = /^(?:[1-6]|[А-В])\) /;
/** Условие по строкам: варианты ответа – каждый с новой строки. */
export function strokiUsloviya(s) {
  const t = String(s ?? '');
  const znak = /шкалой 1\)/.test(t) ? 'А-В' : '1-6А-В';
  const r = t.replace(new RegExp(`(?<=[:.;,] )(?=[${znak}]\\) )`, 'g'), '\n');
  if (r === t) return t.split('\n').map((x) => x.trim()).filter(Boolean);
  return r.replace(/(?<=\. )(?=(?:Данные|В ответе|Запиши(?:те)?|Условные данные|Список)[ :])/g, '\n').split('\n').map((x) => x.trim()).filter(Boolean).map((x) => (PUNKT.test(x) ? x.replace(/[;,.]$/, '') : x));
}
/** Условие на экране; если данные уже есть в таблице под условием, пункты не повторяем. */
export const uslovieHtml = (t) => strokiUsloviya(t.prompt).filter((x) => !(t.table && PUNKT.test(x))).map((x) => `<span class="eggeo-str${PUNKT.test(x) ? ' eggeo-punkt' : ''}">${esc(x)}</span>`).join(' ');
/** Условие на листе: короткие пункты – в одну строку. */
export function strokiLista(s) {
  const out = [];
  let gr = [];
  const sbros = () => {
    if (gr.some((x) => x.length > 30)) out.push(...gr);
    else for (const [i, x] of gr.entries()) if (i && `${out.at(-1)}     ${x}`.length <= 68) out[out.length - 1] += ` \u00a0 \u00a0 ${x}`; else out.push(x);
    gr = [];
  };
  for (const x of strokiUsloviya(s)) if (PUNKT.test(x)) gr.push(x); else { sbros(); out.push(x); }
  sbros();
  return out;
}

// ---------- SVG-генераторы (только rect, line, polyline, polygon, circle, path, text; без aria-label) ----------

function svgSectors({ items }) {
  // 3 stacked horizontal bars showing СХ (dark), П (mid), У (light) in %
  const W = 320;
  const H = 148;
  let out = `<svg viewBox="0 0 ${W} ${H}">`;
  out += '<rect x="0" y="0" width="320" height="148" fill="#fff"/>';
  // Legend at top
  out += '<rect x="28" y="10" width="12" height="10" fill="#444" stroke="#222" stroke-width="0.8"/>';
  out += '<text x="44" y="19" font-size="10.5" fill="#222">СХ</text>';
  out += '<rect x="92" y="10" width="12" height="10" fill="#bbb" stroke="#222" stroke-width="0.8"/>';
  out += '<text x="108" y="19" font-size="10.5" fill="#222">Пром.</text>';
  out += '<rect x="172" y="10" width="12" height="10" fill="#eee" stroke="#222" stroke-width="0.8"/>';
  out += '<text x="188" y="19" font-size="10.5" fill="#222">Услуги</text>';

  const x0 = 32;
  const bw = 264;
  items.forEach(([ag, ind, srv], i) => {
    const y = 34 + i * 32;
    const w1 = (ag / 100) * bw;
    const w2 = (ind / 100) * bw;
    const w3 = bw - w1 - w2;
    out += `<text x="16" y="${y + 14}" font-size="11" font-weight="700" text-anchor="middle" fill="#222">${i + 1})</text>`;
    out += `<rect x="${x0}" y="${y}" width="${w1.toFixed(1)}" height="20" fill="#444" stroke="#222" stroke-width="0.8"/>`;
    out += `<rect x="${(x0 + w1).toFixed(1)}" y="${y}" width="${w2.toFixed(1)}" height="20" fill="#bbb" stroke="#222" stroke-width="0.8"/>`;
    out += `<rect x="${(x0 + w1 + w2).toFixed(1)}" y="${y}" width="${w3.toFixed(1)}" height="20" fill="#eee" stroke="#222" stroke-width="0.8"/>`;
    if (w1 >= 24) out += `<text x="${(x0 + w1 / 2).toFixed(1)}" y="${y + 13}" font-size="10" text-anchor="middle" fill="#fff">${ag}</text>`;
    if (w2 >= 24) out += `<text x="${(x0 + w1 + w2 / 2).toFixed(1)}" y="${y + 13}" font-size="10" text-anchor="middle" fill="#222">${ind}</text>`;
    if (w3 >= 24) out += `<text x="${(x0 + w1 + w2 + w3 / 2).toFixed(1)}" y="${y + 13}" font-size="10" text-anchor="middle" fill="#222">${srv}</text>`;
  });
  // Axis
  out += `<line x1="${x0}" y1="128" x2="${x0 + bw}" y2="128" stroke="#222" stroke-width="1"/>`;
  [0, 25, 50, 75, 100].forEach((v) => {
    const tx = x0 + (v / 100) * bw;
    out += `<line x1="${tx.toFixed(1)}" y1="128" x2="${tx.toFixed(1)}" y2="132" stroke="#222" stroke-width="0.8"/>`;
    out += `<text x="${tx.toFixed(1)}" y="142" font-size="10" text-anchor="middle" fill="#333">${v} %</text>`;
  });
  out += '</svg>';
  return out;
}

function svgIsolines({ levels, pts, unit, rev = false }) {
  const W = 320;
  const H = 160;
  const step = levels[1] - levels[0];
  const minV = levels[0] - step;
  const maxV = levels[2] + step;
  const ys = [12, 58, 104, 142];
  const dx = [0, -10, 8, -4];
  // rev: значения растут справа налево, чтобы ответ не читался по порядку точек слева направо
  const lineX = (i) => {
    const x = 26 + ((levels[i] - minV) / (maxV - minV)) * 268 + (i - 1) * 6;
    return rev ? 320 - x : x;
  };
  const xAt = (i, y) => {
    const k = ys.findIndex((v, j) => j > 0 && y <= v);
    const u = (y - ys[k - 1]) / (ys[k] - ys[k - 1]);
    return lineX(i) + dx[k - 1] + (dx[k] - dx[k - 1]) * u;
  };
  let out = `<svg viewBox="0 0 ${W} ${H}">`;
  out += '<rect x="12" y="10" width="296" height="134" fill="#fff" stroke="#222" stroke-width="1"/>';
  levels.forEach((lv, i) => {
    const x = lineX(i);
    out += `<polyline points="${ys.map((y, k) => `${(x + dx[k]).toFixed(1)},${y}`).join(' ')}" fill="none" stroke="#555" stroke-width="1.2"/>`;
    out += `<rect x="${(x - 16).toFixed(1)}" y="16" width="32" height="12" fill="#fff"/>`;
    out += `<text x="${x.toFixed(1)}" y="25" font-size="10" text-anchor="middle" fill="#222">${lv}</text>`;
  });
  pts.forEach(([num, val], idx) => {
    const py = 54 + idx * 32;
    // точку ставим между изолиниями на её высоте, не ближе 13 px к линии
    const n = levels.filter((lv) => val > lv).length; // сколько изолиний ниже значения
    const dir = rev ? -1 : 1;
    const lo = n === 0 ? xAt(0, py) - dir * 60 : xAt(n - 1, py);
    const hi = n === 3 ? xAt(2, py) + dir * 60 : xAt(n, py);
    const from = n === 0 ? minV : levels[n - 1];
    const to = n === 3 ? maxV : levels[n];
    const gap = Math.abs(hi - lo);
    const part = Math.max(13 / gap, Math.min(1 - 13 / gap, (val - from) / (to - from)));
    const px = lo + (hi - lo) * part;
    out += `<circle cx="${px.toFixed(1)}" cy="${py}" r="8.5" fill="#ffe27a" stroke="#222" stroke-width="1.1"/>`;
    out += `<text x="${px.toFixed(1)}" y="${py + 3.5}" font-size="10" font-weight="700" text-anchor="middle" fill="#222">${num}</text>`;
  });
  out += `<text x="160" y="155" font-size="10" text-anchor="middle" fill="#444">Изолинии (${esc(unit)})</text>`;
  out += '</svg>';
  return out;
}

function svgMigBars({ flows }) {
  const W = 320;
  const H = 162;
  const maxV = Math.max(...flows.flatMap((f) => [f[1], f[2]])) * 1.15;
  const x0 = 104;
  const bw = 194;
  let out = `<svg viewBox="0 0 ${W} ${H}">`;
  out += '<rect x="0" y="0" width="320" height="162" fill="#fff"/>';
  out += '<rect x="104" y="8" width="12" height="9" fill="#444" stroke="#222" stroke-width="0.7"/>';
  out += '<text x="120" y="16" font-size="10" fill="#222">Прибывшие</text>';
  out += '<rect x="196" y="8" width="12" height="9" fill="#ccc" stroke="#222" stroke-width="0.7"/>';
  out += '<text x="212" y="16" font-size="10" fill="#222">Выбывшие</text>';
  flows.forEach(([lbl, a, b], i) => {
    const y = 30 + i * 38;
    const wa = (a / maxV) * bw;
    const wb = (b / maxV) * bw;
    out += `<text x="98" y="${y + 15}" font-size="10" text-anchor="end" fill="#222">${esc(lbl)}</text>`;
    out += `<rect x="${x0}" y="${y}" width="${wa.toFixed(1)}" height="12" fill="#444" stroke="#222" stroke-width="0.7"/>`;
    out += `<text x="${(x0 + wa + 4).toFixed(1)}" y="${y + 9.5}" font-size="10" fill="#222">${String(a).replace('.', ',')}</text>`;
    out += `<rect x="${x0}" y="${y + 14}" width="${wb.toFixed(1)}" height="12" fill="#ccc" stroke="#222" stroke-width="0.7"/>`;
    out += `<text x="${(x0 + wb + 4).toFixed(1)}" y="${y + 23.5}" font-size="10" fill="#222">${String(b).replace('.', ',')}</text>`;
  });
  out += `<line x1="${x0}" y1="26" x2="${x0}" y2="142" stroke="#222" stroke-width="1"/>`;
  out += `<line x1="${x0}" y1="142" x2="${x0 + bw}" y2="142" stroke="#222" stroke-width="1"/>`;
  out += '<text x="200" y="156" font-size="10" text-anchor="middle" fill="#444">тыс. человек</text>';
  out += '</svg>';
  return out;
}

function svgErosion({ steep, open }) {
  const W = 320;
  const H = 148;
  let out = `<svg viewBox="0 0 ${W} ${H}">`;
  out += '<rect x="12" y="10" width="296" height="120" fill="#fff" stroke="#222" stroke-width="1"/>';
  // Three zones: 1 (left), 2 (center), 3 (right)
  [1, 2, 3].forEach((n) => {
    const x = 18 + (n - 1) * 98;
    const isSteep = n === steep;
    const isOpen = n === open;
    out += `<rect x="${x}" y="18" width="88" height="104" fill="${isOpen ? '#fff' : '#eee'}" stroke="#555" stroke-width="0.9"/>`;
    const step = isSteep ? 12 : 28;
    for (let y = 26; y <= 114; y += step) {
      out += `<line x1="${x + 2}" y1="${y}" x2="${x + 86}" y2="${y + (isSteep ? 5 : 2)}" stroke="#666" stroke-width="0.8"/>`;
    }
    if (!isOpen) {
      // vegetation dots
      for (let gx = x + 14; gx < x + 80; gx += 18) {
        out += `<circle cx="${gx}" cy="84" r="3" fill="#fff" stroke="#222" stroke-width="0.8"/>`;
        out += `<circle cx="${gx + 6}" cy="46" r="3" fill="#fff" stroke="#222" stroke-width="0.8"/>`;
      }
    }
    out += `<circle cx="${x + 44}" cy="68" r="9.5" fill="#ffe27a" stroke="#222" stroke-width="1.1"/>`;
    out += `<text x="${x + 44}" y="71.5" font-size="10.5" font-weight="700" text-anchor="middle" fill="#222">${n}</text>`;
  });
  out += '<text x="160" y="142" font-size="10" text-anchor="middle" fill="#444">Кружки – кустарник, белый – пашня</text>';
  out += '</svg>';
  return out;
}

function svgPyramid({ bars }) {
  const W = 320;
  const H = 152;
  const cx = 160;
  const maxB = 50;
  const scale = 2.3;
  const labels = ['0–14', '15–29', '30–44', '45–59', '60+'];
  let out = `<svg viewBox="0 0 ${W} ${H}">`;
  out += '<rect x="0" y="0" width="320" height="152" fill="#fff"/>';
  out += '<text x="95" y="14" font-size="10.5" text-anchor="middle" fill="#222">Мужчины</text>';
  out += '<text x="225" y="14" font-size="10.5" text-anchor="middle" fill="#222">Женщины</text>';
  bars.forEach(([m, f], i) => {
    // bottom = youngest
    const y = 104 - i * 19;
    const wm = Math.min(maxB, m) * scale;
    const wf = Math.min(maxB, f) * scale;
    out += `<rect x="${(cx - wm).toFixed(1)}" y="${y}" width="${wm.toFixed(1)}" height="14" fill="#666" stroke="#222" stroke-width="0.7"/>`;
    out += `<rect x="${cx}" y="${y}" width="${wf.toFixed(1)}" height="14" fill="#ccc" stroke="#222" stroke-width="0.7"/>`;
    out += `<rect x="${cx - 17}" y="${y + 2}" width="34" height="10" fill="#fff"/>`;
    out += `<text x="${cx}" y="${y + 10}" font-size="9.5" text-anchor="middle" fill="#222">${labels[i]}</text>`;
  });
  out += `<line x1="40" y1="126" x2="280" y2="126" stroke="#222" stroke-width="1"/>`;
  out += `<line x1="${cx}" y1="20" x2="${cx}" y2="126" stroke="#222" stroke-width="0.9"/>`;
  out += '<text x="160" y="144" font-size="10" text-anchor="middle" fill="#444">Возрастные группы (лет)</text>';
  out += '</svg>';
  return out;
}

export function svgZadaniya(task) {
  if (!task || !task.svgType) return '';
  if (task.svgType === 'karta') {
    const raw = kartaMira({ ...task.svgData, W: 320, r: 8.5 });
    return raw.replace(/\s+(?:role|aria-label)="[^"]*"/g, '').replace(/font-size="8"/g, 'font-size="10"');
  }
  if (task.svgType === 'sectors') return svgSectors(task.svgData);
  if (task.svgType === 'isolines') return svgIsolines(task.svgData);
  if (task.svgType === 'migbars') return svgMigBars(task.svgData);
  if (task.svgType === 'erosion') return svgErosion(task.svgData);
  if (task.svgType === 'pyramid') return svgPyramid(task.svgData);
  return '';
}

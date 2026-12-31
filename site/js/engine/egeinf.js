// Движок ЕГЭ по информатике (КЕГЭ, 2027 год): проверка ответов, перевод баллов, сборка вариантов, SVG-графы и план подготовки.
import { META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from './egeinf-dannye.js';
import { sdelatFayl as fayl1 } from './egeinf-fayly-1.js';
import { sdelatFayl as fayl2 } from './egeinf-fayly-2.js';

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const sklonenie = (n, one, two, five) => {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 19) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
};

export const ballySlovo = (n) => `${n} ${sklonenie(n, 'балл', 'балла', 'баллов')}`;

const STRUCT_MAP = new Map(STRUCTURE.map((r) => [String(r[0]), r]));

export const nazvanieNomera = (tp) => STRUCT_MAP.get(String(tp))?.[1] ?? `Задание ${tp}`;
export const maxBallovNomera = (tp) => Number(STRUCT_MAP.get(String(tp))?.[2] ?? 1);

export const testovyyBall = (primary, scale = META.scale) => {
  const x = Number(primary);
  if (!Number.isInteger(x) || x < 0 || x >= scale.length) {
    throw new Error('Некорректное число первичных баллов');
  }
  return scale[x];
};

export const porogStatus = (testScore) => {
  const x = Number(testScore);
  if (x >= META.minScoreVuz) return 'выше порога Минобрнауки (46)';
  if (x >= META.minScorePass) return 'порог сдачи пройден (40), ниже порога вузов Минобрнауки (46)';
  return 'ниже минимального порога (40)';
};

// Ответ → список частей: буквы, коды и числа; разделители – пробел, запятая, точка с запятой, новая строка
export const chasti = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/[−–]/g, '-')
  .split(/[\s,;]+/)
  .map((s) => s.replace(/[.!]+$/, ''))
  .filter(Boolean);
export const normOtvet = (raw) => chasti(raw).join(' ');

// в № 2 буквы часто набирают русскими «х» и «у»
const bukvy = (s) => s.replace(/х/g, 'x').replace(/у/g, 'y').replace(/ /g, '');

export function proveritOtvet(task, raw) {
  const maxBally = task ? maxBallovNomera(task.type) : 0;
  const u = chasti(raw);
  if (!task || !u.length) return { verno: false, bally: 0, pusto: true, maxBally };
  const w = chasti(task.answer);
  const tp = String(task.type);
  const verno = tp === '2' ? bukvy(u.join('')) === w.join('') : u.join(' ') === w.join(' ');
  let bally = verno ? maxBally : 0;
  if (!verno && tp === '26' && u.length <= 2) bally = u.some((s, i) => s === w[i]) || (u.length === 2 && u[0] === w[1] && u[1] === w[0]) ? 1 : 0;
  if (!verno && tp === '27' && u.length === 4) bally = [0, 2].some((i) => u[i] === w[i] && u[i + 1] === w[i + 1]) ? 1 : 0;
  return { verno, bally, pusto: false, maxBally };
}

// Файлы к задаче: содержимое строится в браузере по записи gen, поэтому страница лёгкая
const KESH = new Map();
export const faylyZadachi = (t) => (t?.files ?? (t?.file ? [t.file] : []));
export function soderzhimoe(t, f) {
  if (!KESH.has(f.name)) KESH.set(f.name, (Number(t.type) <= 14 ? fayl1 : fayl2)(f.gen));
  return KESH.get(f.name);
}

export const summaBallov = (list) => list.reduce((s, t) => s + maxBallovNomera(t.type), 0);

const enrichTask = (t) => (t ? {
  ...t,
  title: t.title ?? nazvanieNomera(t.type),
  points: t.points ?? maxBallovNomera(t.type),
  displayAnswer: (String(t.type) === '25' ? String(t.answer).replace(/(\S+ \S+) /g, '$1; ') : String(t.answer)).replace(/-(?=\d)/g, '−'),
} : null);

const BY_ID = new Map(TASKS.map((t) => [t.id, enrichTask(t)]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === String(type)).map(enrichTask);

export function gotovyyVariant(idx) {
  const i = Math.max(0, Math.min(VARIANTS.length - 1, Number(idx) || 0));
  return VARIANTS[i].map((id) => BY_ID.get(id)).filter(Boolean);
}

function lcg(seed) {
  let s = (Number(seed) >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function sobratVariant(seed) {
  const rnd = seed === undefined ? Math.random : lcg(seed);
  const igra = 1 + Math.floor(rnd() * 8);
  return TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    const pick = Math.floor(rnd() * pool.length);
    return pool.find((t) => t.igra === igra) ?? pool[pick];
  });
}

const kletka = (c) => (c === '' ? '&nbsp;' : esc(c));
/** Таблица из условия: длины дорог (№ 1) или фрагмент таблицы истинности (№ 2). */
export function tablicaUsloviya(t) {
  const r = t?.data?.matrica ?? t?.data?.tablica;
  if (!r) return '';
  const [sh, ...st] = r;
  return `<div class="sk-shirokaya"><table class="sheets egenf-tbl egenf-usl"><thead><tr>${sh.map((c) => `<th>${kletka(c)}</th>`).join('')}</tr></thead><tbody>${st.map((s) => `<tr>${s.map((c, i) => (t.data.matrica && !i ? `<th>${kletka(c)}</th>` : `<td>${kletka(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
}

/** Первые строки файла – чтобы увидеть формат, не скачивая. */
export function nachaloFayla(t, f, strok = 6) {
  const s = soderzhimoe(t, f);
  const kusok = s.slice(0, 4000).split('\n').slice(0, strok).map((l) => (l.length > 90 ? `${l.slice(0, 90)}…` : l));
  return `<p class="hint">${esc(f.name)}, начало:</p><pre class="egenf-code"><code>${esc(kusok.join('\n'))}</code></pre>`;
}

/** Поле Робота (№ 18): числа и стены. */
export function svgPolya(t) {
  if (!t?.data?.walls) return '';
  const chisla = soderzhimoe(t, faylyZadachi(t)[0]).trim().split('\n').map((s) => s.split(';'));
  const k = 26; const n = t.data.rows; const m = t.data.cols; const o = 2;
  let b = `<rect x="0" y="0" width="${m * k + 2 * o}" height="${n * k + 2 * o}" fill="#fff"/>`;
  for (let i = 0; i <= n; i++) b += `<line x1="${o}" y1="${o + i * k}" x2="${o + m * k}" y2="${o + i * k}" stroke="#ccc" stroke-width="1"/>`;
  for (let i = 0; i <= m; i++) b += `<line x1="${o + i * k}" y1="${o}" x2="${o + i * k}" y2="${o + n * k}" stroke="#ccc" stroke-width="1"/>`;
  chisla.forEach((r, i) => r.forEach((c, j) => { b += `<text x="${o + j * k + k / 2}" y="${o + i * k + 17}" font-size="11" text-anchor="middle" fill="#222">${esc(c)}</text>`; }));
  for (const [r1, c1, r2] of t.data.walls) { const x = o + c1 * k; const y = o + r1 * k; b += r1 === r2 ? `<line x1="${x}" y1="${y - k}" x2="${x}" y2="${y}" stroke="#b30062" stroke-width="3"/>` : `<line x1="${x - k}" y1="${y}" x2="${x}" y2="${y}" stroke="#b30062" stroke-width="3"/>`; }
  return `<div class="egenf-pole"><svg width="${m * k + 2 * o}" height="${n * k + 2 * o}" viewBox="0 0 ${m * k + 2 * o} ${n * k + 2 * o}" role="img" aria-label="Поле Робота с числами и стенами">${b}</svg></div><p class="hint">Толстые линии – стены. Поле листается вбок.</p>`;
}

// SVG-схема графа для задания 1 без <path>, чтобы без потерь переносилась на листы А4
export function svgZadaniya(task) {
  if (task?.svgType !== 'graph' || !task.data?.nodes || !task.data?.edges) return '';
  const { nodes, edges } = task.data;
  const W = 280;
  const H = 170;
  let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
  edges.forEach(([u, v, w]) => {
    const [lu, x1, y1] = nodes[u];
    const [lv, x2, y2] = nodes[v];
    body += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#444" stroke-width="1.8"/>`;
    if (w !== '') {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      let dx = 0;
      let dy = -6;
      if (lu === 'A' && lv === 'D') { dy = 14; }
      else if (lu === 'B' && lv === 'C') { dx = 14; dy = 4; }
      else if (lu === 'A' && lv === 'C') { dy = 13; dx = -4; }
      else if (lu === 'C' && lv === 'D') { dy = 13; dx = 4; }
      body += `<rect x="${(mx + dx - 10).toFixed(1)}" y="${(my + dy - 10).toFixed(1)}" width="20" height="14" fill="#fff" rx="2"/>`;
      body += `<text x="${(mx + dx).toFixed(1)}" y="${(my + dy + 1).toFixed(1)}" font-size="12" font-weight="700" text-anchor="middle" fill="#b30062">${esc(w)}</text>`;
    }
  });
  nodes.forEach(([lbl, x, y]) => {
    body += `<circle cx="${x}" cy="${y}" r="14" fill="#ffe27a" stroke="#222" stroke-width="2"/>`;
    body += `<text x="${x}" y="${y + 5}" font-size="14" font-weight="700" text-anchor="middle" fill="#222">${esc(lbl)}</text>`;
  });
  return `<svg class="egenf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема дорог между пунктами">${body}</svg>`;
}

export function podgotovkaPoTemam(weakTypes, targetScore = 80, targetDateStr = '', todayDate = new Date()) {
  const unique = [...new Set(weakTypes.map(String))].filter((tp) => TYPE_ORDER.includes(tp));
  const defaultByScore = {
    60: ['1', '2', '4', '5', '6', '7', '8', '10', '11', '14', '16', '19', '23'],
    80: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '22', '23'],
    90: TYPE_ORDER.slice(),
  };
  const tgt = Number(targetScore);
  const items = unique.length ? unique : (defaultByScore[tgt] ?? defaultByScore[80]);
  const needPrimary = tgt <= 60 ? 14 : tgt <= 80 ? 21 : 25;

  let daysLeft = 56;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const weeks = Math.max(1, Math.min(12, Math.ceil(daysLeft / 7)));
  const perWeek = Math.max(1, Math.ceil(items.length / weeks));
  const calendar = [];
  for (let w = 0; w < weeks; w++) {
    const slice = items.slice(w * perWeek, (w + 1) * perWeek);
    if (!slice.length) {
      calendar.push({ week: w + 1, types: [], text: 'Полный пробный вариант КЕГЭ на время (235 минут) и разбор ошибок.' });
    } else {
      calendar.push({
        week: w + 1,
        types: slice,
        text: slice.map((tp) => `№ ${tp} (${nazvanieNomera(tp)})`).join(', '),
      });
    }
  }

  return {
    daysLeft,
    weeks,
    targetScore: tgt,
    targetPrimary: needPrimary,
    topics: items.map((tp) => ({ type: tp, title: nazvanieNomera(tp) })),
    calendar,
  };
}

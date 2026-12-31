// Движок ОГЭ по информатике 2027: проверка ответов, оценка, сборка вариантов, SVG-схемы и план подготовки.
import { CSV_DEMO, META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from './ogeinf-slova.js';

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

export const ocenkaPoBallam = (n, scale = META.scale) => {
  const x = Number(n);
  if (!Number.isInteger(x) || x < 0 || x > scale[3]) throw new Error('Некорректное число баллов');
  return 2 + scale.findIndex((limit) => x <= limit);
};

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/,/g, '.')
  .replace(/[.!]+$/, '')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true };
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  const verno = u === want;
  return { verno, bally: verno ? task.points : 0, pusto: false };
}

export const summaBallov = (list) => list.reduce((s, t) => s + (t?.points ?? 0), 0);

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === type);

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
  return TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    const pick = Math.floor(rnd() * pool.length);
    return pool[pick];
  });
}

export function matrixOf(nodes, edges) {
  const idx = Object.fromEntries(nodes.map((n, i) => [n, i]));
  const m = nodes.map(() => nodes.map(() => ''));
  for (const [a, b, w] of edges) {
    m[idx[a]][idx[b]] = String(w);
    m[idx[b]][idx[a]] = String(w);
  }
  return m;
}

export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  const d = task.data;

  // Таблица расстояний для задания 4 (без <path>, только rect/line/text)
  if (task.svgType === 'table') {
    const n = d.nodes.length;
    const cell = 38;
    const W = (n + 1) * cell + 8;
    const H = (n + 1) * cell + 8;
    const mat = matrixOf(d.nodes, d.edges);
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`;
    for (let r = 0; r <= n; r++) {
      for (let c = 0; c <= n; c++) {
        const x = 4 + c * cell;
        const y = 4 + r * cell;
        const head = r === 0 || c === 0;
        const diag = r === c && r > 0;
        const fill = head ? '#ffe27a' : diag ? '#eeeeee' : '#ffffff';
        body += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${fill}" stroke="#222" stroke-width="1"/>`;
        let txt = '';
        if (r === 0 && c > 0) txt = d.nodes[c - 1];
        else if (c === 0 && r > 0) txt = d.nodes[r - 1];
        else if (r > 0 && c > 0 && !diag) txt = mat[r - 1][c - 1];
        if (txt) {
          body += `<text x="${x + cell / 2}" y="${y + cell / 2 + 5}" font-size="14" font-weight="${head ? '700' : '400'}" text-anchor="middle" fill="#222">${esc(txt)}</text>`;
        }
      }
    }
    return `<svg class="ogenf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Таблица расстояний между пунктами">${body}</svg>`;
  }

  // Круги Эйлера для задания 8
  if (task.svgType === 'euler') {
    const W = 280, H = 172;
    const body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
      <circle cx="110" cy="96" r="50" fill="#ffe27a" fill-opacity="0.45" stroke="#222" stroke-width="1.8"/>
      <circle cx="170" cy="96" r="50" fill="#cfe3ff" fill-opacity="0.55" stroke="#222" stroke-width="1.8"/>
      <circle cx="110" cy="96" r="50" fill="none" stroke="#222" stroke-width="1.8"/>
      <text x="78" y="18" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${esc(d.w1)}</text>
      <text x="78" y="35" font-size="12" text-anchor="middle" fill="#444">весь круг: ${d.a}</text>
      <text x="202" y="18" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${esc(d.w2)}</text>
      <text x="202" y="35" font-size="12" text-anchor="middle" fill="#444">весь круг: ${d.b}</text>
      <text x="140" y="101" font-size="13" font-weight="700" text-anchor="middle" fill="#b30062">${d.mode === 'or' ? d.c : '?'}</text>
      <text x="140" y="164" font-size="11" text-anchor="middle" fill="#444">тысяч страниц</text>`;
    return `<svg class="ogenf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Круги Эйлера для поисковых запросов">${body}</svg>`;
  }

  // Ориентированный граф для задания 9 (стрелки из line + polygon, без <path>)
  if (task.svgType === 'graph') {
    const W = 340, H = 180;
    const pos = {
      'А': [42, 90],
      'Б': [124, 38],
      'В': [124, 142],
      'Г': [214, 38],
      'Д': [214, 142],
      'Е': [298, 90],
    };
    const r = 16;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`;
    for (const [u, v] of d.edges) {
      const [x1, y1] = pos[u];
      const [x2, y2] = pos[v];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const sx = x1 + ux * r;
      const sy = y1 + uy * r;
      const ex = x2 - ux * (r + 2);
      const ey = y2 - uy * (r + 2);
      const ah = 8;
      const aw = 4.5;
      const px = ex - ux * ah;
      const py = ey - uy * ah;
      const p1x = (px - uy * aw).toFixed(1);
      const p1y = (py + ux * aw).toFixed(1);
      const p2x = (px + uy * aw).toFixed(1);
      const p2y = (py - ux * aw).toFixed(1);
      body += `<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#222" stroke-width="1.8"/>`;
      body += `<polygon points="${ex.toFixed(1)},${ey.toFixed(1)} ${p1x},${p1y} ${p2x},${p2y}" fill="#222"/>`;
    }
    for (const name of d.nodes) {
      const [cx, cy] = pos[name];
      const fill = name === d.src || name === d.dst ? '#ffe27a' : '#ffffff';
      body += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#222" stroke-width="2"/>`;
      body += `<text x="${cx}" y="${cy + 5}" font-size="14" font-weight="700" text-anchor="middle" fill="#222">${esc(name)}</text>`;
    }
    return `<svg class="ogenf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема дорог со стрелками из А в Е">${body}</svg>`;
  }

  return '';
}

export function csvTablicy() {
  const head = 'Имя;Класс;Балл';
  const rows = CSV_DEMO.map((r) => r.join(';'));
  return `\uFEFF${head}\n${rows.join('\n')}\n`;
}

export function podgotovkaPoTemam(weakTypes, targetMark = 4, targetDateStr = '', todayDate = new Date()) {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const markNum = [3, 4, 5].includes(Number(targetMark)) ? Number(targetMark) : 4;
  const needPoints = markNum === 3 ? 5 : markNum === 4 ? 11 : 17;

  const infoOf = (tp) => {
    const row = STRUCTURE.find((r) => r[0] === tp);
    return { type: tp, title: row ? row[1] : `Задание ${tp}`, part: row ? row[2] : '1', points: row ? Number(row[3]) : 1 };
  };

  // Приоритет: сначала слабые темы (сначала более «дорогие» по баллам), затем рекомендуемый набор
  const defaultOrder = markNum === 3
    ? ['1', '2', '3', '7', '9', '10']
    : markNum === 4
      ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
      : ['14', '13', '15', '16', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

  const items = unique.length
    ? [...unique].sort((a, b) => infoOf(b).points - infoOf(a).points || Number(a) - Number(b))
    : defaultOrder;

  let daysLeft = 56;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const weeksCount = Math.max(1, Math.min(12, Math.ceil(daysLeft / 7)));
  const plan = [];
  for (let w = 0; w < weeksCount; w++) {
    const slice = [];
    for (let k = 0; k < 2; k++) {
      const idx = (w * 2 + k) % items.length;
      slice.push(infoOf(items[idx]));
    }
    const pts = slice.reduce((s, x) => s + x.points, 0);
    plan.push({
      week: w + 1,
      topics: slice,
      points: pts,
      note: w === weeksCount - 1 ? 'Полный пробный вариант на время.' : 'Разбор правила и 4–6 задач каждого номера.',
    });
  }

  const potentialPoints = items.reduce((s, tp) => s + infoOf(tp).points, 0);
  return {
    daysLeft,
    weeksCount,
    targetMark: markNum,
    needPoints,
    potentialPoints,
    topics: items.map(infoOf),
    plan,
  };
}

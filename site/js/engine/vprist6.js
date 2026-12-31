// Движок ВПР по истории 6 класс (2027 год): проверка ответов с частичными баллами,
// проверка контурной карты с допуском, сборка вариантов, план подготовки и SVG-рисунки.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './vprist6-dannye.js';
import { kartaSvg, proekciya } from './vprist6-karta.js';
import { illBody, monumentBody } from './vprist6-svg.js';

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
  const x = Number(n);
  if (!Number.isInteger(x) || x < 0 || x > scale[3]) {
    throw new Error('Некорректное число баллов');
  }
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

// Считает число ошибок для задания 1 (соответствие, последовательность цифр):
// 0 ошибок -> 2 балла, 1 ошибка (замена, лишняя или пропущенная цифра) -> 1 балл, >=2 ошибок -> 0 баллов.
export function oshibkiPosledovatelnosti(userRaw, wantRaw) {
  const u = String(userRaw ?? '').replace(/\D+/g, '');
  const w = String(wantRaw ?? '').replace(/\D+/g, '');
  if (!u) return w.length;
  // Редакционное расстояние (Левенштейн) точно считает и замену, и пропуск, и лишнюю цифру.
  const m = u.length;
  const n = w.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = u[i - 1] === w[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

// Проверка интерактивной контурной карты (№ 3) с допуском:
// userPoints – массив точек [{ x, y }] в координатах viewBox карты.
export function proveritKartu(task, userPoints = []) {
  if (!task || !task.mapQuiz || !task.data?.targets?.length) {
    return { verno: false, bally: 0, pusto: true, hits: [] };
  }
  const pts = (Array.isArray(userPoints) ? userPoints : [])
    .filter((p) => p && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y)))
    .map((p) => ({ x: Number(p.x), y: Number(p.y) }));
  if (pts.length === 0) return { verno: false, bally: 0, pusto: true, hits: [] };

  const { project } = proekciya(task.data.view);
  const targets = task.data.targets.map((t) => {
    const [tx, ty] = project(t.lon, t.lat);
    return { ...t, tx, ty, tol: Number(t.tol) || 18 };
  });

  // Ищем лучшее взаимно-однозначное соответствие между точками пользователя и целями
  let best = [];
  const checkMatch = (pairs) => {
    const hits = pairs.filter(([pi, ti]) => {
      const p = pts[pi];
      const t = targets[ti];
      return Math.hypot(p.x - t.tx, p.y - t.ty) <= t.tol;
    }).map(([, ti]) => targets[ti].id);
    if (hits.length > best.length) best = hits;
  };

  if (pts.length === 1) {
    for (let ti = 0; ti < targets.length; ti += 1) checkMatch([[0, ti]]);
  } else {
    // Для 2 целей пробуем оба порядка первых двух точек
    checkMatch([[0, 0], [1, 1]]);
    checkMatch([[0, 1], [1, 0]]);
  }

  const bally = Math.min(task.points, best.length);
  return { verno: bally === task.points, bally, pusto: false, hits: best };
}

export function proveritOtvet(task, raw) {
  if (!task || !task.auto) return { verno: false, bally: 0, pusto: true };
  if (task.mapQuiz) return proveritKartu(task, raw);

  if (task.match) {
    const u = String(raw ?? '').replace(/\D+/g, '');
    if (!u) return { verno: false, bally: 0, pusto: true };
    const errs = oshibkiPosledovatelnosti(u, task.answer);
    const bally = errs === 0 ? 2 : errs === 1 ? 1 : 0;
    return { verno: bally === task.points, bally, pusto: false, oshibok: errs };
  }

  if (task.multiCheck) {
    const uDigits = [...new Set(String(raw ?? '').replace(/\D+/g, '').split(''))].sort().join('');
    if (!uDigits) return { verno: false, bally: 0, pusto: true };
    const wDigits = [...new Set(String(task.answer).replace(/\D+/g, '').split(''))].sort().join('');
    const verno = uDigits === wDigits;
    return { verno, bally: verno ? task.points : 0, pusto: false };
  }

  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true };
  const want = normOtvet(task.answer);
  const verno = u === want;
  return { verno, bally: verno ? task.points : 0, pusto: false };
}

export function itogVariantBally(tasks, scores) {
  let sum = 0;
  tasks.forEach((t, i) => {
    if (!t) return;
    const sc = Number(scores[i]) || 0;
    sum += Math.max(0, Math.min(t.points, sc));
  });
  return sum;
}

export const summaBallov = (list) => list.reduce((s, t) => s + (t ? t.points : 0), 0);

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

// ---------- Сдвиг координат элементов SVG без <g> (совместимо с svgNaList на листах А4) ----------
function shiftPathD(d, dx, dy) {
  const tokens = d.match(/[a-zA-Z]|[-+]?\d*\.?\d+/g) || [];
  let cmd = '';
  let coordIdx = 0;
  const out = [];
  const absCmds = new Set(['M', 'L', 'Q', 'C', 'T', 'S']);
  for (const tok of tokens) {
    if (/^[a-zA-Z]$/.test(tok)) {
      cmd = tok;
      coordIdx = 0;
      out.push(tok);
      continue;
    }
    const val = Number(tok);
    if (absCmds.has(cmd)) {
      const shifted = coordIdx % 2 === 0 ? val + dx : val + dy;
      out.push(Number(shifted.toFixed(1)));
      coordIdx += 1;
    } else if (cmd === 'H') {
      out.push(Number((val + dx).toFixed(1)));
    } else if (cmd === 'V') {
      out.push(Number((val + dy).toFixed(1)));
    } else {
      out.push(val);
      coordIdx += 1;
    }
  }
  return out.join(' ');
}

function shiftSvgBody(body, dx, dy) {
  return body.replace(/<(rect|line|polyline|polygon|circle|path|text)\b([^>]*?)(\/?)>(?:([^<]*)<\/text>)?/g,
    (full, tag, rawAttrs, selfClose, textContent) => {
      let attrs = rawAttrs;
      const shiftNum = (name, delta) => {
        attrs = attrs.replace(new RegExp(`\\b${name}="([-+]?\\d*\\.?\\d+)"`), (_, v) => `${name}="${(Number(v) + delta).toFixed(1)}"`);
      };
      if (tag === 'rect') { shiftNum('x', dx); shiftNum('y', dy); }
      if (tag === 'line') { shiftNum('x1', dx); shiftNum('y1', dy); shiftNum('x2', dx); shiftNum('y2', dy); }
      if (tag === 'circle') { shiftNum('cx', dx); shiftNum('cy', dy); }
      if (tag === 'text') { shiftNum('x', dx); shiftNum('y', dy); }
      if (tag === 'polyline' || tag === 'polygon') {
        attrs = attrs.replace(/\bpoints="([^"]*)"/, (_, pts) => {
          const moved = pts.trim().split(/\s+/).map((pair) => {
            const [px, py] = pair.split(',').map(Number);
            return `${(px + dx).toFixed(1)},${(py + dy).toFixed(1)}`;
          }).join(' ');
          return `points="${moved}"`;
        });
      }
      if (tag === 'path') {
        attrs = attrs.replace(/\bd="([^"]*)"/, (_, d) => `d="${shiftPathD(d, dx, dy)}"`);
      }
      if (tag === 'text') return `<text${attrs}>${textContent ?? ''}</text>`;
      return `<${tag}${attrs}${selfClose ? '/' : ''}>`;
    });
}

function gridSvg(items, kindFn, labelKey, ariaLabel) {
  const W = 380;
  const H = 264;
  const cellW = 180;
  const cellH = 120;
  const parts = [`<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`];
  items.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ox = 8 + col * (cellW + 8);
    const oy = 8 + row * (cellH + 12);
    parts.push(`<rect x="${ox}" y="${oy}" width="${cellW}" height="${cellH}" fill="#fff" stroke="#bbb" stroke-width="1"/>`);
    parts.push(shiftSvgBody(kindFn(item.kind), ox, oy));
    parts.push(`<circle cx="${ox + 15}" cy="${oy + 15}" r="11" fill="#ffe27a" stroke="#222" stroke-width="1.4"/>`);
    parts.push(`<text x="${ox + 15}" y="${oy + 19}" font-size="13.5" font-weight="700" text-anchor="middle" fill="#222">${esc(item[labelKey])}</text>`);
  });
  return `<svg class="vishe-svg vishe-grid" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ariaLabel)}">${parts.join('')}</svg>`;
}

export function svgZadaniya(task, opts = {}) {
  if (!task?.svgType || !task.data) return '';
  if (task.svgType === 'ill_grid') {
    return gridSvg(task.data.items, illBody, 'letter', 'Четыре иллюстрации к заданию');
  }
  if (task.svgType === 'mon_grid') {
    return gridSvg(task.data.items, monumentBody, 'num', 'Четыре изображения архитектурных памятников');
  }
  if (task.svgType === 'map') {
    return kartaSvg({
      view: task.data.view,
      rivers: task.data.rivers,
      routes: task.data.routes ?? [],
      markers: task.data.markers ?? [],
      ariaLabel: 'Историческая карта с градусной сеткой, реками и метками',
    });
  }
  if (task.svgType === 'contour') {
    const showAnswer = Boolean(opts.showAnswer);
    const markers = showAnswer
      ? (task.data.targets ?? []).map((t, _i, vse) => ({
          // соседняя точка справа совсем рядом – подпись уводим влево
          dx: vse.some((u) => u !== t && u.lon > t.lon && u.lon - t.lon < 9 && Math.abs(u.lat - t.lat) < 1) ? -12 : 12,
          dy: 4,
          id: t.id,
          lon: t.lon,
          lat: t.lat,
          label: t.label,
          kind: 'answer',
        }))
      : [];
    return kartaSvg({
      view: task.data.view,
      rivers: task.data.rivers,
      markers,
      userPoints: opts.userPoints ?? [],
      interactive: Boolean(opts.interactive),
      contour: true,
      taskId: task.id,
      ariaLabel: showAnswer
        ? 'Контурная карта с отмеченными ответами'
        : 'Пустая контурная карта с градусной сеткой и реками',
    });
  }
  return '';
}

// ---------- План подготовки по слабым темам ----------
export function podgotovkaPoTemam(weakTypes, targetDateStr, todayDate = new Date()) {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const items = unique.length ? unique : ['1', '2', '3', '6', '8'];
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  let daysLeft = 14;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const plan = [];
  const totalDays = Math.min(daysLeft, Math.max(items.length, Math.min(21, daysLeft)));
  for (let i = 0; i < totalDays; i += 1) {
    const tp = items[i % items.length];
    plan.push({
      day: i + 1,
      type: tp,
      title: nameOf(tp),
      note: i < items.length ? 'Повтори правило и реши 3–4 задания этого номера.' : 'Закрепи тему без подсказок.',
    });
  }
  return { daysLeft, topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })), plan };
}

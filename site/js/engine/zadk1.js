// Движок задач по математике для 1 класса: генерация, рисунки SVG, схемы из кружков, варианты ответа и проверка.
import {
  ch,
  CVET_A,
  CVET_B,
  escSvg,
  fmt,
  ikonkaPrimitives,
  KLASS,
  krugPath,
  makeRng,
  pick,
  randInt,
  rectPath,
  skl,
  TEMY,
  UROVNI,
  VSE_TEMY,
} from './zadk1-slova.js';
import { SYUZHETY_A } from './zadk1-syuzhety-a.js';
import { SYUZHETY_B } from './zadk1-syuzhety-b.js';

export { KLASS, TEMY, VSE_TEMY, UROVNI, ch, fmt, skl, makeRng, pick };

export const SYUZHETY = {
  ...SYUZHETY_A,
  ...SYUZHETY_B,
};

export function poluchitSyuzhety(tema) {
  return SYUZHETY[tema] || SYUZHETY[TEMY[0][0]];
}

/**
 * Возвращает примитивы { d, m, fill, stroke, lw } для рисунка задачи в области (x0, y0, maxW, maxH).
 * Подходит для печати через vSvg и list-pdf.js (только path).
 */
export function risunokPrimitives(ris, x0, y0, maxW, maxH) {
  const out = [];
  const vid = ris?.vid || 'krug';
  const tip = ris?.tip || 'dva';
  const n1 = Math.max(0, Math.min(20, Number(ris?.n) || 0));
  const n2 = Math.max(0, Math.min(20, Number(ris?.n2) || 0));
  const c1 = CVET_A[vid] || '#3a86ff';
  const c2 = CVET_B[vid] || '#e04f3e';
  const vid2 = ris?.vid2 || vid;

  const drawOne = (cx, cy, s, cvet, crossed = false, chto = vid) => {
    const prims = ikonkaPrimitives(chto, cvet);
    for (const p of prims) {
      out.push({
        d: p.d,
        m: [cx, cy, s / 20],
        fill: p.fill,
        stroke: p.stroke === 'none' ? undefined : p.stroke,
        lw: p.lw ? p.lw * (s / 20) : 0,
      });
    }
    if (crossed) {
      out.push({
        d: `M${cx + s * 0.1} ${cy + s * 0.1}L${cx + s * 0.9} ${cy + s * 0.9}M${cx + s * 0.9} ${cy + s * 0.1}L${cx + s * 0.1} ${cy + s * 0.9}`,
        m: [0, 0, 1],
        fill: 'none',
        stroke: '#b30062',
        lw: Math.max(0.45, s * 0.11),
      });
    }
  };

  if (tip === 'sravn') {
    const maxCols = Math.max(1, n1, n2);
    // Каждая группа – одним рядом, чтобы предметы можно было соединить в пары.
    const gap = 0.6;
    const s = Math.min((maxW - gap * (maxCols - 1)) / maxCols, (maxH - 3) / 2);
    const step = s + gap;
    for (let i = 0; i < n1; i++) drawOne(x0 + i * step, y0, s, c1);
    const yMid = y0 + s + 0.6;
    out.push({ d: `M${x0} ${yMid}H${x0 + maxW}`, m: [0, 0, 1], fill: 'none', stroke: '#ccc', lw: 0.25 });
    const second = ris?.vid2 ? CVET_B[vid2] : c2;
    for (let i = 0; i < n2; i++) drawOne(x0 + i * step, yMid + 1.4, s, second, false, vid2);
    return out;
  }

  if (tip === 'vopros') {
    // Известна только первая группа, вместо второй – знак вопроса.
    const rows = Math.ceil(Math.max(1, n1) / 10);
    const gap = 1.2;
    const s = Math.min((maxW - gap * 9) / 10, (maxH - 2 - gap * rows) / (rows + 1));
    const step = s + gap;
    for (let i = 0; i < n1; i++) drawOne(x0 + (i % 10) * step, y0 + Math.floor(i / 10) * step, s, c1);
    const by = y0 + rows * step + 1;
    const bw = Math.max(s, 7);
    out.push({ d: rectPath(x0, by, bw * 2, bw), m: [0, 0, 1], fill: '#fff3c9', stroke: '#222', lw: 0.35 });
    out.push({ t: '?', x: x0 + bw, y: by + bw * 0.76, size: bw * 0.8, c: '#b30062', zhirno: true });
    return out;
  }
  if (tip === 'zagadka') {
    // Показываем первую известную группу и знак вопроса в рамке (не выдаём ответ!).
    const total = Math.max(1, n1);
    const cols = Math.min(10, total);
    const rows = Math.ceil(total / 10);
    const gap = 1.2;
    const s = Math.min((maxW * 0.65 - gap * (cols - 1)) / cols, (maxH - gap * (rows - 1)) / rows);
    const step = s + gap;
    for (let i = 0; i < total; i++) {
      const r = Math.floor(i / 10);
      const col = i % 10;
      drawOne(x0 + col * step, y0 + (maxH - rows * step) / 2 + r * step, s, c1, false);
    }
    const bx = x0 + Math.min(maxW * 0.72, cols * step + 4);
    const bw = Math.min(maxW * 0.25, maxH * 0.85, 18);
    const by = y0 + (maxH - bw) / 2;
    out.push({ d: rectPath(bx, by, bw, bw), m: [0, 0, 1], fill: '#fff3c9', stroke: '#222', lw: 0.35 });
    out.push({ t: '?', x: bx + bw / 2, y: by + bw * 0.68, size: Math.min(7, bw * 0.62), c: '#b30062', zhirno: true });
    return out;
  }

  // dva, minus, plusminus, ryad: рисуем подряд
  const list = [];
  if (tip === 'minus') {
    const ost = Math.max(0, n1 - n2);
    for (let i = 0; i < ost; i++) list.push({ c: c1, x: false });
    for (let i = 0; i < n2; i++) list.push({ c: c1, x: true });
  } else if (tip === 'minusplus') {
    // Было n1, убрали n2 (зачёркнуты), потом добавили n3.
    for (let i = 0; i < n1; i++) list.push({ c: c1, x: i >= n1 - n2 });
    for (let i = 0; i < (Number(ris?.n3) || 0); i++) list.push({ c: c2, x: false });
  } else if (tip === 'ryad') {
    for (let i = 0; i < n1; i++) list.push({ c: c1, x: false });
    list.push({ c: '#b30062', x: false });
    for (let i = 0; i < n2; i++) list.push({ c: ris?.odin ? c1 : c2, x: false });
  } else {
    for (let i = 0; i < n1; i++) list.push({ c: c1, x: false });
    for (let i = 0; i < n2; i++) list.push({ c: c2, x: false });
  }

  const count = Math.max(1, list.length);
  const cols = Math.min(10, Math.max(count, 1));
  const rows = Math.ceil(count / 10);
  const gap = 1.2;
  const s = Math.min((maxW - gap * (cols - 1)) / cols, (maxH - gap * (rows - 1)) / rows);
  const step = s + gap;
  const totalW = Math.min(count, cols) * step - gap;
  const startX = x0 + Math.max(0, (maxW - totalW) / 2);
  const startY = y0 + Math.max(0, (maxH - (rows * step - gap)) / 2);
  list.forEach((it, idx) => {
    const r = Math.floor(idx / 10);
    const col = idx % 10;
    drawOne(startX + col * step, startY + r * step, s, it.c, it.x);
  });
  return out;
}

/** Экранный SVG рисунка задачи (только rect, line, polyline, polygon, circle, path, text; без aria-label). */
export function risovatKartinku(ris) {
  const W = 280;
  const H = 84;
  const prims = risunokPrimitives(ris, 10, 6, W - 20, H - 12);
  const body = prims.map((p) => {
    if (p.t !== undefined) {
      return `<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" font-size="${p.size.toFixed(1)}" font-weight="700" text-anchor="middle" fill="${p.c || '#222'}">${escSvg(p.t)}</text>`;
    }
    const tr = `transform="translate(${p.m[0].toFixed(2)} ${p.m[1].toFixed(2)}) scale(${p.m[2].toFixed(4)})"`;
    const sw = p.stroke ? ` stroke="${p.stroke}" stroke-width="${(p.lw / p.m[2]).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"` : '';
    return `<path d="${p.d}" ${tr} fill="${p.fill || 'none'}"${sw}/>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="6" fill="#fffdf3" stroke="#e2dcc8" stroke-width="1.5"/>${body}</svg>`;
}

/** Примитивы схемы из кружков для печатных листов. */
export function shemaPrimitives(shema, x0, y0, maxW, maxH) {
  const out = [];
  const tip = shema?.tip || 'summa';
  const a = Math.max(0, Math.min(20, Number(shema?.a) || 0));
  const b = Math.max(0, Math.min(20, Number(shema?.b) || 0));
  const drawCircles = (n, startX, cy, r, gap, fill, crossed = 0) => {
    for (let i = 0; i < n; i++) {
      const cx = startX + r + i * (r * 2 + gap);
      out.push({ d: krugPath(cx, cy, r), m: [0, 0, 1], fill, stroke: '#222', lw: 0.3 });
      if (crossed && i >= n - crossed) {
        out.push({
          d: `M${cx - r * 0.75} ${cy - r * 0.75}L${cx + r * 0.75} ${cy + r * 0.75}`,
          m: [0, 0, 1],
          fill: 'none',
          stroke: '#b30062',
          lw: 0.45,
        });
      }
    }
  };
  if (tip === 'bolshe' || tip === 'menshe2') {
    // Два ряда: сверху известная группа, снизу – та же, увеличенная или уменьшенная на b.
    const count = Math.max(1, tip === 'bolshe' ? a + b : a);
    const r = Math.min(2.6, (maxW - (count - 1)) / (count * 2), maxH * 0.2);
    drawCircles(a, x0, y0 + maxH * 0.3, r, 1, '#cfe3ff', 0);
    drawCircles(a, x0, y0 + maxH * 0.72, r, 1, '#cfe3ff', tip === 'menshe2' ? b : 0);
    if (tip === 'bolshe') drawCircles(b, x0 + a * (r * 2 + 1), y0 + maxH * 0.72, r, 1, '#ffe27a', 0);
    return out;
  }
  if (tip === 'ostatok' || tip === 'menshe') {
    const count = Math.max(1, a);
    const r = Math.min(3.2, (maxW - (count - 1) * 1.1) / (count * 2), maxH * 0.35);
    drawCircles(a, x0, y0 + maxH / 2, r, 1.1, '#ffe27a', b);
  } else if (tip === 'sravnenie') {
    const r = Math.min(2.6, (maxW - Math.max(a, b) * 1) / (Math.max(1, a, b) * 2), maxH * 0.2);
    drawCircles(a, x0, y0 + maxH * 0.3, r, 1, '#cfe3ff', 0);
    drawCircles(b, x0, y0 + maxH * 0.72, r, 1, '#ffd5c2', 0);
  } else {
    const total = Math.max(1, a + (tip === 'slag' ? 0 : b));
    const r = Math.min(3.2, (maxW - (total - 1) * 1.1) / (total * 2), maxH * 0.35);
    drawCircles(a, x0, y0 + maxH / 2, r, 1.1, '#cfe3ff', 0);
    if (tip !== 'slag') {
      drawCircles(b, x0 + a * (r * 2 + 1.1), y0 + maxH / 2, r, 1.1, '#ffe27a', 0);
    } else {
      const qx = x0 + a * (r * 2 + 1.1) + r;
      out.push({ d: krugPath(qx, y0 + maxH / 2, r), m: [0, 0, 1], fill: '#fff', stroke: '#b30062', lw: 0.35 });
      out.push({ t: '?', x: qx, y: y0 + maxH / 2 + r * 0.55, size: r * 1.5, c: '#b30062', zhirno: true });
    }
  }
  return out;
}

/** Экранный SVG схемы из кружков (без aria-label и без подсказки ответа). */
export function risovatShemu(shema) {
  // Координаты как на листе (мм), на экране крупнее в 2,3 раза.
  const W = 120;
  const H = 24;
  const prims = shemaPrimitives(shema, 4, 2, W - 8, H - 4);
  const body = prims.map((p) => {
    if (p.t !== undefined) {
      return `<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" font-size="${p.size.toFixed(1)}" font-weight="700" text-anchor="middle" fill="${p.c || '#222'}">${escSvg(p.t)}</text>`;
    }
    const sw = p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.lw.toFixed(2)}"` : '';
    return `<path d="${p.d}" fill="${p.fill || 'none'}"${sw}/>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="280" height="56" xmlns="http://www.w3.org/2000/svg"><rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="3" fill="#fff" stroke="#e2dcc8" stroke-width="0.5"/>${body}</svg>`;
}

/** Собирает 4–6 кнопок-чисел с ответом, все >= 0, без повторов, верный не всегда первый. */
export function sobratVarianty(otvet, rng, maxVal = 20, kol = 6) {
  const ans = Math.max(0, Math.round(Number(otvet) || 0));
  const set = new Set([ans]);
  const cands = [
    ans - 2,
    ans - 1,
    ans + 1,
    ans + 2,
    ans + 3,
    ans - 3,
    ans + 4,
  ].filter((x) => x >= 0 && x <= Math.max(maxVal, ans + 4));
  for (const c of cands) {
    if (set.size >= kol) break;
    set.add(c);
  }
  let extra = 0;
  while (set.size < kol) {
    if (extra !== ans) set.add(extra);
    extra++;
  }
  const arr = Array.from(set).slice(0, kol);
  // Перемешиваем детерминированно (Fisher-Yates)
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Генерирует одну задачу для 1 класса. */
export function generirovat(tema, uroven = 10, seed = 107, opts = {}) {
  const temaId = SYUZHETY[tema] ? tema : TEMY[0][0];
  const u = Number(uroven) === 5 ? 5 : (Number(uroven) === 20 ? 20 : 10);
  const rng = makeRng(seed);
  const all = poluchitSyuzhety(temaId);

  let chosen = null;
  if (opts.syuzhetId) {
    chosen = all.find((x) => x.id === opts.syuzhetId) || null;
  }
  if (!chosen) {
    let pool = all;
    if (opts.excludeIds && opts.excludeIds.size > 0) {
      const filt = pool.filter((x) => !opts.excludeIds.has(x.id));
      if (filt.length > 0) pool = filt;
    }
    chosen = pick(rng, pool);
  }

  const data = chosen.make(rng, u);
  const maxVal = u === 5 ? 6 : (u === 10 ? 12 : 20);
  const varianty = sobratVarianty(data.otvet, rng, maxVal, 6);

  return {
    klass: KLASS,
    tema: temaId,
    temaNazv: VSE_TEMY[temaId] || temaId,
    uroven: u,
    syuzhetId: chosen.id,
    vid: chosen.vid,
    uslovie: data.uslovie,
    podskazka: data.podskazka,
    shagi: data.shagi,
    otvet: data.otvet,
    otvetPolnyy: data.otvetPolnyy,
    ed: data.ed || '',
    ris: data.ris,
    shema: data.shema,
    svg: risovatKartinku(data.ris),
    shemaSvg: risovatShemu(data.shema),
    varianty,
  };
}

/** Собирает набор уникальных задач по выбранным темам. */
export function sobratNabor(temyArr, kol = 6, seed = 107, uroven = 10) {
  const dostupnye = TEMY.map(([id]) => id);
  const spisok = Array.isArray(temyArr) && temyArr.length > 0
    ? temyArr.filter((t) => dostupnye.includes(t))
    : dostupnye;
  const temy = spisok.length > 0 ? spisok : dostupnye;
  const out = [];
  const usedId = new Set();
  const usedUsl = new Set();
  let curSeed = Number(seed) || 107;
  let guard = 0;

  while (out.length < kol && guard < 400) {
    const tema = temy[out.length % temy.length];
    const z = generirovat(tema, uroven, curSeed, { excludeIds: usedId });
    curSeed += 37;
    guard++;
    if (!usedId.has(z.syuzhetId) && !usedUsl.has(z.uslovie)) {
      usedId.add(z.syuzhetId);
      usedUsl.add(z.uslovie);
      out.push(z);
    }
  }
  return out;
}

/** Проверяет ответ ученика (число). */
export function proveritOtvet(z, vvod) {
  const raw = String(vvod ?? '').trim();
  if (!raw) {
    return { ok: false, msg: 'Выберите число на кнопке или впишите ответ.' };
  }
  const clean = raw.replace(/[\s\u00a0]+/g, '').replace(',', '.');
  if (!/^\d+$/.test(clean)) {
    return { ok: false, msg: 'Нужно целое число без лишних знаков.' };
  }
  const num = Number(clean);
  if (!Number.isFinite(num)) {
    return { ok: false, msg: 'Не получилось прочитать число.' };
  }
  if (num === z.otvet) {
    return { ok: true, msg: 'Верно! Отличная работа.' };
  }
  return { ok: false, msg: 'Пока не совпало. Посмотрите схему или нажмите «Подсказка».' };
}

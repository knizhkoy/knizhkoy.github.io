// Движок ОГЭ по физике 2027: проверка ответов, отметка по шкале, сборка вариантов, SVG-чертежи и план подготовки.
import { CONSTANTS, META, TASKS, TYPE_ORDER, VARIANTS } from './ogefiz-dannye.js';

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
  .replace(/\s*(м\/с2|м\/с²|м\/с|км\/ч|г\/см3|г\/см³|кг\/м3|кг\/м³|кпа|па|кдж|мдж|дж|н|квт|вт|а|в|ом|дптр|гц|с|м|см|кг|г|%|°c|°с)\.?$/i, '')
  .replace(/\s+/g, '');

export function proveritOtvet(task, raw) {
  if (!task) return { verno: false, bally: 0, pusto: true, manual: false };
  if (task.part === 2 || task.kind === 'open') {
    return { verno: false, bally: 0, pusto: false, manual: true };
  }
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true, manual: false };
  const want = normOtvet(task.answer);
  const maxPts = Number(task.maxPoints) || 1;

  if (task.kind === 'num') {
    let verno = u === want;
    if (!verno && /^-?\d+(\.\d+)?$/.test(want) && /^-?\d+(\.\d+)?$/.test(u)) {
      if (Math.abs(Number(u) - Number(want)) < 1e-6) verno = true;
    }
    return { verno, bally: verno ? maxPts : 0, pusto: false, manual: false };
  }

  if (task.kind === 'choice') {
    const verno = u === want;
    return { verno, bally: verno ? maxPts : 0, pusto: false, manual: false };
  }

  if (task.kind === 'match' || task.kind === 'seq') {
    if (u === want) return { verno: true, bally: maxPts, pusto: false, manual: false };
    if (maxPts === 2 && u.length === want.length) {
      let diff = 0;
      for (let i = 0; i < want.length; i += 1) {
        if (u[i] !== want[i]) diff += 1;
      }
      if (diff === 1) return { verno: false, bally: 1, pusto: false, manual: false };
    }
    return { verno: false, bally: 0, pusto: false, manual: false };
  }

  if (task.kind === 'multi') {
    const su = [...u].sort().join('');
    const sw = [...want].sort().join('');
    if (su === sw) return { verno: true, bally: maxPts, pusto: false, manual: false };
    if (maxPts === 2 && u.length === want.length && new Set(u).size === u.length) {
      const common = [...u].filter((ch) => want.includes(ch)).length;
      if (common === want.length - 1) return { verno: false, bally: 1, pusto: false, manual: false };
    }
    if (maxPts === 2 && u.length === want.length - 1 && [...u].every((ch) => want.includes(ch)) && new Set(u).size === u.length) {
      return { verno: false, bally: 1, pusto: false, manual: false };
    }
    return { verno: false, bally: 0, pusto: false, manual: false };
  }

  const verno = u === want;
  return { verno, bally: verno ? maxPts : 0, pusto: false, manual: false };
}

export const summaBallov = (list) => list.reduce((acc, t) => acc + (Number(t?.maxPoints) || 0), 0);

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === String(type));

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

const NERAZR = /(\d) (?=\d{3}(?!\d)|(?:м|см|мм|км|дм|кг|г|т|Н|кН|Па|кПа|с|мин|ч|Дж|кДж|МДж|Вт|кВт|мл|л|В|А|Ом|Гц|дптр|баллов|балла|балл)(?![а-яё])|°|%)/g; // число не отрывать от единицы
export function formatFizHtml(text) {
  return esc(text)
    .replace(/_([а-яёА-ЯЁa-zA-Z0-9]+)/g, '<sub>$1</sub>')
    .replace(NERAZR, '$1\u00a0');
}

// Условие по строкам: «А) …», «1) …» и служебные фразы – каждая с новой строки
export const strokiUsloviya = (t) => String(t).replace(/\s+(?=(?:[А-Г]|[1-6])\) |(?:Формулы|Перечень значений|Примеры|Слова|Варианты|Запишите|В ответ запишите|Для каждой величины)[ :])/g, (w, i, str) => (str[i - 1] !== '±' || !/^(?:[А-Г]|[1-6])\) /.test(str.slice(i + w.length)) ? '\u0000' : w.length > 1 ? `${w[0]}\u0000` : w)).split('\u0000');
const punkt = (s) => /^(?:[А-Г]|[1-6])\) /.test(s);
export const uslovieHtml = (t) => strokiUsloviya(t).map((s) => `<span class="ogefz-str${punkt(s) ? ' ogefz-punkt' : ''}">${formatFizHtml(s)}</span>`).join(' ');
/** То же для листа: короткие варианты ответа – в одну строку. */
export function strokiLista(t) {
  const out = []; let gr = [];
  const sbros = () => { if (gr.length) { if (gr.join('  ').length <= 84) out.push(gr.join('  ')); else out.push(...gr); gr = []; } };
  for (const s of strokiUsloviya(t)) { if (punkt(s)) { if (gr.length && /^[А-Г]/.test(gr[0]) !== /^[А-Г]/.test(s)) sbros(); gr.push(s); } else { sbros(); out.push(s); } }
  sbros(); return out;
}
const minus = (v) => String(v).replace('-', '−').replace('.', ',');
// источник тока условным знаком: длинная черта – плюс, короткая – минус
const batareya = (x, y, u) => `<rect x="${x - 5}" y="${y - 14}" width="10" height="28" fill="#fff"/><line x1="${x - 5}" y1="${y - 14}" x2="${x - 5}" y2="${y + 14}" stroke="#222" stroke-width="2"/><line x1="${x + 5}" y1="${y - 8}" x2="${x + 5}" y2="${y + 8}" stroke="#222" stroke-width="4"/><text x="${x - 14}" y="${y - 6}" font-size="13" text-anchor="middle" fill="#222">+</text><text x="${x + 15}" y="${y - 6}" font-size="13" text-anchor="middle" fill="#222">−</text><text x="${x + 26}" y="${y + 18}" font-size="13" font-weight="700" fill="#b30062">${u} В</text>`;

// Точные SVG-чертежи без <path>, чтобы безопасно переносились на листы А4 через svgNaList
export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  const d = task.data;

  if (task.svgType === 'graph_vt') {
    const W = 360;
    const H = 196;
    const padL = 44;
    const padR = 18;
    const padT = 22;
    const padB = 34;
    const cw = W - padL - padR;
    const ch = H - padT - padB;
    const maxT = Math.max(...d.ts);
    const maxV = Math.max(...d.vs, 4);
    const X = (t) => padL + (t / maxT) * cw;
    const Y = (v) => padT + ch - (v / maxV) * ch;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    for (let t = 0; t <= maxT; t += 1) {
      const px = X(t);
      body += `<line x1="${px.toFixed(1)}" y1="${padT}" x2="${px.toFixed(1)}" y2="${padT + ch}" stroke="#d9dde2" stroke-width="1"/>`;
      body += `<text x="${px.toFixed(1)}" y="${padT + ch + 18}" font-size="13" text-anchor="middle" fill="#222">${t}</text>`;
    }
    const stepV = 2;
    for (let v = 0; v <= maxV; v += stepV) {
      const py = Y(v);
      body += `<line x1="${padL}" y1="${py.toFixed(1)}" x2="${W - padR}" y2="${py.toFixed(1)}" stroke="#d9dde2" stroke-width="1"/>`;
      body += `<text x="${padL - 8}" y="${(py + 4).toFixed(1)}" font-size="13" text-anchor="end" fill="#444">${minus(v)}</text>`;
    }
    body += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ch}" stroke="#222" stroke-width="1.6"/>`;
    body += `<line x1="${padL}" y1="${padT + ch}" x2="${W - padR}" y2="${padT + ch}" stroke="#222" stroke-width="1.6"/>`;
    body += `<text x="${padL + 6}" y="${padT - 6}" font-size="12" fill="#222">v, м/с</text>`;
    body += `<text x="${W - padR}" y="${padT + ch + 30}" font-size="12" text-anchor="end" fill="#222">t, с</text>`;
    const pts = d.ts.map((t, i) => `${X(t).toFixed(1)},${Y(d.vs[i]).toFixed(1)}`).join(' ');
    body += `<polyline points="${pts}" fill="none" stroke="#b30062" stroke-width="2.4"/>`;
    d.ts.forEach((t, i) => {
      body += `<circle cx="${X(t).toFixed(1)}" cy="${Y(d.vs[i]).toFixed(1)}" r="3.4" fill="#b30062"/>`;
    });
    return `<svg class="ogefz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="График зависимости скорости от времени">${body}</svg>`;
  }

  if (task.svgType === 'graph_qt') {
    const W = 360;
    const H = 200;
    const padL = 48;
    const padR = 18;
    const padT = 22;
    const padB = 34;
    const cw = W - padL - padR;
    const ch = H - padT - padB;
    const maxT = Math.max(...d.ts);
    const minY = Math.min(...d.vals, 0);
    const maxY = Math.max(...d.vals, 10);
    const spanY = Math.max(10, maxY - minY);
    const X = (t) => padL + (t / maxT) * cw;
    const Y = (v) => padT + ch - ((v - minY) / spanY) * ch;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    const stepT = maxT <= 12 ? 1 : 2;
    for (let t = 0; t <= maxT; t += stepT) {
      const px = X(t);
      body += `<line x1="${px.toFixed(1)}" y1="${padT}" x2="${px.toFixed(1)}" y2="${padT + ch}" stroke="#d9dde2" stroke-width="1"/>`;
      body += `<text x="${px.toFixed(1)}" y="${padT + ch + 18}" font-size="13" text-anchor="middle" fill="#222">${t}</text>`;
    }
    const ticks = [...new Set([minY, ...d.vals, maxY])].sort((a, b) => a - b);
    ticks.forEach((v) => {
      const py = Y(v);
      body += `<line x1="${padL}" y1="${py.toFixed(1)}" x2="${W - padR}" y2="${py.toFixed(1)}" stroke="#d9dde2" stroke-width="1"/>`;
      body += `<text x="${padL - 8}" y="${(py + 4).toFixed(1)}" font-size="12" text-anchor="end" fill="#444">${minus(v)}</text>`;
    });
    body += `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ch}" stroke="#222" stroke-width="1.6"/>`;
    body += `<line x1="${padL}" y1="${padT + ch}" x2="${W - padR}" y2="${padT + ch}" stroke="#222" stroke-width="1.6"/>`;
    body += `<text x="${padL + 6}" y="${padT - 6}" font-size="12" fill="#222">t, °C</text>`;
    body += `<text x="${W - padR}" y="${padT + ch + 30}" font-size="12" text-anchor="end" fill="#222">τ, мин</text>`;
    const pts = d.ts.map((t, i) => `${X(t).toFixed(1)},${Y(d.vals[i]).toFixed(1)}`).join(' ');
    body += `<polyline points="${pts}" fill="none" stroke="#b30062" stroke-width="2.4"/>`;
    d.ts.forEach((t, i) => {
      body += `<circle cx="${X(t).toFixed(1)}" cy="${Y(d.vals[i]).toFixed(1)}" r="3.4" fill="#b30062"/>`;
    });
    return `<svg class="ogefz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="График зависимости температуры от времени">${body}</svg>`;
  }

  if (task.svgType === 'lever') {
    const W = 360;
    const H = 140;
    const sumL = d.l1 + d.l2;
    const padX = 36;
    const span = W - 2 * padX;
    const fx = padX + (d.l1 / sumL) * span;
    const yBeam = 74;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    body += `<line x1="${padX}" y1="${yBeam}" x2="${W - padX}" y2="${yBeam}" stroke="#222" stroke-width="4"/>`;
    body += `<polygon points="${fx.toFixed(1)},${yBeam + 2} ${(fx - 14).toFixed(1)},${yBeam + 32} ${(fx + 14).toFixed(1)},${yBeam + 32}" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>`;
    body += `<line x1="${padX}" y1="${yBeam}" x2="${padX}" y2="${yBeam + 42}" stroke="#b30062" stroke-width="2.4"/>`;
    body += `<polygon points="${padX},${yBeam + 48} ${padX - 5},${yBeam + 38} ${padX + 5},${yBeam + 38}" fill="#b30062"/>`;
    body += `<text x="${padX}" y="${yBeam - 14}" font-size="13" font-weight="700" text-anchor="middle" fill="#222">F₁ = ${d.f1} Н</text>`;
    body += `<line x1="${W - padX}" y1="${yBeam}" x2="${W - padX}" y2="${yBeam + 42}" stroke="#222" stroke-width="2.4"/>`;
    body += `<polygon points="${W - padX},${yBeam + 48} ${W - padX - 5},${yBeam + 38} ${W - padX + 5},${yBeam + 38}" fill="#222"/>`;
    body += `<text x="${W - padX}" y="${yBeam - 14}" font-size="13" font-weight="700" text-anchor="middle" fill="#b30062">F₂ = ?</text>`;
    body += `<text x="${((padX + fx) / 2).toFixed(1)}" y="${yBeam + 22}" font-size="12" text-anchor="middle" fill="#444">${minus(d.l1)} м</text>`;
    body += `<text x="${((fx + W - padX) / 2).toFixed(1)}" y="${yBeam + 22}" font-size="12" text-anchor="middle" fill="#444">${minus(d.l2)} м</text>`;
    return `<svg class="ogefz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема рычага в равновесии">${body}</svg>`;
  }

  if (task.svgType === 'circuit') {
    const W = 360;
    const H = 156;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    if (d.mode === 'series') {
      body += `<rect x="52" y="34" width="256" height="88" fill="none" stroke="#222" stroke-width="2"/>`;
      body += `<rect x="96" y="21" width="68" height="26" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>`;
      body += `<text x="130" y="39" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${d.r1} Ом</text>`;
      body += `<rect x="196" y="21" width="68" height="26" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>`;
      body += `<text x="230" y="39" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${d.r2} Ом</text>`;
      body += batareya(180, 122, d.u);
    } else {
      body += `<rect x="52" y="28" width="256" height="102" fill="none" stroke="#222" stroke-width="2"/>`;
      body += `<line x1="94" y1="28" x2="94" y2="86" stroke="#222" stroke-width="2"/>`;
      body += `<line x1="266" y1="28" x2="266" y2="86" stroke="#222" stroke-width="2"/>`;
      body += `<line x1="94" y1="86" x2="266" y2="86" stroke="#222" stroke-width="2"/>`;
      body += `<rect x="142" y="15" width="76" height="26" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>`;
      body += `<text x="180" y="33" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${d.r1} Ом</text>`;
      body += `<rect x="142" y="73" width="76" height="26" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>`;
      body += `<text x="180" y="91" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${d.r2} Ом</text>`;
      body += batareya(180, 130, d.u);
    }
    return `<svg class="ogefz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Схема электрической цепи">${body}</svg>`;
  }

  if (task.svgType === 'scale') {
    const W = 360;
    const H = 104;
    const padL = 36;
    const padR = 36;
    const span = W - padL - padR;
    const y0 = 56;
    const minS = d.val >= d.v0 && d.val <= d.v1 ? d.v0 : Math.floor(d.val / (d.v1 - d.v0)) * (d.v1 - d.v0);
    const maxS = minS + (d.v1 - d.v0);
    const xOf = (v) => padL + ((v - minS) / (maxS - minS)) * span;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="6"/>`;
    body += `<line x1="${padL}" y1="${y0}" x2="${W - padR}" y2="${y0}" stroke="#222" stroke-width="2.2"/>`;
    for (let i = 0; i <= d.divs; i += 1) {
      const val = minS + (i * (maxS - minS)) / d.divs;
      const px = xOf(val);
      const tall = i === 0 || i === d.divs;
      body += `<line x1="${px.toFixed(1)}" y1="${y0 - (tall ? 18 : 10)}" x2="${px.toFixed(1)}" y2="${y0}" stroke="#222" stroke-width="${tall ? 2 : 1.3}"/>`;
      if (tall) {
        body += `<text x="${px.toFixed(1)}" y="${y0 + 20}" font-size="14" font-weight="700" text-anchor="middle" fill="#222">${minus(val)}</text>`;
      }
    }
    const ax = xOf(Math.max(minS, Math.min(maxS, d.val)));
    body += `<polygon points="${ax.toFixed(1)},${y0 - 20} ${(ax - 5).toFixed(1)},${y0 - 32} ${(ax + 5).toFixed(1)},${y0 - 32}" fill="#b30062"/>`;
    body += `<text x="${W / 2}" y="${y0 + 20}" font-size="13" font-weight="700" text-anchor="middle" fill="#444">${esc(d.unit)}</text>`;
    return `<svg class="ogefz-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Шкала измерительного прибора">${body}</svg>`;
  }

  return '';
}

export function podgotovkaPoTemam(weakTypes, targetMode = '4', targetDateStr = '', todayDate = new Date()) {
  const unique = [...new Set(weakTypes.map(String))].filter((tp) => TYPE_ORDER.includes(tp));
  const defaultByMode = {
    '3': ['1', '2', '3', '5', '7', '10', '15'],
    '4': ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '15'],
    'profile': ['1', '2', '4', '5', '6', '7', '8', '12', '13', '14', '15', '16', '17', '20'],
    '5': TYPE_ORDER.slice(),
  };
  const key = String(targetMode);
  const items = unique.length ? unique : (defaultByMode[key] ?? defaultByMode['4']);
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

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
  for (let w = 0; w < weeks; w += 1) {
    const slice = items.slice(w * perWeek, (w + 1) * perWeek);
    if (!slice.length) {
      calendar.push({ week: w + 1, types: [], text: 'Полный пробный вариант на время (180 минут) и разбор ошибок.' });
    } else {
      calendar.push({
        week: w + 1,
        types: slice,
        text: slice.map((tp) => `№ ${tp} (${nameOf(tp)})`).join(', '),
      });
    }
  }

  const targetPoints = key === '3' ? 10 : key === 'profile' ? META.profileMin : key === '5' ? 30 : 20;
  return {
    daysLeft,
    weeks,
    targetPoints,
    topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })),
    calendar,
  };
}

export const CONSTANTS_DATA = CONSTANTS;

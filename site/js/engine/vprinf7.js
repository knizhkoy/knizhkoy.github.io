// Движок ВПР по информатике 7 класс 2027: проверка ответов, частичные баллы, шкала, варианты, SVG и план подготовки.
import { META, TASKS, TYPE_ORDER, VARIANTS } from './vprinf7-dannye.js';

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
  .replace(/(?<=\d)\s*(бит\/с|кбит\/с|мбит\/с|байт\/с|кбайт\/с|мбайт\/с|бит|бита|битов|кбит|байт|байта|байтов|кбайт|мбайт|гбайт|мин|сек|с|симв\.?|шт\.?|%)\.?$/i, '')
  .replace(/\s+/g, '');

// Нормализация ответа для задания № 12 (набор цифр свойств шрифта и абзаца, порядок не важен)
export const normDigitsSet = (raw) => {
  const s = String(raw ?? '').replace(/[^0-9]/g, '');
  return [...new Set(s.split(''))].sort();
};

export function proveritOtvet(task, raw) {
  if (!task) return { verno: false, bally: 0, pusto: true, manual: false };
  if (task.kind === 'open') {
    return { verno: false, bally: 0, pusto: false, manual: true };
  }
  const rawStr = String(raw ?? '').trim();
  if (!rawStr) return { verno: false, bally: 0, pusto: true, manual: false };
  const maxPts = Number(task.maxPoints) || 1;

  if (task.kind === 'multi12') {
    const userRawDigits = rawStr.replace(/[^0-9]/g, '').split('');
    if (!userRawDigits.length) return { verno: false, bally: 0, pusto: true, manual: false };
    const wantSet = new Set(String(task.answer).replace(/[^0-9]/g, '').split(''));
    const userSet = new Set(userRawDigits);
    let errors = 0;
    // замена цифры – одна ошибка; лишняя (в том числе повторная) или пропущенная цифра – тоже одна
    const hit = [...wantSet].filter((d) => userSet.has(d)).length;
    errors = Math.max(wantSet.size - hit, userRawDigits.length - hit);
    if (errors === 0 && userRawDigits.length === wantSet.size) {
      return { verno: true, bally: maxPts, pusto: false, manual: false };
    }
    if (errors <= 2 && hit > 0) return { verno: false, bally: 1, pusto: false, manual: false };
    return { verno: false, bally: 0, pusto: false, manual: false };
  }

  const u = normOtvet(rawStr);
  if (!u) return { verno: false, bally: 0, pusto: true, manual: false };
  const want = normOtvet(task.answer);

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

  if (task.kind === 'seq' || task.kind === 'path' || task.kind === 'url') {
    const cleanU = u.replace(/\\+/g, '\\').replace(/\/+/g, '/').replace(/[:\\/\-]+/g, (m) => m[0]);
    const cleanW = want.replace(/\\+/g, '\\').replace(/\/+/g, '/').replace(/[:\\/\-]+/g, (m) => m[0]);
    const verno = cleanU === cleanW;
    return { verno, bally: verno ? maxPts : 0, pusto: false, manual: false };
  }

  const verno = u === want || (task.accept ?? []).some((a) => normOtvet(a) === u);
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

const NERAZR = /(\d) (?=\d{3}(?!\d)|(?:бит\/с|кбит\/с|мбит\/с|байт\/с|кбайт\/с|мбайт\/с|бит|байт|байта|байтов|Кбайт|Мбайт|Гбайт|с|мин|ч|симв|баллов|балла|балл)(?![а-яё])|%)/g;

export function formatInfHtml(text) {
  return esc(text)
    .replace(/\^([0-9n]+)/g, '<sup>$1</sup>')
    .replace(/_([а-яёА-ЯЁa-zA-Z0-9]+)/g, '<sub>$1</sub>')
    .replace(NERAZR, '$1\u00a0');
}

export const strokiUsloviya = (t) => String(t)
  .split(/\n+/)
  .map((s) => s.trim())
  .filter(Boolean);

const isPunkt = (s) => /^(?:[А-Ж]|[1-8])\) /.test(s);

export const uslovieHtml = (t) => strokiUsloviya(t)
  .map((s) => `<span class="vfsem-str${isPunkt(s) ? ' vfsem-punkt' : ''}">${formatInfHtml(s)}</span>`)
  .join('');

export function strokiLista(t) {
  const out = [];
  let gr = [];
  const sbros = () => {
    if (gr.length) {
      if (gr.join('   ').length <= 74) out.push(gr.join('   '));
      else out.push(...gr);
      gr = [];
    }
  };
  for (const s of strokiUsloviya(t)) {
    if (isPunkt(s)) {
      if (gr.length && /^[А-Ж]/.test(gr[0]) !== /^[А-Ж]/.test(s)) sbros();
      gr.push(s);
    } else {
      sbros();
      out.push(s);
    }
  }
  sbros();
  return out;
}

// Свои SVG-схемы только из rect, line, polyline, polygon, circle, path, text.
// Без подсказок ответа и без aria-label.
export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';
  const d = task.data;

  if (task.svgType === 'filetree') {
    const W = 380;
    const nodes = d.nodes || [];
    const rowH = 26;
    const H = Math.max(120, 28 + nodes.length * rowH);
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4" stroke="#d0d4da" stroke-width="1"/>`;
    nodes.forEach((node, idx) => {
      const y = 24 + idx * rowH;
      const x = 16 + node.depth * 22;
      if (node.depth > 0) {
        body += `<line x1="${x - 14}" y1="${y - 10}" x2="${x - 14}" y2="${y - 4}" stroke="#555" stroke-width="1.2"/>`;
        body += `<line x1="${x - 14}" y1="${y - 4}" x2="${x - 3}" y2="${y - 4}" stroke="#555" stroke-width="1.2"/>`;
      }
      if (node.kind === 'dir' || node.kind === 'disk') {
        const fill = node.kind === 'disk' ? '#e8eef5' : '#ffe27a';
        body += `<rect x="${x}" y="${y - 11}" width="14" height="10" fill="${fill}" stroke="#222" stroke-width="1.2"/>`;
        body += `<text x="${x + 20}" y="${y}" font-size="13" font-weight="700" fill="#222">${esc(node.label)}</text>`;
      } else {
        body += `<rect x="${x + 1}" y="${y - 12}" width="11" height="13" fill="#fff" stroke="#222" stroke-width="1.2"/>`;
        body += `<line x1="${x + 3}" y1="${y - 7}" x2="${x + 10}" y2="${y - 7}" stroke="#555" stroke-width="0.9"/>`;
        body += `<line x1="${x + 3}" y1="${y - 3}" x2="${x + 9}" y2="${y - 3}" stroke="#555" stroke-width="0.9"/>`;
        body += `<text x="${x + 20}" y="${y}" font-size="13" fill="#222">${esc(node.label)}</text>`;
      }
    });
    return `<svg class="vfsem-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  if (task.svgType === 'codetable') {
    const W = 380;
    const items = d.items || [];
    const cols = items.length <= 5 ? items.length : Math.ceil(items.length / 2);
    const rows = Math.ceil(items.length / cols);
    const cellW = Math.floor((W - 24) / cols);
    const rowH = 44;
    const H = 20 + rows * rowH;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`;
    items.forEach((it, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = 12 + c * cellW;
      const y = 10 + r * rowH;
      body += `<rect x="${x}" y="${y}" width="${cellW}" height="20" fill="#ffe27a" stroke="#222" stroke-width="1.2"/>`;
      body += `<rect x="${x}" y="${y + 20}" width="${cellW}" height="22" fill="#fff" stroke="#222" stroke-width="1.2"/>`;
      body += `<text x="${x + cellW / 2}" y="${y + 15}" font-size="13" font-weight="700" text-anchor="middle" fill="#222">${esc(it.ch)}</text>`;
      body += `<text x="${x + cellW / 2}" y="${y + 36}" font-size="12" text-anchor="middle" fill="#222">${esc(it.code)}</text>`;
    });
    return `<svg class="vfsem-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  if (task.svgType === 'rgb_blocks') {
    const W = 360;
    const H = 86;
    const vals = [
      ['R', d.r, '#222'],
      ['G', d.g, '#222'],
      ['B', d.b, '#222'],
    ];
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4" stroke="#d0d4da" stroke-width="1"/>`;
    vals.forEach(([lbl, val], i) => {
      const x = 32 + i * 108;
      body += `<rect x="${x}" y="18" width="80" height="50" fill="#fffdf3" stroke="#222" stroke-width="1.6"/>`;
      body += `<text x="${x + 40}" y="38" font-size="13" font-weight="700" text-anchor="middle" fill="#555">${lbl}</text>`;
      body += `<text x="${x + 40}" y="58" font-size="16" font-weight="700" text-anchor="middle" fill="#222">${esc(val)}</text>`;
    });
    return `<svg class="vfsem-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  if (task.svgType === 'text_sample') {
    const W = 380;
    const step = d.lineStep || 20;
    const H = 58 + ((d.lines || []).length - 1) * step;
    let body = `<rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="#fff" stroke="#222" stroke-width="1.4"/>`;
    const lines = d.lines || [];
    const align = d.align || 'left';
    const indent = d.indent ? 26 : 0;
    const baseY = 34;
    // рамка области печати (наглядно показывает выравнивание)
    body += `<line x1="26" y1="16" x2="26" y2="${H - 16}" stroke="#d0d4da" stroke-width="1" stroke-dasharray="3 3"/>`;
    body += `<line x1="${W - 26}" y1="16" x2="${W - 26}" y2="${H - 16}" stroke="#d0d4da" stroke-width="1" stroke-dasharray="3 3"/>`;
    lines.forEach((ln, i) => {
      const y = baseY + i * step;
      // ширина строки задана явно, чтобы черта подчёркивания совпадала с текстом
      const len = Math.min(W - 52 - indent, Math.round(ln.t.length * 6.5));
      let x = 26 + (i === 0 ? indent : 0);
      if (align === 'center') x = (W - len) / 2;
      else if (align === 'right') x = W - 26 - len;
      const bold = ln.b ? ' font-weight="700"' : '';
      body += `<text x="${x}" y="${y}" font-size="13"${bold} textLength="${len}" lengthAdjust="spacing" fill="#222">${esc(ln.t)}</text>`;
      if (ln.u) body += `<line x1="${x}" y1="${y + 3}" x2="${x + len}" y2="${y + 3}" stroke="#222" stroke-width="1.2"/>`;
      if (ln.z) body += `<line x1="${x}" y1="${y - 4}" x2="${x + len}" y2="${y - 4}" stroke="#222" stroke-width="1.2"/>`;
    });
    return `<svg class="vfsem-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  if (task.svgType === 'devices_grid') {
    const W = 380;
    const items = d.items || [];
    // длинные подписи не помещаются в полширины – тогда один столбец
    const cols = items.some((it) => String(it).length > 19) ? 1 : 2;
    const rows = Math.ceil(items.length / cols);
    const cellW = cols === 1 ? 356 : 172;
    const cellH = 34;
    const H = 16 + rows * (cellH + 8);
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>`;
    items.forEach((it, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = 12 + c * (cellW + 12);
      const y = 10 + r * (cellH + 8);
      body += `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" fill="#fffdf3" stroke="#222" stroke-width="1.3"/>`;
      body += `<text x="${x + 10}" y="${y + 22}" font-size="13" fill="#222">${idx + 1}) ${esc(it)}</text>`;
    });
    return `<svg class="vfsem-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  return '';
}

export function podgotovkaPoTemam(weakTypes, targetMode = '4', targetDateStr = '', todayDate = new Date()) {
  const unique = [...new Set(weakTypes.map(String))].filter((tp) => TYPE_ORDER.includes(tp));
  const defaultByMode = {
    '3': ['1', '2', '3', '4', '5', '6', '7'],
    '4': ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
    '5': TYPE_ORDER.slice(),
  };
  const key = String(targetMode);
  const items = unique.length ? unique : (defaultByMode[key] ?? defaultByMode['4']);
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;

  let daysLeft = 42;
  if (targetDateStr && /^\d{4}-\d{2}-\d{2}$/.test(targetDateStr)) {
    const [yy, mm, dd] = targetDateStr.split('-').map(Number);
    const target = new Date(yy, mm - 1, dd);
    const today = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
    const diff = Math.round((target - today) / 86400000);
    if (diff >= 1 && diff <= 365) daysLeft = diff;
  }

  const weeks = Math.max(1, Math.min(10, Math.ceil(daysLeft / 7)));
  const perWeek = Math.max(1, Math.ceil(items.length / weeks));
  const calendar = [];
  for (let w = 0; w < weeks; w += 1) {
    const slice = items.slice(w * perWeek, (w + 1) * perWeek);
    if (!slice.length) {
      calendar.push({ week: w + 1, types: [], text: 'Пробный вариант на время (два урока по 45 минут) и разбор ошибок.' });
    } else {
      calendar.push({
        week: w + 1,
        types: slice,
        text: slice.map((tp) => `№ ${tp} (${nameOf(tp)})`).join(', '),
      });
    }
  }

  const targetPoints = key === '3' ? 6 : key === '5' ? 16 : 11;
  return {
    daysLeft,
    weeks,
    targetPoints,
    topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })),
    calendar,
  };
}

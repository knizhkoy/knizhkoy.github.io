// Движок ВПР по химии 8 класс 2027: проверка ответов, шкала, варианты, SVG-схемы и план подготовки.
import { AR_TABLE, META, STRUCTURE, TASKS, TYPE_ORDER, VALENCE_TABLE, VARIANTS } from './vprhim8-dannye.js';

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
  .replace(/\s*(г\/моль|моль|мл|дм3|дм³|%|г|л)\.?$/i, '')
  .replace(/\s+/g, '');

// формулы: русские буквы, похожие на латинские, и нижние индексы считаются обычными знаками; регистр важен
const POHOZHIE = { А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', Х: 'X', а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x' };
export const normFormula = (raw) => String(raw ?? '')
  .replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080))
  .replace(/[АВЕКМНОРСТХаеорсух]/g, (c) => POHOZHIE[c])
  .replace(/[\s_↑↓.]+/g, '');

const normSlovo = (raw) => String(raw ?? '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]/g, '');

function razobratUravnenie(raw) {
  const storony = normFormula(String(raw ?? '').replace(/->|→|⟶/g, '=')).split('=').filter(Boolean);
  if (storony.length !== 2) return null;
  return storony.map((s) => s.split('+').map((t) => {
    const m = /^(\d*)(.*)$/.exec(t);
    return { k: Number(m[1] || 1), f: m[2] };
  }).sort((a, b) => (a.f < b.f ? -1 : 1)));
}

// 2 – верно (можно с кратными коэффициентами), 1 – вещества верные, а коэффициенты нет, 0 – неверно
function ballUravneniya(raw, want) {
  const u = razobratUravnenie(raw);
  const w = razobratUravnenie(want);
  if (!u || u.some((s, i) => s.length !== w[i].length || s.some((t, j) => t.f !== w[i][j].f))) return 0;
  const uk = u.flat().map((t) => t.k);
  const wk = w.flat().map((t) => t.k);
  return uk.every((k, i) => k > 0 && k * wk[0] === wk[i] * uk[0]) ? 2 : 1;
}

function ballPolya(field, raw) {
  if (String(raw ?? '').trim() === '') return 0;
  if (field.cmp === 'equation') return ballUravneniya(raw, field.accept[0]);
  const ok = field.accept.some((want) => {
    if (field.cmp === 'formula') return normFormula(raw) === normFormula(want);
    if (field.cmp === 'word') return normSlovo(raw) === normSlovo(want);
    if (field.cmp === 'digits') return /^[\d\s,;.и-]+$/.test(String(raw)) && String(raw).replace(/\D/g, '') === want;
    const u = normOtvet(raw);
    const w = normOtvet(want);
    return /^-?\d+(\.\d+)?$/.test(u) && Math.abs(Number(u) - Number(w)) < 1e-5;
  });
  return ok ? field.pts || 1 : 0;
}

// Баллы за выбор цифр: two – как в задании 2.1, any – как в задании 10, exact – всё или ничего
function ballCifr(kind, max, raw, want) {
  const u = new Set(String(raw ?? '').replace(/\D/g, ''));
  const w = new Set(want);
  const lishnie = [...u].filter((d) => !w.has(d)).length;
  const propushcheny = [...w].filter((d) => !u.has(d)).length;
  if (!u.size) return 0;
  if (!lishnie && !propushcheny) return max;
  if (kind === 'two') {
    const odna = (u.size === 1 && !lishnie) || (u.size === 2 && lishnie === 1) || (u.size === 3 && !propushcheny);
    return odna ? 1 : 0;
  }
  if (kind === 'any') return lishnie + propushcheny === 1 ? 1 : 0;
  return 0;
}

// Проверка одного подпункта. raw – массив строк по полям, строка (одно поле) или балл самооценки.
export function proveritPunkt(p, raw) {
  if (p.kind === 'self') {
    const b = Math.max(0, Math.min(p.pts, Math.trunc(Number(raw)) || 0));
    return { bally: b, verno: b === p.pts, pusto: raw === undefined || raw === '', polya: [] };
  }
  const vals = p.fields.map((_, i) => String((Array.isArray(raw) ? raw[i] : i ? '' : raw) ?? ''));
  const pusto = vals.every((v) => v.trim() === '');
  const poluchil = p.fields.map((f, i) => (f.cmp === 'digits' && p.kind !== 'fields' ? 0 : ballPolya(f, vals[i])));
  const vernyePolya = p.fields.map((f, i) => poluchil[i] > 0 && (f.cmp !== 'equation' || poluchil[i] === f.pts));
  let bally;
  if (p.kind === 'two' || p.kind === 'any' || p.kind === 'exact') {
    bally = ballCifr(p.kind, p.pts, vals[0], p.fields[0].accept[0]);
    vernyePolya[0] = bally === p.pts;
  } else if (p.kind === 'oneerr') {
    const oshibok = vernyePolya.filter((ok) => !ok).length;
    bally = oshibok === 0 ? p.pts : oshibok === 1 ? p.pts - 1 : 0;
  } else if (p.all) {
    bally = vernyePolya.every(Boolean) ? p.pts : 0;
  } else {
    bally = poluchil.reduce((a, b) => a + b, 0);
  }
  return { bally, verno: bally === p.pts, pusto, polya: vernyePolya };
}

// Проверка задания целиком. raw – объект { '4.1': [..], '4.2': 2, ... }
export function proveritOtvet(task, raw) {
  const parts = {};
  if (!task) return { verno: false, bally: 0, pusto: true, manual: false, parts };
  for (const p of task.parts) parts[p.key] = proveritPunkt(p, raw?.[p.key]);
  const spisok = Object.values(parts);
  const bally = spisok.reduce((s, r) => s + r.bally, 0);
  return { verno: bally === task.maxPoints, bally, pusto: spisok.every((r) => r.pusto), manual: task.parts.some((p) => p.kind === 'self'), parts };
}

// Ответ на полный балл (для проверки банка)
export const etalonnyyOtvet = (task) => Object.fromEntries(task.parts.map((p) => [p.key, p.kind === 'self' ? p.pts : p.fields.map((f) => f.accept[0])]));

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
  const list = TYPE_ORDER.map((tp) => {
    const pool = zadaniyaPoTipu(tp);
    const pick = Math.floor(rnd() * pool.length);
    return pool[pick];
  });
  // задания 7 и 8 связаны общим списком веществ
  list[7] = zadaniyaPoTipu('8')[list[6].n - 1];
  return list;
}

const NERAZR = /(\d) (?=\d{3}(?!\d)|(?:г\/моль|моль|г|мл|л|%|°C|баллов|балла|балл)(?![а-яё]))/g;
export function formatHimHtml(text) {
  return esc(text)
    .replace(/_(\d+|[а-яё]+(?:-[а-яё]+)?|[A-Za-z])/g, '<sub>$1</sub>')
    .replace(NERAZR, '$1\u00a0');
}

export const strokiUsloviya = (t) => String(t).split(/\s+(?=(?:[А-Г]|[1-9])\) )|\s+(?=\((?:I|II)\) [А-ЯЁ])|\s+(?=Варианты:|Описаны )/);
const punkt = (s) => /^(?:(?:[А-Г]|[1-9])\)|\((?:I|II)\)) /.test(s);
export const uslovieHtml = (t) => strokiUsloviya(t)
  .map((s) => `<span class="vhvos-str${punkt(s) ? ' vhvos-punkt' : ''}">${formatHimHtml(s)}</span>`)
  .join(' ');

export function strokiLista(t) {
  const out = [];
  let gr = [];
  const sbros = () => {
    if (gr.length) {
      if (gr.join('  ').length <= 82) out.push(gr.join('  '));
      else out.push(...gr);
      gr = [];
    }
  };
  for (const s of strokiUsloviya(t)) {
    if (punkt(s)) {
      if (gr.length && /^[А-Г]/.test(gr[0]) !== /^[А-Г]/.test(s)) sbros();
      gr.push(s);
    } else {
      sbros();
      out.push(s);
    }
  }
  sbros();
  return out;
}

// Собственные SVG только из rect, line, polyline, polygon, circle, path, text – без aria-label и без подсказок ответа
const liniyaSvg = (points, shir = 2) => `<polyline points="${points}" fill="none" stroke="#222" stroke-width="${shir}"/>`;
const plamya = (x, y) => `<polygon points="${x},${y} ${x - 9},${y + 24} ${x},${y + 30} ${x + 9},${y + 24}" fill="#ffe27a" stroke="#b30062" stroke-width="1.6"/>`;
const PRIBORY = {
  // пробирка отверстием вверх, газоотводная трубка опущена в неё
  up: () => `<path d="M42 45 V128 A18 18 0 0 0 78 128 V45" fill="none" stroke="#222" stroke-width="2.2"/>${liniyaSvg('12,28 56,28 56,128', 3)}`,
  // пробирка отверстием вниз, трубка подведена снизу
  down: () => `<path d="M42 125 V42 A18 18 0 0 1 78 42 V125" fill="none" stroke="#222" stroke-width="2.2"/>${liniyaSvg('12,146 56,146 56,42', 3)}`,
  // пробирка с водой, перевёрнутая в ванне
  voda: () => `<rect x="14" y="98" width="92" height="46" fill="#e6f2ff" stroke="none"/>${liniyaSvg('12,82 12,146 108,146 108,82')}<path d="M54 128 V40 A18 18 0 0 1 90 40 V128" fill="none" stroke="#222" stroke-width="2.2"/>${liniyaSvg('4,58 28,58 28,138 72,138 72,116', 3)}<circle cx="72" cy="94" r="3.5" fill="#fff" stroke="#222" stroke-width="1"/><circle cx="68" cy="72" r="3" fill="#fff" stroke="#222" stroke-width="1"/>`,
  filtr: () => `<polygon points="26,34 94,34 66,82 54,82" fill="#fff" stroke="#222" stroke-width="2"/>${liniyaSvg('60,82 60,120')}${liniyaSvg('32,38 60,76 88,38', 1.4)}${liniyaSvg('36,100 36,146 86,146 86,100')}<circle cx="60" cy="130" r="3" fill="#b30062"/>`,
  vypar: () => `<path d="M22 70 Q60 116 98 70 Z" fill="#e6f2ff" stroke="#222" stroke-width="2"/>${liniyaSvg('18,96 102,96')}${liniyaSvg('28,96 22,146')}${liniyaSvg('92,96 98,146')}${plamya(60, 104)}`,
  magnit: () => `<path d="M32 40 V76 A28 28 0 0 0 88 76 V40 H72 V76 A12 12 0 0 1 48 76 V40 Z" fill="#ffe27a" stroke="#222" stroke-width="2"/>${liniyaSvg('22,146 98,146')}${[[34, 138], [48, 132], [60, 141], [74, 134], [86, 140], [54, 118], [68, 122]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#555"/>`).join('')}`,
};

export function svgZadaniya(task) {
  const d = task?.data || {};

  if (task?.svgType === 'atoms') {
    const W = 340;
    const H = 200;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
    d.atoms.forEach((shells, n) => {
      const cx = 85 + n * 170;
      const cy = 90;
      // Ядро без числа Z, чтобы ученик сам сосчитал электроны
      body += `<circle cx="${cx}" cy="${cy}" r="14" fill="#ffe27a" stroke="#222" stroke-width="2"/>`;
      body += `<text x="${cx}" y="${cy + 5}" font-size="16" font-weight="700" text-anchor="middle" fill="#222">+</text>`;
      shells.forEach((cnt, idx) => {
        const r = 14 + (idx + 1) * 16;
        body += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#555" stroke-width="1.3"/>`;
        for (let k = 0; k < cnt; k += 1) {
          const ang = (-Math.PI / 2) + (2 * Math.PI * k) / cnt;
          body += `<circle cx="${(cx + r * Math.cos(ang)).toFixed(1)}" cy="${(cy + r * Math.sin(ang)).toFixed(1)}" r="4" fill="#b30062" stroke="#222" stroke-width="0.9"/>`;
        }
      });
      body += `<text x="${cx}" y="192" font-size="16" font-weight="700" text-anchor="middle" fill="#222">${'АБ'[n]}</text>`;
    });
    return `<svg class="vhvos-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  if (task?.svgType === 'methods') {
    const W = 360;
    const H = 180;
    let body = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
    d.panels.forEach((kind, n) => {
      // сдвигаем координаты прибора в свою треть рисунка
      const dx = n * 120;
      body += PRIBORY[kind]()
        .replace(/points="([^"]+)"/g, (_, p) => `points="${p.split(' ').map((xy) => { const [x, y] = xy.split(',').map(Number); return `${x + dx},${y}`; }).join(' ')}"`)
        .replace(/ (x|cx)="(\d+)"/g, (_, a, x) => ` ${a}="${Number(x) + dx}"`)
        .replace(/ d="([^"]+)"/g, (_, p) => ` d="${p.replace(/([MQ])(\d+) (\d+)(?: (\d+) (\d+))?/g, (m, c, x, y, x2, y2) => `${c}${Number(x) + dx} ${y}${x2 ? ` ${Number(x2) + dx} ${y2}` : ''}`).replace(/H(\d+)/g, (_, x) => `H${Number(x) + dx}`).replace(/(A\d+ \d+ 0 0 [01] )(\d+)/g, (_, a, x) => `${a}${Number(x) + dx}`)}"`);
      body += `<text x="${dx + 60}" y="172" font-size="16" font-weight="700" text-anchor="middle" fill="#222">${n + 1}</text>`;
    });
    return `<svg class="vhvos-svg" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  return '';
}
export function proveritUravnenie(eqObj) {
  if (!eqObj || !eqObj.coeffs || !eqObj.lhs || !eqObj.rhs) return false;
  const sum = eqObj.coeffs.reduce((a, b) => a + b, 0);
  if (sum !== eqObj.sum) return false;
  const countSide = (side, offset) => {
    const map = {};
    side.forEach((mol, i) => {
      const k = eqObj.coeffs[offset + i];
      for (let j = 0; j < mol.length; j += 2) {
        const el = mol[j];
        const cnt = mol[j + 1];
        map[el] = (map[el] || 0) + cnt * k;
      }
    });
    return map;
  };
  const left = countSide(eqObj.lhs, 0);
  const right = countSide(eqObj.rhs, eqObj.lhs.length);
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const el of keys) {
    if ((left[el] || 0) !== (right[el] || 0)) return false;
  }
  return true;
}

export function podgotovkaPoTemam(weakTypes, targetMode = '4', targetDateStr = '', todayDate = new Date()) {
  const unique = [...new Set((weakTypes || []).map(String))].filter((tp) => TYPE_ORDER.includes(tp));
  const defaultByMode = {
    '3': ['1', '2', '3', '5', '6', '8'],
    '4': ['1', '2', '3', '4', '5', '6', '7', '8'],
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
      calendar.push({ week: w + 1, types: [], text: 'Полный пробный вариант на время (90 минут) и разбор ошибок.' });
    } else {
      calendar.push({
        week: w + 1,
        types: slice,
        text: slice.map((tp) => `№ ${tp} (${nameOf(tp)})`).join(', '),
      });
    }
  }

  const targetPoints = key === '3' ? 16 : key === '5' ? 38 : 28;
  return {
    daysLeft,
    weeks,
    targetPoints,
    topics: items.map((tp) => ({ type: tp, title: nameOf(tp) })),
    calendar,
  };
}

export { AR_TABLE, VALENCE_TABLE, STRUCTURE, META, TYPE_ORDER };

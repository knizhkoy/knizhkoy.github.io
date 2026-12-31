// Движок ВПР по биологии 8 класс (по описанию 2027 года): проверка ответов, частичные баллы, шкала, сборка вариантов, SVG, план.
import { META, PARTIAL_TYPES, STRUCTURE, SUB_ORDER, TASKS, VARIANTS, WEEKLY_PLAN } from './vprbio8-dannye.js';
import { renderSvg } from './vprbio8-svg.js';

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
  if (!Number.isInteger(x) || x < 0 || x > scale[3]) throw new Error('Некорректное число баллов');
  return 2 + scale.findIndex((limit) => x <= limit);
};

export const normOtvet = (raw) => String(raw ?? '')
  .trim()
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/−/g, '-')
  .replace(/,/g, '.')
  .replace(/[.!;:]+$/g, '')
  .replace(/\s+/g, ' ');

const onlyDigits = (s) => normOtvet(s).replace(/\D+/g, '');

export function proveritOtvet(task, raw) {
  if (!task) return { verno: false, bally: 0, pusto: true, manual: false };
  if (task.kind === 'open') {
    return { verno: false, bally: 0, pusto: false, manual: true };
  }
  const u = normOtvet(raw);
  if (!u) return { verno: false, bally: 0, pusto: true, manual: false };
  const want = normOtvet(task.answer);
  const maxPts = Number(task.maxPoints) || 1;
  const canPartial = maxPts === 2 && (task.partial || PARTIAL_TYPES.includes(task.type));

  if (task.kind === 'num') {
    let verno = u.replace(/\s+/g, '') === want.replace(/\s+/g, '');
    if (!verno && /^-?\d+(\.\d+)?$/.test(want) && /^-?\d+(\.\d+)?$/.test(u.replace(/\s+/g, ''))) {
      if (Math.abs(Number(u.replace(/\s+/g, '')) - Number(want)) < 1e-6) verno = true;
    }
    return { verno, bally: verno ? maxPts : 0, pusto: false, manual: false };
  }

  if (task.kind === 'choice') {
    const du = onlyDigits(u);
    const verno = du === want || u === want;
    return { verno, bally: verno ? maxPts : 0, pusto: false, manual: false };
  }

  if (task.kind === 'match' || task.kind === 'seq') {
    const du = onlyDigits(u);
    const dw = onlyDigits(want);
    if (du === dw) return { verno: true, bally: maxPts, pusto: false, manual: false };
    if (canPartial && du.length === dw.length) {
      let diff = 0;
      for (let i = 0; i < dw.length; i += 1) {
        if (du[i] !== dw[i]) diff += 1;
      }
      if (diff === 1) return { verno: false, bally: 1, pusto: false, manual: false };
    }
    return { verno: false, bally: 0, pusto: false, manual: false };
  }

  if (task.kind === 'multi') {
    const su = [...new Set(onlyDigits(u))].sort().join('');
    const sw = [...new Set(onlyDigits(want))].sort().join('');
    const rawDigits = onlyDigits(u);
    if (su === sw && rawDigits.length === sw.length) {
      return { verno: true, bally: maxPts, pusto: false, manual: false };
    }
    if (canPartial) {
      const setU = new Set(rawDigits);
      const setW = new Set(sw);
      let extra = 0;
      let missing = 0;
      for (const ch of setU) if (!setW.has(ch)) extra += 1;
      for (const ch of setW) if (!setU.has(ch)) missing += 1;
      const dupes = rawDigits.length - setU.size;
      // 1 ошибка: либо одна лишняя/пропущенная цифра, либо одна замена (extra=1, missing=1)
      if (dupes === 0 && ((extra === 1 && missing === 0) || (extra === 0 && missing === 1) || (extra === 1 && missing === 1))) {
        return { verno: false, bally: 1, pusto: false, manual: false };
      }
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
  const bylo = new Set();
  return SUB_ORDER.map((tp) => {
    const vse = zadaniyaPoTipu(tp);
    const novye = vse.filter((t) => !t.svgType || !bylo.has(t.svgType));
    const pool = novye.length ? novye : vse;
    const pick = Math.floor(rnd() * pool.length);
    if (pool[pick].svgType) bylo.add(pool[pick].svgType);
    return pool[pick];
  });
}

const NERAZR = /(\d) (?=\d{3}(?!\d)|(?:г|кг|см|мм|м|км|л|мл|мин|ч|с|уд\.|баллов|балла|балл|%|°C)(?![а-яё]))/g;
export function formatBioHtml(text) {
  return esc(text)
    .replace(/_([а-яёА-ЯЁa-zA-Z0-9]+)/g, '<sub>$1</sub>')
    .replace(NERAZR, '$1\u00a0');
}

export function uslovieHtml(text) {
  let shapka = true;
  const s = String(text ?? '').split('\n').map((x) => { // строки с «|» – таблица
    if (!x.includes(' | ')) return `${formatBioHtml(x)}<br>`;
    const k = shapka ? 'th' : 'td';
    shapka = false;
    return `<tr>${x.split(' | ').map((c) => `<${k}>${formatBioHtml(c)}</${k}>`).join('')}</tr>`;
  }).join('');
  return s.replace(/((?:<tr>.*?<\/tr>)+)/, '<table class="vbvos-tab">$1</table>').replace(/<br>$/, '').replace(/<br>(?=<table)/, '');
}

export function strokiLista(text) {
  return String(text ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
}

export function svgZadaniya(task) {
  if (!task || !task.svgType) return '';
  return renderSvg(task.svgType);
}

export function podgotovkaPoTemam(weakTypes = [], targetMark = '4', dateStr = '2027-04-15', now = new Date()) {
  const m = String(targetMark);
  const targetPoints = m === '5' ? 36 : m === '3' ? 13 : 25;
  let daysLeft = 45;
  if (dateStr) {
    const target = new Date(`${dateStr}T00:00:00`);
    if (!Number.isNaN(target.getTime())) {
      daysLeft = Math.max(7, Math.ceil((target.getTime() - now.getTime()) / 86400000));
    }
  }
  const weakParents = [...new Set(weakTypes.map((tp) => String(tp).split('.')[0]))];
  const priority = weakParents.map((num) => {
    const row = STRUCTURE.find((r) => r[0] === num);
    return row ? { num: row[0], title: row[1], pts: row[2] } : null;
  }).filter(Boolean).sort((a, b) => b.pts - a.pts);

  const potentialPoints = priority.reduce((s, r) => s + r.pts, 0);
  const calendar = WEEKLY_PLAN.map(([label, text], i) => {
    let extra = '';
    if (priority.length && i < 4) {
      const pick = priority[i % priority.length];
      extra = ` Особое внимание: № ${pick.num} (${pick.title}, до ${pick.pts} б.).`;
    }
    return { week: i + 1, label, text: `${text}.${extra}` };
  });

  return { daysLeft, targetPoints, priority, potentialPoints, calendar };
}

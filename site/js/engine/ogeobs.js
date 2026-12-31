// Движок ОГЭ по обществознанию 2027: проверка ответов, подсчёт баллов, сборка вариантов,
// план подготовки по слабым номерам и SVG-схемы для заданий 7 и 12.
import { META, TASKS, TEXTS, TYPE_ORDER, VARIANTS } from './ogeobs-dannye.js';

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

  // Для задания 14 (соответствие, 5 цифр, 2 балла): одна ошибка даёт 1 балл, лишние символы – 0
  if (task.type === '14') {
    if (u.length !== want.length) return { verno: false, bally: 0, pusto: false };
    let diff = 0;
    for (let i = 0; i < want.length; i++) {
      if (u[i] !== want[i]) diff += 1;
    }
    if (diff === 0) return { verno: true, bally: 2, pusto: false };
    if (diff === 1) return { verno: false, bally: 1, pusto: false };
    return { verno: false, bally: 0, pusto: false };
  }

  // № 3: сначала пара сходств, затем пара различий, порядок внутри пары не важен
  const pary = (x) => (task.type === '3' && x.length === 4 ? [x.slice(0, 2), x.slice(2)].map((p) => [...p].sort().join('')).join('') : x);
  const verno = pary(u) === pary(want);
  return { verno, bally: verno ? task.points : 0, pusto: false };
}

export function itogVariantBally(tasks, scores) {
  let sum = 0;
  tasks.forEach((t, i) => {
    const sc = Number(scores[i]) || 0;
    sum += Math.max(0, Math.min(t.points, sc));
  });
  return sum;
}

export const summaBallov = (list) => list.reduce((acc, t) => acc + (t ? t.points : 0), 0);

const BY_ID = new Map(TASKS.map((t) => [t.id, t]));
export const zadaniePoId = (id) => BY_ID.get(id) ?? null;
export const zadaniyaPoTipu = (type) => TASKS.filter((t) => t.type === type);
export const tekstPoId = (id) => TEXTS[id] ?? null;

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

// Собираем вариант из всех 20 номеров; задания 18–20 всегда берутся к одному и тому же тексту
export function sobratVariant(seed) {
  const rnd = seed === undefined ? Math.random : lcg(seed);
  const textKeys = Object.keys(TEXTS);
  const chosenText = textKeys[Math.floor(rnd() * textKeys.length)];

  return TYPE_ORDER.map((tp) => {
    if (tp === '18' || tp === '19' || tp === '20') {
      const same = TASKS.filter((t) => t.type === tp && t.textId === chosenText);
      if (same.length) return same[0];
    }
    const pool = zadaniyaPoTipu(tp);
    const pick = Math.floor(rnd() * pool.length);
    return pool[pick];
  });
}

// ---------- SVG-иллюстрации (задание 7 и диаграммы задания 12) ----------
export function svgZadaniya(task) {
  if (!task?.svgType || !task.data) return '';

  if (task.svgType === 'chart') {
    const { title, labels, g1Name, g1, g2Name, g2 } = task.data;
    const W = 320;
    const H = 190;
    const baseY = 148;
    const maxH = 104;
    const startX = 36;
    const slotW = 68;
    const barW = 20;

    const bars = labels.map((lbl, i) => {
      const x = startX + i * slotW;
      const h1 = Math.round((g1[i] / 60) * maxH);
      const h2 = Math.round((g2[i] / 60) * maxH);
      const y1 = baseY - h1;
      const y2 = baseY - h2;
      return `
        <rect x="${x + 8}" y="${y1}" width="${barW}" height="${h1}" fill="#ffe27a" stroke="#222" stroke-width="1.2"/>
        <text x="${x + 8 + barW / 2}" y="${y1 - 4}" font-size="10" text-anchor="middle" fill="#222">${g1[i]}%</text>
        <rect x="${x + 8 + barW + 4}" y="${y2}" width="${barW}" height="${h2}" fill="#b30062" stroke="#222" stroke-width="1.2"/>
        <text x="${x + 8 + barW + 4 + barW / 2}" y="${y2 - 4}" font-size="10" text-anchor="middle" fill="#222">${g2[i]}%</text>
        <text x="${x + 8 + barW + 2}" y="${baseY + 13}" font-size="10" text-anchor="middle" fill="#222">${esc(lbl)}</text>`;
    }).join('');

    const grid = [0, 20, 40, 60].map((v) => {
      const y = baseY - Math.round((v / 60) * maxH);
      return `<line x1="28" y1="${y}" x2="310" y2="${y}" stroke="#ddd" stroke-width="0.8"/><text x="24" y="${y + 3}" font-size="9" text-anchor="end" fill="#555">${v}</text>`;
    }).join('');

    return `<svg class="ogobv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
      <text x="${W / 2}" y="16" font-size="11" font-weight="700" text-anchor="middle" fill="#222">${esc(title)}</text>
      ${grid}
      <line x1="28" y1="${baseY}" x2="310" y2="${baseY}" stroke="#222" stroke-width="1.4"/>
      ${bars}
      <rect x="58" y="170" width="12" height="9" fill="#ffe27a" stroke="#222" stroke-width="1"/>
      <text x="74" y="178" font-size="10" fill="#222">${esc(g1Name)}</text>
      <rect x="180" y="170" width="12" height="9" fill="#b30062" stroke="#222" stroke-width="1"/>
      <text x="196" y="178" font-size="10" fill="#222">${esc(g2Name)}</text>
    </svg>`;
  }

  if (task.svgType === 'scene') {
    const { kind, caption } = task.data;
    const W = 280;
    const H = 132;
    let art = '';
    if (kind === 'family') {
      art = `
        <rect x="65" y="76" width="150" height="10" fill="#ffe27a" stroke="#222" stroke-width="1.5"/>
        <line x1="80" y1="86" x2="80" y2="112" stroke="#222" stroke-width="2"/>
        <line x1="200" y1="86" x2="200" y2="112" stroke="#222" stroke-width="2"/>
        <circle cx="96" cy="54" r="10" fill="#fff3c9" stroke="#222" stroke-width="1.5"/>
        <path d="M84 76 L96 64 L108 76 Z" fill="#fff" stroke="#222" stroke-width="1.5"/>
        <circle cx="140" cy="48" r="11" fill="#fff3c9" stroke="#222" stroke-width="1.5"/>
        <path d="M126 76 L140 60 L154 76 Z" fill="#fff" stroke="#222" stroke-width="1.5"/>
        <circle cx="184" cy="56" r="9" fill="#fff3c9" stroke="#222" stroke-width="1.5"/>
        <path d="M174 76 L184 65 L194 76 Z" fill="#fff" stroke="#222" stroke-width="1.5"/>`;
    } else if (kind === 'trees') {
      art = `
        <line x1="26" y1="104" x2="254" y2="104" stroke="#222" stroke-width="1.5"/>
        <line x1="90" y1="104" x2="90" y2="70" stroke="#222" stroke-width="3"/>
        <circle cx="90" cy="58" r="18" fill="#dff3e4" stroke="#222" stroke-width="1.5"/>
        <line x1="190" y1="104" x2="190" y2="70" stroke="#222" stroke-width="3"/>
        <circle cx="190" cy="58" r="18" fill="#dff3e4" stroke="#222" stroke-width="1.5"/>
        <circle cx="140" cy="60" r="9" fill="#fff3c9" stroke="#222" stroke-width="1.5"/>
        <line x1="140" y1="69" x2="140" y2="90" stroke="#222" stroke-width="2"/>
        <line x1="126" y1="80" x2="154" y2="80" stroke="#222" stroke-width="2"/>
        <line x1="140" y1="90" x2="132" y2="104" stroke="#222" stroke-width="2"/>
        <line x1="140" y1="90" x2="148" y2="104" stroke="#222" stroke-width="2"/>`;
    } else if (kind === 'library') {
      art = `
        <rect x="44" y="26" width="192" height="76" fill="#fff" stroke="#222" stroke-width="1.5"/>
        <line x1="44" y1="52" x2="236" y2="52" stroke="#222" stroke-width="1.5"/>
        <line x1="44" y1="78" x2="236" y2="78" stroke="#222" stroke-width="1.5"/>
        <rect x="54" y="34" width="12" height="18" fill="#ffe27a" stroke="#222" stroke-width="1"/>
        <rect x="70" y="32" width="14" height="20" fill="#b30062" stroke="#222" stroke-width="1"/>
        <rect x="88" y="36" width="12" height="16" fill="#dff3e4" stroke="#222" stroke-width="1"/>
        <rect x="118" y="58" width="14" height="20" fill="#ffe27a" stroke="#222" stroke-width="1"/>
        <rect x="136" y="60" width="12" height="18" fill="#cfe3ff" stroke="#222" stroke-width="1"/>
        <rect x="186" y="34" width="12" height="18" fill="#cfe3ff" stroke="#222" stroke-width="1"/>
        <rect x="202" y="34" width="14" height="18" fill="#ffe27a" stroke="#222" stroke-width="1"/>
        <rect x="92" y="84" width="96" height="18" fill="#fff3c9" stroke="#222" stroke-width="1"/>`;
    } else {
      art = `
        <line x1="26" y1="104" x2="254" y2="104" stroke="#222" stroke-width="1.5"/>
        <circle cx="110" cy="48" r="10" fill="#fff3c9" stroke="#222" stroke-width="1.5"/>
        <line x1="110" y1="58" x2="110" y2="86" stroke="#222" stroke-width="2"/>
        <line x1="110" y1="86" x2="102" y2="104" stroke="#222" stroke-width="2"/>
        <line x1="110" y1="86" x2="118" y2="104" stroke="#222" stroke-width="2"/>
        <line x1="110" y1="68" x2="132" y2="78" stroke="#222" stroke-width="2"/>
        <rect x="128" y="78" width="16" height="18" fill="#ffe27a" stroke="#222" stroke-width="1.4"/>
        <circle cx="174" cy="44" r="10" fill="#fff3c9" stroke="#222" stroke-width="1.5"/>
        <line x1="174" y1="54" x2="174" y2="86" stroke="#222" stroke-width="2"/>
        <line x1="174" y1="86" x2="166" y2="104" stroke="#222" stroke-width="2"/>
        <line x1="174" y1="86" x2="182" y2="104" stroke="#222" stroke-width="2"/>
        <line x1="174" y1="66" x2="148" y2="78" stroke="#222" stroke-width="2"/>`;
    }
    return `<svg class="ogobv-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(caption)}">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" rx="4"/>
      ${art}
      <text x="${W / 2}" y="122" font-size="10" text-anchor="middle" fill="#444">${esc(caption)}</text>
    </svg>`;
  }

  return '';
}

// ---------- Помощник 3: План подготовки по слабым номерам ----------
export function podgotovkaPoTemam(weakTypes, targetMark = '4') {
  const unique = [...new Set(weakTypes)].filter((tp) => TYPE_ORDER.includes(tp));
  const items = unique.length ? unique : ['1', '4', '8', '12', '13', '14', '15', '17'];
  const nameOf = (tp) => TASKS.find((t) => t.type === tp)?.title ?? `Задание ${tp}`;
  const ptsOf = (tp) => TASKS.find((t) => t.type === tp)?.points ?? 1;

  const priority = [...items].sort((a, b) => ptsOf(b) - ptsOf(a));
  const potential = priority.reduce((sum, tp) => sum + ptsOf(tp), 0);

  const plan = priority.map((tp, idx) => ({
    step: idx + 1,
    type: tp,
    title: nameOf(tp),
    points: ptsOf(tp),
    note: ptsOf(tp) >= 2
      ? 'Развёрнутый или повышенный номер: выучи критерии и реши 2–3 задачи с самопроверкой.'
      : 'Краткий ответ: закрепи правило и реши 5–7 задач подряд.',
  }));

  return {
    targetMark: String(targetMark),
    maxPoints: META.maxPoints,
    potential,
    topics: priority.map((tp) => ({ type: tp, title: nameOf(tp), points: ptsOf(tp) })),
    plan,
  };
}

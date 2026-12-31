// Общий движок задач по математике для 2, 3 и 4 классов.
import {
  ch,
  EDINICY,
  escSvg,
  fmt,
  kPeriod,
  makeRng,
  pick,
  skl,
  TEMY,
  VSE_TEMY,
} from './zadkl-slova.js';
import { SYUZHETY_2 } from './zadkl-syuzhety-2.js';
import { SYUZHETY_3 } from './zadkl-syuzhety-3.js';
import { SYUZHETY_4 } from './zadkl-syuzhety-4.js';
import { TEKSTY_2 } from './zadkl-teksty-2.js';
import { TEKSTY_3 } from './zadkl-teksty-3.js';
import { TEKSTY_4 } from './zadkl-teksty-4.js';

export const KLASSY = [2, 3, 4];
export { EDINICY, TEMY, VSE_TEMY, skl, fmt, ch, kPeriod };

export const SYUZHETY_VSE = {
  2: SYUZHETY_2,
  3: SYUZHETY_3,
  4: SYUZHETY_4,
};

export const TEKSTY_VSE = {
  2: TEKSTY_2,
  3: TEKSTY_3,
  4: TEKSTY_4,
};

export function tekstyKlassa(klass) {
  return TEKSTY_VSE[Number(klass)] || TEKSTY_2;
}

export function poluchitSyuzhety(klass, tema) {
  const g = KLASSY.includes(Number(klass)) ? Number(klass) : 2;
  const bank = SYUZHETY_VSE[g] || SYUZHETY_2;
  return bank[tema] || bank[TEMY[g][0][0]];
}

export function vstroennyePrimery(klass) {
  if (klass && TEKSTY_VSE[Number(klass)]) return TEKSTY_VSE[Number(klass)].razbor8;
  return [...TEKSTY_2.razbor8, ...TEKSTY_3.razbor8, ...TEKSTY_4.razbor8];
}

/** Схема SVG из разрешённых примитивов (rect, line, polyline, polygon, circle, path, text), без aria-label. */
export function svgVektor(z) {
  const tip = z?.svgTip || 'otrezki';
  const [m1, m2] = z?.svgMetki || ['', ''];
  if (tip === 'pryam') {
    const a = z?.svgRazm?.[0] || 6;
    const b = z?.svgRazm?.[1] || 4;
    const k = Math.min(180 / Math.max(a, 1), 62 / Math.max(b, 1));
    const w = Math.max(58, Math.round(a * k));
    const h = Math.max(36, Math.round(b * k));
    const x = Math.round((280 - w) / 2);
    const y = Math.round((100 - h) / 2);
    return `<svg viewBox="0 0 280 110" width="280" height="110" xmlns="http://www.w3.org/2000/svg"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff3c9" stroke="#222" stroke-width="2"/><text x="${x + w / 2}" y="${y - 6}" font-size="12" text-anchor="middle" fill="#222">${escSvg(m1)}</text><text x="${x + w + 8}" y="${y + h / 2 + 4}" font-size="12" text-anchor="start" fill="#222">${escSvg(m2)}</text></svg>`;
  }
  if (tip === 'dvizh') {
    return `<svg viewBox="0 0 280 96" width="280" height="96" xmlns="http://www.w3.org/2000/svg"><line x1="20" y1="54" x2="260" y2="54" stroke="#222" stroke-width="2"/><circle cx="24" cy="54" r="5" fill="#1d7a37"/><circle cx="256" cy="54" r="5" fill="#b30062"/><polyline points="38,44 76,44 68,38" fill="none" stroke="#1d7a37" stroke-width="2"/><polyline points="242,44 204,44 212,38" fill="none" stroke="#b30062" stroke-width="2"/><text x="58" y="30" font-size="11" text-anchor="middle" fill="#222">${escSvg(m1)}</text><text x="222" y="30" font-size="11" text-anchor="middle" fill="#222">${escSvg(m2)}</text><text x="140" y="78" font-size="12" text-anchor="middle" fill="#222">?</text></svg>`;
  }
  if (tip === 'protiv') {
    return `<svg viewBox="0 0 280 96" width="280" height="96" xmlns="http://www.w3.org/2000/svg"><line x1="20" y1="54" x2="260" y2="54" stroke="#222" stroke-width="2"/><circle cx="140" cy="54" r="5" fill="#222"/><polyline points="124,44 82,44 90,38" fill="none" stroke="#1d7a37" stroke-width="2"/><polyline points="156,44 198,44 190,38" fill="none" stroke="#b30062" stroke-width="2"/><text x="72" y="30" font-size="11" text-anchor="middle" fill="#222">${escSvg(m1)}</text><text x="208" y="30" font-size="11" text-anchor="middle" fill="#222">${escSvg(m2)}</text><text x="140" y="78" font-size="12" text-anchor="middle" fill="#222">?</text></svg>`;
  }
  if (tip === 'doli') {
    const chasti = Math.min(8, Math.max(2, z?.svgRazm?.[0] || 4));
    const w = 220;
    const x0 = 30;
    const dw = w / chasti;
    const lines = [];
    for (let i = 1; i < chasti; i++) {
      const xi = (x0 + i * dw).toFixed(1);
      lines.push(`<line x1="${xi}" y1="36" x2="${xi}" y2="62" stroke="#222" stroke-width="1.5"/>`);
    }
    return `<svg viewBox="0 0 280 92" width="280" height="92" xmlns="http://www.w3.org/2000/svg"><rect x="${x0}" y="36" width="${dw.toFixed(1)}" height="26" fill="#ffe27a" stroke="none"/><rect x="${x0}" y="36" width="${w}" height="26" fill="none" stroke="#222" stroke-width="2"/>${lines.join('')}<text x="${x0 + dw / 2}" y="28" font-size="11" text-anchor="middle" fill="#222">${escSvg(m1)}</text><text x="${x0 + w / 2}" y="80" font-size="11" text-anchor="middle" fill="#222">${escSvg(m2)}</text></svg>`;
  }
  return `<svg viewBox="0 0 280 92" width="280" height="92" xmlns="http://www.w3.org/2000/svg"><line x1="24" y1="30" x2="210" y2="30" stroke="#222" stroke-width="3"/><line x1="24" y1="24" x2="24" y2="36" stroke="#222" stroke-width="2"/><line x1="210" y1="24" x2="210" y2="36" stroke="#222" stroke-width="2"/><line x1="24" y1="62" x2="145" y2="62" stroke="#b30062" stroke-width="3"/><line x1="24" y1="56" x2="24" y2="68" stroke="#b30062" stroke-width="2"/><line x1="145" y1="56" x2="145" y2="68" stroke="#b30062" stroke-width="2"/><text x="218" y="34" font-size="11" text-anchor="start" fill="#222">${escSvg(m1)}</text><text x="153" y="66" font-size="11" text-anchor="start" fill="#222">${escSvg(m2)}</text></svg>`;
}

/**
 * Генерирует одну задачу для указанного класса, темы, уровня и зерна.
 * opts.syuzhetId – явный выбор шаблона (для неповторяемости на листе);
 * opts.excludeIds – Set с id уже использованных сюжетов.
 */
export function generirovat(klass, tema, uroven = 2, seed = 107, opts = {}) {
  const g = KLASSY.includes(Number(klass)) ? Number(klass) : 2;
  const temaId = SYUZHETY_VSE[g][tema] ? tema : TEMY[g][0][0];
  const u = Math.min(3, Math.max(1, Number(uroven) || 2));
  const rng = makeRng(seed);
  const all = poluchitSyuzhety(g, temaId);

  let chosen = null;
  if (opts.syuzhetId) {
    chosen = all.find((x) => x.id === opts.syuzhetId) || null;
  }
  if (!chosen) {
    let pool = all;
    if (opts.excludeIds && opts.excludeIds.size > 0) {
      const filtered = pool.filter((x) => !opts.excludeIds.has(x.id));
      if (filtered.length > 0) pool = filtered;
    }
    if (u === 3 && rng() < 0.65) {
      const hard = pool.filter((x) => x.vid !== 'pryamoy');
      if (hard.length > 0) pool = hard;
    }
    chosen = pick(rng, pool);
  }

  const data = chosen.make(rng, u);
  const res = {
    klass: g,
    tema: temaId,
    temaNazv: VSE_TEMY[temaId] || temaId,
    uroven: u,
    syuzhetId: chosen.id,
    vid: chosen.vid,
    uslovie: data.uslovie,
    kratkaya: data.kratkaya,
    podskazka: data.podskazka,
    shagi: data.shagi,
    otvet: data.otvet,
    otvetPolnyy: kPeriod(data.otvetPolnyy),
    ed: data.ed ?? chosen.ed ?? '',
    svgTip: data.svgTip || 'otrezki',
    svgMetki: data.svgMetki || ['', ''],
    svgRazm: data.svgRazm || null,
  };
  res.svg = svgVektor(res);
  return res;
}

/** Собирает набор уникальных задач по выбранным темам без повторения сюжетов и условий. */
export function sobratNabor(klass, temyArr, kol = 6, seed = 107) {
  const g = KLASSY.includes(Number(klass)) ? Number(klass) : 2;
  const dostupnye = TEMY[g].map(([id]) => id);
  const spisok = Array.isArray(temyArr) && temyArr.length > 0
    ? temyArr.filter((t) => dostupnye.includes(t))
    : dostupnye;
  const temy = spisok.length > 0 ? spisok : dostupnye;

  const out = [];
  const usedSyuzhet = new Set();
  const usedUsl = new Set();
  let curSeed = Number(seed) || 107;
  let guard = 0;

  while (out.length < kol && guard < 200) {
    const tema = temy[out.length % temy.length];
    const uroven = (out.length % 3) + 1;
    const z = generirovat(g, tema, uroven, curSeed, { excludeIds: usedSyuzhet });
    curSeed += 37;
    guard++;
    if (!usedSyuzhet.has(z.syuzhetId) && !usedUsl.has(z.uslovie)) {
      usedSyuzhet.add(z.syuzhetId);
      usedUsl.add(z.uslovie);
      out.push(z);
    }
  }
  return out;
}

/** Проверяет введённый пользователем ответ. */
export function proveritOtvet(z, vvod, ed = null) {
  const raw = String(vvod ?? '').trim();
  if (!raw) {
    return { ok: false, msg: 'Сначала впишите число в поле ответа.' };
  }
  const clean = raw.replace(/[\s\u00a0]+/g, '').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(clean)) {
    return { ok: false, msg: 'Введите только число, без лишних слов и знаков.' };
  }
  const num = Number(clean);
  if (!Number.isFinite(num)) {
    return { ok: false, msg: 'Не удалось прочитать число. Попробуйте ещё раз.' };
  }
  if (Math.abs(num - z.otvet) < 1e-9) {
    const edHint = ed && z.ed && ed !== z.ed
      ? ` Число верное! Обратите внимание на единицу: ${z.ed}.`
      : '';
    return { ok: true, msg: `Верно!${edHint}` };
  }
  return {
    ok: false,
    msg: `Пока не совпало. Проверьте вычисления или откройте подсказку.`,
  };
}

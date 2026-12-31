// Общий движок задач по математике для 5 и 6 классов.
import {
  ch, EDINICY, escSvg, fmt, fmtDec, kPeriod, makeRng, parseOtvet, pick, rat, rEq, skl, TEMY, VSE_TEMY,
} from './zad56-slova.js';
import { SYUZHETY_5 } from './zad56-syuzhety-5.js';
import { SYUZHETY_6 } from './zad56-syuzhety-6.js';
import { TEKSTY } from './zad56-teksty.js';

export const KLASSY = [5, 6];
export { EDINICY, TEMY, VSE_TEMY, TEKSTY, skl, fmt, fmtDec, ch, kPeriod, parseOtvet, rat, rEq };

export const SYUZHETY_VSE = {
  5: SYUZHETY_5,
  6: SYUZHETY_6,
};

export function poluchitSyuzhety(klass, tema) {
  const g = KLASSY.includes(Number(klass)) ? Number(klass) : 5;
  const bank = SYUZHETY_VSE[g] || SYUZHETY_5;
  return bank[tema] || bank[TEMY[g][0][0]];
}

/** Схема SVG только из rect, line, polyline, polygon, circle, path, text, без aria-label и без подсказки ответа. */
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

  if (tip === 'krug') {
    return `<svg viewBox="0 0 280 110" width="280" height="110" xmlns="http://www.w3.org/2000/svg"><circle cx="140" cy="55" r="38" fill="#d9f2ff" stroke="#222" stroke-width="2"/><circle cx="140" cy="55" r="3" fill="#222"/><line x1="140" y1="55" x2="178" y2="55" stroke="#b30062" stroke-width="2"/><text x="159" y="48" font-size="11" text-anchor="middle" fill="#222">${escSvg(m1)}</text></svg>`;
  }

  if (tip === 'bars' && Array.isArray(z?.svgRazm) && z.svgRazm.length === 4) {
    const vals = z.svgRazm;
    const labels = z.svgMetki || ['А', 'Б', 'В', 'Г'];
    const maxV = Math.max(...vals, 1);
    const cols = vals.map((v, i) => {
      const h = Math.max(10, Math.round((v / maxV) * 56));
      const x = 42 + i * 54;
      const y = 78 - h;
      return `<rect x="${x}" y="${y}" width="32" height="${h}" fill="#d9f2ff" stroke="#222" stroke-width="1.5"/><text x="${x + 16}" y="94" font-size="11" text-anchor="middle" fill="#222">${escSvg(labels[i] || '')}</text><text x="${x + 16}" y="${y - 4}" font-size="10" text-anchor="middle" fill="#222">${escSvg(String(v))}</text>`;
    }).join('');
    return `<svg viewBox="0 0 280 104" width="280" height="104" xmlns="http://www.w3.org/2000/svg"><line x1="28" y1="78" x2="256" y2="78" stroke="#222" stroke-width="1.5"/>${cols}</svg>`;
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

/** Генерирует одну задачу для указанного класса (5 или 6), темы, уровня и номера партии. */
export function generirovat(klass, tema, uroven = 2, seed = 107, opts = {}) {
  const g = KLASSY.includes(Number(klass)) ? Number(klass) : 5;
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
    sposob2: data.sposob2 || '',
    otvet: data.otvet,
    otvetRat: data.otvetRat || rat(Math.round(data.otvet * 100), 100),
    otvetPolnyy: kPeriod(data.otvetPolnyy),
    priblizitelno: Boolean(data.priblizitelno),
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
  const g = KLASSY.includes(Number(klass)) ? Number(klass) : 5;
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

  while (out.length < kol && guard < 300) {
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

/** Проверяет введённый ответ (принимает целые, 0,75, 0.75, 3/4, 1 1/2 и отрицательные числа). */
export function proveritOtvet(z, vvod, ed = null) {
  const raw = String(vvod ?? '').trim();
  if (!raw) {
    return { ok: false, msg: 'Сначала впишите число или дробь в поле ответа.' };
  }
  const parsed = parseOtvet(raw);
  if (!parsed) {
    return { ok: false, msg: 'Введите число (например 12 или 0,75) либо дробь (например 3/4).' };
  }
  const exactOk = z.otvetRat ? rEq(parsed, z.otvetRat) : false;
  const numVal = Number(parsed[0]) / Number(parsed[1]);
  const approxOk = Number.isFinite(numVal) && Math.abs(numVal - z.otvet) < 1e-6;
  if (exactOk || approxOk) {
    const edHint = ed && z.ed && ed !== z.ed
      ? ` Число верное! Обратите внимание на единицу: ${z.ed}.`
      : '';
    return { ok: true, msg: `Верно!${edHint}` };
  }
  return {
    ok: false,
    msg: 'Пока не совпало. Проверьте вычисления или откройте подсказку.',
  };
}

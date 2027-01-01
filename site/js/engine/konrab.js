// Общий движок контрольных работ для 2, 3 и 4 классов (математика и русский язык).
// Задачи и примеры берутся из готовых движков zadkl.js и primkl.js.
import {
  CHETVERTI,
  IMENA,
  KLASSY,
  MATH_PLAN,
  STRANICY_META,
  TEMY_CHETVERT,
  VREMYA_RABOTY,
} from './konrab-data.js';
import { RUS_2 } from './konrab-rus-2.js';
import { RUS_3 } from './konrab-rus-3.js';
import { RUS_4 } from './konrab-rus-4.js';
import { odinPrimer, vychislitVyrazhenie } from './primkl.js';
import { generirovat as genZadkl } from './zadkl.js';

export {
  CHETVERTI,
  IMENA,
  KLASSY,
  MATH_PLAN,
  STRANICY_META,
  TEMY_CHETVERT,
  VREMYA_RABOTY,
};

export const RUS_PO_KLASSU = {
  2: RUS_2,
  3: RUS_3,
  4: RUS_4,
};

/** Склонение существительных после числа: skl(3, 'балл', 'балла', 'баллов') -> 'балла'. */
export function skl(n, one, few, many) {
  const k = Math.abs(Math.trunc(Number(n))) % 100;
  const m = k % 10;
  if (k >= 11 && k <= 19) return many;
  if (m === 1) return one;
  if (m >= 2 && m <= 4) return few;
  return many;
}

/** Разделение разрядов неразрывным пробелом и типографский минус. */
export function fmt(n) {
  const x = Math.round(Number(n));
  if (!Number.isFinite(x)) return '0';
  const neg = x < 0;
  const s = String(Math.abs(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return neg ? `−${s}` : s;
}

/** Детерминированный генератор псевдослучайных чисел. */
export function rng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const pickAt = (arr, idx) => arr[Math.abs(idx) % arr.length];
const pickTwo = (r, arr) => {
  const i = Math.floor(r() * arr.length);
  let j = Math.floor(r() * (arr.length - 1));
  if (j >= i) j += 1;
  return [arr[i], arr[j]];
};

const ROD_IM = {
  Коля: 'Коли', Лена: 'Лены', Петя: 'Пети', Оля: 'Оли',
  Миша: 'Миши', Катя: 'Кати', Света: 'Светы', Игорь: 'Игоря',
};
const rod = (n) => ROD_IM[n] ?? n;
const isGirl = (n) => n === 'Лена' || n === 'Оля' || n === 'Катя' || n === 'Света';

const qIdxOf = (chetvert) => Math.max(0, CHETVERTI.findIndex((c) => c.k === chetvert));

function seedFor(klass, chetvert, variant, partiya, salt = 0) {
  const q = qIdxOf(chetvert);
  return (Number(klass) * 100003 + q * 10007 + Number(variant) * 997 + Number(partiya) * 73 + salt * 19) >>> 0;
}

/** Нормализация ответа для проверки (регистр, пробелы, ё/е, запятая/точка, длинный/короткий минус). */
export function normOtvet(s) {
  return String(s ?? '')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[−–\u2014]/g, '-')
    .replace(/,/g, '.')
    .replace(/ост\./g, 'ост')
    .replace(/\.$/, '')
    .trim();
}

export function sovpadaetOtvet(polz, verno) {
  const p = normOtvet(polz);
  const v = normOtvet(verno);
  if (!p) return false;
  if (p === v) return true;
  const pNoSp = p.replace(/\s+/g, '');
  const vNoSp = v.replace(/\s+/g, '');
  if (/^-?\d+(\.\d+)?$/.test(pNoSp) && /^-?\d+(\.\d+)?$/.test(vNoSp)) {
    return Number(pNoSp) === Number(vNoSp);
  }
  return pNoSp === vNoSp;
}

/** Чистый SVG из rect, line, polyline, polygon, circle, path, text (без aria-label и без подсказок ответа). */
export function svgGeom(geom) {
  if (!geom) return '';
  const { tip, w = 240, h = 120, metki = {} } = geom;
  if (tip === 'pryam' || tip === 'kvadrat' || tip === 'find_side') {
    const a = Number(geom.a) || 6;
    const b = tip === 'kvadrat' ? a : (Number(geom.b) || 4);
    const scale = Math.min(130 / Math.max(a, 1), 66 / Math.max(b, 1));
    const rw = Math.max(46, Math.round(a * scale));
    const rh = Math.max(36, Math.round(b * scale));
    const x = Math.round((w - rw) / 2) - 8;
    const y = Math.round((h - rh) / 2) - 6;
    const mTop = metki.a ?? `${fmt(a)} ${geom.ed || 'см'}`;
    const mSide = tip === 'kvadrat' ? mTop : (metki.b ?? `${fmt(b)} ${geom.ed || 'см'}`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="knrb-svg">`
      + `<rect x="${x}" y="${y}" width="${rw}" height="${rh}" fill="#fff3c9" stroke="#222" stroke-width="2"/>`
      + `<line x1="${x}" y1="${y + rh + 6}" x2="${x + rw}" y2="${y + rh + 6}" stroke="#555" stroke-width="1"/>`
      + `<text x="${x + rw / 2}" y="${y + rh + 20}" text-anchor="middle" font-size="12" fill="#222">${mTop}</text>`
      + `<line x1="${x + rw + 6}" y1="${y}" x2="${x + rw + 6}" y2="${y + rh}" stroke="#555" stroke-width="1"/>`
      + `<text x="${x + rw + 12}" y="${y + rh / 2 + 4}" text-anchor="start" font-size="12" fill="#222">${mSide}</text>`
      + `</svg>`;
  }
  if (tip === 'lomana') {
    const ed = geom.ed || 'см';
    const [z1, z2, z3] = (geom.zvenya || [4, 5, 3]).map((v) => (v === '?' ? '?' : fmt(v)));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="knrb-svg">`
      + `<polyline points="24,84 88,30 156,74 216,32" fill="none" stroke="#b30062" stroke-width="2.5"/>`
      + `<circle cx="24" cy="84" r="3.5" fill="#222"/>`
      + `<circle cx="88" cy="30" r="3.5" fill="#222"/>`
      + `<circle cx="156" cy="74" r="3.5" fill="#222"/>`
      + `<circle cx="216" cy="32" r="3.5" fill="#222"/>`
      + `<text x="48" y="48" text-anchor="middle" font-size="11" fill="#222">${z1}${z1 === '?' ? '' : ` ${ed}`}</text>`
      + `<text x="126" y="42" text-anchor="middle" font-size="11" fill="#222">${z2}${z2 === '?' ? '' : ` ${ed}`}</text>`
      + `<text x="194" y="64" text-anchor="middle" font-size="11" fill="#222">${z3}${z3 === '?' ? '' : ` ${ed}`}</text>`
      + `</svg>`;
  }
  if (tip === 'otrezok') {
    const ed = geom.ed || 'см';
    const max = Math.max(geom.a, geom.b || 0);
    const x1 = Math.round(28 + (152 * geom.a) / max);
    const x2 = Math.round(28 + (152 * (geom.b || geom.a * 0.66)) / max);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 86" width="${w}" height="86" class="knrb-svg">`
      + `<line x1="28" y1="30" x2="${x1}" y2="30" stroke="#222" stroke-width="3"/>`
      + `<line x1="28" y1="22" x2="28" y2="38" stroke="#222" stroke-width="2"/>`
      + `<line x1="${x1}" y1="22" x2="${x1}" y2="38" stroke="#222" stroke-width="2"/>`
      + `<text x="${(28 + x1) / 2}" y="20" text-anchor="middle" font-size="12" fill="#222">${fmt(geom.a)} ${ed}</text>`
      + `<line x1="28" y1="62" x2="${x2}" y2="62" stroke="#b30062" stroke-width="3" stroke-dasharray="6,4"/>`
      + `<line x1="28" y1="54" x2="28" y2="70" stroke="#b30062" stroke-width="2"/>`
      + `<line x1="${x2}" y1="54" x2="${x2}" y2="70" stroke="#b30062" stroke-width="2"/>`
      + `<text x="${x2 + 14}" y="66" text-anchor="start" font-size="12" fill="#222">?</text>`
      + `</svg>`;
  }
  if (tip === 'l_shape') {
    const ed = geom.ed || 'см';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="knrb-svg">`
      + `<polygon points="52,22 124,22 124,56 184,56 184,96 52,96" fill="#fff3c9" stroke="#222" stroke-width="2"/>`
      + `<text x="88" y="16" text-anchor="middle" font-size="11" fill="#222">${fmt(geom.w1)} ${ed}</text>`
      + `<text x="46" y="62" text-anchor="end" font-size="11" fill="#222">${fmt(geom.h1)} ${ed}</text>`
      + `<text x="190" y="80" text-anchor="start" font-size="11" fill="#222">${fmt(geom.h2)} ${ed}</text>`
      + `<text x="118" y="112" text-anchor="middle" font-size="11" fill="#222">${fmt(geom.wAll)} ${ed}</text>`
      + `</svg>`;
  }
  return '';
}

/** Обращение на «ты»: задачи из общего движка написаны на «вы». */
const naTy = (s) => String(s ?? '').replace(/найдёте/g, 'найдёшь').replace(/(^|[^\p{L}])(\p{L}+[ийь])те(?![\p{L}])/gu, '$1$2');

/** Все действия из шагов решения: [знак, a, b, результат]. */
function deystviya(shagi) {
  const out = [];
  for (const shag of shagi || []) {
    const src = String(shag).replace(/^\s*\d+\)\s*/, '').split('=')[0].replace(/(\d)[ \u00a0](?=\d{3}(?!\d))/g, '$1');
    const t = src.match(/\d+|[+−·:()]/g) || [];
    let i = 0;
    const op = (next, znaki) => () => {
      let a = next();
      while (znaki.includes(t[i])) {
        const z = t[i++];
        const b = next();
        const res = z === '+' ? a + b : z === '−' ? a - b : z === '·' ? a * b : a / b;
        out.push([z, a, b, res]);
        a = res;
      }
      return a;
    };
    const atom = () => {
      const x = t[i++];
      if (x !== '(') return Number(x);
      const v = summa();
      i += 1;
      return v;
    };
    const summa = op(op(atom, ['·', ':']), ['+', '−']);
    summa();
  }
  return out;
}

/** Числа и действия задачи посильны классу к этой четверти. */
function posilno(klass, chetvert, z) {
  const q = chetvert === 'h1' ? 'q2' : chetvert === 'god' ? 'q4' : chetvert;
  if (/кистью за/.test(z.uslovie)) return false;
  const chisla = (String(z.uslovie).replace(/(\d)[ \u00a0](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) || []).map(Number);
  const ops = deystviya(z.shagi);
  const max = Math.max(0, ...chisla, ...ops.flatMap((o) => [o[1], o[2], o[3]]).filter(Number.isFinite));
  if (klass === 2) {
    if (max > 100) return false;
    return ops.every(([s, a, b, res]) => {
      if (s === '+') return q !== 'q1' || (a % 10) + (b % 10) <= 10;
      if (s === '−') return q !== 'q1' || a % 10 >= b % 10;
      if (q === 'q1' || q === 'q2') return false;
      const tabl = q === 'q3' ? [2] : [2, 3];
      if (s === '·') return (tabl.includes(a) && b <= 10) || (tabl.includes(b) && a <= 10);
      return tabl.includes(b) && res <= 10;
    });
  }
  if (klass === 3) {
    if (max > (q === 'q1' ? 100 : q === 'q2' ? 1000 : 10000)) return false;
    return ops.every(([s, a, b, res]) => {
      if (s !== '·' && s !== ':') return true;
      if (q === 'q1') return s === '·' ? Math.max(a, b) <= 10 && Math.min(a, b) <= 7 : b <= 7 && res <= 10;
      if (q === 'q2') return s === '·' ? Math.max(a, b) <= 10 : b <= 10 && res <= 10;
      return s === '·' ? Math.min(a, b) <= 10 && Math.max(a, b) <= 100 : a <= 1000 && (b <= 10 || res <= 10);
    });
  }
  if (q === 'q1' || q === 'q2') {
    return ops.every(([s, a, b]) => (s === '·' ? Math.min(a, b) <= 10 : s !== ':' || b <= 10));
  }
  return true;
}

/** 1. Текстовая задача из готового движка zadkl.js. */
function makeWordTask(klass, plan, chetvert, variant, partiya) {
  const temy = plan.zadkl;
  const start = (variant - 1) + partiya * 2;
  const uroven = klass === 2 || (klass === 3 && chetvert === 'q1') ? 1 : (variant === 1 ? 2 : 3);
  // Подбираем зерно, при котором числа и действия уже пройдены; если тема не подходит, берём следующую.
  let best = null;
  let tema = pickAt(temy, start);
  for (let k = 0; k < temy.length && !best; k += 1) {
    const t = pickAt(temy, start + k);
    for (let attempt = 0; attempt < 300; attempt += 1) {
      const zSeed = seedFor(klass, chetvert, variant, partiya, 100 + attempt * 7) + temy.indexOf(t) * 13;
      const z = genZadkl(klass, t, attempt < 150 ? uroven : 1, zSeed);
      if (z && Number.isFinite(z.otvet) && z.otvet > 0 && posilno(klass, chetvert, z)) {
        best = z;
        tema = t;
        break;
      }
    }
  }
  if (!best) best = genZadkl(klass, temy[0], 1, seedFor(klass, chetvert, variant, partiya, 999));
  const uslovie = naTy(best.uslovie);
  const edText = best.ed ? ` (ответ в ${best.ed})` : '';
  const shagi = Array.isArray(best.shagi) ? best.shagi.join('\n') : '';
  const kratkaya = Array.isArray(best.kratkaya) ? best.kratkaya.join('; ') : best.kratkaya;
  const kratk = kratkaya ? `Краткая запись: ${kratkaya}\n` : '';
  return {
    id: `m-task`,
    vid: 'zadacha',
    tema,
    tip: `Задача (${best.temaNazv})`,
    bally: 2,
    strok: Math.max(3, Math.min(5, (best.shagi?.length || 2) + 1)),
    vopros: `${uslovie}${edText}`,
    otvet: String(best.otvet),
    podskazka: naTy(best.podskazka) || 'Запиши краткую запись и определи, какое действие нужно выполнить первым.',
    razbor: `${kratk}${shagi}\nОтвет: ${best.otvetPolnyy || best.otvet}`.trim(),
  };
}

/** 2. Примеры из готового движка primkl.js (включая столбик с клетками на листе). */
function makeCalcTask(klass, plan, variant, partiya, r) {
  const temy = plan.primkl;
  const tema = pickAt(temy, (variant - 1) + partiya);
  const trud = klass === 2 && plan.forbidden.includes('perexod') ? 'proshche' : (variant === 1 ? 'klass' : 'trudnee');
  let p = odinPrimer(klass, tema, trud, r);
  for (let i = 0; i < 30 && /(^1 [·:])|([·:] 1$)/.test(p.text); i += 1) p = odinPrimer(klass, tema, trud, r);
  const isStolbik = Boolean(p.isStolbik);
  const vopros = p.ostatok !== null && p.ostatok !== undefined
    ? `Выполни деление с остатком: ${p.text}. Запиши ответ в виде «частное (ост. остаток)».`
    : (isStolbik ? `Вычисли в столбик: ${p.text}.` : `Вычисли: ${p.text}.`);
  const otvet = p.ostatok !== null && p.ostatok !== undefined
    ? `${p.answer} (ост. ${p.ostatok})`
    : String(p.answer);
  const podskazka = isStolbik
    ? 'Запиши числа разряд под разрядом и вычисляй аккуратно справа налево.'
    : (p.ostatok !== null && p.ostatok !== undefined
      ? 'Помни: остаток всегда должен быть строго меньше делителя.'
      : 'Проверь знак действия и пересчитай обратным действием.');
  return {
    id: 'm-calc',
    vid: isStolbik ? 'stolbik' : 'primery',
    tema,
    tip: isStolbik ? 'Вычисление в столбик' : 'Вычисление',
    stolbik: isStolbik,
    expr: p.text,
    bally: 1,
    strok: isStolbik ? 5 : 2,
    vopros,
    otvet,
    podskazka,
    razbor: (p.steps && p.steps.length ? p.steps.join('\n') : p.explain) + (p.ostatok ? `\nПроверка: ${p.answer} · ${p.b} + ${p.ostatok} = ${p.a}.` : ''),
  };
}

/** 3. Порядок действий (вычисляется и проверяется через primkl.vychislitVyrazhenie). */
function makeOrderTask(klass, plan, variant, partiya, r) {
  const kind = pickAt(plan.order, (variant - 1) + partiya);
  let expr = '';
  let tip = 'Порядок действий';
  for (let i = 0; i < 40; i += 1) {
    if (kind === 'bez_skobok_2' || kind === 'slozh_vych_20') {
      const a = ri(r, 11, 16);
      const b = ri(r, 2, 3);
      const c = ri(r, 2, 4);
      expr = kind === 'bez_skobok_2' ? `${a} + ${b} − ${c}` : `${a} − ${b} + ${c}`;
      // Строго без перехода через десяток для 2 кл. 1 четв.
      const res = vychislitVyrazhenie(expr);
      if (res && res.value > 0 && res.value < 20 && (a % 10) + b < 10 && (a % 10) - b >= 0) break;
      continue;
    }
    if (kind === 'skobki_2_plus') {
      const b = ri(r, 6, 18);
      const c = ri(r, 4, 15);
      const a = b + c + ri(r, 8, 30);
      expr = `${a} − (${b} + ${c})`;
    } else if (kind === 'skobki_2_minus') {
      const c = ri(r, 6, 16);
      const b = c + ri(r, 5, 19);
      const a = ri(r, 12, 45);
      expr = `${a} + (${b} − ${c})`;
    } else if (kind === 'umn2_mix') {
      const a = ri(r, 3, 9);
      const b = ri(r, 10, 40);
      expr = `${b} + 2 · ${a}`;
    } else if (kind === 'umn_plus_2') {
      const k = pick(r, [2, 3]);
      const a = ri(r, 3, 9);
      const b = ri(r, 12, 45);
      expr = `${b} − ${k} · ${a}`;
    } else if (kind === 'skobki_umn_2') {
      const k = pick(r, [2, 3]);
      const a = ri(r, 12, 30);
      const b = ri(r, 5, 15);
      expr = `(${a} − ${b}) : ${k}`;
    } else if (kind === 'del_minus_2') {
      const k = pick(r, [2, 3]);
      const q = ri(r, 3, 9);
      const a = ri(r, 10, 35);
      expr = `${a} + ${k * q} : ${k}`;
    } else if (kind.startsWith('poryadok_3_q1')) {
      const k = ri(r, 2, 7);
      const q = ri(r, 3, 9);
      const c = ri(r, 12, 48);
      expr = kind.endsWith('a') ? `${c} + ${k} · ${q}` : `${c + k * q} − ${k * q} : ${k}`;
    } else if (kind.startsWith('poryadok_3_q2')) {
      const k = ri(r, 3, 9);
      const b = ri(r, 2, 6);
      const a = b + ri(r, 1, 3);
      const c = ri(r, 30, 60);
      expr = kind.endsWith('a') ? `${c} − ${k} · (${a} − ${b})` : `(${a * k} + ${b * k}) : ${k} + ${c}`;
    } else if (kind.startsWith('poryadok_3_q3') || kind.startsWith('poryadok_3_q4')) {
      const d = ri(r, 3, 9);
      const q = ri(r, 4, 15);
      const m = ri(r, 3, 9);
      const c = ri(r, 20, 120);
      expr = kind.endsWith('a') ? `(${c} − ${ri(r, 10, 40)}) + ${d * q} : ${d}` : `${c} − (${m * d} : ${d}) · ${ri(r, 2, 6)}`;
    } else if (kind.startsWith('poryadok_4_q1')) {
      const a = ri(r, 120, 480);
      const b = ri(r, 40, 180);
      const c = ri(r, 50, 220);
      const d = ri(r, 10, 90);
      expr = kind.endsWith('a') ? `(${a} + ${b}) − (${c} − ${d})` : `${a + b} − (${c} + ${d})`;
    } else if (kind.startsWith('poryadok_4_q2')) {
      const k = ri(r, 3, 8);
      const q = ri(r, 12, 48);
      const m = ri(r, 15, 65);
      const n = ri(r, 2, 6);
      expr = kind.endsWith('a') ? `${k * q} : ${k} + ${m} · ${n}` : `(${m + 40} − ${m}) · ${n} + ${k * q} : ${k}`;
    } else {
      const d = ri(r, 4, 9);
      const q = ri(r, 14, 38);
      const a = ri(r, 12, 28);
      const b = ri(r, 3, 8);
      expr = kind.endsWith('a') ? `(${a} + ${ri(r, 6, 14)}) · ${b} − ${d * q} : ${d}` : `${ri(r, 200, 500)} − ${a} · ${b} + ${d * q} : ${d}`;
    }
    const res = vychislitVyrazhenie(expr);
    if (res && res.value > 0 && Number.isInteger(res.value)) break;
  }
  const calc = vychislitVyrazhenie(expr) || { value: 0, steps: [] };
  return {
    id: 'm-order',
    vid: 'poryadok',
    tema: kind,
    tip,
    bally: 1,
    strok: 3,
    vopros: `Найди значение выражения: ${expr}.`,
    otvet: String(calc.value),
    podskazka: 'Сначала выполни действия в скобках, затем умножение и деление слева направо, потом сложение и вычитание.',
    razbor: calc.steps.map((s, idx) => `${idx + 1}) ${s}`).join('\n') + `\nОтвет: ${fmt(calc.value)}.`,
  };
}

/** 4. Уравнение (с проверкой подстановкой). */
function makeEqTask(klass, plan, chetvert, variant, partiya, r) {
  let z = uravnenie(plan, variant, partiya, r);
  if (klass === 2 && chetvert === 'q1') {
    for (let i = 0; i < 200 && perehod(z.vopros, z.otvet); i += 1) z = uravnenie(plan, variant, partiya, r);
  }
  return z;
}

/** Есть ли в проверке уравнения переход через десяток. */
function perehod(vopros, x) {
  const ur = vopros.split(': ').pop().replace(/\.$/, '').replace('x', x);
  const [a, znak, b] = ur.split(' ');
  return znak === '+' ? (a % 10) + (b % 10) > 9 : a % 10 < b % 10;
}

function uravnenie(plan, variant, partiya, r) {
  const kind = pickAt(plan.eq, (variant - 1) + partiya);
  let ur = '';
  let x = 0;
  let razbor = '';
  if (kind === 'plus_x') {
    const a = ri(r, 11, 42);
    x = ri(r, 2, 7);
    const s = a + x;
    ur = `${a} + x = ${s}`;
    razbor = `x = ${s} − ${a} = ${x}.\nПроверка: ${a} + ${x} = ${s}.`;
  } else if (kind === 'x_plus') {
    x = ri(r, 12, 34);
    const b = ri(r, 2, 5);
    const s = x + b;
    ur = `x + ${b} = ${s}`;
    razbor = `x = ${s} − ${b} = ${x}.\nПроверка: ${x} + ${b} = ${s}.`;
  } else if (kind === 'minus_x') {
    const a = ri(r, 15, 48);
    x = ri(r, 2, 5);
    const res = a - x;
    ur = `${a} − x = ${res}`;
    razbor = `x = ${a} − ${res} = ${x}.\nПроверка: ${a} − ${x} = ${res}.`;
  } else if (kind === 'x_minus') {
    const b = ri(r, 2, 6);
    const res = ri(r, 12, 41);
    x = res + b;
    ur = `x − ${b} = ${res}`;
    razbor = `x = ${res} + ${b} = ${x}.\nПроверка: ${x} − ${b} = ${res}.`;
  } else if (kind === 'plus_x_per' || kind === 'plus_x_100') {
    const a = ri(r, 18, 56);
    x = ri(r, 14, 38);
    const s = a + x;
    ur = `${a} + x = ${s}`;
    razbor = `x = ${s} − ${a} = ${x}.\nПроверка: ${a} + ${x} = ${s}.`;
  } else if (kind === 'x_minus_per' || kind === 'x_minus_100') {
    const b = ri(r, 16, 42);
    const res = ri(r, 18, 49);
    x = res + b;
    ur = `x − ${b} = ${res}`;
    razbor = `x = ${res} + ${b} = ${x}.\nПроверка: ${x} − ${b} = ${res}.`;
  } else if (kind === 'minus_x_per' || kind === 'minus_x_100') {
    const a = ri(r, 48, 94);
    x = ri(r, 16, 38);
    const res = a - x;
    ur = `${a} − x = ${res}`;
    razbor = `x = ${a} − ${res} = ${x}.\nПроверка: ${a} − ${x} = ${res}.`;
  } else if (kind === 'x_plus_per' || kind === 'x_plus_100') {
    x = ri(r, 17, 45);
    const b = ri(r, 15, 39);
    const s = x + b;
    ur = `x + ${b} = ${s}`;
    razbor = `x = ${s} − ${b} = ${x}.\nПроверка: ${x} + ${b} = ${s}.`;
  } else if (kind === 'mul_x_2' || kind === 'x_mul_2') {
    const k = pick(r, [2, 3]);
    x = ri(r, 3, 9);
    const p = k * x;
    ur = kind === 'mul_x_2' ? `${k} · x = ${p}` : `x · ${k} = ${p}`;
    razbor = `x = ${p} : ${k} = ${x}.\nПроверка: ${k} · ${x} = ${p}.`;
  } else if (kind === 'div_x_2') {
    const k = pick(r, [2, 3]);
    x = ri(r, 3, 9);
    const a = k * x;
    ur = `${a} : x = ${k}`;
    razbor = `x = ${a} : ${k} = ${x}.\nПроверка: ${a} : ${x} = ${k}.`;
  } else if (kind === 'mul_x_3' || kind === 'mul_x_3_hard') {
    const k = ri(r, kind === 'mul_x_3' ? 3 : 5, kind === 'mul_x_3' ? 7 : 9);
    x = ri(r, 4, 9);
    const p = k * x;
    ur = `${k} · x = ${p}`;
    razbor = `x = ${p} : ${k} = ${x}.\nПроверка: ${k} · ${x} = ${p}.`;
  } else if (kind === 'x_div_3' || kind === 'x_div_3_hard') {
    const k = ri(r, 3, 9);
    const res = ri(r, 4, 9);
    x = k * res;
    ur = `x : ${k} = ${res}`;
    razbor = `x = ${res} · ${k} = ${x}.\nПроверка: ${x} : ${k} = ${res}.`;
  } else if (kind === 'div_x_3') {
    const k = ri(r, 3, 8);
    x = ri(r, 3, 9);
    const a = k * x;
    ur = `${a} : x = ${k}`;
    razbor = `x = ${a} : ${k} = ${x}.\nПроверка: ${a} : ${x} = ${k}.`;
  } else if (kind === 'plus_x_3' || kind === 'plus_x_300' || kind === 'stolbik_plus_eq_3') {
    const a = ri(r, 120, 420);
    x = ri(r, 85, 310);
    const s = a + x;
    ur = `${a} + x = ${s}`;
    razbor = `x = ${s} − ${a} = ${x}.\nПроверка: ${a} + ${x} = ${s}.`;
  } else if (kind === 'minus_x_3' || kind === 'x_minus_300' || kind === 'stolbik_minus_eq_3') {
    const b = ri(r, 95, 290);
    const res = ri(r, 110, 380);
    x = res + b;
    ur = `x − ${b} = ${res}`;
    razbor = `x = ${res} + ${b} = ${x}.\nПроверка: ${x} − ${b} = ${res}.`;
  } else if (kind === 'vnetab_mul_eq_3') {
    const k = ri(r, 3, 7);
    x = ri(r, 12, 24);
    const p = k * x;
    ur = `x · ${k} = ${p}`;
    razbor = `x = ${p} : ${k} = ${x}.\nПроверка: ${x} · ${k} = ${p}.`;
  } else if (kind === 'vnetab_div_eq_3') {
    const k = ri(r, 3, 6);
    const res = ri(r, 12, 24);
    x = k * res;
    ur = `x : ${k} = ${res}`;
    razbor = `x = ${res} · ${k} = ${x}.\nПроверка: ${x} : ${k} = ${res}.`;
  } else if (kind === 'complex_eq_3') {
    const k = ri(r, 3, 6);
    x = ri(r, 4, 9);
    const b = ri(r, 18, 56);
    const res = k * x + b;
    ur = `${k} · x + ${b} = ${res}`;
    razbor = `${k} · x = ${res} − ${b} = ${k * x}\nx = ${k * x} : ${k} = ${x}.`;
  } else if (kind === 'mnogo_plus_eq_4') {
    const a = ri(r, 1240, 4850);
    x = ri(r, 850, 3200);
    const s = a + x;
    ur = `${fmt(a)} + x = ${fmt(s)}`;
    razbor = `x = ${fmt(s)} − ${fmt(a)} = ${fmt(x)}.`;
  } else if (kind === 'mnogo_minus_eq_4') {
    const b = ri(r, 940, 2800);
    const res = ri(r, 1200, 4100);
    x = res + b;
    ur = `x − ${fmt(b)} = ${fmt(res)}`;
    razbor = `x = ${fmt(res)} + ${fmt(b)} = ${fmt(x)}.`;
  } else if (kind === 'skobki_eq_4_q1') {
    const b = ri(r, 120, 340);
    const res = ri(r, 210, 480);
    const a = ri(r, 80, 190);
    x = res + b - a;
    ur = `(${fmt(a)} + x) − ${fmt(b)} = ${fmt(res)}`;
    razbor = `${fmt(a)} + x = ${fmt(res)} + ${fmt(b)} = ${fmt(res + b)}\nx = ${fmt(res + b)} − ${fmt(a)} = ${fmt(x)}.`;
  } else if (kind === 'mul1_eq_4') {
    const k = ri(r, 4, 8);
    x = ri(r, 125, 480);
    const p = k * x;
    ur = `x · ${k} = ${fmt(p)}`;
    razbor = `x = ${fmt(p)} : ${k} = ${fmt(x)}.`;
  } else if (kind === 'div1_eq_4') {
    const k = ri(r, 4, 8);
    const res = ri(r, 115, 360);
    x = k * res;
    ur = `x : ${k} = ${fmt(res)}`;
    razbor = `x = ${fmt(res)} · ${k} = ${fmt(x)}.`;
  } else if (kind === 'skobki_eq_4_q2') {
    const k = ri(r, 3, 7);
    const a = ri(r, 15, 45);
    x = ri(r, 12, 38);
    const res = (a + x) * k;
    ur = `(${a} + x) · ${k} = ${fmt(res)}`;
    razbor = `${a} + x = ${fmt(res)} : ${k} = ${a + x}\nx = ${a + x} − ${a} = ${x}.`;
  } else if (kind === 'mul2_eq_4') {
    const k = ri(r, 12, 24);
    x = ri(r, 14, 32);
    const p = k * x;
    ur = `${k} · x = ${fmt(p)}`;
    razbor = `x = ${fmt(p)} : ${k} = ${x}.`;
  } else if (kind === 'div2_eq_4') {
    const k = ri(r, 12, 25);
    const res = ri(r, 11, 29);
    x = k * res;
    ur = `x : ${k} = ${res}`;
    razbor = `x = ${res} · ${k} = ${fmt(x)}.`;
  } else {
    const k = ri(r, 4, 9);
    x = ri(r, 15, 42);
    const b = ri(r, 85, 240);
    const res = k * x + b;
    ur = `${k} · x + ${b} = ${fmt(res)}`;
    razbor = `${k} · x = ${fmt(res)} − ${b} = ${fmt(k * x)}\nx = ${fmt(k * x)} : ${k} = ${x}.`;
  }
  return {
    id: 'm-eq',
    vid: 'uravnenie',
    tema: kind,
    tip: 'Уравнение',
    bally: 1,
    strok: 3,
    vopros: `Реши уравнение (в ответе запиши только значение x): ${ur}.`,
    otvet: String(x),
    podskazka: 'Определи, какой компонент действия неизвестен, и найди его обратным действием. Потом сделай проверку подстановкой.',
    razbor,
  };
}

/** 5. Сравнение величин (<, >, =). */
function makeCmpTask(klass, plan, chetvert, variant, partiya, r) {
  const kind = pickAt(plan.cmp, (variant - 1) + partiya);
  let left = '';
  let right = '';
  let lv = 0;
  let rv = 0;
  let unit = '';

  if (klass === 2 && (kind === 'm_cm' || kind === 'rub_kop')) {
    rv = pick(r, [80, 90, 100]);
    lv = 100;
    left = kind === 'm_cm' ? '1 м' : '1 руб.';
    unit = kind === 'm_cm' ? 'см' : 'коп.';
    right = `${rv} ${unit}`;
  } else if (klass === 2 && kind === 'ch_min') {
    const m = pick(r, [10, 15, 20, 25, 30]);
    lv = 60 + m;
    rv = lv + pick(r, [-10, 0, 10]);
    left = `1 ч ${m} мин`;
    right = `${rv} мин`;
    unit = 'мин';
  } else if (klass === 2 && kind === 'ch_min_simple') {
    const m = pick(r, [10, 20, 30]);
    lv = 60 + m;
    rv = lv + pick(r, [-10, 0, 10]);
    left = `1 ч ${m} мин`;
    right = `${rv} мин`;
    unit = 'мин';
  } else if (kind === 'mul_cmp_2' || kind === 'expr_mul_3') {
    const m = kind === 'mul_cmp_2' ? pick(r, [2, 3]) : ri(r, 3, 7);
    const n = ri(r, 3, 9);
    lv = m * n;
    rv = lv + pick(r, [-2, 0, 3]);
    left = `${m} · ${n}`;
    right = `${rv}`;
  } else if (kind === 'expr_cmp_100') {
    const a = ri(r, 25, 68);
    const b = ri(r, 6, 29);
    lv = a + b;
    rv = lv + pick(r, [-10, 0, 10]);
    left = `${a} + ${b}`;
    right = `${rv}`;
  } else if (kind === 'cm_dm' || kind === 'dm_cm') {
    const d = ri(r, 2, 7);
    const c = ri(r, 1, 8);
    const delta = pick(r, [-5, 0, 4, 7]);
    lv = d * 10 + c;
    rv = Math.max(10, lv + delta);
    left = `${d} дм ${c} см`;
    right = `${rv} см`;
    unit = 'см';
  } else if (kind === 'ch_min_simple' || kind === 'ch_min' || kind === 'ch_min_3' || kind === 'ch_min_4') {
    const ch = ri(r, 1, 3);
    const m = pick(r, [10, 15, 20, 25, 30, 40]);
    const delta = pick(r, [-10, 0, 15]);
    lv = ch * 60 + m;
    rv = Math.max(30, lv + delta);
    left = `${ch} ч ${m} мин`;
    right = `${rv} мин`;
    unit = 'мин';
  } else if (kind === 'm_dm' || kind === 'm_dm_3') {
    const m = ri(r, 2, 6);
    const d = ri(r, 1, 8);
    const delta = pick(r, [-3, 0, 5]);
    lv = m * 10 + d;
    rv = Math.max(10, lv + delta);
    left = `${m} м ${d} дм`;
    right = `${rv} дм`;
    unit = 'дм';
  } else if (kind === 'm_cm' || kind === 'm_cm_3') {
    const m = ri(r, 2, 5);
    const cm = pick(r, [15, 25, 40, 60]);
    const delta = pick(r, [-20, 0, 30]);
    lv = m * 100 + cm;
    rv = Math.max(100, lv + delta);
    left = `${m} м ${cm} см`;
    right = `${rv} см`;
    unit = 'см';
  } else if (kind === 'cm_mm') {
    const cm = ri(r, 3, 8);
    const mm = ri(r, 2, 8);
    const delta = pick(r, [-4, 0, 6]);
    lv = cm * 10 + mm;
    rv = Math.max(10, lv + delta);
    left = `${cm} см ${mm} мм`;
    right = `${rv} мм`;
    unit = 'мм';
  } else if (kind === 'rub_kop' || kind === 'rub_kop_3') {
    const rb = ri(r, 2, 8);
    const kp = pick(r, [15, 20, 35, 50, 75]);
    const delta = pick(r, [-25, 0, 20]);
    lv = rb * 100 + kp;
    rv = Math.max(100, lv + delta);
    left = `${rb} руб. ${kp} коп.`;
    right = `${rv} коп.`;
    unit = 'коп.';
  } else if (kind === 'kg_g') {
    const kg = ri(r, 1, 5);
    const g = pick(r, [150, 250, 400, 650]);
    const delta = pick(r, [-100, 0, 150]);
    lv = kg * 1000 + g;
    rv = Math.max(500, lv + delta);
    left = `${kg} кг ${g} г`;
    right = `${fmt(rv)} г`;
    unit = 'г';
  } else if (kind === 'sut_ch') {
    const sut = ri(r, 1, 3);
    const ch = ri(r, 2, 10);
    const delta = pick(r, [-4, 0, 6]);
    lv = sut * 24 + ch;
    rv = Math.max(12, lv + delta);
    left = `${sut} сут. ${ch} ч`;
    right = `${rv} ч`;
    unit = 'ч';
  } else if (kind === 'km_m_3' || kind === 'km_m_4') {
    const km = ri(r, 2, 7);
    const m = pick(r, [120, 250, 450, 600, 800]);
    const delta = pick(r, [-150, 0, 200]);
    lv = km * 1000 + m;
    rv = Math.max(1000, lv + delta);
    left = `${km} км ${m} м`;
    right = `${fmt(rv)} м`;
    unit = 'м';
  } else if (kind === 't_c_kg_4' || kind === 't_kg_4') {
    const t = ri(r, 1, 4);
    const c = ri(r, 1, 7);
    const delta = pick(r, [-200, 0, 300]);
    lv = t * 1000 + c * 100;
    rv = Math.max(500, lv + delta);
    left = `${t} т ${c} ц`;
    right = `${fmt(rv)} кг`;
    unit = 'кг';
  } else if (kind === 'area_m_dm_4' || kind === 'area_cmp_3') {
    const m2 = ri(r, 2, 6);
    const dm2 = pick(r, [15, 25, 40, 60]);
    const delta = pick(r, [-15, 0, 20]);
    lv = m2 * 100 + dm2;
    rv = Math.max(100, lv + delta);
    left = `${m2} кв. м ${dm2} кв. дм`;
    right = `${fmt(rv)} кв. дм`;
    unit = 'кв. дм';
  } else if (kind === 'area_ha_m_4') {
    const a = ri(r, 2, 8);
    const m2 = pick(r, [20, 40, 50, 75]);
    const delta = pick(r, [-20, 0, 30]);
    lv = a * 100 + m2;
    rv = Math.max(100, lv + delta);
    left = `${a} а ${m2} кв. м`;
    right = `${fmt(rv)} кв. м`;
    unit = 'кв. м';
  } else if (kind === 'ch_sek_4') {
    const min = ri(r, 2, 7);
    const s = pick(r, [10, 20, 30, 45]);
    const delta = pick(r, [-15, 0, 20]);
    lv = min * 60 + s;
    rv = Math.max(60, lv + delta);
    left = `${min} мин ${s} с`;
    right = `${rv} с`;
    unit = 'с';
  } else if (kind === 'doli_cmp_3') {
    const n = ri(r, 3, 6);
    const base = n * ri(r, 4, 8);
    lv = base / n;
    rv = lv + pick(r, [-2, 0, 3]);
    left = `1/${n} от ${base}`;
    right = `${rv}`;
    unit = '';
  } else if (kind === 'speed_cmp_4') {
    const kmh = pick(r, [36, 54, 72]);
    const mmin = kmh * 1000 / 60;
    const delta = pick(r, [-100, 0, 150]);
    lv = mmin;
    rv = mmin + delta;
    left = `${kmh} км/ч`;
    right = `${fmt(rv)} м/мин`;
    unit = 'м/мин';
  } else {
    const a = ri(r, 11, 16);
    const b = ri(r, 2, 3);
    lv = a + b;
    rv = lv + pick(r, [-2, 0, 2]);
    left = `${a} + ${b}`;
    right = `${rv}`;
    unit = '';
  }
  const znak = lv > rv ? '>' : (lv < rv ? '<' : '=');
  return {
    id: 'm-cmp',
    vid: 'sravnenie',
    tema: kind,
    tip: 'Сравнение величин',
    bally: 1,
    strok: 2,
    vopros: `Сравни и запиши только знак (<, > или =): ${left} и ${right.replace(/\.$/, '')}.`,
    otvet: znak,
    podskazka: 'Сначала переведи обе величины в одну и ту же (меньшую) единицу измерения, затем сравни числа.',
    razbor: `${left} = ${fmt(lv)}${unit ? ' ' + unit : ''}; сравниваем ${fmt(lv)} ${znak} ${fmt(rv)}. Ответ: ${znak}.`,
  };
}

/** 6. Геометрия (не менее 4 разных видов на четверть, с чистым SVG). */
function makeGeomTask(klass, plan, variant, partiya, r) {
  const kind = pickAt(plan.geom, (variant - 1) + partiya);
  let geom = null;
  let vopros = '';
  let otvet = 0;
  let razbor = '';
  let podskazka = '';

  // 2 класс, 1 четверть: все длины в сумме не больше 9, перехода через десяток нет.
  const malo = klass === 2 && plan.forbidden.includes('perexod');
  if (kind === 'lomana_zveno') {
    const z1 = ri(r, 2, malo ? 4 : 8);
    const z2 = ri(r, 2, malo ? 3 : 8);
    otvet = malo ? ri(r, 1, 2) : ri(r, 2, 8);
    const sum = z1 + z2 + otvet;
    geom = { tip: 'lomana', zvenya: [z1, z2, '?'], ed: 'см' };
    vopros = `Длина ломаной из трёх звеньев равна ${sum} см. Два звена – ${z1} см и ${z2} см. Найди длину третьего звена (в см).`;
    podskazka = 'Сначала узнай длину двух известных звеньев вместе.';
    razbor = `${z1} + ${z2} = ${z1 + z2} (см).\n${sum} − ${z1 + z2} = ${otvet} (см).`;
  } else if (kind === 'otrezok_long') {
    const a = ri(r, 3, 6);
    const diff = ri(r, 1, 3);
    otvet = a + diff;
    geom = { tip: 'otrezok', a, b: otvet, ed: 'см' };
    vopros = `Первый отрезок равен ${a} см, а второй на ${diff} см длиннее. Чему равна длина второго отрезка (в см)?`;
    podskazka = 'Подумай, каким действием получить «на несколько сантиметров длиннее».';
    razbor = `${a} + ${diff} = ${otvet} (см).`;
  } else if (kind === 'lomana' || kind === 'lomana_3') {
    const z1 = ri(r, 2, malo ? 4 : klass === 2 ? 6 : 12);
    const z2 = ri(r, 2, malo ? 3 : klass === 2 ? 6 : 12);
    const z3 = malo ? 2 : ri(r, 2, klass === 2 ? 6 : 12);
    otvet = z1 + z2 + z3;
    geom = { tip: 'lomana', zvenya: [z1, z2, z3], ed: 'см' };
    vopros = `Найди длину ломаной из трёх звеньев: ${z1} см, ${z2} см и ${z3} см (ответ в см).`;
    podskazka = 'Длина ломаной равна сумме длин всех её звеньев.';
    razbor = `${z1} + ${z2} + ${z3} = ${otvet} (см).`;
  } else if (kind === 'otrezok_build' || kind === 'otrezok_frac_3' || kind === 'otrezok_4') {
    if (kind === 'otrezok_build') {
      const a = ri(r, 6, malo ? 9 : 12);
      const diff = ri(r, 2, 4);
      otvet = a - diff;
      geom = { tip: 'otrezok', a, b: otvet, ed: 'см' };
      vopros = `Первый отрезок равен ${a} см, а второй на ${diff} см короче. Чему равна длина второго отрезка (в см)?`;
      podskazka = '«На несколько сантиметров короче» означает вычитание.';
      razbor = `${a} − ${diff} = ${otvet} (см).`;
    } else {
      const k = pick(r, [2, 3, 4]);
      otvet = ri(r, 3, 8);
      const a = otvet * k;
      geom = { tip: 'otrezok', a, b: otvet, ed: 'см' };
      vopros = `Длина первого отрезка ${a} см, а длина второго – 1/${k} длины первого. Найди длину второго отрезка (в см).`;
      podskazka = 'Чтобы найти долю числа, раздели длину на знаменатель.';
      razbor = `${a} : ${k} = ${otvet} (см).`;
    }
  } else if (kind === 'perim_kv' || kind === 'perim_kv_3') {
    const a = ri(r, 3, klass === 2 ? 9 : 14);
    otvet = a * 4;
    geom = { tip: 'kvadrat', a, ed: 'см' };
    vopros = `Найди периметр квадрата со стороной ${a} см (ответ в см).`;
    podskazka = 'У квадрата все 4 стороны одинаковы.';
    razbor = `P = ${a} + ${a} + ${a} + ${a} = ${otvet} (см).`;
  } else if (kind === 'area_kv_3' || kind === 'area_kv_4') {
    const a = ri(r, 4, klass === 3 ? 10 : 16);
    otvet = a * a;
    geom = { tip: 'kvadrat', a, ed: 'см' };
    vopros = `Найди площадь квадрата со стороной ${a} см (ответ в кв. см).`;
    podskazka = 'Площадь квадрата равна произведению стороны самой на себя.';
    razbor = `S = ${a} · ${a} = ${otvet} (кв. см).`;
  } else if (kind === 'find_side_pr') {
    const b = ri(r, klass === 2 ? 2 : 3, klass === 2 ? 3 : 4);
    const a = ri(r, klass === 2 ? 4 : 5, klass === 2 ? 7 : 11);
    const p = (a + b) * 2;
    otvet = a;
    geom = { tip: 'find_side', a, b, ed: 'см', metki: { a: '?', b: `${b} см` } };
    vopros = `Периметр прямоугольника равен ${p} см, а его ширина – ${b} см. Найди длину прямоугольника (в см).`;
    podskazka = 'Сначала найди полупериметр (раздели периметр на 2), потом вычти известную сторону.';
    razbor = `${p} : 2 = ${p / 2} (см) – полупериметр.\n${p / 2} − ${b} = ${otvet} (см).`;
  } else if (kind === 'find_side_kv') {
    otvet = ri(r, 3, 12);
    const p = otvet * 4;
    geom = { tip: 'find_side', a: otvet, b: otvet, ed: 'см', metki: { a: '?', b: '?' } };
    vopros = `Периметр квадрата равен ${p} см. Найди длину его стороны (в см).`;
    podskazka = 'Раздели периметр на число сторон квадрата.';
    razbor = `${p} : 4 = ${otvet} (см).`;
  } else if (kind === 'find_side_area_3' || kind === 'find_side_4') {
    const b = ri(r, 4, klass === 3 ? 9 : 14);
    otvet = ri(r, 6, klass === 3 ? 12 : 22);
    const s = otvet * b;
    geom = { tip: 'find_side', a: otvet, b, ed: 'см', metki: { a: '?', b: `${b} см` } };
    vopros = `Площадь прямоугольника равна ${s} кв. см, а ширина – ${b} см. Найди длину прямоугольника (в см).`;
    podskazka = 'Чтобы найти неизвестную сторону, раздели площадь на известную сторону.';
    razbor = `${s} : ${b} = ${otvet} (см).`;
  } else if (kind === 'l_shape_perim' || kind === 'l_shape_area_3' || kind === 'l_shape_4' || kind === 'perim_area_4') {
    const w1 = ri(r, 3, 6);
    const w2 = ri(r, 3, 6);
    const h2 = ri(r, 3, 5);
    const h1 = h2 + ri(r, 2, 5);
    const wAll = w1 + w2;
    geom = { tip: 'l_shape', w1, h1, h2, wAll, ed: 'см' };
    if (kind === 'l_shape_perim') {
      otvet = (wAll + h1) * 2;
      vopros = `Найди периметр фигуры на чертеже: левая сторона – ${h1} см, верхняя – ${w1} см, правая – ${h2} см, нижняя – ${wAll} см (ответ в см).`;
      podskazka = 'Вычисли недостающие стороны: горизонтальную и вертикальную, затем сложи все стороны фигуры.';
      razbor = `Верхняя правая часть: ${wAll} − ${w1} = ${w2} см; внутренняя вертикаль: ${h1} − ${h2} = ${h1 - h2} см.\nP = ${w1} + ${h1 - h2} + ${w2} + ${h2} + ${wAll} + ${h1} = ${otvet} (см).`;
    } else {
      otvet = w1 * h1 + w2 * h2;
      vopros = `Фигура на чертеже составлена из двух прямоугольников. Ширина левого – ${w1} см, высота – ${h1} см. Высота правого – ${h2} см, вся нижняя сторона фигуры – ${wAll} см. Найди площадь фигуры (в кв. см).`;
      podskazka = 'Разбей фигуру на два прямоугольника, найди площадь каждого и сложи результаты.';
      razbor = `1) Левая часть: ${w1} · ${h1} = ${w1 * h1} кв. см.\n2) Правая часть: (${wAll} − ${w1}) · ${h2} = ${w2 * h2} кв. см.\n3) Всего: ${w1 * h1} + ${w2 * h2} = ${otvet} кв. см.`;
    }
  } else if (kind === 'area_pr_3' || kind === 'area_pr_4') {
    const a = ri(r, 6, klass === 3 ? 12 : 18);
    const b = ri(r, 4, klass === 3 ? 5 : 12);
    otvet = a * b;
    geom = { tip: 'pryam', a, b, ed: 'см' };
    vopros = `Найди площадь прямоугольника со сторонами ${a} см и ${b} см (ответ в кв. см).`;
    podskazka = 'Площадь прямоугольника равна произведению длины и ширины.';
    razbor = `S = ${a} · ${b} = ${otvet} (кв. см).`;
  } else if (kind === 'perim_area_compare_3') {
    const a = ri(r, 6, 10);
    const b = ri(r, 3, 5);
    otvet = a * b;
    geom = { tip: 'pryam', a, b, ed: 'см' };
    vopros = `Стороны прямоугольника ${a} см и ${b} см. Найди его площадь (ответ в кв. см).`;
    podskazka = 'Не перепутай с периметром: для площади стороны нужно перемножить.';
    razbor = `S = ${a} · ${b} = ${otvet} (кв. см).`;
  } else {
    const a = ri(r, klass === 2 ? 4 : 8, klass === 2 ? 7 : 12);
    const b = ri(r, klass === 2 ? 2 : 3, klass === 2 ? 3 : 7);
    otvet = (a + b) * 2;
    geom = { tip: 'pryam', a, b, ed: 'см' };
    vopros = `Найди периметр прямоугольника со сторонами ${a} см и ${b} см (ответ в см).`;
    podskazka = 'Сложи длину и ширину, затем умножь результат на 2.';
    razbor = `P = (${a} + ${b}) · 2 = ${otvet} (см).`;
  }

  return {
    id: 'm-geom',
    vid: 'geometriya',
    tema: kind,
    tip: 'Геометрия',
    bally: 1,
    strok: 3,
    vopros,
    otvet: String(otvet),
    podskazka,
    razbor,
    geom,
    svg: svgGeom(geom),
  };
}

/** 7. Задание повышенной трудности со звёздочкой (*). */
function makeStarTask(klass, plan, chetvert, variant, partiya, r) {
  const kind = pickAt(plan.star, (variant - 1) + partiya);
  const [im1, im2] = pickTwo(r, IMENA);
  const g = isGirl(im1);
  const bez = klass === 2 && chetvert === 'q1'; // без перехода через десяток
  let vopros = '';
  let otvet = 0;
  let podskazka = '';
  let razbor = '';

  if (klass === 2) {
    if (kind === 'obratnoe_2' || kind === 'shkatulka_2') {
      const x = bez ? ri(r, 2, 5) : ri(r, 4, 14);
      const add = bez ? ri(r, 2, 4) : ri(r, 3, 8);
      const sub = ri(r, 1, bez ? 3 : 5);
      const end = x + add - sub;
      otvet = x;
      vopros = kind === 'obratnoe_2'
        ? `${im1} задумал${g ? 'а' : ''} число. Прибавил${g ? 'а' : ''} к нему ${add}, потом вычел${g ? '' : ''} ${sub} и получил${g ? 'а' : ''} ${end}. Какое число задумал${g ? 'а' : ''} ${im1}?`
        : `В шкатулке лежали пуговицы. ${im1} положил${g ? 'а' : ''} туда ещё ${add}, а потом взял${g ? 'а' : ''} ${sub}. В шкатулке стало ${end} ${skl(end, 'пуговица', 'пуговицы', 'пуговиц')}. Сколько пуговиц было сначала?`;
      if (g) vopros = vopros.replace('потом вычел', 'потом вычла');
      podskazka = 'Иди с конца: верни то, что убрали, и убери то, что добавили.';
      razbor = `${end} + ${sub} − ${add} = ${otvet}.`;
    } else if (kind === 'logika_2_q1') {
      const boys = ['Коля', 'Петя', 'Миша', 'Игорь'];
      const i = ri(r, 0, 3);
      const [a, b, c] = [boys[i], boys[(i + 1) % 4], boys[(i + 2) % 4]];
      otvet = c;
      vopros = `${a} выше ${rod(b)}, а ${b} выше ${rod(c)}. Кто из трёх мальчиков самый низкий? Напиши имя.`;
      podskazka = 'Нарисуй трёх человечков разного роста и подпиши их.';
      razbor = `Самый высокий – ${a}, пониже – ${b}, самый низкий – ${c}.`;
    } else if (kind === 'chislovoy_ryad_2') {
      const a = ri(r, 1, 3);
      otvet = a + 6;
      vopros = `Продолжи ряд: ${a}, ${a + 2}, ${a + 4}, … Какое число будет следующим?`;
      podskazka = 'Узнай, на сколько каждое число больше предыдущего.';
      razbor = `Каждое число больше на 2: ${a + 4} + 2 = ${otvet}.`;
    } else if (kind === 'monety_2') {
      const m = ri(r, 3, 7);
      otvet = m * 5;
      vopros = `У ${rod(im1)} в кошельке ${m} ${skl(m, 'монета', 'монеты', 'монет')} по 5 руб. Сколько всего рублей у ${rod(im1)}?`;
      podskazka = 'Посчитай пятёрками столько раз, сколько монет.';
      razbor = `${Array(m).fill('5').join(' + ')} = ${otvet} (руб.).`;
    } else if (kind === 'logika_2_q2') {
      const m = ri(r, 2, 4);
      otvet = 20 + m * 2;
      vopros = `${im1} отдал${g ? 'а' : ''} за покупку 2 монеты по 10 руб. и ${m} ${skl(m, 'монету', 'монеты', 'монет')} по 2 руб. Сколько рублей стоит покупка, если сдачи не было?`;
      podskazka = 'Сначала посчитай десятки, потом прибавь двойки.';
      razbor = `10 + 10 = 20 (руб.).\n20 + ${Array(m).fill('2').join(' + ')} = ${otvet} (руб.).`;
    } else if (kind === 'sravn_ves_2') {
      const t = ri(r, 7, 12);
      const d = ri(r, 2, 4);
      const e = ri(r, 3, 6);
      otvet = t - d + e;
      vopros = `Тыква весит ${t} кг. Дыня на ${d} кг легче тыквы, а арбуз на ${e} кг тяжелее дыни. Сколько килограммов весит арбуз?`;
      podskazka = 'Сначала узнай, сколько весит дыня.';
      razbor = `1) ${t} − ${d} = ${t - d} (кг) – дыня.\n2) ${t - d} + ${e} = ${otvet} (кг) – арбуз.`;
    } else if (kind === 'dvoynoe_2') {
      const b = ri(r, 3, 7);
      otvet = b * 2;
      vopros = `У ${rod(im1)} ${b} ${skl(b, 'конфета', 'конфеты', 'конфет')}, а у ${rod(im2)} в 2 раза больше. Сколько конфет у ${rod(im2)}?`;
      podskazka = '«В 2 раза больше» – это два раза по столько же.';
      razbor = `${b} + ${b} = ${otvet}.`;
    } else if (kind === 'vremya_star_2') {
      const h = ri(r, 9, 14);
      const d = ri(r, 1, 2);
      const w = ri(r, 1, 3);
      otvet = h + d + w;
      vopros = `Кружок начался в ${h}:00 и шёл ${d} ${skl(d, 'час', 'часа', 'часов')}. Потом ${im1} ${w} ${skl(w, 'час', 'часа', 'часов')} гулял${g ? 'а' : ''}. Во сколько часов закончилась прогулка?`;
      podskazka = 'Сначала узнай, когда закончился кружок.';
      razbor = `1) ${h} + ${d} = ${h + d} (ч) – кончился кружок.\n2) ${h + d} + ${w} = ${otvet} (ч).`;
    } else if (kind === 'logika_2_q3') {
      const a = ri(r, 3, 8);
      const b = ri(r, 2, 7);
      otvet = a + b + 1;
      vopros = `В очереди перед ${g ? 'девочкой' : 'мальчиком'} по имени ${im1} стоят ${a} ${skl(a, 'человек', 'человека', 'человек')}, а за ${g ? 'ней' : 'ним'} – ${b}. Сколько всего человек в очереди?`;
      podskazka = `Не забудь посчитать ${g ? 'саму девочку' : 'самого мальчика'}.`;
      razbor = `${a} + ${b} + 1 = ${otvet}.`;
    } else if (kind === 'delenie_star_2') {
      const k = ri(r, 4, 9);
      otvet = k - 1;
      vopros = `${2 * k} яблок разложили поровну в 2 вазы, а потом из одной вазы взяли 1 яблоко. Сколько яблок осталось в этой вазе?`;
      podskazka = 'Сначала раздели яблоки на две равные части.';
      razbor = `1) ${2 * k} : 2 = ${k} (ябл.) – в каждой вазе.\n2) ${k} − 1 = ${otvet} (ябл.).`;
    } else if (kind === 'perim_star_2') {
      const a = ri(r, 3, 7);
      otvet = a * 4;
      vopros = `Из всей проволоки согнули квадрат со стороной ${a} см. Сколько сантиметров проволоки понадобилось?`;
      podskazka = 'Вспомни, сколько сторон у квадрата и какие они.';
      razbor = `${a} + ${a} + ${a} + ${a} = ${otvet} (см).`;
    } else {
      const a = ri(r, 3, 7);
      otvet = a * 2 + 1;
      vopros = `${im1} поставил${g ? 'а' : ''} в ряд ${a} ${skl(a, 'синий кубик', 'синих кубика', 'синих кубиков')}, а красных – на 1 больше. Сколько всего кубиков в ряду?`;
      podskazka = 'Сначала найди число красных кубиков.';
      razbor = `${a} + 1 = ${a + 1} (кр.).\n${a} + ${a + 1} = ${otvet} (куб.).`;
    }
  } else if (klass === 3) {
    if (kind === 'doli_star_3') {
      const n = pick(r, [3, 4, 5]);
      const part = ri(r, 4, 9);
      otvet = n * part;
      vopros = `${im1} прочитал${g ? 'а' : ''} 1/${n} книги – это ${part} ${skl(part, 'страница', 'страницы', 'страниц')}. Сколько всего страниц в книге?`;
      podskazka = 'Подумай, сколько таких долей во всей книге.';
      razbor = `${part} · ${n} = ${otvet} (стр.).`;
    } else if (kind === 'ostatok_star_3') {
      const d = ri(r, 4, 8);
      const q = ri(r, 5, 9);
      otvet = d * q + d - 1;
      vopros = `Число разделили на ${d}. В частном получилось ${q} и остаток. Каким самым большим могло быть это число?`;
      podskazka = 'Остаток всегда меньше делителя.';
      razbor = `Наибольший остаток: ${d} − 1 = ${d - 1}.\nЧисло: ${d} · ${q} + ${d - 1} = ${otvet}.`;
    } else if (kind === 'obratnoe_3') {
      const x = ri(r, 4, 9);
      const k = ri(r, 2, 6);
      const add = ri(r, 5, 15);
      const end = x * k + add;
      otvet = x;
      vopros = `${im1} задумал${g ? 'а' : ''} число, умножил${g ? 'а' : ''} его на ${k}, прибавил${g ? 'а' : ''} ${add} и получил${g ? 'а' : ''} ${end}. Какое число задумано?`;
      podskazka = 'Иди с конца и делай обратные действия.';
      razbor = `(${end} − ${add}) : ${k} = ${end - add} : ${k} = ${otvet}.`;
    } else if (kind === 'cena_star_3') {
      const x = ri(r, 6, 9);
      const k = ri(r, 3, 5);
      const b = ri(r, 25, 45);
      otvet = x;
      vopros = `За блокнот и ${k} одинаковые ручки заплатили ${b + k * x} руб. Блокнот стоит ${b} руб. Сколько рублей стоит одна ручка?`.replace('5 одинаковые ручки', '5 одинаковых ручек');
      podskazka = 'Сначала узнай, сколько стоят все ручки вместе.';
      razbor = `1) ${b + k * x} − ${b} = ${k * x} (руб.) – все ручки.\n2) ${k * x} : ${k} = ${otvet} (руб.).`;
    } else if (kind === 'massa_star_3') {
      const x = ri(r, 3, 7);
      const w = ri(r, 2, 4);
      otvet = x;
      vopros = `Ящик с яблоками весит ${3 * x + w} кг, а пустой ящик – ${w} кг. Все яблоки разложили поровну в 3 пакета. Сколько килограммов яблок в одном пакете?`;
      podskazka = 'Сначала узнай, сколько весят яблоки без ящика.';
      razbor = `1) ${3 * x + w} − ${w} = ${3 * x} (кг).\n2) ${3 * x} : 3 = ${otvet} (кг).`;
    } else if (kind === 'kalendar_star_3') {
      const dni = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
      const n = ri(r, 8, 20);
      otvet = dni[n % 7];
      vopros = `Сегодня понедельник. Какой день недели будет через ${n} ${skl(n, 'день', 'дня', 'дней')}?`;
      podskazka = 'Через каждые 7 дней день недели повторяется.';
      razbor = `${n} : 7 = ${Math.floor(n / 7)} (ост. ${n % 7}). Отсчитываем остаток от понедельника: ${otvet}.`;
    } else if (kind === 'logika_3_q1') {
      const k = ri(r, 4, 9);
      otvet = k - 1;
      vopros = `Ленту разрезали на ${k} ${skl(k, 'часть', 'части', 'частей')}. Сколько разрезов сделали, если ленту не складывали?`;
      podskazka = 'Нарисуй ленту и отметь разрезы чёрточками.';
      razbor = `Разрезов на 1 меньше, чем частей: ${k} − 1 = ${otvet}.`;
    } else if (kind === 'logika_3_q2') {
      const d = ri(r, 2, 6);
      const t = ri(r, 4, 9);
      otvet = d;
      vopros = `Миша старше Оли на ${d} ${skl(d, 'год', 'года', 'лет')}. На сколько лет Миша будет старше Оли через ${t} ${skl(t, 'год', 'года', 'лет')}?`;
      podskazka = 'Подумай, как меняется возраст каждого из детей.';
      razbor = `Оба станут старше на одно и то же число лет, поэтому разница останется: ${otvet}.`;
    } else if (kind === 'logika_3_q3') {
      const n = ri(r, 5, 9);
      const m = ri(r, 3, 8);
      otvet = (n - 1) * m;
      vopros = `Вдоль дорожки в один ряд посадили ${n} ${skl(n, 'куст', 'куста', 'кустов')} через каждые ${m} м. Сколько метров от первого куста до последнего?`;
      podskazka = 'Посчитай не кусты, а промежутки между ними.';
      razbor = `1) ${n} − 1 = ${n - 1} (промежутков).\n2) ${n - 1} · ${m} = ${otvet} (м).`;
    } else {
      const k = ri(r, 3, 6);
      const m = ri(r, 4, 9);
      otvet = 4 * k + 2 * m;
      vopros = `Во дворе гуляли ${k} ${skl(k, 'кошка', 'кошки', 'кошек')} и ${m} ${skl(m, 'гусь', 'гуся', 'гусей')}. Сколько всего ног у этих животных?`;
      podskazka = 'Посчитай отдельно ноги кошек и ноги гусей.';
      razbor = `1) 4 · ${k} = ${4 * k} (ног у кошек).\n2) 2 · ${m} = ${2 * m} (ног у гусей).\n3) ${4 * k} + ${2 * m} = ${otvet}.`;
    }
  } else if (kind === 'dvizh_star_4') {
    const v1 = ri(r, 4, 6);
    const v2 = ri(r, 12, 16);
    const t = ri(r, 2, 3);
    otvet = (v2 - v1) * t;
    vopros = `Из посёлка одновременно в одну сторону вышел пешеход и выехал велосипедист. Скорость пешехода ${v1} км/ч, велосипедиста – ${v2} км/ч. Сколько километров будет между ними через ${t} ч?`;
    podskazka = 'Сначала узнай, на сколько километров они удаляются друг от друга за 1 час.';
    razbor = `(${v2} − ${v1}) · ${t} = ${v2 - v1} · ${t} = ${otvet} (км).`;
  } else if (kind === 'prop_star_4' || kind === 'rabota_star_4') {
    const k1 = ri(r, 2, 4);
    const k2 = k1 + ri(r, 1, 3);
    const one = ri(r, 15, 35);
    const fon = (n) => skl(n, 'фонарик', 'фонарика', 'фонариков');
    otvet = one * k2;
    vopros = `На фабрике игрушек станок за ${k1} ч делает ${k1 * one} ${fon(k1 * one)}. Сколько фонариков он сделает за ${k2} ч, если будет работать так же?`;
    podskazka = 'Сначала узнай, сколько фонариков получается за 1 час.';
    razbor = `1) ${k1 * one} : ${k1} = ${one} (шт.) – за 1 ч.\n2) ${one} · ${k2} = ${otvet} (шт.).`;
  } else if (kind === 'doli_star_4') {
    const [m, n] = pick(r, [[2, 5], [3, 4], [3, 5], [2, 7], [3, 7], [4, 5], [5, 6]]);
    const unit = ri(r, 12, 28);
    otvet = unit * n;
    vopros = `${m}/${n} всего пути – это ${unit * m} км. Чему равен весь путь (в км)?`;
    podskazka = 'Сначала найди одну долю пути.';
    razbor = `1) ${unit * m} : ${m} = ${unit} (км) – 1/${n}.\n2) ${unit} · ${n} = ${fmt(otvet)} (км).`;
  } else if (kind === 'razryad_star_4') {
    const s = ri(r, 2, 7);
    const d = ri(r, 1, 8);
    const e = ri(r, 2, 9);
    const n1 = s * 1000 + d * 10 + e;
    const inc = pick(r, [2, 3, 4]) * 100;
    otvet = n1 + inc;
    vopros = `В числе ${fmt(n1)} цифру в разряде сотен увеличили на ${inc / 100}. Какое число получилось?`;
    podskazka = 'Найди разряд сотен и прибавь нужное число сотен.';
    razbor = `${fmt(n1)} + ${inc} = ${fmt(otvet)}.`;
  } else if (kind === 'vremya_star_4') {
    const h = ri(r, 8, 12);
    const m = pick(r, [15, 20, 30, 40]);
    const durH = ri(r, 1, 3);
    const durM = pick(r, [20, 30, 45]);
    const totalMin = h * 60 + m + durH * 60 + durM;
    const endH = Math.floor(totalMin / 60);
    const endM = totalMin % 60;
    otvet = `${endH}:${String(endM).padStart(2, '0')}`;
    vopros = `Экскурсия началась в ${h}:${String(m).padStart(2, '0')} и длилась ${durH} ч ${durM} мин. Во сколько она закончилась? (запиши в виде Ч:ММ)`;
    podskazka = 'Сложи отдельно часы и минуты. 60 минут – это 1 час.';
    razbor = `${h} ч ${m} мин + ${durH} ч ${durM} мин = ${endH} ч ${String(endM).padStart(2, '0')} мин. Ответ: ${otvet}.`;
  } else if (kind === 'logika_4_q2') {
    const x = ri(r, 12, 28);
    const k = ri(r, 2, 5);
    otvet = x;
    vopros = `В двух коробках ${x * (k + 1)} ${skl(x * (k + 1), 'карандаш', 'карандаша', 'карандашей')}. В первой коробке в ${k} раза больше, чем во второй. Сколько карандашей во второй коробке?`.replace('в 5 раза', 'в 5 раз');
    podskazka = 'Изобрази вторую коробку одним отрезком, а первую – несколькими такими же.';
    razbor = `1) ${k} + 1 = ${k + 1} (частей).\n2) ${x * (k + 1)} : ${k + 1} = ${otvet} (кар.).`;
  } else if (kind === 'logika_4_q3') {
    const k = ri(r, 4, 8);
    const m = ri(r, 3, 7);
    otvet = (k - 1) * m;
    vopros = `Бревно нужно распилить на ${k} ${skl(k, 'часть', 'части', 'частей')}. На один распил уходит ${m} мин. Сколько минут займёт вся работа?`;
    podskazka = 'Посчитай, сколько нужно распилов.';
    razbor = `1) ${k} − 1 = ${k - 1} (распилов).\n2) ${k - 1} · ${m} = ${otvet} (мин).`;
  } else if (kind === 'logika_4_q4') {
    const w = ri(r, 3, 9);
    const k = ri(r, 2, 4);
    const P = 2 * w * (k + 1);
    otvet = k * w * w;
    vopros = `Длина прямоугольника в ${k} раза больше ширины, а периметр равен ${P} см. Найди площадь прямоугольника (в кв. см).`;
    podskazka = 'Полупериметр состоит из нескольких равных частей, каждая – как ширина.';
    razbor = `1) ${P} : 2 = ${P / 2} (см).\n2) ${P / 2} : ${k + 1} = ${w} (см) – ширина.\n3) ${w} · ${k} = ${w * k} (см) – длина.\n4) ${w * k} · ${w} = ${otvet} (кв. см).`;
  } else if (kind === 'ostatok_star_4') {
    const d = ri(r, 14, 32);
    const q = ri(r, 12, 25);
    const ost = ri(r, 5, d - 1);
    otvet = d * q + ost;
    vopros = `При делении неизвестного числа на ${d} получилось ${q} и ${ost} в остатке. Найди это число.`;
    podskazka = 'Вспомни, как проверяют деление с остатком.';
    razbor = `${d} · ${q} + ${ost} = ${d * q} + ${ost} = ${fmt(otvet)}.`;
  } else {
    const diff = pick(r, [8, 12, 14, 16, 18]);
    const a = ri(r, 5, 19);
    const total = a * 2 + diff;
    otvet = a;
    vopros = `Сумма двух чисел равна ${total}, причём одно больше другого на ${diff}. Найди меньшее число.`;
    podskazka = 'Подумай, что получится, если от суммы отнять разность.';
    razbor = `(${total} − ${diff}) : 2 = ${total - diff} : 2 = ${otvet}.`;
  }

  return {
    id: 'm-star',
    vid: 'zvezdochka',
    tema: kind,
    tip: 'Задание со звёздочкой (*)',
    bally: 2,
    strok: 4,
    vopros,
    otvet: String(otvet),
    podskazka,
    razbor,
  };
}

/** Сборка математической работы (7 заданий). */
function genMath(klass, chetvert, variant, partiya) {
  const plan = MATH_PLAN[klass]?.[chetvert] || MATH_PLAN[3].q1;
  const r = rng(seedFor(klass, chetvert, variant, partiya, 11));
  return [
    makeWordTask(klass, plan, chetvert, variant, partiya),
    makeCalcTask(klass, plan, variant, partiya, r),
    makeOrderTask(klass, plan, variant, partiya, r),
    makeEqTask(klass, plan, chetvert, variant, partiya, r),
    makeCmpTask(klass, plan, chetvert, variant, partiya, r),
    makeGeomTask(klass, plan, variant, partiya, r),
    makeStarTask(klass, plan, chetvert, variant, partiya, r),
  ];
}

/** Получение пула карточек без диктанта для четверти (для h1 – q1+q2, для god – q1..q4). */
function poluchitPulaKartochek(klass, chetvert) {
  const bank = RUS_PO_KLASSU[klass]?.kartochki || RUS_3.kartochki;
  if (chetvert === 'h1') return [...bank.q1, ...bank.q2];
  if (chetvert === 'god') return [...bank.q1, ...bank.q2, ...bank.q3, ...bank.q4];
  return [...(bank[chetvert] || bank.q1)];
}

/** Сборка работы по русскому языку (диктант + 5 заданий, либо 5 карточек без диктанта). */
function genRus(klass, chetvert, variant, partiya, bezDiktanta) {
  const rusData = RUS_PO_KLASSU[klass] || RUS_3;
  if (bezDiktanta) {
    const pool = poluchitPulaKartochek(klass, chetvert);
    const shift = ((variant - 1) * 5 + (partiya - 1) * 3) % pool.length;
    // Шаг 5 перемешивает банк, чтобы в одной работе были разные виды заданий.
    const step = pool.length % 5 ? 5 : 7;
    const chosen = [];
    for (let i = 0; i < 5; i += 1) {
      chosen.push(pool[((shift + i) * step) % pool.length]);
    }
    return {
      diktant: null,
      zadaniya: chosen.map((z, i) => ({
        id: `r-k-${i + 1}`,
        vid: 'grammatika',
        tip: z.tip,
        bally: 2,
        strok: 2,
        vopros: z.vopros,
        otvet: z.otvet,
        podskazka: z.podskazka,
        razbor: z.razbor,
      })),
    };
  }
  const list = rusData.diktanty[chetvert] || rusData.diktanty.q1;
  const idx = ((variant - 1) + (partiya - 1) * 2) % list.length;
  const d = list[idx];
  const slov = d.tekst.trim().split(/\s+/).filter(Boolean).length;
  return {
    diktant: {
      id: d.id,
      nazv: d.nazv,
      tekst: d.tekst,
      slov,
    },
    zadaniya: d.zadaniya.map((z, i) => ({
      id: `r-z-${i + 1}`,
      vid: 'grammatika',
      tip: z.tip,
      bally: 2,
      strok: 2,
      vopros: z.vopros,
      otvet: z.otvet,
      podskazka: z.podskazka,
      razbor: z.razbor,
    })),
  };
}

/** Главная функция сборки контрольной работы. */
export function sobratRabotu({
  klass = 3,
  predmet = 'math',
  chetvert = 'q1',
  variant = 1,
  partiya = 1,
  bezDiktanta = false,
} = {}) {
  const g = KLASSY.includes(Number(klass)) ? Number(klass) : 3;
  const pr = predmet === 'rus' ? 'rus' : 'math';
  const ch = CHETVERTI.some((c) => c.k === chetvert) ? chetvert : 'q1';
  const v = Number(variant) === 2 ? 2 : 1;
  const pt = Math.max(1, Math.trunc(Number(partiya) || 1));
  const chNazv = CHETVERTI.find((c) => c.k === ch)?.n ?? '1 четверть';

  let zadaniya = [];
  let diktant = null;
  if (pr === 'math') {
    zadaniya = genMath(g, ch, v, pt);
  } else {
    const r = genRus(g, ch, v, pt, Boolean(bezDiktanta));
    diktant = r.diktant;
    zadaniya = r.zadaniya;
  }
  const maxBally = zadaniya.reduce((sum, z) => sum + z.bally, 0);
  const nazv = pr === 'math'
    ? `Контрольная работа, ${g} класс · Математика · ${chNazv}`
    : `Контрольная работа, ${g} класс · Русский язык · ${chNazv}`;
  return {
    klass: g,
    predmet: pr,
    chetvert: ch,
    variant: v,
    partiya: pt,
    bezDiktanta: Boolean(bezDiktanta),
    nazv,
    diktant,
    zadaniya,
    maxBally,
  };
}

/** Проверка ответов ученика и расчёт примерной отметки. */
export function proveritRabotu(rabota, otvety = {}) {
  let nabrano = 0;
  const detali = rabota.zadaniya.map((z) => {
    const raw = otvety[z.id] ?? '';
    const verno = sovpadaetOtvet(raw, z.otvet);
    if (verno) nabrano += z.bally;
    return {
      id: z.id,
      verno,
      userOtvet: String(raw).trim(),
      otvet: z.otvet,
      bally: verno ? z.bally : 0,
      maxBally: z.bally,
      razbor: z.razbor,
    };
  });
  const dolya = rabota.maxBally > 0 ? nabrano / rabota.maxBally : 0;
  let otmetka = '2';
  let poyasnenie = 'Стоит спокойно разобрать ошибки и повторить темы четверти.';
  if (dolya >= 0.9) {
    otmetka = '5';
    poyasnenie = 'Отличный результат! Основные темы четверти усвоены уверенно.';
  } else if (dolya >= 0.7) {
    otmetka = '4';
    poyasnenie = 'Хороший результат. Обратите внимание на неточности в разборе ниже.';
  } else if (dolya >= 0.5) {
    otmetka = '3';
    poyasnenie = 'Базовый уровень есть, но несколько тем нужно потренировать дополнительно.';
  }
  return {
    nabrano,
    maxBally: rabota.maxBally,
    otmetka,
    poyasnenie,
    detali,
  };
}

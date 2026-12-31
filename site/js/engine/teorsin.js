// Теорема синусов: a / sin A = b / sin B = c / sin C = 2R.
// Точные синусы 30°, 45°, 60°, 90°, 120°, 135°, 150° с корнями; остальные до 4 знаков.
import { chislo, chislom, esc, okrugl, tochno } from './schet.js';
import { vSvg } from './list.js';
import { treug } from './treugly.js';

const RAD = Math.PI / 180;
const EPS = 1e-9;

export const TOCHNYE_SIN = {
  30: { text: '1/2', val: 0.5 },
  45: { text: '√2/2', val: Math.SQRT2 / 2 },
  60: { text: '√3/2', val: Math.sqrt(3) / 2 },
  90: { text: '1', val: 1 },
  120: { text: '√3/2', val: Math.sqrt(3) / 2 },
  135: { text: '√2/2', val: Math.SQRT2 / 2 },
  150: { text: '1/2', val: 0.5 },
};

/** Проверка, близок ли угол к табличному целому значению. */
export const tochnyyUgol = (deg) => {
  for (const k of Object.keys(TOCHNYE_SIN)) {
    const n = Number(k);
    if (Math.abs(deg - n) < 1e-6) return n;
  }
  return null;
};

/** Точная запись синуса (для табличных углов) или до 4 знаков. */
export function sinStr(deg) {
  const k = tochnyyUgol(deg);
  if (k !== null) return TOCHNYE_SIN[k].text;
  return okrugl(Math.sin(deg * RAD), 4);
}

/** Знак перед значением синуса: «=» для точных, «≈» для приближённых. */
export const sinZnak = (deg) => (tochnyyUgol(deg) !== null ? '=' : '≈');

export const fCh = (n, k = 2) => okrugl(n, k);
/** «= 10» для точного значения, «≈ 14,14» для округлённого. */
export const ravno = (n, k = 2) => `${Math.abs(n - Number(n.toFixed(k))) < 1e-9 ? '=' : '≈'} ${fCh(n, k)}`;
const vSk = (t) => (t.includes('/') ? `(${t})` : t);
export const fUg = (n, k = 1) => `${okrugl(n, k)}°`;

/** Безопасный разбор положительного числа из поля ввода (поддержка запятой и дроби «a/b»). */
export function parsePolozh(t, nazv, { min = 0, max = 1e7 } = {}) {
  const s = String(t ?? '').trim();
  if (!s) return { oshibka: `${nazv}: впишите число.` };
  const d = chislo(s);
  if (!d) return { oshibka: `${nazv}: непонятная запись. Пишите число, дробь через запятую или через «/».` };
  const v = chislom(d);
  if (!Number.isFinite(v) || v <= min) return { oshibka: `${nazv}: число должно быть больше ${min}.` };
  if (v > max) return { oshibka: `${nazv}: число слишком большое (не больше ${fCh(max, 0)}).` };
  return { v, d, s: tochno(d) };
}

/** Разбор угла треугольника (0° < угол < 180°). */
export function parseUgol(t, nazv) {
  const r = parsePolozh(t, nazv, { min: 0, max: 180 });
  if (r.oshibka) return r;
  if (r.v >= 180) return { oshibka: `${nazv}: угол треугольника должен быть меньше 180°.` };
  return r;
}

/** Построить полное описание треугольника по сторонам a, b, c и углам A, B, C (в градусах). */
function sobratTreug(a, b, c, A, B, C, shagi, metka = '') {
  const R = a / (2 * Math.sin(A * RAD));
  const S = 0.5 * a * b * Math.sin(C * RAD);
  const P = a + b + c;
  return { a, b, c, A, B, C, R, S, P, shagi, metka };
}

/**
 * Решатель по теореме синусов.
 * tip: 'saa' – сторона a, противолежащий угол A и второй угол B;
 *      'ssa' – сторона a, противолежащий угол A и вторая сторона b.
 */
export function reshit(tip, raw) {
  const pa = parsePolozh(raw.a, 'Сторона a', { max: 1e6 });
  if (pa.oshibka) return { oshibka: pa.oshibka };
  const pA = parseUgol(raw.A, 'Угол A');
  if (pA.oshibka) return { oshibka: pA.oshibka };

  const a = pa.v;
  const A = pA.v;
  const sinA = Math.sin(A * RAD);
  const sA = sinStr(A);
  const zA = sinZnak(A);

  if (tip === 'saa') {
    const pB = parseUgol(raw.B, 'Угол B');
    if (pB.oshibka) return { oshibka: pB.oshibka };
    const B = pB.v;
    if (A + B >= 180 - EPS) {
      return { oshibka: `Сумма углов A + B = ${fUg(A + B)} – это не меньше 180°. Такого треугольника не существует.` };
    }
    const C = 180 - A - B;
    const sinB = Math.sin(B * RAD);
    const sinC = Math.sin(C * RAD);
    const R = a / (2 * sinA);
    const b = 2 * R * sinB;
    const c = 2 * R * sinC;
    const S = 0.5 * a * b * sinC;
    const shagi = [
      `Третий угол: ∠C = 180° − ${fUg(A)} − ${fUg(B)} = ${fUg(C)}`,
      `Синусы: sin ${fUg(A)} ${zA} ${sA}; sin ${fUg(B)} ${sinZnak(B)} ${sinStr(B)}; sin ${fUg(C)} ${sinZnak(C)} ${sinStr(C)}`,
      `По теореме синусов: 2R = a : sin A = ${fCh(a)} : ${vSk(sA)} ${ravno(2 * R)}; R ${ravno(R)}`,
      `Сторона b: b = 2R · sin B ${ravno(2 * R)} · ${sinStr(B)} ${ravno(b)}`,
      `Сторона c: c = 2R · sin C ${ravno(2 * R)} · ${sinStr(C)} ${ravno(c)}`,
      `Площадь: S = a · b · sin C : 2 ≈ ${fCh(a)} · ${fCh(b)} · ${sinStr(C)} : 2 ${ravno(S)}`,
    ];
    return {
      tip,
      kolvo: 1,
      resheniya: [sobratTreug(a, b, c, A, B, C, shagi)],
    };
  }

  // tip === 'ssa': стороны a, b и угол A (противолежащий стороне a)
  const pb = parsePolozh(raw.b, 'Сторона b', { max: 1e6 });
  if (pb.oshibka) return { oshibka: pb.oshibka };
  const b = pb.v;
  const sinB = (b * sinA) / a;
  const h = b * sinA;

  if (A >= 90 - EPS && a <= b + EPS) {
    return {
      tip,
      kolvo: 0,
      oshibka: `Треугольника нет: угол A = ${fUg(A)} не острый, а сторона a = ${fCh(a)} не длиннее стороны b = ${fCh(b)}. Против большего угла должна лежать большая сторона.`,
    };
  }
  if (sinB > 1 + 1e-9) {
    return {
      tip,
      kolvo: 0,
      oshibka: `Треугольника нет: sin B = b · sin A : a ≈ ${okrugl(sinB, 4)} > 1. Высота b · sin A ${ravno(h)} больше стороны a = ${fCh(a)}, поэтому сторона a не дотянется до основания.`,
    };
  }

  // Прямоугольный пограничный случай sin B ≈ 1
  if (Math.abs(sinB - 1) <= 1e-7) {
    const B = 90;
    const C = 180 - A - B;
    if (C <= EPS) {
      return { tip, kolvo: 0, oshibka: `Треугольника нет: ∠A + ∠B = 180°.` };
    }
    const R = a / (2 * sinA);
    const c = 2 * R * Math.sin(C * RAD);
    const S = 0.5 * a * c * sinA;
    const shagi = [
      `sin B = b · sin A : a = ${fCh(b)} · ${sA} : ${fCh(a)} = 1; ∠B = 90°`,
      `Третий угол: ∠C = 180° − ${fUg(A)} − 90° = ${fUg(C)}`,
      `Радиус: 2R = a : sin A ${ravno(2 * R)}; R ${ravno(R)}`,
      `Сторона c: c = 2R · sin C ${ravno(c)}`,
      `Площадь: S = b · c : 2 ${ravno(S)}`,
    ];
    return {
      tip,
      kolvo: 1,
      resheniya: [sobratTreug(a, b, c, A, B, C, shagi, 'Прямоугольный (одно решение)')],
    };
  }

  const B1 = Math.asin(Math.min(1, sinB)) / RAD;
  const C1 = 180 - A - B1;
  const B2 = 180 - B1;
  const C2 = 180 - A - B2;

  const makeCase = (B, C, nazv) => {
    const R = a / (2 * sinA);
    const c = 2 * R * Math.sin(C * RAD);
    const S = 0.5 * a * b * Math.sin(C * RAD);
    const shagi = [
      `sin B = b · sin A : a = ${fCh(b)} · ${sA} : ${fCh(a)} ≈ ${okrugl(sinB, 4)}; ∠B ≈ ${fUg(B)}`,
      `Третий угол: ∠C = 180° − ${fUg(A)} − ${fUg(B)} ≈ ${fUg(C)}`,
      `Радиус: 2R = a : sin A ${ravno(2 * R)}; R ${ravno(R)}`,
      `Сторона c: c = 2R · sin C ${ravno(2 * R)} · ${sinStr(C)} ${ravno(c)}`,
      `Площадь: S = a · b · sin C : 2 ≈ ${fCh(a)} · ${fCh(b)} · ${sinStr(C)} : 2 ${ravno(S)}`,
    ];
    return sobratTreug(a, b, c, A, B, C, shagi, nazv);
  };

  // Два решения, если угол A острый и h < a < b
  if (A < 90 - EPS && a < b - 1e-7 && C2 > EPS) {
    return {
      tip,
      kolvo: 2,
      resheniya: [
        makeCase(B1, C1, 'Первый треугольник (∠B острый)'),
        makeCase(B2, C2, 'Второй треугольник (∠B тупой)'),
      ],
    };
  }

  return {
    tip,
    kolvo: 1,
    resheniya: [makeCase(B1, C1, '')],
  };
}

/**
 * SVG-чертёж треугольника в верном масштабе через готовый помощник treug() из treugly.js.
 * Подписи сторон выносятся наружу от сторон по нормали, чтобы не попадать на линии.
 */
export function svgTreug(t, { shir = 360, pokazR = false } = {}) {
  const U = [t.A, t.B, t.C];
  const pod = [fUg(t.A, 0), fUg(t.B, 0), fUg(t.C, 0)];
  const base = treug(U, pod, { nast: true, size: 4.5, bukvy: ['A', 'B', 'C'], sh: 100 });

  // Вычислим координаты вершин A, B, C ровно так же, как внутри treug() для точного размещения подписей сторон
  const [a, b, c] = U;
  const s = Math.sin(b * RAD);
  const bx = (Math.sin(c * RAD) * Math.cos(a * RAD)) / s;
  const by = (Math.sin(a * RAD) * Math.sin(c * RAD)) / s;
  const l = Math.min(0, bx);
  const r = Math.max(1, bx);
  const W = 100 - 18;
  const H = 40;
  const m = Math.min(W / (r - l), H / by);
  const x0 = 9 + (W - (r - l) * m) / 2 - l * m;
  const y0 = 9 + (H + by * m) / 2;
  const pA = [x0, y0];
  const pC = [x0 + m, y0];
  const pB = [x0 + bx * m, y0 - by * m];
  const cx = (pA[0] + pB[0] + pC[0]) / 3;
  const cy = (pA[1] + pB[1] + pC[1]) / 3;

  const storonaPodpis = (p1, p2, label) => {
    const mx = (p1[0] + p2[0]) / 2;
    const my = (p1[1] + p2[1]) / 2;
    let nx = p2[1] - p1[1];
    let ny = p1[0] - p2[0];
    const len = Math.hypot(nx, ny) || 1;
    nx /= len; ny /= len;
    if ((mx - cx) * nx + (my - cy) * ny < 0) { nx = -nx; ny = -ny; }
    const dist = 4.6;
    const tx = mx + nx * dist;
    const ty = my + ny * dist + 1.4;
    return `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="3.9" font-weight="700" fill="#222" text-anchor="middle">${esc(label)}</text>`;
  };

  // Противолежащие стороны: a = BC, b = AC, c = AB
  const sideLabels = [
    storonaPodpis(pB, pC, `a=${fCh(t.a, 1)}`),
    storonaPodpis(pA, pC, `b=${fCh(t.b, 1)}`),
    storonaPodpis(pA, pB, `c=${fCh(t.c, 1)}`),
  ].join('');

  let circleMarkup = '';
  if (pokazR) {
    // Центр описанной окружности в координатах pA, pB, pC
    const ax = pA[0]; const ay = pA[1];
    const bxp = pB[0]; const byp = pB[1];
    const cxp = pC[0]; const cyp = pC[1];
    const d = 2 * (ax * (byp - cyp) + bxp * (cyp - ay) + cxp * (ay - byp));
    if (Math.abs(d) > 1e-6) {
      const ux = ((ax * ax + ay * ay) * (byp - cyp) + (bxp * bxp + byp * byp) * (cyp - ay) + (cxp * cxp + cyp * cyp) * (ay - byp)) / d;
      const uy = ((ax * ax + ay * ay) * (cxp - bxp) + (bxp * bxp + byp * byp) * (ax - cxp) + (cxp * cxp + cyp * cyp) * (bxp - ax)) / d;
      const rad = Math.hypot(ux - ax, uy - ay);
      if (rad < 55) {
        circleMarkup = `<circle cx="${ux.toFixed(2)}" cy="${uy.toFixed(2)}" r="${rad.toFixed(2)}" fill="none" stroke="#2a5db0" stroke-width="0.4" stroke-dasharray="1.5 1.2"/><circle cx="${ux.toFixed(2)}" cy="${uy.toFixed(2)}" r="0.8" fill="#2a5db0"/>`;
      }
    }
  }

  return `<svg viewBox="-6 -4 112 72" role="img" aria-label="Треугольник ABC: стороны ${fCh(t.a, 1)}; ${fCh(t.b, 1)}; ${fCh(t.c, 1)}, углы ${fUg(t.A, 1)}; ${fUg(t.B, 1)}; ${fUg(t.C, 1)}" style="display:block;width:100%;max-width:${shir}px;margin:8px auto">${circleMarkup}${vSvg(base)}${sideLabels}</svg>`;
}

/**
 * Простой чертёж треугольника, вписанного в окружность, с центром O и радиусом R.
 * Все вершины строго лежат на окружности (верный масштаб).
 */
export function svgVpisannyy({ a = 60, b = 70, size = 100 } = {}) {
  const r = 34;
  const cx = 50;
  const cy = 50;
  const p = (deg) => [cx + r * Math.cos(deg * RAD), cy - r * Math.sin(deg * RAD)];
  const A = p(205);
  const B = p(95);
  const C = p(335);
  const f = (n) => n.toFixed(1);
  return `<svg viewBox="0 0 100 100" role="img" aria-label="Треугольник ABC, вписанный в окружность радиуса R" style="display:block;width:100%;max-width:${size * 2.6}px;margin:8px auto"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#2a5db0" stroke-width="0.8"/><path d="M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}L${f(C[0])} ${f(C[1])}Z" fill="#fff3c9" fill-opacity="0.7" stroke="#222" stroke-width="0.9" stroke-linejoin="round"/><line x1="${cx}" y1="${cy}" x2="${f(C[0])}" y2="${f(C[1])}" stroke="#b30062" stroke-width="0.75" stroke-dasharray="2 1.5"/><circle cx="${cx}" cy="${cy}" r="1.2" fill="#b30062"/><text x="${cx - 4.2}" y="${cy + 1.4}" font-size="4.6" font-weight="700" fill="#b30062" text-anchor="middle">O</text><text x="${f((cx + C[0]) / 2 + 2)}" y="${f((cy + C[1]) / 2 - 2.6)}" font-size="4.6" font-weight="700" fill="#b30062" text-anchor="middle">R</text><text x="${f(A[0] - 5.2)}" y="${f(A[1] + 2.5)}" font-size="5" font-weight="700" fill="#222" text-anchor="middle">A</text><text x="${f(B[0])}" y="${f(B[1] - 4.5)}" font-size="5" font-weight="700" fill="#222" text-anchor="middle">B</text><text x="${f(C[0] + 5.2)}" y="${f(C[1] + 2.5)}" font-size="5" font-weight="700" fill="#222" text-anchor="middle">C</text></svg>`;
}

// Движок генерации и проверки задач по геометрии для 7, 8 и 9 классов.
// Числа подбираются программой, чертежи строятся строго по координатам,
// ответы проверяются точно. Без длинного тире.

import { IMENA, TEMY } from './zadgeo79-slova.js';
import {
  ACCENT, angleArc, arrowLine, centroid, circ, coordGrid, dot,
  FILL_FIG, FILL_HINT, fitPoints, INK, ln, MUTED, pline, poly, rct,
  rightAngle, SVG_H, SVG_W, tickMark, txt, wrapSvg, place, vertTxt, edgeTxt,
} from './zadgeo79-svg.js';

export { KLASSY, TEMY, IMENA, DOKAZATELSTVA, PAMYATKA, OSHIBKI, VOPROSY } from './zadgeo79-slova.js';

// Детерминированный генератор случайных чисел по номеру партии
export function makeRng(seed = 1) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ri = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const round2 = (n) => Math.round(n * 100) / 100;
const deg2rad = (d) => (d * Math.PI) / 180;

export function fmt(n, decimals = 2) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0';
  const k = Math.pow(10, decimals);
  const r = Math.round(v * k) / k;
  const s = Number.isInteger(r) ? String(r) : String(r).replace('.', ',');
  return s.replace('-', '−');
}

export function skl(n, one, few, many) {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return few;
  return many;
}

export function parseNum(s) {
  if (typeof s === 'number') return Number.isFinite(s) ? s : NaN;
  const clean = String(s ?? '')
    .trim()
    .replace(/\u00a0/g, '')
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/[°сmм²]+$/gi, '');
  if (!clean) return NaN;
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(clean)) {
    const [a, b] = clean.split('/').map(Number);
    return b === 0 ? NaN : a / b;
  }
  const v = Number(clean);
  return Number.isFinite(v) ? v : NaN;
}

export function checkNumeric(userStr, expected, tol = 0.05) {
  const v = parseNum(userStr);
  if (!Number.isFinite(v)) return false;
  return Math.abs(v - expected) <= tol;
}

function makeTask(base) {
  const { tip = 'chislo', otvet, tol = 0.05 } = base;
  return {
    ...base,
    tip,
    proverit(input) {
      if (tip === 'koord') {
        const m = /^\(?\s*(-?\d+)\s*(?:;|,\s|\s)\s*(-?\d+)\s*\)?$/.exec(String(input ?? '').replace(/−/g, '-').trim());
        return Boolean(m) && `${Number(m[1])};${Number(m[2])}` === otvet;
      }
      if (tip === 'vybor') {
        const s = String(input ?? '').trim();
        return s === String(otvet);
      }
      return checkNumeric(input, Number(otvet), tol);
    },
  };
}

// ---------- 7 КЛАСС ----------

function g7_otrezkiUgly(rng) {
  if (rng() < 0.5) {
    const ab = ri(rng, 4, 18);
    const bc = ri(rng, 3, 16);
    const ac = ab + bc;
    const xA = 40;
    const xC = 280;
    const xB = xA + ((xC - xA) * ab) / ac;
    const y = 122;
    const draw = (hint) => {
      let s = ln(xA, y, xC, y, INK, 2.2);
      if (hint) s += ln(xA, y, xB, y, ACCENT, 3.6) + ln(xB, y, xC, y, '#0077b6', 3.6);
      s += dot(xA, y, 3.4) + dot(xB, y, 3.4, hint ? ACCENT : INK) + dot(xC, y, 3.4);
      s += txt('A', xA, y + 20, 14, INK, 'middle', true);
      s += txt('B', xB, y + 20, 14, hint ? ACCENT : INK, 'middle', true);
      s += txt('C', xC, y + 20, 14, INK, 'middle', true);
      s += txt(`${ab} см`, (xA + xB) / 2, y - 12, 12.5, hint ? ACCENT : INK, 'middle', true);
      s += txt(`${bc} см`, (xB + xC) / 2, y - 12, 12.5, hint ? '#0077b6' : INK, 'middle', true);
      s += txt('?', (xA + xC) / 2, y + 46, 13, ACCENT, 'middle', true);
      s += pline([[xA, y + 24], [xA, y + 28], [xC, y + 28], [xC, y + 24]], MUTED, 1.2);
      return wrapSvg(s, SVG_W, SVG_H, 'Отрезок AC с точкой B');
    };
    const imya = pick(rng, IMENA);
    const otmetil = ['Лена', 'Оля', 'Катя', 'Света'].includes(imya) ? 'отметила' : 'отметил';
    return makeTask({
      tema: 'otrezki-ugly',
      uslovie: `${imya} ${otmetil} на прямой точку B между точками A и C. Известно, что AB = ${ab} см, BC = ${bc} см. Найдите длину отрезка AC.`,
      vopros: 'Длина AC:',
      edinica: 'см',
      otvet: ac,
      otvetText: `${ac} см`,
      podskazka: 'Если точка лежит между концами отрезка, длина всего отрезка равна сумме длин его частей.',
      reshenie: [
        'По свойству измерения отрезков AC = AB + BC.',
        `AC = ${ab} + ${bc} = ${ac} см.`,
      ],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'segment_sum', ab, bc, ac },
    });
  }
  const a1 = ri(rng, 24, 68);
  const a2 = ri(rng, 24, 62);
  const total = a1 + a2;
  const v = [120, 174];
  const L = 128;
  const pC = [v[0] + L, v[1]];
  const pB = [v[0] + L * Math.cos(-deg2rad(a2)), v[1] + L * Math.sin(-deg2rad(a2))];
  const pA = [v[0] + L * Math.cos(-deg2rad(total)), v[1] + L * Math.sin(-deg2rad(total))];
  const draw = (hint) => {
    let s = ln(v[0], v[1], pC[0], pC[1], INK, 2);
    s += ln(v[0], v[1], pB[0], pB[1], hint ? ACCENT : INK, hint ? 2.6 : 1.9);
    s += ln(v[0], v[1], pA[0], pA[1], INK, 2);
    s += angleArc(v, pC, pB, 42, hint ? '#0077b6' : INK, 1.5, `${a2}°`, hint ? '#0077b6' : INK);
    s += angleArc(v, pB, pA, 56, hint ? ACCENT : INK, 1.5, `${a1}°`, hint ? ACCENT : INK);
    s += dot(v[0], v[1], 3.2);
    s += txt('O', v[0] - 12, v[1] + 16, 13, INK, 'middle', true);
    s += vertTxt('A', pA, v);
    s += vertTxt('B', pB, v, hint ? ACCENT : INK);
    s += vertTxt('C', pC, v);
    return wrapSvg(s, SVG_W, SVG_H, 'Угол AOC с лучом OB');
  };
  return makeTask({
    tema: 'otrezki-ugly',
    uslovie: `Луч OB проходит внутри угла AOC. Известно, что ∠AOB = ${a1}°, ∠BOC = ${a2}°. Найдите величину угла AOC.`,
    vopros: 'Величина ∠AOC:',
    edinica: '°',
    otvet: total,
    otvetText: `${total}°`,
    podskazka: 'Луч внутри угла делит его на два угла. Градусная мера всего угла равна сумме их мер.',
    reshenie: [
      'По свойству измерения углов ∠AOC = ∠AOB + ∠BOC.',
      `∠AOC = ${a1}° + ${a2}° = ${total}°.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'angle_sum', a1, a2, total },
  });
}

function g7_smezhnyeVertikalnye(rng) {
  if (rng() < 0.55) {
    const a = ri(rng, 25, 145);
    const b = 180 - a;
    const v = [160, 152];
    const pL = [36, 152];
    const pR = [284, 152];
    const L = 112;
    const pTop = [v[0] + L * Math.cos(-deg2rad(a)), v[1] + L * Math.sin(-deg2rad(a))];
    const draw = (hint) => {
      let s = ln(pL[0], pL[1], pR[0], pR[1], hint ? ACCENT : INK, hint ? 2.8 : 2.1);
      s += ln(v[0], v[1], pTop[0], pTop[1], INK, 2.1);
      s += angleArc(v, pR, pTop, 36, INK, 1.6, `${a}°`, INK);
      s += angleArc(v, pTop, pL, 42, hint ? ACCENT : '#0077b6', hint ? 2.2 : 1.5, '?', ACCENT);
      s += dot(v[0], v[1], 3);
      s += txt('O', v[0], v[1] + 18, 13, INK, 'middle', true);
      s += txt('A', pL[0], pL[1] + 18, 12.5, INK, 'middle', true);
      s += txt('C', pR[0], pR[1] + 18, 12.5, INK, 'middle', true);
      s += vertTxt('B', pTop, v);
      return wrapSvg(s, SVG_W, SVG_H, 'Смежные углы AOB и BOC');
    };
    return makeTask({
      tema: 'smezhnye-vertikalnye',
      uslovie: `Углы AOB и BOC – смежные. Известно, что ∠BOC = ${a}°. Найдите величину угла AOB.`,
      vopros: 'Величина ∠AOB:',
      edinica: '°',
      otvet: b,
      otvetText: `${b}°`,
      podskazka: 'Посмотрите на прямую AC: два смежных угла вместе образуют развёрнутый угол.',
      reshenie: [
        'Сумма смежных углов равна 180°: ∠AOB + ∠BOC = 180°.',
        `∠AOB = 180° − ${a}° = ${b}°.`,
      ],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'supplementary', a, b },
    });
  }
  const a = ri(rng, 28, 82);
  const b = 180 - a;
  const v = [160, 112];
  const r = 95;
  const dx = r * Math.cos(deg2rad(a / 2));
  const dy = r * Math.sin(deg2rad(a / 2));
  const p1 = [v[0] - dx, v[1] + dy];
  const p2 = [v[0] + dx, v[1] - dy];
  const p3 = [v[0] - dx, v[1] - dy];
  const p4 = [v[0] + dx, v[1] + dy];
  const draw = (hint) => {
    let s = ln(p1[0], p1[1], p2[0], p2[1], INK, 2);
    s += ln(p3[0], p3[1], p4[0], p4[1], INK, 2);
    s += angleArc(v, p2, p4, 34, hint ? ACCENT : INK, hint ? 2.2 : 1.5, `${a}°`, hint ? ACCENT : INK);
    s += angleArc(v, p3, p2, 30, hint ? ACCENT : '#0077b6', hint ? 2.2 : 1.5, '?', ACCENT);
    s += dot(v[0], v[1], 3);
    s += txt('O', v[0], v[1] + 22, 12.5, INK, 'middle', true);
    return wrapSvg(s, SVG_W, SVG_H, 'Вертикальные углы при пересечении прямых');
  };
  return makeTask({
    tema: 'smezhnye-vertikalnye',
    uslovie: `Две прямые пересекаются в точке O. Один из углов равен ${a}°. Найдите тупой угол, смежный с ним.`,
    vopros: 'Тупой угол:',
    edinica: '°',
    otvet: b,
    otvetText: `${b}°`,
    podskazka: 'При пересечении двух прямых образуются пары вертикальных (равных) и смежных (в сумме 180°) углов.',
    reshenie: [
      `Вертикальный угол тоже равен ${a}°.`,
      `Тупой угол смежен с острым углом ${a}°, поэтому он равен 180° − ${a}° = ${b}°.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'vertical_supp', a, b },
  });
}

function g7_perimetrRavnobedr(rng) {
  const base = ri(rng, 4, 14);
  const side = ri(rng, Math.ceil(base / 2) + 2, base + 8);
  const p = base + 2 * side;
  const h = Math.sqrt(Math.max(1, side * side - (base / 2) * (base / 2)));
  const rawPts = [[0, 0], [base, 0], [base / 2, h]];
  const { map } = fitPoints(rawPts, { padX: 52, padY: 34 });
  const [A, B, C] = rawPts.map(map);
  const cen = centroid([A, B, C]);
  const askBase = rng() < 0.5;
  const draw = (hint) => {
    let s = poly([A, B, C], FILL_FIG, INK, 2);
    s += tickMark(A, C, 1, hint ? ACCENT : INK);
    s += tickMark(B, C, 1, hint ? ACCENT : INK);
    s += vertTxt('A', A, cen) + vertTxt('B', B, cen) + vertTxt('C', C, cen);
    s += edgeTxt(`${side} см`, A, C, cen, hint ? ACCENT : INK);
    s += edgeTxt(askBase ? `${side} см` : '?', B, C, cen, askBase ? (hint ? ACCENT : INK) : ACCENT);
    s += edgeTxt(askBase ? '?' : `${base} см`, A, B, cen, askBase ? ACCENT : INK);
    return wrapSvg(s, SVG_W, SVG_H, 'Равнобедренный треугольник ABC');
  };
  if (askBase) {
    return makeTask({
      tema: 'perimetr-ravnobedr',
      uslovie: `Периметр равнобедренного треугольника ABC равен ${p} см, а боковая сторона AC равна ${side} см. Найдите основание AB.`,
      vopros: 'Основание AB:',
      edinica: 'см',
      otvet: base,
      otvetText: `${base} см`,
      podskazka: 'В равнобедренном треугольнике две боковые стороны равны. Вычтите их сумму из периметра.',
      reshenie: [
        `По условию AC = BC = ${side} см.`,
        `AB = P − (AC + BC) = ${p} − 2 · ${side} = ${base} см.`,
      ],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'isosceles_base', side, base, p },
    });
  }
  return makeTask({
    tema: 'perimetr-ravnobedr',
    uslovie: `Периметр равнобедренного треугольника ABC равен ${p} см, а основание AB равно ${base} см. Найдите боковую сторону BC.`,
    vopros: 'Боковая сторона BC:',
    edinica: 'см',
    otvet: side,
    otvetText: `${side} см`,
    podskazka: 'Вычтите основание из периметра и разделите остаток на 2, так как боковые стороны равны.',
    reshenie: [
      `Сумма двух боковых сторон: ${p} − ${base} = ${2 * side} см.`,
      `Так как AC = BC, то BC = ${2 * side} : 2 = ${side} см.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'isosceles_side', side, base, p },
  });
}

function g7_priznakiRavenstva(rng) {
  const RAVNO = { AB: 'AB = DE', BC: 'BC = EF', AC: 'AC = DF', A: '∠A = ∠D', B: '∠B = ∠E', C: '∠C = ∠F' };
  const P1 = 'по первому признаку (по двум сторонам и углу между ними)';
  const P2 = 'по второму признаку (по стороне и двум прилежащим к ней углам)';
  const P3 = 'по третьему признаку (по трём сторонам)';
  const cases = [
    { p: P1, given: ['AB', 'BC'], need: 'B', why: 'Угол между сторонами AB и BC – это угол B, между DE и EF – угол E.' },
    { p: P2, given: ['AB', 'A'], need: 'B', why: 'К стороне AB прилежат углы A и B. Равенство углов A и D уже дано.' },
    { p: P3, given: ['AB', 'AC'], need: 'BC', why: 'Две пары равных сторон уже даны, нужна третья пара.' },
    { p: P1, given: ['AB', 'B'], need: 'BC', why: 'Угол B лежит между сторонами AB и BC. Сторона AB уже дана.' },
    { p: P2, given: ['BC', 'C'], need: 'B', why: 'К стороне BC прилежат углы B и C. Равенство углов C и F уже дано.' },
    { p: P1, given: ['AC', 'A'], need: 'AB', why: 'Угол A лежит между сторонами AB и AC. Сторона AC уже дана.' },
  ];
  const c = pick(rng, cases);
  const variants = Object.keys(RAVNO).filter((k) => !c.given.includes(k))
    .map((k) => [rng(), k]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const ansIdx = variants.indexOf(c.need);
  const draw = (hint) => {
    const col = hint ? ACCENT : INK;
    let s = '';
    [[[24, 168], [142, 168], [56, 62]], [[180, 168], [298, 168], [212, 62]]].forEach((t, n) => {
      const cen = centroid(t);
      const V = { A: t[0], B: t[1], C: t[2] };
      s += poly(t, FILL_FIG, INK, 1.9);
      let sides = 0;
      for (const g of c.given) {
        if (g.length === 2) {
          sides += 1;
          if (hint) s += ln(V[g[0]][0], V[g[0]][1], V[g[1]][0], V[g[1]][1], ACCENT, 3);
          s += tickMark(V[g[0]], V[g[1]], sides, col);
        } else {
          const [p, q] = ['A', 'B', 'C'].filter((x) => x !== g);
          s += angleArc(V[g], V[p], V[q], 20, col, hint ? 2.4 : 1.6);
        }
      }
      (n ? ['D', 'E', 'F'] : ['A', 'B', 'C']).forEach((name, i) => { s += vertTxt(name, t[i], cen); });
    });
    return wrapSvg(s, SVG_W, SVG_H, 'Треугольники ABC и DEF');
  };
  return makeTask({
    tema: 'priznaki-ravenstva',
    tip: 'vybor',
    uslovie: `В треугольниках ABC и DEF известно, что ${RAVNO[c.given[0]]} и ${RAVNO[c.given[1]]}. Какого равенства не хватает, чтобы доказать равенство треугольников ${c.p}?`,
    vopros: 'Выберите недостающее условие:',
    varianti: variants.map((k) => RAVNO[k]),
    otvet: ansIdx,
    otvetText: RAVNO[c.need],
    podskazka: 'Посмотрите, какие элементы уже отмечены на чертеже, и вспомните, что ещё требует названный признак.',
    reshenie: [c.why, `Значит, не хватает равенства ${RAVNO[c.need]}.`],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'congruence', given: c.given, need: c.need, variants, priznak: [P1, P2, P3].indexOf(c.p) + 1 },
  });
}

function g7_parallelnye(rng) {
  const a = ri(rng, 35, 78);
  const type = ri(rng, 0, 1); // 0 – соответственные, 1 – односторонние
  const ans = type === 0 ? a : 180 - a;
  const draw = (hint) => {
    const y1 = 74;
    const y2 = 152;
    const shift = (y2 - y1) / Math.tan(deg2rad(a));
    const x1 = 180;
    const x2 = x1 - shift;
    let s = ln(34, y1, 286, y1, INK, 2) + ln(34, y2, 286, y2, INK, 2);
    s += ln(x2 - 30 * Math.cos(deg2rad(a)), y2 + 30 * Math.sin(deg2rad(a)), x1 + 36 * Math.cos(deg2rad(a)), y1 - 36 * Math.sin(deg2rad(a)), hint ? ACCENT : INK, hint ? 2.6 : 1.9);
    s += txt('a', 42, y1 - 8, 12.5, INK, 'start', true);
    s += txt('b', 42, y2 - 8, 12.5, INK, 'start', true);
    const col = hint ? ACCENT : '#0077b6';
    const sw = hint ? 2.4 : 1.5;
    if (type === 0) {
      s += angleArc([x1, y1], [x1 + 60, y1], [x1 + 40 * Math.cos(deg2rad(a)), y1 - 40 * Math.sin(deg2rad(a))], 26, INK, 1.5, `${a}°`);
      s += angleArc([x2, y2], [x2 + 60, y2], [x1, y1], 26, col, sw, '?', ACCENT);
    } else {
      s += angleArc([x2, y2], [x2 + 60, y2], [x1, y1], 26, INK, 1.5, `${a}°`);
      s += angleArc([x1, y1], [x1 + 60, y1], [x2, y2], 22, col, sw, '?', ACCENT);
    }
    return wrapSvg(s, SVG_W, SVG_H, 'Параллельные прямые a и b и секущая');
  };
  return makeTask({
    tema: 'parallelnye',
    uslovie: type === 0
      ? `Прямые a и b параллельны. При пересечении с секущей один угол равен ${a}°. Найдите соответственный ему угол.`
      : `Прямые a и b параллельны. Один из внутренних односторонних углов равен ${a}°. Найдите второй внутренний односторонний угол.`,
    vopros: 'Величина угла:',
    edinica: '°',
    otvet: ans,
    otvetText: `${ans}°`,
    podskazka: type === 0
      ? 'Сравните положение двух углов относительно параллельных прямых и секущей: они смотрят в одну сторону.'
      : 'Внутренние односторонние углы при параллельных прямых в сумме дают развёрнутый угол.',
    reshenie: type === 0
      ? ['При параллельных прямых соответственные углы равны.', `Значит, искомый угол равен ${a}°.`]
      : ['Сумма внутренних односторонних углов при параллельных прямых равна 180°.', `180° − ${a}° = ${ans}°.`,],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'parallel', a, type, ans },
  });
}

function g7_summaUglov(rng) {
  const A = ri(rng, 32, 78);
  const B = ri(rng, 32, 130 - A);
  const C = 180 - A - B;
  // Строим точные координаты треугольника с базой AB длиной 10
  const cLen = 10;
  const sinC = Math.sin(deg2rad(C));
  const bLen = (cLen * Math.sin(deg2rad(B))) / sinC;
  const rawPts = [[0, 0], [cLen, 0], [bLen * Math.cos(deg2rad(A)), bLen * Math.sin(deg2rad(A))]];
  const { map } = fitPoints(rawPts, { padX: 48, padY: 34 });
  const [pA, pB, pC] = rawPts.map(map);
  const cen = centroid([pA, pB, pC]);
  const draw = (hint) => {
    let s = poly([pA, pB, pC], hint ? FILL_HINT : FILL_FIG, INK, 2);
    s += angleArc(pA, pB, pC, 22, INK, 1.4, `${A}°`);
    s += angleArc(pB, pA, pC, 22, INK, 1.4, `${B}°`);
    s += angleArc(pC, pA, pB, 22, hint ? ACCENT : '#0077b6', hint ? 2.4 : 1.5, '?', ACCENT);
    s += vertTxt('A', pA, cen) + vertTxt('B', pB, cen) + vertTxt('C', pC, cen);
    return wrapSvg(s, SVG_W, SVG_H, 'Треугольник ABC');
  };
  return makeTask({
    tema: 'summa-uglov',
    uslovie: `В треугольнике ABC угол A = ${A}°, угол B = ${B}°. Найдите величину угла C.`,
    vopros: 'Величина ∠C:',
    edinica: '°',
    otvet: C,
    otvetText: `${C}°`,
    podskazka: 'Вспомните теорему о сумме всех трёх внутренних углов любого треугольника.',
    reshenie: [
      'Сумма углов треугольника равна 180°: ∠A + ∠B + ∠C = 180°.',
      `∠C = 180° − (${A}° + ${B}°) = 180° − ${A + B}° = ${C}°.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'triangle_sum', A, B, C },
  });
}

function g7_vneshniyUgol(rng) {
  const A = ri(rng, 28, 72);
  const B = ri(rng, 28, 128 - A);
  const ext = A + B;
  const C = 180 - ext;
  const cLen = 9;
  const bLen = (cLen * Math.sin(deg2rad(C))) / Math.sin(deg2rad(B));
  const rawPts = [[0, 0], [cLen, 0], [bLen * Math.cos(deg2rad(A)), bLen * Math.sin(deg2rad(A))]];
  const { map } = fitPoints(rawPts, { padX: 54, padY: 36 });
  const [pA, pB, pC] = rawPts.map(map);
  const pD = [Math.min(SVG_W - 22, pB[0] + 54), pB[1]];
  const cen = centroid([pA, pB, pC]);
  const draw = (hint) => {
    let s = poly([pA, pB, pC], FILL_FIG, INK, 2);
    s += ln(pB[0], pB[1], pD[0], pD[1], INK, 2);
    s += angleArc(pA, pB, pC, 22, hint ? ACCENT : INK, hint ? 2.2 : 1.4, `${A}°`, hint ? ACCENT : INK);
    s += angleArc(pC, pA, pB, 22, hint ? ACCENT : INK, hint ? 2.2 : 1.4, `${B}°`, hint ? ACCENT : INK);
    s += angleArc(pB, pC, pD, 24, hint ? ACCENT : '#0077b6', hint ? 2.4 : 1.6, '?', ACCENT);
    s += place('A', pA, [-1, 0.3]) + place('B', pB, [0, 1]) + vertTxt('C', pC, cen) + place('D', pD, [0, 1]);
    return wrapSvg(s, SVG_W, SVG_H, 'Внешний угол CBD треугольника ABC');
  };
  return makeTask({
    tema: 'vneshniy-ugol',
    uslovie: `В треугольнике ABC углы A = ${A}° и C = ${B}°. Найдите внешний угол CBD при вершине B.`,
    vopros: 'Внешний ∠CBD:',
    edinica: '°',
    otvet: ext,
    otvetText: `${ext}°`,
    podskazka: 'Сравните внешний угол с двумя внутренними углами, которые с ним не смежны.',
    reshenie: [
      'Внешний угол треугольника равен сумме двух несмежных внутренних углов.',
      `∠CBD = ∠A + ∠C = ${A}° + ${B}° = ${ext}°.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'exterior_angle', A, B, ext },
  });
}

function g7_pryamougTreug(rng) {
  const a = ri(rng, 26, 62);
  const b = 90 - a;
  const rawPts = [[0, 0], [8, 0], [0, 8 * Math.tan(deg2rad(a))]];
  const { map } = fitPoints(rawPts, { padX: 54, padY: 36 });
  const [pC, pA, pB] = rawPts.map(map);
  const draw = (hint) => {
    let s = poly([pC, pA, pB], FILL_FIG, INK, 2);
    s += rightAngle(pC, pA, pB, 11, hint ? ACCENT : INK, hint ? 2 : 1.4);
    s += angleArc(pA, pC, pB, 28, INK, 1.5, `${a}°`);
    s += angleArc(pB, pC, pA, 28, hint ? ACCENT : '#0077b6', hint ? 2.4 : 1.5, '?', ACCENT);
    s += place('C', pC, [-1, 1], INK, 3) + place('A', pA, [1, 0.6]) + place('B', pB, [-0.6, -1]);
    return wrapSvg(s, SVG_W, SVG_H, 'Прямоугольный треугольник ABC');
  };
  return makeTask({
    tema: 'pryamoug-treug',
    uslovie: `В прямоугольном треугольнике ABC угол C прямой, а острый угол A равен ${a}°. Найдите второй острый угол B.`,
    vopros: 'Величина ∠B:',
    edinica: '°',
    otvet: b,
    otvetText: `${b}°`,
    podskazka: 'Сумма двух острых углов любого прямоугольного треугольника постоянна.',
    reshenie: [
      'В прямоугольном треугольнике сумма острых углов равна 90°: ∠A + ∠B = 90°.',
      `∠B = 90° − ${a}° = ${b}°.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'right_triangle_angle', a, b },
  });
}

function g7_ugol30(rng) {
  const kat = ri(rng, 3, 14);
  const hyp = kat * 2;
  const askHyp = rng() < 0.5;
  const rawPts = [[0, 0], [kat * Math.sqrt(3), 0], [0, kat]];
  const { map } = fitPoints(rawPts, { padX: 48, padY: 36 });
  const [pC, pA, pB] = rawPts.map(map);
  const cen = centroid([pC, pA, pB]);
  const draw = (hint) => {
    let s = poly([pC, pA, pB], FILL_FIG, INK, 2);
    s += rightAngle(pC, pA, pB, 11, INK, 1.4);
    s += angleArc(pA, pC, pB, 34, hint ? ACCENT : INK, hint ? 2.4 : 1.5, '30°', hint ? ACCENT : INK);
    s += edgeTxt(askHyp ? `${kat} см` : '?', pC, pB, cen, askHyp ? (hint ? ACCENT : INK) : ACCENT);
    s += edgeTxt(askHyp ? '?' : `${hyp} см`, pA, pB, cen, askHyp ? ACCENT : INK);
    s += place('C', pC, [-1, 1], INK, 3) + place('A', pA, [1, 0.6]) + place('B', pB, [-0.6, -1]);
    return wrapSvg(s, SVG_W, SVG_H, 'Прямоугольный треугольник с углом 30°');
  };
  if (askHyp) {
    return makeTask({
      tema: 'ugol-30',
      uslovie: `В прямоугольном треугольнике ABC угол C прямой, угол A равен 30°, катет BC = ${kat} см. Найдите гипотенузу AB.`,
      vopros: 'Гипотенуза AB:',
      edinica: 'см',
      otvet: hyp,
      otvetText: `${hyp} см`,
      podskazka: 'Сравните катет, лежащий напротив угла 30°, с гипотенузой.',
      reshenie: [
        'Катет против угла 30° равен половине гипотенузы: BC = AB : 2.',
        `Значит, AB = 2 · BC = 2 · ${kat} = ${hyp} см.`,
      ],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'angle30_hyp', kat, hyp },
    });
  }
  return makeTask({
    tema: 'ugol-30',
    uslovie: `В прямоугольном треугольнике ABC угол C прямой, угол A равен 30°, гипотенуза AB = ${hyp} см. Найдите катет BC.`,
    vopros: 'Катет BC:',
    edinica: 'см',
    otvet: kat,
    otvetText: `${kat} см`,
    podskazka: 'Катет лежит прямо напротив угла 30°.',
    reshenie: [
      'Катет против угла 30° равен половине гипотенузы: BC = AB : 2.',
      `BC = ${hyp} : 2 = ${kat} см.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'angle30_kat', kat, hyp },
  });
}

function g7_neravenstvo(rng) {
  const exists = rng() < 0.5;
  let a = ri(rng, 3, 10);
  let b = ri(rng, 3, 10);
  let c;
  if (exists) {
    c = ri(rng, Math.abs(a - b) + 1, a + b - 1);
  } else {
    c = a + b + ri(rng, 0, 4);
  }
  const sides = [a, b, c].sort((x, y) => x - y);
  const draw = (hint) => {
    const raznye = [...new Set(sides)];
    let s = '';
    sides.forEach((v, i) => {
      const len = 150 + 50 * raznye.indexOf(v);
      const y = 58 + i * 52;
      const col = hint && i < 2 ? ACCENT : '#0077b6';
      s += ln(35, y, 35 + len, y, col, 3) + dot(35, y, 3.2) + dot(35 + len, y, 3.2);
      s += txt(`${v} см`, 35 + len / 2, y - 10, 15, INK, 'middle', true);
    });
    s += txt('Не в масштабе', 160, 208, 15, MUTED, 'middle');
    return wrapSvg(s, SVG_W, SVG_H, 'Три отрезка для проверки неравенства треугольника');
  };
  return makeTask({
    tema: 'neravenstvo',
    tip: 'vybor',
    uslovie: `Можно ли построить треугольник из отрезков длиной ${sides[0]} см, ${sides[1]} см и ${sides[2]} см?`,
    vopros: 'Выберите верный ответ:',
    varianti: ['Да, такой треугольник существует', 'Нет, такой треугольник не существует'],
    otvet: exists ? 0 : 1,
    otvetText: exists ? 'Да, существует' : 'Нет, не существует',
    podskazka: 'Сложите две самые короткие стороны и сравните сумму с самой длинной стороной.',
    reshenie: exists
      ? [`Проверяем: ${sides[0]} + ${sides[1]} = ${sides[0] + sides[1]} > ${sides[2]}.`, 'Сумма двух меньших сторон строго больше большей стороны, значит, треугольник существует.']
      : [`Проверяем: ${sides[0]} + ${sides[1]} = ${sides[0] + sides[1]} ≤ ${sides[2]}.`, 'Сумма двух меньших сторон не больше большей стороны, значит, треугольник не существует.'],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'triangle_ineq', sides, exists },
  });
}

// ---------- 8 КЛАСС ----------

function g8_parallelogramm(rng) {
  if (rng() < 0.5) {
    const a = ri(rng, 4, 15);
    const b = ri(rng, 3, 12);
    const p = 2 * (a + b);
    const dx = b * 0.45;
    const h = b * 0.88;
    const rawPts = [[0, 0], [a, 0], [a + dx, h], [dx, h]];
    const { map } = fitPoints(rawPts, { padX: 46, padY: 36 });
    const [A, B, C, D] = rawPts.map(map);
    const cen = centroid([A, B, C, D]);
    const draw = (hint) => {
      let s = poly([A, B, C, D], FILL_FIG, INK, 2);
      if (hint) s += ln(A[0], A[1], B[0], B[1], ACCENT, 3) + ln(D[0], D[1], C[0], C[1], ACCENT, 3);
      ['A', 'B', 'C', 'D'].forEach((n, i) => { s += vertTxt(n, [A, B, C, D][i], cen); });
      s += edgeTxt(`${a} см`, A, B, cen) + edgeTxt(`${b} см`, A, D, cen);
      return wrapSvg(s, SVG_W, SVG_H, 'Параллелограмм ABCD');
    };
    return makeTask({
      tema: 'parallelogramm',
      uslovie: `Соседние стороны параллелограмма ABCD равны ${a} см и ${b} см. Найдите его периметр.`,
      vopros: 'Периметр:',
      edinica: 'см',
      otvet: p,
      otvetText: `${p} см`,
      podskazka: 'Вспомните, как связаны противоположные стороны параллелограмма.',
      reshenie: [
        'Противоположные стороны параллелограмма равны: AB = CD и BC = AD.',
        `P = 2 · (${a} + ${b}) = 2 · ${a + b} = ${p} см.`,
      ],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'para_perimeter', a, b, p },
    });
  }
  const alpha = ri(rng, 38, 82);
  const beta = 180 - alpha;
  const a = 10;
  const b = 6;
  const rawPts = [[0, 0], [a, 0], [a + b * Math.cos(deg2rad(alpha)), b * Math.sin(deg2rad(alpha))], [b * Math.cos(deg2rad(alpha)), b * Math.sin(deg2rad(alpha))]];
  const { map } = fitPoints(rawPts, { padX: 46, padY: 36 });
  const [A, B, C, D] = rawPts.map(map);
  const cen = centroid([A, B, C, D]);
  const draw = (hint) => {
    let s = poly([A, B, C, D], FILL_FIG, INK, 2);
    s += angleArc(A, B, D, 24, INK, 1.5, `${alpha}°`);
    s += angleArc(B, A, C, 24, hint ? ACCENT : '#0077b6', hint ? 2.4 : 1.5, '?', ACCENT);
    ['A', 'B', 'C', 'D'].forEach((n, i) => { s += vertTxt(n, [A, B, C, D][i], cen); });
    return wrapSvg(s, SVG_W, SVG_H, 'Параллелограмм ABCD с углом A');
  };
  return makeTask({
    tema: 'parallelogramm',
    uslovie: `В параллелограмме ABCD острый угол A равен ${alpha}°. Найдите тупой угол B.`,
    vopros: 'Величина ∠B:',
    edinica: '°',
    otvet: beta,
    otvetText: `${beta}°`,
    podskazka: 'Углы при одной стороне параллелограмма – односторонние при параллельных прямых.',
    reshenie: [
      'Сумма соседних углов параллелограмма равна 180°: ∠A + ∠B = 180°.',
      `∠B = 180° − ${alpha}° = ${beta}°.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'para_angle', alpha, beta },
  });
}

function g8_pryamougolnikRombKvadrat(rng, seed) {
  const vidy = ['romb', 'diag', 'kv-p', 'aob', 'per', 'kv-s', 'cad'];
  const vid = vidy[Math.floor(seed / 37) % vidy.length];
  const tema = 'pryamougolnik-romb-kvadrat';

  if (vid === 'romb') {
    // вторая диагональ короче первой в 1,25–1,5 раза, чтобы подписи помещались внутри ромба
    const d1 = ri(rng, 5, 15) * 2;
    const d2 = ri(rng, Math.ceil(d1 / 3), Math.floor(d1 * 0.4)) * 2;
    const sArea = (d1 * d2) / 2;
    const rawPts = [[0, d2 / 2], [d1 / 2, 0], [0, -d2 / 2], [-d1 / 2, 0]];
    const { map } = fitPoints(rawPts, { padX: 52, padY: 32, bottomAlign: false });
    const [T, R, B, L] = rawPts.map(map);
    const O = [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2];
    const draw = (hint) => {
      let s = poly([T, R, B, L], FILL_FIG, INK, 2);
      s += ln(L[0], L[1], R[0], R[1], hint ? ACCENT : MUTED, hint ? 2.6 : 1.3, '4,3');
      s += ln(T[0], T[1], B[0], B[1], hint ? ACCENT : MUTED, hint ? 2.6 : 1.3, '4,3');
      s += rightAngle(O, R, T, 9, hint ? ACCENT : INK);
      s += txt(`d₁ = ${d1}`, O[0] + 42, O[1] - 7, 15, INK, 'middle', true);
      s += txt(`d₂ = ${d2}`, O[0] - 28, O[1] + 28, 15, INK, 'middle', true);
      return wrapSvg(s, SVG_W, SVG_H, 'Ромб с диагоналями');
    };
    return makeTask({
      tema,
      uslovie: `Диагонали ромба равны ${d1} см и ${d2} см. Найдите площадь ромба.`,
      vopros: 'Площадь ромба:',
      edinica: 'см²',
      otvet: sArea,
      otvetText: `${sArea} см²`,
      podskazka: 'Площадь ромба равна половине произведения его диагоналей.',
      reshenie: [
        'Используем формулу площади ромба: S = (d₁ · d₂) : 2.',
        `S = (${d1} · ${d2}) : 2 = ${d1 * d2} : 2 = ${sArea} см².`,
      ],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'rhombus_area', d1, d2, sArea },
    });
  }

  if (vid === 'kv-p' || vid === 'kv-s') {
    const side = ri(rng, 3, 16);
    const p = side * 4;
    const dana = vid === 'kv-p';
    const rawPts = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const { map } = fitPoints(rawPts, { padX: 60, padY: 40, bottomAlign: false });
    const [A, B, C, D] = rawPts.map(map);
    const cen = centroid([A, B, C, D]);
    const draw = (hint) => {
      let s = poly([A, B, C, D], hint ? FILL_HINT : FILL_FIG, INK, 2);
      s += rightAngle(A, B, D, 10, INK);
      s += edgeTxt(dana ? `${side} см` : '?', A, B, cen, dana ? INK : ACCENT);
      if (!dana) s += txt(`P = ${p} см`, 160, 214, 15, INK, 'middle', true);
      ['A', 'B', 'C', 'D'].forEach((n, i) => { s += vertTxt(n, [A, B, C, D][i], cen); });
      return wrapSvg(s, SVG_W, SVG_H, 'Квадрат ABCD');
    };
    return makeTask({
      tema,
      uslovie: dana
        ? `Сторона квадрата ABCD равна ${side} см. Найдите его периметр.`
        : `Периметр квадрата ABCD равен ${p} см. Найдите его сторону.`,
      vopros: dana ? 'Периметр квадрата:' : 'Сторона квадрата:',
      edinica: 'см',
      otvet: dana ? p : side,
      otvetText: `${dana ? p : side} см`,
      podskazka: 'У квадрата все четыре стороны равны.',
      reshenie: dana
        ? ['Периметр квадрата: P = 4 · a.', `P = 4 · ${side} = ${p} см.`]
        : ['Периметр квадрата: P = 4 · a, поэтому a = P : 4.', `a = ${p} : 4 = ${side} см.`],
      svg: draw(false),
      svgHint: draw(true),
      geom: dana ? { kind: 'square_perim', side, p } : { kind: 'square_side', side, p },
    });
  }

  // прямоугольник ABCD, α – угол между диагональю AC и стороной AB
  const ugol = vid === 'aob' || vid === 'cad';
  const a = ri(rng, 8, 16);
  const b = ri(rng, 4, a - 2);
  const alpha = ugol ? ri(rng, 28, 40) : Math.round((Math.atan(b / a) * 180) / Math.PI);
  const w = ugol ? 1 : a;
  const h = ugol ? Math.tan(deg2rad(alpha)) : b;
  const rawPts = [[0, 0], [w, 0], [w, h], [0, h]];
  const { map } = fitPoints(rawPts, { padX: 40, padY: 40, bottomAlign: false });
  const [A, B, C, D] = rawPts.map(map);
  const O = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
  const cen = centroid([A, B, C, D]);
  const osnova = (hint) => {
    let s = poly([A, B, C, D], FILL_FIG, INK, 2);
    s += rightAngle(B, A, C, 9, INK);
    ['A', 'B', 'C', 'D'].forEach((n, i) => { s += vertTxt(n, [A, B, C, D][i], cen); });
    if (vid !== 'per') s += ln(A[0], A[1], C[0], C[1], hint ? ACCENT : INK, hint ? 2.4 : 1.6);
    return s;
  };

  if (vid === 'per') {
    const p = 2 * (a + b);
    const draw = (hint) => {
      let s = osnova(hint);
      s += edgeTxt(`${a} см`, A, B, cen, hint ? ACCENT : INK) + edgeTxt(`${b} см`, B, C, cen, hint ? ACCENT : INK);
      return wrapSvg(s, SVG_W, SVG_H, 'Прямоугольник ABCD');
    };
    return makeTask({
      tema,
      uslovie: `Стороны прямоугольника ABCD: AB = ${a} см, BC = ${b} см. Найдите его периметр.`,
      vopros: 'Периметр:',
      edinica: 'см',
      otvet: p,
      otvetText: `${p} см`,
      podskazka: 'Противоположные стороны прямоугольника равны.',
      reshenie: ['Противоположные стороны равны, поэтому P = 2 · (AB + BC).', `P = 2 · (${a} + ${b}) = ${p} см.`],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'rect_perim', a, b, p },
    });
  }

  if (vid === 'diag') {
    const d = ri(rng, 5, 15) * 2;
    const bo = d / 2;
    const draw = (hint) => {
      let s = osnova(hint);
      s += ln(B[0], B[1], D[0], D[1], hint ? ACCENT : INK, hint ? 2.4 : 1.6);
      s += dot(O[0], O[1], 3) + place('O', O, [0, -1]);
      s += edgeTxt('?', B, O, A, ACCENT);
      s += txt(`AC = ${d} см`, 160, 214, 15, INK, 'middle', true);
      return wrapSvg(s, SVG_W, SVG_H, 'Прямоугольник ABCD с диагоналями');
    };
    return makeTask({
      tema,
      uslovie: `Диагонали прямоугольника ABCD пересекаются в точке O. Диагональ AC = ${d} см. Найдите отрезок BO.`,
      vopros: 'Отрезок BO:',
      edinica: 'см',
      otvet: bo,
      otvetText: `${bo} см`,
      podskazka: 'Диагонали прямоугольника равны и точкой пересечения делятся пополам.',
      reshenie: [`Диагонали прямоугольника равны: BD = AC = ${d} см.`, `Точка O делит BD пополам: BO = ${d} : 2 = ${bo} см.`],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'rect_diag', d, bo },
    });
  }

  const ans = vid === 'aob' ? 180 - 2 * alpha : 90 - alpha;
  const draw = (hint) => {
    let s = osnova(hint);
    s += angleArc(A, B, C, 30, hint ? ACCENT : INK, 1.5, `${alpha}°`);
    if (vid === 'aob') {
      s += ln(B[0], B[1], D[0], D[1], hint ? ACCENT : INK, hint ? 2.4 : 1.6);
      s += dot(O[0], O[1], 3) + place('O', O, [0, -1]);
      s += angleArc(O, A, B, 18, ACCENT, 1.5, '?', ACCENT);
    } else {
      s += angleArc(A, C, D, 24, ACCENT, 1.5, '?', ACCENT);
    }
    return wrapSvg(s, SVG_W, SVG_H, 'Прямоугольник ABCD и его диагональ');
  };
  return makeTask({
    tema,
    uslovie: vid === 'aob'
      ? `Диагонали прямоугольника ABCD пересекаются в точке O. Угол между диагональю AC и стороной AB равен ${alpha}°. Найдите угол AOB.`
      : `Диагональ AC прямоугольника ABCD образует со стороной AB угол ${alpha}°. Найдите угол CAD между этой диагональю и стороной AD.`,
    vopros: vid === 'aob' ? 'Угол AOB:' : 'Угол CAD:',
    edinica: '°',
    otvet: ans,
    otvetText: `${ans}°`,
    podskazka: vid === 'aob'
      ? 'Половины равных диагоналей равны. Какой треугольник получается из точек A, O и B?'
      : 'Угол BAD прямоугольника равен 90°, а диагональ делит его на две части.',
    reshenie: vid === 'aob'
      ? ['AO = BO как половины равных диагоналей, значит, треугольник AOB равнобедренный.', `∠OBA = ∠OAB = ${alpha}°.`, `∠AOB = 180° − 2 · ${alpha}° = ${ans}°.`]
      : ['∠BAD = 90°, и он складывается из углов CAB и CAD.', `∠CAD = 90° − ${alpha}° = ${ans}°.`],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: vid === 'aob' ? 'rect_aob' : 'rect_cad', alpha, ans },
  });
}

function g8_trapeciya(rng) {
  const b = ri(rng, 4, 10);
  const a = b + ri(rng, 2, 8);
  const h = ri(rng, 3, 10);
  const sArea = ((a + b) * h) / 2;
  const off = (a - b) / 2;
  const rawPts = [[0, 0], [a, 0], [a - off, h], [off, h]];
  const { map } = fitPoints(rawPts, { padX: 48, padY: 34 });
  const [A, B, C, D] = rawPts.map(map);
  const Hpt = [D[0], A[1]];
  const cen = centroid([A, B, C, D]);
  const draw = (hint) => {
    let s = poly([A, B, C, D], FILL_FIG, INK, 2);
    s += ln(D[0], D[1], Hpt[0], Hpt[1], hint ? ACCENT : MUTED, hint ? 2.6 : 1.4, '4,3');
    s += rightAngle(Hpt, B, D, 9, hint ? ACCENT : INK);
    s += edgeTxt(`${a} см`, A, B, cen) + edgeTxt(`${b} см`, D, C, cen);
    s += place(`h = ${h}`, [Hpt[0], (D[1] + Hpt[1]) / 2], [1, 0], hint ? ACCENT : INK);
    return wrapSvg(s, SVG_W, SVG_H, 'Трапеция ABCD с высотой h');
  };
  return makeTask({
    tema: 'trapeciya',
    uslovie: `Основания трапеции равны ${b} см и ${a} см, а её высота равна ${h} см. Найдите площадь трапеции.`,
    vopros: 'Площадь трапеции:',
    edinica: 'см²',
    otvet: sArea,
    otvetText: `${fmt(sArea)} см²`,
    podskazka: 'Возьмите полусумму оснований и умножьте на высоту.',
    reshenie: [
      'Формула площади трапеции: S = (a + b) : 2 · h.',
      `S = (${a} + ${b}) : 2 · ${h} = ${fmt((a + b) / 2)} · ${h} = ${fmt(sArea)} см².`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'trapezoid_area', a, b, h, sArea },
  });
}

function g8_ploshchadi(rng) {
  const base = ri(rng, 4, 16);
  // высота не больше основания, чтобы подпись помещалась внутри треугольника
  const h = ri(rng, Math.max(3, Math.ceil(base * 0.4)), Math.min(12, base));
  const sArea = (base * h) / 2;
  const xApex = base * (0.25 + rng() * 0.5);
  const rawPts = [[0, 0], [base, 0], [xApex, h]];
  const { map } = fitPoints(rawPts, { padX: 48, padY: 34 });
  const [A, B, C] = rawPts.map(map);
  const Hpt = [C[0], A[1]];
  const cen = centroid([A, B, C]);
  const draw = (hint) => {
    let s = poly([A, B, C], FILL_FIG, INK, 2);
    s += ln(C[0], C[1], Hpt[0], Hpt[1], hint ? ACCENT : MUTED, hint ? 2.6 : 1.4, '4,3');
    s += rightAngle(Hpt, B, C, 9, hint ? ACCENT : INK);
    s += edgeTxt(`${base} см`, A, B, cen);
    const storona = Hpt[0] < (A[0] + B[0]) / 2 ? 1 : -1;
    s += place(`h = ${h}`, [Hpt[0], C[1] + (Hpt[1] - C[1]) * 0.68], [storona, 0], hint ? ACCENT : INK, 4);
    return wrapSvg(s, SVG_W, SVG_H, 'Треугольник с основанием и высотой');
  };
  return makeTask({
    tema: 'ploshchadi',
    uslovie: `Основание треугольника равно ${base} см, а высота, проведённая к этому основанию, равна ${h} см. Найдите площадь треугольника.`,
    vopros: 'Площадь треугольника:',
    edinica: 'см²',
    otvet: sArea,
    otvetText: `${fmt(sArea)} см²`,
    podskazka: 'Не забудьте разделить произведение основания и высоты на 2.',
    reshenie: [
      'Площадь треугольника равна половине произведения основания на высоту: S = (a · h) : 2.',
      `S = (${base} · ${h}) : 2 = ${base * h} : 2 = ${fmt(sArea)} см².`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'triangle_area', base, h, sArea },
  });
}

function g8_pifagor(rng) {
  const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [7, 24, 25], [15, 20, 25]];
  const [a, b, c] = pick(rng, triples);
  const askHyp = rng() < 0.5;
  const rawPts = [[0, 0], [b, 0], [0, a]];
  const { map } = fitPoints(rawPts, { padX: 52, padY: 36 });
  const [C, A, B] = rawPts.map(map);
  const cen = centroid([C, A, B]);
  const draw = (hint) => {
    let s = poly([C, A, B], FILL_FIG, INK, 2);
    s += rightAngle(C, A, B, 10, hint ? ACCENT : INK);
    s += edgeTxt(`${b}`, C, A, cen);
    s += edgeTxt(askHyp ? `${a}` : '?', C, B, cen, askHyp ? INK : ACCENT);
    s += edgeTxt(askHyp ? '?' : `${c}`, A, B, cen, askHyp ? ACCENT : (hint ? ACCENT : INK));
    return wrapSvg(s, SVG_W, SVG_H, 'Прямоугольный треугольник по теореме Пифагора');
  };
  if (askHyp) {
    return makeTask({
      tema: 'pifagor',
      uslovie: `Катеты прямоугольного треугольника равны ${a} см и ${b} см. Найдите гипотенузу.`,
      vopros: 'Гипотенуза:',
      edinica: 'см',
      otvet: c,
      otvetText: `${c} см`,
      podskazka: 'По теореме Пифагора сложите квадраты двух катетов, а затем извлеките квадратный корень.',
      reshenie: [
        'c² = a² + b².',
        `c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}.`,
        `c = √${c * c} = ${c} см.`,
      ],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'pythagoras_hyp', a, b, c },
    });
  }
  return makeTask({
    tema: 'pifagor',
    uslovie: `В прямоугольном треугольнике гипотенуза равна ${c} см, а один из катетов равен ${b} см. Найдите второй катет.`,
    vopros: 'Второй катет:',
    edinica: 'см',
    otvet: a,
    otvetText: `${a} см`,
    podskazka: 'Чтобы найти катет, из квадрата гипотенузы вычтите квадрат известного катета.',
    reshenie: [
      'a² = c² − b².',
      `a² = ${c}² − ${b}² = ${c * c} − ${b * b} = ${a * a}.`,
      `a = √${a * a} = ${a} см.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'pythagoras_kat', a, b, c },
  });
}

function g8_podobie(rng) {
  const k = ri(rng, 2, 4);
  const a1 = ri(rng, 4, 8);
  let b1 = ri(rng, 4, 9);
  if (b1 === a1) b1 += 1;
  const a2 = a1 * k;
  const b2 = b1 * k;
  const draw = (hint) => {
    const cx = b1 * 0.5;
    const cy = b1 * Math.sqrt(3) / 2;
    const m = Math.min(72 / Math.max(a1, cx), 72 / cy);
    let s = '';
    [[28, m, ['A', 'B', 'C']], [158, m * 1.75, ['A₁', 'B₁', 'C₁']]].forEach(([x0, q, imena], n) => {
      const t = [[x0, 176], [x0 + a1 * q, 176], [x0 + cx * q, 176 - cy * q]];
      const c = centroid(t);
      s += poly(t, FILL_FIG, INK, 1.9);
      imena.forEach((name, i) => { s += vertTxt(name, t[i], c); });
      s += edgeTxt(`${n ? a2 : a1}`, t[0], t[1], c, hint ? ACCENT : INK);
      s += edgeTxt(n ? '?' : `${b1}`, t[0], t[2], c, n ? ACCENT : INK);
    });
    s += txt('Не в масштабе', 80, 22, 15, MUTED, 'middle');
    return wrapSvg(s, SVG_W, SVG_H, 'Два подобных треугольника');
  };
  return makeTask({
    tema: 'podobie',
    uslovie: `Треугольники ABC и A₁B₁C₁ подобны. Сторона AB = ${a1} см, сходственная ей сторона A₁B₁ = ${a2} см. Найдите сторону A₁C₁, если AC = ${b1} см.`,
    vopros: 'Сторона A₁C₁:',
    edinica: 'см',
    otvet: b2,
    otvetText: `${b2} см`,
    podskazka: 'Сначала найдите коэффициент подобия, разделив A₁B₁ на AB.',
    reshenie: [
      `Коэффициент подобия k = A₁B₁ : AB = ${a2} : ${a1} = ${k}.`,
      `A₁C₁ = AC · k = ${b1} · ${k} = ${b2} см.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'similar', a1, b1, a2, b2, k },
  });
}

function g8_srednyayaLiniya(rng) {
  if (rng() < 0.5) {
    const m = ri(rng, 3, 14);
    const ac = m * 2;
    const rawPts = [[0, 0], [ac, 0], [ac * 0.4, ac * 0.65]];
    const { map } = fitPoints(rawPts, { padX: 48, padY: 36 });
    const [A, C, B] = rawPts.map(map);
    const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const N = [(C[0] + B[0]) / 2, (C[1] + B[1]) / 2];
    const cen = centroid([A, B, C]);
    const draw = (hint) => {
      let s = poly([A, C, B], FILL_FIG, INK, 2);
      s += ln(M[0], M[1], N[0], N[1], hint ? ACCENT : '#0077b6', hint ? 2.8 : 2);
      s += dot(M[0], M[1], 2.8) + dot(N[0], N[1], 2.8);
      s += vertTxt('A', A, cen) + vertTxt('B', B, cen) + vertTxt('C', C, cen);
      s += vertTxt('M', M, cen) + vertTxt('N', N, cen);
      s += edgeTxt(`${ac} см`, A, C, cen);
      s += txt('?', (M[0] + N[0]) / 2, M[1] - 7, 12.5, ACCENT, 'middle', true);
      return wrapSvg(s, SVG_W, SVG_H, 'Средняя линия треугольника');
    };
    return makeTask({
      tema: 'srednyaya-liniya',
      uslovie: `Точки M и N – середины сторон AB и BC треугольника ABC. Найдите длину средней линии MN, если основание AC = ${ac} см.`,
      vopros: 'Длина MN:',
      edinica: 'см',
      otvet: m,
      otvetText: `${m} см`,
      podskazka: 'Средняя линия треугольника параллельна основанию и равна его половине.',
      reshenie: [
        'По теореме о средней линии MN = AC : 2.',
        `MN = ${ac} : 2 = ${m} см.`,
      ],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'midline_tri', ac, m },
    });
  }
  const b = ri(rng, 4, 10);
  const a = b + ri(rng, 2, 10);
  const m = (a + b) / 2;
  const rawPts = [[0, 0], [a, 0], [a - (a - b) / 2, 6], [(a - b) / 2, 6]];
  const { map } = fitPoints(rawPts, { padX: 48, padY: 34 });
  const [A, B, C, D] = rawPts.map(map);
  const M = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2];
  const N = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  const cen = centroid([A, B, C, D]);
  const draw = (hint) => {
    let s = poly([A, B, C, D], FILL_FIG, INK, 2);
    s += ln(M[0], M[1], N[0], N[1], hint ? ACCENT : '#0077b6', hint ? 2.8 : 2);
    s += edgeTxt(`${a} см`, A, B, cen) + edgeTxt(`${b} см`, D, C, cen);
    s += txt('?', (M[0] + N[0]) / 2, M[1] - 7, 12.5, ACCENT, 'middle', true);
    return wrapSvg(s, SVG_W, SVG_H, 'Средняя линия трапеции');
  };
  return makeTask({
    tema: 'srednyaya-liniya',
    uslovie: `Основания трапеции равны ${b} см и ${a} см. Найдите её среднюю линию.`,
    vopros: 'Средняя линия:',
    edinica: 'см',
    otvet: m,
    otvetText: `${fmt(m)} см`,
    podskazka: 'Средняя линия трапеции равна полусумме её оснований.',
    reshenie: [
      'm = (a + b) : 2.',
      `m = (${a} + ${b}) : 2 = ${fmt(m)} см.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'midline_trap', a, b, m },
  });
}

function g8_trigOstryy(rng) {
  const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]];
  const [a, b, c] = pick(rng, triples); // a – против ∠A, b – прилежит к ∠A, c – гипотенуза
  const fn = pick(rng, ['sin', 'cos', 'tg']);
  const val = fn === 'sin' ? a / c : fn === 'cos' ? b / c : a / b;
  const rawPts = [[0, 0], [b, 0], [0, a]];
  const { map } = fitPoints(rawPts, { padX: 52, padY: 36 });
  const [C, A, B] = rawPts.map(map);
  const cen = centroid([C, A, B]);
  const draw = (hint) => {
    let s = poly([C, A, B], FILL_FIG, INK, 2);
    s += rightAngle(C, A, B, 10, INK);
    s += angleArc(A, C, B, 26, hint ? ACCENT : INK, hint ? 2.2 : 1.5);
    s += place('A', A, [1, 0.6], hint ? ACCENT : INK) + place('C', C, [-1, 1], INK, 3) + place('B', B, [-0.6, -1]);
    s += edgeTxt(`${b}`, C, A, cen) + edgeTxt(`${a}`, C, B, cen) + edgeTxt(`${c}`, A, B, cen);
    return wrapSvg(s, SVG_W, SVG_H, 'Прямоугольный треугольник для нахождения синуса, косинуса, тангенса');
  };
  const nazv = fn === 'sin' ? 'синус' : fn === 'cos' ? 'косинус' : 'тангенс';
  const def = fn === 'sin' ? 'отношению противолежащего катета к гипотенузе'
    : fn === 'cos' ? 'отношению прилежащего катета к гипотенузе'
      : 'отношению противолежащего катета к прилежащему';
  const chisl = fn === 'sin' ? a : fn === 'cos' ? b : a;
  const znam = fn === 'sin' ? c : fn === 'cos' ? c : b;
  return makeTask({
    tema: 'trig-ostryy',
    uslovie: `В прямоугольном треугольнике катеты равны ${a} и ${b}, гипотенуза равна ${c}, угол A лежит против катета ${a}. Найдите ${nazv} угла A (если нужно, округлите до сотых).`,
    vopros: `${fn} A =`,
    edinica: '',
    otvet: round2(val),
    tol: 0.02,
    otvetText: `${fmt(val)}`,
    podskazka: `${nazv[0].toUpperCase() + nazv.slice(1)} острого угла равен ${def}.`,
    reshenie: [
      `${nazv[0].toUpperCase() + nazv.slice(1)} равен ${def}.`,
      `${fn} A = ${chisl} : ${znam} ${Math.abs(round2(val) - val) < 1e-9 ? '=' : '≈'} ${fmt(val)}.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'trig_acute', fn, a, b, c, val: round2(val) },
  });
}

function g8_kasatelnaya(rng) {
  const triples = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 9, 15]];
  const [R, tang, dist] = pick(rng, triples);
  const cx = 92;
  const cy = 128;
  const rPx = Math.min(60, (170 * R) / tang);
  const tPt = [cx, cy - rPx];
  const mPt = [cx + (tang / R) * rPx, cy - rPx];
  const draw = (hint) => {
    let s = circ(cx, cy, rPx, FILL_FIG, INK, 2);
    s += ln(cx, cy, tPt[0], tPt[1], hint ? ACCENT : INK, hint ? 2.6 : 1.8);
    s += ln(tPt[0] - 28, tPt[1], mPt[0] + 22, mPt[1], INK, 1.9);
    s += ln(cx, cy, mPt[0], mPt[1], hint ? ACCENT : MUTED, hint ? 2.4 : 1.5, '4,3');
    s += rightAngle(tPt, [cx, cy], mPt, 9, hint ? ACCENT : INK);
    s += dot(cx, cy, 3) + dot(tPt[0], tPt[1], 3) + dot(mPt[0], mPt[1], 3);
    s += place('O', [cx, cy], [-0.5, 1]) + place('A', tPt, [-0.3, -1]) + place('M', mPt, [0.3, -1]);
    s += place(`R = ${R}`, [cx, (cy + tPt[1]) / 2 + 6], [-1, 0]);
    s += edgeTxt(`${tang}`, tPt, mPt, [cx, cy]);
    s += edgeTxt('?', [cx, cy], mPt, tPt, ACCENT, (0.55 * R) / dist);
    return wrapSvg(s, SVG_W, SVG_H, 'Касательная к окружности и радиус');
  };
  return makeTask({
    tema: 'kasatelnaya',
    uslovie: `Прямая AM касается окружности с центром O и радиусом ${R} см в точке A. Отрезок AM = ${tang} см. Найдите расстояние OM от центра до точки M.`,
    vopros: 'Расстояние OM:',
    edinica: 'см',
    otvet: dist,
    otvetText: `${dist} см`,
    podskazka: 'Касательная перпендикулярна радиусу, проведённому в точку касания. Получился прямоугольный треугольник OAM.',
    reshenie: [
      '∠OAM = 90°, поэтому треугольник OAM прямоугольный.',
      `По теореме Пифагора OM² = R² + AM² = ${R}² + ${tang}² = ${R * R + tang * tang}.`,
      `OM = √${dist * dist} = ${dist} см.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'tangent', R, tang, dist },
  });
}

function g8_vpisannyeUgly(rng) {
  const ins = ri(rng, 30, 72);
  const cent = ins * 2;
  const askIns = rng() < 0.5;
  const cx = 160;
  const cy = 112;
  const r = 74;
  const aA = deg2rad(270 - ins);
  const aB = deg2rad(270 + ins);
  const aC = deg2rad(100);
  const A = [cx + r * Math.cos(aA), cy - r * Math.sin(aA)];
  const B = [cx + r * Math.cos(aB), cy - r * Math.sin(aB)];
  const C = [cx + r * Math.cos(aC), cy - r * Math.sin(aC)];
  const draw = (hint) => {
    let s = circ(cx, cy, r, '#ffffff', INK, 2);
    s += ln(cx, cy, A[0], A[1], hint ? ACCENT : MUTED, 1.5);
    s += ln(cx, cy, B[0], B[1], hint ? ACCENT : MUTED, 1.5);
    s += ln(C[0], C[1], A[0], A[1], INK, 1.9);
    s += ln(C[0], C[1], B[0], B[1], INK, 1.9);
    s += dot(cx, cy, 3);
    s += place('O', [cx, cy], [1, -0.2]);
    s += vertTxt('A', A, [cx, cy]) + vertTxt('B', B, [cx, cy]) + vertTxt('C', C, [cx, cy]);
    s += angleArc([cx, cy], A, B, 16, INK, 1.4, askIns ? `${cent}°` : '?', askIns ? INK : ACCENT);
    s += angleArc(C, A, B, 22, INK, 1.4, askIns ? '?' : `${ins}°`, askIns ? ACCENT : INK);
    return wrapSvg(s, SVG_W, SVG_H, 'Вписанный и центральный углы');
  };
  if (askIns) {
    return makeTask({
      tema: 'vpisannye-ugly',
      uslovie: `Центральный угол AOB равен ${cent}°. Найдите вписанный угол ACB, опирающийся на ту же дугу AB.`,
      vopros: 'Вписанный ∠ACB:',
      edinica: '°',
      otvet: ins,
      otvetText: `${ins}°`,
      podskazka: 'Вписанный угол равен половине центрального угла, опирающегося на ту же дугу.',
      reshenie: [
        '∠ACB = ∠AOB : 2.',
        `∠ACB = ${cent}° : 2 = ${ins}°.`,
      ],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'inscribed_angle', ins, cent },
    });
  }
  return makeTask({
    tema: 'vpisannye-ugly',
    uslovie: `Вписанный угол ACB равен ${ins}°. Найдите центральный угол AOB, опирающийся на ту же дугу AB.`,
    vopros: 'Центральный ∠AOB:',
    edinica: '°',
    otvet: cent,
    otvetText: `${cent}°`,
    podskazka: 'Центральный угол вдвое больше вписанного угла на ту же дугу.',
    reshenie: [
      '∠AOB = 2 · ∠ACB.',
      `∠AOB = 2 · ${ins}° = ${cent}°.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'central_angle', ins, cent },
  });
}

// ---------- 9 КЛАСС ----------

function g9_teoremaSinusov(rng) {
  // ∠A = 30°, а ∠B = 90° или 30°: стороны получаются целыми
  const pair = rng() < 0.6 ? { B: 90, sinB: 1 } : { B: 30, sinB: 0.5 };
  const a = ri(rng, 4, 18);
  const b = round2(a * pair.sinB / 0.5);
  const c = a * Math.sqrt(3);
  const rawPts = [[0, 0], [c, 0], pair.B === 90 ? [c, a] : [c / 2, a / 2]];
  const { map } = fitPoints(rawPts, { padX: 48, padY: 38 });
  const [pA, pB, pC] = rawPts.map(map);
  const cen = centroid([pA, pB, pC]);
  const draw = (hint) => {
    const col = hint ? ACCENT : INK;
    let s = poly([pA, pB, pC], FILL_FIG, INK, 2);
    s += angleArc(pA, pB, pC, 28, col, hint ? 2.2 : 1.5, '30°');
    if (pair.B === 90) s += rightAngle(pB, pA, pC, 10, col);
    else s += angleArc(pB, pA, pC, 28, col, hint ? 2.2 : 1.5, '30°');
    s += vertTxt('A', pA, cen) + vertTxt('B', pB, cen) + vertTxt('C', pC, cen);
    s += edgeTxt(`${a}`, pB, pC, cen);
    s += edgeTxt('?', pA, pC, cen, ACCENT);
    return wrapSvg(s, SVG_W, SVG_H, 'Треугольник для теоремы синусов');
  };
  return makeTask({
    tema: 'teorema-sinusov',
    uslovie: `В треугольнике ABC сторона BC = ${a} см, угол A равен 30°, угол B равен ${pair.B}°. Найдите сторону AC по теореме синусов.`,
    vopros: 'Сторона AC:',
    edinica: 'см',
    otvet: b,
    otvetText: `${fmt(b)} см`,
    podskazka: 'Запишите отношение стороны к синусу противолежащего угла: BC : sin A = AC : sin B.',
    reshenie: [
      `По теореме синусов BC : sin A = AC : sin B, то есть ${a} : sin 30° = AC : sin ${pair.B}°.`,
      `sin 30° = 0,5 и sin ${pair.B}° = ${fmt(pair.sinB)}, поэтому AC = ${a} · ${fmt(pair.sinB)} : 0,5 = ${fmt(b)} см.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'law_of_sines', a, b, A: 30, B: pair.B },
  });
}

function g9_teoremaKosinusov(rng) {
  // Тройки [a, b, c] с целыми сторонами: угол A против стороны a равен 60° или 120°
  const T60 = [[7, 3, 8], [7, 8, 5], [13, 7, 15], [13, 15, 8]];
  const T120 = [[7, 5, 3], [7, 3, 5], [13, 8, 7], [13, 7, 8], [19, 5, 16]];
  const ugol = rng() < 0.6 ? 60 : 120;
  const k = ri(rng, 1, 2);
  const [a, b, c] = pick(rng, ugol === 60 ? T60 : T120).map((x) => x * k);
  const cos = ugol === 60 ? 0.5 : -0.5;
  const rawPts = [[0, 0], [c, 0], [b * cos, b * Math.sqrt(3) / 2]];
  const { map } = fitPoints(rawPts, { padX: 48, padY: 38 });
  const [pA, pB, pC] = rawPts.map(map);
  const cen = centroid([pA, pB, pC]);
  const draw = (hint) => {
    let s = poly([pA, pB, pC], FILL_FIG, INK, 2);
    s += angleArc(pA, pB, pC, 20, hint ? ACCENT : INK, hint ? 2.2 : 1.5, `${ugol}°`);
    s += vertTxt('A', pA, cen) + vertTxt('B', pB, cen) + vertTxt('C', pC, cen);
    s += edgeTxt(`${c}`, pA, pB, cen) + edgeTxt(`${b}`, pA, pC, cen);
    s += edgeTxt('?', pB, pC, cen, ACCENT);
    return wrapSvg(s, SVG_W, SVG_H, 'Треугольник для теоремы косинусов');
  };
  const cosText = ugol === 60 ? '0,5' : '(−0,5)';
  return makeTask({
    tema: 'teorema-kosinusov',
    uslovie: `В треугольнике ABC стороны AB = ${c} см и AC = ${b} см, а угол A между ними равен ${ugol}°. Найдите сторону BC.`,
    vopros: 'Сторона BC:',
    edinica: 'см',
    otvet: a,
    otvetText: `${a} см`,
    podskazka: `По теореме косинусов BC² = AB² + AC² − 2 · AB · AC · cos A, где cos ${ugol}° = ${ugol === 60 ? '0,5' : '−0,5'}.`,
    reshenie: [
      `BC² = ${c}² + ${b}² − 2 · ${c} · ${b} · ${cosText} = ${c * c + b * b} ${ugol === 60 ? '−' : '+'} ${b * c} = ${a * a}.`,
      `BC = √${a * a} = ${a} см.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'law_of_cosines', a, b, c, A: ugol },
  });
}

// ---------- решение треугольников ----------

// Число вида k или k√r для условия, ответа и чертежа
const koren = (k, r = 1) => (r === 1 ? `${fmt(k)}` : `${fmt(k)}√${r}`);
const vPole = (r) => (r === 1 ? '' : ` В ответ запишите только число, которое стоит перед √${r}.`);
const vKv = (k, r) => (r === 1 ? koren(k) : `(${koren(k, r)})`);
const SIN_T = { 30: '0,5', 45: '√2 : 2', 60: '√3 : 2', 120: '√3 : 2', 150: '0,5' };

// Треугольник ABC по сторонам AC = b, AB = c и углу A; подписи – только известное и искомое
function treugolnik({ b, c, A, storony = {}, ugly = {} }, hint) {
  const rawPts = [[0, 0], [c, 0], [b * Math.cos(deg2rad(A)), b * Math.sin(deg2rad(A))]];
  // при 150° треугольник плоский: рисуем шире, чтобы подпись угла поместилась внутри
  const { map } = fitPoints(rawPts, { padX: A === 150 ? 16 : 48, padY: A === 150 ? 30 : 38 });
  const [pA, pB, pC] = rawPts.map(map);
  const V = { A: pA, B: pB, C: pC };
  const cen = centroid([pA, pB, pC]);
  let s = poly([pA, pB, pC], hint ? FILL_HINT : FILL_FIG, INK, 2);
  for (const [n, t] of Object.entries(ugly)) {
    const [p, q] = ['A', 'B', 'C'].filter((x) => x !== n);
    const vopros = t === '?';
    s += angleArc(V[n], V[p], V[q], A === 150 ? 14 : 20, vopros ? ACCENT : INK, hint ? 2.2 : 1.5, t, vopros ? ACCENT : INK);
  }
  s += vertTxt('A', pA, cen) + vertTxt('B', pB, cen) + vertTxt('C', pC, cen);
  for (const [n, t] of Object.entries(storony)) s += edgeTxt(t, V[n[0]], V[n[1]], cen, t === '?' ? ACCENT : INK);
  return wrapSvg(s, SVG_W, SVG_H, 'Треугольник ABC');
}

function g9_reshenieTreugolnikov(rng, seed) {
  const nomer = Math.floor(seed / 37);
  const vid = ['sin', 'cos-storona', 'ploshchad', 'cos-ugol'][nomer % 4];
  const tema = 'reshenie-treugolnikov';
  const k = ri(rng, 2, 9);
  const zadacha = (o, fig) => makeTask({
    tema, ...o, svg: treugolnik(fig, false), svgHint: treugolnik(fig, true),
  });

  if (vid === 'sin') {
    // [угол A, угол B, корень при BC, корень при AC]
    const [A, B, rBC, rAC] = pick(rng, [[30, 45, 1, 2], [45, 30, 2, 1], [30, 120, 1, 3], [120, 30, 3, 1]]);
    const bc = k * Math.sqrt(rBC);
    const ac = (bc * Math.sin(deg2rad(B))) / Math.sin(deg2rad(A));
    const ab = (bc * Math.sin(deg2rad(180 - A - B))) / Math.sin(deg2rad(A));
    return zadacha({
      uslovie: `В треугольнике ABC сторона BC = ${koren(k, rBC)} см, угол A равен ${A}°, угол B равен ${B}°. Найдите сторону AC.${vPole(rAC)}`,
      vopros: rAC === 1 ? 'Сторона AC:' : `Множитель при √${rAC}:`,
      edinica: rAC === 1 ? 'см' : `√${rAC} см`,
      otvet: k,
      otvetText: `${koren(k, rAC)} см`,
      podskazka: 'Даны два угла и сторона против одного из них – подходит теорема синусов.',
      reshenie: [
        'По теореме синусов BC : sin A = AC : sin B, поэтому AC = BC · sin B : sin A.',
        `sin ${A}° = ${SIN_T[A]}, sin ${B}° = ${SIN_T[B]}.`,
        `AC = ${koren(k, rBC)} · sin ${B}° : sin ${A}° = ${koren(k, rAC)} см.`,
      ],
      geom: { kind: 'tri_sin', k, rBC, rAC, A, B },
    }, { b: ac, c: ab, A, storony: { BC: koren(k, rBC), AC: '?' }, ugly: { A: `${A}°`, B: `${B}°` } });
  }

  if (vid === 'cos-storona') {
    const s = pick(rng, ['60', '120', '30', '45']);
    let d;
    if (s === '60') {
      const m = ri(rng, 1, 2);
      const [a, b, c] = pick(rng, [[7, 3, 8], [7, 8, 5], [13, 7, 15], [13, 15, 8]]).map((x) => x * m);
      d = { A: 60, a, ra: 1, b, rb: 1, c, rc: 1, cos: '0,5' };
    } else if (s === '120') {
      d = { A: 120, a: k, ra: 3, b: k, rb: 1, c: k, rc: 1, cos: '−0,5' };
    } else if (s === '30') {
      d = { A: 30, a: k, ra: 1, b: k, rb: 3, c: 2 * k, rc: 1, cos: '√3 : 2' };
    } else {
      d = { A: 45, a: k, ra: 1, b: k, rb: 2, c: k, rc: 1, cos: '√2 : 2' };
    }
    const b = d.b * Math.sqrt(d.rb);
    const c = d.c * Math.sqrt(d.rc);
    return zadacha({
      uslovie: `В треугольнике ABC стороны AB = ${koren(d.c, d.rc)} см и AC = ${koren(d.b, d.rb)} см, угол A между ними равен ${d.A}°. Найдите сторону BC.${vPole(d.ra)}`,
      vopros: d.ra === 1 ? 'Сторона BC:' : `Множитель при √${d.ra}:`,
      edinica: d.ra === 1 ? 'см' : `√${d.ra} см`,
      otvet: d.a,
      otvetText: `${koren(d.a, d.ra)} см`,
      podskazka: 'Даны две стороны и угол между ними – подходит теорема косинусов.',
      reshenie: [
        'BC² = AB² + AC² − 2 · AB · AC · cos A.',
        `BC² = ${vKv(d.c, d.rc)}² + ${vKv(d.b, d.rb)}² − 2 · ${koren(d.c, d.rc)} · ${koren(d.b, d.rb)} · ${d.cos.startsWith('−') || d.cos.includes('√') ? `(${d.cos})` : d.cos} = ${d.a * d.a * d.ra}.`,
        `BC = √${d.a * d.a * d.ra} = ${koren(d.a, d.ra)} см.`,
      ],
      geom: { kind: 'tri_cos', a: d.a, ra: d.ra, b: d.b, rb: d.rb, c: d.c, rc: d.rc, A: d.A },
    }, { b, c, A: d.A, storony: { AB: koren(d.c, d.rc), AC: koren(d.b, d.rb), BC: '?' }, ugly: { A: `${d.A}°` } });
  }

  if (vid === 'cos-ugol') {
    const [t, A] = pick(rng, [[[7, 3, 8], 60], [[7, 8, 5], 60], [[13, 7, 15], 60], [[13, 15, 8], 60], [[7, 5, 3], 120], [[7, 3, 5], 120], [[13, 8, 7], 120], [[19, 5, 16], 120]]);
    const m = ri(rng, 1, 3);
    const [a, b, c] = t.map((x) => x * m);
    const chisl = b * b + c * c - a * a;
    return zadacha({
      uslovie: `В треугольнике ABC стороны BC = ${a} см, AC = ${b} см, AB = ${c} см. Найдите угол A.`,
      vopros: 'Угол A:',
      edinica: '°',
      otvet: A,
      otvetText: `${A}°`,
      podskazka: 'Известны все три стороны: выразите cos A из теоремы косинусов.',
      reshenie: [
        'cos A = (AB² + AC² − BC²) : (2 · AB · AC).',
        `cos A = (${c * c} + ${b * b} − ${a * a}) : (2 · ${c} · ${b}) = ${fmt(chisl)} : ${2 * b * c} = ${A === 60 ? '0,5' : '−0,5'}.`,
        `Значит, ∠A = ${A}°.`,
      ],
      geom: { kind: 'tri_ang', a, b, c, ans: A },
    }, { b, c, A, storony: { BC: `${a}`, AC: `${b}`, AB: `${c}` }, ugly: { A: '?' } });
  }

  const A = [30, 45, 60, 150][ri(rng, 0, 3)];
  const r = A === 45 ? 2 : A === 60 ? 3 : 1;
  let b = ri(rng, 4, 12);
  let c = ri(rng, 4, 12);
  if (r !== 1) {
    b = 2 * ri(rng, 2, 6);
    c = 2 * ri(rng, 2, 6);
  }
  if (A === 150) c = Math.max(4, b + ri(rng, -1, 1));
  const koef = (b * c) / 4;
  return zadacha({
    uslovie: `В треугольнике ABC стороны AB = ${c} см и AC = ${b} см, угол A между ними равен ${A}°. Найдите площадь треугольника.${vPole(r)}`,
    vopros: r === 1 ? 'Площадь:' : `Множитель при √${r}:`,
    edinica: r === 1 ? 'см²' : `√${r} см²`,
    otvet: koef,
    otvetText: `${koren(koef, r)} см²`,
    podskazka: 'Площадь равна половине произведения двух сторон на синус угла между ними.',
    reshenie: [
      `S = 0,5 · AB · AC · sin A, где sin ${A}° = ${SIN_T[A]}.`,
      `S = 0,5 · ${c} · ${b} · sin ${A}° = ${koren(koef, r)} см².`,
    ],
    geom: { kind: 'tri_area', b, c, A, r, koef },
  }, { b, c, A, storony: { AB: `${c}`, AC: `${b}` }, ugly: { A: `${A}°` } });
}

function g9_vektoryKoordinaty(rng) {
  const triples = [[3, 4, 5], [6, 8, 10], [4, 3, 5], [8, 6, 10], [5, 0, 5], [0, 6, 6]];
  const [vx, vy, len] = pick(rng, triples);
  // вектор вдоль оси не рисуем поверх самой оси
  const x1 = vx === 0 ? pick(rng, [-2, -1, 1]) : ri(rng, -2, 1);
  const y1 = vy === 0 ? pick(rng, [-1, 1]) : ri(rng, -1, 1);
  const minus = (n) => (n < 0 ? `(${fmt(n)})` : n);
  const x2 = x1 + vx;
  const y2 = y1 + vy;
  const maxC = Math.max(6, x2 + 1, y2 + 1);
  const draw = (hint) => {
    const { out, map } = coordGrid(-3, maxC, -2, maxC);
    const p1 = map([x1, y1]);
    const p2 = map([x2, y2]);
    let s = out;
    s += arrowLine(p1, p2, hint ? ACCENT : '#0077b6', hint ? 3 : 2.3);
    s += dot(p1[0], p1[1], 3, INK) + dot(p2[0], p2[1], 3, INK);
    s += txt('A', p1[0] - 10, p1[1] - 6, 12, INK, 'end', true);
    s += txt('B', p2[0] + 6, p2[1] - 6, 12, INK, 'start', true);
    if (hint) {
      const mid = map([x2, y1]);
      s += ln(p1[0], p1[1], mid[0], mid[1], ACCENT, 1.4, '4,3');
      s += ln(mid[0], mid[1], p2[0], p2[1], ACCENT, 1.4, '4,3');
    }
    return wrapSvg(s, SVG_W, SVG_H, 'Вектор AB на координатной сетке');
  };
  return makeTask({
    tema: 'vektory-koordinaty',
    uslovie: `Даны точки A(${fmt(x1)}; ${fmt(y1)}) и B(${fmt(x2)}; ${fmt(y2)}). Найдите длину вектора AB.`,
    vopros: 'Длина вектора AB:',
    edinica: '',
    otvet: len,
    otvetText: `${len}`,
    podskazka: 'Найдите разность координат (dx; dy), а затем длину по формуле √(dx² + dy²).',
    reshenie: [
      `Координаты вектора AB: (${x2} − ${minus(x1)}; ${y2} − ${minus(y1)}) = (${vx}; ${vy}).`,
      `|AB| = √(${vx}² + ${vy}²) = √${vx * vx + vy * vy} = ${len}.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'vector_len', x1, y1, x2, y2, vx, vy, len },
  });
}

function g9_pravilnyeMnogougolniki(rng) {
  const n = pick(rng, [5, 6, 8, 9, 10, 12]);
  const angle = round2((180 * (n - 2)) / n);
  const cx = 160;
  const cy = 112;
  const r = 74;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = deg2rad(90 + (360 * i) / n);
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  });
  const draw = (hint) => {
    let s = poly(pts, FILL_FIG, INK, 2);
    s += angleArc(pts[0], pts[1], pts[n - 1], 20, hint ? ACCENT : '#0077b6', hint ? 2.4 : 1.5);
    s += place('?', pts[0], [0, -1], ACCENT);
    if (hint) {
      for (let i = 2; i < n - 1; i++) s += ln(pts[0][0], pts[0][1], pts[i][0], pts[i][1], ACCENT, 1.2, '4,3');
    }
    return wrapSvg(s, SVG_W, SVG_H, `Правильный ${n}-угольник`);
  };
  return makeTask({
    tema: 'pravilnye-mnogougolniki',
    uslovie: `Найдите внутренний угол правильного ${n}-угольника.`,
    vopros: 'Внутренний угол:',
    edinica: '°',
    otvet: angle,
    otvetText: `${fmt(angle)}°`,
    podskazka: 'Разбейте многоугольник диагоналями из одной вершины на треугольники: их будет (n − 2).',
    reshenie: [
      `Сумма углов: 180° · (${n} − 2) = ${180 * (n - 2)}°.`,
      `Один угол: ${180 * (n - 2)}° : ${n} = ${fmt(angle)}°.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'regular_polygon', n, angle },
  });
}

function g9_dlinaOkruzhnostiDugi(rng) {
  const R = ri(rng, 2, 10) * 3;
  const alpha = pick(rng, [60, 90, 120, 180]);
  const koef = round2((R * alpha) / 180); // длина дуги = koef · π
  const cx = 160;
  const cy = 112;
  const r = 72;
  const a1 = 0;
  const a2 = deg2rad(alpha);
  const p1 = [cx + r, cy];
  const p2 = [cx + r * Math.cos(a2), cy - r * Math.sin(a2)];
  const large = alpha > 180 ? 1 : 0;
  const draw = (hint) => {
    let s = circ(cx, cy, r, '#ffffff', MUTED, 1.4);
    s += `<path d="M${p1[0]} ${p1[1]}A${r} ${r} 0 ${large} 0 ${p2[0]} ${p2[1]}" fill="none" stroke="${hint ? ACCENT : '#0077b6'}" stroke-width="3.6"/>`;
    s += ln(cx, cy, p1[0], p1[1], INK, 1.5) + ln(cx, cy, p2[0], p2[1], INK, 1.5);
    s += dot(cx, cy, 3);
    s += txt(`R = ${R}`, cx + r / 2, cy + 19, 15, INK, 'middle', true);
    s += alpha < 180 ? angleArc([cx, cy], p1, p2, 16, INK, 1.4, `${alpha}°`) : txt(`${alpha}°`, cx, cy - 10, 15, INK, 'middle', true);
    return wrapSvg(s, SVG_W, SVG_H, 'Дуга окружности');
  };
  return makeTask({
    tema: 'dlina-okruzhnosti-dugi',
    uslovie: `Найдите длину дуги окружности радиусом ${R} см, соответствующей центральному углу ${alpha}°. В ответ запишите число, которое умножается на π (например, если ответ 4π, впишите 4).`,
    vopros: 'Множитель при π:',
    edinica: 'π см',
    otvet: koef,
    otvetText: `${fmt(koef)}π см`,
    podskazka: 'Длина дуги равна L = (π · R · α) : 180.',
    reshenie: [
      `L = (π · ${R} · ${alpha}) : 180 = ${fmt(koef)}π см.`,
    ],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'arc_len', R, alpha, koef },
  });
}

// ---------- круг, кольцо, сектор ----------

function g9_ploshchadKrugaSektora(rng, seed) {
  const vid = ['r', 'd', 'obr', 'kolco', 'sektor'][Math.floor(seed / 37) % 5];
  const tema = 'ploshchad-kruga-sektora';
  const cx = 160;
  const cy = 100;
  const r = 80;
  const podpis = (s) => txt(s, 160, 212, 15, INK, 'middle', true);
  const obshchee = { tema, vopros: 'Множитель при π:', edinica: 'π см²' };
  const PI = ' В ответ запишите число, которое умножается на π.';

  if (vid === 'r' || vid === 'd' || vid === 'obr') {
    const R = ri(rng, 2, 15);
    const draw = (hint) => {
      let s = circ(cx, cy, r, hint ? FILL_HINT : '#d9edf7', INK, 2);
      if (vid === 'd') {
        s += ln(cx - r, cy, cx + r, cy, hint ? ACCENT : INK, 2) + dot(cx, cy, 3);
        s += txt(`d = ${2 * R}`, cx, cy - 10, 15, INK, 'middle', true);
      } else {
        s += ln(cx, cy, cx + r, cy, hint ? ACCENT : INK, 2) + dot(cx, cy, 3);
        s += txt(vid === 'r' ? `R = ${R}` : '?', cx + r / 2, cy - 10, 15, vid === 'r' ? INK : ACCENT, 'middle', true);
        if (vid === 'obr') s += podpis(`S = ${R * R}π см²`);
      }
      return wrapSvg(s, SVG_W, SVG_H, 'Круг');
    };
    const chto = {
      r: {
        uslovie: `Найдите площадь круга радиусом ${R} см.${PI}`,
        otvet: R * R,
        otvetText: `${R * R}π см²`,
        podskazka: 'Площадь круга равна π, умноженному на квадрат радиуса.',
        reshenie: ['S = π · R².', `S = π · ${R}² = ${R * R}π см².`],
        geom: { kind: 'circle_area', R },
      },
      d: {
        uslovie: `Найдите площадь круга диаметром ${2 * R} см.${PI}`,
        otvet: R * R,
        otvetText: `${R * R}π см²`,
        podskazka: 'В формуле площади стоит радиус, а он вдвое меньше диаметра.',
        reshenie: [`R = d : 2 = ${2 * R} : 2 = ${R} см.`, `S = π · R² = ${R * R}π см².`],
        geom: { kind: 'circle_area_d', d: 2 * R },
      },
      obr: {
        uslovie: `Площадь круга равна ${R * R}π см². Найдите его радиус.`,
        vopros: 'Радиус:',
        edinica: 'см',
        otvet: R,
        otvetText: `${R} см`,
        podskazka: 'Разделите площадь на π и извлеките квадратный корень.',
        reshenie: [`S = π · R², поэтому R² = ${R * R}.`, `R = √${R * R} = ${R} см.`],
        geom: { kind: 'radius_by_area', koef: R * R },
      },
    }[vid];
    return makeTask({ ...obshchee, ...chto, svg: draw(false), svgHint: draw(true) });
  }

  if (vid === 'kolco') {
    const R = ri(rng, 6, 15);
    const m = ri(rng, Math.ceil(R * 0.4), Math.floor(R * 0.75));
    const koef = R * R - m * m;
    const rm = (r * m) / R;
    const draw = (hint) => {
      let s = circ(cx, cy, r, hint ? FILL_HINT : '#d9edf7', INK, 2) + circ(cx, cy, rm, '#ffffff', INK, 2);
      s += ln(cx, cy, cx + r, cy, hint ? ACCENT : INK, 1.8) + ln(cx, cy, cx, cy - rm, hint ? ACCENT : INK, 1.8) + dot(cx, cy, 3);
      s += txt('R', cx + (rm + r) / 2, cy - 7, 15, INK, 'middle', true);
      s += txt('r', cx - 10, cy - rm / 2 + 5, 15, INK, 'middle', true);
      s += podpis(`R = ${R} см, r = ${m} см`);
      return wrapSvg(s, SVG_W, SVG_H, 'Кольцо между двумя окружностями');
    };
    return makeTask({
      ...obshchee,
      uslovie: `Найдите площадь кольца между двумя окружностями с общим центром и радиусами ${R} см и ${m} см.${PI}`,
      otvet: koef,
      otvetText: `${koef}π см²`,
      podskazka: 'Из площади большого круга вычтите площадь малого.',
      reshenie: ['S = π · R² − π · r² = π · (R² − r²).', `S = π · (${R * R} − ${m * m}) = ${koef}π см².`],
      svg: draw(false),
      svgHint: draw(true),
      geom: { kind: 'ring', R, m },
    });
  }

  const R = pick(rng, [6, 12, 18]);
  const alpha = pick(rng, [60, 90, 120, 180]);
  const koef = round2((R * R * alpha) / 360);
  const p1 = [cx + r, cy];
  const p2 = [cx + r * Math.cos(deg2rad(alpha)), cy - r * Math.sin(deg2rad(alpha))];
  const draw = (hint) => {
    let s = circ(cx, cy, r, '#ffffff', INK, 1.5);
    s += `<path d="M${cx} ${cy}L${p1[0]} ${p1[1]}A${r} ${r} 0 0 0 ${p2[0]} ${p2[1]}Z" fill="${hint ? FILL_HINT : '#d9edf7'}" stroke="${hint ? ACCENT : '#0077b6'}" stroke-width="2.2"/>`;
    s += dot(cx, cy, 3);
    s += txt(`R = ${R}`, cx + r / 2, cy + 19, 15, INK, 'middle', true);
    s += alpha < 180 ? angleArc([cx, cy], p1, p2, 16, INK, 1.4, `${alpha}°`) : txt(`${alpha}°`, cx, cy - 10, 15, INK, 'middle', true);
    return wrapSvg(s, SVG_W, SVG_H, 'Круговой сектор');
  };
  return makeTask({
    ...obshchee,
    uslovie: `Найдите площадь кругового сектора радиусом ${R} см с центральным углом ${alpha}°.${PI}`,
    otvet: koef,
    otvetText: `${fmt(koef)}π см²`,
    podskazka: 'Площадь сектора – это доля площади круга: α : 360.',
    reshenie: ['S = π · R² · α : 360.', `S = π · ${R * R} · ${alpha} : 360 = ${fmt(koef)}π см².`],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'sector_area', R, alpha, koef },
  });
}

// ---------- движения по клеткам ----------

function g9_dvizheniePoKletkam(rng, seed) {
  const nomer = Math.floor(seed / 37);
  const vid = ['os', 'centr', 'perenos', 'povorot'][nomer % 4];
  const n = Math.floor(nomer / 4) % 2 ? 2 : 3;
  const imena = ['A', 'B', 'C'].slice(0, n);
  // вершины не на осях и не слишком близко друг к другу, чтобы подписи читались
  const koord = [-3, -2, 2, 3];
  let P;
  do {
    P = imena.map(() => [pick(rng, koord), pick(rng, koord)]);
  } while (
    P.some((p, i) => P.some((q, j) => i < j && Math.hypot(p[0] - q[0], p[1] - q[1]) < 3.9))
    || (n === 3 && Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1])) < 12)
  );
  const i = ri(rng, 0, n - 1);
  const [x, y] = P[i];
  const tochka = ([u, v]) => `(${fmt(u)}; ${fmt(v)})`;
  const os = pick(rng, ['Ox', 'Oy']);
  const dx = pick(rng, [-3, -2, -1, 1, 2, 3]);
  const dy = pick(rng, [-3, -2, -1, 1, 2, 3]);
  const poChasam = rng() < 0.5;

  let deystvie;
  let res;
  let podskazka;
  let pravilo;
  if (vid === 'os') {
    deystvie = `отразили симметрично относительно оси ${os}`;
    res = os === 'Ox' ? [x, -y] : [-x, y];
    podskazka = `При симметрии относительно оси ${os} одна координата сохраняется, а другая меняет знак.`;
    pravilo = `При симметрии относительно оси ${os} меняется знак координаты ${os === 'Ox' ? 'y' : 'x'}.`;
  } else if (vid === 'centr') {
    deystvie = 'отразили симметрично относительно начала координат';
    res = [-x, -y];
    podskazka = 'При центральной симметрии относительно точки O меняются знаки обеих координат.';
    pravilo = 'При симметрии относительно начала координат меняются знаки обеих координат.';
  } else if (vid === 'perenos') {
    deystvie = `перенесли параллельно на вектор (${fmt(dx)}; ${fmt(dy)})`;
    res = [x + dx, y + dy];
    podskazka = 'При параллельном переносе к координатам точки прибавляют координаты вектора.';
    pravilo = `К абсциссе прибавляем ${fmt(dx)}, к ординате прибавляем ${fmt(dy)}.`;
  } else {
    deystvie = `повернули вокруг начала координат на 90° ${poChasam ? 'по часовой стрелке' : 'против часовой стрелки'}`;
    res = poChasam ? [y, -x] : [-y, x];
    podskazka = 'Поверните на клетках отрезок от начала координат до нужной вершины на прямой угол.';
    pravilo = `При таком повороте точка (x; y) переходит в точку ${poChasam ? '(y; −x)' : '(−y; x)'}.`;
  }

  const draw = (hint) => {
    const { out, map } = coordGrid(-6, 6, -6, 6, { padX: 24, padY: 24 });
    const M = P.map(map);
    const cen = centroid(M);
    const O = map([0, 0]);
    let s = out;
    if (hint) {
      if (vid === 'os') {
        const [p, q] = os === 'Ox' ? [map([-6, 0]), map([6, 0])] : [map([0, -6]), map([0, 6])];
        s += ln(p[0], p[1], q[0], q[1], ACCENT, 3);
      } else if (vid === 'centr') {
        s += dot(O[0], O[1], 5, ACCENT);
      } else if (vid === 'perenos') {
        s += arrowLine(O, map([dx, dy]), ACCENT, 2.4);
      } else {
        s += ln(O[0], O[1], M[i][0], M[i][1], ACCENT, 2, '4,3') + dot(O[0], O[1], 4, ACCENT);
      }
    }
    s += n === 3 ? poly(M, 'none', '#0077b6', 2.4) : ln(M[0][0], M[0][1], M[1][0], M[1][1], '#0077b6', 2.4);
    M.forEach((p, j) => { s += dot(p[0], p[1], 3.6, '#0077b6') + vertTxt(imena[j], p, cen); });
    return wrapSvg(s, SVG_W, SVG_H, n === 3 ? 'Треугольник ABC на клетках' : 'Отрезок AB на клетках');
  };
  const figura = n === 3
    ? `Треугольник ABC с вершинами ${imena.map((nm, j) => nm + tochka(P[j])).join(', ')}`
    : `Отрезок AB с концами ${imena.map((nm, j) => nm + tochka(P[j])).join(', ')}`;
  const imya = imena[i];
  return makeTask({
    tema: 'dvizhenie-po-kletkam',
    tip: 'koord',
    uslovie: `${figura} ${deystvie}. Найдите координаты точки ${imya}₁, в которую перешла точка ${imya}. Ответ запишите в виде x; y.`,
    vopros: `Координаты ${imya}₁ (x; y):`,
    edinica: '',
    otvet: `${res[0]};${res[1]}`,
    otvetText: tochka(res),
    podskazka,
    reshenie: [pravilo, `Точка ${imya}${tochka([x, y])} переходит в точку ${imya}₁${tochka(res)}.`],
    svg: draw(false),
    svgHint: draw(true),
    geom: { kind: 'motion', vid, x, y, os, dx, dy, poChasam, res, n },
  });
}

const GENERATORS = {
  7: {
    'otrezki-ugly': g7_otrezkiUgly,
    'smezhnye-vertikalnye': g7_smezhnyeVertikalnye,
    'perimetr-ravnobedr': g7_perimetrRavnobedr,
    'priznaki-ravenstva': g7_priznakiRavenstva,
    parallelnye: g7_parallelnye,
    'summa-uglov': g7_summaUglov,
    'vneshniy-ugol': g7_vneshniyUgol,
    'pryamoug-treug': g7_pryamougTreug,
    'ugol-30': g7_ugol30,
    neravenstvo: g7_neravenstvo,
  },
  8: {
    parallelogramm: g8_parallelogramm,
    'pryamougolnik-romb-kvadrat': g8_pryamougolnikRombKvadrat,
    trapeciya: g8_trapeciya,
    ploshchadi: g8_ploshchadi,
    pifagor: g8_pifagor,
    podobie: g8_podobie,
    'srednyaya-liniya': g8_srednyayaLiniya,
    'trig-ostryy': g8_trigOstryy,
    kasatelnaya: g8_kasatelnaya,
    'vpisannye-ugly': g8_vpisannyeUgly,
  },
  9: {
    'teorema-sinusov': g9_teoremaSinusov,
    'teorema-kosinusov': g9_teoremaKosinusov,
    'reshenie-treugolnikov': g9_reshenieTreugolnikov,
    'vektory-koordinaty': g9_vektoryKoordinaty,
    'pravilnye-mnogougolniki': g9_pravilnyeMnogougolniki,
    'dlina-okruzhnosti-dugi': g9_dlinaOkruzhnostiDugi,
    'ploshchad-kruga-sektora': g9_ploshchadKrugaSektora,
    'dvizhenie-po-kletkam': g9_dvizheniePoKletkam,
  },
};

const nerazryvno = (s) => s.replace(/(\d) (см)/g, '$1\u00a0$2').replace(/ = /g, '\u00a0=\u00a0');

export function generirovat(klass, tema, seed = 101) {
  const k = Number(klass) || 7;
  const gr = GENERATORS[k] || GENERATORS[7];
  const fn = gr[tema] || Object.values(gr)[0];
  const rng = makeRng(seed);
  const t = fn(rng, Math.abs(Math.trunc(Number(seed) || 0)));
  const meta = (TEMY[k] || TEMY[7]).find((x) => x.id === t.tema);
  return {
    id: `g${k}-${t.tema}-${seed}`,
    klass: k,
    temaNazv: meta ? meta.nazv : t.tema,
    seed,
    ...t,
    uslovie: nerazryvno(t.uslovie),
    otvetText: nerazryvno(t.otvetText),
    reshenie: t.reshenie.map(nerazryvno),
  };
}

export function spisokTem(klass) {
  return TEMY[Number(klass)] || TEMY[7];
}

export function sobratNabor(klass, tema, kol = 6, seed0 = 101) {
  const out = [];
  const bylo = new Set();
  for (let i = 0; out.length < kol && i < 400; i++) {
    const z = generirovat(klass, tema, seed0 + i * 37);
    const klyuch = `${z.uslovie}|${z.otvetText}`;
    if (!bylo.has(klyuch)) {
      bylo.add(klyuch);
      out.push(z);
    }
  }
  return out;
}

// Четырёхугольники: расчёт углов, площадей, определение вида по свойствам, точные SVG-чертежи.
import { chislo, chislom, esc, okrugl } from './schet.js';

const RAD = Math.PI / 180;
const EPS = 1e-6;

/** Число по-русски: точное до 2 знаков после запятой. */
export const ch = (n) => {
  const r = Math.round(n * 100) / 100;
  return String(Object.is(r, -0) ? 0 : r).replace('.', ',').replace('-', '−');
};
export const tochno = (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-5;
export const rav = (n) => (tochno(n) ? '=' : '≈');
export const gr = (n) => `${ch(n)}°`;

export const UGOL_VIDY = {
  obshchiy: { n: 'Произвольный (три угла)', polya: [['∠A, °', '70'], ['∠B, °', '110'], ['∠C, °', '80']] },
  parallelogramm: { n: 'Параллелограмм (один угол)', polya: [['∠A, °', '60']] },
  romb: { n: 'Ромб (один угол)', polya: [['∠A, °', '50']] },
  rb_trap: { n: 'Равнобедренная трапеция (один угол)', polya: [['∠A, °', '65']] },
  pr_trap: { n: 'Прямоугольная трапеция (один угол)', polya: [['∠A, °', '60']] },
  vpisannyy: { n: 'Вписанный (∠A и ∠B)', polya: [['∠A, °', '75'], ['∠B, °', '105']] },
};

export const PLOSHCHAD_VIDY = {
  diag: { n: 'По диагоналям и углу между ними', polya: [['d₁', '10'], ['d₂', '8'], ['Угол φ, °', '30']] },
  romb: { n: 'Ромб по двум диагоналям', polya: [['d₁', '12'], ['d₂', '16']] },
  par: { n: 'Параллелограмм по стороне и высоте', polya: [['Сторона a', '12'], ['Высота h', '5']] },
  trap: { n: 'Трапеция по основаниям и высоте', polya: [['Основание a', '14'], ['Основание b', '8'], ['Высота h', '5']] },
  brahm: { n: 'Вписанный по четырём сторонам (Брахмагупта)', polya: [['a', '5'], ['b', '6'], ['c', '7'], ['d', '8']] },
};

export const SVOYSTVA = [
  ['dvePary', 'Две пары параллельных сторон'],
  ['vseRavny', 'Все стороны равны'],
  ['pryamoyUgol', 'Есть прямой угол'],
  ['diagRavny', 'Диагонали равны'],
  ['diagPerp', 'Диагонали перпендикулярны'],
];

const pars = (raw) => {
  const f = chislo(String(raw ?? '').replace(/°/g, ''));
  return f ? chislom(f) : NaN;
};

/** Построение координат вершин [A, B, C, D] в математической системе (y вверх), стоящих на нижней стороне AD. */
export function tochkiFig(vid, p = {}) {
  if (vid === 'kvadrat') {
    const a = p.a || 6;
    return [[0, 0], [0, a], [a, a], [a, 0]];
  }
  if (vid === 'pryamougolnik') {
    const a = p.a || 9;
    const b = p.b || 5;
    return [[0, 0], [0, b], [a, b], [a, 0]];
  }
  if (vid === 'romb') {
    const d1 = p.d1 || 10;
    const d2 = p.d2 || 6;
    const A = p.A || (2 * Math.atan2(d2, d1)) / RAD;
    const a = Math.hypot(d1 / 2, d2 / 2);
    const dx = a * Math.cos(A * RAD);
    const dy = a * Math.sin(A * RAD);
    return [[0, 0], [dx, dy], [dx + a, dy], [a, 0]];
  }
  if (vid === 'parallelogramm') {
    const a = p.a || 10;
    const b = p.b || 6;
    const A = Math.min(160, Math.max(20, p.A || 60));
    const h = p.h;
    const dy = h ? h : b * Math.sin(A * RAD);
    const dx = h ? dy / Math.tan(A * RAD) : b * Math.cos(A * RAD);
    return [[0, 0], [dx, dy], [dx + a, dy], [a, 0]];
  }
  if (vid === 'rb_trap') {
    const a = p.a || 12;
    const b = p.b || 6;
    const A = Math.min(85, Math.max(25, p.A <= 90 ? p.A : 180 - p.A || 65));
    const h = p.h || Math.min(6, Math.max(2.5, ((a - b) / 2) * Math.tan(A * RAD)));
    const dx = h / Math.tan(A * RAD);
    const top = Math.max(1.5, a - 2 * dx);
    const realDx = (a - top) / 2;
    return [[0, 0], [realDx, h], [realDx + top, h], [a, 0]];
  }
  if (vid === 'pr_trap') {
    const a = p.a || 10;
    const b = p.b || 6;
    const A = Math.min(85, Math.max(25, p.A <= 90 ? p.A : 180 - p.A || 60));
    const h = p.h || Math.min(6, Math.max(2.5, (a - b) * Math.tan(A * RAD)));
    const top = Math.max(2, a - h / Math.tan(A * RAD));
    return [[0, 0], [0, h], [top, h], [a, 0]];
  }
  if (vid === 'trap') {
    const a = p.a || 12;
    const b = p.b || 7;
    const h = p.h || 5;
    const off = p.off ?? (a - b) * 0.35;
    return [[0, 0], [off, h], [off + b, h], [a, 0]];
  }
  if (vid === 'deltoid') {
    // Дельтоид на нижней горизонтальной стороне не бывает с вертикальной осью, поставим симметрично для схемы
    return [[0, 0], [5, 3.2], [2.5, 6.4], [-2.5, 3.2]].map(([x, y]) => [x + 2.5, y]);
  }
  if (vid === 'vpisannyy') {
    // Вписанный четырёхугольник с нижней стороной AD горизонтально
    const R = 5;
    const a1 = 215 * RAD;
    const a2 = 135 * RAD;
    const a3 = 52 * RAD;
    const a4 = -35 * RAD;
    const pts = [a1, a2, a3, a4].map((t) => [R * Math.cos(t), R * Math.sin(t)]);
    const minY = Math.min(pts[0][1], pts[3][1]);
    return pts.map(([x, y]) => [x + R, y - minY]);
  }
  // Произвольный четырёхугольник: стоит на горизонтальной стороне AD
  const A = [0, 0];
  const D = [10, 0];
  const angA = p.A ? Math.min(130, Math.max(35, p.A)) : 70;
  const angD = p.D ? Math.min(130, Math.max(35, p.D)) : 80;
  const bLen = p.b || 5.4;
  const cLen = p.c || 5.8;
  const B = [bLen * Math.cos(angA * RAD), bLen * Math.sin(angA * RAD)];
  const C = [D[0] - cLen * Math.cos(angD * RAD), cLen * Math.sin(angD * RAD)];
  return [A, B, C, D];
}

/** Расчёт углов четырёхугольника. */
export function reshitUgol(vid, inputs) {
  if (!UGOL_VIDY[vid]) return { oshibka: 'Выберите вид четырёхугольника.' };

  if (vid === 'obshchiy') {
    const [a, b, c] = inputs.map(pars);
    if ([a, b, c].some((x) => !Number.isFinite(x))) {
      return { oshibka: 'Впишите три угла числами, дробную часть – через запятую.' };
    }
    if ([a, b, c].some((x) => x <= 0 || x >= 180)) {
      return { oshibka: 'В выпуклом четырёхугольнике каждый угол больше 0° и меньше 180°.' };
    }
    const sum = a + b + c;
    if (sum >= 360 || 360 - sum >= 180) {
      return { oshibka: `Сумма трёх углов ${gr(sum)}. Четвёртый угол ${gr(360 - sum)} не подходит для выпуклого четырёхугольника.` };
    }
    const d = 360 - sum;
    return {
      vidNazv: 'Произвольный четырёхугольник',
      angles: [a, b, c, d],
      itog: `∠D ${rav(d)} ${gr(d)}`,
      shagi: [
        'Сумма углов любого четырёхугольника равна 360°.',
        `∠A + ∠B + ∠C = ${gr(a)} + ${gr(b)} + ${gr(c)} ${rav(sum)} ${gr(sum)}.`,
        `∠D = 360° − ${gr(sum)} ${rav(d)} ${gr(d)}.`,
      ],
      risunok: {
        pts: tochkiFig('obshchiy', { A: a, D: d }),
        podUgly: [gr(a), gr(b), gr(c), `${gr(d)}`],
        diag: false,
        vys: false,
      },
    };
  }

  if (vid === 'parallelogramm' || vid === 'romb') {
    const a = pars(inputs[0]);
    if (!Number.isFinite(a) || a <= 0 || a >= 180) {
      return { oshibka: 'Впишите угол от 0° до 180° (не включая концы).' };
    }
    const b = 180 - a;
    const isRomb = vid === 'romb';
    const nazv = isRomb ? 'Ромб' : 'Параллелограмм';
    const figVid = Math.abs(a - 90) < EPS ? (isRomb ? 'kvadrat' : 'pryamougolnik') : vid;
    return {
      vidNazv: Math.abs(a - 90) < EPS ? (isRomb ? 'Квадрат (ромб с прямым углом)' : 'Прямоугольник') : nazv,
      angles: [a, b, a, b],
      itog: `∠A = ∠C ${rav(a)} ${gr(a)}; ∠B = ∠D ${rav(b)} ${gr(b)}`,
      shagi: [
        `В ${isRomb ? 'ромбе' : 'параллелограмме'} противоположные углы равны.`,
        `∠C = ∠A ${rav(a)} ${gr(a)}.`,
        `Соседние углы в сумме дают 180°: ∠B = 180° − ${gr(a)} ${rav(b)} ${gr(b)}.`,
        `∠D = ∠B ${rav(b)} ${gr(b)}.`,
      ],
      risunok: {
        pts: tochkiFig(figVid, { A: a, a: 10, b: 6, d1: 10, d2: 10 * Math.tan((a / 2) * RAD) }),
        podUgly: [gr(a), gr(b), gr(a), gr(b)],
        diag: false,
        vys: false,
        equalSides: isRomb,
      },
    };
  }

  if (vid === 'rb_trap') {
    const a = pars(inputs[0]);
    if (!Number.isFinite(a) || a <= 0 || a >= 180) {
      return { oshibka: 'Впишите угол трапеции от 0° до 180°.' };
    }
    if (Math.abs(a - 90) < EPS) {
      return { oshibka: 'При угле 90° равнобедренная трапеция превращается в прямоугольник.' };
    }
    const ostryy = Math.min(a, 180 - a);
    const tupoy = 180 - ostryy;
    return {
      vidNazv: 'Равнобедренная трапеция',
      angles: [ostryy, tupoy, tupoy, ostryy],
      itog: `∠A = ∠D ${rav(ostryy)} ${gr(ostryy)}; ∠B = ∠C ${rav(tupoy)} ${gr(tupoy)}`,
      shagi: [
        'В равнобедренной трапеции углы при каждом основании равны.',
        `Сумма углов при боковой стороне равна 180°: 180° − ${gr(a)} ${rav(180 - a)} ${gr(180 - a)}.`,
        `Острые углы при большем основании: по ${gr(ostryy)}.`,
        `Тупые углы при меньшем основании: по ${gr(tupoy)}.`,
      ],
      risunok: {
        pts: tochkiFig('rb_trap', { a: 12, b: 6, A: ostryy }),
        podUgly: [gr(ostryy), gr(tupoy), gr(tupoy), gr(ostryy)],
        diag: false,
        vys: false,
      },
    };
  }

  if (vid === 'pr_trap') {
    const a = pars(inputs[0]);
    if (!Number.isFinite(a) || a <= 0 || a >= 180) {
      return { oshibka: 'Впишите непрямой угол трапеции от 0° до 180°.' };
    }
    if (Math.abs(a - 90) < EPS) {
      return { oshibka: 'Два угла уже прямые. Впишите третий угол – острый или тупой (не 90°).' };
    }
    const ostryy = Math.min(a, 180 - a);
    const tupoy = 180 - ostryy;
    return {
      vidNazv: 'Прямоугольная трапеция',
      angles: [90, 90, tupoy, ostryy],
      itog: `∠A = ∠B = 90°; ∠C ${rav(tupoy)} ${gr(tupoy)}; ∠D ${rav(ostryy)} ${gr(ostryy)}`,
      shagi: [
        'У прямоугольной трапеции два угла при одной боковой стороне прямые: ∠A = ∠B = 90°.',
        'Сумма углов при другой боковой стороне тоже 180°.',
        `Неизвестный угол: 180° − ${gr(a)} ${rav(180 - a)} ${gr(180 - a)}.`,
        `Итого: 90°, 90°, ${gr(tupoy)} и ${gr(ostryy)}.`,
      ],
      risunok: {
        pts: tochkiFig('pr_trap', { a: 10, b: 6, A: ostryy }),
        podUgly: ['90°', '90°', gr(tupoy), gr(ostryy)],
        pryamye: [0, 1],
      },
    };
  }

  // vpisannyy
  const a = pars(inputs[0]);
  const bRaw = String(inputs[1] ?? '').trim();
  if (!Number.isFinite(a) || a <= 0 || a >= 180) {
    return { oshibka: 'Впишите угол A от 0° до 180°.' };
  }
  const c = 180 - a;
  if (!bRaw) {
    return {
      vidNazv: 'Вписанный четырёхугольник',
      angles: [a, null, c, null],
      itog: `∠C ${rav(c)} ${gr(c)} (и ∠B + ∠D = 180°)`,
      shagi: [
        'Во вписанном четырёхугольнике сумма противоположных углов равна 180°.',
        `∠C = 180° − ∠A = 180° − ${gr(a)} ${rav(c)} ${gr(c)}.`,
        'Чтобы найти ∠B и ∠D, впишите соседний угол ∠B.',
      ],
      risunok: {
        pts: tochkiFig('vpisannyy'),
        podUgly: [gr(a), '?', gr(c), '?'],
        okruzhnost: true,
      },
    };
  }
  const b = pars(bRaw);
  if (!Number.isFinite(b) || b <= 0 || b >= 180) {
    return { oshibka: 'Впишите угол B от 0° до 180° или оставьте поле пустым.' };
  }
  const d = 180 - b;
  return {
    vidNazv: 'Вписанный четырёхугольник',
    angles: [a, b, c, d],
    itog: `∠C ${rav(c)} ${gr(c)}; ∠D ${rav(d)} ${gr(d)}`,
    shagi: [
      'Во вписанном четырёхугольнике сумма противоположных углов равна 180°.',
      `∠C = 180° − ∠A = 180° − ${gr(a)} ${rav(c)} ${gr(c)}.`,
      `∠D = 180° − ∠B = 180° − ${gr(b)} ${rav(d)} ${gr(d)}.`,
      `Проверка: ${gr(a)} + ${gr(b)} + ${gr(c)} + ${gr(d)} = 360°.`,
    ],
    risunok: {
      pts: tochkiFig('vpisannyy'),
      podUgly: [gr(a), gr(b), gr(c), gr(d)],
      okruzhnost: true,
    },
  };
}

/** Расчёт площади четырёхугольника. */
export function reshitPloshchad(vid, inputs) {
  if (!PLOSHCHAD_VIDY[vid]) return { oshibka: 'Выберите способ расчёта площади.' };
  const vals = inputs.map(pars);
  if (vals.some((x) => !Number.isFinite(x))) {
    return { oshibka: 'Впишите все числа. Дробную часть пишите через запятую.' };
  }

  if (vid === 'diag') {
    const [d1, d2, phi] = vals;
    if (d1 <= 0 || d2 <= 0) return { oshibka: 'Диагонали должны быть больше нуля.' };
    if (phi <= 0 || phi >= 180) return { oshibka: 'Угол между диагоналями должен быть больше 0° и меньше 180°.' };
    const sinPhi = Math.sin(phi * RAD);
    const S = (d1 * d2 * sinPhi) / 2;
    const exact = Math.abs(phi - 90) < EPS || Math.abs(phi - 30) < EPS || Math.abs(phi - 150) < EPS;
    const isT = exact && tochno(S);
    return {
      S,
      okrugleno: !isT,
      slovom: ch(S),
      itog: `S ${isT ? '=' : '≈'} ${ch(S)}`,
      shagi: [
        'Формула: S = d₁ · d₂ · sin φ : 2.',
        `sin ${gr(phi)} ${exact ? '=' : '≈'} ${String(Math.round(sinPhi * 1000) / 1000).replace('.', ',')}.`,
        `S = ${ch(d1)} · ${ch(d2)} · ${String(Math.round(sinPhi * 1000) / 1000).replace('.', ',')} : 2 ${isT ? '=' : '≈'} ${ch(S)}.`,
      ],
      risunok: {
        pts: [
          [-d1 / 2, 0],
          [-(d2 / 2) * Math.cos(phi * RAD), (d2 / 2) * Math.sin(phi * RAD)],
          [d1 / 2, 0],
          [(d2 / 2) * Math.cos(phi * RAD), -(d2 / 2) * Math.sin(phi * RAD)],
        ],
        diag: true,
        podDiag: [`d₁=${ch(d1)}`, `d₂=${ch(d2)}`],
        podUgolDiag: gr(phi),
      },
    };
  }

  if (vid === 'romb') {
    const [d1, d2] = vals;
    if (d1 <= 0 || d2 <= 0) return { oshibka: 'Обе диагонали должны быть больше нуля.' };
    const S = (d1 * d2) / 2;
    const isT = tochno(S);
    return {
      S,
      okrugleno: !isT,
      slovom: ch(S),
      itog: `S ${isT ? '=' : '≈'} ${ch(S)}`,
      shagi: [
        'В ромбе диагонали перпендикулярны: S = d₁ · d₂ : 2.',
        `S = ${ch(d1)} · ${ch(d2)} : 2 ${isT ? '=' : '≈'} ${ch(S)}.`,
      ],
      risunok: {
        pts: tochkiFig('romb', { d1, d2 }),
        diag: true,
        podDiag: [`d₁=${ch(d1)}`, `d₂=${ch(d2)}`],
        pryamoyDiag: true,
      },
    };
  }

  if (vid === 'par') {
    const [a, h] = vals;
    if (a <= 0 || h <= 0) return { oshibka: 'Сторона и высота должны быть больше нуля.' };
    const S = a * h;
    const isT = tochno(S);
    return {
      S,
      okrugleno: !isT,
      slovom: ch(S),
      itog: `S ${isT ? '=' : '≈'} ${ch(S)}`,
      shagi: [
        'Формула: S = a · h.',
        `S = ${ch(a)} · ${ch(h)} ${isT ? '=' : '≈'} ${ch(S)}.`,
      ],
      risunok: {
        pts: tochkiFig('parallelogramm', { a, h, A: 65 }),
        vys: true,
        podStorony: [ch(a), '', '', ''],
        podH: ch(h),
      },
    };
  }

  if (vid === 'trap') {
    const [a, b, h] = vals;
    if (a <= 0 || b <= 0 || h <= 0) return { oshibka: 'Основания и высота должны быть больше нуля.' };
    const S = ((a + b) * h) / 2;
    const isT = tochno(S);
    return {
      S,
      okrugleno: !isT,
      slovom: ch(S),
      itog: `S ${isT ? '=' : '≈'} ${ch(S)}`,
      shagi: [
        'Формула: S = (a + b) · h : 2.',
        `S = (${ch(a)} + ${ch(b)}) · ${ch(h)} : 2 = ${ch(a + b)} · ${ch(h)} : 2 ${isT ? '=' : '≈'} ${ch(S)}.`,
      ],
      risunok: {
        pts: tochkiFig('trap', { a: Math.max(a, b), b: Math.min(a, b), h }),
        vys: true,
        podStorony: [ch(Math.max(a, b)), '', ch(Math.min(a, b)), ''],
        podH: ch(h),
      },
    };
  }

  // brahm
  const [a, b, c, d] = vals;
  if ([a, b, c, d].some((x) => x <= 0)) return { oshibka: 'Все четыре стороны должны быть больше нуля.' };
  const p = (a + b + c + d) / 2;
  const prod = (p - a) * (p - b) * (p - c) * (p - d);
  if (prod <= 0) {
    return { oshibka: 'Такого четырёхугольника нет: одна сторона не меньше суммы трёх остальных.' };
  }
  const S = Math.sqrt(prod);
  const isT = tochno(S);
  return {
    S,
    okrugleno: !isT,
    slovom: ch(S),
    itog: `S ${isT ? '=' : '≈'} ${ch(S)}`,
    shagi: [
      `Полупериметр: p = (${ch(a)} + ${ch(b)} + ${ch(c)} + ${ch(d)}) : 2 ${rav(p)} ${ch(p)}.`,
      `Разности: ${ch(p - a)}; ${ch(p - b)}; ${ch(p - c)}; ${ch(p - d)}.`,
      `Формула Брахмагупты: S = √(${ch(p - a)} · ${ch(p - b)} · ${ch(p - c)} · ${ch(p - d)}) = √${ch(prod)} ${isT ? '=' : '≈'} ${ch(S)}.`,
    ],
    risunok: {
      pts: tochkiFig('vpisannyy'),
      podStorony: [ch(a), ch(b), ch(c), ch(d)],
      okruzhnost: true,
    },
  };
}

/** Определение самого точного вида четырёхугольника по отмеченным свойствам. */
export function opredelitVid(s = {}) {
  const { dvePary = false, vseRavny = false, pryamoyUgol = false, diagRavny = false, diagPerp = false } = s;

  // Проверяем признаки квадрата
  const kvadrat =
    (vseRavny && pryamoyUgol) ||
    (vseRavny && diagRavny) ||
    (dvePary && pryamoyUgol && diagPerp) ||
    (dvePary && diagRavny && diagPerp);

  if (kvadrat) {
    const why = [];
    if (vseRavny && pryamoyUgol) why.push('все стороны равны и есть прямой угол');
    if (vseRavny && diagRavny) why.push('все стороны равны (это ромб) и диагонали равны');
    if (dvePary && pryamoyUgol && diagPerp) why.push('это параллелограмм с прямым углом (прямоугольник) и перпендикулярными диагоналями');
    if (dvePary && diagRavny && diagPerp) why.push('в параллелограмме диагонали равны и перпендикулярны');
    return {
      nazv: 'Квадрат',
      poyasnenie: `Самый точный вид – квадрат: ${why.join('; ')}. Квадрат одновременно является и ромбом, и прямоугольником, и параллелограммом.`,
      vidFigury: 'kvadrat',
      risunok: { pts: tochkiFig('kvadrat'), diag: true, pryamoyDiag: true, pryamye: [0, 1, 2, 3], equalSides: true },
    };
  }

  // Прямоугольник
  if (dvePary && (pryamoyUgol || diagRavny)) {
    const why = pryamoyUgol
      ? 'две пары параллельных сторон (параллелограмм) и есть прямой угол – значит, все углы прямые'
      : 'в параллелограмме диагонали равны – это признак прямоугольника';
    return {
      nazv: 'Прямоугольник',
      poyasnenie: `Самый точный вид – прямоугольник: ${why}. Если ещё и все стороны равны, получится квадрат.`,
      vidFigury: 'pryamougolnik',
      risunok: { pts: tochkiFig('pryamougolnik'), diag: true, pryamye: [0, 1, 2, 3] },
    };
  }

  // Ромб
  if (vseRavny || (dvePary && diagPerp)) {
    const why = vseRavny
      ? 'все четыре стороны равны – это определение ромба'
      : 'две пары параллельных сторон (параллелограмм) и перпендикулярные диагонали – признак ромба';
    return {
      nazv: 'Ромб',
      poyasnenie: `Самый точный вид – ромб: ${why}. Если добавить прямой угол или равные диагонали, получится квадрат.`,
      vidFigury: 'romb',
      risunok: { pts: tochkiFig('romb', { d1: 10, d2: 6 }), diag: true, pryamoyDiag: true, equalSides: true },
    };
  }

  // Параллелограмм
  if (dvePary) {
    return {
      nazv: 'Параллелограмм',
      poyasnenie: 'Две пары параллельных сторон – это определение параллелограмма. Отметьте прямой угол, равные стороны или особые диагонали, чтобы уточнить вид.',
      vidFigury: 'parallelogramm',
      risunok: { pts: tochkiFig('parallelogramm', { a: 10, b: 6, A: 65 }), diag: true },
    };
  }

  // Без двух пар параллельных сторон
  if (pryamoyUgol && diagRavny && diagPerp) {
    return {
      nazv: 'Произвольный (недостаточно признаков)',
      poyasnenie: 'Отмеченные свойства подходят, например, к квадрату, но без параллельности сторон и равенства сторон четырёхугольник может быть и не квадратом (например, равнобедренная трапеция с перпендикулярными диагоналями имеет равные и перпендикулярные диагонали).',
      vidFigury: 'obshchiy',
      risunok: { pts: tochkiFig('obshchiy'), diag: true, pryamoyDiag: true },
    };
  }
  if (diagRavny && diagPerp) {
    return {
      nazv: 'Ортодиагональный с равными диагоналями',
      poyasnenie: 'Без параллельности сторон это может быть равнобедренная трапеция с перпендикулярными диагоналями или произвольный выпуклый четырёхугольник. Для квадрата нужно отметить ещё параллельность или равенство сторон.',
      vidFigury: 'rb_trap',
      risunok: { pts: tochkiFig('rb_trap', { a: 10, b: 4, A: 70 }), diag: true, pryamoyDiag: true },
    };
  }
  if (diagRavny) {
    return {
      nazv: 'Недостаточно данных (например, равнобедренная трапеция)',
      poyasnenie: 'Равные диагонали бывают и у прямоугольника, и у равнобедренной трапеции, и у некоторых произвольных четырёхугольников.',
      vidFigury: 'rb_trap',
      risunok: { pts: tochkiFig('rb_trap', { a: 12, b: 6, A: 65 }), diag: true },
    };
  }
  if (diagPerp) {
    return {
      nazv: 'Недостаточно данных (например, дельтоид)',
      poyasnenie: 'Перпендикулярные диагонали бывают у ромба, квадрата, дельтоида и многих других четырёхугольников.',
      vidFigury: 'deltoid',
      risunok: { pts: tochkiFig('deltoid'), diag: true, pryamoyDiag: true },
    };
  }
  if (pryamoyUgol) {
    return {
      nazv: 'Недостаточно данных (есть прямой угол)',
      poyasnenie: 'Один прямой угол может быть и у прямоугольной трапеции, и у произвольного четырёхугольника.',
      vidFigury: 'pr_trap',
      risunok: { pts: tochkiFig('pr_trap', { a: 10, b: 6, A: 60 }), pryamye: [0, 1] },
    };
  }

  return {
    nazv: 'Произвольный четырёхугольник',
    poyasnenie: 'Ни одно особое свойство не отмечено. Известно только, что у фигуры 4 стороны, 4 вершины и сумма углов 360°.',
    vidFigury: 'obshchiy',
    risunok: { pts: tochkiFig('obshchiy'), diag: false },
  };
}

/** Отрисовка четырёхугольника в SVG (ширина 300, высота 190). Подписи строго снаружи, не пересекаются с линиями. */
export function svgFigur(ris, o = {}) {
  const W = o.w || 300;
  const H = o.h || 190;
  const PAD = o.pad || 30;
  const pts = ris.pts || tochkiFig('obshchiy');

  // Подсчёт габаритов с учётом окружности (если вписанный)
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  let minX = Math.min(...xs);
  let maxX = Math.max(...xs);
  let minY = Math.min(...ys);
  let maxY = Math.max(...ys);

  let circ = null;
  if (ris.okruzhnost) {
    // Центр описанной окружности через первые 3 точки
    const [x1, y1] = pts[0];
    const [x2, y2] = pts[1];
    const [x3, y3] = pts[2];
    const D = 2 * (x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2));
    if (Math.abs(D) > 1e-6) {
      const ux = ((x1 * x1 + y1 * y1) * (y2 - y3) + (x2 * x2 + y2 * y2) * (y3 - y1) + (x3 * x3 + y3 * y3) * (y1 - y2)) / D;
      const uy = ((x1 * x1 + y1 * y1) * (x3 - x2) + (x2 * x2 + y2 * y2) * (x1 - x3) + (x3 * x3 + y3 * y3) * (x2 - x1)) / D;
      const R = Math.hypot(x1 - ux, y1 - uy);
      circ = { cx: ux, cy: uy, r: R };
      minX = Math.min(minX, ux - R);
      maxX = Math.max(maxX, ux + R);
      minY = Math.min(minY, uy - R);
      maxY = Math.max(maxY, uy + R);
    }
  }

  const spanX = Math.max(1e-3, maxX - minX);
  const spanY = Math.max(1e-3, maxY - minY);
  const k = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
  const P = ([x, y]) => [
    W / 2 + (x - (minX + maxX) / 2) * k,
    H / 2 - (y - (minY + maxY) / 2) * k,
  ];

  const Q = pts.map(P);
  const cx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4;
  const cy = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4;
  const f = (n) => n.toFixed(1);

  const parts = [];
  if (circ) {
    const [ox, oy] = P([circ.cx, circ.cy]);
    parts.push(`<circle cx="${f(ox)}" cy="${f(oy)}" r="${f(circ.r * k)}" fill="none" stroke="#1565c0" stroke-width="1.6" stroke-dasharray="5 3"/>`);
  }

  // Заливка и контур
  parts.push(`<polygon points="${Q.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" fill="${ris.fill || '#fff3c9'}" stroke="#121212" stroke-width="2.2" stroke-linejoin="round"/>`);

  // Прямые углы в вершинах
  for (const idx of ris.pryamye || []) {
    const p = Q[idx];
    const prev = Q[(idx + 3) % 4];
    const next = Q[(idx + 1) % 4];
    const u1 = [prev[0] - p[0], prev[1] - p[1]];
    const u2 = [next[0] - p[0], next[1] - p[1]];
    const l1 = Math.hypot(...u1) || 1;
    const l2 = Math.hypot(...u2) || 1;
    const s = 10;
    const e1 = [(u1[0] / l1) * s, (u1[1] / l1) * s];
    const e2 = [(u2[0] / l2) * s, (u2[1] / l2) * s];
    parts.push(`<path d="M${f(p[0] + e1[0])} ${f(p[1] + e1[1])}L${f(p[0] + e1[0] + e2[0])} ${f(p[1] + e1[1] + e2[1])}L${f(p[0] + e2[0])} ${f(p[1] + e2[1])}" fill="none" stroke="#b30062" stroke-width="1.5"/>`);
  }

  // Высота (пунктир из B на прямую AD)
  if (ris.vys) {
    const [ax, ay] = Q[0];
    const [bx, by] = Q[1];
    const [dx, dy] = Q[3];
    const ux = dx - ax;
    const uy = dy - ay;
    const t = ((bx - ax) * ux + (by - ay) * uy) / (ux * ux + uy * uy || 1);
    const hx = ax + t * ux;
    const hy = ay + t * uy;
    if (t < 0 || t > 1) {
      parts.push(`<line x1="${f(t < 0 ? ax : dx)}" y1="${f(t < 0 ? ay : dy)}" x2="${f(hx)}" y2="${f(hy)}" stroke="#555" stroke-width="1.3" stroke-dasharray="4 3"/>`);
    }
    parts.push(`<line x1="${f(bx)}" y1="${f(by)}" x2="${f(hx)}" y2="${f(hy)}" stroke="#b30062" stroke-width="1.8" stroke-dasharray="5 3"/>`);
    const side = hx < (ax + dx) / 2 ? 1 : -1;
    parts.push(`<path d="M${f(hx + side * 8)} ${f(hy)}V${f(hy - 8)}H${f(hx)}" fill="none" stroke="#b30062" stroke-width="1.3"/>`);
    if (ris.podH) {
      parts.push(`<text x="${f(hx + side * 12)}" y="${f((by + hy) / 2 + 4)}" font-size="13" font-weight="700" fill="#b30062" text-anchor="${side > 0 ? 'start' : 'end'}">h=${esc(ris.podH)}</text>`);
    }
  }

  // Диагонали
  if (ris.diag) {
    parts.push(`<line x1="${f(Q[0][0])}" y1="${f(Q[0][1])}" x2="${f(Q[2][0])}" y2="${f(Q[2][1])}" stroke="#1565c0" stroke-width="1.6" stroke-dasharray="5 3"/>`);
    parts.push(`<line x1="${f(Q[1][0])}" y1="${f(Q[1][1])}" x2="${f(Q[3][0])}" y2="${f(Q[3][1])}" stroke="#1565c0" stroke-width="1.6" stroke-dasharray="5 3"/>`);
  }

  // Штрихи равных сторон
  if (ris.equalSides) {
    for (let i = 0; i < 4; i++) {
      const p1 = Q[i];
      const p2 = Q[(i + 1) % 4];
      const mx = (p1[0] + p2[0]) / 2;
      const my = (p1[1] + p2[1]) / 2;
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = (-dy / l) * 5;
      const ny = (dx / l) * 5;
      parts.push(`<line x1="${f(mx - nx)}" y1="${f(my - ny)}" x2="${f(mx + nx)}" y2="${f(my + ny)}" stroke="#b30062" stroke-width="1.8"/>`);
    }
  }

  // Подписи сторон (снаружи от стороны)
  if (ris.podStorony) {
    // Порядок сторон: AD (0-3), CD (2-3), BC (1-2), AB (0-1)
    const pairs = [[0, 3], [2, 3], [1, 2], [0, 1]];
    ris.podStorony.forEach((lbl, idx) => {
      if (!lbl) return;
      const [i, j] = pairs[idx];
      const p1 = Q[i];
      const p2 = Q[j];
      const mx = (p1[0] + p2[0]) / 2;
      const my = (p1[1] + p2[1]) / 2;
      let nx = p2[1] - p1[1];
      let ny = p1[0] - p2[0];
      const l = Math.hypot(nx, ny) || 1;
      nx /= l;
      ny /= l;
      if ((mx - cx) * nx + (my - cy) * ny < 0) {
        nx = -nx;
        ny = -ny;
      }
      const dist = 14;
      const lx = mx + nx * dist;
      const ly = my + ny * dist + 4;
      parts.push(`<text x="${f(lx)}" y="${f(ly)}" font-size="13" font-weight="700" fill="#1565c0" text-anchor="middle">${esc(lbl)}</text>`);
    });
  }

  // Подписи диагоналей
  if (ris.podDiag) {
    parts.push(`<text x="${f(W - 8)}" y="${f(18)}" font-size="12" font-weight="700" fill="#1565c0" text-anchor="end">${esc(ris.podDiag.join('; '))}</text>`);
  }
  if (ris.podUgolDiag) {
    parts.push(`<text x="${f(8)}" y="${f(18)}" font-size="12" font-weight="700" fill="#b30062" text-anchor="start">φ = ${esc(ris.podUgolDiag)}</text>`);
  }
  if (ris.pryamoyDiag) {
    // Точка пересечения диагоналей AC (0-2) и BD (1-3)
    const [x1, y1] = Q[0];
    const [x2, y2] = Q[2];
    const [x3, y3] = Q[1];
    const [x4, y4] = Q[3];
    const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(den) > 1e-4) {
      const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
      const ox = x1 + t * (x2 - x1);
      const oy = y1 + t * (y2 - y1);
      const ux = (x2 - x1) / (Math.hypot(x2 - x1, y2 - y1) || 1);
      const uy = (y2 - y1) / (Math.hypot(x2 - x1, y2 - y1) || 1);
      const vx = (x4 - x3) / (Math.hypot(x4 - x3, y4 - y3) || 1);
      const vy = (y4 - y3) / (Math.hypot(x4 - x3, y4 - y3) || 1);
      const s = 8;
      parts.push(`<path d="M${f(ox + ux * s)} ${f(oy + uy * s)}L${f(ox + (ux + vx) * s)} ${f(oy + (uy + vy) * s)}L${f(ox + vx * s)} ${f(oy + vy * s)}" fill="none" stroke="#b30062" stroke-width="1.5"/>`);
    }
  }

  // Вершины A, B, C, D — всегда снаружи!
  const names = o.bezBukv ? ['', '', '', ''] : ['A', 'B', 'C', 'D'];
  Q.forEach((p, i) => {
    const vx = p[0] - cx;
    const vy = p[1] - cy;
    const l = Math.hypot(vx, vy) || 1;
    const nx = vx / l;
    const ny = vy / l;
    const lbl = names[i];
    const angLbl = ris.podUgly?.[i];
    if (lbl) {
      const lx = Math.max(10, Math.min(W - 10, p[0] + nx * 16));
      const ly = Math.max(15, Math.min(H - 8, p[1] + ny * 16 + 4));
      parts.push(`<text x="${f(lx)}" y="${f(ly)}" font-size="14" font-weight="700" fill="#121212" text-anchor="middle">${esc(lbl)}</text>`);
    }
    if (angLbl) {
      const rIn = 18;
      const ax = p[0] - nx * rIn;
      const ay = p[1] - ny * rIn + 4;
      // Для углов на небольших фигурах ставим значение внутри ближе к центру, но без наложения
      parts.push(`<text x="${f(ax)}" y="${f(ay)}" font-size="11.5" font-weight="700" fill="#b30062" text-anchor="middle">${esc(angLbl)}</text>`);
    }
  });

  const aria = esc(o.aria || 'Четырёхугольник ABCD');
  return `<svg class="ch-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">${parts.join('')}</svg>`;
}

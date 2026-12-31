// Листы А4 для страницы «Модуль числа»: 6 наборов (памятка + 5 наборов заданий с ответами).
import { chislo, chislom, drob } from '../../site/js/engine/schet.js';
import { fmt, rasstoyanie, razborVyrazheniya, reshitNeravenstvo, reshitUravnenie, sravnitModuli } from '../../site/js/engine/modul.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { D, nabor } from './shkola-listy.mjs';

const dva = (f) => listy(() => f(false), () => f(true));

const put = (d, o) => ({ d, m: [0, 0, 1], ...o });
const f1 = (n) => n.toFixed(2);
const SER = '#777';

/** Числовая прямая на листе А4: x, y — левый край и линия оси; w — ширина. */
function osNaListe(x, y, w, ot, do_, { tochki = [], intervaly = [], duga = null, podpisi = true, bezTochek = false } = {}) {
  const X = (v) => x + 8 + ((v - ot) / (do_ - ot)) * (w - 16);
  const out = [
    liniya(x, y, x + w, y, 0.45, '#222'),
    put(`M${f1(x + w - 2.6)} ${f1(y - 1.3)}L${f1(x + w)} ${f1(y)}L${f1(x + w - 2.6)} ${f1(y + 1.3)}`, { stroke: '#222', lw: 0.45 }),
  ];

  // Интервалы (для неравенств)
  for (const iv of intervaly) {
    const a = iv.ot === null ? x + 1.5 : X(chislom(iv.ot));
    const b = iv.do === null ? x + w - 3 : X(chislom(iv.do));
    out.push(liniya(a, y, b, y, 2.2, '#f2b8d5'));
    out.push(liniya(a, y, b, y, 0.85, OTV));
    if (iv.ot !== null && iv.ot !== iv.do) {
      const r = 1.6;
      out.push(put(`M${f1(a - r)} ${f1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, { fill: iv.otVkl ? OTV : '#fff', stroke: OTV, lw: 0.5 }));
    }
    if (iv.do !== null) {
      const r = 1.6;
      out.push(put(`M${f1(b - r)} ${f1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, { fill: iv.doVkl ? OTV : '#fff', stroke: OTV, lw: 0.5 }));
    }
  }

  // Деления оси
  const step = do_ - ot > 14 ? 2 : 1;
  for (let v = ot; v <= do_; v += step) {
    const px = X(v);
    const is0 = v === 0;
    out.push(liniya(px, y - (is0 ? 1.8 : 1.1), px, y + (is0 ? 1.8 : 1.1), is0 ? 0.5 : 0.25, is0 ? '#222' : '#666'));
    if (podpisi && (step > 1 || (do_ - ot <= 12) || v % 2 === 0 || is0)) {
      out.push(T(v < 0 ? `−${-v}` : v, px, y + 4.8, 3.2, { c: is0 ? '#222' : '#555' }));
    }
  }

  // Дуга расстояния между двумя точками
  if (duga) {
    const [a, b, lbl] = duga;
    const x1 = X(a); const x2 = X(b);
    const mx = (x1 + x2) / 2;
    out.push(liniya(x1, y - 8, x2, y - 8, 0.55, OTV));
    out.push(liniya(x1, y - 9.3, x1, y - 6.7, 0.45, OTV));
    out.push(liniya(x2, y - 9.3, x2, y - 6.7, 0.45, OTV));
    if (lbl) out.push(T(lbl, mx, y - 9.2, 3.8, { c: OTV, zhirno: true }));
  }

  // Отмеченные точки
  for (const [val, lbl] of tochki) {
    const px = X(val);
    const r = 1.65;
    if (!bezTochek) out.push(put(`M${f1(px - r)} ${f1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, { fill: OTV, stroke: '#fff', lw: 0.35 }));
    if (lbl) out.push(T(lbl, px, y - 2.8, 3.4, { c: OTV, zhirno: true }));
  }
  return out;
}

/** График y = |x| для памятки: место x, y, w, h в мм. */
function grafikModul(x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h - 8;
  const k = Math.min((w - 16) / 10, (h - 14) / 6);
  const out = [
    pole(x, y, w, h, '#fffdf5', 0.3),
    liniya(x + 4, cy, x + w - 4, cy, 0.35, '#222'),
    liniya(cx, y + h - 4, cx, y + 4, 0.35, '#222'),
    put(`M${f1(x + w - 6)} ${f1(cy - 1.2)}L${f1(x + w - 4)} ${f1(cy)}L${f1(x + w - 6)} ${f1(cy + 1.2)}`, { stroke: '#222', lw: 0.35 }),
    put(`M${f1(cx - 1.2)} ${f1(y + 6)}L${f1(cx)} ${f1(y + 4)}L${f1(cx + 1.2)} ${f1(y + 6)}`, { stroke: '#222', lw: 0.35 }),
    T('x', x + w - 5, cy + 4.4, 3.5, { c: '#222' }),
    T('y', cx + 3.4, y + 6.5, 3.5, { c: '#222' }),
    T('0', cx - 2.8, cy + 4.4, 3.2, { c: '#555' }),
    put(`M${f1(cx - 4.5 * k)} ${f1(cy - 4.5 * k)}L${f1(cx)} ${f1(cy)}L${f1(cx + 4.5 * k)} ${f1(cy - 4.5 * k)}`, { stroke: OTV, lw: 0.85, fill: 'none' }),
    T('y = |x|', cx + 12, y + 9, 4.2, { c: OTV, zhirno: true }),
  ];
  return out;
}

/* ---------- 1. Памятка ---------- */
const pamyatkaList = () => [
  ...pamyatka('Модуль числа: памятка', [
    ['Что такое модуль', [
      'Модуль числа – это расстояние от точки до нуля на числовой прямой. Расстояние всегда ≥ 0.',
      ['|a| = a, если a ≥ 0;   |a| = −a, если a < 0'],
    ]],
    ['Главные свойства', [
      ['|a| ≥ 0;   |−a| = |a|;   |0| = 0'],
      ['|a · b| = |a| · |b|;   |a : b| = |a| : |b|'],
      'Расстояние между точками A(a) и B(b):  |a − b|. Например, |−3 − 4| = |−7| = 7.',
    ]],
    ['Сравнение отрицательных чисел', [
      'Из двух отрицательных чисел больше то, у которого модуль меньше.',
      ['|−5| < |−9|;  значит, −5 > −9'],
    ]],
    ['Уравнение |x| = c', [
      'Если c > 0 – два корня: x = c и x = −c.',
      'Если c = 0 – один корень: x = 0.',
      'Если c < 0 – корней нет.',
    ]],
    ['Неравенства с модулем (c > 0)', [
      ['|x| < c:  −c < x < c', '|x| > c:  x < −c или x > c'],
      'Если знак ≤ или ≥, числа −c и c тоже входят.',
    ]],
    ['График y = |x|', [
      'Похож на галочку с вершиной в точке (0; 0).',
      'Оба луча идут вверх: y всегда не меньше нуля.',
    ]],
  ], { size: 4.9, verh: 34, niz: 286 }),
  ...grafikModul(128, 222, 70, 54),
];

/* ---------- 2. Найди модуль ---------- */
const MOD_PRIM = [
  '−7', '12', '0', '−3,5', '−1/4', '2 1/2',
  '3 − 8', '−4 + 1', '5 − 12', '−2 − 6',
  '|−6| + |−4|', '|−9| − |5|', '|−2| · |−5|', '|−12| : |3|',
];
const evalPrim = (s) => {
  if (s.includes('|')) {
    const parts = s.split(' ');
    const a = razborVyrazheniya(parts[0]).chisloAbs;
    const b = razborVyrazheniya(parts[2]).chisloAbs;
    const op = parts[1];
    if (op === '+') return String(a + b);
    if (op === '−') return String(a - b);
    if (op === '·') return String(a * b);
    if (op === ':') return String(a / b);
  }
  return razborVyrazheniya(s).otvet;
};
const naydiList = (o) => {
  const rows = MOD_PRIM.map((expr, i) => {
    const label = expr.includes('|') ? expr : `|${expr}|`;
    return [i + 1, label, o ? evalPrim(expr) : ''];
  });
  const t = tablica(12, 36, [16, 96, 74], 15.6, [['№', 'Выражение', 'Ответ'], ...rows], {
    shapka: 10, levyy: [1], size: 5.2, cveta: (_, j) => (o && j === 2 ? OTV : null),
  });
  return [
    ...zagolovok(o ? 'Найди модуль: ответы' : 'Найди модуль числа и выражения', 'посчитай внутри палок, потом убери минус'),
    ...t.chasti,
    levo(o ? 'Проверь себя: в ответе нет минусов.' : 'Подсказка: если стоит −|−8|, сначала |−8| = 8, потом минус.', 14, t.niz + 11, 4.2),
  ];
};

/* ---------- 3. Сравни числа ---------- */
const SRAV_PAR = [
  ['−5', '−9'], ['−12', '−7'], ['−0,2', '−0,8'], ['−1/3', '−1/2'],
  ['0', '−15'], ['−3,5', '−3,05'], ['−10', '−11'], ['−2,4', '−2,40'],
  ['−1', '−0,9'], ['−6,2', '−6,12'], ['−4', '3'], ['−100', '−99'],
];
const sravList = (o) => {
  const rows = SRAV_PAR.map(([a, b], i) => {
    const qa = chislo(a); const qb = chislo(b);
    const r = sravnitModuli(qa, qb);
    const zn = (z) => (z < 0 ? '<' : z > 0 ? '>' : '=');
    return [i + 1, `|${a}|  и  |${b}|`, o ? zn(r.znakMod) : '', `${a}  и  ${b}`, o ? zn(r.znak) : ''];
  });
  const t = tablica(12, 38, [14, 60, 26, 60, 26], 17.4, [['№', 'Сравни модули', 'Знак', 'Сравни числа', 'Знак'], ...rows], {
    shapka: 11, levyy: [], size: 5, cveta: (_, j) => (o && (j === 2 || j === 4) ? OTV : null),
  });
  return [
    ...zagolovok(o ? 'Сравни числа и модули: ответы' : 'Сравни числа и их модули', 'поставь знак <, > или =; помни: чем больше модуль у минуса, тем число меньше'),
    ...t.chasti,
    levo(o ? 'У двух отрицательных чисел знаки для модулей и самих чисел противоположны.' : 'Заполни оба столбца со знаком: сначала модули, потом сами числа.', 12, t.niz + 11, 4.2),
  ];
};

/* ---------- 4. Расстояние на прямой ---------- */
const RASST_Z = [
  [-3, 4], [-5, -2], [2, 7], [-6, 1], [-4, 4], [-7, -1], [0, -6], [-2, 6],
];
const rasstList = (o) => [
  ...zagolovok(o ? 'Расстояние на прямой: ответы' : 'Расстояние между точками на прямой', 'отметь точки и посчитай |a − b|'),
  ...RASST_Z.flatMap(([a, b], i) => {
    const y = 37 + i * 31.4;
    const d = fmt(rasstoyanie(D(a), D(b)));
    const aS = a < 0 ? `−${-a}` : String(a);
    const bS = b < 0 ? `−${-b}` : String(b);
    return [
      levo(`${i + 1}) A(${aS}) и B(${bS}).  AB = |${aS} − ${b < 0 ? `(${bS})` : bS}| = ${o ? d : '______'}`, 12, y, 4.5, { zhirno: true, ...(o ? { c: '#222' } : {}) }),
      ...osNaListe(14, y + 17, 180, -8, 8, o ? { tochki: [[a, aS], [b, bS]], duga: [Math.min(a, b), Math.max(a, b), d] } : {}),
    ];
  }),
];

/* ---------- 5. Уравнения с модулем ---------- */
const URAV_Z = [
  [1, 0, 6], [1, 0, -4], [1, 0, 0], [1, -2, 5], [1, 4, 1],
  [2, 0, 8], [1, -5, 0], [2, -1, 3], [3, -6, 9],
];
const uravZad = URAV_Z.map(([a, b, c]) => {
  const r = reshitUravnenie(D(a), D(b), D(c));
  const otv = r.vid === 'net' ? 'Корней нет: модуль не бывает отрицательным.' : r.zapis;
  return [`Реши уравнение:  ${r.eq}`, otv];
});

/* ---------- 6. Неравенства с модулем ---------- */
const NERAV_Z = [
  [1, 0, '<', 3], [1, 0, '≤', 4], [1, 0, '>', 2], [1, 0, '≥', 5],
  [1, 0, '<', -1], [1, 0, '>', -3], [1, -1, '<', 2], [1, 2, '≤', 3],
];
const neravList = (o) => [
  ...zagolovok(o ? 'Неравенства с модулем: ответы' : 'Неравенства с модулем', 'запиши промежуток и покажи его на числовой прямой'),
  ...NERAV_Z.flatMap(([a, b, z, c], i) => {
    const y = 37 + i * 31.4;
    const r = reshitNeravenstvo(D(a), D(b), z, D(c));
    const tochki = r.korni ? r.korni.map((t) => [chislom(t), fmt(t)]) : [];
    return [
      levo(`${i + 1}) ${r.eq}`, 12, y, 4.8, { zhirno: true }),
      levo(o ? `Ответ: ${r.zapis}` : 'Ответ: ____________________________', 92, y, 4.4, o ? { zhirno: true, c: OTV } : {}),
      ...osNaListe(14, y + 15, 180, -7, 7, o && r.vid !== 'net' ? { intervaly: r.intervaly, tochki, bezTochek: true } : {}),
    ];
  }),
];

const modulNabor = nabor('modul-chisla', [
  { id: 'pamyatka', n: 'Модуль числа: памятка и график', alt: 'правило, свойства, уравнения, неравенства и график y = |x|', t: 'Памятка со свойствами и графиком', listy: listy(pamyatkaList) },
  { id: 'naydi-modul', n: 'Найди модуль числа и выражения', alt: '14 примеров с целыми, дробями, выражениями и ответами', t: '14 заданий: числа и выражения', listy: dva(naydiList) },
  { id: 'sravni-chisla', n: 'Сравни числа и их модули', alt: 'таблица из 12 пар отрицательных чисел с ответами', t: 'Сравнение чисел и модулей', listy: dva(sravList) },
  { id: 'rasstoyanie', n: 'Расстояние между точками на прямой', alt: '8 пар точек с числовыми прямыми и ответами', t: 'Расстояние |a − b| на прямой', listy: dva(rasstList) },
  { id: 'uravneniya', n: 'Уравнения с модулем', alt: '9 уравнений с двумя, одним корнем и без корней', t: '9 уравнений с ответами', listy: dva((o) => [
    ...zadaniya('Уравнения с модулем', 'раскрой модуль на два случая, если правая часть больше нуля', uravZad, { otvety: o, strok: 2, shag: 8.6 }),
    ...(o ? [
      pole(12, 200, 186, 58, '#fff3c9', 0.35),
      levo('Как проверить корни:', 18, 211, 5.2, { zhirno: true, c: OTV }),
      levo('1. Подставь найденный x в исходное уравнение.', 18, 222, 4.6),
      levo('2. Посчитай выражение внутри | | и убери минус.', 18, 232, 4.6),
      levo('3. Если справа вышло то же число – корень верный.', 18, 242, 4.6),
      levo('Помни: если c < 0, то решений сразу нет.', 18, 252, 4.6, { zhirno: true }),
    ] : []),
  ]) },
  { id: 'neravenstva', n: 'Неравенства с модулем', alt: '8 неравенств со знаками <, ≤, >, ≥ и числовыми прямыми', t: 'Неравенства с прямой и ответами', listy: dva(neravList) },
], [1, 2, 0, '#b30062'], ['Модуль числа', 'правило, уравнения, листы', `<path d="M22 72H98" stroke="#222" stroke-width="1.4"/><path d="M60 76V26" stroke="#222" stroke-width="1.4"/><path d="M30 40L60 72L90 40" fill="none" stroke="#b30062" stroke-width="2.4" stroke-linejoin="round"/>${text('|x|', 60, 34, 10, 'b').replace('<text', '<text style="fill:#b30062"')}`]);

export const NABORY = { modul: modulNabor };

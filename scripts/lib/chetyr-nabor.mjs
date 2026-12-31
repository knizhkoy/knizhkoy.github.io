// Наборы листов А4 для страницы «Четырёхугольники».
import { tochkiFig } from '../../site/js/engine/chetyr.js';
import { TABLICA_SVOYSTV, UTVERZHDENIYA } from '../../site/js/engine/chetyr-slova.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const dva = (f) => listy(() => f(false), () => f(true));

const put = (d, o) => ({ d, m: [0, 0, 1], ...o });
const f1 = (n) => n.toFixed(2);
const SER = '#888';

/** Перенос чертежа четырёхугольника на лист А4 в заданный прямоугольник (x, y, w, h мм). */
function figNaListe(pts, x, y, w, h, { diag = false, vys = false, pryamye = [], equalSides = false, okruzhnost = false, fill = '#fff3c9', bukvy = ['A', 'B', 'C', 'D'], pod = {}, polya = 8, size = 4.2 } = {}) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  let minX = Math.min(...xs);
  let maxX = Math.max(...xs);
  let minY = Math.min(...ys);
  let maxY = Math.max(...ys);

  let circ = null;
  if (okruzhnost) {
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

  const k = Math.min((w - 2 * polya) / (maxX - minX || 1), (h - 2 * polya) / (maxY - minY || 1));
  const P = ([px, py]) => [x + w / 2 + (px - (minX + maxX) / 2) * k, y + h / 2 - (py - (minY + maxY) / 2) * k];
  const Q = pts.map(P);
  const cx = Q.reduce((s, p) => s + p[0], 0) / Q.length;
  const cy = Q.reduce((s, p) => s + p[1], 0) / Q.length;
  const out = [];

  if (circ) {
    const [ox, oy] = P([circ.cx, circ.cy]);
    const r = circ.r * k;
    out.push(put(`M${f1(ox + r)} ${f1(oy)}A${f1(r)} ${f1(r)} 0 1 0 ${f1(ox - r)} ${f1(oy)}A${f1(r)} ${f1(r)} 0 1 0 ${f1(ox + r)} ${f1(oy)}Z`, { stroke: '#1565c0', lw: 0.4 }));
  }

  out.push(put(`M${Q.map((p) => p.map(f1).join(' ')).join('L')}Z`, { fill, stroke: '#222', lw: 0.55 }));

  // Прямые углы
  for (const idx of pryamye) {
    const p = Q[idx];
    const prev = Q[(idx + 3) % 4];
    const next = Q[(idx + 1) % 4];
    const u1 = [prev[0] - p[0], prev[1] - p[1]];
    const u2 = [next[0] - p[0], next[1] - p[1]];
    const l1 = Math.hypot(...u1) || 1;
    const l2 = Math.hypot(...u2) || 1;
    const s = 3;
    const e1 = [(u1[0] / l1) * s, (u1[1] / l1) * s];
    const e2 = [(u2[0] / l2) * s, (u2[1] / l2) * s];
    out.push(put(`M${f1(p[0] + e1[0])} ${f1(p[1] + e1[1])}L${f1(p[0] + e1[0] + e2[0])} ${f1(p[1] + e1[1] + e2[1])}L${f1(p[0] + e2[0])} ${f1(p[1] + e2[1])}`, { stroke: OTV, lw: 0.35 }));
  }

  // Диагонали пунктиром
  if (diag) {
    for (const [i, j] of [[0, 2], [1, 3]]) {
      const [p, q] = [Q[i], Q[j]];
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const n = Math.max(3, Math.round(d / 3));
      for (let m = 0; m < n; m++) {
        const u = (z, c) => f1(p[c] + ((q[c] - p[c]) * z) / n);
        out.push(put(`M${u(m, 0)} ${u(m, 1)}L${u(m + 0.55, 0)} ${u(m + 0.55, 1)}`, { stroke: '#1565c0', lw: 0.4 }));
      }
    }
  }

  // Высота пунктиром
  if (vys) {
    const [ax, ay] = Q[0];
    const [bx, by] = Q[1];
    const [dx, dy] = Q[3];
    const ux = dx - ax;
    const uy = dy - ay;
    const t = ((bx - ax) * ux + (by - ay) * uy) / (ux * ux + uy * uy || 1);
    const hx = ax + t * ux;
    const hy = ay + t * uy;
    const d = Math.hypot(bx - hx, by - hy);
    const n = Math.max(3, Math.round(d / 3));
    for (let m = 0; m < n; m++) {
      const u = (z, c) => f1((c ? by : bx) + (((c ? hy : hx) - (c ? by : bx)) * z) / n);
      out.push(put(`M${u(m, 0)} ${u(m, 1)}L${u(m + 0.55, 0)} ${u(m + 0.55, 1)}`, { stroke: OTV, lw: 0.45 }));
    }
    const side = hx < (ax + dx) / 2 ? 1 : -1;
    out.push(put(`M${f1(hx + side * 2.5)} ${f1(hy)}V${f1(hy - 2.5)}H${f1(hx)}`, { stroke: OTV, lw: 0.35 }));
    if (pod.h) {
      out.push(levo(pod.h, hx + side * 3.5, (by + hy) / 2 + 1.5, size, { zhirno: true, c: OTV }));
    }
  }

  // Штрихи равных сторон
  if (equalSides) {
    for (const i of equalSides === true ? [0, 1, 2, 3] : equalSides) {
      const p1 = Q[i];
      const p2 = Q[(i + 1) % 4];
      const mx = (p1[0] + p2[0]) / 2;
      const my = (p1[1] + p2[1]) / 2;
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const l = Math.hypot(dx, dy) || 1;
      const nx = (-dy / l) * 1.6;
      const ny = (dx / l) * 1.6;
      out.push(liniya(mx - nx, my - ny, mx + nx, my + ny, 0.45, OTV));
    }
  }

  // Подписи сторон (bottom AD, right CD, top BC, left AB)
  if (pod.AD) out.push(T(pod.AD, (Q[0][0] + Q[3][0]) / 2, Q[0][1] + 4.8, size, { c: '#1565c0' }));
  if (pod.BC) out.push(T(pod.BC, (Q[1][0] + Q[2][0]) / 2, Q[1][1] - 2.2, size, { c: '#1565c0' }));

  // Вершины снаружи
  Q.forEach((p, i) => {
    const lbl = bukvy[i];
    if (!lbl) return;
    const vx = p[0] - cx;
    const vy = p[1] - cy;
    const l = Math.hypot(vx, vy) || 1;
    out.push(T(lbl, p[0] + (vx / l) * 3.8, p[1] + (vy / l) * 3.8 + 1.4, size));
  });

  return out;
}

/* ---------- 1. Плакат видов с чертежами ---------- */
const PLAKAT = [
  ['Параллелограмм', ['2 пары параллельных сторон', 'противоположные углы равны', 'P = 2(a + b);  S = a · h'], 'parallelogramm', { fill: '#e7effb' }],
  ['Прямоугольник', ['все углы прямые (90°)', 'диагонали равны', 'S = a · b'], 'pryamougolnik', { pryamye: [0, 1, 2, 3], diag: true, fill: '#d9f2dd' }],
  ['Ромб', ['все 4 стороны равны', 'диагонали ⊥ и биссектрисы', 'S = d₁ · d₂ : 2'], 'romb', { equalSides: true, diag: true, fill: '#ffd9e6' }],
  ['Квадрат', ['все стороны равны, углы 90°', 'диагонали равны и ⊥', 'S = a²;  S = d² : 2'], 'kvadrat', { equalSides: true, pryamye: [0, 1, 2, 3], diag: true, fill: '#ffe27a' }],
  ['Равнобедренная трапеция', ['1 пара параллельных сторон', 'боковые стороны равны', 'S = (a + b) · h : 2'], 'rb_trap', { vys: true, equalSides: [0, 2], fill: '#fff3c9' }],
  ['Прямоугольная трапеция', ['1 пара параллельных сторон', 'два угла прямые (90°)', 'S = (a + b) · h : 2'], 'pr_trap', { pryamye: [0, 1], fill: '#f6f3e8' }],
  ['Вписанный четырёхугольник', ['вершины на окружности', '∠A + ∠C = 180°;  ∠B + ∠D = 180°', 'формула Брахмагупты'], 'vpisannyy', { okruzhnost: true, fill: '#e7effb' }],
];

const plakatVidy = () => [
  ...zagolovok('Виды четырёхугольников: плакат', 'у каждого сумма углов равна 360°'),
  ...PLAKAT.flatMap(([nazv, stroki, vid, opts], i) => {
    const y = 33 + i * 35;
    return [
      ...figNaListe(tochkiFig(vid), 14, y, 66, 31, { ...opts, polya: 6.5, size: 3.8 }),
      levo(nazv, 88, y + 8, 5.2, { zhirno: true, c: OTV }),
      ...stroki.map((s, j) => levo(s, 88, y + 15.5 + j * 6.5, 4.4, { zhirno: j === 2 })),
      liniya(12, y + 33, 198, y + 33, 0.2, '#bbb'),
    ];
  }),
];

/* ---------- 2. Таблица свойств ---------- */
const tablicaList = () => {
  const rows = [
    ['Свойство', 'Параллелограмм', 'Прямоугольник', 'Ромб', 'Квадрат', 'Трапеция'],
    ['2 пары ∥ сторон', '+', '+', '+', '+', '−'],
    ['Есть ∥ стороны', '+', '+', '+', '+', '+'],
    ['Все стороны равны', '−', '−', '+', '+', '−'],
    ['Противоп. стороны =', '+', '+', '+', '+', '−'],
    ['Все углы по 90°', '−', '+', '−', '+', '−'],
    ['Противоп. углы =', '+', '+', '+', '+', '−'],
    ['Диагонали равны', '−', '+', '−', '+', '−*'],
    ['Диагонали ⊥', '−', '−', '+', '+', '−'],
    ['Диагонали пополам', '+', '+', '+', '+', '−'],
    ['Вписывается в окр.', '−', '+', '−', '+', '−*'],
    ['Описывается вокруг окр.', '−', '−', '+', '+', '−'],
  ];
  const t = tablica(12, 36, [54, 28, 28, 24, 26, 26], 15.5, rows, {
    shapka: 11,
    levyy: [0],
    size: 4.6,
    shs: 3.4,
    cveta: (i, j) => (j > 0 && rows[i][j] === '+' ? '#1d7a37' : j > 0 && rows[i][j].startsWith('−') ? '#888' : null),
  });
  return [
    ...zagolovok('Таблица свойств четырёхугольников', '+ свойство выполняется всегда;  − не обязательно'),
    ...t.chasti,
    ...abzac('* Для равнобедренной трапеции диагонали равны и вокруг неё можно описать окружность.', 12, t.niz + 9, 186, 4.4).chasti,
    ...abzac('Запомни: квадрат – это одновременно и ромб, и прямоугольник, и параллелограмм. Поэтому в его столбце почти одни плюсы.', 12, t.niz + 22, 186, 4.5, { zhirno: true }).chasti,
    levo('Основные формулы:', 12, t.niz + 40, 4.8, { zhirno: true, c: OTV }),
    levo('Сумма углов: 360°;  P = a + b + c + d', 12, t.niz + 48, 4.4),
    levo('Параллелограмм: S = a · h;  Ромб: S = d₁ · d₂ : 2;  Трапеция: S = (a + b) · h : 2', 12, t.niz + 56, 4.4),
  ];
};

/* ---------- 3. Назови вид ---------- */
const NAZOVI = [
  ['kvadrat', { equalSides: true, pryamye: [0, 1, 2, 3], diag: true }, 'Квадрат'],
  ['romb', { equalSides: true, diag: true }, 'Ромб'],
  ['pryamougolnik', { pryamye: [0, 1, 2, 3] }, 'Прямоугольник'],
  ['parallelogramm', { fill: '#e7effb' }, 'Параллелограмм'],
  ['rb_trap', { equalSides: [0, 2], fill: '#fff3c9' }, 'Равнобедренная трапеция'],
  ['pr_trap', { pryamye: [0, 1], fill: '#f6f3e8' }, 'Прямоугольная трапеция'],
  ['trap', { fill: '#ffd9e6' }, 'Трапеция'],
  ['vpisannyy', { okruzhnost: true, fill: '#d9f2dd' }, 'Вписанный четырёхугольник'],
];

const nazoviVid = (o) => [
  ...zagolovok(o ? 'Назови вид четырёхугольника: ответы' : 'Назови вид четырёхугольника', o ? '' : 'подпиши самый точный вид каждой фигуры'),
  ...NAZOVI.flatMap(([vid, opts, otv], i) => {
    const x = 12 + (i % 2) * 96;
    const y = 34 + Math.floor(i / 2) * 61;
    return [
      levo(`${i + 1})`, x, y + 6, 4.8, { zhirno: true }),
      ...figNaListe(tochkiFig(vid), x + 8, y, 76, 44, { ...opts, polya: 7, size: 4 }),
      ...(o
        ? [T(otv, x + 46, y + 52, 4.6, { c: OTV })]
        : [liniya(x + 12, y + 52, x + 82, y + 52, 0.25, SER)]),
    ];
  }),
];

/* ---------- 4. Найди угол ---------- */
const UGLY_ZAD = [
  ['Три угла четырёхугольника равны 75°, 115° и 80°. Найди четвёртый угол.', '360° − (75° + 115° + 80°) = 90°'],
  ['Один угол параллелограмма равен 62°. Найди остальные три угла.', '62°, 118° и 118°'],
  ['Один угол ромба равен 54°. Найди тупой угол ромба.', '180° − 54° = 126°'],
  ['В равнобедренной трапеции угол при основании равен 68°. Найди угол при другом основании.', '180° − 68° = 112°'],
  ['В прямоугольной трапеции острый угол равен 52°. Найди все её углы.', '90°, 90°, 128° и 52°'],
  ['Четырёхугольник вписан в окружность. ∠A = 84°, ∠B = 109°. Найди ∠C и ∠D.', '∠C = 96°; ∠D = 71°'],
  ['Диагональ ромба образует со стороной угол 32°. Найди оба разных угла ромба.', '32° · 2 = 64°; 180° − 64° = 116°'],
  ['В параллелограмме один угол на 30° больше другого. Найди меньший угол.', '2x + 30° = 180°; x = 75°'],
];

const uglyList = (o) => [
  ...zadaniya('Найди угол четырёхугольника', 'вспомни: сумма углов 360°; у вписанного противоположные в сумме 180°', UGLY_ZAD, { otvety: o, strok: 2, size: 4.5, verh: 38, shag: 9.5 }),
  ...(o ? [
    liniya(12, 240, 198, 240, 0.3, '#bbb'),
    levo('Памятка для проверки:', 12, 250, 4.8, { zhirno: true, c: OTV }),
    levo('Произвольный: ∠A + ∠B + ∠C + ∠D = 360°', 12, 258, 4.5),
    levo('Параллелограмм и ромб: соседние углы в сумме 180°; противоположные равны', 12, 266, 4.5),
    levo('Вписанный четырёхугольник: ∠A + ∠C = 180°; ∠B + ∠D = 180°', 12, 274, 4.5),
  ] : []),
];

/* ---------- 5. Площадь ---------- */
const PL_ZAD = [
  ['Диагонали ромба 12 см и 16 см. Найди его площадь.', 'S = 12 · 16 : 2 = 96 см²'],
  ['Сторона параллелограмма 14 см, высота к ней 6 см. Найди площадь.', 'S = 14 · 6 = 84 см²'],
  ['Основания трапеции 15 см и 9 см, высота 8 см. Найди площадь.', 'S = (15 + 9) : 2 · 8 = 96 см²'],
  ['Диагонали четырёхугольника 10 см и 12 см, угол между ними 30°. Найди площадь.', 'S = 10 · 12 · 0,5 : 2 = 30 см²'],
  ['Диагональ квадрата равна 10 см. Найди его площадь.', 'S = 10² : 2 = 50 см²'],
  ['Петя вырезал прямоугольную трапецию с основаниями 8 см и 4 см и высотой 5 см. Найди площадь.', 'S = (8 + 4) : 2 · 5 = 30 см²'],
  ['Площадь ромба 42 см², одна диагональ 14 см. Найди вторую диагональ.', 'd₂ = 2 · 42 : 14 = 6 см'],
  ['Вписанный четырёхугольник со сторонами 5, 6, 7 и 8 см. Найди площадь по формуле Брахмагупты.', 'p = 13; S = √(8 · 7 · 6 · 5) = √1680 ≈ 40,99 см²'],
];

const ploshchadList = (o) => [
  ...zadaniya('Площадь четырёхугольников', 'выбери формулу, запиши решение и единицы измерения', PL_ZAD, { otvety: o, strok: 2, size: 4.5, verh: 38, shag: 9.5 }),
  ...(o ? [
    liniya(12, 240, 198, 240, 0.3, '#bbb'),
    levo('Формулы площади:', 12, 250, 4.8, { zhirno: true, c: OTV }),
    levo('Любой выпуклый: S = d₁ · d₂ · sin φ : 2;  Ромб: S = d₁ · d₂ : 2', 12, 258, 4.5),
    levo('Параллелограмм: S = a · h;  Трапеция: S = (a + b) · h : 2', 12, 266, 4.5),
    levo('Вписанный: S = √((p−a)(p−b)(p−c)(p−d)), где p = (a + b + c + d) : 2', 12, 274, 4.5),
  ] : []),
];

/* ---------- 6. Верно или неверно ---------- */
const vernoList = (o) => {
  const vybr = UTVERZHDENIYA.slice(0, 16);
  const out = [...zagolovok(o ? 'Верно или неверно: ответы' : 'Верно или неверно (как в ОГЭ № 19)', o ? '' : 'отметь + если утверждение верно, − если неверно')];
  let y = 36;
  vybr.forEach(([txt, da, why], i) => {
    const a = abzac(`${i + 1}. ${txt}`, 12, y, 152, 4.4);
    out.push(...a.chasti);
    if (o) {
      out.push(T(da ? 'ВЕРНО' : 'НЕВЕРНО', 184, y + 1, 4.3, { c: da ? '#1d7a37' : OTV }));
      const b = abzac(why, 18, a.niz, 178, 3.8, { c: '#555' });
      out.push(...b.chasti);
      y = b.niz + 4.2;
    } else {
      out.push(pole(176, y - 4, 18, 9, '#fff', 0.4));
      y = Math.max(a.niz + 5.5, y + 14.5);
    }
  });
  return out;
};

/* ---------- Экспорт набора ---------- */
export const NABORY = {
  chetyr: nabor(
    'chetyrehugolnik',
    [
      { id: 'vidy', n: 'Виды четырёхугольников: плакат', alt: 'семь видов четырёхугольников с чертежами и формулами', t: 'Плакат видов с чертежами', listy: listy(plakatVidy) },
      { id: 'tablica', n: 'Таблица свойств четырёхугольников', alt: 'плюсы и минусы для параллелограмма, прямоугольника, ромба, квадрата и трапеции', t: 'Таблица свойств и формул', listy: listy(tablicaList) },
      { id: 'nazovi-vid', n: 'Назови вид четырёхугольника', alt: 'восемь чертежей для определения вида и лист с ответами', t: 'Узнай вид по чертежу, с ответами', listy: dva(nazoviVid) },
      { id: 'ugly', n: 'Найди угол четырёхугольника', alt: 'восемь задач на углы и лист с ответами', t: 'Задачи на углы, с ответами', listy: dva(uglyList) },
      { id: 'ploshchad', n: 'Площадь четырёхугольников', alt: 'восемь задач на площадь разными способами и ответы', t: 'Задачи на площадь, с ответами', listy: dva(ploshchadList) },
      { id: 'verno', n: 'Четырёхугольники: верно или неверно', alt: 'шестнадцать утверждений в стиле ОГЭ № 19 и ответы с пояснением', t: 'Верно или неверно (ОГЭ № 19), с ответами', listy: dva(vernoList) },
    ],
    [0, 1, 2, '#1565c0'],
    [
      'Четырёхугольники',
      'виды, углы и площадь',
      `<polygon points="22,74 36,30 96,36 86,74" fill="#ffe27a" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/><path d="M22 74L96 36" stroke="#b30062" stroke-width="1.5" stroke-dasharray="4 3"/>${text('360°', 60, 62, 10, 'b')}`,
    ]
  ),
};

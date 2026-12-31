// Листы А4 для страницы «Формулы тригонометрии»: 6 наборов (памятка, таблица приведения, карточки, 3 набора заданий с ответами).
import { naytiOstalnye, privedenie } from '../../site/js/engine/trform.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const put = (d, o) => ({ d, m: [0, 0, 1], ...o });
const SER = '#888';

/* ---------- Данные заданий (не пересекаются с вопросами тренажёра!) ---------- */
export const ZADANIYA_DOPISHI = [
  ['cos²x + sin²x = …', '1'],
  ['tg β · ctg β = …', '1 (при sin β ≠ 0; cos β ≠ 0)'],
  ['sin 2γ = …', '2 sin γ cos γ'],
  ['cos 2x через cos x: …', '2 cos²x − 1'],
  ['cos 2γ через sin γ: …', '1 − 2 sin²γ'],
  ['sin(x + y) = …', 'sin x cos y + cos x sin y'],
  ['cos(x − y) = …', 'cos x cos y + sin x sin y'],
  ['tg(x + y) = …', '(tg x + tg y) / (1 − tg x tg y)'],
  ['sin²x = … (через cos 2x)', '(1 − cos 2x) / 2'],
  ['cos²γ = … (через cos 2γ)', '(1 + cos 2γ) / 2'],
  ['sin x + sin y = …', '2 sin((x + y) / 2) cos((x − y) / 2)'],
  ['cos x − cos y = …', '−2 sin((x + y) / 2) sin((x − y) / 2)'],
  ['sin x sin y = …', '(cos(x − y) − cos(x + y)) / 2'],
  ['cos x cos y = …', '(cos(x − y) + cos(x + y)) / 2'],
];

export const ZADANIYA_UPROSTI = [
  ['Приведи: sin(π − x)', 'sin x (II четверть, sin > 0)'],
  ['Приведи: cos(3π/2 + x)', 'sin x (IV четверть, cos > 0, функция меняется)'],
  ['Приведи: tg(2π − x)', '−tg x (IV четверть, tg < 0)'],
  ['Приведи: ctg(π/2 + x)', '−tg x (II четверть, ctg < 0, функция меняется)'],
  ['Вычисли: sin 150°', 'sin(180° − 30°) = sin 30° = 1/2'],
  ['Вычисли: cos 240°', 'cos(180° + 60°) = −cos 60° = −1/2'],
  ['Вычисли: tg 135°', 'tg(180° − 45°) = −tg 45° = −1'],
  ['Вычисли: 2 sin 75° cos 75°', 'sin 150° = 1/2'],
  ['Упрости: (1 − cos²x) / sin x', 'sin²x / sin x = sin x (при sin x ≠ 0)'],
  ['Упрости: sin x · ctg x + cos x', 'cos x + cos x = 2 cos x (при sin x ≠ 0)'],
  ['Упрости: (cos x − sin x)² + sin 2x', 'cos²x − 2 sin x cos x + sin²x + 2 sin x cos x = 1'],
  ['Упрости: sin²x − cos²x', '−cos 2x'],
];

export const ZADANIYA_OSTALNYE = [
  ['sin', '4/5', 2],
  ['cos', '−12/13', 3],
  ['sin', '−8/17', 4],
  ['cos', '7/25', 1],
  ['tg', '−3/4', 2],
  ['ctg', '5/12', 3],
  ['sin', '5/13', 1],
  ['tg', '−12/5', 4],
];

/* ---------- 1. Все формулы на одном листе ---------- */
const vseFormuly = () => {
  const out = [...zagolovok('Формулы тригонометрии: памятка', '10–11 класс; углы в радианах и градусах')];
  const bloki = [
    ['Главное тождество и следствия', [
      'sin²α + cos²α = 1;  tg α = sin α / cos α;  ctg α = cos α / sin α',
      'tg α · ctg α = 1;  1 + tg²α = 1 / cos²α;  1 + ctg²α = 1 / sin²α',
    ]],
    ['Формулы сложения аргументов', [
      'sin(α ± β) = sin α cos β ± cos α sin β',
      'cos(α ± β) = cos α cos β ∓ sin α sin β',
      'tg(α + β) = (tg α + tg β) / (1 − tg α tg β);  tg(α − β) = (tg α − tg β) / (1 + tg α tg β)',
    ]],
    ['Двойной и половинный угол', [
      'sin 2α = 2 sin α cos α;  tg 2α = 2 tg α / (1 − tg²α)',
      'cos 2α = cos²α − sin²α = 2 cos²α − 1 = 1 − 2 sin²α',
      'sin²(α/2) = (1 − cos α) / 2;  cos²(α/2) = (1 + cos α) / 2',
      'tg(α/2) = sin α / (1 + cos α) = (1 − cos α) / sin α',
    ]],
    ['Понижение степени', [
      'sin²α = (1 − cos 2α) / 2;  cos²α = (1 + cos 2α) / 2',
      'tg²α = (1 − cos 2α) / (1 + cos 2α)',
    ]],
    ['Сумма и разность в произведение', [
      'sin α + sin β = 2 sin((α + β)/2) cos((α − β)/2)',
      'sin α − sin β = 2 sin((α − β)/2) cos((α + β)/2)',
      'cos α + cos β = 2 cos((α + β)/2) cos((α − β)/2)',
      'cos α − cos β = −2 sin((α + β)/2) sin((α − β)/2)',
    ]],
    ['Произведение в сумму', [
      'sin α sin β = (cos(α − β) − cos(α + β)) / 2',
      'cos α cos β = (cos(α − β) + cos(α + β)) / 2',
      'sin α cos β = (sin(α − β) + sin(α + β)) / 2',
    ]],
    ['Чётность и нечётность', [
      'cos(−α) = cos α;  sin(−α) = −sin α;  tg(−α) = −tg α;  ctg(−α) = −ctg α',
    ]],
  ];

  let y = 31.5;
  for (const [zag, stroki] of bloki) {
    out.push(levo(zag, 12, y, 4.4, { zhirno: true, c: OTV }));
    y += 3.6;
    const vys = stroki.length * 5.6 + 2.6;
    out.push(pole(12, y - 1.5, 186, vys, '#fff8e1', 0.3));
    stroki.forEach((s, i) => {
      out.push(levo(s, 16, y + 3.4 + i * 5.6, 4.2, { zhirno: true }));
    });
    y += vys + 4.4;
  }

  // Таблица значений для 0°, 30°, 45°, 60°, 90°, 180°
  out.push(levo('Табличные значения углов', 12, y, 4.8, { zhirno: true, c: OTV }));
  y += 3.5;
  const tab = tablica(
    12, y, [24, 27, 27, 27, 27, 27, 27], 7.4,
    [
      ['Функция', '0° (0)', '30° (π/6)', '45° (π/4)', '60° (π/3)', '90° (π/2)', '180° (π)'],
      ['sin α', '0', '1/2', '√2/2', '√3/2', '1', '0'],
      ['cos α', '1', '√3/2', '√2/2', '1/2', '0', '−1'],
      ['tg α', '0', '√3/3', '1', '√3', '—', '0'],
      ['ctg α', '—', '√3', '1', '√3/3', '0', '—'],
    ],
    { shapka: 7.4, levyy: [0], size: 4.1, shs: 3.7 }
  );
  out.push(...tab.chasti);
  out.push(levo('Знак «—»: функция не существует (деление на 0). На профильном ЕГЭ дают: sin²α + cos²α = 1, sin 2α, cos 2α, sin(α + β), cos(α + β).', 12, tab.niz + 7, 3.8, { c: '#444' }));
  return out;
};

/* ---------- 2. Формулы приведения таблицей + единичная окружность ---------- */
const privedenieTab = () => {
  const out = [...zagolovok('Формулы приведения: таблица', 'опорный угол, четверть, знак исходной функции')];
  const ugl = [
    ['90', '-'], ['90', '+'],
    ['180', '-'], ['180', '+'],
    ['270', '-'], ['270', '+'],
    ['360', '-'], ['360', '+'],
  ];
  const shapka = ['Функция', 'π/2 − α', 'π/2 + α', 'π − α', 'π + α', '3π/2 − α', '3π/2 + α', '2π − α', '2π + α'];
  const stroki = [shapka];
  for (const fn of ['sin', 'cos', 'tg', 'ctg']) {
    stroki.push([fn, ...ugl.map(([op, z]) => privedenie(fn, op, z).itog)]);
  }
  const t = tablica(10, 35, [22, 21, 21, 21, 21, 21, 21, 21, 21], 14, stroki, {
    shapka: 11, levyy: [0], size: 4.2, shs: 3.6,
    cveta: (i, j) => (i > 0 && j > 0 && stroki[i][j].startsWith('−') ? OTV : null),
  });
  out.push(...t.chasti);

  // Правило лошади + 4 маленьких окружности знаков по четвертям
  const y0 = t.niz + 14;
  out.push(levo('Правило «лошади»', 12, y0, 5.2, { zhirno: true, c: OTV }));
  out.push(...abzac('1. Считай α острым углом и найди четверть, в которую попал опорный угол ± α.', 12, y0 + 8, 120, 4.4).chasti);
  out.push(...abzac('2. Поставь знак ИСХОДНОЙ функции в этой четверти.', 12, y0 + 20, 120, 4.4).chasti);
  out.push(...abzac('3. Если угол π/2 или 3π/2 (вертикальная ось), лошадь кивает головой «да» – меняй sin на cos, tg на ctg и обратно. Для π и 2π (горизонталь) функция та же.', 12, y0 + 30, 120, 4.4).chasti);

  // Мини-схема оси «кивает» справа
  const cx = 166;
  const cy = y0 + 22;
  const R = 21;
  out.push(
    liniya(cx - 27, cy, cx + 27, cy, 0.3, '#666'),
    liniya(cx, cy - 26, cx, cy + 26, 0.4, OTV),
    put(`M${cx + R} ${cy}A${R} ${R} 0 1 0 ${cx - R} ${cy}A${R} ${R} 0 1 0 ${cx + R} ${cy}Z`, { fill: 'none', stroke: '#222', lw: 0.5 }),
    T('π/2', cx, cy - R - 2.5, 4, { c: OTV }),
    T('3π/2', cx, cy + R + 5.5, 4, { c: OTV }),
    T('π', cx - R - 4.5, cy + 1.5, 4, { c: '#1f5fae' }),
    T('2π', cx + R + 5, cy + 1.5, 4, { c: '#1f5fae' }),
    T('да', cx + 7, cy - 10, 3.6, { c: OTV }),
    T('нет', cx + 10, cy + 4.5, 3.6, { c: '#1f5fae' }),
  );

  // Знаки функций по четвертям (4 окружности в ряд)
  const yK = 186;
  out.push(levo('Знаки функций по четвертям', 12, yK, 5.2, { zhirno: true, c: OTV }));
  const zTab = [
    ['sin α', ['+', '+', '−', '−']],
    ['cos α', ['+', '−', '−', '+']],
    ['tg α', ['+', '−', '+', '−']],
    ['ctg α', ['+', '−', '+', '−']],
  ];
  zTab.forEach(([nm, zn], i) => {
    const x = 34 + i * 47;
    const y = yK + 30;
    const r = 17;
    out.push(
      T(nm, x, y - r - 4, 4.8, { c: '#121212' }),
      put(`M${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}Z`, { fill: '#fffdf3', stroke: '#222', lw: 0.45 }),
      liniya(x - r - 2, y, x + r + 2, y, 0.25, '#555'),
      liniya(x, y - r - 2, x, y + r + 2, 0.25, '#555'),
      T(zn[0], x + 8, y - 5.5, 6.2, { c: zn[0] === '+' ? '#1d7a37' : OTV }),
      T(zn[1], x - 8, y - 5.5, 6.2, { c: zn[1] === '+' ? '#1d7a37' : OTV }),
      T(zn[2], x - 8, y + 9.5, 6.2, { c: zn[2] === '+' ? '#1d7a37' : OTV }),
      T(zn[3], x + 8, y + 9.5, 6.2, { c: zn[3] === '+' ? '#1d7a37' : OTV }),
    );
  });

  // Короткие примеры внизу для заполнения до ~278 мм
  out.push(levo('Как проверять себя (два примера)', 12, 246, 4.8, { zhirno: true, c: OTV }));
  out.push(...abzac('• cos(π/2 + α): угол во II четверти, исходный cos отрицателен (−), угол π/2 на вертикальной оси – меняем на sin. Ответ: −sin α.', 12, 254, 186, 4.3).chasti);
  out.push(...abzac('• tg(π + α): угол в III четверти, исходный tg положителен (+), угол π на горизонтальной оси – функция та же. Ответ: tg α.', 12, 268, 186, 4.3).chasti);
  out.push(levo('Помни: знак всегда определяется по ИСХОДНОЙ функции (до замены названия).', 12, 281, 4.0, { c: '#444' }));
  return out;
};

/* ---------- 3. Карточки для заучивания (вопрос – ответ) ---------- */
const KARTOCHKI = [
  ['sin²α + cos²α', '1'],
  ['1 + tg²α', '1 / cos²α'],
  ['1 + ctg²α', '1 / sin²α'],
  ['sin 2α', '2 sin α cos α'],
  ['cos 2α (2 вида)', 'cos²α − sin²α = 2cos²α − 1'],
  ['tg 2α', '2 tg α / (1 − tg²α)'],
  ['sin(α + β)', 'sin α cos β + cos α sin β'],
  ['cos(α + β)', 'cos α cos β − sin α sin β'],
  ['sin²α (пониж.)', '(1 − cos 2α) / 2'],
  ['cos²α (пониж.)', '(1 + cos 2α) / 2'],
  ['sin α + sin β', '2 sin((α+β)/2) cos((α−β)/2)'],
  ['cos α − cos β', '−2 sin((α+β)/2) sin((α−β)/2)'],
];

const kartochkiList = (otvetStrona) => {
  const out = [...zagolovok(
    otvetStrona ? 'Карточки: ответы (оборотная сторона)' : 'Карточки для заучивания: вопросы',
    otvetStrona ? 'разрежь по пунктирным линиям и подпиши с обратной стороны' : 'вырежи карточки, согни или напечатай ответы на обороте'
  )];
  const cols = 2;
  const rows = 6;
  const cw = 90;
  const ch = 39;
  const sx = 12;
  const sy = 33;
  const gap = 6;

  KARTOCHKI.forEach(([q, a], i) => {
    const r = Math.floor(i / cols);
    const c = otvetStrona ? (cols - 1 - (i % cols)) : (i % cols);
    const x = sx + c * (cw + gap);
    const y = sy + r * (ch + 3);
    out.push(
      pole(x, y, cw, ch, otvetStrona ? '#fff8e1' : '#ffffff', 0.35),
      levo(`${i + 1}`, x + 3, y + 6, 3.6, { c: '#888' }),
      T(otvetStrona ? a : q, x + cw / 2, y + ch / 2 + 2, (otvetStrona ? a : q).length > 22 ? 4.3 : 5.2, { c: otvetStrona ? OTV : '#121212' }),
    );
  });
  out.push(levo('Совет: при двусторонней печати переворачивай лист по длинному краю – вопросы и ответы совпадут.', 12, 287.5, 3.9, { c: '#444' }));
  return out;
};

/* ---------- 4. Допиши формулу ---------- */
const dopishiList = (o) => zadaniya(
  'Допиши формулу тригонометрии',
  'продолжи равенство и проверь себя по листу ответов',
  ZADANIYA_DOPISHI,
  { otvety: o, strok: 1, size: 4.2, verh: 35, shag: 7.2 }
);

/* ---------- 5. Приведение и упрощение ---------- */
const uprostiList = (o) => {
  const out = zadaniya(
    'Приведение и упрощение выражений',
    'сначала определи четверть и знак, затем упрости выражение',
    ZADANIYA_UPROSTI,
    { otvety: o, strok: 1, size: 4.2, verh: 35, shag: 8.5 }
  );
  if (o) {
    out.push(
      pole(12, 244, 186, 26, '#fff8e1', 0.3),
      levo('Проверка по шагам', 16, 252, 4.6, { zhirno: true, c: OTV }),
      levo('• Приведение: сначала четверть и знак ИСХОДНОЙ функции, потом замена названия.', 16, 259, 4.1),
      levo('• Упрощение: подставь угол 30° или 45° в исходное выражение и в ответ – числа совпадут.', 16, 265.5, 4.1),
    );
  }
  return out;
};

/* ---------- 6. Найди остальные функции ---------- */
const ostalnyeList = (o) => {
  const zad = ZADANIYA_OSTALNYE.map(([fn, val, ch]) => {
    const r = naytiOstalnye(fn, val, ch);
    const q = `Дано ${fn} α = ${val.replace('-', '−')}, угол в ${r.rim} четверти. Найди остальные три функции.`;
    const otv = `sin α = ${r.sinT};  cos α = ${r.cosT};  tg α = ${r.tgT};  ctg α = ${r.ctgT}`;
    return [q, otv];
  });
  const out = zadaniya(
    'Найди остальные функции',
    'используй sin²α + cos²α = 1 и знак функции в четверти; ответ дай точной дробью',
    zad,
    { otvety: o, strok: 2, size: 4.3, verh: 35, shag: 9 }
  );
  if (o) {
    out.push(
      pole(12, 200, 186, 56, '#fff8e1', 0.3),
      levo('Как проверить свои ответы', 16, 210, 4.8, { zhirno: true, c: OTV }),
      levo('1. Подставь найденные sin α и cos α в главное тождество: sin²α + cos²α должно дать ровно 1.', 16, 220, 4.2),
      levo('2. Проверь отношение: tg α = sin α / cos α; ctg α = cos α / sin α; tg α · ctg α = 1.', 16, 229, 4.2),
      levo('3. Сверь знак каждой функции с четвертью из условия задачи.', 16, 238, 4.2),
      levo('4. Ответ записывай точной дробью (например, −3/4 или 5/12), без десятичного округления.', 16, 247, 4.2),
    );
  }
  return out;
};

/* ---------- Экспорт набора ---------- */
export const NABORY = {
  trform: nabor('formuly-trigonometrii', [
    { id: 'vse-formuly', n: 'Все формулы тригонометрии на одном листе', alt: 'памятка: тождества, сложение, двойной угол, понижение степени, суммы и таблица значений', t: 'Памятка: все формулы на А4', listy: listy(vseFormuly) },
    { id: 'privedenie-tab', n: 'Формулы приведения: таблица и знаки', alt: 'полная таблица формул приведения, правило лошади и знаки по четвертям', t: 'Таблица приведения и знаки', listy: listy(privedenieTab) },
    { id: 'kartochki', n: 'Карточки по тригонометрии для заучивания', alt: 'двенадцать двусторонних карточек вопрос–ответ для вырезания', t: 'Карточки вопрос–ответ', listy: listy(() => kartochkiList(false), () => kartochkiList(true)) },
    { id: 'dopishi', n: 'Допиши формулу тригонометрии', alt: 'четырнадцать формул с пропусками и лист ответов', t: 'Допиши формулу, с ответами', listy: dva(dopishiList) },
    { id: 'uprosti', n: 'Приведение и упрощение выражений', alt: 'двенадцать заданий на формулы приведения и упрощение с ответами', t: 'Приведение и упрощение', listy: dva(uprostiList) },
    { id: 'naydi-ostalnye', n: 'Найди остальные тригонометрические функции', alt: 'восемь задач на поиск sin, cos, tg и ctg по одной дроби и четверти с ответами', t: 'Найди остальные функции', listy: dva(ostalnyeList) },
  ], [0, 1, 2, '#b30062'], [
    'Формулы тригонометрии',
    'таблица, приведение и карточки',
    `<circle cx="60" cy="46" r="24" fill="#fff8e1" stroke="#222" stroke-width="1.6"/><line x1="30" y1="46" x2="90" y2="46" stroke="#666" stroke-width="1"/><line x1="60" y1="16" x2="60" y2="76" stroke="#666" stroke-width="1"/><line x1="60" y1="46" x2="77" y2="29" stroke="#b30062" stroke-width="2"/><circle cx="77" cy="29" r="3" fill="#b30062"/>${text('sin²+cos²=1', 60, 79, 8.2, 'b').replace('<text', '<text style="fill:#b30062"')}`,
  ]),
};

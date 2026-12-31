// Наборы листов А4 для страницы «ВПР по математике 5 класс» (2027).
// Листы собираются только через listy из chasti-lista.mjs и nabor из shkola-listy.mjs.
import { MAX_BALLOV, PLAN_6_NEDEL, SPEC, VARIANTY_8, sklonenieBall } from '../../site/js/engine/vprma5.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { text } from './listy.mjs';
import { T, abzac, levo, liniya, listy, OTV, pamyatka, pole, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy } from './vpr-potok.mjs';

const SHIR = 172;
const X0 = 18;
const SER = '#777';

/** Упрощённый чёрно-белый чертёж для листа А4 (в миллиметрах). */
function risovatNaList(fig, x, y, w, h) {
  if (!fig) return { chasti: [], niz: y };
  if (fig.tip === 'rect') {
    const { a, b, edin = 'см' } = fig;
    const k = Math.min((w - 18) / Math.max(a, 1), (h - 12) / Math.max(b, 1), 3.2);
    const rw = a * k;
    const rh = b * k;
    const out = [
      pole(x, y, rw, rh, 'none', 0.45),
      T(`${a} ${edin}`, x + rw / 2, y + rh + 4.8, 3.8),
    ];
    if (a !== b) out.push(levo(`${b} ${edin}`, x + rw + 2.5, y + rh / 2 + 1.4, 3.8));
    return { chasti: out, niz: y + rh + 7 };
  }
  if (fig.tip === 'lshape') {
    const { W, H, cw, ch } = fig;
    const k = Math.min((w - 14) / Math.max(W, 1), (h - 10) / Math.max(H, 1), 3.0);
    const pts = [
      [0, 0],
      [W - cw, 0],
      [W - cw, ch],
      [W, ch],
      [W, H],
      [0, H],
    ].map(([px, py]) => `${(x + px * k).toFixed(2)} ${(y + py * k).toFixed(2)}`);
    const out = [
      { d: `M${pts.join('L')}Z`, m: [0, 0, 1], fill: '#f3f3f3', stroke: '#222', lw: 0.45 },
      T(`${W}`, x + (W * k) / 2, y + H * k + 4.6, 3.6),
      levo(`${H}`, x - 6.5, y + (H * k) / 2 + 1.4, 3.6),
    ];
    return { chasti: out, niz: y + H * k + 7 };
  }
  if (fig.tip === 'ray') {
    const { start, end, step, val, lbl } = fig;
    const n = Math.round((end - start) / step);
    const x1 = x + Math.min(w - 10, 120);
    const dx = (x1 - x) / n;
    const yy = y + 8;
    const out = [
      liniya(x, yy, x1 + 5, yy, 0.4, '#222'),
      liniya(x1 + 3, yy - 1.5, x1 + 5.5, yy, 0.4, '#222'),
      liniya(x1 + 3, yy + 1.5, x1 + 5.5, yy, 0.4, '#222'),
    ];
    for (let i = 0; i <= n; i++) {
      const tx = x + i * dx;
      out.push(liniya(tx, yy - 1.8, tx, yy + 1.8, 0.3, '#222'));
      if (i === 0 || i === 1 || i === n) out.push(T(`${start + i * step}`, tx, yy + 5.8, 3.4));
    }
    const px = x + ((val - start) / step) * dx;
    out.push({ d: `M${(px - 1.4).toFixed(2)} ${yy}a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z`, m: [0, 0, 1], fill: '#222' });
    out.push(T(lbl, px, yy - 3.2, 4.0, { zhirno: true }));
    return { chasti: out, niz: yy + 8 };
  }
  if (fig.tip === 'box') {
    const { a, b, c } = fig;
    const bw = 28;
    const bh = 16;
    const dx = 10;
    const dy = 6;
    const bx = x + 2;
    const by = y + dy + 1;
    const out = [
      pole(bx, by, bw, bh, 'none', 0.45),
      { d: `M${bx} ${by}L${bx + dx} ${by - dy}L${bx + bw + dx} ${by - dy}L${bx + bw} ${by}`, m: [0, 0, 1], fill: 'none', stroke: '#222', lw: 0.4 },
      { d: `M${bx + bw} ${by + bh}L${bx + bw + dx} ${by + bh - dy}L${bx + bw + dx} ${by - dy}`, m: [0, 0, 1], fill: 'none', stroke: '#222', lw: 0.4 },
      T(`${a} см`, bx + bw / 2, by + bh + 4.4, 3.5),
      levo(`${c} см`, bx + bw + dx + 2, by + bh / 2, 3.5),
      levo(`${b} см`, bx + bw + 4, by + bh - 1, 3.5),
    ];
    return { chasti: out, niz: by + bh + 6.5 };
  }
  return { chasti: [], niz: y };
}

/** Листы варианта: часть 1 или часть 2, задания сами раскладываются по страницам. */
function listyVarianta(v, chast, strok) {
  const bloki = v.zadaniya.filter((t) => t.part === chast).map((t) => (y0) => {
    const a = abzacD(`${t.nomer}. ${t.vopros}`, 14, y0 + 3.2, 184, 4.3); const out = [...a.chasti]; let y = a.niz - 2;
    if (t.tablica) { const cols = t.tablica.sh.length; const tb = tablica(18, y, Array(cols).fill(Math.min(28, SHIR / cols)), 6.2, [t.tablica.sh, ...t.tablica.st], { size: 3.7, shapka: 6.5, shs: 3.5, levyy: [] }); out.push(...tb.chasti); y = tb.niz + 1; }
    if (t.figura) { const r = risovatNaList(t.figura, 26, y + 0.5, 120, 24); out.push(...r.chasti); y = r.niz - 0.5; }
    const m = mestoOtveta(18, y, 196, chast === 1 ? 0 : strok, t.polya ? ['Ответ: 1)', '2)'] : 'Ответ:'); out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(shapkaVarianta(`ВПР по математике · 5 класс · Вариант ${v.nomer} · Часть ${chast}`, chast === 1 ? 'Задания 1–11. Запиши только ответ. На всю работу – 90 минут.' : 'Задания 12–17. Запиши полное решение и ответ.'), bloki);
}

/** Страница ответов к одному варианту (вместе с баллами и коротким разбором). */
function listOtvetyVarianta(v) {
  const out = [...zagolovok(`Ответы к варианту ${v.nomer}`, `ВПР по математике · 5 класс · максимум ${MAX_BALLOV} балла`)];
  let y = 34;
  v.zadaniya.forEach((t) => {
    const otv = Array.isArray(t.otvet) ? `1) ${t.otvet[0]};  2) ${t.otvet[1]}` : t.otvet;
    const step = (t.part === 2 ? t.shagi.slice(-2).join(' ') : t.shagi.at(-1)) || '';
    const line = `№${t.nomer} (${sklonenieBall(t.points)}): ${otv}`;
    const a = abzacD(line, X0, y, SHIR, 4.1, { zhirno: true, c: OTV, shag: 5.0 });
    out.push(...a.chasti);
    y = a.niz;
    if (step) {
      const b = abzacD(step, X0 + 4, y, SHIR - 4, 3.7, { shag: 4.7 });
      out.push(...b.chasti);
      y = b.niz + 1.4;
    } else {
      y += 1.4;
    }
  });
  out.push(levo('Перевод баллов в отметку:  0–6: «2»   ·   7–12: «3»   ·   13–18: «4»   ·   19–24: «5».', X0, Math.min(Math.max(y + 5, 256), 278), 3.9, { zhirno: true }));
  return out;
}

/** Бланк «Мои баллы». */
function listBlank() {
  const out = [...zagolovok('Бланк «Мои баллы»', 'Отмечай свой результат после каждого пробного варианта')];
  out.push(levo('Имя', X0, 35, 4.4), liniya(X0 + 12, 36, 130, 36, 0.3, '#222'));
  out.push(levo('Дата', 135, 35, 4.4), liniya(147, 36, 190, 36, 0.3, '#222'));
  const rows = [
    ['№', 'Тема', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...SPEC.map((s) => [String(s.nomer), s.topic, String(s.points), '', '', '', '']),
    ['', 'Итого баллов', String(MAX_BALLOV), '', '', '', ''],
  ];
  const tb = tablica(X0, 42, [10, 78, 16, 17, 17, 17, 17], 9.3, rows, { shapka: 9, size: 3.9, shs: 3.7, levyy: [1] });
  out.push(...tb.chasti);
  const y = tb.niz + 10;
  out.push(levo('Шкала перевода первичных баллов в отметку:', X0, y, 4.5, { zhirno: true }));
  const sh = tablica(X0, y + 4, [43, 43, 43, 43], 9.5, [['«2»', '«3»', '«4»', '«5»'], ['0–6', '7–12', '13–18', '19–24']], { shapka: 8.5, size: 4.4, levyy: [] });
  out.push(...sh.chasti);
  out.push(levo('Какие темы нужно повторить:', X0, sh.niz + 11, 4.3, { zhirno: true }));
  out.push(liniya(X0, sh.niz + 20, 190, sh.niz + 20, 0.25, SER));
  out.push(liniya(X0, sh.niz + 29, 190, sh.niz + 29, 0.25, SER));
  return out;
}

/** Памятка с правилами 5 класса. */
function listPamyatka() {
  return pamyatka('Памятка: математика, 5 класс', [
    ['Обыкновенные дроби', [
      ['a/d + b/d = (a + b)/d', 'a/d − b/d = (a − b)/d'],
      'Часть от числа: раздели число на знаменатель и умножь на числитель.',
      'Целое по части: раздели известную часть на числитель и умножь на знаменатель.',
    ]],
    ['Порядок действий', [
      'Сначала действия в скобках, потом умножение и деление слева направо, затем сложение и вычитание.',
    ]],
    ['Движение и покупки', [
      ['S = v · t', 'v = S : t', 't = S : v'],
      'Стоимость = цена · количество. Скорость сближения при встречном движении равна сумме скоростей.',
    ]],
    ['Периметр, площадь и объём', [
      ['P = 2 · (a + b)', 'S = a · b', 'V = a · b · c'],
      'Если у прямоугольника вырезан угол, периметр не меняется, а площадь равна разности площадей.',
    ]],
    ['Единицы измерения', [
      '1 км = 1 000 м · 1 м = 100 см · 1 кг = 1 000 г · 1 л = 1 000 мл · 1 ч = 60 мин.',
    ]],
  ], { size: 4.9, verh: 34, niz: 280 });
}

/** План подготовки на 6 недель. */
function listPlan() {
  const out = [...zagolovok('План подготовки на 6 недель', 'Отмечай выполненные недели и записывай дату')];
  out.push(levo('Дата моей ВПР:', X0, 36, 4.4), liniya(X0 + 36, 37, 108, 37, 0.3, '#222'));
  let py = 44;
  out.push(pole(X0, py, SHIR, 9, '#ffe27a', 0.4));
  out.push(levo('Неделя', X0 + 2, py + 6.2, 4.0, { zhirno: true }));
  out.push(levo('Что повторить и прорешать', X0 + 26, py + 6.2, 4.0, { zhirno: true }));
  out.push(T('Дата', X0 + 139, py + 6.2, 4.0, { zhirno: true }));
  out.push(T('Готово', X0 + 162, py + 6.2, 4.0, { zhirno: true }));
  py += 9;
  PLAN_6_NEDEL.forEach(([ned, txt], i) => {
    const h = 23;
    if (i % 2 === 1) out.push(pole(X0, py, SHIR, h, '#f6f3e8', 0));
    out.push(pole(X0, py, SHIR, h, 'none', 0.3));
    out.push(liniya(X0 + 24, py, X0 + 24, py + h, 0.25, '#222'));
    out.push(liniya(X0 + 126, py, X0 + 126, py + h, 0.25, '#222'));
    out.push(liniya(X0 + 152, py, X0 + 152, py + h, 0.25, '#222'));
    out.push(levo(ned, X0 + 2, py + 12.5, 4.0, { zhirno: true }));
    const a = abzac(txt, X0 + 26, py + 8, 97, 3.9, { shag: 5.1 });
    out.push(...a.chasti);
    out.push(pole(X0 + 159, py + 8, 6.5, 6.5, 'none', 0.35));
    py += h;
  });
  const y = py + 14;
  out.push(levo('Советы перед работой:', X0, y, 4.6, { zhirno: true, c: OTV }));
  const tips = [
    '1. Сначала реши простые задания части 1, чтобы не терять время.',
    '2. В задачах на единицы измерения сначала переводи всё в одну меру.',
    '3. В части 2 обязательно записывай пояснения к действиям и ответ.',
    '4. Оставь 10 минут на проверку вычислений и перенос ответов.',
  ];
  tips.forEach((t, i) => out.push(levo(t, X0, y + 9 + i * 9, 4.2)));
  out.push(levo('Мои заметки:', X0, y + 48, 4.2, { zhirno: true }));
  out.push(liniya(X0, y + 57, 190, y + 57, 0.25, SER));
  out.push(liniya(X0, y + 66, 190, y + 66, 0.25, SER));
  return out;
}

const V4 = VARIANTY_8.slice(0, 4);

const LISTY_SPISOK = [
  {
    id: 'varianty',
    n: 'ВПР 5 класс математика: 4 варианта с местом для ответов',
    alt: 'четыре чёрно-белых варианта с местом для решения и ответов',
    t: '4 варианта в чёрно-белом виде',
    listy: listy(...V4.flatMap((v) => [1, 2].flatMap((c) => (c === 1 ? listyVarianta(v, 1, 0) : prostorno((n) => listyVarianta(v, 2, n))))).map((l) => () => l)),
  },
  {
    id: 'otvety',
    n: 'ВПР 5 класс математика: ответы ко всем вариантам',
    alt: 'ключи, баллы и короткие разборы к четырём вариантам',
    t: 'Ответы и баллы к 4 вариантам',
    listy: listy(...V4.map((v) => () => listOtvetyVarianta(v))),
  },
  {
    id: 'blank',
    n: 'ВПР 5 класс математика: бланк Мои баллы',
    alt: 'таблица для записи баллов по всем 17 заданиям и шкала отметок',
    t: 'Бланк «Мои баллы»',
    listy: listy(listBlank),
  },
  {
    id: 'pamyatka',
    n: 'ВПР 5 класс математика: памятка с правилами',
    alt: 'дроби, порядок действий, движение, площадь и объём на одном листе',
    t: 'Памятка с правилами 5 класса',
    listy: listy(listPamyatka),
  },
  {
    id: 'plan',
    n: 'ВПР 5 класс математика: план подготовки на 6 недель',
    alt: 'расписание повторения по неделям с графами для отметок',
    t: 'План подготовки на 6 недель',
    listy: listy(listPlan),
  },
];

export const NABORY = {
  vprma5: nabor(
    'vpr-po-matematike-5-klass',
    LISTY_SPISOK,
    [0, 2, 3, '#2a5db0'],
    [
      'ВПР 5 класс',
      'математика, 4 варианта',
      `${text('17 заданий', 60, 40, 11.5, 'b')}${text('24 балла · 90 мин', 60, 56, 8.2, 's')}${text('2027', 60, 74, 15, 'b').replace('<text', '<text style="fill:#b30062"')}`,
    ]
  ),
};

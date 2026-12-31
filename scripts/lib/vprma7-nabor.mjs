// Листы А4 для страницы «ВПР по математике 7 класс» (2027, базовый уровень): 5 наборов, строго через listy / nabor / vpr-potok.
import { COURSES, META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprma7-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprma7.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

const SHIR_RIS = { numline: 120, graph: 120, grid: 58, parallel: 92, triangle: 86 };

// Листы варианта: рисунки те же, что на экране; задания сами раскладываются по страницам.
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const a = abzacD(`${t.type}. ${t.prompt} (${ballySlovo(t.points)})`, 14, y0 + 3.2, SHIR, 4.2);
    const out = [...a.chasti];
    let y = a.niz - 1.8;
    if (t.type !== '15.2' && t.table && t.table.rows.length > 1) {
      const cols = t.table.headers.length;
      const cw = cols === 2 ? [48, 48] : Array(cols).fill(Math.floor(172 / cols));
      const rows = [t.table.headers, ...t.table.rows];
      const tb = tablica(16, y + 1, cw, 6.2, rows, { size: 3.4, shapka: 6.8, levyy: [0] });
      out.push(...tb.chasti);
      y = tb.niz + 1.5;
    }
    if (t.options) {
      if (t.options.length === 4) {
        for (let i = 0; i < 4; i += 2) {
          const r = [0, 1].map((j) => abzacD(`${i + j + 1}) ${t.options[i + j]}`, 18 + j * 86, y + 3.0, 82, 3.8));
          out.push(...r[0].chasti, ...r[1].chasti);
          y = Math.max(r[0].niz, r[1].niz) - 1.4;
        }
      } else {
        for (let i = 0; i < t.options.length; i++) {
          const r = abzacD(`${i + 1}) ${t.options[i]}`, 18, y + 3.0, 166, 3.8);
          out.push(...r.chasti);
          y = r.niz - 1.2;
        }
      }
    }
    if (t.svgType && t.type !== '5.2') {
      const r = svgNaList(svgZadaniya(t), 18, y + 1, SHIR_RIS[t.svgType] ?? 66);
      out.push(...r.chasti);
      y = r.niz + 0.5;
    }
    const m = mestoOtveta(18, y, 188, t.auto ? 0 : strok);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(
    shapkaVarianta(
      `ВПР · Математика, 7 класс · Вариант ${vi + 1}`,
      'Калькулятором не пользуйся. На работу – два урока по 45 минут.'
    ),
    bloki,
    { niz: 280, mezh: 5.5, bolshe: 40 }
  );
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 9, 2).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 1 листе А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} балла: алгебра 13, геометрия 7, вероятность и статистика 4`
  );
  const rows = [
    ['№', 'Ответ', 'Курс', 'Баллы'],
    ...all.map((t) => [t.type, t.displayAnswer, t.course === 'alg' ? 'Алг.' : t.course === 'geom' ? 'Геом.' : 'ВиС', String(t.points)]),
  ];
  const tb = tablica(12, 34, [20, 108, 30, 26], 9.8, rows, {
    size: 3.7,
    levyy: [1],
    shapka: 8.6,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  const noteY = Math.min(256, tb.niz + 6);
  const a = abzac('В заданиях 7, 8, 9, 12 и 14 ставь 2 балла за верное решение и ответ, 1 балл – за верный ход с одной вычислительной ошибкой.', 12, noteY, SHIR, 3.6);
  out.push(...a.chasti);
  const boxY = Math.max(a.niz + 3, 258);
  out.push(pole(12, boxY, 184, 278 - boxY, 'none', 0.25));
  out.push(levo('Итог: Алгебра ___/13 · Геометрия ___/7 · ВиС ___/4', 16, boxY + 8, 3.9, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 7 класс',
    'Отмечай баллы после каждого пробного варианта и следи за ростом'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Σ', 'Всего баллов', '24', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [16, 94, 16, 15, 15, 15, 15], 9.2, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 8.6,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 5, 234);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметки по курсам (базовый уровень):', 16, scaleY + 7, 3.9, { zhirno: true, c: OTV }));
  out.push(levo('Алгебра (13): «2» 0–2, «3» 3–5, «4» 6–9, «5» 10–13', 16, scaleY + 15, 3.7, { zhirno: true }));
  out.push(levo('Геометрия (7): «2» 0, «3» 1–2, «4» 3–4, «5» 5–7', 16, scaleY + 22, 3.7, { zhirno: true }));
  out.push(levo('ВиС (4): «2» 0, «3» 1, «4» 2–3, «5» 4', 16, scaleY + 29, 3.7, { zhirno: true }));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами 7 класса
const listPamyatka = () => pamyatka('Памятка · Математика 7 класс', [
  ['Степени с натуральным показателем', [
    'При умножении степеней с одинаковым основанием показатели складываются, при делении – вычитаются.',
    ['a² · a³ = a⁵     и     (a · b)³ = a³ · b³'],
  ]],
  ['Формулы сокращённого умножения', [
    ['(a + b)² = a² + 2ab + b²'],
    ['(a − b)² = a² − 2ab + b²     и     a² − b² = (a − b)(a + b)'],
  ]],
  ['Линейные уравнения и проценты', [
    'Перенося слагаемое через «=», меняй его знак. Второе изменение процента всегда считается от новой цены.',
    ['Новая цена = старая · (1 + p : 100)'],
  ]],
  ['Среднее взвешенное и статистика', [
    'Размах равен разности наибольшего и наименьшего значений. Сначала убери явный выброс.',
    ['Медиана чётного ряда = среднее двух средних чисел'],
  ]],
  ['Углы и треугольники', [
    'Сумма углов треугольника равна 180°. Внешний угол равен сумме двух внутренних углов, не смежных с ним.',
    'Биссектриса делит угол пополам. В равнобедренном треугольнике углы при основании равны.',
  ]],
  ['Параллельные прямые и секущая', [
    'Накрест лежащие и соответственные углы равны. Сумма внутренних односторонних углов равна 180°.',
  ]],
  ['Отметки по курсам (ВПР 2027, базовый уровень)', [
    'Алгебра (13): «3» с 3, «4» с 6, «5» с 10 баллов. Геометрия (7): «3» с 1, «4» с 3, «5» с 5.',
    'Вероятность и статистика (4): «3» с 1, «4» с 2, «5» за 4 балла.',
  ]],
], { size: 4.5, verh: 33, niz: 280 });

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую выполненную неделю перед ВПР 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 36, [28, 134, 24], 24, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 36 + 10 + i * 24 + 8.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 200);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как заниматься дома:', 18, boxY + 9, 4.3, { zhirno: true, c: OTV }));
  const tips = [
    '1. Решай 3–4 раза в неделю по 30–40 минут без калькулятора.',
    '2. После каждого варианта выписывай номера с ошибками в бланк «Мои баллы».',
    '3. На 6-й неделе напиши один полный вариант с перерывом 10 минут между частями.',
    '4. В заданиях 7, 8, 9, 12 и 14 обязательно записывай решение и пояснения.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 18, ty, SHIR, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моей работы: ____________________', 18, 268, 4.1, { zhirno: true }));
  out.push(T('План подготовки на 6 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">7 класс</text>`;

export const NABORY = {
  vprma7: nabor(
    'vpr-po-matematike-7-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по математике 7 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по математике 7 класс: ответы ко всем вариантам',
        alt: 'ответы и баллы по курсам к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ВПР по математике 7 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку по курсам',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по математике 7 класс: памятка с правилами',
        alt: 'основные формулы и правила 7 класса на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по математике 7 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 7 класс', 'варианты и ответы', iconSvg]
  ),
};

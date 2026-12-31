// Листы А4 для страницы «ВПР по математике 6 класс»: 5 наборов, строго через listy / dva / nabor.
import { META, STRUCTURE, TASKS, WEEKLY_PLAN } from '../../site/js/engine/vprma6-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprma6.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

const SHIR_RIS = { bar: 84, grid: 52, numline: 110, sym: 62, circle: 54, cutcircle: 54 };
// Листы варианта: рисунки те же, что на экране; задания сами раскладываются по страницам.
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const a = abzacD(`${t.type}. ${t.prompt} (${ballySlovo(t.points)})`, 14, y0 + 3.2, 184, 4.3); const out = [...a.chasti]; let y = a.niz - 2;
    if (t.options) for (let i = 0; i < 4; i += 2) { const r = [0, 1].map((j) => abzacD(`${i + j + 1}) ${t.options[i + j]}`, 18 + j * 90, y + 3.2, 86, 4)); out.push(...r[0].chasti, ...r[1].chasti); y = Math.max(r[0].niz, r[1].niz) - 1.6; }
    if (t.svgType) { const r = svgNaList(svgZadaniya(t), 18, y, SHIR_RIS[t.svgType] ?? 60); out.push(...r.chasti); y = r.niz - 1; }
    const m = mestoOtveta(18, y, 196, t.auto ? 0 : strok); out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(shapkaVarianta(`ВПР · Математика, 6 класс · Вариант ${vi + 1}`, 'Калькулятором не пользуйся. На всю работу – 90 минут.'), bloki);
}
const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n)).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 1 листе А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} балла · 0–5: «2», 6–11: «3», 12–16: «4», 17–22: «5»`
  );
  const rows = [
    ['№', 'Ответ', 'Баллы'],
    ...all.map((t) => [t.type, t.displayAnswer, String(t.points)]),
  ];
  const tb = tablica(12, 34, [24, 134, 28], 11.2, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 9,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  const noteY = Math.min(266, tb.niz + 8);
  const a = abzac('В заданиях 12–16 засчитывай 2 балла за верное решение и ответ, 1 балл – за верный ход с одной вычислительной ошибкой.', 12, noteY, SHIR, 3.8);
  out.push(...a.chasti);
  out.push(pole(12, Math.max(a.niz + 3, 256), 186, 278 - Math.max(a.niz + 3, 256), 'none', 0.25));
  out.push(levo('Итог ученика: ____ из 22 баллов · отметка: ____', 16, 272, 4.0, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ВПР 6 класс',
    'Отмечай баллы после каждого пробного варианта и следи за ростом'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Σ', 'Всего баллов', '22', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [14, 96, 16, 15, 15, 15, 15], 10.6, rows, {
    size: 3.7,
    levyy: [1],
    shapka: 9,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 6, 232);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку:', 18, scaleY + 7, 4.2, { zhirno: true, c: OTV }));
  out.push(levo('0–5 → «2»      6–11 → «3»      12–16 → «4»      17–22 → «5»', 18, scaleY + 15, 4.2, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: _______________________________________', 18, scaleY + 25, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами 6 класса
const listPamyatka = () => pamyatka('Памятка · Математика 6 класс', [
  ['Отрицательные числа и модуль', [
    'Минус на минус даёт плюс, минус на плюс даёт минус.',
    ['|−5| = 5;   |5| = 5;   |0| = 0'],
  ]],
  ['Обыкновенные дроби', [
    'Сложение и вычитание: приведи к общему знаменателю.',
    ['a/b : c/d = a/b · d/c'],
  ]],
  ['Часть числа и проценты', [
    '1 % = 0,01. Чтобы найти p % от числа, умножь число на p и раздели на 100.',
    ['Целое по части: значение : числитель · знаменатель'],
  ]],
  ['Уравнения и среднее арифметическое', [
    'Перенося слагаемое через «=», меняй его знак на противоположный.',
    ['Среднее = сумма всех чисел : их количество'],
  ]],
  ['Окружность и круг (π ≈ 3,14)', [
    ['C = 2 · π · R     и     S = π · R²'],
    'У равнобедренного треугольника 1 ось симметрии, у прямоугольника – 2, у квадрата – 4.',
  ]],
  ['Движение по реке и совместная работа', [
    'Скорость по течению = своя + течение. Против течения = своя − течение.',
    ['Вместе за 1 ч: 1/a + 1/b'],
  ]],
  ['Шкала перевода баллов (всего 22 балла)', [
    ['0–5 → «2»     6–11 → «3»     12–16 → «4»     17–22 → «5»'],
  ]],
], { size: 4.8, verh: 33, niz: 282 });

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
    size: 4.1,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 36 + 10 + i * 24 + 8.5, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 200);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Памятка для занятий дома:', 18, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 3–4 раза в неделю по 30–40 минут без калькулятора.',
    '2. После каждого варианта выписывай номера с ошибками в бланк «Мои баллы».',
    '3. На 6-й неделе реши один полный вариант с перерывом 10 минут между частями.',
    '4. В заданиях 12–16 обязательно записывай действия и пояснения к ответу.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 18, ty, 172, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моей работы: ____________________', 18, 268, 4.2, { zhirno: true }));
  out.push(T('План подготовки на 6 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">6 класс</text>`;

export const NABORY = {
  vprma6: nabor(
    'vpr-po-matematike-6-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по математике 6 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по математике 6 класс: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ВПР по математике 6 класс: бланк «Мои баллы»',
        alt: 'таблица баллов за все варианты',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по математике 6 класс: памятка с правилами',
        alt: 'основные формулы и правила 6 класса на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по математике 6 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 6 класс', 'варианты и ответы', iconSvg]
  ),
};


// Листы А4 для страницы «ВПР по физике 8 класс»: 5 наборов, строго через listy / nabor / vpr-potok.
import { CONSTANTS, FORMULAS, META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprfiz8-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya } from '../../site/js/engine/vprfiz8.js';
import { levo, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// Листы варианта: рисунки и условия, автоматическая раскладка по страницам
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    const lines = t.prompt.split('\n');
    const a = abzacD(`${t.type}. ${lines[0]} (${ballySlovo(t.points).replace(' ', '\u00a0')})`, 14, y0 + 3.2, SHIR + 8, 4.5);
    out.push(...a.chasti);
    let y = a.niz - 1.5;

    if (lines.length > 1) {
      for (const ln of lines.slice(1)) {
        const c = abzacD(ln.trim(), 18, y + 2.5, SHIR + 4, 4.4);
        out.push(...c.chasti);
        y = c.niz - 1.4;
      }
      y += 1.0;
    }

    if (t.svgType) {
      const wSvg = t.svgType === 'graph' ? 104 : 96;
      const r = svgNaList(svgZadaniya(t), 18, y + 1.0, wSvg);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }

    const linesForAns = t.auto ? Math.min(strok, 2) : Math.min(strok + 1, 5);
    const m = mestoOtveta(18, y, 192, linesForAns);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(`ВПР · Физика, 8 класс · Вариант ${vi + 1}`, 'Два урока по 45 минут. Черновик можно вести на полях.'),
    bloki,
    { niz: 278, mezh: 5.5, bolshe: 22 }
  ).map((l) => [...l, T(`Вариант ${vi + 1}`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 4, 1).map((l) => () => l));

// Ответы и баллы к одному варианту (1 вариант = 1 лист А4, без обрезанных строк)
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · 0–4: «2», 5–9: «3», 10–14: «4», 15–18: «5»`
  );
  const verh = out.length;
  let y;
  for (const k of [1.3, 1.22, 1.14, 1.07, 1]) {
  out.length = verh;
  y = 36;
  for (const t of all) {
    const ans = `${t.answer}${t.auto && t.unit ? ' ' + t.unit : ''}`.replace(/\s+/g, ' ').trim();
    const head = abzacD(`№ ${t.type} (${ballySlovo(t.points)}): ${ans}`, 14, y, SHIR + 8, 3.85 * k, { zhirno: true, c: OTV });
    out.push(...head.chasti);
    y = head.niz - 0.5;
    if (!t.auto && t.rubric) {
      const rub = abzacD(t.rubric.join(' '), 18, y + 1, SHIR + 4, 3.35 * k, { c: '#444' });
      out.push(...rub.chasti);
      y = rub.niz + 1.8;
    } else {
      y += 2.2;
    }
    y += (k - 1) * 9;
  }
  if (y < 250) break;
  }
  const boxTop = Math.max(y + 4, 258);
  if (boxTop < 274) {
    out.push(pole(12, boxTop, 186, 278 - boxTop, '#fffdf3', 0.3));
    out.push(levo('Твой итог: ____ из 18 баллов · отметка: ____', 16, Math.min(boxTop + 10, 272), 4.0, { c: OTV, zhirno: true }));
  }
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · Физика 8 класс',
    'Отмечай баллы после каждого пробного варианта и смотри на свой рост'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic.replace(/\s*\([^)]*\)/g, ''), pts, '', '', '', '']),
    ['Σ', 'Всего баллов за работу', '18', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [14, 96, 16, 15, 15, 15, 15], 13.5, rows, {
    size: 3.7,
    levyy: [1],
    shapka: 9.5,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 10, 212);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов в отметку:', 18, scaleY + 9, 4.3, { zhirno: true, c: OTV }));
  out.push(levo('0–4: «2» · 5–9: «3» · 10–14: «4» · 15–18: «5»', 18, scaleY + 20, 4.3, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: __________________________', 18, scaleY + 34, 4.0));
  out.push(levo('Дата проверки: ______________________________________', 18, scaleY + 46, 4.0));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с формулами и справочной таблицей
function listPamyatka() {
  const out = zagolovok(
    'Памятка · Физика 8 класс',
    'Главные формулы и справочные числа из таблицы на странице'
  );
  const fRows = [
    ['Величина / закон', 'Формула', 'СИ'],
    ...FORMULAS.slice(0, 12).map(([n, f, u]) => [n, f, u]),
  ];
  const t1 = tablica(12, 33, [76, 86, 24], 9.2, fRows, { size: 3.6, levyy: [0, 1], shapka: 9 });
  out.push(...t1.chasti);

  let y = t1.niz + 7;
  out.push(levo('Постоянные величины (справочник):', 12, y, 4.1, { zhirno: true, c: OTV }));
  y += 6;
  const constLines = [
    `g = ${CONSTANTS.g} Н/кг · c воды = ${CONSTANTS.cWater} Дж/(кг·°С) · c льда = ${CONSTANTS.cIce} Дж/(кг·°С)`,
    `c железа = ${CONSTANTS.cIron} · c алюминия = ${CONSTANTS.cAluminum} · c меди = ${CONSTANTS.cCopper} Дж/(кг·°С)`,
    `ρ воды = ${CONSTANTS.rhoWater} кг/м³ · λ льда = 330 кДж/кг · L воды = 2300 кДж/кг`,
  ];
  for (const s of constLines) {
    const a = abzacD(s, 12, y, SHIR + 10, 3.9);
    out.push(...a.chasti);
    y = a.niz + 1.2;
  }

  y += 3;
  const rRows = [
    ['Металл / сплав', 'ρ, Ом·мм²/м', 'Топливо', 'q, МДж/кг'],
    ['Серебро', '0,016', 'Дрова сухие', '10'],
    ['Медь', '0,017', 'Торф', '14'],
    ['Золото', '0,024', 'Каменный уголь', '27'],
    ['Алюминий', '0,028', 'Спирт', '27'],
    ['Железо', '0,10', 'Природный газ', '44'],
    ['Нихром', '1,1', 'Керосин / бензин', '46'],
  ];
  const t2 = tablica(12, y, [46, 36, 58, 46], 8.6, rRows, { size: 3.6, levyy: [0, 2], shapka: 9 });
  out.push(...t2.chasti);

  const scaleTop = Math.max(t2.niz + 6, 256);
  if (scaleTop < 274) {
    out.push(pole(12, scaleTop, 186, 278 - scaleTop, '#fff3c9', 0.35));
    out.push(levo('Шкала (18 баллов): 0–4 «2» · 5–9 «3» · 10–14 «4» · 15–18 «5»', 16, Math.min(scaleTop + 10, 272), 4.0, { zhirno: true }));
  }
  out.push(T('Памятка по физике 8 класс', 105, 286, 3.4, { c: SER }));
  return out;
}

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую неделю перед ВПР 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 36, [28, 134, 24], 23, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 36 + 10 + i * 23 + 8, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 198);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться дома:', 18, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 3 раза в неделю по 35–40 минут.',
    '2. После каждого варианта переноси баллы в бланк «Мои баллы».',
    '3. Перед расчётом всегда переводи граммы, минуты и литры в СИ.',
    '4. В задачах № 5 и № 10 обязательно записывай решение по шагам.',
  ];
  let ty = boxY + 19;
  for (const s of tips) {
    const a = abzacD(s, 18, ty, 172, 4.4);
    out.push(...a.chasti);
    ty = a.niz + 3.5;
  }
  out.push(levo('Дата моей работы: ______________________', 18, 268, 4.2, { zhirno: true }));
  out.push(T('План подготовки на 6 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="11" font-weight="700" text-anchor="middle" fill="#b30062">8 класс</text>`;

export const NABORY = {
  vprfiz8: nabor(
    'vpr-po-fizike-8-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по физике 8 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с чертежами и местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по физике 8 класс: ответы и баллы',
        alt: 'ответы и критерии к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ВПР по физике 8 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по физике 8 класс: памятка с формулами',
        alt: 'формулы и справочная таблица величин 8 класса',
        t: 'Памятка с формулами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по физике 8 класс: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 8 класс', 'физика: варианты', iconSvg]
  ),
};

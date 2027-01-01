// Листы А4 для страницы «ОГЭ по географии 2027»: 5 наборов, строго через listy / dva / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/ogegeo-dannye.js';
import { ballySlovo, gotovyyVariant, svgZadaniya, uslovieVVariante } from '../../site/js/engine/ogegeo.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// Печатная очистка редких знаков для PT Sans (‰ -> промилле, ′ -> ')
const pechText = (s) => String(s ?? '')
  .replace(/′/g, "'")
  .replace(/\u2014/g, '–');

// Листы одного варианта с рисунками и местом для ответов
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    const stroki = (['10', '11'].includes(t.type) ? `${t.prompt} План – в задании 9.` : uslovieVVariante(t)).split('\n');
    let y = y0;
    stroki.forEach((st, i) => {
      const a = abzacD(pechText(`${i ? '' : `${t.type}. `}${st.trim()}${i ? '' : ` (${ballySlovo(t.points)})`}`), i ? 18 : 14, y + (i ? 3 : 3.4), i ? SHIR - 4 : SHIR, i ? 4.2 : 4.4);
      out.push(...a.chasti);
      y = a.niz - 1.3;
    });

    if (t.options) {
      for (let i = 0; i < 4; i += 2) {
        const r = [0, 1].map((j) => abzac(pechText(`${i + j + 1}) ${t.options[i + j]}`), 18 + j * 86, y + 3, 80, 4.2));
        out.push(...r[0].chasti, ...r[1].chasti);
        y = Math.max(r[0].niz, r[1].niz) - 1.2;
      }
    }

    if (t.svgType && t.type !== '10' && t.type !== '11') {
      const r = svgNaList(pechText(svgZadaniya(t)), 18, y + 1, t.type === '9' ? 122 : 108);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }

    const m = mestoOtveta(18, y, 192, t.auto ? 0 : Math.min(strok, 3));
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(`ОГЭ · География · Вариант ${vi + 1}`, 'На всю работу даётся 150 минут. Пользуйся атласами, линейкой и калькулятором.'),
    bloki,
    { niz: 280, mezh: 5, bolshe: 18 }
  ).map((l) => [...l, T(`Вариант ${vi + 1}`, 105, 286, 3.4, { c: SER })]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 1 лист А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} балл · 0–11: «2», 12–18: «3», 19–25: «4», 26–31: «5»`
  );
  const krat = all.filter((t) => t.auto);
  const pol = Math.ceil(krat.length / 2);
  const otv = (t) => (t ? [t.type, pechText(t.options && t.displayAnswer.length > 38 ? t.answer : t.displayAnswer).replace(/\s+/g, ' ').trim()] : ['', '']);
  const rows = [
    ['№', 'Ответ', '№', 'Ответ'],
    ...Array.from({ length: pol }, (_, k) => [...otv(krat[k]), ...otv(krat[k + pol])]),
  ];
  const tb = tablica(12, 31, [12, 81, 12, 81], 8, rows, {
    size: 3.8,
    levyy: [1, 3],
    shapka: 8,
    cveta: (_, k) => (k % 2 ? OTV : null),
  });
  out.push(...tb.chasti);
  let y = tb.niz + 7;
  for (const t of all.filter((x) => !x.auto)) {
    const a = abzacD(pechText(`№ ${t.type} (${ballySlovo(t.points)}). ${t.displayAnswer.replace(/\s+/g, ' ')}`), 12, y, 184, 4, { c: OTV });
    out.push(...a.chasti);
    y = a.niz + 3;
  }
  const boxTop = Math.max(y, 258);
  out.push(pole(12, boxTop, 186, 280 - boxTop, 'none', 0.25));
  out.push(levo('Твой итог: ____ из 31 балла · отметка: ____', 16, boxTop + 9, 4.0, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы» · ОГЭ по географии',
    'Отмечай баллы после каждого пробного варианта и следи за ростом'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, , pts]) => [num, topic, String(pts), '', '', '', '']),
    ['Σ', 'Всего за работу', '31', '', '', '', ''],
  ];
  const tb = tablica(12, 31, [14, 102, 14, 14, 14, 14, 14], 6.8, rows, {
    size: 3.25,
    levyy: [1],
    shapka: 8,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 4, 252);
  out.push(pole(12, scaleY, 186, 280 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала (по 2026 г.): 0–11 «2» · 12–18 «3» · 19–25 «4» · 26–31 «5»', 16, scaleY + 9, 3.9, { zhirno: true, c: OTV }));
  out.push(levo('Рекомендуемый порог в профильный класс: 23 балла', 16, scaleY + 17, 3.6));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами по географии
const listPamyatka = () => pamyatka('Памятка · ОГЭ по географии', [
  ['Масштаб и расстояния', [
    'Переведи численный масштаб в именованный: убери два нуля, получишь метры в 1 см.',
    ['1:10 000 = в 1 см 100 м · 1:50 000 = в 1 см 500 м'],
  ]],
  ['Азимут и стороны горизонта', [
    'Азимут отсчитывается от севера (0°) по часовой стрелке.',
    ['С = 0° · СВ = 45° · В = 90° · ЮВ = 135°'],
    ['Ю = 180° · ЮЗ = 225° · З = 270° · СЗ = 315°'],
  ]],
  ['Температура, давление, солёность', [
    'При подъёме на 1 км температура падает примерно на 6 °C.',
    'При подъёме на 10,5 м давление падает примерно на 1 мм рт. ст.',
    'Солёность 1 ‰ (промилле) – это 1 г соли в 1 литре воды.',
  ]],
  ['Циклоны и антициклоны', [
    'Циклон (Н): низкое давление, воздух поднимается, облачно и осадки.',
    'Антициклон (В): высокое давление, воздух опускается, ясно и сухо.',
  ]],
  ['Солнце и часовые зоны', [
    '22 июня зенит над Северным тропиком. 22 декабря – над Южным тропиком.',
    'Новый год встречают раньше на востоке. В России 11 часовых зон (от МСК−1 до МСК+9).',
  ]],
  ['Население', [
    ['Естественный прирост = рождаемость − смертность'],
    ['Миграционный прирост = прибывшие − выбывшие'],
    'Плотность населения = численность : площадь территории.',
  ]],
  ['Шкала перевода (всего 31 балл, по 2026 г.)', [
    ['0–11: «2» · 12–18: «3» · 19–25: «4» · 26–31: «5»'],
  ]],
], { size: 4.5, verh: 32, niz: 280 });

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую неделю перед ОГЭ по географии'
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
  out.push(levo('Как готовиться дома:', 18, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируйся 3 раза в неделю по 40 минут с атласами 7–9 классов.',
    '2. После каждого варианта записывай ошибки в бланк «Мои баллы».',
    '3. На 6-й неделе реши полный вариант за 150 минут с калькулятором.',
    '4. В задании 12 всегда пиши два разных географических довода.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 18, ty, 172, 4.0);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата экзамена: ____________________', 18, 268, 4.2, { zhirno: true }));
  out.push(T('План подготовки на 6 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ОГЭ</text><text x="60" y="64" font-size="10" font-weight="700" text-anchor="middle" fill="#b30062">география</text>`;

export const NABORY = {
  ogegeo: nabor(
    'oge-po-geografii',
    [
      {
        id: 'varianty',
        n: 'ОГЭ по географии: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ОГЭ по географии: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ОГЭ по географии: бланк «Мои баллы»',
        alt: 'таблица баллов по 30 заданиям и шкала отметок',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ОГЭ по географии: памятка с правилами',
        alt: 'основные формулы и правила по географии на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ОГЭ по географии: план на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ОГЭ география', 'варианты и памятка', iconSvg]
  ),
};

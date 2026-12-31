// Листы А4 для страницы «ЕГЭ по географии 2027»: 5 наборов, строго через listy / nabor / vpr-potok.
import {
  FORMULAS, META, READING_TEXTS, SCALE_EGE, STRUCTURE, WEEKLY_PLAN,
  gotovyyVariant, strokiLista, svgZadaniya,
} from '../../site/js/engine/egegeo.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, podval, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';
import { naTy } from './vpru-listy.mjs';

const SHIR = 172;
const SER = '#777';
const SHIR_RIS = { karta: 118, sectors: 118, isolines: 116, migbars: 118, erosion: 118, pyramid: 118 };

const bezRedkih = (s) => String(s ?? '')
  .replace(/→/g, '–')
  .replace(/≥/g, 'не менее ')
  .replace(/≤/g, 'не более ')
  .replace(/‰/g, ' промилле')
  .replace(/\u2014/g, '–')
  .replace(/\s+/g, ' ')
  .trim();

function blokTeksta(rtKey) {
  const rt = READING_TEXTS[rtKey];
  return (y0) => {
    const out = [];
    const a = abzacD(`Текст «${rt.title}» (для заданий 21–23). ${rt.text}`, 14, y0 + 2.5, SHIR + 6, 4.4);
    out.push(...a.chasti);
    return { chasti: out, niz: a.niz - 1.5 };
  };
}

// Листы варианта: задания раскладываются по страницам автоматически через vpr-potok
function listyVarianta(vi, strok) {
  const seenTexts = new Set();
  const bloki = [];
  for (const t of gotovyyVariant(vi)) {
    if (t.textKey && !seenTexts.has(t.textKey)) {
      seenTexts.add(t.textKey);
      bloki.push(blokTeksta(t.textKey));
    }
    bloki.push((y0) => {
      const out = [];
      let q = y0 + 3.0;
      const lines = strokiLista(bezRedkih(naTy(t.prompt)));
      lines.forEach((s, i, vse) => {
        const suffix = i === vse.length - 1 ? ` (${t.maxPoints}\u00a0б.)` : '';
        const a = abzacD(`${i ? '' : `${t.type}. `}${s}${suffix}`, i ? 19 : 14, q, i ? SHIR - 1 : SHIR + 4, 4.8);
        out.push(...a.chasti);
        q = a.niz;
      });
      let y = q - 1.0;
      if (t.svgType) {
        const r = svgNaList(svgZadaniya(t), 18, y, SHIR_RIS[t.svgType] ?? 98, { beliy: true });
        out.push(...r.chasti);
        y = r.niz - 0.5;
      }
      const nStr = t.part === 2 ? Math.max(strok, 2) : strok;
      const m = mestoOtveta(18, y, 196, nStr, t.part === 2 ? 'Ответ (кратко или по шагам):' : 'Ответ:');
      out.push(...m.chasti);
      return { chasti: out, niz: m.niz };
    });
  }
  return stranicy(
    shapkaVarianta(
      `ЕГЭ · География · Вариант ${vi + 1}`,
      'На всю работу – 180 минут. Можно пользоваться картами, стат. приложением и калькулятором.'
    ),
    bloki,
    { niz: 278, mezh: 4.5, bolshe: 12 }
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант на 2 листах А4 (чтобы ответы 2 части были полными и крупными)
function stranicyOtvety(vi) {
  const all = gotovyyVariant(vi);
  const p1 = all.filter((t) => t.part === 1);
  const p2 = all.filter((t) => t.part === 2);

  // Лист 1: Часть 1 (задания 1–21)
  const out1 = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1} (часть 1)`,
    'Максимум за часть 1 – 23 балла · В № 5 и № 12 по 2 балла'
  );
  const rows1 = [
    ['№', 'Ответ', 'Балл'],
    ...p1.map((t) => [t.type, bezRedkih(t.displayAnswer), String(t.maxPoints)]),
  ];
  const tb1 = tablica(12, 32, [18, 144, 24], 9.2, rows1, {
    size: 3.9,
    levyy: [1],
    shapka: 9.5,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out1.push(...tb1.chasti);
  const noteY = Math.max(tb1.niz + 6, 238);
  out1.push(pole(12, noteY, 186, 276 - noteY, '#fffdf3', 0.3));
  const a1 = abzac(
    'Сверь свои ответы части 1. В № 6, 9, 10 и 12 порядок цифр не важен. В № 5 и 12 за одну ошибку ставь 1 балл. Порог для сдачи – 37 тестовых (9 первичных).',
    16, noteY + 7, SHIR, 3.8
  );
  out1.push(...a1.chasti);
  out1.push(levo('Итог за часть 1: ____ из 23 баллов', 16, 269, 4.1, { c: OTV, zhirno: true }));
  out1.push(T(`Ключ · Вариант ${vi + 1} · лист 1 из 2`, 105, 286, 3.4, { c: SER }));

  // Лист 2: Часть 2 (задания 22–29) – настоящие полные ответы
  const out2 = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1} (часть 2)`,
    'Максимум за часть 2 – 15 баллов · Сравни по смыслу'
  );
  let y = 34;
  for (const t of p2) {
    out2.push(levo(`№ ${t.type} (${t.maxPoints} б.).`, 14, y, 4.2, { zhirno: true, c: OTV }));
    const a = abzac(bezRedkih(t.displayAnswer), 14, y + 5.8, SHIR + 4, 4.0);
    out2.push(...a.chasti);
    y = a.niz + 5.5;
  }
  const boxY = Math.max(y + 2, 250);
  if (boxY < 274) {
    out2.push(pole(12, boxY, 186, 276 - boxY, '#fffdf3', 0.3));
    out2.push(levo('Итог: ____ из 38 первичных · тестовый: ____ из 100', 16, boxY + 9, 4.1, { c: OTV, zhirno: true }));
  }
  out2.push(T(`Ключ · Вариант ${vi + 1} · лист 2 из 2`, 105, 286, 3.4, { c: SER }));

  return [() => out1, () => out2];
}

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай баллы после каждого пробного варианта ЕГЭ по географии'
  );
  const rows = [
    ['№', 'Тема задания', 'М.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, String(pts), '', '', '', '']),
    ['Σ', 'Всего первичных баллов', '38', '', '', '', ''],
  ];
  const tb = tablica(12, 31, [12, 108, 12, 13.5, 13.5, 13.5, 13.5], 6.8, rows, {
    size: 3.3,
    levyy: [1],
    shapka: 8,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 5, 245);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Перевод первичных в тестовые (шкала 2026 года):', 16, scaleY + 6.5, 3.8, { zhirno: true, c: OTV }));
  out.push(levo('9 = 37 (порог), 11 = 40 (вуз), 19 = 51, 25 = 59, 31 = 68, 35 = 86, 38 = 100', 16, scaleY + 13.5, 3.6, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: ________________________________', 16, scaleY + 22, 3.6));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с формулами и шкалой перевода баллов
const listPamyatka = () => pamyatka('Памятка · ЕГЭ по географии', [
  ['Главные формулы для расчётов', FORMULAS.slice(0, 8).map(([nm, f]) => `${nm}: ${f}`)],
  ['Погода и время', FORMULAS.slice(8).map(([nm, f]) => `${nm}: ${f}`)],
  ['Порядок цифр в ответах части 1', [
    'В № 6, 9, 10 и 12 порядок цифр не важен.',
    'В № 2, 3, 4, 5, 7, 8, 11, 13, 19 и 20 порядок строго обязателен.',
    'В заданиях № 14, 15 и 16 в бланк записывай только число, без единиц измерения.',
  ]],
  ['Шкала перевода баллов (2026 год)', [
    [`9 = ${SCALE_EGE[9]} (порог),  11 = ${SCALE_EGE[11]} (вуз),  19 = ${SCALE_EGE[19]}`,
     `25 = ${SCALE_EGE[25]},  31 = ${SCALE_EGE[31]},  35 = ${SCALE_EGE[35]},  38 = ${SCALE_EGE[38]}`],
  ]],
  ['Частичные баллы', [
    '№ 5 (3 пропуска) и № 12 (все верные) дают до 2 баллов; одна ошибка даёт 1 балл.',
    'Часть 2 (№ 22–29): максимум 15 баллов. В № 29 до 3 баллов (К1 до 2 б. + К2 1 б.).',
  ]],
  ['Что взять с собой на экзамен', [
    'Непрограммируемый калькулятор и чёрную гелевую или капиллярную ручку.',
    'Карты России, политическую карту мира и стат. приложения выдают вместе с КИМ.',
  ]],
], { size: 5.0, verh: 32, niz: 282 });

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ЕГЭ 2027'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 34, [28, 134, 24], 19, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 10 + i * 19 + 6, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 206);
  out.push(pole(12, boxY, 186, 278 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как заниматься дома:', 16, boxY + 9, 4.2, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируй 3–4 раза в неделю по 40–50 минут с картой и стат. таблицами.',
    '2. В задачах № 14–16 и № 28 всегда проверяй знак «−» и полушарие.',
    '3. После каждого варианта отмечай баллы в бланке «Мои баллы».',
    '4. На 8-й неделе реши полный вариант за 180 минут по таймеру.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 3.8);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моего экзамена: ____________________', 16, 270, 4.0, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ЕГЭ</text><text x="60" y="64" font-size="10.5" font-weight="700" text-anchor="middle" fill="#b30062">География</text>`;

export const NABORY = {
  egegeo: nabor(
    'ege-po-geografii',
    [
      {
        id: 'varianty',
        n: 'ЕГЭ по географии: 4 варианта А4',
        alt: 'четыре варианта с картами, диаграммами и местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ЕГЭ по географии: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам, включая часть 2',
        t: 'Ответы и баллы (8 листов)',
        listy: listy(...stranicyOtvety(0), ...stranicyOtvety(1), ...stranicyOtvety(2), ...stranicyOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ЕГЭ по географии: бланк «Мои баллы»',
        alt: 'таблица баллов по 29 номерам и шкала перевода',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ЕГЭ по географии: памятка с формулами',
        alt: 'формулы для расчётов, правила записи и шкала перевода баллов',
        t: 'Памятка с формулами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ЕГЭ по географии: план подготовки на 8 недель',
        alt: 'понедельный план подготовки с галочками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ЕГЭ 2027', 'география', iconSvg]
  ),
};

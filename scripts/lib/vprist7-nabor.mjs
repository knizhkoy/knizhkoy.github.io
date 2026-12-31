// Листы А4 для страницы «ВПР по истории 7 класс 2027»: 5 наборов, строго через listy / nabor / vpr-potok.
import { GRADE_SCALE, META, RULERS_TABLE, STRUCTURE, TERMS_TABLE, WEEKLY_PLAN } from '../../site/js/engine/vprist7-dannye.js';
import { gotovyyVariant, strokiLista, svgZadaniya } from '../../site/js/engine/vprist7.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, listyOtvetov, mestoOtveta, podval, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// Листы варианта: задания раскладываются по страницам через vpr-potok
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    let q = y0 + 3.2;
    strokiLista(t.prompt).forEach((s, i, vse) => {
      const prefix = i ? '' : `${t.type}. `;
      const suffix = i === vse.length - 1 ? ` (${t.maxPoints}\u00a0${t.maxPoints === 1 ? 'балл' : 'балла'})` : '';
      const a = abzacD(`${prefix}${s}${suffix}`, i ? 18 : 14, q, i ? SHIR - 4 : SHIR, 4.3);
      out.push(...a.chasti);
      q = a.niz;
    });
    let y = q - 1.0;
    if (t.svgType) {
      const wRis = t.svgType === 'culture_set' ? 112 : t.svgType.startsWith('memorial_') ? 84 : 92;
      const r = svgNaList(svgZadaniya(t), 18, y, wRis);
      out.push(...r.chasti);
      y = r.niz - 0.5;
    }
    const needLines = t.kind === 'open' ? Math.max(strok, 2) : 1;
    const m = mestoOtveta(18, y, 194, needLines, 'Ответ:');
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(
      `ВПР · История 7 класс · Вариант ${vi + 1}`,
      'На всю работу даётся 45 минут (по описанию ВПР 2027 года). Удачи!'
    ),
    bloki
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 4, 1).map((l) => () => l));

// Ответы к четырём вариантам
const otvetyPages = [0, 1, 2, 3].flatMap((vi) => listyOtvetov(gotovyyVariant(vi).map((x) => ({ ...x, points: x.maxPoints, auto: x.kind !== 'open', displayAnswer: x.kind === 'open' ? `${x.answer.replace(/[.\s]*$/, '.')} Оценка: ${x.criteria.slice(0, -1).join(' ')}` : x.displayAnswer })), { nazv: `Ответы и баллы · Вариант ${vi + 1}`, pod: `Максимум ${META.maxPoints} баллов · 0–5: «2», 6–10: «3», 11–15: «4», 16–20: «5»`, itog: 'Твой итог: ____ из 20 баллов · отметка: ____', klyuch: `Ключ к варианту ${vi + 1}` })).map((l) => () => l);

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай свои баллы после каждого пробного варианта ВПР по истории'
  );
  const rows = [
    ['№', 'Что проверяется', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, String(pts), '', '', '', '']),
    ['Σ', 'Всего баллов', '20', '', '', '', ''],
  ];
  const tb = tablica(12, 34, [12, 102, 14, 14.5, 14.5, 14.5, 14.5], 14, rows, {
    size: 3.6,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 6, 206);
  out.push(pole(12, scaleY, 186, 276 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов (по описанию ВПР 2027 года):', 16, scaleY + 9, 4.0, { zhirno: true, c: OTV }));
  const scaleStr = GRADE_SCALE.map(([a, b, g]) => `${a}–${b}: «${g}»`).join(';   ');
  out.push(levo(scaleStr, 16, scaleY + 19, 4.2, { zhirno: true }));
  out.push(levo('Какие номера нужно повторить перед следующей попыткой:', 16, scaleY + 32, 3.8));
  out.push(levo('______________________________________________________', 16, scaleY + 42, 3.8));
  out.push(levo('Цель на следующий вариант: ____ из 20 баллов (отметка ____)', 16, scaleY + 54, 3.9, { zhirno: true }));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правителями, датами и понятиями
const listPamyatka = () => pamyatka('Памятка · ВПР по истории 7 класс', [
  ['Правители России XVI–XVII веков', RULERS_TABLE.slice(0, 6).map(([years, name, ev]) => `${years} – ${name}: ${ev}.`)],
  ['Век XVII: первые Романовы', RULERS_TABLE.slice(6).map(([years, name, ev]) => `${years} – ${name}: ${ev}.`)],
  ['Важные понятия', TERMS_TABLE.slice(0, 5).map(([term, def]) => `${term} – ${def[0].toLowerCase()}${def.slice(1).replace(/\.$/, '')}.`)],
  ['Всеобщая история XVI–XVII веков', [
    '1498 – Васко да Гама открыл морской путь в Индию; 1519–1522 – кругосветное плавание Магеллана.',
    '1517 – начало Реформации в Германии (М. Лютер); 1555 – Аугсбургский религиозный мир.',
    '1588 – разгром Непобедимой армады; 1598 – Нантский эдикт во Франции.',
    '1618–1648 – Тридцатилетняя война и Вестфальский мир; 1649 – казнь Карла I в Англии; 1688–1689 – Славная революция.',
  ]],
  ['Шкала ВПР 2027 года (45 минут, 20 баллов)', [
    '0–5 баллов: «2»;  6–10 баллов: «3»;  11–15 баллов: «4»;  16–20 баллов: «5».',
  ]],
], { size: 4.3, verh: 32, niz: 280 });

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую выполненную неделю перед ВПР по истории'
  );
  const rows = [
    ['Неделя', 'Темы и номера заданий', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 34, [28, 134, 24], 24, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 10 + i * 24 + 8, 8, 8, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 8, 198);
  out.push(pole(12, boxY, 186, 276 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться к работе:', 16, boxY + 9, 4.2, { zhirno: true, c: OTV }));
  const tips = [
    '1. Повторяй даты парами: событие в России и событие в Европе того же времени.',
    '2. В задании 3 бери факты прямо из текста отрывка, не додумывай лишнего.',
    '3. В задании 6 обязательно объясни, как выбранный факт подтверждает мысль.',
    '4. На последней неделе реши один полный вариант за 45 минут по таймеру.',
  ];
  let ty = boxY + 19;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 3.8);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моей ВПР: ________________________', 16, 266, 4.0, { zhirno: true }));
  out.push(T('План подготовки на 6 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="10" font-weight="700" text-anchor="middle" fill="#b30062">История 7</text>`;

export const NABORY = {
  vprist7: nabor(
    'vpr-po-istorii-7-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по истории 7 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с картами и местом для ответов',
        t: '4 варианта с картами и ответами',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по истории 7 класс: ответы ко всем вариантам',
        alt: 'ответы, образцы и баллы к четырём вариантам',
        t: 'Ответы и баллы к четырём вариантам',
        listy: listy(...otvetyPages),
      },
      {
        id: 'blank',
        n: 'ВПР по истории 7 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по истории 7 класс: памятка с датами и понятиями',
        alt: 'правители XVI–XVII веков, понятия и шкала на одном листе',
        t: 'Памятка с датами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по истории 7 класс: план подготовки на 6 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 2027', 'история 7 кл.', iconSvg]
  ),
};

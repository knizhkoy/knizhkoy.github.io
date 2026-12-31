// Листы А4 для страницы «ВПР по биологии 8 класс 2027»: 5 наборов, строго через listy / nabor / vpr-potok.
import { ANIMAL_TYPES_TABLE, HEART_TABLE, META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprbio8-dannye.js';
import { gotovyyVariant, strokiLista, svgZadaniya } from '../../site/js/engine/vprbio8.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, listyOtvetov, mestoOtveta, podval, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';
// ширина рисунка на листе: не выше 58 мм
const SHIR_RIS = (svg) => { const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg).map(Number); return Math.min(110, w * 0.32, (58 * w) / h); };


// Листы варианта: задания раскладываются по страницам автоматически через vpr-potok
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    let q = y0 + 2.8;
    strokiLista(t.prompt).forEach((s, i, vse) => {
      if (s.includes(' | ')) { const kl = s.split(' | '), sh = Math.min(56, 172 / kl.length); kl.forEach((c, n) => out.push(levo(c, 18 + n * sh, q + 0.6, 3.9, { zhirno: !vse[i - 1].includes(' | ') }))); q += 5.4; return; }
      if (i && vse[i - 1].includes(' | ')) q += 2.6;
      const a = abzacD(
        `${i ? '' : `${t.type}. `}${s}${i === vse.length - 1 ? ` (${t.maxPoints}\u00a0${t.maxPoints === 1 ? 'балл' : 'балла'})` : ''}`,
        i ? 18 : 14,
        q,
        i ? SHIR - 4 : SHIR,
        4.3
      );
      out.push(...a.chasti);
      q = a.niz;
    });
    if (t.options && t.options.length) {
      const kor = t.options.every((s) => s.length < 38);
      let oa = { niz: q };
      for (let k = 0; k < t.options.length; k += kor ? 2 : 1) { const l = abzacD(`${k + 1}) ${t.options[k]}`, 18, q - 0.6, kor ? 82 : SHIR - 4, 4.1); out.push(...l.chasti); const r = kor && t.options[k + 1] ? abzacD(`${k + 2}) ${t.options[k + 1]}`, 104, q - 0.6, 82, 4.1) : l; if (r !== l) out.push(...r.chasti); q = Math.max(l.niz, r.niz) + 0.6; oa = { niz: q }; }
      q = oa.niz;
    }
    let y = q - 1.0;
    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 18, y, SHIR_RIS(svgZadaniya(t)));
      out.push(...r.chasti);
      y = r.niz - 0.4;
    }
    const lines = t.kind === 'open' ? Math.max(strok, 2) : Math.min(strok, 1);
    const m = mestoOtveta(18, y, 194, lines);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(
      `ВПР · Биология · 8 класс · Вариант ${vi + 1}`,
      'По описанию ВПР 2027 года. Часть 1 – 45 мин, часть 2 – 45 мин.'
    ),
    bloki
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l));

// Ответы к четырём вариантам
const otvetyPages = [0, 1, 2, 3].flatMap((vi) => listyOtvetov(gotovyyVariant(vi).map((x) => ({ ...x, points: x.maxPoints, auto: x.kind !== 'open' })), { nazv: `Ответы и баллы · Вариант ${vi + 1}`, pod: `Максимум ${META.maxPoints} баллов · 0–12: «2», 13–24: «3», 25–35: «4», 36–45: «5»`, itog: 'Твой итог: ____ из 45 баллов · отметка: ____', klyuch: `Ключ к варианту ${vi + 1}`, chist: (s) => String(s ?? '') })).map((l) => () => l);

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай баллы после каждого пробного варианта ВПР по биологии (8 класс)'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, String(pts), '', '', '', '']),
    ['Σ', 'Всего (Ч1: 23, Ч2: 22)', '45', '', '', '', ''],
  ];
  const tb = tablica(12, 32, [12, 102, 14, 14.5, 14.5, 14.5, 14.5], 9.8, rows, {
    size: 3.5,
    levyy: [1],
    shapka: 9.5,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 6, 224);
  out.push(pole(12, scaleY, 186, 276 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов (по описанию ВПР 2027 года):', 16, scaleY + 9, 4.0, { zhirno: true, c: OTV }));
  out.push(levo('0–12: «2»;  13–24: «3»;  25–35: «4»;  36–45: «5»', 16, scaleY + 19, 4.1, { zhirno: true }));
  const tip = abzac('Часть 1 (задания 1–9): 45 минут, до 23 баллов. Часть 2 (задания 10–17): 45 минут, до 22 баллов.', 16, scaleY + 29, 174, 3.7);
  out.push(...tip.chasti);
  out.push(levo('Цель на следующий вариант: ___________________________', 16, 268, 3.9));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка по зоологии
const listPamyatka = () => {
  const out = pamyatka('Памятка · ВПР по биологии 8 класс', [
    ['Иерархия систематических категорий', [
      ['Царство – Тип – Класс – Отряд – Семейство – Род – Вид'],
      'Вид – основная систематическая единица. Всегда проверяй порядок в задании 4.',
    ]],
    ['Типы и ключевые признаки животных', [
      'Простейшие: одна клетка, циста, сократительная вакуоль.',
      'Кишечнополостные: лучевая симметрия, 2 слоя клеток, стрекательные клетки.',
      'Черви: плоские (паренхима), круглые (сквозной кишечник), кольчатые (целом, кровь).',
      'Моллюски: мантия, раковина, нога; двустворчатые – фильтраторы без головы.',
      'Членистоногие: хитин, членистые ноги. Раки (жабры), пауки (4 пары ног), насекомые (3 пары ног, трахеи).',
      'Хордовые: хорда, спинная нервная трубка, жаберные щели у зародыша.',
    ]],
    ['Сердце и круги кровообращения', [
      ['Рыбы: 2 камеры, 1 круг'],
      ['Земноводные: 3 камеры, 2 круга'],
      ['Пресмыкающиеся: 3 камеры, неполная перегородка'],
      ['Птицы и млекопитающие: 4 камеры'],
      'У крокодилов 4-камерное сердце. Полное разделение крови даёт теплокровность.',
    ]],
    ['Шкала и время (по описанию ВПР 2027 года)', [
      'Часть 1 (№ 1–9): 23 балла, 45 минут. Часть 2 (№ 10–17): 22 балла, 45 минут.',
      ['0–12: «2»;  13–24: «3»;  25–35: «4»;  36–45: «5»'],
    ]],
  ], { size: 4.5, verh: 32, niz: 278 });
  out.push(T('Памятка по зоологии', 105, 286, 3.4, { c: SER }));
  return out;
};

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед ВПР по биологии'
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
  out.push(pole(12, boxY, 186, 276 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как готовиться к ВПР по биологии:', 16, boxY + 9, 4.2, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируй номера с частичным баллом (2, 3.1, 4, 7.1, 8, 11, 12.1, 13.2, 16.1).',
    '2. Учись читать схемы циклов развития, строения клетки и сердца позвоночных.',
    '3. В развёрнутых ответах пиши чётко по пунктам условия и называй причину.',
    '4. На 8-й неделе реши полный вариант за 2 урока по 45 минут.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 16, ty, 174, 3.7);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моей работы: ____________________', 16, 268, 4.0, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="14" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="10" font-weight="700" text-anchor="middle" fill="#b30062">Биология 8</text>`;

export const NABORY = {
  vprbio8: nabor(
    'vpr-po-biologii-8-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР по биологии 8 класс: 4 варианта А4',
        alt: 'четыре варианта с рисунками и местом для ответов',
        t: '4 варианта с местом для ответа',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР по биологии 8 класс: ответы и баллы',
        alt: 'таблицы ответов и баллов к четырём вариантам',
        t: 'Ответы и баллы к четырём вариантам',
        listy: listy(...otvetyPages),
      },
      {
        id: 'blank',
        n: 'ВПР по биологии 8 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку 2027',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по биологии 8 класс: памятка по зоологии',
        alt: 'систематика, типы животных и камеры сердца на одном листе',
        t: 'Памятка по зоологии (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по биологии 8 класс: план подготовки',
        alt: 'понедельный план подготовки на 8 недель с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 2027', 'биология 8 класс', iconSvg]
  ),
};

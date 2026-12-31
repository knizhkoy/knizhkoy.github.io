// Листы А4 для страницы «ВПР по информатике 7 класс 2027»: 5 наборов через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/vprinf7-dannye.js';
import { gotovyyVariant, strokiLista, svgZadaniya } from '../../site/js/engine/vprinf7.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, podval, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';
import { naTy } from './vpru-listy.mjs';

const SHIR = 172;
const SER = '#777';
const SHIR_RIS = {
  devices_grid: 112,
  codetable: 108,
  rgb_blocks: 96,
  text_sample: 112,
  filetree: 108,
};

const safeText = (s) => naTy(String(s ?? ''))
  .replace(/→/g, '–')
  .replace(/←/g, '<-')
  .replace(/≥/g, '>=')
  .replace(/≤/g, '<=')
  .replace(/×/g, 'x')
  .replace(/\u2014/g, '–');

// Абзац задания 12 на листе: общий переводчик рисунков не умеет полужирный и ширину строки, поэтому рисуем сами
function abzacNaList({ lines, align, indent, lineStep }, x, y, shirMm) {
  const k = shirMm / 380;
  const vys = (58 + (lines.length - 1) * lineStep) * k;
  const out = [pole(x + 10 * k, y + 10 * k, 360 * k, vys - 20 * k, 'none', 0.35)];
  lines.forEach((ln, i) => {
    const size = 13 * k;
    const sh = shirina(ln.t, size, Boolean(ln.b));
    const q = y + (34 + i * lineStep) * k;
    let a = x + (26 + (i === 0 && indent ? 26 : 0)) * k;
    if (align === 'center') a = x + 190 * k - sh / 2;
    else if (align === 'right') a = x + 354 * k - sh;
    out.push(levo(ln.t, a, q, size, ln.b ? { zhirno: true } : {}));
    if (ln.u) out.push(liniya(a, q + 3 * k, a + sh, q + 3 * k, 0.3));
    if (ln.z) out.push(liniya(a, q - 4 * k, a + sh, q - 4 * k, 0.3));
  });
  return { chasti: out, niz: y + vys };
}

// Листы варианта: задания раскладываются по страницам автоматически через vpr-potok
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    let q = y0 + 3.2;
    const lines = strokiLista(safeText(t.prompt));
    lines.forEach((s, i, vse) => {
      const a = abzacD(
        `${i ? '' : `${t.type}. `}${s}${i === vse.length - 1 ? ` (${t.maxPoints}\u00a0б.)` : ''}`,
        i ? 18 : 14,
        q,
        i ? SHIR - 4 : SHIR,
        4.5
      );
      out.push(...a.chasti);
      q = a.niz;
    });
    let y = q - 1.0;
    if (t.svgType) {
      const r = t.svgType === 'text_sample'
        ? abzacNaList(t.data, 18, y, SHIR_RIS.text_sample)
        : svgNaList(safeText(svgZadaniya(t)), 18, y, SHIR_RIS[t.svgType] ?? 100);
      out.push(...r.chasti);
      y = r.niz - 0.6;
    }
    const needLines = t.kind === 'open' ? Math.max(strok, 2) : (t.kind === 'choice' ? 1 : strok);
    const m = mestoOtveta(18, y, 196, needLines, t.kind === 'open' ? 'Имя файла:' : 'Ответ:');
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });

  return stranicy(
    shapkaVarianta(
      `ВПР · Информатика 7 класс · Вариант ${vi + 1}`,
      'Две части: не больше 45 минут на каждую. Обращай внимание на форму ответа.'
    ),
    bloki
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => l));

// Ответы ко всем 4 вариантам: 1 вариант = 1 лист А4
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi);
  const shortTasks = all.filter((t) => t.kind !== 'open');
  const openTasks = all.filter((t) => t.kind === 'open');
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    `Максимум ${META.maxPoints} баллов · 0–5: «2», 6–10: «3», 11–15: «4», 16–19: «5»`
  );
  const rows = [
    ['№', 'Правильный ответ', 'Балл'],
    ...shortTasks.map((t) => [t.type, safeText(t.displayAnswer).replace(/\s+/g, ' ').trim(), String(t.maxPoints)]),
  ];
  const tb = tablica(12, 32, [14, 152, 20], 9.2, rows, {
    size: 3.9,
    levyy: [1],
    shapka: 9,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  let y = tb.niz + 9;
  out.push(levo('Развёрнутые ответы (часть 2, сверь по смыслу):', 12, y, 4.2, { zhirno: true, c: OTV }));
  y += 7;
  for (const t of openTasks) {
    const txt = `№ ${t.type} (до ${t.maxPoints} баллов). ${safeText(t.displayAnswer).replace(/\s+/g, ' ').trim()}`;
    const a = abzac(txt, 12, y, SHIR + 10, 4.0, { shag: 5.5 });
    out.push(...a.chasti);
    y = a.niz + 4;
  }
  const noteY = Math.max(y + 4, 224);
  out.push(pole(12, noteY, 186, 276 - noteY, '#fffdf3', 0.35));
  const a1 = abzac('Задания 1–11 и 13: 1 балл. Задание 12: 2 балла без ошибок, 1 балл за 1–2 ошибки, 0 баллов за 3 и более ошибок.', 16, noteY + 8, SHIR, 4.0);
  out.push(...a1.chasti);
  out.push(levo('Твой итог: ____ из 19 баллов · отметка: ____', 16, 268, 4.4, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай свои результаты после каждого пробного варианта ВПР по информатике'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, String(pts), '', '', '', '']),
    ['Σ', 'Всего баллов', '19', '', '', '', ''],
  ];
  const tb = tablica(12, 33, [12, 102, 14, 14.5, 14.5, 14.5, 14.5], 10.6, rows, {
    size: 3.8,
    levyy: [1],
    shapka: 9.5,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 8, 224);
  out.push(pole(12, scaleY, 186, 276 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала перевода баллов (ВПР 2027):', 16, scaleY + 9, 4.4, { zhirno: true, c: OTV }));
  out.push(levo('0–5: «2»    6–10: «3»    11–15: «4»    16–19: «5»', 16, scaleY + 19, 4.3, { zhirno: true }));
  out.push(levo('Твоя цель на следующий вариант: ___________________________', 16, scaleY + 32, 4.1));
  out.push(levo('Что повторить перед следующей работой: ____________________', 16, scaleY + 42, 4.1));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами
const listPamyatka = () => pamyatka('Памятка · ВПР по информатике 7 класс', [
  ['Единицы измерения информации', [
    ['1 байт = 8 бит;   1 Кбайт = 1 024 байт'],
    ['1 Мбайт = 1 024 Кбайт;   1 Гбайт = 1 024 Мбайт'],
  ]],
  ['Основные формулы', [
    ['N = 2ⁱ   (мощность алфавита и глубина кодирования)'],
    ['I = K · i   (объём сообщения из K символов)'],
    ['I = v · t   (объём = скорость · время передачи)'],
    'Переводи I и v в одинаковые единицы (биты и бит/с либо Кбиты и Кбит/с).',
  ]],
  ['Кодировки текста и RGB', [
    '8-битная кодировка и ASCII: 1 символ = 8 бит = 1 байт.',
    'Unicode (16 бит): 1 символ = 16 бит = 2 байта.',
    'RGB: (255,0,0) красный, (0,255,0) зелёный, (0,0,255) синий, (0,0,0) чёрный, (255,255,255) белый.',
  ]],
  ['Имена и типы файлов, веб-адреса', [
    'Графика: .png, .jpg, .bmp, .svg. Текст: .txt, .odt, .rtf. Звук: .mp3, .wav, .ogg.',
    'Видео: .mp4, .avi, .mkv. Архивы: .zip, .rar, .7z.',
    ['протокол://сервер/каталог/имя_файла'],
  ]],
  ['Частые ловушки на работе', [
    'В задании 10 считай все символы внутри кавычек: пробелы, тире и точки тоже.',
    'В задании 2 шаг вверх по папкам удаляет самую последнюю папку из пути.',
    'В задании 12 проверяй выравнивание, отступ, интервал и начертание символов.',
  ]],
  ['Шкала перевода баллов (ВПР 2027)', [
    ['0–5: «2»    6–10: «3»    11–15: «4»    16–19: «5»'],
  ]],
], { size: 4.8, verh: 32, niz: 282 });

// План подготовки на 6 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 6 недель',
    'Отмечай галочкой каждую неделю, чтобы спокойно подготовиться к ВПР 2027'
  );
  const rows = [
    ['Неделя', 'Какие номера разобрать', 'Готово'],
    ...WEEKLY_PLAN.map(([w, txt]) => [w, txt, '']),
  ];
  const tb = tablica(12, 34, [28, 134, 24], 23, rows, {
    size: 4.2,
    levyy: [1],
    shapka: 10,
  });
  out.push(...tb.chasti);
  WEEKLY_PLAN.forEach((_, i) => out.push(pole(183, 34 + 10 + i * 23 + 8, 7, 7, 'none', 0.35)));
  const boxY = Math.max(tb.niz + 10, 190);
  out.push(pole(12, boxY, 186, 276 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как заниматься без спешки:', 16, boxY + 10, 4.5, { zhirno: true, c: OTV }));
  const tips = [
    '1. Занимайся 3 раза в неделю по 30 минут: по 2–3 номера за раз.',
    '2. Для задач № 7, 8, 9 и 10 всегда выписывай «дано» и переводи единицы в биты или байты.',
    '3. Потренируй практическую часть: набери таблицу 3 x 4 и простой рисунок из фигур.',
    '4. После каждого пробного варианта перенеси баллы в бланк «Мои баллы».',
    '5. За неделю до работы реши один полный вариант по таймеру (два урока по 45 минут).',
  ];
  let ty = boxY + 20;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 4.2);
    out.push(...a.chasti);
    ty = a.niz + 4;
  }
  out.push(levo('Дата работы в школе: ____________________', 16, 267, 4.3, { zhirno: true }));
  out.push(T('План подготовки на 6 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="13" font-weight="700" text-anchor="middle" fill="#222">ВПР</text><text x="60" y="64" font-size="10" font-weight="700" text-anchor="middle" fill="#b30062">7 класс</text>`;

export const NABORY = {
  vprinf7: nabor(
    'vpr-po-informatike-7-klass',
    [
      {
        id: 'varianty',
        n: 'ВПР информатика 7 класс: 4 варианта А4',
        alt: 'четыре чёрно-белых варианта с местом для ответов',
        t: '4 варианта с местом для ответов',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ВПР информатика 7 класс: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ВПР информатика 7 класс: бланк «Мои баллы»',
        alt: 'таблица баллов и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР информатика 7 класс: памятка с правилами',
        alt: 'единицы информации, формулы, кодировки и RGB на одном листе',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР информатика 7 класс: план на 6 недель',
        alt: 'понедельный план подготовки с галочками',
        t: 'План на 6 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ВПР 2027', 'информатика 7', iconSvg]
  ),
};

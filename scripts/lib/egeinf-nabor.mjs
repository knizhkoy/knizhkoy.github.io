// Листы А4 для страницы «ЕГЭ по информатике 2027»: 5 наборов, строго через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/egeinf-dannye.js';
import { gotovyyVariant, svgZadaniya } from '../../site/js/engine/egeinf.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';

const SHIR = 172;
const SER = '#777';

// На бумаге – задачи, которые решаются без файлов; условия и таблицы те же, что на экране.
const PRINT_TYPES = ['1', '2', '4', '5', '6', '7', '8', '11', '12', '13', '14', '15', '16', '19', '20', '21', '23'];

function listyVarianta(vi, strok) {
  const all = gotovyyVariant(vi).filter((t) => PRINT_TYPES.includes(t.type));
  const igra19 = all.find((t) => t.type === '19').prompt;
  const bloki = all.map((t) => (y0) => {
    // игра в № 19–21 общая: условие печатаем один раз
    let tekst = t.prompt;
    if (t.type === '20' || t.type === '21') {
      const fr = t.prompt.split('. ');
      let k = 0;
      while (k < fr.length && igra19.includes(fr[k])) k++;
      tekst = `Для игры из задания 19. ${fr.slice(k).join('. ')}`;
    }
    const abz = abzacD(`${t.type}. ${tekst}`, 14, y0 + 3.2, SHIR, 4.2);
    const out = [...abz.chasti];
    let y = abz.niz - 1.5;
    if (t.type === '1') {
      const r = svgNaList(svgZadaniya(t), 14, y, 76);
      const m = t.data.matrica;
      const tb = tablica(98, y + 2, m[0].map(() => 88 / m[0].length), 5.4, m, { size: 3.8, shapka: 5.4, levyy: [] });
      out.push(...r.chasti, ...tb.chasti);
      y = Math.max(r.niz, tb.niz) + 1;
    }
    if (t.type === '2') {
      const tb = tablica(18, y, t.data.tablica[0].map(() => 16), 6, t.data.tablica, { size: 4, shapka: 6, levyy: [] });
      out.push(...tb.chasti);
      y = tb.niz + 1;
    }
    const m = mestoOtveta(18, y, 196, strok);
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(
    shapkaVarianta(
      `КЕГЭ · Информатика · Вариант ${vi + 1}`,
      'Задачи без файлов данных: решай на бумаге или проверяй своей программой. Каждая – 1 балл.'
    ),
    bloki
  );
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 4, 1).map((l) => () => l));

// Ответы ко всем 4 печатным вариантам: по 1 листу А4 на вариант
function stranicaOtvety(vi) {
  const all = gotovyyVariant(vi).filter((t) => PRINT_TYPES.includes(t.type));
  const out = zagolovok(
    `Ответы и баллы · Вариант ${vi + 1}`,
    '17 заданий без файлов данных'
  );
  const rows = [
    ['№', 'Ответ', 'Балл'],
    ...all.map((t) => [t.type, t.displayAnswer, String(t.points)]),
  ];
  const tb = tablica(12, 34, [20, 138, 28], 9.4, rows, {
    size: 4.0,
    levyy: [1],
    shapka: 9,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out.push(...tb.chasti);
  const noteY = Math.max(tb.niz + 6, 214);
  out.push(pole(12, noteY, 186, 26, '#fffdf3', 0.3));
  const a = abzac('За каждое верное задание из этого листа начисляй 1 балл. Полный вариант КЕГЭ содержит 27 заданий (до 29 первичных баллов).', 16, noteY + 7, 174, 3.8);
  out.push(...a.chasti);
  out.push(levo(`Итог: ____ из ${all.length} баллов`, 16, noteY + 20, 4.1, { c: OTV, zhirno: true }));
  out.push(T(`Ключ к варианту ${vi + 1}`, 105, 286, 3.4, { c: SER }));
  return out;
}

// Бланк «Мои баллы по номерам» (все 27 номеров)
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай баллы после каждого полного варианта КЕГЭ (максимум 29)'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, topic, pts, '', '', '', '']),
    ['Σ', 'Всего первичных баллов', '29', '', '', '', ''],
  ];
  const tb = tablica(12, 32, [12, 102, 14, 14.5, 14.5, 14.5, 14.5], 6.8, rows, {
    size: 3.4,
    levyy: [1],
    shapka: 8.5,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 5, 240);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Шкала (по 2026 году, на 2027 не утверждена):', 16, scaleY + 7, 3.9, { zhirno: true, c: OTV }));
  out.push(levo('6 перв. = 40 (порог);  8 перв. = 46 (вузы);  21 перв. = 80;  29 = 100', 16, scaleY + 15, 3.8, { zhirno: true }));
  out.push(levo('Цель на следующий вариант: _______________________________________', 16, scaleY + 23, 3.7));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами и формулами
const listPamyatka = () => pamyatka('Памятка · ЕГЭ по информатике', [
  ['Кодирование и объём информации', [
    ['N = 2ⁱ;  I = ширина · высота · i;  I = частота · глубина · каналы · t'],
    '1 байт = 8 бит, 1 Кбайт = 1024 байт, 1 Мбайт = 1024 Кбайт.',
  ]],
  ['Логика и таблицы истинности', [
    'Порядок: скобки, отрицание (не), И, ИЛИ, импликация, эквивалентность.',
    'Импликация A → B ложна только при A = 1 и B = 0.',
  ]],
  ['IP-адресация и маски', [
    ['Число адресов в подсети = 2^(32 − длина маски)'],
    'Адрес сети получается побитовым И между IP-адресом и маской.',
  ]],
  ['Комбинаторика и графы', [
    'Правило произведения: перемножай число вариантов на каждой позиции слова.',
    'В графе проверяй прямые пути и пути через одну или две вершины.',
  ]],
  ['Теория игр и динамика', [
    'В задачах на Робота и количество программ иди от старта к финишу.',
    'В играх с камнями проверяй все возможные ответы соперника.',
  ]],
  ['Степени двойки (для задач 4, 7, 11, 13)', [
    ['2⁴ = 16;  2⁵ = 32;  2⁶ = 64;  2⁷ = 128;  2⁸ = 256'],
    ['2⁹ = 512;  2¹⁰ = 1024 (1 Кбайт = 1024 байт = 8192 бит)'],
  ]],
  ['Короткие приёмы на Python', [
    'Перевод из основания p в 10: int(s, p). В двоичную строку: bin(n)[2:].',
    'Перебор слов длины k: itertools.product(алфавит, repeat=k).',
    'Проверка IP-сети: ipaddress.ip_network(адрес/маска, 0).',
  ]],
  ['Устройство работы (27 заданий, 235 минут)', [
    ['Задания 1–25: по 1 баллу;  26–27: до 2 баллов;  всего: 29'],
    'Порог сдачи: 40 тестовых (6 перв.). Для вузов Минобрнауки: 46 (8 перв.).',
  ]],
], { size: 4.8, verh: 33, niz: 280 });

// План подготовки на 8 недель
function listPlan() {
  const out = zagolovok(
    'План подготовки на 8 недель',
    'Отмечай галочкой каждую выполненную неделю перед КЕГЭ 2027'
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
  out.push(levo('Как заниматься дома:', 16, boxY + 9, 4.3, { zhirno: true, c: OTV }));
  const tips = [
    '1. Тренируй сначала базовые номера 1, 2, 4, 5, 6, 7, 8, 10, 11, 14, 16.',
    '2. Для файлов (3, 9, 10, 17, 18, 22, 24, 26, 27) пиши короткий скрипт или формулу.',
    '3. После каждого варианта отмечай баллы в бланке «Мои баллы».',
    '4. На 8-й неделе реши полный вариант за 235 минут по таймеру.',
  ];
  let ty = boxY + 18;
  for (const s of tips) {
    const a = abzac(s, 16, ty, SHIR, 3.8);
    out.push(...a.chasti);
    ty = a.niz + 3;
  }
  out.push(levo('Дата моего экзамена: ____________________', 16, 270, 4.1, { zhirno: true }));
  out.push(T('План подготовки на 8 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const iconSvg = `<rect x="22" y="18" width="76" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="44" font-size="13" font-weight="700" text-anchor="middle" fill="#222">КЕГЭ</text><text x="60" y="63" font-size="9.5" font-weight="700" text-anchor="middle" fill="#b30062">Информатика</text>`;

export const NABORY = {
  egeinf: nabor(
    'ege-po-informatike',
    [
      {
        id: 'varianty',
        n: 'ЕГЭ по информатике: 4 варианта А4',
        alt: 'четыре тренировочных варианта с местом для ответов',
        t: '4 варианта с местом для решения',
        listy: listy(...variantyPages),
      },
      {
        id: 'otvety',
        n: 'ЕГЭ по информатике: ответы ко всем вариантам',
        alt: 'ответы и баллы к четырём вариантам',
        t: 'Ответы и баллы (4 листа)',
        listy: listy(() => stranicaOtvety(0), () => stranicaOtvety(1), () => stranicaOtvety(2), () => stranicaOtvety(3)),
      },
      {
        id: 'blank',
        n: 'ЕГЭ по информатике: бланк «Мои баллы»',
        alt: 'таблица баллов по 27 заданиям и шкала перевода',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ЕГЭ по информатике: памятка с формулами',
        alt: 'формулы кодирования, логики, IP-адресов и графов',
        t: 'Памятка с формулами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ЕГЭ по информатике: план подготовки на 8 недель',
        alt: 'понедельный план подготовки с отметками',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 1, 3, '#b30062'],
    ['ЕГЭ 2027', 'информатика КЕГЭ', iconSvg]
  ),
};

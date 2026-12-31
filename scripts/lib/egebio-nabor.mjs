// Листы А4 для страницы «ЕГЭ по биологии 2027»: 5 наборов через listy / nabor / vpr-potok.
import { META, STRUCTURE, WEEKLY_PLAN } from '../../site/js/engine/egebio-dannye-1.js';
import { gotovyyVariant, strokiLista, svgZadaniya } from '../../site/js/engine/egebio.js';
import { abzac, levo, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { izYunikoda, znaki } from './indeksy.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, mestoOtveta, podval, prostorno, shapkaVarianta, stranicy, svgNaList } from './vpr-potok.mjs';
import { naTy } from './vpru-listy.mjs';

const SHIR = 172;
const SER = '#777';

// Заменяем редкие символы, которых может не быть в PT Sans на листах
const chistList = (s) => izYunikoda(naTy(String(s ?? '')))
  .replace(/\u2014/g, '–')
  .replace(/\s*→\s*/g, ' → ')
  .replace(/\s*←\s*/g, ' из ')
  .replace(/≥/g, ' не менее ')
  .replace(/≤/g, ' не более ')
  .replace(/‰/g, ' промилле')
  .replace(/√/g, 'корень из ')
  .replace(/\s+/g, ' ')
  .trim();
const sZnakami = (list) => list.flatMap(znaki);
const korotko = (s) => { const t = chistList(s); return t.length <= 58 ? t : t.replace(/\s*[(:].*$/, '').slice(0, 58); };

const SHIR_RIS = {
  cell_plant: 96,
  mitosis: 108,
  flower: 92,
  leaf: 96,
  fungus: 88,
  heart: 88,
  reflex: 102,
  eye: 96,
};

// Листы варианта: задания раскладываются по страницам автоматически через vpr-potok
function listyVarianta(vi, strok) {
  const bloki = gotovyyVariant(vi).map((t) => (y0) => {
    const out = [];
    let q = y0 + 3.2;
    const promptLines = strokiLista(t.prompt);
    promptLines.forEach((s, i, vse) => {
      const prefix = i === 0 ? `${t.type}. ` : '';
      const suffix = i === vse.length - 1 ? ` (${t.maxPoints}\u00a0б.)` : '';
      const a = abzacD(chistList(`${prefix}${s}${suffix}`), i ? 18 : 14, q, i ? SHIR : SHIR + 4, 4.8);
      out.push(...a.chasti);
      q = a.niz;
    });
    if (t.options && t.options.length) {
      t.options.forEach((opt, oi) => {
        const a = abzacD(chistList(`${oi + 1}) ${opt}`), 18, q, SHIR, 4.5);
        out.push(...a.chasti);
        q = a.niz;
      });
    }
    let y = q - 0.8;
    if (t.svgType) {
      const r = svgNaList(svgZadaniya(t), 18, y, SHIR_RIS[t.svgType] ?? 94);
      out.push(...r.chasti);
      y = r.niz + 0.5;
    }
    const m = mestoOtveta(18, y, 196, t.part === 2 ? Math.max(strok, 2) : Math.min(strok, 1));
    out.push(...m.chasti);
    return { chasti: out, niz: m.niz };
  });
  return stranicy(
    shapkaVarianta(
      `ЕГЭ · Биология · Вариант ${vi + 1}`,
      'На всю работу – 235 минут. Можно пользоваться непрограммируемым калькулятором.'
    ),
    bloki
  ).map((page, idx, arr) => [...page, podval(`Вариант ${vi + 1} · лист ${idx + 1} из ${arr.length}`)]);
}

const variantyPages = [0, 1, 2, 3].flatMap((vi) => prostorno((n) => listyVarianta(vi, n), 3, 1).map((l) => () => sZnakami(l)));

// Ответы ко всем 4 вариантам: краткие – таблицей, развёрнутые – целиком
function stranicyOtvety(vi) {
  const all = gotovyyVariant(vi);
  const p1 = all.filter((t) => t.part === 1);
  const p2 = all.filter((t) => t.part === 2);

  // Лист 1: краткие ответы (№ 1–21) + итог по части 1
  const out1 = zagolovok(
    `Ответы · Вариант ${vi + 1} (часть 1)`,
    'Задания 1–21: максимум 35 первичных баллов. Проверь каждый ответ.'
  );
  const rows1 = [
    ['№', 'Ответ', 'Балл'],
    ...p1.map((t) => [t.type, chistList(t.displayAnswer), String(t.maxPoints)]),
  ];
  const tb1 = tablica(12, 32, [18, 144, 24], 9.0, rows1, {
    size: 4.2,
    levyy: [1],
    shapka: 9.5,
    cveta: (_, j) => (j === 1 ? OTV : null),
  });
  out1.push(...tb1.chasti);
  const noteY = tb1.niz + 6;
  out1.push(pole(12, noteY, 186, Math.max(26, 276 - noteY), '#fffdf3', 0.3));
  const a1 = abzac(
    'За задания 1, 3, 4, 5, 9, 13, 21 дают по 1 баллу. За остальные задания части 1 – по 2 балла (возможен 1 балл при одной ошибке по критериям).',
    16, noteY + 7, SHIR, 4.2
  );
  out1.push(...a1.chasti);
  out1.push(levo('Твой результат за часть 1: ____ из 35 баллов', 16, noteY + 28, 4.4, { c: OTV, zhirno: true }));
  out1.push(T(`Ключ к варианту ${vi + 1} · лист 1`, 105, 286, 3.4, { c: SER }));

  // Лист 2: развёрнутые ответы (№ 22–28) целиком
  const out2 = zagolovok(
    `Ответы · Вариант ${vi + 1} (часть 2)`,
    'Задания 22–28: сверь свои мысли с образцом. Максимум 22 балла.'
  );
  let y = 34;
  p2.forEach((t) => {
    const txt = chistList(`№ ${t.type} (${t.maxPoints} б.): ${t.displayAnswer}`);
    const a = abzac(txt, 14, y, SHIR + 4, 4.2, { shag: 5.8 });
    out2.push(...a.chasti);
    y = a.niz + 4.5;
  });
  const endY = Math.max(y + 2, 256);
  if (endY <= 264) {
    out2.push(pole(12, endY, 186, 16, '#fffdf3', 0.3));
    out2.push(levo('Итог за вариант: ____ из 57 баллов · часть 2: ____ из 22', 16, endY + 10, 4.2, { c: OTV, zhirno: true }));
  }
  out2.push(T(`Ключ к варианту ${vi + 1} · лист 2`, 105, 286, 3.4, { c: SER }));

  return [out1, out2].map(sZnakami);
}

const otvetyPages = [0, 1, 2, 3].flatMap((vi) => stranicyOtvety(vi).map((l) => () => l));

// Бланк «Мои баллы по номерам»
function listBlank() {
  const out = zagolovok(
    'Бланк «Мои баллы по номерам»',
    'Отмечай баллы после каждого пробного варианта ЕГЭ по биологии'
  );
  const rows = [
    ['№', 'Тема задания', 'Макс.', 'В1', 'В2', 'В3', 'В4'],
    ...STRUCTURE.map(([num, topic, pts]) => [num, korotko(topic), String(pts), '', '', '', '']),
    ['Сумма', 'Всего первичных баллов', '57', '', '', '', ''],
  ];
  const tb = tablica(12, 30, [14, 100, 14, 14.5, 14.5, 14.5, 14.5], 6.8, rows, {
    size: 3.4,
    levyy: [1],
    shapka: 8,
  });
  out.push(...tb.chasti);
  const scaleY = Math.max(tb.niz + 4, 240);
  out.push(pole(12, scaleY, 186, 278 - scaleY, '#fffdf3', 0.35));
  out.push(levo('Пороги (шкала 2026 года): 15 перв. = 36 тест. (Рособрнадзор), 17 перв. = 40 тест. (Минобрнауки).', 15, scaleY + 8, 3.8, { zhirno: true, c: OTV }));
  out.push(levo('Цель на следующий вариант: ____________ перв. баллов', 15, scaleY + 18, 4.0));
  out.push(levo('Запиши 3 номера, которые повторишь на этой неделе: ____________', 15, scaleY + 28, 4.0));
  out.push(T('Бланк самопроверки', 105, 286, 3.4, { c: SER }));
  return out;
}

// Памятка с правилами
const listPamyatka = () => sZnakami(pamyatka('Памятка · ЕГЭ по биологии 2027', [
  ['Цитология и деление клетки', [
    'Митоз: профаза 2n4c, метафаза 2n4c, анафаза 4n4c, телофаза 2n2c в каждом ядре.',
    'Мейоз I: профаза 2n4c, метафаза 2n4c, анафаза 2n4c, телофаза n2c.',
    'Мейоз II: профаза n2c, метафаза n2c, анафаза 2n2c, телофаза nc.',
    'Эндосперм цветковых растений триплоиден (3n), гаметы гаплоидны (n).',
  ]],
  ['Молекулярная биология и генетика', [
    'Правило Чаргаффа в двухцепочечной ДНК: А = Т, Г = Ц, А + Т + Г + Ц = 100 процентов.',
    'Транскрипция: с ДНК (3\'–5\') на иРНК (5\'–3\'). Замена: А – У, Т – А, Г – Ц, Ц – Г.',
    'Один кодон (триплет) иРНК кодирует одну аминокислоту. Стоп-кодоны: УАА, УАГ, УГА.',
    'Законы Менделя: Aa × Aa: 3 : 1 (фенотип), 1 : 2 : 1 (генотип). AaBb × AaBb: 9 : 3 : 3 : 1.',
  ]],
  ['Харди–Вайнберг и экология', [
    'p + q = 1, где p – частота доминантного аллеля A, q – рецессивного a.',
    'p^{2} + 2pq + q^{2} = 1 (доли AA, Aa и aa в равновесной популяции).',
    'Правило Линдемана (10 процентов): на каждый следующий уровень цепи питания переходит около 10 процентов энергии.',
  ]],
  ['Оценка и структура 2027 года', [
    'Всего 28 заданий, 57 первичных баллов, время выполнения 235 минут (3 часа 55 минут).',
    'Изменения 2027: задание 21 – 1 балл (вместо 2), задание 26 – 4 балла (вместо 3).',
    'На экзамен можно взять непрограммируемый калькулятор.',
  ]],
  ['Шкала перевода (по 2026 году)', [
    '15 перв. = 36 тест. (минимум Рособрнадзора). 17 перв. = 40 тест. (вузы Минобрнауки).',
    '29 перв. = 60 тест. 35 перв. = 70 тест. 45 перв. = 80 тест. 51 перв. = 90 тест. 57 перв. = 100 тест.',
  ]],
]));

// План подготовки по неделям
function listPlan() {
  const out = zagolovok(
    'План подготовки к ЕГЭ по биологии',
    '16 недель от базовых тем к полным вариантам и части 2'
  );
  const shortPlan = [
    ['1–2', 'Основы биологии, методы, уровни, таблицы', '№ 1, 2, 20, 21', '7 б.'],
    ['3–4', 'Цитология, обмен веществ, фотосинтез, митоз', '№ 3, 5, 6, 7, 8', '8 б.'],
    ['5–6', 'Генетика, сцепление, биосинтез белка', '№ 4, 27, 28', '7 б.'],
    ['7–8', 'Ботаника и грибы: ткани, органы, циклы', '№ 9, 10, 11, 12', '7 б.'],
    ['9–10', 'Зоология: типы животных и системы органов', '№ 9–12, 24', '7 б.'],
    ['11–12', 'Анатомия и физиология человека', '№ 13–16, 25', '10 б.'],
    ['13–14', 'Эволюция и экология, биосфера', '№ 17–19, 26', '10 б.'],
    ['15–16', 'Эксперимент, варианты на время, ошибки', '№ 22, 23 + КИМ', '57 б.'],
  ];
  const rows = [
    ['Нед.', 'Главные темы', 'Номера', 'Вес'],
    ...shortPlan,
  ];
  const tb = tablica(12, 34, [16, 114, 38, 18], 15.0, rows, {
    size: 4.2,
    levyy: [1, 2],
    shapka: 10,
  });
  out.push(...tb.chasti);
  const boxY = Math.max(tb.niz + 8, 210);
  out.push(pole(12, boxY, 186, 276 - boxY, '#fffdf3', 0.35));
  out.push(levo('Как работать по плану:', 16, boxY + 9, 4.4, { zhirno: true, c: OTV }));
  const tips = [
    '1. Разбирай по 2–3 теории и сразу решай задания нужного номера.',
    '2. Каждые 2 недели пиши полный вариант на время и заноси баллы в бланк.',
    '3. Для части 2 выписывай ключевые биологические термины и проверяй себя по критериям.',
    '4. Отдельное внимание удели задачам на биосинтез белка (№ 27) и генетику (№ 28).',
  ];
  let ty = boxY + 19;
  tips.forEach((line) => {
    const a = abzac(line, 16, ty, SHIR, 4.2, { shag: 6.2 });
    out.push(...a.chasti);
    ty = a.niz + 3;
  });
  out.push(T('Календарь подготовки на 16 недель', 105, 286, 3.4, { c: SER }));
  return out;
}

const ikonkaBio = '<circle cx="60" cy="48" r="24" fill="#eef6ef" stroke="#222" stroke-width="2"/><circle cx="60" cy="48" r="8" fill="#2a7d46"/><path d="M40 38 C52 28 68 28 80 38" fill="none" stroke="#222" stroke-width="1.5"/>';

export const NABORY = {
  egebio: nabor('ege-po-biologii', [
    { id: 'varianty', n: 'Варианты ЕГЭ по биологии 2027 (4 варианта)', alt: 'четыре полных варианта с местом для ответов и схемами', t: '4 варианта с местом для ответов', listy: listy(...variantyPages) },
    { id: 'otvety', n: 'Ответы к 4 вариантам ЕГЭ по биологии', alt: 'краткие и развёрнутые ответы с баллами к четырём вариантам', t: 'Ответы и баллы к 4 вариантам', listy: listy(...otvetyPages) },
    { id: 'blank-ballov', n: 'Бланк «Мои баллы по номерам»', alt: 'таблица всех 28 заданий для учёта результатов', t: 'Бланк учёта баллов', listy: listy(listBlank) },
    { id: 'pamyatka', n: 'Памятка по биологии: митоз, генетика, шкала', alt: 'правила цитологии, генетики и экологии на одном листе', t: 'Памятка с правилами', listy: listy(listPamyatka) },
    { id: 'plan', n: 'План подготовки к ЕГЭ по биологии на 16 недель', alt: 'календарь тем и номеров заданий по неделям', t: 'План подготовки на 16 недель', listy: listy(listPlan) },
  ], [3, 4, 2, '#2a7d46'], ['ЕГЭ по биологии', 'варианты и памятка', ikonkaBio]),
};

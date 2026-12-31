// Листы А4 для страницы «ВПР по английскому 5, 6, 7, 8 класс 2027».
import { CLASSES, gotovyyVariant } from '../../site/js/engine/vprang58.js';
import { levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';
import { abzacD, podval, shapkaVarianta } from './vpr-potok.mjs';
import { naTy } from './vpru-listy.mjs';

const SHIR = 172;
const safeText = (s) => String(s ?? '')
  .replace(/\u2014/g, '\u2013')
  .replace(/[→←]/g, '-')
  .replace(/≥/g, 'не менее ')
  .replace(/≤/g, 'не более ');

// 1. Вариант: три листа – аудирование и текст, вопросы и грамматика, письмо. Кегль – самый крупный, при котором всё входит.
const NIZ = 277;
const chtenie = (s) => { const [v, ...r] = safeText(s).split('\n').filter(Boolean); return [naTy(v).replace('Преобразуйте', 'Преобразуй'), ...r]; };
function shapkaZad(t, y, k) {
  const out = []; let q = y;
  const h = abzacD(`Задание ${t.type}. ${safeText(t.title)} (до ${t.maxPoints} баллов)`, 14, q, 182, k + 0.4, { zhirno: true });
  out.push(...h.chasti); q = h.niz + 0.8;
  return { chasti: out, niz: q };
}
function abzacy(spisok, y, k) {
  const out = []; let q = y;
  for (const s of spisok) { const r = abzacD(s, 14, q, 182, k, { shag: k * 1.45 }); out.push(...r.chasti); q = r.niz + 0.8; }
  return { chasti: out, niz: q };
}
function voprosyList(t, y, k) {
  const out = []; let q = y;
  if (t.kind === 'words5') {
    for (const it of t.items) { out.push(levo(safeText(it.q), 16, q + 3, k), liniya(62, q + 3.8, 150, q + 3.8, 0.25, '#555')); q += k * 2.5; }
    return { chasti: out, niz: q + 1 };
  }
  for (let i = 0; i < t.items.length; i += 2) {
    const niz = t.items.slice(i, i + 2).map((it, j) => {
      const x = j ? 109 : 16; const v = abzacD(safeText(it.q), x, q, 86, k); out.push(...v.chasti); let z = v.niz;
      (it.opts || []).forEach((o, n) => { const r = abzacD(`${n + 1}) ${safeText(o)}`, x + 4, z, 82, k, { shag: k * 1.32 }); out.push(...r.chasti); z = r.niz; });
      return z;
    });
    if (i + 1 >= t.items.length) { out.push(levo('Ответ:', 109, q + k * 3, k + 0.2), ...[0, 1, 2, 3, 4].map((n) => pole(128 + n * 10, q + k * 3 - 7, 10, 10, 'none', 0.35))); }
    q = Math.max(...niz) + k * 0.7;
  }
  return { chasti: out, niz: q };
}
const krupno = (f) => { for (let k = 5; k > 3.7; k -= 0.1) { const r = f(k); if (r.niz <= NIZ) return r; } throw new Error('ВПР английский: не входит на лист'); };
const ryadom = (y0, k, ...f) => { let q = y0; const out = []; for (const g of f) { const r = g(q, k); out.push(...r.chasti); q = r.niz; } return { chasti: out, niz: q }; };

function listyVariantaGrade(grade, v) {
  const [t1, t2, t3, t4] = gotovyyVariant(grade, v);
  const sh = shapkaVarianta(`ВПР по английскому · ${grade} класс · вариант ${v + 1}`, 'По описанию ВПР 2027 года · 45 минут · 25 баллов');
  const s1 = sh(1, 3); const s2 = sh(2, 3); const s3 = sh(3, 3);
  const l1 = krupno((k) => ryadom(s1.verh, k, (y) => shapkaZad(t1, y, k), (y) => abzacy(['Послушай текст два раза: его прочитает взрослый. Выбери верные ответы и запиши цифры.'], y, k), (y) => voprosyList(t1, y + 1, k), (y) => shapkaZad(t2, y + 5, k), (y) => abzacy(chtenie(t2.prompt), y, k)));
  const l2 = krupno((k) => ryadom(s2.verh, k, (y) => shapkaZad({ ...t2, title: 'Вопросы к тексту' }, y, k), (y) => voprosyList(t2, y + 1, k), (y) => shapkaZad(t3, y + 7, k), (y) => abzacy(chtenie(t3.prompt), y, k), (y) => voprosyList(t3, y + 2, k)));
  const l3 = ryadom(s3.verh, 4.7, (y) => shapkaZad(t4, y, 4.7), (y) => abzacy(safeText(t4.prompt).split('\n').filter(Boolean).map((s) => (/[а-яё]/i.test(s) ? naTy(s) : s)), y + 1, 4.7));
  const strok = Math.floor((262 - l3.niz) / 9.5);
  for (let i = 1; i <= strok; i++) l3.chasti.push(liniya(14, l3.niz + i * 9.5, 196, l3.niz + i * 9.5, 0.2, '#999'));
  l3.chasti.push(levo('Количество слов:', 14, 275, 4.3), liniya(50, 276, 80, 276, 0.25, '#555'), levo('Баллы за всю работу:', 100, 275, 4.3), liniya(146, 276, 166, 276, 0.25, '#555'), levo('из 25', 169, 275, 4.3));
  return [[...s1.chasti, ...l1.chasti], [...s2.chasti, ...l2.chasti], [...s3.chasti, ...l3.chasti]]
    .map((pg, i) => [...pg, podval(`ВПР по английскому · ${grade} класс · вариант ${v + 1} · лист ${i + 1} из 3`)]);
}

// 2. Тексты аудирования для взрослого: по листу на класс
function listyAudio() {
  return CLASSES.map((g0, n) => {
    const r = krupno((k) => ryadom(35, k,
      (y) => abzacy(['Прочитайте текст вслух два раза в обычном темпе, между чтениями сделайте паузу. Имена перед репликами не читайте.'], y, k),
      ...[g0].flatMap((g) => [0, 1].flatMap((v) => [
        (y) => { const a = abzacD(`${g} класс, вариант ${v + 1}`, 14, y + 4, 182, k + 0.4, { zhirno: true }); return { chasti: a.chasti, niz: a.niz + 0.5 }; },
        (y) => abzacy(gotovyyVariant(g, v)[0].audioScript.split('\n').map(safeText), y, k)]))));
    return [...zagolovok(`Тексты для аудирования: ${g0} класс`, 'Лист для взрослого: ученику не показывать'), ...r.chasti, podval(`ВПР по английскому · тексты для взрослого · лист ${n + 1} из 4`)];
  });
}

// 3. Ответы: по листу на класс, оба варианта и образцы писем
function listyOtvety() {
  return CLASSES.map((g) => {
    const r = krupno((k) => ryadom(35, k, ...[0, 1].flatMap((v) => gotovyyVariant(g, v).flatMap((t, i) => [
      ...(i ? [] : [(y) => { const a = abzacD(`Вариант ${v + 1}`, 14, y + 4, 182, k + 0.6, { zhirno: true, c: OTV }); return { chasti: a.chasti, niz: a.niz + 0.5 }; }]),
      (y) => abzacy(t.kind === 'open' ? ['Задание 4 (до 10 баллов). Образец письма:', ...safeText(t.sample).split('\n').filter(Boolean)] : [`Задание ${t.type} (до ${t.maxPoints} баллов): ${safeText(t.displayAnswer)}`], y, k)])),
    (y) => abzacy(['Письмо оцените сами: ответы на вопросы – до 3 баллов, порядок письма – до 2, слова и грамматика – до 3, правописание – до 2. Это учебная разбивка.', 'Отметка: 0–9 баллов – «2», 10–14 – «3», 15–21 – «4», 22–25 – «5».'], y + 5, k)));
    return [...zagolovok(`ВПР по английскому, ${g} класс: ответы`, 'Варианты 1 и 2'), ...r.chasti, podval(`ВПР по английскому · ${g} класс · ответы`)];
  });
}
// 3. Бланк «Мои баллы по номерам»
function listBlank() {
  const out = [...zagolovok('Мои баллы по номерам', 'Записывай результат после каждого варианта')];
  out.push(levo('Имя:', 14, 35, 4.4), liniya(26, 36, 118, 36, 0.3, '#222'));
  out.push(levo('Класс:', 126, 35, 4.4), liniya(142, 36, 196, 36, 0.3, '#222'));

  const rows = [
    ['№', 'Раздел работы', 'Макс.', 'Вар. 1', 'Вар. 2', 'Вар. 3'],
    ['1', 'Аудирование: факты', '5', '', '', ''],
    ['2', 'Чтение: факты', '5', '', '', ''],
    ['3', 'Грамматика / лексика', '5', '', '', ''],
    ['4', 'Личное письмо', '10', '', '', ''],
    ['Итог', 'Сумма баллов', '25', '', '', ''],
    ['Отм.', 'По шкале ВПР', '«5»', '', '', ''],
  ];
  const tb = tablica(14, 45, [18, 76, 22, 22, 22, 22], 12, rows, {
    size: 4.2,
    levyy: [1],
    shapka: 11,
    shs: 3.9
  });
  out.push(...tb.chasti);

  const info = abzacD('Как пользоваться бланком: после каждого варианта записывай баллы по каждому номеру. Если два раза подряд теряешь баллы в одном задании, повтори это правило перед следующим вариантом.', 14, tb.niz + 8, SHIR, 4.3);
  out.push(...info.chasti);

  const scaleRows = [
    ['Баллы', 'Отметка', 'Что делать дальше'],
    ['0–9', '«2»', 'Повторить базовые темы и лексику класса'],
    ['10–14', '«3»', 'Усилить задание 3 и структуру письма'],
    ['15–21', '«4»', 'Отработать точные формы и проверку слов'],
    ['22–25', '«5»', 'Держать темп 45 минут без спешки'],
  ];
  const tb2 = tablica(14, info.niz + 6, [28, 28, 126], 11.5, scaleRows, {
    size: 4.1,
    levyy: [2],
    shapka: 10,
    shs: 3.9
  });
  out.push(...tb2.chasti);

  const tip = abzacD('Помни: задание 4 даёт сразу 10 баллов из 25. Перед сдачей проверь запятую после обращения, деление на абзацы, подпись без точки и число слов.', 14, tb2.niz + 8, SHIR, 4.2);
  out.push(...tip.chasti);

  const boxY = Math.min(Math.max(tip.niz + 10, 232), 248);
  out.push(pole(14, boxY, 182, 26, '#f6f8fc', 0.3));
  out.push(T('Моя цель на ВПР (обведи):   «3» (10–14 б.)    «4» (15–21 б.)    «5» (22–25 б.)', 105, boxY + 14.5, 4.2, { zhirno: true }));
  out.push(podval('ВПР по английскому языку · бланк баллов'));
  return out;
}

// 4. Памятка с правилами
function listPamyatka() {
  return [
    ...pamyatka('Памятка по английскому', [
      ['1. Личное письмо (задание 4, до 10 баллов)', [
        'Обращение слева с запятой, например: Dear Tom,',
        'Поблагодари друга за письмо.',
        'В основном абзаце дай полные ответы на все три вопроса друга.',
        'На отдельной строке напиши прощание с запятой: Best wishes,',
        'На следующей строке поставь своё имя без точки: Olya',
        'Объём: 5 кл. – до 60 слов, 6 кл. – до 70, 7 кл. – лучше 60–70, 8 кл. – до 110.',
      ]],
      ['2. Грамматика и лексика (задание 3, до 5 баллов)', [
        '5 кл.: Present, Past, Future Simple, Present Perfect, множественное число, сравнение наречий.',
        '6 кл.: Present и Past Continuous, who/which/that, модальные глаголы, little/few.',
        '7 кл.: Complex Object, Conditional 0 и 1, Passive, used to, might, другие местоимения.',
        '8 кл.: суффиксы -ance/-ence, -ity, -ship, inter-, Past Perfect, косвенная речь.',
      ]],
      ['3. Аудирование и чтение (задания 1 и 2)', [
        'До прослушивания подчеркни в вопросах ключевые слова: кто, где, когда, сколько.',
        'Не выбирай вариант только из-за одного знакомого слова из текста.',
        'В чтении опирайся только на факты из текста, не додумывай.',
        'Перед сдачей перепроверь порядок цифр 1–5 и отсутствие кириллицы в английских словах.',
      ]],
    ], { size: 5.2, verh: 34, niz: 274 }),
    podval('ВПР по английскому языку · памятка с правилами'),
  ];
}

// 5. План подготовки на 8 недель
function listPlan() {
  const out = [...zagolovok('План подготовки на 8 недель', 'По одному понятному шагу каждую неделю')];
  const rows = [
    ['Срок', 'Главная тема', 'Что сделать'],
    ['Неделя 1', 'Задание 1 (аудирование)', '2 текста: поиск времени, чисел и мест'],
    ['Неделя 2', 'Задание 2 (чтение)', '2 текста: найди точный факт по вопросу'],
    ['Неделя 3', 'Задание 3 (грамматика)', 'Повтори времена и степени сравнения'],
    ['Неделя 4', 'Задание 4 (письмо)', 'Выучи план письма и напиши черновик'],
    ['Неделя 5', 'Задание 3 (сложные формы)', 'Неправильные глаголы и словообразование'],
    ['Неделя 6', 'Задание 4 (практика)', 'Напиши 2 письма и посчитай слова'],
    ['Неделя 7', 'Смешанный повтор', 'Реши задания 1–3 подряд без подсказок'],
    ['Неделя 8', 'Полный вариант', 'Пройди вариант за 45 минут и разбери ошибки'],
  ];
  const tb = tablica(14, 38, [26, 56, 100], 17, rows, {
    size: 4.1,
    levyy: [1, 2],
    shapka: 11,
    shs: 3.9
  });
  out.push(...tb.chasti);

  const boxY = tb.niz + 12;
  out.push(pole(14, boxY, 182, 46, '#f6f8fc', 0.3));
  const tip = abzacD('Твоя цель на ВПР (обведи нужную):   «3» (10–14 б.)    «4» (15–21 б.)    «5» (22–25 б.).  После каждой недели отмечай, что получилось уверенно, а что нужно повторить.', 18, boxY + 9, 174, 4.3);
  out.push(...tip.chasti);
  out.push(levo('Дата начала:', 18, boxY + 34, 4.2), liniya(46, boxY + 35, 100, boxY + 35, 0.3, '#222'));
  out.push(levo('Дата ВПР:', 110, boxY + 34, 4.2), liniya(134, boxY + 35, 188, boxY + 35, 0.3, '#222'));

  out.push(podval('ВПР по английскому языку · план подготовки'));
  return out;
}

const iconSvg = '<rect x="28" y="22" width="64" height="46" rx="4" fill="#eef4ff" stroke="#1f55a5" stroke-width="2.5"/><text x="60" y="51" font-size="16" font-weight="700" text-anchor="middle" fill="#1f55a5">EN</text><line x1="36" y1="60" x2="84" y2="60" stroke="#1f55a5" stroke-width="2"/>';

const varianty = CLASSES.map((g) => ({
  id: `klass-${g}`,
  n: `ВПР по английскому, ${g} класс: два варианта`,
  alt: `${g} класс, два полных варианта с местом для письма`,
  t: `${g} класс, 2 варианта (6 листов)`,
  listy: listy(...[0, 1].flatMap((v) => listyVariantaGrade(g, v)).map((pg) => () => pg)),
}));

export const NABORY = {
  vprang58: nabor(
    'vpr-po-angliyskomu-yazyku',
    [
      ...varianty,
      {
        id: 'audio',
        n: 'ВПР по английскому: тексты для аудирования',
        alt: 'тексты для взрослого к вариантам 5–8 классов',
        t: 'Тексты для взрослого (4 листа)',
        listy: listy(...listyAudio().map((pg) => () => pg)),
      },
      {
        id: 'otvety',
        n: 'ВПР по английскому: ответы и баллы',
        alt: 'ответы, образцы писем и шкала отметок для 5–8 классов',
        t: 'Ответы по классам (4 листа)',
        listy: listy(...listyOtvety().map((pg) => () => pg)),
      },
      {
        id: 'blank',
        n: 'ВПР по английскому: бланк «Мои баллы»',
        alt: 'бланк для записи баллов по номерам и шкала перевода в отметку',
        t: 'Бланк «Мои баллы» (1 лист)',
        listy: listy(listBlank),
      },
      {
        id: 'pamyatka',
        n: 'ВПР по английскому: памятка с правилами',
        alt: 'структура личного письма, грамматика 5–8 классов и советы',
        t: 'Памятка с правилами (1 лист)',
        listy: listy(listPamyatka),
      },
      {
        id: 'plan',
        n: 'ВПР по английскому: план подготовки',
        alt: 'понедельный план подготовки к ВПР по английскому на 8 недель',
        t: 'План на 8 недель (1 лист)',
        listy: listy(listPlan),
      },
    ],
    [0, 4, 5, '#1f55a5'],
    ['ВПР 2027', 'английский', iconSvg]
  ),
};

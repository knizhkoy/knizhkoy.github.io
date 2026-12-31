// Наборы печатных листов А4 для страниц «Сообщения» 5 и 6 класса (по 16 листов на класс).
// Все листы собраны функциями listy и dva из chasti-lista.mjs и shkola-listy.mjs.
// Первый параметр nabor – полное имя папки страницы.
import { TEMY_5 } from './soob56-data-5.mjs';
import { TEMY_6 } from './soob56-data-6.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

// Кегль на листах не мельче 4,6, низ не ниже 282 мм.
const S = 4.6;
const zagolovok = (t, pod) => [T(t, 105, 18, t.length > 34 ? 6.2 : 7.4), T(pod, 105, 26, S, { c: '#444444' })];

// Простая векторная картинка карточки (только rect, line, circle)
const znak = '<rect x="26" y="18" width="68" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><line x1="36" y1="34" x2="84" y2="34" stroke="#222" stroke-width="2"/><line x1="36" y1="45" x2="78" y2="45" stroke="#222" stroke-width="2"/><line x1="36" y1="56" x2="72" y2="56" stroke="#222" stroke-width="2"/><circle cx="80" cy="62" r="5" fill="#b30062"/>';

// 12 готовых сообщений (выбираем по предметам равномерно: история, биология, география, литература)
const vybrat12 = (spisok) => {
  const po = {};
  for (const t of spisok) {
    if (!po[t.predmet]) po[t.predmet] = [];
    po[t.predmet].push(t);
  }
  const keys = Object.keys(po);
  const res = [];
  for (let i = 0; res.length < 12; i++) {
    for (const k of keys) {
      if (po[k][i] && res.length < 12) res.push(po[k][i]);
    }
  }
  return res;
};

// Готовый лист: подробный текст, план, словарь и вопросы. Берётся самый крупный кегль, при котором всё входит;
// план остаётся на листе, если помещается хотя бы кеглем 4,6. Свободное место расходится между блоками.
const NIZ = 280;
const nabratList = (item, k, sPlanom, dob) => {
  const shag = k * 1.38;
  const out = [];
  let y = 36;
  const blok = (zag) => {
    y += 2 + dob;
    out.push(levo(zag, 14, y, k + 0.2, { zhirno: true, c: OTV }));
    y += shag + 0.6;
  };
  const stroka = (t) => {
    const a = abzac(t, 14, y, 182, k, { shag });
    out.push(...a.chasti);
    y = a.niz;
  };
  stroka(item.podrobnyy);
  if (sPlanom) {
    blok('План');
    item.plan.forEach((p, i) => stroka(`${i + 1}. ${p}`));
  }
  blok('Слова');
  item.slova.forEach(([w, o]) => stroka(`${w} – ${o}.`));
  blok('Вопросы классу');
  item.voprosy.forEach(([v], i) => stroka(`${i + 1}. ${v}`));
  // y – базовая линия следующей, ещё не напечатанной строки
  return { out, niz: y - shag + 1.5 };
};

export const listGotovoe = (item) => () => {
  let vybor = null;
  for (const sPlanom of [true, false]) {
    for (let k = 5.8; k >= S - 0.001 && !vybor; k -= 0.1) {
      const kegl = Math.round(k * 10) / 10;
      if (nabratList(item, kegl, sPlanom, 0).niz <= NIZ) vybor = [kegl, sPlanom];
    }
    if (vybor) break;
  }
  if (!vybor) throw new Error(`${item.id}: текст не помещается на лист`);
  const [k, sPlanom] = vybor;
  const svobodno = NIZ - nabratList(item, k, sPlanom, 0).niz;
  const dob = Math.min(8, svobodno / (sPlanom ? 3 : 2));
  return [...zagolovok(item.nazvanie, `${item.predmet} · ${item.klass} класс`), ...nabratList(item, k, sPlanom, dob).out];
};

// Пустой план сообщения
const imyaData = (y, x1 = 14, x2 = 196) => [
  levo('Имя:', x1, y, S, { zhirno: true }),
  liniya(x1 + 14, y + 1, x1 + 108, y + 1, 0.3, '#666666'),
  levo('Дата:', x1 + 114, y, S, { zhirno: true }),
  liniya(x1 + 129, y + 1, x2, y + 1, 0.3, '#666666')
];

const pustoyPlanList = (klass) => () => {
  const out = [
    ...zagolovok(`План сообщения, ${klass} класс`, 'Заполни пункты короткими фразами, потом пиши полный текст.'),
    ...imyaData(37),
    levo('Тема:', 14, 49, S + 0.2, { zhirno: true }),
    liniya(30, 50, 196, 50, 0.3, '#666666')
  ];
  const punkty = [
    ['1. Начало', 'О чём ты расскажешь, когда и где это было?'],
    ['2. Первый главный факт', 'Самое важное сведение по теме.'],
    ['3. Второй главный факт', 'Причины, устройство или ключевые события.'],
    ['4. Любопытная деталь', 'Проверенная подробность, которая удивит класс.'],
    ['5. Вывод', 'Почему это важно знать сегодня?'],
    ['6. Вопросы классу', 'Два–три коротких вопроса для слушателей.']
  ];
  let y = 61;
  for (const [zag, pod] of punkty) {
    out.push(levo(zag, 14, y, S + 0.2, { zhirno: true, c: OTV }));
    out.push(levo(pod, 14, y + 6.4, S, { c: '#555555' }));
    out.push(liniya(14, y + 16, 196, y + 16, 0.25, '#888888'));
    out.push(liniya(14, y + 25.5, 196, y + 25.5, 0.25, '#888888'));
    y += 34.5;
  }
  out.push(
    pole(14, 268, 182, 13, '#fff8db', 0.35),
    levo('Проверь: есть начало, основная часть, вывод и проверенные даты.', 18, 276, S)
  );
  return out;
};

// Карточка выступления
const kartochkaList = (klass) => () => {
  const out = [
    ...zagolovok('Карточка выступления у доски', `Вырежи по рамке и бери к доске · ${klass} класс`),
    pole(14, 32, 182, 178, '#fffdf5', 0.5),
    ...imyaData(42, 20, 190),
    levo('Тема:', 20, 54, S + 0.2, { zhirno: true, c: OTV }),
    liniya(36, 55, 190, 55, 0.3, '#666666')
  ];
  const punkty = [
    '1. Начало (главная мысль):',
    '2. Первый факт или дата:',
    '3. Второй факт или термин:',
    '4. Любопытная деталь:',
    '5. Вывод и вопрос классу:'
  ];
  let y = 68;
  for (const p of punkty) {
    out.push(levo(p, 20, y, S, { zhirno: true }));
    out.push(liniya(26, y + 10, 190, y + 10, 0.25, '#888888'));
    out.push(liniya(26, y + 20, 190, y + 20, 0.25, '#888888'));
    y += 28;
  }
  out.push(
    pole(14, 216, 182, 64, '#f4f8ff', 0.35),
    levo('Пять правил спокойного ответа', 20, 227, S + 0.4, { zhirno: true, c: OTV }),
    levo('1. Поздоровайся и чётко назови свою тему.', 20, 237, S),
    levo('2. Смотри на опорные слова, а не читай всё подряд.', 20, 247, S),
    levo('3. Говори ровно и делай паузы между частями.', 20, 256, S),
    levo('4. Не вспомнилось слово? Перескажи мысль проще.', 20, 265, S),
    levo('5. Закончи выводом и словами «Спасибо за внимание!»', 20, 274, S)
  );
  return out;
};

// Памятка «Как выступать»
const pamyatkaList = (klass) => () => {
  const out = zagolovok('Памятка: как выступать у доски', `Советы для уверенного рассказа · ${klass} класс`);
  const stroki = [
    ['Шаг', 'Что делать'],
    ['Подготовка', 'Прочитай текст вслух дважды и засеки время.'],
    ['Карточка', 'Выпиши пять опорных строк на листок.'],
    ['Начало', 'Встань ровно, поздоровайся, назови тему.'],
    ['Голос', 'Говори так, чтобы слышала последняя парта.'],
    ['Взгляд', 'Смотри на класс, а не только в листок.'],
    ['Паузы', 'После важного факта остановись на секунду.'],
    ['Трудные слова', 'Заранее проверь ударения в именах.'],
    ['Концовка', 'Скажи вывод и задай два–три вопроса.']
  ];
  const tb = tablica(14, 34, [44, 138], 21, stroki, { size: S, levyy: [0, 1], shapka: 11, shs: S });
  out.push(...tb.chasti);
  const py = tb.niz + 8;
  out.push(
    pole(14, py, 182, 280 - py, '#fff8db', 0.35),
    levo('Частые ошибки', 20, py + 11, S + 0.4, { zhirno: true, c: OTV }),
    levo('– Читать весь текст тихо, не поднимая глаз.', 20, py + 23, S),
    levo('– Торопиться и проглатывать даты и окончания слов.', 20, py + 34, S),
    levo('– Обрывать рассказ словом «Всё!» без вывода.', 20, py + 45, S)
  );
  return out;
};

// Титульный лист сообщения
const titulList = (klass) => () => [
  pole(12, 14, 186, 266, '#fffdf5', 0.6),
  pole(17, 19, 176, 256, 'none', 0.25),
  T('Школьное сообщение', 105, 42, 7.6, { c: OTV }),
  T(`${klass} класс`, 105, 54, 5.2, { c: '#444444' }),
  liniya(42, 62, 168, 62, 0.35, '#222222'),
  levo('Тема:', 26, 78, 5, { zhirno: true }),
  liniya(44, 79, 184, 79, 0.3, '#666666'),
  liniya(26, 92, 184, 92, 0.3, '#666666'),
  pole(26, 104, 158, 100, '#ffffff', 0.4),
  T('Место для рисунка, карты или схемы', 105, 155, S, { c: '#777777' }),
  levo('Имя и фамилия:', 26, 222, S, { zhirno: true }),
  liniya(72, 223, 184, 223, 0.3, '#666666'),
  levo('Класс и буква:', 26, 238, S, { zhirno: true }),
  liniya(72, 239, 126, 239, 0.3, '#666666'),
  levo('Предмет:', 26, 254, S, { zhirno: true }),
  liniya(72, 255, 184, 255, 0.3, '#666666'),
  levo('Дата:', 26, 268, S, { zhirno: true }),
  liniya(72, 269, 126, 269, 0.3, '#666666')
];

const spisokListov = (klass, dannye) => {
  const izbr = vybrat12(dannye);
  const gotovye = izbr.map((item, idx) => ({
    id: `gotovoe-${idx + 1}`,
    n: `${item.nazvanie}, ${klass} класс`,
    alt: `${klass} класс, готовое сообщение «${item.nazvanie}», словарь и вопросы слушателям`,
    t: item.nazvanie,
    listy: listy(listGotovoe(item))
  }));
  return [
    ...gotovye,
    {
      id: 'pustoy-plan',
      n: `Пустой план сообщения, ${klass} класс`,
      alt: `${klass} класс, бланк плана из шести пунктов со строчками для ручки`,
      t: 'Пустой план сообщения',
      listy: listy(pustoyPlanList(klass))
    },
    {
      id: 'kartochka',
      n: `Карточка выступления, ${klass} класс`,
      alt: `${klass} класс, карточка с опорными словами для ответа у доски`,
      t: 'Карточка выступления',
      listy: listy(kartochkaList(klass))
    },
    {
      id: 'pamyatka',
      n: `Памятка «Как выступать», ${klass} класс`,
      alt: `${klass} класс, таблица советов и частые ошибки у доски`,
      t: 'Памятка «Как выступать»',
      listy: listy(pamyatkaList(klass))
    },
    {
      id: 'titul',
      n: `Титульный лист сообщения, ${klass} класс`,
      alt: `${klass} класс, титульный лист с рамкой для рисунка или схемы`,
      t: 'Титульный лист сообщения',
      listy: listy(titulList(klass))
    }
  ];
};

export const NABORY = {
  soob565: nabor('soobshcheniya-5-klass', spisokListov(5, TEMY_5), [0, 12, 15, '#1d7a37'], ['Сообщения', '5 класс', znak]),
  soob566: nabor('soobshcheniya-6-klass', spisokListov(6, TEMY_6), [0, 12, 15, '#2a5db0'], ['Сообщения', '6 класс', znak])
};

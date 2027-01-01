// 16 печатных листов А4 для страницы «Рассказ на английском с переводом».
// Строятся только функциями listy и dva из chasti-lista.mjs (без ручной сборки sheet).
import {
  MISTAKES,
  PHRASES,
  TRAINER_BUILD,
  TRAINER_FILL,
  getStory,
  peremeshat,
} from '../../site/js/engine/rasang.js';
import { text } from './listy.mjs';
import {
  OTV,
  T,
  abzac,
  bezPovtorov,
  levo,
  liniya,
  listy,
  pole,
  tablica,
  zagolovok,
} from './chasti-lista.mjs';
import { naStole, vpisat } from './listy-teksta.mjs';
import { karandash, stol } from './stol.mjs';

const dva = (f) => listy(() => f(false), () => f(true));
const glavnaya = (L, a, b, c, cvet) => () => {
  const odin = (i, k = 0) => L[i].listy()[k];
  return stol(
    `${naStole(446, 196, 188, 6, odin(b))}`
    + `${naStole(100, 196, 188, -6, odin(a))}`
    + `${naStole(272, 188, 226, 1, odin(c))}`
    + `${karandash(18, 336, -14, cvet)}`,
  );
};
const karta = (nazv, pod, vnutri) => () => (
  `<svg width="480" height="480" viewBox="0 0 120 120">`
  + `<rect width="120" height="120" fill="#ffd200"/>`
  + `<rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>`
  + `${vnutri}${vpisat(nazv, 60, 90, 9.2, 94)}${vpisat(pod, 60, 102, 7.0, 94, 's')}</svg>`
);
const nabor = (id, L, gl, k) => {
  bezPovtorov(L);
  return {
    id,
    LISTY: L.map((q) => ({ r: 'listy', ...q, id: `${id}-${q.id}` })),
    svgGlavnaya: glavnaya(L, ...gl),
    svgKarty: karta(...k),
  };
};

/** 1) Бланк рассказа с вопросами-подсказками и строками для письма (заполнен до 274 мм). */
function blankSheet(nazv, pod, prompts, tip) {
  const out = [...zagolovok(nazv, pod)];
  let y = 36;
  out.push(pole(14, y - 5, 182, 13, '#fff3c9', 0.35));
  out.push(levo('Имя и класс:', 18, y + 3, 4.4, { zhirno: true }));
  out.push(liniya(52, y + 4, 140, y + 4, 0.25, '#666'));
  out.push(levo('Дата:', 146, y + 3, 4.4, { zhirno: true }));
  out.push(liniya(160, y + 4, 192, y + 4, 0.25, '#666'));
  y += 17;

  for (const [i, [ru, hintEn]] of prompts.entries()) {
    const a = abzac(`${i + 1}. ${ru}`, 14, y, 172, 4.5, { zhirno: true });
    out.push(...a.chasti);
    y = a.niz;
    const h = abzac(`Подсказка: ${hintEn}`, 18, y + 0.5, 168, 4.2, { c: '#555' });
    out.push(...h.chasti);
    y = h.niz + 2;
    out.push(liniya(18, y + 5, 194, y + 5, 0.22, '#888'));
    out.push(liniya(18, y + 13, 194, y + 13, 0.22, '#888'));
    y += 19;
  }

  // Нижний блок «Запиши готовый рассказ целиком» до y ≈ 272
  out.push(pole(14, y, 182, 276 - y, '#fffdf3', 0.3));
  out.push(levo(tip, 18, y + 7, 4.3, { zhirno: true, c: OTV }));
  let ly = y + 15;
  while (ly < 263) {
    out.push(liniya(18, ly, 192, ly, 0.2, '#999'));
    ly += 9;
  }
  out.push(levo('Проверь себя: есть начало, связные предложения, верные артикли a/an и точка в конце.', 18, 272, 4.2, { c: '#555' }));
  return out;
}

/** 2) Лист готового рассказа с переводом, словарём и 3 вопросами. */
function storySheet(tema, uroven) {
  const s = getStory(tema, uroven);
  const out = [...zagolovok(`${s.titleEn}`, `${s.titleRu} (${uroven.replace('-', '–')} класс)`)];
  let y = 35;

  for (const [i, [en, ru]] of s.sentences.entries()) {
    const a = abzac(`${i + 1}. ${en}`, 14, y, 172, 4.4, { zhirno: true });
    out.push(...a.chasti);
    y = a.niz;
    const b = abzac(ru, 18, y, 168, 4.2, { c: '#444' });
    out.push(...b.chasti);
    y = b.niz + 1.5;
  }

  // Словарь
  y = Math.max(y + 2, 174);
  out.push(pole(14, y, 182, 8, '#ffe27a', 0.3));
  out.push(levo('Словарь к рассказу', 18, y + 5.6, 4.4, { zhirno: true }));
  y += 13;
  const colW = 88;
  s.words.slice(0, 8).forEach(([en, ru], i) => {
    const cx = i % 2 === 0 ? 16 : 108;
    const cy = y + Math.floor(i / 2) * 7.5;
    out.push(levo(`${en} – ${ru}`, cx, cy, 4.2));
  });
  y += Math.ceil(Math.min(8, s.words.length) / 2) * 7.5 + 4;

  // Вопросы для проверки
  out.push(pole(14, y, 182, 8, '#f6f3e8', 0.3));
  out.push(levo('Ответь на вопросы по тексту:', 18, y + 5.6, 4.4, { zhirno: true, c: OTV }));
  y += 13;
  s.questions.forEach((q, i) => {
    const a = abzac(`${i + 1}. ${q.q}`, 16, y, 172, 4.2);
    out.push(...a.chasti);
    y = a.niz + 0.5;
    out.push(liniya(20, y + 3, 192, y + 3, 0.2, '#888'));
    y += 7.5;
  });
  return out;
}

/** 3) Тематическая таблица слов (2 столбца, без вылезания за рамки). */
function vocabSheet(nazv, pod, rows, note, shapka = 'Английское слово') {
  const out = [...zagolovok(nazv, pod)];
  const t = tablica(14, 34, [82, 100], 11, [[shapka, 'Перевод'], ...rows], {
    shapka: 10,
    size: 4.3,
    shs: 4.2,
    levyy: [0, 1],
  });
  out.push(...t.chasti);
  const ny = Math.min(272, t.niz + 10);
  out.push(pole(14, ny - 6, 182, 14, '#fff3c9', 0.3));
  out.push(...abzac(note, 18, ny, 172, 4.2).chasti);
  return out;
}

/** 4) Лист «Собери предложение» с ответами через dva. */
function buildSheet(o) {
  const items = TRAINER_BUILD.slice(0, 10);
  const out = [...zagolovok(o ? 'Собери предложение: ответы' : 'Собери предложение из слов', o ? 'проверь себя по образцу' : 'не забудь большую букву в начале и точку в конце')];
  let y = 36;
  items.forEach((it, i) => {
    const shuf = peremeshat(it.words, i).join(' / ');
    const a = abzac(`${i + 1}. ${shuf}`, 14, y, 172, 4.3, { zhirno: true });
    out.push(...a.chasti);
    y = a.niz;
    if (o) {
      const b = abzac(`${[it.answer, ...(it.also ?? [])].slice(0, 2).join(' Или: ')} (${it.ru})`, 18, y + 1, 168, 4.2, { zhirno: true, c: OTV });
      out.push(...b.chasti);
      y = b.niz + 5.5;
    } else {
      out.push(levo(it.ru, 18, y + 0.5, 4.2, { c: '#555' }));
      out.push(liniya(18, y + 9, 192, y + 9, 0.22, '#888'));
      y += 14.5;
    }
  });
  out.push(levo(o ? 'Обрати внимание на порядок слов и глагол to be.' : 'Подсказка: в английском сначала подлежащее, потом сказуемое.', 14, 274, 4.2, { c: '#555' }));
  return out;
}

/** 5) Лист «Вставь слово» с ответами через dva. */
function fillSheet(o) {
  const items = TRAINER_FILL.slice(0, 10);
  const out = [...zagolovok(o ? 'Вставь слово: ответы' : 'Вставь пропущенное слово', o ? 'верные ответы выделены цветом' : 'выбери правильный вариант А, Б, В или Г')];
  const BUKVY = ['А', 'Б', 'В', 'Г'];
  let y = 36;
  items.forEach((it, i) => {
    const q = o
      ? `${i + 1}. ${it.before}[${it.options[it.answer]}]${it.after}`
      : `${i + 1}. ${it.before}____${it.after}`;
    const a = abzac(q, 14, y, 172, 4.4, { zhirno: true });
    out.push(...a.chasti);
    y = a.niz + 0.5;
    if (o) {
      const b = abzac(`Ответ: ${BUKVY[it.answer]}) ${it.options[it.answer]} – ${it.explain}`, 18, y, 168, 4.2, { c: OTV });
      out.push(...b.chasti);
      y = b.niz + 4.5;
    } else {
      out.push(levo(`${BUKVY[0]}) ${it.options[0]}`, 20, y + 2, 4.2));
      out.push(levo(`${BUKVY[1]}) ${it.options[1]}`, 108, y + 2, 4.2));
      out.push(levo(`${BUKVY[2]}) ${it.options[2]}`, 20, y + 8, 4.2));
      out.push(levo(`${BUKVY[3]}) ${it.options[3]}`, 108, y + 8, 4.2));
      y += 17.5;
    }
  });
  out.push(levo(o ? 'Если ошибся, повтори правило и попробуй ещё раз.' : 'Поставь галочку рядом с верным вариантом.', 14, 274, 4.2, { c: '#555' }));
  return out;
}

/** 6) Лист «Найди и исправь ошибку» с ответами через dva. */
function mistakesSheet(o) {
  const items = MISTAKES.slice(0, 10);
  const out = [...zagolovok(o ? 'Исправь ошибку: ответы' : 'Найди и исправь ошибку', o ? 'верный вариант и правило' : 'запиши предложение правильно по-английски')];
  let y = 36;
  items.forEach(([bad, good, why], i) => {
    const a = abzac(`${i + 1}. ${bad}`, 14, y, 172, 4.4, { zhirno: true });
    out.push(...a.chasti);
    y = a.niz;
    if (o) {
      const b = abzac(`${good} (${why})`, 18, y + 0.5, 168, 4.2, { c: OTV });
      out.push(...b.chasti);
      y = b.niz + 4.5;
    } else {
      out.push(liniya(18, y + 8, 192, y + 8, 0.22, '#888'));
      y += 16.5;
    }
  });
  out.push(levo(o ? 'Перечитай правила про артикли, предлоги и форму глагола.' : 'Проверяй артикли a/an, окончания -s и предлоги времени.', 14, 274, 4.2, { c: '#555' }));
  return out;
}

const SLOVA_1 = [
  ['family', 'семья'],
  ['parents', 'родители'],
  ['elder brother', 'старший брат'],
  ['younger sister', 'младшая сестра'],
  ['granny', 'бабушка'],
  ['flat', 'квартира'],
  ['household chores', 'домашние дела'],
  ['classmate', 'одноклассник'],
  ['classroom', 'учебный кабинет'],
  ['form teacher', 'классный руководитель'],
  ['blackboard', 'школьная доска'],
  ['windowsill', 'подоконник'],
  ['library', 'библиотека'],
  ['canteen', 'столовая'],
  ['gym', 'спортзал'],
  ['timetable', 'расписание уроков'],
  ['subject', 'учебный предмет'],
  ['maths', 'математика'],
  ['science', 'естествознание'],
  ['favourite', 'любимый'],
];

const SLOVA_2 = [
  ['wake up', 'просыпаться'],
  ['brush my teeth', 'чистить зубы'],
  ['breakfast', 'завтрак'],
  ['porridge', 'каша'],
  ['homework', 'домашнее задание'],
  ['weekday', 'будний день'],
  ['at weekends', 'по выходным'],
  ['free time', 'свободное время'],
  ['sketchbook', 'альбом для набросков'],
  ['board game', 'настольная игра'],
  ['cycling', 'катание на велосипеде'],
  ['fluffy', 'пушистый'],
  ['paw', 'лапа'],
  ['tail', 'хвост'],
  ['bird feeder', 'кормушка для птиц'],
  ['holidays', 'каникулы'],
  ['village', 'деревня'],
  ['backpack', 'рюкзак'],
  ['berry', 'ягода'],
  ['mushroom', 'гриб'],
];

const FRAZY_LIST = [['start', 8], ['connect', 7], ['finish', 5]].flatMap(([k, n]) => PHRASES.filter(([x]) => x === k).slice(0, n)).map(([, en, ru]) => [en, ru]);

const SPISOK = [
  {
    id: 'blank-o-sebe',
    n: 'Бланк рассказа: Обо мне',
    alt: 'шаблон с вопросами и подсказками для рассказа о себе',
    t: 'Бланк «Обо мне» с подсказками',
    listy: listy(() => blankSheet('Бланк: Рассказ о себе', 'ответь на вопросы и собери свой текст', [
      ['Как тебя зовут и сколько тебе лет?', 'My name is… I am… years old.'],
      ['Где ты живёшь и в каком классе учишься?', 'I live in… I am in Year…'],
      ['Какие у тебя любимые предметы?', 'My favourite subjects are…'],
      ['Чем ты любишь заниматься в свободное время?', 'In my free time I like…'],
      ['Есть ли у тебя питомец?', 'I have a cat / a dog called…'],
    ], 'Теперь запиши весь рассказ целиком на английском:')),
  },
  {
    id: 'blank-semya',
    n: 'Бланк рассказа: Моя семья',
    alt: 'шаблон для рассказа о семье с английскими подсказками',
    t: 'Бланк «Моя семья» с подсказками',
    listy: listy(() => blankSheet('Бланк: Моя семья', 'составь свой рассказ о родных', [
      ['Сколько человек в твоей семье?', 'There are… people in my family.'],
      ['Как зовут маму, папу, братьев и сестёр?', 'My mum is called… My brother is called…'],
      ['Какой характер у твоих родных?', 'My family is friendly / kind / cheerful.'],
      ['Что вы делаете вместе вечером?', 'In the evening we have tea / talk / read.'],
      ['Какая ваша любимая традиция по выходным?', 'At weekends we like…'],
    ], 'Перепиши связный текст без номеров:')),
  },
  {
    id: 'blank-drug',
    n: 'Бланк рассказа: Мой друг',
    alt: 'шаблон с подсказками для описания лучшего друга',
    t: 'Бланк «Мой друг» с подсказками',
    listy: listy(() => blankSheet('Бланк: Мой лучший друг', 'опиши внешность, характер и общие дела', [
      ['Как зовут твоего друга и сколько ему лет?', 'My best friend is… He/She is…'],
      ['Как он или она выглядит?', 'He/She is tall / has dark hair / wears glasses.'],
      ['Какой у него или неё характер?', 'He/She is kind, funny and clever.'],
      ['Чем вы любите заниматься вместе?', 'Together we play / walk / read…'],
      ['Почему вы хорошо дружите?', 'I like my friend because…'],
    ], 'Запиши готовый рассказ о друге:')),
  },
  {
    id: 'blank-klass',
    n: 'Бланк рассказа: Мой класс',
    alt: 'шаблон для рассказа о классе и учебном кабинете',
    t: 'Бланк «Мой класс» с подсказками',
    listy: listy(() => blankSheet('Бланк: Мой класс', 'расскажи про кабинет, учителя и ребят', [
      ['В каком ты классе и сколько вас?', 'I am in Year… There are… pupils in my class.'],
      ['Какой у вас кабинет и на каком он этаже?', 'Our classroom is on the… floor (ground – первый, first – второй, second – третий).'],
      ['Что стоит на подоконниках и висит на стене?', 'There are green plants / bright posters.'],
      ['Какой у вас учитель?', 'Our teacher is kind / patient / helpful.'],
      ['Чем класс дружен и интересен?', 'We help each other and work in teams.'],
    ], 'Собери все предложения в один рассказ:')),
  },
  {
    id: 'blank-den',
    n: 'Бланк рассказа: Мой день',
    alt: 'шаблон с фразами о времени для режима дня',
    t: 'Бланк «Мой день» с подсказками',
    listy: listy(() => blankSheet('Бланк: Мой день', 'опиши утро, школу, отдых и вечер', [
      ['Во сколько ты просыпаешься и завтракаешь?', 'I wake up at… For breakfast I have…'],
      ['Когда начинаются уроки в школе?', 'Lessons start at…'],
      ['Что ты делаешь после школы?', 'After lessons I come home and…'],
      ['Когда ты делаешь уроки и гуляешь?', 'Then I do my homework and…'],
      ['Во сколько ты ложишься спать?', 'I go to bed at…'],
    ], 'Запиши свой день по порядку:')),
  },
  {
    id: 'rasskaz-o-sebe',
    n: 'Рассказ с переводом: О себе',
    alt: 'готовый текст с переводом, словарём и вопросами',
    t: 'Рассказ «О себе» с переводом',
    listy: listy(() => storySheet('o-sebe', '5-6')),
  },
  {
    id: 'rasskaz-o-seme',
    n: 'Рассказ с переводом: О семье',
    alt: 'готовый рассказ о семье с переводом и словарём',
    t: 'Рассказ «О семье» с переводом',
    listy: listy(() => storySheet('o-seme', '5-6')),
  },
  {
    id: 'rasskaz-o-druge',
    n: 'Рассказ с переводом: О друге',
    alt: 'рассказ о лучшей подруге с переводом и вопросами',
    t: 'Рассказ «О друге» с переводом',
    listy: listy(() => storySheet('o-druge', '5-6')),
  },
  {
    id: 'rasskaz-o-klasse',
    n: 'Рассказ с переводом: О классе',
    alt: 'рассказ о классе и кабинете с переводом и вопросами',
    t: 'Рассказ «О классе» с переводом',
    listy: listy(() => storySheet('o-klasse', '5-6')),
  },
  {
    id: 'rasskaz-kanikuly',
    n: 'Рассказ с переводом: Каникулы',
    alt: 'рассказ о летних каникулах с переводом и вопросами',
    t: 'Рассказ «Каникулы» с переводом',
    listy: listy(() => storySheet('kanikuly', '5-6')),
  },
  {
    id: 'slova-semya-shkola',
    n: 'Слова по темам: семья, школа и класс',
    alt: 'двадцать нужных слов с переводом для рассказа',
    t: 'Слова: семья, школа, класс',
    listy: listy(() => vocabSheet('Слова: семья, школа и класс', 'выучи эти слова перед написанием рассказа', SLOVA_1, 'Совет: выбери пять новых слов и составь с ними свои предложения.')),
  },
  {
    id: 'slova-den-hobbi',
    n: 'Слова по темам: день, хобби и каникулы',
    alt: 'двадцать английских слов и выражений с переводом',
    t: 'Слова: день, хобби, каникулы',
    listy: listy(() => vocabSheet('Слова: день, хобби и каникулы', 'слова для живого и понятного рассказа', SLOVA_2, 'Совет: прочитай каждое слово вслух три раза и закрой столбец перевода.')),
  },
  {
    id: 'poleznye-frazy',
    n: 'Полезные фразы: начало, связки, концовка',
    alt: 'двадцать английских фраз с переводом для рассказа',
    t: 'Полезные фразы для рассказа',
    listy: listy(() => vocabSheet('Полезные фразы для рассказа', 'как начать, связать мысли и завершить текст', FRAZY_LIST, 'Возьми для рассказа одну фразу для начала, две связки и одну концовку.', 'Английская фраза')),
  },
  {
    id: 'trenirovka-slova',
    n: 'Тренировка: собери предложение из слов',
    alt: 'десять заданий на порядок слов и лист ответов',
    t: 'Собери предложение, с ответами',
    listy: dva(buildSheet),
  },
  {
    id: 'trenirovka-propuski',
    n: 'Тренировка: вставь пропущенное слово',
    alt: 'десять заданий с выбором варианта и лист ответов',
    t: 'Вставь слово, с ответами',
    listy: dva(fillSheet),
  },
  {
    id: 'trenirovka-oshibki',
    n: 'Тренировка: найди и исправь ошибку',
    alt: 'десять частых ошибок и лист с верными ответами',
    t: 'Исправь ошибку, с ответами',
    listy: dva(mistakesSheet),
  },
];

const ikonka = `<rect x="20" y="20" width="80" height="54" rx="5" fill="#fff3c9" stroke="#222" stroke-width="2"/>${text('EN', 60, 46, 17, 'b')}${text('рассказ', 60, 65, 10.5, 'b', ' style="fill:#b30062"')}`;

export const NABORY = {
  rasang: nabor('rasskaz-na-angliyskom', SPISOK, [0, 5, 13, '#b30062'], ['Рассказ на английском', '30 текстов, бланки и ответы', ikonka]),
};

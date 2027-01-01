// Движок страницы «Сжатое изложение ОГЭ»: подсчёт слов, проверка объёма и микротем, фразы для озвучки, упражнения, листы для PDF.
import { TEKSTY_1 } from './szhizl-teksty-1.js';
import { TEKSTY_2 } from './szhizl-teksty-2.js';
import { shirina } from './shirina.js';
import {
  EXAM_2027,
  TIPI_SZHATIYA,
  UPRAZHNENIYA,
  RAZBOR,
  LISTENING_TIPS,
  STUDY_PLAN,
  FAQ_LIST
} from './szhizl-uprazhneniya.js';

export const TEKSTY = [...TEKSTY_1, ...TEKSTY_2];
export { EXAM_2027, TIPI_SZHATIYA, UPRAZHNENIYA, RAZBOR, LISTENING_TIPS, STUDY_PLAN, FAQ_LIST };

export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const skl = (n, [odin, dva, pyat]) => {
  const k = Math.abs(Math.trunc(Number(n) || 0));
  const m100 = k % 100;
  const m10 = k % 10;
  if (m100 >= 11 && m100 <= 14) return `${k}\u00a0${pyat}`;
  if (m10 === 1) return `${k}\u00a0${odin}`;
  if (m10 >= 2 && m10 <= 4) return `${k}\u00a0${dva}`;
  return `${k}\u00a0${pyat}`;
};
/** Число со словом «слово» в именительном падеже: 1 слово, 2 слова, 5 слов. */
export const slovaSkl = (n) => skl(n, ['слово', 'слова', 'слов']);
/** Число со словом «абзац» в именительном падеже. */
export const abzacSkl = (n) => skl(n, ['абзац', 'абзаца', 'абзацев']);

/** Разбить текст на непустые абзацы (между абзацами – пустая строка). */
export const splitParagraphs = (raw) => String(raw ?? '')
  .replace(/\r\n?/g, '\n')
  .split(/\n\s*\n+/)
  .map((p) => p.replace(/\s+/g, ' ').trim())
  .filter(Boolean);

/** То же для текста ученика: если пустых строк нет, абзацем считается каждая новая строка. */
export const userParagraphs = (raw) => {
  const t = String(raw ?? '').replace(/\r\n?/g, '\n').trim();
  return /\n\s*\n/.test(t) ? splitParagraphs(t) : splitParagraphs(t.replace(/\n/g, '\n\n'));
};

/**
 * Подсчёт слов по сноске 4 демоверсии: слово – любая последовательность букв без пробела
 * («всё-таки» – одно, «всё же» – два), цифры и знаки не считаются («5 лет» – одно слово),
 * инициалы с фамилией – одно слово («М.Ю. Лермонтов»).
 */
export const countWords = (raw) => {
  const t = String(raw ?? '')
    .replace(/[\u0300-\u0307\u0309-\u036f\u00ad]/g, '')
    .replace(/[\u2010\u2011]/g, '-')
    .replace(/[А-ЯЁ]\.\s?[А-ЯЁ]\.\s?([А-ЯЁ][а-яё]+)/g, '$1');
  const kuski = t.match(/[А-Яа-яЁёA-Za-z0-9]+(?:[-'’][А-Яа-яЁёA-Za-z0-9]+)*/g) || [];
  return kuski.filter((k) => /[А-Яа-яЁёA-Za-z]/.test(k)).length;
};

/** Получить текст по id. */
export const getTextById = (id) => TEKSTY.find((t) => t.id === id) || TEKSTY[0];

/** Разметка сжатия одного абзаца строками: [приём, пояснение]. */
export const razmetka = (m) => [
  ['Исключение', `убрано: ${m.isk.map((x) => `«${x}»`).join('; ')}.`],
  ...(m.obob ? [['Обобщение', `«${m.obob[0]}» → «${m.obob[1]}».`]] : []),
  ...(m.upr ? [['Упрощение', `«${m.upr[0]}» → «${m.upr[1]}».`]] : [])
].map(([a, b]) => [a, b.replace(/««/g, '«„').replace(/»»/g, '“»')]);

/** Отфильтровать упражнения по приёму сжатия (или вернуть все). */
export const getExercisesByType = (type) => {
  if (!type || type === 'vse') return UPRAZHNENIYA;
  return UPRAZHNENIYA.filter((u) => u.type === type);
};

/** Проверить ответ на упражнение по приёмам сжатия. */
export const checkExercise = (id, optionIndex) => {
  const ex = UPRAZHNENIYA.find((u) => u.id === id);
  if (!ex) return { ok: false, found: false, message: 'Упражнение не найдено.' };
  return {
    found: true,
    ok: Number(optionIndex) === ex.correct,
    correctIndex: ex.correct,
    correctText: ex.options[ex.correct],
    explanation: ex.explanation
  };
};

/** Сколько ключевых слов микротемы должно встретиться, чтобы считать её затронутой. */
export const MIN_KLYUCHEY = 2;

/**
 * Автоматическая проверка черновика: объём (граница 70 слов), число абзацев,
 * совпадения по ключевым словам микротем (сравниваем начала слов, нужно не меньше двух разных).
 * Это подсказка для самопроверки, а не замена проверке учителя или эксперта.
 */
export const checkSummary = (userText, textObj) => {
  const t = typeof textObj === 'string' ? getTextById(textObj) : (textObj || TEKSTY[0]);
  const raw = String(userText ?? '').trim();
  const words = countWords(raw);
  const srcWords = countWords(t.text);
  const paragraphs = userParagraphs(raw).length;
  const bezYo = (s) => String(s).toLowerCase().replace(/ё/g, 'е');
  const slova = bezYo(raw).match(/[а-я]+/g) || [];

  const microthemeResults = t.microthemes.map((m) => {
    const matched = m.keywords.filter((kw) => slova.some((s) => s.startsWith(bezYo(kw))));
    return { num: m.num, title: m.title, matched, totalKeywords: m.keywords.length, found: matched.length >= MIN_KLYUCHEY };
  });

  const missingMicrothemes = microthemeResults.filter((m) => !m.found);
  const compressionRatio = srcWords > 0 ? Math.round((words / srcWords) * 100) : 0;
  const enoughWords = words >= EXAM_2027.minWords;

  const notes = [];
  if (words === 0) {
    notes.push('Поле пока пустое. Напишите изложение, и здесь появятся объём, число абзацев и подсказка по микротемам.');
  } else if (!enoughWords) {
    notes.push(`Объём: ${slovaSkl(words)}. Нужно не менее ${EXAM_2027.minWords}, добавьте ещё хотя бы ${EXAM_2027.minWords - words}. Работу короче 70 слов оценивают нулём баллов.`);
  } else if (compressionRatio > 80) {
    notes.push(`Объём: ${slovaSkl(words)}, а в исходном тексте – ${slovaSkl(srcWords)}. Текст почти не сжат: уберите подробности, обобщите перечисления, упростите длинные предложения.`);
  } else {
    notes.push(`Объём: ${slovaSkl(words)} – не меньше нужных ${EXAM_2027.minWords}.`);
  }

  if (words > 0) {
    if (paragraphs === 3) {
      notes.push('Абзацев ровно 3 – столько же, сколько микротем.');
    } else {
      notes.push(`Сейчас в работе ${abzacSkl(paragraphs)}. Удобнее, когда их 3: по одному на каждую микротему.`);
    }
    if (missingMicrothemes.length > 0) {
      notes.push(`Проверьте, не пропущена ли микротема: ${missingMicrothemes.map((m) => `№\u00a0${m.num} («${m.title}»)`).join(', ')}.`);
    } else {
      notes.push('Ключевые слова всех трёх микротем есть. Перечитайте работу и проверьте, точно ли передан смысл.');
    }
  }

  return {
    words,
    srcWords,
    paragraphs,
    minWords: EXAM_2027.minWords,
    enoughWords,
    threeParagraphs: paragraphs === 3,
    compressionRatio,
    microthemeResults,
    missingMicrothemes,
    notes,
    disclaimer: 'Это автоматическая подсказка по ключевым словам, а не экзаменационная оценка: если вы написали о той же мысли другими словами, она может ошибиться.'
  };
};

/**
 * Фразы для озвучки: по предложениям, а длинные предложения – по знакам препинания.
 * Длинную строку браузеры обрывают на полуслове, поэтому кусок не длиннее max знаков.
 * pauza – сколько миллисекунд помолчать после куска: между абзацами дольше, чем между предложениями.
 */
export const frazyDlyaOzvuchki = (text, max = 170) => {
  const out = [];
  for (const par of splitParagraphs(text)) {
    const pred = [];
    let nach = 0;
    for (const m of par.matchAll(/[.!?…]+[»”")]*\s+/g)) {
      const konec = m.index + m[0].length;
      if (!/[А-ЯЁ«A-Z–]/.test(par[konec] ?? '')) continue;
      pred.push(par.slice(nach, konec).trim());
      nach = konec;
    }
    if (nach < par.length) pred.push(par.slice(nach).trim());
    for (const p of pred) {
      let ost = p;
      while (ost.length > max) {
        const okno = ost.slice(0, max);
        const mesta = [...okno.matchAll(/(?:[,;:]| –)\s/g)].map((x) => x.index + x[0].length).filter((i) => i > 40 && ost.length - i > 15);
        const gde = mesta.length ? mesta[mesta.length - 1] : okno.lastIndexOf(' ') + 1;
        if (gde <= 0) break;
        out.push({ t: ost.slice(0, gde).trim(), pauza: 0 });
        ost = ost.slice(gde);
      }
      out.push({ t: ost.trim(), pauza: 250 });
    }
    if (out.length) out[out.length - 1].pauza = 1200;
  }
  if (out.length) out[out.length - 1].pauza = 0;
  return out;
};

/** Листы А4 для PDF одного текста: исходный текст, микротемы, разметка сжатия и два образца. */
export const buildSheetPages = (textObj) => {
  const t = typeof textObj === 'string' ? getTextById(textObj) : (textObj || TEKSTY[0]);
  const [X, W, NIZ, SHAG, KEGL] = [16, 178, 280, 7.4, 5.2];
  const pages = [];
  let y = 0;
  const novyy = () => {
    pages.push([]);
    y = 22;
  };
  const stroki = (s, size, zhirno) => {
    const st = [''];
    for (const slovo of String(s).split(' ')) {
      const p = st[st.length - 1] ? `${st[st.length - 1]} ${slovo}` : slovo;
      if (st[st.length - 1] && shirina(p, size, zhirno) > W) st.push(slovo);
      else st[st.length - 1] = p;
    }
    return st;
  };
  const abz = (s, posle = 2.4) => {
    const st = stroki(s, KEGL, false);
    if (y + st.length * SHAG > NIZ) novyy();
    for (const q of st) {
      pages[pages.length - 1].push({ t: q, x: X, y, size: KEGL, sleva: true, c: '#222222' });
      y += SHAG;
    }
    y += posle;
  };
  const zag = (s) => {
    if (y + 26 > NIZ) novyy();
    pages[pages.length - 1].push({ t: s, x: X, y, size: 5.8, sleva: true, zhirno: true, c: '#b30062' });
    y += 8.6;
  };
  novyy();
  pages[0].push({ t: t.title, x: 105, y: 18, size: 7.2, c: '#222222' });
  pages[0].push({ t: 'Сжатое изложение ОГЭ: авторский тренировочный текст', x: 105, y: 25.5, size: 4.2, c: '#444444' });
  y = 38;
  zag(`Исходный текст: ${slovaSkl(countWords(t.text))}`);
  splitParagraphs(t.text).forEach((p) => abz(p));
  y += 3;
  zag('Микротемы');
  t.microthemes.forEach((m) => abz(`${m.num}. ${m.summary}`, 1.4));
  novyy();
  zag(`Короткий образец: ${slovaSkl(countWords(t.shortSample))}`);
  splitParagraphs(t.shortSample).forEach((p) => abz(p));
  y += 3;
  zag(`Подробный образец: ${slovaSkl(countWords(t.fullSample))}`);
  splitParagraphs(t.fullSample).forEach((p) => abz(p));
  y += 3;
  zag('На что обратить внимание');
  abz(t.note);
  return pages;
};

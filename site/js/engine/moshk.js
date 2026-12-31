// Движок проекта «Мой класс и моя школа» (без DOM): согласование слов, рассказы, страницы А4 для экрана и PDF, вопросы, рисунки.
import {
  DOBAVIT_TEXT,
  MESTO_TEXT,
  OBRAZEC,
  PEREMENA_TEXT,
  PRAZDNIK_TEXT,
  STOLOVAYA_TEXT,
  UROK_TEXT,
  VIKTORINA,
  VYBOR,
  ZAL_TEXT,
} from './moshk-slova.js';
import { shirina } from './shirina.js';

export { OBRAZEC, VIKTORINA, VYBOR };

export const RAMKA_CVET = '#2a5db0';
const TUSH = '#222222';
const SER = '#666666';
const FON_SVET = '#fff8dc';
const FON_GOLUB = '#eef5ff';
const FON_LIN = '#888888';

/** Очистить строку от двойных пробелов, двойных точек, длинного тире и пустых хвостов. */
export function chistitTekst(s) {
  return String(s ?? '')
    .replace(/\u2014/g, '–')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\.{2,}/g, '.')
    .replace(/,\./g, '.')
    .replace(/;\./g, '.')
    .trim();
}

/** Склонение существительного после числа: (21, 'ученик', 'ученика', 'учеников'). */
export function sklonenie(n, f1, f2, f5) {
  const m = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const e = m % 10;
  if (m >= 11 && m <= 19) return f5;
  if (e === 1) return f1;
  if (e >= 2 && e <= 4) return f2;
  return f5;
}

const EDINICY = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать'];
const DESYATKI = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят'];

/** Число прописью (от 1 до 50). */
export function chisloPropisyu(n) {
  const k = Math.max(1, Math.min(50, Math.trunc(Number(n) || 1)));
  if (k < 20) return EDINICY[k];
  const d = Math.floor(k / 10);
  const e = k % 10;
  return e ? `${DESYATKI[d]} ${EDINICY[e]}` : DESYATKI[d];
}

/** Число учеников с верным окончанием: «21 ученик», «22 ученика», «25 учеников». */
export function chisloUchenikov(n, propisyu = false) {
  const k = Math.max(1, Math.min(50, Math.trunc(Number(n) || 24)));
  const sl = sklonenie(k, 'ученик', 'ученика', 'учеников');
  return `${propisyu ? chisloPropisyu(k) : k} ${sl}`;
}

const zapomnilsya = (p) => ({
  osen: 'запомнился',
  zvonok: 'запомнился',
  yarmarka: 'запомнилась',
  koncert: 'запомнился',
  starty: 'запомнились',
  vystavka: 'запомнилась',
}[p] ?? 'запомнился');

const izSpiska = (klyuch, spisok, zapas) => spisok[klyuch] ?? spisok[zapas];

/** Нормализация введённых данных, чтобы не было пустот и undefined. */
export function normData(raw = {}) {
  const skolkoNum = Number(raw.skolko);
  const skolko = Number.isFinite(skolkoNum) && skolkoNum >= 1 && skolkoNum <= 50 ? Math.trunc(skolkoNum) : OBRAZEC.skolko;
  const stranicNum = Number(raw.stranic);
  const stranic = [6, 7, 8].includes(stranicNum) ? stranicNum : 8;
  return {
    imya: chistitTekst(raw.imya) || OBRAZEC.imya,
    klass: chistitTekst(raw.klass) || OBRAZEC.klass,
    shkola: chistitTekst(raw.shkola) || OBRAZEC.shkola,
    gorod: chistitTekst(raw.gorod) || OBRAZEC.gorod,
    uchitel: chistitTekst(raw.uchitel),
    skolko,
    mesto: MESTO_TEXT[raw.mesto] ? raw.mesto : OBRAZEC.mesto,
    urok: UROK_TEXT[raw.urok] ? raw.urok : OBRAZEC.urok,
    peremena: PEREMENA_TEXT[raw.peremena] ? raw.peremena : OBRAZEC.peremena,
    stolovaya: STOLOVAYA_TEXT[raw.stolovaya] ? raw.stolovaya : OBRAZEC.stolovaya,
    zal: ZAL_TEXT[raw.zal] ? raw.zal : OBRAZEC.zal,
    prazdnik: PRAZDNIK_TEXT[raw.prazdnik] ? raw.prazdnik : OBRAZEC.prazdnik,
    dobavit: DOBAVIT_TEXT[raw.dobavit] ? raw.dobavit : OBRAZEC.dobavit,
    stranic,
    ramkiFoto: Array.isArray(raw.ramkiFoto) ? raw.ramkiFoto : [...OBRAZEC.ramkiFoto],
  };
}

/** Название посреди фразы: «Школа № 14» → «школа № 14». */
const posredi = (s) => s.replace(/^(Школа|Гимназия|Лицей|Прогимназия)(?=[ №]|$)/, (x) => x.toLowerCase());
/** Праздник в винительном падеже: «вспоминаю весёлую школьную ярмарку». */
const PRAZDNIK_KOGO = { yarmarka: 'весёлую школьную ярмарку', vystavka: 'выставку рисунков и поделок', zvonok: 'первый звонок и торжественную линейку' };

/** Все предложения для помощника 2 («Рассказ для класса») с вариантами замены. */
export function variantyPredlozheniy(raw = {}) {
  const d = normData(raw);
  const [mestoGde, mestoPoch] = izSpiska(d.mesto, MESTO_TEXT, 'biblioteka');
  const [urokNazv, urokPoch] = izSpiska(d.urok, UROK_TEXT, 'risovanie');
  const perem = izSpiska(d.peremena, PEREMENA_TEXT, 'igry');
  const stol = izSpiska(d.stolovaya, STOLOVAYA_TEXT, 'kasha');
  const zal = izSpiska(d.zal, ZAL_TEXT, 'both');
  const prazd = izSpiska(d.prazdnik, PRAZDNIK_TEXT, 'osen');
  const dob = izSpiska(d.dobavit, DOBAVIT_TEXT, 'basseyn');
  const ucheniki = chisloUchenikov(d.skolko, true);
  const uchitelFraza = d.uchitel ? `Нашего учителя зовут ${d.uchitel}.` : 'Наш учитель помогает нам узнавать новое каждый день.';

  const sp = [
    // 0: знакомство
    [
      `Меня зовут ${d.imya}, я учусь в ${d.klass} классе.`,
      `Я ${d.imya}, и в этом году я хожу в ${d.klass} класс.`,
      `Привет, меня зовут ${d.imya}, мой класс – ${d.klass}.`,
    ],
    // 1: школа
    [
      `Моя школа – это ${posredi(d.shkola)}.`,
      `Каждое утро меня встречает ${posredi(d.shkola)}.`,
      `Наша школа светлая и уютная.`,
    ],
    // 2: сколько ребят
    [
      `В нашем классе ${ucheniki}, и мы стараемся помогать друг другу.`,
      `Всего в нашем классе ${ucheniki}.`,
      `Вместе со мной учатся ребята, всего нас ${ucheniki}.`,
    ],
    // 3: любимое место
    [
      `Больше всего мне нравится бывать в ${mestoGde}, потому что ${mestoPoch}.`,
      `Моё любимое место в школе – это ${{ biblioteka: 'библиотека', dvor: 'школьный двор', klass: 'наш класс', zal: 'спортзал', akt: 'актовый зал', stolovaya: 'столовая' }[d.mesto] ?? 'наша школа'}.`,
      `Чаще всего я люблю бывать в ${mestoGde}.`,
    ],
    // 4: любимый урок
    [
      `Мой любимый урок – ${urokNazv}, там ${urokPoch}.`,
      `Из всех уроков больше всего мне нравится ${urokNazv}.`,
      `Я всегда жду урок «${urokNazv}», потому что ${urokPoch}.`,
    ],
    // 5: перемена
    [
      `На перемене мы ${perem}.`,
      `Между уроками мы отдыхаем и ${perem}.`,
      `Когда звенит звонок на перемену, мы ${perem}.`,
    ],
    // 6: столовая
    [
      `В школьной столовой нам дают ${stol}.`,
      `Когда мы приходим в столовую, нам дают ${stol}.`,
      `На большой перемене в столовой дают ${stol}.`,
    ],
    // 7: спортзал и библиотека
    [
      `В нашей школе есть ${zal}.`,
      `Для занятий и отдыха в школе есть ${zal}.`,
      `Ещё мне нравится, что в школе есть ${zal}.`,
    ],
    // 8: учитель
    [
      uchitelFraza,
      d.uchitel ? `На уроках нас учит ${d.uchitel}.` : 'На уроках нам всегда объясняют всё понятно и спокойно.',
      d.uchitel ? `С нами занимается ${d.uchitel}.` : 'Учитель подсказывает, как справиться с трудными заданиями.',
    ],
    // 9: праздник
    [
      `Больше всего мне ${zapomnilsya(d.prazdnik)} ${prazd}.`,
      `Из школьных событий я часто вспоминаю ${PRAZDNIK_KOGO[d.prazdnik] ?? prazd}.`,
      `Самое яркое событие этого года – ${prazd}.`,
    ],
    // 10: что добавить
    [
      `Хорошо бы устроить в школе ${dob}.`,
      `Я мечтаю, чтобы в школе сделали ${dob}.`,
      `Вот бы у нас в школе сделали ${dob}!`,
    ],
    // 11: вывод
    [
      `Мне нравится моя школа, и я с радостью прихожу сюда учиться.`,
      `В нашей школе интересно, и здесь я нахожу новых друзей.`,
      `Мне нравится учиться в нашем ${d.klass} классе.`,
    ],
  ];
  return sp.map((list) => list.map(chistitTekst));
}

/** Собрать рассказ на 5, 8 или 12 предложений. */
export function sobratRasskaz(raw = {}, kolvo = 8, zameny = {}) {
  const vse = variantyPredlozheniy(raw);
  const k = [5, 8, 12].includes(Number(kolvo)) ? Number(kolvo) : 8;
  const indeksy = k === 5 ? [0, 1, 3, 4, 11] : k === 8 ? [0, 1, 2, 3, 4, 5, 9, 11] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const predlozheniya = indeksy.map((idx) => {
    const vars = vse[idx];
    const v = Math.abs(Math.trunc(Number(zameny[idx]) || 0)) % vars.length;
    return { idx, text: vars[v], varianty: vars, nomer: v };
  });
  return {
    kolvo: k,
    predlozheniya,
    tekst: chistitTekst(predlozheniya.map((x) => x.text).join(' ')),
  };
}

/** Текстовый файл для скачивания. */
export function sobratTekstFayl(raw = {}, kolvo = 8, zameny = {}) {
  const d = normData(raw);
  const r = sobratRasskaz(d, kolvo, zameny);
  const vop = sobratVoprosyKlassa(d);
  return [
    `Проект «Мой класс и моя школа»`,
    `Ученик: ${d.imya}, ${d.klass}`,
    `Школа: ${d.shkola} (${d.gorod})`,
    d.uchitel ? `Учитель: ${d.uchitel}` : null,
    `В классе: ${chisloUchenikov(d.skolko)}`,
    '',
    `Рассказ для класса (${r.kolvo} ${sklonenie(r.kolvo, 'предложение', 'предложения', 'предложений')}):`,
    r.tekst,
    '',
    'Короткие ответы на вопросы:',
    ...vop.map(([q, a], i) => `${i + 1}. ${q} – ${a}`),
  ].filter((x) => x !== null).join('\n');
}

/** 12 вопросов, которые задают в классе после рассказа, с короткими ответами. */
export function sobratVoprosyKlassa(raw = {}) {
  const d = normData(raw);
  const [mestoGde] = izSpiska(d.mesto, MESTO_TEXT, 'biblioteka');
  const [urokNazv] = izSpiska(d.urok, UROK_TEXT, 'risovanie');
  const perem = izSpiska(d.peremena, PEREMENA_TEXT, 'igry');
  const stol = izSpiska(d.stolovaya, STOLOVAYA_TEXT, 'kasha');
  const zal = izSpiska(d.zal, ZAL_TEXT, 'both');
  const prazd = izSpiska(d.prazdnik, PRAZDNIK_TEXT, 'osen');
  const dob = izSpiska(d.dobavit, DOBAVIT_TEXT, 'basseyn');
  return [
    ['Как называется твоя школа?', `${d.shkola}.`],
    ['В каком классе ты учишься?', `В ${d.klass} классе.`],
    ['Сколько ребят учится в вашем классе?', `${chisloUchenikov(d.skolko)}.`],
    ['Как зовут твоего учителя?', d.uchitel ? `${d.uchitel}.` : 'Можно назвать имя и отчество учителя перед выступлением.'],
    ['Какое место в школе тебе нравится больше всего?', `В ${mestoGde}.`],
    ['Какой твой любимый урок?', `${urokNazv[0].toUpperCase()}${urokNazv.slice(1)}.`],
    ['Чем вы занимаетесь на перемене?', `Мы ${perem}.`],
    ['Что вкусного бывает в школьной столовой?', `Там дают ${stol}.`],
    ['Что есть в школе для спорта и чтения?', `${zal[0].toUpperCase()}${zal.slice(1)}.`],
    ['Какой школьный праздник запомнился?', `Мне ${zapomnilsya(d.prazdnik)} ${prazd}.`],
    ['Чего не хватает твоей школе?', `Хорошо бы устроить в школе ${dob}.`],
    ['Тебе нравится учиться в своей школе?', 'Да, здесь интересно и у меня есть друзья.'],
  ];
}

// --- Вспомогательные функции для векторных листов А4 (list.js / list-pdf.js) ---

const razbit = (t, w, size, zhirno = false) => {
  const st = [''];
  for (const s of chistitTekst(t).split(' ')) {
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
};

const T = (t, x, y, size, o = {}) => ({ t: chistitTekst(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const liniya = (x1, y1, x2, y2, lw = 0.3, c = TUSH) => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const pole = (x, y, w, h, fill = 'none', lw = 0, stroke = TUSH) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, ...(lw ? { stroke, lw } : {}) });

const abzac = (t, x, y, w, size, o = {}) => {
  const st = razbit(t, w, size, o.zhirno);
  const shag = o.shag ?? size * 1.48;
  return { chasti: st.map((s, i) => levo(s, x, y + i * shag, size, o)), niz: y + st.length * shag };
};

const shapkaStranicy = (zag, nomer, vsego) => [
  pole(12, 12, 186, 18, FON_SVET, 0.5),
  T(zag, 105, 23.2, zag.length > 30 ? 6 : 6.8),
  pole(12, 34, 186, 246, '#ffffff', 0.35, '#999999'),
  T(`Стр. ${nomer} из ${vsego}`, 105, 286, 3.8, { c: SER }),
];

/** Нарисовать рамку под фото или рисунок; возвращает запись слота для PDF. */
function ramkaFoto(x, y, w, h, podpis, rezhim, hasImg) {
  const out = [
    pole(x, y, w, h, hasImg ? '#ffffff' : '#fafafa', 0.45, '#555555'),
  ];
  if (!hasImg) {
    const label = rezhim === 'draw' ? 'Нарисуй здесь' : 'Наклей фото';
    out.push(
      liniya(x + 4, y + 4, x + w - 4, y + h - 4, 0.15, '#dddddd'),
      liniya(x + w - 4, y + 4, x + 4, y + h - 4, 0.15, '#dddddd'),
      pole(x + w / 2 - 28, y + h / 2 - 7, 56, 14, '#ffffff', 0.25, '#888888'),
      T(label, x + w / 2, y + h / 2 + 1.8, 4.4, { c: SER }),
    );
  }
  if (podpis) out.push(T(podpis, x + w / 2, y + h + 6.5, 4.0, { c: SER }));
  return out;
}

/** Собрать 6–8 страниц А4 школьного проекта в едином векторном формате. */
export function sobratStranicyProekta(raw = {}, zagruzheno = {}) {
  const d = normData(raw);
  const [mestoGde, mestoPoch] = izSpiska(d.mesto, MESTO_TEXT, 'biblioteka');
  const [urokNazv, urokPoch] = izSpiska(d.urok, UROK_TEXT, 'risovanie');
  const perem = izSpiska(d.peremena, PEREMENA_TEXT, 'igry');
  const stol = izSpiska(d.stolovaya, STOLOVAYA_TEXT, 'kasha');
  const zal = izSpiska(d.zal, ZAL_TEXT, 'both');
  const prazd = izSpiska(d.prazdnik, PRAZDNIK_TEXT, 'osen');
  const dob = izSpiska(d.dobavit, DOBAVIT_TEXT, 'basseyn');
  const n = d.stranic;
  const rezhim = (i) => (d.ramkiFoto[i] === 'draw' ? 'draw' : 'photo');
  const sloti = [];
  const stranicy = [];

  // Страница 1: Обложка
  const s1 = [
    pole(12, 12, 186, 268, '#ffffff', 0.8, RAMKA_CVET),
    pole(16, 16, 178, 260, 'none', 0.3, '#aaaaaa'),
    pole(24, 34, 162, 40, FON_SVET, 0.5),
    T('Школьный проект', 105, 49, 7.2, { c: RAMKA_CVET }),
    T('«Мой класс и моя школа»', 105, 64, 8.6),
    // Место «вклей герб» (региональные гербы не рисуем)
    pole(81, 86, 48, 56, '#fafafa', 0.4, '#888888'),
    T('Вклей герб', 105, 111, 4.4, { c: SER }),
    T('или рисунок', 105, 118, 4.0, { c: SER }),
    // Простая векторная школа (2–3 цвета)
    pole(65, 158, 80, 38, '#fff3c9', 0.45),
    { d: 'M59 158L105 144L151 158Z', m: [0, 0, 1], fill: '#d96b52', stroke: TUSH, lw: 0.45 },
    pole(97, 176, 16, 20, '#b07b52', 0.35),
    pole(73, 166, 14, 12, '#cfe3ff', 0.3),
    pole(123, 166, 14, 12, '#cfe3ff', 0.3),
    // Подпись ученика
    pole(28, 212, 154, 52, FON_GOLUB, 0.35, '#88aadd'),
    levo(`Выполнил(а): ${d.imya}`, 36, 224, 5.4, { zhirno: true }),
    levo(`Класс: ${d.klass}`, 36, 236, 5.2),
    levo(`Школа: ${d.shkola}`, 36, 248, 5.2),
    levo(`Место: ${d.gorod}`, 36, 260, 4.8, { c: SER }),
  ];
  stranicy.push(s1);

  // Страница 2: Моя школа
  const s2 = [
    ...shapkaStranicy('Моя школа', 2, n),
    ...ramkaFoto(24, 44, 162, 102, 'Снимок или рисунок здания школы', rezhim(0), Boolean(zagruzheno[0])),
    ...abzac(`Моя школа – это ${posredi(d.shkola)}.`, 24, 164, 162, 5.4).chasti,
    ...abzac(`В нашей школе есть ${zal}.`, 24, 190, 162, 5.2).chasti,
    ...abzac(`В столовой нам готовят ${stol}.`, 24, 214, 162, 5.2).chasti,
    pole(24, 238, 162, 28, FON_SVET, 0.3),
    ...abzac(`Больше всего мне нравится бывать в ${mestoGde}, потому что ${mestoPoch}.`, 30, 248, 150, 4.8, { zhirno: true }).chasti,
  ];
  sloti.push({ listIndex: 1, slotIndex: 0, x: 24, y: 44, w: 162, h: 102 });
  stranicy.push(s2);

  // Страница 3: Мой класс
  const s3 = [
    ...shapkaStranicy('Мой класс', 3, n),
    ...ramkaFoto(24, 44, 162, 102, 'Наш класс или рабочее место', rezhim(1), Boolean(zagruzheno[1])),
    ...abzac(`Я учусь в ${d.klass} классе. Всего у нас ${chisloUchenikov(d.skolko)}.`, 24, 166, 162, 5.4).chasti,
    ...abzac(d.uchitel ? `Нашего учителя зовут ${d.uchitel}.` : 'Наш учитель помогает нам каждый день узнавать новое.', 24, 192, 162, 5.2).chasti,
    pole(24, 218, 162, 46, '#ffffff', 0.3, '#aaaaaa'),
    levo('Наш уголок (можно дописать имена друзей):', 30, 229, 4.5, { c: SER }),
    liniya(30, 242, 180, 242, 0.25, FON_LIN),
    liniya(30, 254, 180, 254, 0.25, FON_LIN),
  ];
  sloti.push({ listIndex: 2, slotIndex: 1, x: 24, y: 44, w: 162, h: 102 });
  stranicy.push(s3);

  // Страница 4: Наш день (расписание)
  const s4 = [
    ...shapkaStranicy('Наш день в школе', 4, n),
    levo('Запиши свои уроки или время, когда ты приходишь в школу:', 24, 46, 4.8),
  ];
  const dni = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница'];
  let y = 56;
  dni.forEach((den, idx) => {
    const hBox = 38;
    s4.push(pole(24, y, 162, hBox, idx % 2 === 0 ? FON_SVET : '#ffffff', 0.35));
    s4.push(levo(den, 30, y + 8, 4.8, { zhirno: true, c: RAMKA_CVET }));
    for (let k = 0; k < 3; k++) {
      s4.push(levo(`${k + 1}.`, 30, y + 17 + k * 8.5, 4.2, { c: SER }));
      s4.push(liniya(38, y + 18 + k * 8.5, 102, y + 18 + k * 8.5, 0.2, FON_LIN));
      s4.push(levo(`${k + 4}.`, 110, y + 17 + k * 8.5, 4.2, { c: SER }));
      s4.push(liniya(118, y + 18 + k * 8.5, 180, y + 18 + k * 8.5, 0.2, FON_LIN));
    }
    y += hBox + 6;
  });
  stranicy.push(s4);

  // Страница 5: Любимый урок
  const s5 = [
    ...shapkaStranicy('Мой любимый урок', 5, n),
    ...ramkaFoto(24, 44, 162, 102, 'Рисунок, тетрадь или поделка с урока', rezhim(2), Boolean(zagruzheno[2])),
    ...abzac(`Мой любимый урок – ${urokNazv}.`, 24, 166, 162, 6.0, { zhirno: true, c: RAMKA_CVET }).chasti,
    ...abzac(`Мне нравится этот урок, потому что ${urokPoch}.`, 24, 186, 162, 5.2).chasti,
    pole(24, 214, 162, 48, FON_GOLUB, 0.3, '#88aadd'),
    levo('На уроке я особенно люблю:', 30, 226, 4.6, { c: SER }),
    liniya(30, 239, 180, 239, 0.25, FON_LIN),
    liniya(30, 252, 180, 252, 0.25, FON_LIN),
  ];
  sloti.push({ listIndex: 4, slotIndex: 2, x: 24, y: 44, w: 162, h: 102 });
  stranicy.push(s5);

  // Страница 6: Перемена (или перемена + вывод, если страниц 6)
  if (n === 6) {
    const s6 = [
      ...shapkaStranicy('Перемена и вывод', 6, n),
      ...ramkaFoto(24, 44, 162, 92, 'Как мы отдыхаем на перемене', rezhim(3), Boolean(zagruzheno[3])),
      ...abzac(`На перемене мы ${perem}.`, 24, 152, 162, 5.2).chasti,
      ...abzac(`Мне ${zapomnilsya(d.prazdnik)} ${prazd}.`, 24, 174, 162, 5.2).chasti,
      ...abzac(`Хорошо бы устроить в школе ${dob}.`, 24, 198, 162, 5.2).chasti,
      pole(24, 226, 162, 34, FON_SVET, 0.4),
      ...abzac(`Я люблю свою школу «${d.shkola}» и свой ${d.klass} класс!`, 30, 240, 150, 5.4, { zhirno: true, c: RAMKA_CVET }).chasti,
    ];
    sloti.push({ listIndex: 5, slotIndex: 3, x: 24, y: 44, w: 162, h: 92 });
    stranicy.push(s6);
    return { stranicy, sloti };
  }

  const s6 = [
    ...shapkaStranicy('Перемена', 6, n),
    ...ramkaFoto(24, 44, 162, 102, 'Школьная перемена или двор', rezhim(3), Boolean(zagruzheno[3])),
    ...abzac(`Между уроками мы отдыхаем. Обычно мы ${perem}.`, 24, 168, 162, 5.4).chasti,
    ...abzac(`А ещё в школе есть столовая, где дают ${stol}.`, 24, 196, 162, 5.2).chasti,
    pole(24, 224, 162, 38, '#ffffff', 0.3, '#aaaaaa'),
    levo('Моя любимая игра на перемене:', 30, 236, 4.6, { c: SER }),
    liniya(30, 250, 180, 250, 0.25, FON_LIN),
  ];
  sloti.push({ listIndex: 5, slotIndex: 3, x: 24, y: 44, w: 162, h: 102 });
  stranicy.push(s6);

  // Страница 7: Наши дела и праздники
  const s7 = [
    ...shapkaStranicy('Наши дела и праздники', 7, n),
    ...ramkaFoto(24, 44, 162, 102, 'Поделка, грамота или фото с праздника', rezhim(4), Boolean(zagruzheno[4])),
    ...abzac(`Больше всего мне ${zapomnilsya(d.prazdnik)} ${prazd}.`, 24, 168, 162, 5.4, { zhirno: true }).chasti,
    ...abzac('В школе часто бывают выставки рисунков, концерты и весёлые соревнования.', 24, 192, 162, 5.2).chasti,
    pole(24, 220, 162, 42, FON_SVET, 0.3),
    levo('Что мы делали на этом празднике:', 30, 232, 4.6, { c: SER }),
    liniya(30, 245, 180, 245, 0.25, FON_LIN),
    liniya(30, 255, 180, 255, 0.25, FON_LIN),
  ];
  sloti.push({ listIndex: 6, slotIndex: 4, x: 24, y: 44, w: 162, h: 102 });
  stranicy.push(s7);

  if (n === 8) {
    // Страница 8: Вывод
    const s8 = [
      ...shapkaStranicy('Вывод', 8, n),
      ...ramkaFoto(24, 44, 162, 92, 'Моё желание для школы', rezhim(5), Boolean(zagruzheno[5])),
      ...abzac(`Если бы можно было что-то добавить в нашу школу, я бы выбрал(а): ${dob}.`, 24, 156, 162, 5.4).chasti,
      ...abzac(`Мне нравится ходить в школу «${d.shkola}». Здесь у меня появились друзья, и каждый день я узнаю что-то новое.`, 24, 186, 162, 5.2).chasti,
      pole(24, 220, 162, 40, FON_GOLUB, 0.5, RAMKA_CVET),
      T('Спасибо за внимание!', 105, 238, 6.8, { c: RAMKA_CVET }),
      T(`${d.imya}, ${d.klass}`, 105, 250, 5.0),
    ];
    sloti.push({ listIndex: 7, slotIndex: 5, x: 24, y: 44, w: 162, h: 92 });
    stranicy.push(s8);
  }

  return { stranicy, sloti };
}

/** Простой свой SVG-рисунок (здание школы) в 2–3 цвета или контур для раскрашивания. */
export function risunokShkolaSvg(kontur = false) {
  const f1 = kontur ? '#ffffff' : '#fff3c9';
  const f2 = kontur ? '#ffffff' : '#d96b52';
  const f3 = kontur ? '#ffffff' : '#cfe3ff';
  const f4 = kontur ? '#ffffff' : '#d9f2dd';
  const f5 = kontur ? '#ffffff' : '#b07b52';
  return `<svg viewBox="0 0 240 150" width="100%" role="img" aria-label="${kontur ? 'Контурный рисунок здания школы для раскрашивания' : 'Цветной рисунок здания школы'}">
    <rect x="0" y="0" width="240" height="150" fill="#ffffff"/>
    <rect x="0" y="122" width="240" height="28" fill="${f4}" stroke="#222" stroke-width="1.4"/>
    <rect x="52" y="58" width="136" height="68" fill="${f1}" stroke="#222" stroke-width="2"/>
    <polygon points="44,58 120,24 196,58" fill="${f2}" stroke="#222" stroke-width="2" stroke-linejoin="round"/>
    <rect x="108" y="92" width="24" height="34" fill="${f5}" stroke="#222" stroke-width="1.8"/>
    <rect x="66" y="70" width="22" height="18" fill="${f3}" stroke="#222" stroke-width="1.5"/>
    <rect x="66" y="96" width="22" height="18" fill="${f3}" stroke="#222" stroke-width="1.5"/>
    <rect x="152" y="70" width="22" height="18" fill="${f3}" stroke="#222" stroke-width="1.5"/>
    <rect x="152" y="96" width="22" height="18" fill="${f3}" stroke="#222" stroke-width="1.5"/>
    <circle cx="120" cy="46" r="6" fill="${f3}" stroke="#222" stroke-width="1.5"/>
    <circle cx="28" cy="28" r="11" fill="${kontur ? '#ffffff' : '#ffe27a'}" stroke="#222" stroke-width="1.5"/>
    <circle cx="212" cy="96" r="16" fill="${f4}" stroke="#222" stroke-width="1.6"/>
    <rect x="209" y="112" width="6" height="14" fill="${f5}" stroke="#222" stroke-width="1.4"/>
    <circle cx="26" cy="98" r="14" fill="${f4}" stroke="#222" stroke-width="1.6"/>
    <rect x="23" y="112" width="6" height="14" fill="${f5}" stroke="#222" stroke-width="1.4"/>
  </svg>`;
}

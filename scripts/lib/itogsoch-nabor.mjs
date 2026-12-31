// 16 печатных листов А4 для страницы «Итоговое сочинение 2026/27». Кегль не мельче 4,4 мм, низ не ниже 282 мм.
import { OTV, T, abzac, liniya, listy, pole, razbit } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import {
  KNIGI,
  KRITERII,
  OBRAZCY,
  RAZDELY,
  STRUKTURA,
  SVYAZKI,
  TEMY,
  TREBOVANIYA,
  TRENAZHER_DOVOD,
  VSTUPLENIYA,
  ZAKLYUCHENIYA,
  schitatSlova,
  slovTekst,
} from '../../site/js/engine/itogsoch.js';

const X = 14;
const W = 182;
const NIZ = 281;
const SERYY = '#888';
const TEN = '#fffdf3';
const ZHELT = '#fff3c9';
const M = 4.4; // самый мелкий кегль на листах

const zag = (t, pod) => {
  let size = 7;
  while (razbit(t, 180, size, true).length > 1) size -= 0.1;
  return [T(t, 105, 18, size), T(pod, 105, 26, 4.8, { c: '#444' })];
};
/** Блок из абзацев [текст, свойства]; возвращает { h, risuy(y) }, y – верх блока. */
const blok = (stroki, { x = X, w = W, linii = 0, shagLinii = 9 } = {}) => {
  const risuy = (y0) => {
    const out = [];
    let y = y0;
    for (const [t, o = {}] of stroki) {
      const size = o.size ?? 4.6;
      const shag = o.shag ?? size * 1.3;
      const a = abzac(t, x, y + size * 0.95, w, size, { ...o, shag });
      out.push(...a.chasti);
      y = a.niz - size * 0.95 + (o.posle ?? 0);
    }
    for (let i = 0; i < linii; i += 1) { y += i ? shagLinii : 8; out.push(liniya(x, y, x + w, y, 0.25, SERYY)); }
    return { out, y };
  };
  return { h: risuy(0).y, risuy: (y) => risuy(y).out };
};
/** Рамка вокруг блока. */
const vRamke = (stroki, fill = TEN) => {
  const b = blok(stroki, { x: X + 4, w: W - 8 });
  return { h: b.h + 6, risuy: (y) => [pole(X, y, W, b.h + 6, fill, 0.3), ...b.risuy(y + 3)] };
};
const summa = (bloki) => bloki.reduce((s, b) => s + b.h, 0);
/** Блоки сверху вниз, свободное место делится между ними поровну. */
const rovno = (nazv, bloki, { verh = 33, niz = NIZ, maxProm = 14 } = {}) => {
  const prom = (niz - verh - summa(bloki)) / (bloki.length - 1);
  if (prom < 1.2) throw new Error(`${nazv}: не помещается, промежуток ${prom.toFixed(1)}`);
  if (prom > maxProm) throw new Error(`${nazv}: пусто, промежуток ${prom.toFixed(1)}`);
  let y = verh;
  return bloki.flatMap((b) => { const ch = b.risuy(y); y += b.h + prom; return ch; });
};
/** Самый крупный кегль, при котором блоки помещаются с нужным промежутком. */
const podobrat = (nazv, sdelat, { razmery = [5.4, 5.2, 5, 4.9, 4.8, 4.7, 4.6, 4.5, 4.4], prom = 2, ...o } = {}) => {
  for (const plotno of [1.32, 1.24, 1.18]) for (const size of plotno === 1.32 ? razmery : [M]) {
    const bloki = sdelat({ size, shag: size * plotno });
    if (summa(bloki) + prom * (bloki.length - 1) <= NIZ - 33) return rovno(nazv, bloki, o);
  }
  throw new Error(`${nazv}: не помещается`);
};
const shiroko = (s) => s.replace(/ {2,}/g, (x) => '\u00a0'.repeat(x.length));
const Z = { zhirno: true, c: OTV, size: 5.1, posle: 0.6 };

const blankPlanaSheet = () => {
  const nazv = 'Бланк плана итогового сочинения';
  return [...zag(nazv, 'запишите тему и продумайте четыре части'), ...rovno(nazv, [
    blok([[shiroko('Раздел банка:   1    2    3          Дата: ______________'), { size: 5 }], ['Тема:', Z]], { linii: 2 }),
    ...STRUKTURA.map(([ch, ob, sov], i) => blok([
      [`${ch} (${ob})`, Z],
      [sov, { c: '#444' }],
    ], { linii: i === 1 || i === 2 ? 4 : 2 })),
    vRamke([['Не меньше 250 слов, рекомендуют от 350. Считайте все слова, в том числе предлоги и союзы. «Всё-таки» – одно слово, «всё же» – два, цифры не считаются.']], ZHELT),
  ])];
};

const kriteriiSheet = () => {
  const nazv = 'Критерии итогового сочинения 2026/27';
  return [...zag(nazv, 'нужны оба требования, К1, К2 и ещё один критерий'), ...podobrat(nazv, (s) => [
    vRamke([
      ['Требования: без них работу не проверяют', Z],
      [`${TREBOVANIYA[0].kod}. Объём: не меньше 250 слов, рекомендуют от 350.`, s],
      [`${TREBOVANIYA[1].kod}. Самостоятельность: нельзя списывать и писать чужой текст по памяти. У цитаты указывают автора, цитат не больше, чем своего текста.`, s],
    ], ZHELT),
    ...KRITERII.map((k) => blok([
      [`${k.kod}. ${k.nazvanie}${k.obyazatelnyy ? ' (обязательный)' : ''}`, Z],
      [`Зачёт. ${k.zachet}`, s],
      [`Незачёт. ${k.nezachet}`, { ...s, c: '#444' }],
    ])),
    vRamke([['Отметьте, что уже есть в вашей работе', Z], [shiroko('Объём ____    Свой текст ____    К1 ____    К2 ____    К3 ____    К4 ____    К5 ____'), { size: 4.6 }]]),
  ])];
};

const razdelKnigiSheet = () => {
  const nazv = 'Книги для аргументов по разделам банка тем';
  // На листе каждая книга стоит один раз, в том разделе, где она особенно полезна.
  const tretiy = ['k03', 'k07', 'k16', 'k17', 'k26', 'k31', 'k35', 'k36'];
  const vtoroy = ['k04', 'k08', 'k09', 'k13', 'k14', 'k20', 'k23', 'k24', 'k37', 'k38', 'k39', 'k40'];
  const pervyy = KNIGI.map((k) => k.id).filter((id) => !tretiy.includes(id) && !vtoroy.includes(id));
  const kratko = (k) => k.nazvanie.replace('царя Ивана Васильевича, молодого опричника и удалого ', '');
  return [...zag(nazv, 'выберите три-четыре и вспомните эпизоды'), ...podobrat(nazv, (s) => [pervyy, vtoroy, tretiy].map((ids, i) => blok([
    [`Раздел ${i + 1}. ${RAZDELY[i].nazvanie}`, { ...Z, size: 4.9 }],
    ...ids.map((id) => KNIGI.find((k) => k.id === id)).map((k) => [`– ${k.avtor}, «${kratko(k)}» (${k.podrazdely.filter((x) => x[0] === String(i + 1)).join(', ')})`, s]),
  ])))];
};

const kartochkiSheet = (nomer) => () => {
  const chast = KNIGI.slice(nomer * 6, nomer * 6 + 6);
  const nazv = `Карточки книг: ${nomer * 6 + 1}–${nomer * 6 + chast.length}`;
  return [...zag(nazv, 'вспомните книгу и скажите, что доказывает эпизод'), ...podobrat(nazv, (s) => chast.map((k) => blok([
    [`${k.avtor}. «${k.nazvanie}»`, Z],
    ...k.epizody.slice(0, 2).map((e) => [`– ${e}`, { ...s, posle: 0.5 }]),
  ])))];
};

const obrazecSheet = (id) => () => {
  const o = OBRAZCY.find((x) => x.id === id);
  const nazv = `Образец итогового сочинения: раздел ${o.razdel}`;
  return [...zag(nazv, `${slovTekst(schitatSlova(o.abzacy.join(' ')))}; возьмите ход мысли, а не готовый текст`), ...podobrat(nazv, (s) => [
    blok([[`Тема. ${o.tema}`, { size: 4.9, zhirno: true, c: OTV }], [o.stroenie, { size: M, shag: M * 1.2, c: '#444' }]]),
    vRamke(o.abzacy.map((a) => [a, { ...s, posle: 0.8 }])),
    blok([['Разбор: зачёт по К1–К5', { ...Z, size: 4.8, posle: 0.3 }], ...o.razbor.slice(0, 3).map(([k, , t]) => [`${k}. ${t}`, { size: M, shag: M * 1.2 }])]),
  ], { prom: 1.4 })];
};

const temySheet = () => {
  const nazv = 'Учебные темы для тренировки';
  const vyborka = (r) => { const a = TEMY.filter((t) => t.razdel === r); return [0, 3, 5, 8, 11, 14, 16, 19].map((i) => a[i]); };
  return [...zag(nazv, 'темы придуманы для подготовки, на экзамене будут другие'), ...podobrat(nazv, (s) => [
    ...RAZDELY.map((r) => vRamke([[`Раздел ${r.id}. ${r.nazvanie}`, { ...Z, size: 4.9 }], ...vyborka(r.id).map((t) => [`– ${t.tekst}`, { ...s, posle: 1 }])])),
    blok([['Возьмите одну тему. За 15 минут запишите ответ одним предложением, два эпизода из книг и вывод.', s]]),
  ])];
};

const proverkaSheet = () => {
  const nazv = 'Проверка перед сдачей итогового сочинения';
  const punkty = [
    ['Объём', 'Посчитайте слова: нужно не меньше 250, лучше от 350. Цифры не считайте.'],
    ['Самостоятельность', 'Текст написан вами. У каждой цитаты назван автор; если не помните слова точно, перескажите мысль.'],
    ['К1. Ответ на вопрос темы', 'Перечитайте тему и первый абзац: есть ли прямой ответ? Говорит ли вывод о том же?'],
    ['К2. Литературный довод', 'Верно ли названы автор, книга и герои? Объяснено ли, что доказывает эпизод?'],
    ['К3. Логика', 'Каждая часть начинается с красной строки. Мысли не спорят друг с другом, вывод вытекает из доводов.'],
    ['К4. Речь', 'Замените частые повторы и общие слова. Длинное предложение, в котором легко запутаться, разделите на два.'],
    ['К5. Грамотность', 'Проверьте трудные слова по орфографическому словарю, который выдали на месте. Отдельно проверьте запятые.'],
    ['Чистовик', 'Пишите гелевой или капиллярной ручкой с чёрными чернилами. Сверьте номер темы. Черновик не проверяют.'],
  ];
  return [...zag(nazv, 'ставьте галочку в квадрате, когда пункт выполнен'), ...rovno(nazv, [
    ...punkty.map(([z, t]) => {
      const b = blok([[z, Z], [t, { size: 5 }]], { x: X + 13, w: W - 13 });
      return { h: b.h, risuy: (y) => [pole(X + 1, y + 1, 7, 7, '#fff', 0.4), ...b.risuy(y)] };
    }),
    vRamke([['На сочинение дают 3 часа 55 минут. Начните переписывать не позже чем за час до конца, чтобы осталось время перечитать чистовик.', { size: 4.8 }]], ZHELT),
  ], { maxProm: 18 })];
};

const svyazkiSheet = () => {
  const nazv = 'Вступление, связки и вывод итогового сочинения';
  const izSv = [1, 3, 8, 12, 18, 20, 24, 28, 33, 39].map((i) => SVYAZKI[i]);
  return [...zag(nazv, 'перестройте фразу под свою тему, не заучивайте'), ...podobrat(nazv, (s) => [
    vRamke([['Как можно начать', Z], ...VSTUPLENIYA.slice(0, 3).map((x) => [`${x.tema}. ${x.tekst}`, { ...s, posle: 1 }])]),
    vRamke([['Как связать части', Z], ...izSv.map(([g, t]) => [`${g}: ${t[0].toLowerCase()}${t.slice(1)}`, { ...s, posle: 0.7 }])]),
    vRamke([['Как можно закончить', Z], ...ZAKLYUCHENIYA.slice(0, 3).map((x) => [`${x.tema}. ${x.tekst}`, { ...s, posle: 1 }])]),
  ])];
};

const NA_LISTE = [0, 1, 5, 4, 8, 10, 9, 13];
const dovodSheet = (otvety) => {
  const nazv = otvety ? 'Подходит ли довод к теме: ответы' : 'Подходит ли довод к теме';
  return [...zag(nazv, otvety ? 'сравните пояснение со своим' : 'обведите ответ и коротко объясните его'), ...rovno(nazv, NA_LISTE.map((n, i) => {
    const z = TRENAZHER_DOVOD[n];
    return otvety
      ? blok([[`${i + 1}. ${z.tema}`, { zhirno: true, size: 5 }], [z.razbor, { size: 5 }]])
      : blok([[`${i + 1}. ${z.tema}`, { zhirno: true, size: 4.8 }], [z.kniga, { size: 4.8, posle: 0.6 }], [shiroko('Подходит    Не подходит    Почему:'), { size: 4.8, c: '#444' }]], { linii: 1 });
  }), { maxProm: 20 })];
};

const ikonka = '<rect x="18" y="16" width="84" height="64" rx="4" fill="#fffdf3" stroke="#222" stroke-width="2"/><path d="M28 28H92M28 40H92M28 52H80M28 64H62" stroke="#b30062" stroke-width="2.6"/><circle cx="88" cy="64" r="9" fill="#ffe27a" stroke="#222" stroke-width="1.6"/>';
const knigi = (n) => KNIGI.slice(n * 6, n * 6 + 6).map((k) => k.nazvanie.replace(/ царя Ивана.*удалого/, '')).join(', ');

export const NABORY = {
  itogsoch: nabor(
    'itogovoe-sochinenie',
    [
      { id: 'blank-plana', n: 'Бланк плана итогового сочинения', t: 'Бланк плана', alt: 'четыре части и строки для темы и доводов', listy: listy(blankPlanaSheet) },
      { id: 'kriterii', n: 'Критерии итогового сочинения 2026/27', t: 'Критерии и требования', alt: 'два требования и пять критериев с пояснениями', listy: listy(kriteriiSheet) },
      { id: 'razdel-knigi', n: 'Книги для аргументов по разделам банка тем', t: 'Книги по разделам', alt: '40 книг, распределённых по трём разделам', listy: listy(razdelKnigiSheet) },
      ...[0, 1, 2, 3].map((n) => ({ id: `kartochki-${n + 1}`, n: `Карточки книг для итогового сочинения, ${n * 6 + 1}–${n * 6 + 6}`, t: `Карточки книг ${n * 6 + 1}–${n * 6 + 6}`, alt: knigi(n), listy: listy(kartochkiSheet(n)) })),
      { id: 'obrazec-1', n: 'Образец итогового сочинения о равнодушии', t: 'Образец: равнодушие', alt: 'два довода, Чехов и Гоголь, с разбором', listy: listy(obrazecSheet('o1')) },
      { id: 'obrazec-2', n: 'Образец итогового сочинения о доброте', t: 'Образец: доброта', alt: 'одна книга, «Капитанская дочка», с разбором', listy: listy(obrazecSheet('o2')) },
      { id: 'obrazec-3', n: 'Образец итогового сочинения о семье', t: 'Образец: семья', alt: 'сравнение Простаковых и Ростовых с разбором', listy: listy(obrazecSheet('o4')) },
      { id: 'obrazec-4', n: 'Образец итогового сочинения о науке', t: 'Образец: наука', alt: 'начало со сцены, Булгаков и Лесков, с разбором', listy: listy(obrazecSheet('o7')) },
      { id: 'temy-trenirovka', n: 'Учебные темы итогового сочинения', t: 'Учебные темы', alt: '24 темы для тренировки по трём разделам', listy: listy(temySheet) },
      { id: 'proverka', n: 'Проверка перед сдачей итогового сочинения', t: 'Проверка перед сдачей', alt: 'восемь пунктов с квадратами для галочек', listy: listy(proverkaSheet) },
      { id: 'svyazki', n: 'Вступление, связки и вывод итогового сочинения', t: 'Вступление, связки, вывод', alt: 'три вступления, десять связок и три заключения', listy: listy(svyazkiSheet) },
      { id: 'trenazher-dovod', n: 'Подходит ли довод к теме', t: 'Довод к теме: с ответами', alt: 'восемь заданий и лист ответов', listy: dva(dovodSheet) },
    ],
    [0, 1, 7, '#b30062'],
    ['Итоговое сочинение', '2026/27 · 11 класс', ikonka],
  ),
};

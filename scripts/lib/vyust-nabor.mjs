// Листы А4 для страницы «Как быстро выучить стих»: 16 наборов (исчезалки, клетки для рисунков,
// таблица повторов, памятка, разметка пауз, пустой лист, проверка с ответами).
import { naytiStih, PROVERKA_VOPROSY, skrytStroki, vseStroki } from '../../site/js/engine/vyust.js';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zagolovok as zagolovokObshiy } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const BUKVY = ['А', 'Б', 'В', 'Г'];
const zagolovok = (t, pod) => zagolovokObshiy(t, pod).map((q) => ({ ...q, size: Math.max(q.size, 4.4) }));

/** Лист-«исчезалка»: стих в четырёх видах (2 страницы × 2 вида для крупного шрифта). */
const ischezalka = (stihId) => {
  const s = naytiStih(stihId);
  if (!s) throw new Error(`нет стиха ${stihId}`);
  const stroki = vseStroki(s.tekst);
  const vidy = [
    ['1. Весь текст открыт (прочитай вслух)', 1],
    ['2. Без каждого пятого слова', 2],
    ['3. Только первые буквы слов', 3],
    ['4. Только первые слова строк', 5],
  ];

  const stranica = (para, nomStr) => () => {
    const out = zagolovok(`${s.avtor}. «${s.nazv}» (${nomStr}/2)`, `Лист-исчезалка · ${s.god} г. · читай вслух и закрывай прошлую часть`);
    const blokH = 118;

    para.forEach(([podp, shag], idx) => {
      const y0 = 33 + idx * (blokH + 5);
      const mask = skrytStroki(stroki, shag);
      const n = stroki.length;
      const razmer = n <= 8 ? 5.6 : n <= 12 ? 5 : 4.4;
      const shagStr = Math.min(11, (blokH - 17) / Math.max(1, n));
      out.push(pole(12, y0, 184, blokH, idx % 2 ? '#fffdf3' : '#fff', 0.35));
      out.push(levo(podp, 16, y0 + 8, 4.4, { zhirno: true, c: OTV }));
      let y = y0 + 16;
      mask.stroki.forEach((line) => {
        const a = abzac(line, 16, y, 176, razmer, { shag: shagStr });
        out.push(...a.chasti);
        y = a.niz;
      });
      if (y - shagStr > y0 + blokH - 2) throw new Error(`${stihId}: не помещается в блок`);
    });

    out.push(levo(nomStr === 1 ? 'Возьми второй лист, когда прочитаешь без ошибок.' : 'Закрой лист и расскажи стихотворение вслух взрослому.', 12, 280, 4.4, { c: '#555' }));
    return out;
  };

  return listy(stranica(vidy.slice(0, 2), 1), stranica(vidy.slice(2, 4), 2));
};

/** Пустые клетки для рисунков-подсказок (n = 8 или 12). */
const kletkiRisunkov = (n) => () => {
  const cols = n === 8 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const w = cols === 2 ? 89 : 58;
  const gapX = 6;
  const gapY = 6;
  const h = Math.floor((232 - (rows - 1) * gapY) / rows);
  const out = zagolovok(`Клетки для рисунков (${n} строк)`, 'Нарисуй к каждой строке простой значок и подпиши первое слово');
  out.push(levo('Стих:', 12, 34, 4.4), liniya(26, 35, 196, 35));

  for (let i = 0; i < n; i += 1) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = 12 + c * (w + gapX);
    const y = 41 + r * (h + gapY);
    out.push(pole(x, y, w, h, '#fffdf3', 0.35));
    out.push(levo(`${i + 1}`, x + 3, y + 6, 4.4, { zhirno: true, c: OTV }));
    out.push(liniya(x + 3, y + h - 5, x + w - 3, y + h - 5, 0.2, '#888'));
  }
  out.push(levo('Рисуй быстро палочками и кружками: главное, чтобы знак напоминал строку.', 12, 280, 4.4, { c: '#555' }));
  return out;
};

/** Таблица повторов на неделю. */
const tablicaPovtorov = () => {
  const out = zagolovok('Таблица повторов на неделю', 'Ставь галочку в тот день, когда повторяешь стихотворение');
  out.push(levo('Стих:', 12, 34, 4.4), liniya(26, 35, 140, 35), levo('Сдаю:', 146, 34, 4.4), liniya(160, 35, 196, 35));
  const stroki = [
    ['День', 'Что сделать', 'Утром', 'Вечером', 'Сбои'],
    ['День 1', 'Прочитай, разбери слова, нарисуй значки.', '', '', ''],
    ['День 2', 'Выучи первую половину стихотворения.', '', '', ''],
    ['День 3', 'Повтори начало и выучи вторую половину.', '', '', ''],
    ['День 4', 'Соедини всё способом «снежный ком».', '', '', ''],
    ['День 5', 'Расскажи по первым словам строк.', '', '', ''],
    ['День 6', 'Повтори трудное, читай с выражением.', '', '', ''],
    ['День 7', 'Расскажи взрослому без подсказок.', '', '', ''],
  ];
  const tb = tablica(12, 42, [24, 96, 20, 22, 22], 21, stroki, { size: 4.4, levyy: [0, 1], shapka: 10, shs: 4.4 });
  out.push(...tb.chasti);
  const y = tb.niz + 10;
  out.push(pole(12, y, 184, 274 - y, '#fffdf3', 0.35));
  out.push(levo('Строки, которые нужно повторить отдельно:', 16, y + 9, 4.4, { zhirno: true, c: OTV }));
  for (let ly = y + 20; ly < 268; ly += 12) {
    out.push(liniya(16, ly, 192, ly, 0.2, '#888'));
  }
  out.push(levo('Сон помогает запомнить: повторяй перед сном и утром.', 12, 281, 4.4, { c: '#555' }));
  return out;
};

/** Памятка «Как учить стих». */
const pamyatkaUchit = () => [...pamyatka('Как быстро выучить стих', [
  ['1. Пойми смысл', [
    'Прочитай стих целиком вслух. Узнай значения незнакомых слов.',
    'Представь картинки к каждой строфе, как кадры короткого фильма.',
  ]],
  ['2. Раздели на части', [
    'Учи по одному четверостишию, не пытайся охватить всё сразу.',
    ['4 строки за раз – запомнить проще'],
  ]],
  ['3. Свяжи строфы', [
    'Попробуй способ «снежным комом»: строка 1, потом 1–2, потом 1–3.',
    'Сложную середину повтори с конца – от последней строфы к первой.',
  ]],
  ['4. Спрячь слова по шагам', [
    'Прочитай без каждого пятого слова, потом по первым буквам, затем по первому слову строки.',
  ]],
  ['5. Повторяй с перерывом', [
    'Лучше три коротких подхода по 5 минут, чем один долгий на полчаса.',
    'Обязательно повтори вечером перед сном и утром после пробуждения.',
  ]],
], { size: 6.6, verh: 35, niz: 230 }), pole(12, 236, 184, 34, '#fffdf3', 0.35), levo('Помни: лучше повторять понемногу несколько раз, чем долго без перерыва.', 16, 250, 4.4, { zhirno: true, c: OTV }), levo('Отмечай сложные строки галочкой и возвращайся к ним перед сном.', 16, 261, 4.4, { c: '#444' })];

/** Памятка «Как читать выразительно». */
const pamyatkaVyraz = () => [...pamyatka('Как рассказать стих выразительно', [
  ['1. Паузы', [
    'Делай короткую паузу (|) на запятой и длинную (||) в конце мысли.',
    'Не останавливайся в конце каждой строки, если фраза продолжается.',
  ]],
  ['2. Ударные слова', [
    'В каждой строфе найди главное слово и выдели его голосом чуть сильнее.',
    ['Не кричи – меняй силу голоса'],
  ]],
  ['3. Темп', [
    'Для спокойной природы читай неторопливо. Для ветра, грозы и бега – чуть быстрее.',
  ]],
  ['4. Настрой и дыхание', [
    'Сделай тихий вдох перед началом. Не спеши сразу после последней строки: выдержи секунду тишины.',
  ]],
  ['5. Проверка', [
    'Расскажи стих взрослому или запиши себя и послушай, понятны ли паузы.',
  ]],
], { size: 6.6, verh: 35, niz: 230 }), pole(12, 236, 184, 34, '#fffdf3', 0.35), levo('Перед выступлением: выпрями спину, улыбнись и начни спокойно.', 16, 250, 4.4, { zhirno: true, c: OTV }), levo('После последней строки помолчи секунду, а не садись сразу на место.', 16, 261, 4.4, { c: '#444' })];

/** Лист разметки пауз (задания + ответы через dva). */
const razmetkaPauz = (nazv, stihIds) => (otvety = false) => {
  const out = zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? 'Один из вариантов: | – короткая пауза, || – длинная' : 'Поставь знак | на короткой паузе и || на длинной паузе по смыслу');
  let y = 38;
  stihIds.forEach((id, idx) => {
    const s = naytiStih(id);
    if (!s) throw new Error(`нет стиха ${id}`);
    out.push(levo(`${idx + 1}. ${s.avtor}. «${s.nazv}» (${s.god} г.)`, 12, y, 4.6, { zhirno: true, c: OTV }));
    y += 9;
    const stroki = otvety ? s.pauzy : vseStroki(s.tekst).slice(0, s.pauzy.length);
    stroki.forEach((line) => {
      const a = abzac(line, 16, y, 172, 4.5, { shag: 7.5, ...(otvety ? { c: OTV } : {}) });
      out.push(...a.chasti);
      y = a.niz + 1.5;
      if (!otvety) {
        out.push(liniya(16, y - 0.5, 192, y - 0.5, 0.15, '#bbb'));
        y += 3.5;
      }
    });
    y += otvety ? 10 : 8;
  });
  const by = y + 4; out.push(pole(12, by, 184, 274 - by, '#fffdf3', 0.35)); out.push(levo(otvety ? 'Как проверять себя дальше:' : 'Заметка к чтению (какое настроение и темп выбрать):', 16, by + 10, 4.4, { zhirno: true, c: OTV })); for (let ly = by + 22; ly < 268; ly += 11) out.push(liniya(16, ly, 192, ly, 0.2, '#888')); out.push(levo(otvety ? 'Прочитай вслух и сравни паузы со смыслом каждой строфы.' : 'Подчеркни в каждой строке по одному главному слову.', 12, 281, 4.4, { c: '#555' }));
  return out;
};

/** Пустой лист под свой стих. */
const svoyStih = () => {
  const out = zagolovok('Мой стих: лист для заучивания', 'Перепиши стихотворение своей рукой, отметь паузы и подчеркни трудные слова');
  out.push(levo('Автор и название:', 12, 35, 4.4), liniya(50, 36, 196, 36));
  out.push(levo('Когда сдавать:', 12, 44, 4.4), liniya(42, 45, 102, 45), levo('Строф:', 112, 44, 4.4), liniya(128, 45, 196, 45));
  out.push(pole(12, 52, 184, 156, '#fff', 0.35));
  for (let y = 66; y < 204; y += 10) {
    out.push(liniya(18, y, 190, y, 0.2, '#9db7d6'));
  }
  out.push(pole(12, 214, 184, 58, '#fffdf3', 0.35));
  out.push(levo('Трудные слова и их смысл:', 16, 224, 4.4, { zhirno: true, c: OTV }));
  for (let y = 236; y < 268; y += 10) {
    out.push(liniya(16, y, 190, y, 0.2, '#888'));
  }
  out.push(levo('Многим проще запомнить стих, если переписать его от руки.', 12, 280, 4.4, { c: '#555' }));
  return out;
};

/** Карточки для трудных слов. */
const trudnyeSlova = () => {
  const out = zagolovok('Карточки для трудных слов', 'Выпиши непонятные слова из стиха и запиши их значение простыми словами');
  out.push(levo('Стих:', 12, 34, 4.4), liniya(26, 35, 196, 35));
  const w = 89;
  const h = 44;
  for (let i = 0; i < 10; i += 1) {
    const c = i % 2;
    const r = Math.floor(i / 2);
    const x = 12 + c * (w + 6);
    const y = 41 + r * (h + 3);
    out.push(pole(x, y, w, h, i % 2 ? '#fffdf3' : '#fff', 0.35));
    out.push(levo('Слово:', x + 4, y + 9, 4.4, { zhirno: true, c: OTV }));
    out.push(liniya(x + 20, y + 10, x + w - 4, y + 10, 0.2, '#888'));
    out.push(levo('Что значит:', x + 4, y + 21, 4.4, { c: '#444' }));
    out.push(liniya(x + 4, y + 29, x + w - 4, y + 29, 0.2, '#bbb'));
    out.push(liniya(x + 4, y + 38, x + w - 4, y + 38, 0.2, '#bbb'));
  }
  out.push(levo('Когда слово понятно, строка запоминается намного легче.', 12, 281, 4.4, { c: '#555' }));
  return out;
};

/** Лист «Проверь себя» (8 вопросов + лист ответов). */
const proverSebya = (otvety = false) => {
  const out = zagolovok(otvety ? 'Проверь себя: ответы' : 'Проверь себя: как учить стих', otvety ? 'Сверь свои ответы и прочитай пояснения' : 'Обведи букву одного верного ответа в каждом вопросе');
  const verh = otvety ? 36 : 44;
  if (!otvety) {
    out.push(levo('Имя', 12, 35, 4.4), liniya(22, 36, 118, 36), levo('Дата', 128, 35, 4.4), liniya(140, 36, 196, 36));
  }
  const shag = (275 - verh) / PROVERKA_VOPROSY.length;
  PROVERKA_VOPROSY.forEach((q, i) => {
    const y = verh + i * shag;
    const a = abzac(`${i + 1}. ${q.vopros}`, 12, y, 172, 4.4, { zhirno: true, shag: 5.0 });
    out.push(...a.chasti);
    if (otvety) {
      const b = abzac(`${BUKVY[q.verno]}) ${q.otvety[q.verno]}. ${q.poyasnenie}`, 16, a.niz + 0.8, 168, 4.4, { c: OTV, shag: 5.0 });
      out.push(...b.chasti);
    } else {
      const maxL = Math.max(...q.otvety.map((x) => x.length));
      const dlin = maxL > 30;
      const ny = a.niz + 0.8;
      if (dlin) {
        q.otvety.forEach((txt, k) => {
          const line = abzac(`${BUKVY[k]}) ${txt}`, 16, ny + k * 4.4, 168, 4.4, { shag: 4.8 });
          out.push(...line.chasti);
        });
      } else {
        q.otvety.forEach((txt, k) => {
          out.push(levo(`${BUKVY[k]}) ${txt}`, k % 2 ? 105 : 16, ny + (k > 1 ? 5.4 : 0), 4.4));
        });
      }
    }
    if (i < PROVERKA_VOPROSY.length - 1) {
      out.push(liniya(12, y + shag - 3.6, 196, y + shag - 3.6, 0.15, '#bbb'));
    }
  });
  out.push(levo(otvety ? 'Выбери способ, который подходит именно тебе, и попробуй его на новом стихе.' : 'После теста проверь себя по листу с ответами.', 12, 281, 4.4, { c: '#555' }));
  return out;
};

const znak = `<rect x="24" y="18" width="72" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="42" font-size="11" font-weight="700" text-anchor="middle" fill="#222">СТИХ</text><text x="60" y="61" font-size="9" font-weight="700" text-anchor="middle" fill="#b30062">тренажёр</text>`;

export const NABORY = {
  vyust: nabor('kak-vyuchit-stih', [
    { id: 'ischez-utes', n: 'Исчезалка: М. Ю. Лермонтов «Утёс»', alt: 'стихотворение Утёс в четырёх видах для заучивания', t: 'Исчезалка: «Утёс»', listy: ischezalka('lermontov-utes') },
    { id: 'ischez-parus', n: 'Исчезалка: М. Ю. Лермонтов «Парус»', alt: 'стихотворение Парус в четырёх видах для заучивания', t: 'Исчезалка: «Парус»', listy: ischezalka('lermontov-parus') },
    { id: 'ischez-tucha', n: 'Исчезалка: А. С. Пушкин «Туча»', alt: 'стихотворение Туча в четырёх видах для заучивания', t: 'Исчезалка: «Туча»', listy: ischezalka('pushkin-tucha') },
    { id: 'ischez-bereza', n: 'Исчезалка: С. А. Есенин «Берёза»', alt: 'стихотворение Берёза в четырёх видах для заучивания', t: 'Исчезалка: «Берёза»', listy: ischezalka('esenin-bereza') },
    { id: 'ischez-lastochka', n: 'Исчезалка: А. Н. Майков «Ласточка примчалась»', alt: 'стихотворение Ласточка примчалась в четырёх видах', t: 'Исчезалка: «Ласточка»', listy: ischezalka('maykov-lastochka') },
    { id: 'ischez-listya', n: 'Исчезалка: А. Н. Майков «Осенние листья»', alt: 'стихотворение Осенние листья в четырёх видах', t: 'Исчезалка: «Осенние листья»', listy: ischezalka('maykov-listya') },
    { id: 'risunki-8', n: 'Клетки для рисунков: 8 строк', alt: 'восемь пустых клеток под рисунки-подсказки к строкам', t: 'Клетки для рисунков (8 строк)', listy: listy(kletkiRisunkov(8)) },
    { id: 'risunki-12', n: 'Клетки для рисунков: 12 строк', alt: 'двенадцать пустых клеток под рисунки-подсказки', t: 'Клетки для рисунков (12 строк)', listy: listy(kletkiRisunkov(12)) },
    { id: 'povtory-nedelya', n: 'Таблица повторов на неделю', alt: 'таблица повторения стихотворения по дням с галочками', t: 'Таблица повторов на неделю', listy: listy(tablicaPovtorov) },
    { id: 'pamyatka', n: 'Памятка «Как учить стих»', alt: 'пять шагов запоминания стихотворения на одном листе', t: 'Памятка «Как учить стих»', listy: listy(pamyatkaUchit) },
    { id: 'pauzy-1', n: 'Разметка пауз: Пушкин и Лермонтов', alt: 'задание на расстановку пауз с ответами', t: 'Разметка пауз: часть 1', listy: dva(razmetkaPauz('Разметка пауз: часть 1', ['pushkin-tucha', 'lermontov-utes'])) },
    { id: 'pauzy-2', n: 'Разметка пауз: Есенин и Майков', alt: 'второй лист заданий на паузы с ответами', t: 'Разметка пауз: часть 2', listy: dva(razmetkaPauz('Разметка пауз: часть 2', ['esenin-bereza', 'maykov-listya'])) },
    { id: 'svoy-stih', n: 'Пустой лист под свой стих', alt: 'бланк для переписывания стиха и записи трудных слов', t: 'Пустой лист под свой стих', listy: listy(svoyStih) },
    { id: 'vyrazitelnost', n: 'Памятка «Как читать выразительно»', alt: 'правила пауз, ударений и темпа на одном листе', t: 'Памятка: выразительное чтение', listy: listy(pamyatkaVyraz) },
    { id: 'trudnye-slova', n: 'Карточки для трудных слов', alt: 'десять карточек для записи значений незнакомых слов', t: 'Карточки для трудных слов', listy: listy(trudnyeSlova) },
    { id: 'prover-sebya', n: 'Проверь себя: как учить стих', alt: 'восемь вопросов о способах запоминания и лист ответов', t: 'Проверь себя (8 вопросов)', listy: dva(proverSebya) },
  ], [0, 3, 9, '#b30062'], ['Как учить стих', 'листы А4', znak]),
};

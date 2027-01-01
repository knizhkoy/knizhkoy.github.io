// Наборы печатных листов А4 для страниц «Сообщения» 7 и 8 класса (по 14 листов на класс).
// Все листы собраны функцией listy из chasti-lista.mjs и nabor из shkola-listy.mjs.
// Первый параметр nabor – полное имя папки страницы.
import { TEMY_7 } from './soob78-data-7.mjs';
import { TEMY_8 } from './soob78-data-8.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const S = 4.6;
const SHIR = 172;
const X0 = 19;
const NIZ = 278;

const zagolovok = (t, pod) => [
  T(t, 105, 18, t.length > 34 ? 6.0 : 7.0),
  T(pod, 105, 25.5, S, { c: '#444444' })
];

// Простая иконка карточки набора (только path и circle)
const znak = '<path d="M26 18h68v58h-68Z" fill="#ffe27a" stroke="#222" stroke-width="2"/><path d="M36 34h48M36 45h42M36 56h36" stroke="#222" stroke-width="2" stroke-linecap="round"/><circle cx="80" cy="62" r="5" fill="#b30062"/>';

// Помощник для рисования круга как SVG path (работает одинаково в SVG и PDF)
const krugPath = (cx, cy, r, fill = 'none', stroke = '#222222', lw = 0.45) => ({
  d: `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`,
  m: [0, 0, 1],
  fill,
  stroke,
  lw
});

const puth = (d, fill = 'none', stroke = '#222222', lw = 0.45) => ({ d, m: [0, 0, 1], fill, stroke, lw });

// Простые узнаваемые векторные схемы (только path!) для 8 опорных листов каждого класса
function shemaTemy(id, yTop) {
  const cx = 105;
  const cy = yTop + 23;
  const out = [pole(X0, yTop, SHIR, 46, '#faf8f0', 0.4)];

  if (id === 'g7-tihiy-okean') {
    // Схема глубин и Марианского жёлоба
    out.push(
      puth(`M${X0 + 12} ${yTop + 14}H${X0 + 160}`, 'none', '#2a5db0', 0.7),
      puth(`M${X0 + 12} ${yTop + 20}L${X0 + 50} ${yTop + 20}L${X0 + 70} ${yTop + 26}L${X0 + 92} ${yTop + 22}L${X0 + 108} ${yTop + 37}L${X0 + 124} ${yTop + 23}L${X0 + 160} ${yTop + 18}`, '#dbeafe', '#1e40af', 0.6),
      T('Уровень моря (0 м)', X0 + 46, yTop + 11, S, { c: '#1e40af' }),
      T('Марианский жёлоб (почти 11 км)', cx + 10, yTop + 43, S, { c: OTV })
    );
  } else if (id === 'g7-afrika') {
    // Схема смены природных зон от экватора к полюсам
    out.push(
      puth(`M${X0 + 16} ${yTop + 12}H${X0 + 156}V${yTop + 20}H${X0 + 16}Z`, '#fde68a', '#b45309', 0.35),
      puth(`M${X0 + 16} ${yTop + 20}H${X0 + 156}V${yTop + 28}H${X0 + 16}Z`, '#d9f99d', '#4d7c0f', 0.35),
      puth(`M${X0 + 16} ${yTop + 28}H${X0 + 156}V${yTop + 36}H${X0 + 16}Z`, '#86efac', '#166534', 0.35),
      T('Пустыня (Сахара)', cx, yTop + 17.5, S),
      T('Саванна (травы и баобабы)', cx, yTop + 25.5, S),
      T('Влажный экваториальный лес', cx, yTop + 33.5, S)
    );
  } else if (id === 'i7-smutnoe-vremya' || id === 'i7-vasko-da-gama') {
    // Лента времени из 3 точек
    const tochki = id === 'i7-vasko-da-gama'
      ? [['1497', 'Лиссабон'], ['1498', 'Каликут'], ['1499', 'Возвращение']]
      : [['1611', 'Сбор ополчения'], ['1612', 'Бои за Москву'], ['1613', 'Новый царь']];
    out.push(liniya(X0 + 24, cy - 2, X0 + SHIR - 24, cy - 2, 0.7, '#2a5db0'));
    tochki.forEach(([god, pod], i) => {
      const tx = X0 + 36 + i * 50;
      out.push(
        krugPath(tx, cy - 2, 3.6, '#b30062', '#222222', 0.35),
        T(god, tx, cy - 9, S + 0.3, { c: OTV }),
        T(pod, tx, cy + 10, S)
      );
    });
  } else if (id === 'b7-plesen-penicillin') {
    // Чашка Флеминга: пятно плесени, чистая зона и бактерии вокруг
    const tochki = [[-14, -9], [-17, -1], [-15, 7], [-9, 13], [-7, -15], [0, 16], [8, 14], [15, 8], [17, 0], [14, -9], [7, -15], [0, -17]];
    out.push(
      krugPath(cx - 30, yTop + 20.5, 19, '#fef9c3', '#a16207', 0.6),
      krugPath(cx - 30, yTop + 20.5, 11, '#ffffff', '#cbd5e1', 0.25),
      krugPath(cx - 30, yTop + 20.5, 5, '#86a873', '#3f6212', 0.5),
      ...tochki.map(([dx, dy]) => krugPath(cx - 30 + dx, yTop + 20.5 + dy, 1, '#b45309', '#b45309', 0.2)),
      liniya(cx - 25, yTop + 20.5, cx + 4, yTop + 12, 0.35, '#666666'),
      liniya(cx - 20, yTop + 24, cx + 4, yTop + 22, 0.35, '#666666'),
      liniya(cx - 14, yTop + 28.5, cx + 4, yTop + 32, 0.35, '#666666'),
      levo('Плесень', cx + 6, yTop + 13.5, S),
      levo('Чистая зона: бактерии погибли', cx + 6, yTop + 23.5, S, { c: OTV }),
      levo('Бактерии', cx + 6, yTop + 33.5, S)
    );
  } else if (id === 'b7-cianobakterii') {
    // Что берёт и что отдаёт цианобактерия: нить из клеток и две подписи
    out.push(
      ...[0, 1, 2, 3, 4, 5].map((i) => krugPath(cx - 25 + i * 10, cy - 7, 5, '#a7d8b8', '#166534', 0.5)),
      T('Нить цианобактерий: в клетках нет ядра', cx, cy + 5.5, S),
      T('Берут: свет, воду, углекислый газ', X0 + 44, cy + 14, S),
      T('Отдают: кислород', X0 + 134, cy + 14, S, { c: OTV })
    );
  } else if (id === 'f7-arhimed') {
    // Сосуд с водой и погружённым телом + две стрелки
    out.push(
      puth(`M${cx - 28} ${yTop + 8}V${yTop + 36}H${cx + 28}V${yTop + 8}`, 'none', '#222222', 0.6),
      puth(`M${cx - 27.5} ${yTop + 16}H${cx + 27.5}V${yTop + 35.5}H${cx - 27.5}Z`, '#dbeafe', '#2563eb', 0.3),
      puth(`M${cx - 10} ${yTop + 20}H${cx + 10}V${yTop + 31}H${cx - 10}Z`, '#fde68a', '#92400e', 0.5),
      puth(`M${cx - 4} ${yTop + 25}V${yTop + 10}M${cx - 6} ${yTop + 13}L${cx - 4} ${yTop + 10}L${cx - 2} ${yTop + 13}`, 'none', OTV, 0.7),
      puth(`M${cx + 4} ${yTop + 25}V${yTop + 35}M${cx + 2} ${yTop + 32}L${cx + 4} ${yTop + 35}L${cx + 6} ${yTop + 32}`, 'none', '#222222', 0.7),
      levo('Выталкивает вода', cx + 32, yTop + 16, S, { c: OTV }),
      levo('Тянет Земля', cx + 32, yTop + 32, S)
    );
  } else if (id === 'inf7-kompyuter') {
    // Блок-схема: Ввод - Процессор - Вывод
    const bloki = [
      [X0 + 10, 'Ввод'],
      [X0 + 64, 'Процессор'],
      [X0 + 118, 'Вывод']
    ];
    for (const [bx, txt] of bloki) {
      out.push(
        puth(`M${bx} ${cy - 9}H${bx + 44}V${cy + 7}H${bx}Z`, '#e0f2fe', '#0369a1', 0.5),
        T(txt, bx + 22, cy + 0.5, S)
      );
    }
    out.push(
      liniya(X0 + 54, cy - 1, X0 + 64, cy - 1, 0.6, '#222222'),
      liniya(X0 + 108, cy - 1, X0 + 118, cy - 1, 0.6, '#222222'),
      T('Оперативная память и накопитель', cx, cy + 16, S, { c: OTV })
    );
  } else if (id === 'g8-baykal') {
    // Схема глубин Байкала
    out.push(
      puth(`M${X0 + 16} ${yTop + 12}H${X0 + 156}`, 'none', '#1d4ed8', 0.7),
      puth(`M${X0 + 16} ${yTop + 12}L${X0 + 46} ${yTop + 24}L${X0 + 84} ${yTop + 36}L${X0 + 124} ${yTop + 26}L${X0 + 156} ${yTop + 12}`, '#bfdbfe', '#1e40af', 0.55),
      T('Длина 636 км', cx, yTop + 10, S),
      T('Глубина до 1642 м', cx, yTop + 43, S, { c: OTV })
    );
  } else if (id === 'g8-kamchatka') {
    // Схема вулкана и очага магмы
    out.push(
      puth(`M${cx - 38} ${yTop + 36}L${cx - 8} ${yTop + 14}H${cx + 8}L${cx + 38} ${yTop + 36}Z`, '#d6d3d1', '#44403c', 0.55),
      puth(`M${cx - 4} ${yTop + 36}V${yTop + 14}H${cx + 4}V${yTop + 36}Z`, '#fca5a5', '#b91c1c', 0.4),
      puth(`M${cx - 12} ${yTop + 9}Q${cx} ${yTop + 3} ${cx + 12} ${yTop + 9}`, 'none', '#737373', 0.6),
      liniya(cx + 6, yTop + 14, cx + 44, yTop + 14, 0.35, '#666666'),
      liniya(cx + 3, yTop + 26, cx + 44, yTop + 26, 0.35, '#666666'),
      levo('Кратер', cx + 46, yTop + 15.5, S, { c: OTV }),
      levo('Жерло', cx + 46, yTop + 27.5, S)
    );
  } else if (id === 'i8-poltava' || id === 'i8-lomonosov') {
    // Лента времени XVIII века
    const tochki = id === 'i8-poltava'
      ? [['1700', 'Начало войны'], ['1709', 'Полтава'], ['1721', 'Мир']]
      : [['1711', 'Родился'], ['1755', 'Университет'], ['1765', 'Умер']];
    out.push(liniya(X0 + 24, cy - 2, X0 + SHIR - 24, cy - 2, 0.7, '#2a5db0'));
    tochki.forEach(([god, pod], i) => {
      const tx = X0 + 36 + i * 50;
      out.push(
        krugPath(tx, cy - 2, 3.6, '#b30062', '#222222', 0.35),
        T(god, tx, cy - 9, S + 0.3, { c: OTV }),
        T(pod, tx, cy + 10, S)
      );
    });
  } else if (id === 'b8-nasekomye') {
    // Схема отделов тела насекомого
    out.push(
      ...[-6, 0, 6].flatMap((dx) => [-1, 1].map((z) => puth(`M${X0 + 68 + dx} ${cy - 2}L${X0 + 68 + dx * 1.8} ${cy - 2 + z * 14}`, 'none', '#92400e', 0.7))),
      puth(`M${X0 + 46} ${cy - 7}L${X0 + 31} ${cy - 15}M${X0 + 45} ${cy - 5}L${X0 + 28} ${cy - 8}`, 'none', '#92400e', 0.5),
      krugPath(X0 + 50, cy - 2, 8, '#fde68a', '#92400e', 0.5),
      krugPath(X0 + 68, cy - 2, 11, '#fcd34d', '#92400e', 0.5),
      puth(`M${X0 + 79} ${cy - 8}Q${X0 + 114} ${cy - 12} ${X0 + 126} ${cy - 2}Q${X0 + 114} ${cy + 8} ${X0 + 79} ${cy + 4}Z`, '#fbbf24', '#92400e', 0.5),
      T('Голова', X0 + 42, cy + 18, S),
      T('Грудь и 6 ног', X0 + 70, cy + 18, S),
      T('Брюшко', X0 + 108, cy + 18, S)
    );
  } else if (id === 'f8-teplo') {
    // Три блока способов теплопередачи
    const bloki = [
      [X0 + 10, 'Теплопроводность', 'от частицы к частице'],
      [X0 + 64, 'Конвекция', 'потоками'],
      [X0 + 118, 'Излучение', 'лучами']
    ];
    for (const [bx, txt, kak] of bloki) {
      out.push(
        puth(`M${bx} ${cy - 9}H${bx + 44}V${cy + 7}H${bx}Z`, '#fef3c7', '#b45309', 0.5),
        T(txt, bx + 22, cy + 0.5, S - 0.2),
        T(kak, bx + 22, cy + 15, S - 0.2, { c: OTV })
      );
    }
  } else if (id === 'f8-zakon-oma') {
    // Схема участка цепи и формула I = U / R
    out.push(
      liniya(X0 + 24, cy - 2, X0 + 66, cy - 2, 0.7, '#222222'),
      puth(`M${X0 + 66} ${cy - 9}H${X0 + 106}V${cy + 5}H${X0 + 66}Z`, '#e0f2fe', '#0369a1', 0.55),
      liniya(X0 + 106, cy - 2, X0 + 148, cy - 2, 0.7, '#222222'),
      T('R', X0 + 86, cy, S + 0.6, { c: '#0369a1' }),
      T('I = U / R   (А = В / Ом)', cx, cy + 15, S + 0.2, { c: OTV })
    );
  } else if (id === 'h8-mendeleev') {
    // Мини-сетка Периодической таблицы
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        out.push(puth(`M${X0 + 36 + c * 16} ${yTop + 8 + r * 9}h14v7.5h-14Z`, r === 0 ? '#ffe27a' : '#f3f4f6', '#555555', 0.3));
      }
    }
    out.push(T('Периоды (ряды) и группы (столбцы) · 1869 год', cx, yTop + 42, S, { c: OTV }));
  } else if (id === 'h8-kislorod') {
    // Состав сухого воздуха
    out.push(
      puth(`M${X0 + 16} ${cy - 8}h108v14h-108Z`, '#dbeafe', '#1e40af', 0.45),
      puth(`M${X0 + 124} ${cy - 8}h29v14h-29Z`, '#fecdd3', '#9f1239', 0.45),
      T('Азот ≈ 78%', X0 + 70, cy + 1, S),
      T('O₂ ≈ 21%', X0 + 138.5, cy + 1, S - 0.3),
      T('Состав сухого воздуха по объёму', cx, cy + 15, S, { c: OTV })
    );
  } else {
    // Запасная чистая схема из 3 узлов
    out.push(
      puth(`M${X0 + 16} ${cy - 8}h40v14h-40Z`, '#fef3c7', '#222', 0.45),
      puth(`M${X0 + 66} ${cy - 8}h40v14h-40Z`, '#e0f2fe', '#222', 0.45),
      puth(`M${X0 + 116} ${cy - 8}h40v14h-40Z`, '#dcfce7', '#222', 0.45),
      T('Начало', X0 + 36, cy + 1, S),
      T('Факты', X0 + 86, cy + 1, S),
      T('Вывод', X0 + 136, cy + 1, S)
    );
  }
  return out;
}

// 1. Опорный лист по теме с векторной схемой, тезисами, словарём и 3 вопросами
const nabratOpornyy = (item, k, shagK) => {
  const out = zagolovok(item.nazvanie, `${item.predmet} · ${item.klass} класс · опорный лист`);
  out.push(...shemaTemy(item.id, 30));
  let y = 83;
  const shag = k * shagK;
  const zag = (t) => {
    out.push(levo(t, X0, y, k + 0.2, { zhirno: true, c: OTV }));
    y += shag + 0.6;
  };
  const stroka = (t) => {
    const a = abzac(t, X0, y, SHIR, k, { shag });
    out.push(...a.chasti);
    y = a.niz;
  };

  zag('План сообщения');
  item.plan.forEach((p, i) => stroka(`${i + 1}. ${p}`));

  y += 1.8;
  zag('Главные факты');
  item.korotkiy.split('\n\n').forEach(stroka);

  y += 1.8;
  zag('Словарь');
  item.slova.forEach(([w, o]) => stroka(`${w} – ${o}.`));

  y += 1.8;
  zag('Вопросы классу (ответы – в подробном тексте на сайте)');
  item.voprosy.forEach(([v], i) => stroka(`${i + 1}. ${v}`));

  return { out, niz: y - shag + 1 };
};

const listOpornyy = (item) => () => {
  let res = null;
  for (const [k, shagK] of [[5, 1.38], [4.9, 1.36], [4.8, 1.35], [4.7, 1.34], [4.6, 1.33], [4.5, 1.3], [4.4, 1.28], [4.3, 1.25], [4.2, 1.22]]) {
    const r = nabratOpornyy(item, k, shagK);
    if (r.niz <= 278) { res = r; break; }
  }
  if (!res) throw new Error(`${item.id}: опорный лист не помещается в А4`);
  const out = [...res.out];
  if (res.niz < 252) {
    const zy = Math.max(res.niz + 8, 240);
    out.push(levo('Твои заметки к выступлению:', X0, zy, S, { zhirno: true, c: '#555555' }));
    for (let ly = zy + 9; ly <= 276; ly += 9) out.push(liniya(X0, ly, X0 + SHIR, ly, 0.25, '#999999'));
  }
  return out;
};

// 2. Бланк подготовки сообщения
const blankPodgotovki = (klass) => () => {
  const out = [
    ...zagolovok(`Бланк подготовки, ${klass} класс`, 'Заполни пункты короткими фразами, потом готовь устный рассказ.'),
    levo('Имя:', X0, 36, S, { zhirno: true }),
    liniya(X0 + 13, 37, X0 + 104, 37, 0.3, '#666666'),
    levo('Дата:', X0 + 110, 36, S, { zhirno: true }),
    liniya(X0 + 124, 37, X0 + SHIR, 37, 0.3, '#666666'),
    levo('Тема:', X0, 48, S + 0.2, { zhirno: true }),
    liniya(X0 + 16, 49, X0 + SHIR, 49, 0.3, '#666666')
  ];
  const punkty = [
    ['1. Начало', 'О чём ты расскажешь и почему эта тема важна?'],
    ['2. Главные факты и числа', 'Даты, имена, размеры или научные определения.'],
    ['3. Объяснение и примеры', 'Как это работает, почему произошло или чем отличается?'],
    ['4. Запоминающаяся деталь', 'Одна проверенная подробность для слушателей.'],
    ['5. Вывод', 'К чему всё привело и зачем об этом знать сегодня?'],
    ['6. Вопросы классу', 'Два–три коротких вопроса по твоему рассказу.']
  ];
  let y = 60;
  for (const [z, p] of punkty) {
    out.push(
      levo(z, X0, y, S + 0.2, { zhirno: true, c: OTV }),
      levo(p, X0, y + 6.4, S, { c: '#555555' }),
      liniya(X0, y + 16, X0 + SHIR, y + 16, 0.25, '#888888'),
      liniya(X0, y + 25.5, X0 + SHIR, y + 25.5, 0.25, '#888888')
    );
    y += 34;
  }
  out.push(
    pole(X0, 264, SHIR, 14, '#fff8db', 0.35),
    levo('Проверь себя: есть начало, факты, вывод и проверенные даты.', X0 + 5, 272.5, S)
  );
  return out;
};

// 3. Памятка выступления
const pamyatkaList = (klass) => () => {
  const out = zagolovok(`Памятка выступления, ${klass} класс`, 'Как уверенно и спокойно рассказать сообщение у доски');
  const stroki = [
    ['Шаг', 'Что делать'],
    ['Подготовка', 'Прочитай текст вслух дважды и засеки время.'],
    ['Карточка', 'Выпиши пять–шесть опорных строк на листок.'],
    ['Начало', 'Встань ровно, поздоровайся и назови тему.'],
    ['Голос', 'Говори спокойно, чтобы слышала задняя парта.'],
    ['Взгляд', 'Смотри на одноклассников, а не только вниз.'],
    ['Паузы', 'После важного факта остановись на секунду.'],
    ['Трудные слова', 'Заранее проверь ударения в терминах и именах.'],
    ['Концовка', 'Скажи вывод и задай два–три вопроса классу.']
  ];
  const tb = tablica(X0, 34, [42, 130], 20.5, stroki, { size: S, levyy: [0, 1], shapka: 11, shs: S });
  out.push(...tb.chasti);
  const py = tb.niz + 9;
  out.push(
    pole(X0, py, SHIR, 278 - py, '#fff8db', 0.35),
    levo('Частые ошибки, которых легко избежать', X0 + 6, py + 11, S + 0.3, { zhirno: true, c: OTV }),
    levo('– Читать весь текст тихо, не поднимая глаз от листа.', X0 + 6, py + 23, S),
    levo('– Торопиться и проглатывать даты и окончания слов.', X0 + 6, py + 34, S),
    levo('– Обрывать рассказ резким словом «Всё!» без вывода.', X0 + 6, py + 45, S),
    levo('– Называть непроверенное число без слов «около» или «примерно».', X0 + 6, py + 56, S)
  );
  return out;
};

// 4. Карточка выступления
const kartochkaList = (klass) => () => {
  const out = [
    ...zagolovok('Карточка выступления у доски', `Вырежи по рамке и держи перед глазами · ${klass} класс`),
    pole(X0, 32, SHIR, 178, '#fffdf5', 0.5),
    levo('Имя:', X0 + 6, 42, S, { zhirno: true }),
    liniya(X0 + 19, 43, X0 + 104, 43, 0.3, '#666666'),
    levo('Дата:', X0 + 110, 42, S, { zhirno: true }),
    liniya(X0 + 124, 43, X0 + SHIR - 6, 43, 0.3, '#666666'),
    levo('Тема:', X0 + 6, 54, S + 0.2, { zhirno: true, c: OTV }),
    liniya(X0 + 22, 55, X0 + SHIR - 6, 55, 0.3, '#666666')
  ];
  const punkty = [
    '1. Начало (главная мысль):',
    '2. Первая важная дата или число:',
    '3. Второй факт или термин:',
    '4. Запоминающаяся деталь:',
    '5. Вывод и вопрос классу:'
  ];
  let y = 68;
  for (const p of punkty) {
    out.push(
      levo(p, X0 + 6, y, S, { zhirno: true }),
      liniya(X0 + 12, y + 10, X0 + SHIR - 6, y + 10, 0.25, '#888888'),
      liniya(X0 + 12, y + 20, X0 + SHIR - 6, y + 20, 0.25, '#888888')
    );
    y += 28;
  }
  out.push(
    pole(X0, 216, SHIR, 62, '#f4f8ff', 0.35),
    levo('Пять правил спокойного ответа', X0 + 6, 227, S + 0.3, { zhirno: true, c: OTV }),
    levo('1. Поздоровайся и чётко назови тему своего рассказа.', X0 + 6, 237, S),
    levo('2. Подглядывай в карточку, но говори своими словами.', X0 + 6, 246, S),
    levo('3. Делай короткие паузы между частями сообщения.', X0 + 6, 255, S),
    levo('4. Если забылось слово, перескажи мысль проще.', X0 + 6, 264, S),
    levo('5. Заверши рассказ выводом и поблагодари слушателей.', X0 + 6, 273, S)
  );
  return out;
};

// 5. Лист списка тем по предметам (3 листа покрывают все 24 темы)
const spisokTemList = (klass, nomer, podzag, temy) => () => {
  const out = zagolovok(`Темы сообщений, ${klass} класс (часть ${nomer})`, podzag);
  let y = 36;
  for (const t of temy) {
    out.push(
      pole(X0, y - 5.5, SHIR, 23, '#faf8f0', 0.3),
      levo(`${t.nazvanie} (${t.predmet})`, X0 + 4, y + 1.5, S + 0.2, { zhirno: true, c: OTV })
    );
    const a = abzac(`План: ${t.plan.slice(0, 3).join(' ')}`, X0 + 4, y + 8.5, SHIR - 8, S, { shag: 5.8 });
    out.push(...a.chasti);
    y += 27;
  }
  out.push(
    pole(X0, 256, SHIR, 20, '#f4f8ff', 0.35),
    levo('Совет: отметь выбранную тему и проверь все даты по двум источникам.', X0 + 5, 268, S)
  );
  return out;
};

const OPORNYE_7 = [
  'g7-tihiy-okean',
  'g7-afrika',
  'i7-smutnoe-vremya',
  'i7-vasko-da-gama',
  'b7-plesen-penicillin',
  'b7-cianobakterii',
  'f7-arhimed',
  'inf7-kompyuter'
];

const OPORNYE_8 = [
  'g8-baykal',
  'g8-kamchatka',
  'i8-poltava',
  'i8-lomonosov',
  'b8-nasekomye',
  'f8-teplo',
  'f8-zakon-oma',
  'h8-mendeleev'
];

const sobrat14 = (klass, dannye, opornyeIds) => {
  const opornye = opornyeIds.map((id, idx) => {
    const item = dannye.find((t) => t.id === id);
    if (!item) throw new Error(`Не найдена тема для опорного листа: ${id}`);
    return {
      id: `opornyy-${idx + 1}`,
      n: `Опорный лист: ${item.nazvanie}, ${klass} класс`,
      alt: `${klass} класс, опорный лист «${item.nazvanie}» со схемой, планом и вопросами`,
      t: item.nazvanie,
      listy: listy(listOpornyy(item))
    };
  });

  const ch1 = dannye.slice(0, 8);
  const ch2 = dannye.slice(8, 16);
  const ch3 = dannye.slice(16, 24);

  return [
    ...opornye,
    {
      id: 'blank-podgotovki',
      n: `Бланк подготовки сообщения, ${klass} класс`,
      alt: `${klass} класс, бланк подготовки сообщения из шести пунктов со строчками`,
      t: 'Бланк подготовки',
      listy: listy(blankPodgotovki(klass))
    },
    {
      id: 'pamyatka',
      n: `Памятка выступления, ${klass} класс`,
      alt: `${klass} класс, таблица советов и частые ошибки при ответе у доски`,
      t: 'Памятка выступления',
      listy: listy(pamyatkaList(klass))
    },
    {
      id: 'kartochka',
      n: `Карточка выступления, ${klass} класс`,
      alt: `${klass} класс, карточка с опорными строками для выступления у доски`,
      t: 'Карточка выступления',
      listy: listy(kartochkaList(klass))
    },
    {
      id: 'spisok-tem-1',
      n: `Список тем (часть 1), ${klass} класс`,
      alt: `${klass} класс, список первых восьми тем по предметам с кратким планом`,
      t: 'Список тем, часть 1',
      listy: listy(spisokTemList(klass, 1, 'Первые 8 тем по предметам и краткий план', ch1))
    },
    {
      id: 'spisok-tem-2',
      n: `Список тем (часть 2), ${klass} класс`,
      alt: `${klass} класс, список тем 9–16 по предметам с кратким планом`,
      t: 'Список тем, часть 2',
      listy: listy(spisokTemList(klass, 2, 'Темы 9–16 по предметам и краткий план', ch2))
    },
    {
      id: 'spisok-tem-3',
      n: `Список тем (часть 3), ${klass} класс`,
      alt: `${klass} класс, список тем 17–24 по предметам с кратким планом`,
      t: 'Список тем, часть 3',
      listy: listy(spisokTemList(klass, 3, 'Темы 17–24 по предметам и краткий план', ch3))
    }
  ];
};

export const NABORY = {
  soob787: nabor('soobshcheniya-7-klass', sobrat14(7, TEMY_7, OPORNYE_7), [0, 8, 12, '#1d7a37'], ['Сообщения', '7 класс', znak]),
  soob788: nabor('soobshcheniya-8-klass', sobrat14(8, TEMY_8, OPORNYE_8), [0, 8, 12, '#2a5db0'], ['Сообщения', '8 класс', znak])
};

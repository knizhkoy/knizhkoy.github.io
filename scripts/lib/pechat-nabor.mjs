// Листы А4 для страницы «Тренажёр печати»: клавиатура русская, английская, пустая с ответом, дневник скорости на месяц.
import { PALCY, PALEC_CVET, RYADY } from '../../site/js/engine/pechat-slova.js';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

function narisovatKlavu(x0, y0, shirinaVsego, lang, { pustaya = false, otvety = false } = {}) {
  const out = [];
  const gap = 1.2;
  const maxUnits = 14.6;
  const unit = (shirinaVsego - 13 * gap) / maxUnits;
  const h = 10.2;
  const iNorm = lang === 'en' ? 1 : 0;
  const dom = lang === 'en' ? new Set(['f', 'j']) : new Set(['а', 'о']);

  // Внешняя рамка клавиатуры
  const totalH = 5 * h + 4 * gap + 4;
  out.push(pole(x0 - 2, y0 - 2, shirinaVsego + 4, totalH, '#f4f4f5', 0.45));

  RYADY.forEach((ryad, ri) => {
    const y = y0 + ri * (h + gap);
    let x = x0;
    if (ri === 4) x = x0 + 4.1 * (unit + gap);
    ryad.forEach((k) => {
      const w = k[5] * unit + (k[5] - 1) * gap;
      const raw = k[iNorm];
      const palec = k[4];
      const isBukva = raw.length === 1 && raw !== ' ' && raw !== '⌫' && raw !== '\\';
      const fill = pustaya && !otvety && isBukva ? '#ffffff' : (PALEC_CVET[palec] || '#ffffff');
      out.push(pole(x, y, w, h, fill, 0.3));
      const label = raw === ' ' ? 'Пробел' : raw === '⌫' ? 'Bksp' : (raw.length === 1 ? raw.toUpperCase() : raw);
      if (pustaya && !otvety && isBukva) {
        // пустая клавиша для подписи
      } else {
        const fs = label.length > 2 ? 3.2 : (label.length === 2 ? 3.4 : 4.2);
        const col = pustaya && otvety && isBukva ? OTV : '#222222';
        out.push(T(label, x + w / 2, y + h / 2 + fs * 0.36, fs, { c: col, zhirno: true }));
      }
      if (dom.has(raw)) {
        out.push(liniya(x + w / 2 - 2.2, y + h - 1.6, x + w / 2 + 2.2, y + h - 1.6, 0.55, '#222'));
      }
      x += w + gap;
    });
  });

  return { chasti: out, niz: y0 + totalH };
}

function legendaPalcev(x0, y0) {
  const out = [];
  const colW = 62;
  PALCY.forEach(([, name, cvet], i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = x0 + col * colW;
    const y = y0 + row * 7.8;
    out.push(pole(x, y - 3.6, 5.2, 5.2, cvet, 0.3));
    out.push(levo(name, x + 7.2, y + 0.4, 3.8, { zhirno: false }));
  });
  return { chasti: out, niz: y0 + 23 };
}

function pravilaDomashnego(lang) {
  const dom = lang === 'en'
    ? [['Левая рука', 'A, S, D, F'], ['Правая рука', 'J, K, L, ;'], ['Бугры (домашние точки)', 'F и J'], ['Пробел', 'Большие пальцы']]
    : [['Левая рука', 'Ф, Ы, В, А'], ['Правая рука', 'О, Л, Д, Ж'], ['Бугры (домашние точки)', 'А и О'], ['Пробел', 'Большие пальцы']];
  return [
    ['Палец', 'Клавиши основного ряда'],
    ...dom,
  ];
}

function listKlava(lang) {
  const isEn = lang === 'en';
  const nazv = isEn ? 'Английская клавиатура (QWERTY)' : 'Русская клавиатура (ЙЦУКЕН)';
  const pod = 'цвета показывают, каким пальцем нажимать каждую клавишу';
  const out = [...zagolovok(nazv, pod)];
  const kl = narisovatKlavu(14, 38, 182, lang);
  out.push(...kl.chasti);
  out.push(levo('Цвета пальцев', 14, kl.niz + 9, 5.0, { zhirno: true, c: OTV }));
  const leg = legendaPalcev(14, kl.niz + 17);
  out.push(...leg.chasti);
  out.push(levo('Постановка рук на среднем ряду', 14, leg.niz + 8, 5.0, { zhirno: true, c: OTV }));
  const tab = tablica(14, leg.niz + 12, [86, 96], 8.2, pravilaDomashnego(lang), { size: 4.1, shapka: 9.5 });
  out.push(...tab.chasti);

  const sovety = isEn
    ? [
      '1. Поставь указательные пальцы на бугры F и J.',
      '2. Возвращай пальцы на средний ряд после каждого нажатия.',
      '3. Не смотри на клавиши: сначала следи за точностью, потом за скоростью.',
      '4. Тренируйся по 10–15 минут каждый день – так пальцы быстрее запомнят путь.',
    ]
    : [
      '1. Поставь указательные пальцы на бугры А и О.',
      '2. Возвращай пальцы на средний ряд после каждого нажатия.',
      '3. Не смотри на клавиши: сначала следи за точностью, потом за скоростью.',
      '4. Тренируйся по 10–15 минут каждый день – так пальцы быстрее запомнят путь.',
    ];
  let y = tab.niz + 10;
  out.push(levo('Четыре главных правила', 14, y, 5.0, { zhirno: true, c: OTV }));
  y += 7.5;
  for (const s of sovety) {
    const a = abzac(s, 14, y, 178, 4.3);
    out.push(...a.chasti);
    y = a.niz + 2;
  }
  out.push(pole(14, y + 4, 182, 22, '#fffdf3', 0.35));
  out.push(levo('Запиши свою цель на месяц:', 20, y + 12, 4.2, { zhirno: true }));
  out.push(liniya(20, y + 20, 188, y + 20, 0.25, '#666'));
  out.push(T('Положи этот лист рядом с монитором, пока учишься.', 105, 278, 3.8, { c: '#555' }));
  return out;
}

function listPodpishi(otvety) {
  const nazv = otvety ? 'Пустая клавиатура: ответы' : 'Подпиши буквы на клавиатуре';
  const pod = otvety ? 'проверь себя по русской раскладке ЙЦУКЕН' : 'впиши русские буквы и цифры по памяти, не подглядывая';
  const out = [...zagolovok(nazv, pod)];
  const kl = narisovatKlavu(14, 38, 182, 'ru', { pustaya: true, otvety });
  out.push(...kl.chasti);

  let y = kl.niz + 14;
  out.push(levo('Задания для проверки', 14, y, 5.2, { zhirno: true, c: OTV }));
  y += 10;
  const voprosy = [
    ['Какие две клавиши имеют бугры под указательные пальцы?', 'А и О'],
    ['Какие четыре буквы нажимает левая рука на среднем ряду?', 'Ф, Ы, В, А'],
    ['Какие четыре буквы нажимает правая рука на среднем ряду?', 'О, Л, Д, Ж'],
    ['Какими пальцами нажимают длинную клавишу Пробел?', 'Большими пальцами'],
    ['Какой клавишей набирают заглавную букву?', 'Клавишей Shift противоположной руки'],
  ];
  voprosy.forEach(([q, o], i) => {
    const a = abzac(`${i + 1}. ${q}`, 14, y, 172, 4.2);
    out.push(...a.chasti);
    y = a.niz;
    if (otvety) {
      const b = abzac(o, 20, y + 1, 166, 4.2, { zhirno: true, c: OTV });
      out.push(...b.chasti);
      y = b.niz + 4.5;
    } else {
      out.push(liniya(20, y + 5, 190, y + 5, 0.25, '#888'));
      y += 11.5;
    }
  });

  // Нижний блок с дополнительным упражнением для заполнения листа
  const yBox = Math.max(y + 10, 232);
  out.push(pole(14, yBox, 182, 34, '#fffdf3', 0.35));
  out.push(levo(otvety ? 'Все клавиши подписаны правильно?' : 'Проверь себя после заполнения:', 20, yBox + 10, 4.4, { zhirno: true }));
  const tip = abzac(
    otvety
      ? 'Обведи цветом те буквы, в которых ошибся, и повтори их на тренажёре ещё раз.'
      : 'Сначала заполни средний ряд, потом верхний, а в конце нижний. После этого сверься со вторым листом.',
    20, yBox + 19, 170, 4.1,
  );
  out.push(...tip.chasti);
  out.push(T('К распечатке приложи лист с цветами пальцев.', 105, 279, 3.6, { c: '#555' }));
  return out;
}

function listDnevnik() {
  const out = [...zagolovok('Дневник скорости печати на месяц', 'записывай короткую тренировку каждый день: 10–15 минут')];
  const stroki = [['День', 'Урок / текст', 'Минут', 'Зн/мин', 'Ошибки %']];
  for (let d = 1; d <= 30; d++) {
    stroki.push([String(d), '', '', '', '']);
  }
  const tab = tablica(14, 34, [16, 76, 26, 32, 32], 6.7, stroki, { size: 3.6, levyy: [1], shapka: 8.5, shs: 3.5 });
  out.push(...tab.chasti);
  let y = tab.niz + 8;
  out.push(pole(14, y, 182, 19, '#fffdf3', 0.35));
  out.push(levo('Итог месяца:', 18, y + 7, 4.2, { zhirno: true }));
  out.push(levo('Старт (зн/мин):', 18, y + 14.5, 3.8));
  out.push(liniya(50, y + 15, 72, y + 15, 0.25, '#666'));
  out.push(levo('Финиш (зн/мин):', 78, y + 14.5, 3.8));
  out.push(liniya(112, y + 15, 134, y + 15, 0.25, '#666'));
  out.push(levo('Прибавка:', 140, y + 14.5, 3.8));
  out.push(liniya(160, y + 15, 190, y + 15, 0.25, '#666'));
  out.push(T('Хвали себя за точность: без ошибок скорость растёт сама.', 105, 281, 3.6, { c: '#555' }));
  return out;
}

const MINI_SVG = '<rect x="18" y="34" width="84" height="44" rx="5" fill="#f3f4f6" stroke="#222" stroke-width="1.6"/>'
  + '<rect x="24" y="42" width="12" height="10" rx="2" fill="#f7c6d0" stroke="#222" stroke-width="1"/>'
  + '<rect x="39" y="42" width="12" height="10" rx="2" fill="#fbd8a8" stroke="#222" stroke-width="1"/>'
  + '<rect x="54" y="42" width="12" height="10" rx="2" fill="#bfe6c4" stroke="#222" stroke-width="1"/>'
  + '<rect x="69" y="42" width="12" height="10" rx="2" fill="#b9dff5" stroke="#222" stroke-width="1"/>'
  + '<rect x="84" y="42" width="12" height="10" rx="2" fill="#d4ccf5" stroke="#222" stroke-width="1"/>'
  + '<rect x="32" y="59" width="56" height="11" rx="2" fill="#e6e8ec" stroke="#222" stroke-width="1"/>';

const LISTY = [
  {
    id: 'klaviatura-ru',
    n: 'Русская клавиатура с цветами пальцев',
    alt: 'схема русской раскладки ЙЦУКЕН с цветами пальцев, легендой и правилами',
    t: 'Клавиатура русская: цвета пальцев',
    listy: listy(() => listKlava('ru')),
  },
  {
    id: 'klaviatura-en',
    n: 'Английская клавиатура с цветами пальцев',
    alt: 'схема английской раскладки QWERTY с цветами пальцев и таблицей среднего ряда',
    t: 'Клавиатура английская: цвета пальцев',
    listy: listy(() => listKlava('en')),
  },
  {
    id: 'podpishi-bukvy',
    n: 'Пустая клавиатура: подпиши буквы',
    alt: 'пустая схема клавиатуры с заданиями и отдельный лист с ответами',
    t: 'Пустая клавиатура с ответом',
    listy: dva(listPodpishi),
  },
  {
    id: 'dnevnik',
    n: 'Дневник скорости печати на месяц',
    alt: 'таблица на 30 дней для записи уроков, минут, скорости и ошибок',
    t: 'Дневник скорости на 30 дней',
    listy: listy(listDnevnik),
  },
];

export const NABORY = {
  pechat: nabor('trenazher-pechati', LISTY, [0, 1, 2, '#1565c0'], ['Тренажёр печати', 'клавиатура и дневник', MINI_SVG]),
};

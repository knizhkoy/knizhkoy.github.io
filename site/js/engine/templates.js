// Книжкой — шаблоны книжки-малышки для школы: ребёнок рисует и пишет сам,
// а шаблон подсказывает, о чём каждая страница. Содержание за ребёнка не пишем.

import { rgb } from 'pdf-lib';
import { MM, createDocWithFont } from './compose.js';

/** Размер страницы книжки из одного листа А4: четверть ширины × половина высоты (≈ А7). */
export const MINIBOOK_PAGE_MM = Object.freeze([297 / 4, 210 / 2]);

/**
 * Темы шаблонов. Выбраны по Яндекс Вордстату (ноябрь 2026): чаще всего ищут книжку-малышку
 * «Берегите растения» и «Берегите животных» (3 класс, окружающий мир), сказку, птиц,
 * «Числа в загадках, пословицах и поговорках» (1 класс), правила дорожного движения.
 * pages — подсказки для страниц 2–7; back — надпись на задней обложке; group — раздел каталога (GROUPS).
 * Зимние темы и «Моя семья», «Кем я хочу стать» — с Dot и Grok Bot, 17.12.2026.
 */
export const GROUPS = Object.freeze({ zima: 'Зима и каникулы', urok: 'К урокам', lyubaya: 'Любая тема' });

export const THEMES = Object.freeze({
  pustoy: { group: 'lyubaya', file: 'knizhka-malyshka-pustoy-shablon.pdf', name: 'Пустой шаблон', where: 'любая тема', title: '', pages: [], back: 'Конец' },
  novyygod: {
    group: 'zima',
    file: 'knizhka-malyshka-novyy-god-v-moey-seme.pdf',
    name: 'Новый год в моей семье',
    where: '1–4 класс',
    title: 'Новый год в моей семье',
    pages: ['Как мы готовимся', 'Что украшаем', 'Что готовим', 'Кого поздравляем', 'Наша традиция', 'Моё пожелание'],
    back: 'С Новым годом!',
  },
  kanikuly: {
    group: 'zima',
    file: 'knizhka-malyshka-zimnie-kanikuly.pdf',
    name: 'Зимние каникулы',
    where: '1–4 класс',
    title: 'Мои зимние каникулы',
    pages: ['Мой план', 'На улице', 'Дома', 'С кем я увиделся', 'Самый смешной день', 'Что я запомню'],
    back: 'Конец',
  },
  zima: {
    group: 'zima',
    file: 'knizhka-malyshka-bezopasnaya-zima.pdf',
    name: 'Безопасная зима',
    where: 'окружающий мир, классный час',
    title: 'Безопасная зима',
    pages: ['Гололёд', 'Горка', 'Тонкий лёд', 'Сосульки', 'Темно на улице', 'Кого позвать на помощь'],
    back: 'Береги себя зимой!',
  },
  kniga: {
    group: 'zima',
    file: 'knizhka-malyshka-kniga-na-kanikuly.pdf',
    name: 'Книга на каникулы',
    where: 'литературное чтение',
    title: 'Книга, которую я прочитал',
    pages: ['Название и автор', 'Главный герой', 'Где всё происходит', 'Что случилось', 'Любимый момент', 'Кому посоветую'],
    back: 'Конец',
  },
  semya: {
    group: 'urok',
    file: 'knizhka-malyshka-moya-semya.pdf',
    name: 'Моя семья',
    where: '1–2 класс, окружающий мир',
    title: 'Моя семья',
    pages: ['Кто в нашей семье', 'Мама и папа', 'Бабушки и дедушки', 'Любимый праздник', 'Что мы делаем вместе', 'Герб нашей семьи'],
    back: 'Конец',
  },
  professiya: {
    group: 'urok',
    file: 'knizhka-malyshka-kem-ya-hochu-stat.pdf',
    name: 'Кем я хочу стать',
    where: '2–4 класс, окружающий мир',
    title: 'Кем я хочу стать',
    pages: ['Моя профессия', 'Что делает этот человек', 'Инструменты и форма', 'Где он работает', 'Кому помогает', 'Почему мне нравится'],
    back: 'Конец',
  },
  rasteniya: {
    group: 'urok',
    file: 'knizhka-malyshka-beregite-rasteniya.pdf',
    name: 'Берегите растения',
    page: 'beregite-rasteniya/', // своя страница: что писать, пример
    where: '3 класс, окружающий мир',
    title: 'Берегите растения',
    pages: ['Зачем нужны растения', 'Растения моего края', 'Красная книга', 'Чем люди вредят растениям', 'Как беречь растения', 'Что могу сделать я'],
    back: 'Берегите природу!',
  },
  zhivotnye: {
    group: 'urok',
    file: 'knizhka-malyshka-beregite-zhivotnyh.pdf',
    name: 'Берегите животных',
    page: 'beregite-zhivotnyh/',
    where: '3 класс, окружающий мир',
    title: 'Берегите животных',
    pages: ['Зачем нужны животные', 'Животные моего края', 'Красная книга', 'Чем люди вредят животным', 'Как беречь животных', 'Что могу сделать я'],
    back: 'Берегите природу!',
  },
  krasnaya: {
    group: 'urok',
    file: 'knizhka-malyshka-krasnaya-kniga.pdf',
    name: 'Красная книга',
    page: 'krasnaya-kniga/',
    where: '2–4 класс, окружающий мир',
    title: 'Красная книга',
    pages: ['Что такое Красная книга', 'Редкий зверь', 'Редкая птица', 'Редкое растение', 'Почему они исчезают', 'Как им помочь'],
    back: 'Берегите природу!',
  },
  vremena: {
    group: 'urok',
    file: 'knizhka-malyshka-vremena-goda.pdf',
    name: 'Времена года',
    where: '1–2 класс, подготовительная группа',
    title: 'Времена года',
    pages: ['Зима', 'Весна', 'Лето', 'Осень', 'Приметы погоды', 'Моё любимое время года'],
    back: 'Конец',
  },
  domashnie: {
    group: 'urok',
    file: 'knizhka-malyshka-domashnie-zhivotnye.pdf',
    name: 'Домашние животные',
    where: '1–2 класс, окружающий мир',
    title: 'Домашние животные',
    pages: ['Кто живёт дома', 'Кто живёт на ферме', 'Чем их кормят', 'Чем они нам помогают', 'Как о них заботиться', 'Моё любимое животное'],
    back: 'Конец',
  },
  matematika: {
    group: 'urok',
    file: 'knizhka-malyshka-po-matematike.pdf',
    name: 'Книжка по математике',
    where: '1–2 класс',
    title: 'Моя математика',
    pages: ['Числа вокруг меня', 'Задача на сложение', 'Задача на вычитание', 'Фигуры вокруг меня', 'Я измеряю', 'Загадка с числом'],
    back: 'Молодец!',
  },
  skazka: {
    group: 'urok',
    file: 'knizhka-malyshka-moya-skazka.pdf',
    name: 'Моя сказка',
    where: 'литературное чтение',
    title: '',
    pages: ['Жили-были…', 'Однажды…', 'Вдруг…', 'Тогда…', 'И вот…', 'Чему учит сказка'],
    back: 'Конец',
  },
  ptitsy: {
    group: 'zima',
    file: 'knizhka-malyshka-zimuyushchie-pticy.pdf',
    name: 'Зимующие птицы',
    where: 'окружающий мир',
    title: 'Зимующие птицы',
    pages: ['Синица', 'Снегирь', 'Воробей', 'Сорока', 'Чем кормить птиц зимой', 'Моя кормушка'],
    back: 'Покормите птиц зимой!',
  },
  chisla: {
    group: 'urok',
    file: 'knizhka-malyshka-chisla-v-zagadkah.pdf',
    name: 'Числа в загадках, пословицах и поговорках',
    where: '1 класс, математика',
    title: 'Числа в загадках, пословицах и поговорках',
    pages: ['Загадка с числом', 'Ещё загадка', 'Пословица с числом', 'Ещё пословица', 'Поговорка с числом', 'Ещё поговорка'],
    back: 'Конец',
  },
  pdd: {
    group: 'urok',
    file: 'knizhka-malyshka-pdd.pdf',
    name: 'Правила дорожного движения',
    where: 'школа и детский сад',
    title: 'Правила дорожного движения',
    pages: ['Светофор', 'Пешеходный переход', 'Знаки для пешеходов', 'Мой путь в школу', 'Светоотражатель: меня видно', 'Самокат и велосипед'],
    back: 'Будь внимателен на дороге!',
  },
});

/** Разбить текст на строки по ширине. */
export function wrap(text, font, size, maxWidth) {
  // Слово длиннее строки (например, «Моя_первая_книжка_про_зиму») делим по буквам — иначе края обрежутся.
  const fit = (w) => {
    if (font.widthOfTextAtSize(w, size) <= maxWidth) return [w];
    const parts = [];
    let cur = '';
    for (const ch of w) {
      if (cur && font.widthOfTextAtSize(cur + ch, size) > maxWidth) {
        parts.push(cur);
        cur = ch;
      } else cur += ch;
    }
    if (cur) parts.push(cur);
    return parts;
  };
  const words = String(text).split(/\s+/).filter(Boolean).flatMap(fit);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) <= maxWidth || !cur) cur = next;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function centeredLines(page, lines, font, size, cx, topY, color, leading = 1.2) {
  lines.forEach((t, i) => {
    const w = font.widthOfTextAtSize(t, size);
    page.drawText(t, { x: cx - w / 2, y: topY - size - i * size * leading, size, font, color });
  });
  return lines.length * size * leading;
}

function line(page, x1, y, x2, color, thickness = 0.6) {
  page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness, color });
}

function frame(page, x, y, w, h, color, thickness = 0.8) {
  page.drawRectangle({ x, y, width: w, height: h, borderColor: color, borderWidth: thickness });
}

/**
 * Шаблон книжки-малышки на 8 страниц (исходник; раскладывается composeMiniBook8).
 *   стр. 1 — обложка: название, место для рисунка, «Автор»;
 *   стр. 2–7 — подсказка темы, рамка для рисунка, строчки;
 *   стр. 8 — задняя обложка.
 * options: { fontBytes, boldBytes (шрифты с кириллицей), theme (ключ THEMES), title, author, lines }
 */
export async function makeMiniBookTemplate({ fontBytes, boldBytes, theme = 'pustoy', title, author = '', lines = 4 } = {}) {
  const t = THEMES[theme] || THEMES.pustoy;
  const { doc, font, bold } = await createDocWithFont(fontBytes, boldBytes);
  doc.setTitle(`Книжкой — шаблон книжки-малышки «${t.name}»`);
  doc.setCreator('Книжкой');
  const [wMm, hMm] = MINIBOOK_PAGE_MM;
  const W = wMm * MM;
  const H = hMm * MM;
  const m = 7 * MM; // поле: офисный принтер не печатает самый край
  const textW = W - 2 * m;
  const ink = rgb(0.25, 0.25, 0.25);
  const accent = rgb(0.77, 0.25, 0.17);
  const light = rgb(0.72, 0.72, 0.72);
  const coverTitle = (title ?? t.title ?? '').trim();

  for (let n = 1; n <= 8; n++) {
    const p = doc.addPage([W, H]);
    if (n === 1) {
      let top = H - m;
      if (coverTitle) {
        const size = coverTitle.length > 24 ? 11 : 13;
        top -= centeredLines(p, wrap(coverTitle, bold, size, textW).slice(0, 4), bold, size, W / 2, top, accent) + 4;
      } else {
        centeredLines(p, ['Название'], font, 9, W / 2, top, light);
        line(p, m, top - 16, W - m, light);
        top -= 22;
      }
      const frameBottom = m + 26;
      frame(p, m, frameBottom, textW, top - frameBottom - 4, light);
      if (author) centeredLines(p, wrap(`Автор: ${author}`, font, 9, textW).slice(0, 2), font, 9, W / 2, m + 18, ink);
      else {
        p.drawText('Автор:', { x: m, y: m + 6, size: 9, font, color: light });
        line(p, m + font.widthOfTextAtSize('Автор:', 9) + 4, m + 5, W - m, light);
      }
    } else if (n === 8) {
      const size = 11;
      const ls = wrap(t.back, bold, size, textW);
      centeredLines(p, ls, bold, size, W / 2, H / 2 + (ls.length * size * 1.2) / 2, t.back === 'Конец' ? light : accent);
      centeredLines(p, ['книжкой.рф'], font, 7, W / 2, m * 0.45 + 7, light); // как адрес издательства на обложке
    } else {
      let top = H - m;
      const prompt = t.pages[n - 2];
      if (prompt) top -= centeredLines(p, wrap(prompt, bold, 9.5, textW).slice(0, 2), bold, 9.5, W / 2, top, accent) + 4;
      const pictureH = (top - m) * 0.55;
      frame(p, m, top - pictureH, textW, pictureH, light);
      const step = 6.5 * MM;
      for (let k = 0; k < lines; k++) {
        const y = top - pictureH - step * (k + 1);
        if (y > m + 6) line(p, m, y, W - m, light);
      }
      const num = String(n);
      p.drawText(num, { x: W / 2 - font.widthOfTextAtSize(num, 8) / 2, y: m * 0.45, size: 8, font, color: light });
    }
  }
  return doc.save();
}

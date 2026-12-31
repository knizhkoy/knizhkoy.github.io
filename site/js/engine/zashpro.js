// Движок страницы «Защита проекта»: сборка речи, план слайдов, таймер по часам, карточки и листы PDF.
import {
  KLASSY,
  MINUTY,
  OBRAZEC_PO_UMOLCHANIYU,
  PODSKAZKI,
  SVYAZKI,
  TRENAZHER_VOPROSY,
  VOPROSY_KOMISSII,
  ZAMENY_CHASTEY,
} from './zashpro-slova.js';
import { shirina } from './shirina.js';

export {
  KLASSY,
  MINUTY,
  OBRAZEC_PO_UMOLCHANIYU,
  TRENAZHER_VOPROSY,
  VOPROSY_KOMISSII,
};

export const escHtml = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function tempDlyaKlassa(klass) {
  const row = KLASSY.find(([k]) => k === klass) ?? KLASSY[1];
  return row[2];
}

export function schitatSlova(text) {
  const cleaned = String(text ?? '')
    .replace(/[«»„“”"(){}[\].,!?;:–\u2014−/\\|]+/g, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function formatVremya(sek) {
  const s = Math.max(0, Math.round(Number(sek) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function formatVremyaSlova(sek) {
  const s = Math.max(0, Math.round(Number(sek) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (!m) return `${r}\u00a0сек`;
  if (!r) return `${m}\u00a0мин`;
  return `${m}\u00a0мин ${r}\u00a0сек`;
}

const chist = (v, fallback) => {
  const t = String(v ?? '').trim().replace(/\s+/g, ' ');
  return t || fallback;
};

const podstavit = (shablon, data) =>
  shablon
    .replace(/\{tema\}/g, data.tema)
    .replace(/\{cel\}/g, data.cel)
    .replace(/\{sdelal\}/g, data.sdelal)
    .replace(/\{poluchilos\}/g, data.poluchilos)
    .replace(/\{trudnost\}/g, data.trudnost)
    .replace(/\{vyvod\}/g, data.vyvod);

/**
 * Собирает речь под выбранное время. Связки берутся по одной из банка своей части и не повторяются.
 * Чужой текст не обрезается; если слов мало, возвращает подсказки, о чём ещё рассказать.
 */
export function sobratRech(vxod = {}) {
  const klass = KLASSY.some(([k]) => k === vxod.klass) ? vxod.klass : '5-9';
  const minutyRaw = Number(vxod.minuty);
  const minuty = MINUTY.includes(minutyRaw) ? minutyRaw : 3;
  const temp = tempDlyaKlassa(klass);
  const celSlov = temp * minuty;
  const zamenyIdx = vxod.zamenyIdx ?? {};

  const data = {
    tema: chist(vxod.tema, OBRAZEC_PO_UMOLCHANIYU.tema),
    cel: chist(vxod.cel, OBRAZEC_PO_UMOLCHANIYU.cel),
    sdelal: chist(vxod.sdelal, OBRAZEC_PO_UMOLCHANIYU.sdelal),
    poluchilos: chist(vxod.poluchilos, OBRAZEC_PO_UMOLCHANIYU.poluchilos),
    trudnost: chist(vxod.trudnost, OBRAZEC_PO_UMOLCHANIYU.trudnost),
    vyvod: chist(vxod.vyvod, OBRAZEC_PO_UMOLCHANIYU.vyvod),
  };

  const partsOrder = [
    ['privet', 'Приветствие и тема'],
    ['cel', 'Цель работы'],
    ['hod', 'Что я сделал'],
    ['itog', 'Что получилось'],
    ['trudnost', 'Трудность и проверка'],
    ['vyvod', 'Вывод'],
    ['final', 'Завершение'],
  ];

  const chasti = partsOrder.map(([id, nazv]) => {
    const spisok = ZAMENY_CHASTEY[id];
    const idx = Math.abs(Number(zamenyIdx[id]) || 0) % spisok.length;
    return {
      id,
      nazv,
      idx,
      vsego: spisok.length,
      tekst: podstavit(spisok[idx], data),
    };
  });

  const bank = SVYAZKI[klass];
  let total = chasti.reduce((s, c) => s + schitatSlova(c.tekst), 0);
  for (let krug = 0; krug < 5 && total < celSlov * 0.95; krug++) {
    for (const part of chasti) {
      const f = bank[part.id]?.[krug];
      if (!f || total >= celSlov * 0.95 || total + schitatSlova(f) > celSlov * 1.08) continue;
      part.tekst = `${part.tekst} ${f}`;
      total += schitatSlova(f);
    }
  }

  const tekst = chasti.map((c) => c.tekst).join('\n\n');
  const sekundy = Math.round((total / temp) * 60);
  const otklonenie = (total - celSlov) / celSlov;

  return {
    klass,
    minuty,
    temp,
    celSlov,
    slova: total,
    sekundy,
    otklonenie,
    chasti,
    tekst,
  };
}

const SLAYDY_SHABLONY = {
  2: [
    ['Титульный слайд', 'Название проекта, имя, класс, год', 'Приветствие и короткое название темы', 15],
    ['Вопрос и цель', 'Один главный вопрос и цель', 'Почему тема важна и чего хочу добиться', 20],
    ['Как проверял', 'Схема или фото шагов работы', 'Коротко описать действия и приборы', 25],
    ['Главный результат', 'Таблица или 2–3 главные цифры', 'Назвать то, что показали замеры', 25],
    ['Вывод', 'Один чёткий тезис-ответ', 'Связать итог с целью проекта', 20],
    ['Спасибо за внимание', 'Фраза благодарности и контакты класса', 'Поблагодарить и пригласить к вопросам', 15],
  ],
  3: [
    ['Титульный слайд', 'Название проекта, имя, класс, руководитель', 'Приветствие и объявление темы', 15],
    ['Почему эта тема', 'Знакомая ситуация и вопрос', 'Что подтолкнуло к выбору работы', 20],
    ['Цель и задачи', '1 цель и 3 короткие задачи', 'Какой итог искал и какими шагами шёл', 25],
    ['Порядок работы', 'Схема или список этапов', 'Как собирал данные и проверял точность', 25],
    ['Результаты', 'Таблица с единицами измерения', 'Показать главные числа', 30],
    ['Наглядное сравнение', 'Диаграмма или схема', 'Объяснить самую заметную разницу', 25],
    ['Трудность и вывод', 'Что было сложно и главный итог', 'Ответить на вопрос из начала', 25],
    ['Спасибо за внимание', 'Короткие источники и благодарность', 'Завершить речь и перейти к вопросам', 15],
  ],
  5: [
    ['Титульный слайд', 'Название проекта, автор, класс, год', 'Приветствие и тема выступления', 20],
    ['Актуальность', 'Один факт или наблюдение', 'Почему вопрос стоит изучить сейчас', 25],
    ['Вопрос и предположение', 'Главный вопрос и догадка', 'Что ожидали увидеть в начале', 25],
    ['Цель и задачи', '1 цель и 3–4 задачи', 'Конкретный результат и шаги к нему', 30],
    ['Как проводили работу', 'Условия, приборы, число замеров', 'Объяснить порядок действий', 35],
    ['Исходные данные', 'Краткая таблица замеров', 'Показать, что данные собраны честно', 35],
    ['Диаграмма и сравнение', 'График или столбцы с подписями', 'Выделить главный сдвиг или закономерность', 40],
    ['Трудности и проверка', 'Что исправили и как перепроверили', 'Честно показать точность работы', 30],
    ['Вывод и польза', 'Ответ на цель и практический совет', 'Кому и как пригодится итог', 35],
    ['Источники и благодарность', 'Проверенные источники и спасибо', 'Поблагодарить за внимание', 25],
  ],
  7: [
    ['Титульный слайд', 'Название, имя, класс, руководитель, год', 'Приветствие и тема проекта', 25],
    ['Ситуация и проблема', 'Короткое описание задачи', 'Почему выбрали именно эту тему', 35],
    ['Вопрос и гипотеза', 'Исходное предположение', 'Что нужно было проверить на деле', 30],
    ['Цель и задачи', '1 цель и 3–4 задачи', 'План продвижения к ответу', 35],
    ['Материалы и безопасность', 'Что использовали и как соблюдали правила', 'Подтвердить безопасный метод', 30],
    ['Этапы работы', 'Схема шагов по датам', 'Как шли от идеи к сбору данных', 40],
    ['Таблица результатов', 'Основные числа с единицами', 'Показать точные итоги замеров', 45],
    ['Диаграмма', 'Столбцы или линии с подписями осей', 'Разобрать главную разницу', 40],
    ['Проверка и ошибки', 'Погрешность и контрольный пересчёт', 'Показать, как проверили точность', 35],
    ['Трудности', 'Что пошло не по плану и как исправили', 'Сделать честный разбор этапа', 35],
    ['Вывод и применение', 'Главный вывод и польза для класса', 'Кому пригодится готовый продукт', 40],
    ['Источники и спасибо', 'Список источников и финальная фраза', 'Поблагодарить и ждать вопросов', 30],
  ],
  10: [
    ['Титульный слайд', 'Название проекта, автор, класс, год', 'Приветствие и тема исследования', 30],
    ['Актуальность', 'Конкретная учебная или бытовая задача', 'Почему вопрос важен сегодня', 40],
    ['Проблема и вопрос', 'Что именно не хватает или неясно', 'Чёткая формулировка вопроса', 35],
    ['Гипотеза', 'Проверяемое предположение', 'Какой исход ожидали получить', 30],
    ['Цель и задачи', '1 цель и 4 задачи', 'Связать цель со структурой работы', 45],
    ['Обзор подходов', '2–3 факта из проверенных источников', 'На что опирались перед стартом', 45],
    ['Методика и этапы', 'Инструменты, условия, выборка', 'Как обеспечивали сравнимость данных', 55],
    ['Результаты: часть 1', 'Сводная таблица наблюдений', 'Озвучить базовые значения', 50],
    ['Результаты: часть 2', 'Диаграмма сравнения', 'Показать ключевую закономерность', 55],
    ['Проверка точности', 'Контрольный расчёт и погрешность', 'Почему цифрам можно доверять', 45],
    ['Трудности и ограничения', 'Границы применимости вывода', 'Честно назвать, что не охватили', 40],
    ['Практический продукт', 'Памятка, таблица или схема', 'Показать готовый результат работы', 40],
    ['Выводы и продолжение', 'Ответ на гипотезу и шаг на будущее', 'Подытожить главные аргументы', 45],
    ['Источники и спасибо', 'Перечень документов и благодарность', 'Завершить выступление и перейти к вопросам', 35],
  ],
};

/**
 * План слайдов (6–14 слайдов). Сумма секунд всегда точно равна minuty * 60.
 */
export function slaydyPlan(minuty = 3) {
  const mRaw = Number(minuty);
  const m = MINUTY.includes(mRaw) ? mRaw : 3;
  const rows = SLAYDY_SHABLONY[m] ?? SLAYDY_SHABLONY[3];
  const slaydy = rows.map(([chast, naSlayde, govorit, sek], i) => ({
    n: i + 1,
    chast,
    naSlayde,
    govorit,
    sek,
  }));
  const summa = slaydy.reduce((s, r) => s + r.sek, 0);
  const cel = m * 60;
  if (summa !== cel && slaydy.length) {
    slaydy[slaydy.length - 1].sek += cel - summa;
  }
  return { minuty: m, vsegoSek: cel, summaSek: slaydy.reduce((s, r) => s + r.sek, 0), slaydy };
}

/**
 * Расчёт состояния таймера по системным часам (устойчив к свёрнутой вкладке).
 */
export function taymerSostoyanie({ startMs = null, nakoplenoMs = 0, nowMs = Date.now(), vsegoSek = 180 }) {
  const celMs = Math.max(1, Number(vsegoSek) || 180) * 1000;
  const runMs = startMs !== null ? Math.max(0, nowMs - startMs) : 0;
  const proshloMs = Math.max(0, nakoplenoMs + runMs);
  const ostalosMs = Math.max(0, celMs - proshloMs);
  const proshloSek = Math.floor(proshloMs / 1000);
  const ostalosSek = Math.ceil(ostalosMs / 1000);
  const progress = Math.min(1, proshloMs / celMs);
  const gotovo = proshloMs >= celMs;
  return { proshloMs, ostalosMs, proshloSek, ostalosSek, progress, gotovo };
}

export function razbitNaKartochki(chasti = []) {
  return chasti.map((c, i) => ({
    n: i + 1,
    nazv: c.nazv,
    tekst: c.tekst,
    slova: schitatSlova(c.tekst),
  }));
}

export function peremeshka(arr, seed = 1) {
  const out = [...arr];
  let x = (seed * 1664525 + 1013904223) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    x = (x * 1664525 + 1013904223) >>> 0;
    const j = x % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const wrapText = (text, maxW, size, bold = false) => {
  const lines = [''];
  for (const para of String(text ?? '').split(/\n+/)) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;
    if (lines[lines.length - 1]) lines.push('');
    for (const w of words) {
      const cand = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${w}` : w;
      if (lines[lines.length - 1] && shirina(cand, size, bold) > maxW) {
        lines.push(w);
      } else {
        lines[lines.length - 1] = cand;
      }
    }
  }
  return lines.filter((l) => l.length > 0);
};

const mkText = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const mkLine = (x1, y1, x2, y2, lw = 0.25, c = '#888888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const mkBox = (x, y, w, h, fill = 'none', lw = 0.3, stroke = '#222222') => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke, lw });

/**
 * Готовит страницы А4 для listyPdf: крупный шрифт (14–18 пт = 4.9–6.3 мм).
 */
export function listyRechPdf(rech, pt = 15) {
  const ptSafe = Math.min(18, Math.max(14, Number(pt) || 15));
  const mm = ptSafe * 0.3527; // перевод пт в мм
  const lineH = mm * 1.45;
  const maxW = 172;
  const pages = [];
  let items = [
    mkText('Речь для защиты проекта', 105, 18, 7.2, { zhirno: true }),
    mkText(`${rech.slova} слов, около ${formatVremyaSlova(rech.sekundy)}`, 105, 25, 4.1, { c: '#444444' }),
  ];
  let y = 36;
  for (const part of rech.chasti) {
    const headH = 6.5;
    const lines = wrapText(part.tekst, maxW, mm, false);
    if (y + headH + lineH * 2 > 278) {
      pages.push(items);
      items = [mkText('Речь для защиты проекта (продолжение)', 105, 16, 5.2, { c: '#444444' })];
      y = 28;
    }
    items.push(mkText(part.nazv, 19, y, 4.3, { sleva: true, zhirno: true, c: '#b30062' }));
    y += headH;
    for (const ln of lines) {
      if (y > 278) {
        pages.push(items);
        items = [mkText('Речь для защиты проекта (продолжение)', 105, 16, 5.2, { c: '#444444' })];
        y = 28;
      }
      items.push(mkText(ln, 19, y, mm, { sleva: true }));
      y += lineH;
    }
    y += 4;
  }
  pages.push(items);
  return pages;
}

/**
 * Готовит карточки-подсказки для резки (6 карточек на лист А4).
 */
export function listyKartochkiPdf(rech) {
  const razmer = 4.4;
  const shag = razmer * 1.38;
  const naKarte = Math.floor((76 - 17) / shag);
  // длинная часть речи продолжается на следующей карточке
  const cards = [];
  for (const c of razbitNaKartochki(rech.chasti)) {
    const lines = wrapText(c.tekst, 76, razmer, false);
    for (let i = 0; i === 0 || i < lines.length; i += naKarte) cards.push({ nazv: i ? `${c.nazv} (дальше)` : c.nazv, lines: lines.slice(i, i + naKarte) });
  }
  cards.forEach((c, i) => { c.n = i + 1; });
  const pages = [];
  const perPage = 6;
  const cw = 84;
  const ch = 76;
  const xs = [16, 110];
  const ys = [32, 116, 200];

  for (let start = 0; start < cards.length; start += perPage) {
    const chunk = cards.slice(start, start + perPage);
    const items = [
      mkText('Карточки-подсказки для защиты (вырежи по рамкам)', 105, 16, 6.2, { zhirno: true }),
      mkText('На каждой карточке – одна часть речи. Держи их по порядку в руке.', 105, 23, 3.8, { c: '#444444' }),
    ];
    chunk.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = xs[col];
      const y = ys[row];
      items.push(mkBox(x, y, cw, ch, '#fffdf3', 0.35, '#555555'));
      items.push(mkLine(x, y + 11, x + cw, y + 11, 0.25, '#888888'));
      items.push(mkText(`${c.n}. ${c.nazv}`, x + 4, y + 7.5, 4.1, { sleva: true, zhirno: true, c: '#b30062' }));
      c.lines.forEach((ln, li) => {
        items.push(mkText(ln, x + 4, y + 17.5 + li * shag, razmer, { sleva: true }));
      });
    });
    pages.push(items);
  }
  return pages;
}

/**
 * Простая проверка банка вопросов тренажёра: 4 уникальных варианта, 1 верный, нет мусорных приписок в скобках.
 */
export function proveritBankVoprosov(bank = TRENAZHER_VOPROSY) {
  const oshibki = [];
  const musorRe = /\([^)]*(?:неверно|ошибка|неправильно|ложно|лишн|подсказ|верный ответ|пример ради|наоборот)[^)]*\)/i;
  for (const q of bank) {
    if (!q.vopros || !q.poyasnenie) oshibki.push(`${q.id}: пустой вопрос или пояснение`);
    if (!Array.isArray(q.varianty) || q.varianty.length !== 4) {
      oshibki.push(`${q.id}: нужно ровно 4 варианта`);
      continue;
    }
    const teksty = q.varianty.map((v) => String(v.t ?? '').trim());
    if (new Set(teksty.map((t) => t.toLowerCase())).size !== 4) {
      oshibki.push(`${q.id}: повторяющиеся варианты ответа`);
    }
    const vernyh = q.varianty.filter((v) => v.verno === true).length;
    if (vernyh !== 1) oshibki.push(`${q.id}: верных ответов ${vernyh}, нужен ровно 1`);
    for (const v of q.varianty) {
      if (!v.verno && musorRe.test(v.t)) {
        oshibki.push(`${q.id}: мусорная приписка в скобках «${v.t}»`);
      }
    }
  }
  return oshibki;
}

/** Что посоветовать, если речь короче или длиннее выбранного времени больше чем на 10 %. */
export function sovetPoVremeni(slova, celSlov, minuty) {
  const raznica = celSlov - slova;
  if (raznica > celSlov * 0.1) {
    const kol = Math.round(raznica / 10) * 10;
    return { malo: kol, tekst: `До ${minuty}\u00a0минут не хватает примерно ${kol} слов. Расскажите подробнее:`, punkty: [['Цель работы', PODSKAZKI.cel], ['Что я сделал', PODSKAZKI.hod], ['Что получилось', PODSKAZKI.itog], ['Трудность и проверка', PODSKAZKI.trudnost], ['Вывод', PODSKAZKI.vyvod]] };
  }
  if (-raznica > celSlov * 0.1) return { mnogo: Math.round(-raznica / 10) * 10, tekst: `Речь длиннее ${minuty}\u00a0минут примерно на ${Math.round(-raznica / 10) * 10} слов. Уберите то, что и так видно на слайде.`, punkty: [] };
  return null;
}

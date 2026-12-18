// Книжкой — раскладка страниц.
// Чистая логика без зависимостей: один и тот же код работает на сайте (в браузере)
// и в Node (автопроверки, тестовые файлы).
//
// Договорённости:
// - страницы книги нумеруются с 1; null — пустая страница (добивка);
// - лист бумаги лежит альбомно, на каждой стороне — две страницы книги рядом: [левая, правая];
// - оборот описан так, как его видно, если перевернуть лист «как страницу книги»
//   (вокруг вертикальной оси) — это печать с переворотом по короткой стороне.

/** Проверить число страниц. */
function assertPageCount(n) {
  if (!Number.isInteger(n) || n < 1) {
    throw new Error(`Число страниц должно быть целым и больше нуля, а не ${n}.`);
  }
}

/** Проверить размер тетради. */
function assertSignatureSize(size) {
  if (!Number.isInteger(size) || size < 4 || size % 4 !== 0) {
    throw new Error(`Тетрадь должна состоять из числа страниц, кратного 4 (4, 8, 12, 16…), а не ${size}.`);
  }
}

/** Округлить число страниц вверх до кратного 4. */
export function padTo4(n) {
  assertPageCount(n);
  return Math.ceil(n / 4) * 4;
}

/**
 * Куда поставить пустые страницы, если страниц не хватает до полного листа.
 *   'end'        — в конец (обычно для документов, дневников, методичек);
 *   'beforeLast' — перед последней страницей (если последняя — задняя обложка).
 * Возвращает массив длины total: позиция в книге → номер страницы исходника или null.
 */
export function pageMap(pageCount, total, blanks = 'end') {
  assertPageCount(pageCount);
  if (!Number.isInteger(total) || total < pageCount) {
    throw new Error(`Мест в книге (${total}) меньше, чем страниц (${pageCount}).`);
  }
  if (blanks !== 'end' && blanks !== 'beforeLast') {
    throw new Error(`Неизвестное место для пустых страниц: ${blanks}.`);
  }
  const map = [];
  if (blanks === 'beforeLast' && pageCount > 1) {
    for (let p = 1; p < pageCount; p++) map.push(p);
    while (map.length < total - 1) map.push(null);
    map.push(pageCount);
  } else {
    for (let p = 1; p <= pageCount; p++) map.push(p);
    while (map.length < total) map.push(null);
  }
  return map;
}

/**
 * Листы одной тетради из `size` страниц, которая начинается с позиции offset+1.
 * Листы идут от внешнего к внутреннему; в них — позиции в книге.
 * Тетрадь из 16 страниц: лист 1 — лицо 16/1, оборот 2/15; лист 2 — лицо 14/3, оборот 4/13 …
 */
export function signatureSheets(offset, size) {
  assertSignatureSize(size);
  const sheets = [];
  for (let s = 0; s < size / 4; s++) {
    sheets.push({
      front: [offset + size - 2 * s, offset + 1 + 2 * s],
      back: [offset + 2 + 2 * s, offset + size - 1 - 2 * s],
    });
  }
  return sheets;
}

/**
 * «Сложить» тетрадь виртуально и прочитать её по порядку — для автопроверки.
 * Вложенные листы дают сначала правые половины (от внешнего листа к внутреннему),
 * потом левые (от внутреннего к внешнему). У правой половины лицом читается правая
 * страница лица, затем левая страница оборота; у левой — правая страница оборота, затем
 * левая страница лица. Для правильной тетради получаются подряд идущие номера.
 */
export function readingOrder(sheets) {
  const order = [];
  for (const sh of sheets) order.push(sh.front[1], sh.back[0]);
  for (let i = sheets.length - 1; i >= 0; i--) order.push(sheets[i].back[1], sheets[i].front[0]);
  return order;
}

/**
 * Подобрать тетради автоматически: листы делятся между тетрадями поровну,
 * ни одна тетрадь не толще maxPages страниц, толстые — первыми.
 * 100 страниц при maxPages = 16 → 16, 16, 16, 16, 12, 12, 12 (так обычно и считают вручную в учебных заданиях).
 */
export function autoSignatureSizes(pageCount, maxPages = 16) {
  const total = padTo4(pageCount);
  assertSignatureSize(maxPages);
  const sheets = total / 4;
  const maxSheets = maxPages / 4;
  const count = Math.ceil(sheets / maxSheets);
  const base = Math.floor(sheets / count);
  const extra = sheets % count;
  return Array.from({ length: count }, (_, i) => (base + (i < extra ? 1 : 0)) * 4);
}

/**
 * Разобрать схему тетрадей, записанную человеком:
 * «16 16 16 16 12 12 12», «4×16 + 3×12», «4x16, 3x12», «16;16;12».
 */
export function parseSignatureSizes(text) {
  const tokens = String(text)
    .toLowerCase()
    .replace(/\s*[×х*x]\s*/g, 'x') // латинская x, «×», русская «х», «*» — и пробелы вокруг: «6 × 16»
    .split(/[\s,;+]+/)
    .filter(Boolean);
  if (tokens.length === 0) throw new Error('Схема тетрадей пустая.');
  const sizes = [];
  for (const t of tokens) {
    let m;
    if ((m = /^(\d+)x(\d+)$/.exec(t))) {
      const count = Number(m[1]);
      const size = Number(m[2]);
      assertSignatureSize(size);
      if (count < 1 || count > 200) throw new Error(`Странное число тетрадей: ${t}.`);
      for (let i = 0; i < count; i++) sizes.push(size);
    } else if (/^\d+$/.test(t)) {
      const size = Number(t);
      assertSignatureSize(size);
      sizes.push(size);
    } else {
      throw new Error(`Не понял часть схемы: «${t}». Пишите так: 16 16 12 или 4×16 + 3×12.`);
    }
  }
  return sizes;
}

/**
 * План книги из тетрадей (для шитья или клея).
 *   sizes    — размеры тетрадей; если не заданы — подбираются автоматически;
 *   maxPages — самая толстая тетрадь при автоподборе (по умолчанию 16 страниц = 4 листа);
 *   blanks   — куда ставить пустые страницы ('end' или 'beforeLast').
 */
export function planSignatures(pageCount, { sizes, maxPages = 16, blanks = 'end', thicknessWarning = true } = {}) {
  assertPageCount(pageCount);
  const list = sizes && sizes.length ? sizes.slice() : autoSignatureSizes(pageCount, maxPages);
  list.forEach(assertSignatureSize);
  const total = list.reduce((a, b) => a + b, 0);
  if (total < pageCount) {
    throw new Error(`В тетрадях ${total} страниц, а в книге ${pageCount} — не хватает ${pageCount - total}.`);
  }
  const map = pageMap(pageCount, total, blanks);
  const warnings = [];
  const extraSheets = Math.floor((total - padTo4(pageCount)) / 4);
  if (extraSheets > 0) {
    warnings.push(`В тетрадях на ${total - pageCount} страниц больше, чем в книге: ${extraSheets} лист(а) уйдут пустыми.`);
  }
  if (thicknessWarning && list.some((s) => s > 32)) {
    warnings.push('Тетрадь толще 8 листов (32 страниц) плохо сгибается — лучше разбить на тонкие.');
  }
  if (list.length > 1 && list[list.length - 1] === 4) {
    warnings.push('Последняя тетрадь — из одного листа: при шитье это слабое место.');
  }

  const signatures = [];
  let offset = 0;
  let sheetNo = 0;
  list.forEach((size, i) => {
    const sheets = signatureSheets(offset, size).map((sh, j) => ({
      number: ++sheetNo, // сквозной номер листа в файле
      inSignature: j + 1, // номер листа внутри тетради
      frontPos: sh.front, // позиции в книге
      backPos: sh.back,
      front: sh.front.map((pos) => map[pos - 1]), // страницы исходника (null — пустая)
      back: sh.back.map((pos) => map[pos - 1]),
    }));
    signatures.push({ number: i + 1, size, firstPos: offset + 1, lastPos: offset + size, sheets });
    offset += size;
  });

  return {
    kind: 'signatures',
    pageCount,
    totalPages: total,
    blankPages: total - pageCount,
    blanks,
    signatureSizes: list,
    signatures,
    sheetCount: sheetNo,
    warnings,
  };
}

/**
 * План брошюры на скобе: одна тетрадь на всю книжку, листы вложены друг в друга.
 */
export function planBooklet(pageCount, { blanks = 'end' } = {}) {
  const plan = planSignatures(pageCount, { sizes: [padTo4(pageCount)], blanks, thicknessWarning: false });
  plan.kind = 'booklet';
  if (plan.totalPages > 64) {
    plan.warnings.push('Брошюра толще 64 страниц (16 листов) плохо складывается и скрепляется скобой — лучше «Книга из тетрадей».');
  }
  return plan;
}

/** Стороны листов в порядке печати: лицо, оборот, лицо, оборот… */
export function sidesOf(plan) {
  const sides = [];
  for (const sig of plan.signatures) {
    for (const sh of sig.sheets) {
      sides.push({ sheet: sh.number, signature: sig.number, inSignature: sh.inSignature, face: 'front', pages: sh.front });
      sides.push({ sheet: sh.number, signature: sig.number, inSignature: sh.inSignature, face: 'back', pages: sh.back });
    }
  }
  return sides;
}

/** Таблица листов — как считают вручную в тетради: «Тетрадь 1 — 1 лист (лицо) — 16/1». */
export function formatSheetTable(plan) {
  const n = (p) => (p === null ? '—' : String(p));
  const lines = [];
  for (const sig of plan.signatures) {
    lines.push(`Тетрадь ${sig.number} (${sig.size} стр.)`);
    for (const sh of sig.sheets) {
      lines.push(`  ${sh.inSignature} лист (лицо)   — ${n(sh.front[0])}/${n(sh.front[1])}`);
      lines.push(`  ${sh.inSignature} лист (оборот) — ${n(sh.back[0])}/${n(sh.back[1])}`);
    }
  }
  return lines.join('\n');
}

/**
 * Разобрать схему, посчитанную человеком вручную: все пары вида «16/1» по порядку
 * (лицо, оборот, лицо, оборот…). Пустая страница — «—» (как в таблице сайта) или номер позиции.
 * Остальной текст («1 лист (лицо) —») пропускается; незаконченная запись («9/») — ошибка.
 */
export function parseSheetPairs(text) {
  const src = String(text);
  const pairs = [];
  const side = '(\\d+|[—–-])';
  const re = new RegExp(`${side}\\s*\\/\\s*${side}`, 'g');
  const val = (s) => (/^\d+$/.test(s) ? Number(s) : null);
  let m;
  while ((m = re.exec(src))) pairs.push([val(m[1]), val(m[2])]);
  // Что осталось после целых пар: номер с косой чертой без пары («9/», «/12») — незаконченная запись.
  // Обычные слова через черту («лицо/оборот») не мешают.
  const rest = src.replace(re, ' ');
  if (/\d\s*\/|\/\s*\d/.test(rest)) {
    throw new Error('В схеме есть незаконченная запись (например, «9/» без второй страницы) — допишите её.');
  }
  return pairs;
}

/**
 * Сверить схему человека с правильной: вернуть список расхождений
 * (пустой список — схема верная). Сравниваются позиции в книге.
 */
export function compareWithPlan(plan, pairs) {
  const expected = [];
  for (const sig of plan.signatures) {
    for (const sh of sig.sheets) {
      expected.push({ signature: sig.number, sheet: sh.inSignature, face: 'лицо', pair: sh.frontPos, pages: sh.front });
      expected.push({ signature: sig.number, sheet: sh.inSignature, face: 'оборот', pair: sh.backPos, pages: sh.back });
    }
  }
  // Пустую страницу можно записать номером позиции («8/1») или прочерком, как в таблице сайта («—/1»).
  const same = (got, pos, page) => got === pos || (got === null && page === null);
  const show = (v) => (v === null ? '—' : v);
  const problems = [];
  const len = Math.max(expected.length, pairs.length);
  for (let i = 0; i < len; i++) {
    const e = expected[i];
    const g = pairs[i];
    if (!e) {
      problems.push({ index: i + 1, kind: 'extra', text: `Лишняя запись ${show(g[0])}/${show(g[1])} — в книге столько сторон нет.` });
    } else if (!g) {
      problems.push({ index: i + 1, kind: 'missing', text: `Тетрадь ${e.signature}, ${e.sheet} лист (${e.face}): нет записи, должно быть ${e.pair[0]}/${e.pair[1]}.` });
    } else if (!same(g[0], e.pair[0], e.pages[0]) || !same(g[1], e.pair[1], e.pages[1])) {
      problems.push({
        index: i + 1,
        kind: 'mismatch',
        text: `Тетрадь ${e.signature}, ${e.sheet} лист (${e.face}): записано ${show(g[0])}/${show(g[1])}, должно быть ${e.pair[0]}/${e.pair[1]}.`,
      });
    }
  }
  return problems;
}

/**
 * Книжка из одного листа А4 на 8 страниц (как «зин»): лист альбомный,
 * 4 колонки × 2 ряда, верхний ряд печатается вверх ногами, печать с одной стороны.
 * Общепринятая раскладка:
 *   верхний ряд (вверх ногами): 5 4 3 2
 *   нижний ряд:                 6 7 8 1   (1 — обложка, 8 — задняя обложка)
 * Разрез — по горизонтальной середине листа между 2-й и 3-й колонками (от ¼ до ¾ ширины).
 */
export const MINIBOOK8_LAYOUT = Object.freeze([
  { position: 5, col: 0, row: 0, rotate: 180 },
  { position: 4, col: 1, row: 0, rotate: 180 },
  { position: 3, col: 2, row: 0, rotate: 180 },
  { position: 2, col: 3, row: 0, rotate: 180 },
  { position: 6, col: 0, row: 1, rotate: 0 },
  { position: 7, col: 1, row: 1, rotate: 0 },
  { position: 8, col: 2, row: 1, rotate: 0 },
  { position: 1, col: 3, row: 1, rotate: 0 },
]);

/**
 * План книжки из одного листа. Если страниц меньше 8 — недостающие пустые
 * (по умолчанию в конце, перед задней обложкой — если blanks = 'beforeLast').
 */
export function planMiniBook8(pageCount, { blanks = 'end' } = {}) {
  assertPageCount(pageCount);
  if (pageCount > 8) {
    throw new Error(`В книжку из одного листа помещается 8 страниц, а у вас ${pageCount}. Возьмите «Брошюру».`);
  }
  const map = pageMap(pageCount, 8, blanks);
  return {
    kind: 'minibook8',
    pageCount,
    totalPages: 8,
    blankPages: 8 - pageCount,
    blanks,
    cols: 4,
    rows: 2,
    cells: MINIBOOK8_LAYOUT.map((c) => ({ ...c, page: map[c.position - 1] })),
    cut: { y: 0.5, x1: 0.25, x2: 0.75 }, // доли ширины и высоты листа
    warnings: [],
  };
}

/** Плакат: белое поле листа (его не печатает принтер, по нему клеят) и запас картинки под стык, мм. */
export const POSTER = Object.freeze({ margin: 10, bleed: 3, maxSheets: 30 });

/**
 * Плакат из листов А4: в каких размерах можно напечатать картинку w×h (важны только пропорции).
 * Для каждого числа листов — самая крупная картинка; варианты, где листов больше, а картинка
 * почти не крупнее, не предлагаем. Всё в мм; x, y — отступ картинки от левого верхнего угла сетки.
 */
export function posterPlans(w, h) {
  if (!(w > 0 && h > 0)) throw new Error('Не получилось узнать размер картинки.');
  const best = new Map();
  for (const sheetMm of [[210, 297], [297, 210]]) {
    const cell = sheetMm.map((s) => s - 2 * POSTER.margin);
    for (let cols = 1; cols <= POSTER.maxSheets; cols++) {
      for (let rows = 1; cols * rows <= POSTER.maxSheets; rows++) {
        const n = cols * rows;
        if (n < 2) continue;
        const k = Math.min((cols * cell[0]) / w, (rows * cell[1]) / h);
        if (best.has(n) && best.get(n).w >= w * k * 0.999) continue;
        const [pw, ph] = [w * k, h * k];
        best.set(n, {
          kind: 'poster', cols, rows, sheetCount: n, sheetMm, cell, w: pw, h: ph,
          x: (cols * cell[0] - pw) / 2, y: (rows * cell[1] - ph) / 2,
        });
      }
    }
  }
  const plans = [];
  for (const p of [...best.values()].sort((a, b) => a.sheetCount - b.sheetCount)) {
    if (!plans.length || p.w > plans[plans.length - 1].w * 1.08) plans.push(p);
  }
  return plans;
}

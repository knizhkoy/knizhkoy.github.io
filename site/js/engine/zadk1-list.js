// Раскладка печатных листов А4 для 1 класса: задачи с рисунками и клетками, карточки, памятка и ответы.
import { shirina } from './shirina.js';
import { risunokPrimitives, shemaPrimitives } from './zadk1.js';
import { rectPath } from './zadk1-slova.js';

const OTV = '#b30062';
const VERH_MIN = 32;
const NIZ_MAX = 276;
const SHIR = 172;
const X0 = 18;

const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, c: '#222', ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = '#888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const box = (x, y, w, h, fill = 'none', stroke = '#222', lw = 0.35) => ({ d: rectPath(x, y, w, h), m: [0, 0, 1], fill, stroke, lw });

function perenos(t, w, size, zhirno = false) {
  const st = [''];
  for (const s of String(t).split(' ')) {
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, size, zhirno) * 1.08 > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
}

function abzac(out, t, x, y, w, size, o = {}) {
  const shag = o.shag ?? size * 1.28;
  for (const s of perenos(t, w, size, o.zhirno)) {
    out.push(T(s, x, y, size, { sleva: true, ...o }));
    y += shag;
  }
  return y;
}

function risovatSetku(out, x, y, cols, rows, cell = 5.5) {
  const w = cols * cell;
  const h = rows * cell;
  out.push(box(x, y, w, h, '#fff', '#9fb3c8', 0.25));
  for (let i = 1; i < cols; i++) out.push(lin(x + i * cell, y, x + i * cell, y + h, 0.16, '#b8cde0'));
  for (let j = 1; j < rows; j++) out.push(lin(x, y + j * cell, x + w, y + j * cell, 0.16, '#b8cde0'));
}

function shapka(out, nazv, pod) {
  const sz = shirina(nazv, 7.2, true) > 176 ? 5.6 : 7.2;
  out.push(T(nazv, 105, 18, sz, { zhirno: true }));
  if (pod) out.push(T(pod, 105, 25.5, 4.2, { c: '#444' }));
  out.push(lin(X0, 29, X0 + SHIR, 29, 0.35, '#ffd200'));
}

/**
 * Основной лист задач: 4 задачи на лист (если всего 6 – по 3), условие 6 мм.
 * На листе ответов помещается до 6 задач, условие 5,6 мм.
 * Возвращает массив листов (каждый лист – массив примитивов для vSvg / listyPdf).
 */
export function listyZadach(nazv, pod, zad, otvety = false) {
  const perPage = otvety ? 6 : (zad.length % 4 === 0 ? 4 : 3);
  const groups = [];
  for (let i = 0; i < zad.length; i += perPage) groups.push(zad.slice(i, i + perPage));
  if (!groups.length) groups.push([]);

  return groups.map((group, gIdx) => {
    const out = [];
    const zag = nazv + (otvety ? ': ответы' : '') + (groups.length > 1 ? `, лист ${gIdx + 1}` : '');
    const sub = otvety ? 'Проверь решение и ответ' : pod;
    shapka(out, zag, sub);

    const n = Math.max(1, group.length);
    const slotH = (NIZ_MAX - VERH_MIN - (otvety ? 0 : 3)) / n;

    group.forEach((z, idx) => {
      const num = gIdx * perPage + idx + 1;
      const top = VERH_MIN + idx * slotH;
      const sz = otvety ? 5.6 : 6.0;
      let y = top + sz * 0.8 + 1;
      y = abzac(out, `${num}. ${z.uslovie}`, X0, y, SHIR, sz, { zhirno: !otvety, shag: sz * 1.2 });

      if (otvety) {
        const solText = z.shagi.join('; ');
        y = abzac(out, `Решение: ${solText}`, X0 + 6, y, SHIR - 6, 4.6, { shag: 5.6 });
        abzac(out, `Ответ: ${z.otvetPolnyy}`, X0 + 6, y + 0.4, SHIR - 6, 4.8, { zhirno: true, c: OTV });
      } else {
        // Рисунок слева + схема из кружков справа
        const picH = perPage === 3 ? 22 : 16;
        const picY = y - 3;
        out.push(...risunokPrimitives(z.ris, X0, picY, 96, picH));
        out.push(...shemaPrimitives(z.shema, X0 + 102, picY + 1, 68, 15));
        // Клетки для решения занимают свободное место + строка ответа
        const gridY = picY + picH + 2;
        const rows = Math.max(2, Math.min(8, Math.floor((top + slotH - 3 - gridY) / 5.2)));
        risovatSetku(out, X0, gridY, 18, rows, 5.2);
        const otvX = X0 + 99;
        const otvY = gridY + rows * 5.2 - 2;
        out.push(T('Ответ:', otvX, otvY, 5.0, { sleva: true, zhirno: true }));
        out.push(lin(otvX + 18, otvY + 0.8, X0 + SHIR, otvY + 0.8, 0.3, '#444'));
      }
      if (idx < group.length - 1) out.push(lin(X0, top + slotH - 1.5, X0 + SHIR, top + slotH - 1.5, 0.2, '#ccc'));
    });

    // Подпись внизу
    out.push(T('Имя: _______________', X0, 281, 4.4, { sleva: true, c: '#666' }));
    out.push(T('Дата: ______________', X0 + 115, 281, 4.4, { sleva: true, c: '#666' }));
    return out;
  });
}

/**
 * Лист с 8 карточками для разрезания (2 столбца × 4 строки) и отдельный лист ответов.
 */
export function kartochkiList(zad, otvety = false) {
  const out = [];
  shapka(
    out,
    otvety ? 'Карточки для разрезания: ответы' : 'Карточки для разрезания',
    otvety ? 'Проверь решение каждой карточки' : 'Вырежи карточки по линии и реши каждую',
  );
  const x0 = 12;
  const gapX = 4;
  const gapY = 3;
  const cw = (186 - gapX) / 2; // 91 мм
  const verh = 32;
  const chH = (281 - verh - gapY * 3) / 4; // 60 мм

  zad.slice(0, 8).forEach((z, idx) => {
    const x = x0 + (idx % 2) * (cw + gapX);
    const y = verh + Math.floor(idx / 2) * (chH + gapY);
    out.push(box(x, y, cw, chH, '#fff', '#555', 0.3));
    let cy = abzac(out, `${idx + 1}. ${z.uslovie}`, x + 3, y + 7, cw - 6, 5.6, {
      zhirno: !otvety,
      shag: 6.5,
    });
    if (otvety) {
      cy = abzac(out, z.shagi.join('; '), x + 3, cy + 0.6, cw - 6, 4.6, { shag: 5.4 });
      abzac(out, `Ответ: ${z.otvetPolnyy}`, x + 3, cy + 0.8, cw - 6, 4.8, { zhirno: true, c: OTV });
    } else {
      const picY = cy - 3.5;
      out.push(...risunokPrimitives(z.ris, x + 3, picY, cw - 6, Math.min(13, y + chH - 9 - picY)));
      out.push(T('Ответ:', x + 3, y + chH - 3.5, 4.6, { sleva: true, zhirno: true }));
      out.push(lin(x + 21, y + chH - 2.8, x + cw - 4, y + chH - 2.8, 0.25, '#555'));
    }
  });
  return out;
}

/**
 * Лист «Придумай задачу по рисунку»: 4 рисунка + строки для условия, решения и ответа.
 */
export function pridumayList(zad, otvety = false) {
  const out = [];
  shapka(
    out,
    otvety ? 'Придумай задачу по рисунку: ответы' : 'Придумай задачу по рисунку',
    otvety ? 'Это образцы, твоя задача может быть другой' : 'Посмотри на рисунок, составь задачу и реши её',
  );
  const n = Math.min(4, zad.length);
  const slotH = (NIZ_MAX - VERH_MIN) / n;

  zad.slice(0, 4).forEach((z, idx) => {
    const top = VERH_MIN + idx * slotH;
    out.push(T(`${idx + 1}.`, X0, top + 7, 6.0, { sleva: true, zhirno: true }));
    out.push(...risunokPrimitives(z.ris, X0 + 9, top + 2, 96, 16));
    if (otvety) {
      let y = abzac(out, `Образец: ${z.uslovie}`, X0 + 8, top + 25, SHIR - 8, 5.6, { shag: 6.6 });
      y = abzac(out, `Решение: ${z.shagi.join('; ')}`, X0 + 8, y, SHIR - 8, 4.6, { shag: 5.6 });
      abzac(out, `Ответ: ${z.otvetPolnyy}`, X0 + 8, y + 0.4, SHIR - 8, 4.8, { zhirno: true, c: OTV });
    } else {
      const ly = top + 25;
      out.push(T('Условие и вопрос:', X0 + 8, ly, 4.6, { sleva: true, c: '#444' }));
      out.push(lin(X0 + 8, ly + 9, X0 + SHIR, ly + 9, 0.25, '#888'));
      out.push(lin(X0 + 8, ly + 18, X0 + SHIR, ly + 18, 0.25, '#888'));
      out.push(T('Решение:', X0 + 8, ly + 28, 4.8, { sleva: true, zhirno: true }));
      out.push(lin(X0 + 30, ly + 28.8, X0 + 108, ly + 28.8, 0.25, '#666'));
      out.push(T('Ответ:', X0 + 114, ly + 28, 4.8, { sleva: true, zhirno: true }));
      out.push(lin(X0 + 132, ly + 28.8, X0 + SHIR, ly + 28.8, 0.25, '#666'));
    }
    if (idx < n - 1) out.push(lin(X0, top + slotH - 1.5, X0 + SHIR, top + slotH - 1.5, 0.2, '#ccc'));
  });
  out.push(T('Имя: _______________', X0, 281, 4.4, { sleva: true, c: '#666' }));
  out.push(T('Дата: ______________', X0 + 115, 281, 4.4, { sleva: true, c: '#666' }));
  return out;
}

/**
 * Памятка А4 «Как решать задачи в 1 классе».
 */
export function pamyatkaList() {
  const out = [];
  shapka(out, 'Памятка: как решать задачи', 'Сохрани лист и заглядывай в него, когда решаешь');
  let y = 38;
  const bloki = [
    ['1. Четыре части задачи', [
      'Условие – что известно.',
      'Вопрос – что нужно найти.',
      'Решение – пример с действием.',
      'Ответ – число и слово.',
    ]],
    ['2. Какой знак выбрать?', [
      'Всего, вместе, стало, на … больше: ставь плюс (+).',
      'Осталось, убрали, съели, на … меньше: ставь минус (−).',
      'На сколько больше или меньше: из большего вычитай меньшее (−).',
      'Сколько было сначала: сложи то, что ушло, и то, что осталось (+).',
    ]],
    ['3. Как рисовать схему из кружков', [
      'Сложение: нарисуй первую часть и рядом вторую.',
      'Вычитание: нарисуй всё и зачеркни ту часть, которая ушла.',
      'Сравнение: нарисуй два ряда друг под другом.',
    ]],
  ];

  for (const [zag, stroki] of bloki) {
    out.push(T(zag, X0, y, 5.8, { sleva: true, zhirno: true, c: OTV }));
    y += 8.5;
    for (const s of stroki) {
      y = abzac(out, s, X0 + 4, y, SHIR - 4, 4.9, { shag: 6.8 });
      y += 1.5;
    }
    y += 6;
  }

  // Наглядные примеры схем
  out.push(T('4. Примеры схем', X0, y, 5.8, { sleva: true, zhirno: true, c: OTV }));
  y += 8;
  const prims = [
    ['Сложение: 3 + 2 = 5', { tip: 'summa', a: 3, b: 2 }],
    ['Вычитание: 5 − 2 = 3', { tip: 'ostatok', a: 5, b: 2 }],
    ['Сравнение: 5 − 3 = 2', { tip: 'sravnenie', a: 5, b: 3 }],
  ];
  for (const [lbl, sh] of prims) {
    out.push(box(X0, y, SHIR, 21, '#fffdf3', '#d8d2bf', 0.3));
    out.push(T(lbl, X0 + 5, y + 12.2, 5.0, { sleva: true, zhirno: true }));
    out.push(...shemaPrimitives(sh, X0 + 82, y + 3.5, 84, 14));
    y += 25;
  }
  out.push(T('Удачи в решении задач!', 105, 276, 4.8, { zhirno: true, c: '#555' }));
  return out;
}

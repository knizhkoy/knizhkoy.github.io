// Книжкой — календарь на год со своими фото: один лист на весь год или 12 листов, по месяцу на лист.
// Красным — выходные и праздники по производственному календарю России (пятидневка).

import { rgb, pushGraphicsState, popGraphicsState, rectangle, clip, endPath } from 'pdf-lib';
import { MM, createDocWithFont } from './compose.js';

export const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WEEK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

// Нерабочие праздники (ст. 112 ТК РФ), месяц-день.
const HOLIDAYS = ['01-01', '01-02', '01-03', '01-04', '01-05', '01-06', '01-07', '01-08', '02-23', '03-08', '05-01', '05-09', '06-12', '11-04'];
// Переносы выходных постановлением Правительства: off — дополнительные выходные, work — рабочие субботы.
// 2027 — постановление от 17.09.2026 № 1187: 2 янв → 5 ноя, 3 янв → 31 дек, 20 фев → 22 фев (суббота 20 фев — рабочая).
// shortcut: данные только на 2027 год — на следующий год дописать перенос из нового постановления.
const TRANSFERS = { 2027: { off: ['02-22', '11-05', '12-31'], work: ['02-20'] } };
export const YEARS = Object.keys(TRANSFERS).map(Number);

const key = (m, d) => `${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const weekday = (y, m, d) => (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7; // 0 — понедельник
const daysIn = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

/** Нерабочие дни года (месяц 0–11): выходные, праздники, переносы. */
export function daysOff(year) {
  const t = TRANSFERS[year] || { off: [], work: [] };
  const off = new Set(HOLIDAYS);
  // Праздник в субботу или воскресенье (кроме январских) — выходной переходит на следующий рабочий день.
  for (const h of HOLIDAYS.filter((k) => !k.startsWith('01-'))) {
    const [m, d] = h.split('-').map(Number);
    if (weekday(year, m - 1, d) < 5) continue;
    let day = new Date(Date.UTC(year, m - 1, d));
    do day = new Date(day.getTime() + 864e5);
    while ((day.getUTCDay() + 6) % 7 >= 5 || off.has(key(day.getUTCMonth(), day.getUTCDate())));
    off.add(key(day.getUTCMonth(), day.getUTCDate()));
  }
  t.off.forEach((k) => off.add(k));
  const out = new Set();
  for (let m = 0; m < 12; m++) {
    for (let d = 1; d <= daysIn(year, m); d++) {
      const k = key(m, d);
      if ((weekday(year, m, d) >= 5 && !t.work.includes(k)) || off.has(k)) out.add(k);
    }
  }
  return out;
}

/**
 * Норма рабочего времени при пятидневке (приказ Минздравсоцразвития № 588н): work, off — дни, short — дни короче на час,
 * hours(40) — часы за год, months — [рабочих, нерабочих, часов при 40-часовой неделе] по месяцам.
 */
export function yearNorm(year) {
  const off = daysOff(year);
  const t = TRANSFERS[year] || { off: [], work: [] };
  const months = [];
  const short = [];
  for (let m = 0; m < 12; m++) {
    const days = Array.from({ length: daysIn(year, m) }, (_, i) => key(m, i + 1));
    const worked = days.filter((k) => !off.has(k));
    // Короче на час: накануне праздника и рабочая суббота, которую поменяли на предпраздничный день.
    const cut = worked.filter((k) => {
      const next = new Date(Date.UTC(year, m, Number(k.slice(3)) + 1));
      return t.work.includes(k) || HOLIDAYS.includes(key(next.getUTCMonth(), next.getUTCDate()));
    });
    short.push(...cut);
    months.push([worked.length, days.length - worked.length, worked.length * 8 - cut.length]);
  }
  const work = months.reduce((a, b) => a + b[0], 0);
  return { months, short, work, off: off.size, hours: (week) => Math.round(((work * week) / 5 - short.length) * 10) / 10 };
}

/** Недели месяца:строки по 7 клеток, в клетке число или null. */
export function monthWeeks(year, m) {
  const cells = Array(weekday(year, m, 1)).fill(null);
  for (let d = 1; d <= daysIn(year, m); d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

const INK = rgb(0.07, 0.07, 0.07);
const RED = rgb(0.85, 0.1, 0.25);
const GREY = rgb(0.45, 0.45, 0.45);
const LINE = rgb(0.8, 0.8, 0.8);

/** Фото «заполнить»: обрезается по краям рамки, по центру. */
function drawPhoto(page, img, x, y, w, h) {
  const k = Math.max(w / img.width, h / img.height);
  page.pushOperators(pushGraphicsState(), rectangle(x, y, w, h), clip(), endPath());
  page.drawImage(img, { x: x + (w - img.width * k) / 2, y: y + (h - img.height * k) / 2, width: img.width * k, height: img.height * k });
  page.pushOperators(popGraphicsState());
}

function text(page, s, font, size, x, y, color = INK, align = 'left') {
  const w = font.widthOfTextAtSize(s, size);
  page.drawText(s, { x: align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y, size, font, color });
}

/** Маленький месяц для календаря на год: название, дни недели, числа. top — верх месяца (pt от низа листа). */
function smallMonth(page, f, year, m, off, x, top, w, h) {
  const col = w / 7;
  const lines = 8; // название, дни недели, до 6 недель
  const lh = h / lines;
  const size = Math.min(lh * 0.62, col * 0.48);
  text(page, MONTHS[m], f.bold, size * 1.2, x + col * 0.1, top - lh * 0.85);
  WEEK.forEach((d, i) => text(page, d, f.font, size * 0.8, x + col * (i + 0.5), top - lh * 1.8, i >= 5 ? RED : GREY, 'center'));
  monthWeeks(year, m).forEach((week, r) =>
    week.forEach((d, i) => d && text(page, String(d), f.font, size, x + col * (i + 0.5), top - lh * (r + 2.8), off.has(key(m, d)) ? RED : INK, 'center')),
  );
}

/**
 * Календарь в PDF (А4 книжный). kind: 'year' — один лист на год, 'months' — 12 листов.
 * photos — байты JPG; на год идёт первое фото, на месяцы — по очереди (12 фото — у каждого месяца своё).
 */
export async function makeCalendar({ fontBytes, boldBytes, year = 2027, kind = 'year', photos = [] }) {
  const { doc, font, bold } = await createDocWithFont(fontBytes, boldBytes);
  const f = { font, bold };
  doc.setTitle(`Календарь ${year}`);
  doc.setCreator('Книжкой');
  const imgs = [];
  for (const p of photos) imgs.push(await doc.embedJpg(p));
  const off = daysOff(year);
  const [W, H] = [210 * MM, 297 * MM];
  const m = 12 * MM;
  const inner = W - 2 * m;

  if (kind === 'year') {
    const page = doc.addPage([W, H]);
    let top = H - m;
    if (imgs[0]) {
      const ph = 92 * MM;
      drawPhoto(page, imgs[0], m, top - ph, inner, ph);
      top -= ph + 6 * MM;
    }
    const title = imgs[0] ? 30 : 54;
    text(page, String(year), bold, title, W / 2, top - title * 0.8, INK, 'center');
    top -= title + 4 * MM;
    const gap = 5 * MM;
    const cw = (inner - 2 * gap) / 3;
    const ch = (top - m) / 4;
    for (let i = 0; i < 12; i++) smallMonth(page, f, year, i, off, m + (i % 3) * (cw + gap), top - Math.floor(i / 3) * ch, cw, ch - 2 * MM);
    return doc.save();
  }

  for (let mo = 0; mo < 12; mo++) {
    const page = doc.addPage([W, H]);
    let top = H - m;
    const img = imgs.length ? imgs[mo % imgs.length] : null;
    if (img) {
      const ph = 135 * MM;
      drawPhoto(page, img, m, top - ph, inner, ph);
      top -= ph + 5 * MM;
    }
    text(page, MONTHS[mo], bold, 30, m, top - 26);
    text(page, String(year), font, 20, W - m, top - 24, GREY, 'right');
    top -= 40;
    const col = inner / 7;
    WEEK.forEach((d, i) => text(page, d, font, 11, m + col * (i + 0.5), top - 12, i >= 5 ? RED : GREY, 'center'));
    top -= 20;
    const weeks = monthWeeks(year, mo);
    const rh = (top - m) / weeks.length;
    weeks.forEach((week, r) =>
      week.forEach((d, i) => {
        const x = m + col * i;
        const y = top - rh * (r + 1);
        page.drawRectangle({ x, y, width: col, height: rh, borderColor: LINE, borderWidth: 0.6 });
        if (d) text(page, String(d), bold, Math.min(16, rh * 0.32), x + 2.2 * MM, y + rh - Math.min(16, rh * 0.32) - 1.8 * MM, off.has(key(mo, d)) ? RED : INK);
      }),
    );
  }
  return doc.save();
}

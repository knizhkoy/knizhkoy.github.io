// Ядро генератора рабочих листов для 5–7 классов.
import { MAT, ALG7, GEOM7, FIZ7, TIPY, mathCards, rngFrom, shuffled, nabratVidy } from './rlst57-mat.js';
import { DATA5 } from './rlst57-5.js';
import { DATA6 } from './rlst57-6.js';
import { DATA7 } from './rlst57-7.js';
import { shirina } from './shirina.js';

export { TIPY };
export const KLASSY = [5, 6, 7];
export const PREDMETY = {
  mat: 'Математика',
  alg: 'Алгебра',
  geom: 'Геометрия',
  fiz: 'Физика',
  rus: 'Русский язык',
  ist: 'История',
  bio: 'Биология',
  geo: 'География',
  eng: 'Английский язык',
};
export const PREDMETY_PO_KLASSU = {
  5: ['mat', 'rus', 'ist', 'bio', 'geo', 'eng'],
  6: ['mat', 'rus', 'ist', 'bio', 'geo', 'eng'],
  7: ['alg', 'geom', 'fiz', 'rus', 'ist', 'bio', 'geo', 'eng'],
};
export const BANK = { 5: DATA5, 6: DATA6, 7: DATA7 };
export const TRUDNOST = ['Проще', 'Как в классе', 'Труднее'];
export const PROC_SUBJ = new Set(['mat', 'alg', 'geom', 'fiz']);

const integer = (v, min, max) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max;
};

const safe = (s) => String(s ?? '')
  .replace(/[\u0000-\u001f\u007f]/g, ' ')
  .replace(/[<>&]/g, ' ')
  .replace(/\u2014/g, '–')
  .replace(/\s+/g, ' ');

export const ochistitImya = (s) => safe(s).slice(0, 30).trim();
export const ochistitKlass = (s) => safe(s).slice(0, 12).trim();

export function temy(klass, subject) {
  const g = Number(klass);
  if (!KLASSY.includes(g)) return [];
  if (!PREDMETY_PO_KLASSU[g].includes(subject)) return [];
  if (subject === 'mat') return MAT[g].map(([id, title]) => ({ id, title }));
  if (subject === 'alg') return ALG7.map(([id, title]) => ({ id, title }));
  if (subject === 'geom') return GEOM7.map(([id, title]) => ({ id, title }));
  if (subject === 'fiz') return FIZ7.map(([id, title]) => ({ id, title }));
  return (BANK[g][subject] || []).map((t) => ({ id: t.id, title: t.title, cards: t.cards }));
}

function bankCards(klass, subject, id, count, r) {
  const th = (BANK[klass][subject] || []).find((x) => x.id === id);
  if (!th) throw Error(`Тема не найдена: ${id}`);
  const want = nabratVidy(count, r);
  const byType = new Map();
  for (const c of th.cards) {
    if (!byType.has(c.type)) byType.set(c.type, []);
    byType.get(c.type).push(c);
  }
  const used = new Set();
  const out = [];
  for (const type of want) {
    const pool = shuffled(byType.get(type) || [], r).filter((x) => !used.has(x.prompt));
    const pick = pool[0] || shuffled(th.cards, r).find((x) => !used.has(x.prompt));
    if (pick) {
      used.add(pick.prompt);
      out.push({ ...pick, id: `${subject}-${id}-${out.length}` });
    }
  }
  while (out.length < count) {
    const pick = shuffled(th.cards, r).find((x) => !used.has(x.prompt));
    if (!pick) break;
    used.add(pick.prompt);
    out.push({ ...pick, id: `${subject}-${id}-${out.length}` });
  }
  return out;
}

export function sobrat(klass, subject, id, d = 1, count = 6, seed = 1, name = '', klassText = '') {
  const g = Number(klass);
  const cnt = Number(count);
  const sd = Math.max(1, Math.min(999999, Number(seed) || 1));
  const diff = integer(d, 1, 3) ? Number(d) : 1;
  if (!KLASSY.includes(g)) return { ok: false, error: 'Укажите класс: 5, 6 или 7.' };
  if (!PREDMETY_PO_KLASSU[g].includes(subject)) return { ok: false, error: 'Выберите предмет для этого класса.' };
  if (![4, 6, 8].includes(cnt)) return { ok: false, error: 'Выберите число заданий: 4, 6 или 8.' };
  const list = temy(g, subject);
  const topic = list.find((t) => t.id === id) || list[0];
  if (!topic) return { ok: false, error: 'Тема не найдена.' };
  const r = rngFrom(sd * 7919 + g * 131 + subject.charCodeAt(0) * 17 + diff * 31 + cnt * 7);
  const cards = PROC_SUBJ.has(subject)
    ? mathCards(g, subject, topic.id, diff, cnt, r)
    : bankCards(g, subject, topic.id, cnt, r);
  return {
    ok: true,
    klass: g,
    subject,
    id: topic.id,
    title: topic.title,
    d: diff,
    count: cards.length,
    seed: sd,
    name: ochistitImya(name),
    klassText: ochistitKlass(klassText),
    cards,
  };
}

export function smeshannyy(klass, count = 6, seed = 1, name = '', klassText = '') {
  const g = Number(klass);
  const cnt = [4, 6, 8].includes(Number(count)) ? Number(count) : 6;
  const sd = Math.max(1, Math.min(999999, Number(seed) || 1));
  if (!KLASSY.includes(g)) return { ok: false, error: 'Укажите класс: 5, 6 или 7.' };
  const r = rngFrom(sd * 6271 + g * 97);
  const subs = shuffled(PREDMETY_PO_KLASSU[g], r);
  const cards = [];
  const usedPrompt = new Set();
  for (let i = 0; i < cnt; i++) {
    const subj = subs[i % subs.length];
    const ts = temy(g, subj);
    const t = ts[Math.floor(r() * ts.length)];
    const one = sobrat(g, subj, t.id, 1 + (i % 2), 4, sd + i * 13);
    const pick = one.cards.find((c) => !usedPrompt.has(c.prompt)) || one.cards[0];
    if (pick) {
      usedPrompt.add(pick.prompt);
      cards.push({ ...pick, subjectLabel: PREDMETY[subj] });
    }
  }
  return {
    ok: true,
    klass: g,
    subject: 'mix',
    id: 'mix',
    title: 'по всем предметам',
    d: 2,
    count: cards.length,
    seed: sd,
    name: ochistitImya(name),
    klassText: ochistitKlass(klassText),
    cards,
  };
}

export function formatCard(card) {
  const out = {
    type: card.type,
    prompt: card.prompt,
    answer: card.answer,
    hint: card.hint,
    solution: card.solution,
    primery: card.primery || null,
    grid: card.grid || null,
    table: card.table || null,
    data: card.data || null,
  };

  // Разбор карточек банка для аккуратного печатного вида «Соедини»
  if (!out.grid && card.type === 'Соедини' && card.prompt.includes('|') && card.prompt.includes(':')) {
    const idx = card.prompt.indexOf(':');
    const head = card.prompt.slice(0, idx + 1).trim();
    const rest = card.prompt.slice(idx + 1).trim();
    const parts = rest.split('|');
    if (parts.length === 2) {
      // если внутри пунктов есть запятые, пункты разделяются точкой с запятой
      const punkty = (s) => s.split(s.includes(';') ? ';' : ',').map((x) => x.trim()).filter(Boolean);
      const left = punkty(parts[0]);
      const right = punkty(parts[1]);
      if (left.length >= 2 && right.length >= 2) {
        const n = Math.max(left.length, right.length);
        out.prompt = head.endsWith(':') ? head.slice(0, -1) + '.' : head;
        out.grid = Array.from({ length: n }, (_, i) => [left[i] || '', right[i] || '']);
      }
    }
  }

  // Разбор карточек банка для печатного вида «Таблица»
  if (!out.table && card.type === 'Таблица' && card.prompt.includes(':') && card.prompt.includes('|')) {
    const idx = card.prompt.indexOf(':');
    const rest = card.prompt.slice(idx + 1).trim();
    const segments = rest.split(';').map((s) => s.trim()).filter(Boolean);
    if (segments.length >= 2) {
      const firstColon = segments[0].indexOf(':');
      if (firstColon !== -1) {
        const headerPart = segments[0].slice(0, firstColon).trim();
        const firstRowPart = segments[0].slice(firstColon + 1).trim();
        const header = headerPart.split('|').map((s) => s.trim()).filter(Boolean);
        const rowsRaw = [firstRowPart, ...segments.slice(1)];
        const cols = Math.max(2, header.length);
        if (header.length === cols) {
          out.prompt = 'Заполни таблицу.';
          const rows = [header];
          for (const rr of rowsRaw) {
            const cells = rr.split('|').map((s) => s.trim());
            while (cells.length < cols) cells.push('');
            rows.push(cells.slice(0, cols));
          }
          if (rows.length >= 3) out.table = rows;
        }
      }
    }
  }

  return out;
}

const color = '#2b547e';
const OTV = '#b30062';
const X = 18;
const W = 172;
// формат части листа тот же, что читают list.js и list-pdf.js
const T = (t, x, y, size, zhirno = false, c = '#222222') => ({ t: String(t), x, y, size, sleva: true, zhirno, c });
const line = (x1, y1, x2, y2, lw = 0.28, c = '#666666') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw, fill: 'none' });
const box = (x, y, w, h, lw = 0.28, fill = 'none', stroke = '#555555') => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], stroke, lw, fill });

export function wrap(text, width, size, bold = false) {
  const out = [];
  let current = '';
  for (const word of String(text).trim().split(/[ \n\t]+/u).filter(Boolean)) {
    const cand = current ? current + ' ' + word : word;
    if (current && shirina(cand, size, bold) > width) {
      out.push(current);
      current = word;
    } else {
      current = cand;
    }
    if (shirina(current, size, bold) > width) {
      let part = '';
      for (const ch of current) {
        if (part && shirina(part + ch, size, bold) > width) {
          out.push(part);
          part = ch;
        } else {
          part += ch;
        }
      }
      current = part;
    }
  }
  if (current) out.push(current);
  return out;
}

function para(text, x, y, w, size, bold = false, c = '#222222') {
  const chunks = String(text).split(/\n/u).flatMap((s) => wrap(s, w, size, bold));
  const h = size * 1.38;
  return { chasti: chunks.map((s, i) => T(s, x, y + i * h, size, bold, c)), niz: y + chunks.length * h };
}

function blockSheet(card, n, size, isAnswer) {
  const c = formatCard(card);
  let y = 0;
  const out = [];
  if (isAnswer) {
    const a = para(`${n}. ${c.answer}`, X, y, W, size, true, OTV);
    out.push(...a.chasti);
    // ход решения под ответом: по нему проще разобрать ошибку
    const resh = para(c.solution, X + 5, a.niz, W - 5, Math.max(4.6, size - 0.3));
    out.push(...resh.chasti);
    return { chasti: out, height: resh.niz + 1.5 };
  }
  const q = para(`${n}. ${c.prompt}`, X, y, W, size, false);
  out.push(...q.chasti);
  y = q.niz + 1;

  if (c.primery) {
    const maxW = Math.max(...c.primery.map((s) => shirina(s + ' =', size) * 1.04));
    const stolb = maxW < 52 ? 2 : 1;
    const shag = W / stolb;
    const pol = Math.ceil(c.primery.length / stolb);
    c.primery.forEach((s, j) => {
      const col = Math.floor(j / pol);
      const row = j % pol;
      const x = X + 2 + col * shag;
      const yy = y + size * 0.6 + row * size * 1.9;
      const t = /=|\?|__|от /u.test(s) ? s : `${s} =`;
      out.push(T(t, x, yy, size));
      const lx = x + shirina(t, size) * 1.04 + 2;
      const rx = X + (col + 1) * shag - 6;
      if (rx - lx > 10) out.push(line(lx, yy + 1, rx, yy + 1));
    });
    y += pol * size * 1.9 + 1.5;
  } else if (c.grid) {
    const letters = ['А', 'Б', 'В', 'Г', 'Д'];
    for (let j = 0; j < c.grid.length; j++) {
      const row = c.grid[j];
      const a = row[0] ? para(`${j + 1}) ${row[0]}`, X + 2, y, 80, size) : { chasti: [], niz: y + size * 1.38 };
      const b = row[1] ? para(`${letters[j] || j + 1}) ${row[1]}`, X + 90, y, 80, size) : { chasti: [], niz: y + size * 1.38 };
      out.push(...a.chasti, ...b.chasti);
      y = Math.max(a.niz, b.niz) + 1.2;
    }
    const otvet = c.grid.map((_, j) => `${j + 1} – ___`).join(', ');
    out.push(T(`Ответ: ${otvet}`, X + 2, y + 1.2, Math.max(4.6, size - 0.3), false, '#555555'));
    y += size * 1.45;
  } else if (c.table) {
    const cols = c.table[0].length;
    const width = W / cols;
    let top = y;
    for (let j = 0; j < c.table.length; j++) {
      const row = c.table[j];
      const baseline = top + size + 1;
      const cells = row.map((s, k) => (s
        ? para(s, X + 2 + k * width, baseline, width - 4, Math.max(4.6, size - 0.2), j === 0)
        : { chasti: [], niz: baseline + size * 1.38 }));
      const bottom = Math.max(...cells.map((z) => z.niz - size * 0.35)) + 1.2;
      out.push(box(X, top, W, bottom - top, 0.22, j === 0 ? '#f2f7fb' : 'none', '#888888'));
      for (let k = 1; k < cols; k++) out.push(line(X + k * width, top, X + k * width, bottom, 0.22, '#999999'));
      for (const cell of cells) out.push(...cell.chasti);
      top = bottom;
    }
    y = top + 2.5;
  } else {
    const lines = c.type === 'Задача' ? 2 : 1;
    for (let j = 0; j < lines; j++) {
      out.push(line(X + 2, y + 4.5 + j * 7.6, X + W - 2, y + 4.5 + j * 7.6, 0.25, '#888888'));
    }
    y += 3 + lines * 7.6;
  }
  return { chasti: out, height: y + 1.5 };
}

function header(sheet, answer, pg, total) {
  const out = [];
  const size = 5.0;
  out.push(T((answer ? 'Ответы · ' : 'Рабочий лист · ') + sheet.klass + ' класс', X, 18, 7.0, true, color));
  if (sheet.seed) out.push(T(`№ ${sheet.seed}`, X + 136, 18, 5.2, true, color));
  const subj = sheet.subject === 'mix' ? 'Повторение' : PREDMETY[sheet.subject];
  const a = para(`${subj}: ${sheet.title}`, X, 27, W, size, true);
  out.push(...a.chasti);
  let y = a.niz + 2.5;
  if (!answer) {
    const n = para(`Имя: ${sheet.name || '____________________'}`, X, y, 108, size);
    out.push(...n.chasti);
    const k = para(`Класс: ${sheet.klassText || '________'}`, X + 114, y, 56, size);
    out.push(...k.chasti);
    y = Math.max(n.niz, k.niz) + 1.5;
  }
  if (total > 1) {
    out.push(T(`Лист ${pg} из ${total}`, X, y, size));
    y += size * 1.4;
  }
  out.push(line(X, y, X + W, y, 0.35, color));
  return { chasti: out, y: y + (answer ? 9 : 6) };
}

function razlozhit(sheet, answer, size) {
  const blocks = sheet.cards.map((c, i) => blockSheet(c, i + 1, size, answer));
  const limit = 269;
  const one = header(sheet, answer, 1, 1).y + blocks.reduce((z, b) => z + b.height + 2.5, 0) <= limit;
  const begin = header(sheet, answer, 1, one ? 1 : 2).y;
  const groups = [];
  let group = [];
  let used = begin;
  for (const b of blocks) {
    if (group.length && used + b.height + 2.5 > limit) {
      groups.push(group);
      group = [];
      used = begin;
    }
    group.push(b);
    used += b.height + 2.5;
  }
  if (group.length) groups.push(group);
  return groups.map((g, i) => {
    const h = header(sheet, answer, i + 1, groups.length);
    let y = h.y;
    const out = [...h.chasti];
    const usedH = g.reduce((a, b) => a + b.height, 0);
    const free = 267 - y - usedH;
    const gap = Math.min(answer ? 16 : 12, Math.max(2, free / Math.max(1, g.length)));
    for (const b of g) {
      out.push(...b.chasti.map((q) => (q.t ? { ...q, y: q.y + y } : { ...q, m: [q.m[0], q.m[1] + y, q.m[2]] })));
      y += b.height + gap;
    }
    out.push(T(answer ? 'Сверь свои ответы.' : 'Проверь свою работу.', X, 275, 4.8, true, color));
    return out;
  });
}

export function layoutList(sheet, answer = false) {
  if (!sheet?.ok || !Array.isArray(sheet.cards) || !sheet.cards.length) throw Error('Сначала соберите лист.');
  const melko = 4.6;
  for (let s = 5.4; s > melko; s -= 0.2) {
    const l = razlozhit(sheet, answer, Number(s.toFixed(1)));
    if (l.length === 1) return l;
  }
  return razlozhit(sheet, answer, melko);
}

export function plan(klass, weeks, subjects) {
  const g = Number(klass);
  const w = Number(weeks);
  const allowed = PREDMETY_PO_KLASSU[g] || [];
  const s = [...new Set(subjects || [])].filter((x) => allowed.includes(x));
  if (!KLASSY.includes(g) || !integer(w, 1, 8) || !s.length) {
    return { ok: false, error: 'Выберите хотя бы один предмет и от 1 до 8 недель.' };
  }
  const rows = Array.from({ length: w * 7 }, (_, i) => {
    const day = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][i % 7];
    if (i % 7 >= 5) {
      return { week: Math.floor(i / 7) + 1, day, subject: 'Отдых', title: 'по желанию – чтение или прогулка' };
    }
    const k = Math.floor(i / 7) * 5 + (i % 7);
    const sub = s[k % s.length];
    const ts = temy(g, sub);
    const t = ts[Math.floor(k / s.length) % ts.length];
    return { week: Math.floor(i / 7) + 1, day, subject: PREDMETY[sub], title: t.title };
  });
  return { ok: true, klass: g, weeks: w, rows };
}

export function layoutPlan(p) {
  if (!p?.ok) throw Error('Выберите предметы.');
  const pages = [];
  for (let i = 0; i < p.weeks; i++) {
    const out = [
      T(`Лист в день · ${p.klass} класс`, X, 18, 7.0, true, color),
      T(`Неделя ${i + 1} из ${p.weeks}`, X, 29, 5.6, true),
      line(X, 34, X + W, 34, 0.35, color),
    ];
    p.rows.slice(i * 7, i * 7 + 7).forEach((r, j) => {
      const y = 49 + j * 31;
      out.push(
        T(r.day, X, y, 5.2, true),
        ...para(`${r.subject}: ${r.title}`, X + 16, y, 138, 4.8).chasti,
        box(X + W - 11, y - 5, 9, 9, 0.3),
      );
      if (r.done) out.push(line(X + W - 9, y - 1, X + W - 7, y + 1, 0.6, color), line(X + W - 7, y + 1, X + W - 3, y - 3, 0.6, color));
    });
    out.push(T('Отмечай выполненный лист галочкой.', X, 274, 4.8, true, color));
    pages.push(out);
  }
  return pages;
}

// Готовые печатные листы А4 для страниц «Словарные слова, 2, 3 и 4 класс».
// Кегль на листах не мельче 4,6, текст и поля не ниже 282 мм.
import {
  KLASSY,
  klassSlova,
  oshibkiSlova,
  peremeshat,
  poAlfavitu,
  skl,
  slovaChetverti,
  stroitKrossvord,
  zadanieOshibka,
} from '../../site/js/engine/slvkl.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { abzac, levo, liniya, listy, OTV, pole, razbit, T, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const TUSH = '#222222';
const ok = (v) => Number(v.toFixed(2));
const PROPUSK = 0.8;
const MIN = 4.6;
const SLOV = (n) => `${n} ${skl(n, 'слово', 'слова', 'слов')}`;
const dva = (f) => listy(() => f(false), () => f(true));

/** Заголовок: подзаголовок тем же кеглем, что и остальной мелкий текст. */
const zag = (t, pod) => [...zagolovok(t), T(pod, 105, 25.5, MIN, { c: '#444444' })];
const imyaData = () => [
  levo('Имя:', 12, 34, MIN), liniya(24, 34.8, 120, 34.8, 0.25, '#666666'),
  levo('Дата:', 130, 34, MIN), liniya(144, 34.8, 198, 34.8, 0.25, '#666666'),
];
const vnizu = (tekst) => [pole(12, 270, 186, 11, '#fffdf3', 0.3), levo(tekst, 16, 277.2, MIN)];
const nomerSlova = (i, x, y) => levo(`${i}.`, x, y, MIN, { c: '#666666' });

/** Отрисовка одного слова с выделенными трудными буквами или пропусками. */
function risSlovo(q, x, y, size, vid = 'trudnye', c = TUSH) {
  const out = [];
  let kx = x;
  let kusok = '';
  let nachalo = x;
  let cvet = c;
  const sbros = () => {
    if (kusok.trim()) out.push(levo(kusok, ok(nachalo), ok(y), size, { zhirno: true, c: cvet }));
    kusok = '';
  };
  [...q.s].forEach((b, i) => {
    const trud = q.t.includes(i);
    if (b === ' ') { sbros(); kx += shirina(b, size, true); return; }
    if (vid === 'propuski' && trud) {
      sbros();
      const w = size * PROPUSK;
      out.push(liniya(ok(kx + w * 0.1), ok(y + size * 0.08), ok(kx + w * 0.9), ok(y + size * 0.08), 0.35, '#555555'));
      kx += w;
      nachalo = kx;
      return;
    }
    const nuzhen = vid === 'trudnye' && trud ? OTV : c;
    if (nuzhen !== cvet || !kusok) { sbros(); nachalo = kx; cvet = nuzhen; }
    kusok += b;
    const w = shirina(b, size, true);
    if (vid === 'trudnye' && i === q.u && b.toLowerCase() !== 'ё') {
      const cx = kx + w / 2;
      const v = b === b.toUpperCase() && b !== b.toLowerCase() ? 0.78 : 0.6;
      out.push({ d: `M${ok(cx - size * 0.04)} ${ok(y - size * v)}L${ok(cx + size * 0.1)} ${ok(y - size * (v + 0.14))}`, m: [0, 0, 1], stroke: TUSH, lw: ok(size * 0.05) });
    }
    kx += w;
  });
  sbros();
  return out;
}

const shirinaSlova = (q, size, propuski = false) =>
  [...q.s].reduce((w, b, i) => w + (propuski && q.t.includes(i) ? size * PROPUSK : shirina(b, size, true)), 0);

/** Кегль слова для поля шириной maxW; мельче MIN не уменьшаем – это ошибка вёрстки. */
const vPole = (q, size, maxW, propuski = false) => {
  const sw = shirinaSlova(q, size, propuski);
  const est = sw > maxW ? ok((size * maxW) / sw) : size;
  if (est < MIN) throw new Error(`слово «${q.s}» не помещается кеглем ${MIN}`);
  return est;
};

/** Полный список по алфавиту, три столбца. */
function listSpisokAlf(k) {
  const slova = poAlfavitu(klassSlova(k));
  const out = zag(`Словарные слова, ${k} класс: алфавит`, 'Трудные буквы выделены цветом, ударения расставлены');
  const ryadov = Math.ceil(slova.length / 3);
  const shag = Math.min(10.6, 230 / (ryadov - 1));
  slova.forEach((q, i) => {
    const x = 12 + Math.floor(i / ryadov) * 63;
    const y = 36 + (i % ryadov) * shag;
    out.push(nomerSlova(i + 1, x, y));
    out.push(...risSlovo(q, x + 9, y, vPole(q, shag > 9 ? 5.4 : 4.9, 52), 'trudnye'));
  });
  out.push(...vnizu(`В списке ${SLOV(slova.length)}. Читай вслух по слогам так, как пишется.`));
  return out;
}

/** Список по четвертям (по две четверти на лист). */
function listSpisokChetvert(k, chA, chB) {
  const out = zag(`Словарные слова, ${k} класс: ${chA}–${chB} четверть`, 'Учи по 5–6 слов в неделю');
  const chasti = [chA, chB].map((ch) => [ch, slovaChetverti(k, ch)]);
  const vsegoRyadov = chasti.reduce((n, [, s]) => n + Math.ceil(s.length / 2), 0);
  const shag = Math.min(10.4, 196 / vsegoRyadov);
  let y = 36;
  for (const [ch, slova] of chasti) {
    out.push(pole(12, y - 5, 186, 8.5, '#ffe27a', 0.3));
    out.push(levo(`${ch} четверть: ${SLOV(slova.length)}`, 16, y + 1, 4.8, { zhirno: true }));
    y += 11;
    const ryadov = Math.ceil(slova.length / 2);
    slova.forEach((q, i) => {
      const x = 14 + Math.floor(i / ryadov) * 92;
      const yy = y + (i % ryadov) * shag;
      out.push(nomerSlova(i + 1, x, yy));
      out.push(...risSlovo(q, x + 9, yy, vPole(q, 5.2, 78), 'trudnye'));
    });
    y += ryadov * shag + 9;
  }
  out.push(...vnizu('Отметь галочкой слова, которые получается написать без ошибок.'));
  return out;
}

/** Карточки для разрезания: 3 × 8 на листе, оборот зеркален по столбцам. */
function listKartochki(k, nomer, oborot = false) {
  const slova = klassSlova(k).slice(nomer * 24, nomer * 24 + 24);
  const [w, h, x0, y0] = [62, 29.5, 12, 32];
  const out = zag(
    `Карточки, ${k} класс, набор ${nomer + 1}: ${oborot ? 'оборот' : 'лицо'}`,
    oborot ? 'Слово с пропуском. Печатай с двух сторон' : 'Слово и подсказка. Разрежь по линиям'
  );
  for (let i = 0; i <= 3; i++) out.push(liniya(x0 + i * w, y0, x0 + i * w, y0 + h * 8, 0.25, '#999999'));
  for (let j = 0; j <= 8; j++) out.push(liniya(x0, y0 + j * h, x0 + 3 * w, y0 + j * h, 0.25, '#999999'));
  slova.forEach((q, i) => {
    const col = oborot ? 2 - (i % 3) : i % 3;
    const cx = x0 + col * w;
    const cy = y0 + Math.floor(i / 3) * h;
    const sz = vPole(q, 6.2, w - 8, oborot);
    out.push(...risSlovo(q, ok(cx + (w - shirinaSlova(q, sz, oborot)) / 2), cy + (oborot ? 15 : 9), sz, oborot ? 'propuski' : 'trudnye'));
    if (oborot) {
      out.push(T(`${k} класс`, cx + w / 2, cy + 24, MIN, { c: '#777777' }));
    } else {
      const stroki = razbit(q.p, w - 6, MIN);
      if (stroki.length > 3) throw new Error(`подсказка не помещается на карточке: ${q.s}`);
      stroki.forEach((s, j) => out.push(levo(s, ok(cx + (w - shirina(s, MIN, false)) / 2), cy + 16 + j * 5, MIN, { c: '#444444' })));
    }
  });
  out.push(levo('Переворот при двусторонней печати – по длинному краю.', 12, 277, MIN, { c: '#555555' }));
  return out;
}

/** Прописать слова: 20 слов на лист, образец и две строки. */
function listPropisat(k, chast) {
  const slova = poAlfavitu(klassSlova(k)).slice(chast * 20, chast * 20 + 20);
  const out = zag(`Пропиши слова, ${k} класс (лист ${chast + 1})`, 'Прочитай по слогам, закрой образец и напиши слово два раза');
  out.push(...imyaData());
  slova.forEach((q, i) => {
    const y = 46 + i * 11.4;
    out.push(nomerSlova(chast * 20 + i + 1, 12, y));
    out.push(...risSlovo(q, 22, y, vPole(q, 5.2, 50), 'trudnye'));
    out.push(liniya(74, y + 0.9, 132, y + 0.9, 0.25, '#888888'));
    out.push(liniya(138, y + 0.9, 198, y + 0.9, 0.25, '#888888'));
  });
  out.push(...vnizu('Подчеркни трудную букву в каждом написанном слове.'));
  return out;
}

/** Вставь буквы по четвертям и лист ответов. */
function listVstavit(k, ch, otvety = false) {
  const slova = slovaChetverti(k, ch);
  const out = zag(
    `Вставь буквы, ${k} класс, ${ch} четверть${otvety ? ': ответы' : ''}`,
    otvety ? 'Проверь себя: трудные буквы выделены цветом' : 'Вставь буквы, потом напиши слово целиком рядом'
  );
  if (!otvety) out.push(...imyaData());
  const ryadov = Math.ceil(slova.length / 2);
  const shag = Math.min(18, 204 / (ryadov - 1));
  slova.forEach((q, i) => {
    const x = 12 + Math.floor(i / ryadov) * 95;
    const y = 47 + (i % ryadov) * shag;
    out.push(nomerSlova(i + 1, x, y));
    out.push(...risSlovo(q, x + 9, y, vPole(q, 5.4, 46, !otvety), otvety ? 'trudnye' : 'propuski'));
    if (!otvety) out.push(liniya(x + 56, y + 0.9, x + 91, y + 0.9, 0.25, '#888888'));
  });
  out.push(...vnizu(otvety ? 'Выпиши слова с ошибками и напиши каждое три раза.' : 'Не получается вспомнить букву? Пропусти и вернись позже.'));
  return out;
}

/** Словарный диктант: бланк ученика и лист для того, кто диктует. */
function listDiktant(k, chA, chB, vzroslomu = false) {
  // По десять слов из каждой четверти, вперемешку, чтобы порядок нельзя было угадать по алфавиту.
  const slova = peremeshat([chA, chB].flatMap((ch) => peremeshat(slovaChetverti(k, ch), k * 10 + ch).slice(0, 10)), k * 100 + chA);
  if (!vzroslomu) {
    const out = zag(`Словарный диктант, ${k} класс (${chA}–${chB} четверть)`, 'Слушай слово и записывай. В конце проверь себя');
    out.push(...imyaData());
    for (let i = 0; i < 20; i++) {
      const x = 12 + Math.floor(i / 10) * 95;
      const y = 50 + (i % 10) * 14.5;
      out.push(nomerSlova(i + 1, x, y), liniya(x + 9, y + 1, x + 89, y + 1, 0.25, '#777777'));
    }
    out.push(
      pole(12, 193, 186, 16, '#fff3c9', 0.3),
      levo('Верно:', 16, 203, MIN, { zhirno: true }), liniya(34, 203.8, 68, 203.8, 0.25, '#555555'),
      levo('Ошибок:', 76, 203, MIN, { zhirno: true }), liniya(98, 203.8, 132, 203.8, 0.25, '#555555'),
      levo('Отметка:', 140, 203, MIN, { zhirno: true }), liniya(164, 203.8, 194, 203.8, 0.25, '#555555'),
      levo('Работа над ошибками (напиши слово три раза):', 12, 221, MIN, { zhirno: true })
    );
    for (let i = 0; i < 5; i++) out.push(liniya(12, 234 + i * 10, 198, 234 + i * 10, 0.22, '#888888'));
    out.push(levo('Подчеркни трудную букву в каждом исправленном слове.', 12, 281, MIN, { c: '#555555' }));
    return out;
  }
  const out = zag(`Диктант, ${k} класс, ${chA}–${chB} четверть: текст`, 'Прочитайте слово, потом предложение и слово ещё раз');
  slova.forEach((q, i) => {
    const y = 37 + i * 11.8;
    out.push(nomerSlova(i + 1, 12, y));
    out.push(...risSlovo(q, 21, y, vPole(q, 5, 45), 'trudnye'));
    const a = abzac(q.f, 69, y, 129, MIN, { shag: 5.2, c: '#333333' });
    if (a.chasti.length > 2) throw new Error(`длинное предложение: ${q.s}`);
    out.push(...a.chasti);
  });
  out.push(levo('Без ошибок – «5», 1–2 – «4», 3–4 – «3», 5 и больше – «2».', 12, 280, MIN, { c: '#444444' }));
  return out;
}

/** Найди ошибку: 12 рядов по четыре слова, в каждом одна ошибка. */
function listNaydiOshibki(k, otvety = false) {
  const pool = klassSlova(k);
  const slova = peremeshat(pool.filter((q) => oshibkiSlova(q).length), k * 31).slice(0, 12);
  const out = zag(
    `Найди ошибки, ${k} класс${otvety ? ': ответы' : ''}`,
    otvety ? 'Слово с ошибкой и его верная запись' : 'В каждом ряду одно слово с ошибкой. Напиши его верно'
  );
  if (!otvety) out.push(...imyaData());
  slova.forEach((q, i) => {
    const z = zadanieOshibka(q, pool, k * 100 + i * 17 + 5);
    const y = 45 + i * 18.6;
    out.push(nomerSlova(i + 1, 12, y));
    z.varianty.forEach((w, j) => {
      const t = `${'АБВГ'[j]}) ${w}`;
      if (shirina(t, MIN, false) > 45) throw new Error(`не помещается в ряд: ${w}`);
      out.push(levo(t, 21 + j * 45, y, MIN));
    });
    if (otvety) {
      const t = `Ответ: ${'АБВГ'[z.verno]}) ${z.wrong}, а верно:`;
      out.push(levo(t, 21, y + 7.5, MIN, { zhirno: true, c: OTV }));
      out.push(...risSlovo(q, ok(23 + shirina(t, MIN, true)), y + 7.5, 5, 'trudnye'));
    } else {
      out.push(liniya(21, y + 8.5, 196, y + 8.5, 0.22, '#888888'));
    }
  });
  out.push(...vnizu(otvety ? 'Сравни свои исправления с выделенными буквами.' : 'Подчеркни исправленную букву в каждом верном слове.'));
  return out;
}

/** Кроссворд из слов первой четверти и лист ответов. */
function listKrossvord(k, otvety = false) {
  const kr = stroitKrossvord(slovaChetverti(k, 1), 8);
  const out = zag(
    `Кроссворд, ${k} класс${otvety ? ': ответы' : ''}`,
    otvety ? 'Проверь каждую букву в сетке' : 'Отгадай словарные слова по значению и впиши в клетки'
  );
  if (!otvety) out.push(...imyaData());
  const kletki = [];
  for (let r = 0; r < kr.size; r++) for (let c = 0; c < kr.size; c++) if (kr.grid[r][c]) kletki.push([r, c]);
  const rMin = Math.min(...kletki.map((q) => q[0]));
  const rMax = Math.max(...kletki.map((q) => q[0]));
  const cMin = Math.min(...kletki.map((q) => q[1]));
  const cMax = Math.max(...kletki.map((q) => q[1]));
  const cell = Math.min(10.5, 130 / (rMax - rMin + 1));
  const gx = (210 - (cMax - cMin + 1) * cell) / 2;
  const gy = 40;
  const xy = (r, c) => [ok(gx + (c - cMin) * cell), ok(gy + (r - rMin) * cell)];
  for (const [r, c] of kletki) {
    const [x, y] = xy(r, c);
    out.push(pole(x, y, ok(cell), ok(cell), '#ffffff', 0.35));
    if (otvety) out.push(T(kr.grid[r][c], ok(x + cell * 0.57), ok(y + cell * 0.8), 5.4, { c: OTV }));
  }
  for (const p of kr.slova) {
    const [x, y] = xy(p.r, p.c);
    out.push(levo(String(p.n), ok(x + 0.6), ok(y + 3.8), MIN, { c: '#333333' }));
  }
  let y = gy + (rMax - rMin + 1) * cell + 10;
  const gruppa = (title, items) => {
    out.push(levo(title, 12, ok(y), 4.8, { zhirno: true, c: OTV }));
    y += 6.5;
    for (const p of items) {
      const a = abzac(otvety ? `${p.n}. ${p.slovo.s}` : `${p.n}. ${p.slovo.z}`, 14, ok(y), 182, MIN, { shag: 5.4 });
      out.push(...a.chasti);
      y = a.niz + 0.8;
    }
    y += 2;
  };
  gruppa('По горизонтали:', kr.slova.filter((p) => p.dir === 'h'));
  gruppa('По вертикали:', kr.slova.filter((p) => p.dir === 'v'));
  if (y > 270) throw new Error(`кроссворд ${k}: задания не помещаются`);
  out.push(...vnizu('В каждой клетке одна буква. Следи за пересечениями!'));
  return out;
}

const ikonka = (podpis) =>
  `<rect x="20" y="18" width="80" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><line x1="60" y1="18" x2="60" y2="76" stroke="#222" stroke-width="1.2"/><line x1="20" y1="47" x2="100" y2="47" stroke="#222" stroke-width="1.2"/><text x="60" y="38" font-size="11" font-weight="700" text-anchor="middle" fill="#222">А–Я</text><text x="60" y="66" font-size="10" font-weight="700" text-anchor="middle" fill="#b30062">${podpis}</text>`;

function sobratListy(k) {
  const n = klassSlova(k).length;
  const kartochki = Array.from({ length: Math.ceil(n / 24) }, (_, i) => ({
    id: `kartochki-${i + 1}`,
    n: `Карточки для разрезания ${k} класс, набор ${i + 1}`,
    alt: `двусторонние карточки ${k} класса, слова ${i * 24 + 1}–${Math.min(n, i * 24 + 24)}`,
    t: `Карточки: набор ${i + 1}`,
    listy: dva((o) => listKartochki(k, i, o)),
  }));
  const vstavit = [1, 2, 3, 4].map((ch) => ({
    id: `vstavit-${ch}`,
    n: `Вставь буквы ${k} класс: ${ch} четверть`,
    alt: `слова ${ch} четверти с пропусками и ответы`,
    t: `Вставь буквы: ${ch} четверть`,
    listy: dva((o) => listVstavit(k, ch, o)),
  }));
  return [
    { id: 'spisok-alf', n: `Полный список словарных слов, ${k} класс`, alt: `все словарные слова ${k} класса по алфавиту с ударениями`, t: 'Список по алфавиту', listy: listy(() => listSpisokAlf(k)) },
    { id: 'spisok-ch12', n: `Словарные слова ${k} класса: 1–2 четверть`, alt: `слова ${k} класса на первую и вторую четверть`, t: '1 и 2 четверть', listy: listy(() => listSpisokChetvert(k, 1, 2)) },
    { id: 'spisok-ch34', n: `Словарные слова ${k} класса: 3–4 четверть`, alt: `слова ${k} класса на третью и четвёртую четверть`, t: '3 и 4 четверть', listy: listy(() => listSpisokChetvert(k, 3, 4)) },
    ...kartochki,
    { id: 'propisat-1', n: `Прописать словарные слова ${k} класс, лист 1`, alt: `двадцать слов ${k} класса с линиями для письма`, t: 'Прописать слова: лист 1', listy: listy(() => listPropisat(k, 0)) },
    { id: 'propisat-2', n: `Прописать словарные слова ${k} класс, лист 2`, alt: `следующие двадцать слов ${k} класса с линиями для письма`, t: 'Прописать слова: лист 2', listy: listy(() => listPropisat(k, 1)) },
    ...vstavit,
    { id: 'diktant-12', n: `Словарный диктант ${k} класс: 1–2 четверть`, alt: 'бланк диктанта и текст для чтения за 1 и 2 четверть', t: 'Диктант: 1–2 четверть', listy: dva((o) => listDiktant(k, 1, 2, o)) },
    { id: 'diktant-34', n: `Словарный диктант ${k} класс: 3–4 четверть`, alt: 'бланк диктанта и текст для чтения за 3 и 4 четверть', t: 'Диктант: 3–4 четверть', listy: dva((o) => listDiktant(k, 3, 4, o)) },
    { id: 'naydi-oshibki', n: `Найди ошибки в словарных словах, ${k} класс`, alt: 'двенадцать рядов с ошибками и лист ответов', t: 'Найди ошибки', listy: dva((o) => listNaydiOshibki(k, o)) },
    { id: 'krossvord', n: `Кроссворд по словарным словам, ${k} класс`, alt: 'кроссворд из слов первой четверти с ответами', t: 'Кроссворд с ответами', listy: dva((o) => listKrossvord(k, o)) },
  ];
}

export const NABORY = Object.fromEntries(
  KLASSY.map((k) => {
    const L = sobratListy(k);
    return [
      `slvkl${k}`,
      nabor(
        `slovarnye-slova-${k}-klass`,
        L,
        [0, 3, L.length - 1, k === 2 ? '#1d7a37' : k === 3 ? '#2a5db0' : '#b30062'],
        ['Словарные слова', `${k} класс`, ikonka(`${k} класс`)]
      ),
    ];
  })
);

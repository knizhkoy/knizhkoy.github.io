// Листы А4 для страницы «Математические ребусы»: 2×3 карточки по 6 заданий на лист.
// Работает одинаково на экране (vSvg) и в PDF (list-pdf.js). Адрес сайта внизу добавляет общий сборщик.
import { naborRebusov, SLOVA_REBUSY, sostavitRebus } from './matrebus.js';
import { shirina } from './shirina.js';

export const W = 210;
export const H = 297;
const TUSH = '#222222';
const KR = '#c2185b';
const SER = '#666666';
const RAM = '#b8b3a6';
const FON = '#faf8f2';

const zhir = (t, x, y, size, c = TUSH) => ({ t: String(t), x, y, size, c });
const sleva = (t, x, y, size, c = TUSH, zhirno = false) => ({ t: String(t), x, y, size, c, sleva: true, zhirno });
const vlez = (t, size, maxW, bold = true) => {
  const s = String(t);
  const w = shirina(s, size, bold);
  return w > maxW ? Math.max(4.4, (size * maxW) / w) : size;
};
const rect = (x, y, w, h, fill = '#ffffff', stroke = RAM, lw = 0.35) => ({
  d: `M0 0H${w}V${h}H0Z`,
  m: [x, y, 1],
  fill,
  stroke,
  lw,
});
const lin = (d, stroke = TUSH, lw = 0.45) => ({ d, m: [0, 0, 1], stroke, lw });

// Простые SVG-фигуры для листа А4 (в координатах [0..10] × [0..10])
function figuraPath(id, cx, cy, r, cvetno = true) {
  const fill = (hex) => (cvetno ? hex : '#e8e8e8');
  if (id === 'krug') {
    const k = r * 0.9;
    return { d: `M${cx - k} ${cy}A${k} ${k} 0 1 0 ${cx + k} ${cy}A${k} ${k} 0 1 0 ${cx - k} ${cy}Z`, m: [0, 0, 1], fill: fill('#e53935'), stroke: TUSH, lw: 0.35 };
  }
  if (id === 'kvadrat') {
    const k = r * 0.85;
    return rect(cx - k, cy - k, k * 2, k * 2, fill('#1e88e5'), TUSH, 0.35);
  }
  if (id === 'treug') {
    return { d: `M${cx} ${cy - r}L${cx + r} ${cy + r * 0.85}L${cx - r} ${cy + r * 0.85}Z`, m: [0, 0, 1], fill: fill('#43a047'), stroke: TUSH, lw: 0.35 };
  }
  if (id === 'romb') {
    return { d: `M${cx} ${cy - r}L${cx + r} ${cy}L${cx} ${cy + r}L${cx - r} ${cy}Z`, m: [0, 0, 1], fill: fill('#fb8c00'), stroke: TUSH, lw: 0.35 };
  }
  // звезда (пятиконечная)
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.44;
    pts.push(`${(cx + rad * Math.cos(ang)).toFixed(2)} ${(cy + rad * Math.sin(ang)).toFixed(2)}`);
  }
  return { d: `M${pts.join('L')}Z`, m: [0, 0, 1], fill: fill('#fdd835'), stroke: TUSH, lw: 0.35 };
}

function drawSlova(p, r, x, y, w, h, otvet) {
  const lhs = otvet ? r.chisla.slice(0, -1).map(String) : r.slova.slice(0, -1);
  const rhs = String(otvet ? r.chisla.at(-1) : r.slova.at(-1));
  const maxLen = Math.max(...lhs.map((s) => s.length), rhs.length);
  const cellW = Math.min(8.5, (w - 20) / maxLen);
  const rightX = x + w / 2 + (maxLen * cellW) / 2;
  const startY = y + (lhs.length === 2 ? 22 : 18);
  const stepY = lhs.length === 2 ? 10 : 8.5;
  const fontSize = Math.min(7.2, cellW * 0.92);

  lhs.forEach((word, row) => {
    const ry = startY + row * stepY;
    if (row > 0) p.push(zhir(r.op, rightX - maxLen * cellW - 5, ry, fontSize * 0.9, TUSH));
    [...word].forEach((ch, idx) => {
      const colFromRight = word.length - 1 - idx;
      p.push(zhir(ch, rightX - colFromRight * cellW - cellW / 2, ry, fontSize, otvet ? KR : TUSH));
    });
  });
  const lineY = startY + (lhs.length - 1) * stepY + 3.5;
  p.push(lin(`M${rightX - maxLen * cellW - 7} ${lineY}H${rightX}`, TUSH, 0.5));
  [...rhs].forEach((ch, idx) => {
    const colFromRight = rhs.length - 1 - idx;
    p.push(zhir(ch, rightX - colFromRight * cellW - cellW / 2, lineY + 8.5, fontSize, otvet ? KR : TUSH));
  });

  if (otvet) {
    const map = r.bukvy.map((b) => `${b}=${r.reshenie[b]}`).join('; ');
    p.push(zhir(map, x + w / 2, y + h - 8, vlez(map, 4.6, w - 8), KR));
  } else {
    const note = 'Запиши пример числами:';
    p.push(zhir(note, x + w / 2, y + h - 14, 4.4, SER));
    p.push(lin(`M${x + 10} ${y + h - 7}H${x + w - 10}`, RAM, 0.4));
  }
}

function drawZvezdy(p, r, x, y, w, h, otvet) {
  const aS = String(otvet ? r.a : r.aMask);
  const bS = String(otvet ? r.b : r.bMask);
  const rS = String(otvet ? r.r : r.rMask);
  const maxLen = Math.max(aS.length, bS.length, rS.length);
  const cellW = Math.min(9.5, (w - 22) / maxLen);
  const rightX = x + w / 2 + (maxLen * cellW) / 2;
  const fSize = 7.6;

  [...aS].forEach((ch, i) => {
    const col = aS.length - 1 - i;
    const isStar = r.aMask[i] === '*';
    p.push(zhir(ch, rightX - col * cellW - cellW / 2, y + 25, fSize, otvet && isStar ? KR : TUSH));
  });
  p.push(zhir(r.op === '·' ? '×' : r.op, rightX - maxLen * cellW - 5.5, y + 36, fSize, TUSH));
  [...bS].forEach((ch, i) => {
    const col = bS.length - 1 - i;
    const isStar = r.bMask[i] === '*';
    p.push(zhir(ch, rightX - col * cellW - cellW / 2, y + 36, fSize, otvet && isStar ? KR : TUSH));
  });
  p.push(lin(`M${rightX - maxLen * cellW - 8} ${y + 40}H${rightX}`, TUSH, 0.5));
  [...rS].forEach((ch, i) => {
    const col = rS.length - 1 - i;
    const isStar = r.rMask[i] === '*';
    p.push(zhir(ch, rightX - col * cellW - cellW / 2, y + 49, fSize, otvet && isStar ? KR : TUSH));
  });
  if (otvet) {
    const t = `Цифры: ${r.digits.join('; ')}`;
    p.push(zhir(t, x + w / 2, y + h - 8, vlez(t, 4.6, w - 8), KR));
  } else {
    p.push(zhir('Впиши цифры вместо *', x + w / 2, y + h - 8, 4.4, SER));
  }
}

function drawZnaki(p, r, x, y, w, h, otvet) {
  if (otvet) {
    const s = `${r.reshenie} = ${r.target}`;
    p.push(zhir(s, x + w / 2, y + h / 2 + 2, vlez(s, 7.6, w - 10), KR));
    p.push(zhir('проверено', x + w / 2, y + h - 9, 4.4, SER));
    return;
  }
  const s = `${r.chisla.join('  □  ')}  =  ${r.target}`;
  p.push(zhir(s, x + w / 2, y + 34, vlez(s, 7.4, w - 10), TUSH));
  const hint = r.skobki ? 'Расставь знаки и скобки' : 'Поставь знаки +  −  ·  :';
  p.push(zhir(hint, x + w / 2, y + 49, 4.6, SER));
  p.push(lin(`M${x + 12} ${y + h - 10}H${x + w - 12}`, RAM, 0.45));
}

function drawKvadrat(p, r, x, y, w, h, otvet) {
  const cell = 14.5;
  const gx = x + (w - cell * 3) / 2;
  const gy = y + 21;
  p.push(zhir(`Сумма ряда: ${r.summa}`, x + w / 2, y + 16, 4.8, SER));
  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const val = otvet ? r.full[i] : r.setka[i];
    const isEmpty = r.setka[i] === null;
    p.push(rect(gx + col * cell, gy + row * cell, cell, cell, isEmpty && !otvet ? FON : '#ffffff', TUSH, 0.4));
    if (val !== null) {
      p.push(zhir(val, gx + col * cell + cell / 2, gy + row * cell + cell / 2 + 2.4, 6.8, isEmpty && otvet ? KR : TUSH));
    }
  }
  if (otvet) {
    p.push(zhir(`Ответ: ${r.missing.join('; ')}`, x + w / 2, y + h - 5, 4.5, KR));
  }
}

function drawPiramida(p, r, x, y, w, h, otvet) {
  const rows = r.ryady.length;
  const cw = rows === 4 ? 14 : 17;
  const ch = rows === 4 ? 11.5 : 13.5;
  const topY = y + (rows === 4 ? 17 : 22);

  for (let row = 0; row < rows; row++) {
    const len = r.ryady[row].length;
    const rx = x + (w - len * cw) / 2;
    const ry = topY + row * ch;
    for (let c = 0; c < len; c++) {
      const val = otvet ? r.full[row][c] : r.ryady[row][c];
      const isEmpty = r.ryady[row][c] === null;
      p.push(rect(rx + c * cw, ry, cw, ch, isEmpty && !otvet ? FON : '#ffffff', TUSH, 0.4));
      if (val !== null) {
        p.push(zhir(val, rx + c * cw + cw / 2, ry + ch / 2 + 2.2, 6.0, isEmpty && otvet ? KR : TUSH));
      }
    }
  }
  if (otvet) {
    const t = `Ответ: ${r.missing.join('; ')}`;
    p.push(zhir(t, x + w / 2, y + h - 5, vlez(t, 4.4, w - 8), KR));
  }
}

function drawKartinki(p, r, x, y, w, h, otvet, cvetno = true) {
  const startY = y + 23;
  const stepY = 14.5;
  r.uravneniya.forEach((eq, row) => {
    const cy = startY + row * stepY;
    const count = eq.chleni.length;
    let cx = x + (count === 3 ? 13 : 20);
    eq.chleni.forEach((fid, i) => {
      p.push(figuraPath(fid, cx, cy, 4.6, cvetno));
      cx += 10.5;
      if (i < eq.znaki.length) {
        p.push(zhir(eq.znaki[i], cx - 1, cy + 2.2, 6.2, TUSH));
        cx += 9.5;
      }
    });
    p.push(zhir(`= ${eq.summa}`, cx + 4, cy + 2.2, 6.2, TUSH));
  });
  if (otvet) {
    const t = r.figury.map((f) => `${f.imya}=${r.znacheniya[f.id]}`).join('; ');
    p.push(zhir(t, x + w / 2, y + h - 7, vlez(t, 4.5, w - 8), KR));
  } else {
    p.push(zhir('Запиши значение каждой фигуры', x + w / 2, y + h - 7, 4.4, SER));
  }
}

function drawCard(p, r, idx, x, y, w, h, otvet, cvetno = true) {
  p.push(rect(x, y, w, h, '#ffffff', otvet ? KR : RAM, otvet ? 0.5 : 0.4));
  p.push(sleva(`${idx + 1}.`, x + 4.5, y + 8.5, 5.2, otvet ? KR : TUSH, true));
  if (r.vid === 'slova') drawSlova(p, r, x, y, w, h, otvet);
  else if (r.vid === 'zvezdy') drawZvezdy(p, r, x, y, w, h, otvet);
  else if (r.vid === 'znaki') drawZnaki(p, r, x, y, w, h, otvet);
  else if (r.vid === 'kvadrat') drawKvadrat(p, r, x, y, w, h, otvet);
  else if (r.vid === 'piramida') drawPiramida(p, r, x, y, w, h, otvet);
  else if (r.vid === 'kartinki') drawKartinki(p, r, x, y, w, h, otvet, cvetno);
}

/** Собирает один лист А4 из 6 заданий. */
export function listMatrebus(zadaniya, zagolovok, podzagolovok, { otvet = false, cvetno = true } = {}) {
  const p = [];
  p.push(zhir(zagolovok, W / 2, 17, vlez(zagolovok, 8.2, W - 24), otvet ? KR : TUSH));
  p.push(sleva(podzagolovok, W / 2 - shirina(podzagolovok, 4.6, false) / 2, 24.5, 4.6, SER, false));

  const cardW = 90;
  const cardH = 78;
  const gapX = 6;
  const gapY = 6;
  const startX = (W - (cardW * 2 + gapX)) / 2;
  const startY = 32;

  zadaniya.slice(0, 6).forEach((r, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    drawCard(p, r, i, startX + col * (cardW + gapX), startY + row * (cardH + gapY), cardW, cardH, otvet, cvetno);
  });
  return p;
}

/** Собирает сводный лист ответов к нескольким листам (до 6 листов по 6 ответов = 36 ответов на А4). */
export function listOtvetySvodno(bloki) {
  const p = [];
  p.push(zhir('Ответы ко всем листам', W / 2, 17, 8.2, KR));
  p.push(sleva('Сверь свои решения – не подглядывай раньше времени!', W / 2 - shirina('Сверь свои решения – не подглядывай раньше времени!', 4.6, false) / 2, 24.5, 4.6, SER, false));

  const cardW = 90;
  const cardH = 60;
  const gapX = 6;
  const gapY = 5;
  const startX = (W - (cardW * 2 + gapX)) / 2;
  const startY = 32;

  bloki.slice(0, 8).forEach((b, bi) => {
    const col = bi % 2;
    const row = Math.floor(bi / 2);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);
    p.push(rect(x, y, cardW, cardH, '#fff9fb', KR, 0.45));
    p.push(sleva(b.nazvanie, x + 4.5, y + 7.5, vlez(b.nazvanie, 4.8, cardW - 9, true), KR, true));
    b.zadaniya.slice(0, 6).forEach((r, i) => {
      const txt = `${i + 1}) ${r.otvet}`;
      p.push(sleva(txt, x + 4.5, y + 16 + i * 7.2, vlez(txt, 4.4, cardW - 9, false), TUSH, false));
    });
  });
  return p;
}

/** Готовый набор из 9 листов (по заданию): 2×слова, 2×звёздочки, 2×знаки, квадраты+пирамиды, фигуры, ответы. */
export function gotovyeNabory() {
  const slova = (uroven, ids) => {
    const pul = SLOVA_REBUSY.filter((z) => z.uroven === uroven);
    return ids.map((id) => sostavitRebus('slova', uroven, pul.findIndex((z) => z.id === id) + 1));
  };
  const s1 = slova(1, ['rak-oko', 'bok-zhaba', 'par-karp', 'luk-kasha', 'chas-vaza', 'oko-stol']);
  const s2 = slova(2, ['leto-pole', 'gora-roza', 'tok-most', 'more-bobr', 'reka-park', 'udar-draka']);
  const z1 = naborRebusov('zvezdy', 1, 6, 3);
  const z2 = naborRebusov('zvezdy', 2, 6, 31);
  const zn1 = naborRebusov('znaki', 1, 6, 5);
  const zn2 = naborRebusov('znaki', 2, 6, 41);
  const kp = [
    sostavitRebus('kvadrat', 1, 11),
    sostavitRebus('kvadrat', 2, 23),
    sostavitRebus('kvadrat', 3, 37),
    sostavitRebus('piramida', 1, 13),
    sostavitRebus('piramida', 2, 29),
    sostavitRebus('piramida', 3, 43),
  ];
  const kt = naborRebusov('kartinki', 1, 3, 7).concat(naborRebusov('kartinki', 2, 3, 19));

  const bloki = [
    { id: 'slova-1', nazvanie: 'Слова-примеры 1', zadaniya: s1 },
    { id: 'slova-2', nazvanie: 'Слова-примеры 2', zadaniya: s2 },
    { id: 'zvezdy-1', nazvanie: 'Звёздочки 1', zadaniya: z1 },
    { id: 'zvezdy-2', nazvanie: 'Звёздочки 2', zadaniya: z2 },
    { id: 'znaki-1', nazvanie: 'Знаки и скобки 1', zadaniya: zn1 },
    { id: 'znaki-2', nazvanie: 'Знаки и скобки 2', zadaniya: zn2 },
    { id: 'kvadraty-i-piramidy', nazvanie: 'Квадраты и пирамиды', zadaniya: kp },
    { id: 'kartinki-v-primerah', nazvanie: 'Фигуры вместо чисел', zadaniya: kt },
  ];

  return {
    slova1: { nazvanie: 'Слова-примеры: уровень 1', list: listMatrebus(s1, 'Слова-примеры: уровень 1', 'Замени буквы цифрами: одинаковые буквы – одинаковые цифры'), zadaniya: s1 },
    slova2: { nazvanie: 'Слова-примеры: уровень 2', list: listMatrebus(s2, 'Слова-примеры: уровень 2', 'Найди единственное решение для каждого слова'), zadaniya: s2 },
    zvezdy1: { nazvanie: 'Звёздочки в столбике: уровень 1', list: listMatrebus(z1, 'Звёздочки в столбике: уровень 1', 'Восстанови скрытые цифры при сложении и вычитании'), zadaniya: z1 },
    zvezdy2: { nazvanie: 'Звёздочки в столбике: уровень 2', list: listMatrebus(z2, 'Звёздочки в столбике: уровень 2', 'Считай внимательно: есть перенос и умножение'), zadaniya: z2 },
    znaki1: { nazvanie: 'Расставь знаки: уровень 1', list: listMatrebus(zn1, 'Расставь знаки: уровень 1', 'Впиши нужные знаки +, −, · или : вместо квадратика'), zadaniya: zn1 },
    znaki2: { nazvanie: 'Знаки и скобки: уровень 2', list: listMatrebus(zn2, 'Знаки и скобки: уровень 2', 'Добавь знаки и скобки, чтобы равенство стало верным'), zadaniya: zn2 },
    kvadPir: { nazvanie: 'Магические квадраты и пирамиды', list: listMatrebus(kp, 'Магические квадраты и пирамиды', 'Заполни пустые клетки по правилу суммы'), zadaniya: kp },
    kartinki: { nazvanie: 'Фигуры вместо чисел', list: listMatrebus(kt, 'Фигуры вместо чисел', 'Найди, какое число прячется за каждой фигурой'), zadaniya: kt },
    otvety: { nazvanie: 'Ответы ко всем листам', list: listOtvetySvodno(bloki), bloki },
  };
}

/** Два листа для кнопки «Скачать лист из 6 заданий» прямо со страницы: задания + ответы. */
export function listyPoVyboru(vid, uroven, seed = 1) {
  const zadaniya = naborRebusov(vid, uroven, 6, seed);
  const nazv = {
    slova: 'Слова-примеры',
    zvezdy: 'Звёздочки в столбике',
    znaki: 'Знаки и скобки',
    kvadrat: 'Магические квадраты',
    piramida: 'Числовые пирамиды',
    kartinki: 'Фигуры вместо чисел',
  }[vid] || 'Математические ребусы';
  return [
    listMatrebus(zadaniya, `${nazv} (уровень ${uroven})`, 'Реши все 6 заданий и проверь себя на втором листе'),
    listMatrebus(zadaniya, `Ответы: ${nazv}`, 'Выделенные цифры – верные ответы', { otvet: true }),
  ];
}

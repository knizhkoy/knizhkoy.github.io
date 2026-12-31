// Листы А4 страницы «Таблица сложения и вычитания»: 210 × 297 мм, поля 10–12 мм.
// Совместимы с vSvg() и list-pdf.js. Ширина строк проверяется через shirina.js.
import {
  domiki,
  kartochki,
  piramidy,
  primeryDo10,
  primeryDo20Perehod,
  stolbikiTablicy,
  tablica,
} from './tabslozh.js';
import { shirina } from './shirina.js';

const KR = '#c2185b';
const TUSH = '#222222';
const SER = '#555555';
const LINIYA = '#777777';

const zhir = (t, x, y, size, c = TUSH) => ({ t: String(t), x, y, size, c });
const sleva = (t, x, y, size, c = TUSH, zhirno = false) => ({ t: String(t), x, y, size, c, sleva: true, zhirno });
const vlez = (t, size, w, b = true) => Math.min(size, (size * w) / shirina(String(t), size, b));
const kub = (x, y, w, h, fill, stroke, lw = 0.35) => ({ d: `M0 0H${w}V${h}H0Z`, m: [x, y, 1], fill, stroke, lw });
const lin = (d, lw = 0.35, stroke = LINIYA) => ({ d, m: [0, 0, 1], stroke, lw });

const C = {
  cvet: { shapka: '#ffd200', kray: '#fff3c9', perehod: '#fde9ec', do10: '#eef7ea', bel: '#ffffff', ramka: '#8a8a8a', akcent: KR },
  chb: { shapka: '#dcdcdc', kray: '#efefef', perehod: '#e6e6e6', do10: '#ffffff', bel: '#ffffff', ramka: '#666666', akcent: TUSH },
};

function zagolovok(p, t, pod, W = 210) {
  p.push(zhir(t, W / 2, 18, vlez(t, 8.2, W - 24)));
  if (pod) p.push(sleva(pod, W / 2 - shirina(pod, vlez(pod, 4.6, W - 24, false)) / 2, 25.5, vlez(pod, 4.6, W - 24, false), SER));
}

function podval(p, text = 'Таблица сложения и вычитания') {
  p.push(sleva(text, 12, 287, 3.6, '#666666'));
}

function shapkaImya(p, y = 34) {
  p.push(sleva('Имя:', 12, y, 4.6, TUSH));
  p.push(lin(`M24 ${y + 0.8}H124`, 0.35, '#888888'));
  p.push(sleva('Дата:', 134, y, 4.6, TUSH));
  p.push(lin(`M147 ${y + 0.8}H198`, 0.35, '#888888'));
}

/** Цветная, чёрно-белая или пустая таблица сложения 10×10. */
function listTablica(opts = {}) {
  const { cvet = true, pustaya = false } = opts;
  const pal = C[cvet ? 'cvet' : 'chb'];
  const p = [];
  const title = pustaya ? 'Пустая таблица сложения' : (cvet ? 'Таблица сложения до 20' : 'Таблица сложения (чёрно-белая)');
  const sub = pustaya ? 'Впиши суммы в клетки. Переход через десяток проверь по шагам.' : 'Серые или розовые клетки – переход через десяток.';
  zagolovok(p, title, sub);

  const x0 = 12;
  const y0 = 33;
  const w = 186;
  const cell = w / 11; // 16.909 мм
  const rows = tablica();

  // Угловая клетка «+»
  p.push(kub(x0, y0, cell, cell, pal.shapka, pal.ramka, 0.45));
  p.push(zhir('+', x0 + cell / 2, y0 + cell / 2 + 2.8, 8.2, TUSH));

  // Заголовки столбцов и строк 1–10
  for (let i = 0; i < 10; i++) {
    const cx = x0 + (i + 1) * cell;
    const cy = y0 + (i + 1) * cell;
    p.push(kub(cx, y0, cell, cell, pal.kray, pal.ramka, 0.4));
    p.push(zhir(i + 1, cx + cell / 2, y0 + cell / 2 + 2.5, 7.2, TUSH));
    p.push(kub(x0, cy, cell, cell, pal.kray, pal.ramka, 0.4));
    p.push(zhir(i + 1, x0 + cell / 2, cy + cell / 2 + 2.5, 7.2, TUSH));
  }

  // Внутренние клетки
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 10; j++) {
      const q = rows[i][j];
      const cx = x0 + (j + 1) * cell;
      const cy = y0 + (i + 1) * cell;
      let fill = pal.bel;
      if (!pustaya) {
        if (q.perehod) fill = pal.perehod;
        else if (q.sum <= 10) fill = pal.do10;
      }
      p.push(kub(cx, cy, cell, cell, fill, pal.ramka, 0.35));
      if (!pustaya) {
        const col = q.perehod ? pal.akcent : TUSH;
        p.push(zhir(q.sum, cx + cell / 2, cy + cell / 2 + 2.6, 7.4, col));
      }
    }
  }

  // Нижний блок: заполняем лист до y ≈ 280 мм
  const yB = y0 + 11 * cell + 8; // ~227
  if (pustaya) {
    shapkaImya(p, yB + 4);
    p.push(sleva('Проверь себя:', 12, yB + 17, 5.2, TUSH, true));
    const zad = ['1)  7 + 5 = ____', '2)  8 + 6 = ____', '3)  9 + 4 = ____', '4)  6 + 7 = ____', '5)  8 + 9 = ____', '6)  5 + 9 = ____'];
    zad.forEach((z, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      p.push(sleva(z, 12 + col * 94, yB + 28 + row * 11, 6.2, TUSH, true));
    });
  } else {
    // Легенда
    p.push(kub(12, yB - 4.2, 10, 6, pal.do10, pal.ramka, 0.3));
    p.push(sleva('сумма до 10', 25, yB, 4.6, TUSH));
    p.push(kub(68, yB - 4.2, 10, 6, pal.perehod, pal.ramka, 0.3));
    p.push(sleva('переход через десяток (11–18)', 81, yB, 4.6, TUSH));

    // Памятка «Как пользоваться» и «Переход через десяток»
    p.push(kub(12, yB + 8, 186, 44, cvet ? '#fff9e6' : '#f4f4f4', pal.ramka, 0.35));
    p.push(sleva('Как читать таблицу:', 18, yB + 16, 5.0, TUSH, true));
    p.push(sleva('Найди первое число в левом столбце, второе – в верхней строке.', 18, yB + 24, 4.6, TUSH));
    p.push(sleva('На пересечении стоит сумма. Чтобы вычесть, ищи сумму внутри строки.', 18, yB + 31, 4.6, TUSH));
    p.push(sleva('Переход через десяток:  7 + 8 = 7 + 3 + 5 = 10 + 5 = 15.', 18, yB + 42, 5.2, pal.akcent, true));
  }

  podval(p);
  return [p];
}

/** Таблица столбиками «2 + …» до «9 + …». */
function listStolbikami() {
  const p = [];
  zagolovok(p, 'Таблица сложения столбиками', 'От «2 + 1» до «9 + 9». Розовым выделен переход через десяток.');
  const blocks = stolbikiTablicy();
  const bw = 89;
  const bh = 58.5;
  const gx = 8;
  const gy = 4;
  const x0 = 12;
  const y0 = 33;

  blocks.forEach((b, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = x0 + col * (bw + gx);
    const y = y0 + row * (bh + gy);
    p.push(kub(x, y, bw, bh, '#ffffff', '#888888', 0.4));
    p.push(kub(x, y, bw, 9.5, '#fff3c9', '#888888', 0.4));
    p.push(zhir(`Сложение с ${b.a}`, x + bw / 2, y + 6.9, 5.4, TUSH));

    b.rows.forEach((r, ri) => {
      const rx = x + (ri < 5 ? 6 : 47);
      const ry = y + 17 + (ri % 5) * 9.5;
      const line = `${r.a} + ${r.b} = ${r.sum}`;
      p.push(sleva(line, rx, ry, 5.8, r.perehod ? KR : TUSH, true));
    });
  });

  podval(p);
  return [p];
}

/** Карточки для вырезания: 1-й лист примеры, 2-й лист зеркальные ответы для двусторонней печати. */
function listKartochki() {
  const cards = kartochki(31, 12);
  const cols = 3;
  const rows = 4;
  const cw = 62;
  const ch = 59;
  const x0 = 12;
  const y0 = 36;

  const front = [];
  zagolovok(front, 'Карточки: сложение (лицевая сторона)', 'Распечатай на две стороны по длинному краю и разрежь по пунктиру.');
  cards.forEach((c, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = x0 + col * cw;
    const y = y0 + row * ch;
    front.push(kub(x + 1, y + 1, cw - 2, ch - 2, '#fffdf5', '#777777', 0.4));
    front.push(zhir(c.front, x + cw / 2, y + ch / 2 + 3.5, 10.5, TUSH));
    front.push(zhir('= ?', x + cw / 2, y + ch / 2 + 13, 6.2, '#777777'));
    front.push(sleva(`№ ${idx + 1}`, x + 5, y + 8, 4.4, '#777777'));
  });
  podval(front, 'Лицевая сторона · карточки для вырезания');

  // Зеркальная раскладка по столбцам: col -> (cols - 1 - col)
  const back = [];
  zagolovok(back, 'Карточки: ответы (оборотная сторона)', 'Столбцы отражены зеркально, чтобы ответ попал за своим примером.');
  cards.forEach((c, idx) => {
    const col = cols - 1 - (idx % cols);
    const row = Math.floor(idx / cols);
    const x = x0 + col * cw;
    const y = y0 + row * ch;
    back.push(kub(x + 1, y + 1, cw - 2, ch - 2, '#fde9ec', '#777777', 0.4));
    back.push(zhir(c.back, x + cw / 2, y + ch / 2 + 2.5, 12.0, KR));
    const [h1, h2] = c.hint.split(' = 10 + ');
    const line1 = h1;
    const line2 = h2 ? '= 10 + ' + h2 : '';
    const sz1 = vlez(line1, 4.8, cw - 10, false);
    back.push(sleva(line1, x + cw / 2 - shirina(line1, sz1) / 2, y + ch - 14.5, sz1, TUSH));
    if (line2) {
      const sz2 = vlez(line2, 4.8, cw - 10, false);
      back.push(sleva(line2, x + cw / 2 - shirina(line2, sz2) / 2, y + ch - 8.2, sz2, TUSH));
    }
    back.push(sleva(`№ ${idx + 1}`, x + 5, y + 8, 4.4, '#777777'));
  });
  podval(back, 'Оборотная сторона (зеркально)');

  return [front, back];
}

/** Лист с примерами (2 столбца × 12 строк = 24 примера). */
function listPrimery(title, sub, items) {
  const p = [];
  zagolovok(p, title, sub);
  shapkaImya(p, 35);

  const half = Math.ceil(items.length / 2);
  const y0 = 51;
  const shag = 19;

  items.forEach((it, idx) => {
    const col = idx < half ? 0 : 1;
    const row = idx < half ? idx : idx - half;
    const x = 16 + col * 96;
    const y = y0 + row * shag;
    p.push(sleva(`${idx + 1}.`, x, y, 5.2, '#777777'));
    p.push(sleva(it.text, x + 12, y, 8.2, TUSH, true));
    p.push(lin(`M${x + 51} ${y + 1.2}H${x + 78}`, 0.4, '#555555'));
  });

  podval(p);
  return [p];
}

/** «Засели домики»: состав чисел 11–18. */
function listDomiki() {
  const p = [];
  zagolovok(p, 'Засели домики: состав чисел 11–18', 'Впиши число в пустое окошко. Сумма на этаже равна числу на крыше.');
  shapkaImya(p, 34);

  const houses = domiki();
  const cols = 4;
  const hw = 43;
  const hh = 110;
  const gx = 4.6;
  const gy = 8;
  const x0 = 12;
  const y0 = 44;

  houses.forEach((h, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = x0 + col * (hw + gx);
    const y = y0 + row * (hh + gy);
    const roofH = 22;

    // Крыша треугольником
    p.push({ d: `M${x} ${y + roofH}L${x + hw / 2} ${y}L${x + hw} ${y + roofH}Z`, m: [0, 0, 1], fill: '#ffd200', stroke: TUSH, lw: 0.5 });
    p.push(zhir(h.n, x + hw / 2, y + roofH - 4.2, 8.2, TUSH));

    // Стены
    const floors = h.pary.length;
    const flH = (hh - roofH) / 4;
    p.push(kub(x, y + roofH, hw, floors * flH, '#ffffff', TUSH, 0.5));

    // Разделитель и этажи
    p.push(lin(`M${x + hw / 2} ${y + roofH}V${y + roofH + floors * flH}`, 0.35, '#888888'));
    h.pary.forEach(([a, b], fi) => {
      const fy = y + roofH + fi * flH;
      if (fi > 0) p.push(lin(`M${x} ${fy}H${x + hw}`, 0.35, '#888888'));
      const showLeft = (idx + fi) % 2 === 0;
      if (showLeft) {
        p.push(zhir(a, x + hw / 4, fy + flH / 2 + 2.6, 7.2, TUSH));
      } else {
        p.push(zhir(b, x + (3 * hw) / 4, fy + flH / 2 + 2.6, 7.2, TUSH));
      }
    });
  });

  podval(p);
  return [p];
}

/** «Числовые пирамиды»: каждый верхний кирпичик равен сумме двух нижних. */
function listPiramidy() {
  const p = [];
  zagolovok(p, 'Числовые пирамиды', 'Сложи два соседних числа снизу и запиши сумму в верхний кирпичик.');
  shapkaImya(p, 35);

  const list = piramidy();
  const cols = 2;
  const x0 = 14;
  const y0 = 48;
  const bw = 90;
  const bh = 74;
  const gx = 6;
  const gy = 6;

  list.forEach((rows, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = x0 + col * (bw + gx);
    const oy = y0 + row * (bh + gy);
    const nRows = rows.length;
    const brickW = nRows === 4 ? 20 : 24;
    const brickH = 14.5;
    const baseY = oy + 14 + (nRows - 1) * brickH;

    p.push(sleva(`Пирамида ${idx + 1}`, ox + 2, oy + 6, 4.8, SER, true));
    rows.forEach((r, ri) => {
      const rw = r.length * brickW;
      const startX = ox + (bw - rw) / 2;
      const y = baseY - (nRows - 1 - ri) * brickH;
      r.forEach((val, ci) => {
        const bx = startX + ci * brickW;
        const isBase = ri === nRows - 1;
        p.push(kub(bx, y, brickW, brickH, isBase ? '#fff3c9' : '#ffffff', TUSH, 0.45));
        if (isBase) p.push(zhir(val, bx + brickW / 2, y + brickH / 2 + 2.6, 7.2, TUSH));
      });
    });
  });

  podval(p);
  return [p];
}

/** Лист ответов: цвет #c2185b. */
function listOtvety() {
  const p = [];
  zagolovok(p, 'Ответы к листам', 'Все верные ответы выделены малиновым цветом.');

  const p10 = primeryDo10(11, 24);
  const p20 = primeryDo20Perehod(23, 24);
  const houses = domiki();
  const pirs = piramidy();

  const drawPrimery = (title, items, yStart) => {
    p.push(sleva(title, 12, yStart, 5.2, TUSH, true));
    items.forEach((it, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = 12 + col * 63;
      const y = yStart + 7.5 + row * 7.2;
      p.push(sleva(`${idx + 1}. ${it.text}`, x, y, 4.6, TUSH));
      p.push(sleva(String(it.otvet), x + shirina(`${idx + 1}. ${it.text}`, 4.6) + 0.5, y, 4.6, KR, true));
    });
  };

  drawPrimery('Примеры до 10', p10, 38);
  drawPrimery('Примеры до 20 с переходом', p20, 108);

  // Домики
  p.push(sleva('Засели домики (состав чисел 11–18)', 12, 178, 5.2, TUSH, true));
  houses.forEach((h, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 12 + col * 95;
    const y = 186 + row * 9;
    const txt = `${h.n}: `;
    const vals = h.pary.map(([a, b]) => `${a}+${b}`).join(', ');
    p.push(sleva(txt, x, y, 4.8, TUSH, true));
    p.push(sleva(vals, x + shirina(txt, 4.8, true) + 0.5, y, 4.8, KR, true));
  });

  // Пирамиды
  p.push(sleva('Числовые пирамиды (вершина)', 12, 232, 5.2, TUSH, true));
  pirs.forEach((rows, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = 12 + col * 63;
    const y = 240 + row * 12;
    const top = rows[0][0];
    const mid = rows.slice(1).map((r) => r.join(' ')).join(' / ');
    p.push(sleva(`№ ${idx + 1}: `, x, y, 4.6, TUSH, true));
    p.push(sleva(`вершина ${top}`, x + shirina(`№ ${idx + 1}: `, 4.6, true), y, 4.6, KR, true));
    p.push(sleva(mid, x, y + 5.2, vlez(mid, 4.4, 59, false), SER));
  });

  podval(p);
  return [p];
}

export function listyTabslozh(vid = 'cvet') {
  switch (vid) {
    case 'cvet': return listTablica({ cvet: true, pustaya: false });
    case 'chb': return listTablica({ cvet: false, pustaya: false });
    case 'pustaya': return listTablica({ cvet: false, pustaya: true });
    case 'stolbikami': return listStolbikami();
    case 'kartochki': return listKartochki();
    case 'primery10': return listPrimery('Примеры до 10', 'Сложение и вычитание без перехода. Реши и проверь.', primeryDo10(11, 24));
    case 'primery20': return listPrimery('Примеры до 20 с переходом', 'Сложение и вычитание через десяток. Сначала доведи до 10.', primeryDo20Perehod(23, 24));
    case 'domiki': return listDomiki();
    case 'piramidy': return listPiramidy();
    case 'otvety': return listOtvety();
    default: throw new RangeError(`Неизвестный вид листа: ${vid}`);
  }
}

export const VIDY_LISTOV = [
  'cvet',
  'chb',
  'pustaya',
  'stolbikami',
  'kartochki',
  'primery10',
  'primery20',
  'domiki',
  'piramidy',
  'otvety',
];

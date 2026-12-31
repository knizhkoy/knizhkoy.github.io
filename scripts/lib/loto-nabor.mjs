// Листы А4 для страницы «Лото»: 7 наборов, собираются через listy и dva из chasti-lista.mjs.
import { sozdatKartochki } from '../../site/js/engine/loto.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { levo, liniya, listy, OTV, pole, T, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const put = (d, o = {}) => ({ d, m: [0, 0, 1], ...o });
const krug = (cx, cy, r, fill = 'none', stroke = '#222', lw = 0.5) => ({
  d: `M${r} 0A${r} ${r} 0 1 0 ${-r} 0A${r} ${r} 0 1 0 ${r} 0Z`,
  m: [cx, cy, 1],
  fill,
  stroke,
  lw,
});
const punktir = (x1, y1, x2, y2) => {
  const out = [];
  const d = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(2, Math.round(d / 4));
  for (let i = 0; i < n; i++) {
    const a = i / n;
    const b = Math.min(1, (i + 0.55) / n);
    out.push(liniya(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b, 0.25, '#888'));
  }
  return out;
};
const vpisatSize = (txt, maxW, maxS, bold = true) => {
  const w = shirina(String(txt), maxS, bold);
  if (w <= maxW) return maxS;
  return Math.max(4.2, (maxS * maxW) / Math.max(1, w));
};

/* ---------- Набор 1: 24 карточки русского лото (8 листов по 3 карточки) ---------- */
const K24 = sozdatKartochki(24, 101);
const listKarty3 = (par, strIdx) => () => {
  const out = [...zagolovok(`Русское лото: лист ${strIdx + 1} из 8`, 'вырежи карточки по пунктиру; в каждой строке ровно 5 чисел')];
  const x0 = 12;
  const W = 186;
  const cardH = 72;
  const gap = 11;
  const cellW = W / 9;
  const cellH = (cardH - 11) / 3;

  par.forEach((card, j) => {
    const y0 = 33 + j * (cardH + gap);
    out.push(pole(x0, y0, W, cardH, '#fff', 0.6));
    out.push(levo(`Карточка №${card.nomer}`, x0 + 3, y0 + 7.5, 4.8, { zhirno: true }));
    out.push(T(`Комплект ${card.polosa}`, x0 + W - 20, y0 + 7.5, 4.2, { c: '#555' }));
    const gy = y0 + 11;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 9; c++) {
        const val = card.setka[r][c];
        const cx = x0 + c * cellW;
        const cy = gy + r * cellH;
        out.push(pole(cx, cy, cellW, cellH, val ? '#fff' : '#f4f1e6', 0.35));
        if (val) out.push(T(val, cx + cellW / 2, cy + cellH / 2 + 2.9, 8.2));
      }
    }
    if (j < par.length - 1) out.push(...punktir(x0, y0 + cardH + gap / 2, x0 + W, y0 + cardH + gap / 2));
  });
  out.push(T('Закрывай числа фишками или пуговицами. Побеждает тот, кто первым закроет ряд или всю карточку.', 105, 279, 4.2, { c: '#555' }));
  return out;
};

/* ---------- Набор 2: бочонки для вырезания 1–90 (2 листа) ---------- */
const listBochonki = (ot, do_, nazv) => () => {
  const out = [...zagolovok(nazv, 'вырежи кружки и сложи в непрозрачный мешочек')];
  let idx = 0;
  for (let n = ot; n <= do_; n++) {
    const col = idx % 6;
    const row = Math.floor(idx / 6);
    const cx = 27.5 + col * 31;
    const cy = 44 + row * 29;
    out.push(krug(cx, cy, 12.2, '#fff8db', '#222', 0.55));
    out.push(krug(cx, cy, 10.6, 'none', OTV, 0.25));
    out.push(T(n, cx, cy + 3, 8.4));
    idx++;
  }
  out.push(T('Чтобы фишки служили дольше, наклей лист на плотный картон перед вырезанием.', 105, 279, 4.2, { c: '#555' }));
  return out;
};

/* ---------- Набор 3: лото-цифры для малышей 1–10 (точки и цифры) ---------- */
const TOCHKI = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  7: [[-1, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [1, 1]],
  8: [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]],
  9: [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]],
  10: [[-1.3, -1], [-0.45, -1], [0.45, -1], [1.3, -1], [-1, 0], [1, 0], [-1.3, 1], [-0.45, 1], [0.45, 1], [1.3, 1]],
};
const risovatTochki = (n, cx, cy, shag, r, color = OTV) =>
  TOCHKI[n].map(([dx, dy]) => krug(cx + dx * shag, cy + dy * shag, r, color, color, 0.1));

const MALYSHI_KARTY = [
  [1, 2, 3, 4, 5, 6],
  [5, 6, 7, 8, 9, 10],
  [1, 3, 5, 7, 9, 10],
  [2, 4, 6, 8, 9, 10],
];
const listMalyshiKarty = () => {
  const out = [...zagolovok('Лото-цифры для малышей 1–10', 'посчитай точки на карточке и накрой подходящую цифру')];
  MALYSHI_KARTY.forEach((nums, i) => {
    const x0 = 12 + (i % 2) * 96;
    const y0 = 34 + Math.floor(i / 2) * 116;
    out.push(pole(x0, y0, 90, 104, '#fff', 0.6));
    out.push(pole(x0, y0, 90, 10, '#ffe27a', 0.4));
    out.push(T(`Карточка ${i + 1}`, x0 + 45, y0 + 6.8, 5));
    nums.forEach((n, j) => {
      const cx = x0 + (j % 3) * 30;
      const cy = y0 + 10 + Math.floor(j / 3) * 47;
      out.push(pole(cx, cy, 30, 47, '#fff', 0.35));
      out.push(...risovatTochki(n, cx + 15, cy + 16, 4.6, 1.9, '#2a5db0'));
      out.push(T(n, cx + 15, cy + 40, 9));
    });
  });
  out.push(T('Для игры вырежи жетоны со второго листа и сложи их в коробочку.', 105, 274, 4.4, { c: '#555' }));
  return out;
};
const listMalyshiZhetony = () => {
  const out = [...zagolovok('Лото 1–10: фишки для вырезания', 'вырежи квадраты, перемешай и доставай по одному')];
  for (let i = 0; i < 10; i++) {
    const n = i + 1;
    const x0 = 18 + (i % 5) * 35.5;
    const y0 = 38 + Math.floor(i / 5) * 56;
    out.push(pole(x0, y0, 32, 48, '#fffdf3', 0.55));
    out.push(...risovatTochki(n, x0 + 16, y0 + 16, 4.4, 1.9, OTV));
    out.push(T(n, x0 + 16, y0 + 41, 10));
  }
  out.push(T('Подсказка: внизу можно дорисовать свои жетоны и закрывать ими карточки.', 105, 160, 4.4, { c: '#444' }));
  for (let i = 0; i < 10; i++) {
    const x0 = 18 + (i % 5) * 35.5;
    const y0 = 172 + Math.floor(i / 5) * 48;
    out.push(pole(x0, y0, 32, 38, '#fff', 0.45));
    out.push(T(i + 1, x0 + 16, y0 + 23, 9, { c: '#888' }));
  }
  out.push(T('Если малышу трудно сразу считать до 10, начни с карточек 1–6.', 105, 275, 4.4, { c: '#555' }));
  return out;
};

/* ---------- Универсальный шаблон 4 карточек 3 × 3 + лист ответов/ведущего ---------- */
const KARTY_UMN = [
  ['12', '24', '35', '18', '42', '56', '27', '64', '72'],
  ['16', '28', '36', '15', '48', '54', '21', '63', '81'],
  ['12', '15', '21', '28', '36', '42', '49', '56', '72'],
  ['16', '18', '24', '27', '35', '48', '54', '63', '64'],
];
const PRIMERY_UMN = [
  ['3 · 4', '12'], ['2 · 8', '16'], ['3 · 6', '18'], ['4 · 6', '24'],
  ['3 · 5', '15'], ['3 · 7', '21'], ['3 · 9', '27'], ['4 · 7', '28'],
  ['5 · 7', '35'], ['6 · 6', '36'], ['6 · 7', '42'], ['6 · 8', '48'],
  ['7 · 7', '49'], ['6 · 9', '54'], ['7 · 8', '56'], ['7 · 9', '63'],
  ['8 · 8', '64'], ['8 · 9', '72'], ['9 · 9', '81'],
];

const listUmnozhenie = (otvety) => {
  if (!otvety) {
    const out = [...zagolovok('Лото: таблица умножения', 'вырежи четыре карточки; ведущий называет пример, ты закрываешь ответ')];
    KARTY_UMN.forEach((vals, i) => {
      const x0 = 12 + (i % 2) * 96;
      const y0 = 35 + Math.floor(i / 2) * 116;
      out.push(pole(x0, y0, 90, 102, '#fff', 0.6));
      out.push(pole(x0, y0, 90, 12, '#ffe27a', 0.4));
      out.push(T(`Карточка ${i + 1}`, x0 + 45, y0 + 8, 5.2));
      vals.forEach((v, j) => {
        const cx = x0 + (j % 3) * 30;
        const cy = y0 + 12 + Math.floor(j / 3) * 30;
        out.push(pole(cx, cy, 30, 30, '#fff', 0.35));
        out.push(T(v, cx + 15, cy + 18, 9));
      });
    });
    out.push(T('Примеры для ведущего и ответы лежат на втором листе.', 105, 274, 4.4, { c: '#555' }));
    return out;
  }
  const out = [...zagolovok('Таблица умножения: карточки ведущего', 'вырежи примеры, читай вслух; розовый цвет – верный ответ')];
  PRIMERY_UMN.forEach(([ex, ans], i) => {
    const x0 = 12 + (i % 3) * 63;
    const y0 = 36 + Math.floor(i / 3) * 33;
    out.push(pole(x0, y0, 60, 27, '#fffdf3', 0.45));
    out.push(T(`${ex} =`, x0 + 22, y0 + 16, 6.2));
    out.push(T(ans, x0 + 45, y0 + 16, 6.6, { c: OTV }));
  });
  out.push(T('Совет: закрой столбец с ответами, когда играешь в классе или дома.', 105, 275, 4.3, { c: '#555' }));
  return out;
};

/* ---------- Набор 5: лото «сложение до 20» ---------- */
const KARTY_SLOZ = [
  ['5', '7', '9', '11', '13', '15', '17', '19', '20'],
  ['6', '8', '10', '12', '14', '16', '18', '19', '20'],
  ['5', '6', '8', '11', '12', '14', '15', '17', '18'],
  ['7', '9', '10', '12', '13', '15', '16', '18', '20'],
];
const PRIMERY_SLOZ = [
  ['2 + 3', '5'], ['4 + 2', '6'], ['3 + 4', '7'], ['5 + 3', '8'],
  ['4 + 5', '9'], ['6 + 4', '10'], ['5 + 6', '11'], ['7 + 5', '12'],
  ['6 + 7', '13'], ['8 + 6', '14'], ['9 + 6', '15'], ['8 + 8', '16'],
  ['9 + 8', '17'], ['9 + 9', '18'], ['11 + 8', '19'], ['12 + 8', '20'],
  ['7 + 4', '11'], ['8 + 4', '12'],
];

const listSlozhenie = (otvety) => {
  if (!otvety) {
    const out = [...zagolovok('Лото: сложение до 20', 'вырежи карточки; найди сумму примера, который назовёт ведущий')];
    KARTY_SLOZ.forEach((vals, i) => {
      const x0 = 12 + (i % 2) * 96;
      const y0 = 35 + Math.floor(i / 2) * 116;
      out.push(pole(x0, y0, 90, 102, '#fff', 0.6));
      out.push(pole(x0, y0, 90, 12, '#cfe3ff', 0.4));
      out.push(T(`Карточка ${i + 1}`, x0 + 45, y0 + 8, 5.2));
      vals.forEach((v, j) => {
        const cx = x0 + (j % 3) * 30;
        const cy = y0 + 12 + Math.floor(j / 3) * 30;
        out.push(pole(cx, cy, 30, 30, '#fff', 0.35));
        out.push(T(v, cx + 15, cy + 18, 9));
      });
    });
    out.push(T('Карточки ведущего с примерами и ответами – на следующем листе.', 105, 274, 4.4, { c: '#555' }));
    return out;
  }
  const out = [...zagolovok('Сложение до 20: карточки ведущего', 'вырежи карточки; справа указан ответ для проверки')];
  PRIMERY_SLOZ.forEach(([ex, ans], i) => {
    const x0 = 12 + (i % 3) * 63;
    const y0 = 36 + Math.floor(i / 3) * 35;
    out.push(pole(x0, y0, 60, 29, '#fffdf3', 0.45));
    out.push(T(`${ex} =`, x0 + 23, y0 + 17, 6.2));
    out.push(T(ans, x0 + 46, y0 + 17, 6.8, { c: OTV }));
  });
  out.push(T('Побеждает тот, кто первым закроет строку или всю карточку.', 105, 275, 4.3, { c: '#555' }));
  return out;
};

/* ---------- Набор 6: лото «буквы» ---------- */
const KARTY_BUKVY = [
  ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З', 'И'],
  ['К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т'],
  ['У', 'Ф', 'Х', 'А', 'О', 'И', 'М', 'П', 'Р'],
  ['Б', 'В', 'Г', 'Д', 'К', 'Л', 'Н', 'С', 'Т'],
];
const FISHKI_BUKVY = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ё', 'Ж', 'З', 'И', 'Й', 'К', 'Л', 'М', 'Н', 'О', 'П', 'Р', 'С', 'Т', 'У', 'Ф', 'Х', 'Ц'];

const listBukvyKarty = () => {
  const out = [...zagolovok('Лото «Буквы»: карточки', 'вырежи карточки и закрывай ту букву, которую услышишь')];
  KARTY_BUKVY.forEach((vals, i) => {
    const x0 = 12 + (i % 2) * 96;
    const y0 = 35 + Math.floor(i / 2) * 116;
    out.push(pole(x0, y0, 90, 102, '#fff', 0.6));
    out.push(pole(x0, y0, 90, 12, '#ffd9e6', 0.4));
    out.push(T(`Карточка ${i + 1}`, x0 + 45, y0 + 8, 5.2));
    vals.forEach((v, j) => {
      const cx = x0 + (j % 3) * 30;
      const cy = y0 + 12 + Math.floor(j / 3) * 30;
      out.push(pole(cx, cy, 30, 30, '#fff', 0.35));
      out.push(T(v, cx + 15, cy + 19, 10.5));
    });
  });
  out.push(T('Придумывай слово на каждую выпавшую букву – так запоминать веселее.', 105, 274, 4.4, { c: '#555' }));
  return out;
};
const listBukvyFishki = () => {
  const out = [...zagolovok('Лото «Буквы»: фишки для вырезания', 'вырежи кружки, перемешай и доставай по одной букве')];
  FISHKI_BUKVY.forEach((b, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cx = 36 + col * 46;
    const cy = 50 + row * 36;
    out.push(krug(cx, cy, 15, '#fffdf3', '#222', 0.55));
    out.push(T(b, cx, cy + 3.6, 10.5));
  });
  out.push(T('Можно играть так: ведущий называет звук, а ты ищешь букву на карточке.', 105, 275, 4.3, { c: '#555' }));
  return out;
};

/* ---------- Набор 7: лото «фигуры и цвета» ---------- */
const FIGURY = [
  { id: 'kr-kr', nazv: 'красный круг', vid: 'krug', cvet: '#e04f5f' },
  { id: 'si-kv', nazv: 'синий квадрат', vid: 'kvad', cvet: '#2a6bd1' },
  { id: 'ze-tr', nazv: 'зелёный треугольник', vid: 'treu', cvet: '#2e9e5b' },
  { id: 'zh-zv', nazv: 'жёлтая звезда', vid: 'zvez', cvet: '#f5b800' },
  { id: 'or-ov', nazv: 'оранжевый овал', vid: 'oval', cvet: '#f27d24' },
  { id: 'fi-rm', nazv: 'фиолетовый ромб', vid: 'romb', cvet: '#7c4dff' },
  { id: 'ro-sr', nazv: 'розовое сердце', vid: 'serd', cvet: '#e85d9e' },
  { id: 'go-pr', nazv: 'голубой прямоугольник', vid: 'prym', cvet: '#4db6e5' },
  { id: 'ko-sh', nazv: 'коричневый шестиугольник', vid: 'shes', cvet: '#8d5b3c' },
];
const narisovatFiguru = (vid, cvet, cx, cy, s) => {
  if (vid === 'krug') return krug(cx, cy, s, cvet, '#222', 0.45);
  if (vid === 'kvad') return pole(cx - s, cy - s, 2 * s, 2 * s, cvet, 0.45);
  if (vid === 'prym') return pole(cx - s * 1.15, cy - s * 0.72, s * 2.3, s * 1.44, cvet, 0.45);
  if (vid === 'treu') return put(`M${cx} ${cy - s}L${cx + s} ${cy + s * 0.85}L${cx - s} ${cy + s * 0.85}Z`, { fill: cvet, stroke: '#222', lw: 0.45 });
  if (vid === 'romb') return put(`M${cx} ${cy - s}L${cx + s * 0.85} ${cy}L${cx} ${cy + s}L${cx - s * 0.85} ${cy}Z`, { fill: cvet, stroke: '#222', lw: 0.45 });
  if (vid === 'oval') {
    const rx = s * 1.15;
    const ry = s * 0.72;
    return put(`M${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}Z`, { fill: cvet, stroke: '#222', lw: 0.45 });
  }
  if (vid === 'shes') {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      return `${(cx + s * Math.cos(a)).toFixed(1)} ${(cy + s * Math.sin(a)).toFixed(1)}`;
    });
    return put(`M${pts.join('L')}Z`, { fill: cvet, stroke: '#222', lw: 0.45 });
  }
  if (vid === 'zvez') {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const r = i % 2 === 0 ? s * 1.05 : s * 0.45;
      return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    });
    return put(`M${pts.join('L')}Z`, { fill: cvet, stroke: '#222', lw: 0.45 });
  }
  return put(`M${cx} ${cy + s * 0.85}C${cx - s * 1.4} ${cy} ${cx - s * 1.1} ${cy - s * 1.1} ${cx} ${cy - s * 0.35}C${cx + s * 1.1} ${cy - s * 1.1} ${cx + s * 1.4} ${cy} ${cx} ${cy + s * 0.85}Z`, { fill: cvet, stroke: '#222', lw: 0.45 });
};
const KARTY_FIGURY = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8],
  [8, 6, 4, 2, 0, 7, 5, 3, 1],
  [1, 3, 5, 7, 0, 2, 4, 6, 8],
  [4, 2, 6, 0, 8, 1, 5, 3, 7],
];

const listFiguryKarty = () => {
  const out = [...zagolovok('Лото «Фигуры и цвета»', 'назови цвет и фигуру, найди её на своей карточке')];
  KARTY_FIGURY.forEach((idxs, i) => {
    const x0 = 12 + (i % 2) * 96;
    const y0 = 35 + Math.floor(i / 2) * 116;
    out.push(pole(x0, y0, 90, 102, '#fff', 0.6));
    out.push(pole(x0, y0, 90, 12, '#d9f2dd', 0.4));
    out.push(T(`Карточка ${i + 1}`, x0 + 45, y0 + 8, 5.2));
    idxs.forEach((fi, j) => {
      const f = FIGURY[fi];
      const cx = x0 + (j % 3) * 30;
      const cy = y0 + 12 + Math.floor(j / 3) * 30;
      out.push(pole(cx, cy, 30, 30, '#fff', 0.35));
      out.push(narisovatFiguru(f.vid, f.cvet, cx + 15, cy + 15, 8.2));
    });
  });
  out.push(T('Фишки с названиями фигур и цветов – на втором листе.', 105, 274, 4.4, { c: '#555' }));
  return out;
};
const listFiguryFishki = () => {
  const out = [...zagolovok('Фигуры и цвета: фишки ведущего', 'вырежи карточки, перемешай и называй фигуру с цветом')];
  FIGURY.forEach((f, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x0 = 12 + col * 63;
    const y0 = 38 + row * 72;
    out.push(pole(x0, y0, 60, 64, '#fffdf3', 0.55));
    out.push(narisovatFiguru(f.vid, f.cvet, x0 + 30, y0 + 24, 13));
    const sz = vpisatSize(f.nazv, 54, 4.6, true);
    out.push(T(f.nazv, x0 + 30, y0 + 53, sz));
  });
  out.push(T('Для малышей можно сначала называть только цвет, а потом добавлять название фигуры.', 105, 275, 4.2, { c: '#555' }));
  return out;
};

/* ---------- Экспорт набора ---------- */
const loto = nabor(
  'loto',
  [
    {
      id: 'kartochki-24',
      n: '24 карточки русского лото 3 × 9',
      alt: 'восемь листов А4, по три крупные карточки на каждом листе',
      t: '24 карточки русского лото',
      listy: listy(
        listKarty3(K24.slice(0, 3), 0),
        listKarty3(K24.slice(3, 6), 1),
        listKarty3(K24.slice(6, 9), 2),
        listKarty3(K24.slice(9, 12), 3),
        listKarty3(K24.slice(12, 15), 4),
        listKarty3(K24.slice(15, 18), 5),
        listKarty3(K24.slice(18, 21), 6),
        listKarty3(K24.slice(21, 24), 7),
      ),
    },
    {
      id: 'bochonki-90',
      n: 'Бочонки лото 1–90 для вырезания',
      alt: 'два листа А4 с круглыми фишками от 1 до 90',
      t: 'Числа 1–90 для вырезания',
      listy: listy(
        listBochonki(1, 48, 'Бочонки лото: числа 1–48'),
        listBochonki(49, 90, 'Бочонки лото: числа 49–90'),
      ),
    },
    {
      id: 'cifry-1-10',
      n: 'Лото-цифры для малышей 1–10',
      alt: 'карточки с точками и цифрами от 1 до 10 и жетоны для вырезания',
      t: 'Лото для малышей 1–10',
      listy: listy(listMalyshiKarty, listMalyshiZhetony),
    },
    {
      id: 'tablica-umnozheniya',
      n: 'Лото «Таблица умножения»',
      alt: 'четыре карточки с ответами и карточки ведущего с примерами умножения',
      t: 'Лото по таблице умножения',
      listy: dva(listUmnozhenie),
    },
    {
      id: 'slozhenie-20',
      n: 'Лото «Сложение до 20»',
      alt: 'четыре карточки с суммами и карточки ведущего с примерами до 20',
      t: 'Лото на сложение до 20',
      listy: dva(listSlozhenie),
    },
    {
      id: 'bukvy',
      n: 'Лото «Буквы»',
      alt: 'карточки с русскими буквами и 24 круглые фишки для вырезания',
      t: 'Лото с буквами для чтения',
      listy: listy(listBukvyKarty, listBukvyFishki),
    },
    {
      id: 'figury-cveta',
      n: 'Лото «Фигуры и цвета»',
      alt: 'карточки с цветными геометрическими фигурами и фишки ведущего',
      t: 'Лото с фигурами и цветами',
      listy: listy(listFiguryKarty, listFiguryFishki),
    },
  ],
  [0, 1, 2, '#b30062'],
  [
    'Лото для печати',
    'карточки, бочонки и игры',
    `<rect x="18" y="24" width="84" height="44" rx="3" fill="#fff" stroke="#222" stroke-width="2"/>` +
      `<path d="M18 39h84M18 53h84M46 24v44M74 24v44" stroke="#222" stroke-width="1.3"/>` +
      `<circle cx="32" cy="31.5" r="5" fill="#ffe27a"/>` +
      `<text x="60" y="49" font-size="9" font-weight="700" text-anchor="middle" fill="#b30062">77</text>` +
      `<text x="88" y="63" font-size="9" font-weight="700" text-anchor="middle" fill="#222">90</text>`,
  ],
);

export const NABORY = { loto };

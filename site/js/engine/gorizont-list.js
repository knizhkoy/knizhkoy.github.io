// Листы А4 страницы «Стороны горизонта»: 8 готовых листов (210 × 297 мм).
import { STORONY } from './gorizont.js';

export const W = 210;
export const H = 297;
const TUSH = '#222222';
const SER = '#777777';
const LIN = '#c9c5b8';
const CVET_OTV = '#c2185b';
const SIN = '#1d5bbf';
const KRAS = '#c4183c';
const ZEL = '#1d7a37';
const ZHEL = '#ffd200';
const SVETLO_ZHEL = '#fff6cc';
const SVETLO_SIN = '#e7effb';

const f = (n) => Math.round(n * 100) / 100;
const path = (d, o = {}) => ({ d, m: [0, 0, 1], fill: o.fill ?? 'none', stroke: o.stroke, lw: o.lw ?? 0.4 });
const line = (x1, y1, x2, y2, stroke = LIN, lw = 0.35) => path(`M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, { stroke, lw });
const rect = (x, y, w, h, o = {}) => path(`M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`, o);
const circle = (cx, cy, r, o = {}) => path(
  `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`,
  o,
);
const txt = (t, x, y, size = 4.6, o = {}) => ({
  t: String(t),
  x: f(x),
  y: f(y),
  size: f(size),
  c: o.c ?? TUSH,
  ...(o.sleva ? { sleva: true } : {}),
  ...(o.zhirno ? { zhirno: true } : {}),
});
const podval = (label = 'книжкой.рф') => txt(label, 188, 284, 3.4, { c: SER });
const shapka = (title, sub) => [
  txt(title, W / 2, 19, 8.2, { c: TUSH, zhirno: true }),
  txt(sub, W / 2, 27, 4.6, { c: SER, sleva: false }),
  line(12, 32, 198, 32, TUSH, 0.5),
];

/** Рисует розу сторон горизонта с центром (cx, cy) и радиусом R. */
function roza(cx, cy, R, o = {}) {
  const cvet = o.cvet ?? true;
  const podpisi = o.podpisi ?? true;
  const ugolText = o.ugol ?? true;
  const otvet = o.otvet ?? false;
  const pustyeRamki = o.pustyeRamki ?? false;
  const parts = [];

  // Внешние кольца
  parts.push(circle(cx, cy, R, { fill: '#fff', stroke: TUSH, lw: 0.7 }));
  parts.push(circle(cx, cy, R * 0.86, { fill: 'none', stroke: LIN, lw: 0.35 }));

  // Деления по 45 градусов
  for (let i = 0; i < 8; i++) {
    const a = (i * 45 - 90) * (Math.PI / 180);
    const x1 = cx + Math.cos(a) * R * 0.86;
    const y1 = cy + Math.sin(a) * R * 0.86;
    const x2 = cx + Math.cos(a) * R;
    const y2 = cy + Math.sin(a) * R;
    parts.push(line(x1, y1, x2, y2, i % 2 === 0 ? TUSH : SER, i % 2 === 0 ? 0.55 : 0.35));
  }

  // Промежуточные лучи
  for (let i = 1; i < 8; i += 2) {
    const a = (i * 45 - 90) * (Math.PI / 180);
    const b = (i * 45 - 90 + 90) * (Math.PI / 180);
    const tipX = cx + Math.cos(a) * R * 0.66;
    const tipY = cy + Math.sin(a) * R * 0.66;
    const side1X = cx + Math.cos(b) * R * 0.14;
    const side1Y = cy + Math.sin(b) * R * 0.14;
    const side2X = cx - Math.cos(b) * R * 0.14;
    const side2Y = cy - Math.sin(b) * R * 0.14;
    const colA = cvet ? '#9e9b90' : '#d5d2c9';
    parts.push(path(`M${f(cx)} ${f(cy)}L${f(tipX)} ${f(tipY)}L${f(side1X)} ${f(side1Y)}Z`, { fill: colA, stroke: TUSH, lw: 0.35 }));
    parts.push(path(`M${f(cx)} ${f(cy)}L${f(tipX)} ${f(tipY)}L${f(side2X)} ${f(side2Y)}Z`, { fill: '#fff', stroke: TUSH, lw: 0.35 }));
  }

  // Основные лучи
  for (let i = 0; i < 8; i += 2) {
    const a = (i * 45 - 90) * (Math.PI / 180);
    const b = (i * 45 - 90 + 90) * (Math.PI / 180);
    const tipX = cx + Math.cos(a) * R * 0.85;
    const tipY = cy + Math.sin(a) * R * 0.85;
    const side1X = cx + Math.cos(b) * R * 0.18;
    const side1Y = cy + Math.sin(b) * R * 0.18;
    const side2X = cx - Math.cos(b) * R * 0.18;
    const side2Y = cy - Math.sin(b) * R * 0.18;
    const fill1 = cvet ? (i === 0 ? SIN : i === 4 ? KRAS : TUSH) : '#555555';
    parts.push(path(`M${f(cx)} ${f(cy)}L${f(tipX)} ${f(tipY)}L${f(side1X)} ${f(side1Y)}Z`, { fill: fill1, stroke: TUSH, lw: 0.45 }));
    parts.push(path(`M${f(cx)} ${f(cy)}L${f(tipX)} ${f(tipY)}L${f(side2X)} ${f(side2Y)}Z`, { fill: '#fff', stroke: TUSH, lw: 0.45 }));
  }

  parts.push(circle(cx, cy, R * 0.08, { fill: cvet ? ZHEL : '#fff', stroke: TUSH, lw: 0.45 }));

  // Подписи и пустые рамки вокруг розы
  const dist = R + (pustyeRamki ? 15 : 10);
  for (let i = 0; i < 8; i++) {
    const st = STORONY[i];
    const a = (i * 45 - 90) * (Math.PI / 180);
    const lx = cx + Math.cos(a) * dist;
    const ly = cy + Math.sin(a) * dist;
    if (pustyeRamki) {
      const bw = 24;
      const bh = 10;
      parts.push(rect(lx - bw / 2, ly - bh / 2, bw, bh, { fill: '#fff', stroke: TUSH, lw: 0.45 }));
      if (otvet) {
        parts.push(txt(st.sokr, lx, ly + 2.2, 5.4, { c: CVET_OTV, zhirno: true }));
      }
    } else if (podpisi) {
      const col = cvet && i === 0 ? SIN : cvet && i === 4 ? KRAS : TUSH;
      parts.push(txt(st.sokr, lx, ly + 1.8, st.osnovnaya ? 6.4 : 5.2, { c: col, zhirno: true }));
      if (ugolText) {
        parts.push(txt(`${st.ugol}°`, lx, ly + 6.4, 4.4, { c: SER }));
      }
    }
  }
  return parts;
}

/** 1–2. Памятка: роза сторон горизонта (цветная и чёрно-белая). */
function listRoza(cvet) {
  const out = [
    ...shapka(
      cvet ? 'Роза сторон горизонта' : 'Роза сторон горизонта (чёрно-белая)',
      'Четыре основные стороны, четыре промежуточные и азимут от 0° до 360°',
    ),
    ...roza(W / 2, 108, 56, { cvet, podpisi: true, ugol: true }),
  ];

  // Таблица 8 сторон
  const ty = 186;
  const rh = 9.2;
  const cols = [12, 58, 84, 114, 198];
  const headers = ['Сторона', 'Код', 'Азимут', 'Что напротив'];
  out.push(rect(12, ty, 186, rh, { fill: cvet ? SVETLO_ZHEL : '#eeeeee', stroke: TUSH, lw: 0.45 }));
  headers.forEach((h, i) => {
    out.push(txt(h, (cols[i] + cols[i + 1]) / 2, ty + 6.3, 4.6, { zhirno: true }));
  });
  STORONY.forEach((st, idx) => {
    const y = ty + rh * (idx + 1);
    const bg = cvet && st.osnovnaya ? '#fffdf3' : '#fff';
    out.push(rect(12, y, 186, rh, { fill: bg, stroke: LIN, lw: 0.3 }));
    const protiv = STORONY[st.protiv];
    out.push(txt(st.imya, cols[0] + 3, y + 6.2, 4.6, { sleva: true, zhirno: st.osnovnaya }));
    out.push(txt(st.sokr, (cols[1] + cols[2]) / 2, y + 6.2, 4.6, { zhirno: true, c: cvet && st.kod === 'N' ? SIN : cvet && st.kod === 'S' ? KRAS : TUSH }));
    out.push(txt(`${st.ugol}°`, (cols[2] + cols[3]) / 2, y + 6.2, 4.6));
    out.push(txt(`${protiv.imya} (${protiv.sokr})`, (cols[3] + cols[4]) / 2, y + 6.2, 4.6));
  });
  out.push(rect(12, ty, 186, rh * 9, { fill: 'none', stroke: TUSH, lw: 0.45 }));

  out.push(txt('Запоминалка: «Снеговик Везёт Юбку Зимой» – Север, Восток, Юг, Запад', W / 2, 276, 4.5, { c: TUSH }));
  return out;
}

/** 3. Компас-вертушка для вырезания. */
function listVertushka() {
  const out = [
    ...shapka(
      'Компас-вертушка для вырезания',
      'Вырежи круг и стрелку по штрихам. Соедини в центре кнопкой-гвоздиком',
    ),
  ];

  // Круг-основание с пунктирным контуром для вырезания
  const cx = W / 2;
  const cy = 114;
  const R = 64;
  out.push(circle(cx, cy, R + 3, { fill: 'none', stroke: SER, lw: 0.45 }));
  out.push(circle(cx, cy, R, { fill: '#fff', stroke: TUSH, lw: 0.7 }));
  out.push(circle(cx, cy, R * 0.8, { fill: 'none', stroke: LIN, lw: 0.35 }));

  for (let i = 0; i < 8; i++) {
    const st = STORONY[i];
    const a = (i * 45 - 90) * (Math.PI / 180);
    const x1 = cx + Math.cos(a) * R * 0.95;
    const y1 = cy + Math.sin(a) * R * 0.95;
    const x2 = cx + Math.cos(a) * R;
    const y2 = cy + Math.sin(a) * R;
    out.push(line(x1, y1, x2, y2, TUSH, st.osnovnaya ? 0.65 : 0.4));
    const tx = cx + Math.cos(a) * R * 0.63;
    const ty = cy + Math.sin(a) * R * 0.63 + 2.2;
    out.push(txt(st.sokr, tx, ty, st.osnovnaya ? 7.2 : 5.4, {
      c: st.kod === 'N' ? SIN : st.kod === 'S' ? KRAS : TUSH,
      zhirno: true,
    }));
    const ux = cx + Math.cos(a) * R * 0.84;
    const uy = cy + Math.sin(a) * R * 0.84 + 1.4;
    out.push(txt(`${st.ugol}°`, ux, uy, 4.4, { c: SER }));
  }
  // Центр для кнопки
  out.push(circle(cx, cy, 3.2, { fill: ZHEL, stroke: TUSH, lw: 0.45 }));
  out.push(circle(cx, cy, 0.9, { fill: TUSH, stroke: TUSH, lw: 0.2 }));

  // Стрелка для вырезания внизу
  out.push(txt('Вырежи эту стрелку и прикрепи к центру круга:', W / 2, 198, 4.8, { zhirno: true }));
  const ay = 224;
  out.push(rect(28, 206, 154, 36, { fill: 'none', stroke: SER, lw: 0.4 }));
  // Стрелка: синяя налево (север), красная направо (юг)
  out.push(path(`M105 ${ay}L40 ${ay}L105 ${ay - 10}Z`, { fill: SIN, stroke: TUSH, lw: 0.5 }));
  out.push(path(`M105 ${ay}L40 ${ay}L105 ${ay + 10}Z`, { fill: '#6c9be0', stroke: TUSH, lw: 0.5 }));
  out.push(path(`M105 ${ay}L170 ${ay}L105 ${ay - 10}Z`, { fill: KRAS, stroke: TUSH, lw: 0.5 }));
  out.push(path(`M105 ${ay}L170 ${ay}L105 ${ay + 10}Z`, { fill: '#e5738c', stroke: TUSH, lw: 0.5 }));
  out.push(circle(105, ay, 3.2, { fill: '#fff', stroke: TUSH, lw: 0.5 }));
  out.push(circle(105, ay, 0.9, { fill: TUSH, stroke: TUSH, lw: 0.2 }));
  out.push(txt('Север (С)', 68, 249, 4.6, { c: SIN, zhirno: true }));
  out.push(txt('Юг (Ю)', 142, 249, 4.6, { c: KRAS, zhirno: true }));

  out.push(txt('Совет: наклей лист на плотный картон, чтобы вертушка не мялась.', W / 2, 266, 4.6, { c: TUSH }));
  out.push(txt('Прокол в центре делает взрослый.', W / 2, 274, 4.5, { c: SER }));
  return out;
}

/** 4. Подпиши стороны. */
function listPodpishi(otvet = false) {
  const out = [
    ...shapka(
      otvet ? 'Подпиши стороны – ответы' : 'Подпиши стороны горизонта',
      otvet ? 'Верные ответы выделены розовым цветом' : 'Впиши сокращения С, СВ, В, ЮВ, Ю, ЮЗ, З, СЗ и ответь на вопросы',
    ),
    ...roza(W / 2, 108, 48, { cvet: false, podpisi: false, ugol: false, pustyeRamki: true, otvet }),
  ];

  const voprosy = [
    ['1. Сторона между севером и востоком:', 'северо-восток (СВ)'],
    ['2. Сторона между югом и западом:', 'юго-запад (ЮЗ)'],
    ['3. Сторона между севером и западом:', 'северо-запад (СЗ)'],
    ['4. Сторона между югом и востоком:', 'юго-восток (ЮВ)'],
    ['5. Если лицом на север, что справа:', 'восток (В)'],
    ['6. Если лицом на юг, что слева:', 'восток (В)'],
    ['7. Азимут востока:', '90°'],
    ['8. Азимут юга:', '180°'],
  ];
  let y = 186;
  out.push(txt('Ответь коротко:', 14, y, 5.2, { sleva: true, zhirno: true }));
  y += 10;
  for (const [q, a] of voprosy) {
    out.push(txt(q, 14, y, 4.8, { sleva: true }));
    out.push(line(120, y + 1.5, 196, y + 1.5, TUSH, 0.4));
    if (otvet) out.push(txt(a, 124, y - 0.5, 4.7, { sleva: true, c: CVET_OTV, zhirno: true }));
    y += 11.2;
  }
  return out;
}

/** 5. Маршрут по клеткам. */
function listMarshrut(otvet = false) {
  const out = [
    ...shapka(
      otvet ? 'Маршрут по клеткам – ответы' : 'Маршрут по клеткам',
      otvet ? 'Ответы выделены розовым цветом' : 'Сверху север (С), справа восток (В). Прочитай план и впиши сторону',
    ),
  ];

  // Сетка 10 × 10 клеток по 12 мм
  const n = 10;
  const cell = 12;
  const ox = (W - n * cell) / 2;
  const oy = 52;
  for (let i = 0; i <= n; i++) {
    out.push(line(ox + i * cell, oy, ox + i * cell, oy + n * cell, LIN, 0.35));
    out.push(line(ox, oy + i * cell, ox + n * cell, oy + i * cell, LIN, 0.35));
  }
  out.push(rect(ox, oy, n * cell, n * cell, { fill: 'none', stroke: TUSH, lw: 0.6 }));
  out.push(txt('С (верх)', W / 2, oy - 5, 4.8, { c: SIN, zhirno: true }));
  out.push(txt('Ю (низ)', W / 2, oy + n * cell + 8, 4.8, { c: KRAS, zhirno: true }));
  out.push(txt('З', ox - 7, oy + (n * cell) / 2 + 2, 5.2, { zhirno: true }));
  out.push(txt('В', ox + n * cell + 7, oy + (n * cell) / 2 + 2, 5.2, { zhirno: true }));

  const tochki = [
    [1, 8, 'Д', 'Дом'],
    [1, 2, 'Ш', 'Школа'],
    [7, 2, 'П', 'Парк'],
    [7, 8, 'Р', 'Река'],
    [4, 5, 'М', 'Мост'],
  ];
  for (const [cx, cy, bukva] of tochki) {
    const px = ox + cx * cell + cell / 2;
    const py = oy + cy * cell + cell / 2;
    out.push(circle(px, py, 4.2, { fill: ZEL, stroke: TUSH, lw: 0.4 }));
    out.push(txt(bukva, px, py + 1.8, 4.6, { c: '#fff', zhirno: true }));
  }
  out.push(txt('Д – дом   Ш – школа   П – парк   Р – река   М – мост', W / 2, oy + n * cell + 17, 4.6, { c: TUSH }));

  if (otvet) {
    // Показываем стрелку Д → Ш → П → Р
    const pt = (c, r) => [ox + c * cell + cell / 2, oy + r * cell + cell / 2];
    const [dx, dy] = pt(1, 8);
    const [sx, sy] = pt(1, 2);
    const [px, py] = pt(7, 2);
    const [rx, ry] = pt(7, 8);
    out.push(line(dx, dy, sx, sy, CVET_OTV, 0.7));
    out.push(line(sx, sy, px, py, CVET_OTV, 0.7));
    out.push(line(px, py, rx, ry, CVET_OTV, 0.7));
  }

  const zad = [
    ['1. От дома (Д) до школы (Ш):', 'на север, 6 кл.'],
    ['2. От школы (Ш) до парка (П):', 'на восток, 6 кл.'],
    ['3. От парка (П) до реки (Р):', 'на юг, 6 кл.'],
    ['4. От дома (Д) до моста (М):', 'на северо-восток'],
    ['5. От моста (М) до реки (Р):', 'на юго-восток'],
    ['6. От парка (П) до дома (Д):', 'на юго-запад'],
  ];
  let y = 205;
  out.push(txt('Запиши направление (и число клеток, если путь прямой):', 14, y, 4.8, { sleva: true, zhirno: true }));
  y += 10;
  for (const [q, a] of zad) {
    out.push(txt(q, 14, y, 4.7, { sleva: true }));
    out.push(line(108, y + 1.5, 196, y + 1.5, TUSH, 0.4));
    if (otvet) out.push(txt(a, 112, y - 0.5, 4.6, { sleva: true, c: CVET_OTV, zhirno: true }));
    y += 11;
  }
  return out;
}

/** 6. Что напротив. */
function listNaprotiv(otvet = false) {
  const out = [
    ...shapka(
      otvet ? 'Что напротив – ответы' : 'Что напротив и какой азимут',
      otvet ? 'Верные ответы выделены розовым цветом' : 'Заполни пропуски в таблице и соедини противоположные стороны',
    ),
  ];

  // Таблица на 8 строк
  const ty = 42;
  const rh = 13;
  const cols = [12, 66, 130, 166, 198];
  out.push(rect(12, ty, 186, rh, { fill: SVETLO_ZHEL, stroke: TUSH, lw: 0.45 }));
  ['Сторона', 'Что напротив', 'Азимут', 'Код'].forEach((h, i) => {
    out.push(txt(h, (cols[i] + cols[i + 1]) / 2, ty + 8.3, 4.8, { zhirno: true }));
  });
  STORONY.forEach((st, idx) => {
    const y = ty + rh * (idx + 1);
    const pr = STORONY[st.protiv];
    out.push(rect(12, y, 186, rh, { fill: '#fff', stroke: LIN, lw: 0.35 }));
    out.push(txt(st.imya, cols[0] + 4, y + 8.2, 4.8, { sleva: true, zhirno: true }));
    if (otvet) {
      out.push(txt(pr.imya, (cols[1] + cols[2]) / 2, y + 8.2, 4.7, { c: CVET_OTV, zhirno: true }));
      out.push(txt(`${st.ugol}°`, (cols[2] + cols[3]) / 2, y + 8.2, 4.7, { c: CVET_OTV, zhirno: true }));
      out.push(txt(st.sokr, (cols[3] + cols[4]) / 2, y + 8.2, 4.7, { c: CVET_OTV, zhirno: true }));
    }
  });
  out.push(rect(12, ty, 186, rh * 9, { fill: 'none', stroke: TUSH, lw: 0.5 }));

  // Соедини пары
  out.push(txt('Соедини линией противоположные стороны:', 14, 174, 5.2, { sleva: true, zhirno: true }));
  const left = ['Север', 'Восток', 'Северо-восток', 'Северо-запад'];
  const right = ['Юго-запад', 'Запад', 'Юго-восток', 'Юг'];
  const pairs = [3, 1, 0, 2]; // индекс в right для каждого left
  left.forEach((t, i) => {
    const y = 190 + i * 18;
    out.push(rect(16, y - 6, 56, 12, { fill: '#fff', stroke: TUSH, lw: 0.45 }));
    out.push(txt(t, 44, y + 2, 4.7, { zhirno: true }));
    out.push(circle(75, y, 1.5, { fill: TUSH, stroke: TUSH, lw: 0.3 }));
  });
  right.forEach((t, j) => {
    const y = 190 + j * 18;
    out.push(rect(138, y - 6, 56, 12, { fill: '#fff', stroke: TUSH, lw: 0.45 }));
    out.push(txt(t, 166, y + 2, 4.7, { zhirno: true }));
    out.push(circle(135, y, 1.5, { fill: TUSH, stroke: TUSH, lw: 0.3 }));
  });
  if (otvet) {
    pairs.forEach((j, i) => {
      out.push(line(75, 190 + i * 18, 135, 190 + j * 18, CVET_OTV, 0.7));
    });
  }

  out.push(txt('Правило: разница между противоположными сторонами всегда равна 180°.', W / 2, 266, 4.6, { c: TUSH }));
  out.push(txt('Проверка: 45° + 180° = 225° (северо-восток и юго-запад).', W / 2, 274, 4.5, { c: SER }));
  return out;
}

/** 7. Солнце в полдень. */
function listSolnce(otvet = false) {
  const out = [
    ...shapka(
      otvet ? 'Солнце в полдень – ответы' : 'Солнце в полдень и тень',
      otvet ? 'Верные ответы выделены розовым цветом' : 'Нарисуй тень от столбика и подпиши стороны горизонта',
    ),
  ];

  const sceny = [
    ['Утро (равноденствие)', 'Солнце на востоке', 'На запад', 162, 74, 60, 74],
    ['Полдень (Россия)', 'Солнце на юге', 'На север', 105, 114, 105, 166],
    ['Вечер (равноденствие)', 'Солнце на западе', 'На восток', 48, 214, 150, 214],
  ];

  sceny.forEach(([nazv, gde, ten, sx, sy, tx, ty], idx) => {
    const by = 42 + idx * 78;
    out.push(rect(12, by, 186, 68, { fill: '#fff', stroke: TUSH, lw: 0.45 }));
    out.push(txt(nazv, 18, by + 9, 5.2, { sleva: true, zhirno: true }));
    out.push(txt(`${gde}. Куда падает тень?`, 18, by + 17, 4.5, { sleva: true, c: SER }));
    out.push(line(124, by + 18, 192, by + 18, TUSH, 0.35));
    if (otvet) out.push(txt(ten, 158, by + 16, 4.7, { c: CVET_OTV, zhirno: true }));

    // Небольшой компас в углу сцены
    const cx = 36;
    const cy = by + 44;
    out.push(circle(cx, cy, 13, { fill: SVETLO_SIN, stroke: TUSH, lw: 0.35 }));
    out.push(txt('С', cx, cy - 7, 4.4, { c: SIN, zhirno: true }));
    out.push(txt('Ю', cx, cy + 10.5, 4.4, { c: KRAS, zhirno: true }));
    out.push(txt('З', cx - 9, cy + 1.6, 4.4, { zhirno: true }));
    out.push(txt('В', cx + 9, cy + 1.6, 4.4, { zhirno: true }));

    // Столбик в центре справа
    const px = 114;
    const py = idx === 1 ? by + 36 : by + 45;
    out.push(circle(px, py, 3, { fill: TUSH, stroke: TUSH, lw: 0.3 }));
    out.push(txt('палка', idx === 1 ? px + 12 : px, idx === 1 ? py + 1.5 : py + 9, 4.4, { c: SER }));

    // Солнце
    const sunX = idx === 0 ? 172 : idx === 1 ? 114 : 66;
    const sunY = idx === 1 ? by + 58 : by + 45;
    out.push(circle(sunX, sunY, 6, { fill: ZHEL, stroke: '#d49a00', lw: 0.45 }));

    if (otvet) {
      const endX = idx === 0 ? 78 : idx === 1 ? 114 : 152;
      const endY = idx === 1 ? by + 20 : py;
      out.push(line(px, py, endX, endY, CVET_OTV, 1.4));
      out.push(txt('тень', idx === 0 ? 92 : idx === 1 ? 104 : 136, idx === 1 ? by + 28 : py - 3, 4.4, { c: CVET_OTV, zhirno: true }));
    }
    void sx; void sy; void tx; void ty;
  });

  out.push(txt('Запомни: тень всегда уходит в сторону, противоположную солнцу.', W / 2, 276, 4.6, { c: TUSH }));
  return out;
}

/** 8. Общий лист ответов (по 4 блокам заданий). */
function listOtvety() {
  const out = [
    ...shapka('Ответы к листам «Стороны горизонта»', 'Проверьте себя по всем четырём заданиям. Ответы выделены розовым'),
  ];

  // Блок 1: Подпиши стороны
  out.push(rect(12, 40, 186, 56, { fill: '#fff', stroke: TUSH, lw: 0.45 }));
  out.push(txt('1. Подпиши стороны горизонта', 18, 50, 5.2, { sleva: true, zhirno: true }));
  out.push(txt('По кругу от верха: С, СВ, В, ЮВ, Ю, ЮЗ, З, СЗ.', 18, 59, 4.6, { sleva: true, c: CVET_OTV, zhirno: true }));
  out.push(txt('1. СВ   2. ЮЗ   3. СЗ   4. ЮВ', 18, 69, 4.6, { sleva: true, c: CVET_OTV }));
  out.push(txt('5. восток (В)   6. восток (В)   7. 90°   8. 180°', 18, 79, 4.6, { sleva: true, c: CVET_OTV }));
  out.push(txt('Напротив севера – юг, напротив востока – запад.', 18, 89, 4.4, { sleva: true, c: SER }));

  // Блок 2: Маршрут по клеткам
  out.push(rect(12, 104, 186, 56, { fill: '#fff', stroke: TUSH, lw: 0.45 }));
  out.push(txt('2. Маршрут по клеткам', 18, 114, 5.2, { sleva: true, zhirno: true }));
  out.push(txt('1. Д → Ш: на север, 6 кл.    2. Ш → П: на восток, 6 кл.', 18, 125, 4.6, { sleva: true, c: CVET_OTV }));
  out.push(txt('3. П → Р: на юг, 6 кл.       4. Д → М: на северо-восток', 18, 136, 4.6, { sleva: true, c: CVET_OTV }));
  out.push(txt('5. М → Р: на юго-восток      6. П → Д: на юго-запад', 18, 147, 4.6, { sleva: true, c: CVET_OTV }));

  // Блок 3: Что напротив и азимут
  out.push(rect(12, 168, 186, 54, { fill: '#fff', stroke: TUSH, lw: 0.45 }));
  out.push(txt('3. Что напротив и какой азимут', 18, 178, 5.2, { sleva: true, zhirno: true }));
  out.push(txt('С ↔ Ю (0° и 180°)     В ↔ З (90° и 270°)', 18, 190, 4.6, { sleva: true, c: CVET_OTV }));
  out.push(txt('СВ ↔ ЮЗ (45° и 225°)  ЮВ ↔ СЗ (135° и 315°)', 18, 201, 4.6, { sleva: true, c: CVET_OTV }));
  out.push(txt('Пары: С–Ю, В–З, СВ–ЮЗ, СЗ–ЮВ.', 18, 212, 4.6, { sleva: true, c: CVET_OTV }));

  // Блок 4: Солнце в полдень
  out.push(rect(12, 230, 186, 44, { fill: '#fff', stroke: TUSH, lw: 0.45 }));
  out.push(txt('4. Солнце в полдень и тень', 18, 240, 5.2, { sleva: true, zhirno: true }));
  out.push(txt('Утром тень на запад. В полдень – на север. Вечером – на восток.', 18, 252, 4.6, { sleva: true, c: CVET_OTV }));
  out.push(txt('В полдень в России солнце стоит на юге.', 18, 263, 4.6, { sleva: true, c: CVET_OTV }));

  return out;
}

export const LISTY_VIDY = [
  'roza-cvetnaya',
  'roza-chb',
  'kompas-vertushka',
  'podpishi-storony',
  'marshrut-po-kletkam',
  'chto-naprotiv',
  'solnce-v-polden',
  'otvety',
];

export function listyGorizont(vid = 'roza-cvetnaya') {
  switch (vid) {
    case 'roza-cvetnaya': return [listRoza(true)];
    case 'roza-chb': return [listRoza(false)];
    case 'kompas-vertushka': return [listVertushka()];
    case 'podpishi-storony': return [listPodpishi(false)];
    case 'marshrut-po-kletkam': return [listMarshrut(false)];
    case 'chto-naprotiv': return [listNaprotiv(false)];
    case 'solnce-v-polden': return [listSolnce(false)];
    case 'otvety': return [listOtvety()];
    default: throw new RangeError(`Неизвестный лист: ${vid}`);
  }
}

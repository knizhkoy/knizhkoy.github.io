// 6 наборов листов А4 для страницы «Формулы площадей»: плакат, карточки, найди площадь (2 уровня), на клетках, составные фигуры, проверочная.
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { ploshchadPoTochkam } from '../../site/js/engine/formpl.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { text } from './listy.mjs';

const put = (d, o) => ({ d, m: [0, 0, 1], ...o });
const f1 = (v) => v.toFixed(1);
const SER = '#777';

/** Мини-чертежи фигур для плаката и карточек (вписаны в x, y, w, h в мм). */
function risFig(tip, x, y, w, h) {
  const cx = x + w / 2; const cy = y + h / 2;
  const z = { fill: '#fff3c9', stroke: '#222', lw: 0.45 };
  if (tip === 'kv') {
    const s = Math.min(w, h) * 0.62;
    return [pole(cx - s / 2, cy - s / 2, s, s, '#fff3c9', 0.45), T('a', cx, cy + s / 2 + 4, 3.6)];
  }
  if (tip === 'pr') {
    const pw = w * 0.72; const ph = h * 0.5;
    return [pole(cx - pw / 2, cy - ph / 2, pw, ph, '#fff3c9', 0.45), T('a', cx, cy + ph / 2 + 4, 3.6), T('b', cx + pw / 2 + 3.2, cy + 1.2, 3.6)];
  }
  if (tip === 'pa') {
    const bw = w * 0.62; const bh = h * 0.52; const sk = bw * 0.25;
    const x0 = cx - (bw + sk) / 2; const y0 = cy + bh / 2;
    return [put(`M${f1(x0)} ${f1(y0)}L${f1(x0 + bw)} ${f1(y0)}L${f1(x0 + bw + sk)} ${f1(y0 - bh)}L${f1(x0 + sk)} ${f1(y0 - bh)}Z`, z), liniya(x0 + sk, y0, x0 + sk, y0 - bh, 0.35, OTV), T('a', x0 + bw / 2, y0 + 4, 3.6), T('h', x0 + sk + 2.8, cy + 1, 3.5, { c: OTV })];
  }
  if (tip === 'ro') {
    const rw = w * 0.36; const rh = h * 0.32;
    return [put(`M${f1(cx - rw)} ${f1(cy)}L${f1(cx)} ${f1(cy - rh)}L${f1(cx + rw)} ${f1(cy)}L${f1(cx)} ${f1(cy + rh)}Z`, z), liniya(cx - rw, cy, cx + rw, cy, 0.3, OTV), liniya(cx, cy - rh, cx, cy + rh, 0.3, OTV), T('d₁', cx + rw / 2, cy - 1.6, 3.4, { c: OTV }), T('d₂', cx + 3.4, cy + rh / 2, 3.4, { c: OTV })];
  }
  if (tip === 'tr') {
    const bw = w * 0.72; const bh = h * 0.56; const x0 = cx - bw / 2; const y0 = cy + bh / 2; const hx = x0 + bw * 0.38;
    return [put(`M${f1(x0)} ${f1(y0)}L${f1(x0 + bw)} ${f1(y0)}L${f1(hx)} ${f1(y0 - bh)}Z`, z), liniya(hx, y0, hx, y0 - bh, 0.35, OTV), T('a', cx, y0 + 4, 3.6), T('h', hx + 2.8, cy + 2, 3.5, { c: OTV })];
  }
  if (tip === 'tp') {
    const b1 = w * 0.74; const b2 = w * 0.42; const bh = h * 0.52; const x0 = cx - b1 / 2; const y0 = cy + bh / 2; const dx = (b1 - b2) * 0.45;
    return [put(`M${f1(x0)} ${f1(y0)}L${f1(x0 + b1)} ${f1(y0)}L${f1(x0 + dx + b2)} ${f1(y0 - bh)}L${f1(x0 + dx)} ${f1(y0 - bh)}Z`, z), liniya(x0 + dx, y0, x0 + dx, y0 - bh, 0.35, OTV), T('a', cx, y0 + 4, 3.6), T('b', x0 + dx + b2 / 2, y0 - bh - 1.6, 3.6), T('h', x0 + dx + 2.8, cy + 1, 3.5, { c: OTV })];
  }
  if (tip === 'pt') {
    const bw = w * 0.62; const bh = h * 0.56; const x0 = cx - bw / 2; const y0 = cy + bh / 2;
    return [put(`M${f1(x0)} ${f1(y0)}L${f1(x0 + bw)} ${f1(y0)}L${f1(x0)} ${f1(y0 - bh)}Z`, z), pole(x0, y0 - 2.5, 2.5, 2.5, 'none', 0.3), T('a', cx, y0 + 4, 3.6), T('b', x0 - 2.8, cy + 1, 3.6)];
  }
  if (tip === 'kr') {
    const r = Math.min(w, h) * 0.32;
    return [put(`M${f1(cx + r)} ${f1(cy)}A${f1(r)} ${f1(r)} 0 1 0 ${f1(cx - r)} ${f1(cy)}A${f1(r)} ${f1(r)} 0 1 0 ${f1(cx + r)} ${f1(cy)}Z`, z), liniya(cx, cy, cx + r, cy, 0.35, OTV), T('r', cx + r / 2, cy - 1.5, 3.6, { c: OTV })];
  }
  if (tip === 'sk') {
    const r = Math.min(w, h) * 0.5; const ang = 65 * Math.PI / 180;
    return [put(`M${f1(cx - r * 0.4)} ${f1(cy + r * 0.4)}L${f1(cx + r * 0.6)} ${f1(cy + r * 0.4)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(cx - r * 0.4 + r * Math.cos(ang))} ${f1(cy + r * 0.4 - r * Math.sin(ang))}Z`, z), T('r', cx + 1.5, cy + r * 0.4 + 4, 3.4, { c: OTV }), T('n°', cx - r * 0.4 + 5.6, cy + r * 0.4 - 2, 3.4)];
  }
  if (tip === 'ko') {
    const R = Math.min(w, h) * 0.33; const r = R * 0.52;
    return [put(`M${f1(cx + R)} ${f1(cy)}A${f1(R)} ${f1(R)} 0 1 0 ${f1(cx - R)} ${f1(cy)}A${f1(R)} ${f1(R)} 0 1 0 ${f1(cx + R)} ${f1(cy)}Z`, { fill: '#ffe27a', stroke: '#222', lw: 0.45 }), put(`M${f1(cx + r)} ${f1(cy)}A${f1(r)} ${f1(r)} 0 1 0 ${f1(cx - r)} ${f1(cy)}A${f1(r)} ${f1(r)} 0 1 0 ${f1(cx + r)} ${f1(cy)}Z`, { fill: '#fff', stroke: '#222', lw: 0.4 }), liniya(cx, cy, cx + R, cy, 0.3, OTV), T('R', cx + R * 0.75, cy - 1.5, 3.2, { c: OTV }), T('r', cx - r * 0.4, cy + 4, 3.2, { c: '#2a5db0' })];
  }
  return [];
}

const ne = (f) => f.split(';  ').map((s) => s.replaceAll(' ', '\u00a0')).join('; ');
const PLAKAT_ITEMS = [
  ['kv', 'Квадрат', 'S = a²;  S = d² : 2'],
  ['pr', 'Прямоугольник', 'S = a · b'],
  ['pa', 'Параллелограмм', 'S = a · h;  S = a · b · sin α'],
  ['ro', 'Ромб', 'S = d₁ · d₂ : 2;  S = a · h'],
  ['tr', 'Треугольник', 'S = a · h : 2;  S = ½ · a · b · sin γ'],
  ['pt', 'Прямоуг. треугольник', 'S = a · b : 2'],
  ['tp', 'Трапеция', 'S = (a + b) : 2 · h;  S = m · h'],
  ['kr', 'Круг', 'S = π · r²;  S = π · d² : 4'],
  ['sk', 'Сектор круга', 'S = πr² · n : 360;  S = r · l : 2'],
  ['ko', 'Кольцо', 'S = π · (R² − r²)'],
];

/* ---------- 1. Плакат формул ---------- */
const plakatList = () => {
  const out = [...zagolovok('Формулы площадей фигур', 'сохрани и держи перед глазами при решении задач')];
  PLAKAT_ITEMS.forEach(([tip, nazv, f], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 12 + col * 95;
    const y = 34 + row * 41;
    out.push(pole(x, y, 91, 37, '#fff', 0.45));
    out.push(...risFig(tip, x + 2, y + 3, 30, 30));
    out.push(levo(nazv, x + 34, y + 12, 4.6, { zhirno: true }));
    const a = abzac(ne(f), x + 34, y + 21, 55, 4.3, { zhirno: true, c: OTV });
    out.push(...a.chasti);
  });
  out.push(pole(12, 241, 186, 36, '#fff3c9', 0.45));
  out.push(levo('Формула Герона (по трём сторонам)', 18, 250, 4.6, { zhirno: true }));
  out.push(levo('p = (a + b + c) : 2;   S = √(p(p − a)(p − b)(p − c))', 18, 258, 4.5, { zhirno: true, c: OTV }));
  out.push(levo('Формула Пика (на клетках):  S = В + Г : 2 − 1', 18, 267, 4.5, { zhirno: true }));
  out.push(levo('Единицы:  1 см² = 100 мм²;  1 м² = 100 дм² = 10 000 см²;  1 а = 100 м²;  1 га = 100 а', 18, 274, 3.8));
  return out;
};

/* ---------- 2. Шпаргалка-карточки для разрезания ---------- */
const kartochkiList = () => {
  const out = [...zagolovok('Карточки: формулы площадей', 'разрежь по пунктиру и повторяй формулы каждый день')];
  PLAKAT_ITEMS.forEach(([tip, nazv, f], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 14 + col * 93;
    const y = 34 + row * 48;
    out.push(put(`M${x} ${y}h89v44h-89Z`, { fill: '#fff', stroke: '#888', lw: 0.3 }));
    out.push(put(`M${x + 2} ${y + 2}h85v40h-85Z`, { fill: 'none', stroke: '#222', lw: 0.35 }));
    out.push(...risFig(tip, x + 4, y + 6, 30, 30));
    out.push(levo(nazv, x + 36, y + 15, 4.6, { zhirno: true }));
    const a = abzac(ne(f), x + 36, y + 25, 49, 4.2, { zhirno: true, c: OTV });
    out.push(...a.chasti);
  });
  out.push(T('Совет: загни правую половину карточки, назови формулу вслух и проверь себя.', 105, 281, 4, { c: '#444' }));
  return out;
};

/* ---------- 3. Найди площадь (два уровня) ---------- */
const NAYDI_U1 = [
  ['Квадрат со стороной 11 см.', 'S = 11² = 121 см²'],
  ['Прямоугольник со сторонами 14 см и 6 см.', 'S = 14 · 6 = 84 см²'],
  ['Параллелограмм: основание 13 см, высота 5 см.', 'S = 13 · 5 = 65 см²'],
  ['Ромб с диагоналями 14 см и 9 см.', 'S = 14 · 9 : 2 = 63 см²'],
  ['Треугольник: основание 16 см, высота 7 см.', 'S = 16 · 7 : 2 = 56 см²'],
  ['Трапеция: основания 8 см и 14 см, высота 6 см.', 'S = (8 + 14) : 2 · 6 = 66 см²'],
];
const NAYDI_U2 = [
  ['Равнобедренная трапеция: основания 6 см и 18 см, боковая сторона 10 см.', 'h = √(10² − 6²) = 8 см; S = (6 + 18) : 2 · 8 = 96 см²'],
  ['Треугольник со сторонами 7 см, 15 см и 20 см (формула Герона).', 'p = 21; S = √(21 · 14 · 6 · 1) = 42 см²'],
  ['Сектор круга: радиус 12 см, угол 60° (ответ запиши через π).', 'S = π · 144 · 60 : 360 = 24π см²'],
  ['Кольцо с радиусами 9 см и 5 см (ответ запиши через π).', 'S = π · (81 − 25) = 56π см²'],
  ['Правильный треугольник со стороной 8 см.', 'S = 64 · √3 : 4 = 16√3 ≈ 27,71 см²'],
];
const naydiList = (o) => {
  const out = [...zagolovok(o ? 'Найди площадь: ответы' : 'Найди площадь: два уровня', o ? '' : 'сначала реши уровень 1, потом попробуй уровень 2')];
  let y = 36;
  out.push(levo('Уровень 1 (основной)', 12, y, 5, { zhirno: true, c: OTV }));
  y += 8;
  NAYDI_U1.forEach(([q, otv], i) => {
    const a = abzac(`${i + 1}. ${q}`, 12, y, 186, 4.4);
    out.push(...a.chasti);
    y = a.niz;
    if (o) {
      const b = abzac(otv, 18, y + 1, 180, 4.4, { zhirno: true, c: OTV });
      out.push(...b.chasti);
      y = b.niz + 4;
    } else {
      out.push(liniya(18, y + 4, 198, y + 4, 0.25, SER));
      y += 11;
    }
  });
  y += 3;
  out.push(levo('Уровень 2 (потруднее)', 12, y, 5, { zhirno: true, c: OTV }));
  y += 8;
  NAYDI_U2.forEach(([q, otv], i) => {
    const a = abzac(`${i + 7}. ${q}`, 12, y, 186, 4.4);
    out.push(...a.chasti);
    y = a.niz;
    if (o) {
      const b = abzac(otv, 18, y + 1, 180, 4.4, { zhirno: true, c: OTV });
      out.push(...b.chasti);
      y = b.niz + 4;
    } else {
      out.push(liniya(18, y + 4, 198, y + 4, 0.25, SER));
      out.push(liniya(18, y + 12, 198, y + 12, 0.25, SER));
      y += 17;
    }
  });
  if (!o) out.push(levo('Подсказка: в задаче 7 сначала опусти высоту и примени теорему Пифагора.', 12, Math.min(280, Math.max(y + 4, 270)), 4, { c: '#444' }));
  else out.push(levo('Точные корни и π оставляй в ответе, приближённый знак пиши как «≈».', 12, Math.min(280, Math.max(y + 4, 266)), 4, { c: '#444' }));
  return out;
};

/* ---------- 4. Площадь на клетках ---------- */
const KLETKI_FIG = [
  [[1, 1], [6, 1], [4, 5]], // треугольник
  [[8, 1], [12, 1], [14, 5], [10, 5]], // параллелограмм
  [[1, 7], [6, 7], [5, 11], [2, 11]], // трапеция
  [[9, 7], [12, 10], [9, 13], [6, 10]], // ромб
  [[14, 7], [17, 7], [17, 13], [14, 11]], // четырёхугольник
  [[1, 14], [5, 14], [5, 16], [3, 16], [3, 19], [1, 19]], // Г-фигура
  [[7, 15], [12, 14], [11, 19], [8, 18]], // произвольный четырёхугольник
  [[13, 15], [17, 15], [15, 20]], // треугольник
];
const kletkiList = (o) => {
  const [x, y, k] = [15, 36, 10];
  const cv = ['#ffe27a', '#cfe3ff', '#d9f2dd', '#ffd9e6'];
  const out = [...zagolovok(o ? 'Площадь на клетках: ответы' : 'Площадь фигур на клетках', o ? '' : 'сторона клетки 1 см; используй формулу Пика: S = В + Г : 2 − 1')];
  KLETKI_FIG.forEach((F, i) => {
    const G = i === 5;
    const cx = G ? 2 : F.reduce((s, p) => s + p[0], 0) / F.length;
    const cy = G ? 15.5 : F.reduce((s, p) => s + p[1], 0) / F.length;
    const S = ploshchadPoTochkam(F);
    out.push(put(`M${F.map((p) => `${x + p[0] * k} ${y + p[1] * k}`).join('L')}Z`, { fill: cv[i % 4], stroke: '#222', lw: 0.55 }));
    out.push(T(o ? String(S).replace('.', ',') : i + 1, x + cx * k, y + cy * k + 1.8, o ? 5.6 : 4.8, { zhirno: true, ...(o ? { c: OTV } : {}) }));
  });
  for (let i = 0; i <= 18; i++) out.push(liniya(x + i * k, y, x + i * k, y + 21 * k, 0.16, '#9db7d6'));
  for (let j = 0; j <= 21; j++) out.push(liniya(x, y + j * k, x + 18 * k, y + j * k, 0.16, '#9db7d6'));
  if (o) {
    out.push(levo('Число внутри фигуры – её площадь в квадратных сантиметрах.', 15, 257, 4.3, { zhirno: true }));
    KLETKI_FIG.forEach((F, i) => {
      out.push(levo(`${i + 1}) ${String(ploshchadPoTochkam(F)).replace('.', ',')} см²`, 15 + (i % 4) * 44, 267 + Math.floor(i / 4) * 8, 4.3, { c: OTV, zhirno: true }));
    });
  } else {
    KLETKI_FIG.forEach((_, i) => {
      out.push(levo(`${i + 1}) _______ см²`, 15 + (i % 4) * 44, 258 + Math.floor(i / 4) * 11, 4.3));
    });
    out.push(levo('Сначала найди площадь простыми формулами, затем проверь по формуле Пика.', 15, 281, 4, { c: '#444' }));
  }
  return out;
};

/* ---------- 5. Составные фигуры ---------- */
const SOSTAVNYE = [
  ['Прямоугольник 12 × 7 см, из угла вырезали квадрат 3 × 3 см.', '12 · 7 − 3 · 3 = 84 − 9 = 75 см²'],
  ['Комната Г-формы: прямоугольник 6 × 5 м и рядом пристройка 3 × 2 м.', '6 · 5 + 3 · 2 = 30 + 6 = 36 м²'],
  ['Рамка для фото: внешний прямоугольник 20 × 15 см, окно внутри 14 × 9 см.', '20 · 15 − 14 · 9 = 300 − 126 = 174 см²'],
  ['Домик: квадрат 8 × 8 см и сверху треугольная крыша с высотой 5 см.', '8² + 8 · 5 : 2 = 64 + 20 = 84 см²'],
  ['Клумба: прямоугольник 10 × 6 м с двумя полукругами диаметром 6 м по бокам (через π).', '10 · 6 + π · 3² = 60 + 9π ≈ 88,27 м²'],
  ['П-образная деталь: большой прямоугольник 14 × 9 см без выреза 6 × 5 см.', '14 · 9 − 6 · 5 = 126 − 30 = 96 см²'],
];
const risSost = (i, x, y, w, h) => {
  const z = { fill: '#ffe27a', stroke: '#222', lw: 0.45 };
  if (i === 0) return [pole(x + 8, y + 6, 48, 28, '#ffe27a', 0.45), pole(x + 42, y + 6, 14, 14, '#fff', 0.4), T('12', x + 32, y + 39, 3.6), T('7', x + 4, y + 21, 3.6), T('3', x + 49, y + 14, 3.3, { c: OTV })];
  if (i === 1) return [put(`M${x + 8} ${y + 34}h50v-14h-18v-14h-32Z`, z), T('6', x + 24, y + 39, 3.6), T('5', x + 4, y + 21, 3.6), T('3', x + 49, y + 39, 3.6), T('2', x + 62, y + 28, 3.6)];
  if (i === 2) return [pole(x + 8, y + 5, 48, 30, '#ffe27a', 0.45), pole(x + 17, y + 12, 30, 16, '#fff', 0.4), T('20', x + 32, y + 39.5, 3.5), T('15', x + 4, y + 21, 3.5), T('14×9', x + 32, y + 21.5, 3.4, { c: OTV })];
  if (i === 3) return [pole(x + 16, y + 16, 30, 20, '#ffe27a', 0.45), put(`M${x + 16} ${y + 16}L${x + 31} ${y + 4}L${x + 46} ${y + 16}Z`, { fill: '#cfe3ff', stroke: '#222', lw: 0.45 }), liniya(x + 31, y + 4, x + 31, y + 16, 0.35, OTV), T('8', x + 31, y + 39.2, 3.6), T('5', x + 34, y + 12, 3.4, { c: OTV })];
  if (i === 4) {
    const r = 11;
    return [pole(x + 17, y + 9, 30, 22, '#ffe27a', 0.45), put(`M${x + 17} ${y + 9}A${r} ${r} 0 0 0 ${x + 17} ${y + 31}Z`, z), put(`M${x + 47} ${y + 9}A${r} ${r} 0 0 1 ${x + 47} ${y + 31}Z`, z), T('10', x + 32, y + 36, 3.6), T('6', x + 32, y + 21, 3.6)];
  }
  return [put(`M${x + 8} ${y + 6}h48v28h-14v-16h-20v16h-14Z`, z), T('14', x + 32, y + 39, 3.6), T('9', x + 4, y + 21, 3.6), T('6×5', x + 32, y + 28, 3.4, { c: OTV })];
};
const sostavnyeList = (o) => {
  const out = [...zagolovok(o ? 'Составные фигуры: ответы' : 'Составные фигуры: найди площадь', o ? '' : 'разбей фигуру на простые части или вычти пустой вырез')];
  SOSTAVNYE.forEach(([q, otv], i) => {
    const x = 12;
    const y = 34 + i * 41;
    out.push(pole(x, y, 186, 37, '#fff', 0.35));
    out.push(...risSost(i, x + 2, y - 4, 66, 36));
    const a = abzac(`${i + 1}. ${q}`, x + 72, y + 10, 110, 4.3);
    out.push(...a.chasti);
    if (o) {
      const b = abzac(otv, x + 72, a.niz + 3, 110, 4.3, { zhirno: true, c: OTV });
      out.push(...b.chasti);
    } else {
      out.push(levo('S =', x + 72, y + 30, 4.4));
      out.push(liniya(x + 81, y + 31, x + 180, y + 31, 0.25, SER));
    }
  });
  return out;
};

/* ---------- 6. Проверочная работа ---------- */
const PROVERKA = [
  ['У Миши участок 15 м на 20 м. Сколько это аров (соток)?', '15 · 20 = 300 м² = 3 а'],
  ['Катя вырезает квадрат со стороной 12 см. Чему равна его площадь?', 'S = 12² = 144 см²'],
  ['Найди площадь параллелограмма с основанием 15 см и высотой 8 см.', 'S = 15 · 8 = 120 см²'],
  ['Диагонали ромба 16 см и 10 см. Найди его площадь.', 'S = 16 · 10 : 2 = 80 см²'],
  ['У Пети треугольная клумба: основание 9 м, высота 4 м. Найди её площадь.', 'S = 9 · 4 : 2 = 18 м²'],
  ['Света чертит трапецию с основаниями 5 см и 11 см и высотой 7 см. Найди площадь.', 'S = (5 + 11) : 2 · 7 = 56 см²'],
  ['Найди площадь круга с диаметром 14 см (ответ запиши через π).', 'r = 7 см; S = π · 7² = 49π см²'],
  ['Пол в комнате Лены 5 м на 4 м, высота стен 2,6 м. Найди площадь стен без двери 0,9 × 2 м.', '2 · (5 + 4) · 2,6 − 0,9 · 2 = 46,8 − 1,8 = 45 м²'],
];

const proverochnayaList = (o) => {
  const base = zadaniya('Проверочная: формулы площадей', 'реши все 8 задач и запиши ответ с единицами измерения', PROVERKA, { otvety: o, strok: 2, verh: 38, shag: 9 });
  if (!o) return base;
  const tab = tablica(12, 186, [58, 128], 10, [
    ['Фигура', 'Формула площади'],
    ['Квадрат; прямоугольник', 'S = a²;  S = d² : 2;  S = a · b'],
    ['Параллелограмм; ромб', 'S = a · h;  S = d₁ · d₂ : 2'],
    ['Треугольник', 'S = a · h : 2;  S = a · b · sin γ : 2'],
    ['Трапеция', 'S = (a + b) : 2 · h;  S = m · h'],
    ['Круг; сектор; кольцо', 'S = πr²;  S = πr² · n : 360;  S = π(R² − r²)'],
  ], { size: 4.3, shapka: 10 });
  return [...base, levo('Справка: основные формулы площадей', 12, 180, 4.8, { zhirno: true, c: OTV }), ...tab.chasti, levo('Оценка: 8 верных – «5», 6–7 – «4», 4–5 – «3».', 12, tab.niz + 10, 4.3, { c: '#444' })];
};

export const NABORY = {
  formpl: nabor('formuly-ploshchadey', [
    { id: 'plakat', n: 'Плакат: формулы площадей', alt: 'плакат с формулами и чертежами десяти фигур', t: 'Плакат формул с чертежами', listy: listy(plakatList) },
    { id: 'kartochki', n: 'Карточки: формулы площадей', alt: 'десять карточек для разрезания и запоминания', t: 'Шпаргалка-карточки для разрезания', listy: listy(kartochkiList) },
    { id: 'naydi-ploshchad', n: 'Найди площадь: два уровня', alt: 'задания двух уровней сложности с ответами', t: 'Найди площадь: два уровня, с ответами', listy: dva(naydiList) },
    { id: 'na-kletkah', n: 'Площадь на клетках', alt: 'восемь фигур на сетке и формула Пика с ответами', t: 'Площадь на клетках, с ответами', listy: dva(kletkiList) },
    { id: 'sostavnye', n: 'Составные фигуры', alt: 'шесть составных фигур с чертежами и ответами', t: 'Составные фигуры, с ответами', listy: dva(sostavnyeList) },
    { id: 'proverochnaya', n: 'Проверочная: формулы площадей', alt: 'восемь задач для проверки знаний с ответами', t: 'Проверочная работа, с ответами', listy: dva(proverochnayaList) },
  ], [0, 3, 2, '#2a5db0'], ['Формулы площадей', 'таблица, задачи, карточки', `<rect x="24" y="28" width="38" height="38" fill="#ffe27a" stroke="#222" stroke-width="1.8"/><path d="M72 66H100L86 30Z" fill="#cfe3ff" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/>${text('S = a²', 43, 51, 8.2, 'b')}`]),
};

// Листы для печати к странице «Длина волны»: 6 наборов (памятка, шкала, цвета, задачи, по рисунку, единицы).
import { CVETA, LIST_ZADACHI, PEREVOD_ZADACHI, SHKALA_EM } from '../../site/js/engine/dlvolny-slova.js';
import { pish, znaki } from './indeksy.mjs';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const dva = (f) => listy(() => f(false), () => f(true));

const put = (d, o) => ({ d, m: [0, 0, 1], ...o });
const f1 = (n) => n.toFixed(2);
const SER = '#777';

// Строка из частей: ['lam'] – λ, ['nu'] – ν, ['arr'] – стрелка, ['^', '14'] – степень.
const slozhit = (parts) => parts.map((p) => (typeof p === 'string' ? p : p[0] === '^' ? `^{${p[1]}}` : { lam: 'λ', nu: 'ν', arr: '→' }[p[0]])).join('');
function richText(parts, x, y, size, { c = '#222', zhirno = false, center = false } = {}) {
  const s = slozhit(parts); const o = { c, ...(zhirno ? { zhirno } : {}) };
  return pish(s, center ? x - pish(s, 0, 0, size, o).w / 2 : x, y, size, o).out;
}

// Рисунок волны в миллиметрах для листов А4. Все подписи разведены по вертикали от линии волны и осей.
function volnaNaListe(x, y, w, h, {
  count = 2.5,
  amp = 10,
  lParts = [['lam']],
  showA = true,
  totalLabel = '',
  cvet = '#1e5bb8',
  showLamBracket = true,
  box = true,
} = {}) {
  const out = [];
  if (box) out.push(pole(x, y, w, h, '#fffdf3', 0.3));
  const x0 = x + 10;
  const x1 = x + w - 8;
  const yMid = y + h * 0.53;
  const drawW = x1 - x0;
  const lamW = drawW / count;
  const yCrest = yMid - amp;
  const yLamLine = yCrest - 5.5;
  const yLamText = yLamLine - 2.6;

  // Оси
  out.push(liniya(x0 - 4, yMid, x1 + 3, yMid, 0.3, '#666'));
  out.push(put(`M${f1(x1 + 1.5)} ${f1(yMid - 1.1)}L${f1(x1 + 3.5)} ${f1(yMid)}L${f1(x1 + 1.5)} ${f1(yMid + 1.1)}`, { stroke: '#666', lw: 0.3 }));
  out.push(liniya(x0, yMid + amp + 3.5, x0, yCrest - 3, 0.3, '#666'));
  out.push(put(`M${f1(x0 - 1.1)} ${f1(yCrest - 1.5)}L${f1(x0)} ${f1(yCrest - 3.5)}L${f1(x0 + 1.1)} ${f1(yCrest - 1.5)}`, { stroke: '#666', lw: 0.3 }));

  // Волна
  const pts = [];
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const px = x0 + (drawW * i) / steps;
    const py = yMid - amp * Math.sin((2 * Math.PI * (px - x0)) / lamW);
    pts.push(`${i === 0 ? 'M' : 'L'}${f1(px)} ${f1(py)}`);
  }
  out.push(put(pts.join(' '), { stroke: cvet, lw: 0.85 }));

  // Скобка длины волны между первыми двумя гребнями
  if (showLamBracket && count >= 1.5) {
    const c1 = x0 + lamW * 0.25;
    const c2 = x0 + lamW * 1.25;
    // Пунктир
    for (const cx of [c1, c2]) {
      const n = 4;
      for (let i = 0; i < n; i++) {
        const ya = yCrest - ((yCrest - yLamLine) * i) / n;
        const yb = yCrest - ((yCrest - yLamLine) * (i + 0.6)) / n;
        out.push(liniya(cx, ya, cx, yb, 0.28, OTV));
      }
    }
    out.push(liniya(c1, yLamLine, c2, yLamLine, 0.45, OTV));
    out.push(put(`M${f1(c1 + 1.6)} ${f1(yLamLine - 1.1)}L${f1(c1)} ${f1(yLamLine)}L${f1(c1 + 1.6)} ${f1(yLamLine + 1.1)}`, { stroke: OTV, lw: 0.4 }));
    out.push(put(`M${f1(c2 - 1.6)} ${f1(yLamLine - 1.1)}L${f1(c2)} ${f1(yLamLine)}L${f1(c2 - 1.6)} ${f1(yLamLine + 1.1)}`, { stroke: OTV, lw: 0.4 }));
    out.push(...richText(lParts, (c1 + c2) / 2, yLamText, 4.6, { c: OTV, zhirno: true, center: true }));
  }

  // Амплитуда на первом гребне (стрелка внутри, буква справа в чистом поле)
  if (showA) {
    const c1 = x0 + lamW * 0.25;
    out.push(liniya(c1, yMid, c1, yCrest, 0.5, '#1d7a37'));
    out.push(put(`M${f1(c1)} ${f1(yCrest)} m-0.8 0 a0.8 0.8 0 1 0 1.6 0 a0.8 0.8 0 1 0 -1.6 0`, { fill: '#1d7a37' }));
    out.push(levo('A', c1 + 2.0, yMid - amp * 0.45 + 1.4, 4.4, { c: '#1d7a37', zhirno: true }));
  }

  // Полная длина участка (под впадинами, с хорошим отступом)
  if (totalLabel) {
    const yBot = yMid + amp + 5.5;
    out.push(liniya(x0, yBot, x1, yBot, 0.35, '#444'));
    out.push(put(`M${f1(x0 + 1.5)} ${f1(yBot - 1)}L${f1(x0)} ${f1(yBot)}L${f1(x0 + 1.5)} ${f1(yBot + 1)}`, { stroke: '#444', lw: 0.35 }));
    out.push(put(`M${f1(x1 - 1.5)} ${f1(yBot - 1)}L${f1(x1)} ${f1(yBot)}L${f1(x1 - 1.5)} ${f1(yBot + 1)}`, { stroke: '#444', lw: 0.35 }));
    out.push(T(totalLabel, (x0 + x1) / 2, yBot + 4.8, 4.3, { c: '#222' }));
  }

  return out;
}

// ---------- 1. Памятка с рисунком волны ----------
const listPamyatka = () => {
  const out = [...zagolovok('Длина волны: памятка', 'формулы, единицы и скорости')];
  // Рисунок волны в верхней части
  out.push(...volnaNaListe(12, 30, 186, 42, {
    count: 2.5,
    amp: 9,
    lParts: [['lam'], ' – длина волны'],
    showA: true,
  }));

  // Основные формулы
  let y = 81;
  out.push(levo('Главные формулы', 12, y, 6.2, { zhirno: true, c: OTV }));
  y += 4;
  out.push(pole(12, y, 186, 26, '#fff3c9', 0.35));
  out.push(...richText([['lam'], ' = v · T = v : ', ['nu']], 20, y + 9.5, 6.4, { zhirno: true }));
  out.push(...richText([['nu'], ' = v : ', ['lam'], ' = 1 : T'], 106, y + 9.5, 6.4, { zhirno: true }));
  out.push(...richText(['v = ', ['lam'], ' · ', ['nu'], ' = ', ['lam'], ' : T'], 20, y + 20.5, 6.4, { zhirno: true }));
  out.push(...richText(['T = 1 : ', ['nu'], ' = ', ['lam'], ' : v'], 106, y + 20.5, 6.4, { zhirno: true }));
  y += 35;

  // Что значит каждая буква
  out.push(levo('Буквы и единицы', 12, y, 6.2, { zhirno: true, c: OTV }));
  y += 4;
  const t1 = tablica(12, y, [22, 52, 28, 84], 8.6, [
    ['Знак', 'Величина', 'В СИ', 'Другие единицы'],
    ['λ', 'Длина волны', 'м', 'см, мм, мкм (10⁻⁶ м), нм (10⁻⁹ м)'],
    ['v', 'Скорость волны', 'м/с', 'км/с (10³ м/с)'],
    ['ν', 'Частота', 'Гц', 'кГц (10³), МГц (10⁶), ГГц (10⁹)'],
    ['T', 'Период', 'с', 'мс (10⁻³ с), мкс (10⁻⁶ с)'],
  ], { shapka: 8.5, levyy: [1, 3], size: 4.5 });
  out.push(...t1.chasti);
  y = t1.niz + 9;

  // Скорости в разных средах
  out.push(levo('Скорости, которые часто дают в задачах', 12, y, 6.2, { zhirno: true, c: OTV }));
  y += 4;
  const t2 = tablica(12, y, [88, 98], 8.6, [
    ['Среда', 'Скорость v'],
    ['Звук в воздухе', '340 м/с'],
    ['Звук в воде', '1500 м/с'],
    ['Звук в стали', '5000 м/с'],
    ['Свет и радио (вакуум, воздух)', '3 · 10⁸ м/с'],
  ], { shapka: 9, levyy: [0], size: 4.6 });
  out.push(...t2.chasti);
  y = t2.niz + 9;

  // Правило перехода
  out.push(levo('При переходе волны из воздуха в воду', 12, y, 6.0, { zhirno: true, c: OTV }));
  y += 6.5;
  const a1 = abzac('Частота не меняется: её задаёт источник. Меняются скорость v и длина волны.', 12, y, 186, 4.8);
  out.push(...a1.chasti);
  y = a1.niz + 2;
  const a2 = abzac('Чем больше скорость в среде, тем длиннее волна. У звука в воде длина волны примерно в 4,4 раза больше, чем в воздухе.', 12, y, 186, 4.6);
  out.push(...a2.chasti);
  y = a2.niz + 4.5;
  out.push(pole(12, y, 186, 15, '#f6f3e8', 0.25));
  out.push(...richText(['Звук: v = 340 м/с, ', ['nu'], ' = 680 Гц; ', ['lam'], ' = 340 : 680 = 0,5 м (50 см)'], 105, y + 9.6, 4.8, { zhirno: true, center: true }));

  return out;
};

// ---------- 2. Шкала электромагнитных волн ----------
const listShkala = () => {
  const out = [...zagolovok('Шкала электромагнитных волн', 'от самых длинных радиоволн до гамма-излучения')];

  // Цветная полоса-шкала вверху
  const bx = 12;
  const by = 36;
  const bw = 186;
  const bh = 22;
  const segW = bw / SHKALA_EM.length;
  SHKALA_EM.forEach((s, idx) => {
    out.push(pole(bx + idx * segW, by, segW, bh, s.cvet, 0.3));
    const nmShort = ['Радио', 'ИК', 'Свет', 'УФ', 'Рентген', 'Гамма'][idx];
    out.push(T(nmShort, bx + idx * segW + segW / 2, by + 13, 4.6));
  });
  out.push(...richText([['lam'], ' уменьшается  ', ['arr']], 105, by + bh + 6.5, 4.4, { c: OTV, zhirno: true, center: true }));
  out.push(...richText(['частота ', ['nu'], ' растёт  ', ['arr']], 105, by + bh + 12.5, 4.4, { c: '#1e5bb8', zhirno: true, center: true }));

  // Таблица
  const ty = 78;
  const rows = [
    ['Вид излучения', 'Длина волны', 'Частота', 'Где встречается'],
    ...SHKALA_EM.map((s) => [s.nazv, s.lText, s.nuText, s.gde]),
  ];
  const t = tablica(12, ty, [40, 32, 54, 60], 19, rows, {
    shapka: 11,
    levyy: [0, 3],
    size: 4.3,
  });
  out.push(...t.chasti);
  // Пояснения внизу
  let y = t.niz + 12;
  out.push(levo('Что важно запомнить', 12, y, 6.0, { zhirno: true, c: OTV }));
  y += 7;
  const notes = [
    '1. В вакууме все электромагнитные волны бегут с одной скоростью: 3 · 10⁸ м/с.',
    '2. Видимый свет – узкая часть шкалы (от 380 до 760 нм). Глаз видит только её.',
    '3. Чем короче волна, тем выше частота и тем больше энергии несёт излучение.',
    '4. Гамма- и рентгеновские волны проходят сквозь ткани, поэтому от них защищаются.',
  ];
  for (const n of notes) {
    const a = abzac(n, 12, y, 186, 4.6);
    out.push(...a.chasti);
    y = a.niz + 3.5;
  }
  // Нижний блок с примером
  y = Math.max(y + 4, 246);
  out.push(pole(12, y, 186, 22, '#fff3c9', 0.3));
  out.push(...richText(['Проверка связи: радио FM 100 МГц = 10', ['^', '8'], ' Гц'], 105, y + 8.5, 4.8, { zhirno: true, center: true }));
  out.push(...richText([['lam'], ' = 3 · 10', ['^', '8'], ' : 10', ['^', '8'], ' = 3 м'], 105, y + 16.5, 5.2, { c: OTV, zhirno: true, center: true }));
  return out;
};

// ---------- 3. Таблица цветов и длин волн ----------
const listCveta = () => {
  const out = [...zagolovok('Цвета видимого света', 'длина волны и частота семи цветов спектра')];

  // Полоса радуги
  const rx = 12;
  const ry = 35;
  const rw = 186;
  const sw = rw / CVETA.length;
  CVETA.forEach((c, i) => {
    out.push(pole(rx + i * sw, ry, sw, 18, c.hex, 0.25));
  });
  out.push(levo('760 нм (длиннее)', 12, ry + 24.5, 4.2, { c: '#7f1d1d', zhirno: true }));
  out.push(T('550 нм', 105, ry + 24.5, 4.2, { c: '#14532d' }));
  out.push(levo('380 нм (короче)', 166, ry + 24.5, 4.2, { c: '#4a148c', zhirno: true }));

  // Таблица 7 цветов
  const ty = 69;
  const rows = [
    ['Цвет', 'Полоска', 'Длина волны, нм', 'Частота, 10¹⁴ Гц'],
    ...CVETA.map((c) => [c.nazv, '', `${c.ot} – ${c.do}`, `${c.nuOt} – ${c.nuDo}`]),
  ];
  const t = tablica(12, ty, [46, 36, 52, 52], 19, rows, {
    shapka: 11,
    levyy: [0],
    size: 5.0,
  });
  out.push(...t.chasti);

  // Цветные образцы внутри столбца «Полоска»
  CVETA.forEach((c, i) => {
    out.push(pole(62, ty + 11 + i * 19 + 4.5, 28, 10, c.hex, 0.25));
  });

  // Нижний блок — запоминалка и заметки
  let y = t.niz + 14;
  out.push(levo('Как запомнить порядок', 12, y, 6.0, { zhirno: true, c: OTV }));
  y += 7;
  out.push(pole(12, y - 4, 186, 17, '#fff3c9', 0.3));
  out.push(T('«Каждый охотник желает знать, где сидит фазан»', 105, y + 6.5, 5.1));
  y += 22;
  const a1 = abzac('1. У красного света самая большая длина волны и самая низкая частота.', 12, y, 186, 4.7);
  out.push(...a1.chasti);
  y = a1.niz + 2;
  const a2 = abzac('2. У фиолетового света самая маленькая длина волны и самая высокая частота.', 12, y, 186, 4.7);
  out.push(...a2.chasti);
  y = a2.niz + 2;
  out.push(...richText(['3. Для зелёного света 500 нм: ', ['nu'], ' = 3 · 10', ['^', '8'], ' : (5 · 10', ['^', '−7'], ') = 6 · 10', ['^', '14'], ' Гц.'], 12, y, 4.6));
  y += 8;
  out.push(...richText(['4. Перевод: 1 нм = 10', ['^', '−9'], ' м = 0,001 мкм.'], 12, y, 4.6));
  return out;
};

// ---------- 4. Задачи на формулу (с ответами) ----------
const listZadachi = (otvety) => {
  const zad = LIST_ZADACHI.map(({ q, a }) => [q, a.replace('λ₁', 'λ_{1}').replace('λ₂', 'λ_{2}')]);
  const out = zadaniya(
    'Задачи на длину волны',
    'запиши формулу и подставь числа в системе СИ',
    zad,
    { otvety, strok: 2, size: 4.5, verh: 38, shag: 8.6 },
  );
  if (otvety) {
    out.push(pole(12, 240, 186, 26, '#fff3c9', 0.3));
    out.push(T('Проверь себя по главным формулам', 105, 249, 5.2, { c: OTV }));
    out.push(...richText([['lam'], ' = v · T = v : ', ['nu'], '; ', ['nu'], ' = v : ', ['lam'], '; v = ', ['lam'], ' · ', ['nu'], '; T = 1 : ', ['nu']], 105, 259, 5.0, { zhirno: true, center: true }));
  }
  return out;
};

// ---------- 5. Определи по рисунку (с ответами) ----------
const RIS_ZADACHI = [
  { count: 2, total: 10, l: '5 м', cvet: '#1e5bb8', label: 'весь участок 10 м' },
  { count: 3, total: 6, l: '2 м', cvet: '#0f766e', label: 'весь участок 6 м' },
  { count: 4, total: 8, l: '2 м', cvet: '#b30062', label: 'весь участок 8 м' },
  { count: 2, total: 1.6, l: '0,8 м', cvet: '#c2410c', label: 'весь участок 1,6 м' },
  { count: 3, total: 15, l: '5 м', cvet: '#4338ca', label: 'весь участок 15 м' },
  { count: 4, total: 2, l: '0,5 м', cvet: '#15803d', label: 'весь участок 2 м' },
];

const listPoRisunku = (otvety) => {
  const out = [...zagolovok(
    otvety ? 'Определи по рисунку: ответы' : 'Определи длину волны по рисунку',
    otvety ? '' : 'посчитай число полных волн на участке и раздели длину участка на это число',
  )];
  RIS_ZADACHI.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 12 + col * 96;
    const y = 35 + row * 78;
    out.push(levo(`${idx + 1})`, x, y + 6, 4.8, { zhirno: true }));
    out.push(...volnaNaListe(x + 7, y, 83, 50, {
      count: item.count,
      amp: 10.5,
      lParts: [['lam'], ' = ?'],
      showA: false,
      totalLabel: item.label,
      cvet: item.cvet,
    }));
    const yAns = y + 61;
    if (otvety) {
      out.push(...richText([['lam'], ` = ${String(item.total).replace('.', ',')} : ${item.count} = ${item.l}`], x + 7, yAns, 4.8, { zhirno: true, c: OTV }));
    } else {
      out.push(...richText([['lam'], ' ='], x + 7, yAns, 4.8));
      out.push(liniya(x + 17, yAns + 1, x + 85, yAns + 1, 0.25, SER));
    }
  });
  out.push(pole(12, 270, 186, 14, '#f6f3e8', 0.25));
  out.push(T('Подсказка: одна волна – от гребня до соседнего гребня.', 105, 278.5, 4.2, { c: '#444' }));
  return out;
};

// ---------- 6. Единицы и степени (с ответами) ----------
const listEdinicy = (otvety) => {
  const out = [...zagolovok(
    otvety ? 'Единицы и степени: ответы' : 'Переведи единицы длины, частоты и времени',
    otvety ? '' : 'переведи величину в нужную единицу, большие и малые числа пиши через 10',
  )];
  // Памятка приставок сверху
  out.push(pole(12, 34, 186, 17, '#fff3c9', 0.3));
  out.push(...richText([
    'к = 10', ['^', '3'], ';  М = 10', ['^', '6'], ';  Г = 10', ['^', '9'],
    ';  с = 10', ['^', '−2'], ';  м = 10', ['^', '−3'], ';  мк = 10', ['^', '−6'], ';  н = 10', ['^', '−9'],
  ], 105, 44.5, 4.5, { zhirno: true, center: true }));

  const ty = 58;
  const rows = [
    ['№', 'Дано', 'В какие единицы', 'Ответ'],
    ...PEREVOD_ZADACHI.map(([dano, vEd, ans], i) => [i + 1, dano, vEd, otvety ? ans : '']),
  ];
  const t = tablica(12, ty, [16, 48, 42, 80], 17, rows, {
    shapka: 11,
    levyy: [],
    size: 5.0,
    cveta: (_, j) => (otvety && j === 3 ? OTV : null),
  });
  out.push(...t.chasti);
  out.push(levo('Проверка: приставка «н» (нано) делит число на миллиард, а «М» (мега) умножает на миллион.', 12, t.niz + 9, 4.3));
  return out;
};

// Иконка карточки (120 x 120)
const ikonkaVolna = `<path d="M16 58 Q 27 26, 38 58 T 60 58 T 82 58 T 104 58" fill="none" stroke="#1e5bb8" stroke-width="4" stroke-linecap="round"/><line x1="27" y1="30" x2="71" y2="30" stroke="#b30062" stroke-width="2.2"/><path d="M31 26 L26 30 L31 34 M67 26 L72 30 L67 34" fill="none" stroke="#b30062" stroke-width="2"/>${text('L', 49, 25, 11, 'b').replace('<text', '<text style="fill:#b30062"')}`;

export const NABORY = {
  dlvolny: nabor('dlina-volny', [
    {
      id: 'pamyatka',
      n: 'Памятка: длина волны, формулы и скорости',
      alt: 'рисунок волны с подписями, формулы, единицы и скорости звука и света',
      t: 'Памятка с рисунком волны',
      listy: listy(() => listPamyatka().flatMap(znaki)),
    },
    {
      id: 'shkala',
      n: 'Шкала электромагнитных волн',
      alt: 'таблица от радиоволн до гамма-излучения с длинами волн и частотами',
      t: 'Шкала электромагнитных волн',
      listy: listy(() => listShkala().flatMap(znaki)),
    },
    {
      id: 'cveta',
      n: 'Таблица цветов и длин волн света',
      alt: 'семь цветов спектра от красного до фиолетового с длинами волн и частотами',
      t: 'Цвета и длины волн',
      listy: listy(() => listCveta().flatMap(znaki)),
    },
    {
      id: 'zadachi',
      n: 'Задачи на формулу длины волны',
      alt: 'восемь задач на формулу и лист с решениями и ответами',
      t: 'Задачи на формулу с ответами',
      listy: dva((o) => listZadachi(o).flatMap(znaki)),
    },
    {
      id: 'po-risunku',
      n: 'Определи длину волны по рисунку',
      alt: 'шесть рисунков волн с заданной длиной участка и ответы',
      t: 'Определи по рисунку, с ответами',
      listy: dva((o) => listPoRisunku(o).flatMap(znaki)),
    },
    {
      id: 'edinicy',
      n: 'Единицы измерения и степени десятки',
      alt: 'двенадцать заданий на перевод нанометров, микрометров, мегагерц и миллисекунд с ответами',
      t: 'Единицы и степени, с ответами',
      listy: dva((o) => listEdinicy(o).flatMap(znaki)),
    },
  ], [1, 2, 0, '#1e5bb8'], ['Длина волны', 'формула, цвета, шкала', ikonkaVolna]),
};

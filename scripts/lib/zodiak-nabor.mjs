// Листы для страницы «Знаки зодиака»: 6 наборов (плакат, созвездия по точкам, карточки, раскраска символов, восточный календарь, проверь себя).
// Все листы собираются только через listy и dva из chasti-lista.mjs и shkola-listy.mjs.
import {
  KNG,
  STIHII,
  ZHIVOTNYE,
  ZNAKI,
  tablicaVostochnogo,
  vostochnyyPoGodu,
  znakPoDate,
} from '../../site/js/engine/zodiak.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { text } from './listy.mjs';
import {
  abzac,
  levo,
  liniya,
  listy,
  OTV,
  pole,
  T,
  tablica,
  zadaniya,
  zagolovok,
} from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const put = (d, o = {}) => ({ d, m: [0, 0, 1], ...o });
const krugSvg = (cx, cy, r, o = {}) => put(`M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`, o);
const punktir = (x1, y1, x2, y2, lw = 0.25, c = '#888') => {
  const out = [];
  const d = Math.hypot(x2 - x1, y2 - y1);
  const shag = 3.2;
  const n = Math.max(1, Math.floor(d / shag));
  for (let i = 0; i < n; i++) {
    const t1 = i / n;
    const t2 = Math.min(1, (i + 0.55) / n);
    out.push(liniya(
      x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1,
      x1 + (x2 - x1) * t2, y1 + (y2 - y1) * t2,
      lw, c,
    ));
  }
  return out;
};

// Перевести векторный символ из viewBox 0..100 в квадрат (x, y, s) на листе А4.
const risovatSimvol = (z, x, y, s, stroke = '#222', lw = 1.2) => ({
  d: z.svg,
  m: [x, y, s / 100],
  fill: 'none',
  stroke,
  lw,
});

// Утолщённый двойной контур для раскраски (внешний и внутренний штрих).
const risovatKontur = (z, x, y, s) => [
  { d: z.svg, m: [x, y, s / 100], fill: 'none', stroke: '#121212', lw: 3.4 },
  { d: z.svg, m: [x, y, s / 100], fill: 'none', stroke: '#ffffff', lw: 2.3 },
];

// 1. Плакат с датами и символами (12 знаков, 2 колонки × 6 строк)
const plakat = () => {
  const out = [...zagolovok('Знаки зодиака: даты, символы и стихии', '12 знаков по порядку, с марта по март')];
  const x0 = 12;
  const y0 = 33;
  const w = 90;
  const h = 36.5;
  const gx = 6;
  const gy = 2.5;

  ZNAKI.forEach((z, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = x0 + col * (w + gx);
    const y = y0 + row * (h + gy);
    const st = STIHII[z.stihiya];
    out.push(
      pole(x, y, w, h, '#fffdf5', 0.45),
      pole(x + 3, y + 3, 24, 24, '#fff', 0.35),
      risovatSimvol(z, x + 5, y + 5, 20, st.cvet, 1.4),
      levo(`${z.n}. ${z.imya}`, x + 31, y + 10, 5.8, { zhirno: true }),
      levo(z.daty, x + 31, y + 17.5, 4.3),
      levo(`Стихия: ${st.nazv}`, x + 31, y + 24.5, 4.1, { c: st.cvet }),
      levo(`Вечером видно: ${z.vidno}`, x + 3, y + 32.8, 4, { c: '#444' }),
    );
  });

  out.push(
    pole(12, 267.5, 186, 14, '#fff3c9', 0.35),
    T('Огонь: Овен, Лев, Стрелец   ·   Земля: Телец, Дева, Козерог', 105, 273.5, 4, { zhirno: true }),
    T('Воздух: Близнецы, Весы, Водолей   ·   Вода: Рак, Скорпион, Рыбы', 105, 279, 4, { zhirno: true }),
  );
  return out;
};

// 2. Созвездия зодиака – соедини звёзды (12 простых схем в сетке 3×4, лист + ответы)
const sozvezdiya = (otvety) => {
  const out = [...zagolovok(
    otvety ? 'Созвездия зодиака: ответы' : 'Созвездия зодиака: соедини звёзды',
    otvety ? '' : 'придумай, какие звёзды соединить, а потом сверься с листом ответов',
  )];
  const x0 = 12;
  const y0 = 33;
  const w = 59;
  const h = 58;
  const gx = 4.5;
  const gy = 3.5;

  ZNAKI.forEach((z, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = x0 + col * (w + gx);
    const y = y0 + row * (h + gy);
    out.push(
      pole(x, y, w, h, '#f8fbff', 0.4),
      T(`${z.n}. ${z.sozv}`, x + w / 2, y + 7.5, 4.7, { zhirno: true }),
    );

    // Область схемы внутри карточки
    const bx = x + 6;
    const by = y + 11;
    const bs = 40;
    const px = (v) => bx + 3 + (v / 100) * (bs - 6) + (w - bs - 12) / 2;
    const py = (v) => by + 2 + (v / 100) * (bs - 4);
    const cx = z.zvezdy.reduce((s, [a]) => s + px(a), 0) / z.zvezdy.length;
    const cy = z.zvezdy.reduce((s, [, b]) => s + py(b), 0) / z.zvezdy.length;

    if (otvety) {
      z.rebra.forEach(([a, b]) => {
        out.push(liniya(px(z.zvezdy[a][0]), py(z.zvezdy[a][1]), px(z.zvezdy[b][0]), py(z.zvezdy[b][1]), 0.65, OTV));
      });
    }

    z.zvezdy.forEach(([a, b], idx) => {
      const sx = px(a);
      const sy = py(b);
      out.push(krugSvg(sx, sy, 1.35, { fill: otvety ? OTV : '#ffd200', stroke: '#121212', lw: 0.35 }));
      // Подпись номера звезды выносим от центра, чтобы не ложилась на линию и точку
      let dx = sx - cx;
      let dy = sy - cy;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      const lbl = String(idx + 1);
      const lx = Math.max(x + 4, Math.min(x + w - 4, sx + dx * 4.2));
      const ly = Math.max(y + 13, Math.min(y + h - 8, sy + dy * 4.2 + 1.3));
      out.push(T(lbl, lx, ly, 3.3, { c: otvety ? '#555' : '#222' }));
    });

    out.push(T(`видно: ${z.vidno}`, x + w / 2, y + h - 3.2, 3.3, { c: '#444' }));
  });

  out.push(levo(otvety ? 'Розовыми линиями показаны главные связи между звёздами каждого созвездия.' : 'Схемы упрощены: показаны только главные звёзды каждого созвездия.', 12, 283, 4.1, { c: '#333' }));
  return out;
};

// 3. Карточки для разрезания (12 карточек, сетка 3×4 с пунктирной линией разреза)
const kartochki = () => {
  const out = [...zagolovok('Карточки «Знаки зодиака» для разрезания', 'вырежи по пунктиру и разложи по порядку или по стихиям')];
  const x0 = 12;
  const y0 = 33;
  const w = 62;
  const h = 59;

  for (let i = 0; i <= 3; i++) out.push(...punktir(x0 + i * w, y0, x0 + i * w, y0 + 4 * h, 0.3, '#666'));
  for (let j = 0; j <= 4; j++) out.push(...punktir(x0, y0 + j * h, x0 + 3 * w, y0 + j * h, 0.3, '#666'));

  ZNAKI.forEach((z, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = x0 + col * w;
    const y = y0 + row * h;
    const st = STIHII[z.stihiya];
    out.push(
      pole(x + 2, y + 2, w - 4, h - 4, '#fff', 0),
      T(`№ ${z.n}`, x + 10, y + 9, 4, { c: '#666' }),
      risovatSimvol(z, x + w / 2 - 13, y + 7, 26, st.cvet, 1.8),
      T(z.imya, x + w / 2, y + 40, 5.8, { zhirno: true }),
      T(z.daty, x + w / 2, y + 47, 3.8, { c: '#333' }),
      T(`${st.nazv} · ${z.lat}`, x + w / 2, y + 53.5, 3.5, { c: st.cvet }),
    );
  });

  out.push(levo('Игры с карточками: выбери свой знак, разложи круг по месяцам, собери четыре тройки стихий.', 12, 281, 4.1, { c: '#333' }));
  return out;
};

// 4. Раскраска символов (крупные контурные символы, 12 знаков 3×4)
const raskraska = () => {
  const out = [...zagolovok('Раскраска: символы знаков зодиака', 'раскрась каждый символ цветом его стихии или как нравится')];
  const x0 = 12;
  const y0 = 33;
  const w = 59;
  const h = 58;
  const gx = 4.5;
  const gy = 3.5;

  ZNAKI.forEach((z, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = x0 + col * (w + gx);
    const y = y0 + row * (h + gy);
    const st = STIHII[z.stihiya];
    out.push(
      pole(x, y, w, h, '#fff', 0.45),
      ...risovatKontur(z, x + w / 2 - 17, y + 5, 34),
      T(z.imya, x + w / 2, y + 46, 5.4, { zhirno: true }),
      T(`${z.korotko} · ${st.nazv}`, x + w / 2, y + 52.5, 3.6, { c: '#555' }),
    );
  });

  out.push(levo('Подсказка для цвета: Огонь – красный, Земля – зелёный, Воздух – голубой, Вода – синий.', 12, 283, 4.1, { c: '#333' }));
  return out;
};

// 5. Восточный календарь по годам (таблица 2024–2035 + 4 задачи с ответами)
const VZ = [
  ['Коля родился 15 мая 2024 года. Какое животное соответствует его году?', () => `${vostochnyyPoGodu(2024, 5, 15).zhivotnoe} (Новый год был ${vostochnyyPoGodu(2024).kngData})`],
  ['Лена родилась 20 января 2025 года – до восточного Нового года. Какой это год по восточному календарю?', () => `Ещё 2024 год – ${vostochnyyPoGodu(2025, 1, 20).zhivotnoe} (Новый год в 2025 году – 29 января)`],
  ['Петя родился 18 февраля 2026 года. Наступил ли уже год Лошади?', () => `Да, в 2026 году Новый год 17 февраля – ${vostochnyyPoGodu(2026, 2, 18).zhivotnoe}`],
  ['Какое животное идёт сразу после Змеи в 12-летнем цикле?', () => ZHIVOTNYE[(ZHIVOTNYE.indexOf('Змея') + 1) % 12]],
];
const vostochnyy = (otvety) => {
  const gody = tablicaVostochnogo(2024, 2035);
  const stroki = [
    ['Год', 'Животное', 'Начало года', 'Стихия и цвет'],
    ...gody.map((r) => [String(r.god), r.zhivotnoe, r.kngData, `${r.stihiya}, ${r.cvet.toLowerCase()}`]),
  ];
  const t = tablica(12, 35, [22, 42, 48, 74], 10.5, stroki, { shapka: 10, levyy: [1, 2, 3], size: 4.3 });
  const out = [
    ...zagolovok(
      otvety ? 'Восточный календарь 2024–2035: ответы' : 'Восточный календарь на 2024–2035 годы',
      'новый год по восточному календарю наступает в конце января или в феврале',
    ),
    ...t.chasti,
    levo('Ответь на вопросы по таблице:', 12, t.niz + 9, 4.9, { zhirno: true, c: OTV }),
  ];
  let y = t.niz + 16;
  VZ.forEach(([q, fn], i) => {
    const a = abzac(`${i + 1}. ${q}`, 12, y, 186, 4.2);
    out.push(...a.chasti);
    y = a.niz;
    if (otvety) {
      const b = abzac(fn(), 18, y + 1, 180, 4.2, { zhirno: true, c: OTV });
      out.push(...b.chasti);
      y = b.niz + 3;
    } else {
      out.push(liniya(18, y + 5, 198, y + 5, 0.25, '#888'));
      y += 11;
    }
  });
  return out;
};

// 6. Проверь себя (8 вопросов для детей на «ты», с листом ответов)
const PZ = [
  ['Оля родилась 10 апреля. Под каким знаком она родилась?', () => `${znakPoDate(10, 4).znak.imya} (${znakPoDate(10, 4).znak.daty})`],
  ['Миша родился 5 августа. Назови его знак и стихию.', () => `${znakPoDate(5, 8).znak.imya}, стихия – ${STIHII[znakPoDate(5, 8).znak.stihiya].nazv}`],
  ['Катя родилась 30 декабря. Какой это знак зодиака?', () => `${znakPoDate(30, 12).znak.imya} (${znakPoDate(30, 12).znak.daty})`],
  ['Света родилась 25 февраля. Под каким знаком она родилась?', () => `${znakPoDate(25, 2).znak.imya} (${znakPoDate(25, 2).znak.daty})`],
  ['Какой знак стоит на третьем месте, если начинать счёт с Овна?', () => ZNAKI[2].imya],
  ['Перечисли все три знака стихии Земли.', () => STIHII.zemlya.opis],
  ['Какое созвездие на пути Солнца называют тринадцатым?', () => 'Змееносец (Солнце проходит по нему с 30 ноября по 17 декабря)'],
  ['Игорь родился 12 сентября 2016 года. Какое это животное по восточному календарю?', () => `${vostochnyyPoGodu(2016, 9, 12).zhivotnoe} (Новый год был ${vostochnyyPoGodu(2016).kngData})`],
];
const proverSebya = (otvety) => [
  ...zadaniya(
    'Знаки зодиака: проверь себя',
    'ответь на вопросы без подсказок, а потом проверь по листу ответов',
    PZ.map(([q, fn]) => [q, fn()]),
    { otvety, strok: 2, size: 4.5, verh: 36, shag: 9 },
  ),
  pole(12, 266, 186, 14, '#fff3c9', 0.35),
  T(otvety ? 'Если все ответы совпали – ты отлично знаешь знаки зодиака и восточный календарь!' : 'Подсказка: знаков зодиака 12, а созвездий на пути Солнца 13.', 105, 274.5, 3.8, { zhirno: true }),
];

const kartaSvg = () => {
  const z = ZNAKI[0];
  return `<circle cx="60" cy="46" r="26" fill="#fff3c9" stroke="#222" stroke-width="1.6"/><path d="${z.svg}" transform="translate(38 24) scale(0.44)" fill="none" stroke="#c44522" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>${text('12 знаков', 60, 79, 5.2, 'b')}`;
};

export const NABORY = {
  zodiak: nabor('znaki-zodiaka', [
    { id: 'plakat', n: 'Знаки зодиака: плакат с датами и символами', alt: 'двенадцать знаков зодиака с датами, символами, стихиями и созвездиями', t: 'Плакат с датами и символами', listy: listy(plakat) },
    { id: 'sozvezdiya', n: 'Созвездия зодиака: соедини звёзды', alt: 'двенадцать схем созвездий зодиака по точкам и лист ответов', t: 'Соедини звёзды: 12 созвездий', listy: dva(sozvezdiya) },
    { id: 'kartochki', n: 'Карточки знаков зодиака для разрезания', alt: 'двенадцать карточек со знаком, датами, символом и стихией', t: 'Карточки для разрезания', listy: listy(kartochki) },
    { id: 'raskraska', n: 'Раскраска символов знаков зодиака', alt: 'крупные контурные символы двенадцати знаков зодиака для раскрашивания', t: 'Раскраска символов', listy: listy(raskraska) },
    { id: 'vostochnyy', n: 'Восточный календарь по годам 2024–2035', alt: 'таблица животных, дат Нового года, стихий и задания с ответами', t: 'Восточный календарь 2024–2035', listy: dva(vostochnyy) },
    { id: 'prover-sebya', n: 'Знаки зодиака: лист проверь себя', alt: 'восемь вопросов по датам, стихиям, созвездиям и восточному календарю с ответами', t: 'Проверь себя с ответами', listy: dva(proverSebya) },
  ], [0, 1, 2, '#c44522'], ['Знаки зодиака', 'даты, символы и созвездия', kartaSvg()]),
};

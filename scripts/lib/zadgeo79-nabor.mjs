// Наборы печатных листов А4 для страниц «Задачи по геометрии 7, 8 и 9 класс».
// Использует только listy и dva из chasti-lista.mjs, без ручной сборки sheet(...).
import { PAMYATKA, sobratNabor, spisokTem } from '../../site/js/engine/zadgeo79.js';
import { abzac, levo, liniya, listy, OTV, pole, T, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { svgNaList } from './vpr-potok.mjs';
import { znaki } from './indeksy.mjs';
import { slovami } from '../../site/js/engine/zadgeo79-list.js';

// svgNaList знает только короткие цвета: иначе линии чертежа выходят почти белыми
const temnee = (svg) => svg.replace(/#222222/g, '#222').replace(/#0077b6/g, '#222').replace(/#666666/g, '#555');

const zAll = (arr) => arr.flatMap((e) => znaki(e)).map((e) => (e.t && e.size < 3.25 ? { ...e, size: 3.25 } : e));

// Лист-памятка для одного класса (хорошее заполнение А4 до ~275 мм)
const listPamyatka = (klass) => () => {
  const rows = PAMYATKA[klass];
  const out = [
    ...zagolovok(`Геометрия, ${klass} класс: памятка`, 'Главные формулы и свойства, которые нужны для задач'),
  ];
  let y = 38;
  const h = 36;
  rows.forEach(([nazv, formula, opis], i) => {
    out.push(pole(12, y, 186, h - 4, i % 2 === 0 ? '#fffdf3' : '#ffffff', 0.3));
    out.push(levo(`${i + 1}. ${nazv}`, 18, y + 8, 5.2, { zhirno: true, c: OTV }));
    out.push(levo(slovami(formula), 18, y + 17, 5.0, { zhirno: true }));
    const a = abzac(opis, 18, y + 25, 172, 4.3);
    out.push(...a.chasti);
    y += h;
  });
  out.push(pole(12, y + 2, 186, Math.max(20, 276 - y - 2), '#fff3c9', 0.3));
  const sov = abzac('Совет: перед решением всегда подпиши на чертеже всё, что дано, и отметь знаком «?», что нужно найти.', 18, Math.min(262, y + 10), 172, 4.2, { shag: 5.8 }); out.push(...sov.chasti);
  return zAll(out);
};

// Чистые заготовки чертежей для общей страницы (тренировка построений)
const listZagotovki = () => () => {
  const out = [
    ...zagolovok('Заготовки чертежей для геометрии', 'Подпиши вершины, известные длины и углы, реши задачи'),
  ];
  const cells = [
    ['Треугольник', (x, y) => [liniya(x + 8, y + 48, x + 78, y + 48, 0.5), liniya(x + 8, y + 48, x + 36, y + 10, 0.5), liniya(x + 36, y + 10, x + 78, y + 48, 0.5)]],
    ['Прямоугольный △', (x, y) => [liniya(x + 12, y + 48, x + 74, y + 48, 0.5), liniya(x + 12, y + 48, x + 12, y + 10, 0.5), liniya(x + 12, y + 10, x + 74, y + 48, 0.5), pole(x + 12, y + 42, 6, 6, 'none', 0.3)]],
    ['Параллелограмм', (x, y) => [liniya(x + 8, y + 46, x + 64, y + 46, 0.5), liniya(x + 22, y + 14, x + 78, y + 14, 0.5), liniya(x + 8, y + 46, x + 22, y + 14, 0.5), liniya(x + 64, y + 46, x + 78, y + 14, 0.5)]],
    ['Трапеция', (x, y) => [liniya(x + 8, y + 46, x + 78, y + 46, 0.5), liniya(x + 24, y + 14, x + 62, y + 14, 0.5), liniya(x + 8, y + 46, x + 24, y + 14, 0.5), liniya(x + 78, y + 46, x + 62, y + 14, 0.5)]],
    ['Ромб', (x, y) => [liniya(x + 43, y + 8, x + 76, y + 30, 0.5), liniya(x + 76, y + 30, x + 43, y + 52, 0.5), liniya(x + 43, y + 52, x + 10, y + 30, 0.5), liniya(x + 10, y + 30, x + 43, y + 8, 0.5)]],
    ['Окружность', (x, y) => [{ d: `M${x + 21} ${y + 30}a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z`, m: [0, 0, 1], fill: 'none', stroke: '#222', lw: 0.5 }, pole(x + 42.3, y + 29.3, 1.4, 1.4, '#222', 0)]],
  ];
  cells.forEach(([title, draw], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 12 + col * 96;
    const y = 36 + row * 78;
    out.push(pole(x, y, 90, 72, '#ffffff', 0.3));
    out.push(T(title, x + 45, y + 8, 4.6, { zhirno: true }));
    out.push(...draw(x + 2, y + 10));
    out.push(liniya(x + 6, y + 66, x + 84, y + 66, 0.2, '#888'));
  });
  out.push(T('Подсказка: на свободном месте под каждой фигурой записывай условие и вычисления.', 105, 276, 4.0, { c: '#555' }));
  return zAll(out);
};

// Пара листов (задания + ответы) для 3 задач по теме с чертежами
const listTemyChast = (klass, temaId, nazv, seedBase, startIdx) => (otvety) => {
  const zad = sobratNabor(klass, temaId, startIdx + 3, seedBase).slice(startIdx);
  const out = [
    ...zagolovok(
      otvety ? `${nazv}: ответы` : `${klass} класс: ${nazv}`,
      otvety ? 'Сверь своё решение и ответ' : 'Реши задачи по чертежам',
    ),
  ];
  if (!otvety) {
    out.push(levo('Имя', 14, 35, 4.4), liniya(26, 36, 120, 36, 0.3, '#222'), levo('Дата', 128, 35, 4.4), liniya(140, 36, 196, 36, 0.3, '#222'));
  }
  let y = otvety ? 36 : 44;
  const h = otvety ? 78 : 76;
  zad.forEach((z, idx) => {
    const n = startIdx + idx + 1;
    out.push(pole(12, y, 186, h - 3, '#ffffff', 0.28));
    const a = abzac(slovami(`${n}. ${z.uslovie}`), 16, y + 8, 84, 4.3, { shag: 5.6 });
    out.push(...a.chasti);
    const pic = svgNaList(temnee(z.svg), 104, y + 4, 92);
    out.push(...pic.chasti);
    if (otvety) {
      const o1 = abzac(slovami(`Ответ: ${z.otvetText}`), 16, Math.max(a.niz + 3, y + 40), 84, 4.4, { zhirno: true, c: OTV, shag: 5.8 });
      out.push(...o1.chasti);
      const o2 = abzac(slovami(z.reshenie.join(' ')), 16, o1.niz + 1, 84, 4.2, { shag: 5.4 });
      out.push(...o2.chasti);
    } else {
      out.push(liniya(16, y + h - 22, 100, y + h - 22, 0.2, '#999'));
      out.push(levo('Ответ:', 16, y + h - 10, 4.4, { zhirno: true }), liniya(34, y + h - 9, 100, y + h - 9, 0.25, '#222'));
    }
    y += h;
  });
  return zAll(out);
};

// Короткий SVG-значок для карточки
const ikonka = (label, color = '#b30062') =>
  `<rect x="20" y="16" width="80" height="60" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><polygon points="36,64 84,64 56,28" fill="#fff" stroke="#222" stroke-width="2"/><text x="60" y="58" font-size="11" font-weight="700" text-anchor="middle" fill="${color}">${label}</text>`;

const listKlassa = (klass) => {
  const temy = spisokTem(klass);
  const res = [
  ];
  temy.slice(0, 4).forEach((tm, idx) => {
    res.push({
      id: `${tm.id}-1`,
      n: `${tm.nazv}, ${klass} класс`,
      alt: `три задачи с чертежами и ответами по теме ${tm.nazv}`,
      t: tm.korotko,
      listy: dva(listTemyChast(klass, tm.id, tm.korotko, klass * 100 + idx * 17 + 11, 0)),
    });
  });
  return res;
};

export const NABORY = {
  zadgeo79: nabor('zadachi-po-geometrii', [
    { id: 'pamyatka-7', n: 'Памятка по геометрии, 7 класс', alt: 'основные правила и формулы 7 класса', t: 'Памятка, 7 класс', listy: listy(listPamyatka(7)) },
    { id: 'pamyatka-8', n: 'Памятка по геометрии, 8 класс', alt: 'основные правила и формулы 8 класса', t: 'Памятка, 8 класс', listy: listy(listPamyatka(8)) },
    { id: 'pamyatka-9', n: 'Памятка по геометрии, 9 класс', alt: 'основные правила и формулы 9 класса', t: 'Памятка, 9 класс', listy: listy(listPamyatka(9)) },
    { id: 'zagotovki', n: 'Чистые заготовки чертежей', alt: 'заготовки треугольников, четырёхугольников и окружности', t: 'Заготовки чертежей', listy: listy(listZagotovki()) },
  ], [0, 1, 2, '#b30062'], ['Геометрия', '7–9 классы', ikonka('7–9')]),
  zadgeo79_7: nabor('zadachi-po-geometrii-7-klass', listKlassa(7), [0, 1, 2, '#b30062'], ['Геометрия', '7 класс', ikonka('7 кл.')]),
  zadgeo79_8: nabor('zadachi-po-geometrii-8-klass', listKlassa(8), [0, 1, 2, '#0077b6'], ['Геометрия', '8 класс', ikonka('8 кл.', '#0077b6')]),
  zadgeo79_9: nabor('zadachi-po-geometrii-9-klass', listKlassa(9), [0, 1, 2, '#2d6a4f'], ['Геометрия', '9 класс', ikonka('9 кл.', '#2d6a4f')]),
};

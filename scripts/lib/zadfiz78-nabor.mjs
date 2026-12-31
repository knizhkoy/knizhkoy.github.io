// Печатные листы А4 для страниц zadachi-po-fizike-7-klass и zadachi-po-fizike-8-klass.
import { generirovat, otvetStrokoy, TABLICY, TEMY, fmt, vseSyuzhety } from '../../site/js/engine/zadfiz78.js';
import { listZadachFiz, naTy } from '../../site/js/engine/zadfiz78-list.js';
import { abzac, levo, liniya, listy, OTV, pole, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

/** Лист задач и лист ответов. */
const dva = (f) => listy(() => f(false), () => f(true));

const formuly7 = () => {
  const rows = [
    ['Величина', 'Формула', 'Ед. в СИ'],
    ['Цена деления', 'C = (b − a) : n', 'ед. шкалы'],
    ['Путь, скорость', 's = v · t; v = s : t', 'м; м/с'],
    ['Средняя скорость', 'vср = весь путь : всё время', 'м/с'],
    ['Плотность, масса', 'ρ = m : V; m = ρ · V', 'кг/м³; кг'],
    ['Сила тяжести', 'F = m · g (g = 10 Н/кг)', 'Н'],
    ['Закон Гука', 'F = k · x', 'Н'],
    ['Сила трения', 'F = μ · N', 'Н'],
    ['Давление тела', 'p = F : S', 'Па'],
    ['Давление жидкости', 'p = ρ · g · h', 'Па'],
    ['Гидравлич. пресс', 'F₂ : F₁ = S₂ : S₁', 'Н'],
    ['Сила Архимеда', 'F = ρ (жидк.) · g · V (погруж.)', 'Н'],
    ['Работа, мощность', 'A = F · s; N = A : t', 'Дж; Вт'],
    ['Момент силы, рычаг', 'M = F · l; F₁·l₁ = F₂·l₂', 'Н·м'],
    ['КПД механизма', 'КПД = (A пол. : A затр.) · 100%', '%'],
    ['Кинетич. энергия', 'Eк = m · v² : 2', 'Дж'],
    ['Потенц. энергия', 'Eп = m · g · h', 'Дж'],
  ];
  const tb = tablica(12, 34, [50, 96, 40], 13, rows, { size: 4.2, levyy: [0, 1], shapka: 10 });
  return [
    ...zagolovok('Формулы по физике: 7 класс', 'Вклеивай памятку в тетрадь и проверяй единицы СИ'),
    ...tb.chasti,
    pole(12, 270, 184, 11, '#fffdf3', 0.25),
    levo('Переводы: 1 км = 1 000 м; 1 г = 0,001 кг; 1 л = 0,001 м³; 1 см² = 0,0001 м².', 16, 276.5, 4, { c: '#333' }),
  ];
};

const formuly8 = () => {
  const rows = [
    ['Величина', 'Формула', 'Ед. в СИ'],
    ['Нагревание', 'Q = c · m · (t₂ − t₁)', 'Дж'],
    ['Сгорание топлива', 'Q = q · m', 'Дж'],
    ['Плавление', 'Q = лямбда · m', 'Дж'],
    ['Парообразование', 'Q = L · m', 'Дж'],
    ['Относит. влажность', 'φ = (ρ : ρ насыщ.) · 100%', '%'],
    ['КПД двигателя', 'КПД = (A : Q₁) · 100%', '%'],
    ['Сила тока', 'I = q : t', 'А'],
    ['Напряжение', 'U = A : q', 'В'],
    ['Закон Ома', 'I = U : R', 'А'],
    ['Сопротивление', 'R = ρ · l : S', 'Ом'],
    ['Посл. соединение', 'R = R₁ + R₂; I = I₁ = I₂', 'Ом; А'],
    ['Пар. соединение', '1:R = 1:R₁ + 1:R₂', 'Ом'],
    ['Работа тока', 'A = U · I · t', 'Дж'],
    ['Мощность тока', 'P = U · I = I² · R', 'Вт'],
    ['Джоуль – Ленц', 'Q = I² · R · t', 'Дж'],
    ['Оптическая сила', 'D = 1 : F', 'дптр'],
  ];
  const tb = tablica(12, 34, [50, 96, 40], 13, rows, { size: 4.2, levyy: [0, 1], shapka: 10 });
  return [
    ...zagolovok('Формулы по физике: 8 класс', 'Сохрани памятку для решения задач и проверочных'),
    ...tb.chasti,
    pole(12, 270, 184, 11, '#fffdf3', 0.25),
    levo('Переводы: 1 кДж = 1 000 Дж; 1 МДж = 1 000 000 Дж; 1 мин = 60 с; 1 мА = 0,001 А.', 16, 276.5, 4, { c: '#333' }),
  ];
};

const tablica7 = () => {
  const tv = [['Твёрдое тело', 'кг/м³', 'г/см³'], ...TABLICY.plotnostiTverd.map((x) => [x.name, fmt(x.ro, 0), fmt(x.ro / 1000, 2)])];
  const zh = [['Жидкость', 'кг/м³', 'г/см³'], ...TABLICY.plotnostiZhidk.map((x) => [x.name, fmt(x.ro, 0), fmt(x.ro / 1000, 2)])];
  const t1 = tablica(12, 34, [44, 24, 20], 12.5, tv, { size: 4.1, levyy: [0], shapka: 9.5 });
  const t2 = tablica(108, 34, [46, 24, 20], 12.5, zh, { size: 4.1, levyy: [0], shapka: 9.5 });
  return [
    ...zagolovok('Таблица плотностей: 7 класс', 'Справочные школьные значения при обычных условиях'),
    ...t1.chasti,
    ...t2.chasti,
    pole(108, t2.niz + 10, 90, 56, '#fffdf3', 0.25),
    levo('Как пользоваться:', 112, t2.niz + 19, 4.1, { zhirno: true, c: OTV }),
    ...abzac('Для формул p = ρ·g·h и F = ρ·g·V бери плотность в кг/м³. Чтобы перевести г/см³ в кг/м³, умножь число на 1 000.', 112, t2.niz + 27, 82, 4.1).chasti,
    levo('В задачах принято g = 10 Н/кг.', 12, 276, 4.0, { zhirno: true }),
  ];
};

const tablica8 = () => {
  const cRows = [['Вещество', 'c, Дж/(кг·°C)'], ...TABLICY.teploemkost.slice(0, 12).map((x) => [x.name, fmt(x.c, 0)])];
  const rRows = [['Проводник', 'ρ, Ом·мм²/м'], ...TABLICY.udelSopr.map((x) => [x.name, fmt(x.ro, 3)])];
  const t1 = tablica(12, 34, [52, 38], 12.5, cRows, { size: 4.1, levyy: [0], shapka: 9.5 });
  const t2 = tablica(108, 34, [48, 42], 12.5, rRows, { size: 4.1, levyy: [0], shapka: 9.5 });
  const qRows = [['Топливо', 'q, МДж/кг'], ...TABLICY.sgoranie.slice(0, 6).map((x) => [x.name, fmt(x.q / 1e6, 0)])];
  const t3 = tablica(12, t1.niz + 10, [52, 38], 10, qRows, { size: 4.1, levyy: [0], shapka: 9 });
  return [
    ...zagolovok('Таблицы величин: 8 класс', 'Удельная теплоёмкость, сгорание топлива и удельное сопротивление'),
    ...t1.chasti,
    ...t2.chasti,
    ...t3.chasti,
    pole(108, t2.niz + 10, 90, 58, '#fffdf3', 0.25),
    levo('Важные значения для воды:', 112, t2.niz + 19, 4.0, { zhirno: true, c: OTV }),
    ...abzac('Лёд (плавление): 340 кДж/кг. Вода (кипение): 2 300 кДж/кг. Насыщенный пар при 20 °C: 17,3 г/м³.', 112, t2.niz + 28, 82, 4.1).chasti,
  ];
};

const obrazecLista = (klass) => () => {
  const z = generirovat(klass, klass === 7 ? 'massa-plotnost' : 'kolichestvo-teploty', 2, klass * 111 + 5);
  const out = [...zagolovok(`Образец оформления задачи: ${klass} класс`, 'Записывай решение по шагам: так проще не потерять единицы')];
  const chisto = (t) => t.replace(/_/g, '');
  let y = 40;
  for (const [nazv, stroki] of [
    ['Условие', [naTy(z.uslovie)]],
    ['Дано', z.dano],
    ['Найти', [z.nayti]],
    ['СИ', [z.si]],
    ['Формула', [z.formula]],
    ['Расчёт', [z.podstanovka]],
    ['Ответ', [otvetStrokoy(z)]],
  ]) {
    out.push(levo(`${nazv}:`, 14, y, 4.6, { zhirno: true, c: OTV }));
    for (const s of stroki) {
      const a = abzac(chisto(s), 46, y, 150, 4.4, nazv === 'Ответ' ? { zhirno: true, c: OTV } : {});
      out.push(...a.chasti);
      y = a.niz + 1;
    }
    out.push(liniya(12, y - 2, 198, y - 2, 0.2, '#bbb'));
    y += 7;
  }
  y = Math.max(y + 4, 196);
  out.push(pole(12, y, 184, 280 - y, '#f6f3e8', 0.25), levo('Памятка для самопроверки:', 16, y + 11, 4.4, { zhirno: true, c: OTV }));
  let q = y + 22;
  for (const t of [
    '1. Все ли величины переведены в СИ? Проверь граммы, сантиметры, литры и минуты.',
    '2. Если ответ округлён, стоит ли перед ним знак ≈?',
    '3. Записана ли единица измерения в ответе? Правдоподобно ли само число?',
  ]) {
    const a = abzac(t, 16, q, 176, 4.2);
    out.push(...a.chasti);
    q = a.niz + 4;
  }
  return out;
};

const blankResheniya = (klass) => () => {
  const out = [
    ...zagolovok(`Бланк «Дано – Решение»: ${klass} класс`, 'Распечатай сколько угодно листов для домашних и контрольных задач'),
    levo('Имя', 12, 34, 4.2), liniya(22, 35, 120, 35),
    levo('Тема', 126, 34, 4.2), liniya(139, 35, 196, 35),
  ];
  for (let b = 0; b < 3; b++) {
    const y0 = 42 + b * 78;
    out.push(
      pole(12, y0, 184, 72, '#fff', 0.35),
      levo(`Задача ${b + 1}`, 16, y0 + 8, 4.2, { zhirno: true, c: OTV }),
      liniya(38, y0 + 9, 192, y0 + 9, 0.2, '#aaa'),
      liniya(68, y0 + 14, 68, y0 + 68, 0.25, '#888'),
      levo('Дано / СИ:', 16, y0 + 18, 4, { c: '#555' }),
      levo('Решение:', 72, y0 + 18, 4, { c: '#555' }),
      liniya(16, y0 + 28, 64, y0 + 28, 0.18, '#ccc'),
      liniya(16, y0 + 38, 64, y0 + 38, 0.18, '#ccc'),
      liniya(16, y0 + 48, 64, y0 + 48, 0.18, '#ccc'),
      levo('Найти:', 16, y0 + 58, 4, { c: '#555' }),
      liniya(32, y0 + 59, 64, y0 + 59, 0.2, '#888'),
      liniya(72, y0 + 28, 192, y0 + 28, 0.18, '#ccc'),
      liniya(72, y0 + 38, 192, y0 + 38, 0.18, '#ccc'),
      liniya(72, y0 + 48, 192, y0 + 48, 0.18, '#ccc'),
      levo('Ответ:', 72, y0 + 62, 4.1, { zhirno: true }),
      liniya(88, y0 + 63, 192, y0 + 63, 0.3, '#222'),
    );
  }
  out.push(levo('После решения проверь единицы измерения и перечитай вопрос задачи.', 12, 280, 4, { c: '#444' }));
  return out;
};

function sozdatElementy(klass) {
  const temy = TEMY[klass];
  const out = [];
  temy.forEach(([id, nazv], idx) => {
    const zad = vseSyuzhety(klass, id, klass * 1000 + idx * 131 + 17);
    out.push({
      id: `k${klass}-${id}`,
      n: `Физика ${klass} класс: ${nazv}`,
      alt: `шесть задач по физике для ${klass} класса по теме «${nazv}» и лист с ответами`,
      t: nazv,
      listy: dva((o) => listZadachFiz(`${nazv}, ${klass} класс`, 'Реши 6 задач и запиши ответ с единицей измерения', zad, o)),
    });
  });
  out.push({
    id: `k${klass}-formuly`,
    n: `Формулы по физике, ${klass} класс`,
    alt: `таблица основных формул физики для ${klass} класса`,
    t: 'Таблица формул',
    listy: listy(klass === 7 ? formuly7 : formuly8),
  });
  out.push({
    id: `k${klass}-tablicy`,
    n: klass === 7 ? 'Таблица плотностей, 7 класс' : 'Таблицы величин, 8 класс',
    alt: klass === 7 ? 'таблица плотностей твёрдых тел и жидкостей' : 'таблицы теплоёмкости, топлива и сопротивления',
    t: klass === 7 ? 'Таблица плотностей' : 'Таблицы величин',
    listy: listy(klass === 7 ? tablica7 : tablica8),
  });
  out.push({
    id: `k${klass}-obrazec`,
    n: `Образец оформления задачи, ${klass} класс`,
    alt: `образец записи Дано, СИ, формулы и ответа для ${klass} класса`,
    t: 'Образец оформления',
    listy: listy(obrazecLista(klass)),
  });
  out.push({
    id: `k${klass}-blank`,
    n: `Пустой бланк «Дано – Решение», ${klass} класс`,
    alt: `пустой шаблон для оформления трёх задач по физике`,
    t: 'Бланк «Дано – Решение»',
    listy: listy(blankResheniya(klass)),
  });
  return out;
}

const znak = (klass, cvet) => `<rect x="18" y="18" width="84" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="42" font-size="11" font-weight="700" text-anchor="middle" fill="#222">ФИЗИКА</text><text x="60" y="61" font-size="13" font-weight="700" text-anchor="middle" fill="${cvet}">${klass} класс</text>`;

export const NABORY = {
  zadfiz787: nabor(
    'zadachi-po-fizike-7-klass',
    sozdatElementy(7),
    [0, 1, 2, '#1b4d8a'],
    ['Физика, 7 класс', 'задачи с решением', znak(7, '#1b4d8a')],
  ),
  zadfiz788: nabor(
    'zadachi-po-fizike-8-klass',
    sozdatElementy(8),
    [0, 1, 2, '#b30062'],
    ['Физика, 8 класс', 'задачи с решением', znak(8, '#b30062')],
  ),
};

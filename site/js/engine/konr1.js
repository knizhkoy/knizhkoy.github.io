// Движок контрольных работ для 1 класса (математика и русский язык).
// В 1 классе отметок и процентов нет: результат показывается как «получилось / повторить».
import { RUS_1 } from './konr1-rus.js';

export const IMENA = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];

export const CHETVERTI = [
  { k: 'q1', n: '1 четверть', kor: '1 четв.' },
  { k: 'q2', n: '2 четверть', kor: '2 четв.' },
  { k: 'h1', n: '1 полугодие', kor: 'полугодие' },
  { k: 'q3', n: '3 четверть', kor: '3 четв.' },
  { k: 'q4', n: '4 четверть', kor: '4 четв.' },
  { k: 'god', n: 'за год', kor: 'год' },
];

const ROD_IM = {
  Коля: 'Коли', Лена: 'Лены', Петя: 'Пети', Оля: 'Оли',
  Миша: 'Миши', Катя: 'Кати', Света: 'Светы', Игорь: 'Игоря',
};
const rod = (n) => ROD_IM[n] ?? n;
const isGirl = (n) => n === 'Лена' || n === 'Оля' || n === 'Катя' || n === 'Света';

export function skl(n, one, few, many) {
  const k = Math.abs(Math.trunc(Number(n))) % 100;
  const m = k % 10;
  if (k >= 11 && k <= 19) return many;
  if (m === 1) return one;
  if (m >= 2 && m <= 4) return few;
  return many;
}

export function fmt(n) {
  const x = Math.round(Number(n));
  if (!Number.isFinite(x)) return '0';
  const neg = x < 0;
  const s = String(Math.abs(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  return neg ? `−${s}` : s;
}

export function rng(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const pickAt = (arr, idx) => arr[Math.abs(idx) % arr.length];

const qIdxOf = (ch) => Math.max(0, CHETVERTI.findIndex((c) => c.k === ch));
const seedFor = (chetvert, variant, partiya, salt = 0) => (
  (100003 + qIdxOf(chetvert) * 10007 + Number(variant) * 997 + Number(partiya) * 73 + salt * 19) >>> 0
);

export function normOtvet(s) {
  return String(s ?? '')
    .trim()
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\u00a0/g, ' ')
    .replace(/[\[\]]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[−–\u2014]/g, '-')
    .replace(/[,.;:!?]/g, '')
    .trim();
}

export function sovpadaetOtvet(polz, verno) {
  let p = normOtvet(polz);
  if (/^\d+$/.test(normOtvet(verno))) p = p.replace(/ ?см$/, '');
  const v = normOtvet(verno);
  if (!p) return false;
  if (p === v) return true;
  const pNoSp = p.replace(/\s+/g, '');
  const vNoSp = v.replace(/\s+/g, '');
  if (/^-?\d+$/.test(pNoSp) && /^-?\d+$/.test(vNoSp)) {
    return Number(pNoSp) === Number(vNoSp);
  }
  return pNoSp === vNoSp;
}

/** Чистый SVG для экрана (без ellipse и aria-label). */
export function svgGeom(geom) {
  if (!geom) return '';
  if (geom.tip === 'otrezki_sravn') {
    const { a, b } = geom;
    const max = Math.max(a, b, 1);
    const w1 = Math.round(44 + (140 * a) / max);
    const w2 = Math.round(44 + (140 * b) / max);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 76" width="230" height="76" class="knro-svg">`
      + `<text x="12" y="25" font-size="12" fill="#222">А</text>`
      + `<line x1="28" y1="21" x2="${28 + w1}" y2="21" stroke="#222" stroke-width="3"/>`
      + `<line x1="28" y1="14" x2="28" y2="28" stroke="#222" stroke-width="2"/>`
      + `<line x1="${28 + w1}" y1="14" x2="${28 + w1}" y2="28" stroke="#222" stroke-width="2"/>`
      + `<text x="12" y="57" font-size="12" fill="#222">Б</text>`
      + `<line x1="28" y1="53" x2="${28 + w2}" y2="53" stroke="#b30062" stroke-width="3"/>`
      + `<line x1="28" y1="46" x2="28" y2="60" stroke="#b30062" stroke-width="2"/>`
      + `<line x1="${28 + w2}" y1="46" x2="${28 + w2}" y2="60" stroke="#b30062" stroke-width="2"/>`
      + `</svg>`;
  }
  if (geom.tip === 'figura') {
    const { kod } = geom;
    let shape = '';
    if (kod === 'krug') shape = '<circle cx="115" cy="44" r="28" fill="#fff3c9" stroke="#222" stroke-width="2.5"/>';
    else if (kod === 'kvadrat') shape = '<rect x="87" y="16" width="56" height="56" fill="#fff3c9" stroke="#222" stroke-width="2.5"/>';
    else if (kod === 'treugolnik') shape = '<polygon points="115,14 152,72 78,72" fill="#fff3c9" stroke="#222" stroke-width="2.5"/>';
    else shape = '<rect x="68" y="22" width="94" height="44" fill="#fff3c9" stroke="#222" stroke-width="2.5"/>';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 88" width="230" height="88" class="knro-svg">${shape}</svg>`;
  }
  if (geom.tip === 'otrezok_len') {
    const { a, b } = geom;
    const max = Math.max(a, b, 1);
    const w1 = Math.round(30 + (140 * a) / max);
    const w2 = Math.round(30 + (140 * b) / max);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 78" width="230" height="78" class="knro-svg">`
      + `<line x1="22" y1="26" x2="${22 + w1}" y2="26" stroke="#222" stroke-width="3"/>`
      + `<line x1="22" y1="18" x2="22" y2="34" stroke="#222" stroke-width="2"/>`
      + `<line x1="${22 + w1}" y1="18" x2="${22 + w1}" y2="34" stroke="#222" stroke-width="2"/>`
      + `<text x="${22 + w1 / 2}" y="15" text-anchor="middle" font-size="12" fill="#222">${a} см</text>`
      + `<line x1="22" y1="58" x2="${22 + w2}" y2="58" stroke="#b30062" stroke-width="3"/>`
      + `<line x1="22" y1="50" x2="22" y2="66" stroke="#b30062" stroke-width="2"/>`
      + `<line x1="${22 + w2}" y1="50" x2="${22 + w2}" y2="66" stroke="#b30062" stroke-width="2"/>`
      + `<text x="${34 + w2}" y="62" font-size="12" fill="#222">?</text>`
      + `</svg>`;
  }
  return '';
}

function makeMathQ1(variant, partiya, r) {
  const zadaniya = [];
  // 1. Счёт до 10
  const n1 = ri(r, 3, 6);
  const n2 = ri(r, 1, 10 - n1);
  const imya = pick(r, IMENA);
  const predm = pick(r, [
    ['яблоко', 'яблока', 'яблок'],
    ['кубик', 'кубика', 'кубиков'],
    ['шарик', 'шарика', 'шариков'],
    ['листок', 'листка', 'листков'],
  ]);
  zadaniya.push({
    id: 'm1-1',
    vid: 'schet',
    tip: 'Счёт до 10',
    kletki: true,
    vopros: `У ${rod(imya)} было ${n1} ${skl(n1, ...predm)}. Дали ещё ${n2}. Сколько всего стало?`,
    otvet: String(n1 + n2),
    podskazka: 'Назови большее число и сосчитай дальше, загибая пальцы.',
    razbor: `${n1} + ${n2} = ${n1 + n2}.`,
  });

  // 2. Больше и меньше
  const a2 = ri(r, 1, 9);
  const d2 = pick(r, [-2, -1, 0, 1, 2]);
  const b2 = Math.max(1, Math.min(10, a2 + d2));
  const zn = a2 > b2 ? '>' : a2 < b2 ? '<' : '=';
  zadaniya.push({
    id: 'm1-2',
    vid: 'sravnenie',
    tip: 'Больше или меньше',
    kletki: true,
    vopros: `Сравни числа и запиши знак (<, > или =): ${a2} и ${b2}.`,
    otvet: zn,
    podskazka: 'Вспомни: какое число стоит позже при счёте, то и больше.',
    razbor: `При счёте: ${a2} ${zn} ${b2}.`,
  });

  // 3. Длиннее – короче (с рисунком)
  const la = ri(r, 3, 9);
  let lb = ri(r, 3, 9);
  if (lb === la) lb = la < 9 ? la + 1 : la - 1;
  const spr = partiya % 2 === 0 ? 'длиннее' : 'короче';
  const otv3 = spr === 'длиннее' ? (la > lb ? 'А' : 'Б') : (la < lb ? 'А' : 'Б');
  const geom3 = { tip: 'otrezki_sravn', a: la, b: lb };
  zadaniya.push({
    id: 'm1-3',
    vid: 'dlina',
    tip: 'Длиннее – короче',
    geom: geom3,
    svg: svgGeom(geom3),
    varianty: ['А', 'Б'],
    vopros: `Посмотри на отрезки. Какой отрезок ${spr}: А или Б?`,
    otvet: otv3,
    podskazka: 'Оба отрезка начинаются на одном уровне слева. Сравни их правые концы.',
    razbor: `Отрезок ${otv3} ${spr}.`,
  });

  // 4. Фигуры
  const figList = [
    { kod: 'krug', nazv: 'круг' },
    { kod: 'kvadrat', nazv: 'квадрат' },
    { kod: 'treugolnik', nazv: 'треугольник' },
    { kod: 'pryamougolnik', nazv: 'прямоугольник' },
  ];
  const fPick = pickAt(figList, variant + partiya + ri(r, 0, 3));
  const geom4 = { tip: 'figura', kod: fPick.kod };
  zadaniya.push({
    id: 'm1-4',
    vid: 'figura',
    tip: 'Фигуры',
    geom: geom4,
    svg: svgGeom(geom4),
    varianty: ['круг', 'квадрат', 'треугольник', 'прямоугольник'],
    vopros: 'Как называется фигура на рисунке?',
    otvet: fPick.nazv,
    podskazka: 'Посчитай углы и стороны фигуры.',
    razbor: `На рисунке изображён ${fPick.nazv}.`,
  });

  // 5. Соседи числа
  const num5 = ri(r, 2, 9);
  const sosed = pick(r, ['prev', 'next']);
  const otv5 = sosed === 'prev' ? num5 - 1 : num5 + 1;
  zadaniya.push({
    id: 'm1-5',
    vid: 'sosedi',
    tip: 'Соседи числа',
    kletki: true,
    vopros: sosed === 'prev'
      ? `Какое число стоит прямо перед числом ${num5}?`
      : `Какое число стоит сразу после числа ${num5}?`,
    otvet: String(otv5),
    podskazka: sosed === 'prev'
      ? 'Назови число, которое на 1 меньше.'
      : 'Назови число, которое на 1 больше.',
    razbor: sosed === 'prev'
      ? `Перед числом ${num5} стоит ${otv5} (на 1 меньше).`
      : `После числа ${num5} стоит ${otv5} (на 1 больше).`,
  });

  // 6. Пропущенное число в ряду
  const start6 = ri(r, 1, 5);
  const missIdx = ri(r, 1, 3);
  const ryad = [0, 1, 2, 3, 4].map((k) => (k === missIdx ? '_' : String(start6 + k)));
  const otv6 = start6 + missIdx;
  zadaniya.push({
    id: 'm1-6',
    vid: 'ryad',
    tip: 'Порядок чисел',
    kletki: true,
    vopros: `Какое число пропущено в ряду: ${ryad.join(', ')}?`,
    otvet: String(otv6),
    podskazka: 'Посмотри на числа слева и справа от пропуска.',
    razbor: `Между числами ${otv6 - 1} и ${otv6 + 1} стоит ${otv6}.`,
  });

  return zadaniya;
}

function makeMathQ2(variant, partiya, r) {
  const zadaniya = [];
  // 1. Сложение в пределах 10
  const a1 = ri(r, 2, 6);
  const b1 = ri(r, 2, 10 - a1);
  zadaniya.push({
    id: 'm2-1',
    vid: 'primer',
    tip: 'Сложение до 10',
    kletki: true,
    vopros: `Вычисли: ${a1} + ${b1}.`,
    otvet: String(a1 + b1),
    podskazka: 'Прибавляй второе число по одному.',
    razbor: `${a1} + ${b1} = ${a1 + b1}.`,
  });

  // 2. Вычитание в пределах 10
  const a2 = ri(r, 5, 10);
  const b2 = ri(r, 2, a2 - 1);
  zadaniya.push({
    id: 'm2-2',
    vid: 'primer',
    tip: 'Вычитание до 10',
    kletki: true,
    vopros: `Вычисли: ${a2} − ${b2}.`,
    otvet: String(a2 - b2),
    podskazka: 'Проверь сложением: что нужно прибавить к вычитаемому?',
    razbor: `${a2} − ${b2} = ${a2 - b2}.`,
  });

  // 3. Состав числа
  const sum3 = ri(r, 5, 10);
  const part3 = ri(r, 1, sum3 - 1);
  const otv3 = sum3 - part3;
  zadaniya.push({
    id: 'm2-3',
    vid: 'sostav',
    tip: 'Состав числа',
    kletki: true,
    vopros: `Впиши пропущенное число: ${part3} + □ = ${sum3}.`,
    otvet: String(otv3),
    podskazka: `Сколько не хватает числу ${part3} до ${sum3}?`,
    razbor: `${sum3} − ${part3} = ${otv3}, значит ${part3} + ${otv3} = ${sum3}.`,
  });

  // 4. Задача в одно действие
  const im = pick(r, IMENA);
  const gl = isGirl(im) ? 'собрала' : 'собрал';
  const gl2 = isGirl(im) ? 'отдала' : 'отдал';
  const isPlus = partiya % 2 === 1;
  if (isPlus) {
    const x = ri(r, 3, 6);
    const y = ri(r, 2, 10 - x);
    zadaniya.push({
      id: 'm2-4',
      vid: 'zadacha',
      tip: 'Задача в 1 действие',
      kletki: true,
      vopros: `${im} ${gl} ${x} ${skl(x, 'шишку', 'шишки', 'шишек')}, а потом ещё ${y}. Сколько всего шишек?`,
      otvet: String(x + y),
      podskazka: 'Чтобы найти, сколько всего, числа нужно сложить.',
      razbor: `${x} + ${y} = ${x + y} (${skl(x + y, 'шишка', 'шишки', 'шишек')}).`,
    });
  } else {
    const x = ri(r, 6, 10);
    const y = ri(r, 2, x - 1);
    zadaniya.push({
      id: 'm2-4',
      vid: 'zadacha',
      tip: 'Задача в 1 действие',
      kletki: true,
      vopros: `У ${rod(im)} было ${x} ${skl(x, 'карандаш', 'карандаша', 'карандашей')}. ${im} ${gl2} ${y} из них. Сколько осталось?`,
      otvet: String(x - y),
      podskazka: 'Если часть отдали, нужно вычесть.',
      razbor: `${x} − ${y} = ${x - y} (${skl(x - y, 'карандаш', 'карандаша', 'карандашей')}).`,
    });
  }

  // 5. Отрезок (с рисунком)
  const len1 = ri(r, 4, 8);
  const diff = ri(r, 1, 2);
  const longer = partiya % 2 === 0;
  const len2 = longer ? len1 + diff : len1 - diff;
  const geom5 = { tip: 'otrezok_len', a: len1, b: len2 };
  zadaniya.push({
    id: 'm2-5',
    vid: 'otrezok',
    tip: 'Отрезок',
    geom: geom5,
    svg: svgGeom(geom5),
    kletki: true,
    vopros: `Первый отрезок ${len1} см. Второй на ${diff} см ${longer ? 'длиннее' : 'короче'}. Какой длины второй отрезок (в см)?`,
    otvet: String(len2),
    podskazka: longer ? '«Длиннее на» означает сложение.' : '«Короче на» означает вычитание.',
    razbor: longer
      ? `${len1} + ${diff} = ${len2} см.`
      : `${len1} − ${diff} = ${len2} см.`,
  });

  // 6. Сравнение выражения и числа
  const c1 = ri(r, 2, 6);
  let c2 = ri(r, 1, 10 - c1);
  if (c1 + c2 === a1 + b1) c2 = c2 > 1 ? c2 - 1 : c2 + 1;
  const lv = c1 + c2;
  const rv = Math.max(1, Math.min(10, lv + pick(r, [-2, -1, 0, 1, 2])));
  const zn6 = lv > rv ? '>' : lv < rv ? '<' : '=';
  zadaniya.push({
    id: 'm2-6',
    vid: 'sravnenie',
    tip: 'Сравнение',
    kletki: true,
    vopros: `Сравни и запиши знак (<, > или =): ${c1} + ${c2} и ${rv}.`,
    otvet: zn6,
    podskazka: 'Сначала посчитай сумму слева, а потом сравни два числа.',
    razbor: `${c1} + ${c2} = ${lv}. Сравним: ${lv} ${zn6} ${rv}.`,
  });

  return zadaniya;
}

function makeMathQ3(variant, partiya, r) {
  const zadaniya = [];
  // 1. Сложение до 20 без перехода
  const a1 = ri(r, 11, 15);
  const b1 = ri(r, 2, 19 - a1);
  zadaniya.push({
    id: 'm3-1',
    vid: 'primer',
    tip: 'Сложение до 20',
    kletki: true,
    vopros: `Вычисли: ${a1} + ${b1}.`,
    otvet: String(a1 + b1),
    podskazka: 'Десяток оставь, а единицы сложи.',
    razbor: `${a1} + ${b1} = ${a1 + b1}.`,
  });

  // 2. Вычитание до 20 без перехода
  const a2 = ri(r, 14, 19);
  const b2 = ri(r, 2, a2 - 11);
  zadaniya.push({
    id: 'm3-2',
    vid: 'primer',
    tip: 'Вычитание до 20',
    kletki: true,
    vopros: `Вычисли: ${a2} − ${b2}.`,
    otvet: String(a2 - b2),
    podskazka: 'Вычти единицы из единиц, а десяток не трогай.',
    razbor: `${a2} − ${b2} = ${a2 - b2}.`,
  });

  // 3. Сложение с переходом через десяток
  const a3 = ri(r, 5, 9);
  const b3 = ri(r, 11 - a3, 9);
  const rest3 = a3 + b3 - 10;
  zadaniya.push({
    id: 'm3-3',
    vid: 'primer',
    tip: 'Переход через десяток',
    kletki: true,
    vopros: `Вычисли: ${a3} + ${b3}.`,
    otvet: String(a3 + b3),
    podskazka: `Дополни ${a3} до 10, а потом прибавь остаток.`,
    razbor: `${a3} + ${10 - a3} = 10; 10 + ${rest3} = ${a3 + b3}.`,
  });

  // 4. Вычитание с переходом через десяток
  const a4 = ri(r, 11, 16);
  const b4 = ri(r, a4 - 9, 9);
  const to10 = a4 - 10;
  zadaniya.push({
    id: 'm3-4',
    vid: 'primer',
    tip: 'Переход через десяток',
    kletki: true,
    vopros: `Вычисли: ${a4} − ${b4}.`,
    otvet: String(a4 - b4),
    podskazka: `Сначала вычти ${to10}, чтобы осталось 10, а потом вычти остальное.`,
    razbor: `${a4} − ${to10} = 10; 10 − ${b4 - to10} = ${a4 - b4}.`,
  });

  // 5. Сантиметр и дециметр
  const cm5 = ri(r, 1, 9);
  const toCm = partiya % 2 === 1;
  zadaniya.push({
    id: 'm3-5',
    vid: 'dlina_dm',
    tip: 'Сантиметр и дециметр',
    kletki: true,
    vopros: toCm
      ? `Переведи в сантиметры: 1 дм ${cm5} см.`
      : `Сколько дециметров и сантиметров в ${10 + cm5} см? Запиши в виде «1 дм … см».`,
    otvet: toCm ? String(10 + cm5) : `1 дм ${cm5} см`,
    podskazka: 'Вспомни: 1 дм = 10 см.',
    razbor: toCm
      ? `1 дм = 10 см, значит 10 + ${cm5} = ${10 + cm5} см.`
      : `${10 + cm5} см = 10 см + ${cm5} см = 1 дм ${cm5} см.`,
  });

  // 6. Задача в одно действие до 20
  const im = pick(r, IMENA);
  const x6 = ri(r, 6, 9);
  const y6 = ri(r, 5, 9);
  zadaniya.push({
    id: 'm3-6',
    vid: 'zadacha',
    tip: 'Задача в 1 действие',
    kletki: true,
    vopros: `На полке стояло ${x6} ${skl(x6, 'книга', 'книги', 'книг')}. ${im} ${isGirl(im) ? 'поставила' : 'поставил'} ещё ${y6}. Сколько книг стало?`,
    otvet: String(x6 + y6),
    podskazka: 'Сложи книги, которые стояли, и книги, которые поставили.',
    razbor: `${x6} + ${y6} = ${x6 + y6} (${skl(x6 + y6, 'книга', 'книги', 'книг')}).`,
  });

  return zadaniya;
}

function makeMathQ4(variant, partiya, r) {
  const zadaniya = [];
  // 1. Сложение с переходом до 20
  const a1 = ri(r, 6, 9);
  const b1 = ri(r, 11 - a1, 9);
  zadaniya.push({
    id: 'm4-1',
    vid: 'primer',
    tip: 'Сложение до 20',
    kletki: true,
    vopros: `Вычисли: ${a1} + ${b1}.`,
    otvet: String(a1 + b1),
    podskazka: 'Разложи второе слагаемое на части, чтобы сначала получить 10.',
    razbor: `${a1} + ${b1} = ${a1 + b1}.`,
  });

  // 2. Вычитание с переходом до 20
  const a2 = ri(r, 12, 18);
  const b2 = ri(r, a2 - 9, 9);
  zadaniya.push({
    id: 'm4-2',
    vid: 'primer',
    tip: 'Вычитание до 20',
    kletki: true,
    vopros: `Вычисли: ${a2} − ${b2}.`,
    otvet: String(a2 - b2),
    podskazka: 'Сначала дойди до 10, потом вычти остаток.',
    razbor: `${a2} − ${b2} = ${a2 - b2}.`,
  });

  // 3. Задача в два действия (ровно одна в работе!)
  const im = pick(r, IMENA);
  const p1 = ri(r, 5, 9);
  const diff = ri(r, 2, 4);
  const p2 = p1 - diff;
  const total = p1 + p2;
  zadaniya.push({
    id: 'm4-3',
    vid: 'zadacha2',
    tip: 'Задача в 2 действия',
    kletki: true,
    vopros: `${im} ${isGirl(im) ? 'нарисовала' : 'нарисовал'} ${p1} ${skl(p1, 'звезду', 'звезды', 'звёзд')}, а флажков – на ${diff} меньше. Сколько всего звёзд и флажков?`,
    otvet: String(total),
    podskazka: 'Сначала найди, сколько флажков, а вторым действием – сколько всего.',
    razbor: `1) ${p1} − ${diff} = ${p2} (${skl(p2, 'флажок', 'флажка', 'флажков')}).\n2) ${p1} + ${p2} = ${total} (всего).`,
  });

  // 4. Сравнение см и дм
  const cm4 = ri(r, 1, 9);
  const lv = 10 + cm4;
  const rv = Math.max(10, Math.min(20, lv + pick(r, [-2, 0, 2])));
  const zn4 = lv > rv ? '>' : lv < rv ? '<' : '=';
  zadaniya.push({
    id: 'm4-4',
    vid: 'sravnenie',
    tip: 'Сравнение величин',
    kletki: true,
    vopros: `Сравни и запиши знак (<, > или =): 1 дм ${cm4} см и ${rv} см.`,
    otvet: zn4,
    podskazka: 'Переведи дециметры и сантиметры в сантиметры: 1 дм = 10 см.',
    razbor: `1 дм ${cm4} см = ${lv} см. Сравним: ${lv} ${zn4} ${rv}.`,
  });

  // 5. Состав числа до 20
  const sum5 = ri(r, 12, 18);
  const part5 = ri(r, sum5 - 9, 9);
  zadaniya.push({
    id: 'm4-5',
    vid: 'sostav',
    tip: 'Состав числа',
    kletki: true,
    vopros: `Впиши пропущенное число: ${part5} + □ = ${sum5}.`,
    otvet: String(sum5 - part5),
    podskazka: `Вычти ${part5} из ${sum5}.`,
    razbor: `${sum5} − ${part5} = ${sum5 - part5}.`,
  });

  // 6. Отрезок с рисунком
  const lenA = ri(r, 5, 9);
  const add6 = ri(r, 2, 4);
  const lenB = lenA + add6;
  const geom6 = { tip: 'otrezok_len', a: lenA, b: lenB };
  zadaniya.push({
    id: 'm4-6',
    vid: 'otrezok',
    tip: 'Отрезок',
    geom: geom6,
    svg: svgGeom(geom6),
    kletki: true,
    vopros: `Первый отрезок ${lenA} см. Второй на ${add6} см длиннее. Какой длины второй отрезок (в см)?`,
    otvet: String(lenB),
    podskazka: 'Прибавь к длине первого отрезка разницу.',
    razbor: `${lenA} + ${add6} = ${lenB} см.`,
  });

  return zadaniya;
}

function makeRusWork(chetvert, variant, partiya, bezDiktanta = false) {
  const idx = (variant - 1) + partiya * 2;
  const zadaniya = [];
  let diktant = null;

  if (chetvert === 'q1') {
    const q = RUS_1.q1;
    // 2 задания по каждой теме = 6 заданий, без письма текста!
    [0, 1].forEach((k) => zadaniya.push({ ...pickAt(q.zvuki, idx + k * 5), vid: 'vybor' }));
    [0, 1].forEach((k) => zadaniya.push({ ...pickAt(q.glasnye, idx + k * 5 + 1), vid: 'vybor' }));
    [0, 1].forEach((k) => zadaniya.push({ ...pickAt(q.slogi, idx + k * 5 + 2), vid: 'vybor' }));
  } else if (chetvert === 'q2' || chetvert === 'h1') {
    const q = RUS_1.q2;
    const shift = chetvert === 'h1' ? 3 : 0;
    [0, 1].forEach((k) => zadaniya.push({ ...pickAt(q.myagkost, idx + shift + k * 5), vid: 'vybor' }));
    [0, 1].forEach((k) => zadaniya.push({ ...pickAt(q.udarenie, idx + shift + k * 5 + 1), vid: 'vybor' }));
    const sent = pickAt(q.spisat, idx + shift);
    zadaniya.push({
      id: `r2-sp-${chetvert}-${variant}-${partiya}`,
      vid: 'spisat',
      tip: 'Списывание предложения',
      strok: 2,
      vopros: `Спиши предложение аккуратно: «${sent}»`,
      otvet: sent,
      podskazka: 'Начни с заглавной буквы и не забудь точку в конце.',
      razbor: `Проверь каждую букву, пробелы, заглавную букву и точку: ${sent}`,
    });
  } else if (chetvert === 'q3') {
    const q = RUS_1.q3;
    [0, 1].forEach((k) => zadaniya.push({ ...pickAt(q.zhishi, idx + k * 5), vid: 'vybor' }));
    [0, 1].forEach((k) => zadaniya.push({ ...pickAt(q.zaglavnaya, idx + k * 5 + 1), vid: 'vybor' }));
    [0, 1].forEach((k) => zadaniya.push({ ...pickAt(q.delenie, idx + k * 5 + 2), vid: 'vybor' }));
  } else {
    const q = RUS_1.q4;
    const key = chetvert === 'god' ? 'god' : 'q4';
    if (!bezDiktanta) {
      diktant = pickAt(RUS_1.diktanty[key], variant - 1);
    }
    const shift = chetvert === 'god' ? 4 : 0;
    [0, 1].forEach((k) => zadaniya.push({ ...pickAt(q.myagkiyZnak, idx + shift + k * 5), vid: 'vybor' }));
    [0, 1].forEach((k) => zadaniya.push({ ...pickAt(q.parnye, idx + shift + k * 5 + 1), vid: 'vybor' }));
    const pred = pickAt(q.predlozhenie, idx + shift);
    zadaniya.push({
      ...pred,
      vid: 'predlozhenie',
      strok: 2,
    });
  }

  // Гарантируем уникальные id заданий внутри одной работы.
  const seen = new Set();
  const normalized = zadaniya.map((z, i) => {
    let zid = z.id || `r-${i + 1}`;
    if (seen.has(zid)) zid = `${zid}-${i + 1}`;
    seen.add(zid);
    return { ...z, id: zid, strok: z.strok || (z.varianty ? 1 : 2) };
  });

  return { zadaniya: normalized, diktant };
}

export function sobratRabotu({
  predmet = 'math',
  chetvert = 'q1',
  variant = 1,
  partiya = 1,
  bezDiktanta = false,
} = {}) {
  const ch = CHETVERTI.some((c) => c.k === chetvert) ? chetvert : 'q1';
  const v = Number(variant) === 2 ? 2 : 1;
  const p = Math.max(1, Math.trunc(Number(partiya) || 1));
  const pr = predmet === 'rus' ? 'rus' : 'math';
  const chNazv = CHETVERTI.find((c) => c.k === ch)?.n ?? '1 четверть';

  let zadaniya = [];
  let diktant = null;

  if (pr === 'math') {
    const r = rng(seedFor(ch, v, p));
    if (ch === 'q1') zadaniya = makeMathQ1(v, p, r);
    else if (ch === 'q2' || ch === 'h1') zadaniya = makeMathQ2(v, p, r);
    else if (ch === 'q3') zadaniya = makeMathQ3(v, p, r);
    else zadaniya = makeMathQ4(v, p, r);
  } else {
    const built = makeRusWork(ch, v, p, Boolean(bezDiktanta));
    zadaniya = built.zadaniya;
    diktant = built.diktant;
  }

  return {
    klass: 1,
    predmet: pr,
    chetvert: ch,
    variant: v,
    partiya: p,
    nazv: `${pr === 'math' ? 'Математика' : 'Русский язык'}, 1 класс, ${chNazv}`,
    diktant,
    zadaniya,
  };
}

const chisto = (s) => String(s).trim().replace(/\s+/g, ' ').replace(/ё/g, 'е').replace(/Ё/g, 'Е');
const slova = (s) => normOtvet(s).split(' ').sort().join(' ');

/** Списывание – буква в букву; предложение из слов – любой порядок, большая буква и точка. */
export function proveritZadanie(z, polz) {
  if (z.vid === 'spisat') return chisto(polz) === chisto(z.otvet);
  if (z.vid === 'predlozhenie') {
    const p = chisto(polz);
    return /^[А-Я]/.test(p) && /\.$/.test(p) && slova(p) === slova(z.otvet);
  }
  return sovpadaetOtvet(polz, z.otvet);
}

/** Проверка без отметок и процентов: только «получилось / повторить». */
export function proveritRabotu(rabota, otvetyPolz = {}) {
  let poluchilos = 0;
  const detali = rabota.zadaniya.map((z) => {
    const userOtvet = String(otvetyPolz[z.id] ?? '').trim();
    const verno = proveritZadanie(z, userOtvet);
    if (verno) poluchilos += 1;
    return {
      id: z.id,
      tip: z.tip,
      verno,
      status: verno ? 'получилось' : 'повторить',
      userOtvet,
      otvet: z.otvet,
      razbor: z.razbor,
    };
  });
  const vsego = detali.length;
  const povtorit = vsego - poluchilos;
  let sovet = '';
  if (povtorit === 0) sovet = 'Все задания получились. Можно двигаться дальше или собрать новый вариант.';
  else if (povtorit <= 2) sovet = 'Почти всё получилось. Спокойно разберите задания с пометкой «повторить».';
  else sovet = 'В 1 классе отметки не ставят: отметьте темы для повторения и вернитесь к ним позже.';
  return {
    poluchilos,
    povtorit,
    vsego,
    sovet,
    detali,
  };
}

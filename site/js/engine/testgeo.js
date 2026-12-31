// Движок страницы «Тесты по географии онлайн с ответами: 5–9 класс».
// Без обращения к браузеру: работает в Node и в браузере.
import { Q1 } from './testgeo-q1.js';
import { Q2 } from './testgeo-q2.js';
import { Q3 } from './testgeo-q3.js';
import { Q4 } from './testgeo-q4.js';

export const TEMY = [
  { id: 'zemlya', nazv: 'Земля и карта' },
  { id: 'litosfera', nazv: 'Литосфера и рельеф' },
  { id: 'voda', nazv: 'Вода на Земле' },
  { id: 'atmosfera', nazv: 'Атмосфера и климат' },
  { id: 'zony', nazv: 'Природные зоны' },
  { id: 'afrika', nazv: 'Африка и Австралия' },
  { id: 'amerika', nazv: 'Америка и Антарктида' },
  { id: 'evraziya', nazv: 'Евразия' },
  { id: 'rf_priroda', nazv: 'Россия – природа' },
  { id: 'rf_naselenie', nazv: 'Россия – население' },
  { id: 'rf_hozyaystvo', nazv: 'Россия – хозяйство' },
  { id: 'strany', nazv: 'Страны мира' },
];

export const VSE_VOPROSY = [...Q1, ...Q2, ...Q3, ...Q4];

export const REKORDY = [
  ['Самая высокая гора Земли', 'Джомолунгма (Эверест), ≈ 8\u00a0849\u00a0м'],
  ['Самая высокая гора России', 'Эльбрус, 5\u00a0642\u00a0м'],
  ['Самый большой океан', 'Тихий, ≈ 180\u00a0млн\u00a0км²'],
  ['Самая глубокая впадина', 'Марианский жёлоб, ≈ 10\u00a0994\u00a0м'],
  ['Самое глубокое озеро мира', 'Байкал, 1\u00a0642\u00a0м'],
  ['Самое большое озеро мира', 'Каспийское море, ≈ 371–390\u00a0тыс.\u00a0км²'],
  ['Самая полноводная река мира', 'Амазонка, Южная Америка'],
  ['Самая длинная река Африки', 'Нил, ≈ 6\u00a0670\u00a0км'],
  ['Самая длинная река Евразии', 'Янцзы, ≈ 6\u00a0300\u00a0км'],
  ['Самый высокий водопад на суше', 'Анхель, 979\u00a0м'],
];

export const ZONY_RF = [
  ['Арктические пустыни', 'Мхи, лишайники; белый медведь, морж'],
  ['Тундра', 'Ягель, карликовая берёза; северный олень, песец'],
  ['Тайга', 'Ель, сосна, лиственница; бурый медведь, соболь'],
  ['Смешанные и широколиственные леса', 'Дуб, липа, берёза; кабан, лось'],
  ['Степь и лесостепь', 'Ковыль, типчак; суслик, сайгак'],
  ['Полупустыня и пустыня', 'Полынь, солянки; тушканчик, верблюд'],
];

export const PONYATIYA = [
  ['Широта и долгота', 'Широту считают от экватора (0°–90°), долготу – от Гринвичского меридиана (0°–180°).'],
  ['Погода и климат', 'Погода – состояние воздуха сейчас, климат – многолетний режим погоды в этой местности.'],
  ['Исток и устье', 'Исток – начало реки, устье – место её впадения в море, озеро или другую реку.'],
  ['Материк и часть света', 'Евразия – один материк, но две части света: Европа и Азия.'],
  ['Циклон и антициклон', 'В циклоне давление низкое (облака и осадки), в антициклоне – высокое (ясно и сухо).'],
  ['Очаг и эпицентр', 'Очаг землетрясения лежит в глубине коры, эпицентр – точка на поверхности прямо над ним.'],
  ['Магма и лава', 'Магма находится под землёй, лава – это магма, излившаяся на поверхность.'],
  ['Половодье и паводок', 'Половодье бывает каждый год в один сезон, паводок – внезапный подъём воды после дождей.'],
  ['Абсолютная и относительная высота', 'Абсолютную считают от уровня моря, относительную – между двумя точками местности.'],
  ['Экспорт и импорт', 'Экспорт – вывоз товаров за границу, импорт – ввоз товаров в страну.'],
];

/** Простое склонение русских слов: sklonit(3, 'вопрос', 'вопроса', 'вопросов'). */
export function sklonit(n, one, two, five) {
  const a = Math.abs(Math.trunc(n)) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
}

export const slovoVopros = (n) => `${n} ${sklonit(n, 'вопрос', 'вопроса', 'вопросов')}`;
export const slovoOtvet = (n) => `${n} ${sklonit(n, 'верный ответ', 'верных ответа', 'верных ответов')}`;

/** Псевдослучайный генератор по числу (номеру партии). */
export function generator(zerno = 1) {
  let s = (Math.trunc(Number(zerno)) || 1) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function peremeshat(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function voprosyTemy(tema = 'vse') {
  if (!tema || tema === 'vse') return VSE_VOPROSY.slice();
  return VSE_VOPROSY.filter((x) => x.t === tema);
}

/** Собрать тест: случайные вопросы выбранной темы без повторов. */
export function sobratTest({ tema = 'vse', skolko = 10, zerno = 1 } = {}) {
  const rnd = generator(zerno);
  const baza = voprosyTemy(tema);
  const n = Math.max(1, Math.min(Number(skolko) || 10, baza.length));
  return peremeshat(baza, rnd).slice(0, n);
}

/** Контрольная для класса: варианты стараются не повторять вопросы, пока их хватает в теме. */
export function sobratKontrolnuyu({ tema = 'vse', skolko = 10, variantov = 2, zerno = 1 } = {}) {
  const rnd = generator(zerno);
  const baza = peremeshat(voprosyTemy(tema), rnd);
  const k = Math.max(1, Math.min(4, Math.trunc(Number(variantov) || 1)));
  const n = Math.max(1, Math.min(Math.trunc(Number(skolko) || 10), baza.length));
  const out = [];
  let idx = 0;
  for (let v = 0; v < k; v++) {
    const list = [];
    for (let i = 0; i < n; i++) {
      list.push(baza[(idx++) % baza.length]);
    }
    out.push({ nomer: v + 1, voprosy: list });
  }
  return out;
}

/** Школьная отметка по числу верных ответов. */
export function ocenka(verno, vsego) {
  if (!vsego || vsego <= 0) return { ball: 2, slovo: 'Не заданы вопросы' };
  const dolya = verno / vsego;
  if (dolya >= 0.85) return { ball: 5, slovo: 'Отлично' };
  if (dolya >= 0.7) return { ball: 4, slovo: 'Хорошо' };
  if (dolya >= 0.5) return { ball: 3, slovo: 'Удовлетворительно' };
  return { ball: 2, slovo: 'Нужно повторить тему' };
}

/** Форматирование целых чисел с неразрывным пробелом в разрядах. */
export const fmtNum = (n) => {
  const s = String(n).replace('.', ',');
  const [a, b] = s.split(',');
  return a.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + (b !== undefined ? `,${b}` : '');
};

const IMENA = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
const GORODA_UTC = [
  ['Калининград', 2],
  ['Москва', 3],
  ['Самара', 4],
  ['Екатеринбург', 5],
  ['Омск', 6],
  ['Красноярск', 7],
  ['Иркутск', 8],
  ['Якутск', 9],
  ['Владивосток', 10],
  ['Магадан', 11],
  ['Петропавловск-Камчатский', 12],
];

/** 40 расчётных задач (масштаб, часовые пояса, градусная сетка, температура с высотой) по номеру партии. */
// «Омск» → «В Омске», «Владивосток» → «Во Владивостоке», «Самара» → «В Самаре».
function vGorode(g, malaya) {
  const pred = /^В[^аеиоуыэюя]/.test(g) ? 'Во' : 'В';
  const f = g.split('-').map((s) => (/ий$/.test(s) ? s.replace(/ий$/, 'ом') : /[аь]$/.test(s) ? s.replace(/а$/, 'е').replace(/ь$/, 'и') : `${s}е`)).join('-').replace('Санкте', 'Санкт');
  return `${malaya ? pred.toLowerCase() : pred} ${f}`;
}

export function raschetZadachi(zerno = 1) {
  const rnd = generator(zerno);
  const zadachi = [];
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));

  for (let i = 0; i < 40; i++) {
    const tip = i % 4;
    const imya = IMENA[i % IMENA.length];
    const zhen = ['Лена', 'Оля', 'Катя', 'Света'].includes(imya);
    const izm = zhen ? 'измерила' : 'измерил';
    if (tip === 0) {
      // Масштаб: 1 : M, отрезок на карте d см -> сколько км или м
      const mList = [10000, 25000, 50000, 100000, 250000, 500000, 1000000];
      const M = pick(mList);
      const d = int(2, 12);
      const cm = M * d;
      if (M < 100000) {
        const otv = cm / 100;
        zadachi.push({
          n: i + 1,
          tip: 'Масштаб',
          q: `${imya} ${izm} на карте масштаба 1\u00a0:\u00a0${fmtNum(M)} расстояние ${d}\u00a0см. Сколько это метров на местности?`,
          otvet: otv,
          ed: 'м',
          razbor: `В 1\u00a0см – ${fmtNum(M / 100)}\u00a0м. Умножаем: ${d}\u00a0·\u00a0${fmtNum(M / 100)} = ${fmtNum(otv)}\u00a0м.`,
        });
      } else {
        const otv = cm / 100000;
        zadachi.push({
          n: i + 1,
          tip: 'Масштаб',
          q: `${imya} ${izm} на карте масштаба 1\u00a0:\u00a0${fmtNum(M)} отрезок ${d}\u00a0см. Сколько это километров на местности?`,
          otvet: otv,
          ed: 'км',
          razbor: `В 1\u00a0см – ${fmtNum(M / 100000)}\u00a0км. Умножаем: ${d}\u00a0·\u00a0${fmtNum(M / 100000)} = ${fmtNum(otv)}\u00a0км.`,
        });
      }
    } else if (tip === 1) {
      // Часовые пояса
      let a = int(0, GORODA_UTC.length - 1);
      let b = int(0, GORODA_UTC.length - 1);
      if (b === a) b = (a + 3) % GORODA_UTC.length;
      const [g1, u1] = GORODA_UTC[a];
      const [g2, u2] = GORODA_UTC[b];
      const chas1 = int(6, 15);
      const razn = u2 - u1;
      const chas2 = (chas1 + razn + 24) % 24;
      const znak = razn > 0 ? `+${razn}` : `−${Math.abs(razn)}`;
      zadachi.push({
        n: i + 1,
        tip: 'Часовые пояса',
        q: `${vGorode(g1)} сейчас ${chas1}:00. Сколько часов в это время ${vGorode(g2, true)}? Ответ – целое число от 0 до 23.`,
        otvet: chas2,
        ed: 'ч',
        razbor: `Разница поясов: ${u2}\u00a0−\u00a0${u1} = ${znak}\u00a0ч. Значит, в другом городе ${chas2}:00.`,
      });
    } else if (tip === 2) {
      // Градусная сетка (1° меридиана ≈ 111 км)
      const sh1 = int(10, 45);
      const dg = int(2, 12);
      const sh2 = sh1 + dg;
      const otv = dg * 111;
      zadachi.push({
        n: i + 1,
        tip: 'Градусная сетка',
        q: `Точки лежат на одном меридиане на широте ${sh1}°\u00a0с.\u00a0ш. и ${sh2}°\u00a0с.\u00a0ш. Найдите расстояние между ними в километрах (1° ≈ 111\u00a0км).`,
        otvet: otv,
        ed: 'км',
        razbor: `Разница широт: ${sh2}\u00a0−\u00a0${sh1} = ${dg}°. Умножаем на 111\u00a0км: ${dg}\u00a0·\u00a0111 ≈ ${fmtNum(otv)}\u00a0км.`,
      });
    } else {
      // Температура с высотой: −6 °C на 1 км
      const h = pick([1, 2, 3, 4, 5]);
      const t0 = int(12, 30);
      const otv = t0 - h * 6;
      zadachi.push({
        n: i + 1,
        tip: 'Температура с высотой',
        q: `У подножия горы температура воздуха +${t0}\u00a0°C. Высота горы ${h}\u00a0км. Какая температура на вершине (падение 6\u00a0°C на 1\u00a0км)?`,
        otvet: otv,
        ed: '°C',
        razbor: `С подъёмом температура снизится на ${h}\u00a0·\u00a06 = ${h * 6}\u00a0°C. На вершине: ${t0}\u00a0−\u00a0${h * 6} = ${otv < 0 ? `−${Math.abs(otv)}` : otv}\u00a0°C.`,
      });
    }
  }
  return zadachi;
}

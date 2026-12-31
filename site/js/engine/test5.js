// Движок страницы «Тесты 5 класс»: предметы, темы, подбор вопросов, проверка, отметка, варианты для PDF.

export const PREDMETY = [
  { id: 'istoriya', n: 'История', fayl: 'a', temy: [
    ['pervobyt', 'Первобытные люди'],
    ['egipet', 'Древний Египет'],
    ['vostok', 'Древний Восток'],
    ['greciya', 'Древняя Греция'],
    ['rim', 'Древний Рим'],
  ] },
  { id: 'russkiy', n: 'Русский язык', fayl: 'b', temy: [
    ['fonetika', 'Фонетика'],
    ['sostav', 'Корень и приставки'],
    ['chasti', 'Части речи'],
    ['predl', 'Предложение'],
  ] },
  { id: 'biologiya', n: 'Биология', fayl: 'c', temy: [
    ['kletka', 'Клетка'],
    ['carstva', 'Царства'],
    ['sredy', 'Среды жизни'],
  ] },
  { id: 'geografiya', n: 'География', fayl: 'a', temy: [
    ['karta', 'План и карта'],
    ['vselennaya', 'Земля во Вселенной'],
    ['obolochki', 'Оболочки Земли'],
  ] },
  { id: 'matematika', n: 'Математика', fayl: 'c', temy: [
    ['natural', 'Натуральные числа'],
    ['drobi', 'Обыкновенные дроби'],
    ['desyat', 'Десятичные дроби'],
  ] },
  { id: 'literatura', n: 'Литература', fayl: 'b', temy: [
    ['lit', 'Программные произведения'],
  ] },
  { id: 'angliyskiy', n: 'Английский язык', fayl: 'c', temy: [
    ['vremena', 'Времена глагола'],
    ['slova', 'Слова и значения'],
  ] },
];

export const BUKVY = ['А', 'Б', 'В', 'Г'];

/** Простой воспроизводимый генератор для вариантов контрольной. */
export function rng(nomer = 1) {
  let x = (Math.abs(Math.floor(Number(nomer) || 1)) * 1664525 + 1013904223) >>> 0;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

/** Перемешать копию массива. */
export function peremeshat(arr, rand = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Склонение: 1 вопрос, 2 вопроса, 5 вопросов. */
export function sklonenie(n, one, two, five) {
  const k = Math.abs(Math.floor(n)) % 100;
  const m = k % 10;
  if (k >= 11 && k <= 14) return `${n} ${five}`;
  if (m === 1) return `${n} ${one}`;
  if (m >= 2 && m <= 4) return `${n} ${two}`;
  return `${n} ${five}`;
}

export function naytiPredmet(id) {
  return PREDMETY.find((p) => p.id === id) || PREDMETY[0];
}

export function temaImya(predmetId, temaId) {
  if (!temaId || temaId === 'vse') return 'Все темы';
  const p = naytiPredmet(predmetId);
  return p.temy.find(([k]) => k === temaId)?.[1] || 'Все темы';
}

/** Отфильтровать вопросы по теме и выбрать n штук. */
export function vybratVoprosy(vse, tema = 'vse', skolko = 10, rand = Math.random) {
  const pool = tema && tema !== 'vse' ? vse.filter((q) => q.t === tema) : vse.slice();
  const n = Math.max(1, Math.min(pool.length, Number(skolko) || 10));
  return peremeshat(pool, rand).slice(0, n);
}

/** Проверить ответ ученика. */
export function proverit(q, otvet) {
  const tip = q.tip || 'odin';
  if (tip === 'dva') {
    const a = [...new Set(Array.isArray(otvet) ? otvet.map(Number) : [])].sort((x, y) => x - y);
    const b = [...q.o].sort((x, y) => x - y);
    return a.length === b.length && a.every((x, i) => x === b[i]);
  }
  if (tip === 'poryadok') {
    if (!Array.isArray(otvet) || otvet.length !== q.o.length) return false;
    return q.o.every((x, i) => Number(otvet[i]) === x);
  }
  return Number(otvet) === q.o;
}

/** Верный ответ текстом для разбора и листа ответов. */
export function vernyyTekst(q) {
  const tip = q.tip || 'odin';
  if (tip === 'dva') return q.o.map((i) => q.v[i]).join('; ');
  if (tip === 'poryadok') return q.o.map((i) => q.v[i]).join(' → ');
  return q.v[q.o];
}

/** Буква или последовательность букв для бланка ответов. */
export function vernayaBukva(q) {
  const tip = q.tip || 'odin';
  if (tip === 'dva') return q.o.map((i) => BUKVY[i]).sort().join(', ');
  if (tip === 'poryadok') return q.o.map((i) => BUKVY[i]).join('');
  return BUKVY[q.o];
}

/** Отметка (2–5) и словесный итог по числу верных. */
export function ocenka(verno, vsego) {
  if (!vsego || vsego <= 0) return { ball: 2, slova: 'Пока нет ответов.', dolya: 0 };
  const dolya = verno / vsego;
  if (dolya >= 0.85) return { ball: 5, slova: 'Отлично: тема усвоена уверенно.', dolya };
  if (dolya >= 0.7) return { ball: 4, slova: 'Хорошо: есть пара мелких ошибок.', dolya };
  if (dolya >= 0.5) return { ball: 3, slova: 'Удовлетворительно: стоит повторить правила.', dolya };
  return { ball: 2, slova: 'Нужно повторить тему и пройти тест ещё раз.', dolya };
}

/** Собрать варианты контрольной работы с бланком и ключом ответов. */
export function sobratKontrolnuyu(vse, { tema = 'vse', skolko = 10, varianty = 2, nomer = 1 } = {}) {
  const p = Math.max(1, Math.min(4, Math.floor(Number(varianty) || 2)));
  const r = rng(nomer);
  const pool = tema && tema !== 'vse' ? vse.filter((q) => q.t === tema) : vse.slice();
  const n = Math.max(1, Math.min(pool.length, Math.floor(Number(skolko) || 10)));
  const odinPool = pool.filter((q) => !q.tip || q.tip === 'odin');
  const osnova = odinPool.length >= n ? odinPool : pool;
  const list = [];
  for (let i = 0; i < p; i++) {
    const voprosy = peremeshat(osnova, r).slice(0, n).map((q) => {
      if (q.tip === 'dva' || q.tip === 'poryadok') return q;
      const idx = peremeshat([0, 1, 2, 3], r);
      return { ...q, v: idx.map((k) => q.v[k]), o: idx.indexOf(q.o) };
    });
    list.push({ nomer: i + 1, voprosy });
  }
  return list;
}

/** Проверка целого банка вопросов на целостность. */
export function proveritBank(bank) {
  const oshibki = [];
  const seen = new Set();
  for (const [predmet, voprosy] of Object.entries(bank)) {
    const odinSchet = [0, 0, 0, 0];
    for (const [i, q] of voprosy.entries()) {
      const m = `${predmet}[${i}]`;
      if (!q.q || !q.h) oshibki.push(`${m}: пустой вопрос или объяснение`);
      if (seen.has(q.q)) oshibki.push(`${m}: повтор вопроса «${q.q.slice(0, 40)}»`);
      seen.add(q.q);
      if (!Array.isArray(q.v) || q.v.length !== 4) oshibki.push(`${m}: должно быть 4 варианта`);
      if (new Set(q.v).size !== q.v.length) oshibki.push(`${m}: повторяются варианты`);
      const tip = q.tip || 'odin';
      if (tip === 'odin') {
        if (!Number.isInteger(q.o) || q.o < 0 || q.o > 3) oshibki.push(`${m}: неверный индекс ответа`);
        else odinSchet[q.o]++;
      } else if (tip === 'dva') {
        if (!Array.isArray(q.o) || q.o.length !== 2 || new Set(q.o).size !== 2) oshibki.push(`${m}: нужно ровно 2 верных ответа`);
      } else if (tip === 'poryadok') {
        if (!Array.isArray(q.o) || q.o.length !== 4 || new Set(q.o).size !== 4) oshibki.push(`${m}: нужен порядок из 4 индексов`);
      }
      if (/\u2014/.test(`${q.q} ${q.v.join(' ')} ${q.h} ${q.f || ''}`)) oshibki.push(`${m}: длинное тире`);
    }
    const maxC = Math.max(...odinSchet);
    const minC = Math.min(...odinSchet);
    if (maxC - minC > 2) oshibki.push(`${predmet}: перекос позиций ответов ${odinSchet.join('/')}`);
  }
  return oshibki;
}

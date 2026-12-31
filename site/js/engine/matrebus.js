// Движок математических ребусов: слова-примеры, звёздочки в столбике, знаки и скобки,
// магические квадраты 3×3, числовые пирамиды и фигуры вместо чисел.
// Работает и в браузере, и под Node (без document и window).

export const VIDY = [
  { id: 'slova', nazvanie: 'Слова-примеры', kratko: 'Буквы вместо цифр' },
  { id: 'zvezdy', nazvanie: 'Звёздочки в столбике', kratko: 'Скрытые цифры в действии' },
  { id: 'znaki', nazvanie: 'Знаки и скобки', kratko: 'Расставь знаки действий' },
  { id: 'kvadrat', nazvanie: 'Магический квадрат', kratko: 'Сетка 3 на 3' },
  { id: 'piramida', nazvanie: 'Числовая пирамида', kratko: 'Сумма двух нижних клеток' },
  { id: 'kartinki', nazvanie: 'Фигуры вместо чисел', kratko: 'Уравнения с рисунками' },
];

export const UROVNI = [
  { id: 1, nazvanie: 'Лёгкий', klass: '2–3 класс' },
  { id: 2, nazvanie: 'Средний', klass: '4–5 класс' },
  { id: 3, nazvanie: 'Сложный', klass: '5–6 класс' },
];

/** Детерминированный генератор по посеву (mulberry32). */
export function rndPosev(seed = 1) {
  let a = (Number(seed) || 1) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rInt = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const vybor = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
const perem = (rnd, arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ---------- 1. Слова-примеры (буквы вместо цифр) ---------- */

/**
 * Решает числовой ребус перебором с отсечением.
 * Возвращает { count, reshenie, chisla } (limit = 2 доказывает единственность).
 */
export function reshitSlova(slova, op = '+', limit = 2) {
  const lhs = slova.slice(0, -1);
  const rhs = slova[slova.length - 1];
  const letters = [...new Set(slova.join(''))];
  if (letters.length > 10) return { count: 0, reshenie: null, chisla: null };
  const lead = new Set(slova.map((w) => w[0]));

  const coef = {};
  for (const l of letters) coef[l] = 0;
  for (let i = 0; i < lhs.length; i++) {
    const sign = op === '−' && i === 1 ? -1 : 1;
    const w = lhs[i];
    let p = 1;
    for (let j = w.length - 1; j >= 0; j--) {
      coef[w[j]] += sign * p;
      p *= 10;
    }
  }
  let p = 1;
  for (let j = rhs.length - 1; j >= 0; j--) {
    coef[rhs[j]] -= p;
    p *= 10;
  }

  letters.sort((a, b) => Math.abs(coef[b]) - Math.abs(coef[a]));
  const cArr = letters.map((l) => coef[l]);
  const leadArr = letters.map((l) => lead.has(l));
  const used = new Uint8Array(10);
  const val = new Int8Array(letters.length);

  const sufMin = new Array(letters.length + 1).fill(0);
  const sufMax = new Array(letters.length + 1).fill(0);
  for (let i = letters.length - 1; i >= 0; i--) {
    const c = cArr[i];
    sufMin[i] = sufMin[i + 1] + (c > 0 ? 0 : c * 9);
    sufMax[i] = sufMax[i + 1] + (c > 0 ? c * 9 : 0);
  }

  let count = 0;
  let first = null;
  function dfs(idx, sum) {
    if (count >= limit) return;
    if (sum + sufMin[idx] > 0 || sum + sufMax[idx] < 0) return;
    if (idx === letters.length) {
      if (sum === 0) {
        count++;
        if (!first) {
          first = {};
          for (let i = 0; i < letters.length; i++) first[letters[i]] = val[i];
        }
      }
      return;
    }
    const start = leadArr[idx] ? 1 : 0;
    const c = cArr[idx];
    for (let d = start; d <= 9; d++) {
      if (used[d]) continue;
      used[d] = 1;
      val[idx] = d;
      dfs(idx + 1, sum + c * d);
      used[d] = 0;
      if (count >= limit) return;
    }
  }
  dfs(0, 0);
  const wordNum = (w) => Number([...w].map((ch) => first[ch]).join(''));
  return {
    count,
    reshenie: first,
    chisla: first ? slova.map(wordNum) : null,
  };
}

// 52 проверенных русских слова-примера (без имён собственных, у каждого ровно одно решение).
// Два общеизвестных примера отмечены klassika: true.
export const SLOVA_REBUSY = [
  // Уровень 1 (лёгкие, 3–4 буквы, 4–5 разных букв)
  { id: 'rak-oko', slova: ['РАК', 'РАК', 'ОКО'], op: '+', uroven: 1, klassika: false, podskazka: 'Посмотри на последнюю букву К: 2·К оканчивается на О.' },
  { id: 'zhuk-oko', slova: ['ЖУК', 'ЖУК', 'ОКО'], op: '+', uroven: 1, klassika: false, podskazka: 'Первая буква О не больше 4, ведь складываются два трёхзначных числа.' },
  { id: 'mel-lama', slova: ['МЕЛ', 'МЕЛ', 'ЛАМА'], op: '+', uroven: 1, klassika: false, podskazka: 'При сложении двух трёхзначных чисел первая цифра суммы Л может быть только 1.' },
  { id: 'par-karp', slova: ['ПАР', 'ПАР', 'КАРП'], op: '+', uroven: 1, klassika: false, podskazka: 'К = 1, потому что перенос из сотен даёт только единицу.' },
  { id: 'dub-zhaba', slova: ['ДУБ', 'ДУБ', 'ЖАБА'], op: '+', uroven: 1, klassika: false, podskazka: 'Ж = 1, а в разряде единиц А чётное и равно последней цифре Б + Б.' },
  { id: 'som-lama', slova: ['СОМ', 'СОМ', 'ЛАМА'], op: '+', uroven: 1, klassika: false, podskazka: 'Л = 1 – это перенос в разряд тысяч.' },
  { id: 'tok-kasha', slova: ['ТОК', 'ТОК', 'КАША'], op: '+', uroven: 1, klassika: false, podskazka: 'К = 1, значит А = 2 (в единицах 1 + 1).' },
  { id: 'bok-zhaba', slova: ['БОК', 'БОК', 'ЖАБА'], op: '+', uroven: 1, klassika: false, podskazka: 'Ж = 1 – это перенос в тысячи.' },
  { id: 'chas-vaza', slova: ['ЧАС', 'ЧАС', 'ВАЗА'], op: '+', uroven: 1, klassika: false, podskazka: 'В = 1 – перенос в тысячи при сложении двух трёхзначных чисел.' },
  { id: 'rak-dacha', slova: ['РАК', 'РАК', 'ДАЧА'], op: '+', uroven: 1, klassika: false, podskazka: 'Д = 1, потому что перенос в тысячи всегда равен 1.' },
  { id: 'rak-chasha', slova: ['РАК', 'РАК', 'ЧАША'], op: '+', uroven: 1, klassika: false, podskazka: 'Ч = 1, ведь две одинаковые цифры в сотнях дают не больше 18.' },
  { id: 'luk-kasha', slova: ['ЛУК', 'ЛУК', 'КАША'], op: '+', uroven: 1, klassika: false, podskazka: 'К = 1, а значит в разряде единиц А = 2.' },
  { id: 'gol-lama', slova: ['ГОЛ', 'ГОЛ', 'ЛАМА'], op: '+', uroven: 1, klassika: false, podskazka: 'Л = 1, значит А = 2.' },
  { id: 'bor-zhaba', slova: ['БОР', 'БОР', 'ЖАБА'], op: '+', uroven: 1, klassika: false, podskazka: 'Ж = 1, а в сотнях Б + Б даёт не меньше 10.' },
  { id: 'val-lama', slova: ['ВАЛ', 'ВАЛ', 'ЛАМА'], op: '+', uroven: 1, klassika: false, podskazka: 'Л = 1, поэтому А = 2.' },
  { id: 'dom-lama', slova: ['ДОМ', 'ДОМ', 'ЛАМА'], op: '+', uroven: 1, klassika: false, podskazka: 'Л = 1 – перенос в тысячи.' },
  { id: 'kol-volk', slova: ['КОЛ', 'КОЛ', 'ВОЛК'], op: '+', uroven: 1, klassika: false, podskazka: 'В = 1 – перенос в тысячи.' },
  { id: 'oko-stol', slova: ['ОКО', 'ОКО', 'СТОЛ'], op: '+', uroven: 1, klassika: false, podskazka: 'С = 1, а в сотнях О + О даёт число, оканчивающееся на О.' },
  // Уровень 2 (средние, 4 буквы или 3 слагаемых)
  { id: 'leto-pole', slova: ['ЛЕТО', 'ЛЕТО', 'ПОЛЕ'], op: '+', uroven: 2, klassika: false, podskazka: 'О + О оканчивается на Е, значит Е чётное.' },
  { id: 'leto-delo', slova: ['ЛЕТО', 'ЛЕТО', 'ДЕЛО'], op: '+', uroven: 2, klassika: false, podskazka: 'В единицах О + О оканчивается на О, значит О = 0.' },
  { id: 'leto-tort', slova: ['ЛЕТО', 'ЛЕТО', 'ТОРТ'], op: '+', uroven: 2, klassika: false, podskazka: 'Т чётное, и Л не больше 4, иначе появится пятая цифра.' },
  { id: 'reka-mera', slova: ['РЕКА', 'РЕКА', 'МЕРА'], op: '+', uroven: 2, klassika: false, podskazka: 'А + А оканчивается на А, значит А = 0.' },
  { id: 'reka-park', slova: ['РЕКА', 'РЕКА', 'ПАРК'], op: '+', uroven: 2, klassika: false, podskazka: 'В тысячах Р + Р = П без переноса или с переносом 1.' },
  { id: 'more-bobr', slova: ['МОРЕ', 'МОРЕ', 'БОБР'], op: '+', uroven: 2, klassika: false, podskazka: 'В сотнях О + О даёт О (с переносом), значит О = 9.' },
  { id: 'gora-roza', slova: ['ГОРА', 'ГОРА', 'РОЗА'], op: '+', uroven: 2, klassika: false, podskazka: 'А + А оканчивается на А, значит А = 0.' },
  { id: 'roza-gora', slova: ['РОЗА', 'РОЗА', 'ГОРА'], op: '+', uroven: 2, klassika: false, podskazka: 'А + А оканчивается на А, значит А = 0.' },
  { id: 'roza-nora', slova: ['РОЗА', 'РОЗА', 'НОРА'], op: '+', uroven: 2, klassika: false, podskazka: 'А = 0, а О + О с переносом снова даёт О – значит О = 9.' },
  { id: 'oko-grom', slova: ['ОКО', 'ОКО', 'ГРОМ'], op: '+', uroven: 2, klassika: false, podskazka: 'Г = 1 – перенос в тысячи.' },
  { id: 'oko-plot', slova: ['ОКО', 'ОКО', 'ПЛОТ'], op: '+', uroven: 2, klassika: false, podskazka: 'П = 1 – перенос в тысячи.' },
  { id: 'oko-stog', slova: ['ОКО', 'ОКО', 'СТОГ'], op: '+', uroven: 2, klassika: false, podskazka: 'С = 1 – перенос в тысячи.' },
  { id: 'oko-pion', slova: ['ОКО', 'ОКО', 'ПИОН'], op: '+', uroven: 2, klassika: false, podskazka: 'П = 1 – перенос в тысячи.' },
  { id: 'tok-most', slova: ['ТОК', 'ТОК', 'ТОК', 'МОСТ'], op: '+', uroven: 2, klassika: false, podskazka: 'М не больше 2, ведь складываем три трёхзначных числа.' },
  { id: 'tok-krot', slova: ['ТОК', 'ТОК', 'ТОК', 'КРОТ'], op: '+', uroven: 2, klassika: false, podskazka: 'К = 1 или К = 2 – это перенос от трёх сотен.' },
  { id: 'tok-okno', slova: ['ТОК', 'ТОК', 'ТОК', 'ОКНО'], op: '+', uroven: 2, klassika: false, podskazka: 'О = 1 или О = 2 – это перенос в тысячи.' },
  { id: 'udar-draka', slova: ['УДАР', 'УДАР', 'ДРАКА'], op: '+', uroven: 2, klassika: true, podskazka: 'Д = 1, потому что это перенос в разряд десятков тысяч.' },
  { id: 'tok-sort', slova: ['ТОК', 'ТОК', 'ТОК', 'СОРТ'], op: '+', uroven: 2, klassika: false, podskazka: 'С не больше 2, а последняя цифра 3·К оканчивается на Т.' },
  { id: 'tok-port', slova: ['ТОК', 'ТОК', 'ТОК', 'ПОРТ'], op: '+', uroven: 2, klassika: false, podskazka: 'П не больше 2 – перенос от 3·Т.' },
  { id: 'tok-bort', slova: ['ТОК', 'ТОК', 'ТОК', 'БОРТ'], op: '+', uroven: 2, klassika: false, podskazka: 'Б не больше 2 – перенос от 3·Т.' },
  // Уровень 3 (сложные, 5–6 букв)
  { id: 'parta-klass', slova: ['ПАРТА', 'ПАРТА', 'КЛАСС'], op: '+', uroven: 3, klassika: false, podskazka: 'А + А оканчивается на С, значит С чётное.' },
  { id: 'leto-kolos', slova: ['ЛЕТО', 'ЛЕТО', 'КОЛОС'], op: '+', uroven: 3, klassika: false, podskazka: 'К = 1 – перенос в десятки тысяч.' },
  { id: 'leto-metla', slova: ['ЛЕТО', 'ЛЕТО', 'МЕТЛА'], op: '+', uroven: 3, klassika: false, podskazka: 'М = 1 – перенос в десятки тысяч.' },
  { id: 'leto-otvet', slova: ['ЛЕТО', 'ЛЕТО', 'ОТВЕТ'], op: '+', uroven: 3, klassika: false, podskazka: 'О = 1, значит в единицах Т = 2.' },
  { id: 'pole-slovo', slova: ['ПОЛЕ', 'ПОЛЕ', 'СЛОВО'], op: '+', uroven: 3, klassika: false, podskazka: 'С = 1 – перенос в десятки тысяч.' },
  { id: 'pole-sokol', slova: ['ПОЛЕ', 'ПОЛЕ', 'СОКОЛ'], op: '+', uroven: 3, klassika: false, podskazka: 'С = 1 – перенос в десятки тысяч.' },
  { id: 'pole-alleya', slova: ['ПОЛЕ', 'ПОЛЕ', 'АЛЛЕЯ'], op: '+', uroven: 3, klassika: false, podskazka: 'А = 1 – перенос в десятки тысяч.' },
  { id: 'reka-veter', slova: ['РЕКА', 'РЕКА', 'ВЕТЕР'], op: '+', uroven: 3, klassika: false, podskazka: 'В = 1 – перенос в десятки тысяч.' },
  { id: 'reka-vecher', slova: ['РЕКА', 'РЕКА', 'ВЕЧЕР'], op: '+', uroven: 3, klassika: false, podskazka: 'В = 1 – перенос в десятки тысяч.' },
  { id: 'parta-arbuz', slova: ['ПАРТА', 'ПАРТА', 'АРБУЗ'], op: '+', uroven: 3, klassika: false, podskazka: 'Посмотри на старший разряд: П + П + перенос = А.' },
  { id: 'parta-sport', slova: ['ПАРТА', 'ПАРТА', 'СПОРТ'], op: '+', uroven: 3, klassika: false, podskazka: 'П не больше 4, ведь сумма остаётся пятизначной.' },
  { id: 'klass-ruchka', slova: ['КЛАСС', 'КЛАСС', 'РУЧКА'], op: '+', uroven: 3, klassika: false, podskazka: 'А = 2·С mod 10, значит А чётное.' },
  { id: 'vagon-sostav', slova: ['ВАГОН', 'ВАГОН', 'СОСТАВ'], op: '+', uroven: 3, klassika: true, podskazka: 'С = 1 – перенос в шестой разряд.' },
  { id: 'ogurec-gryadka', slova: ['ОГУРЕЦ', 'ОГУРЕЦ', 'ГРЯДКА'], op: '+', uroven: 3, klassika: false, podskazka: 'Здесь использованы все десять цифр от 0 до 9.' },
];

/** Пошаговый разбор слова-примера ЛЕТО + ЛЕТО = ПОЛЕ (с проверенным решением Л=4, Е=6, Т=7, О=3, П=9). */
export function razborSlova(id = 'leto-pole') {
  const z = SLOVA_REBUSY.find((x) => x.id === id) || SLOVA_REBUSY.find((x) => x.id === 'leto-pole');
  const r = reshitSlova(z.slova, z.op, 2);
  if (z.id === 'leto-pole') {
    return {
      zadanie: `${z.slova.slice(0, -1).join(` ${z.op} `)} = ${z.slova.at(-1)}`,
      otvet: `${r.chisla.slice(0, -1).join(` ${z.op} `)} = ${r.chisla.at(-1)}`,
      reshenie: r.reshenie,
      shagi: [
        'Считаем буквы: их 5 – Л, Е, Т, О, П. Разные буквы означают разные цифры.',
        'Смотрим на разряд тысяч: Л + Л даёт П (с переносом 0 или 1). Значит, Л от 1 до 4.',
        'В разряде единиц О + О оканчивается на Е. Значит, цифра Е обязательно чётная (2, 4, 6 или 8, а 0 нельзя – проверим ниже).',
        'Смотрим на разряд сотен: Е + Е с переносом оканчивается на О. Перебираем подходящие пары (Л, Е, Т, О, П) с учётом того, что цифры не повторяются.',
        'Проверяем единственный рабочий вариант: Л = 4, Е = 6, Т = 7, О = 3, П = 9.',
        'Подставляем цифры: 4673 + 4673 = 9346. Все буквы разные, сумма сходится точно!',
      ],
    };
  }
  const mapStr = Object.entries(r.reshenie).map(([k, v]) => `${k} = ${v}`).join(', ');
  return {
    zadanie: `${z.slova.slice(0, -1).join(` ${z.op} `)} = ${z.slova.at(-1)}`,
    otvet: `${r.chisla.slice(0, -1).join(` ${z.op} `)} = ${r.chisla.at(-1)}`,
    reshenie: r.reshenie,
    shagi: [
      `В примере ${Object.keys(r.reshenie).length} разных букв.`,
      z.podskazka,
      `Подставляем цифры по разрядам справа налево и проверяем, чтобы первые буквы слов не стали нулём.`,
      `Единственное решение: ${mapStr}.`,
      `Проверка: ${r.chisla.slice(0, -1).join(` ${z.op} `)} = ${r.chisla.at(-1)}.`,
    ],
  };
}

/* ---------- 2. Звёздочки в столбике ---------- */

const matchMask = (num, mask) => {
  const s = String(num);
  if (s.length !== mask.length) return false;
  for (let i = 0; i < s.length; i++) {
    if (mask[i] !== '*' && mask[i] !== s[i]) return false;
  }
  return true;
};

/**
 * Доказывает единственность решения для примера со звёздочками (op: '+', '−', '·').
 * Возвращает { count, reshenie }.
 */
export function reshitZvezdy(aMask, bMask, rMask, op = '+', limit = 2) {
  let count = 0;
  let first = null;
  const minA = aMask.length === 1 ? 1 : Math.pow(10, aMask.length - 1);
  const maxA = Math.pow(10, aMask.length) - 1;
  const minB = bMask.length === 1 ? 1 : Math.pow(10, bMask.length - 1);
  const maxB = Math.pow(10, bMask.length) - 1;

  for (let a = minA; a <= maxA; a++) {
    if (!matchMask(a, aMask)) continue;
    for (let b = minB; b <= maxB; b++) {
      if (!matchMask(b, bMask)) continue;
      if (op === '−' && a <= b) continue;
      const r = op === '+' ? a + b : op === '−' ? a - b : a * b;
      if (matchMask(r, rMask)) {
        count++;
        if (!first) first = { a, b, r };
        if (count >= limit) return { count, reshenie: first };
      }
    }
  }
  return { count, reshenie: first };
}

function genZvezdy(uroven, rnd) {
  const ops = uroven === 1 ? ['+', '−'] : uroven === 2 ? ['+', '−', '·'] : ['+', '−', '·'];
  for (let attempt = 0; attempt < 200; attempt++) {
    const op = vybor(rnd, ops);
    let a; let b; let r;
    if (op === '+') {
      const lo = uroven === 1 ? 12 : 120;
      const hi = uroven === 1 ? 89 : 880;
      a = rInt(rnd, lo, hi);
      b = rInt(rnd, lo, hi);
      r = a + b;
    } else if (op === '−') {
      const lo = uroven === 1 ? 25 : 220;
      const hi = uroven === 1 ? 98 : 980;
      a = rInt(rnd, lo, hi);
      b = rInt(rnd, uroven === 1 ? 11 : 105, a - 11);
      r = a - b;
    } else {
      a = rInt(rnd, uroven === 2 ? 12 : 21, uroven === 2 ? 49 : 98);
      b = rInt(rnd, 2, 9);
      r = a * b;
    }
    const sa = String(a); const sb = String(b); const sr = String(r);
    const maskA = [...sa]; const maskB = [...sb]; const maskR = [...sr];
    const slots = [];
    for (let i = 0; i < sa.length; i++) slots.push([maskA, i]);
    for (let i = 0; i < sb.length; i++) slots.push([maskB, i]);
    for (let i = 0; i < sr.length; i++) slots.push([maskR, i]);

    const targetStars = uroven === 1 ? 2 : uroven === 2 ? 3 : 4;
    let stars = 0;
    for (const [arr, idx] of perem(rnd, slots)) {
      if (stars >= targetStars) break;
      const old = arr[idx];
      arr[idx] = '*';
      const check = reshitZvezdy(maskA.join(''), maskB.join(''), maskR.join(''), op, 2);
      if (check.count === 1) {
        stars++;
      } else {
        arr[idx] = old;
      }
    }
    if (stars >= targetStars) {
      const aM = maskA.join(''); const bM = maskB.join(''); const rM = maskR.join('');
      const digits = [];
      for (const [m, real] of [[aM, sa], [bM, sb], [rM, sr]]) {
        for (let i = 0; i < m.length; i++) if (m[i] === '*') digits.push(Number(real[i]));
      }
      return {
        op,
        aMask: aM,
        bMask: bM,
        rMask: rM,
        a,
        b,
        r,
        digits,
        zadanie: `${aM} ${op} ${bM} = ${rM}`,
        otvet: `${a} ${op} ${b} = ${r}`,
        otvetTekst: digits.join(', '),
        podskazka: op === '·'
          ? 'Начни с последнего разряда: какая цифра при умножении даст нужную последнюю цифру результата?'
          : 'Считай столбиком справа налево – не забывай про перенос или заём десятка.',
      };
    }
  }
  // Запасной гарантированный вариант
  return {
    op: '+', aMask: '3*4', bMask: '*25', rMask: '76*', a: 344, b: 425, r: 769, digits: [4, 4, 9],
    zadanie: '3*4 + *25 = 76*', otvet: '344 + 425 = 769', otvetTekst: '4, 4, 9',
    podskazka: 'Считай по разрядам справа налево.',
  };
}

/* ---------- 3. Расставь знаки и скобки ---------- */

const calcOp = (a, b, op) => {
  if (op === '+') return a + b;
  if (op === '−') return a - b;
  if (op === '·') return a * b;
  if (op === ':' && b !== 0 && Number.isInteger(a / b)) return a / b;
  return null;
};

/** Перебирает все способы расставить знаки (и скобки) для списка чисел. */
export function reshitZnaki(chisla, otvet, skobki = false) {
  const ops = ['+', '−', '·', ':'];
  const valid = [];

  function evalPlain(nums, os) {
    // Сначала · и :
    const vals = [nums[0]];
    const restOps = [];
    for (let i = 0; i < os.length; i++) {
      if (os[i] === '·' || os[i] === ':') {
        const res = calcOp(vals[vals.length - 1], nums[i + 1], os[i]);
        if (res === null) return null;
        vals[vals.length - 1] = res;
      } else {
        vals.push(nums[i + 1]);
        restOps.push(os[i]);
      }
    }
    let acc = vals[0];
    for (let i = 0; i < restOps.length; i++) {
      acc = calcOp(acc, vals[i + 1], restOps[i]);
      if (acc === null) return null;
    }
    return acc;
  }

  if (!skobki) {
    function dfs(idx, cur) {
      if (idx === chisla.length - 1) {
        if (evalPlain(chisla, cur) === otvet) {
          const parts = [chisla[0]];
          cur.forEach((o, i) => parts.push(o, chisla[i + 1]));
          valid.push(parts.join(' '));
        }
        return;
      }
      for (const o of ops) dfs(idx + 1, [...cur, o]);
    }
    dfs(0, []);
    return valid;
  }

  // Со скобками для 3 или 4 чисел
  if (chisla.length === 3) {
    const [a, b, c] = chisla;
    for (const o1 of ops) {
      for (const o2 of ops) {
        const r1 = calcOp(a, b, o1);
        const v1 = r1 === null ? null : calcOp(r1, c, o2);
        if (v1 === otvet && evalPlain(chisla, [o1, o2]) !== otvet) {
          valid.push(`(${a} ${o1} ${b}) ${o2} ${c}`);
        }
        const r2 = calcOp(b, c, o2);
        const v2 = r2 === null ? null : calcOp(a, r2, o1);
        if (v2 === otvet && evalPlain(chisla, [o1, o2]) !== otvet) {
          valid.push(`${a} ${o1} (${b} ${o2} ${c})`);
        }
      }
    }
  } else if (chisla.length === 4) {
    const [a, b, c, d] = chisla;
    for (const o1 of ops) {
      for (const o2 of ops) {
        for (const o3 of ops) {
          if (evalPlain(chisla, [o1, o2, o3]) === otvet) {
            valid.push(`${a} ${o1} ${b} ${o2} ${c} ${o3} ${d}`);
          }
          const ab = calcOp(a, b, o1);
          const cd = calcOp(c, d, o3);
          if (ab !== null && cd !== null && calcOp(ab, cd, o2) === otvet && (o1 === '+' || o1 === '−' || o3 === '+' || o3 === '−')) {
            valid.push(`(${a} ${o1} ${b}) ${o2} (${c} ${o3} ${d})`);
          }
        }
      }
    }
  }
  return [...new Set(valid)];
}

function genZnaki(uroven, rnd) {
  const ops = uroven === 1 ? ['+', '−', '·'] : ['+', '−', '·', ':'];
  for (let attempt = 0; attempt < 250; attempt++) {
    if (uroven === 1) {
      const chisla = [rInt(rnd, 2, 9), rInt(rnd, 2, 9), rInt(rnd, 2, 9)];
      const o1 = vybor(rnd, ops);
      const o2 = vybor(rnd, ops);
      const all = [];
      for (const x of ['+', '−', '·', ':']) {
        for (const y of ['+', '−', '·', ':']) {
          if (x === o1 && y === o2) all.push(1);
        }
      }
      // Считаем значение без скобок
      const tmp = reshitZnaki(chisla, -999999, false);
      void tmp;
      let val;
      if (o2 === '·' && o1 !== '·') val = calcOp(chisla[0], chisla[1] * chisla[2], o1);
      else {
        const t = calcOp(chisla[0], chisla[1], o1);
        val = t === null ? null : calcOp(t, chisla[2], o2);
      }
      if (val === null || val < 1 || val > 80) continue;
      const sols = reshitZnaki(chisla, val, false);
      if (sols.length === 1) {
        return {
          chisla,
          target: val,
          skobki: false,
          reshenie: sols[0],
          zadanie: `${chisla.join(' □ ')} = ${val}`,
          otvet: `${sols[0]} = ${val}`,
          otvetTekst: sols[0],
          podskazka: 'Помни о порядке действий: умножение и деление делают раньше сложения и вычитания.',
        };
      }
    } else if (uroven === 2) {
      const chisla = [rInt(rnd, 2, 12), rInt(rnd, 2, 9), rInt(rnd, 2, 8)];
      const o1 = vybor(rnd, ['+', '−']);
      const o2 = vybor(rnd, ['·', ':']);
      const s = calcOp(chisla[0], chisla[1], o1);
      if (s === null || s < 2 || s > 20) continue;
      const val = calcOp(s, chisla[2], o2);
      if (val === null || val < 2 || val > 100) continue;
      const sols = reshitZnaki(chisla, val, true);
      const plain = reshitZnaki(chisla, val, false);
      if (plain.length === 0 && sols.length === 1) {
        return {
          chisla,
          target: val,
          skobki: true,
          reshenie: sols[0],
          zadanie: `${chisla.join(' □ ')} = ${val} (можно скобки)`,
          otvet: `${sols[0]} = ${val}`,
          otvetTekst: sols[0],
          podskazka: 'Без скобок не выйдет – поставь скобки вокруг первого действия.',
        };
      }
    } else {
      const chisla = [rInt(rnd, 2, 9), rInt(rnd, 2, 9), rInt(rnd, 2, 9), rInt(rnd, 2, 9)];
      const o1 = vybor(rnd, ['+', '−']);
      const o2 = vybor(rnd, ['·', ':']);
      const o3 = vybor(rnd, ['+', '−']);
      const ab = calcOp(chisla[0], chisla[1], o1);
      const cd = calcOp(chisla[2], chisla[3], o3);
      if (ab === null || cd === null || ab < 1 || cd < 1) continue;
      const val = calcOp(ab, cd, o2);
      if (val === null || val < 1 || val > 120) continue;
      const sols = reshitZnaki(chisla, val, true);
      if (sols.length === 1) {
        return {
          chisla,
          target: val,
          skobki: true,
          reshenie: sols[0],
          zadanie: `${chisla.join(' □ ')} = ${val} (можно скобки)`,
          otvet: `${sols[0]} = ${val}`,
          otvetTekst: sols[0],
          podskazka: 'Попробуй сначала получить два числа в скобках, а потом соединить их знаком.',
        };
      }
    }
  }
  return {
    chisla: [3, 4, 5], target: 35, skobki: true, reshenie: '(3 + 4) · 5',
    zadanie: '3 □ 4 □ 5 = 35 (можно скобки)', otvet: '(3 + 4) · 5 = 35', otvetTekst: '(3 + 4) · 5',
    podskazka: '35 делится на 5 – подумай, как получить 7.',
  };
}

/* ---------- 4. Магические квадраты 3 на 3 ---------- */

const MAGIC_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

/**
 * Проверяет единственность заполнения пустых клеток (null) в магическом квадрате 3×3.
 * Все числа положительные и уникальные, сумма каждой линии = summa.
 */
export function reshitKvadrat(setka, summa, limit = 2) {
  const empty = [];
  const used = new Set();
  for (let i = 0; i < 9; i++) {
    if (setka[i] === null) empty.push(i);
    else used.add(setka[i]);
  }
  const board = setka.slice();
  const maxVal = summa - 3;
  let count = 0;
  let first = null;

  function checkLines() {
    for (const [a, b, c] of MAGIC_LINES) {
      const va = board[a]; const vb = board[b]; const vc = board[c];
      if (va !== null && vb !== null && vc !== null) {
        if (va + vb + vc !== summa) return false;
      } else {
        const s = (va ?? 0) + (vb ?? 0) + (vc ?? 0);
        if (s >= summa) return false;
      }
    }
    return true;
  }

  function dfs(idx) {
    if (count >= limit) return;
    if (idx === empty.length) {
      count++;
      if (!first) first = board.slice();
      return;
    }
    const pos = empty[idx];
    for (let v = 1; v <= maxVal; v++) {
      if (used.has(v)) continue;
      board[pos] = v;
      if (checkLines()) {
        used.add(v);
        dfs(idx + 1);
        used.delete(v);
      }
      board[pos] = null;
      if (count >= limit) return;
    }
  }
  dfs(0);
  return { count, reshenie: first };
}

function genKvadrat(uroven, rnd) {
  const base = [8, 1, 6, 3, 5, 7, 4, 9, 2];
  // Случайное вращение/отражение
  const transforms = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8],
    [6, 3, 0, 7, 4, 1, 8, 5, 2],
    [8, 7, 6, 5, 4, 3, 2, 1, 0],
    [2, 5, 8, 1, 4, 7, 0, 3, 6],
    [2, 1, 0, 5, 4, 3, 8, 7, 6],
    [6, 7, 8, 3, 4, 5, 0, 1, 2],
  ];
  const t = vybor(rnd, transforms);
  const shift = uroven === 1 ? rInt(rnd, 0, 2) : uroven === 2 ? rInt(rnd, 2, 6) : rInt(rnd, 5, 10);
  const step = uroven === 3 ? rInt(rnd, 1, 2) : 1;
  const full = t.map((i) => base[i] * step + shift);
  const summa = full[0] + full[1] + full[2];

  const holes = uroven === 1 ? 3 : uroven === 2 ? 4 : 5;
  const setka = full.slice();
  let removed = 0;
  for (const pos of perem(rnd, [0, 1, 2, 3, 4, 5, 6, 7, 8])) {
    if (removed >= holes) break;
    const old = setka[pos];
    setka[pos] = null;
    if (reshitKvadrat(setka, summa, 2).count === 1) {
      removed++;
    } else {
      setka[pos] = old;
    }
  }
  const missing = [];
  for (let i = 0; i < 9; i++) if (setka[i] === null) missing.push(full[i]);
  return {
    summa,
    setka,
    full,
    missing,
    zadanie: `Сумма каждой строки, столбца и диагонали равна ${summa}.`,
    otvet: full.join(', '),
    otvetTekst: missing.join(', '),
    podskazka: `Начни с ряда или диагонали, где не хватает только одной клетки: вычти два известных числа из ${summa}.`,
  };
}

/* ---------- 5. Числовые пирамиды ---------- */

/**
 * Проверяет единственность заполнения пирамиды: ryady[r][c] = ryady[r+1][c] + ryady[r+1][c+1].
 * Решает распространением ограничений (линейная система над целыми числами).
 */
export function reshitPiramida(ryady, limit = 2) {
  const work = ryady.map((row) => row.slice());
  let changed = true;
  while (changed) {
    changed = false;
    for (let r = 0; r < work.length - 1; r++) {
      for (let c = 0; c < work[r].length; c++) {
        const top = work[r][c];
        const left = work[r + 1][c];
        const right = work[r + 1][c + 1];
        if (top === null && left !== null && right !== null) {
          work[r][c] = left + right;
          changed = true;
        } else if (top !== null && left === null && right !== null) {
          work[r + 1][c] = top - right;
          changed = true;
        } else if (top !== null && left !== null && right === null) {
          work[r + 1][c + 1] = top - left;
          changed = true;
        }
      }
    }
  }
  const hasNull = work.some((row) => row.some((v) => v === null));
  if (!hasNull) {
    // Проверим равенство всех ячеек
    for (let r = 0; r < work.length - 1; r++) {
      for (let c = 0; c < work[r].length; c++) {
        if (work[r][c] !== work[r + 1][c] + work[r + 1][c + 1]) return { count: 0, reshenie: null };
      }
    }
    return { count: 1, reshenie: work };
  }
  void limit;
  return { count: 2, reshenie: null };
}

function genPiramida(uroven, rnd) {
  const height = uroven === 1 ? 3 : 4;
  const maxBase = uroven === 1 ? 15 : uroven === 2 ? 20 : 28;
  const base = Array.from({ length: height }, () => rInt(rnd, 2, maxBase));
  const full = [base];
  for (let len = height - 1; len >= 1; len--) {
    const prev = full[0];
    const row = [];
    for (let i = 0; i < len; i++) row.push(prev[i] + prev[i + 1]);
    full.unshift(row);
  }
  const coords = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < full[r].length; c++) coords.push([r, c]);
  }
  const holes = uroven === 1 ? 3 : uroven === 2 ? 5 : 6;
  const ryady = full.map((row) => row.slice());
  let removed = 0;
  for (const [r, c] of perem(rnd, coords)) {
    if (removed >= holes) break;
    const old = ryady[r][c];
    ryady[r][c] = null;
    if (reshitPiramida(ryady, 2).count === 1) {
      removed++;
    } else {
      ryady[r][c] = old;
    }
  }
  const missing = [];
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < full[r].length; c++) {
      if (ryady[r][c] === null) missing.push(full[r][c]);
    }
  }
  return {
    ryady,
    full,
    missing,
    zadanie: 'Каждая верхняя клетка равна сумме двух клеток прямо под ней.',
    otvet: full.map((r) => r.join(' ')).join(' / '),
    otvetTekst: missing.join(', '),
    podskazka: 'Ищи тройку клеток, где известны два числа: либо сложи два нижних, либо вычти нижнее из верхнего.',
  };
}

/* ---------- 6. Фигуры вместо чисел (SVG) ---------- */

export const FIGURY = [
  { id: 'krug', imya: 'круг', cvet: '#e53935', svg: '<circle cx="14" cy="14" r="10.5" fill="#e53935" stroke="#222" stroke-width="1.8"/>' },
  { id: 'kvadrat', imya: 'квадрат', cvet: '#1e88e5', svg: '<rect x="4" y="4" width="20" height="20" rx="2" fill="#1e88e5" stroke="#222" stroke-width="1.8"/>' },
  { id: 'treug', imya: 'треугольник', cvet: '#43a047', svg: '<polygon points="14,3 25,24 3,24" fill="#43a047" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/>' },
  { id: 'romb', imya: 'ромб', cvet: '#fb8c00', svg: '<polygon points="14,2 25,14 14,26 3,14" fill="#fb8c00" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/>' },
  { id: 'zvezda', imya: 'звезда', cvet: '#fdd835', svg: '<polygon points="14,2 17.6,10.2 26.5,11 19.8,16.9 21.8,25.6 14,21 6.2,25.6 8.2,16.9 1.5,11 10.4,10.2" fill="#fdd835" stroke="#222" stroke-width="1.6" stroke-linejoin="round"/>' },
];

/** Перебор значений 3 фигур (1..maxVal) для доказательства единственности системы уравнений. */
export function reshitKartinki(uravneniya, maxVal = 20, limit = 2) {
  let count = 0;
  let first = null;
  const evalEq = (eq, vals) => {
    let acc = vals[eq.chleni[0]];
    for (let i = 0; i < eq.znaki.length; i++) {
      const next = vals[eq.chleni[i + 1]];
      if (eq.znaki[i] === '+') acc += next;
      else acc -= next;
    }
    return acc === eq.summa;
  };
  const names = [...new Set(uravneniya.flatMap((e) => e.chleni))];
  const vals = {};
  function dfs(idx) {
    if (count >= limit) return;
    if (idx === names.length) {
      if (uravneniya.every((eq) => evalEq(eq, vals))) {
        count++;
        if (!first) first = { ...vals };
      }
      return;
    }
    const n = names[idx];
    for (let v = 1; v <= maxVal; v++) {
      vals[n] = v;
      dfs(idx + 1);
      if (count >= limit) return;
    }
  }
  dfs(0);
  return { count, reshenie: first };
}

function genKartinki(uroven, rnd) {
  const f = perem(rnd, FIGURY).slice(0, 3);
  const [aName, bName, cName] = f.map((x) => x.id);
  const maxV = uroven === 1 ? 8 : uroven === 2 ? 12 : 18;
  for (let attempt = 0; attempt < 50; attempt++) {
    const a = rInt(rnd, 2, maxV);
    const b = rInt(rnd, 2, maxV);
    const c = rInt(rnd, 1, maxV);
    if (a === b || b === c || a === c) continue;
    let uravneniya;
    if (uroven === 1) {
      uravneniya = [
        { chleni: [aName, aName], znaki: ['+'], summa: a + a },
        { chleni: [aName, bName], znaki: ['+'], summa: a + b },
        { chleni: [bName, cName], znaki: ['+'], summa: b + c },
      ];
    } else if (uroven === 2) {
      uravneniya = [
        { chleni: [aName, aName, aName], znaki: ['+', '+'], summa: a * 3 },
        { chleni: [aName, bName], znaki: ['+'], summa: a + b },
        { chleni: [bName, cName], znaki: ['−'], summa: b - c },
      ];
      if (b - c <= 0) continue;
    } else {
      uravneniya = [
        { chleni: [aName, bName], znaki: ['+'], summa: a + b },
        { chleni: [bName, cName], znaki: ['+'], summa: b + c },
        { chleni: [aName, cName], znaki: ['+'], summa: a + c },
      ];
    }
    const check = reshitKartinki(uravneniya, maxV + 4, 2);
    if (check.count === 1) {
      const znach = { [aName]: a, [bName]: b, [cName]: c };
      const imena = Object.fromEntries(f.map((x) => [x.id, x.imya]));
      return {
        figury: f,
        uravneniya,
        znacheniya: znach,
        questionId: cName,
        questionImya: imena[cName],
        zadanie: 'Найди, какое число прячется за каждой фигурой.',
        otvet: f.map((x) => `${x.imya} = ${znach[x.id]}`).join('; '),
        otvetTekst: `${a}, ${b}, ${c}`,
        podskazka: uroven === 3
          ? 'Сложи все три равенства: каждая фигура встретится дважды.'
          : 'Начни со строки, где все фигуры одинаковые – раздели число на их количество.',
      };
    }
  }
  const fDef = FIGURY.slice(0, 3);
  return {
    figury: fDef,
    uravneniya: [
      { chleni: ['krug', 'krug'], znaki: ['+'], summa: 8 },
      { chleni: ['krug', 'kvadrat'], znaki: ['+'], summa: 11 },
      { chleni: ['kvadrat', 'treug'], znaki: ['+'], summa: 12 },
    ],
    znacheniya: { krug: 4, kvadrat: 7, treug: 5 },
    questionId: 'treug',
    questionImya: 'треугольник',
    zadanie: 'Найди, какое число прячется за каждой фигурой.',
    otvet: 'круг = 4; квадрат = 7; треугольник = 5',
    otvetTekst: '4, 7, 5',
    podskazka: 'Начни с первой строки: два круга дают 8.',
  };
}

/* ---------- Общая точка входа ---------- */

/**
 * Составляет один проверенный ребус заданного вида и уровня по посеву.
 */
export function sostavitRebus(vid, uroven = 1, seed = 1) {
  const ur = [1, 2, 3].includes(Number(uroven)) ? Number(uroven) : 1;
  const rnd = rndPosev(seed);

  if (vid === 'slova') {
    const pool = SLOVA_REBUSY.filter((x) => x.uroven === ur);
    const z = pool[Math.abs(Math.floor(seed) - 1) % pool.length];
    const r = reshitSlova(z.slova, z.op, 2);
    const bukvy = [...new Set(z.slova.join(''))].sort((a, b) => a.localeCompare(b, 'ru'));
    return {
      vid,
      uroven: ur,
      seed,
      id: z.id,
      slova: z.slova,
      op: z.op,
      klassika: z.klassika,
      bukvy,
      reshenie: r.reshenie,
      chisla: r.chisla,
      zadanie: `${z.slova.slice(0, -1).join(` ${z.op} `)} = ${z.slova.at(-1)}`,
      otvet: `${r.chisla.slice(0, -1).join(` ${z.op} `)} = ${r.chisla.at(-1)}`,
      otvetTekst: bukvy.map((b) => `${b}=${r.reshenie[b]}`).join(', '),
      podskazka: z.podskazka,
    };
  }
  if (vid === 'zvezdy') return { vid, uroven: ur, seed, ...genZvezdy(ur, rnd) };
  if (vid === 'znaki') return { vid, uroven: ur, seed, ...genZnaki(ur, rnd) };
  if (vid === 'kvadrat') return { vid, uroven: ur, seed, ...genKvadrat(ur, rnd) };
  if (vid === 'piramida') return { vid, uroven: ur, seed, ...genPiramida(ur, rnd) };
  if (vid === 'kartinki') return { vid, uroven: ur, seed, ...genKartinki(ur, rnd) };
  throw new Error(`Неизвестный вид ребуса: ${vid}`);
}

/** Собирает набор из count неповторяющихся ребусов для листа А4 или тренажёра. */
export function naborRebusov(vid, uroven = 1, count = 6, seed = 1) {
  const out = [];
  const seen = new Set();
  for (let i = 0; i < count * 12 && out.length < count; i++) {
    const r = sostavitRebus(vid, uroven, seed + i * 7);
    const key = r.zadanie + '|' + r.otvet;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
  }
  return out;
}

/** Считает выражение из чисел, знаков + − · : и скобок; ошибка записи – null. */
export function poschitat(s) {
  let i = 0;
  const mnozh = () => {
    if (s[i] === '(') { i++; const v = summa(); if (s[i] !== ')') throw new Error('скобка'); i++; return v; }
    const m = /^\d+/.exec(s.slice(i));
    if (!m) throw new Error('число');
    i += m[0].length;
    return Number(m[0]);
  };
  const proizv = () => { let v = mnozh(); while (s[i] === '·' || s[i] === ':') { const z = s[i++]; const w = mnozh(); v = z === '·' ? v * w : v / w; } return v; };
  const summa = () => { let v = proizv(); while (s[i] === '+' || s[i] === '−') { const z = s[i++]; const w = proizv(); v = z === '+' ? v + w : v - w; } return v; };
  try { const v = summa(); return i === s.length && Number.isFinite(v) ? v : null; } catch { return null; }
}

/** Проверка ответа человека по цифрам или целиком. */
export function proveritOtvet(rebus, vvod) {
  if (rebus.vid === 'slova') {
    const byLetter = {};
    let verno = 0;
    let vsego = rebus.bukvy.length;
    for (const b of rebus.bukvy) {
      const raw = String(vvod?.[b] ?? '').trim();
      const ok = raw !== '' && Number(raw) === rebus.reshenie[b];
      byLetter[b] = raw === '' ? null : ok;
      if (ok) verno++;
    }
    return { ok: verno === vsego, verno, vsego, detali: byLetter };
  }
  if (rebus.vid === 'zvezdy') {
    const detali = rebus.digits.map((d, i) => {
      const raw = String(vvod?.[i] ?? '').trim();
      return raw === '' ? null : Number(raw) === d;
    });
    const verno = detali.filter((x) => x === true).length;
    return { ok: verno === rebus.digits.length, verno, vsego: rebus.digits.length, detali };
  }
  if (rebus.vid === 'kvadrat') {
    const detali = rebus.missing.map((d, i) => {
      const raw = String(vvod?.[i] ?? '').trim();
      return raw === '' ? null : Number(raw) === d;
    });
    const verno = detali.filter((x) => x === true).length;
    return { ok: verno === rebus.missing.length, verno, vsego: rebus.missing.length, detali };
  }
  if (rebus.vid === 'piramida') {
    const detali = rebus.missing.map((d, i) => {
      const raw = String(vvod?.[i] ?? '').trim();
      return raw === '' ? null : Number(raw) === d;
    });
    const verno = detali.filter((x) => x === true).length;
    return { ok: verno === rebus.missing.length, verno, vsego: rebus.missing.length, detali };
  }
  if (rebus.vid === 'kartinki') {
    const detali = {};
    let verno = 0;
    for (const f of rebus.figury) {
      const raw = String(vvod?.[f.id] ?? '').trim();
      const ok = raw === '' ? null : Number(raw) === rebus.znacheniya[f.id];
      detali[f.id] = ok;
      if (ok === true) verno++;
    }
    return { ok: verno === rebus.figury.length, verno, vsego: rebus.figury.length, detali };
  }
  if (rebus.vid === 'znaki') {
    const s = String(vvod?.expr ?? '').trim()
      .replace(/[*×xXхХ]/g, '·')
      .replace(/[/÷]/g, ':')
      .replace(/[-–]/g, '−')
      .replace(/\s+/g, '');
    if (!s) return { ok: false, verno: 0, vsego: 1, detali: null };
    const usedNums = (s.match(/\d+/g) || []).map(Number);
    const sameNums = usedNums.length === rebus.chisla.length && usedNums.every((v, i) => v === rebus.chisla[i]);
    if (!sameNums) return { ok: false, verno: 0, vsego: 1, detali: 'Числа должны быть теми же и в том же порядке.' };
    const val = poschitat(s);
    if (val === null) return { ok: false, verno: 0, vsego: 1, detali: 'Проверьте скобки и знаки.' };
    const ok = Math.abs(val - rebus.target) < 1e-9;
    return { ok, verno: ok ? 1 : 0, vsego: 1, detali: ok ? 'Верно.' : `Получилось ${String(Math.round(val * 100) / 100).replace('.', ',')}, а нужно ${rebus.target}.` };
  }
  return { ok: false, verno: 0, vsego: 1, detali: null };
}

// Основной движок самостоятельных работ для 2, 3 и 4 классов (математика и русский язык).
// Работа короткая: одна тема, 5 заданий нарастающей трудности (5-е со звёздочкой *).
import { TEMY_MATH, makeRng, sobratMathVariant } from './samkl-math.js';
import { BANK_RUS_2, TEMY_RUS_2 } from './samkl-rus-2.js';
import { BANK_RUS_3, TEMY_RUS_3 } from './samkl-rus-3.js';
import { BANK_RUS_4, TEMY_RUS_4 } from './samkl-rus-4.js';

export const KLASSY = [2, 3, 4];

export const CHETVERTI = [
  { k: 'q1', n: '1 четверть', kor: '1 четв.' },
  { k: 'q2', n: '2 четверть', kor: '2 четв.' },
  { k: 'q3', n: '3 четверть', kor: '3 четв.' },
  { k: 'q4', n: '4 четверть', kor: '4 четв.' },
];

export { TEMY_MATH };

export const TEMY_RUS = {
  2: TEMY_RUS_2,
  3: TEMY_RUS_3,
  4: TEMY_RUS_4,
};

export const BANK_RUS = {
  2: BANK_RUS_2,
  3: BANK_RUS_3,
  4: BANK_RUS_4,
};

export function poluchitTemy(klass, predmet) {
  const k = KLASSY.includes(Number(klass)) ? Number(klass) : 3;
  return predmet === 'rus' ? TEMY_RUS[k] : TEMY_MATH[k];
}

function naytiTemu(klass, predmet, temaKod) {
  const list = poluchitTemy(klass, predmet);
  return list.find((t) => t.k === temaKod) || list[0];
}

/** Перемешивание массива по seed (Fisher-Yates). */
function shuffle(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Один вариант по русскому: по заданию из каждой из пяти групп (от простого к трудному).
 * Внутри партии соседние варианты берут разные задания группы.
 */
function sobratRusVariant(klass, temaKod, variant, partiya) {
  const pool = BANK_RUS[klass]?.[temaKod] || [];
  const seed = klass * 100000 + temaKod.split('').reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 11);
  return [0, 1, 2, 3, 4].map((u) => {
    const gruppa = shuffle(pool.filter((x) => x.u === u), makeRng(seed + u * 131));
    const item = gruppa[((partiya - 1) * 4 + variant - 1) % gruppa.length];
    const isStar = u === 4;
    return {
      id: `${item.id}-v${variant}-p${partiya}`,
      srcId: item.id,
      tip: item.tip,
      vopros: item.vopros,
      otvet: String(item.otvet),
      podskazka: item.podskazka,
      razbor: item.razbor,
      bally: isStar ? 2 : 1,
      zvezdochka: isStar,
      vid: item.varianty ? 'vybor' : 'slovo',
      strok: isStar ? 2 : 1,
      ...(item.varianty ? { varianty: item.varianty } : {}),
    };
  });
}

/**
 * Собирает самостоятельную работу целиком (1, 2 или 4 варианта).
 * Возвращает { klass, predmet, tema, temaNazv, chetvert, partiya, nazv, varianti: [{ nomer, zadaniya, maxBally }] }.
 */
export function sobratRabotu({ klass = 3, predmet = 'math', tema, varianti = 2, partiya = 1 } = {}) {
  const k = KLASSY.includes(Number(klass)) ? Number(klass) : 3;
  const pr = predmet === 'rus' ? 'rus' : 'math';
  const vCount = [1, 2, 4].includes(Number(varianti)) ? Number(varianti) : 2;
  const p = Math.max(1, Number(partiya) || 1);
  const tObj = naytiTemu(k, pr, tema);
  const prNazv = pr === 'rus' ? 'Русский язык' : 'Математика';

  const list = [];
  for (let v = 1; v <= vCount; v += 1) {
    const zadaniya = pr === 'math'
      ? sobratMathVariant(k, tObj.k, v, p)
      : sobratRusVariant(k, tObj.k, v, p);
    const maxBally = zadaniya.reduce((sum, z) => sum + z.bally, 0);
    list.push({ nomer: v, zadaniya, maxBally });
  }

  return {
    klass: k,
    predmet: pr,
    predmetNazv: prNazv,
    tema: tObj.k,
    temaNazv: tObj.n,
    chetvert: tObj.q,
    partiya: p,
    nazv: `Самостоятельная работа, ${k} класс: ${tObj.n}`,
    varianti: list,
  };
}

/** Нормализация ответа ученика для мягкого сравнения. */
export function normOtvet(s) {
  return String(s ?? '')
    .trim()
    .toLowerCase()
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/ё/g, 'е')
    .replace(/−/g, '-')
    .replace(/\.$/g, '')
    .replace(/(\d)\s+(?=\d{3}(?:\s|$))/g, '$1')
    .replace(/^(\d+),(\d+)$/, '$1.$2');
}

export function proveritOtvet(zadanie, userValue) {
  const raw = String(userValue ?? '').trim();
  if (!raw) return false;
  const u = normOtvet(raw);
  const target = normOtvet(zadanie.otvet);
  if (u === target) return true;
  if (Array.isArray(zadanie.prinyat)) {
    return zadanie.prinyat.some((a) => normOtvet(a) === u);
  }
  // Для числовых ответов допускаем единицы измерения после числа (например, «24 см»).
  if (/^-?\d+(\.\d+)?$/.test(target)) {
    const m = u.match(/^(-?\d+(?:\.\d+)?)\s*(см|дм|м|мм|км|г|кг|ц|т|ч|мин|с|руб|р|кв\.?\s*(?:см|дм|м)|км\/ч|а|га|шт|стр)?$/);
    if (m && m[1] === target) return true;
  }
  return false;
}

/** Проверка одного варианта работы. Без процентов в выводе (требование задания). */
export function proveritVariant(variantObj, answers = {}) {
  let nabrano = 0;
  let vernoCnt = 0;
  const detali = variantObj.zadaniya.map((z) => {
    const userOtvet = String(answers[z.id] ?? '').trim();
    const verno = proveritOtvet(z, userOtvet);
    const bally = verno ? z.bally : 0;
    nabrano += bally;
    if (verno) vernoCnt += 1;
    return {
      id: z.id,
      userOtvet,
      verno,
      otvet: z.otvet,
      razbor: z.razbor,
      bally,
      maxBally: z.bally,
    };
  });

  const maxBally = variantObj.maxBally;
  let otmetka = '2';
  let poyasnenie = 'Тему стоит разобрать ещё раз и повторить правило на простых примерах.';
  if (nabrano === maxBally) {
    otmetka = '5';
    poyasnenie = 'Все задания выполнены верно, включая задачу со звёздочкой.';
  } else if (vernoCnt >= 4) {
    otmetka = '4';
    poyasnenie = 'Хороший результат: основная часть темы усвоена, загляните в разбор оставшегося задания.';
  } else if (vernoCnt >= 3) {
    otmetka = '3';
    poyasnenie = 'База усвоена, но есть ошибки. Разберите шаги решения и попробуйте новый вариант.';
  }

  return {
    nabrano,
    maxBally,
    vernoCnt,
    vsego: variantObj.zadaniya.length,
    otmetka,
    poyasnenie,
    detali,
  };
}

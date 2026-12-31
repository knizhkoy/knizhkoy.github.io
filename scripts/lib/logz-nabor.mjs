// Листы А4 для страницы «Логические задачи с ответами: 1–8 классы» (20 наборов).
// Кегль не мельче 4,4 мм, низ не ниже 282 мм, ответы отдельными листами.
import { KLASS_NAZV, KLASSY, SOOBRAZITELNOST, SPOSOBY, zadachiPoKlassu } from '../../site/js/engine/logz.js';
import { abzac, levo, liniya, OTV, pole, razbit, tablica, zagolovok } from './chasti-lista.mjs';
import { listy, nabor } from './shkola-listy.mjs';

const W = 182;
const X = 14;
const NIZ = 280;

const vysota = (abzacy, size) => abzacy.reduce((h, t) => h + razbit(t, W, size).length * size * 1.3, 0);

/** Лист заданий: условия и строчки для решения. null – не помещается. */
function listZadaniy(nazv, pod, usloviya, size = 4.6, strok = 2) {
  const nuzhno = usloviya.map((t) => vysota([t], size) + strok * 8 + 3);
  const svobodno = NIZ - 33 - nuzhno.reduce((a, b) => a + b, 0);
  if (svobodno < 0) return null;
  const out = [...zagolovok(nazv, pod)];
  let y = 33;
  usloviya.forEach((t, i) => {
    const a = abzac(t, X, y + size, W, size, { shag: size * 1.3 });
    out.push(...a.chasti);
    const konec = y + nuzhno[i] + svobodno / usloviya.length;
    for (let l = y + vysota([t], size) + 9; l <= konec; l += 9) out.push(liniya(18, l, 196, l, 0.25, '#888888'));
    y = konec;
  });
  return out;
}

/** Лист ответов: [заголовок, шаги…] для каждой задачи. null – не помещается даже кеглем 4,4. */
function listOtvetov(nazv, bloki, size = 4.8) {
  const nuzhno = bloki.reduce((h, [a, ...s]) => h + vysota([a], size) + vysota(s, size) + 2, 0);
  const svobodno = NIZ - 33 - nuzhno;
  if (svobodno < 0) return size > 4.45 ? listOtvetov(nazv, bloki, size - 0.2) : null;
  const out = [...zagolovok(`${nazv}: ответы`, 'Сверь своё решение с разбором')];
  let y = 33;
  for (const [a, ...shagi] of bloki) {
    for (const [i, t] of [a, ...shagi].entries()) {
      const p = abzac(t, X, y + size, W, size, { shag: size * 1.3, ...(i ? {} : { zhirno: true, c: OTV }) });
      out.push(...p.chasti);
      y += vysota([t], size);
    }
    y += 2 + Math.min(6, svobodno / bloki.length);
  }
  return out;
}

const uslovie = (z, i) => `${i + 1}. ${z.condition}`;
const otvet = (z, i) => [`${i + 1}. Ответ: ${z.answer}.`, ...z.steps];

/** Набор «задания + ответы»: берём до шести задач, сколько помещается на лист и на лист ответов. */
function paraListov(nazv, pod, zad) {
  for (let n = Math.min(6, zad.length); n >= 3; n--) {
    const chast = zad.slice(0, n);
    const q = () => listZadaniy(nazv, pod, chast.map(uslovie));
    const a = () => listOtvetov(nazv, chast.map(otvet));
    if (q() && a()) return listy(q, a);
  }
  throw new Error(`${nazv}: задачи не помещаются`);
}

const CHASTI = [
  ['tablica', 'Таблица, правда и ложь', 'Вычёркивай лишнее и проверяй догадки', ['tablica', 'pravda']],
  ['vzvesh', 'Весы, кувшины и переправы', 'Записывай каждый шаг по порядку', ['vzvesh', 'pereliv', 'pereprava']],
  ['poryadok', 'Очередь, дни и возраст', 'Нарисуй места по порядку или найди разницу', ['poryadok', 'dni']],
  ['schety', 'Спички, ряды и фигуры', 'Ищи правило, рисуй и проверяй худший случай', ['spichki', 'zakon', 'razrez', 'minimum', 'eyler']],
];

/** По одной задаче каждого вида по очереди, чтобы на листе были разные. */
const vperemeshku = (zad, vidy) => {
  const po = vidy.map((v) => zad.filter((z) => z.vid === v));
  return Array.from({ length: 30 }, (_, i) => po.map((a) => a[i])).flat().filter(Boolean);
};

const naboriKlassov = KLASSY.flatMap((k) => CHASTI.map(([slug, title, pod, vidy]) => {
  const nazv = `${KLASS_NAZV[k]}: ${title.toLowerCase()}`;
  return {
    id: `k${k.replace('-', '')}-${slug}`,
    n: `${title}, ${KLASS_NAZV[k]}`,
    alt: `лист по логике, ${KLASS_NAZV[k]}: ${title.toLowerCase()}, с ответами`,
    t: `${KLASS_NAZV[k]}: ${title}`,
    listy: paraListov(nazv, pod, vperemeshku(zadachiPoKlassu(k), vidy)),
  };
}));

const blankTablica = () => {
  const out = [...zagolovok('Бланк таблицы «кто где»', 'Ставь «+» (да) и «−» (нет)')];
  const pusto = (n) => [['Имя', ...Array(n).fill('')], ...Array.from({ length: n }, () => Array(n + 1).fill(''))];
  out.push(levo('Таблица 3 × 3', X, 38, 4.8, { zhirno: true, c: OTV }));
  out.push(...tablica(X, 43, [47, 45, 45, 45], 15, pusto(3), { shapka: 12, size: 4.6 }).chasti);
  out.push(levo('Таблица 4 × 4', X, 114, 4.8, { zhirno: true, c: OTV }));
  out.push(...tablica(X, 119, [38, 36, 36, 36, 36], 14, pusto(4), { shapka: 11, size: 4.6 }).chasti);
  out.push(levo('Таблица 5 × 5', X, 198, 4.8, { zhirno: true, c: OTV }));
  out.push(...tablica(X, 203, [32, 30, 30, 30, 30, 30], 11.5, pusto(5), { shapka: 10, size: 4.6 }).chasti);
  out.push(levo('Поставил «+» – в той же строке и в том же столбце ставь «−».', X, 279, 4.4, { c: '#444444' }));
  return out;
};

const pamyatkaList = () => {
  const ramki = [];
  const out = [...zagolovok('5 способов решать логические задачи', 'Выбери подходящий способ и начни рассуждать')];
  let y = 31;
  for (const s of SPOSOBY) {
    const verh = y;
    out.push(levo(s.nazv, 18, y + 6, 4.8, { zhirno: true, c: OTV }));
    let niz = y + 11.5;
    for (const t of [s.kogda, `Задача: ${s.primer}`, `Решение: ${s.razbor} Ответ: ${s.otvet}.`]) {
      const a = abzac(t, 18, niz, 174, 4.4, { shag: 5.3 });
      out.push(...a.chasti);
      niz = a.niz + 0.3;
    }
    ramki.push(pole(X, verh, W, niz - verh - 2.5, '#fffdf3', 0.3));
    y = niz;
  }
  if (y > 284) throw new Error(`памятка не помещается, низ ${y}`);
  return [...ramki, ...out];
};

// По семь задач на неделю из разных классов.
const DNI = [['1-2', 4], ['3-4', 3], ['5-6', 4], ['7-8', 3]]
  .flatMap(([k, n], j) => vperemeshku(zadachiPoKlassu(k), ['tablica', 'pravda', 'vzvesh', 'poryadok', 'dni', 'zakon', 'razrez', 'minimum', 'eyler']).slice(j * 2, j * 2 + n));
const nedelya = (w) => () => listZadaniy(`Задача дня: неделя ${w + 1}`, 'По одной задаче в день. Решил сам – поставь галочку у номера.', DNI.slice(w * 7, w * 7 + 7).map((z, i) => `День ${w * 7 + i + 1}. ${z.condition}`), 4.4, 1);
const nedelyaOtvety = (w) => () => listOtvetov(`Задача дня: неделя ${w + 1}`, DNI.slice(w * 7, w * 7 + 7).map((z, i) => [`День ${w * 7 + i + 1}. Ответ: ${z.answer}.`, z.steps.join(' ')]));

const kartochki = (otvety) => () => {
  const out = [...zagolovok(otvety ? 'Карточки: ответы' : 'Карточки «На сообразительность»', otvety ? 'Сверь ответы по номерам' : 'Разрежь по рамкам и играй вдвоём или всем классом')];
  SOOBRAZITELNOST.slice(0, 8).forEach(([q, a], i) => {
    const x = X + (i % 2) * 94;
    const y = 33 + Math.floor(i / 2) * 62;
    out.push(pole(x, y, 88, 59, '#fffdf3', 0.35));
    out.push(levo(`Карточка ${i + 1}`, x + 4, y + 8, 4.6, { zhirno: true, c: OTV }));
    out.push(...abzac(otvety ? a : q, x + 4, y + 17, 80, 5, { shag: 7 }).chasti);
  });
  return out;
};

const ALL_LISTY = [
  ...naboriKlassov,
  { id: 'blank-tablica', n: 'Бланк таблицы «кто где» для печати', alt: 'пустые таблицы 3 на 3, 4 на 4 и 5 на 5 для логических задач', t: 'Бланк таблицы «кто где»', listy: listy(blankTablica) },
  { id: 'pamyatka', n: 'Памятка: пять способов решать логические задачи', alt: 'памятка: таблица, предположение, с конца, рисунок, перебор', t: 'Памятка: 5 способов решения', listy: listy(pamyatkaList) },
  { id: 'zadacha-dnya', n: 'Задача дня на 2 недели с ответами', alt: 'четырнадцать логических задач на каждый день и ответы', t: 'Задача дня на 2 недели', listy: listy(nedelya(0), nedelya(1), nedelyaOtvety(0), nedelyaOtvety(1)) },
  { id: 'kartochki', n: 'Разрезные карточки на сообразительность', alt: 'восемь разрезных карточек с вопросами и лист ответов', t: 'Разрезные карточки, 8 штук', listy: listy(kartochki(false), kartochki(true)) },
];

const znak = `<rect x="22" y="18" width="76" height="58" rx="6" fill="#ffe27a" stroke="#222" stroke-width="2"/><path d="M36 32H84M36 47H84M36 62H84M52 32V62M68 32V62" stroke="#222" stroke-width="1.6"/><circle cx="44" cy="40" r="3" fill="#b30062"/><circle cx="60" cy="54" r="3" fill="#1d7a37"/>`;

export const NABORY = {
  logz: nabor('logicheskie-zadachi', ALL_LISTY, [0, 17, 1, '#b30062'], ['Логические задачи', '1–8 классы', znak]),
};

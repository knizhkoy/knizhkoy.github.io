// Листы А4 для страниц «Тесты по окружающему миру, 2, 3, 4 класс»: по листу на тему + итоговые за полугодие и год в двух вариантах + ответы.
import { imyaTemy, KLASSY, temy, vernyyTekst, voprosy } from '../../site/js/engine/okrkl.js';
import { abzac, levo, liniya, listy, OTV, pole, T, zagolovok } from './chasti-lista.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { nabor } from './shkola-listy.mjs';

const bezStrelok = (s) => String(s).replace(/→/g, '–').replace(/—/g, '–').replace(/≥/g, 'не менее ').replace(/≤/g, 'не более ').replace(/⌫|←/g, '');

const TIP = { multi: 'Отметь все верные ответы.', order: 'Поставь номера по порядку: 1, 2, 3…', tf: 'Обведи: верно или неверно.' };

/** Один вопрос: вернуть части листа и высоту. Варианты – в два столбика, если помещаются, иначе друг под другом. */
function vopros(q, n, y, k) {
  const out = [];
  const a = abzac(bezStrelok(`${n}. ${q.q}`), 12, y, 182, k, { zhirno: true, shag: k * 1.24 });
  out.push(...a.chasti);
  let yy = a.niz + 0.6;
  if (TIP[q.typ]) { out.push(levo(TIP[q.typ], 18, yy, k * 0.86, { c: '#555' })); yy += k * 1.24; }
  if (q.typ === 'tf') { out.push(levo('Верно', 18, yy + 0.4, k), levo('Неверно', 50, yy + 0.4, k)); return { out, niz: yy + k * 1.3 }; }
  const v = q.typ === 'order' ? q.items.map(bezStrelok) : q.o.map((x, m) => `${'АБВГ'[m]}) ${bezStrelok(x)}`);
  const otstup = q.typ === 'order' ? 7 : 0;
  const stolb = v.every((x) => shirina(x, k) + otstup < 84) ? 2 : 1;
  let niz = yy;
  v.forEach((x, m) => {
    const ryad = Math.floor(m / stolb), xx = 18 + (m % stolb) * 90;
    if (stolb === 1 && m) yy = niz;
    const y1 = stolb === 2 ? yy + ryad * k * 1.4 : yy;
    if (otstup) out.push(pole(xx, y1 - k * 0.86, k * 1.05, k * 1.05, '#fff', 0.3));
    const b = abzac(x, xx + otstup, y1 + 0.2, stolb === 2 ? 86 : 174 - otstup, k, { shag: k * 1.24 });
    out.push(...b.chasti);
    niz = Math.max(niz, y1 + 0.2 + (b.niz - y1 - 0.2) + k * 0.16);
  });
  return { out, niz };
}

/** Лист вопросов: самый крупный кегль, при котором всё помещается; свободное место делим поровну между вопросами. */
function voprosyNaList(sp, nazv, pod, otvety = false) {
  if (otvety) return otvetyNaList(sp, nazv);
  const shapka = [...zagolovok(nazv, pod), levo('Имя', 12, 34, 4.2), liniya(23, 35, 118, 35), levo('Дата', 126, 34, 4.2), liniya(139, 35, 196, 35)];
  const Y0 = 44, MAX = 280;
  for (let k = 5; k >= 3.6; k = +(k - 0.1).toFixed(1)) {
    const vys = sp.map((q, m) => vopros(q, m + 1, 0, k).niz);
    const ost = MAX - Y0 - vys.reduce((s, x) => s + x, 0);
    if (ost < sp.length * 2) continue;
    const prom = Math.min(9, ost / sp.length);
    let y = Y0;
    const out = [...shapka];
    sp.forEach((q, m) => { out.push(...vopros(q, m + 1, y, k).out); y += vys[m] + prom; });
    return out;
  }
  throw new Error(`не помещается: ${nazv}`);
}

function otvetyNaList(sp, nazv) {
  for (let k = 5; k >= 3.6; k = +(k - 0.1).toFixed(1)) {
    const out = zagolovok(`${nazv}: ответы`, 'Проверь себя и разбери, где были ошибки');
    let y = 38;
    const prom = Math.min(5, 50 / sp.length);
    sp.forEach((q, i) => {
      const a = abzac(bezStrelok(`${i + 1}. ${vernyyTekst(q)}`), 12, y, 182, k, { zhirno: true, c: OTV, shag: k * 1.24 });
      const b = abzac(bezStrelok(q.e), 18, a.niz + 0.4, 176, k * 0.94, { shag: k * 1.18 });
      out.push(...a.chasti, ...b.chasti);
      y = b.niz + prom;
    });
    if (y - prom - k < 280) return out;
  }
  throw new Error(`ответы не помещаются: ${nazv}`);
}

/** Десять вопросов на одном листе и лист ответов. */
const pechatTen = (sp, nazv, pod) => listy(() => voprosyNaList(sp, nazv, pod), () => otvetyNaList(sp, nazv));

function listTemy(g, tk) {
  const all = voprosy(g, tk);
  const sp = all.slice(0, 10);
  const nazv = `${imyaTemy(g, tk)}, ${g} класс`;
  return {
    id: `tema-${tk}`,
    n: `${nazv}: тест`,
    alt: `10 заданий по теме «${imyaTemy(g, tk)}» для ${g} класса с ответами`,
    t: imyaTemy(g, tk),
    listy: pechatTen(sp, nazv, 'Выбери или запиши верный ответ'),
  };
}

/** По вопросу из разных тем: темы идут подряд через весь список, варианты берут разные вопросы одной темы. */
function izRaznyhTem(g, klyuchi, skolko, variant) {
  const T = klyuchi.length;
  return Array.from({ length: skolko }, (_, i) => {
    const krug = T >= skolko ? 0 : Math.floor(i / T);
    const k = T >= skolko ? klyuchi[Math.floor((i * T) / skolko)] : klyuchi[i % T];
    const v = voprosy(g, k);
    return v[v.length - 1 - variant - krug * 4];
  });
}

function listItog(g, id, nazv, alt, t, klyuchi, variant) {
  const sp = izRaznyhTem(g, klyuchi, 10, variant);
  return {
    id,
    n: `${nazv}, ${g} класс`,
    alt,
    t,
    listy: pechatTen(sp, `${nazv} · ${g} класс`, 'Итоговая работа: отметь или запиши ответы'),
  };
}

const pamyatkaZnan = (g) => {
  const t = temy(g);
  const out = zagolovok(`Памятка по темам · ${g} класс`, 'Все основные темы курса окружающего мира за год');
  let y = 36;
  const maxY = 276;
  const h = (maxY - y) / Math.max(1, t.length);
  t.forEach(([k, nazv], i) => {
    const yy = y + i * h;
    out.push(pole(12, yy, 186, h - 2.2, i % 2 ? '#fff' : '#fffdf3', 0.25));
    out.push(levo(`${i + 1}. ${nazv}`, 16, yy + h * 0.56, 4.3, { zhirno: true, c: i % 2 ? '#222' : OTV }));
  });
  return out;
};

const znak = (g) => `<rect x="20" y="16" width="80" height="58" rx="4" fill="#dff3e4" stroke="#222" stroke-width="2"/><circle cx="60" cy="39" r="14" fill="#ffe27a" stroke="#222" stroke-width="1.5"/><path d="M48 39 Q60 28 72 39" fill="none" stroke="#1d7a37" stroke-width="2"/><text x="60" y="66" font-size="11" font-weight="700" text-anchor="middle" fill="#1d7a37">${g} класс</text>`;

function sobratKlass(g) {
  const ts = temy(g);
  const all = ts.map((x) => x[0]);
  const firstHalfPool = all.slice(0, Math.ceil(ts.length / 2));

  const items = [
    ...ts.map(([tk]) => listTemy(g, tk)),
    listItog(g, 'polugodie-1', 'Итоговый тест за полугодие, вариант 1', `итоговый тест за первое полугодие ${g} класса, вариант 1`, 'Полугодие, вариант 1', firstHalfPool, 0),
    listItog(g, 'polugodie-2', 'Итоговый тест за полугодие, вариант 2', `итоговый тест за первое полугодие ${g} класса, вариант 2`, 'Полугодие, вариант 2', firstHalfPool, 1),
    listItog(g, 'god-1', 'Итоговый тест за год, вариант 1', `итоговый тест за год для ${g} класса, вариант 1`, 'За год, вариант 1', all, 2),
    listItog(g, 'god-2', 'Итоговый тест за год, вариант 2', `итоговый тест за год для ${g} класса, вариант 2`, 'За год, вариант 2', all, 3),
  ];

  items.push({
    id: 'pamyatka-tem',
    n: `Список всех тем, ${g} класс`,
    alt: `памятка со всеми темами окружающего мира для ${g} класса`,
    t: 'Памятка: все темы года',
    listy: listy(() => pamyatkaZnan(g)),
  });

  const miniZad = izRaznyhTem(g, all, 6, 5);
  items.push({
    id: 'bystraya-proverka',
    n: `Быстрая проверка, ${g} класс`,
    alt: `шесть коротких вопросов для ${g} класса и лист ответов`,
    t: 'Быстрая проверка (6 вопросов)',
    listy: listy(() => voprosyNaList(miniZad, `Быстрая проверка · ${g} класс`, 'Ответь на шесть вопросов без подсказок'), () => voprosyNaList(miniZad, `Быстрая проверка · ${g} класс`, 'Ответь на шесть вопросов без подсказок', true)),
  });

  return nabor(
    `testy-po-okruzhayushchemu-miru-${g}-klass`,
    items,
    [0, items.length - 4, items.length - 2, '#1d7a37'],
    ['Окружающий мир', `${g} класс · тесты`, znak(g)]
  );
}

export const NABORY = Object.fromEntries(KLASSY.map((g) => [`okrkl${g}`, sobratKlass(g)]));

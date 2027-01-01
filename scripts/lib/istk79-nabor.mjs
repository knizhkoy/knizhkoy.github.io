// Листы А4 для страниц «Тесты по истории, 7, 8, 9 класс»: по листу на тему + итоговые за год в двух вариантах + памятка + быстрая проверка + ответы.
import { imyaTemy, KLASSY, poyasnenie, temy, vernyyTekst, voprosy } from '../../site/js/engine/istk79.js';
import { abzac, levo, liniya, listy, OTV, pole, zagolovok } from './chasti-lista.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { dva, nabor } from './shkola-listy.mjs';

const SHIR_VOPR = 172;
const bezStrelok = (s) => String(s).replace(/→/g, '–').replace(/\u2014/g, '–').replace(/≥/g, 'не менее ').replace(/≤/g, 'не более ').replace(/⌫|←/g, '');
/** На сайте обращение на «вы», на листе – на «ты». */
const naTy = (s) => s.replace(/Расставьте/g, 'Расставь').replace(/Установите/g, 'Установи').replace(/Прочитайте/g, 'Прочитай').replace(/Выберите/g, 'Выбери');
const MELKO = 4; // меньше 4 мм на листе ничего не печатаем
const TIP = {
  multi: 'Отметь все верные ответы.',
  order: 'Поставь в клетки номера по порядку: 1, 2, 3.',
  tf: 'Обведи: верно или неверно.',
};

/** Один вопрос на листе: возвращает части и высоту блока. */
function vopros(q, n, y, k) {
  const out = [];
  const a = abzac(bezStrelok(`${n}. ${naTy(q.q)}`), 12, y, SHIR_VOPR, k, { zhirno: true, shag: k * 1.24 });
  out.push(...a.chasti);
  let yy = a.niz + 0.6;
  if (TIP[q.typ]) {
    out.push(levo(TIP[q.typ], 18, yy, MELKO, { c: '#555' }));
    yy += k * 1.2;
  }
  if (q.typ === 'tf') {
    out.push(levo('Верно', 18, yy + 0.4, k), levo('Неверно', 52, yy + 0.4, k));
    return { out, niz: yy + k * 1.35 };
  }
  const v = q.typ === 'order' ? q.items.map(bezStrelok) : q.o.map((x, m) => `${'АБВГ'[m]}) ${bezStrelok(x)}`);
  const otstup = q.typ === 'order' ? 7 : 0;
  const stolb = q.typ !== 'order' && v.every((x) => shirina(x, k) < 78) ? 2 : 1;
  let niz = yy;
  v.forEach((x, m) => {
    const ryad = Math.floor(m / stolb);
    const xx = 18 + (m % stolb) * 86;
    if (stolb === 1 && m) yy = niz;
    const y1 = stolb === 2 ? yy + ryad * k * 1.38 : yy;
    if (otstup) out.push(pole(xx, y1 - k * 0.86, k * 1.05, k * 1.05, '#fff', 0.3));
    const b = abzac(x, xx + otstup, y1 + 0.2, stolb === 2 ? 80 : SHIR_VOPR - 6 - otstup, k, { shag: k * 1.22 });
    out.push(...b.chasti);
    niz = Math.max(niz, b.niz + k * 0.16);
  });
  return { out, niz };
}

/** Подбор размера букв: от 4,6 до 4 мм. */
export function voprosyNaList(sp, nazv, pod, otvety = false) {
  if (otvety) return otvetyNaList(sp, nazv);
  const shapka = [...zagolovok(nazv, pod), levo('Имя', 12, 34, 4.2), liniya(23, 35, 118, 35), levo('Дата', 126, 34, 4.2), liniya(139, 35, 196, 35)];
  const Y0 = 43;
  const MAX = 279;
  for (let k = 4.6; k >= MELKO; k = +(k - 0.1).toFixed(1)) {
    const vys = sp.map((q, m) => vopros(q, m + 1, 0, k).niz);
    const ost = MAX - Y0 - vys.reduce((s, x) => s + x, 0);
    if (ost < sp.length * 1.6) continue;
    const prom = Math.min(8, ost / sp.length);
    let y = Y0;
    const out = [...shapka];
    sp.forEach((q, m) => {
      out.push(...vopros(q, m + 1, y, k).out);
      y += vys[m] + prom;
    });
    return out;
  }
  throw new Error(`не помещается: ${nazv}`);
}

function otvetyNaList(sp, nazv) {
  const Y0 = 37;
  const MAX = 276;
  for (let k = 4.9; k >= MELKO; k = +(k - 0.1).toFixed(1)) {
    const heights = sp.map((q, i) => {
      const a = abzac(bezStrelok(`${i + 1}. ${vernyyTekst(q)}`), 12, 0, SHIR_VOPR, k, { zhirno: true, shag: k * 1.24 });
      const b = abzac(bezStrelok(poyasnenie(q)), 18, a.niz + 0.4, SHIR_VOPR - 6, Math.max(MELKO, k * 0.93), { shag: k * 1.18 });
      return b.niz;
    });
    const sumH = heights.reduce((s, h) => s + h, 0);
    const ost = MAX - Y0 - sumH;
    if (ost < sp.length * 1.8) continue;
    const prom = Math.min(18, ost / Math.max(1, sp.length - 1));
    const out = zagolovok(`${nazv}: ответы`, 'Проверь себя и разбери, где были ошибки');
    let y = Y0;
    sp.forEach((q, i) => {
      const a = abzac(bezStrelok(`${i + 1}. ${vernyyTekst(q)}`), 12, y, SHIR_VOPR, k, { zhirno: true, c: OTV, shag: k * 1.24 });
      const b = abzac(bezStrelok(poyasnenie(q)), 18, a.niz + 0.4, SHIR_VOPR - 6, Math.max(MELKO, k * 0.93), { shag: k * 1.18 });
      out.push(...a.chasti, ...b.chasti);
      y = b.niz + prom;
    });
    return out;
  }
  throw new Error(`ответы не помещаются: ${nazv}`);
}

const pechatTen = (sp, nazv, pod) => dva((o) => voprosyNaList(sp, nazv, pod, o));

function listTemy(g, tk) {
  const all = voprosy(g, tk);
  // Берём 10 разнообразных заданий темы: все типы вопросов.
  const sp = [all[0], all[1], all[2], all[3], all[4], all[7], all[8], all[10], all[12], all[13]];
  const nazv = `${imyaTemy(g, tk)}, ${g} класс`;
  return {
    id: `tema-${tk}`,
    n: `${nazv}: тест`,
    alt: `10 заданий по теме «${imyaTemy(g, tk)}» для ${g} класса с ответами`,
    t: imyaTemy(g, tk),
    listy: pechatTen(sp, nazv, 'Выбери или запиши верный ответ'),
  };
}

// Какой по счёту вопрос темы брать на итоговый лист: виды заданий чередуются, варианты не повторяются.
const PLAN = [
  [5, 9, 6, 11, 5, 9, 6, 11, 5, 12],
  [6, 11, 5, 9, 6, 11, 5, 9, 6, 13],
  [0, 8, 1, 10, 2, 13, 3, 9],
];

/** Вопросы из разных тем для итоговых вариантов. */
export function izRaznyhTem(g, klyuchi, skolko, variant) {
  const T = klyuchi.length;
  return Array.from({ length: skolko }, (_, i) => {
    const k = klyuchi[Math.floor((i * T) / skolko)];
    return voprosy(g, k)[PLAN[variant][i]];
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

function pamyatkaZnan(g) {
  const t = temy(g);
  const out = zagolovok(`Темы курса истории · ${g} класс`, 'Отмечай галочкой, что уже повторил');
  const y0 = 36;
  const maxY = 276;
  const h = (maxY - y0) / Math.max(1, t.length);
  t.forEach(([, nazv], i) => {
    const yy = y0 + i * h;
    out.push(pole(12, yy, 186, h - 2, i % 2 ? '#fff' : '#fffdf3', 0.25));
    out.push(pole(16, yy + (h - 2) / 2 - 2.6, 5.2, 5.2, '#fff', 0.3));
    out.push(levo(`${i + 1}. ${nazv}`, 25, yy + h * 0.56, 4.3, { zhirno: true, c: i % 2 ? '#222' : OTV }));
  });
  return out;
}

const znak = (g) => `<rect x="20" y="16" width="80" height="58" rx="4" fill="#fff3c9" stroke="#222" stroke-width="2"/><path d="M35 30h50M35 40h42M35 50h30" stroke="#b30062" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="50" r="6" fill="#1d7a37" stroke="#222" stroke-width="1"/><text x="60" y="67" font-size="11" font-weight="700" text-anchor="middle" fill="#222">${g} класс</text>`;

function sobratKlass(g) {
  const ts = temy(g);
  const all = ts.map((x) => x[0]);
  const items = [
    ...ts.map(([tk]) => listTemy(g, tk)),
    listItog(g, 'god-1', 'Итоговый тест за год, вариант 1', `итоговый тест по истории за год для ${g} класса, вариант 1`, 'За год, вариант 1', all, 0),
    listItog(g, 'god-2', 'Итоговый тест за год, вариант 2', `итоговый тест по истории за год для ${g} класса, вариант 2`, 'За год, вариант 2', all, 1),
    {
      id: 'pamyatka-tem',
      n: `Список всех тем, ${g} класс`,
      alt: `памятка со всеми темами истории для ${g} класса`,
      t: 'Памятка: все темы года',
      listy: listy(() => pamyatkaZnan(g)),
    },
  ];
  const miniZad = izRaznyhTem(g, all, 8, 2);
  items.push({
    id: 'bystraya-proverka',
    n: `Быстрая проверка, ${g} класс`,
    alt: `восемь коротких вопросов по истории для ${g} класса и лист ответов`,
    t: 'Быстрая проверка (8 вопросов)',
    listy: dva((o) => voprosyNaList(miniZad, `Быстрая проверка · ${g} класс`, 'Ответь на восемь вопросов без подсказок', o)),
  });

  return nabor(
    `testy-po-istorii-${g}-klass`,
    items,
    [0, items.length - 3, items.length - 2, '#b30062'],
    ['История', `${g} класс · тесты`, znak(g)],
  );
}

export const NABORY = Object.fromEntries(KLASSY.map((g) => [`istk79${g}`, sobratKlass(g)]));

// Листы А4 для страниц «Тесты по географии 8 и 9 класс»: лист на каждую из 10 тем, два итоговых теста за год,
// быстрая проверка, памятка по темам и словарь терминов. На листах обращение на «ты», ответы – на отдельном листе.
import { imyaTemy, KLASSY, temy, voprosy } from '../../site/js/engine/geok89.js';
import { INFO_8, INFO_9 } from '../../site/js/engine/geok89-info.js';
import { listyOtvetov, listyVoprosov } from '../../site/js/engine/geok89-list.js';
import { abzac, levo, listy, OTV, pole, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const INFO = { 8: INFO_8, 9: INFO_9 };
const KEGL_MIN = 4;
const NIZ = 280;

/** Лист вопросов и лист ответов; если задания не помещаются, убирается последний вопрос с одним ответом без схемы. */
function pechat(sp, nazv, pod) {
  let s = sp.slice();
  let a;
  let b;
  while (!(a = listyVoprosov(s, nazv, pod)) || !(b = listyOtvetov(s, nazv))) {
    const i = s.findLastIndex((q) => q.typ === 'one' && !q.shema);
    if (i < 0 || s.length <= 8) throw new Error(`не помещается: ${nazv}`);
    s = s.filter((_, m) => m !== i);
  }
  return { skolko: s.length, listy: listy(() => a[0], () => b[0]) };
}

/** На лист темы идут 7 вопросов с одним ответом (сначала по схемам), выбор нескольких, порядок и «верно – неверно»; остаток – в работы за год. */
function razdelit(g, tk) {
  const v = voprosy(g, tk);
  const po = (t) => v.filter((q) => q.typ === t);
  // Два вопроса по одной и той же схеме на один лист не ставим.
  const shemy = po('one').filter((q, i, a) => q.shema && a.findIndex((x) => x.shema === q.shema) === i);
  const prostye = po('one').filter((q) => !q.shema);
  const n = 7 - shemy.length;
  const [m1, m2] = po('multi');
  return { list: [...shemy, ...prostye.slice(0, n), m1, ...po('order'), ...po('tf')], ostatok: [...prostye.slice(n), m2] };
}

const slovo = (n) => (n >= 5 ? 'заданий' : 'задания');

function listTemy(g, tk) {
  const imya = imyaTemy(g, tk);
  const nazv = `${imya}, ${g} класс`;
  const p = pechat(razdelit(g, tk).list, nazv, 'Обведи букву верного ответа');
  return { id: `tema-${tk}`, n: `${nazv}: тест`, alt: `${p.skolko} ${slovo(p.skolko)} по теме «${imya}» для ${g} класса с ответами`, t: imya, listy: p.listy };
}

/** Работа из разных тем: вопросы не повторяют ни листы тем, ни две другие работы. */
const izOstatka = (g, variant) => temy(g).map(([tk], i) => { const o = razdelit(g, tk).ostatok; return [o.at(-1), o[0], o[1]][(i + variant) % 3]; });

/** Рамки со строками: заголовок цветной, свободное место делится поровну. */
function ramki(nazv, pod, bloki) {
  for (let k = 5; k >= KEGL_MIN; k = +(k - 0.1).toFixed(1)) {
    const vys = bloki.map(([, st]) => k * 1.9 + st.reduce((s, x) => s + abzac(x, 16, 0, 176, k, { shag: k * 1.24 }).niz, 0) + 1.5);
    const zapas = (NIZ - 34 - vys.reduce((a, b) => a + b, 0)) / bloki.length;
    if (zapas < 1.6) continue;
    const out = zagolovok(nazv, pod);
    const dob = Math.min(12, zapas);
    let y = 34;
    bloki.forEach(([z, st], i) => {
      const h = vys[i] + dob;
      out.push(pole(12, y, 186, h - 1.6, i % 2 ? '#fff' : '#fffdf3', 0.25));
      let yy = y + k * 1.25 + (dob - 1.6) / 2;
      out.push(levo(z, 16, yy, k * 1.08, { zhirno: true, c: OTV }));
      yy += k * 1.36;
      for (const x of st) { const a = abzac(x, 16, yy, 176, k, { shag: k * 1.24 }); out.push(...a.chasti); yy = a.niz; }
      y += h;
    });
    return out;
  }
  throw new Error(`не помещается: ${nazv}`);
}
const nr = (s) => s.replace(/ – /g, '\u00a0– ').replace(/(\d) (?=[а-яё%°])/g, '$1\u00a0');
const popolam = (a) => { const n = Math.ceil(a.length / 2); return [a.slice(0, n), a.slice(n)]; };
const dvaLista = (zag, pod, bloki) => listy(...popolam(bloki).map((b, i) => () => ramki(`${zag}, лист ${i + 1}`, pod, b)));

const znak = (g) => `<rect x="20" y="16" width="80" height="58" rx="4" fill="#e6f0ff" stroke="#222" stroke-width="2"/><circle cx="60" cy="38" r="15" fill="#d9eef5" stroke="#2a5db0" stroke-width="1.5"/><path d="M45 38H75M60 23V53" stroke="#2a5db0" stroke-width="1.2"/><text x="60" y="68" font-size="11" font-weight="700" text-anchor="middle" fill="#2a5db0">${g} класс</text>`;

function sobratKlass(g) {
  const god = (v) => pechat(izOstatka(g, v - 1), `Итоговый тест за год, вариант ${v} · ${g} класс`, 'Обведи букву верного ответа').listy;
  const items = [
    ...temy(g).map(([tk]) => listTemy(g, tk)),
    { id: 'god-1', n: `Итоговый тест за год, вариант 1, ${g} класс`, alt: `итоговый тест за год по географии для ${g} класса, вариант 1`, t: 'За год, вариант 1', listy: god(1) },
    { id: 'god-2', n: `Итоговый тест за год, вариант 2, ${g} класс`, alt: `итоговый тест за год по географии для ${g} класса, вариант 2`, t: 'За год, вариант 2', listy: god(2) },
    { id: 'bystraya-proverka', n: `Быстрая проверка, ${g} класс`, alt: `восемь коротких вопросов по географии для ${g} класса и лист ответов`, t: 'Быстрая проверка (8 вопросов)', listy: pechat(izOstatka(g, 2).slice(0, 8), `Быстрая проверка · ${g} класс`, 'Ответь на восемь вопросов без подсказок').listy },
    { id: 'pamyatka-tem', n: `Памятка по всем темам, ${g} класс`, alt: `главные факты по всем темам географии для ${g} класса на двух листах`, t: 'Памятка: все темы года', listy: dvaLista(`Памятка по темам · ${g} класс`, 'Прочитай перед контрольной', INFO[g].fakty.map(([z, st]) => [z, st.map((x) => `•\u00a0${nr(x)}`)])) },
    { id: 'slovar-terminov', n: `Словарь терминов, ${g} класс`, alt: `основные понятия по географии для ${g} класса на двух листах`, t: 'Словарь терминов', listy: dvaLista(`Словарь терминов · ${g} класс`, 'Закрой определения и объясни слова по памяти', INFO[g].terminy.map(([z, s]) => [z, [nr(s)]])) },
  ];
  return nabor(`testy-po-geografii-${g}-klass`, items, [0, items.length - 5, items.length - 2, '#2a5db0'], ['География', `${g} класс · тесты`, znak(g)]);
}

export const NABORY = Object.fromEntries(KLASSY.map((g) => [`geok89${g}`, sobratKlass(g)]));

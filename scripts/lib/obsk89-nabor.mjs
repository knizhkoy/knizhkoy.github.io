// Листы А4 для страниц «Тесты по обществознанию, 8 и 9 класс»:
// по набору на тему (12 заданий) + 2 итоговых варианта за год + памятка с правилом по каждой теме.
import { imyaTemy, temy, vernyyTekst, voprosy } from '../../site/js/engine/obsk89.js';
import { abzac, levo, liniya, OTV, pole, zagolovok } from './chasti-lista.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { listy, nabor } from './shkola-listy.mjs';

const bezStrelok = (s) => String(s)
  .replace(/→/g, '–')
  .replace(/\u2014/g, '–')
  .replace(/≥/g, 'не менее ')
  .replace(/≤/g, 'не более ')
  .replace(/⌫|←/g, '');

const TIP = {
  multi: 'Отметь все верные ответы.',
  order: 'Поставь номера по порядку: 1, 2, 3…',
  tf: 'Обведи: верно или неверно.',
};

/** Один вопрос на листе А4. Ширина текста ограничена 172 мм. */
function vopros(q, n, y, k) {
  const out = [];
  const a = abzac(bezStrelok(`${n}. ${q.q}`), 14, y, 172, k, { zhirno: true, shag: k * 1.24 });
  out.push(...a.chasti);
  let yy = a.niz + 0.6;
  if (TIP[q.typ]) {
    out.push(levo(TIP[q.typ], 19, yy, 4.4, { c: '#555' }));
    yy += k * 1.22;
  }
  if (q.typ === 'tf') {
    out.push(levo('Верно', 19, yy + 0.4, k), levo('Неверно', 52, yy + 0.4, k));
    return { out, niz: yy + k * 1.28 };
  }
  const v = q.typ === 'order' ? q.items.map(bezStrelok) : q.o.map((x, m) => `${'АБВГ'[m]}) ${bezStrelok(x)}`);
  const otstup = q.typ === 'order' ? 7 : 0;
  const stolb = v.every((x) => shirina(x, k) + otstup < 78) ? 2 : 1;
  let niz = yy;
  v.forEach((x, m) => {
    const ryad = Math.floor(m / stolb);
    const xx = 19 + (m % stolb) * 84;
    if (stolb === 1 && m) yy = niz;
    const y1 = stolb === 2 ? yy + ryad * k * 1.38 : yy;
    if (otstup) out.push(pole(xx, y1 - k * 0.84, k * 1.0, k * 1.0, '#fff', 0.3));
    const b = abzac(x, xx + otstup, y1 + 0.2, stolb === 2 ? 78 : 167 - otstup, k, { shag: k * 1.22 });
    out.push(...b.chasti);
    niz = Math.max(niz, y1 + 0.2 + (b.niz - y1 - 0.2) + k * 0.14);
  });
  return { out, niz };
}

/** Половина заданий на лист: s = 0 – первый лист с именем и датой, s = 1 – продолжение. */
function voprosyNaList(sp, nazv, pod, s) {
  const pol = Math.ceil(sp.length / 2);
  const chast = s ? sp.slice(pol) : sp.slice(0, pol);
  const shapka = s ? zagolovok(nazv, 'Продолжение, лист 2') : [
    ...zagolovok(nazv, pod),
    levo('Имя', 14, 35, 4.6),
    liniya(26, 36, 118, 36),
    levo('Дата', 126, 35, 4.6),
    liniya(139, 36, 194, 36),
  ];
  const Y0 = s ? 38 : 47;
  const MAX = 281;
  // Мельче 4,4 мм нельзя: listy() всё равно увеличит буквы, и строки не сойдутся.
  for (let k = 5.4; k >= 4.4; k = +(k - 0.1).toFixed(1)) {
    const vys = chast.map((q, m) => vopros(q, m + 1 + s * pol, 0, k).niz);
    const ost = MAX - Y0 - vys.reduce((x, y) => x + y, 0);
    if (ost < chast.length * 3) continue;
    const prom = ost / (chast.length - 1);
    let y = Y0;
    const out = [...shapka];
    chast.forEach((q, m) => {
      out.push(...vopros(q, m + 1 + s * pol, y, k).out);
      y += vys[m] + prom;
    });
    return out;
  }
  throw new Error(`не помещается: ${nazv}`);
}

/** Лист ответов с настоящими ответами и кратким пояснением. */
function otvetyNaList(sp, nazv) {
  for (let k = 5.2; k >= 4.4; k = +(k - 0.1).toFixed(1)) {
    const out = zagolovok(`${nazv}: ответы`, 'Проверь себя и разбери ошибки');
    const blocks = sp.map((q, i) => {
      const a = abzac(bezStrelok(`${i + 1}. ${vernyyTekst(q)}`), 14, 0, 172, k, { zhirno: true, c: OTV, shag: k * 1.22 });
      const b = abzac(bezStrelok(q.e), 19, a.niz + 0.4, 167, Math.max(4.4, k * 0.92), { shag: Math.max(4.4, k * 0.92) * 1.22 });
      return { chasti: [...a.chasti, ...b.chasti], h: b.niz };
    });
    const sum = blocks.reduce((s, x) => s + x.h, 0);
    const Y0 = 38;
    const MAX = 278;
    const ost = MAX - Y0 - sum;
    if (ost < (sp.length - 1) * 1.4) continue;
    const prom = ost / Math.max(1, sp.length - 1);
    let y = Y0;
    for (const blk of blocks) {
      for (const ch of blk.chasti) {
        out.push({ ...ch, y: ch.y + y });
      }
      y += blk.h + prom;
    }
    return out;
  }
  throw new Error(`ответы не помещаются: ${nazv}`);
}

const triLista = (sp, nazv, pod) => listy(
  () => voprosyNaList(sp, nazv, pod, 0),
  () => voprosyNaList(sp, nazv, pod, 1),
  () => otvetyNaList(sp, nazv),
);

/** На тематический лист идут первые 12 вопросов темы, последние два оставлены для итоговых вариантов. */
function listTemy(g, tk) {
  const nazv = `${imyaTemy(g, tk)}, ${g} класс`;
  return {
    id: `tema-${tk}`,
    n: `${nazv}: тест`,
    alt: `12 заданий по теме «${imyaTemy(g, tk)}» для ${g} класса с ответами`,
    t: imyaTemy(g, tk),
    listy: triLista(voprosy(g, tk).slice(0, 12), nazv, 'Выбери или запиши верный ответ'),
  };
}

/** Итоговый вариант: по одному вопросу из каждой темы. */
function listItog(g, id, nazv, alt, t, klyuchi, variant) {
  return {
    id,
    n: `${nazv}, ${g} класс`,
    alt,
    t,
    listy: triLista(klyuchi.map((k) => voprosy(g, k).at(-1 - variant)), `${nazv} · ${g} класс`, 'Отметь или запиши ответы'),
  };
}

/** Памятка: одно правило по каждой теме, не длиннее двух строк. */
const GLAVNOE = {
  chelovek: 'Деятельность начинается с осознанной цели. Задатки даны от рождения, а способности развиваются в занятиях.',
  obshchenie: 'Компромисс – уступают обе стороны. Сотрудничество – находят решение, которое полностью устраивает всех.',
  obshchestvo: 'Сфер четыре: экономическая, политическая, социальная и духовная. Они влияют друг на друга.',
  semya: 'Нуклеарная семья – родители и дети. В расширенной вместе живут и другие родственники.',
  kultura: 'Научный вывод можно проверить. Искусство рассказывает о мире через художественные образы.',
  moral: 'Мораль держится на совести и мнении людей, право – на силе государства.',
  ekonomika: 'Ресурсы ограничены, поэтому приходится выбирать. Прибыль = выручка − расходы.',
  rynok: 'Цена выше равновесной – избыток товара, цена ниже равновесной – дефицит.',
  dengi: 'При инфляции цены растут, и на ту же сумму можно купить меньше.',
  bank: 'За вклад банк платит клиенту, за кредит клиент платит банку. Код из СМС не называют никому.',
  byudzhet: 'Дефицит – расходы больше доходов, профицит – доходы больше расходов.',
  nalogi: 'Прямой налог берут с дохода или имущества, косвенный (НДС, акциз) входит в цену товара.',
  gosudarstvo: 'Монархия и республика – формы правления. Федерация и унитарное государство – формы устройства.',
  grazhdan: 'Люди сами объединяются в союзы, фонды и клубы. Органы власти сюда не входят.',
  pravo: 'Высшая сила – у Конституции РФ. Подзаконный акт не может противоречить закону.',
  konstituciya: 'Парламент принимает законы, Правительство их исполняет, правосудие осуществляет только суд.',
  prava: 'Права есть у каждого от рождения, но пользоваться ими нельзя в ущерб правам других.',
  grazhdanskoe: 'Правоспособность – с рождения, полная дееспособность – по общему правилу с 18 лет.',
  semeynoe: 'Купленное в браке на общие доходы – общее. Подарки, наследство и купленное до брака – личное.',
  trudovoe: 'До 16 лет – не более 24 часов в неделю, с 16 до 18 – не более 35. В учебном году – вдвое меньше.',
  otvetstvennost: 'Общий возраст ответственности – 16 лет, за кражу и ряд других преступлений – 14 лет.',
  socgruppy: 'Статус – место человека в обществе, роль – поведение, которого от него ждут.',
  vybory: 'Мажоритарная система – голосуют за кандидата, пропорциональная – за список партии.',
  mirovoe: 'Сальдо = экспорт − импорт. Пошлины и квоты защищают своих производителей.',
};

const pamyatkaTem = (g) => {
  const t = temy(g);
  const out = zagolovok(`Памятка по темам · ${g} класс`, 'Одно важное правило по каждой теме');
  const y = 33;
  const h = (281 - y) / t.length;
  t.forEach(([k, nazv], i) => {
    const yy = y + i * h;
    const pravilo = abzac(GLAVNOE[k], 18, yy + 11.4, 174, 4.4, { shag: 5.3 });
    if (pravilo.chasti.length > 2) throw new Error(`памятка: длинное правило ${k}`);
    out.push(pole(14, yy, 182, h - 1.8, i % 2 ? '#fff' : '#fffdf3', 0.25));
    out.push(levo(`${i + 1}. ${nazv}`, 18, yy + 5.8, 4.8, { zhirno: true, c: OTV }), ...pravilo.chasti);
  });
  return out;
};

const znak = (g) => `<rect x="20" y="16" width="80" height="58" rx="4" fill="#e9effa" stroke="#222" stroke-width="2"/><path d="M36 48 L52 34 L68 42 L84 26" fill="none" stroke="#2a5db0" stroke-width="2.5"/><circle cx="52" cy="34" r="3" fill="#2a5db0"/><circle cx="84" cy="26" r="3" fill="#b30062"/><text x="60" y="66" font-size="11" font-weight="700" text-anchor="middle" fill="#2a5db0">${g} класс</text>`;

function sobratKlass(g) {
  const ts = temy(g);
  const all = ts.map((x) => x[0]);
  const items = [
    ...ts.map(([tk]) => listTemy(g, tk)),
    listItog(g, 'god-1', 'Итоговый тест за год, вариант 1', `итоговый тест по обществознанию за год для ${g} класса, вариант 1`, `За год (${g} кл.), вариант 1`, all, 0),
    listItog(g, 'god-2', 'Итоговый тест за год, вариант 2', `итоговый тест по обществознанию за год для ${g} класса, вариант 2`, `За год (${g} кл.), вариант 2`, all, 1),
    {
      id: 'pamyatka-tem',
      n: `Памятка: главное по темам, ${g} класс`,
      alt: `памятка: по одному правилу к каждой теме обществознания, ${g} класс`,
      t: `Памятка: главное, ${g} класс`,
      listy: listy(() => pamyatkaTem(g)),
    },
  ];
  return nabor(
    `testy-po-obshchestvoznaniyu-${g}-klass`,
    items,
    [0, items.length - 3, items.length - 2, '#2a5db0'],
    ['Обществознание', `${g} класс · тесты`, znak(g)]
  );
}

const n8 = sobratKlass(8);
const n9 = sobratKlass(9);

export const NABORY = {
  obsk898: n8,
  obsk899: n9,
  obsk89: {
    ...n8,
    id: 'obsk89',
    LISTY: [...n8.LISTY, ...n9.LISTY],
  },
};

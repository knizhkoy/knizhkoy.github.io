// Листы А4 для страниц «Тесты по биологии 5, 6 и 7 класс»: лист на тему, две работы за год, памятки. Кегль не мельче 4 мм.
import { imyaTemy, KLASSY, SHEMY, shemaNaList, temy, vernyyTekst, voprosy } from '../../site/js/engine/biok57.js';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { nabor } from './shkola-listy.mjs';

const TIP = { multi: 'Отметь все верные ответы.', order: 'Поставь номера по порядку: 1, 2, 3…', tf: 'Обведи: верно или неверно.' };
/** Цифра не отрывается от слова, тире – от предыдущего слова. */
const nr = (s) => String(s).replace(/(цифр[а-я]+) (\d)/g, '$1\u00a0$2').replace(/ – /g, '\u00a0– ');
const KEGL_MIN = 4, NIZ = 280;
/** Коротким листам – крупнее буквы и просторнее. */
const krupno = (n) => (n < 8 ? 6.6 : 5.2);

/** Один вопрос: части листа и нижняя граница. w – ширина, доступная вопросу (рядом может стоять рисунок). */
function vopros(q, n, y, k, w) {
  const out = [];
  const a = abzac(nr(`${n}. ${q.q}`), 12, y, w, k, { zhirno: true, shag: k * 1.24 });
  out.push(...a.chasti);
  let yy = a.niz + 0.6;
  if (TIP[q.typ]) { out.push(levo(TIP[q.typ], 18, yy, 4, { c: '#555' })); yy += k * 1.24; }
  if (q.typ === 'tf') { out.push(levo('Верно', 18, yy + 0.4, k), levo('Неверно', 50, yy + 0.4, k)); return { out, niz: yy + k * 1.3 }; }
  const v = q.typ === 'order' ? q.items : q.o.map((x, m) => `${'АБВГ'[m]}) ${x}`);
  const otstup = q.typ === 'order' ? 7 : 0;
  const shag = (w - 6) / 2;
  const stolb = v.every((x) => shirina(x, k) + otstup < shag - 3) ? 2 : 1;
  let niz = yy;
  v.forEach((x, m) => {
    if (stolb === 1 && m) yy = niz;
    const xx = 18 + (m % stolb) * shag, y1 = stolb === 2 ? yy + Math.floor(m / 2) * k * 1.4 : yy;
    if (otstup) out.push(pole(xx, y1 - k * 0.86, k * 1.05, k * 1.05, '#fff', 0.3));
    const b = abzac(x, xx + otstup, y1 + 0.2, (stolb === 2 ? shag - 2 : w - 8) - otstup, k, { shag: k * 1.24 });
    out.push(...b.chasti);
    niz = Math.max(niz, b.niz + k * 0.16);
  });
  return { out, niz };
}

const RIS = { x: 126, m: 0.33, vys: 57 };
/** Лист вопросов: рисунки с цифрами – справа, вопросы по ним идут первыми; кегль самый крупный, при котором всё помещается. */
function voprosyNaList(sp, nazv, pod) {
  const shapka = [...zagolovok(nazv, pod), levo('Имя', 12, 34, 4.2), liniya(23, 35, 118, 35), levo('Дата', 126, 34, 4.2), liniya(139, 35, 196, 35)];
  const Y0 = 44;
  const sh = [...new Set(sp.filter((q) => q.shema).map((q) => q.shema))];
  const nizRis = sh.length ? 38 + sh.length * RIS.vys + 5 : 0;
  const risunki = sh.flatMap((id, i) => [...shemaNaList(id, RIS.x, 40 + i * RIS.vys, RIS.m), T(SHEMY[id].name, RIS.x + 36, 40 + i * RIS.vys + 53, 4, { c: '#444' })]);
  for (let k = krupno(sp.length); k >= KEGL_MIN; k = +(k - 0.1).toFixed(1)) {
    for (let prom = sp.length < 8 ? 16 : 12; prom >= 2.4; prom -= 0.4) {
      let y = Y0;
      const out = [...shapka, ...risunki];
      sp.forEach((q, m) => { const r = vopros(q, m + 1, y, k, y < nizRis ? 108 : 184); out.push(...r.out); y = r.niz + prom; });
      if (y - prom - k < NIZ) return out;
    }
  }
  return null;
}

function otvetyNaList(sp, nazv) {
  for (let k = krupno(sp.length); k >= KEGL_MIN; k = +(k - 0.1).toFixed(1)) {
    for (let prom = sp.length < 8 ? 14 : 8; prom >= 1.6; prom -= 0.4) {
      const out = zagolovok(`${nazv}: ответы`, 'Проверь себя и разбери, где были ошибки');
      let y = 38;
      sp.forEach((q, i) => {
        const a = abzac(nr(`${i + 1}. ${vernyyTekst(q)}`), 12, y, 184, k, { zhirno: true, c: OTV, shag: k * 1.24 });
        const b = abzac(nr(q.e), 18, a.niz + 0.4, 178, Math.max(4, k * 0.95), { shag: k * 1.2 });
        out.push(...a.chasti, ...b.chasti);
        y = b.niz + prom;
      });
      if (y - prom - k < NIZ) return out;
    }
  }
  return null;
}

/** Лист вопросов и лист ответов; если задания не помещаются крупно, последнее задание без рисунка убирается. */
function pechat(sp, nazv, pod) {
  let s = sp.slice();
  while (!voprosyNaList(s, nazv, pod) || !otvetyNaList(s, nazv)) {
    const i = s.findLastIndex((q) => q.typ === 'one' && !q.shema);
    if (i < 0 || s.length < 8) throw new Error(`не помещается: ${nazv}`);
    s = s.filter((_, m) => m !== i);
  }
  return { skolko: s.length, listy: listy(() => voprosyNaList(s, nazv, pod), () => otvetyNaList(s, nazv)) };
}

/** Делим вопросы темы: на лист темы – 7 с одним ответом, 1 с несколькими, порядок и «верно – неверно»; остаток идёт в работы за год. */
function razdelit(g, tk) {
  const v = voprosy(g, tk), po = (t) => v.filter((q) => q.typ === t);
  const one = [...po('one').filter((q) => q.shema), ...po('one').filter((q) => !q.shema)], multi = po('multi');
  const tf = po('tf').sort((a, b) => !!b.shema - !!a.shema);
  const list = [...one.slice(0, 7), multi[0], ...po('order'), tf[0]];
  return { list: [...list.filter((q) => q.shema), ...list.filter((q) => !q.shema)], one: one.slice(7), multi: multi.slice(1), tf: tf.slice(1) };
}

function listTemy(g, tk) {
  const nazv = `${imyaTemy(g, tk)}, ${g} класс`;
  const p = pechat(razdelit(g, tk).list, nazv, 'Обведи букву верного ответа');
  return { id: `tema-${tk}`, n: `${nazv}: тест`, alt: `${p.skolko} заданий по теме «${imyaTemy(g, tk)}» для ${g} класса с ответами`, t: imyaTemy(g, tk), listy: p.listy };
}

/** Темы работы за год: вариант 2 обязательно берёт темы, которые не попали в вариант 1. */
function temyGoda(g, variant) {
  const all = temy(g).map((x) => x[0]), T1 = Array.from({ length: 10 }, (_, i) => (all.length >= 10 ? Math.floor((i * all.length) / 10) : i % all.length));
  if (variant === 1) return T1.map((i) => all[i]);
  if (all.length < 10) return [...all.map((_, i) => i), 4].map((i) => all[i]);
  const net = all.map((_, i) => i).filter((i) => !T1.includes(i)), est = T1.filter((_, i) => i < 10 - net.length);
  return [...net, ...est].sort((a, b) => a - b).map((i) => all[i]);
}
/** Вопросы за год не повторяют листы тем и друг друга: в варианте 1 и 2 у одной темы разные виды заданий. */
function zaGod(g, variant) {
  const vzyato = {};
  return temyGoda(g, variant).map((tk) => {
    const i = temy(g).findIndex((x) => x[0] === tk), r = razdelit(g, tk);
    const drugoy = i % 4 < 2 ? [r.multi[0], r.one[1]] : [r.tf[0], r.one[1]];
    const ochered = variant === 1 ? (i % 2 ? [drugoy[0], r.one[0]] : [r.one[0], r.tf[0]]) : (i % 2 ? [r.one[1], r.tf[0]] : [drugoy[0], r.one[1]]);
    const m = vzyato[tk] = (vzyato[tk] ?? -1) + 1;
    return ochered[m];
  });
}
function listItog(g, variant) {
  const nazv = `Итоговый тест за год, вариант ${variant}`;
  const p = pechat(zaGod(g, variant), `${nazv} · ${g} класс`, 'Итоговая работа: отметь или запиши ответы');
  return { id: `god-${variant}`, n: `${nazv}, ${g} класс`, alt: `итоговый тест за год по биологии для ${g} класса, вариант ${variant}`, t: `За год, вариант ${variant}`, listy: p.listy };
}

const KRATKO = {
  5: ['Ботаника изучает растения, зоология – животных, микология – грибы, экология – связи организмов со средой.',
    'Наблюдение – без вмешательства, эксперимент – с изменением условий. Увеличение микроскопа: окуляр умножить на объектив.',
    'Клеточное строение, питание, дыхание, выделение, рост, развитие, размножение, раздражимость.',
    'У всех клеток есть мембрана и цитоплазма. У растительной клетки ещё клеточная стенка, пластиды и крупная вакуоль.',
    'Бактерии, грибы, растения, животные. Вирусы – неклеточная форма жизни.',
    'Водная, наземно-воздушная, почвенная и организменная.',
    'Форма тела, окраска, листопад и спячка помогают выжить в своей среде.',
    'Производители – растения, потребители – животные, разрушители – грибы и бактерии. Цепь питания начинается с растения.',
    'Редкие виды записывают в Красную книгу и охраняют в заповедниках. Мусор уносим с собой, первоцветы не рвём.'],
  7: ['Тело – слоевище без органов. Бывают зелёные, бурые и красные.',
    'Стебель и листья есть, корней нет – их заменяют ризоиды. Размножаются спорами, сфагнум образует торф.',
    'Есть корни, стебель и листья. Размножаются спорами, древние формы дали каменный уголь.',
    'Семена лежат открыто на чешуях шишек. Цветков и плодов нет, опыляет ветер.',
    'Есть цветок и плод. Двудольные – две семядоли, однодольные – одна.',
    'Крестоцветные, розоцветные, бобовые, паслёновые, сложноцветные, лилейные, злаки.',
    'Водоросли, риниофиты, споровые, голосеменные, цветковые – в таком порядке они появились.',
    'Культурные растения вывел человек. Леса берегут почву и воздух.',
    'Хлорофилла нет, в клеточной стенке хитин, запас – гликоген. Тело – грибница.',
    'Гриб и водоросль живут вместе. Растут медленно, не выносят грязного воздуха.',
    'Клетка без оформленного ядра. Делятся надвое, спора помогает пережить плохие условия.'],
};
const pamyatkaTem = (g) => {
  const ts = temy(g), y0 = 34, h = (NIZ - y0) / ts.length;
  const out = zagolovok(`Памятка по темам · ${g} класс`, 'Главное из каждой темы за год');
  ts.forEach(([, nazv], i) => {
    const yy = y0 + i * h, a = abzac(nr(KRATKO[g][i]), 16, yy + 12.3, 176, 4.3, { shag: 5.2 });
    out.push(pole(12, yy, 186, h - 2, i % 2 ? '#fff' : '#fffdf3', 0.25), levo(`${i + 1}. ${nazv}`, 16, yy + 6.4, 4.8, { zhirno: true, c: OTV }), ...a.chasti);
  });
  return out;
};

const listTerminov5 = () => {
  const rows = [
    ['Термин', 'Короткое определение'],
    ['Ботаника', 'Наука о растениях'],
    ['Зоология', 'Наука о животных'],
    ['Микология', 'Наука о грибах'],
    ['Экология', 'Наука о связях организмов со средой'],
    ['Цитология', 'Наука о строении и работе клетки'],
    ['Клетка', 'Основная единица строения живого'],
    ['Ядро', 'Хранит наследственную информацию клетки'],
    ['Хлоропласт', 'Зелёная пластида, где идёт фотосинтез'],
    ['Вакуоль', 'Полость клетки с клеточным соком'],
    ['Мембрана', 'Тонкая оболочка клетки'],
    ['Раздражимость', 'Ответ организма на воздействия среды'],
    ['Цепь питания', 'Ряд организмов, связанных едой'],
    ['Заповедник', 'Строго охраняемая территория природы'],
  ];
  const tb = tablica(12, 36, [48, 132], 16.5, rows, { shapka: 11, size: 4.3, shs: 4.3, levyy: [0, 1] });
  return [...zagolovok('Основные термины · 5 класс', 'Выучи главные понятия курса'), ...tb.chasti, levo('Закрой правый столбец листом и проверь себя.', 12, tb.niz + 9, 4.2, { c: '#444' })];
};

const tablicaSemeystv7 = () => {
  const rows = [
    ['Семейство', 'Цветок и плод', 'Примеры'],
    ['Крестоцветные (дв.)', '4 лепестка крестом, стручок', 'капуста, редис, редька'],
    ['Розоцветные (дв.)', '5 лепестков; костянка, яблоко', 'яблоня, вишня, малина'],
    ['Бобовые (дв.)', 'Парус, вёсла, лодочка; боб', 'горох, фасоль, клевер'],
    ['Паслёновые (дв.)', 'Лепестки срослись; ягода', 'картофель, томат, баклажан'],
    ['Сложноцветные (дв.)', 'Корзинка; семянка', 'ромашка, одуванчик, василёк'],
    ['Лилейные (одн.)', '6 листочков; коробочка', 'тюльпан, лилия, рябчик'],
    ['Злаки (одн.)', 'Сложный колос, метёлка; зерновка', 'пшеница, рожь, овёс'],
  ];
  const tb = tablica(12, 36, [52, 70, 64], 25, rows, { shapka: 13, size: 4.4, shs: 4.4, levyy: [0, 1, 2] });
  return [...zagolovok('Семейства цветковых · 7 класс', 'Таблица для повторения перед контрольной'), ...tb.chasti,
    levo('дв. – двудольные, одн. – однодольные.', 12, tb.niz + 9, 4.4, { c: '#444' }),
    levo('Запомни: у двудольных обычно 4 или 5 частей цветка, у однодольных – 3 или 6.', 12, tb.niz + 17, 4.4, { c: '#444' }),
    levo('Закрой два столбца справа листом бумаги и проверь себя.', 12, tb.niz + 25, 4.4, { c: '#444' })];
};

const znak = (g) => `<rect x="20" y="16" width="80" height="58" fill="#dff3e4" stroke="#222" stroke-width="2"/><circle cx="60" cy="39" r="14" fill="#ffe27a" stroke="#222" stroke-width="1.5"/><path d="M48 39 Q60 28 72 39" fill="none" stroke="#1d7a37" stroke-width="2"/><text x="60" y="66" font-size="11" font-weight="700" text-anchor="middle" fill="#1d7a37">${g} класс</text>`;

function sobratKlass(g) {
  const ts = temy(g);

  const items = [
    ...ts.map(([tk]) => listTemy(g, tk)),
    listItog(g, 1),
    listItog(g, 2),
  ];

  if (g === 5) {
    items.push({
      id: 'pamyatka-tem',
      n: 'Памятка по темам, 5 класс',
      alt: 'памятка со всеми темами биологии для 5 класса',
      t: 'Памятка: темы года',
      listy: listy(() => pamyatkaTem(5)),
    });
    items.push({
      id: 'terminy',
      n: 'Таблица терминов, 5 класс',
      alt: 'основные биологические термины 5 класса с определениями',
      t: 'Термины 5 класса',
      listy: listy(listTerminov5),
    });
    const zanyato = new Set([...zaGod(5, 1), ...zaGod(5, 2)]);
    const mini = pechat([0, 2, 4, 5, 6, 7].map((i, m) => { const r = razdelit(5, ts[i][0]); return (m % 2 ? [...r.one, ...r.multi, ...r.tf] : [...r.multi, ...r.tf, ...r.one]).find((q) => !zanyato.has(q)); }), 'Быстрая проверка · 5 класс', 'Ответь на шесть вопросов без подсказок');
    items.push({
      id: 'bystraya-proverka',
      n: 'Быстрая проверка, 5 класс',
      alt: 'шесть коротких вопросов по биологии для 5 класса и ответы',
      t: 'Быстрая проверка',
      listy: mini.listy,
    });
  }

  if (g === 7) {
    items.push({
      id: 'pamyatka-tem',
      n: 'Памятка по темам, 7 класс',
      alt: 'памятка со всеми темами биологии для 7 класса',
      t: 'Памятка: темы года',
      listy: listy(() => pamyatkaTem(7)),
    });
    items.push({
      id: 'semeystva-tab',
      n: 'Таблица семейств цветковых, 7 класс',
      alt: 'сравнительная таблица семи семейств цветковых растений',
      t: 'Таблица семейств',
      listy: listy(tablicaSemeystv7),
    });
  }

  return nabor(
    `testy-po-biologii-${g}-klass`,
    items,
    [0, items.length - 3, items.length - 2, '#1d7a37'],
    ['Биология', `${g} класс · тесты`, znak(g)]
  );
}

export const NABORY = Object.fromEntries(KLASSY.map((g) => [`biok57${g}`, sobratKlass(g)]));

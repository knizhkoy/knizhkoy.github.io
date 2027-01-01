// Наборы листов А4 для страниц «Сочинения, 8 и 9 класс»: по 16 листов на класс.
import { abzac, levo, liniya, listy, OTV, pole, razbit, T } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import {
  BANK_SLOV,
  KLASSY,
  OBRAZCY,
  podschetSlov,
  slovTekst,
  TEMY,
  vidNazvanie,
} from '../../site/js/engine/soch89.js';

const X0 = 14;
const X1 = 196;
const W = X1 - X0;
const W_Q = 172;

/** Заголовок листа: длинное название уменьшается и при нужде делится на две строки. */
const zag = (t, pod) => {
  let size = 6.8;
  while (size > 5.0 && razbit(t, 170, size).length > 1) size -= 0.2;
  const st = razbit(t, 170, size);
  return [
    ...st.map((s, i) => T(s, 105, (st.length > 1 ? 14.5 : 18) + i * 6, size)),
    T(pod, 105, 26, 4.4, { c: '#444' }),
  ];
};

const shapka = (t, pod) => [
  ...zag(t, pod),
  levo('Имя', X0, 34, 4.5),
  liniya(25, 35, 122, 35),
  levo('Дата', 130, 34, 4.5),
  liniya(143, 35, X1, 35),
];

const razdel = (t, y) => levo(t, X0, y, 4.8, { zhirno: true, c: OTV });

function lineyki(out, y, konec = 260, shag = 10) {
  for (; y <= konec; y += shag) out.push(liniya(X0, y, X1, y, 0.25, '#888'));
}

function niz(out, sovet) {
  out.push(levo(sovet, X0, 269, 4.4, { c: '#444' }));
  out.push(
    levo('Слов в тексте', X0, 278, 4.4),
    liniya(46, 279, 74, 279),
    levo('Проверил(а)', 114, 278, 4.4),
    liniya(142, 279, X1, 279),
  );
}

/** План темы, опорные слова, начало с концом и линейки. */
const listTemy = (t) => () => {
  const out = shapka(t.t, `Сочинение, ${t.k} класс · ${vidNazvanie(t.vid, t.k).toLowerCase()}`);
  let y = 43;
  out.push(razdel('План и вопросы', y));
  y += 6.2;
  t.plan.forEach(([p, v], i) => {
    const a = abzac(`${i + 1}. ${p}. ${v}`, X0 + 2, y, W_Q, 4.5, { shag: 5.7 });
    out.push(...a.chasti);
    y = a.niz + 1.2;
  });
  y += 2;
  out.push(razdel('Опорные слова', y));
  const sl = abzac(t.slova.join(', '), X0 + 2, y + 6.2, W_Q, 4.5, { shag: 5.7 });
  out.push(...sl.chasti);
  y = sl.niz + 2.5;
  const n = abzac(`Можно начать так: ${t.nach[0]}`, X0 + 4, y + 4.5, W_Q - 8, 4.4, { shag: 5.6 });
  const k = abzac(`А закончить так: ${t.kon[0]}`, X0 + 4, n.niz + 1.2, W_Q - 8, 4.4, { shag: 5.6 });
  const bh = k.niz - y + 1.8;
  out.push(pole(X0, y - 0.8, W, bh, '#fffdf3', 0.3), ...n.chasti, ...k.chasti);
  y = y - 0.8 + bh + 7.5;
  out.push(razdel('Твоё сочинение', y));
  lineyki(out, y + 9.5);
  niz(out, 'Проверь: есть вступление, основная часть, вывод и нет повторов.');
  return out;
};

/** Пустой бланк плана сочинения. */
const listBlankPlan = (g) => () => {
  const out = shapka(`Бланк плана сочинения, ${g} класс`, 'Запиши тему, тезис, аргументы и вывод перед черновиком');
  let y = 44;
  out.push(razdel('1. Тема и главный вопрос', y));
  lineyki(out, y + 9, y + 19, 10);
  y += 28;
  out.push(razdel('2. Вступление и тезис (твой прямой ответ)', y));
  lineyki(out, y + 9, y + 29, 10);
  y += 38;
  out.push(razdel('3. Основная часть: два или три аргумента', y));
  lineyki(out, y + 9, y + 69, 10);
  y += 78;
  out.push(razdel('4. Опорные слова и точные цитаты', y));
  lineyki(out, y + 9, y + 29, 10);
  y += 38;
  out.push(razdel('5. Вывод (итог другими словами)', y));
  lineyki(out, y + 9, y + 29, 10);
  niz(out, 'Не переписывай условие темы слово в слово: добавь свою мысль.');
  return out;
};

/** Банк слов и связок для сочинения. */
const listBankSlov = (g) => () => {
  const out = zag(`Банк слов и связок, ${g} класс`, 'Подбери точные слова, чтобы избежать повторов в черновике');
  const bloki = BANK_SLOV[g];
  let y = 36;
  bloki.forEach(([nazv, slova], i) => {
    const a = abzac(slova, X0 + 4, y + 12, W_Q - 4, 4.5, { shag: 5.8 });
    const h = Math.max(28, a.niz - y + 4);
    out.push(
      pole(X0, y, W, h, i % 2 === 0 ? '#fffdf3' : '#f7f9ff', 0.3),
      levo(`${i + 1}. ${nazv}`, X0 + 4, y + 6.5, 4.8, { zhirno: true, c: OTV }),
      ...a.chasti,
    );
    y += h + 5.5;
  });
  y += 3;
  out.push(razdel('Мои слова к этой теме', y));
  lineyki(out, y + 10, 279, 10);
  return out;
};

/** Образцы сочинений: по 2 коротких текста на лист (3 листа = 6 образцов). */
const listObrazcy = (g, ot) => () => {
  const para = OBRAZCY.filter((x) => x.k === g && x.korotkiy).slice(ot, ot + 2);
  for (let k = 5.0; k >= 4.2; k -= 0.1) {
    const ch = [];
    let y = 36;
    for (const o of para) {
      const txt = o.korotkiy;
      const tit = razbit(o.t, W_Q, k + 0.3, true);
      ch.push(...tit.map((s, idx) => levo(s, X0, y + idx * (k + 1.2), k + 0.3, { zhirno: true, c: OTV })));
      const podY = y + tit.length * (k + 1.2) + 0.5;
      ch.push(levo(`Сочинение ${vidNazvanie(o.vid, g).toLowerCase()}, ${slovTekst(podschetSlov(txt))}`, X0, podY, 4.2, { c: '#555' }));
      let niz1 = podY + 7;
      for (const s of txt.split('\n')) {
        const a = abzac(s, X0, niz1, W_Q, k, { shag: k * 1.28 });
        ch.push(...a.chasti);
        niz1 = a.niz + 1.2;
      }
      const u = abzac(`Что удачно. ${o.udachnoKor}`, X0, niz1 + 0.6, W_Q, 4.2, { shag: 5.2, c: OTV });
      ch.push(...u.chasti);
      y = u.niz + 7.5;
    }
    if (y - 3 <= 278) {
      return [...zag(`Образцы сочинений, ${g} класс`, 'Посмотри, как построен каждый абзац, и напиши по-своему'), ...ch];
    }
  }
  throw new Error(`образцы ${g} класс не помещаются (ot=${ot})`);
};

const UPRAZHNENIYA = {
  8: [
    ['Докажи одним эпизодом: «Городничий обманул сам себя».', 'Хлестаков честно говорит, что у него нет денег, а городничий решает, что тот хитрит. Его подвёл собственный страх.'],
    ['Почему Гринёв на следствии не называет имени Маши? Ответь одним-двумя предложениями.', 'Он не хочет, чтобы Машу вызывали на допросы. Уберечь её для него важнее, чем оправдаться самому.'],
    ['Убери повторы: «Мцыри убежал из монастыря. Мцыри мечтал о горах. Мцыри встретил в лесу барса».', 'Мцыри убежал из монастыря, потому что мечтал о родных горах. Ночью в лесу юноша встретил барса.'],
    ['Преврати пересказ в анализ: «Башмачкин копил на шинель и по вечерам не пил чаю».', 'Башмачкин отказывает себе даже в чае: мечта о шинели наполняет его жизнь и делает его твёрже.'],
    ['Соедини мысли в одно предложение: «На балу полковник ласков и весел. Утром он следит, как наказывают солдата».', 'На балу полковник ласков и весел, а утром тот же человек спокойно следит, как наказывают солдата.'],
  ],
  9: [
    ['Докажи одним-двумя предложениями: «Игорь проиграл не потому, что был трусом».', 'Он не повернул назад даже после затмения и бился до конца. Погубило войско то, что князь пошёл в степь почти один.'],
    ['Почему Татьяна отказывает Онегину, хотя любит его?', 'Она дала слово мужу и не хочет строить своё счастье на чужом несчастье.'],
    ['Убери повторы: «Печорин умён. Печорин скучает. О своей скуке Печорин пишет в журнале».', 'Печорин умён, но скучает и сам признаётся в этом в журнале.'],
    ['Преврати пересказ в анализ: «Хлеб у Плюшкина гниёт в амбарах, а он подбирает на дороге старую подошву».', 'Плюшкин бережёт мусор и губит настоящее богатство: скупость лишила его здравого смысла.'],
    ['Назови жанр каждого произведения: «Горе от ума», «Евгений Онегин», «Мёртвые души».', 'Комедия в стихах, роман в стихах, поэма.'],
  ],
};

/** Упражнения: тезис, повторы, анализ (+ лист ответов). */
const listUprazhneniya = (g) => (otv) => {
  const zad = UPRAZHNENIYA[g];
  const out = otv
    ? zag(`Упражнения, ${g} класс: ответы`, 'Это примерные ответы, твои могут звучать иначе')
    : shapka(`Упражнения к сочинению, ${g} класс`, g === 8 ? 'Доказательство, повторы, анализ, связь мыслей' : 'Доказательство, повторы, анализ, жанры');
  let y = 45;
  const voprosyVys = zad.reduce((s, [q]) => s + razbit(`0. ${q}`, W_Q, 4.6).length * 6.0, 0);
  const mesto = (254 - 45 - voprosyVys) / zad.length;
  zad.forEach(([q, o], i) => {
    const a = abzac(`${i + 1}. ${q}`, X0, y, W_Q, 4.6, { shag: 6.0 });
    out.push(...a.chasti);
    if (otv) {
      const b = abzac(o, X0 + 6, a.niz + 1.5, W_Q - 6, 4.5, { zhirno: true, c: OTV, shag: 5.9 });
      out.push(...b.chasti);
      y = b.niz + 11;
    } else {
      const n = Math.min(3, Math.floor((mesto - 4) / 9));
      for (let j = 0; j < n; j += 1) out.push(liniya(X0 + 6, a.niz + 4 + j * 9, X1, a.niz + 4 + j * 9, 0.25, '#888'));
      y = a.niz + mesto;
    }
  });
  if (!otv) {
    out.push(pole(X0, 261, W, 12, '#fffdf3', 0.3));
    out.push(...abzac('Подсказка: опирайся на конкретную деталь или сцену, а не на общий пересказ.', X0 + 4, 268.5, W_Q - 4, 4.4, { shag: 5.6, c: '#333' }).chasti);
  } else if (y < 246) {
    out.push(pole(X0, y, W, 18, '#fffdf3', 0.3));
    out.push(...abzac('Сравни мысль, а не слова. Если твой ответ звучит иначе, проверь, что он отвечает на вопрос и в нём нет повторов.', X0 + 4, y + 7.2, W_Q - 4, 4.4, { shag: 5.6, c: '#333' }).chasti);
  }
  return out;
};

/** Памятка «Проверь перед сдачей». */
const listPamyatka = (g) => () => {
  const punkty = [
    ['Ответ на тему', 'Каждый абзац отвечает на вопрос из заголовка. Всё лишнее вычеркни.'],
    ['Композиция', 'Есть вступление, 2–3 абзаца основной части и вывод. Каждый абзац с красной строки.'],
    ['Анализ, а не пересказ', 'После каждого эпизода сказано, что он говорит о герое или о мысли автора.'],
    ['Точность имён и дат', g === 8 ? 'Сверь фамилии: Сквозник-Дмухановский, Ляпкин-Тяпкин, Земляника, Хлопов, Башмачкин.' : 'Сверь имена и жанры: Максим Максимыч, Грушницкий, Собакевич; роман в стихах, поэма.'],
    ['Цитаты без искажений', 'Не помнишь строку точно – передай мысль своими словами, без кавычек.'],
    ['Повторы слов', 'Если одно слово стоит в соседних предложениях, замени его или убери.'],
    ['Знаки препинания', 'Проверь запятые в сложных предложениях, при оборотах и вводных словах.'],
    ['Чтение вслух', 'Перечитай черновик вслух: слишком длинные фразы раздели на две ясные.'],
  ];
  const out = zag(`Проверь перед сдачей, ${g} класс`, 'Ставь галочку, когда проверишь каждый пункт');
  const shag = 228 / punkty.length;
  punkty.forEach(([z, t], i) => {
    const y = 44 + i * shag;
    out.push(
      pole(X0, y - 5.2, 7.5, 7.5, '#fff', 0.45),
      levo(`${i + 1}. ${z}`, X0 + 12, y, 5.2, { zhirno: true, c: OTV }),
      ...abzac(t, X0 + 12, y + 7.5, W_Q - 12, 4.6, { shag: 5.8 }).chasti,
    );
  });
  return out;
};

/** Лист для чистовика. */
const listChistovik = (g) => () => {
  const out = shapka(`Чистовик сочинения, ${g} класс`, 'Перепиши проверенный черновик аккуратно и без помарок');
  out.push(levo('Тема', X0, 46, 4.6, { zhirno: true }), liniya(30, 47, X1, 47, 0.35, '#222'));
  lineyki(out, 60, 260, 10);
  niz(out, 'Перечитай чистовик вслух и проверь кавычки, тире и точки.');
  return out;
};

// По 10 планов на класс
const PLANY = {
  8: [
    ['8-01', 'hlestakov'], ['8-02', 'gorodnichiy'], ['8-03', 'strah-revizor'], ['8-04', 'nemaya-scena'],
    ['8-06', 'grinev'], ['8-07', 'masha-mironova'], ['8-08', 'pugachev'], ['8-09', 'chest-epigraf'],
    ['8-10', 'mcyri-svoboda'], ['8-12', 'shinel-bashmachkin'],
  ],
  9: [
    ['9-01', 'slovo-edinenie'], ['9-02', 'yaroslavna'], ['9-03', 'chackiy-konflikt'], ['9-04', 'molchalin'],
    ['9-07', 'onegin-evolyuciya'], ['9-08', 'tatyana-larina'], ['9-11', 'pechorin'], ['9-12', 'kompoziciya-geroy'],
    ['9-14', 'chichikov'], ['9-15', 'pomeshchiki'],
  ],
};

const vnutr = (s) => s.replace(/«/g, '„').replace(/»/g, '“');

function sobrat(g) {
  const spisok = [
    ...PLANY[g].map(([id, slug]) => {
      const t = TEMY.find((x) => x.id === id);
      return {
        id: `plan-${slug}`,
        n: `Сочинение «${vnutr(t.t)}», ${g} класс: план`,
        alt: `план сочинения «${vnutr(t.t)}» с опорными словами и линейками, ${g} класс`,
        t: t.t,
        listy: listy(listTemy(t)),
      };
    }),
    {
      id: 'blank-plan',
      n: `Бланк плана сочинения, ${g} класс`,
      alt: `пустой бланк для тезиса, аргументов, цитат и вывода, ${g} класс`,
      t: 'Бланк плана',
      listy: listy(listBlankPlan(g)),
    },
    {
      id: 'bank-slov',
      n: `Банк слов и связок, ${g} класс`,
      alt: `точные слова, связки и термины для сочинений ${g} класса`,
      t: 'Банк слов и связок',
      listy: listy(listBankSlov(g)),
    },
    {
      id: 'obrazcy',
      n: `Образцы сочинений, ${g} класс`,
      alt: `шесть образцов сочинений с разбором для ${g} класса`,
      t: 'Шесть образцов',
      listy: listy(listObrazcy(g, 0), listObrazcy(g, 2), listObrazcy(g, 4)),
    },
    {
      id: 'uprazhneniya',
      n: `Упражнения к сочинению, ${g} класс`,
      alt: `тезис, повторы, анализ и лист ответов, ${g} класс`,
      t: 'Упражнения с ответами',
      listy: dva(listUprazhneniya(g)),
    },
    {
      id: 'pamyatka',
      n: `Памятка: проверь перед сдачей, ${g} класс`,
      alt: `чек-лист проверки черновика перед чистовиком, ${g} класс`,
      t: 'Проверка перед сдачей',
      listy: listy(listPamyatka(g)),
    },
    {
      id: 'chistovik',
      n: `Лист для чистовика, ${g} класс`,
      alt: `чистовик в линейку с местом для имени, даты и темы, ${g} класс`,
      t: 'Чистовик в линейку',
      listy: listy(listChistovik(g)),
    },
  ];
  const znak = '<path d="M26 18h68v54H26z" fill="#fff3c9" stroke="#222" stroke-width="1.4"/><path d="M34 30H86M34 40H86M34 50H86" stroke="#222" stroke-width="1"/><path d="M34 60H66" stroke="#b30062" stroke-width="1.6"/>';
  return nabor(`sochineniya-${g}-klass`, spisok, [0, 12, 15, '#2a5db0'], ['Сочинения', `${g} класс · планы`, znak]);
}

export const NABORY = Object.fromEntries(KLASSY.map((g) => [`soch89${g}`, sobrat(g)]));

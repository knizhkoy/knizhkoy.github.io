// Движок страницы «Богатства, отданные людям»: рассказ для класса, рассказ о знакомом, листы А4 и поиск по 36 людям.
import { shirina } from './shirina.js';
import { KATEGORII, KUSOCHKI, LYUDI, VIKTORINA, VOPROSY_KLASS, ZN_FRAYZY, ZN_OBRAZCY, ZN_ROLI } from './bogat-slova.js';

export { KATEGORII, KUSOCHKI, LYUDI, VIKTORINA, VOPROSY_KLASS, ZN_FRAYZY, ZN_OBRAZCY, ZN_ROLI };

export const C = {
  temnyy: '#222222',
  seryy: '#555555',
  svetlyy: '#888888',
  akcent: '#b30062',
  zheltyy: '#fff3c9',
  shapka: '#ffe27a',
  ramka: '#333333',
  liniya: '#b5b5b5',
};

export const bezDlinnogoTire = (s) => String(s ?? '').replace(/\u2014/g, '–');
export const najtiCheloveka = (id) => LYUDI.find((x) => x.id === id) ?? LYUDI[0];
export const vozrast = (p) => p.smert - p.rozhdenie;
export const kategoriyaNazv = (kod) => KATEGORII.find(([k]) => k === kod)?.[1] ?? kod;

export function filtrLyudey(kat = 'vse', poisk = '') {
  const q = String(poisk ?? '').trim().toLowerCase().replace(/ё/g, 'е');
  return LYUDI.filter((p) => {
    if (kat && kat !== 'vse' && p.kat !== kat) return false;
    if (!q) return true;
    const text = `${p.imya} ${p.kem} ${p.dlyaLyudey} ${p.sluchay}`.toLowerCase().replace(/ё/g, 'е');
    return text.includes(q);
  });
}

const slovoRod = (rod, m, f) => (rod === 'f' ? f : m);
const pervoeSlovo = (s) => String(s ?? '').trim();

/** Подбор готового текста для выступления в классе: 5, 8 или 12 предложений + варианты замены для каждой строки. */
export function sobratRasskaz(d = {}, dlina = 8) {
  const p = najtiCheloveka(d.chelovekId);
  const uchenik = pervoeSlovo(d.uchenik) || 'Коля';
  const klass = pervoeSlovo(d.klass) || '3 «А»';
  const r = d.uchenikRod === 'f' ? 'f' : 'm';
  const vybral = slovoRod(r, 'выбрал', 'выбрала');
  const uznal = slovoRod(r, 'узнал', 'узнала');
  const ponyal = slovoRod(r, 'понял', 'поняла');
  const zhil = slovoRod(p.rod, 'жил', 'жила');
  const ego = slovoRod(p.rod, 'его', 'её');
  const on = slovoRod(p.rod, 'Он', 'Она');
  const sluchay = /^(в детстве в её|вход в его)/.test(p.sluchay) ? p.sluchay : `${on.toLowerCase()} ${p.sluchay}`;

  const n = Number(dlina) === 5 ? 5 : Number(dlina) === 12 ? 12 : 8;
  const bazovye = [
    {
      t: bezDlinnogoTire(`Меня зовут ${uchenik}, я учусь в ${klass} классе.`),
      v: [
        `Меня зовут ${uchenik}, я учусь в ${klass} классе.`,
        `Я ${uchenik} из ${klass} класса, и сегодня я расскажу о важном проекте.`,
        `Привет! Я ${uchenik}, ученик ${klass} класса.`.replace('ученик', slovoRod(r, 'ученик', 'ученица')),
      ],
    },
    {
      t: bezDlinnogoTire(`Для проекта «Богатства, отданные людям» я ${vybral} такого человека: ${p.imya}.`),
      v: [
        `Для проекта «Богатства, отданные людям» я ${vybral} такого человека: ${p.imya}.`,
        `Тема моего проекта – добрые дела, поэтому я расскажу о замечательном человеке: ${p.imya}.`,
        `Сегодня мой герой – ${p.imya}.`,
      ],
    },
    {
      t: bezDlinnogoTire(`${p.kratko} ${zhil} с ${p.rozhdenie} по ${p.smert} год.`),
      v: [
        `${p.kratko} ${zhil} с ${p.rozhdenie} по ${p.smert} год.`,
        `Годы жизни этого человека: ${p.rozhdenie}–${p.smert}.`,
        `Это ${p.kem}, ${slovoRod(p.rod, 'который жил', 'которая жила')} в ${p.rozhdenie}–${p.smert} годах.`,
      ],
    },
    {
      t: bezDlinnogoTire(`Главное дело для людей: ${on.toLowerCase()} ${p.dlyaLyudey}.`),
      v: [
        `Главное дело для людей: ${on.toLowerCase()} ${p.dlyaLyudey}.`,
        `Люди помнят ${ego}, потому что ${on.toLowerCase()} ${p.dlyaLyudey}.`,
        `${p.kratko} много трудился: ${on.toLowerCase()} ${p.dlyaLyudey}.`.replace('трудился', slovoRod(p.rod, 'трудился', 'трудилась')),
      ],
    },
    {
      t: bezDlinnogoTire(`Чему можно научиться у этого человека: ${p.urok.toLowerCase()}`),
      v: [
        `Чему можно научиться у этого человека: ${p.urok.toLowerCase()}`,
        `Мне кажется, главный урок такой: ${p.urok.toLowerCase()}`,
        `Я ${ponyal}, как важно ${p.urok.toLowerCase()}`,
      ],
    },
    {
      t: bezDlinnogoTire(`${on} – ${p.kem}.`),
      v: [
        `${on} – ${p.kem}.`,
        `По профессии это ${p.kem}.`,
        `Люди знают ${ego} как замечательного человека: ${p.kem}.`,
      ],
    },
    {
      t: bezDlinnogoTire(`Мне особенно запомнился случай: ${sluchay}.`),
      v: [
        `Мне особенно запомнился случай: ${sluchay}.`,
        `Вот яркий пример из жизни: ${sluchay}.`,
        `Я ${uznal} удивительный факт: ${sluchay}.`,
      ],
    },
    {
      t: bezDlinnogoTire(`Рассказ и рисунок я ${slovoRod(r, 'разместил', 'разместила')} на двух листах проекта.`),
      v: [
        `Рассказ и рисунок я ${slovoRod(r, 'разместил', 'разместила')} на двух листах проекта.`,
        `Все главные факты и даты я записал на листе проекта.`.replace('записал', slovoRod(r, 'записал', 'записала')),
        `Я проверил годы жизни по двум надёжным источникам.`.replace('проверил', slovoRod(r, 'проверил', 'проверила')),
      ],
    },
    {
      t: bezDlinnogoTire(p.rasskaz[2] || `Этот человек не жалел сил ради пользы других.`),
      v: [
        p.rasskaz[2] || `Этот человек не жалел сил ради пользы других.`,
        `Своим трудом ${on.toLowerCase()} помог очень многим людям.`.replace('помог', slovoRod(p.rod, 'помог', 'помогла')),
        `Такой труд остаётся важным даже через много лет.`,
      ],
    },
    {
      t: bezDlinnogoTire(p.rasskaz[3] || `Каждый день требовал терпения и внимания.`),
      v: [
        p.rasskaz[3] || `Каждый день требовал терпения и внимания.`,
        `Работа была непростой, но приносила настоящую пользу.`,
        `Рядом с такими людьми хочется становиться лучше.`,
      ],
    },
    {
      t: bezDlinnogoTire(`Я думаю, что настоящие богатства – это знания, доброта и полезные дела.`),
      v: [
        `Я думаю, что настоящие богатства – это знания, доброта и полезные дела.`,
        `Добрые дела живут дольше, чем любые вещи.`,
        `Настоящее богатство человека – это то, что он отдаёт людям.`,
      ],
    },
    {
      t: bezDlinnogoTire(`Спасибо за внимание! Я ${slovoRod(r, 'готов', 'готова')} ответить на ваши вопросы.`),
      v: [
        `Спасибо за внимание! Я ${slovoRod(r, 'готов', 'готова')} ответить на ваши вопросы.`,
        `На этом мой рассказ окончен. Благодарю за внимание!`,
        `Спасибо, что выслушали мой проект!`,
      ],
    },
  ];

  let out;
  if (n === 5) {
    out = [bazovye[1], bazovye[2], bazovye[3], bazovye[6], bazovye[4]];
  } else if (n === 8) {
    out = [bazovye[0], bazovye[1], bazovye[2], bazovye[5], bazovye[3], bazovye[6], bazovye[4], bazovye[11]];
  } else {
    out = bazovye;
  }
  return out.map((x, i) => ({
    n: i + 1,
    tekst: x.t,
    varianty: x.v.map(bezDlinnogoTire),
  }));
}

/** Рассказ о своём знакомом с согласованием рода и без пустых мест. */
export function sobratZnakomyy(d = {}, seed = 0) {
  const rolKod = ZN_ROLI.some(([k]) => k === d.rol) ? d.rol : 'uchitel';
  const rolNazv = ZN_ROLI.find(([k]) => k === rolKod)[1];
  const rod = d.rod === 'f' ? 'f' : 'm';
  const imya = pervoeSlovo(d.imya) || (rod === 'f' ? 'Светлана Петровна' : 'Игорь Сергеевич');
  const avtorRod = d.avtorRod === 'f' ? 'f' : 'm';
  const s = Math.abs(Math.trunc(Number(seed) || 0));

  const pick = (arr, offset) => arr[(s + offset) % arr.length];
  const nachalo = pick(ZN_FRAYZY.nachalo, 0);
  const delo = pervoeSlovo(d.delo) || pick(ZN_FRAYZY.dela[rolKod][rod], 1);
  const sluchay = pervoeSlovo(d.sluchay) || (rod === 'f'
    ? 'однажды она терпеливо помогла мне разобраться с трудным делом и поддержала добрым словом'
    : 'однажды он терпеливо помог мне разобраться с трудным делом и поддержал добрым словом');
  const urok = pervoeSlovo(d.urok) || pick(ZN_FRAYZY.uroki, 2);
  const koncovka = pick(ZN_FRAYZY.koncovka, 3)
    .replace('спросил', slovoRod(avtorRod, 'спросил', 'спросила'));

  const mestoim = rod === 'f' ? 'Она' : 'Он';
  const fraza1 = `${nachalo} ${rolNazv} ${imya}.`;
  const fraza2 = `${mestoim} ${delo.replace(/\.$/, '')}.`;
  const fraza3 = `Мне запомнился такой случай: ${sluchay.replace(/\.$/, '')}.`;
  const fraza4 = urok.endsWith('.') ? urok : `${urok}.`;
  const fraza5 = koncovka;

  const predlozheniya = [fraza1, fraza2, fraza3, fraza4, fraza5].map((x) =>
    bezDlinnogoTire(x.replace(/\s+/g, ' ').trim()),
  );
  return {
    zagolovok: bezDlinnogoTire(`Мой рассказ: ${imya}`),
    predlozheniya,
    tekst: predlozheniya.join(' '),
  };
}

/** Перенос строки по словам с запасом 8 % (под PT Sans). */
export function razbitStroki(t, w, size, zhirno = false) {
  const maks = w * 0.92;
  const st = [''];
  for (const slovo of String(bezDlinnogoTire(t)).split(/\s+/)) {
    if (!slovo) continue;
    const proba = `${st[st.length - 1]} ${slovo}`.trim();
    if (st[st.length - 1] && shirina(proba, size, zhirno) > maks) st.push(slovo);
    else st[st.length - 1] = proba;
  }
  return st;
}

const P_T = (t, x, y, size, o = {}) => ({ t: bezDlinnogoTire(t), x, y, size, ...o });
const P_LEVO = (t, x, y, size, o = {}) => P_T(t, x, y, size, { sleva: true, ...o });
const P_LIN = (x1, y1, x2, y2, lw = 0.3, stroke = C.liniya) => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke, lw });
const P_POLE = (x, y, w, h, fill = 'none', stroke = null, lw = 0.4) => ({
  d: `M${x} ${y}h${w}v${h}h${-w}Z`,
  m: [0, 0, 1],
  fill,
  ...(stroke ? { stroke, lw } : {}),
});

/** Два листа А4 (координаты в мм) для предпросмотра и скачивания PDF без URL сайта внизу. */
export function sobratListyProekta(d = {}) {
  const p = najtiCheloveka(d.chelovekId);
  const rezhim = d.rezhim === 'znakomyy' ? 'znakomyy' : 'chelovek';
  const uchenik = pervoeSlovo(d.uchenik) || 'Коля';
  const klass = pervoeSlovo(d.klass) || '3 «А»';
  const gorod = pervoeSlovo(d.gorod) || 'наш город';
  const ramkaTekst = d.ramkaPodpis === 'narisuy' ? 'нарисуй' : 'вклей портрет';
  const estFoto = Boolean(d.estFoto);

  const vstuplenie = pervoeSlovo(d.vstuplenie) || KUSOCHKI.vstuplenie[0];
  const otnoshenie = pervoeSlovo(d.otnoshenie) || KUSOCHKI.otnoshenie[0];
  const tekst = pervoeSlovo(d.svoyTekst) || (rezhim === 'znakomyy'
    ? sobratZnakomyy(d.znakomyy || {}, d.seed || 0).tekst
    : p.rasskaz.join(' '));
  const zagolovok = rezhim === 'znakomyy'
    ? (pervoeSlovo(d.znakomyy?.imya) || 'Мой знакомый человек')
    : p.imya;
  const podzagolovok = rezhim === 'znakomyy'
    ? `Рассказ о знакомом (${ZN_ROLI.find(([k]) => k === d.znakomyy?.rol)?.[1] ?? 'хороший человек'})`
    : `${p.rozhdenie}–${p.smert} · ${p.kem}`;

  // Лист 1: Титульный лист проекта
  const l1 = [
    P_POLE(12, 12, 186, 273, '#ffffff', C.ramka, 0.5),
    P_POLE(16, 16, 178, 265, 'none', C.akcent, 0.25),
    P_T('ШКОЛЬНЫЙ ПРОЕКТ', 105, 36, 4.8, { c: C.akcent }),
    ...razbitStroki('«Богатства, отданные людям»', 162, 8.6, true).map((s, i) => P_T(s, 105, 52 + i * 11, 8.6, { c: C.temnyy })),
    P_LIN(36, 66, 174, 66, 0.6, C.shapka),
    ...razbitStroki(zagolovok, 158, 6.8, true).map((s, i) => P_T(s, 105, 80 + i * 9, 6.8, { c: C.temnyy })),
    P_T(podzagolovok, 105, 98, 4.4, { c: C.seryy }),
    // Рамка под портрет/фото (место x=55, y=110, w=100, h=100)
    P_POLE(55, 110, 100, 96, estFoto ? 'none' : C.zheltyy, C.ramka, 0.45),
    ...(estFoto ? [] : [
      P_T('Место для рисунка или снимка', 105, 154, 4.2, { c: C.seryy }),
      P_T(ramkaTekst, 105, 162, 5.2, { c: C.akcent }),
    ]),
    P_POLE(30, 224, 150, 42, '#fafafa', C.liniya, 0.3),
    P_LEVO(`${d.uchenikRod === 'f' ? 'Выполнила' : 'Выполнил'}: ${uchenik}`, 38, 236, 4.6, { zhirno: true }),
    P_LEVO(`Класс: ${klass}`, 38, 246, 4.6),
    P_LEVO(`Город (село): ${gorod}`, 38, 256, 4.6),
  ];

  // Лист 2: Основной рассказ
  const l2 = [
    P_POLE(12, 12, 186, 273, '#ffffff', C.ramka, 0.45),
    P_POLE(12, 12, 186, 22, C.shapka, C.ramka, 0.45),
    P_T(zagolovok, 105, 25, zagolovok.length > 32 ? 5.6 : 6.4, { c: C.temnyy }),
  ];

  let y = 46;
  l2.push(P_LEVO('Вступление', 20, y, 4.8, { zhirno: true, c: C.akcent }));
  y += 7;
  for (const s of razbitStroki(vstuplenie, 168, 4.4)) {
    l2.push(P_LEVO(s, 20, y, 4.4));
    y += 6.2;
  }

  y += 4;
  l2.push(P_LIN(20, y, 190, y, 0.3, C.liniya));
  y += 8;
  l2.push(P_LEVO('Мой рассказ', 20, y, 4.8, { zhirno: true, c: C.akcent }));
  y += 7;
  for (const s of razbitStroki(tekst, 168, 4.3)) {
    if (y > 232) break;
    l2.push(P_LEVO(s, 20, y, 4.3));
    y += 6;
  }

  const urok = rezhim === 'znakomyy'
    ? 'Добрые дела рядом с нами учат заботе, честности и уважению.'
    : p.urok;

  y = Math.max(y + 6, 196);
  if (y < 236) {
    const urokLines = razbitStroki(urok, 158, 4.4, true);
    const boxH = Math.max(22, 14 + urokLines.length * 6.4);
    l2.push(P_POLE(20, y, 170, boxH, C.zheltyy, C.ramka, 0.35));
    l2.push(P_LEVO('Чему можно научиться', 26, y + 8, 4.6, { zhirno: true, c: C.akcent }));
    urokLines.forEach((s, i) => {
      l2.push(P_LEVO(s, 26, y + 16 + i * 6.2, 4.4, { zhirno: true }));
    });
    y += boxH + 8;
  }

  if (y < 268) {
    l2.push(P_LEVO('Что думаю я', 20, y, 4.6, { zhirno: true, c: C.akcent }));
    y += 7;
    for (const s of razbitStroki(otnoshenie, 168, 4.3)) {
      if (y > 274) break;
      l2.push(P_LEVO(s, 20, y, 4.3));
      y += 6;
    }
  }

  return [l1, l2];
}

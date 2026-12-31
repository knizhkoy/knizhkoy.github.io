// Печатные листы А4 для страницы «Характеристика героя». Кегль не мельче 4,6, низ не ниже 281 мм, на листах – «ты».
import { OTV, T, abzac, levo, liniya, listy, pole, razbit } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { BANK_SLOV, GEROI_KNIG, GRUPPY_SLOV, OBRAZCY, PLANY, ZADANIYA } from '../../site/js/engine/hargr.js';

const X = 14;
const W = 182;
const NIZ = 280;
const SERYY = '#888';
const TEN = '#fffdf3';
const Z = { zhirno: true, c: OTV, size: 5.2, posle: 0.6 };

const zag = (t, pod) => {
  let size = 7;
  while (razbit(t, 180, size, true).length > 1) size -= 0.1;
  return [T(t, 105, 18, size), T(pod, 105, 26, 4.8, { c: '#444' })];
};
/** Блок из абзацев [текст, свойства] и строк для записи под ними: { h, risuy(y) }, y – верх блока. */
const blok = (stroki, { x = X, w = W, linii = 0, shagLinii = 9.5 } = {}) => {
  const risuy = (y0) => {
    const out = [];
    let y = y0;
    for (const [t, o = {}] of stroki) {
      const size = o.size ?? 4.8;
      const shag = o.shag ?? size * 1.32;
      const dx = o.dx ?? 0;
      const a = abzac(t, x + dx, y + size * 0.95, w - dx, size, { zhirno: o.zhirno, c: o.c, shag });
      out.push(...a.chasti);
      y = a.niz - size * 0.95 + (o.posle ?? 0);
    }
    for (let i = 0; i < linii; i += 1) { y += i ? shagLinii : 8.5; out.push(liniya(x, y, x + w, y, 0.25, SERYY)); }
    return { out, y };
  };
  return { h: risuy(0).y, risuy: (y) => risuy(y).out };
};
const vRamke = (stroki, o = {}) => {
  const b = blok(stroki, { x: X + 4, w: W - 8, ...o });
  return { h: b.h + 7, risuy: (y) => [pole(X, y, W, b.h + 7, o.fon ?? TEN, 0.3), ...b.risuy(y + 3.5)] };
};
/** Блоки сверху вниз, свободное место делится между ними поровну. */
const rovno = (nazv, bloki, { verh = 34, niz = NIZ, maxProm = 14 } = {}) => {
  const prom = (niz - verh - bloki.reduce((s, b) => s + b.h, 0)) / (bloki.length - 1);
  if (prom < 1.2 || prom > maxProm) throw new Error(`${nazv}: промежуток ${prom.toFixed(1)}`);
  let y = verh;
  return bloki.flatMap((b) => { const ch = b.risuy(y); y += b.h + prom; return ch; });
};
const imyaData = { h: 7, risuy: (y) => [levo('Имя', X, y + 5, 4.8), liniya(25, y + 6, 130, y + 6, 0.25, SERYY), levo('Дата', 138, y + 5, 4.8), liniya(151, y + 6, 196, y + 6, 0.25, SERYY)] };

/** Таблица с переносом слов в ячейках: shir – ширины столбцов, vys – высота строки (или меньше, если не хватает – ошибка). */
const tabl = (shir, shapka, stroki, { y, niz, size = 4.6 }) => {
  const shag = size * 1.25;
  const kletka = (t, w, zh) => razbit(t, w - 5, size, zh);
  const vysoty = stroki.map((r) => Math.max(...r.map((t, j) => kletka(t, shir[j], j === 0).length)) * shag + 3);
  const dob = (niz - y - 10 - vysoty.reduce((a, b) => a + b, 0)) / stroki.length;
  if (dob < 0) throw new Error(`таблица не помещается: ${dob.toFixed(1)}`);
  const out = [pole(X, y, W, 10, '#ffe27a')];
  let q = y;
  const linY = [y];
  [shapka, ...stroki].forEach((r, i) => {
    const h = i ? vysoty[i - 1] + dob : 10;
    if (i && i % 2 === 0) out.push(pole(X, q, W, h, '#f6f3e8'));
    let x = X;
    r.forEach((t, j) => {
      if (!t) { x += shir[j]; return; }
      const st = kletka(t, shir[j], j === 0 || !i);
      const verh = q + (h - st.length * shag) / 2 + size * 0.95;
      st.forEach((s, k) => out.push(levo(s, x + 2.5, verh + k * shag, size, j === 0 || !i ? { zhirno: true } : {})));
      x += shir[j];
    });
    q += h;
    linY.push(q);
  });
  for (const ly of linY) out.push(liniya(X, ly, X + W, ly, 0.3));
  let x = X;
  for (const w of [...shir, 0]) { out.push(liniya(x, y, x, q, 0.3)); x += w; }
  return out;
};

const planSheet = (klass) => () => {
  const nazv = `План характеристики героя, ${klass.replace('-', '–')} класс`;
  const linii = klass === '3-4' ? 3 : 1;
  return [...zag(nazv, 'ответь на вопросы по порядку – получится черновик'), ...rovno(nazv, PLANY[klass].map(([, p, chto, vopr], i) => blok([
    [`${i + 1}. ${p}`, Z], [chto], [vopr, { c: '#444' }],
  ], { linii })))];
};

const blankSheet = () => {
  const nazv = 'Бланк: характеристика героя';
  const cherta = (n) => blok([[`${n}. Черта характера и поступок, который её доказывает`, Z]], { linii: 3 });
  return [...zag(nazv, 'заполни строки и собери из них связный текст'), ...rovno(nazv, [
    imyaData,
    blok([['Герой, произведение, автор', Z]], { linii: 1 }),
    blok([['1. Внешность и речь', Z]], { linii: 2 }),
    cherta(2), cherta(3), cherta(4),
    blok([['5. Как к герою относятся другие и автор', Z]], { linii: 2 }),
    blok([['6. Моё мнение', Z]], { linii: 2 }),
  ])];
};

const bankSheet = (gruppy, nazv) => () => {
  const nazvG = Object.fromEntries(GRUPPY_SLOV);
  const troe = gruppy.length > 2;
  const shag = troe ? 6.6 : 8;
  const spisok = (gr) => {
    const slova = BANK_SLOV.filter((x) => x.gruppa === gr).map((x) => x.slovo);
    return { h: 7 + Math.ceil(slova.length / 3) * shag, risuy: (y) => [
      levo(nazvG[gr], X, y + 5, 5.2, { zhirno: true, c: OTV }),
      ...slova.map((s, i) => levo(s, X + (i % 3) * 62, y + 12.5 + Math.floor(i / 3) * shag, 4.8)),
    ] };
  };
  return [...zag(nazv, 'подчеркни слова, которые подходят твоему герою'), ...rovno(nazv, [
    ...gruppy.map(spisok),
    vRamke([['Выбери три черты и докажи каждую поступком', Z]], { linii: troe ? 3 : 8 }),
  ])];
};

const chertaPostupokSheet = () => [
  ...zag('Таблица: черта и поступок', 'слева – какой герой, справа – что он сделал'),
  ...imyaData.risuy(32),
  ...levoStroka('Герой и произведение', 47),
  ...tabl([48, 100, 34], ['Черта', 'Поступок из текста', 'Страница'], [
    ['смелый (Павлуша)', 'помчался в темноту, хотя думал, что там волк', '«Бежин луг»'],
    ...Array.from({ length: 9 }, () => ['', '', '']),
  ], { y: 53, niz: 270 }),
  levo('Бери не пересказ главы, а одно точное действие героя.', X, 278, 4.6, { c: '#444' }),
];
function levoStroka(t, y) { return [levo(t, X, y, 4.8, { zhirno: true }), liniya(X + 52, y + 1, 196, y + 1, 0.25, SERYY)]; }

const sravnenieSheet = () => {
  const nazv = 'Сравнительная характеристика двух героев';
  return [...zag(nazv, 'сравнивай обоих по одним и тем же пунктам'), ...imyaData.risuy(32),
    ...tabl([46, 68, 68], ['Что сравниваем', 'Первый герой', 'Второй герой'],
      ['Имя, кто он такой', 'Внешность', 'Речь', 'Поступок в трудную минуту', 'Черты характера', 'Как к нему относятся другие', 'Чем всё для него кончилось'].map((x) => [x, '', '']), { y: 43, niz: 236, size: 4.8 }),
    ...blok([['Что у героев общего и в чём главная разница?', Z]], { linii: 3 }).risuy(242)];
};

const obrazecSheet = (id) => () => {
  const o = OBRAZCY.find((x) => x.id === id);
  const nazv = `Характеристика ${o.rod}`;
  // Сначала ищем вариант с двумя и более строками для ответа, потом соглашаемся на одну.
  const razmery = [6.4, 6, 5.8, 5.6, 5.4, 5.2, 5, 4.8];
  const varianty = [[6, 5, 4, 3, 2], [1]].flatMap((l) => razmery.flatMap((s) => l.map((n) => [n, s])));
  for (const [linii, size] of varianty) {
    const bloki = [
      ...o.tekst.map((a) => blok([[a, { size, shag: size * 1.34 }]])),
      ...(o.prim ? [blok([[o.prim, { size: 4.6, c: '#444' }]])] : []),
      vRamke([['Задание', Z], ['1. Найди в тексте черты характера и подчеркни их.'], ['2. Выбери одну черту и запиши поступок, который её доказывает.']], { linii }),
      vRamke([['3. Согласен ли ты с последним абзацем? Объясни почему.', { zhirno: true }]], { linii }),
    ];
    const prom = (NIZ - 34 - bloki.reduce((s, b) => s + b.h, 0)) / (bloki.length - 1);
    if (prom >= 1.8 && prom <= 6) return [...zag(nazv, `${o.proizv}, ${o.avtor}, ${o.klass} класс`), ...rovno(nazv, bloki)];
  }
  throw new Error(`${nazv}: не помещается`);
};

const geroiSheet = (id) => () => {
  const k = GEROI_KNIG.find((x) => x.id === id);
  const mnogo = k.geroi.length > 8;
  const niz = mnogo ? 248 : 204;
  return [...zag(k.nazv, `${k.avtor}: кто есть кто и как это доказать`),
    ...tabl([54, 40, 88], ['Герой', 'Главная черта', 'Чем доказана'], k.geroi.map(([im, kto, ch, d]) => [`${im}, ${kto}`, ch, d]), { y: 33, niz, size: mnogo ? 4.6 : 4.8 }),
    ...blok([[mnogo ? 'Кого из этих героев труднее всего оправдать? Почему?' : 'Кто из героев мог помочь Герасиму? Почему не помог?', Z]], { linii: mnogo ? 2 : 6 }).risuy(niz + 5)];
};

const BUKVY = ['А', 'Б', 'В', 'Г'];
const testSheet = (nazv, pod, nomera) => (otvety) => {
  const zad = nomera.map((n) => ZADANIYA[n - 1]);
  const polnoe = otvety ? `${nazv}: ответы` : nazv;
  const variant = (z) => {
    const korotko = z.varianty.every((v) => v.length < 24);
    if (!korotko) return blok(z.varianty.map((v, j) => [`${BUKVY[j]}) ${v}`, { dx: 6 }]));
    return { h: 14, risuy: (y) => z.varianty.map((v, j) => levo(`${BUKVY[j]}) ${v}`, X + 6 + (j % 2) * 88, y + 4.8 + Math.floor(j / 2) * 7, 4.8)) };
  };
  const bloki = zad.map((z, i) => {
    const v = blok([[`${i + 1}. ${z.vopros}`, { zhirno: !otvety, c: otvety ? '#444' : undefined }]]);
    const n = otvety ? blok([[`${BUKVY[z.verno]}) ${z.varianty[z.verno].replace(/\.$/, '')}`, { zhirno: true, c: OTV, dx: 6 }], [z.poyasnenie, { dx: 6 }]]) : variant(z);
    return { h: v.h + 1 + n.h, risuy: (y) => [...v.risuy(y), ...n.risuy(y + v.h + 1)] };
  });
  return [...zag(polnoe, otvety ? 'сравни со своими и прочитай пояснения' : pod), ...rovno(polnoe, otvety ? bloki : [imyaData, ...bloki], { maxProm: 16 })];
};

const znak = '<rect x="26" y="16" width="68" height="60" rx="3" fill="#fff3c9" stroke="#222" stroke-width="1.6"/><circle cx="44" cy="32" r="7" fill="#fff" stroke="#222" stroke-width="1.6"/><path d="M33 52c2-15 20-15 22 0Z" fill="#fff" stroke="#222" stroke-width="1.6"/><path d="M62 30H86M62 39H86M62 48H86" stroke="#222" stroke-width="1.8"/><path d="M33 64H86" stroke="#b30062" stroke-width="2.6"/>';
const obrazec = (id, sid, alt) => { const o = OBRAZCY.find((x) => x.id === id); return { id: sid, n: `Характеристика ${o.rod}`, t: o.geroy, alt, listy: listy(obrazecSheet(id)) }; };

const SPISOK = [
  { id: 'plan-3-4', n: 'План характеристики героя, 3–4 класс', t: 'План: 3–4 класс', alt: 'пять пунктов с вопросами и строками для записи', listy: listy(planSheet('3-4')) },
  { id: 'plan-5-6', n: 'План характеристики героя, 5–6 класс', t: 'План: 5–6 класс', alt: 'восемь пунктов от имени героя до своего мнения', listy: listy(planSheet('5-6')) },
  { id: 'plan-7-9', n: 'План характеристики героя, 7–9 класс', t: 'План: 7–9 класс', alt: 'восемь пунктов с вопросами о мотивах и авторе', listy: listy(planSheet('7-9')) },
  { id: 'blank', n: 'Бланк характеристики героя', t: 'Бланк для черновика', alt: 'строки для трёх черт с доказательствами и мнения', listy: listy(blankSheet) },
  { id: 'bank-slov-1', n: 'Черты характера: сильные стороны и люди', t: 'Черты характера: часть 1', alt: '48 слов о сильных сторонах и отношении к людям', listy: listy(bankSheet(['sila', 'lyudi'], 'Черты характера: сильные стороны и люди')) },
  { id: 'bank-slov-2', n: 'Черты характера: слабости, дело, я сам', t: 'Черты характера: часть 2', alt: '72 слова о слабостях, работе и отношении к себе', listy: listy(bankSheet(['slabost', 'delo', 'sebe'], 'Черты характера: слабости, дело, я сам')) },
  { id: 'cherta-postupok', n: 'Таблица: черта и поступок героя', t: 'Таблица: черта и поступок', alt: 'пустая таблица для доказательств из текста', listy: listy(chertaPostupokSheet) },
  { id: 'sravnenie', n: 'Таблица для сравнения двух героев', t: 'Сравнение двух героев', alt: 'семь строк для сравнения и место для вывода', listy: listy(sravnenieSheet) },
  { id: 'geroi-revizor', n: 'Герои «Ревизора»: таблица', t: 'Герои «Ревизора»', alt: 'Хлестаков, городничий, Осип, чиновники и помещики', listy: listy(geroiSheet('revizor')) },
  { id: 'geroi-mumu', n: 'Герои «Муму»: таблица', t: 'Герои «Муму»', alt: 'Герасим, барыня, Татьяна, Капитон, Гаврила, Степан', listy: listy(geroiSheet('mumu')) },
  obrazec('gerasim', 'obrazec-gerasim', 'образец по рассказу «Муму» и три задания'),
  obrazec('zhilin-kostylin', 'obrazec-zhilin-kostylin', 'образец сравнения по «Кавказскому пленнику» и задания'),
  obrazec('hlestakov-gorodnichiy', 'obrazec-hlestakov-gorodnichiy', 'образец сравнения по «Ревизору» и задания'),
  obrazec('grinyov-shvabrin', 'obrazec-grinyov-shvabrin', 'образец сравнения по «Капитанской дочке» и задания'),
  obrazec('masha-mironova', 'obrazec-masha', 'образец о капитанской дочке и три задания'),
  obrazec('ivan-carevich', 'obrazec-ivan-carevich', 'образец по сказке «Царевна-лягушка» и три задания'),
  { id: 'trenirovka-cherta', n: 'Тест: какую черту показывает поступок', t: 'Тест: черта по поступку', alt: 'восемь вопросов и отдельный лист ответов', listy: dva(testSheet('Черта по поступку', 'обведи букву одного верного ответа', [2, 5, 9, 10, 13, 15, 18, 19])) },
  { id: 'trenirovka-lishnee', n: 'Тест: лишнее слово и неподходящий довод', t: 'Тест: лишнее слово и довод', alt: 'четыре ряда слов, четыре мысли о героях и лист ответов', listy: dva(testSheet('Найди лишнее', 'обведи букву слова или довода, который не подходит', [21, 24, 27, 31, 33, 35, 36, 38])) },
];

export const NABORY = {
  hargr: nabor('harakteristika-geroya', SPISOK, [1, 8, 10, '#2a5db0'], ['Характеристика', 'план и образцы', znak]),
};

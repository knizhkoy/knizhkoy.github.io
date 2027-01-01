// 16 печатных листов А4 для страницы «Сочинение ОГЭ 2027». Кегль не мельче 4,8 (на листе критериев – 4,6), низ не ниже 282 мм.
import { OTV, T, abzac, levo, liniya, listy, pole, razbit } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import {
  KLISHE_BEZ_SHTAMPOV,
  KRITERII_GK,
  KRITERII_SK,
  NAYDI_OSHIBKU,
  OBRAZCY,
  PLAN_60,
  PONYATIYA,
  VIDY,
  ZA_CHTO_NOL,
  schitatSlova,
  slovTekst,
} from '../../site/js/engine/sochoge.js';

const X = 14;
const W = 182;
const NIZ = 281;
const SERYY = '#888';
const TEN = '#fffdf3';

const zag = (t, pod) => {
  let size = 7;
  while (razbit(t, 180, size, true).length > 1) size -= 0.1;
  return [T(t, 105, 18, size), T(pod, 105, 26, 4.8, { c: '#444' })];
};
/** Блок из абзацев [текст, свойства]; возвращает { h, risuy(y) }, y – верх блока. */
const blok = (stroki, { x = X, w = W, linii = 0, shagLinii = 9 } = {}) => {
  const risuy = (y0) => {
    const out = [];
    let y = y0;
    for (const [t, o = {}] of stroki) {
      const size = o.size ?? 4.8;
      const shag = o.shag ?? size * 1.32;
      const dx = o.dx ?? 0;
      const a = abzac(t, x + dx, y + size * 0.95, w - dx, size, { ...o, shag });
      out.push(...a.chasti);
      y = a.niz - size * 0.95 + (o.posle ?? 0);
    }
    for (let i = 0; i < linii; i += 1) { y += i ? shagLinii : 8; out.push(liniya(x, y, x + w, y, 0.25, SERYY)); }
    return { out, y };
  };
  return { h: risuy(0).y, risuy: (y) => risuy(y).out };
};
/** Рамка вокруг блока. */
const vRamke = (stroki, fill = TEN) => {
  const b = blok(stroki, { x: X + 4, w: W - 8 });
  return { h: b.h + 6, risuy: (y) => [pole(X, y, W, b.h + 6, fill, 0.3), ...b.risuy(y + 3)] };
};
/** Блоки сверху вниз, свободное место делится между ними поровну. */
const rovno = (nazv, bloki, { verh = 33, niz = NIZ, maxProm = 14 } = {}) => {
  const prom = (niz - verh - bloki.reduce((s, b) => s + b.h, 0)) / (bloki.length - 1);
  if (prom < 1.2) throw new Error(`${nazv}: не помещается, промежуток ${prom.toFixed(1)}`);
  if (prom > maxProm) throw new Error(`${nazv}: пусто, промежуток ${prom.toFixed(1)}`);
  let y = verh;
  return bloki.flatMap((b) => { const ch = b.risuy(y); y += b.h + prom; return ch; });
};
const shiroko = (s) => s.replace(/ {2,}/g, (x) => '\u00a0'.repeat(x.length));
const Z = { zhirno: true, c: OTV, size: 5.2, posle: 0.6 };

const planSheet = (v) => () => {
  const nazv = `План сочинения ОГЭ ${v.id}`;
  return [...zag(nazv, 'одно задание из трёх, не менее 70 слов'), ...rovno(nazv, [
    blok([[`О чём писать: ${v.oChem[0].toLowerCase()}${v.oChem.slice(1)}`]]),
    ...v.plan.map(([p, q], i) => blok([[`${i + 1}. ${p}`, Z], [q]], { linii: i === 1 || i === 2 ? 3 : 2 })),
    vRamke([['Чем начать и как связать части', Z], ...[v.nachala[0], v.nachala[1], ...v.svyazki].map((s) => [`– ${s}`])]),
  ])];
};

const kriteriiSheet = () => {
  const nazv = 'Критерии сочинения ОГЭ 2027';
  const M = { size: 4.6, shag: 5.7 };
  const kr = ([k, n, m, u]) => blok([[`${k}. ${n} – до ${m} ${m === 1 ? 'балла' : 'баллов'}`, { zhirno: true, size: 4.8, posle: 0.3 }], ...u.map(([b, t]) => [`${b} – ${t}`, { ...M, dx: 5 }])]);
  return [...zag(nazv, 'по демоверсии ФИПИ от 13.11.2026'), ...rovno(nazv, [
    blok([['Содержание сочинения: до 8 баллов', Z]]),
    ...KRITERII_SK.map(kr),
    vRamke([['За СК1–СК4 ставят 0 баллов, если:', { ...Z, size: 4.8 }], ...ZA_CHTO_NOL.map((t) => [`– ${t}`, M]), ['Работу без опоры на прочитанный текст не оценивают.', M]], '#fff3c9'),
    blok([['Грамотность и факты в изложении и сочинении: до 13 баллов', Z]]),
    blok([
      ...KRITERII_GK.slice(0, 4).map(([k, n, m]) => [`${k}. ${n} – до ${m} баллов`, { ...M, zhirno: true }]),
      ['За каждый из них: ошибок нет – 3, одна-две – 2, три-четыре – 1, пять или более – 0.', { ...M, posle: 1.5 }],
      ['ФК1. Фактическая точность речи – до 1 балла', { ...M, zhirno: true }],
      ['Ошибок нет – 1, одна или более – 0.', M],
    ]),
    blok([['Если в двух работах вместе менее 140 слов, по ГК1–ГК4 и ФК1 ставят 0 баллов.', M], [shiroko('Мои баллы:  СК1 ____   СК2 ____   СК3 ____   СК4 ____   Всего ____ из 8'), { zhirno: true, size: 4.8 }]]),
  ])];
};

const ponyatiyaSheet = (n) => () => {
  const chast = PONYATIYA.slice(n * 8, n * 8 + 8);
  const nazv = `Слова-понятия для сочинения ОГЭ, ${n * 8 + 1}–${n * 8 + chast.length}`;
  return [...zag(nazv, 'точное слово помогает назвать качество героя'), ...rovno(nazv, chast.map((x) => blok([
    [x.slovo, Z], [x.opr], [`Тезис. ${x.tezis}`], [`В тексте. ${x.tekst.split('? ')[0].replace(/\?$/, '')}?`, { c: '#444' }],
  ])))];
};

const svyazkiSheet = () => {
  const nazv = 'Как связать части сочинения ОГЭ';
  return [...zag(nazv, 'фразы для ответа, примеров, пояснений и вывода'), ...rovno(nazv, KLISHE_BEZ_SHTAMPOV.map(([a, b, c]) => blok([[a, Z], [`«${b}»`, { zhirno: true, size: 5 }], [c]])))];
};

const chernovikSheet = () => {
  const nazv = 'Черновик сочинения ОГЭ';
  return [...zag(nazv, 'каждая часть – с нового абзаца'), ...rovno(nazv, [
    blok([[shiroko('Обведите номер задания:   13.1    13.2    13.3        Запишите тему:'), { size: 5 }]], { linii: 1 }),
    ...[['1. Ответ на вопрос темы', 3], ['2. Первый пример (предложение № ____) и пояснение', 6], ['3. Второй пример (предложение № ____) и пояснение', 6], ['4. Вывод', 3]]
      .map(([t, linii]) => blok([[t, Z]], { linii })),
    vRamke([[shiroko('Слов: _____ (не менее 70)     Пояснены:  первый пример ____   второй ____')]]),
  ])];
};

const chistovikSheet = () => {
  const out = [...zag('Чистовик сочинения ОГЭ', 'сначала номер задания, затем текст'), levo('Задание 13.____', X, 38, 5), levo('Имя', 92, 38, 5), liniya(103, 39, 150, 39, 0.25, SERYY), levo('Дата', 154, 38, 5), liniya(166, 39, 196, 39, 0.25, SERYY)];
  for (let y = 50; y <= 266; y += 9) out.push(liniya(X, y, X + W, y, 0.25, SERYY));
  out.push(levo(shiroko('Слов: ______      Баллы:  СК1 ____   СК2 ____   СК3 ____   СК4 ____   Всего ____ из 8'), X, 277, 4.8));
  return out;
};

const obrazecSheet = (id) => () => {
  const o = OBRAZCY.find((x) => x.id === id);
  const nazv = `Образец сочинения ОГЭ ${o.vid}`;
  const pod = `текст – ${slovTekst(schitatSlova(o.tekst))}, сочинение – ${slovTekst(schitatSlova(o.sochinenie.join(' ')))}`;
  for (const [size, plotno] of [[5.4, 1.27], [5.2, 1.27], [5, 1.27], [4.9, 1.27], [4.8, 1.27], [4.8, 1.22]]) {
    const s = { size, shag: size * plotno };
    const bloki = [
      blok([[`Тема. ${o.tema}`, { ...s, zhirno: true }]]),
      blok([['Исходный текст', Z], [o.tekst, s]]),
      vRamke([['Сочинение', Z], ...o.sochinenie.map((a) => [a, { ...s, posle: 0.8 }])]),
      blok([['За что поставлены 8 баллов из 8', Z], ...o.razbor.map(([k, b, t]) => [`${k}, ${b}. ${t}`, { size: 4.8, shag: 4.8 * plotno }])]),
    ];
    if (bloki.reduce((a, b) => a + b.h, 0) + 5 <= NIZ - 33) return [...zag(nazv, pod), ...rovno(nazv, bloki)];
  }
  throw new Error(`${nazv}: не помещается`);
};

const oshibkiSheet = (otvety) => {
  const nazv = otvety ? 'Найдите ошибку в сочинении: ответы' : 'Найдите ошибку в сочинении';
  return [...zag(nazv, otvety ? 'ваш ответ может отличаться словами, но не смыслом' : 'прочитайте отрывок и запишите ответ'), ...rovno(nazv, NAYDI_OSHIBKU.map((z, i) => (otvety
    ? blok([[`${i + 1}. ${z.o}`, { zhirno: true, size: 4.8, posle: 1 }], [`Как исправить. ${z.ispr}`, { size: 5 }]])
    : blok([[`${i + 1}. ${z.q}`, { shag: 6 }]], { linii: 1 }))), { maxProm: 20 })];
};

const pamyatkaSheet = () => {
  const nazv = 'Сочинение ОГЭ за час';
  return [...zag(nazv, 'как разделить время и что проверить'), ...rovno(nazv, [
    ...PLAN_60.map(([t, s, d]) => blok([[`${t}. ${s}`, Z], [d, { size: 5 }]])),
    vRamke([
      ['Как считать слова', Z],
      ['– Считайте все слова, в том числе предлоги, союзы и частицы.'],
      ['– «Всё-таки» – одно слово, «всё же» – два.'],
      ['– Инициалы с фамилией («М.Ю. Лермонтов») – одно слово.'],
      ['– Цифры, знаки препинания и сокращённые слова не считайте.'],
    ]),
    vRamke([
      ['Перед сдачей проверьте', Z],
      ['– Записан номер задания: 13.1, 13.2 или 13.3.'],
      ['– Есть ответ на вопрос темы и вывод.'],
      ['– Приведены два примера из текста, каждый пояснён.'],
      ['– В сочинении не менее 70 слов, вместе с изложением – не менее 140.'],
      ['– Имена, события и цитаты совпадают с текстом.'],
    ], '#fff3c9'),
    blok([['На всю работу отводится 3 часа 55 минут. Час на сочинение – совет, а не правило.', { c: '#444' }]]),
  ])];
};

const ikonka = '<rect x="20" y="16" width="76" height="62" rx="4" fill="#fffdf3" stroke="#222" stroke-width="2"/><path d="M30 28H86M30 39H86M30 50H86M30 61H64" stroke="#b30062" stroke-width="2.6"/><path d="M76 66l14-14 6 6-14 14-8 2z" fill="#ffd200" stroke="#222" stroke-width="1.6"/>';
const slova = (n) => PONYATIYA.slice(n * 8, n * 8 + 8).map((x) => x.slovo.toLowerCase()).join(', ');

export const NABORY = {
  sochoge: nabor(
    'sochinenie-oge',
    [
      { id: 'plan-13-1', n: 'План сочинения ОГЭ 13.1', t: 'План 13.1: средства языка', alt: 'четыре части сочинения 13.1 со строками для записи', listy: listy(planSheet(VIDY[0])) },
      { id: 'plan-13-2', n: 'План сочинения ОГЭ 13.2', t: 'План 13.2: смысл финала', alt: 'четыре части сочинения 13.2 со строками для записи', listy: listy(planSheet(VIDY[1])) },
      { id: 'plan-13-3', n: 'План сочинения ОГЭ 13.3', t: 'План 13.3: герой и его поступки', alt: 'четыре части сочинения 13.3 со строками для записи', listy: listy(planSheet(VIDY[2])) },
      { id: 'kriterii', n: 'Критерии сочинения ОГЭ 2027', t: 'Критерии и баллы', alt: 'СК1–СК4, ГК1–ГК4 и ФК1: за что ставят баллы', listy: listy(kriteriiSheet) },
      { id: 'ponyatiya-1', n: 'Слова-понятия для сочинения ОГЭ, 1–8', t: 'Понятия 1–8', alt: slova(0), listy: listy(ponyatiyaSheet(0)) },
      { id: 'ponyatiya-2', n: 'Слова-понятия для сочинения ОГЭ, 9–16', t: 'Понятия 9–16', alt: slova(1), listy: listy(ponyatiyaSheet(1)) },
      { id: 'ponyatiya-3', n: 'Слова-понятия для сочинения ОГЭ, 17–24', t: 'Понятия 17–24', alt: slova(2), listy: listy(ponyatiyaSheet(2)) },
      { id: 'svyazki', n: 'Как связать части сочинения ОГЭ', t: 'Фразы для связи частей', alt: 'восемь фраз для ответа, доказательств и вывода', listy: listy(svyazkiSheet) },
      { id: 'chernovik', n: 'Бланк черновика сочинения ОГЭ', t: 'Черновик в линейку', alt: 'строки для четырёх частей и место для числа слов', listy: listy(chernovikSheet) },
      { id: 'chistovik', n: 'Бланк чистовика сочинения ОГЭ', t: 'Чистовик в линейку', alt: 'лист в линейку с местом для номера задания и баллов', listy: listy(chistovikSheet) },
      { id: 'obrazec-13-1', n: 'Образец сочинения ОГЭ 13.1', t: 'Образец 13.1 с разбором', alt: 'текст об осеннем утре, сочинение и разбор баллов', listy: listy(obrazecSheet('o1-13-1')) },
      { id: 'obrazec-13-2', n: 'Образец сочинения ОГЭ 13.2', t: 'Образец 13.2 с разбором', alt: 'текст о потерянном блокноте, сочинение и разбор баллов', listy: listy(obrazecSheet('o3-13-2')) },
      { id: 'obrazec-13-3', n: 'Образец сочинения ОГЭ 13.3', t: 'Образец 13.3 с разбором', alt: 'текст о ворчливом соседе, сочинение и разбор баллов', listy: listy(obrazecSheet('o6-13-3')) },
      { id: 'oshibki', n: 'Найдите ошибку в сочинении ОГЭ', t: 'Найдите ошибку: с ответами', alt: 'восемь отрывков с ошибками и лист ответов', listy: dva(oshibkiSheet) },
      { id: 'pamyatka', n: 'Памятка: сочинение ОГЭ за час', t: 'Памятка на час', alt: 'план по минутам, счёт слов и проверка перед сдачей', listy: listy(pamyatkaSheet) },
    ],
    [0, 3, 10, '#b30062'],
    ['Сочинение', 'ОГЭ · 13.1–13.3', ikonka],
  ),
};

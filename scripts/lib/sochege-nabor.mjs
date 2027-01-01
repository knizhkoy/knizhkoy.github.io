// 16 печатных листов А4 для страницы «Сочинение ЕГЭ 2027». Кегль не мельче 4,4 мм, низ не ниже 282 мм, обращение на «вы».
import { OTV, T, abzac, levo, liniya, listy, pole, razbit } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import {
  KLISHE,
  KLISHE_RAZDELY,
  KRITERII,
  MAX_BALLOV,
  MIN_SLOV,
  PROBLEMY,
  STRUKTURA,
  TEKSTY,
  TRENAZHER,
  formatTekst,
  schitatSlova,
  slovTekst,
} from '../../site/js/engine/sochege.js';

const X = 14;
const W = 182;
const NIZ = 281;
const SERYY = '#888';
const TEN = '#fffdf3';
const ZHELT = '#fff3c9';

const zag = (t, pod) => {
  let size = 7;
  while (razbit(t, 180, size, true).length > 1) size -= 0.1;
  return [T(t, 105, 18, size), T(pod, 105, 26, 4.8, { c: '#444' })];
};
/** Блок из абзацев [текст, свойства]; возвращает { h, risuy(y) }, y – верх блока. */
const blok = (stroki, { x = X, w = W, linii = 0, shagLinii = 8.5 } = {}) => {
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
    for (let i = 0; i < linii; i += 1) { y += i ? shagLinii : 7.5; out.push(liniya(x, y, x + w, y, 0.25, SERYY)); }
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
const vysota = (bloki) => bloki.reduce((s, b) => s + b.h, 0);
const shiroko = (s) => s.replace(/ {2,}/g, (x) => '\u00a0'.repeat(x.length));
const Z = { zhirno: true, c: OTV, size: 5.2, posle: 0.5 };
const M = { size: 4.6, shag: 5.7 };

const planSheet = () => {
  const nazv = 'План сочинения ЕГЭ';
  return [...zag(nazv, `задание 27, не менее ${MIN_SLOV} слов`), ...rovno(nazv, [
    blok([['Вопрос из задания', Z]], { linii: 1 }),
    ...STRUKTURA.map((s, i) => blok([[`${s.chast} – ${s.obem}`, Z], [s.chto, M]], { linii: i === 1 || i === 2 ? 3 : 2, shagLinii: 7.8 })),
  ])];
};

const kriteriiSheet = () => {
  const nazv = 'Критерии сочинения ЕГЭ 2027';
  const kr = (k) => blok([
    [`${k.kod}. ${k.nazv} – до ${k.max} ${k.max === 1 ? 'балла' : 'баллов'}`, { zhirno: true, size: 4.7, shag: 5.7 }],
    ...(k.max === 3 && k.kod !== 'К2' ? [] : k.shkala.map(([b, t]) => [`${b} – ${t}`, { size: 4.4, shag: 5.2, dx: 4 }])),
  ]);
  return [...zag(nazv, `по демоверсии ФИПИ от 13.11.2026, всего до ${MAX_BALLOV} баллов`), ...rovno(nazv, [
    ...KRITERII.slice(0, 6).map(kr),
    blok([
      ...KRITERII.slice(6).map((k) => [`${k.kod}. ${k.nazv} – до ${k.max} баллов`, { zhirno: true, size: 4.7, shag: 5.7 }]),
      ['За каждый из них: ошибок нет – 3, одна-две – 2, три-четыре – 1, пять или более – 0.', { size: 4.4, shag: 5.2, dx: 4 }],
    ]),
    vRamke([
      ['По всем критериям 0 баллов, если:', { zhirno: true, size: 4.7, shag: 5.7 }],
      ['– в сочинении 149 слов или меньше;', { size: 4.4, shag: 5.2 }],
      ['– исходный текст переписан или пересказан без комментариев.', { size: 4.4, shag: 5.2 }],
      ['Работу без опоры на прочитанный текст не оценивают.', { size: 4.4, shag: 5.2 }],
    ], ZHELT),
  ], { verh: 31 })];
};

const klisheSheet = () => {
  const nazv = 'Фразы для сочинения ЕГЭ';
  return [...zag(nazv, 'выберите по одной для каждой части, а затёртые замените'), ...rovno(nazv, [
    ...KLISHE_RAZDELY.map((razd) => blok([
      [razd, Z],
      ...KLISHE.filter((x) => x[0] === razd).slice(0, 4).map(([, f, , vm]) => [`${f} (${vm})`, M]),
    ])),
    vRamke([['Готовая фраза только связывает части. Баллы ставят за то, что вы напишете вместо многоточия.', M]], ZHELT),
  ])];
};

const problemySheet = () => {
  const nazv = '24 круга проблем для сочинения ЕГЭ';
  const pol = PROBLEMY.length / 2;
  const w = 87;
  const knigi = (pr) => pr.dovody.map((d) => d.match(/«[^»]+»/)[0]).filter((k, i, a) => a.indexOf(k) === i).join(', ');
  const stolbec = (n) => rovno(nazv, PROBLEMY.slice(n * pol, n * pol + pol).map((pr, i) => blok([
    [`${n * pol + i + 1}. ${pr.tema}`, { zhirno: true, c: OTV, size: 4.7, shag: 5.7 }],
    [pr.vopros, { size: 4.4, shag: 5.2 }],
    [knigi(pr), { size: 4.4, shag: 5.2, c: '#444' }],
  ], { x: X + n * (W - w), w })), { verh: 32, niz: 280 });
  return [...zag(nazv, 'вопрос и книги, в которых есть подходящий эпизод'), ...stolbec(0), ...stolbec(1)];
};

const tekstSheet = (n) => () => {
  const t = TEKSTY[n];
  const nazv = `Учебный текст ${n + 1}. ${t.nazv}`;
  const pod = `${slovTekst(schitatSlova(t.predl.join(' ')))}, написан для тренировки`;
  for (const size of [5.2, 5, 4.9, 4.8, 4.7, 4.6]) {
    const bloki = [
      vRamke([[`Вопрос. ${t.tema}`, { zhirno: true }]], ZHELT),
      blok([[formatTekst(t.predl), { size, shag: size * 1.3 }]]),
      ...['Позиция автора', 'Пример 1 и пояснение (предложение № ____)', 'Пример 2 и пояснение (предложение № ____)', 'Связь между ними'].map((z) => blok([[z, { ...Z, size: 4.8, posle: 0 }]], { linii: 1 })),
    ];
    if (vysota(bloki) + 7 <= NIZ - 33) return [...zag(nazv, pod), ...rovno(nazv, bloki)];
  }
  throw new Error(`${nazv}: не помещается`);
};

const obrazecSheet = (n) => () => {
  const t = TEKSTY[n];
  const nazv = `Образец сочинения ЕГЭ ${n + 1}. ${t.nazv}`;
  const pod = `${slovTekst(schitatSlova(t.sochinenie.join('\n')))}, исходный текст – на листе «Учебный текст ${n + 1}»`;
  for (const size of [5.4, 5.2, 5, 4.9, 4.8, 4.7, 4.6]) {
    const s = { size, shag: size * 1.32 };
    const bloki = [
      blok([[`Вопрос. ${t.tema}`, { ...s, zhirno: true }]]),
      vRamke([['Сочинение', Z], ...t.sochinenie.map((a) => [a, { ...s, posle: 1 }])]),
      blok([[`Разбор: ${t.bally.vsego} из ${MAX_BALLOV}`, Z], ...t.razbor.map(([k, b, z]) => [`${k}, ${b}. ${z}`, { size: Math.min(size, 4.9), posle: 0.6 }])]),
    ];
    if (vysota(bloki) + 4 <= NIZ - 33) return [...zag(nazv, pod), ...rovno(nazv, bloki, { maxProm: 20 })];
  }
  throw new Error(`${nazv}: не помещается`);
};

const nedochetySheet = (otvety) => {
  const nazv = otvety ? 'Найдите недочёт в сочинении: ответы' : 'Найдите недочёт в сочинении';
  return [...zag(nazv, otvety ? 'ваш ответ может отличаться словами, но не смыслом' : 'запишите критерий (К1–К10) и исправьте отрывок'), ...rovno(nazv, TRENAZHER.slice(0, 8).map((z, i) => (otvety
    ? blok([[`${i + 1}. ${z.otryvok}`, { c: '#444' }], [z.poyasnenie, { zhirno: true }]])
    : blok([[`${i + 1}. ${z.otryvok}`]], { linii: 2 }))), { maxProm: 18 })];
};

const chernovikSheet = () => {
  const nazv = 'Черновик сочинения ЕГЭ';
  return [...zag(nazv, 'каждая часть – с нового абзаца'), ...rovno(nazv, [
    blok([['Вопрос из задания 27', Z]], { linii: 1 }),
    ...[
      ['1. Позиция автора', 2],
      ['2. Первый пример (предложение № ____) и пояснение', 4],
      ['3. Второй пример (предложение № ____) и пояснение', 4],
      ['4. Связь между примерами и пояснение к ней', 3],
      ['5. Своё отношение и пример-аргумент', 4],
      ['6. Вывод', 1],
    ].map(([t, linii]) => blok([[t, Z]], { linii, shagLinii: 8.3 })),
    vRamke([[shiroko(`Слов: _____ (не менее ${MIN_SLOV})     Связь пояснена ____     Пример-аргумент есть ____`)]]),
  ])];
};

const chistovikSheet = () => {
  const out = [...zag('Чистовик сочинения ЕГЭ', 'для тренировки: на экзамене пишут на бланке ответов № 2'), levo('Имя', X, 38, 5), liniya(X + 11, 39, 110, 39, 0.25, SERYY), levo('Дата', 118, 38, 5), liniya(131, 39, 196, 39, 0.25, SERYY)];
  for (let y = 50; y <= 258; y += 8.6) out.push(liniya(X, y, X + W, y, 0.25, SERYY));
  out.push(levo(shiroko(`Слов: ______ (не менее ${MIN_SLOV})        Всего баллов: ______ из ${MAX_BALLOV}`), X, 270, 4.8));
  out.push(levo(shiroko(KRITERII.map((k) => `${k.kod} ___`).join('   ')), X, 279, 4.8));
  return out;
};

const ikonka = '<rect x="20" y="16" width="76" height="62" rx="4" fill="#fffdf3" stroke="#222" stroke-width="2"/><path d="M30 28H86M30 39H86M30 50H86M30 61H64" stroke="#b30062" stroke-width="2.6"/><path d="M76 66l14-14 6 6-14 14-8 2z" fill="#ffd200" stroke="#222" stroke-width="1.6"/>';
const OBRAZY = ['о дежурном на маленькой станции', 'о неотправленном извинении', 'о сломанном мостике', 'об учительнице геометрии'];

export const NABORY = {
  sochege: nabor(
    'sochinenie-ege',
    [
      { id: 'plan', n: 'План сочинения ЕГЭ', t: 'План: шесть частей', alt: 'шесть частей сочинения, объём каждой и строки для записи', listy: listy(planSheet) },
      { id: 'kriterii', n: 'Критерии сочинения ЕГЭ 2027', t: 'Критерии и баллы', alt: 'К1–К10: за что ставят каждый балл и когда будет 0', listy: listy(kriteriiSheet) },
      { id: 'klishe', n: 'Фразы для сочинения ЕГЭ', t: 'Клише по частям', alt: '24 фразы: позиция, комментарий, связь, отношение, вывод', listy: listy(klisheSheet) },
      { id: 'problemy', n: '24 круга проблем для сочинения ЕГЭ', t: '24 круга проблем', alt: 'вопросы по 24 темам и названия книг к ним', listy: listy(problemySheet) },
      ...OBRAZY.map((o, i) => ({ id: `tekst-${i + 1}`, n: `Учебный текст ${i + 1} для сочинения ЕГЭ`, t: `Учебный текст ${i + 1}: ${TEKSTY[i].nazv}`, alt: `рассказ ${o}, вопрос и место для плана`, listy: listy(tekstSheet(i)) })),
      ...OBRAZY.map((o, i) => ({ id: `obrazec-${i + 1}`, n: `Образец сочинения ЕГЭ ${i + 1}`, t: `Образец ${i + 1}: ${TEKSTY[i].nazv}`, alt: `сочинение по тексту ${o} и разбор баллов`, listy: listy(obrazecSheet(i)) })),
      { id: 'nedochety', n: 'Найдите недочёт в сочинении ЕГЭ', t: 'Найдите недочёт: с ответами', alt: 'восемь отрывков с ошибками и лист ответов', listy: dva(nedochetySheet) },
      { id: 'chernovik', n: 'Бланк черновика сочинения ЕГЭ', t: 'Черновик в линейку', alt: 'строки для шести частей и место для числа слов', listy: listy(chernovikSheet) },
      { id: 'chistovik', n: 'Бланк чистовика сочинения ЕГЭ', t: 'Чистовик в линейку', alt: 'лист в линейку и строка для баллов К1–К10', listy: listy(chistovikSheet) },
    ],
    [1, 8, 0, '#b30062'],
    ['Сочинение', 'ЕГЭ · задание 27', ikonka],
  ),
};

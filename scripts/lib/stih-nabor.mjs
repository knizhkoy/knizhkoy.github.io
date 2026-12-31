// Набор из 18 листов А4 для страницы «Анализ стихотворения»: планы, бланк, шпаргалки, 8 разборов и 4 тренировки с ответами.
import { abzac, levo, liniya, OTV, pole, zagolovok } from './chasti-lista.mjs';
import { dva, listy, nabor } from './shkola-listy.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { PLANY, PROPUSK, RAZBOR_BY_ID, RAZMERY, SREDSTVA, TREN_RAZMER, TREN_SREDSTVO, TREN_TEMA, VECHER, razbitStih } from '../../site/js/engine/stih.js';

const X0 = 19;
const X1 = 191;
const W = X1 - X0;
const NIZ = 279;
const SERYY = '#444';

const shapka = (zag, pod) => [
  ...zagolovok(zag, pod),
  levo('Имя', X0, 36, 4.6), liniya(30, 37, 118, 37, 0.3, '#222'),
  levo('Дата', 124, 36, 4.6), liniya(137, 37, X1, 37, 0.3, '#222'),
];

/** Блок из записей: строка, { t, zh, c, k, dx } – абзац, { kol } – варианты в ряд, { lin } – строчки для ответа. Верх блока на нуле. */
function blok(zapisi, x, w, size) {
  const chasti = []; let y = size * 0.78;
  for (const z of zapisi) {
    if (z.lin) { for (let i = 0; i < z.lin; i += 1) { y += i ? 8.5 : 3.5; chasti.push(liniya(x + (z.dx ?? 0), y, x + w, y, 0.25, '#888')); } y += size * 1.3; continue; }
    if (z.kol) { let vx = x + z.dx; for (const t of z.kol) { chasti.push(levo(t, vx, y, size)); vx += shirina(t, size, false) + 9; } y += size * 1.46; continue; }
    const q = typeof z === 'string' ? { t: z } : z;
    const s = size * (q.k ?? 1);
    const a = abzac(q.t, x + (q.dx ?? 0), y, w - (q.dx ?? 0), s, { shag: s * 1.34, zhirno: q.zh, c: q.c });
    chasti.push(...a.chasti); y = a.niz + size * 0.12;
  }
  const poslednyaya = zapisi.at(-1).lin ? size * 1.3 : size * 1.2;
  return { chasti, h: y - poslednyaya + size * 0.1 };
}
const vniz = (chasti, dy) => chasti.map((q) => (q.t ? { ...q, y: q.y + dy } : { ...q, m: [q.m[0], q.m[1] + dy, q.m[2]] }));

/** Раскладывает блоки по листу ровно от верха до низа и берёт самый крупный шрифт, который помещается. */
function razlozhit(nazv, spisok, { verh = 34, niz = NIZ, x = X0, w = W, ot = 5.6, do: melko = 4.6, zazor = 4, ramka = false } = {}) {
  const pad = ramka ? 4 : 0;
  let nehvataet = 0;
  for (let size = ot; size >= melko - 0.001; size -= 0.1) {
    const b = spisok.map((z) => blok(z, x + pad, w - 2 * pad, size));
    const svobodno = niz - verh - b.reduce((s, q) => s + q.h + 2 * pad, 0);
    const mezhdu = b.length > 1 ? svobodno / (b.length - 1) : 0;
    nehvataet = zazor * (b.length - 1) - svobodno;
    if (svobodno < 0 || (b.length > 1 && mezhdu < zazor)) continue;
    const out = []; let y = verh;
    b.forEach((q, i) => {
      if (ramka) out.push(pole(x, y, w, q.h + 2 * pad, i % 2 ? '#fff' : '#fffdf3', 0.3));
      out.push(...vniz(q.chasti, y + pad));
      y += q.h + 2 * pad + mezhdu;
    });
    return out;
  }
  throw new Error(`${nazv}: не помещается на лист, не хватает ${nehvataet.toFixed(0)} мм`);
}
const zagol = (t) => ({ t, zh: true, c: OTV, k: 1.06 });

const listPlan = (nazv, pod, punkty) => () => [
  ...zagolovok(nazv, pod),
  ...razlozhit(nazv, punkty.map(([z, t, n], i) => [zagol(`${i + 1}. ${z}`), t, { t: `Начало фразы: ${n}`, c: SERYY }]), { zazor: 2.1 }),
];

const POLYA = [
  ['Автор, название и год', 1], ['Тема: о чём стихотворение', 2], ['Главная мысль', 2], ['Настроение: как меняется к концу', 2],
  ['Строение: что происходит в каждой строфе', 3], ['Размер и рифма', 1], ['Приёмы: строка из текста и что она даёт', 4], ['Моё мнение: запомнилась строка, потому что…', 2],
];
const listBlank = () => [
  ...shapka('Бланк анализа стихотворения', 'после каждого вывода приведи строку из текста'),
  ...razlozhit('бланк', POLYA.map(([z, n]) => [zagol(z), { lin: n }]), { verh: 46, ot: 5 }),
];

const listRazmery = () => [
  ...zagolovok('Стихотворные размеры', '«/» – ударный слог, «–» – безударный; ударные слоги выделены заглавными'),
  ...razlozhit('размеры', [...RAZMERY.map((r) => [zagol(`${r.nazvanie}   ${r.shema}`), r.karta, { t: r.primer, zh: true }, { t: r.otkuda, c: SERYY }, r.kakOtlichit]),
    [{ t: 'В ямбе и хорее часть ударений обычно пропущена: проверяй две-три строки.', zh: true }]], { ramka: true, zazor: 2 }),
];

const listSredstva = () => [
  ...zagolovok('Средства выразительности', 'к каждому приёму – строка из стихов и способ проверки'),
  ...razlozhit('средства', SREDSTVA.map((s) => [zagol(s.nazvanie), s.opredelenie, { t: `${s.primer} – ${s.otkuda}`, zh: true }, s.kakNayti]), { ramka: true, zazor: 1.4 }),
];

const listVecher = () => [
  ...zagolovok('Как подготовить разбор за вечер', 'шесть шагов, отмечай готовые'),
  ...razlozhit('вечер', VECHER.map(([z, t], i) => [zagol(`${i + 1}. ${z}`), t]), { ramka: true, zazor: 3, ot: 6 }),
];

/* ---------- Разбор на двух листах ---------- */
const SHIR_STIHA = 102;
function listTekst(r) {
  const st = r.stroki;
  const vysota = st.reduce((s, q) => s + (q ? 1 : 0.55), 0);
  const samaya = Math.max(...st.map((s) => shirina(s, 1, false)));
  const size = Math.min(5.8, SHIR_STIHA / samaya, 228 / (vysota * 1.36));
  if (size < 4.6) throw new Error(`${r.nazvanie}: стихотворение не помещается`);
  const shag = Math.min(size * 1.62, 236 / vysota);
  const out = [...zagolovok(`${r.avtor}. «${r.nazvanie}»`, 'стихотворение и сведения о нём')];
  let y = 38;
  for (const s of st) { if (s && s !== PROPUSK) out.push(levo(s, X0, y, size)); y += shag * (s ? 1 : 0.55); }
  const nizStiha = y - shag;
  const pasport = [['Написано', r.god], ...(r.opubl ? [['Напечатано', r.opubl[0].toUpperCase() + r.opubl.slice(1)]] : []), ['Жанр', r.zhanr], ['Размер', r.razmer], ['Рифма', r.rifma], ['Тема', r.tema], ['Мысль', r.mysl], ['Настроение', r.nastroenie], ['Строение', r.stroenie]];
  const [px, pw] = [127, 64];
  const p = blok(pasport.flatMap(([k, v]) => [{ t: k, zh: true, c: OTV }, v]), px + 4, pw - 7, 4.6);
  out.push(pole(px, 31, pw, p.h + 8, '#fffdf3', 0.3), ...vniz(p.chasti, 35));
  // Свободное место под стихотворением – для записей ученика.
  let q = nizStiha + 13;
  const pravo = (yy) => (yy > 31 + p.h + 14 ? X1 : px - 5);
  for (const [t, n] of [['Моя любимая строка и почему она:', 3], ['Непонятные слова и что они значат:', 3], ['О чём хочется спросить поэта:', 20]]) {
    if (q + 9 > NIZ) break;
    out.push(levo(t, X0, q, 4.8, { zhirno: true })); q += 9;
    for (let i = 0; i < n && q <= NIZ; i += 1, q += 9) out.push(liniya(X0, q, pravo(q), q, 0.25, '#888'));
    q += 3;
  }
  // Длинное стихотворение занимает весь столбец: тогда строчки стоят под сведениями.
  if (nizStiha > 230) {
    let z = 31 + p.h + 18;
    out.push(levo('Моя любимая строка:', px, z, 4.8, { zhirno: true }));
    for (z += 9; z <= NIZ; z += 9) out.push(liniya(px, z, X1, z, 0.25, '#888'));
  }
  return out;
}
const listRazbor = (id) => { const r = RAZBOR_BY_ID[id]; return listy(
  () => listTekst(r),
  () => [
    ...zagolovok(`«${r.nazvanie}»: разбор`, `${r.avtor}, ${r.klass} класс`),
    ...razlozhit(r.id, [...r.tekst.map((t) => [t]), [zagol('Приёмы и строки'), ...r.sredstva.map(([v, c, t]) => `${v}: ${c} – ${t}.`)]], { ot: 5.4, zazor: 1.6 }),
  ],
); };

/* ---------- Тренировки ---------- */
const nomera = (a, spisok) => a.map((i) => spisok[i]);
const Z_RAZMER = nomera([0, 1, 2, 3, 4, 6, 7, 9], TREN_RAZMER);
const Z_SREDSTVO = nomera([0, 1, 2, 3, 4, 5, 9, 12], TREN_SREDSTVO);
const otvet = (t) => ({ t, zh: true, c: OTV, dx: 6 });
const list = (nazv, pod, zad, vopros, resheno) => (o) => [
  ...(o ? zagolovok(`${nazv}: ответы`) : shapka(nazv, pod)),
  ...razlozhit(nazv, zad.map((q, i) => (o ? resheno(q, i) : vopros(q, i))), { verh: o ? 32 : 46, ot: 5.2 }),
];
const trenRazmer = list('Определи размер', 'ямб, хорей, дактиль, амфибрахий или анапест? Отметь ударные слоги', Z_RAZMER,
  (q, i) => [{ t: `${i + 1}. ${q.stroka}`, zh: true, k: 1.1 }, { t: q.avtor, c: SERYY, dx: 6 }, { lin: 1, dx: 6 }],
  (q, i) => [{ t: `${i + 1}. ${q.stroka}`, zh: true }, otvet(q.otvet[0].toUpperCase() + q.otvet.slice(1)), { t: q.poyasnenie, dx: 6 }]);
const BUKVY = ['А', 'Б', 'В', 'Г'];
const trenSredstvo = list('Найди приём', 'какой приём создают слова в скобках? Обведи букву', Z_SREDSTVO,
  (q, i) => [{ t: `${i + 1}. ${q.stroka}`, zh: true }, { t: `(${q.slova})`, c: SERYY, dx: 6 }, { kol: q.varianty.map((v, k) => `${BUKVY[k]}) ${v}`), dx: 6 }],
  (q, i) => [{ t: `${i + 1}. ${q.stroka}`, zh: true }, otvet(`${BUKVY[q.otvet]}) ${q.varianty[q.otvet]}`), { t: q.poyasnenie, dx: 6 }]);
const trenTema = list('Подбери тему', 'о чём стихотворение прежде всего? Обведи букву', TREN_TEMA,
  (q, i) => [{ t: `${i + 1}. ${q.avtor}, ${q.nazvanie}`, zh: true }, ...q.varianty.map((v, k) => ({ t: `${BUKVY[k]}) ${v}`, dx: 6 }))],
  (q, i) => [{ t: `${i + 1}. ${q.avtor}, ${q.nazvanie}`, zh: true }, otvet(`${BUKVY[q.otvet]}) ${q.varianty[q.otvet]}`), { t: q.poyasnenie, dx: 6 }]);

const KAK_RIFMA = {
  АБАБ: 'Перекрёстная: первая строка рифмуется с третьей, вторая с четвёртой.',
  ААББ: 'Парная: рифмуются соседние строки.',
  АББА: 'Кольцевая: первая строка рифмуется с четвёртой, вторая с третьей.',
  АБВБ: 'Рифмуются только вторая и четвёртая строки, остальные без пары.',
  ААБВВБ: 'Шестистишие: две пары соседних строк, а третья рифмуется с шестой.',
};
export const Z_RIFMA = [['pushkin-pamyatnik', 0], ['pushkin-uznik', 0], ['lermontov-parus', 0], ['lermontov-listok', 0], ['tyutchev-osen', 2], ['esenin-bereza', 0], ['lermontov-tuchi', 0], ['pushkin-zimnee-utro', 0]].map(([id, k]) => {
  const r = RAZBOR_BY_ID[id];
  const slova = razbitStih(r.stroki.join('\n')).strofy[k].map((s) => s.match(/[а-яё]+(?=[^а-яё]*$)/i)[0]);
  return { nazv: `${r.avtor}, «${r.nazvanie}», строфа ${k + 1}`, slova, shema: r.shemy[k] };
});
const trenRifma = list('Определи рифмовку', 'даны последние слова строк: обозначь рифмы буквами и назови вид', Z_RIFMA,
  (q, i) => [{ t: `${i + 1}. ${q.slova.join(' / ')}`, zh: true }, { t: q.nazv, c: SERYY, dx: 6 }, { lin: 1, dx: 6 }],
  (q, i) => [{ t: `${i + 1}. ${q.slova.join(' / ')}`, zh: true }, otvet(q.shema), { t: KAK_RIFMA[q.shema], dx: 6 }]);

const RAZBORY_LISTY = [
  ['uznik', 'pushkin-uznik', 'Пушкин, «Узник»'],
  ['zimnee-utro', 'pushkin-zimnee-utro', 'Пушкин, «Зимнее утро»'],
  ['nyane', 'pushkin-nyane', 'Пушкин, «Няне»'],
  ['parus', 'lermontov-parus', 'Лермонтов, «Парус»'],
  ['tuchi', 'lermontov-tuchi', 'Лермонтов, «Тучи»'],
  ['vesennyaya-groza', 'tyutchev-groza', 'Тютчев, «Весенняя гроза»'],
  ['osen', 'tyutchev-osen', 'Тютчев, «Есть в осени первоначальной…»'],
  ['bereza', 'esenin-bereza', 'Есенин, «Берёза»'],
];

const spisok = [
  { id: 'plan-5-6', n: 'План анализа стихотворения, 5–6 класс', alt: 'восемь пунктов с началом фразы для каждого', t: 'План, 5–6 класс', listy: listy(listPlan('План анализа, 5–6 класс', 'восемь пунктов и начало фразы для каждого', PLANY.m56)) },
  { id: 'plan-7-9', n: 'План анализа стихотворения, 7–9 класс', alt: 'девять пунктов полного плана с пояснениями', t: 'План, 7–9 класс', listy: listy(listPlan('План анализа, 7–9 класс', 'девять пунктов и начало фразы для каждого', PLANY.s79)) },
  { id: 'blank', n: 'Бланк для анализа стихотворения', alt: 'пункты плана и строчки для записи', t: 'Бланк разбора', listy: listy(listBlank) },
  { id: 'razmery', n: 'Стихотворные размеры: шпаргалка', alt: 'ямб, хорей, дактиль, амфибрахий и анапест со схемами', t: 'Шпаргалка: размеры', listy: listy(listRazmery) },
  { id: 'sredstva', n: 'Средства выразительности: шпаргалка', alt: 'шесть приёмов со строками из стихов', t: 'Шпаргалка: приёмы', listy: listy(listSredstva) },
  { id: 'vecher', n: 'Как подготовить разбор за вечер', alt: 'шесть шагов от чтения до проверки', t: 'Памятка: разбор за вечер', listy: listy(listVecher) },
  ...RAZBORY_LISTY.map(([slug, id, nazv]) => ({ id: slug, n: `Анализ стихотворения: ${nazv}`, alt: `${nazv}: текст, сведения и полный разбор на двух листах`, t: nazv, listy: listRazbor(id) })),
  { id: 'tren-razmery', n: 'Определи размер: задания', alt: 'восемь строк из стихов и лист с ответами', t: 'Определи размер, с ответами', listy: dva(trenRazmer) },
  { id: 'tren-sredstva', n: 'Найди приём: задания', alt: 'восемь цитат с вариантами и лист с ответами', t: 'Найди приём, с ответами', listy: dva(trenSredstvo) },
  { id: 'tren-tema', n: 'Подбери тему: задания', alt: 'восемь стихотворений с вариантами темы и ответы', t: 'Подбери тему, с ответами', listy: dva(trenTema) },
  { id: 'tren-rifma', n: 'Определи рифмовку: задания', alt: 'восемь строф, схемы рифм и лист с ответами', t: 'Определи рифмовку, с ответами', listy: dva(trenRifma) },
];

const znak = '<rect x="24" y="18" width="72" height="58" fill="#fff3c9" stroke="#222" stroke-width="1.4"/><path d="M32 30H88M32 40H80M32 50H88M32 60H72" stroke="#222" stroke-width="1.2"/>';

export const NABORY = {
  stih: nabor('analiz-stihotvoreniya', spisok, [0, 3, 6, '#b30062'], ['Анализ стихотворения', 'план и 16 разборов', znak]),
};

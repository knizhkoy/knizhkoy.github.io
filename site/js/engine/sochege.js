// Движок страницы «Сочинение ЕГЭ 2027 по русскому языку»:
// счёт слов по утверждённой демоверсии ФИПИ 2027, баллы К1–К10 (максимум 22), разбор черновика и страницы PDF.
import { shirina } from './shirina.js';
import { FAQ, KRITERII, MAX_BALLOV, MIN_SLOV, PLAN_VREMYA, PRAVILA_SLOV, STRUKTURA, TRETYA_PROVERKA, ZA_CHTO_NOL } from './sochege-dannye.js';
import { KLISHE, KLISHE_RAZDELY } from './sochege-klishe.js';
import { PROBLEMY } from './sochege-problemy.js';
import { TEKSTY_1 } from './sochege-teksty-1.js';
import { TEKSTY_2 } from './sochege-teksty-2.js';
import { TRENAZHER } from './sochege-trenazher.js';

export const TEKSTY = [...TEKSTY_1, ...TEKSTY_2];
export { FAQ, KLISHE, KLISHE_RAZDELY, KRITERII, MAX_BALLOV, MIN_SLOV, PLAN_VREMYA, PRAVILA_SLOV, PROBLEMY, STRUKTURA, TRETYA_PROVERKA, TRENAZHER, ZA_CHTO_NOL };

const skl = (n, odin, dva, mnogo) => {
  const k = Math.abs(Number(n) || 0) % 100;
  const e = k % 10;
  return `${n}\u00a0${k > 10 && k < 20 ? mnogo : e === 1 ? odin : e >= 2 && e <= 4 ? dva : mnogo}`;
};

export const slovTekst = (n) => skl(n, 'слово', 'слова', 'слов');
export const abzacyTekst = (n) => skl(n, 'абзац', 'абзаца', 'абзацев');
export const ballovTekst = (n) => skl(n, 'балл', 'балла', 'баллов');

// Сокращённые слова при подсчёте не учитываются (сноска 1 к критериям).
const SOKR = new Set([
  'т.е.', 'т.д.', 'т.п.', 'т.к.', 'т.н.', 'т.', 'е.', 'д.', 'п.', 'др.', 'пр.',
  'г.', 'гг.', 'см.', 'стр.', 'напр.', 'предл.', 'ср.',
]);

/**
 * Подсчёт слов по правилам демоверсии ЕГЭ 2027:
 * – учитываются самостоятельные и служебные части речи;
 * – всё, что написано без пробела, считают одним словом («всё-таки» – 1, «всё же» – 2);
 * – инициалы с фамилией – одно слово («М.Ю. Лермонтов» – 1);
 * – цифры, знаки препинания, сокращения и пометы вроде «сочинение» / «смотрите на обороте» не считаются («5 лет» – 1).
 */
export function schitatSlova(tekst) {
  return String(tekst || '')
    .replace(/^\s*(?:сочинение|смотрите на обороте)[\s.:]*(?:27)?[\s.:]*$/gimu, '')
    .replace(/(^|[\s«„"(])[А-ЯЁ]\.\s?(?:[А-ЯЁ]\.\s?)?(?=[А-ЯЁ][а-яё])/gu, '$1')
    .split(/\s+/)
    .filter((s) => {
      const chistoe = s.replace(/^[«„“"'([]+|[»“”"')\],;:!?…]+$/g, '');
      if (!chistoe) return false;
      if (!/[А-Яа-яЁёA-Za-z]/.test(chistoe)) return false;
      if (/^[IVXLC]+[.,]?$/.test(chistoe)) return false;
      if (SOKR.has(chistoe.toLowerCase())) return false;
      return true;
    }).length;
}

export const abzacy = (tekst) => String(tekst || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
export const schitatAbzacy = (tekst) => abzacy(tekst).length;

export const formatTekst = (predl) => predl.map((s, i) => `(${i + 1}) ${s}`).join(' ');

const NE_POVTOR = new Set([
  'только', 'если', 'чтобы', 'потому', 'поэтому', 'также', 'тоже', 'очень', 'этот', 'этого', 'этой', 'этом', 'этому',
  'быть', 'была', 'были', 'было', 'будет', 'есть', 'когда', 'себе', 'себя', 'свой', 'своя', 'свои', 'свою', 'своей',
  'своих', 'который', 'которая', 'которое', 'которые', 'даже', 'через', 'перед', 'после', 'теперь', 'него', 'неё',
  'ними', 'предложении', 'предложениях', 'предложения', 'предложение', 'автор', 'автора', 'автору', 'автором',
  'тексте', 'текста', 'герой', 'героя', 'пример', 'примера', 'примеры', 'позиция', 'позиции',
]);

/** Слова от 4 букв, встретившиеся в одной форме 4 раза и больше. */
export function naytiPovtory(tekst) {
  const karta = new Map();
  for (const w of String(tekst || '').toLowerCase().match(/[а-яё]{4,}/g) || []) {
    if (!NE_POVTOR.has(w)) karta.set(w, (karta.get(w) || 0) + 1);
  }
  return [...karta]
    .filter(([, n]) => n >= 4)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([slovo, skolko]) => ({ slovo, skolko }));
}

export const tekstPoId = (id) => TEKSTY.find((t) => t.id === id) || null;
export const tekstPoTeme = (tema) => TEKSTY.find((t) => t.tema === String(tema || '').trim()) || null;

const oshVBall = (n) => {
  const v = Math.max(0, Number(n) || 0);
  if (v === 0) return 3;
  if (v <= 2) return 2;
  if (v <= 4) return 1;
  return 0;
};

/**
 * Подсчёт баллов К1–К10 (максимум 22) по правилам демоверсии ЕГЭ 2027.
 * При объёме < 150 слов или отсутствии опоры на текст по всем критериям 0 баллов.
 * При К1 = 0 по К2 и К3 также 0 баллов.
 */
export function poschitatBally(p = {}) {
  const slov = Math.max(0, Number(p.slov) || 0);
  const opora = p.opora !== false;
  const nol = (prichina) => ({
    K1: 0, K2: 0, K3: 0, K4: 0, K5: 0, K6: 0, K7: 0, K8: 0, K9: 0, K10: 0,
    soderzh: 0, oform: 0, gramot: 0, vsego: 0, nol: true, prichina,
  });

  if (slov < MIN_SLOV) {
    return nol(`Пока меньше ${MIN_SLOV} слов: за такую работу по всем критериям ставят 0 баллов.`);
  }
  if (!opora) {
    return nol('Отметьте первый пункт самопроверки: работу без опоры на текст не оценивают, а за сплошной пересказ ставят 0 по всем критериям.');
  }

  const K1 = p.k1 ? 1 : 0;
  let K2 = 0;
  let K3 = 0;
  if (K1 === 1) {
    const p1 = Boolean(p.p1);
    const p2 = Boolean(p.p2);
    const svyaz = Boolean(p.svyaz);
    if (p1 && p2 && svyaz) K2 = 3;
    else if (p1 && p2) K2 = 2;
    else if (p1 || p2) K2 = 1;
    else K2 = 0;

    if (p.k3 === 'full' || p.k3 === 2 || p.k3 === '2') K3 = 2;
    else if (p.k3 === 'part' || p.k3 === 1 || p.k3 === '1') K3 = 1;
    else K3 = 0;
  }

  const K4 = p.k4 === false || p.k4 === 0 || p.k4 === '0' ? 0 : 1;
  const lo = Math.max(0, Number(p.logOsh) || 0);
  const K5 = lo === 0 ? 2 : lo <= 2 ? 1 : 0;
  const K6 = p.k6 === false || p.k6 === 0 || p.k6 === '0' ? 0 : 1;

  const K7 = oshVBall(p.orfOsh);
  const K8 = oshVBall(p.punkOsh);
  const K9 = oshVBall(p.gramOsh);
  const K10 = oshVBall(p.rechOsh);

  const soderzh = K1 + K2 + K3;
  const oform = K4 + K5 + K6;
  const gramot = K7 + K8 + K9 + K10;
  const vsego = soderzh + oform + gramot;

  return {
    K1, K2, K3, K4, K5, K6, K7, K8, K9, K10,
    soderzh, oform, gramot, vsego, nol: false,
    prichina: K1 === 0 ? 'По К1 пока 0, поэтому и по К2, и по К3 тоже 0.' : '',
  };
}

const norm = (s) => String(s || '').toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
/** Слова проблемы, полностью переписанной из задания: в объём они не входят (сноска 2 демоверсии). */
export function slovaZadaniya(tema, tekst) {
  const t = norm(tema);
  return t.split(' ').length >= 3 && ` ${norm(tekst)} `.includes(` ${t} `) ? schitatSlova(tema) : 0;
}

/** Полный разбор черновика. */
export function razobratChernovik({ tema = '', chernovik = '', proverka = {} } = {}) {
  const tekst = String(chernovik || '').trim();
  const minus = slovaZadaniya(tema, tekst);
  const slov = Math.max(0, schitatSlova(tekst) - minus);
  const [status, sovet] = slov === 0
    ? ['malo', 'Начните с прямого ответа на вопрос задания: одного-двух предложений достаточно.']
    : slov < MIN_SLOV
      ? ['malo', `До минимума не хватает: ${slovTekst(MIN_SLOV - slov)}. Проверьте, есть ли пояснения к обоим примерам, связь и пример-аргумент.`]
      : slov < 180
        ? ['norm', 'Минимум 150 слов набран, но рабочий запас небольшой. Обычно удобно писать 180–260 слов.']
        : slov <= 280
          ? ['ok', 'Объём достаточный. Теперь пройдите по пунктам самопроверки.']
          : ['norm', 'Объём большой: проверьте, нет ли повторов и ухода от вопроса, и рассчитайте время на переписывание.'];

  return {
    tema: String(tema || '').trim(),
    tekst,
    slov,
    minus,
    abzacy: schitatAbzacy(tekst),
    povtory: naytiPovtory(tekst),
    bally: poschitatBally({ ...proverka, slov }),
    status,
    sovet,
  };
}

/** Страницы PDF для кнопки «Скачать PDF» (рисует listyPdf из engine/list-pdf.js). */
export function stranicyPdf(dannye) {
  const r = razobratChernovik(dannye);
  const NIZ = 278;
  const clean = (s) => String(s || '').replace(/\u2014/g, '–').replace(/[→←≥≤⌫]/g, '');
  const pages = [[
    { t: 'Сочинение ЕГЭ 2027: черновик', x: 105, y: 18, size: 7 },
    { t: r.tekst ? `${slovTekst(r.slov)}, ${abzacyTekst(r.abzacy)}` : 'не менее 150 слов, каждая часть с нового абзаца', x: 105, y: 26, size: 4.8, c: '#444444' },
  ]];
  let y = 38;
  const mesto = (h) => { if (y + h > NIZ) { pages.push([]); y = 20; } };
  const abzac = (txt, o = {}) => {
    const size = o.size ?? 4.8;
    let st = '';
    const pechat = () => { mesto(0); pages.at(-1).push({ t: st, x: 14, y, size, sleva: true, ...o }); y += size * 1.38; };
    for (const s of clean(txt).split(/\s+/).filter(Boolean)) {
      const p = st ? `${st} ${s}` : s;
      if (st && shirina(p, size, o.zhirno) > 172) { pechat(); st = s; } else st = p;
    }
    if (st) pechat();
  };
  const razdel = (t) => { mesto(16); y += 3; abzac(t, { size: 5.2, zhirno: true, c: '#b30062' }); y += 0.8; };

  razdel('Вопрос задания 27');
  abzac(r.tema || 'Запишите вопрос своего варианта: ______________________________');
  if (!r.tekst) {
    razdel('Краткий план');
    STRUKTURA.forEach((s) => { abzac(`${s.chast} (${s.obem})`); y += 0.4; });
  }
  razdel('Черновик');
  if (r.tekst) {
    for (const a of abzacy(r.tekst)) { abzac(a); y += 2; }
  } else {
    for (y += 4; y <= 232; y += 9) pages.at(-1).push({ d: `M14 ${y}L196 ${y}`, m: [0, 0, 1], stroke: '#888888', lw: 0.25 });
  }
  mesto(r.bally.prichina ? 32 : 20);
  razdel('Самопроверка (К1–К10)');
  const b = r.bally;
  if (b.nol) {
    if (r.tekst) abzac(b.prichina);
    else {
      abzac('Допишите черновик, сосчитайте слова (не менее 150) и поставьте себе баллы:');
      abzac('К1 ___/1, К2 ___/3, К3 ___/2, К4 ___/1, К5 ___/2, К6 ___/1,');
      abzac('К7 ___/3, К8 ___/3, К9 ___/3, К10 ___/3. Итого: ___ из 22.');
    }
  } else {
    abzac(`К1 – ${b.K1}/1, К2 – ${b.K2}/3, К3 – ${b.K3}/2, К4 – ${b.K4}/1, К5 – ${b.K5}/2, К6 – ${b.K6}/1.`);
    abzac(`К7 – ${b.K7}/3, К8 – ${b.K8}/3, К9 – ${b.K9}/3, К10 – ${b.K10}/3. Итого: ${b.vsego} из ${MAX_BALLOV}.`);
    if (b.prichina) abzac(b.prichina);
  }
  return pages;
}

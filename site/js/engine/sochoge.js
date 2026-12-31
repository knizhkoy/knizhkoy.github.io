// Движок страницы «Сочинение ОГЭ 2027»: счёт слов по правилам ФИПИ, баллы СК1–СК4, разбор черновика и страницы PDF.
import { shirina } from './shirina.js';
import { PONYATIYA } from './sochoge-ponyatiya.js';
import { OBRAZCY } from './sochoge-obrazcy.js';
import { FAQ, KLISHE_BEZ_SHTAMPOV, KRITERII_GK, KRITERII_SK, NAYDI_OSHIBKU, PLAN_60, VIDY, VIDY_OSHIBOK, VOPROSY_TEST, ZA_CHTO_NOL } from './sochoge-oshibki.js';

export { FAQ, KLISHE_BEZ_SHTAMPOV, KRITERII_GK, KRITERII_SK, NAYDI_OSHIBKU, OBRAZCY, PLAN_60, PONYATIYA, VIDY, VIDY_OSHIBOK, VOPROSY_TEST, ZA_CHTO_NOL };

export const MIN_SLOV = 70;
export const POROG_GK = 140;

const skl = (n, odin, dva, mnogo) => {
  const k = Math.abs(Number(n) || 0) % 100;
  const e = k % 10;
  return `${n}\u00a0${k > 10 && k < 20 ? mnogo : e === 1 ? odin : e >= 2 && e <= 4 ? dva : mnogo}`;
};
export const slovTekst = (n) => skl(n, 'слово', 'слова', 'слов');
export const abzacyTekst = (n) => skl(n, 'абзац', 'абзаца', 'абзацев');
export const ballovTekst = (n) => skl(n, 'балл', 'балла', 'баллов');

// Сокращённые слова при подсчёте не учитываются (сноска 4 демоверсии).
const SOKR = new Set(['т.е.', 'т.д.', 'т.п.', 'т.к.', 'т.н.', 'т.', 'е.', 'д.', 'п.', 'др.', 'пр.', 'г.', 'гг.', 'см.', 'стр.', 'напр.', 'предл.']);

/**
 * Подсчёт слов по сноске 4 демоверсии ОГЭ 2027:
 * – считаются самостоятельные и служебные слова; написанное без пробела – одно слово («всё-таки» – 1, «всё же» – 2);
 * – инициалы с фамилией – одно слово («М.Ю. Лермонтов»);
 * – цифры, знаки препинания, сокращённые слова и пометы вроде «сочинение» не учитываются («5 лет» – 1).
 */
export function schitatSlova(tekst) {
  return String(tekst || '')
    .replace(/^\s*(?:сочинение|смотрите на обороте)[\s.:]*(?:13\.[123])?[\s.:]*$/gimu, '')
    .replace(/(^|[\s«„"(])[А-ЯЁ]\.\s?(?:[А-ЯЁ]\.\s?)?(?=[А-ЯЁ][а-яё])/gu, '$1')
    .split(/\s+/)
    .filter((s) => {
      const chistoe = s.replace(/^[«„"'([]+|[»“"')\],;:!?…]+$/g, '');
      return /[А-Яа-яЁёA-Za-z]/.test(chistoe) && !/^[IVXLC]+[.,]?$/.test(chistoe) && !SOKR.has(chistoe.toLowerCase());
    }).length;
}

const abzacy = (tekst) => String(tekst || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
/** Количество непустых абзацев. */
export const schitatAbzacy = (tekst) => abzacy(tekst).length;

// Служебные слова и слова, без которых в сочинении не обойтись: их повтор не ошибка.
const NE_POVTOR = new Set([
  'только', 'если', 'чтобы', 'потому', 'поэтому', 'также', 'тоже', 'очень', 'этот', 'этого', 'этой', 'этом', 'этому', 'быть', 'была', 'были', 'было', 'будет', 'есть',
  'когда', 'себе', 'себя', 'свой', 'своя', 'свои', 'свою', 'своей', 'своих', 'который', 'которая', 'которое', 'которые', 'даже', 'через', 'перед', 'после', 'теперь', 'него', 'неё', 'ними',
  'предложении', 'предложениях', 'предложения', 'предложение',
]);

/** Слова от 4 букв, которые встретились в одной форме 4 раза и больше. */
export function naytiPovtory(tekst) {
  const karta = new Map();
  for (const w of String(tekst || '').toLowerCase().match(/[а-яё]{4,}/g) || []) {
    if (!NE_POVTOR.has(w)) karta.set(w, (karta.get(w) || 0) + 1);
  }
  return [...karta].filter(([, n]) => n >= 4).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([slovo, skolko]) => ({ slovo, skolko }));
}

/** Вид сочинения по номеру задания. */
export const poluchitVid = (id) => VIDY.find((v) => v.id === id) || VIDY[0];
/** Образец с такой темой, если тема взята со страницы. */
export const obrazecPoTeme = (tema) => OBRAZCY.find((o) => o.tema === String(tema || '').trim());

/** Баллы самопроверки по СК1–СК4. opora – сочинение по этому тексту и на вопрос своего варианта, не пересказ. */
export function poschitatBally({ slov = 0, opora = false, sk1 = false, primer1 = false, poyasn1 = false, primer2 = false, poyasn2 = false, logOsh = 0, kompOk = false }) {
  const nol = (prichina) => ({ sk1: 0, sk2: 0, sk3: 0, sk4: 0, vsego: 0, nol: true, prichina });
  if (slov < MIN_SLOV) return nol(`Пока меньше ${MIN_SLOV} слов: за такое сочинение по СК1–СК4 ставят 0 баллов.`);
  if (!opora) return nol('Отметьте первый пункт самопроверки: сочинение без опоры на текст, сплошной пересказ или ответ на другой вопрос баллов не приносят.');
  const b1 = sk1 ? 1 : 0;
  // Каждый пример даёт 1 балл, пояснение к нему – ещё 1: так складываются все строки таблицы СК2.
  const b2 = [[primer1, poyasn1], [primer2, poyasn2]].reduce((s, [p, e]) => s + (p ? 1 + (e ? 1 : 0) : 0), 0);
  const lo = Number(logOsh) || 0;
  const b3 = lo === 0 ? 2 : lo <= 2 ? 1 : 0;
  const b4 = kompOk ? 1 : 0;
  return { sk1: b1, sk2: b2, sk3: b3, sk4: b4, vsego: b1 + b2 + b3 + b4, nol: false, prichina: '' };
}

/** Хватает ли слов для оценки грамотности. */
export function gramotnost(slov, izlozhenie) {
  const iz = Math.max(0, Math.floor(Number(izlozhenie) || 0));
  if (!iz) return '';
  if (iz < 70) return 'В изложении меньше 70 слов: его не засчитают.';
  if (slov < MIN_SLOV) return 'Когда в сочинении будет 70 слов, посчитаем объём двух работ вместе.';
  const v = slov + iz;
  return v >= POROG_GK ? `Вместе с изложением ${slovTekst(v)}: грамотность оценят.` : `Вместе с изложением ${slovTekst(v)}. Нужно не менее ${POROG_GK}, иначе за грамотность 0 баллов.`;
}

/** Полный разбор черновика. */
export function razobratChernovik({ vidId, tema, chernovik, izlozhenie = 0, proverka = {} }) {
  const tekst = String(chernovik || '').trim();
  const slov = schitatSlova(tekst);
  const [status, sovet] = slov === 0
    ? ['malo', 'Начните с ответа на вопрос темы: одного-двух предложений достаточно.']
    : slov < MIN_SLOV
      ? ['malo', `До минимума не хватает: ${slovTekst(MIN_SLOV - slov)}. Проверьте, есть ли два примера и пояснение к каждому.`]
      : slov < 85
        ? ['norm', 'Минимум набран, но запас маленький. Посмотрите, не слишком ли коротки пояснения.']
        : ['ok', 'Объём достаточный. Теперь пройдите по пунктам самопроверки.'];
  return { vid: poluchitVid(vidId), tema, tekst, slov, abzacy: schitatAbzacy(tekst), povtory: naytiPovtory(tekst), gram: gramotnost(slov, izlozhenie), bally: poschitatBally({ ...proverka, slov }), status, sovet };
}

/** Страницы PDF для кнопки «Скачать PDF» (рисует listyPdf из list-pdf.js). */
export function stranicyPdf(dannye) {
  const r = razobratChernovik(dannye);
  const NIZ = 278;
  const clean = (s) => String(s || '').replace(/\u2014/g, '–');
  const pages = [[
    { t: `Сочинение ОГЭ ${r.vid.id}: черновик`, x: 105, y: 18, size: 7 },
    { t: r.tekst ? `${slovTekst(r.slov)}, ${abzacyTekst(r.abzacy)}` : 'не менее 70 слов, каждая часть с нового абзаца', x: 105, y: 26, size: 4.8, c: '#444444' },
  ]];
  let y = 38;
  const mesto = (h) => { if (y + h > NIZ) { pages.push([]); y = 20; } };
  const abzac = (txt, o = {}) => {
    const size = o.size ?? 4.8;
    let st = '';
    const pechat = () => { mesto(0); pages.at(-1).push({ t: st, x: 14, y, size, sleva: true, ...o }); y += size * 1.38; };
    for (const s of clean(txt).split(/\s+/).filter(Boolean)) {
      const p = st ? `${st} ${s}` : s;
      if (st && shirina(p, size, o.zhirno) > 180) { pechat(); st = s; } else st = p;
    }
    if (st) pechat();
  };
  const razdel = (t) => { mesto(16); y += 3; abzac(t, { size: 5.2, zhirno: true, c: '#b30062' }); y += 0.8; };

  razdel('Тема');
  abzac(r.tema || 'Запишите тему своего варианта: ______________________________');
  razdel('План');
  r.vid.plan.forEach(([p, v], i) => { abzac(`${i + 1}. ${p}. ${v}`); y += 0.8; });
  razdel('Черновик');
  if (r.tekst) for (const a of abzacy(r.tekst)) { abzac(a); y += 2; }
  else for (y += 4; y <= 232; y += 9) pages.at(-1).push({ d: `M14 ${y}L196 ${y}`, m: [0, 0, 1], stroke: '#888888', lw: 0.25 });
  mesto(34);
  razdel('Самопроверка');
  if (r.bally.nol) abzac(r.tekst ? r.bally.prichina : 'Допишите черновик, сосчитайте слова и поставьте себе баллы: СК1 ___ из 1, СК2 ___ из 4, СК3 ___ из 2, СК4 ___ из 1.');
  else abzac(`СК1 – ${r.bally.sk1} из 1, СК2 – ${r.bally.sk2} из 4, СК3 – ${r.bally.sk3} из 2, СК4 – ${r.bally.sk4} из 1. Всего ${r.bally.vsego} из 8.`);
  if (r.gram) abzac(r.gram);
  return pages;
}
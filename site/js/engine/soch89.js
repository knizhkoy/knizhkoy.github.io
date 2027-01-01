// Движок набора страниц «Сочинения 8 и 9 класс»: темы, образцы, сборка черновика, подсчёт слов и PDF.
import { TEMY_8, VIDY_8 } from './soch89-slova-8.js';
import { TEMY_9, VIDY_9 } from './soch89-slova-9.js';
import {
  OBRAZCY_8,
  OSHIBKI_8,
  VOPROSY_FAQ_8,
  VOPROSY_PROVERKA_8,
} from './soch89-obrazcy-8.js';
import {
  OBRAZCY_9,
  OSHIBKI_9,
  VOPROSY_FAQ_9,
  VOPROSY_PROVERKA_9,
} from './soch89-obrazcy-9.js';
import { shirina } from './shirina.js';

export const KLASSY = [8, 9];
export const NORMY = {
  8: [200, 320],
  9: [230, 350],
};
export const NORMY_KOROTKIE = [120, 160];

export const VIDY = { 8: VIDY_8, 9: VIDY_9 };
export const TEMY = [...TEMY_8, ...TEMY_9];
export const OBRAZCY = [...OBRAZCY_8, ...OBRAZCY_9];
export const OSHIBKI = { 8: OSHIBKI_8, 9: OSHIBKI_9 };
export const VOPROSY_PROVERKA = [...VOPROSY_PROVERKA_8, ...VOPROSY_PROVERKA_9];
export const VOPROSY_FAQ = { 8: VOPROSY_FAQ_8, 9: VOPROSY_FAQ_9 };

export const BANK_SLOV = {
  8: [
    ['Вступление и тезис', 'произведение, замысел, автор, герой, характер, конфликт, проблема, эпоха, название, композиция'],
    ['Характеристика героя', 'честность, достоинство, малодушие, смелость, доброта, слабость, гордость, совесть, поступок, выбор'],
    ['Средства выразительности', 'эпитет, метафора, сравнение, контраст, деталь, портрет, ремарка, ирония, сатира, гротеск'],
    ['Связки и переходы', 'прежде всего, однако, кроме того, напротив, тем не менее, таким образом, следовательно, во-первых, во-вторых'],
    ['Работа с текстом', 'эпизод, сцена, монолог, реплика, цитата, финал, кульминация, развязка, завязка, пейзаж'],
    ['Оценка и вывод', 'убедительно, точно, справедливо, спорно, неожиданно, доказать, подтвердить, раскрыть, показать, подчеркнуть'],
  ],
  9: [
    ['Анализ и композиция', 'экспозиция, завязка, кульминация, развязка, отступление, эпилог, композиция, строфа, сюжет, фабула'],
    ['Образ и позиция автора', 'идеал, мировоззрение, противоречие, эволюция, психология, дневник, портрет, репутация, судьба, характер'],
    ['Направления и жанры', 'классицизм, сентиментализм, романтизм, реализм, комедия, роман в стихах, поэма, повесть, элегия'],
    ['Связки рассуждения', 'следовательно, по сути, впрочем, наряду с этим, иными словами, вместе с тем, пожалуй, именно поэтому'],
    ['Точные глаголы', 'изображать, противопоставлять, подчёркивать, разоблачать, осмыслять, передавать, сопоставлять, опровергать'],
    ['Вывод и обобщение', 'нравственный выбор, цена поступка, верность себе, живое чувство, равнодушие, ответственность, правда'],
  ],
};

const SLUZHEBNYE = new Set([
  'или', 'как', 'что', 'где', 'при', 'без', 'для', 'над', 'под', 'про', 'через',
  'это', 'всё', 'все', 'она', 'они', 'оно', 'ему', 'его', 'там', 'тут',
  'уже', 'ещё', 'вот', 'был', 'была', 'было', 'были', 'быть', 'есть', 'нет',
  'тоже', 'даже', 'очень', 'чтобы', 'потом', 'так', 'тебе', 'себя', 'мне', 'нас', 'вас',
  'который', 'которая', 'которое', 'которые', 'того', 'этом', 'этой', 'этих', 'всегда', 'только',
  'потому', 'когда', 'если', 'хотя', 'ведь', 'себе', 'свой', 'своя', 'своё', 'свои', 'своей', 'своих',
  'более', 'менее', 'лишь', 'почти', 'разве', 'между', 'после', 'перед', 'около', 'вместе',
]);

/** Подсчёт слов (буквы/цифры; слова через дефис считаются одним словом; одиночные тире не считаются). */
export function podschetSlov(text) {
  const s = String(text ?? '').trim();
  if (!s) return 0;
  const m = s.match(/[А-Яа-яЁёA-Za-z0-9]+(?:[-–][А-Яа-яЁёA-Za-z0-9]+)*/g);
  return m ? m.length : 0;
}

/** Подсчёт предложений по знакам завершения (. ! ? ...). */
export function podschetPredlozheniy(text) {
  const s = String(text ?? '').trim();
  if (!s) return 0;
  const chasti = s.split(/[.!?…]+/).map((x) => x.trim()).filter((x) => podschetSlov(x) > 0);
  return chasti.length;
}

/** Поиск повторяющихся слов длиной от 4 букв (без частых служебных слов). */
export function poiskPovtorov(text) {
  const s = String(text ?? '').toLowerCase();
  const slova = s.match(/[а-яё]{4,}/g) ?? [];
  const schet = new Map();
  for (const w of slova) {
    if (SLUZHEBNYE.has(w)) continue;
    schet.set(w, (schet.get(w) ?? 0) + 1);
  }
  return [...schet.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ru'))
    .map(([slovo, skolko]) => ({ slovo, skolko }));
}

/** Правильное окончание для существительного после числа. */
export function skl(n, one, two, five) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
}

export const slovTekst = (n) => `${n}\u00a0${skl(n, 'слово', 'слова', 'слов')}`;
export const predlTekst = (n) => `${n}\u00a0${skl(n, 'предложение', 'предложения', 'предложений')}`;

export function vidNazvanie(kod, klass) {
  if (klass && VIDY[Number(klass)]) {
    const found = VIDY[Number(klass)].find(([v]) => v === kod);
    if (found) return found[1];
  }
  for (const k of KLASSY) {
    const found = VIDY[k].find(([v]) => v === kod);
    if (found) return found[1];
  }
  return kod;
}

export function temyPoKlassu(klass, vid = 'vse') {
  const k = Number(klass);
  return TEMY.filter((t) => t.k === k && (vid === 'vse' || t.vid === vid));
}

export function poluchitTemu(id) {
  return TEMY.find((x) => x.id === id) ?? null;
}

export function obrazcyPoKlassu(klass) {
  return OBRAZCY.filter((x) => x.k === Number(klass));
}

/** Собирает черновик из начала, ответов на пункты плана и конца; возвращает статистику и подсказку по объёму. */
export function sobratChernovik({ klass, nachalo = '', otvety = [], konec = '', rezhim = 'polnyy' }) {
  const kuski = [nachalo, ...otvety, konec]
    .map((x) => String(x ?? '').trim())
    .filter(Boolean)
    .map((x) => (/[.!?…»"]$/.test(x) ? x : `${x}.`));
  const tekst = kuski.join(' ');
  const slov = podschetSlov(tekst);
  const predl = podschetPredlozheniy(tekst);
  const povtory = poiskPovtorov(tekst);
  const [min, max] = rezhim === 'korotkiy' ? NORMY_KOROTKIE : (NORMY[Number(klass)] ?? NORMY[8]);
  let status = 'norma';
  let sovet = `Объём подходит для ${klass}\u00a0класса (${min}–${max}\u00a0слов).`;
  if (slov === 0) {
    status = 'pusto';
    sovet = 'Выберите начало, ответьте на вопросы плана или выберите конец – черновик появится здесь.';
  } else if (slov < min) {
    status = 'malo';
    sovet = `Пока не хватает ${slovTekst(min - slov)} до обычного объёма (${min}–${max}\u00a0слов).`;
  } else if (slov > max) {
    status = 'mnogo';
    sovet = `Текст получился длиннее обычного (${min}–${max}\u00a0слов). Проверьте, нет ли повторов и лишних отступлений.`;
  }
  return { tekst, slov, predl, povtory, min, max, status, sovet };
}

/** План выбранной темы и черновик – страницы А4 для PDF (engine/list-pdf.js). */
export function stranicyPdf({ klass, tema, chernovik }) {
  const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
  const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
  const lin = (y) => ({ d: `M14 ${y}L196 ${y}`, m: [0, 0, 1], stroke: '#888888', lw: 0.25 });
  const razb = (txt, size, maxW = 172) => {
    const out = [''];
    for (const s of String(txt).split(/\s+/).filter(Boolean)) {
      const p = out.at(-1) ? `${out.at(-1)} ${s}` : s;
      if (out.at(-1) && shirina(p, size) > maxW) out.push(s);
      else out[out.length - 1] = p;
    }
    return out;
  };
  const zag = `Сочинение, ${klass} класс`;
  const list = [[T(zag, 105, 18, 7, { zhirno: true }), ...razb(tema.t, 4.8, 172).map((s, i) => T(s, 105, 25.5 + i * 6.4, 4.8, { c: '#444444' }))]];
  let y = 39;
  const stroka = (t, x, size, o) => {
    if (y > 276) { list.push([]); y = 22; }
    list.at(-1).push(levo(t, x, y, size, o));
    y += size * 1.38;
  };
  const razdel = (t) => { y += 3; stroka(t, 14, 4.8, { zhirno: true, c: '#b30062' }); y += 0.8; };
  razdel('План и вопросы');
  tema.plan.forEach(([p, v], i) => { razb(`${i + 1}. ${p}. ${v}`, 4.6, 170).forEach((s) => stroka(s, 16, 4.6)); y += 1; });
  razdel('Опорные слова');
  razb(tema.slova.join(', '), 4.6, 170).forEach((s) => stroka(s, 16, 4.6));
  const est = chernovik?.trim();
  if (est) { razdel('Черновик'); razb(est, 4.6, 170).forEach((s) => stroka(s, 16, 4.6)); }
  if (y < 248) razdel(est ? 'Чистовик' : 'Твоё сочинение');
  for (y += 6; y <= 278; y += 10) list.at(-1).push(lin(y));
  return list;
}

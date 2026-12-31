// Движок набора страниц «Сочинения 5–7 класс»: темы, картины, образцы, сборка черновика, подсчёт слов и PDF.
import { TEMY, VIDY } from './soch57-slova.js';
import { KAK_CITIROVAT, KARTINY, OBRAZCY, OSHIBKI, VOPROSY_FAQ, VOPROSY_PROVERKA } from './soch57-obrazcy.js';
import { shirina } from './shirina.js';

export const KLASSY = [5, 6, 7];
export const NORMY = {
  5: [100, 130],
  6: [130, 160],
  7: [160, 200],
};

export { VIDY, TEMY, KARTINY, OBRAZCY, VOPROSY_PROVERKA, KAK_CITIROVAT, OSHIBKI, VOPROSY_FAQ };

const SLUZHEBNYE = new Set([
  'или', 'как', 'что', 'где', 'при', 'без', 'для', 'над', 'под', 'про', 'через',
  'это', 'всё', 'все', 'она', 'они', 'оно', 'ему', 'его', 'там', 'тут',
  'уже', 'ещё', 'вот', 'был', 'была', 'было', 'были', 'быть', 'есть', 'нет',
  'тоже', 'даже', 'очень', 'чтобы', 'потом', 'так', 'тебе', 'себя', 'мне', 'нас', 'вас',
  'который', 'которая', 'которое', 'которые', 'того', 'этом', 'этой', 'этих', 'всегда', 'только',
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

export const bezLet = (avtor) => avtor.replace(/\s*\([^)]*\)/g, '');
export const godTekst = (god) => `${god}\u00a0${god.includes('–') ? 'годы' : 'год'}`;

const kartinaKakTema = (x) => ({
  id: x.id,
  k: x.k,
  vid: 'kartina',
  t: x.t,
  plan: x.plan,
  slova: x.slova,
  nach: [
    `Перед нами картина «${x.t}». ${x.avtor.includes(', ') ? 'Авторы' : 'Автор'} полотна – ${bezLet(x.avtor).replace(', ', ' и ')}.`,
    `Картина «${x.t}» привлекает внимание точностью деталей и продуманным настроением.`,
  ],
  kon: [
    'Это полотно помогает внимательнее всмотреться в привычный мир вокруг.',
    'Рассматривая картину, начинаешь лучше понимать замысел художника.',
  ],
});

export function temyPoKlassu(klass, vid = 'vse') {
  const k = Number(klass);
  if (vid === 'kartina') return KARTINY.filter((x) => x.k === k).map(kartinaKakTema);
  const b = TEMY.filter((t) => t.k === k && (vid === 'vse' || t.vid === vid));
  return vid === 'vse' ? b.concat(KARTINY.filter((x) => x.k === k).map(kartinaKakTema)) : b;
}

export function poluchitTemu(id) {
  const t = TEMY.find((x) => x.id === id);
  if (t) return t;
  const k = KARTINY.find((x) => x.id === id);
  return k ? kartinaKakTema(k) : null;
}

export function kartinyPoKlassu(klass) {
  return KARTINY.filter((x) => x.k === Number(klass));
}

export function obrazcyPoKlassu(klass) {
  return OBRAZCY.filter((x) => x.k === Number(klass));
}

export function vidNazvanie(kod) {
  return VIDY.find(([v]) => v === kod)?.[1] ?? kod;
}

/** Собирает черновик из начала, ответов на пункты плана и конца; возвращает статистику и подсказку по объёму. */
export function sobratChernovik({ klass, nachalo = '', otvety = [], konec = '' }) {
  const kuski = [nachalo, ...otvety, konec]
    .map((x) => String(x ?? '').trim())
    .filter(Boolean)
    .map((x) => (/[.!?…]$/.test(x) ? x : `${x}.`));
  const tekst = kuski.join(' ');
  const slov = podschetSlov(tekst);
  const predl = podschetPredlozheniy(tekst);
  const povtory = poiskPovtorov(tekst);
  const [min, max] = NORMY[Number(klass)] ?? NORMY[5];
  let status = 'norma';
  let sovet = `Объём подходит для ${klass}\u00a0класса (${min}–${max}\u00a0слов).`;
  if (slov === 0) {
    status = 'pusto';
    sovet = 'Выберите начало, ответьте на вопросы плана или выберите конец – черновик появится здесь.';
  } else if (slov < min) {
    status = 'malo';
    sovet = `Пока не хватает ${slovTekst(min - slov)} до обычного объёма ${klass}\u00a0класса (${min}–${max}).`;
  } else if (slov > max) {
    status = 'mnogo';
    sovet = `Текст получился длиннее нормы ${klass}\u00a0класса (${min}–${max}). Главное – не уйти от темы.`;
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
  const listy = [[T(zag, 105, 18, 7, { zhirno: true }), ...razb(tema.t, 5, 172).map((s, i) => T(s, 105, 25.5 + i * 6.4, 5, { c: '#444444' }))]];
  let y = 39;
  const stroka = (t, x, size, o) => {
    if (y > 276) { listy.push([]); y = 22; }
    listy.at(-1).push(levo(t, x, y, size, o));
    y += size * 1.38;
  };
  const razdel = (t) => { y += 3; stroka(t, 14, 4.8, { zhirno: true, c: '#b30062' }); y += 0.8; };
  razdel('План и вопросы');
  tema.plan.forEach(([p, v], i) => { razb(`${i + 1}. ${p}. ${v}`, 4.6, 170).forEach((s) => stroka(s, 16, 4.6)); y += 1; });
  razdel('Опорные слова');
  razb(tema.slova.join(', '), 4.6, 170).forEach((s) => stroka(s, 16, 4.6));
  const est = chernovik?.trim();
  if (est) { razdel('Мой черновик'); razb(est, 4.6, 170).forEach((s) => stroka(s, 16, 4.6)); }
  if (y < 248) razdel(est ? 'Чистовик' : 'Моё сочинение');
  for (y += 6; y <= 278; y += 10) listy.at(-1).push(lin(y));
  return listy;
}

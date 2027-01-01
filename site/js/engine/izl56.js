// Движок набора страниц «Изложения, 5 и 6 класс: тексты с планом».
// Чистая логика без обращения к DOM: фильтрация, подсчёт слов, проверка пересказа и подготовка листов PDF.

import { shirina } from './shirina.js';
import { TEKSTY_5 } from './izl56-5.js';
import { TEKSTY_6 } from './izl56-6.js';
import {
  DIAPAZON_SLOV,
  IMENA_DLYA_PROVERKI,
  KAK_PISAT,
  KAK_RABOTAT,
  KLASSY,
  OCENKA_TABLICA,
  PRIEMY_SZHATIYA,
  TEMY_PO_KLASSAM,
  TIPY_RECHI,
  VIDY,
} from './izl56-pravila.js';

export {
  DIAPAZON_SLOV,
  IMENA_DLYA_PROVERKI,
  KAK_PISAT,
  KAK_RABOTAT,
  KLASSY,
  OCENKA_TABLICA,
  PRIEMY_SZHATIYA,
  TEKSTY_5,
  TEKSTY_6,
  TEMY_PO_KLASSAM,
  TIPY_RECHI,
  VIDY,
};

const BANK_PO_KLASSAM = {
  5: TEKSTY_5.map((x) => ({ ...x, klass: 5 })),
  6: TEKSTY_6.map((x) => ({ ...x, klass: 6 })),
};

export function tekstyKlassa(klass) {
  return BANK_PO_KLASSAM[Number(klass)] || BANK_PO_KLASSAM[5];
}

export function temyKlassa(klass) {
  return TEMY_PO_KLASSAM[Number(klass)] || TEMY_PO_KLASSAM[5];
}

/** Склонение существительного после числа. */
export function skl(n, odin, dva, pyat) {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m > 10 && m < 20) return `${n}\u00a0${pyat}`;
  if (k === 1) return `${n}\u00a0${odin}`;
  if (k >= 2 && k <= 4) return `${n}\u00a0${dva}`;
  return `${n}\u00a0${pyat}`;
}

export const slovaSkl = (n) => skl(n, 'слово', 'слова', 'слов');
export const punktovSkl = (n) => skl(n, 'пункт', 'пункта', 'пунктов');
export const voprosovSkl = (n) => skl(n, 'вопрос', 'вопроса', 'вопросов');
export const mysleySkl = (n) => skl(n, 'ключевая мысль', 'ключевые мысли', 'ключевых мыслей');

/** Извлекает только слова (дефис внутри слова не разрывает его). */
export function izvechSlova(tekst) {
  if (!tekst) return [];
  const chisto = String(tekst).replace(/[.,!?:;«»„“"()–\u2014]/g, ' ');
  return chisto
    .split(/\s+/)
    .map((s) => s.trim())
    .filter((s) => s && s !== '-' && /[а-яёa-z0-9]/i.test(s));
}

/** Точный подсчёт слов в тексте. */
export const schitatSlova = (tekst) => izvechSlova(tekst).length;

/** Абзацы текста. */
export const abzacy = (tekst) => String(tekst ?? '').split(/\n+/).map((s) => s.trim()).filter(Boolean);
/** Название раздела с заданием: у выборочного изложения задание своё. */
export const nazvZadaniya = (item) => (item.vid === 'vyborochnoe' ? 'Задание для выборочного изложения' : 'Творческое задание');

/** Разбивка текста на предложения для чтения вслух. */
export function razbitPredlozheniya(tekst) {
  const t = String(tekst || '').trim();
  if (!t) return [];
  const kuski = t.match(/[^.!?]+[.!?]*[»)]*/g);
  return kuski ? kuski.map((s) => s.trim()).filter(Boolean) : [t];
}

export function podpisVida(vid) {
  const hit = VIDY.find(([k]) => k === vid);
  return hit ? hit[1] : vid;
}

export function podpisTemy(klass, tema) {
  const hit = temyKlassa(klass).find(([k]) => k === tema);
  return hit ? hit[1] : tema;
}

export function podpisTipaRechi(tip) {
  return TIPY_RECHI[tip] || tip;
}

/** Фильтрация текстов по виду изложения и теме. */
export function vybratTeksty(klass, { vid = 'vse', tema = 'vse' } = {}) {
  return tekstyKlassa(klass).filter((d) => {
    const okV = vid === 'vse' || !vid || d.vid === vid;
    const okT = tema === 'vse' || !tema || d.tema === tema;
    return okV && okT;
  });
}

export function naytiTekst(klass, id) {
  const vse = tekstyKlassa(klass);
  return vse.find((d) => d.id === id) || vse[0];
}

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^а-яa-z0-9-]/g, '');

// Окончания и формы, которые могут стоять после основы слова.
const OKONCHANIYA = 'а я о е у ю ы и ь й ам ям ом ем ей ой ый ий ая яя ое ее ые ие ую юю ого его ому ему ым им ых их ами ями ах ях ыми ими ия ию ии ией ием иям иями иях ою ею ов ев ье ья ью ьи ьям ьями ьях ьем ьев л ла ло ли ть ет ит ут ют ат ят'.split(' ');
const VOZMOZHNO = new Set(['', ...OKONCHANIYA, ...OKONCHANIYA.map((x) => x + 'ся'), 'ся', 'сь', 'лась', 'лось', 'лись']);
const GLAGOLNYE = new Set(['л', 'ла', 'ло', 'ли', 'ть', 'ет', 'ит', 'ут', 'ют', 'ат', 'ят']);
const OT_DLINNYH =[...OKONCHANIYA].sort((a, b) => b.length - a.length);

/** Основа слова: без -ся и окончания, но не короче трёх букв. */
export function osnovaSlova(s) {
  let w = norm(s);
  if (/(т|ть|л|ла|ло|ли|шь|й)(ся|сь)$/.test(w) && w.length > 5) w = w.slice(0, -2);
  const ok = OT_DLINNYH.find((x) => w.endsWith(x) && w.length - x.length >= (x.length > 1 ? 4 : 3) && (!GLAGOLNYE.has(x) || (w.length > 7 && !/[^аеиоуыюя]ть$/.test(w))));
  return ok ? w.slice(0, w.length - ok.length) : w;
}
const SOGL = '[бвгджзклмнпрстфхцчшщ]';
/** Основа и её варианты с беглой гласной: леток – летка, крышка – крышек. */
const varianty = (slovo) => {
  const o = osnovaSlova(slovo);
  const n = norm(slovo);
  const out = new RegExp(SOGL + '$').test(n) ? [o, n] : [o];
  if (new RegExp(SOGL + '[ое]' + SOGL + '$').test(o)) out.push(o.slice(0, -2) + o.slice(-1));
  if (new RegExp(SOGL + SOGL + '$').test(o)) out.push(o.slice(0, -1) + 'о' + o.slice(-1), o.slice(0, -1) + 'е' + o.slice(-1));
  return out.filter((x) => x.length > 2 || x === 'мх' || x === 'пн');
};
/** Это форма того же слова? */
export function toZheSlovo(slovo, w) {
  const n = norm(w);
  return [n, ...n.split('-')].some((x) => varianty(slovo).some((o) => x.startsWith(o) && VOZMOZHNO.has(x.slice(o.length))));
}

/** Число правок между двумя короткими строками. */
function rasst(a, b) {
  const n = a.length;
  const m = b.length;
  if (Math.abs(n - m) > 1) return 99;
  const d = Array.from({ length: n + 1 }, (_, i) => [i, ...new Array(m).fill(0)]);
  for (let j = 0; j <= m; j += 1) d[0][j] = j;
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[n][m];
}

// Формы имён, которые пишутся с большой буквы. Формы, похожие на другие слова, сюда не входят.
const FORMY_IMEN = {
  Коля: ['коля', 'колю', 'коле', 'колей'],
  Лена: ['лена', 'лену', 'лене', 'леной', 'лены'],
  Петя: ['петя', 'петю', 'пете', 'петей', 'пети'],
  Оля: ['оля', 'олю', 'оле', 'олей', 'оли'],
  Миша: ['миша', 'мишу', 'мише', 'мишей', 'миши'],
  Катя: ['катя', 'катю', 'кате', 'катей', 'кати'],
  Света: ['света', 'свету', 'свете', 'светой', 'светы'],
  Игорь: ['игорь', 'игоря', 'игорю', 'игорем', 'игоре'],
};

// Слова, которые точно написаны верно: всё, что есть в текстах, образцах и пояснениях.
let znakomye = null;
const izvestnoe = (w) => {
  if (!znakomye) {
    znakomye = new Set();
    for (const t of [...TEKSTY_5, ...TEKSTY_6]) {
      const vse = [t.tekst, t.obrazecPodrobnoe, t.obrazecSzhatoe, t.obrazecVyborochnoe ?? '', ...t.trudnye.flat(), ...t.plan, ...t.voprosy.flat()].join(' ');
      for (const s of izvechSlova(vse)) znakomye.add(osnovaSlova(s));
    }
  }
  return znakomye.has(osnovaSlova(w));
};

/**
 * Проверка пересказа ученика: считает слова, отмечает встретившиеся опорные слова,
 * ищет имена со строчной буквы и опечатки в трудных словах. Это подсказка для самопроверки,
 * а не школьная отметка: смысл и пунктуацию программа не оценивает. Проценты не возвращает.
 */
export function proveritIzlozhenie(item, vvod) {
  const slovaUchenika = izvechSlova(vvod);
  const kolvo = slovaUchenika.length;
  const vsego = schitatSlova(item.tekst);
  const szhatoeNorm = schitatSlova(item.obrazecSzhatoe);

  if (kolvo === 0) {
    return {
      pusto: true,
      kolvo: 0,
      vsego,
      szhatoeNorm,
      naydeny: [],
      propushcheny: item.klyuchevye || [],
      imenaOshibki: [],
      trudnyeOshibki: [],
      itog: 'Напишите пересказ в поле выше, чтобы получить подсказку по объёму, опорным и трудным словам.',
    };
  }

  const naydeny = [];
  const propushcheny = [];
  for (const kl of item.klyuchevye || []) (slovaUchenika.some((w) => toZheSlovo(kl, w)) ? naydeny : propushcheny).push(kl);

  // Имена со строчной буквы. Если в исходном тексте есть, например, слово «свет», форму «света» именем не считаем.
  const slovaTeksta = izvechSlova(item.tekst);
  const imenaOshibki = [];
  for (const im of IMENA_DLYA_PROVERKI) {
    const formy = FORMY_IMEN[im];
    if (!slovaTeksta.some((w) => w[0] !== w[0].toLowerCase() && formy.includes(norm(w)))) continue;
    if (im === 'Света' && slovaTeksta.some((w) => /^свет/.test(w))) continue;
    for (const w of slovaUchenika) if (w[0] === w[0].toLowerCase() && formy.includes(norm(w))) imenaOshibki.push(`${w} (имя «${im}» пишется с большой буквы)`);
  }

  // Опечатки: основа отличается от основы трудного слова ровно на одну букву, и такого слова нет в наших текстах.
  const trudnyeOshibki = [];
  for (const [slovo] of item.trudnye || []) {
    const o = osnovaSlova(slovo);
    if (o.length < 5 || slovo.includes(' ')) continue;
    for (const w of slovaUchenika) {
      const n = norm(w);
      // «латуный» вместо «латунный»: основа похожа на слово «латунь», но окончание прилагательного выдаёт ошибку
      const odnaN = /нн[а-я]{2,3}$/.test(norm(slovo)) && /н(ый|ая|ое|ые|ого|ому|ым|ых|ую|ыми)$/.test(n) && n.replace(/н[а-я]{2,3}$/, 'н') === o.slice(0, -1);
      if (toZheSlovo(slovo, w) || (izvestnoe(w) && !odnaN)) continue;
      const pohozhe = [o.length - 1, o.length, o.length + 1].some((k) => k <= n.length && VOZMOZHNO.has(n.slice(k)) && rasst(n.slice(0, k), o) === 1);
      if (pohozhe) trudnyeOshibki.push(`${w} (возможно, нужно: «${slovo}»)`);
    }
  }

  const obiemPodskazka =
    item.vid === 'szhatoe'
      ? `Для сжатого изложения ориентир – около ${szhatoeNorm} ${szhatoeNorm % 10 === 1 && szhatoeNorm % 100 !== 11 ? 'слова' : 'слов'}.`
      : item.vid === 'vyborochnoe'
        ? `В исходном тексте ${slovaSkl(vsego)}, а выборочное изложение короче: в него входит только одна тема.`
        : `В исходном тексте ${slovaSkl(vsego)}.`;

  return {
    pusto: false,
    kolvo,
    vsego,
    szhatoeNorm,
    naydeny,
    propushcheny,
    chastichno: item.vid === 'szhatoe' || item.vid === 'vyborochnoe',
    imenaOshibki: [...new Set(imenaOshibki)],
    trudnyeOshibki: [...new Set(trudnyeOshibki)],
    itog: `Написано ${slovaSkl(kolvo)}. ${obiemPodskazka} Опорных слов найдено: ${naydeny.length} из ${(item.klyuchevye || []).length}. Это подсказка для самопроверки, а не отметка.`,
  };
}

/** Экранирование HTML. */
export const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// На печатных листах обращение на «ты», а на сайте – на «вы».
const POVELENIYA = {
  возьми: 'возьмите',
  вспомни: 'вспомните',
  выбери: 'выберите',
  включай: 'включайте',
  включи: 'включите',
  допиши: 'допишите',
  запиши: 'запишите',
  используй: 'используйте',
  назови: 'назовите',
  найди: 'найдите',
  напиши: 'напишите',
  начни: 'начните',
  обойдись: 'обойдитесь',
  объясни: 'объясните',
  опиши: 'опишите',
  оставь: 'оставьте',
  передай: 'передайте',
  перескажи: 'перескажите',
  пересказывай: 'пересказывайте',
  перечитай: 'перечитайте',
  подумай: 'подумайте',
  покажи: 'покажите',
  представь: 'представьте',
  придумай: 'придумайте',
  проверь: 'проверьте',
  расскажи: 'расскажите',
  составь: 'составьте',
  сохрани: 'сохраните',
  сравни: 'сравните',
  укажи: 'укажите',
  упомяни: 'упомяните',
  твой: 'ваш',
  твоя: 'ваша',
  твоё: 'ваше',
  твоего: 'вашего',
  твоей: 'вашей',
  твоём: 'вашем',
  твоим: 'вашим',
  тебе: 'вам',
};
const RE_POVELENIY = new RegExp(`(${Object.keys(POVELENIYA).join('|')})(?![а-яё-])`, 'gi');
export const naVy = (s) =>
  String(s).replace(RE_POVELENIY, (w, _g, offset, str) => {
    if (/[а-яё-]/i.test(str[offset - 1] ?? '')) return w;
    const vy = POVELENIYA[w.toLowerCase()];
    return w[0] === w[0].toLowerCase() ? vy : vy[0].toUpperCase() + vy.slice(1);
  });

/** Перенос по словам для листа PDF: ширина строки в миллиметрах. */
export function razbitStroki(tekst, size = 4.4, w = 182, zhirno = false) {
  const out = [''];
  for (const s of String(tekst).split(/[ \n]+/).filter(Boolean)) {
    const p = `${out[out.length - 1]} ${s}`.trim();
    if (out[out.length - 1] && shirina(p, size, zhirno) > w) out.push(s);
    else out[out.length - 1] = p;
  }
  return out;
}

const NIZ_LISTA = 278;
/**
 * Листы А4 для кнопки «Скачать PDF» прямо на странице: сначала план и текст ученика
 * (или пустые линейки), на отдельном листе – образец и трудные слова.
 * Длинный пересказ переходит на следующий лист, а не обрезается.
 */
export function stranicyIzlozheniya(klass, item, uchenikText = '') {
  const linia = (y) => ({ d: `M14 ${y}L196 ${y}`, m: [0, 0, 1], stroke: '#99a8b8', lw: 0.25 });
  const str = (s, y, size = 4.5, o = {}) => ({ t: s, x: 14, y, size, sleva: true, ...o });
  const RAZDEL = { zhirno: true, c: '#b30062' };
  const listy = [];
  let l;
  let y;
  const novyy = (zag, pod) => {
    l = [{ t: zag, x: 105, y: 19, size: 5.6, zhirno: true }];
    if (pod) l.push({ t: pod, x: 105, y: 26, size: 4.3, c: '#444444' });
    listy.push(l);
    y = pod ? 36 : 30;
  };
  const zagolovok = (s) => { l.push(str(s, y, 4.8, RAZDEL)); y += 7; };
  const abzac = (s, size, shag, zag) => {
    for (const st of razbitStroki(s, size)) {
      if (y > NIZ_LISTA) novyy(zag);
      l.push(str(st, y, size));
      y += shag;
    }
  };

  const nazv = `${item.nazv} (${klass} класс)`;
  novyy(nazv, `${podpisVida(item.vid)} · ${podpisTipaRechi(item.tipRechi)} · ${slovaSkl(schitatSlova(item.tekst))}`);
  zagolovok('План изложения');
  item.plan.forEach((p, i) => abzac(`${i + 1}. ${p}`, 4.5, 6, nazv));
  if (item.vid === 'vyborochnoe' || item.vid === 'tvorcheskoe') {
    y += 4;
    zagolovok('Задание');
    abzac(naVy(item.tvorcheskoe.zadanie), 4.5, 6, nazv);
  }
  y += 4;
  zagolovok('Мой текст');
  for (const ab of abzacy(uchenikText)) {
    abzac(ab, 4.5, 6.4, `${item.nazv}: продолжение`);
    y += 2;
  }
  for (y += 2; y <= NIZ_LISTA; y += 9) l.push(linia(y));

  const osnovnoy = item.vid === 'szhatoe' ? null : item.vid === 'vyborochnoe' && item.obrazecVyborochnoe ? ['Образец выборочного изложения', item.obrazecVyborochnoe] : ['Образец подробного изложения', item.obrazecPodrobnoe];
  novyy(`${item.nazv}: образец`);
  for (const [zag, tekst] of [osnovnoy, ['Образец сжатого изложения', item.obrazecSzhatoe]].filter(Boolean)) {
    zagolovok(zag);
    for (const ab of abzacy(tekst)) { abzac(ab, 4.4, 6, `${item.nazv}: образец`); y += 1.5; }
    y += 5;
  }
  zagolovok('Трудные слова');
  for (const [w, poyasn] of item.trudnye) abzac(`${w} – ${poyasn}`, 4.4, 6, `${item.nazv}: образец`);
  return listy;
}

// Движок набора страниц «Диктанты 5, 6 и 7 класс: по четвертям, с заданиями».
// Чистая логика без обращения к DOM: фильтрация, подсчёт слов, проверка слов и знаков препинания.

import { TEKSTY_5, SLOVARNYE_5 } from './dikt57-5.js';
import { TEKSTY_6, SLOVARNYE_6 } from './dikt57-6.js';
import { TEKSTY_7, SLOVARNYE_7 } from './dikt57-7.js';
import {
  CHETVERTI,
  KAK_DIKTOVAT,
  NORMY_PO_KLASSAM,
  PRAVILA,
  RABOTA_NAD_OSHIBKAMI,
  TEMY_PO_KLASSAM,
} from './dikt57-pravila.js';

export {
  CHETVERTI,
  KAK_DIKTOVAT,
  NORMY_PO_KLASSAM,
  PRAVILA,
  RABOTA_NAD_OSHIBKAMI,
  TEMY_PO_KLASSAM,
  TEKSTY_5,
  SLOVARNYE_5,
  TEKSTY_6,
  SLOVARNYE_6,
  TEKSTY_7,
  SLOVARNYE_7,
};

export const KLASSY = [5, 6, 7];

const BANK_PO_KLASSAM = {
  5: [
    ...TEKSTY_5.map((x) => ({ ...x, tip: 'tekst', klass: 5 })),
    ...SLOVARNYE_5.map((x) => ({ ...x, tip: 'slovar', klass: 5, kontrolnyy: false, trudnye: [], zadaniya: [] })),
  ],
  6: [
    ...TEKSTY_6.map((x) => ({ ...x, tip: 'tekst', klass: 6 })),
    ...SLOVARNYE_6.map((x) => ({ ...x, tip: 'slovar', klass: 6, kontrolnyy: false, trudnye: [], zadaniya: [] })),
  ],
  7: [
    ...TEKSTY_7.map((x) => ({ ...x, tip: 'tekst', klass: 7 })),
    ...SLOVARNYE_7.map((x) => ({ ...x, tip: 'slovar', klass: 7, kontrolnyy: false, trudnye: [], zadaniya: [] })),
  ],
};

export function vseDiktantyKlassa(klass) {
  return BANK_PO_KLASSAM[Number(klass)] || BANK_PO_KLASSAM[5];
}

export function tekstyKlassa(klass) {
  return vseDiktantyKlassa(klass).filter((x) => x.tip === 'tekst');
}

export function slovarnyeKlassa(klass) {
  return vseDiktantyKlassa(klass).filter((x) => x.tip === 'slovar');
}

export function temyKlassa(klass) {
  return TEMY_PO_KLASSAM[Number(klass)] || TEMY_PO_KLASSAM[5];
}

/** Склонение существительного после числа. */
export function skl(n, odin, dva, pyat) {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m > 10 && m < 20) return `${n} ${pyat}`;
  if (k === 1) return `${n} ${odin}`;
  if (k >= 2 && k <= 4) return `${n} ${dva}`;
  return `${n} ${pyat}`;
}

export const slovaSkl = (n) => skl(n, 'слово', 'слова', 'слов');
export const oshibokSkl = (n) => skl(n, 'ошибка', 'ошибки', 'ошибок');
export const znakovSkl = (n) => skl(n, 'знак', 'знака', 'знаков');
export const sekSkl = (n) => skl(n, 'секунда', 'секунды', 'секунд');

/** Извлекает только слова (без знаков препинания). */
export function izvechSlova(tekst) {
  if (!tekst) return [];
  // Дефис не разрывает слово: «по-прежнему», «кто-то» – одно слово.
  const chisto = String(tekst).replace(/[.,!?:;«»„“"()–—]/g, ' ');
  return chisto.split(/\s+/).map((s) => s.trim()).filter((s) => s && s !== '-');
}

/** Точный подсчёт слов в тексте. */
export const schitatSlova = (tekst) => izvechSlova(tekst).length;

/** Разбивка текста на токены «слово + знаки после него». Тире тоже знак: оно приписывается к предыдущему слову. */
export function razbitTokeny(tekst) {
  if (!tekst) return [];
  const clean = String(tekst)
    .replace(/[„“”"]/g, '')
    .replace(/\s*[–—]+\s*/g, ' – ') // тире, набранное без пробелов
    .replace(/\s-+|-+\s/g, ' – ') // дефис вместо тире
    .trim();
  if (!clean) return [];
  const raw = clean.split(/\s+/).filter(Boolean);
  const out = [];
  for (const part of raw) {
    if (part === '–') {
      const pred = out[out.length - 1];
      if (pred && !pred.znak.endsWith('–')) pred.znak += ' –';
      continue;
    }
    const m = part.match(/^([«(]*)([^».,!?:;)]*)([».,!?:;)]*)$/);
    if (!m) {
      out.push({ slovo: part, znak: '' });
      continue;
    }
    const slovo = m[2].trim();
    const znak = (m[3] || '').replace(/[»)]/g, '').trim();
    if (slovo || znak) out.push({ slovo, znak });
  }
  return out;
}

/** Разбивка текста на предложения для чтения вслух. Прямая речь со словами автора («…?» – спросил он) не рвётся. */
export function razbitPredlozheniya(tekst) {
  const t = String(tekst || '').trim();
  if (!t) return [];
  const out = [];
  const granica = /[.!?]+»?\.?\s+(?=[«А-ЯЁ])/g;
  let nachalo = 0;
  for (let m = granica.exec(t); m; m = granica.exec(t)) {
    out.push(t.slice(nachalo, m.index + m[0].length).trim());
    nachalo = m.index + m[0].length;
  }
  if (nachalo < t.length) out.push(t.slice(nachalo).trim());
  return out;
}

/** Пауза после прочитанной фразы: около трёх секунд на слово, но не меньше пяти секунд. */
export const pauzaMs = (fraza, temp = 1) => Math.round(Math.max(5000, schitatSlova(fraza) * 3000) / (Number(temp) || 1));

export function podpisChetvert(c) {
  const hit = CHETVERTI.find(([k]) => k === String(c));
  return hit ? hit[1] : `${c} четверть`;
}

export function podpisTemy(klass, tema) {
  const hit = temyKlassa(klass).find(([k]) => k === tema);
  return hit ? hit[1] : tema;
}

/** Фильтрация диктантов по четверти, теме и типу ('vse' | 'tekst' | 'slovar'). */
export function vybratDiktanty(klass, { chetvert = 'vse', tema = 'vse', tip = 'vse' } = {}) {
  return vseDiktantyKlassa(klass).filter((d) => {
    const okC = chetvert === 'vse' || !chetvert || d.chetvert === String(chetvert);
    const okT = tema === 'vse' || !tema || d.tema === tema;
    const okTip = tip === 'vse' || !tip || d.tip === tip;
    return okC && okT && okTip;
  });
}

export function naytiDiktant(klass, id) {
  const vse = vseDiktantyKlassa(klass);
  return vse.find((d) => d.id === id) || vse[0];
}

// Буквы «е» и «ё» при проверке не различаются.
const bezYo = (s) => String(s || '').replace(/ё/g, 'е').replace(/Ё/g, 'Е');
const normSlovo = (s) => bezYo(s).toLowerCase().trim();

/**
 * Сопоставляет слова эталона и ученика, чтобы одно пропущенное или лишнее слово
 * не превращало весь остаток текста в ошибки. Возвращает пары [эталон, ввод].
 */
function sopostavit(e, v) {
  const cena = (a, b) => (normSlovo(a.slovo) === normSlovo(b.slovo) ? 0 : 3);
  const d = Array.from({ length: e.length + 1 }, () => new Array(v.length + 1).fill(0));
  for (let i = 1; i <= e.length; i += 1) d[i][0] = i * 2;
  for (let j = 1; j <= v.length; j += 1) d[0][j] = j * 2;
  for (let i = 1; i <= e.length; i += 1) {
    for (let j = 1; j <= v.length; j += 1) {
      d[i][j] = Math.min(d[i - 1][j - 1] + cena(e[i - 1], v[j - 1]), d[i - 1][j] + 2, d[i][j - 1] + 2);
    }
  }
  const out = [];
  let i = e.length;
  let j = v.length;
  while (i > 0 || j > 0) {
    if (i && j && d[i][j] === d[i - 1][j - 1] + cena(e[i - 1], v[j - 1])) out.push([e[--i], v[--j]]);
    else if (i && d[i][j] === d[i - 1][j] + 2) out.push([e[--i], undefined]);
    else out.push([undefined, v[--j]]);
  }
  return out.reverse();
}

/**
 * Проверка текста ученика по эталону: отдельно считает орфографические (по словам)
 * и пунктуационные (по знакам препинания) расхождения. Процентов не возвращает.
 */
export function proveritDiktant(etalon, vvod) {
  const eTok = razbitTokeny(etalon);
  const vTok = razbitTokeny(vvod);
  const vsegoSlov = eTok.filter((x) => x.slovo).length;

  if (vTok.length === 0) {
    return {
      pusto: true,
      vsegoSlov,
      oshibokSlov: vsegoSlov,
      oshibokZnakov: 0,
      vernoSlov: 0,
      razbor: [],
      itog: 'Введите текст диктанта, чтобы увидеть проверку по словам и знакам.',
    };
  }

  const razbor = [];
  let oshibokSlov = 0;
  let oshibokZnakov = 0;
  let vernoSlov = 0;

  for (const [e, v] of sopostavit(eTok, vTok)) {
    if (e && !v) {
      if (e.slovo) oshibokSlov += 1;
      if (e.znak) oshibokZnakov += 1;
      razbor.push({ tip: 'propusk', etalon: `${e.slovo}${e.znak}`, vvod: '' });
    } else if (!e && v) {
      if (v.slovo) oshibokSlov += 1;
      razbor.push({ tip: 'lishnee', etalon: '', vvod: `${v.slovo}${v.znak}` });
    } else {
      const sameWord = bezYo(e.slovo) === bezYo(v.slovo);
      const sameCaseDiff = !sameWord && normSlovo(e.slovo) === normSlovo(v.slovo);
      const sameZnak = (e.znak || '') === (v.znak || '');

      if (sameWord && sameZnak) {
        if (e.slovo) vernoSlov += 1;
        razbor.push({ tip: 'ok', etalon: `${e.slovo}${e.znak}`, vvod: `${v.slovo}${v.znak}` });
      } else if (sameWord && !sameZnak) {
        if (e.slovo) vernoSlov += 1;
        oshibokZnakov += 1;
        razbor.push({ tip: 'znak', etalon: `${e.slovo}${e.znak}`, vvod: `${v.slovo}${v.znak}` });
      } else {
        oshibokSlov += 1;
        if (!sameZnak) oshibokZnakov += 1;
        razbor.push({
          tip: sameCaseDiff ? 'registr' : 'slovo',
          etalon: `${e.slovo}${e.znak}`,
          vvod: `${v.slovo}${v.znak}`,
        });
      }
    }
  }

  let itog;
  if (oshibokSlov === 0 && oshibokZnakov === 0) {
    itog = `Отлично! ${slovaSkl(vsegoSlov)}: всё совпало с образцом, знаки препинания тоже. Кавычки сверьте сами.`;
  } else {
    itog = `Верно ${slovaSkl(vernoSlov)} из ${vsegoSlov}. По словам: ${oshibokSkl(oshibokSlov)}, по знакам: ${znakovSkl(oshibokZnakov)}.`;
  }

  return {
    pusto: false,
    vsegoSlov,
    oshibokSlov,
    oshibokZnakov,
    vernoSlov,
    razbor,
    itog,
  };
}

/** Экранирование HTML. */
export const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Задания на листах обращены к ученику на «ты», а на странице – на «вы».
const POVELENIYA = {
  вспомни: 'вспомните', выдели: 'выделите', выпиши: 'выпишите', задай: 'задайте', замени: 'замените', запиши: 'запишите',
  измени: 'измените', ищи: 'ищите', найди: 'найдите', напиши: 'напишите', обозначь: 'обозначьте', образуй: 'образуйте',
  обрати: 'обратите', объясни: 'объясните', определи: 'определите', подбери: 'подберите', подумай: 'подумайте',
  поищи: 'поищите', попробуй: 'попробуйте', посмотри: 'посмотрите', поставь: 'поставьте', посчитай: 'посчитайте',
  проверь: 'проверьте', просклоняй: 'просклоняйте', разбери: 'разберите', раздели: 'разделите', сделай: 'сделайте',
  смотри: 'смотрите', сравни: 'сравните', укажи: 'укажите',
};
const RE_POVELENIY = new RegExp(`(${Object.keys(POVELENIYA).join('|')})(?![а-яё-])`, 'gi');
export const naVy = (s) => String(s).replace(RE_POVELENIY, (w, _g, offset, str) => {
  if (/[а-яё-]/i.test(str[offset - 1] ?? '')) return w;
  const vy = POVELENIYA[w.toLowerCase()];
  return w[0] === w[0].toLowerCase() ? vy : vy[0].toUpperCase() + vy.slice(1);
});

/** Перенос по словам для листа PDF: не длиннее maxLen знаков. */
export function razbitStroki(tekst, maxLen = 70) {
  const out = [''];
  for (const s of String(tekst).split(/\s+/).filter(Boolean)) {
    const p = `${out[out.length - 1]} ${s}`.trim();
    if (out[out.length - 1] && p.length > maxLen) out.push(s);
    else out[out.length - 1] = p;
  }
  return out;
}

/** Два листа А4 (бланк ученика и лист для взрослого) для выбранного диктанта; размеры в мм. */
export function stranicyDiktanta(klass, d) {
  const linia = (y, c = '#99a8b8', lw = 0.25) => ({ d: `M14 ${y}L196 ${y}`, m: [0, 0, 1], stroke: c, lw });
  const str = (s, y, size = 4.6, o = {}) => ({ t: s, x: 14, y, size, sleva: true, ...o });
  const slovarnyy = d.tip === 'slovar';
  const zadaniya = (d.zadaniya || []).slice(0, 3);
  const bloki = zadaniya.map((z, i) => razbitStroki(`${i + 1}. ${z.vopros}`, 68));
  const vysota = bloki.length ? 8 + bloki.reduce((s, b) => s + b.length * 6 + 17, 0) : 0;
  const l1 = [
    { t: `${d.nazv} (${klass} класс)`, x: 105, y: 20, size: 5.4, zhirno: true },
    { t: `${podpisChetvert(d.chetvert)} · ${podpisTemy(klass, d.tema)} · ${slovaSkl(schitatSlova(d.tekst))}`, x: 105, y: 28, size: 4.6, c: '#444444' },
    str('Имя ________________________   Дата ______________', 40),
  ];
  for (let y = 52; y <= (vysota ? 282 - vysota - 7 : 282); y += 9.5) l1.push(linia(y));
  let y = 282 - vysota + 2;
  if (bloki.length) l1.push(str('Задания после диктанта:', y, 4.8, { zhirno: true, c: '#b30062' }));
  y += 8;
  for (const b of bloki) {
    for (const s of b) { l1.push(str(s, y)); y += 6; }
    l1.push(linia(y + 3, '#888888', 0.22), linia(y + 11, '#888888', 0.22));
    y += 17;
  }

  const l2 = [{ t: `${d.nazv}: ${slovarnyy ? 'слова' : 'текст и ответы'}`, x: 105, y: 20, size: 5.2, zhirno: true }];
  let yt = 34;
  for (const s of razbitStroki(d.tekst, 70)) { l2.push(str(s, yt, 4.8)); yt += 6.4; }
  if (zadaniya.length) {
    yt += 6;
    l2.push(str('Ответы к заданиям:', yt, 4.8, { zhirno: true, c: '#b30062' }));
    yt += 8;
    zadaniya.forEach((z, i) => {
      for (const s of razbitStroki(`${i + 1}. ${z.otvet}`, 66)) { l2.push(str(s, yt, 4.6, { zhirno: true })); yt += 6; }
      yt += 2;
    });
  }
  if (yt < 250) {
    l2.push(str('Разбор ошибок:', yt + 8, 4.8, { zhirno: true }));
    for (let yy = yt + 18; yy <= 282; yy += 9.5) l2.push(linia(yy));
  }
  return [l1, l2];
}

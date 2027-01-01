// Движок набора страниц «Диктанты 8 и 9 класс: по темам и четвертям».
// Чистая логика без обращения к DOM: фильтрация, подсчёт слов, проверка слов и знаков препинания.

import { TEKSTY_8A } from './dikt89-8a.js';
import { TEKSTY_8B, SLOVARNYE_8 } from './dikt89-8b.js';
import { TEKSTY_9A } from './dikt89-9a.js';
import { TEKSTY_9B, SLOVARNYE_9 } from './dikt89-9b.js';
import {
  CHETVERTI,
  KAK_DIKTOVAT,
  NORMY_PO_KLASSAM,
  PRAVILA,
  RABOTA_NAD_OSHIBKAMI,
  TEMY_PO_KLASSAM,
  VOPROSY_PO_KLASSAM,
} from './dikt89-pravila.js';

export const TEKSTY_8 = [...TEKSTY_8A, ...TEKSTY_8B];
export const TEKSTY_9 = [...TEKSTY_9A, ...TEKSTY_9B];

export {
  CHETVERTI,
  KAK_DIKTOVAT,
  NORMY_PO_KLASSAM,
  PRAVILA,
  RABOTA_NAD_OSHIBKAMI,
  TEMY_PO_KLASSAM,
  VOPROSY_PO_KLASSAM,
  SLOVARNYE_8,
  SLOVARNYE_9,
};

export const KLASSY = [8, 9];

const BANK_PO_KLASSAM = {
  8: [
    ...TEKSTY_8.map((x) => ({ ...x, tip: 'tekst', klass: 8 })),
    ...SLOVARNYE_8.map((x) => ({ ...x, tip: 'slovar', klass: 8, kontrolnyy: false, trudnye: [], punkto: [], zadaniya: [] })),
  ],
  9: [
    ...TEKSTY_9.map((x) => ({ ...x, tip: 'tekst', klass: 9 })),
    ...SLOVARNYE_9.map((x) => ({ ...x, tip: 'slovar', klass: 9, kontrolnyy: false, trudnye: [], punkto: [], zadaniya: [] })),
  ],
};

export function vseDiktantyKlassa(klass) {
  return BANK_PO_KLASSAM[Number(klass)] || BANK_PO_KLASSAM[8];
}

export function tekstyKlassa(klass) {
  return vseDiktantyKlassa(klass).filter((x) => x.tip === 'tekst');
}

export function slovarnyeKlassa(klass) {
  return vseDiktantyKlassa(klass).filter((x) => x.tip === 'slovar');
}

export function temyKlassa(klass) {
  return TEMY_PO_KLASSAM[Number(klass)] || TEMY_PO_KLASSAM[8];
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

/** Извлекает только слова (без знаков препинания). Дефис не разрывает слово. */
export function izvechSlova(tekst) {
  if (!tekst) return [];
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

const bezYo = (s) => String(s || '').replace(/ё/g, 'е').replace(/Ё/g, 'Е');
const normSlovo = (s) => bezYo(s).toLowerCase().trim();

/** Сопоставление эталона и ввода ученика (динамическое программирование). */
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

/** Проверка текста ученика по эталону. Процентов не возвращает. */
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

// Задания на листах обращены на «ты», на сайте – на «вы».
// Без (?<= для совместимости со старыми телефонами (Safari 15).
const POVELENIYA = {
  вспомни: 'вспомните', выдели: 'выделите', выпиши: 'выпишите', задай: 'задайте', замени: 'замените', запиши: 'запишите',
  измени: 'измените', ищи: 'ищите', найди: 'найдите', напиши: 'напишите', обозначь: 'обозначьте', образуй: 'образуйте',
  обрати: 'обратите', объясни: 'объясните', определи: 'определите', подбери: 'подберите', подумай: 'подумайте',
  поищи: 'поищите', попробуй: 'попробуйте', посмотри: 'посмотрите', поставь: 'поставьте', посчитай: 'посчитайте',
  проверь: 'проверьте', просклоняй: 'просклоняйте', разбери: 'разберите', раздели: 'разделите', сделай: 'сделайте',
  смотри: 'смотрите', сравни: 'сравните', укажи: 'укажите', подчеркни: 'подчеркните', перестрой: 'перестройте',
  расставь: 'расставьте', сократи: 'сократите', вставь: 'вставьте', восстанови: 'восстановите', дополни: 'дополните',
  начни: 'начните', оставь: 'оставьте', составь: 'составьте', возьми: 'возьмите', убери: 'уберите', добавь: 'добавьте',
  назови: 'назовите', докажи: 'докажите',
};
const IS_LETTER = /[а-яёА-ЯЁ-]/;
const RE_WORDS = /[а-яёА-ЯЁ]+/g;
export const naVy = (s) => String(s).replace(RE_WORDS, (w, offset, str) => {
  const prev = offset > 0 ? str[offset - 1] : '';
  const next = offset + w.length < str.length ? str[offset + w.length] : '';
  if (IS_LETTER.test(prev) || IS_LETTER.test(next)) return w;
  const vy = POVELENIYA[w.toLowerCase()];
  if (!vy) return w;
  return w[0] === w[0].toLowerCase() ? vy : vy[0].toUpperCase() + vy.slice(1);
});

/** Перенос по словам для листа PDF: не длиннее maxLen знаков. */
export function razbitStroki(tekst, maxLen = 68) {
  const out = [''];
  for (const s of String(tekst).split(/\s+/).filter(Boolean)) {
    const p = `${out[out.length - 1]} ${s}`.trim();
    if (out[out.length - 1] && p.length > maxLen) out.push(s);
    else out[out.length - 1] = p;
  }
  return out;
}

/** Два листа А4 (бланк ученика и лист взрослого) для выбранного диктанта. Размеры в мм. */
export function stranicyDiktanta(klass, d) {
  const linia = (y, c = '#99a8b8', lw = 0.25) => ({ d: `M14 ${y}L196 ${y}`, m: [0, 0, 1], stroke: c, lw });
  const str = (s, y, size = 4.5, o = {}) => ({ t: s, x: 14, y, size, sleva: true, ...o });
  const slovarnyy = d.tip === 'slovar';
  const zadaniya = (d.zadaniya || []).slice(0, 3);
  const bloki = zadaniya.map((z, i) => razbitStroki(`${i + 1}. ${z.vopros}`, 66));
  const vysota = bloki.length ? 8 + bloki.reduce((s, b) => s + b.length * 5.8 + 15, 0) : 0;
  const l1 = [
    { t: `${d.nazv} (${klass} класс)`, x: 105, y: 19, size: 5.2, zhirno: true },
    { t: `${podpisChetvert(d.chetvert)} · ${podpisTemy(klass, d.tema)} · ${slovaSkl(schitatSlova(d.tekst))}`, x: 105, y: 26, size: 4.3, c: '#444444' },
    str('Имя ________________________   Дата ______________', 36),
  ];
  for (let y = 46; y <= (vysota ? 281 - vysota - 6 : 281); y += 8.8) l1.push(linia(y));
  let y = 281 - vysota + 2;
  if (bloki.length) l1.push(str('Задания после диктанта:', y, 4.6, { zhirno: true, c: '#b30062' }));
  y += 7;
  for (const b of bloki) {
    for (const s of b) { l1.push(str(s, y, 4.4)); y += 5.8; }
    l1.push(linia(y + 2.5, '#888888', 0.22), liniyaPdf(y + 10));
    y += 15;
  }

  function liniyaPdf(yy) { return linia(yy, '#888888', 0.22); }

  const l2 = [{ t: `${d.nazv}: ${slovarnyy ? 'слова' : 'текст и ответы'}`, x: 105, y: 19, size: 5.0, zhirno: true }];
  let yt = 30;
  for (const s of razbitStroki(d.tekst, 72)) { l2.push(str(s, yt, 4.4)); yt += 5.6; }
  if (d.trudnye && d.trudnye.length) {
    yt += 4;
    l2.push(str('Трудные слова:', yt, 4.5, { zhirno: true, c: '#b30062' }));
    yt += 6;
    for (const [sl, poy] of d.trudnye.slice(0, 4)) {
      for (const s of razbitStroki(`${sl} – ${poy}.`, 72)) { l2.push(str(s, yt, 4.2)); yt += 5.1; }
    }
  }
  if (zadaniya.length) {
    yt += 4;
    l2.push(str('Ответы к заданиям:', yt, 4.5, { zhirno: true, c: '#b30062' }));
    yt += 6;
    zadaniya.forEach((z, i) => {
      for (const s of razbitStroki(`${i + 1}. ${z.otvet}`, 70)) { l2.push(str(s, yt, 4.2, { zhirno: true, c: '#b30062' })); yt += 5.2; }
      yt += 1;
    });
  }
  if (yt < 248) {
    l2.push(str('Разбор ошибок:', yt + 6, 4.5, { zhirno: true }));
    for (let yy = yt + 15; yy <= 281; yy += 8.8) l2.push(linia(yy));
  }
  return [l1, l2];
}

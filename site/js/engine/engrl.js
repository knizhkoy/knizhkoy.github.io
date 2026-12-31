// Движок рабочих листов по английскому языку 2–4 классов.
// Разбирает банк, собирает лист под размер А4, проверяет ответы и строит части для SVG и PDF (list-pdf.js).
import { TEMY_2 } from './engrl-dannye-2.js';
import { TEMY_3 } from './engrl-dannye-3.js';
import { TEMY_4 } from './engrl-dannye-4.js';
import { risChasti } from './engrl-ris.js';
import { shirina } from './shirina.js';

export const KLASSY = [2, 3, 4];
export const PAPKI = Object.fromEntries(KLASSY.map((k) => [k, `rabochie-listy-po-angliyskomu-${k}-klass`]));
export const NIZ = 282;
export const KEGL = 4.8;
/** Темы по четвертям: номера тем «с – до». */
const CHETVERTI = [[0, 4], [4, 8], [8, 11], [11, 14]];

export const VIDY_LISTOV = [
  ['mix', 'Смешанный лист'],
  ['match', 'Соедини слово и рисунок'],
  ['letters', 'Впиши пропущенные буквы'],
  ['choice', 'Выбери верный ответ'],
  ['build', 'Составь предложение'],
  ['fix', 'Исправь ошибку'],
  ['wordsearch', 'Поиск слов'],
  ['crossword', 'Кроссворд'],
  ['reading', 'Текст с вопросами'],
  ['dialogue', 'Диалог с пропусками'],
  ['colour', 'Раскрась по подсказке'],
];

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// --- Разбор банка ---
const chasti = (s) => s.split('|');
const temaIzBanka = (t) => ({
  id: t.id,
  n: t.n,
  h: t.h,
  list: t.l,
  slova: t.w.map((s) => { const [en, rd, ru, img] = chasti(s); return { en, rd, ru, img: img || null }; }),
  vybor: t.v.map((s) => { const [q, f, ok, a, b, c, e] = chasti(s); return { t: t.id, q, f, o: [ok, a, b, c], e }; }),
  stroit: t.s.map((s) => { const [answer, ru, ...alt] = chasti(s); return { t: t.id, answer, ru, alt }; }),
  oshibki: t.f.map((s) => { const [bad, good, e] = chasti(s); const [answer, ...alt] = good.split(';'); return { t: t.id, bad, answer, alt, e }; }),
  tekst: t.t ? { t: t.id, zag: t.t.zag, txt: t.t.txt, voprosy: t.t.q.map((s) => { const [q, ok, a, b, e] = chasti(s); return { q, o: [ok, a, b], e }; }) } : null,
  dialog: t.d ? { t: t.id, zag: t.d.zag, repliki: t.d.r, propuski: t.d.o, per: t.d.per } : null,
});

function planKlassa(k, temy) {
  const poTeme = temy.map((t) => ({
    id: t.list[0], tema: t.id, vid: t.list[1],
    n: `Рабочий лист ${k} класс: ${t.n.toLowerCase().replace(/present (simple|continuous)/, (s) => s.replace(/\b\w/g, (c) => c.toUpperCase()))}`,
    t: t.n,
    alt: `${t.n}: задания по английскому для ${k} класса и лист ответов`,
  }));
  const obshch = [
    { id: `chtenie-${k}`, tema: 'all', vid: 'reading2', n: `Рабочий лист ${k} класс: два текста для чтения`, t: 'Чтение: два текста', alt: `два коротких текста с вопросами для ${k} класса и ответы` },
    { id: `krosvord-${k}`, tema: 'all', vid: 'crossword2', n: `Рабочий лист ${k} класс: кроссворд по всем темам`, t: 'Кроссворд по всем темам', alt: `кроссворд из слов ${k} класса, впиши буквы и ответы` },
  ];
  const chetverti = [1, 2, 3, 4].map((q) => ({
    id: `chetvert-${q}`, tema: `q${q}`, vid: 'quarter', chetvert: q,
    n: `Проверочная работа за ${q} четверть, ${k} класс`,
    t: `Проверочная за ${q} четверть`,
    alt: `проверочная по английскому за ${q} четверть ${k} класса с ответами`,
  }));
  return [...poTeme, ...obshch, ...chetverti].map((p, i) => ({ ...p, seed: k * 1000 + i * 13 + 7 }));
}

const PO_KLASSAM = Object.fromEntries([[2, TEMY_2], [3, TEMY_3], [4, TEMY_4]].map(([k, bank]) => {
  const temy = bank.map(temaIzBanka);
  return [k, { temy, plan: planKlassa(k, temy) }];
}));

export function dannyeKlassa(k) {
  const d = PO_KLASSAM[Number(k)];
  if (!d) throw new Error(`Нет данных для ${k} класса`);
  return d;
}

/** Темы, из которых собирается лист: одна, четверть или все. */
export function temyLista(k, tema) {
  const { temy } = dannyeKlassa(k);
  const q = /^q([1-4])$/.exec(tema);
  if (q) return temy.slice(...CHETVERTI[q[1] - 1]);
  const odna = temy.find((t) => t.id === tema);
  return odna ? [odna] : temy;
}

export function nazvanieTemy(k, tema) {
  if (/^q[1-4]$/.test(tema)) return `Проверочная за ${tema[1]} четверть`;
  return dannyeKlassa(k).temy.find((t) => t.id === tema)?.n ?? 'Все темы';
}

export const vseSlova = (k) => dannyeKlassa(k).temy.flatMap((t) => t.slova);

// Рисунки-предметы, которые понятны и без цвета: их можно раскрашивать.
export const RASKRASKA = ['apple', 'ball', 'cat', 'dog', 'egg', 'flag', 'fish', 'bird', 'frog', 'duck', 'rabbit', 'bear', 'pig', 'banana', 'pear', 'cake', 'car', 'kite', 'doll', 'train', 'drum', 'hat', 'cap', 'sock', 'shoe', 'dress', 'scarf', 'book', 'bag', 'cup', 'box', 'key', 'house', 'bus', 'boat'];
const CVETA = [['red', 'красного'], ['blue', 'синего'], ['green', 'зелёного'], ['yellow', 'жёлтого']];
const artikl = (s) => (/^[aeiou]/i.test(s) ? 'an' : 'a');

const unikalnye = (spisok, pole) => spisok.filter((x, i) => spisok.findIndex((y) => y[pole] === x[pole]) === i);
/** Слова, которые можно спрашивать по переводу. */
const dlyaZadaniy = (slova) => unikalnye(unikalnye(slova.filter((s) => !['am', 'is', 'are'].includes(s.en)), 'en'), 'ru');
const sRisunkom = (slova) => unikalnye(unikalnye(slova.filter((s) => s.img), 'img'), 'en');

export function dostupnyeVidy(k, tema = 'all') {
  const temy = temyLista(k, tema);
  const slova = temy.flatMap((t) => t.slova);
  const ris = sRisunkom(slova);
  return VIDY_LISTOV.map(([v]) => v).filter((v) => {
    if (v === 'match') return ris.length >= 4;
    if (v === 'colour') return tema === 'colors' || ris.filter((s) => RASKRASKA.includes(s.img)).length >= 3;
    if (v === 'reading') return temy.some((t) => t.tekst);
    if (v === 'dialogue') return temy.some((t) => t.dialog);
    return true;
  });
}

/** Псевдослучайный генератор (mulberry32), чтобы листы были воспроизводимы. */
export function prng(seed = 1) {
  let a = (Number(seed) || 1) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function peremeshat(arr, rand = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Прячет 1–2 буквы внутри слова (первую и последнюю оставляет). */
export function propustitBukvy(word, rand = Math.random) {
  const letters = [...String(word).trim()];
  const idxs = letters.map((c, i) => i).filter((i) => i > 0 && i < letters.length - 1 && /[a-z]/i.test(letters[i]));
  if (!idxs.length) return { masked: letters.join(''), missing: '' };
  const chosen = peremeshat(idxs, rand).slice(0, letters.length >= 6 ? 2 : 1).sort((a, b) => a - b);
  return { masked: letters.map((c, i) => (chosen.includes(i) ? '_' : c)).join(''), missing: chosen.map((i) => letters[i]).join('') };
}

/** Сетка поиска слов: все поместившиеся слова идут слева направо или сверху вниз. */
export function postroitPoisk(words, size = 9, seed = 42) {
  const cleanWords = words.map((w) => String(w).toUpperCase().replace(/[^A-Z]/g, '')).filter((w) => w.length >= 2 && w.length <= size);
  let luchshee = null;
  for (let popytka = 0; popytka < 20; popytka++) {
    const rand = prng(seed + popytka * 101);
    const grid = Array.from({ length: size }, () => Array(size).fill(''));
    const placed = [];
    for (const w of [...cleanWords].sort((a, b) => b.length - a.length)) {
      for (let tries = 0; tries < 80; tries++) {
        const horiz = rand() < 0.6;
        const r = Math.floor(rand() * (horiz ? size : size - w.length + 1));
        const c = Math.floor(rand() * (horiz ? size - w.length + 1 : size));
        const coords = [...w].map((_, i) => (horiz ? [r, c + i] : [r + i, c]));
        if (coords.every(([rr, cc], i) => !grid[rr][cc] || grid[rr][cc] === w[i])) {
          coords.forEach(([rr, cc], i) => { grid[rr][cc] = w[i]; });
          placed.push({ word: w, coords });
          break;
        }
      }
    }
    for (const row of grid) for (let c = 0; c < size; c++) row[c] ||= 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(rand() * 26)];
    if (!luchshee || placed.length > luchshee.placed.length) luchshee = { grid, placed };
    if (placed.length === cleanWords.length) break;
  }
  return luchshee;
}

/** Кроссворд: слова пересекаются по общим буквам, лишних соседей нет. */
export function postroitKrossvord(words, { maxW = 16, maxH = 9, nuzhno = 6, seed = 7 } = {}) {
  const spisok = words.map((w) => w.toUpperCase());
  let luchshee = null;
  for (let popytka = 0; popytka < 40; popytka++) {
    const rand = prng(seed + popytka * 131);
    const order = peremeshat(spisok, rand).sort((a, b) => (popytka % 2 ? 0 : b.length - a.length));
    const cells = new Map();
    const placed = [];
    const get = (r, c) => cells.get(`${r},${c}`);
    const mozhno = (w, r, c, h) => {
      const all = [...cells.keys()].map((s) => s.split(',').map(Number));
      const kon = h ? [r, c + w.length - 1] : [r + w.length - 1, c];
      const rs = [...all.map((p) => p[0]), r, kon[0]];
      const cs = [...all.map((p) => p[1]), c, kon[1]];
      if (Math.max(...rs) - Math.min(...rs) >= maxH || Math.max(...cs) - Math.min(...cs) >= maxW) return false;
      if (get(h ? r : r - 1, h ? c - 1 : c) || get(h ? r : r + w.length, h ? c + w.length : c)) return false;
      let krest = 0;
      for (let i = 0; i < w.length; i++) {
        const rr = h ? r : r + i;
        const cc = h ? c + i : c;
        const est = get(rr, cc);
        if (est) { if (est !== w[i]) return false; krest++; } else if (get(h ? rr - 1 : rr, h ? cc : cc - 1) || get(h ? rr + 1 : rr, h ? cc : cc + 1)) return false;
      }
      return krest > 0 && krest < w.length;
    };
    const postavit = (w, r, c, h) => {
      [...w].forEach((ch, i) => cells.set(h ? `${r},${c + i}` : `${r + i},${c}`, ch));
      placed.push({ word: w, r, c, h });
    };
    for (const w of order) {
      if (placed.length >= nuzhno) break;
      if (w.length > maxW) continue;
      if (!placed.length) { postavit(w, 0, 0, true); continue; }
      const varianty = [];
      for (const p of placed) {
        [...p.word].forEach((ch, j) => [...w].forEach((ch2, i) => {
          if (ch !== ch2) return;
          const h = !p.h;
          const r = h ? p.r + j : p.r - i;
          const c = h ? p.c - i : p.c + j;
          if (mozhno(w, r, c, h)) varianty.push([r, c, h]);
        }));
      }
      if (varianty.length) postavit(w, ...varianty[Math.floor(rand() * varianty.length)]);
    }
    if (!luchshee || placed.length > luchshee.placed.length) luchshee = { placed, cells };
    if (placed.length >= nuzhno) break;
  }
  const r0 = Math.min(...luchshee.placed.map((p) => p.r));
  const c0 = Math.min(...luchshee.placed.map((p) => p.c));
  const placed = luchshee.placed.map((p) => ({ ...p, r: p.r - r0, c: p.c - c0 })).sort((a, b) => a.r - b.r || a.c - b.c);
  let n = 0;
  placed.forEach((p, i) => { const tot = placed.slice(0, i).find((q) => q.r === p.r && q.c === p.c); p.n = tot ? tot.n : ++n; });
  const H = Math.max(...placed.map((p) => p.r + (p.h ? 1 : p.word.length)));
  const W = Math.max(...placed.map((p) => p.c + (p.h ? p.word.length : 1)));
  return { placed, W, H };
}

/** Нормализует ответ: регистр, знаки, апострофы и краткие формы (isn't = is not). */
export function norm(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\bcan't\b|\bcannot\b/g, 'can not')
    .replace(/n't\b/g, ' not')
    .replace(/'m\b/g, ' am')
    .replace(/'re\b/g, ' are')
    .replace(/'ve\b/g, ' have')
    .replace(/\b(it|he|she|that|there|what|where)'s\b/g, '$1 is')
    .replace(/[^a-zа-яё0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function proveritOtvet(otvet, ozhidaemo) {
  const a = norm(otvet);
  return Boolean(a) && [].concat(ozhidaemo).some((x) => norm(x) === a);
}

/** Проверяет, нет ли кириллических букв внутри английских слов. */
export function estKirillicaVAngl(text) {
  return String(text ?? '').split(/[\s,.;:!?()[\]"«»–/]+/).filter((tok) => /[A-Za-z]/.test(tok) && /[А-Яа-яЁё]/.test(tok));
}

// --- Сборка листа ---
const SOSTAVY = {
  match: [['match', 4], ['letters', 6], ['choice', 4]],
  letters: [['letters', 8], ['choice', 5], ['build', 2]],
  choice: [['choice', 6], ['fix', 3], ['letters', 4]],
  build: [['build', 3], ['choice', 4], ['letters', 4]],
  fix: [['fix', 3], ['build', 3], ['choice', 4]],
  wordsearch: [['wordsearch', 6], ['letters', 4], ['choice', 4]],
  crossword: [['crossword', 6], ['choice', 4], ['fix', 2]],
  reading: [['reading', 4], ['build', 3], ['letters', 4]],
  dialogue: [['dialogue', 1], ['choice', 4], ['build', 2]],
  colour: [['colour', 3], ['choice', 5], ['letters', 4]],
  reading2: [['reading', 4], ['reading', 4]],
  crossword2: [['crossword', 8], ['letters', 8], ['choice', 3]],
  quarter: [['choice', 5], ['letters', 4], ['build', 2], ['fix', 2]],
};

/** По одному из каждой темы по кругу, чтобы в общем листе были разные темы. */
const poKrugu = (temy, pole, rand) => {
  const kuchi = peremeshat(temy, rand).map((t) => peremeshat(t[pole], rand));
  const out = [];
  for (let i = 0; kuchi.some((k) => i < k.length); i++) for (const k of kuchi) if (i < k.length) out.push(k[i]);
  return out;
};

function sdelatBlok(vid, n, ctx) {
  const { temy, rand, slova, vse, ispolzovano, k } = ctx;
  const svobodnye = (spisok) => [...spisok.filter((s) => !ispolzovano.has(s.en)), ...spisok.filter((s) => ispolzovano.has(s.en))];
  const vzyat = (spisok) => { spisok.forEach((s) => ispolzovano.add(s.en)); return spisok; };
  const hint = (items) => [...new Set(items.map((x) => dannyeKlassa(k).temy.find((t) => t.id === x.t).h))];

  if (vid === 'choice') {
    const items = poKrugu(temy, 'vybor', rand).slice(0, n).map((v) => {
      const o = peremeshat(v.o, rand);
      return { t: v.t, q: v.q, f: v.f, o, a: o.indexOf(v.o[0]), e: v.e };
    });
    return { vid, zag: 'Выбери верный ответ', items, h: hint(items) };
  }
  if (vid === 'build') {
    const items = poKrugu(temy, 'stroit', rand).slice(0, n).map((x) => {
      const slovaPr = x.answer.split(' ');
      let words = peremeshat(slovaPr, rand);
      if (words.join(' ') === x.answer) words = [...slovaPr.slice(1), slovaPr[0]];
      return { t: x.t, words, answer: x.answer, ok: [x.answer, ...x.alt], ru: x.ru };
    });
    return { vid, zag: 'Составь предложение из слов', items, h: hint(items) };
  }
  if (vid === 'fix') {
    const items = poKrugu(temy, 'oshibki', rand).slice(0, n).map((x) => ({ t: x.t, bad: x.bad, answer: x.answer, ok: [x.answer, ...x.alt], e: x.e }));
    return { vid, zag: 'Найди и исправь одну ошибку', items, h: hint(items) };
  }
  if (vid === 'letters') {
    const godnye = (s) => /^[A-Za-z’]{3,}$/.test(s.en) && s.ru.length <= 24;
    let pool = svobodnye(peremeshat(dlyaZadaniy(slova).filter(godnye), rand));
    if (pool.length < n) pool = [...pool, ...peremeshat(dlyaZadaniy(vse).filter(godnye), rand).filter((s) => !pool.some((p) => p.en === s.en || p.ru === s.ru))];
    const items = vzyat(pool.slice(0, n)).map((s) => ({ ...propustitBukvy(s.en, rand), answer: s.en, ru: s.ru, rd: s.rd }));
    return { vid, zag: 'Впиши пропущенные буквы', items };
  }
  if (vid === 'match') {
    const pick = vzyat(svobodnye(peremeshat(sRisunkom(slova), rand)).slice(0, n));
    let sprava = peremeshat(pick, rand);
    if (sprava.some((s, i) => s === pick[i])) sprava = [...pick.slice(1), pick[0]];
    return { vid, zag: 'Соедини рисунок и слово', items: pick.map((s, i) => ({ ...s, sprava: sprava[i].en })) };
  }
  if (vid === 'colour') {
    const est = sRisunkom(slova).filter((s) => RASKRASKA.includes(s.img));
    const pool = est.length >= n ? est : sRisunkom(vse).filter((s) => RASKRASKA.includes(s.img));
    const sdvig = Math.floor(rand() * CVETA.length);
    const items = peremeshat(pool, rand).slice(0, n).map((s, i) => {
      const [cEn, cRu] = CVETA[(i + sdvig) % CVETA.length];
      return { img: s.img, en: s.en, ru: s.ru, cEn, cRu, fraza: `${artikl(cEn)} ${cEn} ${s.en}` };
    });
    return { vid, zag: 'Прочитай и раскрась', items };
  }
  if (vid === 'wordsearch' || vid === 'crossword') {
    const dlina = vid === 'crossword' ? 9 : 8;
    const godnye = (s) => new RegExp(`^[A-Za-z]{3,${dlina}}$`).test(s.en) && s.ru.length <= 24;
    let pool = peremeshat(dlyaZadaniy(slova).filter(godnye), rand);
    if (vid === 'crossword' && pool.length < n + 2) pool = [...pool, ...peremeshat(dlyaZadaniy(vse).filter(godnye), rand).filter((s) => !pool.some((p) => p.en === s.en || p.ru === s.ru))];
    if (vid === 'crossword') pool = dlyaZadaniy(pool);
    const slovo = (w) => pool.find((s) => s.en.toUpperCase() === w);
    if (vid === 'wordsearch') {
      const ws = postroitPoisk(pool.slice(0, n).map((s) => s.en), 9, ctx.seed + 17);
      const words = vzyat(ws.placed.map((p) => slovo(p.word)));
      return { vid, zag: 'Найди слова по-английски', grid: ws.grid, placed: ws.placed, words };
    }
    const kw = postroitKrossvord(pool.map((s) => s.en), { nuzhno: n, maxH: n > 6 ? 10 : 8, seed: ctx.seed + 3 });
    const words = kw.placed.map((p) => ({ ...p, en: slovo(p.word).en, ru: slovo(p.word).ru }));
    vzyat(words);
    return { vid, zag: 'Разгадай кроссворд', words, W: kw.W, H: kw.H };
  }
  if (vid === 'reading') {
    const tx = peremeshat(temy.filter((t) => t.tekst).map((t) => t.tekst), rand).find((x) => !ctx.teksty.has(x.zag));
    ctx.teksty.add(tx.zag);
    const items = tx.voprosy.slice(0, n).map((v) => { const o = peremeshat(v.o, rand); return { q: v.q, o, a: o.indexOf(v.o[0]), e: v.e }; });
    return { vid, zag: `Прочитай текст и ответь`, nazv: tx.zag, text: tx.txt, items };
  }
  if (vid === 'dialogue') {
    const d = peremeshat(temy.filter((t) => t.dialog).map((t) => t.dialog), rand)[0];
    let nomer = 0;
    const repliki = d.repliki.map(([who, line]) => [who, line.replace(/___/g, () => `(${++nomer}) ______`)]);
    return { vid, zag: 'Вставь слова в диалог', nazv: d.zag, repliki, answers: d.propuski, bank: peremeshat(d.propuski, rand), per: d.per };
  }
  throw new Error(`неизвестный блок ${vid}`);
}

const MINIMUM = { choice: 3, letters: 2, build: 2, fix: 2 };

/** Добирает лист до низа: перевод слов, затем строки для своих предложений. */
function zapolnit(bloki, ctx) {
  let svobodno = NIZ - razmetka(bloki).niz;
  const pool = dlyaZadaniy(ctx.slova).filter((s) => !ctx.ispolzovano.has(s.en) && s.ru.length <= 24);
  const ryadov = Math.min(Math.floor((svobodno - 12) / 10.5), Math.ceil(pool.length / 2), 5);
  if (ryadov >= 1 && pool.length >= 2) {
    const items = peremeshat(pool, ctx.rand).slice(0, ryadov * 2).map((s) => ({
      ru: s.ru, rd: s.rd, answer: s.en, ok: ctx.vse.filter((x) => x.ru === s.ru).map((x) => x.en),
    }));
    bloki.push({ vid: 'translate', zag: 'Напиши по-английски', items });
    svobodno = NIZ - razmetka(bloki).niz;
  }
  const strok = Math.min(8, Math.floor((svobodno - 11) / 10.5));
  if (strok >= 2) bloki.push({ vid: 'own', zag: 'Придумай и запиши свои предложения по-английски', lines: strok });
}

/** Собирает лист по классу, теме и виду; всё, что в нём есть, помещается на один лист А4. */
export function sobratList(k, { tema = 'all', vid = 'mix', seed = 101 } = {}) {
  const klass = Number(k);
  const rand = prng(seed);
  const temy = temyLista(klass, tema);
  const est = dostupnyeVidy(klass, tema);
  let v = vid;
  if (!SOSTAVY[v] && v !== 'mix') v = 'mix';
  if (VIDY_LISTOV.some(([x]) => x === v) && !est.includes(v)) v = 'mix';
  const sostav = v === 'mix' ? SOSTAVY[['letters', 'choice', 'build', 'fix', 'wordsearch'][seed % 5]] : SOSTAVY[v];
  const ctx = { k: klass, temy, rand, seed, slova: temy.flatMap((t) => t.slova), vse: vseSlova(klass), ispolzovano: new Set(), teksty: new Set() };
  const bloki = sostav.map(([b, n]) => sdelatBlok(b, n, ctx));
  while (razmetka(bloki).niz > NIZ) {
    const lishniy = bloki.filter((b) => b.items && b.items.length > (MINIMUM[b.vid] ?? Infinity))
      .sort((a, b) => b.items.length - a.items.length)[0];
    if (lishniy) lishniy.items.pop();
    else if (bloki.length > 1) bloki.pop();
    else break;
  }
  const plotnost = razmetka(bloki).niz;
  zapolnit(bloki, ctx);
  return { klass, tema, vid: v, seed, plotnost, zagolovok: `${nazvanieTemy(klass, tema)} · ${klass} класс`, bloki };
}

// --- Части листа А4 для list-pdf.js и vSvg (мм, 210 × 297) ---
const OTV = '#b30062';
const SERY = '#444444';
const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size = KEGL, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const lin = (x1, y1, x2, y2, lw = 0.25, c = '#888888') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const rectM = (x, y, w, h, fill = 'none', lw = 0.25, stroke = '#888888') => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill, stroke, lw });
const perenos = (t, w, size, zhirno = false) => {
  const st = [''];
  for (const s of String(t).split(' ')) {
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
};
/** Абзац: кладёт строки в out, возвращает y под последней строкой. y – верх абзаца. */
const abzac = (out, t, x, y, w, size = KEGL, o = {}) => {
  const st = perenos(t, w, size, o.zhirno);
  st.forEach((s, i) => out.push(levo(s, x, y + size + i * size * 1.33, size, o)));
  return y + st.length * size * 1.33;
};
const BUKVY = ['A', 'B', 'C', 'D'];

/** Варианты ответа в 4, 2 или 1 столбец – сколько влезает. */
function varianty(out, opts, y) {
  const teksty = opts.map((o, i) => `${BUKVY[i]}) ${o}`);
  const shir = Math.max(...teksty.map((t) => shirina(t, KEGL)));
  const kol = shir <= 42 && teksty.length === 4 ? 4 : shir <= 58 && teksty.length === 3 ? 3 : shir <= 88 ? 2 : 1;
  teksty.forEach((t, i) => out.push(levo(t, 18 + (i % kol) * (180 / kol), y + KEGL + Math.floor(i / kol) * 6.6)));
  return y + Math.ceil(teksty.length / kol) * 6.6;
}

const BLOKI = {
  choice(out, b, y) {
    b.items.forEach((it, i) => {
      y = abzac(out, `${i + 1}) ${it.q}${it.f ? `  ${it.f}` : ''}`, 14, y, 182);
      y = varianty(out, it.o, y) + 2;
    });
    return y;
  },
  letters(out, b, y) {
    b.items.forEach((it, i) => out.push(levo(`${it.masked} – ${it.ru}`, i % 2 ? 108 : 16, y + 6.5 + Math.floor(i / 2) * 10)));
    return y + Math.ceil(b.items.length / 2) * 10;
  },
  translate(out, b, y) {
    b.items.forEach((it, i) => {
      const x = i % 2 ? 108 : 16;
      const yy = y + 7 + Math.floor(i / 2) * 10.5;
      const t = `${it.ru} –`;
      out.push(levo(t, x, yy), lin(x + shirina(t, KEGL) + 2, yy + 0.8, x + 86, yy + 0.8));
    });
    return y + Math.ceil(b.items.length / 2) * 10.5;
  },
  match(out, b, y) {
    b.items.forEach((it, i) => {
      const yy = y + i * 17;
      out.push(levo(`${i + 1}.`, 16, yy + 10), rectM(24, yy, 16, 16, '#ffffff'), ...risChasti(it.img, 25, yy + 1, 14));
      out.push(levo('•', 48, yy + 10, 6), levo('•', 118, yy + 10, 6), levo(it.sprava, 126, yy + 10, 5.4));
    });
    return y + b.items.length * 17;
  },
  colour(out, b, y) {
    b.items.forEach((it, i) => {
      const x = 14 + i * 62;
      out.push(rectM(x, y, 58, 44, '#ffffff'), ...risChasti(it.img, x + 13, y + 2, 32, true));
      out.push(T(it.fraza, x + 29, y + 41, 5));
    });
    return y + 46;
  },
  build(out, b, y) {
    b.items.forEach((it, i) => {
      y = abzac(out, `${i + 1}) ${it.words.join('  /  ')}`, 14, y, 182);
      out.push(lin(18, y + 7.5, 196, y + 7.5));
      y += 10;
    });
    return y;
  },
  fix(out, b, y) {
    b.items.forEach((it, i) => {
      y = abzac(out, `${i + 1}) ${it.bad}`, 14, y, 182);
      out.push(lin(18, y + 7.5, 196, y + 7.5));
      y += 10;
    });
    return y;
  },
  own(out, b, y) {
    for (let i = 0; i < b.lines; i++) out.push(lin(16, y + 8.5 + i * 10.5, 196, y + 8.5 + i * 10.5));
    return y + b.lines * 10.5;
  },
  wordsearch(out, b, y) {
    const cell = 9.5;
    b.grid.forEach((row, r) => row.forEach((ch, c) => {
      out.push(rectM(14 + c * cell, y + r * cell, cell, cell, '#ffffff', 0.25, '#444444'));
      out.push(T(ch, 14 + c * cell + cell / 2, y + r * cell + 6.6, 5.2));
    }));
    const x = 14 + b.grid.length * cell + 10;
    out.push(levo('Найди эти слова:', x, y + 6, KEGL, { zhirno: true }));
    b.words.forEach((w, i) => out.push(levo(`– ${w.ru}`, x, y + 15 + i * 8.5)));
    return y + b.grid.length * cell + 1;
  },
  crossword(out, b, y, otvety = false) {
    const cell = 10;
    const x0 = 105 - (b.W * cell) / 2;
    const est = new Map();
    for (const w of b.words) [...w.word].forEach((ch, i) => est.set(w.h ? `${w.r},${w.c + i}` : `${w.r + i},${w.c}`, ch));
    for (const [key, ch] of est) {
      const [r, c] = key.split(',').map(Number);
      out.push(rectM(x0 + c * cell, y + r * cell, cell, cell, '#ffffff', 0.3, '#222222'));
      if (otvety) out.push(T(ch, x0 + c * cell + cell / 2, y + r * cell + 8, 5.4, { c: OTV }));
    }
    for (const w of unikalnye(b.words, 'n')) out.push(levo(String(w.n), x0 + w.c * cell + 0.5, y + w.r * cell + 4.2, KEGL));
    y += b.H * cell + 3;
    if (otvety) return y;
    let niz = y;
    [['По горизонтали:', true, 14], ['По вертикали:', false, 108]].forEach(([zag, h, x]) => {
      out.push(levo(zag, x, y + 5, KEGL, { zhirno: true }));
      let yy = y + 7;
      for (const w of b.words.filter((q) => q.h === h)) yy = abzac(out, `${w.n}. ${w.ru}`, x, yy, 86);
      niz = Math.max(niz, yy);
    });
    return niz;
  },
  reading(out, b, y) {
    const ramka = out.length;
    out.push(null);
    let yy = abzac(out, b.nazv, 18, y + 2, 174, 5.2, { zhirno: true });
    yy = abzac(out, b.text, 18, yy + 0.5, 174);
    out[ramka] = rectM(14, y, 182, yy - y + 2.5, '#fffdf3');
    y = yy + 4.5;
    b.items.forEach((it, i) => {
      y = abzac(out, `${i + 1}) ${it.q}`, 14, y, 182);
      y = varianty(out, it.o, y) + 1.5;
    });
    return y;
  },
  dialogue(out, b, y) {
    y = abzac(out, `Слова: ${b.bank.join(', ')}`, 14, y, 182, KEGL, { zhirno: true }) + 2;
    for (const [who, line] of b.repliki) y = abzac(out, `${who}: ${line}`, 16, y, 180, 5) + 2;
    return y;
  },
};

const shapka = (nazv, otvety) => {
  const t = otvety ? `${nazv}: ответы` : nazv;
  const size = Math.max(KEGL, Math.min(7, 186 / shirina(t, 1, true)));
  return [T(t, 105, 17, size), T(otvety ? 'Проверь себя и разбери ошибки' : 'Имя: ______________________     Дата: ______________', 105, 25.5, KEGL, { c: SERY })];
};

/** Раскладка листа с заданиями: части и низ последнего блока. gap – добавка между блоками. */
function razmetka(bloki, gap = 0) {
  const out = [];
  let y = 30;
  bloki.forEach((b, i) => {
    out.push(levo(`${i + 1}. ${b.zag}`, 12, y + 5.4, 5.4, { zhirno: true, c: OTV }));
    y = BLOKI[b.vid](out, b, y + 8) + 3 + gap;
  });
  return { chasti: out, niz: y - 3 - gap };
}

/** Строки ответов одного блока. */
function otvetyBloka(out, b, y, size) {
  const stroka = (t) => { y = abzac(out, t, 16, y, 180, size) + 0.6; };
  if (b.vid === 'choice' || b.vid === 'reading') b.items.forEach((it, i) => stroka(`${i + 1}) ${BUKVY[it.a]}) ${it.o[it.a]}${/[.!?]$/.test(it.o[it.a]) ? '' : '.'} ${it.e}`));
  else if (b.vid === 'fix') b.items.forEach((it, i) => stroka(`${i + 1}) ${it.answer} ${it.e}`));
  else if (b.vid === 'build') b.items.forEach((it, i) => stroka(`${i + 1}) ${it.answer} – ${it.ru}`));
  else if (b.vid === 'letters' || b.vid === 'translate') {
    b.items.forEach((it, i) => out.push(levo(`${it.answer} – ${it.ru}`, i % 2 ? 108 : 16, y + size + Math.floor(i / 2) * size * 1.4, size)));
    y += Math.ceil(b.items.length / 2) * size * 1.4;
  } else if (b.vid === 'match') stroka(b.items.map((it, i) => `${i + 1} – ${it.en}`).join(';  '));
  else if (b.vid === 'colour') b.items.forEach((it) => stroka(`${it.fraza} – ${it.ru} ${it.cRu} цвета`));
  else if (b.vid === 'wordsearch') {
    const cell = 7.4;
    b.grid.forEach((row, r) => row.forEach((ch, c) => {
      const mark = b.placed.some((p) => p.coords.some(([rr, cc]) => rr === r && cc === c));
      out.push(rectM(16 + c * cell, y + r * cell, cell, cell, mark ? '#ffe27a' : '#ffffff', 0.2, '#444444'));
      out.push(T(ch, 16 + c * cell + cell / 2, y + r * cell + 5.3, KEGL));
    }));
    b.words.forEach((w, i) => out.push(levo(`${w.en} – ${w.ru}`, 16 + b.grid.length * cell + 10, y + 6 + i * 8, size)));
    y += b.grid.length * cell + 1;
  } else if (b.vid === 'crossword') y = BLOKI.crossword(out, b, y, true);
  else if (b.vid === 'dialogue') {
    stroka(b.answers.map((a, i) => `(${i + 1}) ${a}`).join(';  '));
    stroka(`Перевод: ${b.per}`);
  } else stroka('Прочитай свои предложения вслух и проверь: с большой ли буквы начало и стоит ли в конце знак.');
  return y;
}

function listOtvetov(ws, nazv, klass) {
  const nabrat = (size) => {
    const out = shapka(nazv, true);
    let y = 30;
    ws.bloki.forEach((b, i) => {
      out.push(levo(`${i + 1}. ${b.zag}`, 12, y + 5.4, 5.4, { zhirno: true, c: OTV }));
      y = otvetyBloka(out, b, y + 8, size) + 3;
    });
    return { out, y };
  };
  let size = 6.4;
  let r = nabrat(size);
  while (r.y > NIZ && size > KEGL) { size = Math.max(KEGL, Math.round((size - 0.2) * 10) / 10); r = nabrat(size); }
  const { out } = r;
  let { y } = r;
  // Свободное место занимают слова темы и правила – их удобно повторить после проверки.
  const temy = temyLista(klass, ws.tema);
  const slova = dlyaZadaniy(temy.flatMap((t) => t.slova)).filter((s) => s.ru.length <= 24);
  const pravila = temy.map((t) => t.h).slice(0, 4);
  const vysotaPravil = 8 + pravila.reduce((sum, h) => sum + perenos(h, 180, 5.2).length * 5.2 * 1.33 + 1.5, 0);
  const ryadov = Math.min(Math.floor((NIZ - y - 10) / 7), Math.ceil(slova.length / 2), 12);
  if (ryadov >= 2) {
    const shag = Math.max(7, Math.min(10, (NIZ - y - 12 - vysotaPravil) / ryadov));
    out.push(levo('Слова для повторения', 12, y + 6, 5.4, { zhirno: true, c: OTV }));
    slova.slice(0, ryadov * 2).forEach((s, i) => {
      const polnoe = `${s.en} ${s.rd} – ${s.ru}`;
      out.push(levo(shirina(polnoe, 5.2) <= 90 ? polnoe : `${s.en} – ${s.ru}`, i % 2 ? 108 : 16, y + 14 + Math.floor(i / 2) * shag, 5.2));
    });
    y += 10 + ryadov * shag + 2;
  }
  if (NIZ - y > 18) {
    out.push(levo('Запомни', 12, y + 6, 5.4, { zhirno: true, c: OTV }));
    y += 8;
    for (const h of pravila) {
      if (y + perenos(h, 180, 5.2).length * 5.2 * 1.33 > NIZ) break;
      y = abzac(out, h, 16, y, 180, 5.2) + 1.5;
    }
  }
  return out;
}

/** Один лист А4 с заданиями (otvety = false) или с ответами (otvety = true). */
export function listVChasti(ws, { otvety = false, nazv = null } = {}) {
  const head = nazv ?? ws.zagolovok;
  if (otvety) return listOtvetov(ws, head, ws.klass);
  const { niz } = razmetka(ws.bloki);
  const gap = ws.bloki.length > 1 ? Math.min(5, Math.max(0, (NIZ - niz) / (ws.bloki.length - 1))) : 0;
  return [...shapka(head, false), ...razmetka(ws.bloki, gap).chasti];
}

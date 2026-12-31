import { predlogi, slovaYo } from './simvoly-slova.js';

const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter
  ? new Intl.Segmenter('ru', { granularity: 'grapheme' }) : null;
const normalize = t => t.replace(/\r\n?/g, '\n');
const simple = /^[\u0000-\u02ff\u0400-\u0482\u048a-\u052f\u2000-\u200a\u2010-\u202f\u00a0]*$/u;

function counts(t) {
  // У обычного русского текста без комбинируемых знаков одна буква занимает одну позицию.
  if (simple.test(t)) return [t.length, t.replace(/\s/g,'').length];
  let all = 0, solid = 0;
  const items = segmenter ? segmenter.segment(t) : Array.from(t);
  for (const item of items) {
    all++;
    if (!/^\s/u.test(segmenter ? item.segment : item)) solid++;
  }
  return [all, solid];
}

export function pages(n) {
  return { a4: n / 1800, sheets: n / 40000 };
}

export function analyze(raw) {
  const t = normalize(raw);
  const [all, solid] = counts(t);
  const freq = new Map(), repeats = [];
  let words = 0, longest = '', length = 0, previous = '', previousSize = 0, end = 0;
  let lines = t ? 1 : 0, paragraphs = 0, filled = false;
  for (const c of t) {
    if (c === '\n') { lines++; filled = false; }
    else if (!filled && !/\s/u.test(c)) { paragraphs++; filled = true; }
  }
  // Точки внутри чисел, инициалы перед фамилией и несколько частых сокращений.
  const prose = t.replace(/(\d)\.(?=\d)/g, '$1')
    .replace(/(^|[^\p{L}])(?:[А-ЯЁA-Z]\.(?=\s*[А-ЯЁA-Z])|(?:т\.\s*[едп]|т\.д|г|ул|им|стр|рис)\.(?=\s+\S))/gu,'$1а');
  let sentences = 0, active = false;
  for (const c of prose) {
    if (/[.!?…]/u.test(c)) { if (active) sentences++; active = false; }
    else if (!active && /[\p{L}\p{N}]/u.test(c)) active = true;
  }
  if (active) sentences++;
  for (const match of t.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:[-‑‐'’][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu)) {
    const s = match[0];
    if (!/\p{L}/u.test(s)) { previous = ''; continue; }
    words++;
    if (s.length > length) {
      const n = counts(s)[0];
      if (n > length) { longest = s; length = n; }
    }
    const key = s.normalize('NFC').toLowerCase();
    if (!predlogi.has(key)) freq.set(key, (freq.get(key) || 0) + 1);
    if (repeats.length < 8 && key === previous && /^[\s,–—-]+$/u.test(t.slice(end,match.index))) {
      repeats.push({ word: s, at: end - previousSize, to: match.index + s.length });
    }
    previous = key;
    previousSize = s.length;
    end = match.index + s.length;
  }
  const top = [];
  for (const [word,n] of freq) {
    if (top.length === 8 && n <= top[7].n) continue;
    const i = top.findIndex(x => x.n < n);
    top.splice(i < 0 ? top.length : i, 0, {word,n});
    if (top.length > 8) top.pop();
  }
  return { all, solid, words, sentences, paragraphs, lines, longest, length, top, repeats,
    aloud: Math.ceil(words * 60 / 120), silent: Math.ceil(words * 60 / 200), ...pages(all) };
}

export function limit(r, value, unit) {
  const s = String(value).trim();
  if (!/^[1-9]\d{0,8}$/.test(s)) return 'Укажите целое число от 1 до 999 999 999.';
  const delta = Number(s) - r[unit];
  const label = {words:'слов', all:'знаков с пробелами', solid:'знаков без пробелов'}[unit];
  return 'Лимит ' + label + ' – ' + s + '. ' +
    (delta === 0 ? 'Ровно по лимиту.' : (delta > 0 ? 'Осталось ' : 'Сверх лимита ') + Math.abs(delta) + '.');
}

export function clean(raw, mode) {
  const t = normalize(raw);
  switch (mode) {
    case 'spaces': return t.replace(/[^\S\n]+/gu,' ').replace(/^ | $/gm,'');
    case 'empty': return t.split('\n').filter(s => s.trim()).join('\n');
    case 'quotes': return t.replace(/["“„]([^"“”„\n]+)["”“]/gu,'«$1»');
    case 'dash': return t.replace(/(^|[ \t])(?:--?|–)(?=[ \t])/gm,'$1—');
    case 'yo': return t.replace(/[а-яё]+/giu, s => {
      const form = slovaYo.get(s.toLowerCase());
      return form ? s.replace(/е/gi,(c,i) => form[i] === 'ё' ? (c === 'Е' ? 'Ё' : 'ё') : c) : s;
    });
    case 'plain': return t.replace(/ё/g,'е').replace(/Ё/g,'Е');
    case 'upper': return t.toUpperCase();
    case 'lower': return t.toLowerCase();
    default: return t;
  }
}

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = e => self.postMessage(analyze(e.data));
}

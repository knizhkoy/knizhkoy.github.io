// Движок страниц «Словарные слова, 2, 3 и 4 класс».
// Все расчёты, разбор слов, проверка ответов, генерация заданий и кроссворда.
import { SLOVA_1, SLOVA_2 } from './slvkl-slova-2.js';
import { SLOVA_3 } from './slvkl-slova-3.js';
import { SLOVA_4 } from './slvkl-slova-4.js';

export const KLASSY = [2, 3, 4];

/** «*мОскв'а» -> { s: 'Москва', u: 5, t: [1] }. */
export function razobratSlovo(z) {
  const bolshaya = z.startsWith('*');
  const t = [];
  const bukvy = [];
  let u = -1;
  for (const c of z.replace('*', '')) {
    if (c === "'") { u = bukvy.length; continue; }
    if (c !== c.toLowerCase()) t.push(bukvy.length);
    bukvy.push(c.toLowerCase());
  }
  if (bolshaya) bukvy[0] = bukvy[0].toUpperCase();
  return { s: bukvy.join(''), u, t };
}

function razobratSpisok(k, tekst) {
  return tekst.trim().split('\n').map((stroka) => {
    const [z, ch, tema, p, m, f] = stroka.split('|');
    return { k, ...razobratSlovo(z), ch: Number(ch), tema, p, z: m, f };
  });
}

export const SLOVA_VSE = [
  ...razobratSpisok(1, SLOVA_1),
  ...razobratSpisok(2, SLOVA_2),
  ...razobratSpisok(3, SLOVA_3),
  ...razobratSpisok(4, SLOVA_4),
];

export const klassSlova = (k) => SLOVA_VSE.filter((q) => q.k === Number(k));
export const proshlyeSlova = (k) => SLOVA_VSE.filter((q) => q.k < Number(k));
export const poAlfavitu = (slova) => [...slova].sort((a, b) => a.s.localeCompare(b.s, 'ru'));
export const poChetvertyam = (slova) => [1, 2, 3, 4].map((ch) => slova.filter((q) => q.ch === ch));
export const slovaChetverti = (k, ch) => {
  const list = klassSlova(k);
  const c = Number(ch);
  return c >= 1 && c <= 4 ? list.filter((q) => q.ch === c) : list;
};

const PUSTO = '–';
const PARY = { б: 'п', п: 'б', в: 'ф', ф: 'в', г: 'к', к: 'г', д: 'т', т: 'д', ж: 'ш', ш: 'ж', з: 'с', с: 'з' };
const GLASNYE = { а: 'ао', о: 'ао', е: 'еи', и: 'еи', я: 'яе', ё: 'ёо', э: 'эе', у: 'ую', ю: 'юу', ы: 'ыи' };

function varianty(slovo, i) {
  const b = slovo[i];
  const dalshe = slovo[i + 1];
  if (!i && /^я[зн]/.test(slovo)) return ['я', 'е', 'и'];
  if (GLASNYE[b]) return [...GLASNYE[b]];
  if (b === 'ь' || ('тд'.includes(b) && dalshe === 'н') || (b === 'в' && dalshe === 'с')) return [b, PUSTO];
  if (b === 'г' && slovo.startsWith('сего')) return ['в', 'г'];
  return PARY[b] ? [b, PARY[b]].sort((x, y) => x.localeCompare(y, 'ru')) : [b, PUSTO];
}

/** Пропуски слова: i – место, n – длина, v – варианты на выбор, verno – верная строка. */
export function mesta({ s, t }) {
  const slovo = s.toLowerCase();
  const out = [];
  for (const i of t) {
    const b = slovo[i];
    if (slovo[i - 1] === b && t.includes(i - 1)) {
      const q = out[out.length - 1];
      q.n = 2;
      q.v = [b, b + b];
      q.verno = b + b;
      continue;
    }
    out.push({ i, n: 1, v: varianty(slovo, i), verno: b });
  }
  return out;
}

const rovno = (s) => String(s ?? '').trim().replace(/\s+/g, ' ').replace(/ё/g, 'е').replace(/Ё/g, 'Е');

/** Проверка написанного слова: '' – верно, 'bukva' – нужна большая буква, 'oshibka'. */
export function proverit({ s }, vvod) {
  const verno = rovno(s);
  const est = rovno(vvod);
  if (!est) return 'oshibka';
  if (verno.toLowerCase() !== est.toLowerCase()) return 'oshibka';
  return s[0] !== s[0].toLowerCase() && est[0] === est[0].toLowerCase() ? 'bukva' : '';
}

/** Отметка за словарный диктант. */
export const otmetka = (n, oshibok) => {
  const shag = n > 12 ? [0, 2, 4] : [0, 1, 2];
  return 5 - (oshibok <= shag[0] ? 0 : oshibok <= shag[1] ? 1 : oshibok <= shag[2] ? 2 : 3);
};

/** Искажения, которые сами оказываются настоящими словами: их нельзя выдавать за ошибку. */
const NASTOYASHCHIE = new Set(['весило', 'пинал', 'конки', 'метел', 'метал', 'поет', 'зоря', 'сирен', 'питух']);

/** Все правдоподобные ошибки слова. Гласную на конце не меняем: выходит другая форма («быстра», «железа»). */
export function oshibkiSlova(q) {
  const out = [];
  for (const m of mesta(q)) {
    if (m.i === q.s.length - 1 && GLASNYE[q.s[m.i]]) continue;
    const lozh = m.v.find((x) => x !== m.verno);
    const zamena = lozh === PUSTO ? '' : lozh;
    const isUpper = q.s[m.i] !== q.s[m.i].toLowerCase();
    const vstav = isUpper && zamena ? zamena[0].toUpperCase() + zamena.slice(1) : zamena;
    const slovo = q.s.slice(0, m.i) + vstav + q.s.slice(m.i + m.n);
    if (!NASTOYASHCHIE.has(slovo.toLowerCase())) out.push(slovo);
  }
  return out;
}

/** Слово с одной ошибкой; если правдоподобной ошибки нет, возвращает само слово. */
export function sdelatOshibku(q, idx = 0) {
  const vse = oshibkiSlova(q);
  return vse.length ? vse[idx % vse.length] : q.s;
}

/** Детерминированный псевдослучайный генератор для воспроизводимых наборов. */
export function rng(seed = 1) {
  let a = (Number(seed) >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function peremeshat(arr, seed = 1) {
  const r = rng(seed);
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Задание «Найди ошибку»: 4 слова (3 верных, 1 с ошибкой). */
export function zadanieOshibka(slovo, pool, seed = 1) {
  const r = rng(seed);
  // В «быстро» или «весело» ошибку сделать не из чего – берём для задания другое слово.
  const q = oshibkiSlova(slovo).length ? slovo : peremeshat(pool.filter((w) => oshibkiSlova(w).length), seed)[0];
  const wrong = sdelatOshibku(q, Math.floor(r() * 4));
  const distractors = peremeshat(
    pool.filter((w) => w.s.toLowerCase() !== q.s.toLowerCase() && w.s.length <= 15),
    seed + 7
  ).slice(0, 3).map((w) => w.s);
  const opts = peremeshat([wrong, ...distractors], seed + 19);
  return {
    slovo: q,
    wrong,
    varianty: opts,
    verno: opts.indexOf(wrong),
    poyasnenie: `Верное написание: ${q.s}. ${q.p}`,
  };
}

/** Задание «Разгадай по значению»: значение + 4 варианта. */
export function zadanieZnachenie(q, pool, seed = 1) {
  const distractors = peremeshat(
    pool.filter((w) => w.s.toLowerCase() !== q.s.toLowerCase() && w.tema === q.tema),
    seed + 11
  );
  const fallback = peremeshat(
    pool.filter((w) => w.s.toLowerCase() !== q.s.toLowerCase()),
    seed + 23
  );
  const other = [...distractors, ...fallback]
    .filter((w, i, a) => a.findIndex((x) => x.s === w.s) === i)
    .slice(0, 3)
    .map((w) => w.s);
  const opts = peremeshat([q.s, ...other], seed + 31);
  return {
    slovo: q,
    znachenie: q.z,
    varianty: opts,
    verno: opts.indexOf(q.s),
    poyasnenie: `${q.s}: ${q.p}`,
  };
}

/** HTML слова с выделенной трудной буквой и ударением. */
export function vydelitHtml(q) {
  const esc = (x) => String(x).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  return [...q.s].map((b, i) => {
    const ch = esc(b);
    const trud = q.t.includes(i);
    const ud = i === q.u && b.toLowerCase() !== 'ё';
    const content = ud ? `${ch}\u0301` : ch;
    if (trud && ud) return `<b class="slkl-trud"><i class="slkl-ud">${content}</i></b>`;
    if (trud) return `<b class="slkl-trud">${content}</b>`;
    if (ud) return `<i class="slkl-ud">${content}</i>`;
    return content;
  }).join('');
}

/** Текст слова с подчёркиванием вместо трудных букв. */
export function propuskiTekst(q) {
  return [...q.s].map((b, i) => (q.t.includes(i) ? '_' : b)).join('');
}

/** Склонение существительных: skl(3, 'слово', 'слова', 'слов'). */
export const skl = (n, a, b, c) => {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m >= 11 && m <= 19) return c;
  if (k === 1) return a;
  if (k >= 2 && k <= 4) return b;
  return c;
};

/** Разбиение списка на порции для карточек (8, 12 или 24 слова на лист). */
export function kartochkiDlyaLista(slova, razmer = 12) {
  const n = [8, 12, 24].includes(Number(razmer)) ? Number(razmer) : 12;
  const out = [];
  for (let i = 0; i < slova.length; i += n) out.push(slova.slice(i, i + n));
  return out;
}

/** Простой пересекающийся кроссворд из словарных слов (для печатного листа). */
export function stroitKrossvord(slova, maks = 8) {
  const kandidaty = slova
    .filter((w) => !w.s.includes(' ') && w.s.length >= 4 && w.s.length <= 10)
    .sort((a, b) => b.s.length - a.s.length);
  const N = 13;
  const grid = Array.from({ length: N }, () => Array(N).fill(''));
  const placed = [];

  const fits = (word, r, c, dir) => {
    const dr = dir === 'v' ? 1 : 0;
    const dc = dir === 'h' ? 1 : 0;
    if (r < 0 || c < 0 || r + dr * (word.length - 1) >= N || c + dc * (word.length - 1) >= N) return -1;
    // Перед началом и после конца должно быть пусто
    const br = r - dr; const bc = c - dc;
    if (br >= 0 && bc >= 0 && grid[br][bc]) return -1;
    const ar = r + dr * word.length; const ac = c + dc * word.length;
    if (ar < N && ac < N && grid[ar][ac]) return -1;

    let crosses = 0;
    for (let i = 0; i < word.length; i++) {
      const rr = r + dr * i;
      const cc = c + dc * i;
      const cell = grid[rr][cc];
      if (cell && cell !== word[i]) return -1;
      if (cell === word[i]) {
        crosses++;
      } else {
        // Соседние перпендикулярные клетки должны быть пустыми
        if (dir === 'h') {
          if (rr > 0 && grid[rr - 1][cc]) return -1;
          if (rr < N - 1 && grid[rr + 1][cc]) return -1;
        } else {
          if (cc > 0 && grid[rr][cc - 1]) return -1;
          if (cc < N - 1 && grid[rr][cc + 1]) return -1;
        }
      }
    }
    return crosses;
  };

  const put = (q, r, c, dir) => {
    const word = q.s.toUpperCase();
    const dr = dir === 'v' ? 1 : 0;
    const dc = dir === 'h' ? 1 : 0;
    for (let i = 0; i < word.length; i++) grid[r + dr * i][c + dc * i] = word[i];
    placed.push({ slovo: q, word, r, c, dir });
  };

  if (!kandidaty.length) return { size: N, grid, slova: [] };
  const first = kandidaty[0];
  put(first, 6, Math.floor((N - first.s.length) / 2), 'h');

  for (let pass = 0; pass < 2 && placed.length < maks; pass++) {
    for (const q of kandidaty) {
      if (placed.length >= maks) break;
      if (placed.some((p) => p.slovo.s === q.s)) continue;
      const word = q.s.toUpperCase();
      let best = null;
      for (const p of placed) {
        const dir = p.dir === 'h' ? 'v' : 'h';
        for (let i = 0; i < word.length; i++) {
          for (let j = 0; j < p.word.length; j++) {
            if (word[i] !== p.word[j]) continue;
            const r = p.dir === 'h' ? p.r - i : p.r + j;
            const c = p.dir === 'h' ? p.c + j : p.c - i;
            const cr = fits(word, r, c, dir);
            if (cr >= 1) {
              best = { r, c, dir, cr };
              break;
            }
          }
          if (best) break;
        }
        if (best) break;
      }
      if (best) put(q, best.r, best.c, best.dir);
    }
  }

  // Нумеруем по порядку чтения (сверху вниз, слева направо)
  placed.sort((a, b) => (a.r - b.r) || (a.c - b.c));
  let num = 0;
  const starts = new Map();
  for (const p of placed) {
    const key = `${p.r},${p.c}`;
    if (!starts.has(key)) starts.set(key, ++num);
    p.n = starts.get(key);
  }
  return { size: N, grid, slova: placed };
}

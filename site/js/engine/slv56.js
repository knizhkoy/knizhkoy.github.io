// Движок страниц «Словарные слова, 5 и 6 класс».
// Разбор слов, фильтрация, план по неделям, проверка ответов, тренажёры и кроссворд.
import { SLOVA_5 } from './slv56-slova-5.js';
import { SLOVA_6 } from './slv56-slova-6.js';

export const KLASSY = [5, 6];

export const VIDY = [
  ['безударная', 'Безударная гласная'],
  ['удвоенная', 'Удвоенная согласная'],
  ['непроизносимая', 'Непроизносимая согласная'],
  ['приставка', 'Приставки и НЕ'],
  ['дефис', 'Слитно, раздельно, через дефис'],
];

export const VIDY_MAP = Object.fromEntries(VIDY);

export const TEMY_LABELS = {
  город: 'Город и дорога',
  дело: 'Дело и труд',
  дом: 'Дом и быт',
  время: 'Время',
  искусство: 'Искусство',
  история: 'История и общество',
  люди: 'Люди и качества',
  место: 'Пространство',
  наука: 'Наука и техника',
  природа: 'Природа',
  речь: 'Речь и чувства',
  спорт: 'Спорт и туризм',
  школа: 'Школа и книги',
};

/** «АкАд'емия» -> { s: 'академия', u: 4, t: [0, 2] }. */
export function razobratSlovo(z) {
  const bolshaya = z.startsWith('*');
  const t = [];
  const bukvy = [];
  let u = -1;
  for (const c of z.replace('*', '')) {
    if (c === "'") { u = bukvy.length; continue; }
    if (c !== c.toLowerCase() || c === '-' || c === ' ') t.push(bukvy.length);
    bukvy.push(c.toLowerCase());
  }
  if (bolshaya && bukvy.length) bukvy[0] = bukvy[0].toUpperCase();
  return { s: bukvy.join(''), u, t };
}

function razobratSpisok(k, tekst) {
  return tekst.trim().split('\n').filter(Boolean).map((stroka) => {
    const [z, tema, vid, p, m, odn, f] = stroka.split('|');
    return {
      k,
      ...razobratSlovo(z),
      tema,
      vid,
      p,
      z: m,
      odn: odn ? odn.split(', ').map((x) => x.trim()).filter(Boolean) : [],
      f,
    };
  });
}

export const SLOVA_VSE = [
  ...razobratSpisok(5, SLOVA_5),
  ...razobratSpisok(6, SLOVA_6),
];

export const klassSlova = (k) => SLOVA_VSE.filter((q) => q.k === Number(k));
export const poAlfavitu = (slova) => [...slova].sort((a, b) => a.s.localeCompare(b.s, 'ru'));

export function poTeme(slova, tema) {
  if (!tema || tema === 'vse') return [...slova];
  return slova.filter((q) => q.tema === tema);
}

export function poVidu(slova, vid) {
  if (!vid || vid === 'vse') return [...slova];
  return slova.filter((q) => q.vid === vid);
}

export function temyKlassa(k) {
  const set = new Set(klassSlova(k).map((q) => q.tema));
  return [...set].sort((a, b) => (TEMY_LABELS[a] || a).localeCompare(TEMY_LABELS[b] || b, 'ru'));
}

export function poiskSlov(slova, zapros) {
  const q = String(zapros ?? '').trim().toLowerCase().replace(/ё/g, 'е');
  if (!q) return [...slova];
  return slova.filter((w) =>
    w.s.toLowerCase().replace(/ё/g, 'е').includes(q)
    || w.z.toLowerCase().replace(/ё/g, 'е').includes(q)
    || w.p.toLowerCase().replace(/ё/g, 'е').includes(q)
    || (TEMY_LABELS[w.tema] || w.tema).toLowerCase().includes(q)
  );
}

/** План изучения 220 слов на 34 учебные недели (по 6–7 слов в неделю). */
export function planNedel(slova, nedel = 34) {
  const n = Math.max(1, Number(nedel) || 34);
  const base = Math.floor(slova.length / n);
  const ost = slova.length % n;
  const out = [];
  let pos = 0;
  for (let i = 0; i < n; i++) {
    const cnt = base + (i < ost ? 1 : 0);
    out.push({ nedelya: i + 1, slova: slova.slice(pos, pos + cnt) });
    pos += cnt;
  }
  return out;
}

const PUSTO = '–';
const PARY = { б: 'п', п: 'б', в: 'ф', ф: 'в', г: 'к', к: 'г', д: 'т', т: 'д', ж: 'ш', ш: 'ж', з: 'с', с: 'з' };
const GL = 'аеёиоуыэюя';

/** Два варианта на место одной трудной буквы: верный и такой, каким бывает настоящая ошибка. */
function varianty(slovo, i, udar) {
  const b = slovo[i];
  const pered = slovo[i - 1];
  const dalshe = slovo[i + 1];
  if (b === '-' || b === ' ') return ['-', ' ', PUSTO];
  if (b === 'ь' || b === 'й') return [b, PUSTO];
  if (b === 'ъ') return ['ъ', 'ь'];
  if (b === 'щ') return ['щ', 'ющ'];
  if (GL.includes(b)) {
    if ('иы'.includes(b) && 'цжш'.includes(pered)) return ['и', 'ы'];
    if (b === 'ё' || (b === 'о' && udar && 'жшчщ'.includes(pered))) return ['ё', 'о'];
    if (b === 'а' || b === 'о') return ['а', 'о'];
    if (b === 'ю') return ['у', 'ю'];
    if (b === 'у') return ['о', 'у'];
    if (b === 'я') return ['е', 'я'];
    if (b === 'ы') return ['и', 'ы'];
    if (b === 'э') return i ? ['е', 'э'] : ['и', 'э'];
    if (b === 'е' && (udar || (pered && GL.includes(pered) && pered === 'о'))) return ['е', 'э'];
    return ['е', 'и'];
  }
  if ('тд'.includes(b) && dalshe && 'нсшзм'.includes(dalshe)) return [b, PUSTO];
  if (b === 'в' && dalshe === 'с') return [b, PUSTO];
  if (b === 'н' && dalshe && !GL.includes(dalshe) && dalshe !== 'ь') return [b, PUSTO];
  const odinochnaya = !dalshe ? b === 'с' : GL.includes(dalshe) || 'лрь'.includes(dalshe);
  if (!PARY[b] || (odinochnaya && 'бпфктс'.includes(b))) return [b, b + b];
  return [b, PARY[b]].sort((x, y) => x.localeCompare(y, 'ru'));
}

/** Пропуски слова: i – место, n – длина, v – варианты на выбор, verno – верная строка. */
export function mesta({ s, t, u = -1 }) {
  const slovo = s.toLowerCase();
  const out = [];
  for (const i of t) {
    const b = slovo[i];
    if (out.length && slovo[i - 1] === b && t.includes(i - 1)) {
      const q = out[out.length - 1];
      if (q.n === 1) {
        q.n = 2;
        q.v = [b, b + b];
        q.verno = b + b;
        continue;
      }
    }
    out.push({ i, n: 1, v: varianty(slovo, i, i === u), verno: b });
  }
  return out;
}

/** Какие буквы пропускать на бумаге: сначала двойные, потом остальные, но не подряд, чтобы слово можно было узнать. */
export function mestaLista(q) {
  const vybrano = [];
  for (const m of mesta(q).filter((x) => !/[- ]/.test(x.verno)).sort((a, b) => b.n - a.n || a.i - b.i)) {
    if (vybrano.length < 3 && vybrano.every((x) => m.i + m.n < x.i || x.i + x.n < m.i)) vybrano.push(m);
  }
  return vybrano.flatMap((m) => Array.from({ length: m.n }, (_, j) => m.i + j));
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
  const shag = n > 20 ? [0, 3, 5] : n > 12 ? [0, 2, 4] : [0, 1, 2];
  return 5 - (oshibok <= shag[0] ? 0 : oshibok <= shag[1] ? 1 : oshibok <= shag[2] ? 2 : 3);
};

/** Детерминированный генератор псевдослучайных чисел. */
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

/** Все правдоподобные ошибки слова. */
export function oshibkiSlova(q) {
  const out = [];
  const lower = q.s.toLowerCase();
  for (const m of mesta(q)) {
    if (m.i === lower.length - 1 && GL.includes(lower[m.i])) continue;
    const lozh = m.v.find((x) => x !== m.verno);
    if (!lozh) continue;
    const zamena = lozh === PUSTO ? '' : lozh;
    const isUpper = q.s[m.i] !== q.s[m.i].toLowerCase();
    const vstav = isUpper && zamena ? zamena[0].toUpperCase() + zamena.slice(1) : zamena;
    const slovo = q.s.slice(0, m.i) + vstav + q.s.slice(m.i + m.n);
    if (slovo.toLowerCase() !== lower && !out.includes(slovo)) out.push(slovo);
  }
  return out;
}

export function sdelatOshibku(q, idx = 0) {
  const vse = oshibkiSlova(q);
  return vse.length ? vse[idx % vse.length] : q.s;
}

/** Задание «Найди ошибку»: 4 слова (3 верных, 1 с ошибкой). */
export function zadanieOshibka(slovo, pool, seed = 1) {
  const r = rng(seed);
  const kandidaty = pool.filter((w) => oshibkiSlova(w).length > 0);
  const q = oshibkiSlova(slovo).length ? slovo : peremeshat(kandidaty, seed)[0];
  const wrong = sdelatOshibku(q, Math.floor(r() * 4));
  const distractors = peremeshat(
    pool.filter((w) => w.s.toLowerCase() !== q.s.toLowerCase() && w.s.length <= 18),
    seed + 7
  ).slice(0, 3).map((w) => w.s);
  const opts = peremeshat([wrong, ...distractors], seed + 19);
  return {
    slovo: q,
    wrong,
    varianty: opts,
    verno: opts.indexOf(wrong),
    podskazka: `Проверьте место: ${(VIDY_MAP[q.vid] || q.vid).toLowerCase()}.`,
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
    podskazka: `Тема: ${TEMY_LABELS[q.tema] || q.tema}. Первая буква: ${q.s[0].toUpperCase()}.`,
    poyasnenie: `${q.s}: ${q.p}`,
  };
}

/** Подсказка, которая не называет трудных букв. */
export function podskazkaBezOtveta(q) {
  const slogi = [...q.s.toLowerCase()].map((b, i) => (GL.includes(b) ? i : -1)).filter((i) => i >= 0);
  const mest = mesta(q).length;
  return `Букв: ${q.s.replace(/[- ]/g, '').length}. Слогов: ${slogi.length}, ударение на ${slogi.indexOf(q.u) + 1}-й. Трудных мест: ${mest}.`;
}

/** Задание «Собери слово»: буквы вперемешку. */
export function zadanieSobrat(q, seed = 1) {
  const bukvy = [...q.s.toLowerCase()];
  let perem = peremeshat(bukvy, seed);
  if (perem.join('') === bukvy.join('') && bukvy.length > 2) {
    perem = [...perem.slice(1), perem[0]];
  }
  return {
    slovo: q,
    bukvy: perem,
    znachenie: q.z,
    podskazka: podskazkaBezOtveta(q),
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
    if (trud && ud) return `<b class="slvv-trud"><i class="slvv-ud">${content}</i></b>`;
    if (trud) return `<b class="slvv-trud">${content}</b>`;
    if (ud) return `<i class="slvv-ud">${content}</i>`;
    return content;
  }).join('');
}

/** Строка таблицы: слово, значение, подсказка, однокоренные и предложение. */
export function strokaTablicy(q) {
  const tema = `${TEMY_LABELS[q.tema] || q.tema} · ${VIDY_MAP[q.vid] || q.vid}`;
  const odn = q.odn.length ? ` Однокоренные: ${q.odn.join(', ')}.` : '';
  return `<tr><td>${vydelitHtml(q)}<div class="slvv-meta">${tema}</div></td><td>${q.z}<div class="slvv-meta">${q.p}${odn}</div><div class="slvv-meta"><i>${q.f}</i></div></td></tr>`;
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

/** Разбиение списка на порции для карточек. */
export function kartochkiDlyaLista(slova, razmer = 12) {
  const n = [8, 12, 24].includes(Number(razmer)) ? Number(razmer) : 12;
  const out = [];
  for (let i = 0; i < slova.length; i += n) out.push(slova.slice(i, i + n));
  return out;
}

/** Кроссворд с пересечениями из словарных слов для печатного листа. */
export function stroitKrossvord(slova, maks = 8) {
  const kandidaty = slova
    .filter((w) => !w.s.includes(' ') && !w.s.includes('-') && w.s.length >= 4 && w.s.length <= 11)
    .sort((a, b) => b.s.length - a.s.length);
  const N = 14;
  const grid = Array.from({ length: N }, () => Array(N).fill(''));
  const placed = [];

  const fits = (word, r, c, dir) => {
    const dr = dir === 'v' ? 1 : 0;
    const dc = dir === 'h' ? 1 : 0;
    if (r < 0 || c < 0 || r + dr * (word.length - 1) >= N || c + dc * (word.length - 1) >= N) return -1;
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

  for (let pass = 0; pass < 3 && placed.length < maks; pass++) {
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

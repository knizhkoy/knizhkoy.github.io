// Движок страниц о животных Красной книги России (zverkk): данные, помощник «Собери страницу» и лист для PDF.
import { DANNYE_1 } from './zverkk-dannye-1.js';
import { DANNYE_2 } from './zverkk-dannye-2.js';
import { GRANICY_SLOV, KATEGORII_KK, PRIKAZ_KK, RAZDELY_KONSTRUKTORA, SLUGS } from './zverkk-slova.js';
import { shirina } from './shirina.js';

export { GRANICY_SLOV, KATEGORII_KK, PRIKAZ_KK, RAZDELY_KONSTRUKTORA, SLUGS };

const NB = '\u00a0';
/** Неразрывные пробелы: число с единицей, тире со словом перед ним, короткий предлог со следующим словом. */
export const nerazryvno = (s) => s
  .replace(/(\d) (?=[а-яё])/g, `$1${NB}`)
  .replace(/ – /g, `${NB}– `)
  .replace(/№ /g, `№${NB}`)
  .replace(/(^|[\s(«])([вкосуияВКОСУИЯ]) /g, `$1$2${NB}`);
const obrabotat = (v) => {
  if (typeof v === 'string') return v[0] === '<' ? v : nerazryvno(v);
  if (Array.isArray(v)) return v.map(obrabotat);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, q]) => [k, k === 'seo' ? q : obrabotat(q)]));
  return v;
};
/** Верный ответ ставим на место из строки mesta, неверные идут по порядку. */
const viktorina = (z) => z.voprosy.map(([v, verno, nevernye, h, e], i) => {
  const a = Number(z.mesta[i]);
  const o = [...nevernye];
  o.splice(a, 0, verno);
  return { v, o, a, h, e };
});

export const ZVERI = Object.fromEntries(Object.entries({ ...DANNYE_1, ...DANNYE_2 }).map(([slug, z]) => {
  const q = obrabotat(z);
  return [slug, { slug, ...q, viktorina: viktorina(q) }];
}));

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const poluchitZverya = (slug) => ZVERI[slug] ?? ZVERI['amurskiy-tigr'];
export const abzacy = (t) => String(t).split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);

export const schitatSlova = (t) => String(t ?? '').replace(/[«»„“"(),.:;!?–-]/g, ' ').split(/\s+/).filter((w) => /[а-яёa-z0-9]/i.test(w)).length;

export function sklonenieSlov(n) {
  const [m, k] = [n % 100, n % 10];
  if (m >= 11 && m <= 14) return `${n} слов`;
  return `${n} ${k === 1 ? 'слово' : k >= 2 && k <= 4 ? 'слова' : 'слов'}`;
}

/** Текст страницы Красной книги: по абзацу на каждый отмеченный пункт, чем старше класс, тем подробнее. */
export function sobratStranicu(slug, klass, vybrano = ['opisanie', 'gde', 'pochemu', 'ohrana']) {
  const z = poluchitZverya(slug);
  const k = [2, 3, 4].includes(Number(klass)) ? Number(klass) : 3;
  return RAZDELY_KONSTRUKTORA.filter(([id]) => vybrano.includes(id)).map(([id]) => z.pomoshchnik[id].slice(0, k).join(' ')).join('\n\n');
}

/** Перенос по словам; слово длиннее строки режем, чтобы оно не вышло за рамку. */
export function perenesti(text, w, size) {
  const out = [];
  for (const abz of String(text ?? '').split('\n')) {
    let cur = '';
    for (let slovo of abz.trim().split(/[ \t]+/)) {
      while (shirina(slovo, size) > w) {
        let n = slovo.length - 1;
        while (n > 1 && shirina(slovo.slice(0, n), size) > w) n -= 1;
        if (cur) { out.push(cur); cur = ''; }
        out.push(slovo.slice(0, n));
        slovo = slovo.slice(n);
      }
      const next = cur ? `${cur} ${slovo}` : slovo;
      if (cur && shirina(next, size) > w) { out.push(cur); cur = slovo; } else cur = next;
    }
    out.push(cur);
  }
  return out;
}

const KEGL = { 2: 6.4, 3: 5.6, 4: 5.2 };
const MIN_KEGL = 4.8;

/** Листы А4 для listyPdf (мм): рамка, имя зверя, пустое место для рисунка, текст, подпись. Не поместился текст – будет второй лист. */
export function listyStranicy(slug, klass, avtor, tekst) {
  const z = poluchitZverya(slug);
  const kat = KATEGORII_KK[z.kategoriya];
  const c = kat.cvetHex;
  const slovo = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
  const liniya = (x1, y1, x2, y2, lw, stroke) => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke, lw });
  const pole = (x, y, w, h, stroke, lw, fill) => ({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], stroke, lw, ...(fill ? { fill } : {}) });
  const imya = String(avtor ?? '').trim();

  const list = (nomer) => [
    pole(10, 10, 190, 270, c, 1.2),
    pole(13, 13, 184, 264, '#888888', 0.3),
    slovo(nomer ? `${z.imya}, продолжение` : z.imya, 105, 27, nomer ? 7 : 9, { c }),
    slovo('Красная книга России', 105, 35, 5, { c: '#444444' }),
    liniya(20, 262, 190, 262, 0.3, '#aaaaaa'),
    ...(imya ? [slovo(imya, 22, 270, 5, { sleva: true })] : [slovo('Имя:', 22, 270, 5, { sleva: true }), liniya(35, 271, 120, 271, 0.3, '#444444')]),
    slovo(`${klass} класс`, 178, 270, 5)
  ];

  const [NIZ, W] = [257, 164];
  const chistyy = String(tekst ?? '').trim().replace(/\n{3,}/g, '\n\n');
  const vysota = (st, size) => st.reduce((s, q) => s + (q ? size * 1.42 : size * 0.6), 0);
  // Сначала уменьшаем буквы, потом рамку; совсем длинный текст переходит на второй лист.
  let [ramka, size, st] = [84, KEGL[klass] ?? KEGL[3], []];
  for (;;) {
    st = perenesti(chistyy, W, size);
    if (vysota(st, size) <= NIZ - 59 - ramka) break;
    if (size > MIN_KEGL) size = Math.max(MIN_KEGL, size - 0.1);
    else if (ramka > 42) { ramka -= 14; size = Math.min(5.2, KEGL[klass] ?? KEGL[3]); }
    else break;
  }

  const vse = [[
    ...list(0),
    slovo(`${kat.korotko}, ${kat.cvet}`, 105, 43, 4.8, { c }),
    pole(22, 49, 166, ramka, '#444444', 0.5, '#ffffff')
  ]];
  let y = 59 + ramka;
  for (const q of st) {
    if (y > NIZ) { vse.push(list(vse.length)); y = 48; }
    if (q) vse[vse.length - 1].push(slovo(q, 23, y, size, { sleva: true }));
    y += q ? size * 1.42 : size * 0.6;
  }
  return vse;
}

// Движок страниц «Задания по русскому языку, 1–4 класс»: банк, выбор набора, проверка ответа.
import { TEMY_1, ZADANIYA_1, DIKTANTY_1, PAMYATKA_1, VOPROSY_1 } from './ruszad-1.js';
import { TEMY_2, ZADANIYA_2, DIKTANTY_2, PAMYATKA_2, VOPROSY_2 } from './ruszad-2.js';
import { TEMY_3, ZADANIYA_3, DIKTANTY_3, PAMYATKA_3, VOPROSY_3 } from './ruszad-3.js';
import { TEMY_4, ZADANIYA_4, DIKTANTY_4, PAMYATKA_4, VOPROSY_4 } from './ruszad-4.js';

export const KLASSY = [1, 2, 3, 4];
export const PAPKI = Object.fromEntries(KLASSY.map((g) => [g, `zadaniya-po-russkomu-yazyku-${g}-klass`]));
export const NAZVANIE = Object.fromEntries(KLASSY.map((g) => [g, `Задания по русскому языку, ${g} класс`]));
export const VIDY = {
  vstav: 'Вставь',
  lishnee: 'Найди лишнее',
  isprav: 'Исправь ошибку',
  gruppy: 'Раздели на группы',
  sostav: 'Составь',
  vyberi: 'Подумай',
  otvet: 'Ответь',
  sravni: 'Сравни',
  dopishi: 'Допиши своё',
};
export const BUKVY = 'АБВГ';

const BANK = {
  1: { temy: TEMY_1, zad: ZADANIYA_1, dikt: DIKTANTY_1, pam: PAMYATKA_1, vop: VOPROSY_1 },
  2: { temy: TEMY_2, zad: ZADANIYA_2, dikt: DIKTANTY_2, pam: PAMYATKA_2, vop: VOPROSY_2 },
  3: { temy: TEMY_3, zad: ZADANIYA_3, dikt: DIKTANTY_3, pam: PAMYATKA_3, vop: VOPROSY_3 },
  4: { temy: TEMY_4, zad: ZADANIYA_4, dikt: DIKTANTY_4, pam: PAMYATKA_4, vop: VOPROSY_4 },
};

export const skl = (n, a, b, c) => {
  const m = Math.abs(n) % 100;
  const k = m % 10;
  if (m > 10 && m < 20) return c;
  if (k === 1) return a;
  return k >= 2 && k <= 4 ? b : c;
};

const gen = (s) => {
  let a = s >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const peremeshat = (a, r) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export const temy = (g) => BANK[g]?.temy ?? [];
export const diktanty = (g) => BANK[g]?.dikt ?? [];
export const pamyatka = (g) => BANK[g]?.pam ?? [];
export const voprosy = (g) => BANK[g]?.vop ?? [];

/** Название вида по сути вопроса: «Вставь» – только там, где есть пропуск, «Раздели на группы» – где выписывают слова. */
const vidZadaniya = (z) => {
  if (z.vid === 'vstav' && !/_|\.\.\.|\( \)|^(Вставь|Раскрой)/.test(z.q)) return 'otvet';
  return z.vid === 'gruppy' && z.v ? 'sravni' : z.vid;
};

const kesh = {};
/** Все задания класса; верный вариант по очереди стоит на местах А, Б, В, Г. */
function vse(g) {
  if (kesh[g]) return kesh[g];
  let n = g;
  kesh[g] = temy(g).flatMap((t) => BANK[g].zad[t.id].map((z, k) => {
    const q = { ...z, vid: vidZadaniya(z), id: `${g}-${t.id}-${k + 1}`, klass: g, tema: t.id, temaNazv: t.nazv, nomer: k + 1 };
    if (!z.v) return q;
    const a = n % 4;
    n += 1;
    const v = peremeshat(z.v.slice(1), gen(g * 1000 + n * 7));
    v.splice(a, 0, z.v[0]);
    return { ...q, v, a };
  }));
  return kesh[g];
}
export const zadaniya = (g, temaId = 'vse') => vse(g).filter((z) => temaId === 'vse' || z.tema === temaId);

/** Набор: по порядку темы или вперемешку. «Все темы» без перемешивания – по кругу из каждой темы, виды заданий чередуются. */
export function vybratNabor(g, temaId = 'vse', kol = 8, peremesh = false, partiya = 1) {
  let a = zadaniya(g, temaId);
  if (peremesh) a = peremeshat(a, gen(g * 997 + partiya * 31));
  else if (temaId === 'vse') {
    const mesto = Object.fromEntries(temy(g).map((t, i) => [t.id, i]));
    const krug = (z) => (z.nomer - 1 - mesto[z.tema] + 16) % 8;
    a = [...a].sort((x, y) => krug(x) - krug(y));
  }
  return a.slice(0, Math.max(1, Math.min(Number(kol) || 8, a.length)));
}

/** Ответ для показа. */
export const otvetText = (z) => (z.v ? `${BUKVY[z.a]}) ${z.v[z.a]}` : z.otv[0]);

/** Одинаковый вид: без регистра, ё = е, без лишних пробелов, кавычек и знаков в конце. */
export const norm = (s) => String(s ?? '').toLowerCase().replace(/ё/g, 'е')
  .replace(/[«»"'“”„()[\].!?:;…]/g, ' ').replace(/,/g, ' ')
  .replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s*-\s*/g, '-')
  .replace(/\s+/g, ' ').trim().replace(/^-+|-+$/g, '').trim();
const PREDLOGI = new Set(['в', 'на', 'за', 'к', 'у', 'от', 'без', 'о', 'об', 'с', 'из', 'по', 'и']);
const slova = (s) => norm(s).split(' ').filter(Boolean).sort();
const bezPredlogov = (a) => a.filter((x) => !PREDLOGI.has(x));
const ravny = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Проверка ответа. pusto – ничего не написано; open – свой ответ, его сравнивают с образцом. */
export function proveritOtvet(z, otvet) {
  const obshchee = { vernoText: otvetText(z), razbor: z.e };
  if (z.tip === 'vybor') return { ...obshchee, ok: otvet !== '' && otvet !== null && Number(otvet) === z.a, open: false, pusto: false };
  const s = norm(otvet);
  if (!s) return { ...obshchee, ok: false, open: z.tip === 'svoy', pusto: true };
  if (z.tip === 'svoy') return { ...obshchee, ok: true, open: true, pusto: false };
  if (z.tip === 'otvet') return { ...obshchee, ok: z.otv.some((x) => norm(x) === s), open: false, pusto: false };
  const [a, b] = [slova(otvet), slova(z.otv[0])];
  const ok = ravny(a, b) || (z.pred === true && ravny(bezPredlogov(a), bezPredlogov(b)));
  return { ...obshchee, ok, open: false, pusto: false };
}

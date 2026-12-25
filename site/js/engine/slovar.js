// Словарные слова: разбор записи, пропуски, проверка написанного и списки для листов.
import { PRAZDNIKI, SPISKI } from './slovar-slova.js';

/** «кОр'ова» → { s: 'корова', u: место ударной буквы, t: места трудных букв }. */
export function razobratSlovo(z) {
  const bolshaya = z.startsWith('*');
  const [t, bukvy] = [[], []];
  let u = -1;
  for (const c of z.replace('*', '')) {
    if (c === "'") { u = bukvy.length; continue; }
    if (c !== c.toLowerCase()) t.push(bukvy.length);
    bukvy.push(c.toLowerCase());
  }
  if (bolshaya) bukvy[0] = bukvy[0].toUpperCase();
  return { s: bukvy.join(''), u, t };
}
/** Все слова: k — класс, s — слово, u — ударение, t — трудные буквы, tema, p — подсказка, f — предложение, r — картинка. */
export const SLOVA = Object.entries(SPISKI).flatMap(([k, spisok]) => spisok.split('\n').map((stroka) => {
  const [z, tema, p, f, r = ''] = stroka.split('|');
  return { k: Number(k), ...razobratSlovo(z), tema, p, f, r };
}));
export const VYRAZHENIYA = PRAZDNIKI.split('\n').map((stroka) => { const [k, z, f] = stroka.split('|'); return { k: Number(k), s: z.replace(/'/g, ''), f }; });
export const klass = (k) => SLOVA.filter((q) => !k || q.k === k);

const PUSTO = '–';
const PARY = { б: 'п', п: 'б', в: 'ф', ф: 'в', г: 'к', к: 'г', д: 'т', т: 'д', ж: 'ш', ш: 'ж', з: 'с', с: 'з' };
const GLASNYE = { а: 'ао', о: 'ао', е: 'еи', и: 'еи', я: 'яе', ё: 'ёо', э: 'эе', у: 'ую', ю: 'юу', ы: 'ыи' };
/** Пропуски слова по порядку: i — место, n — сколько букв, v — что на выбор, verno — что верно. «–» значит «здесь ничего не пишется», двойная согласная — один пропуск. */
export function mesta({ s, t }) {
  const slovo = s.toLowerCase();
  const out = [];
  for (const i of t) {
    const b = slovo[i];
    if (slovo[i - 1] === b && t.includes(i - 1)) { const q = out.at(-1); Object.assign(q, { n: 2, v: [b, b + b], verno: b + b }); continue; }
    out.push({ i, n: 1, v: varianty(slovo, i), verno: b });
  }
  return out;
}
function varianty(slovo, i) {
  const [b, dalshe] = [slovo[i], slovo[i + 1]];
  if (!i && /^я[зн]/.test(slovo)) return ['я', 'е', 'и'];
  if (GLASNYE[b]) return [...GLASNYE[b]];
  // Непроизносимые: лестница, праздник, чувство, здравствуйте.
  if (b === 'ь' || ('тд'.includes(b) && dalshe === 'н') || (b === 'в' && dalshe === 'с')) return [b, PUSTO];
  if (b === 'г' && slovo.startsWith('сего')) return ['в', 'г'];
  return PARY[b] ? [b, PARY[b]].sort((x, y) => x.localeCompare(y, 'ru')) : [b, PUSTO];
}
const rovno = (s) => s.trim().replace(/\s+/g, ' ').replace(/ё/g, 'е').replace(/Ё/g, 'Е');
/** Проверка написанного: '' — верно, 'bukva' — нужна большая буква, 'oshibka'. Букву ё можно писать как е. */
export function proverit({ s }, vvod) {
  const [verno, est] = [rovno(s), rovno(vvod)];
  if (verno.toLowerCase() !== est.toLowerCase()) return 'oshibka';
  return s[0] !== s[0].toLowerCase() && est[0] === est[0].toLowerCase() ? 'bukva' : '';
}
/** Отметка за словарный диктант из n слов: до 12 слов по одной ошибке на балл, дальше мягче. */
export const otmetka = (n, oshibok) => { const shag = n > 12 ? [0, 2, 4] : [0, 1, 2]; return 5 - (oshibok <= shag[0] ? 0 : oshibok <= shag[1] ? 1 : oshibok <= shag[2] ? 2 : 3); };

const izvestnye = new Map(SLOVA.map((q) => [q.s.toLowerCase(), q]));
/** Свой список: слова через запятую или с новой строки; букву в скобках спрячем: к(о)рова. Знакомые слова узнаём сами. */
export function svoiSlova(tekst) {
  return tekst.split(/[,;\n]+/).map((x) => x.trim().replace(/\s+/g, ' ')).filter(Boolean).slice(0, 120).map((x) => {
    const chisto = x.replace(/[()]/g, '').slice(0, 40);
    if (!/[а-яё]/i.test(chisto)) return { s: chisto, u: -1, t: [] };
    if (!x.includes('(') && izvestnye.has(chisto.toLowerCase())) return izvestnye.get(chisto.toLowerCase());
    const t = [];
    let [n, vnutri] = [0, false];
    for (const c of x) { if (c === '(') vnutri = true; else if (c === ')') vnutri = false; else { if (vnutri && n < 40) t.push(n); n++; } }
    return { s: chisto, u: izvestnye.get(chisto.toLowerCase())?.u ?? -1, t };
  });
}
/** Слова на несколько недель поровну. */
export const poNedelyam = (slova, vNedelyu) => { const n = Math.ceil(slova.length / vNedelyu); return Array.from({ length: n }, (_, i) => slova.filter((_, j) => Math.floor((j * n) / slova.length) === i)); };

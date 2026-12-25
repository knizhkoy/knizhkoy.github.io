// Разбор слова по составу. Запись: приставка-[корень]^суффикс(окончание); (0) — нулевое окончание, без скобок — окончания нет, +о+ — соединительная гласная.
const ZNAK = /([а-яё]+)-|\[([а-яё]+)\]|\^([а-яё]+)|\(([а-яё]*|0)\)|\+([а-яё]+)\+/giy;
const VID = ['pr', 'ko', 'su', 'ok', 'so'];

/** Запись → части [{ v, t }]: pr приставка, ko корень, su суффикс, ok окончание, so соединительная гласная. */
export function chasti(r) {
  const out = [];
  ZNAK.lastIndex = 0;
  for (let m = ZNAK.exec(r); m; m = ZNAK.exec(r)) {
    const i = m.slice(1).findIndex((q) => q !== undefined);
    out.push({ v: VID[i], t: m[i + 1] === '0' ? '' : m[i + 1] });
    if (ZNAK.lastIndex === r.length) return out;
  }
  throw new Error(`не разобрать запись «${r}»`);
}
export const slovoIz = (r) => chasti(r).map((q) => q.t).join('');

/** Какие части входят в основу: всё, кроме окончания и суффиксов, которые только меняют форму глагола (-ть, -ти, -л-, -и в «приходи»). */
export function vOsnove(ch, rech = '') {
  const gl = rech.includes('гл.');
  const forma = (q, i) => q.v === 'su' && ((gl && (/^(ть|ти|л)$/.test(q.t) || (q.t === 'и' && i === ch.length - 1 - (ch.at(-1).v === 'ok' ? 1 : 0)))) || q.t === 'ее');
  return ch.map((q, i) => q.v !== 'ok' && !forma(q, i));
}

const NAZV = { pr: 'приставка', ko: 'корень', su: 'суффикс', ok: 'окончание', so: 'соединительная гласная' };
/** «приставка по-, корень -дорож-, суффикс -ник, окончание нулевое». */
export function opisanie(r) {
  const ch = chasti(r);
  const chast = ch.map((q) => (q.v === 'ok' ? (q.t ? `окончание -${q.t}` : 'окончание нулевое') : `${/^(ся|сь)$/.test(q.t) ? 'суффикс (постфикс)' : NAZV[q.v]} ${q.v === 'pr' ? `${q.t}-` : q.v === 'ko' ? q.t : q.v === 'su' ? `-${q.t}` : `-${q.t}-`}`));
  if (!ch.some((q) => q.v === 'ok')) chast.push('окончания нет');
  return chast.join(', ');
}
/** Схема словами: «приставка + корень + суффикс + окончание». */
export const shema = (r) => chasti(r).map((q) => (q.v === 'ok' && !q.t ? 'нулевое окончание' : NAZV[q.v])).join(' + ');

/** Слово со школьными знаками для страницы: знаки рисует sostav.css, <u> — основа. */
export function shemaHtml(r, rech = '') {
  const ch = chasti(r);
  const osn = vOsnove(ch, rech);
  return `<span class="mz">${ch.map((q, i) => `${osn[i] && !osn[i - 1] ? '<u>' : ''}<b class="${q.v}">${q.t}</b>${osn[i] && !osn[i + 1] ? '</u>' : ''}`).join('')}</span>`;
}

/** Без разницы между е и ё, большими и маленькими. */
export const prosto = (s) => s.trim().toLowerCase().replace(/ё/g, 'е');
export const nayti = (spisok, s) => spisok.find((q) => q.s.toLowerCase() === s.trim().toLowerCase()) ?? spisok.find((q) => prosto(q.s) === prosto(s));

/**
 * Ответ по шагам → запись. s — слово; ok — номер первой буквы окончания, 's.length' — нулевое, null — окончания нет;
 * korni — [[первая, последняя буква], …]; rez — номера букв, с которых начинается следующая приставка или суффикс.
 */
export function sobrat({ s, ok, korni, rez = [] }) {
  const post = /(ся|сь)$/.test(s) && ok !== null && ok <= s.length - 2 ? s.length - 2 : null;
  const niz = ok ?? s.length;
  const kuski = (a, b) => { const g = [a, ...rez.filter((i) => i > a && i < b).sort((x, y) => x - y), b]; return a === b ? [] : g.slice(1).map((x, i) => s.slice(g[i], x)); };
  const k = korni.length ? [...korni].sort((x, y) => x[0] - y[0]) : [[0, niz - 1]];
  let out = kuski(0, k[0][0]).map((t) => `${t}-`).join('');
  k.forEach(([a, b], i) => {
    out += `[${s.slice(a, b + 1)}]`;
    if (k[i + 1]) { out += `+${s[b + 1] ?? ''}+`; out += kuski(b + 2, k[i + 1][0]).map((t) => `${t}-`).join(''); }
  });
  out += kuski(k.at(-1)[1] + 1, niz).map((t) => `^${t}`).join('');
  if (ok !== null) out += `(${s.slice(ok, post ?? s.length) || 0})`;
  return post === null ? out : `${out}^${s.slice(post)}`;
}

/** Где стоят нужные части: по этому сравниваем ответ с разбором. */
const mesto = (r, vidy) => { let n = 0; const out = []; for (const q of chasti(r)) { if (vidy.includes(q.v)) out.push(`${q.v}${n}:${q.t.length}`); n += q.t.length; } return out.join(); };
/** Варианты разбора, у которых части vidy стоят там же, где в ответе. */
export const podhodyat = (varianty, r, vidy = VID) => varianty.filter((q) => mesto(q, vidy) === mesto(r, vidy));

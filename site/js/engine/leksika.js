// Синонимы, антонимы, омонимы: поиск по словарику, близкие слова, варианты для тренажёра и заданий.
import { DVOYNYE as D, PARY as P, RYADY, SINONIMY as S } from './leksika-dannye.js';

export { RYADY };
export const CHASTI = { s: ['существительное', 'Существительные'], p: ['прилагательное', 'Прилагательные'], g: ['глагол', 'Глаголы'], n: ['наречие', 'Наречия'] };
export const PARY = P.map(([ch, a, b, pa, pb, k]) => ({ ch, a, b, pa, pb, k }));
export const SINONIMY = S.map(([ch, s, r, o, p]) => ({ ch, s, r, o, p }));
export const DVOYNYE = D.map(([s, z1, z2, p1, p2, mnogo]) => ({ s, z: [z1, z2], p: [p1, p2], mnogo: Boolean(mnogo) }));
/** Про эти слова словари пишут по-разному: одни считают их омонимами, другие одним многозначным словом. */
export const SPORNO = new Set(['ладья', 'марка', 'лист', 'ручка', 'перо', 'язык']);

export const yo = (t) => t.toLowerCase().replaceAll('ё', 'е');
/** Пример без скобок и пример, где нужное слово выделено. */
export const chisto = (t) => t.replace(/[[\]]/g, '');
export const pometka = (t) => t.replace(/\[(.+?)\]/, '<mark>$1</mark>');
/** Пример из трёх кусков: до слова, слово, после слова. */
export const kuski = (t) => { const [, a, s, b] = t.match(/^(.*?)\[(.+?)\](.*)$/) ?? [0, t, '', '']; return { do: a, s, posle: b }; };

/** В обоих примерах пары одинаково всё, кроме самого слова: горячий чай – холодный чай. */
export const odinakovo = (q) => { const [a, b] = [q.pa, q.pb].map((t) => t.replace(/\[.+?\]/, '')); return a === b; };

const est = (a, t) => a.some((x) => yo(x) === yo(t));
export const antonimy = (s) => PARY.flatMap((q) => (yo(q.a) === yo(s) ? [{ s: q.b, p: [q.pa, q.pb], k: q.k }] : yo(q.b) === yo(s) ? [{ s: q.a, p: [q.pb, q.pa], k: q.k }] : []));
export const ryadySo = (s) => SINONIMY.filter((q) => yo(q.s) === yo(s) || est(q.r, s));

/** Все слова, которые близки к слову или противоположны ему: такие не годятся в лишние ответы. */
export function rodnya(s) {
  const blizkie = new Set([yo(s)]);
  for (let krug = 0; krug < 2; krug++) for (const q of SINONIMY) { const vse = [q.s, ...q.r].map(yo); if (vse.some((x) => blizkie.has(x))) vse.forEach((x) => blizkie.add(x)); }
  const protiv = new Set(); for (const q of PARY) { if (blizkie.has(yo(q.a))) protiv.add(yo(q.b)); if (blizkie.has(yo(q.b))) protiv.add(yo(q.a)); }
  for (const q of SINONIMY) { const vse = [q.s, ...q.r].map(yo); if (vse.some((x) => protiv.has(x))) vse.forEach((x) => protiv.add(x)); }
  return { blizkie, protiv };
}
const poryadok = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Слова той же части речи, которые точно не подходят. */
export function chuzhie(s, ch, n, r = Math.random) {
  const { blizkie, protiv } = rodnya(s); const vse = [...new Set(PARY.filter((q) => q.ch === ch).flatMap((q) => [q.a, q.b]))];
  return poryadok(vse.filter((x) => !blizkie.has(yo(x)) && !protiv.has(yo(x))), r).slice(0, n);
}
/** Варианты ответа на «найди антоним»: верный, ловушка-синоним и чужие. */
export function variantyAnt(q, r = Math.random) {
  const syn = SINONIMY.find((x) => yo(x.s) === yo(q.a))?.r[0]; const vernye = antonimy(q.a).map((x) => yo(x.s));
  const lovushka = syn && !vernye.includes(yo(syn)) ? [{ t: syn, verno: false, h: `«${syn}» близко по смыслу к «${q.a}», а нужно противоположное.` }] : [];
  return poryadok([{ t: q.b, verno: true }, ...lovushka, ...chuzhie(q.a, q.ch, 3 - lovushka.length, r).map((t) => ({ t, verno: false, h: `Подставьте в пример: «${chisto(q.pa)}». Слово «${t}» говорит о другом.` }))], r);
}
/** Варианты ответа на «найди синоним»: верный, ловушка-антоним и чужие. */
export function variantySin(q, r = Math.random) {
  const ant = antonimy(q.s)[0]?.s; const lovushka = ant ? [{ t: ant, verno: false, h: `«${ant}» противоположно по смыслу, а нужно близкое слово.` }] : [];
  return poryadok([{ t: q.r[0], verno: true }, ...lovushka, ...chuzhie(q.s, q.ch, 3 - lovushka.length, r).map((t) => ({ t, verno: false, h: `Подставьте «${t}» в предложение: смысл изменится.` }))], r);
}
/** «Найди лишнее слово»: слово с двумя синонимами и одно чужое. */
export function lishniy(q, r = Math.random) {
  const l = antonimy(q.s)[0]?.s ?? chuzhie(q.s, q.ch, 1, r)[0];
  return { slova: poryadok([q.s, ...q.r.slice(0, 2), l], r), l };
}
/** Берёт задания так, чтобы слова на одном листе не спорили между собой. */
export function raznye(vse, n, kluchi) {
  const vzyato = []; const zanyato = new Set();
  for (const q of vse) {
    const k = kluchi(q).flatMap((s) => { const x = rodnya(s); return [...x.blizkie, ...x.protiv]; });
    if (k.some((x) => zanyato.has(x))) continue;
    k.forEach((x) => zanyato.add(x)); vzyato.push(q);
    if (vzyato.length === n) break;
  }
  return vzyato;
}

/* ---------- Поиск ---------- */
const VSE = [...new Set([...PARY.flatMap((q) => [q.a, q.b]), ...SINONIMY.flatMap((q) => [q.s, ...q.r]), ...DVOYNYE.map((q) => q.s)])].filter((x) => !x.includes(' '));
export const skolkoSlov = VSE.length;
function raznica(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const t = [i]; for (let j = 1; j <= b.length; j++) t[j] = Math.min(p[j] + 1, t[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; }
  return p[b.length];
}
/** Слова из словарика, похожие на введённое: другая форма или опечатка. */
export function pohozhie(t, n = 5) {
  const s = yo(t);
  return VSE.map((x) => { const y = yo(x); let o = 0; while (o < s.length && s[o] === y[o]) o++; return [x, raznica(s, y) - o * 0.6, o]; })
    .filter(([x, r, o]) => o >= Math.min(4, s.length - 1) || raznica(s, yo(x)) <= (s.length > 5 ? 2 : 1)).sort((a, b) => a[1] - b[1]).slice(0, n).map(([x]) => x);
}
/** Всё о слове: { s, ant, sin, vRyadu, dvo, cherez } или { s, pohozhie }. */
export function nayti(t) {
  const s = t.trim().toLowerCase().replace(/[^а-яё-]/g, '').replace(/^-+|-+$/g, '');
  if (!s) return null;
  const slovo = VSE.find((x) => x === s) ?? VSE.find((x) => yo(x) === yo(s));
  if (!slovo) return { s, pohozhie: pohozhie(s) };
  const ant = antonimy(slovo); const sin = SINONIMY.filter((q) => yo(q.s) === yo(slovo)); const vRyadu = SINONIMY.filter((q) => est(q.r, slovo));
  const cherez = ant.length ? [] : vRyadu.map((q) => [q.s, antonimy(q.s)]).filter(([, a]) => a.length === 1).map(([x, a]) => ({ s: x, a: a[0].s }));
  return { s: slovo, ant, sin, vRyadu, dvo: DVOYNYE.filter((q) => yo(q.s) === yo(slovo)), cherez };
}
const sl = (t) => (t.includes(' ') ? t : `<a href="#nayti" data-lx="${t}">${t}</a>`);
const bol = (t) => t[0].toUpperCase() + t.slice(1);
/** Карточка слова. glavnoe — что показать первым: sin | ant | om. */
export function kartaHtml(q, glavnoe = 'sin') {
  if (q.pohozhie) return `<p class="cr-slovo"><b>${q.s}</b></p><p>Такого слова в словарике нет. ${q.pohozhie.length ? `Может быть, подойдёт: ${q.pohozhie.map(sl).join(', ')}?` : 'Впишите слово в начальной форме: «большой», а не «больших», «идти», а не «шёл».'}</p>`;
  const net = { sin: 'Синонимов к нему в словарике нет.', ant: 'Антонима к нему в словарике нет.' };
  const B = {
    sin: [...q.sin.map((x) => `<dt>Синонимы</dt><dd><b>${x.r.map(sl).join(', ')}</b><span>${x.o}</span><span>${pometka(x.p)}</span></dd>`),
      ...q.vRyadu.map((x) => `<dt>${q.sin.length ? 'Ещё в одном ряду' : 'Близкие слова'}</dt><dd><b>${[x.s, ...x.r.filter((y) => yo(y) !== yo(q.s))].map(sl).join(', ')}</b><span>${x.o}</span></dd>`)].join(''),
    ant: q.ant.map((x, i) => `${i ? '' : `<dt>Антоним${q.ant.length > 1 ? 'ы' : ''}</dt>`}<dd><b>${sl(x.s)}</b><span>${x.p.map(pometka).join(' – ')}</span></dd>`).join('')
      + q.cherez.map((x) => `<dt>Антоним близкого слова</dt><dd><b>${sl(x.s)} – ${sl(x.a)}</b><span>Проверьте в своём предложении, подходит ли по смыслу.</span></dd>`).join(''),
    om: q.dvo.map((x) => `<dt>${SPORNO.has(x.s) ? 'Два значения (словари расходятся: омонимы или одно слово)' : x.mnogo ? 'Многозначное слово' : 'Омонимы'}</dt>${x.z.map((z, i) => `<dd><b>${i + 1}. ${bol(z)}</b><span>${pometka(x.p[i])}</span></dd>`).join('')}`).join(''),
  };
  const poryad = { sin: ['sin', 'ant', 'om'], ant: ['ant', 'sin', 'om'], om: ['om', 'sin', 'ant'] }[glavnoe];
  return `<p class="cr-slovo"><b>${q.s}</b></p>${!B[glavnoe] && net[glavnoe] ? `<p>${net[glavnoe]}</p>` : ''}${glavnoe === 'om' && !B.om ? '<p>Омонимов и второго значения у этого слова в словарике нет.</p>' : ''}<dl class="lx">${poryad.map((k) => B[k]).join('')}</dl>`;
}

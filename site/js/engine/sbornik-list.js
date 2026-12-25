// Листы А4 из отобранных загадок, пословиц, фразеологизмов и скороговорок: сколько поместится на страницу, решает длина текста.
import { nadpis, podval, shapka } from './chasti-list.js';
import { stroki } from './list.js';
import { triVarianta } from './sbornik.js';
import { shirina } from './shirina.js';

const [SER, CVET] = ['#777777', '#c2185b'];
const [X, W, VERH, NIZ] = [24, 172, 38, 280];
const bol = (t) => t[0].toUpperCase() + t.slice(1);
/** Короткое слово и тире не оставляем одни на краю строки. */
const svyazat = (t) => t.replace(/ – /g, '\u00a0– ').replace(/(^|[ («])([а-яё]{1,2}) /gi, '$1$2\u00a0');
const abzac = (t, size) => stroki(svyazat(t), W, size);

/** Один пункт: [[строка, размер, жирная ли, цвет], …]. */
const PUNKT = {
  fraz: (q) => [...abzac(bol(q.f), 6.4).map((t) => [t, 6.4, true]), ...abzac(bol(q.z) + '.', 5).map((t) => [t, 5]), ...abzac(q.p, 4.6).map((t) => [t, 4.6, false, SER])],
  zag: (q) => q.z.flatMap((s) => abzac(s, 6.6).map((t) => [t, 6.6])),
  posl: (q) => [...abzac(q.p, 6.2).map((t) => [t, 6.2, true]), ...abzac(q.o, 5).map((t) => [t, 5])],
  igra: (q) => [...abzac(q.n, 6.4).map((t) => [t, 6.4, true]), ...q.z.flatMap(([s, d]) => [...abzac(s, 5.8).map((t) => [t, 5.8]), ...abzac(bol(d) + '.', 4.2).map((t) => [t, 4.2, false, SER])])],
  art: (q) => [...abzac(q.n, 6.4).map((t) => [t, 6.4, true]), ...abzac(q.kak, 5).map((t) => [t, 5]), ...abzac(`${bol(q.s)}. ${q.st.join(' ')}`, 4.6).map((t) => [t, 4.6, false, SER])],
  vikt: (q) => [...abzac(q.v, 5.8).map((t) => [t, 5.8, true]), ...triVarianta(q).flatMap((x, i) => abzac(`${'абв'[i]}) ${x}`, 5.2).map((t) => [t, 5.2]))],
  kons: (q) => [...abzac(q.n, 6.4).map((t) => [t, 6.4, true]), ...abzac(q.v, 4.8).map((t) => [t, 4.8]), ...q.s.flatMap((s, i) => abzac(`${i + 1}. ${s}`, 4.8).map((t) => [t, 4.8])), ...abzac(`Чего не делать. ${q.ne}`, 4.8).map((t) => [t, 4.8, false, CVET]), ...abzac(`Вместе с ребёнком. ${q.i}`, 4.8).map((t) => [t, 4.8, false, SER])],
  skor: (q) => [...abzac(q.s, 7).map((t) => [t, 7]), ...(q.p ? abzac(q.p, 4.4).map((t) => [t, 4.4, false, SER]) : [])],
};
const CHTO = { fraz: 'Прочитай, объясни и придумай своё предложение', zag: 'Прочитай и отгадай. Ответы на последнем листе', posl: 'Прочитай и объясни своими словами', skor: 'Сначала медленно и чётко, потом быстрее', igra: 'Читайте строку и показывайте движение, оно напечатано под ней', art: 'Делайте перед зеркалом, не спеша, как игру', vikt: 'Обведите букву верного ответа. Ответы на последнем листе', kons: 'Памятки для родительского уголка' };

export function listySbornika(vid, vse, nazvanie) {
  const razdel = /^(fizm|palch)$/.test(vid) ? 'igra' : vid;
  const listy = []; let list; let y = NIZ;
  const novyy = () => { list = [...shapka(nazvanie, CHTO[razdel]), podval]; listy.push(list); y = VERH; };
  vse.forEach((q, n) => {
    const p = PUNKT[razdel](q); const h = p.reduce((s, [, size]) => s + size * 1.24, 0);
    if (y + h > NIZ) novyy();
    list.push(nadpis(`${n + 1}`, 12, y + p[0][1] * 0.86, 4.4, SER));
    for (const [t, size, zhirno = false, c] of p) { y += size * 1.24; list.push(nadpis(t, X, y - size * 0.34, Math.min(size, (size * W) / shirina(t, size, zhirno)), c, zhirno)); }
    y += 5.4;
  });
  if (/^(zag|vikt)$/.test(razdel) && vse.length) {
    const kolonok = razdel === 'zag' ? 3 : 2; const shag = 189 / kolonok; // ответы викторины длиннее отгадок
    for (let l = 0; l < vse.length; l += 32 * kolonok) {
      const c = vse.slice(l, l + 32 * kolonok); const st = Math.min(32, Math.max(8, Math.ceil(c.length / kolonok)));
      listy.push([...shapka(razdel === 'zag' ? 'Отгадки' : 'Ответы', nazvanie), podval, ...c.map((q, i) => { const t = `${l + i + 1}. ${q.o ?? `${'абв'[triVarianta(q).indexOf(q.da)]}) ${q.da}`}`; return nadpis(t, 14 + Math.floor(i / st) * shag, 42 + (i % st) * 7.4, Math.min(5.2, (5.2 * (shag - 4)) / shirina(t, 5.2)), CVET); })]);
    }
  }
  return listy;
}

// Листы А4: надпиши части речи, подчеркни члены предложения, карточки морфологического разбора, распредели слова. Один набор частей идёт на экран и в PDF.
import { CHASTI, CHLENY, gruppy, harTekst, nuzhnye, sTochkoj, zapis } from './chasti.js';
import { linejka } from './fonetika-list.js';
import { stroki } from './list.js';
import { shirina } from './shirina.js';

const [TUSH, SER, CVET, FON] = ['#222222', '#777777', '#c2185b', '#fff3c9'];
const ok = (v) => Number(v.toFixed(2));
const chast = (d, o) => ({ d, m: [0, 0, 1], ...o });
export const nadpis = (t, x, y, size = 4.4, c = TUSH, zhirno = false) => ({ t, x: ok(x), y: ok(y), size: ok(size), c, sleva: true, zhirno });
export const vPole = (t, size, w, zhirno = false) => Math.min(size, (size * w) / shirina(t, size, zhirno));
export const podval = { t: 'книжкой.рф', x: 190, y: 289.6, size: 3, c: SER };
export const shapka = (nazvanie, chto) => [
  { t: nazvanie, x: 105, y: 18, size: ok(Math.min(8.6, (8.6 * 184) / shirina(nazvanie, 8.6, true))), c: TUSH },
  { t: chto, x: 105, y: 25.6, size: ok(Math.min(4.6, (4.6 * 184) / shirina(chto, 4.6, true))), c: SER },
];
export const imya = (y) => [nadpis('Имя', 15, y, 4.6, SER), linejka(25, 108, y + 0.6), nadpis('Дата', 118, y, 4.6, SER), linejka(130, 195, y + 0.6)];
export const porcii = (a, n) => Array.from({ length: Math.max(1, Math.ceil(a.length / n)) }, (_, i) => a.slice(i * n, (i + 1) * n));

/** Черта под членом предложения: одна, две, пунктир, волна, черта с точкой. */
export function cherta(chl, x1, x2, y, c = CVET) {
  const o = { stroke: c, lw: 0.5 }; let d = '';
  if (chl === 'п') d = `M${ok(x1)} ${ok(y)}H${ok(x2)}`;
  if (chl === 'с') d = `M${ok(x1)} ${ok(y)}H${ok(x2)}M${ok(x1)} ${ok(y + 1.3)}H${ok(x2)}`;
  if (chl === 'д') for (let x = x1; x < x2 - 0.6; x += 3.4) d += `M${ok(x)} ${ok(y)}H${ok(Math.min(x + 2.2, x2))}`;
  if (chl === 'о') { const n = Math.max(2, Math.round((x2 - x1) / 1.5)); const w = (x2 - x1) / n; d = `M${ok(x1)} ${ok(y)}`; for (let i = 0; i < n; i++) d += `Q${ok(x1 + (i + 0.5) * w)} ${ok(y + (i % 2 ? 1.5 : -1.5))} ${ok(x1 + (i + 1) * w)} ${ok(y)}`; }
  if (chl === 'б') for (let x = x1; x < x2 - 0.4; x += 5.4) { d += `M${ok(x)} ${ok(y)}H${ok(Math.min(x + 2.8, x2))}`; if (x + 4.2 < x2) d += `M${ok(x + 3.8)} ${ok(y)}H${ok(x + 4.3)}`; }
  return chast(d, o);
}
/** Предложение в одну строку: части речи над словами, черты под ними. */
export function chertyozh(f, x0, y, w, size = 6.6, { chasti = false, chleny = false } = {}) {
  const chistoe = f.slova.map((q) => `${q.do}${q.t}${q.z}`).join(' ');
  const s = vPole(chistoe, size, w); const probel = shirina(' ', s); const out = []; let x = x0; const mesta = [];
  for (const q of f.slova) {
    const t = `${q.do}${q.t}${q.z}`; const sh = shirina(t, s); const sl = shirina(`${q.do}${q.t}`, s);
    out.push(nadpis(t, x, y, s)); mesta.push([x, x + sl]);
    if (chasti && CHASTI[q.ch]) { const k = CHASTI[q.ch].k; const kw = shirina(k, s * 0.52, true); out.push({ t: k, x: ok(Math.max(x0 + kw / 2, x + sl / 2)), y: ok(y - s * 0.98), size: ok(s * 0.52), c: '#1f5fae' }); }
    x += sh + probel;
  }
  if (chleny) for (const g of gruppy(f)) for (const kusok of podryad(g.i)) out.push(cherta(g.chl, mesta[kusok[0]][0], mesta[kusok.at(-1)][1], y + s * 0.34 + 0.6));
  return out;
}
const podryad = (a) => a.reduce((r, i) => { if (r.length && r.at(-1).at(-1) === i - 1) r.at(-1).push(i); else r.push([i]); return r; }, []);

/** Надпиши части речи: десять предложений. */
export const opredeli = (frazy, nazvanie) => porcii(frazy, 10).flatMap((c) => [false, true].map((otvet) => [
  ...shapka(otvet ? `${nazvanie}: ответы` : nazvanie, otvet ? 'Сверьте подписи над словами' : 'Надпиши над каждым словом, какая это часть речи: сущ., прил., гл., предл.'), ...(otvet ? [] : imya(35)),
  ...c.flatMap((f, i) => { const y = 56 + i * 23.6; return [nadpis(`${i + 1}`, 12, y, 4, SER), ...chertyozh(f, 19, y, 178, 6.8, { chasti: otvet })]; }), podval]));

/** Разбор предложения: пять на листе. */
export const predlozheniya = (frazy, nazvanie) => porcii(frazy, 5).flatMap((c) => [false, true].map((otvet) => [
  ...shapka(otvet ? `${nazvanie}: ответы` : nazvanie, otvet ? 'Подлежащее, сказуемое, определение, дополнение, обстоятельство' : 'Подчеркни члены предложения, надпиши части речи, дай характеристику, выпиши словосочетания'), ...(otvet ? [] : imya(35)),
  ...c.flatMap((f, i) => {
    const y = 56 + i * 47; const out = [nadpis(`${i + 1}`, 12, y, 4, SER), ...chertyozh(f, 19, y, 178, 7, { chasti: otvet, chleny: otvet })];
    if (!otvet) return [...out, nadpis('Характеристика', 19, y + 15, 3.8, SER), linejka(46, 197, y + 15.6), nadpis('Словосочетания', 19, y + 25, 3.8, SER), linejka(46, 197, y + 25.6), linejka(19, 197, y + 34.6)];
    const s = f.pary.map((p) => `${p.ot} (${p.v}) ${p.k}`).join('; ');
    return [...out, nadpis(harTekst(f), 19, y + 12, vPole(harTekst(f), 4.6, 178)), ...(s ? stroki(`${s}.`, 176, 4.4).map((t, j) => nadpis(t, 19, y + 19 + j * 6, 4.4, '#444444')) : [])];
  }), podval]));

const POLE = { sob: 'Собств. или нариц.', od: 'Одуш. или неодуш.', rod: 'Род', skl: 'Склонение', chis: 'Число', pad: 'Падеж', chl: 'Член предложения', vid: 'Вид', spr: 'Спряжение', vr: 'Время', lico: 'Лицо' };
/** Фраза, в которой нужное слово жирное и подчёркнуто. */
export function frazaSoSlovom(q, x0, y, w, size) {
  const s = vPole(q.f, size, w, true); let x = x0; const out = [];
  for (const [t, zh] of [[q.do, false], [q.s, true], [q.posle, false]]) {
    if (!t) continue;
    const chisto = t.trim(); const sh = shirina(t.replace(/ /g, '\u00a0'), s, zh); const otstup = t.startsWith(' ') ? shirina('\u00a0', s, zh) : 0;
    if (chisto) out.push(nadpis(chisto, x + otstup, y, s, zh ? CVET : TUSH, zh));
    x += sh;
  }
  return out;
}
/** Карточки морфологического разбора: четыре на листе. */
export const kartochki = (razbory, nazvanie) => [...porcii(razbory, 4).map((c, l) => [chast('M105 8V289M8 148.5H202', { stroke: '#b5b5b5', lw: 0.3 }), ...c.flatMap((q, i) => {
  const [x, y] = [12 + (i % 2) * 97, 8 + Math.floor(i / 2) * 140.5]; const pola = ['Часть речи', 'Вопрос', 'Начальная форма', ...nuzhnye(q).map((p) => POLE[p.k])]; const h = Math.min(11.4, 106 / pola.length);
  return [nadpis(`Карточка ${l * 4 + i + 1}`, x + 1, y + 6, 3.6, SER), ...frazaSoSlovom(q, x + 1, y + 18, 85, 7), ...pola.flatMap((t, j) => { const yy = y + 31 + j * h; return [nadpis(t, x + 1, yy, 4.2, SER), linejka(x + 3 + shirina(t, 4.2), x + 86, yy + 0.7)]; })];
})]), ...otvety(razbory, `${nazvanie}: ответы`)];
/** Готовые разборы: девять на листе. */
export const otvety = (razbory, nazvanie) => porcii(razbory, 9).map((c, l) => [...shapka(nazvanie, 'Запись как в тетради'), ...c.flatMap((q, i) => {
  const y = 40 + i * 27.4; const [a, b, v] = zapis(q);
  return [nadpis(`${l * 9 + i + 1}`, 12, y, 3.8, SER), ...frazaSoSlovom(q, 19, y, 176, 5.8), nadpis(`1. ${sTochkoj(a)}`, 19, y + 6.6, 4.4), nadpis(`2. ${sTochkoj(b)}`, 19, y + 12.6, vPole(b, 4.4, 172)), nadpis(`3. ${v}.`, 19, y + 18.6, 4.4)];
}), podval]);

const STOLBCY = ['s', 'p', 'g'];
/** Распредели слова по трём столбикам: 24 слова на листе; slova — [{ s, ch }]. */
export const stolbiki = (vse, nazvanie) => porcii(vse, 24).flatMap((c) => [false, true].map((otvet) => {
  const n = Math.max(...STOLBCY.map((k) => c.filter((q) => q.ch === k).length)); const [y0, h] = [otvet ? 40 : 96, Math.min(15, 180 / n)];
  const out = [...shapka(otvet ? `${nazvanie}: ответы` : nazvanie, otvet ? 'Порядок слов в столбике может быть другим' : 'Задай к слову вопрос и запиши его в нужный столбик'), ...(otvet ? [] : imya(35))];
  if (!otvet) { out.push(chast('M12 42h186v44h-186Z', { fill: '#fff9e3' })); c.forEach((q, i) => out.push({ t: q.s, x: ok(12 + 186 / 12 + (i % 6) * 31), y: ok(50.5 + Math.floor(i / 6) * 10.4), size: ok(vPole(q.s, 5.6, 29, true)), c: TUSH })); }
  out.push(chast(`M12 ${y0}h186v16h-186Z`, { fill: FON }), chast(`M12 ${y0}h186v${ok(16 + n * h)}h-186ZM74 ${y0}v${ok(16 + n * h)}M136 ${y0}v${ok(16 + n * h)}M12 ${y0 + 16}h186`, { stroke: '#8a8a8a', lw: 0.35 }));
  STOLBCY.forEach((k, i) => {
    const x = 12 + i * 62; out.push({ t: CHASTI[k].n.replace('имя ', ''), x: x + 31, y: y0 + 6.8, size: 5.4, c: TUSH }, { t: ['кто? что?', 'какой? какая? какие?', 'что делать? что сделать?'][i], x: x + 31, y: y0 + 13, size: 4, c: SER });
    const s = c.filter((q) => q.ch === k);
    for (let j = 0; j < n; j++) { const y = y0 + 16 + (j + 0.68) * h; if (otvet) { if (s[j]) out.push(nadpis(s[j].s, x + 6, y, 6)); } else out.push(linejka(x + 5, x + 57, y + 1)); }
  });
  return [...out, podval];
}));
export const VIDY = { opredeli, predlozheniya, kartochki, stolbiki };
/** Подписи к чертам: для памятки и подсказки. */
export const LINII = Object.entries(CHLENY).map(([k, q]) => [k, q.n, q.v, q.lin]);

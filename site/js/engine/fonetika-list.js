// Листы А4 «Фонетический разбор»: карточки, буквы и звуки, «узнай слово по звукам», готовые разборы. Один набор частей идёт на экран и в PDF.
import { mestaGlasnyh, razbor } from './fonetika.js';
import { itog, stroki, transkripciya } from './fonetika-karta.js';
import { shirina } from './shirina.js';

const [TUSH, SER, CVET] = ['#222222', '#777777', '#c2185b'];
const ZNAK = '\u0301';
const ok = (v) => Number(v.toFixed(2));
const chast = (d, o) => ({ d, m: [0, 0, 1], ...o });
export const linejka = (x1, x2, y, c = '#8a8a8a') => chast(`M${ok(x1)} ${ok(y)}H${ok(x2)}`, { stroke: c, lw: 0.3 });

/** Строка, где знак ударения U+0301 рисуется чёрточкой над буквой: шрифту он не нужен. */
export function sZnakom(t, x, y, size, { zhirno = true, c = TUSH } = {}) {
  const chisto = t.replaceAll(ZNAK, '');
  const out = [{ t: chisto, x: ok(x), y: ok(y), size: ok(size), c, sleva: true, zhirno }];
  // Знаков может быть несколько: в строке «бе́рег; побережье» свой у каждого слова.
  for (let i = t.indexOf(ZNAK), do_ = 0; i > 0; i = t.indexOf(ZNAK, i + 1), do_ += 1) { const n = i - do_; const cx = x + shirina(chisto.slice(0, n), size, zhirno) - shirina(chisto[n - 1], size, zhirno) / 2; const v = chisto[n - 1] === chisto[n - 1].toLowerCase() ? 0.57 : 0.76; out.push(chast(`M${ok(cx - size * 0.03)} ${ok(y - size * v)}L${ok(cx + size * 0.09)} ${ok(y - size * (v + 0.13))}`, { stroke: CVET, lw: ok(size * 0.055) })); }
  return out;
}
const slovoZ = ({ s, u }) => (u < 0 || 'ёЁ'.includes(s[u]) || mestaGlasnyh(s).length < 2 ? s : `${s.slice(0, u + 1)}${ZNAK}${s.slice(u + 1)}`);
const vPole = (t, size, w, zhirno = true) => Math.min(size, (size * w) / shirina(t.replaceAll(ZNAK, ''), size, zhirno));
const slovo = (q, x, y, size, w) => { const t = slovoZ(q); return sZnakom(t, x, y, vPole(t, size, w)); };

const podval = { t: 'книжкой.рф', x: 190, y: 289.6, size: 3, c: SER };
const shapka = (nazvanie, chto) => [
  { t: nazvanie, x: 105, y: 18, size: ok(Math.min(8.6, (8.6 * 184) / shirina(nazvanie, 8.6, true))), c: TUSH },
  { t: chto, x: 105, y: 25.6, size: ok(Math.min(4.6, (4.6 * 184) / shirina(chto, 4.6, true))), c: SER },
];
const imya = (y) => [{ t: 'Имя', x: 15, y, size: 4.6, c: SER, sleva: true }, linejka(25, 108, y + 0.6), { t: 'Дата', x: 118, y, size: 4.6, c: SER, sleva: true }, linejka(130, 195, y + 0.6)];
const porcii = (slova, n) => Array.from({ length: Math.max(1, Math.ceil(slova.length / n)) }, (_, i) => slova.slice(i * n, (i + 1) * n));
const SETKA = chast('M105 8V289M8 148.5H202', { stroke: '#b5b5b5', lw: 0.3 });
const ugol = (i) => [12 + (i % 2) * 97, 8 + Math.floor(i / 2) * 140.5];
const nadpis = (t, x, y, size = 4.4, c = TUSH, zhirno = false) => ({ t, x: ok(x), y: ok(y), size, c, sleva: true, zhirno });

/** Готовые разборы, по четыре на листе. */
export const razbory = (slova) => porcii(slova, 4).map((c) => [SETKA, ...c.flatMap((q, i) => {
  const [x, y] = ugol(i); const r = razbor(q.s, q.u); const st = stroki(r);
  const h = Math.min(11, 88 / st.length); const size = ok(Math.min(6.6, h * 0.64));
  const tr = transkripciya(r); const niz = y + 40 + st.length * h;
  return [...slovo(q, x + 1, y + 14, 10.5, 84), nadpis(`${r.slogi.join('-')}`, x + 1, y + 22, ok(vPole(r.slogi.join('-'), 5, 84, false)), SER), ...sZnakom(tr, x + 1, y + 31, vPole(tr, 6.6, 84)),
    ...st.flatMap((w, j) => { const yy = y + 40 + j * h; return [...(w.b ? [nadpis(w.b.toLowerCase(), x + 2, yy, size, TUSH, true)] : []), ...sZnakom(w.z, x + 11, yy, size, { zhirno: true, c: w.z === '[–]' ? SER : TUSH }), nadpis(w.h, x + 28, yy, ok(vPole(w.h, Math.min(4.6, size), 57, false)))]; }),
    linejka(x + 1, x + 86, niz - h * 0.45, '#222222'), nadpis(itog(r), x + 1, niz + h * 0.45 + 1, 5.4, TUSH, true)];
})]);

/** Карточки: слово, строки для слогов и транскрипции, каждая буква с местом для звука. */
export const kartochki = (slova, nazvanie, otvety = true) => [...porcii(slova, 4).map((c, l) => [SETKA, ...c.flatMap((q, i) => {
  const [x, y] = ugol(i); const n = q.s.length; const h = Math.min(13, 84 / n); const size = ok(Math.min(7.4, h * 0.66));
  return [nadpis(`Карточка ${l * 4 + i + 1}`, x + 1, y + 6, 3.6, SER), ...slovo(q, x + 1, y + 18, 11, 84),
    nadpis('Слоги', x + 1, y + 28, 4.2, SER), linejka(x + 14, x + 86, y + 28.8), nadpis('Звуки', x + 1, y + 37, 4.2, SER), nadpis('[', x + 14, y + 37, 5.6), linejka(x + 16.5, x + 83, y + 37.8), nadpis(']', x + 84, y + 37, 5.6),
    ...[...q.s.toLowerCase()].flatMap((b, j) => { const yy = y + 47 + j * h; return [nadpis(b, x + 2, yy, size, TUSH, true), nadpis('[', x + 11, yy, size), nadpis(']', x + 23, yy, size), linejka(x + 29, x + 86, yy + 0.8)]; }),
    ...(() => { const yy = y + 134; return [linejka(x + 1, x + 13, yy + 0.8), nadpis('б.', x + 14, yy, 5, TUSH), linejka(x + 24, x + 36, yy + 0.8), nadpis('зв.', x + 37, yy, 5, TUSH)]; })()];
})]), ...(otvety ? razbory(slova) : [])];

const STOLBCY = [['Слово', 62], ['Слогов', 21], ['Букв', 21], ['Звуков', 21], ['Транскрипция', 55]];
/** «Сколько букв и звуков»: 20 слов в таблице. */
export function schet(slova, nazvanie) {
  const list = (c, otvet) => {
    const h = 11.4; const y0 = 42; let x = 15; const out = [...shapka(otvet ? `${nazvanie}: ответы` : nazvanie, otvet ? 'Сверьте числа и транскрипцию' : 'Произнеси слово, посчитай слоги, буквы и звуки, запиши транскрипцию'), ...(otvet ? [] : imya(35))];
    out.push(chast(`M15 ${y0}h180v${ok(9 + h * c.length)}h-180Z${c.map((_, i) => `M15 ${ok(y0 + 9 + i * h)}h180`).join('')}${STOLBCY.slice(0, -1).map(([, w]) => { x += w; return `M${x} ${y0}v${ok(9 + h * c.length)}`; }).join('')}`, { stroke: '#8a8a8a', lw: 0.3 }));
    x = 15;
    for (const [t, w] of STOLBCY) { out.push({ t, x: x + w / 2, y: y0 + 6.2, size: 4.4, c: SER }); x += w; }
    c.forEach((q, i) => {
      const y = y0 + 9 + i * h + 7.8; const r = razbor(q.s, q.u);
      out.push(...slovo(q, 19, y, 6.6, 55));
      if (otvet) { [r.slogi.length, r.s.length, r.zvuki.length].forEach((n, j) => out.push({ t: String(n), x: 87.5 + j * 21, y, size: 6, c: TUSH })); const t = transkripciya(r); out.push(...sZnakom(t, 143, y, vPole(t, 5.8, 50))); }
    });
    return [...out, podval];
  };
  return porcii(slova, 20).flatMap((c) => [list(c, false), list(c, true)]);
}
/** «Узнай слово по звукам»: транскрипция и строка для слова. */
export function uznay(slova, nazvanie) {
  const list = (c, otvet) => { const n = Math.max(10, Math.ceil(c.length / 2)); const h = Math.min(20, 238 / n); return [...shapka(otvet ? `${nazvanie}: ответы` : nazvanie, otvet ? 'Проверь, как пишется слово' : 'Прочитай звуки вслух и запиши слово буквами'), ...(otvet ? [] : imya(35)), ...c.flatMap((q, i) => {
    const [x, y] = [15 + Math.floor(i / n) * 93, 50 + (i % n) * h]; const t = transkripciya(razbor(q.s, q.u));
    return [{ t: `${i + 1}`, x: x + 2, y, size: 3.6, c: SER }, ...sZnakom(t, x + 7, y, vPole(t, 6.2, 37)), ...(otvet ? slovo(q, x + 48, y, 6.2, 38) : [linejka(x + 47, x + 87, y + 0.8)])];
  }), podval]; };
  return porcii(slova, 24).flatMap((c) => [list(c, false), list(c, true)]);
}
export const VIDY = { kartochki, schet, uznay, razbory };

// Листы А4 с вопросами и ответами: одна раскладка для готовых листов (geok89-nabor.mjs) и для кнопки PDF на странице.
// Каждый лист – список частей для vSvg() и listyPdf(). Буквы не мельче 4 мм, схема стоит справа от своего вопроса.
import { vernyyTekst } from './geok89.js';
import { razmerShemy, shemaNaList } from './geok89-shemy.js';
import { shirina } from './shirina.js';

const OTV = '#b30062';
const KEGL_MIN = 4;
const NIZ = 280;
const M = 0.25;
const TIP = { multi: 'Отметь все верные ответы.', order: 'Поставь номера по порядку: 1, 2, 3…', tf: 'Обведи: верно или неверно.' };

const levo = (t, x, y, size, o = {}) => ({ t, x, y, size, sleva: true, ...o });
const sred = (t, y, size, o = {}) => ({ t, x: 105, y, size: Math.min(size, (size * 186) / shirina(t, size, true)), ...o });
const liniya = (x1, y1, x2, y2, lw = 0.3, c = '#222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const kvadrat = (x, y, a) => ({ d: `M${x} ${y}h${a}v${a}h${-a}Z`, m: [0, 0, 1], fill: '#fff', stroke: '#222', lw: 0.3 });

/** Абзац: строки не шире w; niz – где начнётся следующая строка. */
function abzac(t, x, y, w, k, o = {}) {
  const st = [''];
  for (const s of t.split(' ')) {
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, k, o.zhirno) > w) st.push(s); else st[st.length - 1] = p;
  }
  const shag = k * 1.24;
  return { chasti: st.map((s, i) => levo(s, x, y + i * shag, k, o)), niz: y + st.length * shag };
}

/** Один вопрос: части листа и высота. */
function vopros(q, n, y, k) {
  const out = [];
  let w = 186;
  let nizShemy = 0;
  if (q.shema) {
    const r = razmerShemy(q.shema);
    out.push(...shemaNaList(q.shema, 198 - r.w * M, y - k * 0.8, M));
    w = 186 - r.w * M - 5;
    nizShemy = y + r.h * M + 2;
  }
  const a = abzac(`${n}. ${q.q}`, 12, y, w, k, { zhirno: true });
  out.push(...a.chasti);
  let yy = a.niz + 0.6;
  if (TIP[q.typ]) {
    out.push(levo(TIP[q.typ], 18, yy, KEGL_MIN, { c: '#555' }));
    yy += k * 1.26;
  }
  if (q.typ === 'tf') {
    out.push(levo('Верно', 18, yy + 0.4, k), levo('Неверно', 50, yy + 0.4, k));
    return { out, niz: Math.max(nizShemy, yy + k * 1.3) };
  }
  const v = q.typ === 'order' ? q.items : q.o.map((x, m) => `${'АБВГ'[m]}) ${x}`);
  const otstup = q.typ === 'order' ? k * 1.05 + 2 : 0;
  const shag = (w - 6) / 2;
  const stolb = v.every((x) => shirina(x, k) + otstup < shag - 3) ? 2 : 1;
  let niz = yy;
  v.forEach((x, m) => {
    if (stolb === 1 && m) yy = niz;
    const xx = 18 + (m % stolb) * shag;
    const y1 = stolb === 2 ? yy + Math.floor(m / 2) * k * 1.42 : yy;
    if (otstup) out.push(kvadrat(xx, y1 - k * 0.84, k * 1.05));
    const b = abzac(x, xx + otstup, y1 + 0.2, (stolb === 2 ? shag - 2 : w - 6) - otstup, k);
    out.push(...b.chasti);
    niz = Math.max(niz, b.niz + k * 0.16);
  });
  return { out, niz: Math.max(niz, nizShemy) };
}

function otvet(q, n, y, k) {
  const a = abzac(`${n}. ${vernyyTekst(q)}`, 12, y, 186, k, { zhirno: true, c: OTV });
  const b = abzac(q.e, 18, a.niz + 0.4, 180, Math.max(KEGL_MIN, +(k * 0.95).toFixed(2)));
  return { out: [...a.chasti, ...b.chasti], niz: b.niz };
}

/** Делит блоки на n листов так, чтобы листы были заполнены примерно поровну. */
function podelit(vys, n) {
  const vsego = vys.reduce((a, b) => a + b, 0);
  const g = Array.from({ length: n }, () => []);
  let s = 0;
  vys.forEach((h, i) => { g[Math.min(n - 1, Math.floor(((s + h / 2) / vsego) * n))].push(i); s += h; });
  return g;
}

/** Раскладывает блоки по листам: меньше листов, потом крупнее буквы. Если на maxList листов не помещается – null. */
function razlozhit(blok, sp, shapka, { kegl, maxProm, maxList }) {
  for (let n = 1; n <= maxList; n++) {
    for (let k = kegl; k >= KEGL_MIN; k = +(k - 0.1).toFixed(1)) {
      const vys = sp.map((q, i) => blok(q, i + 1, 0, k).niz);
      const g = podelit(vys, n);
      const mesto = (l) => NIZ + k * 0.7 - shapka(l).verh - g[l].reduce((s, i) => s + vys[i], 0);
      if (!g.every((a, l) => a.length && mesto(l) >= (a.length - 1) * 2.6)) continue;
      return g.map((a, l) => {
        const prom = Math.min(maxProm, mesto(l) / Math.max(1, a.length - 1));
        const { chasti, verh } = shapka(l);
        let y = verh;
        return [...chasti, ...a.flatMap((i) => { const r = blok(sp[i], i + 1, y, k); y = r.niz + prom; return r.out; })];
      });
    }
  }
  return null;
}

/** Листы с заданиями. */
export const listyVoprosov = (sp, nazv, pod, maxList = 1) => razlozhit(vopros, sp, (l) => (l
  ? { chasti: [sred(nazv, 18, 6.4), sred(`Лист ${l + 1}`, 25.5, 4, { c: '#444' })], verh: 36 }
  : { chasti: [sred(nazv, 18, 6.4), sred(pod, 25.5, 4, { c: '#444' }), levo('Имя', 12, 34, 4.2), liniya(23, 35, 118, 35), levo('Дата', 126, 34, 4.2), liniya(139, 35, 198, 35)], verh: 44 }),
{ kegl: 5.4, maxProm: 14, maxList });

/** Листы с ответами и пояснениями. */
export const listyOtvetov = (sp, nazv, maxList = 1) => razlozhit(otvet, sp, (l) => ({ chasti: [sred(`${nazv}: ответы`, 18, 6.4), sred(l ? `Лист ${l + 1}` : 'Проверь себя и разбери, где были ошибки', 25.5, 4, { c: '#444' })], verh: 36 }),
  { kegl: 5.4, maxProm: 12, maxList });

/** Тест со страницы целиком: сначала задания, потом ответы. */
export const listyTesta = (sp, nazv) => [...listyVoprosov(sp, nazv, 'Обведи букву верного ответа', 8), ...listyOtvetov(sp, nazv, 8)];

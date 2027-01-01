// Раскладка вопросов и ответов на листы А4 (без DOM): одна и та же для готовых листов и для PDF на странице.
import { shirina } from './shirina.js';
import { poluchitShemu } from './geok57-shemy.js';

const OTV = '#b30062';
const Y0 = 43;
const MAX = 280;
const slovo = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => slovo(t, x, y, size, { sleva: true, ...o });
const liniya = (x1, y1, x2, y2, lw = 0.3, c = '#222') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const kletka = (x, y, a) => ({ d: `M${x} ${y}h${a}v${a}h${-a}Z`, m: [0, 0, 1], fill: '#fff', stroke: '#222', lw: 0.3 });
const zagolovok = (t, pod) => [slovo(t, 105, 18, t.length > 34 ? 6.2 : 7.2), slovo(pod, 105, 25.5, 4.2, { c: '#444' })];

/** Абзац с переносом по словам: { chasti, niz }. */
function abzac(t, x, y, w, size, { shag = size * 1.24, zhirno = false, c } = {}) {
  const st = [''];
  for (const s of String(t).split(' ')) {
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, size, zhirno) > w) st.push(s); else st[st.length - 1] = p;
  }
  return { chasti: st.map((s, i) => levo(s, x, y + i * shag, size, { ...(zhirno ? { zhirno } : {}), ...(c ? { c } : {}) })), niz: y + st.length * shag };
}

/** Рисунок SVG (только path, circle и text) частями листа: x, y – левый верхний угол, k – миллиметров в единице рисунка. */
export function risunokNaList(svg, x, y, k) {
  const out = [];
  for (const [, tag, attr, telo] of svg.matchAll(/<(path|circle|text) ([^>]*?)\/?>([^<]*)/g)) {
    const a = Object.fromEntries([...attr.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
    const kraska = { fill: a.fill ?? 'none', ...(a.stroke && a.stroke !== 'none' ? { stroke: a.stroke, lw: Number(a['stroke-width'] ?? 1) * k } : {}) };
    if (tag === 'path') out.push({ d: a.d, m: [x, y, k], ...kraska });
    else if (tag === 'circle') {
      const [cx, cy, r] = [a.cx, a.cy, a.r].map(Number);
      out.push({ d: `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`, m: [x, y, k], ...kraska });
    } else {
      const size = Number(a['font-size']) * k;
      const zhirno = a['font-weight'] === '700';
      const sdvig = { start: 0, middle: 0.5, end: 1 }[a['text-anchor'] ?? 'start'] * shirina(telo, size, zhirno);
      out.push(levo(telo, x + Number(a.x) * k - sdvig, y + Number(a.y) * k, size, { c: a.fill, ...(zhirno ? { zhirno } : {}) }));
    }
  }
  return out;
}

const PORYADKI = { 3: [[1, 0, 2], [2, 0, 1], [1, 2, 0], [0, 2, 1], [2, 1, 0]], 4: [[2, 0, 3, 1], [1, 3, 0, 2], [3, 1, 0, 2], [2, 3, 1, 0], [1, 0, 3, 2], [3, 0, 2, 1]] };
/** В каком порядке печатать пункты: на листе они не должны стоять уже расставленными. */
export const poryadokPunktov = (q) => {
  if (q.pokaz) return q.pokaz;
  const p = PORYADKI[q.items.length];
  return p[[...q.q + q.t].reduce((s, c) => s + c.codePointAt(0), 0) % p.length].map((i) => q.v[i]);
};

/** На листе обращаемся к ученику на «ты», на странице – на «вы». */
const NA_TY = { Расположите: 'Расположи', Расставьте: 'Расставь', Поставьте: 'Поставь', Переведите: 'Переведи' };
const naTy = (s) => s.replace(/^[А-Яа-яЁё]+/, (w) => NA_TY[w] ?? w);
const TIP = { multi: 'Отметь все верные ответы.', order: 'Поставь номера по порядку: 1, 2, 3…', tf: 'Обведи нужное слово.' };
const RK = 0.34; // рисунок шириной 240 занимает на листе 82 мм, подписи не мельче 4 мм

/** Один вопрос: части листа и нижняя граница. */
function vopros(q, n, y, k) {
  const a = abzac(`${n}. ${naTy(q.q)}`, 12, y, 184, k, { zhirno: true });
  const out = [...a.chasti];
  let yy = a.niz + 0.5;
  const verh = yy;
  if (TIP[q.typ]) { out.push(levo(TIP[q.typ], 18, yy, 4.1, { c: '#555' })); yy += k * 1.24; }
  if (q.typ === 'tf') { out.push(levo('Верно', 18, yy + 0.3, k), levo('Неверно', 56, yy + 0.3, k)); return { out, niz: yy + k * 1.56 }; }
  const order = q.typ === 'order';
  const v = order ? poryadokPunktov(q).map((i) => q.items[i]) : q.o.map((x, m) => `${'АБВГ'[m]}) ${x}`);
  const otstup = order ? k + 2 : 0;
  const ris = q.shema ? poluchitShemu(q.shema) : '';
  const stolb = !ris && v.every((x) => shirina(x, k) + otstup < 84) ? 2 : 1;
  let niz = yy;
  v.forEach((x, m) => {
    const xx = 18 + (m % stolb) * 90;
    const y1 = stolb === 2 ? yy + Math.floor(m / 2) * k * 1.4 : niz;
    if (otstup) out.push(kletka(xx, y1 - k * 0.84, k));
    const b = abzac(x, xx + otstup, y1, (ris || stolb === 2 ? 86 : 178) - otstup, k);
    out.push(...b.chasti);
    niz = Math.max(niz, b.niz + k * 0.16);
  });
  if (ris) {
    const vys = Number(ris.match(/viewBox="0 0 \d+ (\d+)"/)[1]) * RK;
    out.push(...risunokNaList(ris, 110, verh - k * 0.8, RK));
    niz = Math.max(niz, verh - k * 0.8 + vys + k * 0.9);
  }
  return { out, niz };
}

/** Лист вопросов самым крупным шрифтом от 5 до 4,2 мм или null, если не помещается. */
export function listVoprosov(sp, nazv, pod, n0 = 1) {
  for (let k = 5; k >= 4.2; k = +(k - 0.1).toFixed(1)) {
    const vys = sp.map((q, m) => vopros(q, m + n0, 0, k).niz);
    const ost = MAX - Y0 - vys.reduce((s, x) => s + x, 0) + k;
    if (ost < (sp.length - 1) * 2) continue;
    const prom = Math.min(14, ost / Math.max(1, sp.length - 1));
    const out = [...zagolovok(nazv, pod), levo('Имя', 12, 34, 4.4), liniya(24, 35, 118, 35), levo('Дата', 126, 34, 4.4), liniya(140, 35, 196, 35)];
    let y = Y0;
    sp.forEach((q, m) => { out.push(...vopros(q, m + n0, y, k).out); y += vys[m] + prom; });
    return out;
  }
  return null;
}

/** Ответ словами; у вопросов на порядок – с номерами. */
const otvetTekst = (q) => {
  if (q.typ === 'one') return `${'АБВГ'[q.v]})\u00a0${q.o[q.v]}`;
  if (q.typ === 'multi') return q.v.map((i) => `${'АБВГ'[i]})\u00a0${q.o[i]}`).join('; ');
  if (q.typ === 'order') return q.v.map((i, m) => `${m + 1}\u00a0–\u00a0${q.items[i]}`).join('; ');
  return q.v ? 'Верно' : 'Неверно';
};

/** Лист ответов с пояснениями или null, если не помещается. */
export function listOtvetov(sp, nazv, n0 = 1) {
  for (let k = 5; k >= 4.2; k = +(k - 0.1).toFixed(1)) {
    const bloki = sp.map((q, i) => {
      const a = abzac(`${i + n0}. ${otvetTekst(q)}`, 12, 0, 184, k, { zhirno: true, c: OTV });
      const b = abzac(q.e, 18, a.niz + 0.3, 178, Math.max(4.1, k * 0.94));
      return { chasti: [...a.chasti, ...b.chasti], niz: b.niz };
    });
    const ost = MAX - 37 - bloki.reduce((s, b) => s + b.niz, 0) + k;
    if (ost < (sp.length - 1) * 1.5) continue;
    const prom = Math.min(14, ost / Math.max(1, sp.length - 1));
    const out = zagolovok(`${nazv}: ответы`, 'Проверь себя и разбери, где были ошибки');
    let y = 37;
    for (const b of bloki) { out.push(...b.chasti.map((q) => ({ ...q, y: q.y + y }))); y += b.niz + prom; }
    return out;
  }
  return null;
}

/** Разложить вопросы на несколько листов поровну: каждый лист должен поместиться. */
function razlozhit(sp, risovat) {
  for (let c = Math.ceil(sp.length / 10); c <= sp.length; c++) {
    const out = [];
    for (let i = 0; i < c; i++) {
      const [a, b] = [Math.floor((i * sp.length) / c), Math.floor(((i + 1) * sp.length) / c)];
      const list = risovat(sp.slice(a, b), a + 1);
      if (!list) break;
      out.push(list);
    }
    if (out.length === c) return out;
  }
  throw new Error('вопрос не помещается на лист');
}
/** Все листы теста: сначала вопросы, потом ответы. */
export const listyTesta = (sp, nazv) => [
  ...razlozhit(sp, (s, n0) => listVoprosov(s, nazv, 'Отметь или запиши верный ответ', n0)),
  ...razlozhit(sp, (s, n0) => listOtvetov(s, nazv, n0)),
];

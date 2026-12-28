// Листы к школьному уроку: рабочий лист, проверочный тест в двух вариантах, ответы, памятка и готовый рассказ. Данные – scripts/uroki/<папка>.json.
import { existsSync, readFileSync } from 'node:fs';
import { shirina } from '../../site/js/engine/shirina.js';
import { svgMirParts } from '../../site/js/engine/mir-list.js';
import { P, sheet } from './listy.mjs';

const C = '#222', G = '#666', R = '#c2185b', L = 14, W = 182, NIZ = 281;
const t = (s, x, y, size = 5, b = false, c = C, center = false) => ({ t: String(s), x, y, size, c, sleva: !center, zhirno: b });
const put = (d, c = '#999', lw = .35, fill = 'none') => ({ d, m: [0, 0, 1], stroke: c, lw, fill });
const liniya = (x, y, X, Y, c) => put(`M${x} ${y}L${X} ${Y}`, c);
const ramka = (x, y, w, h, fill = '#fff', c) => put(`M${x} ${y}h${w}v${h}h-${w}Z`, c, .35, fill);
const krug = (x, y, r) => put(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, R, .35, R);
const PROPUSK = '_'.repeat(13);
/** Разбить текст по ширине. */
export const po = (s, w, z, b = false) => { const out = ['']; for (const x of String(s).split(/\s+/)) { const p = `${out.at(-1)} ${x}`.trim(); if (out.at(-1) && shirina(p, z, b) > w) out.push(x); else out[out.length - 1] = p; } return out; };

/** Блок – { h, risuy(y) }: высота и части. Лист заполняется блоками, лишнее уходит на следующий; остаток места расходится между блоками. */
function listami(shapka, bloki, zapas = 6, tesno = zapas * .6) {
  const verh = (n) => shapka([], n), vysota = (a, z) => a.reduce((n, q) => n + q.h, 0) + z * (a.length - 1);
  const razlozhit = (z) => { const out = [[]]; for (const q of bloki) { if (out.at(-1).length && verh(out.length) + vysota([...out.at(-1), q], z) > NIZ) out.push([]); out.at(-1).push(q); } return out; };
  let gr = razlozhit(zapas); const tugo = razlozhit(tesno); if (tugo.length < gr.length) gr = tugo;
  // Одинокий хвост на последнем листе: поделить два последних листа поровну.
  if (gr.length > 1) { const a = gr.at(-2), b = gr.at(-1); while (a.length > 1 && vysota(b, zapas) + a.at(-1).h < vysota(a, zapas) - a.at(-1).h) b.unshift(a.pop()); }
  return gr.map((a, i) => { const p = []; let y = shapka(p, i + 1); const z = Math.max(tesno, Math.min(zapas * 2.2, a.length > 1 ? zapas + (NIZ - y - vysota(a, zapas)) / (a.length - 1) : zapas)); for (const q of a) { p.push(...q.risuy(y)); y += q.h + z; } return p; });
}
const shapka = (zag, pod, imya = true) => (p, n) => {
  if (n > 1) { p.push(t(`${zag}, лист ${n}`, 105, 15, 4.6, true, G, true)); return 25; }
  p.push(t(zag, 105, 18, Math.min(8, W / shirina(zag, 1, true)), true, C, true));
  if (pod) p.push(t(pod, 105, 25.5, Math.min(4.6, W / shirina(pod, 1)), false, G, true));
  if (!imya) return 36;
  p.push(t('Имя', L, 35, 4.8), liniya(L + 12, 36, 118, 36), t('Класс', 122, 35, 4.8), liniya(138, 36, 156, 36), t('Дата', 160, 35, 4.8), liniya(174, 36, 196, 36));
  return 47;
};
const vopros = (n, s) => { const a = po(`${n}. ${s}`, W, 5, true); return { h: a.length * 6.4, p: (y) => a.map((x, i) => t(x, L, y + i * 6.4, 5, true)) }; };

const VID = {
  propuski(x, n) {
    const v = vopros(n, x.zadanie), a = po(x.tekst.replace(/___\s+(?=[.,;:!?])/g, '___').replaceAll('___', PROPUSK), W, 5), b = po(`Слова: ${x.slova.join(', ')}.`, W - 8, 4.6);
    return { h: v.h + b.length * 6 + 5 + a.length * 9, risuy: (y) => { const yy = y + v.h; const h = b.length * 6 + 3; return [...v.p(y), ramka(L, yy - 3.4, W, h, '#fff6da'), ...b.map((s, i) => t(s, L + 4, yy + 1.6 + i * 6, 4.6)), ...a.map((s, i) => t(s, L, yy + h + 5.4 + i * 9, 5))]; } };
  },
  pary(x, n) {
    const v = vopros(n, x.zadanie), sh = 74, r = x.levo.map((s, i) => [po(s, sh, 4.8), po(x.pravo[i], sh, 4.8)]), hh = r.map(([a, b]) => Math.max(a.length, b.length) * 5.8 + 3.4);
    return { h: v.h + hh.reduce((a, b) => a + b, 0) + 1, risuy: (y) => { const out = v.p(y); let yy = y + v.h + 2; r.forEach(([a, b], i) => { a.forEach((s, k) => out.push(t(s, L + 2, yy + k * 5.8, 4.8))); b.forEach((s, k) => out.push(t(s, 120, yy + k * 5.8, 4.8))); out.push(krug(94, yy - 1.6, 1), krug(115, yy - 1.6, 1)); yy += hh[i]; }); return out; } };
  },
  tablica(x, n) {
    const v = vopros(n, x.zadanie), k = x.kolonki.length, sh = W / k, gol = x.kolonki.map((s) => po(s, sh - 5, 4.6, true)), hg = Math.max(...gol.map((a) => a.length)) * 5.4 + 4;
    const r = x.stroki.map((st) => st.map((s) => (s ? po(s, sh - 5, 4.6) : []))), hh = r.map((st) => Math.max(11, Math.max(...st.map((a) => a.length)) * 5.4 + 4.4));
    return { h: v.h + hg + hh.reduce((a, b) => a + b, 0) + 1, risuy: (y) => { const out = v.p(y); let yy = y + v.h - 2; const ryad = (st, h, b, fill) => { st.forEach((a, i) => { out.push(ramka(L + i * sh, yy, sh, h, fill)); a.forEach((s, q) => out.push(t(s, L + i * sh + 2.6, yy + 6 + q * 5.4, 4.6, b))); }); yy += h; }; ryad(gol, hg, true, '#fff6da'); r.forEach((st, i) => ryad(st, hh[i], false, '#fff')); return out; } };
  },
  pishi(x, n) { const v = vopros(n, x.zadanie); return { h: v.h + x.strok * 9.4, risuy: (y) => [...v.p(y), ...Array.from({ length: x.strok }, (_, i) => liniya(L, y + v.h + 4.6 + i * 9.4, L + W, y + v.h + 4.6 + i * 9.4))] }; },
  poryadok(x, n) {
    const v = vopros(n, x.zadanie), r = x.punkty.map((s) => po(s, W - 14, 4.8)), hh = r.map((a) => a.length * 5.8 + 3.2);
    return { h: v.h + hh.reduce((a, b) => a + b, 0) + 1, risuy: (y) => { const out = v.p(y); let yy = y + v.h + 1.6; r.forEach((a, i) => { out.push(ramka(L + 1, yy - 5.2, 7, 7)); a.forEach((s, q) => out.push(t(s, L + 12, yy + q * 5.8, 4.8))); yy += hh[i]; }); return out; } };
  },
};
const otvet = (x) => (x.vid === 'pary' ? x.levo.map((s, i) => `${s} – ${x.pravo[x.otvet[i] - 1]}`).join('; ')
  : x.vid === 'poryadok' ? x.punkty.map((s, i) => [x.otvet[i], s]).sort((a, b) => a[0] - b[0]).map(([k, s]) => `${k}) ${s.replace(/[.;]$/, '')}`).join('; ')
    : x.vid === 'tablica' ? x.otvet.map((r) => r.join(' – ')).join('; ')
      : x.vid === 'propuski' ? x.otvet.join(', ') : x.otvet);
const abzac = (s, z = 4.8, b = false, shag = z * 1.28) => { const a = po(s, W, z, b); return { h: a.length * shag, risuy: (y) => a.map((q, i) => t(q, L, y + i * shag, z, b)) }; };

export const rabochiy = (u) => listami(shapka(u.list.title, ''), u.list.zadaniya.map((x, i) => VID[x.vid](x, i + 1)), 6.5);
const testKrupno = (u, tema, v, m) => { const z = 4.8 * m, S = 6 * m, O = 5.8 * m; return listami(shapka(`Проверочный тест: ${tema}`, `Вариант ${v + 1}. Обведите букву верного ответа`), u.test[v].map((q, i) => {
  const a = po(`${i + 1}. ${q.q}`, W, z, true), o = q.options.map((s, k) => `${'абв'[k]}) ${s}`), odna = o.reduce((n, s) => n + shirina(s, z) + 10, 0) <= W;
  const r = odna ? [] : o.map((s) => po(s, W - 6, z)), h = a.length * S + (odna ? S : r.reduce((n, s) => n + s.length, 0) * O);
  return { h, risuy: (y) => { const out = a.map((s, k) => t(s, L, y + k * S, z, true)); let yy = y + a.length * S, x = L + 4; if (odna) for (const s of o) { out.push(t(s, x, yy, z)); x += shirina(s, z) + 10; } else for (const s of r) for (const q of s) { out.push(t(q, L + 4, yy, z)); yy += O; } return out; } };
}), 4.2); };
/** Тест: если десять вопросов не входят на один лист, шрифт чуть меньше (до 4 мм), чтобы не печатать второй. */
const testVarianta = (u, tema, v) => { for (const m of [1, .95, .9, .85]) { const r = testKrupno(u, tema, v, m); if (r.length === 1) return r; } return testKrupno(u, tema, v, 1); };
export const otvety = (u, tema) => listami(shapka(`Ответы: ${tema}`, 'Для взрослых. Свои слова ребёнка, верные по смыслу, тоже засчитывайте', false), [
  abzac('Рабочий лист', 5.4, true), ...u.list.zadaniya.map((x, i) => abzac(`${i + 1}. ${otvet(x)}`, 4.4)),
  ...u.test.flatMap((v, k) => [abzac(`Тест, вариант ${k + 1}`, 5.4, true), abzac(v.map((q, i) => `${i + 1}${'абв'[q.options.indexOf(q.answer)]}`).join(', '), 5), abzac(v.map((q, i) => `${i + 1}. ${q.explanation}`).join(' '), 4.1)]),
], 3.6);
/** Памятка: места у пунктов поровну; если какой-то не помещается – место по числу строк, шрифт чуть меньше. */
export const pamyatka = (u) => {
  let z = 6.4, r; const st = () => z * 1.281; const razb = () => { r = u.pamyatka.punkty.map((s) => po(s, W - 26, z)); return r; }; razb();
  const mesto = 236 / r.length; const tesno = r.some((a) => a.length * st() > mesto + 1); let Y = r.map((a, i) => 38 + mesto * i + mesto / 2);
  if (tesno) { const vsego = () => razb().reduce((n, a) => n + a.length * st(), 0); while (vsego() + r.length * 4.2 > 238 && z > 4.8) z -= 0.2; const zazor = Math.min(9, (238 - vsego()) / r.length); let y = 37; Y = r.map((a) => { const h = a.length * st() + zazor; y += h; return y - h / 2; }); }
  const p = [put('M10 10h190v271h-190Z', R, 1)]; const zag = u.pamyatka.title; p.push(t(zag, 105, 27, Math.min(10, 170 / shirina(zag, 1, true)), true, C, true));
  r.forEach((a, i) => { const y = Y[i]; p.push(krug(25, y - 2, 6), t(i + 1, 25, y + .4, 7, true, '#ffffff', true)); a.forEach((s, k) => p.push(t(s, 38, y + (k - (a.length - 1) / 2) * st(), z))); }); return [p];
};
export const rasskaz = (u) => listami(shapka(u.rasskaz.title, 'Образец. Перескажите своими словами', false), u.rasskaz.abzacy.map((s) => abzac(s, 6.4, false, 9.4)), 6);

/** Листы урока для сборщика или пустой список, если материалов к странице нет. */
export function urokListy(id, tema) {
  const f = `scripts/uroki/${id}.json`; if (!existsSync(f)) return [];
  const u = JSON.parse(readFileSync(f, 'utf8')), svg = (l) => l.map((p) => sheet(P, svgMirParts(p)));
  return [
    ['rabochiy-list', 'Рабочий лист', 'задания с местом для записи', () => svg(rabochiy(u))],
    ['test-1', 'Тест, вариант 1', 'десять вопросов с вариантами ответа', () => svg(testVarianta(u, tema, 0))],
    ['test-2', 'Тест, вариант 2', 'десять других вопросов', () => svg(testVarianta(u, tema, 1))],
    ['otvety', 'Ответы', 'к рабочему листу и обоим вариантам теста', () => svg(otvety(u, tema))],
    ['pamyatka', 'Памятка', u.pamyatka.title.replace(/^памятка[:,.]?\s+/i, '').toLowerCase(), () => svg(pamyatka(u))],
    ['rasskaz', 'Готовый рассказ', 'образец устного ответа', () => svg(rasskaz(u))],
  ].map(([k, n, alt, listy]) => ({ id: `${id}-${k}`, r: 'urok', n: `${tema}: ${n.toLowerCase()}`, t: n, alt, listy }));
}

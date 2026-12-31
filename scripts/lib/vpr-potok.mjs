// Листы проверочных работ: задания идут потоком и сами раскладываются по страницам, дроби – с чертой, рисунки – те же, что на экране.
import { shirina } from '../../site/js/engine/shirina.js';
import { abzac, levo, liniya, OTV, pole, T, tablica, zagolovok } from './chasti-lista.mjs';

const SER = '#777';
// степени и индексы рисуем обычными цифрами поменьше: готовые значки в шрифте разного размера
const VERH = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿˣᵐ'; const NIZ = '₀₁₂₃₄₅₆₇₈₉ₐₙ'; const obych = (s) => [...s].map((c) => (VERH.includes(c) ? '0123456789−+nxm'[VERH.indexOf(c)] : '0123456789an'[NIZ.indexOf(c)])).join('');
/** Абзац с настоящими дробями: { chasti, niz }. y – строка первой строчки. */
export function abzacD(t, x, y, w, size, o = {}) {
  const zh = !!o.zhirno; const c = o.c ? { c: o.c } : {}; const dr = size * 0.82; const probel = shirina('н н', size, zh) - shirina('нн', size, zh);
  const kusok = (s) => { const r = []; let p = 0; for (const m of s.matchAll(/(?<![\d/,a-zа-яё])(\d{1,4}|[a-z])\/(\d{1,4}|[a-z])(?![\d/a-zа-яё])/gi)) { if (m.index > p) r.push({ s: s.slice(p, m.index) }); r.push({ a: m[1], b: m[2] }); p = m.index + m[0].length; } if (p < s.length) r.push({ s: s.slice(p) }); return r.flatMap((k) => (k.a ? [k] : k.s.split(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿˣᵐ]+|[₀₁₂₃₄₅₆₇₈₉ₐₙ]+|(?<=[A-Za-zа-яρλη])_[а-яё]+)/).filter(Boolean).map((q) => (q[0] === '_' && q.length > 1 && q[1] !== '_' ? { st: q.slice(1), dy: 0.16 } : VERH.includes(q[0]) ? { st: obych(q), dy: -0.36 } : NIZ.includes(q[0]) ? { st: obych(q), dy: 0.16 } : { s: q })))); };
  const ms = size * 0.68;
  const shir = (k) => (k.a ? Math.max(shirina(k.a, dr, zh), shirina(k.b, dr, zh)) + 1.6 : k.st ? shirina(k.st, ms, zh) + 0.25 : shirina(k.s, size, zh));
  const slova = String(t).split(/ +/).map((s) => { const k = kusok(s); return { k, w: k.reduce((n, q) => n + shir(q), 0), d: k.some((q) => q.a) }; });
  const stroki = [[]]; let tek = 0;
  for (const s of slova) { if (stroki.at(-1).length && tek + probel + s.w > w) { stroki.push([]); tek = 0; } tek += (stroki.at(-1).length ? probel : 0) + s.w; stroki.at(-1).push(s); }
  const chasti = []; let q = y; const shag = o.shag ?? size * 1.42;
  stroki.forEach((st) => {
    const d = st.some((s) => s.d); if (d) q += size * 0.4;
    let a = x; let run = ''; let rx = x; const sbros = () => { if (run.trim()) chasti.push(levo(run.trimEnd(), rx, q, size, { ...(zh ? { zhirno: true } : {}), ...c })); run = ''; };
    st.forEach((s, i) => {
      if (i) { if (run) run += ' '; a += probel; }
      for (const k of s.k) {
        if (k.a) { sbros(); const W = shir(k); const cx = a + W / 2; chasti.push(levo(k.a, cx - shirina(k.a, dr, zh) / 2, q - size * 0.5, dr, { ...(zh ? { zhirno: true } : {}), ...c }), liniya(a + 0.3, q - size * 0.33, a + W - 0.3, q - size * 0.33, 0.3, o.c ?? '#222'), levo(k.b, cx - shirina(k.b, dr, zh) / 2, q + size * 0.42, dr, { ...(zh ? { zhirno: true } : {}), ...c })); a += W; } else if (k.st) { sbros(); chasti.push(levo(k.st, a + 0.1, q + size * k.dy, ms, { ...(zh ? { zhirno: true } : {}), ...c })); a += shir(k); } else { if (!run) rx = a; run += k.s; a += shirina(k.s, size, zh); }
      }
    });
    sbros(); q += shag + (d ? size * 0.35 : 0);
  });
  return { chasti, niz: q };
}
/** Рисунок SVG со страницы → элементы листа (чёрно-белый). */
// beliy – белые надписи поверх тёмных столбиков оставить белыми
export function svgNaList(svg, x, y, shirMm, { beliy = false } = {}) {
  if (!svg) return { chasti: [], niz: y };
  const [x0, y0, ...vb] = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg).slice(1).map(Number); vb.unshift(0); const k0 = shirMm / vb[1]; let k = k0, ox = x - x0 * k0, oy = y - y0 * k0; const stek = []; const X = (v) => ox + Number(v) * k; const Y = (v) => oy + Number(v) * k; const out = [];
  const cvet = (s) => (!s || s === 'none' ? 'none' : /^#(b30062|222|333|444|555|121212)$/.test(s) ? '#222' : /^#(fff|ffffff)$/.test(s) ? '#fff' : /^#[bc]/.test(s) ? '#bbb' : '#eee');
  const otr = (x1, y1, x2, y2, lw, c, pun) => { if (!pun) { out.push(liniya(x1, y1, x2, y2, lw, c)); return; } const L = Math.hypot(x2 - x1, y2 - y1); for (let p = 0; p < L; p += 3) { const e = Math.min(L, p + 1.8); out.push(liniya(+(x1 + ((x2 - x1) * p) / L).toFixed(2), +(y1 + ((y2 - y1) * p) / L).toFixed(2), +(x1 + ((x2 - x1) * e) / L).toFixed(2), +(y1 + ((y2 - y1) * e) / L).toFixed(2), lw, c)); } };
  const f = (n) => n.toFixed(2);
  for (const m of svg.matchAll(/<(\/?g|rect|line|polyline|polygon|circle|path|text)\b([^>]*?)\/?>(?:([^<]*)<\/text>)?/g)) {
    if (m[1] === '/g') { [k, ox, oy] = stek.pop(); continue; }
    if (m[1] === 'g') { stek.push([k, ox, oy]); const sd = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(m[2]), ms = /scale\(([-\d.]+)\)/.exec(m[2]); if (sd) { ox += sd[1] * k; oy += sd[2] * k; } if (ms) k *= Number(ms[1]); continue; }
    const a = Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map((q) => [q[1], q[2]])); const lw = Math.max(0.2, Number(a['stroke-width'] ?? 1) * k); const st = cvet(a.stroke); const fi = cvet(a.fill); const pun = !!a['stroke-dasharray'];
    if (m[1] === 'rect') { if (Number(a.width) >= Number(vb[1]) - 1) continue; out.push({ d: `M${f(X(a.x))} ${f(Y(a.y))}h${f(a.width * k)}v${f(a.height * k)}h${f(-a.width * k)}Z`, m: [0, 0, 1], fill: a['fill-opacity'] ? '#eee' : fi, ...(st !== 'none' ? { stroke: st, lw } : {}) }); }
    if (m[1] === 'line') otr(X(a.x1), Y(a.y1), X(a.x2), Y(a.y2), lw, st === '#eee' ? '#ccc' : st, pun);
    if (m[1] === 'polyline' || m[1] === 'polygon') { if (pun && m[1] === 'polyline') { let faza = 0; const q = a.points.trim().split(/\s+/).map((s) => s.split(',').map(Number)); q.slice(1).forEach(([u, v], i) => { const x1 = X(q[i][0]), y1 = Y(q[i][1]), L = Math.hypot(X(u) - x1, Y(v) - y1), sx = (X(u) - x1) / L, sy = (Y(v) - y1) / L; for (let z = -faza; z < L; z += 2.6) { const b = Math.max(0, z), e = Math.min(L, z + 1.5); if (e > b) out.push(liniya(+(x1 + sx * b).toFixed(2), +(y1 + sy * b).toFixed(2), +(x1 + sx * e).toFixed(2), +(y1 + sy * e).toFixed(2), lw, '#222')); } faza = (faza + L) % 2.6; }); continue; } const p = a.points.trim().split(/\s+/).map((s) => s.split(',')).map(([u, v]) => `${f(X(u))} ${f(Y(v))}`); out.push({ d: `M${p.join('L')}${m[1] === 'polygon' ? 'Z' : ''}`, m: [0, 0, 1], fill: m[1] === 'polygon' ? (a['fill-opacity'] ? 'none' : fi) : 'none', stroke: '#222', lw }); }
    if (m[1] === 'circle') { const r = a.r * k; out.push({ d: `M${f(X(a.cx) - r)} ${f(Y(a.cy))}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`, m: [0, 0, 1], fill: fi, ...(st !== 'none' ? { stroke: st, lw } : {}) }); }
    if (m[1] === 'path') out.push({ d: a.d, m: [ox, oy, k], fill: fi === '#eee' && !a.fill ? 'none' : fi, ...(st !== 'none' ? { stroke: st, lw } : {}) });
    if (m[1] === 'text') { const s = String(m[3]).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); const size = Number(a['font-size']) * k; const an = a['text-anchor']; const sh = shirina(s, size, false); out.push(levo(s, X(a.x) - (an === 'middle' ? sh / 2 : an === 'end' ? sh : 0), Y(a.y), size, beliy && /^#fff/.test(a.fill ?? '') ? { c: '#fff' } : {})); }
  }
  return { chasti: out, niz: y + Number(vb[2]) * k0 };
}
/** Место для ответа: strok линеек для решения и строка «Ответ». */
export function mestoOtveta(x, y, x2, strok, podpis = 'Ответ:') {
  const out = []; let q = y + 5; for (let i = 0; i < strok; i++) { out.push(liniya(x, q + 1, x2, q + 1, 0.2, '#999')); q += 7.5; }
  if (Array.isArray(podpis)) { let a = x; for (const p of podpis) { out.push(levo(p, a, q, 3.9), liniya(a + shirina(p, 3.9) + 2, q + 0.8, a + 48, q + 0.8, 0.25, '#555')); a += 56; } } else { out.push(levo(podpis, x, q, 3.9), liniya(x + shirina(podpis, 3.9) + 2, q + 0.8, x + 70, q + 0.8, 0.25, '#555')); }
  return { chasti: out, niz: q + 2 };
}
/** Разложить задания по листам. bloki – функции (y) → { chasti, niz }; shapka(номер листа, всего) → { chasti, verh }. */
export function stranicy(shapka, bloki, { niz = 280, mezh = 5.5, bolshe = 16 } = {}) {
  // сначала – наименьшее число листов (можно чуть сжать промежутки), потом – самая ровная раскладка
  const vys0 = bloki.map((b) => b(0).niz); const verh1 = shapka(1, 1).verh; const verh2 = shapka(2, 2).verh;
  const listov = (m) => { let n = 1; let y = verh1; vys0.forEach((v, i) => { if (i && y > (n === 1 ? verh1 : verh2) && y + v > niz) { n += 1; y = verh2; } y += v + m; }); return n; };
  const N = listov(3); while (mezh > 3 && listov(mezh) > N) mezh -= 0.25;
  const summa = (a, b) => vys0.slice(a, b).reduce((q, v) => q + v + mezh, -mezh); const pam = new Map();
  const luchshe = (a, n) => { const kl = `${a}|${n}`; if (pam.has(kl)) return pam.get(kl); const mesto = niz - (n === N ? verh1 : verh2); let r = null;
    if (n === 1) { const p = mesto - summa(a, bloki.length); r = p >= -0.01 ? { hudshee: p, konec: [bloki.length] } : null; } else for (let b = a + 1; b <= bloki.length - n + 1; b++) { const p = mesto - summa(a, b); if (p < -0.01) break; const d = luchshe(b, n - 1); if (d) { const h = Math.max(p, d.hudshee); if (!r || h < r.hudshee) r = { hudshee: h, konec: [b, ...d.konec] }; } }
    pam.set(kl, r); return r; };
  const plan = luchshe(0, N); if (!plan) throw new Error('задания не раскладываются по листам');
  return plan.konec.map((konec, n) => { const ot = n ? plan.konec[n - 1] : 0; const sh = shapka(n + 1, N); const svob = niz - sh.verh - summa(ot, konec); const dop = Math.min(bolshe - mezh, svob / Math.max(1, konec - ot - 1)); const out = [...sh.chasti]; let q = sh.verh; for (let i = ot; i < konec; i++) { const r = bloki[i](q); out.push(...r.chasti); q = r.niz + mezh + dop; } return out; });
}
/** Взять самое просторное место для решения, при котором листов не становится больше. */
export const prostorno = (sobrat, ot = 7, do_ = 2) => { const men = sobrat(do_).length; for (let n = ot; n > do_; n--) { let l; try { l = sobrat(n); } catch { continue; } if (l.length <= men) return l; } return sobrat(do_); };
/** Обычная шапка: на первом листе имя и дата. */
export const shapkaVarianta = (nazv, pod) => (n, vsego) => { const c = zagolovok(vsego > 1 && n > 1 ? `${nazv} · лист ${n}` : nazv, n === 1 ? pod : 'Продолжение'); if (n > 1) return { chasti: c, verh: 36 }; return { chasti: [...c, levo('Имя', 14, 35, 4.2), liniya(25, 36, 122, 36, 0.3, '#222'), levo('Дата', 130, 35, 4.2), liniya(142, 36, 196, 36, 0.3, '#222')], verh: 47 }; };
export const podval = (t) => T(t, 105, 286, 3.4, { c: SER });

// Ответы к варианту: краткие – таблицей в две колонки, развёрнутые – полным текстом; сколько нужно листов
export function listyOtvetov(vse, o) { // если на второй лист уходит только хвост – набрать плотнее
  const a = otvetySobrat(vse, o, 3.7, 5, 3), b = a.length > 1 ? otvetySobrat(vse, o, 3.5, 4.5, 2) : a;
  return b.length < a.length ? b : a;
}
function otvetySobrat(vse, { nazv, pod, itog, klyuch, chist = (s) => String(s ?? '') }, kegl, shag, mezh) {
  const kr = vse.filter((t) => t.auto), dl = vse.filter((t) => !t.auto), pol = Math.ceil(kr.length / 2);
  const kratko = (v) => (v.length > 40 && /^\d+ ?[)(]/.test(v) ? v.match(/^\d+/)[0] : v); // длинный вариант в клетке стал бы мелким – хватает номера
  const st = (t) => (t ? [t.type, kratko(chist(t.displayAnswer).replace(/\s+/g, ' ').trim()), String(t.points)] : ['', '', '']);
  const listy = []; let out = zagolovok(nazv, pod);
  const rows = [['№', 'Ответ', 'Баллы', '№', 'Ответ', 'Баллы'], ...Array.from({ length: pol }, (_, i) => [...st(kr[i]), ...st(kr[pol + i])])];
  const tb = tablica(12, 31, [13, 65, 15, 13, 65, 15], 8.2, rows, { size: 3.4, levyy: [1, 4], shapka: 8, cveta: (_, j) => (j === 1 || j === 4 ? OTV : null) });
  out.push(...tb.chasti); let y = tb.niz + 8;
  const noviy = () => { listy.push(out); out = zagolovok(`${nazv} · лист ${listy.length + 1}`, 'Продолжение'); y = 34; };
  if (dl.length) { out.push(levo('Развёрнутые ответы: сверяй по смыслу, слова могут быть другими', 12, y, 4, { zhirno: true })); y += 7; }
  for (const t of dl) {
    const tekst = `№ ${t.type} (${t.points} ${t.points === 1 ? 'балл' : t.points < 5 ? 'балла' : 'баллов'}). ${chist(t.displayAnswer).replace(/\s+/g, ' ').trim()}`;
    let a = abzac(tekst, 12, y, 186, kegl, { shag });
    if (a.niz > 262) { noviy(); a = abzac(tekst, 12, y, 186, kegl, { shag }); }
    out.push(...a.chasti); y = a.niz + mezh;
  }
  out.push(pole(12, 266, 186, 13, 'none', 0.25), levo(itog, 16, 274.3, 4, { c: OTV, zhirno: true })); listy.push(out);
  return listy.map((l) => [...l, T(klyuch, 105, 286, 3.4, { c: '#777' })]);
}

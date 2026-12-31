// Строки листов с нижними индексами (F_упр, H_2O), степенями десятки (10⁻¹¹) и знаками геометрии (∠ △ ⊥), которых нет в шрифте; →{AB} – вектор со стрелкой сверху.
import { levo } from './chasti-lista.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { strelka } from '../../site/js/engine/vektory.js';

const VERH = '⁰¹²³⁴⁵⁶⁷⁸⁹'; const stepen = (k) => [...k].map((c) => (c === '⁻' ? '−' : VERH.indexOf(c))).join('');
// знаки шириной 0,6 от кегля – столько же им отводит shirina.js
const ZNAK = { '⇄': 'M.04 -.37H.55M.45 -.47L.56 -.37M.56 -.17H.05M.15 -.07L.04 -.17', '∠': 'M.52 0H.07L.45 -.64', '△': 'M.05 0H.55L.3 -.6Z', '⊥': 'M.06 0H.54M.3 0V-.6', '→': 'M.04 -.27H.55M.41 -.4L.56 -.27L.41 -.14', 'λ': 'M.08 -.7H.16C.24 -.7 .27 -.6 .3 -.5L.44 -.06C.46 0 .5 0 .54 -.02M.32 -.44L.07 0', 'ρ': 'M.08 .2V-.24C.08 -.4 .18 -.49 .3 -.49C.43 -.49 .52 -.39 .52 -.24C.52 -.09 .43 .01 .3 .01C.2 .01 .12 -.05 .08 -.14', 'ν': 'M.05 -.47C.14 -.49 .17 -.42 .19 -.32L.27 0C.42 -.12 .52 -.3 .48 -.48' };
/** Строка с подстрочными буквами и степенями десятки: части и ширина. */
export function pish(t, x, y, s, o) {
  const out = []; let q = x; const zh = !!o.zhirno;
  for (const k of String(t).split(/(→\{[^}]+\}|_\{[^}]+\}|\^\{[^}]+\}|_(?:[а-яёА-ЯЁ]+|\d+|[a-z])|(?<=10)[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+|[∠△⊥→⇄λνρ])/)) {
    if (!k) continue; if (k.startsWith('→{')) { const e = k.slice(2, -1); const w = shirina(e, s, zh); const Y = y - s * (/^[acegmnprsx]$/.test(e) ? 0.68 : 0.88); out.push(levo(e, q + s * 0.03, y, s, o), ...strelka(q + s * 0.02, Y, q + w + s * 0.08, Y, o.c ?? '#222222', s * 0.055, s * 0.24)); q += w + s * 0.08; continue; } if (ZNAK[k]) { out.push({ d: ZNAK[k], m: [q, y, s], stroke: o.c ?? '#222222', lw: s * (zh ? 0.1 : 0.07) }); q += s * 0.6; continue; } const v = k[0] === '^' || (/^[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(k) && out.length > 0);
    if (k[0] === '_' || v) { const e = /[{]/.test(k) ? k.slice(2, -1) : v ? stepen(k) : k.slice(1); out.push(levo(e, q + s * 0.02, y + s * (v ? -0.34 : 0.2), s * 0.62, o)); q += shirina(e, s * 0.62, zh) + s * 0.05; continue; }
    const n = k.length - k.trimStart().length; if (k.trim()) out.push(levo(k.trim(), q + shirina(' '.repeat(n), s, zh), y, s, o)); q += shirina(k, s, zh);
  }
  return { out, w: q - x };
}
/** Готовую надпись с индексом или степенью десятки разбить на части. */
export const znaki = (e) => { if (!e.t || !/_|→\{|\^\{|10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]|[∠△⊥→⇄λνρ]/.test(e.t)) return [e]; const o = { ...(e.sleva && !e.zhirno ? {} : { zhirno: true }), ...(e.c ? { c: e.c } : {}) }; return pish(e.t, e.sleva ? e.x : e.x - pish(e.t, 0, 0, e.size, o).w / 2, e.y, e.size, o).out; };
/** H2SO4 или H₂SO₄ → H_2SO_4. */
export const himiya = (f) => String(f).replace(/[₀-₉]+/g, (m) => `_${[...m].map((c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join('')}`).replace(/(?<=[A-Za-z)\]])\d+/g, '_$&');
/** Индексы, степени и буквы сверху из Юникода → запись для znaki: CO₂ → CO_{2}, Cu²⁺ → Cu^{2+}, Xᵈ → X^{d}. */
export const izYunikoda = (s) => String(s ?? '')
  .replace(/[₀-₉ᵣ]+/g, (m) => `_{${[...m].map((c) => (c === 'ᵣ' ? 'r' : '₀₁₂₃₄₅₆₇₈₉'.indexOf(c))).join('')}}`)
  .replace(/[⁰¹²³⁴-⁹⁺⁻ᵈᴰᴬᴮʰᴴ]+/g, (m) => `^{${[...m].map((c) => ({ '⁺': '+', '⁻': '−', 'ᵈ': 'd', 'ᴰ': 'D', 'ᴬ': 'A', 'ᴮ': 'B', 'ʰ': 'h', 'ᴴ': 'H' }[c] ?? '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).join('')}}`);

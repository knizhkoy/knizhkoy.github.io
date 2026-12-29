// «Соединение проводников»: любая схема по записи, неизвестный резистор, тренажёр.
import { html } from './engine/progressii.js';
import { chislo } from './engine/parallelogramm.js';
import { ch, neizv, rasschitat, razbor, svgShema, zadachaSo } from './engine/soedinenie.js';

const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
export function shemaHtml(t, { U = null, I = null } = {}) { const d = razbor(t); const r = rasschitat(d, { U, I }); const tab = r.tab ? `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Токи и напряжения"><table class="sheets"><thead><tr>${['Резистор', 'U, В', 'I, А', 'P, Вт'].map((q) => `<th>${q}</th>`).join('')}</tr></thead><tbody>${r.tab.map((q) => `<tr><td>${html(`R_{${q.n}}`)} = ${ch(q.r)} Ом</td><td>${ch(q.u)}</td><td>${ch(q.i)}</td><td>${ch(q.p)}</td></tr>`).join('')}</tbody></table></div>` : ''; return `<p class="sk-formula">${html(`R = ${ch(r.R)} Ом${r.tab ? `, I = ${ch(r.I)} А, U = ${ch(r.U)} В` : ''}`)}</p>${svgShema(d, { U: r.tab ? `${ch(r.U)} В` : '', amp: r.tab ? `${ch(r.I)} А` : false })}${shagi(r.shagi)}${tab}`; }
if (typeof document !== 'undefined' && document.getElementById('soed')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'soedinenie-provodnikov'; const el = (id) => document.getElementById(`so-${id}`);
  const chis = (id, imya) => { const s = el(id).value.trim(); if (!s) return null; const n = chislo(s); if (n === null || Number.isNaN(n) || !(n > 0)) throw new Error(`${imya}: впишите число больше нуля.`); return n; };
  const REZH = { s: () => shemaHtml(el('zap').value, { U: chis('U', 'Напряжение'), I: chis('I', 'Сила тока') }), n: () => { const R = chis('nR', 'Общее сопротивление'); const r1 = chis('nr', 'Первый резистор'); if (!R || !r1) throw new Error('Впишите общее сопротивление и первый резистор.'); const r = neizv(el('nv').value, R, r1); return `<p class="sk-formula">${html(`R_{2} = ${ch(r.r)} Ом`)}</p>${shagi(r.shagi)}`; } };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`blok-${k}`).hidden = k !== v; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay);
  el('znaki').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const f = el('zap'); schitaem(IGRA); if (b.dataset.z === 'x') f.value = ''; else { const [a, c] = [f.selectionStart ?? f.value.length, f.selectionEnd ?? f.value.length]; f.setRangeText(b.dataset.z, a, c, 'end'); } f.focus(); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); el('tip').value = 's'; el('zap').value = b.dataset.t; schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaSo(el('uroven').value); return { vopros: `${q.d ? svgShema(q.d, { U: q.U ?? '', amp: q.amp ?? false }) : ''}<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('soed');
}

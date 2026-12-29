// «Гидролиз солей»: среда и уравнения по формуле соли, совместный гидролиз двух солей, тренажёр.
import { gidroliz, INDIKATORY, vmeste, zadachaG } from './engine/gidroliz.js';
import { vid } from './engine/ionnye.js';
import { html } from './engine/progressii.js';

/** Примеры: подпись и значения полей. */
export const PRIMERY = [['Na₂CO₃', 's|Na2CO3'], ['AlCl₃', 's|AlCl3'], ['CuSO₄', 's|CuSO4'], ['NH₄Cl', 's|NH4Cl'], ['NaCl', 's|NaCl'], ['CH₃COONa', 's|CH3COONa'], ['Na₃PO₄', 's|Na3PO4'], ['(NH₄)₂CO₃', 's|(NH4)2CO3'], ['Al₂S₃', 's|Al2S3'], ['AlCl₃ + Na₂CO₃', 'v|AlCl3|Na2CO3']];
export const shagi = (A) => `<ol class="sk-shagi">${A.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
export const stupeniHtml = (S) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Уравнения гидролиза"><table class="sheets"><thead><tr>${S.length > 1 && S[0].mol ? '<th>Ступень</th>' : ''}<th>Ионное уравнение</th>${S[0].mol ? '<th>Молекулярное уравнение</th>' : ''}</tr></thead><tbody>${S.map((q, i) => `<tr>${S.length > 1 && q.mol ? `<td>${['I', 'II', 'III'][i]}</td>` : ''}<td>${html(q.ion)}</td>${q.mol ? `<td>${html(q.mol)}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
export const phSlovo = (r) => (r.sreda.startsWith('почти') ? 'около 7' : r.ind[3]);
export function solHtml(t) {
  const r = gidroliz(t); const V = html(vid(r.f)); if (!r.sreda) return `<p class="sk-formula">${V}: ${r.naz}</p><p>${html(r.tekst)}</p>${r.mol ? `<p>${html(r.mol)}</p>` : ''}`;
  const gaz = r.tip === 'a' && ['H2CO3', 'H2SO3', 'H2S'].includes(r.kis); return `<p class="sk-formula">${V}: среда ${r.sreda}, pH ${phSlovo(r)}</p><p><b>${r.naz[0].toUpperCase()}${r.naz.slice(1)}.</b> ${html(r.tekst)}</p>${r.stupeni.length ? stupeniHtml(r.stupeni) : ''}${r.raspad ? `<p>${html(r.raspad)}</p>` : ''}${r.stupeni.length > 1 && r.stupeni[0].mol ? `<p>В растворе идёт в основном первая ступень, следующие намного слабее.${gaz ? ' Поэтому газ из раствора почти не выделяется.' : ''}</p>` : ''}${r.malo ? '<p>Соль малорастворима, раствор получается разбавленным.</p>' : ''}<p>Индикаторы: ${INDIKATORY.map((n, i) => `${n} ${r.ind[i]}`).join(', ')}.</p>`;
}
export function vmesteHtml(a, b) { const r = vmeste(a, b); return `<p class="sk-formula">${html(r.ion)}</p><p>Оба иона связывают ионы воды и усиливают гидролиз друг друга. Реакция идёт до конца: выпадает осадок ${html(vid(r.os))} и выделяется газ ${html(vid(r.g))}.</p><p>${html(r.mol)}</p>`; }
export const otvetHtml = (tip, a, b) => { try { return tip === 'v' ? vmesteHtml(a, b) : solHtml(a); } catch (x) { return `<p>${html(x.message)}</p>`; } };

if (typeof document !== 'undefined' && document.getElementById('gidroliz')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'gidroliz-soley'; const el = (id) => document.getElementById(`gd-${id}`);
  function schitay() { const t = el('tip').value; el('blok-s').hidden = t !== 's'; el('blok-v').hidden = t !== 'v'; el('out').innerHTML = t === 'v' ? otvetHtml(t, el('k1').value, el('k2').value) : otvetHtml(t, el('f').value); }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay);
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [t, x, y] = b.dataset.t.split('|'); el('tip').value = t; if (t === 'v') { el('k1').value = x; el('k2').value = y; } else el('f').value = x; schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaG(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'слово, номер или формула');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('gidroliz');
}

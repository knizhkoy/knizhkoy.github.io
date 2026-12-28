// «Степень окисления»: формула → числа над знаками, решение по шагам, таблица элементов, тренажёр.
import { formulaHtml, okislenie, PO, zadachaO } from './engine/okislenie.js';

if (typeof document !== 'undefined' && document.getElementById('okislenie')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'stepen-okisleniya';
  const el = (id) => document.getElementById(`so-${id}`); const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); const nb = (t) => esc(t).replace(/ ([=+·]) /g, '\u00a0$1\u00a0');
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${nb(q)}</li>`).join('')}</ol>`;
  function schitay() {
    try { const r = okislenie(el('f').value); el('out').innerHTML = `<p class="so-bolshaya">${formulaHtml(r)}</p>${r.nazv ? `<p class="hint">${esc(r.nazv)}</p>` : ''}<p class="sk-itogo"><b>${r.itog.map(([z, v]) => `${z}\u00a0${v}`).join(', ')}</b></p>${shagi(r.shagi)}${r.prim.map((q) => `<p>${esc(q)}</p>`).join('')}`; } catch (e) { el('out').innerHTML = `<p>${esc(e.message)}</p>`; }
  }
  el('f').addEventListener('input', () => { schitaem(IGRA); schitay(); });
  const postavit = (v) => { schitaem(IGRA); el('f').value = v; schitay(); };
  el('primery').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.t; if (v) postavit(v); });
  // Таблица: по щелчку видно, в каких веществах элемент проявляет каждое значение.
  const PRIM = { H: ['HCl', 'NaH'], O: ['H2O', 'H2O2', 'OF2'], N: ['NH3', 'N2O', 'NO', 'HNO2', 'NO2', 'HNO3'], S: ['H2S', 'SO2', 'H2SO4'], C: ['CH4', 'CO', 'CO2'], P: ['PH3', 'PCl3', 'H3PO4'], Cl: ['HCl', 'HClO', 'KClO3', 'HClO4'], Mn: ['MnCl2', 'MnO2', 'K2MnO4', 'KMnO4'], Cr: ['CrO', 'Cr2O3', 'K2Cr2O7'], Fe: ['FeO', 'Fe2O3', 'K2FeO4'], Cu: ['Cu2O', 'CuO'], Pb: ['PbO', 'PbO2'], Si: ['Mg2Si', 'SiO2'], Br: ['HBr', 'KBrO3'], I: ['KI', 'KIO3'], Na: ['NaCl'], K: ['KNO3'], Ca: ['CaO'], Mg: ['MgO'], Al: ['Al2O3'], Zn: ['ZnO'], Ag: ['AgNO3'], Ba: ['BaCl2'], F: ['HF'] };
  el('tab').addEventListener('click', (e) => { const z = e.target.closest('button')?.dataset.z; if (!z) return; schitaem(IGRA); for (const b of el('tab').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.z === z)); const q = PO.get(z); el('el').innerHTML = `<p><b>${z}, ${q.n.toLowerCase()}:</b> ${q.v.map((v) => (v.chasto ? `<b>${v.t}</b>` : v.t)).join(', ')}</p>${PRIM[z] ? `<p class="so-ryad">${PRIM[z].map((f) => formulaHtml(okislenie(f))).join(' ')}</p>` : ''}`; });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaO(el('uroven').value); return { vopros: `<p>${esc(q.vopros)}</p>`, verno: q.verno, otvet: esc(q.otvet), razbor: `${q.r ? `<p class="so-bolshaya">${formulaHtml(q.r)}</p>` : ''}${shagi(q.reshenie)}` }; }, 'например +6 или −2');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); el('tab').querySelector('[data-z="S"]').click(); gotovo('okislenie');
}

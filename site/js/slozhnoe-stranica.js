// «Сложное предложение»: определитель вида, подсказка по союзам, тренажёр.
import { podskazka, PRED, vid, VIDY, KRATKO, zadachaSl } from './engine/slozhnoe.js';

if (typeof document !== 'undefined' && document.getElementById('sl')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'slozhnoe-predlozhenie'; const el = (id) => document.getElementById(`sl-${id}`); const es = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${es(q)}</li>`).join('')}</ol>`;
  const ROD = { s: 'сочинительный', p: 'подчинительный', sp: 'бывает и сочинительным, и подчинительным' }; const plain = (t) => t.trim().toLowerCase().replace(/[.!?…]+$/, '');
  function schitay() {
    const t = el('tekst').value; const r = vid(el('osnov').value, el('svyaz').value); const k = podskazka(t); const g = PRED.find((q) => plain(q.t) === plain(t)); el('p-svyaz').hidden = el('osnov').value === '1';
    el('out').innerHTML = `<p class="sk-formula">${VIDY[r.v][0].toUpperCase()}${VIDY[r.v].slice(1)}${'spb'.includes(r.v) ? `, ${KRATKO[r.v]}` : ''}</p>${shagi([...r.shagi, ...(g && g.v === r.v ? [`Основы: ${g.osn.join('; ')}.`, `Схема: ${g.sh}`] : [])])}${k ? `<p><b>Подсказка по тексту:</b> ${es(k.soyuzy.map((q) => `«${q.w}» – ${q.slovo ? 'похоже на союзное слово' : `союз ${ROD[q.vid]}`}`).join(', '))}${k.soyuzy.length ? '. ' : ''}${es(k.tekst)}</p>` : ''}`;
  }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaSl(el('uroven').value); return { vopros: `<p>${es(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'слово или число');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('sl');
}

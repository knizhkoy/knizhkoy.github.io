// «Химическая связь»: разбор вещества по формуле, связь двух элементов, тренажёр.
import { html } from './engine/progressii.js';
import { ch, ind, para, razborSv, SHEMY, svgMol, VIDY, zadachaSv } from './engine/svyaz.js';

if (typeof document !== 'undefined' && document.getElementById('hs')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'himicheskaya-svyaz'; const el = (id) => document.getElementById(`hs-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`; const bukva = (s) => s[0].toUpperCase() + s.slice(1);
  function schitay() { try { const r = razborSv(el('f').value); el('out').innerHTML = glav(`${ind(r.f)}: ${r.itog}`) + (SHEMY[r.f] ? svgMol(r.f) : '') + shagi(r.shagi); } catch (e) { el('out').textContent = e.message; } }
  function dva() { try { const r = para(el('a').value, el('b').value); el('out2').innerHTML = glav(`${bukva(VIDY[r.vid])}, разность ${ch(r.r)}`) + shagi(r.shagi); } catch (e) { el('out2').textContent = e.message; } }
  el('f').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); el('f').value = b.dataset.t; schitay(); }); for (const q of ['a', 'b']) el(q).addEventListener('change', () => { schitaem(IGRA); dva(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaSv(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: (q.shema ? svgMol(q.shema) : '') + shagi(q.razbor) }; }, 'слово, знак или номера');
  el('uroven').addEventListener('change', () => novaya()); schitay(); dva(); gotovo('hs');
}

// «Неравенства»: решение по шагам, числовая прямая, тренажёр.
import { pryamaya, reshitNer, risVys, slovami, zadachaN, zapis } from './engine/neravenstva.js';
import { html } from './engine/progressii.js';
import { vSvg } from './engine/list.js';

if (typeof document !== 'undefined' && document.getElementById('neravenstvo')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'neravenstva';
  const el = (id) => document.getElementById(`ne-${id}`);
  const usl = (a) => (a.length > 1 ? `<span class="si">${a.map((q) => `<span>${html(q)}</span>`).join('')}</span>` : `<b>${html(a[0])}</b>`);
  const shagi = (ch) => ch.map((c) => `${c.zag ? `<h3>${html(c.zag)}</h3>` : ''}<ol class="sk-shagi">${c.shagi.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`).join('');
  const risunok = (r) => { const M = r.mnozh; if (!M.length || (M.length === 1 && !M[0].a && !M[0].b && !r.risunok.T?.length)) return ''; return `<svg class="ne-os" viewBox="0 0 100 ${risVys(r.risunok)}" role="img" aria-label="Числовая прямая: ${html(zapis(M)).replace(/<[^>]*>/g, '')}">${vSvg(pryamaya(r.risunok, { x: r.x }))}</svg>`; };
  function schitay() {
    try {
      const r = reshitNer(el('1').value, el('2').value); const M = r.mnozh; const lyuboe = M.length === 1 && !M[0].a && !M[0].b;
      el('out').innerHTML = `<p>${usl(r.tekst)}</p><p class="sk-itogo">${M.length ? `<b>${html(zapis(M))}</b> <span>${html(slovami(M, r.x))}</span>` : '<b>Решений нет</b>'}</p>${risunok(r)}${shagi(r.chasti)}${lyuboe ? '' : M.length ? '<p class="hint">Закрашенная точка входит в ответ, пустая не входит.</p>' : ''}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  for (const id of ['1', '2']) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.t; if (!v) return; schitaem(IGRA); const i = v.lastIndexOf('|'); el('1').value = v.slice(0, i); el('2').value = v.slice(i + 1); schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaN(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p><p>${usl(q.t)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: risunok(q.r) + shagi(q.r.chasti) }; }, 'например x > 3, −1 < x <= 4, x < 2 или x > 5');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); gotovo('neravenstvo');
}

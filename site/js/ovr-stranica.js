// «Окислительно-восстановительные реакции»: уравнять реакцию, электронный баланс, роли веществ, подсказка продуктов, тренажёр.
import { krasivo, produkty, uravnyat, VIDY, zadachaR } from './engine/ovr.js';
import { html } from './engine/progressii.js';

if (typeof document !== 'undefined' && document.getElementById('ovr')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'ovr'; const el = (id) => document.getElementById(`ov-${id}`);
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`;
  const balans = (r) => `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Электронный баланс"><table class="sheets ov-b"><thead><tr><th scope="col">Электронный баланс</th><th scope="col">Множитель</th></tr></thead><tbody>${r.pary.map((p) => `<tr><td>${html(p.stroka)}<br><small>${p.vos ? 'восстановление' : 'окисление'}</small></td><td><b>${p.m}</b></td></tr>`).join('')}</tbody></table></div>`;
  function schitay() {
    const t = el('f').value.trim();
    try {
      if (t && !/[=→⟶⇒⇄>]/.test(t)) { const v = produkty(t); if (v.length) { el('out').innerHTML = `<p>Какие продукты получились?</p><div class="sk-primery">${v.map((q) => `<button type="button" class="btn" data-u="${q}">${html(krasivo(q))}</button>`).join('')}</div>`; return; } }
      const r = uravnyat(t);
      el('out').innerHTML = `<p class="sk-itogo ov-u"><b>${html(r.uravnenie)}</b></p>${r.vid ? `${balans(r)}<p>Окислитель: <b>${html(r.okislitel.join(', '))}</b>. Восстановитель: <b>${html(r.vosstanovitel.join(', '))}</b>. Реакция ${VIDY[r.vid].replace(/ание$/, 'ания')}. Сумма коэффициентов ${r.summa}.</p>` : `<p>${VIDY[0]}. Сумма коэффициентов ${r.summa}.</p>`}${shagi(r.shagi)}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  const postavit = (v) => { schitaem(IGRA); el('f').value = v; schitay(); };
  el('f').addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.t; if (v) postavit(v); });
  el('out').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.u; if (v) postavit(v); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaR(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'число или формула');
  el('uroven').addEventListener('change', () => novaya());
  schitay(); gotovo('ovr');
}

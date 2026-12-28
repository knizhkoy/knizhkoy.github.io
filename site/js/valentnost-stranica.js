// «Валентность»: определить валентность по формуле, составить формулу по валентности, тренажёр.
import { indeks, opredelit, rim, sostavit, zadacha } from './engine/valentnost.js';
import { esc, nerazryv } from './engine/schet.js';

if (typeof document !== 'undefined' && document.getElementById('valentnost')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js');
  const el = (id) => document.getElementById(`va-${id}`); const page = document.getElementById('valentnost');
  const spisok = (a) => (a.length ? `<ol class="sk-shagi">${a.map((q) => `<li>${esc(nerazryv(q))}</li>`).join('')}</ol>` : '');
  function opredelyaem() {
    try {
      const r = opredelit(el('f').value);
      el('out').innerHTML = `<p class="sk-itogo"><b>${r.va ? `${r.a} – ${rim(r.va)}, ${indeks(r.b)} – ${rim(r.vb)}` : indeks(r.f)}</b></p>${spisok(r.shagi)}${r.osobo ? `<p><b>Обратите внимание.</b> ${esc(r.osobo)}</p>` : ''}`;
    } catch (e) { el('out').innerHTML = `<p>${esc(e.message)}</p>`; }
  }
  function sostavlyaem() {
    try {
      const [a, va] = el('a').value.split(':'); const [b, vb] = el('b').value.split(':'); const r = sostavit(a, Number(va), b, Number(vb));
      el('out2').innerHTML = `<p class="sk-itogo"><b>${indeks(r.f)}</b>${r.im ? ` – ${esc(r.im)}` : ''}</p>${spisok(r.shagi)}${r.osobo ? `<p><b>Обратите внимание.</b> ${esc(r.osobo)}</p>` : ''}`;
    } catch (e) { el('out2').innerHTML = `<p>${esc(e.message)}</p>`; }
  }
  el('f').addEventListener('input', () => { schitaem('valentnost'); opredelyaem(); });
  el('primery').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.t; if (v) { schitaem('valentnost'); el('f').value = v; opredelyaem(); } });
  for (const k of ['a', 'b']) el(k).addEventListener('change', () => { schitaem('valentnost'); sostavlyaem(); });
  page.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => { schitaem('valentnost'); el('a').value = b.dataset.z; sostavlyaem(); document.getElementById('sostavit').scrollIntoView(); }));

  const novaya = zadachka(el('quiz'), 'valentnost', () => {
    const z = zadacha(Math.random, Number(el('uroven').value));
    return { vopros: `<p><b>${esc(z.vopros)}</b></p>`, verno: z.verno, otvet: `${esc(z.otvet)}${z.im ? ` – ${esc(z.im)}` : ''}`, razbor: spisok(z.reshenie) };
  }, 'валентность римской или обычной цифрой, формулу – латиницей: Al2O3');
  el('uroven').addEventListener('change', () => novaya());
  opredelyaem(); sostavlyaem(); gotovo('valentnost');
}

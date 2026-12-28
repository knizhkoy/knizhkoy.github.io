// «Молярная масса»: расчёт по формуле или названию, пересчёт массы, молей и объёма, тренажёр.
import { chislo, doli, indeks, pereschitat, razobrat, verno, zadacha } from './engine/massa.js';
import { esc, nerazryv } from './engine/schet.js';

if (typeof document !== 'undefined' && document.getElementById('massa-stranica')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js');
  const el = (id) => document.getElementById(`mm-${id}`); const page = document.getElementById('massa-stranica');
  const spisok = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${esc(nerazryv(q))}</li>`).join('')}</ol>`;
  function schitat() {
    try {
      const r = razobrat(el('f').value);
      el('out').innerHTML = `<p class="sk-itogo"><b>M(${indeks(r.f)}) = ${chislo(r.M)}\u00a0г/\u2060моль</b>${r.nazv ? ` – ${esc(r.nazv)}` : ''}</p>${spisok(r.shagi)}`
        + (r.atomy.length > 1 ? `<p>Массовые доли элементов: ${doli(r).map(nerazryv).join('; ')}.</p>` : '')
        + `<p class="hint">${r.izotop ? 'Элемент радиоактивный, масса взята по самому устойчивому изотопу.' : `Без округления атомных масс: ${esc(nerazryv(r.tochnaya))}.`}</p>`;
    } catch (e) { el('out').innerHTML = `<p>${esc(e.message)}</p>`; }
  }
  function perevesti() {
    try {
      const r = razobrat(el('f2').value); const chto = el('chto').value; const x = Number(el('x').value.trim().replace(/\s/g, '').replace(',', '.'));
      if (chto === 'V' && !r.gaz) throw new Error(`Объём по 22,4 л/моль считают только для газов. ${indeks(r.f)} при нормальных условиях не газ или его нет в нашем списке газов.`);
      const q = pereschitat(r, chto, el('x').value.trim() ? x : NaN);
      el('out2').innerHTML = `<p class="sk-itogo"><b>${esc(nerazryv(q.itog).replace(/ = /g, '\u00a0=\u00a0'))}</b></p>${spisok([`${r.stroka}.`, ...q.shagi.map((t) => `${t}.`)])}`;
    } catch (e) { el('out2').innerHTML = `<p>${esc(e.message)}</p>`; }
  }
  const postavit = (f) => { schitaem('massa'); el('f').value = f; schitat(); };
  el('f').addEventListener('input', () => { schitaem('massa'); schitat(); });
  el('primery').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.t; if (v) postavit(v); });
  page.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { postavit(b.dataset.f); document.getElementById('kalkulyator').scrollIntoView(); }));
  for (const k of ['f2', 'x']) el(k).addEventListener('input', () => { schitaem('massa'); perevesti(); });
  el('chto').addEventListener('change', () => { schitaem('massa'); perevesti(); });

  const novaya = zadachka(el('quiz'), 'massa', () => {
    const z = zadacha(Math.random, Number(el('uroven').value));
    return { vopros: `<p><b>${esc(z.vopros)}</b>${z.dano ? ` <span class="hint">(${esc(z.dano)})</span>` : ''}</p>`, verno: (t) => verno(t, z.y), otvet: esc(z.itog), razbor: spisok(z.reshenie) };
  }, 'число, можно с запятой');
  el('uroven').addEventListener('change', () => novaya());
  schitat(); perevesti(); gotovo('massa-stranica');
}

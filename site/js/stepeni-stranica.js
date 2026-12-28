// «Таблица степеней» (возвести число в степень) и «Свойства степеней» (упростить выражение), тренажёры.
import { html } from './engine/progressii.js';
import { uprostit, vStepen, zadachaS, zadachaT, zap } from './engine/stepeni.js';
import { chislo } from './engine/schet.js';

if (typeof document !== 'undefined' && document.getElementById('stepeni')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js');
  const el = (id) => document.getElementById(`st-${id}`); const page = document.getElementById('stepeni'); const T = page.dataset.vid === 't'; const igra = T ? 'stepen' : 'svoystva';
  const spisok = (a) => (a.length ? `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>` : '');
  function vozvesti() {
    try {
      const a = chislo(el('a').value); if (!a) throw Error('Впишите число: 7; −2; 0,5 или 2/3.'); const n = chislo(el('n').value); if (!n || n[1] !== 1n) throw Error('Показатель – целое число: 5, 0 или −2.');
      const r = vStepen(a, Number(n[0])); const s = zap(a); el('out').innerHTML = `<p class="sk-itogo"><b>${html(`${a[0] < 0n || s.includes('/') ? `(${s})` : s}^{${zap(n)}} = ${zap(r.itog)}`)}</b></p>${spisok(r.shagi)}`;
    } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  function uprosti() {
    try { const r = uprostit(el('v').value); el('out').innerHTML = `<p class="sk-itogo"><b>${html(r.itog)}</b></p><p class="sk-stroka">${html(`${r.vyr} = ${r.itog}`)}</p>${spisok(r.shagi)}`; } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; }
  }
  const pole = T ? ['a', 'n'] : ['v']; const f = T ? vozvesti : uprosti;
  for (const k of pole) el(k).addEventListener('input', () => { schitaem(igra); f(); });
  el('primery').addEventListener('click', (e) => { const v = e.target.closest('button')?.dataset.t; if (v === undefined) return; schitaem(igra); v.split('|').forEach((t, i) => { el(pole[i]).value = t; }); f(); });
  const novaya = zadachka(el('quiz'), igra, () => { const q = (T ? zadachaT : zadachaS)(el('uroven').value); return { vopros: `<p><b>${html(q.vopros)}</b></p>`, verno: q.verno, otvet: html(q.otvet), razbor: spisok(q.shagi) }; }, T ? 'число; дробь так: 1/8 или 0,125' : 'только число: показатель или значение');
  el('uroven').addEventListener('change', () => novaya());
  f(); gotovo('stepeni');
}

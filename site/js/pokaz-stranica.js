// «Показательные уравнения»: одно основание, замена, вынесение за скобку – решение по шагам и тренажёр.
import { otvetom, pokazatel, reshitO, reshitV, reshitZ, zadachaPok } from './engine/pokaz.js';
import { chislo } from './engine/schet.js';
import { html } from './engine/progressii.js';

if (typeof document !== 'undefined' && document.getElementById('pu')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'pokazatelnye-uravneniya'; const el = (id) => document.getElementById(`pu-${id}`); const POLYA = { o: ['a', 'p', 'b', 'q'], z: ['a', 'A', 'B', 'C'], v: ['a', 'P', 'm', 'Q', 'n', 'C'] };
  const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const ch = (id, imya) => { const v = chislo(el(id).value); if (!v) throw new Error(`${imya}: впишите число, например 3, 0,5 или 1/3.`); return v; }; const cel = (id, imya) => { const v = ch(id, imya); if (v[1] !== 1n) throw new Error(`${imya}: нужно целое число.`); return Number(v[0]); };
  const pk = (id, pusto) => { const t = el(id).value.trim(); if (!t && pusto) return null; const v = pokazatel(t); if (!v) throw new Error(`Показатель «${t}» не понимаю. Можно так: 3x − 1, x/2, x² − 5x + 6.`); return v; };
  const REZH = { o: () => reshitO(ch('o-a', 'Основание слева'), pk('o-p'), ch('o-b', 'Число справа'), pk('o-q', true)), z: () => reshitZ(ch('z-a', 'Основание'), ch('z-A', 'A'), ch('z-B', 'B'), ch('z-C', 'C')), v: () => reshitV(ch('v-a', 'Основание'), ch('v-P', 'P'), cel('v-m', 'm'), ch('v-Q', 'Q'), cel('v-n', 'n'), ch('v-C', 'Число справа')) };
  function schitay() { const t = el('tip').value; for (const k of 'ozv') el(`b-${k}`).hidden = k !== t; try { const r = REZH[t](); el('out').innerHTML = `${glav(r.ur)}${shagi(r.shagi)}${glav(`Ответ: ${otvetom(r)}`)}`; } catch (e) { el('out').innerHTML = `<p>${html(e.message)}</p>`; } }
  for (const id of ['tip', ...Object.entries(POLYA).flatMap(([k, A]) => A.map((q) => `${k}-${q}`))]) el(id).addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); const [t, ...q] = b.dataset.t.split(';'); el('tip').value = t; POLYA[t].forEach((k, i) => { el(`${t}-${k}`).value = q[i] ?? ''; }); schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaPok(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: html(q.otvet), razbor: shagi(q.razbor) }; }, 'корень, а если их два – через пробел');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('pu');
}

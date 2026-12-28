// «Равноускоренное движение»: калькулятор по трём величинам, свободное падение, график скорости, тренажёр.
import { html } from './engine/progressii.js';
import { vvodZ } from './engine/impuls.js';
import { dvizhenie, EDIN, grafik, IMYA, okr, padenie, VV, zadachaUs } from './engine/uskorenie.js';

if (typeof document !== 'undefined' && document.getElementById('us')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'ravnouskorennoe-dvizhenie'; const el = (id) => document.getElementById(`us-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`; const Z = { v0: 'v_{0}', v: 'v', a: 'a', t: 't', s: 's' };
  const IM = { ...IMYA, h: 'высота', pt: 'время падения', pv: 'скорость броска', g: 'ускорение g' }; const chis = (id, minus) => { const q = vvodZ(el(id).value); if (q === null || (q < 0 && !minus)) throw new Error(`${IM[id][0].toUpperCase()}${IM[id].slice(1)}: впишите число${minus ? ', для торможения или движения назад – с минусом' : ' без минуса'}, например 2,5.`); return q; };
  const REZH = {
    d: () => { const q = {}; for (const k of ['v0', 'v', 'a', 't', 's']) { const n = chis(k, k !== 't'); if (n !== undefined) q[k] = k[0] === 'v' ? n * VV[el(`${k}-e`).value] : n; } const r = dvizhenie(q); const kmh = ['v0', 'v'].filter((k) => q[k] !== undefined && q[k] && el(`${k}-e`).value === 'км/ч').map((k) => `${Z[k]} = ${okr(q[k] * 3.6)} км/ч = ${okr(q[k])} м/с`); return glav(Object.keys(EDIN).filter((k) => q[k] === undefined).map((k) => `${Z[k]} = ${okr(r[k])} ${EDIN[k]}`).join(', ')) + grafik(r) + shagi([...kmh, ...r.shagi]); },
    p: () => { const r = padenie({ h: chis('h'), t: chis('pt'), v0: chis('pv'), g: chis('g') || 9.8 }); return glav(`h = ${okr(r.h)} м, t = ${okr(r.t)} с, v = ${okr(r.v)} м/с`) + shagi(r.shagi); },
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`blok-${k}`).hidden = k !== v; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaUs(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('us');
}

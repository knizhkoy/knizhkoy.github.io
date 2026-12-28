// «Средняя скорость»: участки пути с остановками, половины, обратная задача, тренажёр.
import { html } from './engine/progressii.js';
import { vvod } from './engine/nyuton.js';
import { NAB, okr, poloviny, svgVt, uchastki, vtoraya, zadachaSr } from './engine/srskorost.js';

if (typeof document !== 'undefined' && document.getElementById('sv')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'srednyaya-skorost'; const el = (id) => document.getElementById(`sv-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const chis = (id, n, nol) => { const q = vvod(el(id).value, nol); if (q === null) throw new Error(`${n}: впишите число, например 2,5.`); return q; }; const nado = (id, n) => { const q = chis(id, n); if (q === undefined) throw new Error(`${n}: впишите число больше нуля.`); return q; };
  const REZH = {
    u: (nab) => { const r = uchastki([1, 2, 3, 4].map((i) => ({ s: chis(`s${i}`, `Участок ${i}, путь`, true), v: chis(`v${i}`, `Участок ${i}, скорость`, true), t: chis(`t${i}`, `Участок ${i}, время`, true) })), nab); return `${glav(`v_{ср} = ${okr(r.v)} ${nab}`)}${svgVt(r)}${shagi(r.shagi)}${r.ar ? `<p>Среднее арифметическое скоростей здесь ${okr(r.ar)} ${nab}. Это не ответ: время на участках разное.</p>` : ''}`; },
    p: (nab) => { const r = poloviny({ vid: el('vid').value, v1: nado('p1', 'Первая скорость'), v2: nado('p2', 'Вторая скорость'), nab }); return glav(`v_{ср} = ${okr(r.v)} ${nab}`) + shagi(r.shagi); },
    o: (nab) => { const r = vtoraya({ vid: el('vid2').value, vs: nado('o1', 'Средняя скорость'), v1: nado('o2', 'Первая скорость'), nab }); return glav(`v_{2} = ${okr(r.v)} ${nab}`) + shagi(r.shagi); },
  };
  function schitay() { const v = el('tip').value; const nab = el('nab').value; const e = NAB[nab]; for (const k of Object.keys(REZH)) el(`blok-${k}`).hidden = k !== v; for (const k of ['s', 'v', 't']) el(`ed-${k}`).textContent = e[k]; try { el('out').innerHTML = REZH[v](nab); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); if (b.dataset.t.includes('tip=u')) for (const q of el('blok-u').querySelectorAll('input')) q.value = ''; for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaSr(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('sv');
}

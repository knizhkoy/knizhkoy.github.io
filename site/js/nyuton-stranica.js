// «Законы Ньютона»: второй закон, тяга и сопротивление, две силы под углом и тренажёр.
import { html } from './engine/progressii.js';
import { dveSily, okr, risDve, risTyaga, tyaga, vtoroy, vvod, zadachaNy } from './engine/nyuton.js';

if (typeof document !== 'undefined' && document.getElementById('nw')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'zakony-nyutona'; const el = (id) => document.getElementById(`nw-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const IM = { F: 'Сила', m: 'Масса', a: 'Ускорение', 't-F': 'Сила тяги', 't-c': 'Сопротивление', 't-m': 'Масса', 't-v': 'Начальная скорость', 't-t': 'Время', 'u-1': 'Первая сила', 'u-2': 'Вторая сила', 'u-g': 'Угол', 'u-m': 'Масса' }; const ch = (id, nol) => { const v = vvod(el(id).value, nol); if (v === null) throw new Error(`${IM[id]}: впишите число${nol ? '' : ' больше нуля'}, например 2,5.`); return v; }; const par = (id, nol) => { const v = ch(id, nol); return v === undefined ? undefined : [v, el(`${id}-e`).value]; };
  const REZH = {
    f: () => { const r = vtoroy({ F: par('F'), m: par('m'), a: par('a') }); return glav({ F: `F = ${okr(r.F)} Н`, m: `m = ${okr(r.m)} кг`, a: `a = ${okr(r.a)} м/с²` }[r.chto ?? 'F']) + shagi(r.shagi); },
    t: () => { const r = tyaga({ F: par('t-F', true), Fc: par('t-c', true), m: par('t-m'), v0: par('t-v', true), t: ch('t-t', true) }); return glav(`a = ${okr(r.a)} м/с²`) + risTyaga(r) + shagi(r.shagi); },
    u: () => { const r = dveSily({ F1: par('u-1'), F2: par('u-2'), ugol: ch('u-g', true), m: par('u-m') }); return glav(`R = ${okr(r.R)} Н${r.a === null ? '' : `, a = ${okr(r.a)} м/с²`}`) + risDve(r) + shagi(r.shagi); },
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`r-${k}`).hidden = k !== v; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaNy(el('uroven').value); return { vopros: `<p>${q.vopros}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('nw');
}

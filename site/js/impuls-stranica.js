// «Импульс тела»: калькулятор импульса, силы удара и столкновений, тренажёр.
import { html } from './engine/progressii.js';
import { vvod } from './engine/nyuton.js';
import { dvaTela, impuls, okr, svgDva, udar, vvodZ, zadachaIm } from './engine/impuls.js';

if (typeof document !== 'undefined' && document.getElementById('im')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'impuls-tela'; const el = (id) => document.getElementById(`im-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const IM = { m: 'Масса', v: 'Скорость', p: 'Импульс', mu: 'Масса', t: 'Время', m1: 'Масса первого тела', m2: 'Масса второго тела', a: 'Скорость до', b: 'Скорость после', v1: 'Скорость первого тела', v2: 'Скорость второго тела' };
  const chis = (id) => { const q = vvod(el(id).value); if (q === null) throw new Error(`${IM[id]}: впишите число больше нуля, например 2,5.`); return q; }; const par = (id) => { const q = chis(id); return q === undefined ? undefined : [q, el(`${id}-e`).value]; }; const zna = (id) => { const q = vvodZ(el(id).value); if (q === null) throw new Error(`${IM[id]}: впишите число, для движения назад – с минусом, например −3.`); return q; };
  const REZH = {
    p: () => { const r = impuls({ m: par('m'), v: par('v'), p: chis('p') }); return glav({ p: `p = ${okr(r.p)} кг·м/с`, m: `m = ${okr(r.m)} кг`, v: `v = ${okr(r.v)} м/с` }[r.chto]) + shagi(r.shagi); },
    u: () => { const r = udar({ m: par('mu'), v1: zna('a') ?? 0, v2: zna('b') ?? 0, ed: el('ab-e').value, t: par('t') }); return glav(`Δp = ${okr(r.d)} кг·м/с${r.F === null ? '' : `, F = ${okr(r.F)} Н`}`) + shagi(r.shagi); },
    d: () => { const q = { vid: el('vid').value, m1: chis('m1'), v1: zna('v1'), m2: chis('m2'), v2: zna('v2') ?? 0 }; const r = dvaTela(q); return glav(q.vid === 'vmeste' ? `v = ${okr(r.u1)} м/с` : q.vid === 'otdacha' ? `v_{2} = ${okr(r.u2)} м/с` : `u_{1} = ${okr(r.u1)} м/с, u_{2} = ${okr(r.u2)} м/с`) + svgDva(q) + shagi(r.shagi); },
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`blok-${k}`).hidden = k !== v; el('p-v2').hidden = el('vid').value === 'otdacha'; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaIm(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('im');
}

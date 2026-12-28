// «Количество теплоты»: калькулятор на пять случаев и тренажёр.
import { html } from './engine/progressii.js';
import { balans, edQ, nagrev, okr, perehod, svgGraf, voda, vvodT, zadachaTp } from './engine/teplota.js';

if (typeof document !== 'undefined' && document.getElementById('tp')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'kolichestvo-teploty'; const el = (id) => document.getElementById(`tp-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const IM = { c: 'Удельная теплоёмкость', m: 'Масса', t1: 'Начальная температура', t2: 'Конечная температура', Q: 'Количество теплоты', k: 'Удельная теплота', mp: 'Масса', Qp: 'Количество теплоты', mv: 'Масса', ta: 'Начальная температура', tb: 'Конечная температура', c1: 'Теплоёмкость первого тела', m1: 'Масса первого тела', x1: 'Температура первого тела', c2: 'Теплоёмкость второго тела', m2: 'Масса второго тела', x2: 'Температура второго тела' }; const T = new Set(['t1', 't2', 'ta', 'tb', 'x1', 'x2']);
  const ch = (id, nado) => { const v = vvodT(el(id).value, T.has(id)); if (v === null || (nado && v === undefined)) throw new Error(`${IM[id]}: впишите число${T.has(id) ? '' : ' больше нуля'}, например ${T.has(id) ? '20' : '2,5'}.`); return v; }; const par = (id, nado) => { const v = ch(id, nado); return v === undefined ? undefined : [v, el(`${id}-e`).value]; };
  const REZH = {
    n: () => { const r = nagrev({ c: ch('c'), m: par('m'), t1: ch('t1'), t2: ch('t2'), Q: par('Q') }); return glav({ Q: () => `Q = ${edQ(r.Q)}`, m: () => `m = ${okr(r.m)} кг`, c: () => `c = ${okr(r.c)} Дж/(кг · °C)`, t1: () => `t_{1} = ${okr(r.t1)} °C`, t2: () => `t_{2} = ${okr(r.t2)} °C` }[r.chto]()) + shagi(r.shagi); },
    p: () => { const r = perehod({ vid: el('vesh2').value.split(':')[0], k: ch('k', true), m: par('mp'), Q: par('Qp') }); return glav(r.chto === 'Q' ? `Q = ${edQ(r.Q)}` : `m = ${okr(r.m)} кг`) + shagi(r.shagi); },
    v: () => { const r = voda({ m: par('mv', true), a: Number(el('sa').value), t1: ch('ta', true), b: Number(el('sb').value), t2: ch('tb', true) }); return glav(`Q = ${edQ(r.Q)}`) + (r.tochki.length > 2 ? svgGraf(r.tochki) : '') + shagi(r.shagi); },
    s: () => { const r = balans({ c1: ch('c1', true), m1: par('m1', true), t1: ch('x1', true), c2: ch('c2', true), m2: par('m2', true), t2: ch('x2', true) }); return glav(`t = ${okr(r.t)} °C`) + shagi(r.shagi); },
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`r-${k}`).hidden = k !== v; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  for (const [a, k] of [['vesh', 'c'], ['vesh2', 'k'], ['v1', 'c1'], ['v2', 'c2']]) el(a).addEventListener('change', () => { const z = el(a).value.split(':').at(-1); if (z) el(k).value = z; });
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaTp(el('uroven').value); return { vopros: `<p>${q.vopros}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('tp');
}

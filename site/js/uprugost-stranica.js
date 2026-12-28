// «Сила упругости»: закон Гука, груз на пружине, две пружины, энергия, тренажёр.
import { html } from './engine/progressii.js';
import { vvod } from './engine/nyuton.js';
import { dve, energiya, gruz, guk, okr, svgSily, zadachaUp } from './engine/uprugost.js';

if (typeof document !== 'undefined' && document.getElementById('up')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'sila-uprugosti'; const el = (id) => document.getElementById(`up-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const IM = { F: 'Сила', k: 'Жёсткость', x: 'Удлинение', m: 'Масса', gk: 'Жёсткость', gx: 'Удлинение', g: 'Ускорение g', k1: 'Жёсткость первой', k2: 'Жёсткость второй', ek: 'Жёсткость', x1: 'Удлинение вначале', x2: 'Удлинение в конце' };
  const chis = (id, nado) => { const q = vvod(el(id).value); if (q === null || (nado && q === undefined)) throw new Error(`${IM[id]}: впишите число больше нуля, например 2,5.`); return q; }; const par = (id, nado) => { const q = chis(id, nado); return q === undefined ? undefined : [q, el(`${id}-e`).value]; }; const sm = (x) => `x = ${okr(x)} м = ${okr(x * 100)} см`;
  const REZH = {
    h: () => { const r = guk({ F: par('F'), k: par('k'), x: par('x') }); return glav({ F: `F = ${okr(r.F)} Н`, k: `k = ${okr(r.k)} Н/м`, x: sm(r.x) }[r.chto]) + shagi(r.shagi); },
    g: () => { const r = gruz({ m: par('m'), k: par('gk'), x: par('gx'), g: chis('g') ?? 9.8 }); return glav({ m: `m = ${okr(r.m)} кг`, k: `k = ${okr(r.k)} Н/м`, x: sm(r.x) }[r.chto]) + svgSily(r) + shagi(r.shagi); },
    d: () => { const r = dve({ vid: el('vid').value, k1: chis('k1', true), k2: chis('k2', true) }); return glav(`k = ${okr(r.k)} Н/м`) + shagi(r.shagi); },
    e: () => { const r = energiya({ k: par('ek', true), x1: par('x1'), x2: par('x2', true) }); return glav(r.dva ? `A = ${okr(r.A)} Дж` : `E = ${okr(r.E)} Дж`) + shagi(r.shagi); },
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`blok-${k}`).hidden = k !== v; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaUp(el('uroven').value); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('up');
}

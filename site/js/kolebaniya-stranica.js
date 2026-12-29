// «Механические колебания»: период и частота, нитяной и пружинный маятник, уравнение с графиком, тренажёр.
import { html } from './engine/progressii.js';
import { vvod } from './engine/nyuton.js';
import { garm, grafik, nit, o4, period, pruzh, svgGraf, zadachaKb } from './engine/kolebaniya.js';

const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
export const garmHtml = (d) => { const r = garm(d); return glav(r.zapis) + grafik(d) + shagi(r.shagi); };
if (typeof document !== 'undefined' && document.getElementById('kb')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'mehanicheskie-kolebaniya'; const el = (id) => document.getElementById(`kb-${id}`);
  const IM = { t: 'Время', N: 'Число колебаний', T: 'Период', nu: 'Частота', l: 'Длина нити', nT: 'Период', m: 'Масса груза', k: 'Жёсткость', pT: 'Период', A: 'Амплитуда', gT: 'Период', gt: 'Момент времени' };
  const chis = (id, nado) => { const q = vvod(el(id).value); if (q === null || (nado && q === undefined)) throw new Error(`${IM[id]}: впишите число больше нуля, например 2,5.`); return q; }; const par = (id) => { const q = chis(id); return q === undefined ? undefined : [q, el(`${id}-e`).value]; };
  const REZH = {
    p: () => { const r = period({ t: par('t'), N: chis('N'), T: par('T'), nu: par('nu') }); return glav(`T = ${o4(r.T)} с, ν = ${o4(r.nu)} Гц`) + shagi(r.shagi); },
    n: () => { const g = el('g').value; const r = nit({ l: par('l'), T: par('nT'), g: g ? Number(g.replace(',', '.')) : undefined }); return glav({ T: `T = ${o4(r.T)} с`, l: `l = ${o4(r.l)} м`, g: `g = ${o4(r.g)} м/с²` }[r.chto]) + shagi(r.shagi); },
    s: () => { const r = pruzh({ m: par('m'), k: par('k'), T: par('pT') }); return glav({ T: `T = ${o4(r.T)} с`, m: `m = ${o4(r.m)} кг`, k: `k = ${o4(r.k)} Н/м` }[r.chto]) + shagi(r.shagi); },
    u: () => { const s = el('gt').value.trim(); return garmHtml({ A: chis('A', true), T: chis('gT', true), t: s === '0' ? 0 : chis('gt'), vid: el('vid').value }); },
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`blok-${k}`).hidden = k !== v; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay);
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaKb(el('uroven').value); return { vopros: `${q.ris ? svgGraf(q.ris) : ''}<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('kb');
}

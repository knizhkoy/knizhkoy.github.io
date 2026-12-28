// «Кинетическая и потенциальная энергия»: калькулятор на четыре случая и тренажёр.
import { html } from './engine/progressii.js';
import { vvod } from './engine/nyuton.js';
import { edE, kinet, okr, poten, pruzhina, sohr, zadachaEn } from './engine/energiya.js';

if (typeof document !== 'undefined' && document.getElementById('en')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'kineticheskaya-i-potencialnaya-energiya'; const el = (id) => document.getElementById(`en-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const IM = { m: 'Масса', v: 'Скорость', E: 'Энергия', mp: 'Масса', h: 'Высота', Ep: 'Энергия', k: 'Жёсткость', x: 'Удлинение', Ex: 'Энергия', h0: 'Начальная высота', v0: 'Начальная скорость', hs: 'Высота', ms: 'Масса' };
  const par = (id, nol = false) => { const q = vvod(el(id).value, nol); if (q === null) throw new Error(`${IM[id]}: впишите число больше нуля, например 2,5.`); return q === undefined ? undefined : [q, el(`${id}-e`).value]; }; const nado = (id) => { const q = par(id, true); if (!q) throw new Error(`${IM[id]}: впишите число, можно ноль.`); return q; }; const g = () => Number(el('g').value);
  const REZH = {
    k: () => { const r = kinet({ m: par('m'), v: par('v'), E: par('E') }); return glav({ E: () => `E_{к} = ${edE(r.E)}`, m: () => `m = ${okr(r.m)} кг`, v: () => `v = ${okr(r.v)} м/с` }[r.chto]()) + shagi(r.shagi); },
    p: () => { const r = poten({ m: par('mp'), h: par('h'), E: par('Ep'), g: g() }); return glav({ E: () => `E_{п} = ${edE(r.E)}`, m: () => `m = ${okr(r.m)} кг`, h: () => `h = ${okr(r.h)} м` }[r.chto]()) + shagi(r.shagi); },
    x: () => { const r = pruzhina({ k: par('k'), x: par('x'), E: par('Ex') }); return glav({ E: () => `E_{п} = ${edE(r.E)}`, k: () => `k = ${okr(r.k)} Н/м`, x: () => `x = ${okr(r.x)} м` }[r.chto]()) + shagi(r.shagi); },
    s: () => { const r = sohr({ h0: nado('h0'), v0: nado('v0'), h: nado('hs'), m: par('ms'), g: g() }); return glav(`v = ${okr(r.v)} м/с`) + shagi(r.shagi); },
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`r-${k}`).hidden = k !== v; el('r-g').hidden = v === 'k' || v === 'x'; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaEn(el('uroven').value); return { vopros: `<p>${q.vopros}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('en');
}

// «Сила тяжести и вес тела»: калькулятор на четыре случая и тренажёр.
import { html } from './engine/progressii.js';
import { vvod } from './engine/nyuton.js';
import { edF, naPlanetah, naVysote, okr, tyazh, ves, zadachaTy } from './engine/tyazhest.js';

if (typeof document !== 'undefined' && document.getElementById('ty')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'sila-tyazhesti'; const el = (id) => document.getElementById(`ty-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`;
  const IM = { m: 'Масса', F: 'Сила тяжести', mv: 'Масса', a: 'Ускорение', h: 'Высота', mh: 'Масса', mp: 'Масса' };
  const chis = (id, nol = false) => { const q = vvod(el(id).value, nol); if (q === null) throw new Error(`${IM[id]}: впишите число больше нуля, например 2,5.`); return q; }; const par = (id) => { const q = chis(id); return q === undefined ? undefined : [q, el(`${id}-e`).value]; };
  const REZH = {
    t: () => { const g = Number(el('g').value) || null; const r = tyazh({ m: par('m'), F: par('F'), g }); return glav({ F: () => `F_{тяж} = ${edF(r.F)}`, m: () => `m = ${okr(r.m)} кг`, g: () => `g = ${okr(r.g)} Н/кг` }[r.chto]()) + shagi(r.shagi); },
    v: () => { const kuda = el('kuda').value; const r = ves({ m: par('mv'), a: kuda === '0' ? 0 : chis('a', true) ?? 0, kuda, g: Number(el('gv').value) }); return glav(`P = ${edF(r.P)}`) + shagi(r.shagi); },
    h: () => { const r = naVysote({ h: par('h'), m: par('mh') }); return glav(`g = ${String(Number(r.g.toPrecision(3))).replace('.', ',')} Н/кг`) + shagi(r.shagi); },
    p: () => { const m = par('mp'); if (!m) throw new Error('Впишите массу тела.'); const M = m[0] * { кг: 1, г: 1e-3, т: 1000 }[m[1]]; return `<table><thead><tr><th>Где</th><th>g, Н/кг</th><th>Сила тяжести</th></tr></thead><tbody>${naPlanetah(M).map(([n, g, F]) => `<tr><td>${n}</td><td>${okr(g)}</td><td>${edF(F)}</td></tr>`).join('')}</tbody></table>`; },
  };
  function schitay() { const v = el('tip').value; for (const k of Object.keys(REZH)) el(`r-${k}`).hidden = k !== v; el('r-a').hidden = v !== 'v' || el('kuda').value === '0'; try { el('out').innerHTML = REZH[v](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); }); el('polya').addEventListener('change', schitay); el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaTy(el('uroven').value); return { vopros: `<p>${q.vopros}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('ty');
}

// «Пропорция»: неизвестный член и проверка, задачи на зависимость, деление в отношении, масштаб, проценты, тренажёр.
import { html } from './engine/progressii.js';
import { masshtab, otnoshenie, pok, procenty, proporciya, zadachaPn, zavisimost } from './engine/proporciya.js';

if (typeof document !== 'undefined' && document.getElementById('pn')) {
  const { gotovo, schitaem, zadachka } = await import('./engine/zadachka.js'); const IGRA = 'proporciya'; const el = (id) => document.getElementById(`pn-${id}`); const shagi = (a) => `<ol class="sk-shagi">${a.map((q) => `<li>${html(q)}</li>`).join('')}</ol>`; const glav = (t) => `<p class="sk-formula">${html(t)}</p>`; const v = (id) => el(id).value;
  const REZH = {
    x: () => { const r = proporciya(v('a'), v('b'), v('c'), v('d')); return glav(r.x ? `x = ${pok(r.x)}` : r.verna ? 'Пропорция верная' : 'Это не пропорция') + shagi(r.shagi); },
    pr: () => { const r = zavisimost({ vid: 'pr', a1: v('a1'), b1: v('b1'), a2: v('a2') }); return glav(`x = ${pok(r.x)}`) + shagi(r.shagi); },
    ob: () => { const r = zavisimost({ vid: 'ob', a1: v('a1'), b1: v('b1'), a2: v('a2') }); return glav(`x = ${pok(r.x)}`) + shagi(r.shagi); },
    o: () => { const r = otnoshenie({ N: v('N'), t: v('t') }); return glav(r.chasti ? r.chasti.map(pok).join(' и ') : r.prostoe) + shagi(r.shagi); },
    m: () => { const r = masshtab({ M: v('M'), k: v('k'), m: v('m') }); return glav(r.chto === 'M' ? `1 : ${pok(r.x)}` : `${pok(r.x)} ${r.chto === 'k' ? 'см на карте' : 'км на местности'}`) + shagi(r.shagi); },
    p: () => { const r = procenty({ A: v('A'), B: v('B'), P: v('P') }); return glav(r.chto === 'P' ? `${pok(r.x)} %` : `x = ${pok(r.x)}`) + shagi(r.shagi); },
  };
  const VIDNO = { x: 'x', pr: 'z', ob: 'z', o: 'o', m: 'm', p: 'p' };
  function schitay() { const t = v('tip'); for (const k of ['x', 'z', 'o', 'm', 'p']) el(`blok-${k}`).hidden = VIDNO[t] !== k; try { el('out').innerHTML = REZH[t](); } catch (x) { el('out').textContent = x.message; } }
  el('polya').addEventListener('input', () => { schitaem(IGRA); schitay(); });
  el('primery').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; schitaem(IGRA); for (const q of b.dataset.t.split(';')) { const [id, z] = q.split('='); el(id).value = z; } schitay(); });
  const novaya = zadachka(el('quiz'), IGRA, () => { const q = zadachaPn(v('uroven')); return { vopros: `<p>${html(q.vopros)}</p>`, verno: q.verno, otvet: q.otvet, razbor: shagi(q.razbor) }; }, 'число или слово');
  el('uroven').addEventListener('change', () => novaya()); schitay(); gotovo('pn');
}
